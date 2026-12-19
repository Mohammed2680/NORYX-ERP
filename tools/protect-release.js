const fs = require('fs');
const path = require('path');
const { minify: terserMinify } = require('terser');
const CleanCSS = require('clean-css');
const JavaScriptObfuscator = require('javascript-obfuscator');

const sourceRoot = process.argv[2];
const outputRoot = process.argv[3];
if (!sourceRoot || !outputRoot) throw new Error('usage: node protect-release.js <source> <output>');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}
function copyTree(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const a = path.join(src, entry.name), b = path.join(dst, entry.name);
    if (entry.isDirectory()) copyTree(a, b); else fs.copyFileSync(a, b);
  }
}
function safeHtmlMinify(text) {
  // Only remove comments and whitespace between tags. This preserves all text
  // node content, attributes, IDs, classes, script order, and WebView behavior.
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/^[\t ]+|[\t ]+$/gm, '')
    .replace(/\n{2,}/g, '\n');
}
function topLevelNames(text) {
  const names = new Set();
  const patterns = [
    /(?:^|[;\n])\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g,
    /(?:^|[;\n])\s*(?:const|let|var|class)\s+([A-Za-z_$][\w$]*)/g,
    /window\.([A-Za-z_$][\w$]*)/g,
    /(?:window\.)?([A-Za-z_$][\w$]*)\s*=\s*function/g,
  ];
  for (const re of patterns) for (const m of text.matchAll(re)) names.add(m[1]);
  return names;
}

async function main() {
fs.rmSync(outputRoot, { recursive: true, force: true });
copyTree(sourceRoot, outputRoot);
const assetRoot = path.join(outputRoot, 'app/src/main/assets');
const sourceAssetRoot = path.join(sourceRoot, 'app/src/main/assets');
const sourceFiles = walk(sourceAssetRoot);
const inlineHandlerNames = new Set();
for (const file of sourceFiles.filter(f => f.endsWith('.html'))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(?:onclick|onchange|oninput|onsubmit|onload)\s*=\s*["']([^"']+)/gi)) {
    for (const n of m[1].matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)) inlineHandlerNames.add(n[1]);
  }
}
// Reserve only inline-handler names. renameGlobals/renameProperties are disabled below,
// so global entry points remain stable without an unbounded reserved-name list.
const reservedNames = [...inlineHandlerNames].sort();

const stats = { html: [0, 0], css: [0, 0], js: [0, 0], jsObfuscated: [] };
for (const file of sourceFiles) {
  const rel = path.relative(sourceAssetRoot, file);
  const dest = path.join(assetRoot, rel);
  if (!/\.(html|css|js)$/i.test(rel)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const isVendorAsset = rel.startsWith('vendor/') || rel.includes('/vendor/');
  let after = before;
  if (rel.endsWith('.html')) {
    after = safeHtmlMinify(before);
    stats.html[0] += Buffer.byteLength(before); stats.html[1] += Buffer.byteLength(after);
  } else if (rel.endsWith('.css') && !isVendorAsset) {
    after = new CleanCSS({ level: { 1: { all: true }, 2: { restructureRules: false } } }).minify(before).styles;
    stats.css[0] += Buffer.byteLength(before); stats.css[1] += Buffer.byteLength(after);
  } else if (rel.endsWith('.js') && !isVendorAsset) {
    const terser = await terserMinify(before, { compress: true, mangle: false, format: { comments: false } });
    if (!terser.code) throw new Error(`Terser returned empty output for ${rel}`);
    const obfuscated = JavaScriptObfuscator.obfuscate(terser.code, {
      compact: true,
      simplify: true,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      debugProtection: false,
      disableConsoleOutput: false,
      identifierNamesGenerator: 'hexadecimal',
      renameGlobals: false,
      renameProperties: false,
      selfDefending: false,
      stringArray: true,
      stringArrayEncoding: [],
      stringArrayThreshold: 0.75,
      rotateStringArray: false,
      splitStrings: false,
      reservedNames,
    }).getObfuscatedCode();
    after = obfuscated;
    stats.js[0] += Buffer.byteLength(before); stats.js[1] += Buffer.byteLength(after);
    stats.jsObfuscated.push(rel);
  }
  fs.writeFileSync(dest, after);
}
fs.writeFileSync(path.join(outputRoot, 'protected-release-manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  reservedNameCount: reservedNames.length,
  reservedNames,
  stats,
  excludedFromWebMinification: 'vendor/** (already minified third-party libraries; preserved byte-for-byte)',
}, null, 2));
console.log(JSON.stringify(stats, null, 2));
console.log(`reserved names: ${reservedNames.length}`);
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
