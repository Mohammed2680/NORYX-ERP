/* NORYX customer statement: reference-template renderer for view, print and exports. */
(function () {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
  const isAr = () => document.documentElement.lang !== 'en';
  const codeOf = (tx) => String(tx?.currencyCode || tx?.currency || 'YER').toUpperCase();
  const stateObject = () => {
    const raw = window.__DEBTIX_CUSTOMER_PROFILE_STATE__;
    try { return typeof raw?.signature === 'string' ? JSON.parse(raw.signature) : (raw || {}); } catch (_) { return {}; }
  };
  const transactions = () => {
    const s = stateObject();
    const list = Array.isArray(s.transactions) ? s.transactions : window.__debtixCustomerTransactions;
    return Array.isArray(list) ? list : [];
  };
  const settings = () => {
    let local = {};
    try { local = JSON.parse(localStorage.getItem('aman_settings') || '{}') || {}; } catch (_) {}
    try {
      const db = window.DB && typeof window.DB.getSettings === 'function' ? window.DB.getSettings() : {};
      return { ...local, ...(db || {}), invoiceIdentity: { ...(local.invoiceIdentity || {}), ...(db?.invoiceIdentity || {}) }, printSettings: { ...(local.printSettings || {}), ...(db?.printSettings || {}) } };
    } catch (_) { return local; }
  };
  const customer = () => {
    const s = stateObject();
    return String(s.customer?.name || s.customerName || $('#custName')?.textContent || $('#customerName')?.textContent || 'محمد').trim() || 'محمد';
  };
  const storeName = () => String(settings().shopName || settings().storeName || settings().businessName || settings().companyName || 'نوريكس').trim();
  const storeAddress = () => String(settings().address || settings().storeAddress || settings().businessAddress || $('#storeAddress')?.textContent || '—').trim();
  const storePhone = () => String(settings().phone || settings().storePhone || settings().businessPhone || $('#storePhone')?.textContent || '—').trim();
  const logoSrc = () => {
    const candidate = settings().invoiceIdentity?.logo;
    return /^data:image\/(png|jpeg|jpg|webp);base64,[a-z0-9+/=]+$/i.test(String(candidate || '')) ? String(candidate) : 'images/logo.png';
  };
  const isoDate = (v) => {
    const s = String(v || '').slice(0, 10); const m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    return m ? `${m[1]}/${String(m[2]).padStart(2, '0')}/${String(m[3]).padStart(2, '0')}` : (s || '—');
  };
  const sorted = () => transactions().map((tx, index) => {
    const debt = ['debt', 'invoice', 'sale'].includes(String(tx?.type || '').toLowerCase());
    const gross = num(tx?.amount ?? tx?.value ?? tx?.total);
    const discount = debt ? num(tx?.discount) : 0;
    return { ...tx, __index: index, __debt: debt, __debit: debt ? Math.max(0, gross - discount) : 0, __credit: debt ? 0 : Math.max(0, num(tx?.amount ?? tx?.value ?? tx?.paidAmount)), __date: tx?.date || tx?.createdAt || '', __description: tx?.reason || tx?.details || tx?.description || tx?.notes || '—' };
  }).sort((a, b) => String(a.__date).localeCompare(String(b.__date)) || a.__index - b.__index);
  const integer = (v) => Number(v || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const APP_URL = 'https://debtix.mtaltawaf.com/app';
  function addQr(root) { const box = root?.querySelector?.('[data-noryx-qr]'); if (!box || typeof window.QRCode !== 'function') return; new window.QRCode(box, { text: APP_URL, width: 30, height: 30, colorDark: '#06266d', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel?.M || 0 }); }
  const range = (list) => {
    const dates = list.map(x => String(x.__date || '').slice(0, 10)).filter(Boolean).sort();
    return { from: isoDate(dates[0] || new Date().toISOString().slice(0, 10)), to: isoDate(dates.at(-1) || new Date().toISOString().slice(0, 10)) };
  };
  const issued = () => {
    const d = new Date();
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  };
  function rowsForCode(code, list) {
    let balance = 0;
    const rows = list.filter(x => codeOf(x) === code).map(tx => {
      balance += tx.__debit - tx.__credit;
      return `<tr><td class="ref-details" dir="rtl">${esc(tx.__description)}</td><td class="ref-debit ${tx.__debit ? 'debit-value' : ''}" dir="ltr">${tx.__debit ? esc(integer(tx.__debit)) : ''}</td><td class="ref-credit ${tx.__credit ? 'credit-value' : ''}" dir="ltr">${tx.__credit ? esc(integer(tx.__credit)) : ''}</td><td class="ref-balance ${balance < 0 ? 'credit-balance' : 'debit-balance'}" dir="ltr">${esc(integer(balance))}</td><td class="ref-date" dir="ltr">${esc(isoDate(tx.__date))}</td></tr>`;
    }).join('');
    const totalDebit = list.filter(x => codeOf(x) === code).reduce((s, x) => s + x.__debit, 0);
    const totalCredit = list.filter(x => codeOf(x) === code).reduce((s, x) => s + x.__credit, 0);
    const finalBalance = totalDebit - totalCredit;
    return rows + `<tr class="ref-total"><td dir="rtl">إجمالي الحساب</td><td dir="ltr">${totalDebit ? esc(integer(totalDebit)) : '---'}</td><td dir="ltr">${totalCredit ? esc(integer(totalCredit)) : '---'}</td><td class="total-blue" dir="ltr">${esc(integer(finalBalance))}</td><td dir="ltr">${esc(isoDate(list.filter(x => codeOf(x) === code).at(-1)?.__date || new Date().toISOString()))}</td></tr>`;
  }
  function templateMarkup() {
    const list = sorted(); const codes = [...new Set(list.map(codeOf))];
    const code = codes[0] || 'YER'; const r = range(list); const rows = rowsForCode(code, list);
    const finalBalance = list.filter(x => codeOf(x) === code).reduce((sum, x) => sum + x.__debit - x.__credit, 0);
    const accountNotice = finalBalance > 0
      ? 'شكرًا لتعاملكم معنا نرجو منكم التكرم بالسداد.'
      : 'شكرًا لتعاملكم معنا.';
    return `<div class="reference-sheet" dir="rtl"><header class="reference-header"><div class="reference-shop"><b>${esc(storeName())}</b><b>العنوان: ${esc(storeAddress())}</b><b>رقم الهاتف: ${esc(storePhone())}</b></div><img class="reference-logo" src="${esc(logoSrc())}" alt="NORYX"><div class="reference-issued"><b>تاريخ الإصدار:</b><b dir="ltr">${esc(issued())}</b></div></header><div class="reference-rule"></div><main class="reference-main"><h1>كشف حساب: ${esc(customer())}</h1><h2>من تاريخ ${esc(r.from)}م الى تاريخ ${esc(r.to)}م</h2><table class="reference-table"><colgroup><col style="width:34%"><col style="width:15%"><col style="width:15%"><col style="width:20%"><col style="width:16%"></colgroup><thead><tr><th>التفاصيل</th><th>عليه</th><th>له</th><th>الرصيد</th><th>التاريخ</th></tr></thead><tbody>${rows || '<tr><td colspan="5">لا توجد حركات</td></tr>'}</tbody></table><p class="reference-thanks">${accountNotice}</p></main><footer class="reference-footer"><span class="reference-qr" data-noryx-qr aria-label="رابط تطبيق نوريكس"></span><span>تم الإنشاء بواسطة تطبيق نوريكس NORYX</span></footer></div>`;
  }
    const style = `<style>@font-face{font-family:NoryxCairo;src:url('fonts/Cairo-Regular.ttf') format('truetype');font-weight:400}@font-face{font-family:NoryxCairo;src:url('fonts/Cairo-Bold.ttf') format('truetype');font-weight:800}.noryx-independent-statement-root{position:relative;background:#fff;color:#050505;font-family:NoryxCairo,Cairo,Tahoma,sans-serif}.reference-sheet{position:relative;width:794px;height:1123px;min-height:1123px;background:#fff;overflow:hidden;box-sizing:border-box}.reference-header{height:165px;display:grid;grid-template-columns:1fr 150px 1fr;align-items:center;padding:18px 40px 8px;box-sizing:border-box;direction:ltr}.reference-shop,.reference-issued{display:flex;flex-direction:column;gap:8px;font-size:19px;line-height:1.45;direction:rtl}.reference-shop{grid-column:3;text-align:right}.reference-issued{grid-column:1;grid-row:1;text-align:left;direction:rtl}.reference-logo{grid-column:2;width:92px;height:92px;object-fit:contain;justify-self:center;transform:translateY(-35px)}.reference-rule{height:3px;background:#777;margin:0}.reference-main{padding:27px 30px 0;text-align:center}.reference-main h1{font-size:27px;line-height:1.3;margin:0 0 15px;font-weight:800}.reference-main h2{font-size:24px;line-height:1.35;margin:0 0 22px;font-weight:800}.reference-table{width:100%;border-collapse:collapse;table-layout:fixed;direction:rtl;font-size:16px;font-weight:800}.reference-table th{height:43px;background:#596f74;color:#fff;border:2px solid #a7a7a7;font-size:17px}.reference-table td{height:31px;padding:3px 5px;background:#fff;border:2px solid #b8b8b8;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.reference-table .ref-details{text-align:right}.reference-table .ref-date,.reference-table .ref-balance,.reference-table .ref-credit,.reference-table .ref-debit{text-align:center}.reference-table .debit-value{color:#aa3d53}.reference-table .credit-value{color:#4e9a73}.reference-table .debit-balance{color:#aa3d53}.reference-table .credit-balance{color:#4e9a73}.reference-table .ref-total td{background:#d7efd2;font-size:17px}.reference-table .ref-total .total-blue{color:#2c64a9}.reference-thanks{font-size:24px;font-weight:800;margin:48px 0 0}.reference-footer{position:absolute;bottom:0;left:0;right:0;height:42px;background:#06266d;color:#54e6bf;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;font-size:18px;font-weight:800;line-height:42px;direction:rtl}.reference-qr{width:30px;height:30px;padding:2px;background:#fff;display:inline-flex;align-items:center;justify-content:center;line-height:0}.reference-qr img,.reference-qr canvas{width:26px!important;height:26px!important;display:block}</style>`;
  function makeRoot(mode) { const root = document.createElement('div'); root.className = `noryx-independent-statement-root noryx-${mode}-root`; root.innerHTML = style + templateMarkup(); document.body.appendChild(root); addQr(root); return root; }
  async function pdfOrShare(share) { let root; try { if (!window.html2canvas || !window.jspdf?.jsPDF) throw new Error('PDF libraries unavailable'); root = makeRoot('pdf'); root.style.cssText = 'position:fixed;left:-100000px;top:0;width:794px;height:1123px;display:block'; await document.fonts?.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const canvas = await html2canvas(root.querySelector('.reference-sheet'), { scale: 2, backgroundColor: '#fff', logging: false, useCORS: true }); const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true }); pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, undefined, 'FAST'); const filename = isAr() ? 'كشف-حساب-العميل-نوريكس.pdf' : 'noryx-customer-statement.pdf'; const data = pdf.output('datauristring'); if (share && window.Android?.shareFile) window.Android.shareFile(data, filename, 'application/pdf', 'كشف حساب العميل'); else if (window.IS_ANDROID_APP && window.Android?.saveFile) window.Android.saveFile(data, filename, 'application/pdf'); else pdf.save(filename); } catch (e) { console.error('NORYX reference customer PDF failed', e); } finally { root?.remove(); } }
  function showStatement() { const section = $('#statementSection'); const groups = $('#statementGroups'); if (!section || !groups) return; const root = document.createElement('div'); root.className = 'noryx-independent-statement-root noryx-view-root'; root.innerHTML = style + templateMarkup(); groups.replaceChildren(root); section.hidden = false; section.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function word() { const filename = isAr() ? 'كشف-حساب-العميل-نوريكس.doc' : 'noryx-customer-statement.doc'; const data = 'data:application/msword;base64,' + btoa(unescape(encodeURIComponent(`<!doctype html><html dir="rtl"><head><meta charset="utf-8">${style}</head><body>${templateMarkup()}</body></html>`))); if (window.IS_ANDROID_APP && window.Android?.saveFile) window.Android.saveFile(data, filename, 'application/msword'); else { const a = document.createElement('a'); a.href = data; a.download = filename; a.click(); } }
  function excel() { const writer = window.XlsxWriter; if (!writer) return; const list = sorted(); let balance = 0; const rows = [['التفاصيل', 'عليه', 'له', 'الرصيد', 'التاريخ']]; list.forEach(tx => { balance += tx.__debit - tx.__credit; rows.push([tx.__description, tx.__debit || '', tx.__credit || '', balance, isoDate(tx.__date)]); }); rows.push(['إجمالي الحساب', list.reduce((s,x)=>s+x.__debit,0) || '---', list.reduce((s,x)=>s+x.__credit,0) || '---', balance, isoDate(list.at(-1)?.__date)]); const filename = 'كشف-حساب-العميل-نوريكس.xlsx'; const data = writer.createXlsxDataUrl ? writer.createXlsxDataUrl(rows, 'CustomerStatement') : writer.createXlsxBytes(rows, 'CustomerStatement'); const mime = writer.MIME_TYPE || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'; if (window.IS_ANDROID_APP && window.Android?.saveFile && typeof data === 'string') window.Android.saveFile(data, filename, mime); else { const a=document.createElement('a'); a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:mime})); a.download=filename; a.click(); } }
  function print() { const root = makeRoot('print'); root.style.cssText = 'position:static;display:block;width:794px;height:1123px;margin:0 auto'; const cleanup=()=>{root.remove();document.body.classList.remove('customer-print-statement');window.removeEventListener('afterprint',cleanup)}; document.body.classList.add('customer-print-statement'); window.addEventListener('afterprint',cleanup,{once:true}); window.print(); setTimeout(cleanup,1500); }
  const actions={quickPrintAction:print,printStatementAction:print,pdfStatementAction:()=>pdfOrShare(false),shareStatementAction:()=>pdfOrShare(true),wordStatementAction:word,excelStatementAction:excel,shareExcelStatementAction:excel};
  document.addEventListener('click', e=>{const b=e.target?.closest?.('button,a'); const fn=actions[b?.id]; if(!fn)return; e.preventDefault();e.stopImmediatePropagation();try{const r=fn();if(r?.catch)r.catch(console.error)}catch(err){console.error('NORYX reference statement action failed',err)}},true);
  window.NoryxCustomerStatement={install:()=>{},fallbackRender:showStatement,exportPdf:()=>pdfOrShare(false),exportExcel:excel,printStatement:print};
})();
