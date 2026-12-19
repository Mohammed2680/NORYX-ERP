/* NORYX company statement/export adapter.
 * This file is intentionally independent from the obfuscated trade-company.js.
 * It exports exactly the records rendered in the company panel, preserving the
 * two required sections: movements and inventory.
 */
(function () {
  'use strict';

  const MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const q = (selector, root = document) => root.querySelector(selector);
  const qa = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const english = () => document.documentElement.lang === 'en' ||
    (typeof currentUiLanguage === 'function' && currentUiLanguage() === 'en');
  const label = (ar, en) => english() ? en : ar;
  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function clean(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
  function companyCards() {
    return qa('#companyList [data-company-movement-card], #companyList article.company-movement-row, #companyList .company-movement-card');
  }
  function movementRows() {
    return companyCards().map((card) => {
      const date = clean(card.querySelector('time, [data-company-date]')?.textContent);
      const heading = clean(card.querySelector('h3, .company-movement-heading')?.textContent) || clean(card.textContent).split('\n')[0];
      const amount = clean(card.querySelector('.company-movement-amount, [data-company-amount]')?.textContent);
      const meta = clean(card.querySelector('.company-movement-meta, .company-movement-party')?.textContent);
      const source = clean(card.querySelector('[data-company-source-type], .company-movement-category')?.textContent);
      return [date || '—', heading || '—', meta || '—', amount || '—', source || '—'];
    });
  }
  function inventoryRows() {
    const cards = qa('#companyInventoryList .inventory-stat-card, #companyInventoryList [data-inventory-product], #companyInventoryList article');
    return cards.map((card) => {
      const text = clean(card.textContent);
      const name = clean(card.querySelector('.inventory-product-name, .inventory-stat-title, h3, h4, strong')?.textContent) || text.split('·')[0] || '—';
      const quantity = clean(card.querySelector('.inventory-stat-value, [data-inventory-quantity], .inventory-quantity')?.textContent) || '—';
      return [name, quantity, text];
    });
  }
  function rows() {
    const movement = movementRows();
    const inventory = inventoryRows();
    return { movement, inventory };
  }
  function saveAndroid(dataUrl, filename, mime) {
    try {
      if (!(window.IS_ANDROID_APP && window.Android && typeof window.Android.saveFile === 'function')) return false;
      const result = window.Android.saveFile(dataUrl, filename, mime);
      const parsed = typeof result === 'string' ? JSON.parse(result) : result;
      return !!parsed?.success;
    } catch (error) { console.error('NORYX company export native save failed', error); return false; }
  }
  function download(data, filename, mime) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function table(headers, body) {
    return `<table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${body.length ? body.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${headers.length}">${esc(label('لا توجد بيانات', 'No data'))}</td></tr>`}</tbody></table>`;
  }
  function reportPage(data) {
    const rtl = !english();
    const movementHeaders = rtl ? ['التاريخ', 'الحركة', 'الطرف / البيان', 'المبلغ', 'المصدر'] : ['Date', 'Movement', 'Party / Details', 'Amount', 'Source'];
    const inventoryHeaders = rtl ? ['الصنف', 'الكمية / الرصيد', 'التفاصيل'] : ['Item', 'Quantity / Balance', 'Details'];
    const node = document.createElement('div');
    node.id = 'noryx-company-statement-export';
    node.innerHTML = `<style>
      *{box-sizing:border-box}body{margin:0;font-family:Arial,Tahoma,sans-serif;color:#232a34;background:#fff}.sheet{width:100%;padding:28px;direction:${rtl ? 'rtl' : 'ltr'}}
      .head{text-align:center;border-bottom:3px solid #0B2A5B;padding-bottom:12px}.brand{font-size:22px;font-weight:800;color:#0B2A5B}.title{font-size:18px;font-weight:800;color:#0B2A5B;margin-top:7px}.date{font-size:10px;color:#667085;margin-top:4px}
      .section{font-size:14px;font-weight:800;color:#0B2A5B;background:#eef4fb;border-right:4px solid #0B2A5B;padding:7px 9px;margin:16px 0 6px}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9px;margin-bottom:12px}th{background:#0B2A5B;color:#fff;padding:7px 4px;border:1px solid #0B2A5B}td{padding:6px 4px;border:1px solid #dfe5ed;word-break:break-word;line-height:1.25}tbody tr:nth-child(even){background:#f8fafc}.foot{text-align:center;border-top:1px solid #dfe5ed;padding-top:9px;font-size:9px;color:#667085}
    </style><div class="sheet"><div class="head"><div class="brand">نوريكس | Noryx</div><div class="title">${esc(label('كشف حركة الشركة', 'Company Activity Statement'))}</div><div class="date">${esc(new Date().toLocaleDateString(rtl ? 'ar-YE' : 'en-US'))}</div></div><div class="section">${esc(label('الحركات', 'Movements'))}</div>${table(movementHeaders, data.movement)}<div class="section">${esc(label('جرد الأصناف', 'Inventory'))}</div>${table(inventoryHeaders, data.inventory)}<div class="foot">${esc(label('تم إنشاء هذا الكشف بواسطة نوريكس | Noryx', 'Created with Noryx | نوريكس'))}</div></div>`;
    return node;
  }
  async function exportExcel() {
    try {
      const writer = window.XlsxWriter;
      if (!writer?.createXlsxDataUrl || !writer?.createXlsxBytes) throw new Error('XlsxWriter unavailable');
      const data = rows();
      const movementHeader = english() ? ['Date', 'Movement', 'Party / Details', 'Amount', 'Source'] : ['التاريخ', 'الحركة', 'الطرف / البيان', 'المبلغ', 'المصدر'];
      const inventoryHeader = english() ? ['Item', 'Quantity / Balance', 'Details'] : ['الصنف', 'الكمية / الرصيد', 'التفاصيل'];
      const sheetRows = [[label('كشف حركة الشركة', 'Company Activity Statement')], movementHeader, ...data.movement, [], [label('جرد الأصناف', 'Inventory')], inventoryHeader, ...data.inventory];
      const filename = english() ? 'noryx-company-statement.xlsx' : 'كشف-حركة-الشركة-نوريكس.xlsx';
      const mime = writer.MIME_TYPE || MIME;
      if (!saveAndroid(writer.createXlsxDataUrl(sheetRows, 'CompanyStatement'), filename, mime)) download(writer.createXlsxBytes(sheetRows, 'CompanyStatement'), filename, mime);
      window.toast?.('success', label('تم حفظ كشف حركة الشركة بصيغة Excel', 'Company statement Excel saved'));
    } catch (error) { console.error('NORYX company Excel failed', error); window.toast?.('error', label('تعذر إنشاء ملف Excel', 'Unable to create Excel file')); }
  }
  async function exportPdf() {
    let page;
    try {
      if (!window.html2canvas || !window.jspdf?.jsPDF) throw new Error('PDF libraries unavailable');
      page = reportPage(rows()); page.style.cssText = 'position:fixed;left:-100000px;top:0;width:794px;background:#fff;'; document.body.appendChild(page);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const canvas = await window.html2canvas(page, { scale: 2, backgroundColor: '#fff', logging: false });
      const pdf = new window.jspdf.jsPDF({ unit: 'px', format: [canvas.width, canvas.height] });
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
      const filename = english() ? 'noryx-company-statement.pdf' : 'كشف-حركة-الشركة-نوريكس.pdf';
      const dataUrl = pdf.output('datauristring');
      if (!saveAndroid(dataUrl, filename, 'application/pdf')) pdf.save(filename);
      window.toast?.('success', label('تم حفظ كشف حركة الشركة بصيغة PDF', 'Company statement PDF saved'));
    } catch (error) { console.error('NORYX company PDF failed', error); window.toast?.('error', label('تعذر إنشاء كشف حركة الشركة PDF', 'Unable to create company statement PDF')); }
    finally { page?.remove(); }
  }
  function openStatement() {
    let section = q('#companyStatementSection');
    if (!section) {
      section = document.createElement('section'); section.id = 'companyStatementSection'; section.className = 'trade-section';
      section.innerHTML = `<div class="section-heading-row"><h2>${label('كشف حركة الشركة', 'Company Activity Statement')}</h2><button type="button" class="trade-btn secondary" data-company-statement-close>${label('إغلاق', 'Close')}</button></div><div class="trade-toolbar"><button type="button" class="trade-btn secondary" data-company-statement-excel>Excel</button><button type="button" class="trade-btn secondary" data-company-statement-pdf>PDF</button></div><div data-company-statement-body></div>`;
      q('#panel-company')?.appendChild(section);
      section.querySelector('[data-company-statement-close]').addEventListener('click', () => section.remove());
      section.querySelector('[data-company-statement-excel]').addEventListener('click', exportExcel);
      section.querySelector('[data-company-statement-pdf]').addEventListener('click', exportPdf);
    }
    const data = rows();
    section.querySelector('[data-company-statement-body]').innerHTML = reportPage(data).querySelector('.sheet').innerHTML;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function replaceButton(id, handler) {
    const old = document.getElementById(id); if (!old || old.dataset.noryxExportFixed) return;
    const fresh = old.cloneNode(true); fresh.dataset.noryxExportFixed = '1'; old.replaceWith(fresh); fresh.addEventListener('click', handler);
  }
  function install() {
    replaceButton('exportCompanyBtn', exportExcel); replaceButton('exportCompanyBtn2', exportExcel);
    replaceButton('pdfCompanyBtn', exportPdf);
    const companyPanel = q('#panel-company');
    if (companyPanel && !q('[data-open-company-statement]', companyPanel)) {
      const toolbar = companyPanel.querySelector('.trade-toolbar');
      if (toolbar) { const button = document.createElement('button'); button.type = 'button'; button.className = 'trade-btn secondary'; button.dataset.openCompanyStatement = '1'; button.textContent = label('كشف الحركة', 'Statement'); button.addEventListener('click', openStatement); toolbar.appendChild(button); }
    }
  }
  document.addEventListener('DOMContentLoaded', install);
  window.NoryxCompanyStatement = { exportExcel, exportPdf, openStatement, install };
})();
