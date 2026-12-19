#!/usr/bin/env node
/**
 * Deobfuscator for javascript-obfuscator output produced by tools/protect-release.js.
 *
 * Strategy:
 *   1. Locate the string-array function, decoder function, and rotation IIFE.
 *   2. Execute ONLY those three isolated definitions inside a sandboxed vm context
 *      (zero DOM, fs, or network access; 1000ms timeout) to resolve the rotated array.
 *   3. Lexically tokenize the JS source (preserving strings, template literals,
 *      regex literals, and comments) so replacements never corrupt literal contents.
 *   4. Resolve all transitive decoder alias chains (e.g., const _0xbbb = _0xaaa)
 *      and inline every decoder/alias(0x...) call as a proper JS string literal.
 *   5. Simplify obfuscator artifacts: !0x0 -> true, !0x1 -> false, void 0x0 -> undefined,
 *      hex integers -> decimal integers, safe bracket props ['foo'] -> .foo.
 *   6. Strip the dead string-array preamble/alias declarations and rotation IIFE.
 *   7. Format output into readable indented JS and syntax-check with vm.Script.
 *
 * Outputs go to docs/deobfuscated-js/ (never modifies live runtime assets).
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC_DIR = path.resolve(process.argv[2] || 'app/src/main/assets/js');
const OUT_DIR = path.resolve(process.argv[3] || 'docs/deobfuscated-js');

const JS_KEYWORDS = new Set([
  'break','case','catch','class','const','continue','debugger','default','delete',
  'do','else','enum','export','extends','false','finally','for','function','if',
  'import','in','instanceof','let','new','null','return','super','switch','this',
  'throw','true','try','typeof','var','void','while','with','yield','await','static',
  'implements','interface','package','private','protected','public','as','from','get',
  'set','of','async'
]);

const REGEX_PREV_KEYWORDS = new Set([
  'return','throw','case','delete','void','typeof','in','instanceof','new','else','do','yield','await','of'
]);

/** Find matching closing delimiter starting at index of openChar. String/regex/comment aware. */
function findMatching(src, start, openChar, closeChar) {
  let depth = 0;
  let i = start;
  const n = src.length;
  let lastSig = '';
  let lastWord = '';

  const skipString = (quote) => {
    i++;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === quote) { i++; return; }
      i++;
    }
  };
  const skipTemplate = () => {
    i++;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; return; }
      if (c === '$' && src[i + 1] === '{') {
        const end = findMatching(src, i + 1, '{', '}');
        if (end === -1) { i += 2; continue; }
        i = end + 1;
        continue;
      }
      i++;
    }
  };
  const skipRegex = () => {
    i++;
    let inClass = false;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '[') inClass = true;
      else if (c === ']') inClass = false;
      else if (c === '/' && !inClass) {
        i++;
        while (i < n && /[a-z]/i.test(src[i])) i++;
        return;
      }
      i++;
    }
  };

  while (i < n) {
    const c = src[i];
    if (c === "'" || c === '"') { skipString(c); lastSig = 'str'; lastWord = ''; continue; }
    if (c === '`') { skipTemplate(); lastSig = 'str'; lastWord = ''; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    if (c === '/') {
      const canBeRegex = lastSig === '' || '([{:;,=!?&|+-*%^~<>'.includes(lastSig) || REGEX_PREV_KEYWORDS.has(lastWord);
      if (canBeRegex) { skipRegex(); lastSig = 're'; lastWord = ''; continue; }
    }
    if (c === openChar) { depth++; lastSig = c; lastWord = ''; i++; continue; }
    else if (c === closeChar) {
      depth--;
      if (depth === 0) return i;
      lastSig = c;
      lastWord = '';
      i++;
      continue;
    }
    if (!/\s/.test(c)) {
      if (/[A-Za-z0-9_$]/.test(c)) {
        const m = src.slice(i).match(/^[A-Za-z0-9_$]+/);
        lastWord = m[0];
        lastSig = 'id';
        i += lastWord.length;
        continue;
      }
      lastSig = c;
      lastWord = '';
    }
    i++;
  }
  return -1;
}

/** Extract string-array function, decoder function, and rotation IIFE. */
function extractObfuscationMeta(src) {
  // 1. String array function: function _0xXXXX(){const/var _0xYYYY=[...];_0xXXXX=function(){return _0xYYYY;};return _0xXXXX();}
  const arrRegex = /function\s+(_0x[0-9a-f]+)\s*\(\)\s*\{(?:var|const|let)\s+(_0x[0-9a-f]+)\s*=\s*\[/g;
  let arrMatch, arrStart = -1, arrEnd = -1, arrName = null;
  while ((arrMatch = arrRegex.exec(src)) !== null) {
    const braceStart = src.indexOf('{', arrMatch.index);
    const braceEnd = findMatching(src, braceStart, '{', '}');
    if (braceEnd !== -1) {
      arrName = arrMatch[1];
      arrStart = arrMatch.index;
      arrEnd = braceEnd + 1;
      break;
    }
  }
  if (!arrName) return null;
  const arrCode = src.slice(arrStart, arrEnd);

  // 2. Decoder function referencing arrName
  const decRegex = new RegExp(`function\\s+(_0x[0-9a-f]+)\\s*\\([^)]*\\)\\s*\\{`, 'g');
  let decMatch, decName = null, decStart = -1, decEnd = -1, decCode = null;
  while ((decMatch = decRegex.exec(src)) !== null) {
    if (decMatch[1] === arrName) continue;
    const braceStart = src.indexOf('{', decMatch.index);
    const braceEnd = findMatching(src, braceStart, '{', '}');
    if (braceEnd === -1) continue;
    const body = src.slice(decMatch.index, braceEnd + 1);
    if (body.includes(`${arrName}()`)) {
      decName = decMatch[1];
      decStart = decMatch.index;
      decEnd = braceEnd + 1;
      decCode = body;
      break;
    }
  }
  if (!decName) return null;

  // 3. Rotation IIFE: (function(_0xa,_0xb){...while(!![]){...}}(_0xARR,0xTARGET), <body...>)
  //    or (function(_0xa,_0xb){...}}(_0xARR,0xTARGET));
  const rotRegex = /\(function\s*\(_0x[0-9a-f]+\s*,\s*_0x[0-9a-f]+\)\s*\{/g;
  let rotMatch, rotCode = null, rotCallStart = -1, rotCallEnd = -1, rotCommaWrapped = false;
  let rotBodyStart = -1, rotBodyEnd = -1;
  while ((rotMatch = rotRegex.exec(src)) !== null) {
    const braceStart = src.indexOf('{', rotMatch.index);
    const braceEnd = findMatching(src, braceStart, '{', '}');
    if (braceEnd === -1) continue;
    const afterBrace = src.slice(braceEnd + 1);
    // Case A: }(_0xARR,0xNUM)
    const callA = afterBrace.match(new RegExp(`^\\s*\\(\\s*${arrName}\\s*,\\s*(0x[0-9a-f]+|\\d+)\\s*\\)`));
    if (callA) {
      const fnExpr = src.slice(rotMatch.index + 1, braceEnd + 1);
      rotCode = `(${fnExpr})(${arrName}, ${callA[1]});`;
      rotCallStart = rotMatch.index;
      const callEndAbs = braceEnd + 1 + callA[0].length;
      if (src[callEndAbs] === ',') {
        // Comma-wrapped: (function(...){...}(_0xARR,0xNUM), <mainExpr>)
        const outerClose = findMatching(src, rotMatch.index, '(', ')');
        if (outerClose !== -1) {
          rotCommaWrapped = true;
          rotBodyStart = callEndAbs + 1;
          rotBodyEnd = outerClose;
          rotCallEnd = outerClose + 1;
        } else {
          rotCallEnd = callEndAbs + 1;
        }
      } else if (src[callEndAbs] === ')' && src[callEndAbs + 1] === ';') {
        rotCallEnd = callEndAbs + 2;
      } else if (src[callEndAbs] === ')') {
        rotCallEnd = callEndAbs + 1;
      } else {
        rotCallEnd = callEndAbs;
      }
      break;
    }
    // Case B: })(_0xARR,0xNUM)
    const callB = afterBrace.match(new RegExp(`^\\s*\\)\\s*\\(\\s*${arrName}\\s*,\\s*(0x[0-9a-f]+|\\d+)\\s*\\)`));
    if (callB) {
      const fnExpr = src.slice(rotMatch.index + 1, braceEnd + 1);
      rotCode = `(${fnExpr})(${arrName}, ${callB[1]});`;
      rotCallStart = rotMatch.index;
      rotCallEnd = braceEnd + 1 + callB[0].length;
      if (src[rotCallEnd] === ';') rotCallEnd++;
      break;
    }
  }
  if (!rotCode) return null;

  return {
    arrName, arrStart, arrEnd, arrCode,
    decName, decStart, decEnd, decCode,
    rotCode, rotCallStart, rotCallEnd, rotCommaWrapped, rotBodyStart, rotBodyEnd
  };
}

/** Run ONLY array fn + decoder fn + rotation IIFE inside an isolated VM context. */
function buildDecoder(meta) {
  const ctx = vm.createContext(Object.create(null));
  const script = `${meta.arrCode}\n${meta.decCode}\n${meta.rotCode}\nglobalThis.__dec = ${meta.decName};\nglobalThis.__arrLen = ${meta.arrName}().length;`;
  vm.runInContext(script, ctx, { timeout: 2000 });
  return {
    decode: (idx) => ctx.__dec(idx),
    arrLen: ctx.__arrLen,
  };
}

/**
 * Simple JS tokenizer producing chunks of:
 *   - 'code' (raw code outside strings/templates/regex/comments)
 *   - 'string', 'template', 'regex', 'comment'
 */
function tokenize(src) {
  const tokens = [];
  let i = 0;
  const n = src.length;
  let lastSig = '';
  let lastWord = '';

  while (i < n) {
    const c = src[i];
    // Single / double quoted string
    if (c === "'" || c === '"') {
      const start = i++;
      while (i < n) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === c) { i++; break; }
        i++;
      }
      tokens.push({ type: 'string', value: src.slice(start, i) });
      lastSig = 'str'; lastWord = '';
      continue;
    }
    // Template literal (preserve outer backticks & recurse inside ${...})
    if (c === '`') {
      tokens.push({ type: 'code', value: '`' });
      i++;
      let bufStart = i;
      while (i < n) {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '`') {
          if (i > bufStart) tokens.push({ type: 'tpltext', value: src.slice(bufStart, i) });
          tokens.push({ type: 'code', value: '`' });
          i++;
          break;
        }
        if (src[i] === '$' && src[i + 1] === '{') {
          if (i > bufStart) tokens.push({ type: 'tpltext', value: src.slice(bufStart, i) });
          const exprEnd = findMatching(src, i + 1, '{', '}');
          if (exprEnd === -1) throw new Error('Unmatched ${ in template literal');
          tokens.push({ type: 'code', value: '${' });
          const inner = tokenize(src.slice(i + 2, exprEnd));
          tokens.push(...inner);
          tokens.push({ type: 'code', value: '}' });
          i = exprEnd + 1;
          bufStart = i;
          continue;
        }
        i++;
      }
      lastSig = 'str'; lastWord = '';
      continue;
    }
    // Line comment
    if (c === '/' && src[i + 1] === '/') {
      const start = i;
      while (i < n && src[i] !== '\n') i++;
      tokens.push({ type: 'comment', value: src.slice(start, i) });
      continue;
    }
    // Block comment
    if (c === '/' && src[i + 1] === '*') {
      const start = i;
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      tokens.push({ type: 'comment', value: src.slice(start, i) });
      continue;
    }
    // Regex literal
    if (c === '/') {
      const canBeRegex = lastSig === '' || '([{:;,=!?&|+-*%^~<>'.includes(lastSig) || REGEX_PREV_KEYWORDS.has(lastWord);
      if (canBeRegex) {
        const start = i++;
        let inClass = false;
        while (i < n) {
          if (src[i] === '\\') { i += 2; continue; }
          if (src[i] === '[') inClass = true;
          else if (src[i] === ']') inClass = false;
          else if (src[i] === '/' && !inClass) {
            i++;
            while (i < n && /[a-z]/i.test(src[i])) i++;
            break;
          }
          i++;
        }
        tokens.push({ type: 'regex', value: src.slice(start, i) });
        lastSig = 're'; lastWord = '';
        continue;
      }
    }
    // Code segment (up to next quote/backtick/slash)
    const start = i;
    while (i < n) {
      const ch = src[i];
      if (ch === "'" || ch === '"' || ch === '`' || ch === '/') break;
      i++;
    }
    if (i === start) {
      // Single '/' that is a division operator (not comment or regex)
      tokens.push({ type: 'code', value: src[i] });
      lastSig = src[i];
      lastWord = '';
      i++;
      continue;
    }
    const seg = src.slice(start, i);
    tokens.push({ type: 'code', value: seg });
    // Track last significant char/word in code segment
    const trimmed = seg.trimEnd();
    if (trimmed.length > 0) {
      const wm = trimmed.match(/([A-Za-z0-9_$]+)$/);
      if (wm) { lastWord = wm[1]; lastSig = 'id'; }
      else { lastSig = trimmed[trimmed.length - 1]; lastWord = ''; }
    }
  }
  return tokens;
}

/** Collect all transitive alias names of decName in code tokens. */
function collectAliases(code, decName) {
  const aliases = new Set([decName]);
  let changed = true;
  while (changed) {
    changed = false;
    const re = /\b(?:const|let|var)\s+(_0x[0-9a-f]+)\s*=\s*(_0x[0-9a-f]+)\b|\b(_0x[0-9a-f]+)\s*=\s*(_0x[0-9a-f]+)\b/g;
    let m;
    while ((m = re.exec(code)) !== null) {
      const lhs = m[1] || m[3];
      const rhs = m[2] || m[4];
      if (aliases.has(rhs) && !aliases.has(lhs)) {
        aliases.add(lhs);
        changed = true;
      }
    }
  }
  return aliases;
}

/** Lightweight JS pretty-printer that preserves strings/regex/template literals verbatim. */
function prettyPrint(src) {
  const tokens = tokenize(src);
  let out = '';
  let indent = 0;
  const pad = () => '  '.repeat(Math.max(0, indent));
  let parenDepth = 0;

  for (let ti = 0; ti < tokens.length; ti++) {
    const tok = tokens[ti];
    if (tok.type !== 'code') {
      out += tok.value;
      continue;
    }
    const s = tok.value;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const next = s[i + 1] || '';
      if (c === '\r' || c === '\n') continue;
      if (c === '(') { parenDepth++; out += c; continue; }
      if (c === ')') { parenDepth = Math.max(0, parenDepth - 1); out += c; continue; }
      if (c === '{') {
        if (out.length && !/[\s(\[{]/.test(out[out.length - 1])) out += ' ';
        out += '{\n';
        indent++;
        out += pad();
        continue;
      }
      if (c === '}') {
        indent = Math.max(0, indent - 1);
        out = out.trimEnd();
        out += '\n' + pad() + '}';
        if (next && !';,)}]\n'.includes(next) && next !== '.') out += '\n' + pad();
        continue;
      }
      if (c === ';') {
        out += ';';
        if (parenDepth === 0) out += '\n' + pad();
        else out += ' ';
        continue;
      }
      if (c === ',') {
        out += ', ';
        continue;
      }
      if (c === ' ' && out.endsWith('\n' + pad())) continue;
      if (c === ' ' && out.endsWith(' ')) continue;
      out += c;
    }
  }
  return out
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+\}/g, (m) => (m.includes('\n') ? m : ' }'))
    .trim() + '\n';
}

function deobfuscateSource(src, filename) {
  const meta = extractObfuscationMeta(src);
  if (!meta) {
    return { status: 'plain', code: src, replaced: 0, arrLen: 0, aliases: 0 };
  }
  const { decode, arrLen } = buildDecoder(meta);

  // Build cleaned body with preamble/array/decoder/rotation stripped
  let body = src;
  if (meta.rotCommaWrapped) {
    // Strip array & decoder outside body first by slicing ranges cleanly
    const parts = [
      [meta.arrStart, meta.arrEnd],
      [meta.decStart, meta.decEnd],
    ].sort((a, b) => a[0] - b[0]);
    // Extract the main body inside (rotator(...), <body>)
    let innerStart = meta.rotBodyStart;
    let innerEnd = meta.rotBodyEnd;
    // Remove arr/dec ranges if they sit outside or inside
    const keepSlices = [];
    // Everything before rotCallStart excluding arr/dec
    const rangesToDrop = [
      [meta.arrStart, meta.arrEnd],
      [meta.decStart, meta.decEnd],
      [meta.rotCallStart, meta.rotBodyStart],
      [meta.rotBodyEnd, meta.rotCallEnd],
    ].sort((a, b) => a[0] - b[0]);
    let pos = 0;
    for (const [rs, re] of rangesToDrop) {
      if (rs > pos) keepSlices.push(src.slice(pos, rs));
      pos = Math.max(pos, re);
    }
    if (pos < src.length) keepSlices.push(src.slice(pos));
    body = keepSlices.join('');
  } else {
    const rangesToDrop = [
      [meta.arrStart, meta.arrEnd],
      [meta.decStart, meta.decEnd],
      [meta.rotCallStart, meta.rotCallEnd],
    ].sort((a, b) => a[0] - b[0]);
    let pos = 0;
    const keepSlices = [];
    for (const [rs, re] of rangesToDrop) {
      if (rs > pos) keepSlices.push(src.slice(pos, rs));
      pos = Math.max(pos, re);
    }
    if (pos < src.length) keepSlices.push(src.slice(pos));
    body = keepSlices.join('');
  }

  // Collect aliases from raw code (not inside strings)
  const preTokens = tokenize(body);
  const codeOnly = preTokens.filter(t => t.type === 'code').map(t => t.value).join(' ');
  const aliases = collectAliases(codeOnly, meta.decName);
  const aliasGroup = [...aliases].join('|');
  const callRe = new RegExp(`\\b(?:${aliasGroup})\\s*\\(\\s*(0x[0-9a-f]+|\\d+)\\s*\\)`, 'g');

  // Pass 1: inline all decoder calls in code tokens only
  let replaced = 0;
  const decodeTokens = preTokens.map(tok => {
    if (tok.type !== 'code') return tok;
    const val = tok.value.replace(callRe, (_, numStr) => {
      const idx = numStr.startsWith('0x') ? parseInt(numStr, 16) : parseInt(numStr, 10);
      const decoded = decode(idx);
      if (typeof decoded !== 'string') {
        throw new Error(`Decoder returned ${typeof decoded} for ${numStr} in ${filename}`);
      }
      replaced++;
      return JSON.stringify(decoded);
    });
    return { ...tok, value: val };
  });

  let rebuilt = decodeTokens.map(t => t.value).join('');

  // Pass 2: remove dead alias declarations: (const|let|var) _0xaaa = _0xbbb; (and comma list items)
  // Handle standalone declarations first
  const aliasSet = aliases;
  const aliasList = [...aliasSet].join('|');
  // Case: , _0xaaa = _0xbbb  inside const/let/var list
  rebuilt = rebuilt.replace(new RegExp(`(?:const|let|var)\\s+(?:${aliasList})\\s*=\\s*(?:${aliasList})\\s*;`, 'g'), '');
  rebuilt = rebuilt.replace(new RegExp(`(?:const|let|var)\\s+(?:${aliasList})\\s*=\\s*(?:${aliasList})\\s*,\\s*`, 'g'), (m) => {
    return m.split(/\s+/)[0] + ' ';
  });
  rebuilt = rebuilt.replace(new RegExp(`,\\s*(?:${aliasList})\\s*=\\s*(?:${aliasList})(?=\\s*[,;])`, 'g'), '');

  // Pass 3: simplify !0x0 -> true, !0x1 -> false, void 0x0 -> undefined, hex numbers -> decimal, safe ['prop'] -> .prop
  const simpTokens = tokenize(rebuilt).map(tok => {
    if (tok.type !== 'code') return tok;
    let v = tok.value;
    v = v.replace(/([A-Za-z0-9_$])?!0x0\b/g, (_, p) => (p ? p + ' true' : 'true'));
    v = v.replace(/([A-Za-z0-9_$])?!0x1\b/g, (_, p) => (p ? p + ' false' : 'false'));
    v = v.replace(/([A-Za-z0-9_$])?!0\b(?![0-9xX])/g, (_, p) => (p ? p + ' true' : 'true'));
    v = v.replace(/([A-Za-z0-9_$])?!1\b(?![0-9xX])/g, (_, p) => (p ? p + ' false' : 'false'));
    v = v.replace(/\bvoid\s+0x0\b/g, 'undefined');
    v = v.replace(/\b0x([0-9a-fA-F]+)\b/g, (_, hex) => String(parseInt(hex, 16)));
    return { ...tok, value: v };
  });

  // Pass 3b: convert safe obj["prop"] -> obj.prop (only when preceding token is code ending with ident/)/]/etc.)
  for (let i = 0; i < simpTokens.length - 2; i++) {
    const a = simpTokens[i];
    const b = simpTokens[i + 1];
    const c = simpTokens[i + 2];
    if (a.type === 'code' && b.type === 'string' && c.type === 'code') {
      if (a.value.endsWith('[') && c.value.startsWith(']')) {
        // Must follow an expression (not standalone array literal like ["foo"])
        const beforeBracket = a.value.slice(0, -1).trimEnd();
        const prevChar = beforeBracket.slice(-1);
        const isMemberAccess = prevChar && /[A-Za-z0-9_$)\]]/.test(prevChar);
        if (!isMemberAccess) continue;
        // Parse string literal value
        let strVal = null;
        try { strVal = JSON.parse(b.value.startsWith("'") ? '"' + b.value.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') + '"' : b.value); } catch {}
        if (strVal && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(strVal) && !JS_KEYWORDS.has(strVal)) {
          // Make sure it's not optional chaining `?.[`
          if (beforeBracket.endsWith('?.')) continue;
          a.value = a.value.slice(0, -1) + '.' + strVal;
          b.value = '';
          c.value = c.value.slice(1);
        }
      }
    }
  }

  rebuilt = simpTokens.map(t => t.value).join('');

  // Clean stray leading semicolons or empty parens artifacts if any
  rebuilt = rebuilt.replace(/^\s*;+/, '');

  // Format cleanly
  const formatted = prettyPrint(rebuilt);

  // Verify syntax!
  new vm.Script(formatted, { filename });

  // Verify zero leftover decoder calls or glued keyword-booleans
  const checkTokens = tokenize(formatted).filter(t => t.type === 'code').map(t => t.value).join(' ');
  const leftovers = checkTokens.match(callRe) || [];
  if (leftovers.length > 0) {
    throw new Error(`Leftover decoder calls in ${filename}: ${leftovers.slice(0, 5).join(', ')}`);
  }
  const glued = checkTokens.match(/\b(?:return|throw|case|typeof|void|delete|in|of|else|yield|await)(?:true|false|undefined)\b/g) || [];
  if (glued.length > 0) {
    throw new Error(`Glued keyword-booleans in ${filename}: ${glued.slice(0, 5).join(', ')}`);
  }

  return {
    status: 'deobfuscated',
    code: formatted,
    replaced,
    arrLen,
    aliases: aliases.size,
  };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const files = fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.js')).sort();
  const report = [];
  let ok = 0, plain = 0, failed = 0;

  for (const f of files) {
    const src = fs.readFileSync(path.join(SRC_DIR, f), 'utf8');
    try {
      const res = deobfuscateSource(src, f);
      fs.writeFileSync(path.join(OUT_DIR, f), res.code, 'utf8');
      if (res.status === 'deobfuscated') ok++; else plain++;
      report.push({ file: f, status: res.status, replaced: res.replaced, arrLen: res.arrLen, aliases: res.aliases, outBytes: res.code.length });
    } catch (e) {
      failed++;
      report.push({ file: f, status: 'FAILED', error: e.message });
      console.error(`FAIL ${f}: ${e.message}`);
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, '_report.json'), JSON.stringify({ ok, plain, failed, files: report }, null, 2));
  console.log(`Done: deobfuscated=${ok}, plain=${plain}, failed=${failed}`);
}

main();
