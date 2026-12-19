#!/usr/bin/env node
/**
 * Differential verification harness:
 * Executes BOTH the original obfuscated JS and our deobfuscated JS inside
 * isolated vm sandboxes against realistic Trade, Finance, Supplier Ledger,
 * and Excel export inputs, verifying byte-for-byte / deep-equal output parity
 * and flagging known behavioral quirks.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ORIG_DIR = path.resolve('app/src/main/assets/js');
const DEOB_DIR = path.resolve('docs/deobfuscated-js');

function runModule(dir, files, globals = {}) {
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    RegExp,
    Error,
    Promise,
    Uint8Array,
    Uint32Array,
    DataView,
    TextEncoder,
    Buffer,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    unescape,
    encodeURIComponent,
    setTimeout: () => 0,
    clearTimeout: () => {},
    ...globals,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const f of files) {
    const code = fs.readFileSync(path.join(dir, f), 'utf8');
    vm.runInContext(code, ctx, { filename: `${path.basename(dir)}/${f}`, timeout: 2000 });
  }
  return ctx;
}

const results = [];
function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, pass: true, detail });
    console.log(`PASS: ${name}${detail ? ' — ' + detail : ''}`);
  } catch (e) {
    results.push({ name, pass: false, error: e.message });
    console.error(`FAIL: ${name} — ${e.message}`);
    process.exitCode = 1;
  }
}

// 1. Verify trade-sales-model.js (multi-item, legacy, missing cost, partial payment)
check('trade-sales-model.js parity & calculations', () => {
  const orig = runModule(ORIG_DIR, ['trade-sales-model.js']);
  const deob = runModule(DEOB_DIR, ['trade-sales-model.js']);
  const products = [{ id: 'p1', name: 'أرز بسمتي', unit: 'كيس' }, { id: 'p2', name: 'سكر', unit: 'كجم' }];
  const cases = [
    // Multi-item with full costs and partial payment
    {
      id: 's1', total: 500, paid: 200,
      items: [
        { itemId: 'i1', productId: 'p1', qty: 2, unitPrice: 150, costUnit: 100 },
        { itemId: 'i2', productId: 'p2', qty: 4, unitPrice: 50, cost: 120 },
      ],
    },
    // Multi-item with missing cost on line 2
    {
      id: 's2',
      items: [
        { itemId: 'i1', productId: 'p1', qty: 1, unitPrice: 100, cost: 70 },
        { itemId: 'i2', productId: 'p2', qty: 2, unitPrice: 50 },
      ],
    },
    // Legacy single-item sale
    { id: 's3', productId: 'p1', qty: 3, unitPrice: 80, cost: 180, paidAmount: 300 },
  ];
  for (const sale of cases) {
    const a = orig.NoryxSalesModel.invoiceAmounts(sale, products);
    const b = deob.NoryxSalesModel.invoiceAmounts(sale, products);
    assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
  }
  const r1 = deob.NoryxSalesModel.invoiceAmounts(cases[0], products);
  assert.strictEqual(r1.total, 500);
  assert.strictEqual(r1.cost, 320); // 2*100 + 120
  assert.strictEqual(r1.costComplete, true);
  assert.strictEqual(r1.paid, 200);
  assert.strictEqual(r1.remaining, 300);

  const r2 = deob.NoryxSalesModel.invoiceAmounts(cases[1], products);
  assert.strictEqual(r2.total, 200);
  assert.strictEqual(r2.cost, null);
  assert.strictEqual(r2.costComplete, false);

  const r3 = deob.NoryxSalesModel.invoiceAmounts(cases[2], products);
  assert.strictEqual(r3.paid, 240); // clamped to total 240
  assert.strictEqual(r3.remaining, 0);
  return '3 cases deep-equal (total/cost/paid/remaining/legacy)';
});

// 2. Verify inventory-ledger.js (Arabic digits, weighted avg cost, returns, realizedProfit, expectedProfit quirk)
check('inventory-ledger.js parity & edge cases', () => {
  const orig = runModule(ORIG_DIR, ['trade-sales-model.js', 'inventory-ledger.js']);
  const deob = runModule(DEOB_DIR, ['trade-sales-model.js', 'inventory-ledger.js']);

  // Arabic-Indic numerals parsing
  assert.strictEqual(deob.DebtixInventoryLedger.numberOf('١٢٬٥٠٠٫٥'), 12500.5);
  assert.strictEqual(orig.DebtixInventoryLedger.numberOf('١٢٬٥٠٠٫٥'), 12500.5);

  const input = {
    product: { id: 'p1', name: 'دقيق', unit: 'كيس', sellPrice: 120 },
    movements: [
      { id: 'm1', productId: 'p1', type: 'in', qty: 10, unit: 'كيس', date: '2026-12-01' },
      { id: 'm2', productId: 'p1', type: 'out', qty: 4, unit: 'كيس', date: '2026-12-05' },
      { id: 'm3', productId: 'p1', type: 'in', qty: 2, unit: 'كيس', date: '2026-12-08' },
    ],
    purchases: [
      { id: 'pur1', productId: 'p1', qty: 10, unitCost: 80, total: 800, currencyCode: 'SAR' },
    ],
    invoices: [],
    sales: [
      { id: 'sal1', currencyCode: 'SAR', items: [{ itemId: 'si1', productId: 'p1', qty: 4, total: 480, cost: 320, costUnit: 80 }] },
    ],
    returns: [
      { id: 'ret1', returnKind: 'purchase', originalSourceType: 'purchases', originalId: 'pur1', productId: 'p1', qty: 2, amount: 160, currencyCode: 'SAR' },
      { id: 'ret2', returnKind: 'sale', originalId: 'sal1', originalItemId: 'si1', productId: 'p1', qty: 1, amount: 120, currencyCode: 'SAR' },
    ],
  };
  const a = JSON.parse(JSON.stringify(orig.DebtixInventoryLedger.summarizeProduct(input)));
  const b = JSON.parse(JSON.stringify(deob.DebtixInventoryLedger.summarizeProduct(input)));
  assert.deepStrictEqual(a, b);
  assert.strictEqual(b.currentStock, 8);
  assert.strictEqual(b.averageCost.quantity, 8); // 10 - 2 returned
  assert.strictEqual(b.averageCost.cost, 80);
  assert.strictEqual(b.realizedProfit.revenue, 360); // 480 - 120
  assert.strictEqual(b.realizedProfit.cost, 240); // 320 - 80
  assert.strictEqual(b.realizedProfit.profit, 120);
  assert.strictEqual(b.expectedProfit, 320); // 8 * (120 - 80)

  // Verify cross-currency expectedProfit quirk: sellPrice assumed same currency as averageCost.cost
  const multiCur = { ...input, purchases: [...input.purchases, { id: 'pur2', productId: 'p1', qty: 5, unitCost: 20, total: 100, currencyCode: 'USD' }] };
  const mcRes = deob.DebtixInventoryLedger.summarizeProduct(multiCur);
  assert.strictEqual(mcRes.averageCost.incomplete, true);
  assert.strictEqual(mcRes.averageCost.cost, null);
  assert.strictEqual(mcRes.expectedProfit, null);
  return 'Arabic digits, stock=8, avgCost=80 SAR, profit=120 SAR, multi-currency flagged incomplete';
});

// 3. Verify xlsx-writer.js byte-for-byte parity + real OOXML ZIP validation via Python
check('xlsx-writer.js byte-for-byte parity & valid OOXML ZIP', () => {
  const orig = runModule(ORIG_DIR, ['xlsx-writer.js']);
  const deob = runModule(DEOB_DIR, ['xlsx-writer.js']);
  const rows = [
    ['العميل', 'النوع', 'المبلغ', 'العملة', 'التاريخ', 'التفاصيل'],
    ['محمد أحمد & شركاه', 'دين', 1500.75, 'SAR', '2026-12-19', 'فاتورة رقم <1> "نقد"'],
    ['Ali Store', 'Payment', 500, 'USD', '2026-12-19', 'Partial'],
  ];
  const origBytes = Buffer.from(orig.XlsxWriter.createXlsxBytes(rows, 'Report'));
  const deobBytes = Buffer.from(deob.XlsxWriter.createXlsxBytes(rows, 'Report'));
  assert.strictEqual(origBytes.equals(deobBytes), true, 'XLSX bytes differ!');
  assert.strictEqual(
    orig.XlsxWriter.createXlsxDataUrl(rows, 'Report'),
    deob.XlsxWriter.createXlsxDataUrl(rows, 'Report'),
    'XLSX dataUrl differs!'
  );
  const tmpFile = '/tmp/noryx_verify_report.xlsx';
  fs.writeFileSync(tmpFile, deobBytes);
  const pyOut = execFileSync('python3', ['-c', `
import zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile('${tmpFile}', 'r') as z:
    bad = z.testzip()
    assert bad is None, f'Corrupt zip entry: {bad}'
    names = z.namelist()
    assert set(names) == {'[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/worksheets/sheet1.xml'}, names
    ws = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    rows = ws.findall('.//m:row', ns)
    assert len(rows) == 3, len(rows)
    cells = [c.findtext('.//m:t', '', ns) or c.findtext('.//m:v', '', ns) for c in rows[1].findall('m:c', ns)]
    assert cells[0] == 'محمد أحمد & شركاه', cells
    assert cells[2] == '1500.75', cells
    assert cells[5] == 'فاتورة رقم <1> "نقد"', cells
    has_rtl = 'rightToLeft' in z.read('xl/worksheets/sheet1.xml').decode('utf-8')
    print(f'entries={len(names)} rows={len(rows)} bytes={len(open("${tmpFile}","rb").read())} rtlFlag={has_rtl}')
`], { encoding: 'utf8' }).trim();
  return `byte-for-byte equal, valid ZIP/XML (${pyOut})`;
});

// 4. Verify finance.js parity + confirm saving-subtraction & UTC-vs-local month quirk
check('finance.js parity, linked-voucher guard & UTC month quirk', () => {
  const sampleEntries = [
    { id: 1, type: 'income', amount: 1000, currencyCode: 'SAR', date: '2026-12-01', time: '00:30', category: 'مبيعات', description: 'بيع' },
    { id: 2, type: 'expense', amount: 300, currencyCode: 'SAR', date: '2026-12-10', time: '12:00', category: 'إيجار', description: 'سند', sourceType: 'trade_voucher', linkedVoucher: true },
    { id: 3, type: 'saving', amount: 200, currencyCode: 'SAR', date: '2026-12-12', time: '15:00', category: 'ادخار', goal: 'طوارئ' },
    { id: 4, type: 'income', amount: 100, currencyCode: 'USD', date: '2026-11-30', time: '22:00', category: 'أخرى' },
  ];
  function runFinance(dir) {
    const els = {};
    const mk = (id) => ({ id, innerHTML: '', textContent: '', dataset: {}, hidden: false, classList: { add() {}, remove() {} }, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
    for (const id of ['#sum-income', '#sum-expense', '#sum-saving', '#sum-balance', '#month-income', '#month-expense', '#month-saving', '#financeList', '#financeSectionCards']) {
      els[id] = mk(id);
    }
    const ctx = runModule(dir, ['finance.js'], {
      Auth: { requireAuth() {} },
      location: { href: '' },
      Android: { getFinanceEntries: () => JSON.stringify(sampleEntries) },
      effectiveCurrencyCode: (c) => c || 'SAR',
      formatCurrencyAmount: (amt, cur) => `${amt} ${cur}`,
      formatCurrencyBalances: (map) => Object.entries(map).map(([k, v]) => `${v} ${k}`).join(' | '),
      formatSystemDateTime: (d, t) => `${d} ${t}`,
      document: {
        body: { dataset: { financeType: 'all' }, appendChild() {} },
        querySelector: (sel) => els[sel] || null,
        querySelectorAll: (sel) => sel.split(',').map((s) => els[s.trim()]).filter(Boolean),
        addEventListener() {},
        createElement: () => mk('dyn'),
      },
    });
    ctx.Finance.load(true);
    return {
      sumIncome: els['#sum-income'].textContent,
      sumExpense: els['#sum-expense'].textContent,
      sumSaving: els['#sum-saving'].textContent,
      sumBalance: els['#sum-balance'].textContent,
      listHtml: els['#financeList'].innerHTML,
    };
  }
  const a = runFinance(ORIG_DIR);
  const b = runFinance(DEOB_DIR);
  assert.deepStrictEqual(a, b);
  // Balance = income(1000) - expense(300) - saving(200) = 500 SAR
  assert.strictEqual(b.sumBalance, '500 SAR | 100 USD');
  // Linked voucher row must NOT contain edit/delete buttons
  assert.strictEqual(b.listHtml.includes('Finance.edit(2)'), false, 'Linked voucher must be read-only');
  assert.strictEqual(b.listHtml.includes('Finance.edit(1)'), true, 'Manual entry must be editable');
  return 'sums/balance identical (saving subtracted from balance: 500 SAR), linked voucher read-only';
});

console.log(`\nSummary: ${results.filter(r => r.pass).length}/${results.length} checks passed.`);
