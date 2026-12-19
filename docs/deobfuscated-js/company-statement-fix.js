/* NORYX company statement: isolated A4 renderer with explicit bidi boundaries. */
(function () {
  'use strict';
  const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => Array.from(root.querySelectorAll(s));
  const english = () => document.documentElement.lang === 'en' || (typeof currentUiLanguage === 'function' && currentUiLanguage() === 'en');
  const label = (ar, en) => english() ? en : ar;
  const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const clean = (v) => String(v == null ? '' : v).replace(/[\u00a0\u200b]/g, ' ').replace(/\s+/g, ' ').trim() || '—';

  function movementRows() {
    return qa('#companyList [data-company-movement-card], #companyList article.company-movement-row, #companyList .company-movement-card').map((card) => [
      clean(card.querySelector('time, [data-company-date]')?.textContent),
      clean(card.querySelector('h3, .company-movement-heading')?.textContent || clean(card.textContent).split('\n')[0]),
      clean(card.querySelector('.company-movement-meta, .company-movement-party')?.textContent),
      clean(card.querySelector('.company-movement-amount, [data-company-amount]')?.textContent),
      clean(card.querySelector('[data-company-source-type], .company-movement-category')?.textContent)
    ]);
  }
  function inventoryRows() {
    return qa('#companyInventoryList .inventory-stat-card, #companyInventoryList [data-inventory-product], #companyInventoryList article').map((card) => [
      clean(card.querySelector('.inventory-product-name, .inventory-stat-title, h3, h4, strong')?.textContent || clean(card.textContent).split('·')[0]),
      clean(card.querySelector('.inventory-stat-value, [data-inventory-quantity], .inventory-quantity')?.textContent),
      clean(card.textContent)
    ]);
  }
  const dataRows = () => ({ movement: movementRows(), inventory: inventoryRows() });
  function settings() {
    let local = {};
    try { local = JSON.parse(localStorage.getItem('aman_settings') || '{}') || {}; } catch (_) {}
    try {
      const db = window.DB && typeof window.DB.getSettings === 'function' ? window.DB.getSettings() : {};
      return { ...local, ...(db || {}), invoiceIdentity: { ...(local.invoiceIdentity || {}), ...(db?.invoiceIdentity || {}) } };
    } catch (_) { return local; }
  }
  const storeName = () => clean(settings().shopName || settings().storeName || settings().businessName || settings().companyName || 'نوريكس');
  const storeAddress = () => clean(settings().address || settings().storeAddress || settings().businessAddress);
  const storePhone = () => clean(settings().phone || settings().storePhone || settings().businessPhone);
  const logoSrc = () => {
    const candidate = settings().invoiceIdentity?.logo;
    return /^data:image\/(png|jpeg|jpg|webp);base64,[a-z0-9+/=]+$/i.test(String(candidate || '')) ? String(candidate) : 'images/logo.png';
  };
  const APP_URL = 'https://debtix.mtaltawaf.com/app';
  function addQr(root) { const box = root?.querySelector?.('[data-noryx-qr]'); if (!box || typeof window.QRCode !== 'function') return; new window.QRCode(box, { text: APP_URL, width: 30, height: 30, colorDark: '#06266d', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel?.M || 0 }); }

  function saveAndroid(dataUrl, filename, mime) {
    try {
      if (!(window.IS_ANDROID_APP && window.Android && typeof window.Android.saveFile === 'function')) return false;
      const result = window.Android.saveFile(dataUrl, filename, mime);
      const parsed = typeof result === 'string' ? JSON.parse(result) : result;
      return !!parsed?.success;
    } catch (_) { return false; }
  }
  function download(data, filename, mime) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Never mix Arabic and numbers in one bidi run. Each logical value gets its own block.
  function bidiMarkup(value, baseDir) {
    const raw = clean(value);
    const parts = raw.split(/(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,3}(?:,\d{3})*(?:\.\d+)?)/g).filter((part) => part !== '');
    return parts.map((part) => /^\d/.test(part) ? `<bdi class="cell-part-number" dir="ltr">${esc(part)}</bdi>` : `<bdi class="cell-part-text" dir="${baseDir}">${esc(part)}</bdi>`).join('');
  }
  function cellMarkup(value, column, heading) {
    const raw = clean(value);
    const numeric = !heading && (english() || column === 1 || column === 4 || /^[0-9]/.test(raw));
    const dir = numeric ? 'ltr' : (english() ? 'ltr' : 'rtl');
    const cls = heading ? 'table-heading-cell' : 'table-body-cell';
    return `<${heading ? 'th' : 'td'} class="${cls}" dir="${dir}"><span class="cell-text" dir="${dir}">${heading ? esc(raw) : bidiMarkup(raw, dir)}</span></${heading ? 'th' : 'td'}>`;
  }
  function table(headers, body, widths, section) {
    const cols = `<colgroup>${widths.map((w) => `<col style="width:${w}%">`).join('')}</colgroup>`;
    const empty = `<tr><td colspan="${headers.length}" class="empty-cell" dir="${english() ? 'ltr' : 'rtl'}">${esc(label('لا توجد بيانات', 'No data'))}</td></tr>`;
    return `<table class="noryx-statement-table ${section}">${cols}<thead><tr>${headers.map((h, i) => cellMarkup(h, i, true)).join('')}</tr></thead><tbody>${body.length ? body.map((row) => `<tr>${row.map((v, i) => cellMarkup(v, i, false)).join('')}</tr>`).join('') : empty}</tbody></table>`;
  }
  function page(data) {
    const rtl = !english();
    const movementHeaders = rtl ? ['المصدر', 'المبلغ', 'الطرف / البيان', 'الحركة', 'التاريخ'] : ['Source', 'Amount', 'Party / Details', 'Movement', 'Date'];
    const inventoryHeaders = rtl ? ['الصنف', 'الكمية / الرصيد', 'التفاصيل'] : ['Item', 'Quantity / Balance', 'Details'];
    const movementDisplay = data.movement.map((row) => [row[4], row[3], row[2], row[1], row[0]]);
    const inventoryDisplay = data.inventory.map((row) => [row[0], row[1], row[2]]);
    const node = document.createElement('div'); node.id = 'noryx-company-statement-export';
    node.innerHTML = `<style>
      @font-face{font-family:NoryxCairo;src:url('fonts/Cairo-Regular.ttf') format('truetype');font-weight:400;font-display:block}
      @font-face{font-family:NoryxCairo;src:url('fonts/Cairo-SemiBold.ttf') format('truetype');font-weight:600;font-display:block}
      @font-face{font-family:NoryxCairo;src:url('fonts/Cairo-Bold.ttf') format('truetype');font-weight:800;font-display:block}
      *{box-sizing:border-box}.sheet{position:relative;width:794px;height:1123px;min-height:1123px;padding:0;background:#fff;color:#050505;font-family:NoryxCairo,Cairo,Tahoma,sans-serif;direction:${rtl ? 'rtl' : 'ltr'};overflow:hidden}
      .reference-header{height:165px;display:grid;grid-template-columns:1fr 150px 1fr;align-items:center;padding:18px 40px 8px;direction:ltr}.reference-shop,.reference-issued{display:flex;flex-direction:column;gap:8px;font-size:19px;line-height:1.45;direction:rtl}.reference-shop{grid-column:3;text-align:right}.reference-issued{grid-column:1;grid-row:1;text-align:left}.reference-logo{grid-column:2;width:92px;height:92px;object-fit:contain;justify-self:center;transform:translateY(-28px)}.reference-rule{height:3px;background:#777}.reference-main{padding:27px 30px 0;text-align:center}.reference-main h1{font-size:27px;line-height:1.3;margin:0 0 15px;font-weight:800}.reference-main h2{font-size:24px;line-height:1.35;margin:0 0 22px;font-weight:800}
      .section{font-size:20px;line-height:1.35;font-weight:800;margin:0 0 12px}.noryx-statement-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px;font-weight:800;direction:${rtl ? 'rtl' : 'ltr'};margin:0 0 20px}.noryx-statement-table th{height:43px;background:#596f74;color:#fff;border:2px solid #a7a7a7;font-size:15px}.noryx-statement-table td{min-height:31px;height:auto;padding:6px 5px;background:#fff;border:2px solid #b8b8b8;line-height:1.35;white-space:normal;overflow:visible;overflow-wrap:anywhere;vertical-align:middle}.noryx-statement-table td[dir=rtl],.noryx-statement-table th[dir=rtl]{direction:rtl;unicode-bidi:isolate;text-align:right}.noryx-statement-table td[dir=ltr],.noryx-statement-table th[dir=ltr]{direction:ltr;unicode-bidi:isolate;text-align:center;font-variant-numeric:tabular-nums}.cell-text{display:block;line-height:1.45;unicode-bidi:plaintext;white-space:normal;overflow-wrap:anywhere}.cell-part-text,.cell-part-number{white-space:normal;unicode-bidi:isolate}.noryx-statement-table th .cell-text{font-weight:800}.empty-cell{text-align:center!important;color:#667085}.company-section{background:#d7efd2;padding:7px 10px;text-align:right}.reference-footer{position:absolute;bottom:0;left:0;right:0;height:42px;background:#06266d;color:#54e6bf;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;font-size:18px;font-weight:800;line-height:42px;direction:rtl}.reference-qr{width:30px;height:30px;padding:2px;background:#fff;display:inline-flex;align-items:center;justify-content:center;line-height:0}.reference-qr img,.reference-qr canvas{width:26px!important;height:26px!important;display:block}
    </style><div class="sheet"><header class="reference-header"><div class="reference-shop"><b>${esc(storeName())}</b><b>${esc(label('العنوان: ', 'Address: '))}${esc(storeAddress())}</b><b>${esc(label('رقم الهاتف: ', 'Phone: '))}${esc(storePhone())}</b></div><img class="reference-logo" src="${esc(logoSrc())}" alt="NORYX"><div class="reference-issued"><b>${esc(label('تاريخ الإصدار:', 'Issued:'))}</b><b dir="ltr">${esc(new Date().toLocaleDateString(rtl ? 'en-CA' : 'en-US'))}</b></div></header><div class="reference-rule"></div><main class="reference-main"><h1>${esc(label('كشف حركة الشركة', 'Company Activity Statement'))}</h1><h2>${esc(label('الحركات وجرد الأصناف', 'Movements and Inventory'))}</h2><div class="section company-section">${esc(label('جدول الحركات', 'Movements'))}</div>${table(movementHeaders, movementDisplay, [18, 15, 25, 25, 17], 'movement-table')}<div class="section company-section">${esc(label('جدول جرد الأصناف', 'Inventory'))}</div>${table(inventoryHeaders, inventoryDisplay, [33, 22, 45], 'inventory-table')}</main><footer class="reference-footer"><span class="reference-qr" data-noryx-qr aria-label="رابط تطبيق نوريكس"></span><span>تم الإنشاء بواسطة تطبيق نوريكس NORYX</span></footer></div>`;
    return node;
  }

  async function exportPdf() {
    let node;
    try {
      if (!window.html2canvas || !window.jspdf?.jsPDF) throw new Error('PDF libraries unavailable');
      node = page(dataRows()); node.style.cssText = 'position:fixed;left:-100000px;top:0;width:794px;display:block;background:#fff;'; document.body.appendChild(node); addQr(node);
      await document.fonts?.ready; await Promise.all(['400 16px NoryxCairo', '600 16px NoryxCairo', '800 16px NoryxCairo'].map((f) => document.fonts?.load?.(f)));
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const canvas = await html2canvas(node.querySelector('.sheet'), { scale: 2, backgroundColor: '#fff', logging: false });
      const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      const margin = 10, w = 190, h = 277, ratio = canvas.height / canvas.width, iw = Math.min(w, h / ratio), ih = iw * ratio;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin + (w - iw) / 2, margin, iw, ih, undefined, 'FAST');
      const filename = english() ? 'noryx-company-statement.pdf' : 'كشف-حركة-الشركة-نوريكس.pdf'; const data = pdf.output('datauristring');
      if (!saveAndroid(data, filename, 'application/pdf')) pdf.save(filename);
      window.toast?.('success', label('تم حفظ كشف حركة الشركة بصيغة PDF', 'Company statement PDF saved'));
    } catch (e) { console.error('NORYX company PDF failed', e); window.toast?.('error', label('تعذر إنشاء كشف حركة الشركة PDF', 'Unable to create company statement PDF')); }
    finally { node?.remove(); }
  }
  function exportExcel() {
    try {
      const writer = window.XlsxWriter; if (!writer) throw new Error('XlsxWriter unavailable'); const data = dataRows();
      const mh = english() ? ['Date', 'Movement', 'Party / Details', 'Amount', 'Source'] : ['التاريخ', 'الحركة', 'الطرف / البيان', 'المبلغ', 'المصدر'];
      const ih = english() ? ['Item', 'Quantity / Balance', 'Details'] : ['الصنف', 'الكمية / الرصيد', 'التفاصيل'];
      const rows = [[label('كشف حركة الشركة', 'Company Activity Statement')], mh, ...data.movement, [], [label('جرد الأصناف', 'Inventory')], ih, ...data.inventory];
      const filename = english() ? 'noryx-company-statement.xlsx' : 'كشف-حركة-الشركة-نوريكس.xlsx'; const mime = writer.MIME_TYPE || MIME;
      const x = writer.createXlsxDataUrl ? writer.createXlsxDataUrl(rows, 'CompanyStatement') : writer.createXlsxBytes(rows, 'CompanyStatement');
      if (!saveAndroid(x, filename, mime)) download(x, filename, mime); window.toast?.('success', label('تم حفظ كشف حركة الشركة بصيغة Excel', 'Company statement Excel saved'));
    } catch (e) { console.error('NORYX company Excel failed', e); window.toast?.('error', label('تعذر إنشاء ملف Excel', 'Unable to create Excel file')); }
  }
  function openStatement() {
    let section = q('#companyStatementSection');
    if (!section) { section = document.createElement('section'); section.id = 'companyStatementSection'; section.className = 'trade-section'; section.innerHTML = `<div class="section-heading-row"><h2>${label('كشف حركة الشركة', 'Company Activity Statement')}</h2><button type="button" class="trade-btn secondary" data-company-statement-close>${label('إغلاق', 'Close')}</button></div><div class="trade-toolbar"><button type="button" class="trade-btn secondary" data-company-statement-excel>Excel</button><button type="button" class="trade-btn secondary" data-company-statement-pdf>PDF</button></div><div data-company-statement-body></div>`; q('#panel-company')?.appendChild(section); section.querySelector('[data-company-statement-close]').onclick = () => section.remove(); section.querySelector('[data-company-statement-excel]').onclick = exportExcel; section.querySelector('[data-company-statement-pdf]').onclick = exportPdf; }
    const view = page(dataRows()); section.querySelector('[data-company-statement-body]').innerHTML = view.querySelector('.sheet').outerHTML; addQr(section); section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function replace(id, fn) { const old = document.getElementById(id); if (!old || old.dataset.noryxExportFixed) return; const fresh = old.cloneNode(true); fresh.dataset.noryxExportFixed = '1'; old.replaceWith(fresh); fresh.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); fn(); }, true); }
  function install() { replace('exportCompanyBtn', exportExcel); replace('exportCompanyBtn2', exportExcel); replace('pdfCompanyBtn', exportPdf); const panel = q('#panel-company'); if (panel && !q('[data-open-company-statement]', panel)) { const toolbar = panel.querySelector('.trade-toolbar'); if (toolbar) { const b = document.createElement('button'); b.type = 'button'; b.className = 'trade-btn secondary'; b.dataset.openCompanyStatement = '1'; b.textContent = label('كشف الحركة', 'Statement'); b.onclick = openStatement; toolbar.appendChild(b); } } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true }); else install();
  new MutationObserver(install).observe(document.documentElement, { childList: true, subtree: true });
  window.NoryxCompanyStatement = { exportExcel, exportPdf, openStatement, install };
})();
