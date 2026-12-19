/* NORYX company report export fixes.
 * Keeps the existing reportCache/filteredTxns calculations and only replaces
 * the broken file-export adapters plus the company PDF layout.
 */
(function () {
  'use strict';

  const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const isEnglish = () => (typeof currentUiLanguage === 'function' && currentUiLanguage() === 'en');
  const esc = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const text = (ar, en) => isEnglish() ? en : ar;

  function filteredRows() {
    return (typeof filteredTxns === 'function')
      ? filteredTxns((typeof reportCache !== 'undefined' && reportCache.source) || [])
      : (((typeof reportCache !== 'undefined' && reportCache.source) || []).slice());
  }

  function customerNameById() {
    const result = {};
    ((typeof reportCache !== 'undefined' && reportCache.customers) || []).forEach((c) => {
      result[String(c.id)] = c.name || '—';
    });
    return result;
  }

  function inventoryRows(transactions) {
    const grouped = new Map();
    transactions.forEach((tx) => {
      const items = Array.isArray(tx.items) ? tx.items : [];
      items.forEach((item) => {
        const id = item.itemId != null ? String(item.itemId) : '';
        const name = String(item.name || item.itemName || (id ? `#${id}` : text('صنف غير مسمى', 'Unnamed item')));
        const key = id ? `id:${id}` : `name:${name.trim().toLowerCase()}`;
        const qty = Number(item.quantity != null ? item.quantity : item.qty) || 0;
        const total = Number(item.total != null ? item.total : (qty * (Number(item.unitPrice) || 0))) || 0;
        const current = grouped.get(key) || { name, itemId: id, quantity: 0, value: 0, currency: tx.currencyCode || tx.currency || '' };
        current.quantity += qty;
        current.value += total;
        if (!current.currency) current.currency = tx.currencyCode || tx.currency || '';
        grouped.set(key, current);
      });
    });
    return Array.from(grouped.values()).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  }

  function reportData() {
    const txns = filteredRows();
    const names = customerNameById();
    const movementRows = txns.map((tx) => [
      tx.customerName || names[String(tx.customerId)] || '—',
      tx.type === 'debt' ? text('دين', 'Debt') : text('سداد', 'Payment'),
      Number(tx.amount) || 0,
      (typeof reportCurrencyCode === 'function' ? reportCurrencyCode(tx) : (tx.currencyCode || tx.currency || '')),
      tx.date || '',
      tx.details || tx.reason || ''
    ]);
    return { txns, movementRows, inventory: inventoryRows(txns) };
  }

  function saveOnAndroid(dataUrl, filename, mime) {
    try {
      if (window.IS_ANDROID_APP && window.Android && typeof window.Android.saveFile === 'function') {
        const raw = window.Android.saveFile(dataUrl, filename, mime);
        const result = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return !!(result && result.success);
      }
    } catch (error) {
      console.error('NORYX file save failed', error);
    }
    return false;
  }

  function browserDownload(data, filename, mime) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    return true;
  }

  window.exportExcel = async function exportExcelFixed() {
    try {
      const writer = window.XlsxWriter;
      if (!writer || typeof writer.createXlsxDataUrl !== 'function' || typeof writer.createXlsxBytes !== 'function') {
        throw new Error('XlsxWriter is not ready');
      }
      const data = reportData();
      const movementHeader = isEnglish()
        ? ['Customer', 'Type', 'Amount', 'Currency', 'Date', 'Details']
        : ['العميل', 'النوع', 'المبلغ', 'العملة', 'التاريخ', 'التفاصيل'];
      const inventoryHeader = isEnglish()
        ? ['Item', 'Item ID', 'Quantity', 'Value', 'Currency']
        : ['الصنف', 'معرّف الصنف', 'الكمية', 'القيمة', 'العملة'];
      const rows = [
        [text('الحركات', 'Movements')], movementHeader, ...data.movementRows,
        [], [text('جرد الأصناف', 'Inventory')], inventoryHeader,
        ...data.inventory.map((item) => [item.name, item.itemId, item.quantity, item.value, item.currency])
      ];
      const filename = isEnglish() ? 'noryx-company-report.xlsx' : 'تقرير-حركة-نوريكس.xlsx';
      if (window.IS_ANDROID_APP && window.Android && typeof window.Android.saveFile === 'function') {
        const dataUrl = writer.createXlsxDataUrl(rows, 'Report');
        if (!saveOnAndroid(dataUrl, filename, writer.MIME_TYPE || XLSX_MIME)) throw new Error('Android save failed');
      } else {
        browserDownload(writer.createXlsxBytes(rows, 'Report'), filename, writer.MIME_TYPE || XLSX_MIME);
      }
      toast('success', text('تم حفظ ملف Excel في مجلد NORYX (داخل التنزيلات)', 'Excel file saved in the NORYX folder (Downloads)'));
    } catch (error) {
      console.error('exportExcel fixed error:', error);
      toast('error', text('تعذر حفظ ملف Excel', 'Unable to save Excel file'));
    }
  };

  function tableHtml(headers, rows) {
    return `<table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function buildCompanyPdf(data) {
    const settings = (window.DB && typeof DB.getSettings === 'function') ? DB.getSettings() : {};
    const print = settings.printSettings || {};
    const identity = settings.invoiceIdentity || {};
    const shopName = settings.shopName || settings.storeName || 'نوريكس';
    const logo = print.logo || identity.logo || '';
    const lang = isEnglish() ? 'ltr' : 'rtl';
    const movementHeaders = isEnglish() ? ['Customer', 'Type', 'Date', 'Details', 'Amount'] : ['العميل', 'النوع', 'التاريخ', 'التفاصيل', 'المبلغ'];
    const inventoryHeaders = isEnglish() ? ['Item', 'Item ID', 'Quantity', 'Value', 'Currency'] : ['الصنف', 'المعرّف', 'الكمية', 'القيمة', 'العملة'];
    const movementRows = data.movementRows.map((r) => [r[0], r[1], r[4], r[5] || '—', (typeof formatCurrencyAmount === 'function' ? formatCurrencyAmount(r[2], r[3]) : r[2])]);
    const inventory = data.inventory.map((r) => [r.name, r.itemId || '—', r.quantity, r.value, r.currency || '—']);
    const header = logo ? `<img src="${esc(logo)}" class="logo">` : `<div class="mark">N</div>`;
    const meta = [settings.address || identity.address, settings.phone || identity.phone].filter(Boolean).map(esc).join(' · ');
    const page = document.createElement('div');
    page.style.cssText = 'position:fixed;left:-100000px;top:0;width:595px;min-height:842px;background:#fff;color:#232a34;padding:24px;box-sizing:border-box;font-family:Arial,sans-serif;direction:' + lang;
    page.innerHTML = `<style>
      .head{text-align:center;border-bottom:3px solid #0B2A5B;padding-bottom:10px;margin-bottom:12px}.logo{max-width:74px;max-height:54px;object-fit:contain}.mark{font-size:40px;font-weight:900;color:#0B2A5B}.shop{font-size:18px;font-weight:800;color:#0B2A5B}.meta{font-size:9px;color:#555;margin-top:3px}.title{font-size:15px;font-weight:800;color:#0B2A5B;margin-top:8px}.section{font-size:13px;font-weight:800;color:#0B2A5B;background:#eef4fb;border-right:4px solid #0B2A5B;padding:6px 8px;margin:12px 0 5px}table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:8.5px;direction:${lang};margin-bottom:8px}th{border:1px solid #0B2A5B;background:#0B2A5B;color:#fff;padding:5px 3px;font-weight:800;word-break:break-word}td{border:1px solid #e1e5eb;padding:5px 3px;color:#232a34;word-break:break-word;overflow-wrap:anywhere;line-height:1.2}tbody tr:nth-child(even){background:#f8fafc}.foot{margin-top:18px;border-top:1px solid #e1e5eb;padding-top:8px;text-align:center;font-size:8px;color:#777}
    </style><div class="head">${header}<div class="shop">${esc(shopName)}</div><div class="meta">${meta}</div><div class="title">${esc(text('كشف حركة الشركة', 'Company Activity Statement'))}</div><div class="meta">${esc(new Date().toLocaleDateString(isEnglish() ? 'en-US' : 'ar-YE'))}</div></div><div class="section">${esc(text('الحركات', 'Movements'))}</div>${tableHtml(movementHeaders, movementRows)}<div class="section">${esc(text('جرد الأصناف', 'Inventory'))}</div>${tableHtml(inventoryHeaders, inventory)}<div class="foot">${esc(text('تم إنشاء هذا بواسطة نوريكس | Noryx', 'Created with Noryx | نوريكس'))}</div>`;
    document.body.appendChild(page);
    return page;
  }

  window.exportPdf = async function exportCompanyPdfFixed() {
    let page;
    try {
      if (!window.html2canvas || !window.jspdf || !window.jspdf.jsPDF) throw new Error('PDF tools are unavailable');
      page = buildCompanyPdf(reportData());
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const canvas = await window.html2canvas(page, { scale: Math.min(2, window.devicePixelRatio || 1.5), backgroundColor: '#fff', useCORS: true, logging: false });
      const pdf = new window.jspdf.jsPDF({ unit: 'px', format: [canvas.width, canvas.height] });
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
      const filename = isEnglish() ? 'noryx-company-report.pdf' : 'كشف-حركة-نوريكس.pdf';
      const dataUrl = pdf.output('datauristring');
      if (window.IS_ANDROID_APP && window.Android && typeof window.Android.saveFile === 'function') {
        if (!saveOnAndroid(dataUrl, filename, 'application/pdf')) throw new Error('Android PDF save failed');
      } else {
        pdf.save(filename);
      }
      toast('success', text('تم حفظ كشف حركة الشركة PDF في مجلد NORYX (داخل التنزيلات)', 'Company activity PDF saved in the NORYX folder (Downloads)'));
    } catch (error) {
      console.error('exportPdf fixed error:', error);
      toast('error', text('تعذر إنشاء كشف حركة الشركة PDF', 'Unable to create company activity PDF'));
    } finally {
      if (page) page.remove();
    }
  };
})();
