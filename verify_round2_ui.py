import asyncio, json, base64, os, sys
from playwright.async_api import async_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else '/home/ubuntu/work/noryx/editable-src/app/src/main/assets'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/r2shots'
os.makedirs(OUT, exist_ok=True)
NOW = 1764300000000
records = [
  {"entityType": "suppliers", "recordId": "s1", "payload": {"id": "s1", "name": "محمد"}, "modifiedAt": NOW},
  {"entityType": "products", "recordId": "p1", "payload": {"id": "p1", "name": "ماء", "unit": "حبة", "buyPrice": 100, "sellPrice": 150}, "modifiedAt": NOW},
  {"entityType": "purchases", "recordId": "pu1", "payload": {"id": "pu1", "supplierId": "s1", "supplierName": "محمد", "productId": "p1", "qty": 10, "unitCost": 100, "total": 1000, "paid": 400, "currencyCode": "YER", "date": "2026-11-29"}, "modifiedAt": NOW},
  {"entityType": "invoices", "recordId": "in1", "payload": {"id": "in1", "type": "supplier", "supplierId": "s1", "productId": "p1", "qty": 5, "total": 500, "paid": 500, "currencyCode": "YER", "date": "2026-11-29"}, "modifiedAt": NOW},
  {"entityType": "vouchers", "recordId": "v1", "payload": {"id": "v1", "type": "receipt", "number": "1001", "amount": 1500, "currencyCode": "YER", "date": "2026-11-29"}, "modifiedAt": NOW},
]
MOCK = """
window.__store = %s; window.__saved = [];
window.Android = new Proxy({
  getTradeRecords: () => JSON.stringify(window.__store),
  replaceTradeRecords: (j) => { const rows = JSON.parse(j); window.__saved.push(rows);
     rows.forEach(r => { const i = window.__store.findIndex(x => x.entityType===r.entityType && x.recordId===r.recordId); if (i<0) window.__store.push(r); else window.__store[i]=r; }); return true; },
  isCloudRestoreInProgress: () => false, isOfflineSessionActive: () => true,
  getCustomers: () => '[]', getRestorationState: () => 'idle',
}, { get: (t, k) => k in t ? t[k] : (() => '') });
""" % json.dumps(records, ensure_ascii=False)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/chromium', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 412, 'height': 900}, device_scale_factor=2)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(MOCK)
        await pg.goto('file://' + ROOT + '/trade-section.html')
        await pg.wait_for_timeout(1500)
        # supplier cards
        await pg.evaluate("document.querySelectorAll('.trade-panel').forEach(x=>x.classList.remove('active')); document.getElementById('panel-suppliers').classList.add('active'); document.getElementById('panel-suppliers').hidden=false")
        print('SUPPLIER_CARDS', await pg.inner_text('#supplierStats'))
        print('VOUCHER_CARDS', await pg.evaluate("document.getElementById('voucherStats')?.innerText"))
        for kind in ['addPurchaseBtn', 'addSaleBtn']:
            await pg.evaluate(f"document.getElementById('{kind}').click()")
            await pg.wait_for_timeout(600)
            fid = 'purchaseForm' if 'Purchase' in kind else 'saleForm'
            info = await pg.evaluate("""(() => { const i=[...document.querySelectorAll('input[name=unit]')].pop(); const f=i.closest('form'); i.value='1500'; i.dispatchEvent(new Event('input'));
               return {cls:i.className, host:i.parentElement.className, labels:[...f.querySelectorAll('label')].map(l=>l.textContent)}; })()""")
            print(fid, json.dumps(info, ensure_ascii=False))
            h = await pg.evaluate_handle("[...document.querySelectorAll('input[name=unit]')].pop().parentElement")
            await h.as_element().screenshot(path=f'{OUT}/{fid}-amount.png')
            await pg.goto(pg.url); await pg.wait_for_timeout(1200)
        opened = await pg.evaluate("""(() => { const b=[...document.querySelectorAll('button,a')].find(x=>/سند قبض|إضافة سند|سند جديد/.test(x.textContent)); if(b){b.click(); return b.textContent.trim();} return null; })()""")
        await pg.wait_for_timeout(600)
        print('voucher button', opened)
        vi = await pg.query_selector('input[name=amount]')
        if vi:
            await pg.evaluate("(()=>{const i=document.querySelector('input[name=amount]'); i.value='1500';})()")
            h = await vi.evaluate_handle('e=>e.parentElement')
            await h.as_element().screenshot(path=f'{OUT}/voucher-amount.png')
            print('voucher input class', await pg.evaluate("document.querySelector('input[name=amount]').className"))
        # image compression: 4000x3000 noisy image
        res = await pg.evaluate("""(async () => {
            const c=document.createElement('canvas'); c.width=4000; c.height=3000; const x=c.getContext('2d');
            const d=x.createImageData(4000,3000); for(let i=0;i<d.data.length;i++) d.data[i]=(Math.random()*255)|0; x.putImageData(d,0,0);
            const blob = await new Promise(r=>c.toBlob(r,'image/png'));
            const out = await window.DebtixTradeImage.compress(blob);
            return {inBytes: blob.size, outChars: out.length, prefix: out.slice(0,23)};
        })()""")
        print('IMAGE', res)
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
