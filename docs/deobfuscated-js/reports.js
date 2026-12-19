(Auth.requireAuth(), renderBottomNav("reports"));
let currentRange="daily", chartInstance=null, reportCache= {
  'source':[], 'customers':[], 'loaded':false
};
function readReportCustomers() {
  try {
    const _0x255dc6=JSON.parse(Android.getCustomers()||'[]');
    return Array.isArray(_0x255dc6)?_0x255dc6:null;
  }
  catch(_0x4e7fbf) {
    return console.warn("تعذر تحميل العملاء:", _0x4e7fbf), null;
  }
}
function refreshCustomerFilter(_0x34cf86) {
  const _0x4b6476=qs("#custFilter"), _0x16f090=_0x4b6476.value;
  _0x4b6476.innerHTML="<option value=\"\">"+escapeHtml(t("reports.allCustomers"))+"</option>"+_0x34cf86.map(_0x4acfa8=>"<option value=\""+_0x4acfa8.id+'\x22>'+escapeHtml(_0x4acfa8.name)+'</option>').join(''), [..._0x4b6476.options].some(_0x389bb7=>_0x389bb7.value===_0x16f090)&&(_0x4b6476.value=_0x16f090);
}
function rangeStart() {
  const _0x100d4c=new Date();
  if("daily"===currentRange)return new Date(_0x100d4c.getFullYear(), _0x100d4c.getMonth(), _0x100d4c.getDate());
  if("weekly"===currentRange) {
    const _0x2e7a45=new Date(_0x100d4c);
    return _0x2e7a45.setDate(_0x2e7a45.getDate()-7), _0x2e7a45;
  }
  return "monthly"===currentRange?new Date(_0x100d4c.getFullYear(), _0x100d4c.getMonth(), 1):new Date(_0x100d4c.getFullYear(), 0, 1);
}
function allTransactions() {
  try {
    const _0x420754=JSON.parse(Android.getAllTransactions()||'[]');
    return Array.isArray(_0x420754)?_0x420754:null;
  }
  catch(_0x44c6a1) {
    return console.warn("تعذر تحميل العمليات:", _0x44c6a1), null;
  }
}
function filteredTxns(_0xa84c30) {
  const _0x431158=rangeStart(), _0x3e03cb=qs('#custFilter').value;
  return(_0xa84c30||[]).filter(_0xc84d03=>(!_0x3e03cb||String(_0xc84d03.customerId)===String(_0x3e03cb))&&!!_0xc84d03.date&&new Date(_0xc84d03.date)>=_0x431158);
}
function reportCurrencyCode(_0x1508a5) {
  return effectiveCurrencyCode(_0x1508a5&&_0x1508a5.currencyCode);
}
function addCurrencyValue(_0x282841, _0x374714, _0x43fb30) {
  _0x282841[_0x374714]=(_0x282841[_0x374714]||0)+(Number(_0x43fb30)||0);
}
function transactionValue(_0x52c07e) {
  return "debt"===_0x52c07e.type?Number(_0x52c07e.amount||0)-Number(_0x52c07e.discount||0):-Number(_0x52c07e.amount||0);
}
function currencyTotals(_0x2541d0, _0x34b55a, _0x3289a1) {
  const _0xc82e33= {
  };
  return(_0x2541d0||[]).filter(_0x34b55a).forEach(_0x1939f6=>addCurrencyValue(_0xc82e33, reportCurrencyCode(_0x1939f6), _0x3289a1(_0x1939f6))), _0xc82e33;
}
function balanceAfterMap(_0x4488fc) {
  const _0x1fe7c5= {
  };
  (_0x4488fc||[]).forEach(_0x363c5b=> {
    const _0x465646=String(_0x363c5b.customerId); (_0x1fe7c5[_0x465646]||(_0x1fe7c5[_0x465646]=[])).push(_0x363c5b);
  });
  const _0x493db5=new Map();
  return Object.keys(_0x1fe7c5).forEach(_0x874d28=> {
    const _0x21916e=_0x1fe7c5[_0x874d28].slice().sort((_0x225e59, _0x10d6a1)=> {
      const _0x20c4ab=(_0x225e59.date||'')+'\x20'+(_0x225e59.time||"00:00"), _0x2ae816=(_0x10d6a1.date||'')+'\x20'+(_0x10d6a1.time||"00:00"); return _0x20c4ab!==_0x2ae816?_0x20c4ab<_0x2ae816?-1:1:(_0x225e59.id||0)-(_0x10d6a1.id||0);
    }), _0x34d7a2= {
    }; _0x21916e.forEach(_0x589539=> {
      const _0x23aee2=reportCurrencyCode(_0x589539); _0x34d7a2[_0x23aee2]=(_0x34d7a2[_0x23aee2]||0)+transactionValue(_0x589539), _0x493db5['set'](_0x589539.type+'_'+_0x589539.id, {
        'amount':_0x34d7a2[_0x23aee2], 'code':_0x23aee2
      });
    });
  }), _0x493db5;
}
function formatReportBalances(_0x4238b9, _0x3f45bd=false) {
  return formatCurrencyBalances(_0x4238b9, _0x3f45bd);
}
function renderCurrentState(_0xffca1d, _0x3b5607) {
  const _0x5f3524=qs("#custFilter").value, _0x56862c=_0x5f3524?_0xffca1d.filter(_0x5528d9=>String(_0x5528d9.id)===String(_0x5f3524)):_0xffca1d, _0x29b5d5= {
  }, _0x35ce8d= {
  };
  (_0x3b5607||[]).forEach(_0x2c644c=> {
    const _0x4bc5d9=String(_0x2c644c.customerId), _0x1209a5=reportCurrencyCode(_0x2c644c); _0x29b5d5[_0x4bc5d9]||(_0x29b5d5[_0x4bc5d9]= {
    }), addCurrencyValue(_0x29b5d5[_0x4bc5d9], _0x1209a5, transactionValue(_0x2c644c));
  });
  let _0x475496=0, _0xca65e4=0;
  _0x56862c.forEach(_0x4d0eb4=> {
    const _0x4aa8e0=_0x29b5d5[String(_0x4d0eb4.id)]|| {
    }; Object.values(_0x4aa8e0).some(_0x2a858e=>_0x2a858e>0.0001)?(_0x475496++, Object.entries(_0x4aa8e0).forEach(([_0x4ae3b3, _0x3f49d0])=> {
      _0x3f49d0>0.0001&&addCurrencyValue(_0x35ce8d, _0x4ae3b3, _0x3f49d0);
    })):_0xca65e4++;
  }), qs("#repOutstanding").textContent=formatReportBalances(_0x35ce8d, true), qs('#repCustDue').textContent=String(_0x475496), qs("#repCustPaid").textContent=String(_0xca65e4);
}
function loadReports(_0x46ef2f=false) {
  if(!_0x46ef2f&&reportCache.loaded)return renderCurrent(reportCache);
  const _0x4cf2d2=allTransactions(), _0xd7d6a1=readReportCustomers();
  null!==_0x4cf2d2&&null!==_0xd7d6a1&&(reportCache= {
    'source':_0x4cf2d2, 'customers':_0xd7d6a1, 'loaded':true
  }, refreshCustomerFilter(_0xd7d6a1), renderCurrent(reportCache));
}
function renderCurrent(_0x34767e) {
  const _0x3864d4=_0x34767e.source, _0x278248=_0x34767e.customers, _0x1f19ce=filteredTxns(_0x3864d4).sort((_0x15980d, _0x172740)=>String(_0x172740.date||'').localeCompare(String(_0x15980d.date||''))), _0x445be7=_0x1f19ce.filter(_0x3f8ed6=>"debt"===_0x3f8ed6.type), _0x29ead2=_0x1f19ce.filter(_0x336e1a=>'payment'===_0x336e1a.type), _0x4cf8c7=currencyTotals(_0x1f19ce, _0x2616d2=>"debt"===_0x2616d2.type, _0x1bf256=>Number(_0x1bf256.amount||0)-Number(_0x1bf256.discount||0)), _0x4278eb=currencyTotals(_0x1f19ce, _0x1f3662=>"payment"===_0x1f3662.type, _0x45adad=>Number(_0x45adad.amount||0));
  qs("#repDebts").textContent=formatReportBalances(_0x4cf8c7), qs("#repPayments").textContent=formatReportBalances(_0x4278eb), qs("#repDebtCount").textContent=String(_0x445be7.length), qs('#repPaymentCount').textContent=String(_0x29ead2.length), renderCurrentState(_0x278248, _0x3864d4);
  const _0x4610db=balanceAfterMap(_0x3864d4);
  qs("#repList").innerHTML=_0x1f19ce.length?_0x1f19ce.map(_0x334478=> {
    const _0x3be32f=_0x4610db['get'](_0x334478.type+'_'+_0x334478.id), _0x5ad823=Number(_0x334478.amount||0), _0x12d4ee=reportCurrencyCode(_0x334478), _0x50f62f="debt"===_0x334478.type?_0x5ad823-Number(_0x334478.discount||0):_0x5ad823, _0x21d9ec=_0x3be32f?"<div class=\"lc-meta\">"+t("reports.balanceAfter")+':\x20'+formatCurrencyAmount(Math.max(_0x3be32f.amount, 0), _0x3be32f.code)+"</div>":'', _0x999261="debt"===_0x334478.type&&Number(_0x334478.discount||0)>0?"<div class=\"lc-meta\">بعد خصم: "+formatCurrencyAmount(Math.max(_0x50f62f, 0), _0x12d4ee)+"</div>":''; return "<div class=\"list-card\" style=\"cursor:default;\"><div><div class=\"lc-name\">"+escapeHtml(_0x334478.customerName||t("reports.deletedCustomer"))+"</div><div class=\"lc-meta\">"+escapeHtml(formatSystemDateTime(_0x334478.date, _0x334478.time))+" — "+escapeHtml(_0x334478.reason||("debt"===_0x334478.type?t("reports.debtReason"):t("reports.paymentReason")))+"</div>"+_0x999261+_0x21d9ec+"</div><div class=\"lc-amount "+("debt"===_0x334478.type?"debt":'')+"\" style=\""+("payment"===_0x334478.type?"color:var(--green-darker)":'')+'\x22>'+("debt"===_0x334478.type?'+':'-')+'\x20'+formatCurrencyAmount(_0x5ad823, _0x12d4ee)+"</div></div>";
  }).join(''):"<div class=\"empty-state\"><i class=\"fa-regular fa-chart-bar\"></i>"+t("reports.noTxnsRange")+'</div>', drawChart(_0x4cf8c7, _0x4278eb);
}
function drawChart(_0x501081, _0x37d0ef) {
  if(!window.Chart)return;
  const _0x590b4a=qs("#repChart");
  if(!_0x590b4a)return;
  const _0x47489a=[];
  Object.entries(_0x501081).forEach(([_0x31f9a0, _0x552b9d])=>_0x47489a.push({
    'label':currencyLabelForCode(_0x31f9a0)+'\x20—\x20'+t("reports.chartNewDebts"), 'value':_0x552b9d, 'color':"#E5484D"
  })), Object.entries(_0x37d0ef).forEach(([_0x5cdc78, _0x484204])=>_0x47489a.push({
    'label':currencyLabelForCode(_0x5cdc78)+" — "+t("reports.chartCollected"), 'value':_0x484204, 'color':"#1E9E5A"
  }));
  const _0x376270=_0x47489a.length?_0x47489a.map(_0x4d208c=>_0x4d208c.label):[t('reports.chartNewDebts'), t("reports.chartCollected")], _0x525722=_0x47489a.length?_0x47489a.map(_0x44e371=>_0x44e371.value):[0, 0], _0xcfde94=_0x47489a.length?_0x47489a.map(_0x1c77a9=>_0x1c77a9.color):["#E5484D", '#1E9E5A'];
  if(chartInstance)return chartInstance.data["labels"]=_0x376270, chartInstance.data["datasets"][0].data=_0x525722, chartInstance.data["datasets"][0].backgroundColor=_0xcfde94, chartInstance.update("none");
  chartInstance=new Chart(_0x590b4a.getContext('2d'), {
    'type':"bar", 'data': {
      'labels':_0x376270, 'datasets':[{
        'data':_0x525722, 'backgroundColor':_0xcfde94, 'borderRadius':10, 'barThickness':46
      }]
    }, 'options': {
      'locale':"en-US", 'responsive':true, 'maintainAspectRatio':false, 'animation': {
        'duration':0
      }, 'plugins': {
        'legend': {
          'display':false
        }
      }, 'scales': {
        'y': {
          'beginAtZero':true, 'grid': {
            'color':"rgba(0,0,0,.05)"
          }
        }, 'x': {
          'grid': {
            'display':false
          }
        }
      }
    }
  });
}
async function exportPdf() {
  try {
    if(!window.DebtixPdfTemplate)return toast("error", "تعذر تجهيز أدوات PDF");
    toast("info", t('reports.preparingPdf'));
    const _0x4a9a31=qs("#custFilter").value, _0x280e9c=(reportCache.source||[]).filter(_0x65b015=>!_0x4a9a31||String(_0x65b015.customerId)===String(_0x4a9a31)), _0x447af0= {
    };
    (reportCache.customers||[]).forEach(_0x275cb0=> {
      _0x447af0[String(_0x275cb0.id)]=_0x275cb0.name||'—';
    });
    const _0x5d39fe=currencyTotals(_0x280e9c, _0xe5b6e8=>"debt"===_0xe5b6e8.type, _0x33a9e9=>Number(_0x33a9e9.amount||0)-Number(_0x33a9e9.discount||0)), _0x3711c9=currencyTotals(_0x280e9c, _0x291d03=>'payment'===_0x291d03.type, _0x334178=>Number(_0x334178.amount||0)), _0x2fa621= {
    };
    Object.keys({
      ..._0x5d39fe, ..._0x3711c9
    }).forEach(_0x1100ae=>_0x2fa621[_0x1100ae]=(_0x5d39fe[_0x1100ae]||0)-(_0x3711c9[_0x1100ae]||0));
    const _0x36f3d0=_0x280e9c.map(_0x110ed8=>[_0x447af0[String(_0x110ed8.customerId)]||_0x110ed8.customerName||'—', "debt"===_0x110ed8.type?"دين":"سداد", formatSystemDateTime(_0x110ed8.date, _0x110ed8.time||''), _0x110ed8.reason||'—', formatCurrencyAmount(Number(_0x110ed8.amount||0), reportCurrencyCode(_0x110ed8))]), _0x39bf5b='en'===currentUiLanguage(), _0x3b50b2=_0x39bf5b?[["New debt", formatReportBalances(_0x5d39fe)], ["Collected", formatReportBalances(_0x3711c9)], ["Remaining", formatReportBalances(_0x2fa621)]]:[['إجمالي\x20الديون', formatReportBalances(_0x5d39fe)], ["إجمالي المدفوع", formatReportBalances(_0x3711c9)], ['المتبقي', formatReportBalances(_0x2fa621)]];
    await DebtixPdfTemplate.save({
      'title':_0x39bf5b?"Financial Report":"تقرير الوضع المالي", 'subtitle':new Date().toLocaleDateString(_0x39bf5b?"en-US":'ar-YE', {
        'numberingSystem':"latn"
      }), 'columns':_0x39bf5b?["Customer", "Type", "Date", "Note", 'Amount']:["العميل", 'النوع', "التاريخ", "الملاحظة", "المبلغ"], 'rows':_0x36f3d0, 'summary':_0x3b50b2, 'filename':'تقرير-نوريكس.pdf'
    }), toast("success", 'تم\x20حفظ\x20التقرير\x20في\x20مجلد\x20NORYX\x20(داخل\x20التنزيلات)');
  }
  catch(_0x3edbe6) {
    console.error("Shared reports PDF error:", _0x3edbe6), toast('error', t("reports.pdfToolsFailed"));
  }
}
async function exportExcel() {
  try {
    if(!window.XlsxWriter)return toast('error', 'تعذر\x20تجهيز\x20أدوات\x20Excel');
    const _0x63bfb6='en'===currentUiLanguage(), _0x101318=filteredTxns(reportCache.source), _0x12a161=[_0x63bfb6?["Customer", "Type", 'Amount', "Currency", "Date", "Details"]:["العميل", "النوع", 'المبلغ', 'العملة', 'التاريخ', 'التفاصيل']];
    _0x101318.forEach(_0x208bef=>_0x12a161.push([_0x208bef.customerName||'', "debt"===_0x208bef.type?'debt':"payment", Number(_0x208bef.amount)||0, reportCurrencyCode(_0x208bef), _0x208bef.date||'', _0x208bef.reason||'']));
    const _0x11f1b0="تقرير-نوريكس.xlsx";
    if(window.IS_ANDROID_APP&&window.androidSaveFile) {
      const _0x2c5231=window.XlsxWriter["createXlsxDataUrl"](_0x12a161, 'Report'), _0xa93dad=await androidSaveFile(_0x2c5231, _0x11f1b0, window.XlsxWriter["MIME_TYPE"]);
      return void toast(_0xa93dad&&_0xa93dad.success?"success":"error", _0xa93dad&&_0xa93dad.success?'تم\x20حفظ\x20الملف\x20في\x20مجلد\x20NORYX\x20(داخل\x20التنزيلات)':"تعذر حفظ الملف");
    }
    const _0x5be861=window.XlsxWriter["createXlsxBytes"](_0x12a161, "Report"), _0x2d254c=new Blob([_0x5be861], {
      'type':window.XlsxWriter["MIME_TYPE"]
    }), _0x1bb78f=document.createElement('a');
    _0x1bb78f.href=URL.createObjectURL(_0x2d254c), _0x1bb78f.download=_0x11f1b0, _0x1bb78f.click();
  }
  catch(_0x1ff37a) {
    console.error("exportExcel خطأ:", _0x1ff37a), toast("error", "تعذر إنشاء ملف Excel");
  }
}
qsa(".chip").forEach(_0x5ebf63=>_0x5ebf63.addEventListener("click", ()=> {
  qsa(".chip").forEach(_0x109100=>_0x109100.classList["remove"]("active")), _0x5ebf63.classList['add']("active"), currentRange=_0x5ebf63.dataset["range"], renderCurrent(reportCache);
})), qs("#custFilter").addEventListener("change", ()=>renderCurrent(reportCache)), loadReports(false), window.refreshCurrentPageData=()=>loadReports(true);
