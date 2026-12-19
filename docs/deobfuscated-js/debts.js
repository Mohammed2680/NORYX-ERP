(Auth.requireAuth(), renderBottomNav(document.getElementById("newDebtForm")?"add":'customers'));
let showAllTxns=false;
function calcDebtAgeDays(_0x3414e3) {
  const _0x5ac2c1=[...new Set((_0x3414e3||[]).map(_0x11eac8=>effectiveCurrencyCode(_0x11eac8.currencyCode)))];
  let _0x3cef1a=null;
  for(const _0x407037 of _0x5ac2c1) {
    const _0x26cb02=(_0x3414e3||[]).filter(_0x3e6b9d=>_0x3e6b9d&&_0x3e6b9d.date&&effectiveCurrencyCode(_0x3e6b9d.currencyCode)===_0x407037).slice().sort((_0xe57aac, _0x13c760)=>new Date(_0xe57aac.date)-new Date(_0x13c760.date)), _0x281a35=_0x26cb02.filter(_0x31367b=>"debt"===_0x31367b.type).map(_0x27afae=>({
      'date':_0x27afae.date, 'remaining':(Number(_0x27afae.amount)||0)-(Number(_0x27afae.discount)||0)
    }));
    let _0x3d489e=_0x26cb02.filter(_0x3a80a1=>"payment"===_0x3a80a1.type).reduce((_0x192f9f, _0xc4a311)=>_0x192f9f+(Number(_0xc4a311.amount)||0), 0);
    for(const _0x4c23f0 of _0x281a35) {
      if(_0x3d489e<=0)break;
      const _0x153340=Math.min(_0x3d489e, _0x4c23f0.remaining);
      _0x4c23f0.remaining-=_0x153340, _0x3d489e-=_0x153340;
    }
    const _0x5d45b3=_0x281a35.find(_0x98832e=>_0x98832e.remaining>0.0001);
    _0x5d45b3&&(!_0x3cef1a||new Date(_0x5d45b3.date)<new Date(_0x3cef1a))&&(_0x3cef1a=_0x5d45b3.date);
  }
  return _0x3cef1a?Math.max(0, Math.floor((Date.now()-new Date(_0x3cef1a).getTime())/86400000)):null;
}
let discountType="amount";
function setDiscountType(_0x2735ab) {
  discountType="percent"===_0x2735ab?"percent":"amount", qs("#discountAmountBtn")?.["classList"].toggle('active', "amount"===discountType), qs("#discountPercentBtn")?.["classList"].toggle('active', "percent"===discountType);
  const _0x2a76d6=qs("#discountSuffix");
  _0x2a76d6&&(_0x2a76d6.textContent='amount'===discountType?currencyDisplayName(getCurrencyMeta(selectedCurrencyCode("debtCurrency"))):'%');
  const _0x2fc65f=qs("#debtDiscount");
  _0x2fc65f&&(_0x2fc65f.classList['toggle']('has-currency-name', "amount"===discountType), _0x2fc65f.value='', _0x2fc65f.placeholder="amount"===discountType?"0.00":'0', "percent"===discountType?(_0x2fc65f.min='0', _0x2fc65f.max="100"):(_0x2fc65f.min='0', _0x2fc65f.removeAttribute("max"))), updateDiscountPreview();
}
function getDiscountAmount() {
  const _0x2c5c6a=Number(qs("#debtAmount")?.["value"]||0), _0x262876=Number(qs("#debtDiscount")?.["value"]||0);
  return!_0x262876||_0x262876<=0?0:"percent"===discountType?_0x262876>100?null:_0x2c5c6a*(_0x262876/100):_0x262876;
}
function updateDiscountPreview() {
  const _0x3c00f3=qs("#discountPreview");
  if(!_0x3c00f3)return;
  const _0xccda0f=Number(qs("#debtAmount")?.['value']||0), _0x406014=getDiscountAmount();
  if(null===_0x406014)return void(_0x3c00f3.textContent='نسبة\x20الخصم\x20يجب\x20ألا\x20تتجاوز\x20100%');
  if(!_0x406014)return void(_0x3c00f3.textContent='');
  if(_0x406014>_0xccda0f)return void(_0x3c00f3.textContent='قيمة\x20الخصم:\x20'+formatCurrencyAmount(_0x406014, selectedCurrencyCode("debtCurrency"))+" — الخصم أكبر من المبلغ");
  const _0x2d1215=Math.max(_0xccda0f-_0x406014, 0);
  _0x3c00f3.textContent="قيمة الخصم: "+formatCurrencyAmount(_0x406014, selectedCurrencyCode("debtCurrency"))+" — المتبقي: "+formatCurrencyAmount(_0x2d1215, selectedCurrencyCode("debtCurrency"));
}
function initDiscountEvents() {
  qs("#debtAmount")?.["addEventListener"]("input", updateDiscountPreview), qs("#debtDiscount")?.['addEventListener']("input", updateDiscountPreview);
}
window.setDiscountType=setDiscountType, initDiscountEvents();
let itemsModeActive=false, itemRowSeq=0;
function addItemRow() {
  const _0x40ae35=qs("#itemsList");
  if(!_0x40ae35)return;
  itemRowSeq++;
  const _0x2f0943="itemRow_"+itemRowSeq, _0x438d18=document.createElement("div");
  _0x438d18.className="item-row", _0x438d18.id=_0x2f0943, _0x438d18.style["display"]="flex", _0x438d18.style["gap"]="8px", _0x438d18.style["alignItems"]='center', _0x438d18.style["flexWrap"]="wrap", _0x438d18.innerHTML="\n        <input\n            class=\"control item-name\"\n            type=\"text\"\n            placeholder=\"اسم الصنف\"\n            style=\"flex:2;min-width:120px;\"\n        >\n\n        <input\n            class=\"control item-qty\"\n            type=\"number\"\n            min=\"0.01\"\n            step=\"0.01\"\n            placeholder=\"الكمية\"\n            \n            style=\"flex:1;min-width:80px;\"\n        >\n\n        <input\n            class=\"control item-unit-price\"\n            type=\"number\"\n            min=\"0\"\n            step=\"0.01\"\n            placeholder=\"سعر الوحدة\"\n            style=\"flex:1;min-width:100px;\"\n        >\n\n        <div\n            class=\"item-line-total\"\n            style=\"\n                flex:1;\n                min-width:100px;\n                font-weight:700;\n                text-align:center;\n                padding:8px;\n                border-radius:8px;\n                background:var(--bg-secondary,#f3f4f6);\n            \"\n        >\n            "+formatCurrencyAmount(0, selectedCurrencyCode("debtCurrency"))+"\n        </div>\n\n        <button\n            type=\"button\"\n            class=\"icon-btn\"\n            title=\"حذف الصنف\"\n            onclick=\"removeItemRow('"+_0x2f0943+"')\"\n        >\n            <i\n                class=\"fa-solid fa-trash\"\n                style=\"color:var(--red);\"\n            ></i>\n        </button>\n    ", _0x40ae35.appendChild(_0x438d18), _0x438d18.querySelectorAll(".item-qty, .item-unit-price").forEach(_0x502bc9=> {
    _0x502bc9.addEventListener("input", recomputeItemsTotal);
  }), recomputeItemsTotal();
}
function removeItemRow(_0x5a5d0d) {
  const _0x2d3cf8=document.getElementById(_0x5a5d0d);
  _0x2d3cf8&&_0x2d3cf8.remove(), recomputeItemsTotal(), itemsModeActive&&0===qs("#itemsList")?.["children"].length&&addItemRow();
}
function recomputeItemsTotal() {
  if(!itemsModeActive)return;
  const _0x21875b=qsa("#itemsList .item-row"), _0x3e1b8a=_0x21875b.reduce((_0x46628d, _0x1e3da3)=> {
    const _0x444f80=parseUserAmount(_0x1e3da3.querySelector(".item-qty")?.["value"]||0)*parseUserAmount(_0x1e3da3.querySelector(".item-unit-price")?.["value"]||0), _0x4332cb=_0x1e3da3.querySelector(".item-line-total"); return _0x4332cb&&(_0x4332cb.textContent=formatCurrencyAmount(Number.isFinite(_0x444f80)?_0x444f80:0, selectedCurrencyCode("debtCurrency"))), _0x46628d+(Number.isFinite(_0x444f80)?_0x444f80:0);
  }, 0), _0x3ddd6f=qs('#debtAmount');
  _0x3ddd6f&&(_0x3ddd6f.value=_0x3e1b8a>0?_0x3e1b8a:'', _0x3ddd6f.dispatchEvent(new Event('input')));
  const _0x17311a=qs("#itemsTotalPreview");
  _0x17311a&&(_0x17311a.textContent=_0x21875b.length?"إجمالي الأصناف: "+formatCurrencyAmount(_0x3e1b8a, selectedCurrencyCode("debtCurrency")):'');
}
function collectDebtItems() {
  if(!itemsModeActive)return null;
  const _0x19fc3e=qsa("#itemsList .item-row");
  if(!_0x19fc3e.length)return null;
  const _0x31de6b=[];
  for(const _0x43e957 of _0x19fc3e) {
    const _0x38c66c=_0x43e957.querySelector(".item-name")?.["value"].trim()||'', _0x61df90=Number(_0x43e957.querySelector(".item-qty")?.['value']||0), _0x12feff=Number(_0x43e957.querySelector(".item-unit-price")?.["value"]||0), _0x1995c1=_0x61df90*_0x12feff;
    if(!_0x38c66c||!Number.isFinite(_0x61df90)||_0x61df90<=0||!Number.isFinite(_0x12feff)||_0x12feff<=0)return {
      'error':true
    };
    _0x31de6b.push({
      'name':_0x38c66c, 'quantity':_0x61df90, 'unitPrice':_0x12feff, 'amount':_0x1995c1
    });
  }
  return {
    'error':false, 'items':_0x31de6b
  };
}
function toggleItemsMode() {
  itemsModeActive=!itemsModeActive;
  const _0x31422d=qs("#itemsList"), _0x899647=qs("#addItemRowBtn"), _0x4781e0=qs('#toggleItemsBtn'), _0xcfd76d=qs("#debtAmount");
  if(itemsModeActive)_0x31422d?.['classList'].remove('hidden'), _0x899647?.['classList'].remove("hidden"), _0x4781e0&&(_0x4781e0.textContent="✕ إلغاء الأصناف المتعددة"), _0xcfd76d&&_0xcfd76d.setAttribute("readonly", "readonly"), _0x31422d?.["children"].length||addItemRow(), recomputeItemsTotal();
  else {
    _0x31422d?.["classList"].add("hidden"), _0x899647?.['classList'].add("hidden"), _0x4781e0&&(_0x4781e0.textContent='+\x20أصناف\x20متعددة'), _0x31422d&&(_0x31422d.innerHTML=''), _0xcfd76d&&(_0xcfd76d.removeAttribute("readonly"), _0xcfd76d.value='');
    const _0x27c769=qs("#itemsTotalPreview");
    _0x27c769&&(_0x27c769.textContent='');
  }
}
let customerProfileState=null;
function loadCustomerProfile() {
  const _0xcaae9c=getParam('id');
  if(!_0xcaae9c)return;
  let _0x5008f4;
  try {
    _0x5008f4=JSON.parse(Android.getCustomer(_0xcaae9c));
  }
  catch(_0x22d4bb) {
    _0x5008f4=null;
  }
  if(!_0x5008f4)return void(qs('.container-app').innerHTML='\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22empty-state\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<i\x20class=\x22fa-regular\x20fa-face-frown\x22></i>\x0a\x20\x20\x20\x20\x20\x20\x20\x20'+t("customer.notFound")+'\x0a\x20\x20\x20\x20\x20\x20\x20\x20</div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20');
  const _0x9630e2=JSON.parse(Android.getTransactions(_0x5008f4.id["toString"]())), _0x5cf246=JSON.stringify({
    'id':_0x5008f4.id, 'name':_0x5008f4.name, 'phone':_0x5008f4.phone, 'address':_0x5008f4.address, 'notes':_0x5008f4.notes, 'transactions':_0x9630e2
  }), _0x2379b9=String(_0x5008f4.id);
  if(customerProfileState&&customerProfileState.customerId===_0x2379b9&&customerProfileState.signature===_0x5cf246)return;
  customerProfileState= {
    'customerId':_0x2379b9, 'signature':_0x5cf246
  }, window.__DEBTIX_CUSTOMER_PROFILE_STATE__=customerProfileState, qs("#custName").textContent=_0x5008f4.name, qs("#custPhone").textContent=_0x5008f4.phone||'—';
  const _0x56878a=qs('#custAddress');
  _0x56878a&&(_0x56878a.textContent=_0x5008f4.address||'—');
  const _0xcbecc=qs("#custNotes");
  _0xcbecc&&(_0xcbecc.textContent=_0x5008f4.notes||'—'), window.__debtixCustomerTransactions=_0x9630e2, window.renderDebtCurrencyCarousel&&window.renderDebtCurrencyCarousel("customerDebtCarousel", _0x9630e2);
  const _0x464746=currencyBalances(_0x9630e2), _0x56becc=Object.values(_0x464746).some(_0xdc3d98=>_0xdc3d98>0.0001);
  qs("#totalDebt")&&(qs("#totalDebt").style['color']=_0x56becc?"var(--red)":"var(--green-darker)");
  const _0x214a12=Object.create(null), _0x6b6f3e=Object.create(null);
  _0x9630e2.forEach(_0x5dc019=> {
    const _0x5dc241=effectiveCurrencyCode(_0x5dc019.currencyCode); "debt"===_0x5dc019.type?_0x214a12[_0x5dc241]=(_0x214a12[_0x5dc241]||0)+Number(_0x5dc019.amount||0)-Number(_0x5dc019.discount||0):"payment"===_0x5dc019.type&&(_0x6b6f3e[_0x5dc241]=(_0x6b6f3e[_0x5dc241]||0)+Number(_0x5dc019.amount||0));
  });
  const _0x380973=formatCurrencyBalances(_0x214a12, false), _0x37dcf0=formatCurrencyBalances(_0x6b6f3e, false);
  qs("#stmtTotalDebts")&&(qs("#stmtTotalDebts").textContent=_0x380973), qs('#stmtTotalPayments')&&(qs('#stmtTotalPayments').textContent=_0x37dcf0), qs("#stmtRemainingBalance")&&(qs("#stmtRemainingBalance").textContent=formatCurrencyBalances(_0x464746), qs("#stmtRemainingBalance").style['color']=_0x56becc>0?'var(--red)':"var(--green-darker)");
  const _0x25172c=calcDebtAgeDays(_0x9630e2);
  qs("#debtAge").textContent=null===_0x25172c?t("customer.noDebt"):0===_0x25172c?t("customer.today"):_0x25172c+'\x20'+t("customer.days");
  const _0x100a09=_0x9630e2[0];
  qs("#lastOpText").textContent=_0x100a09?"debt"===_0x100a09.type?t("customer.lastOpDebt", {
    'amount':formatCurrencyAmount(_0x100a09.amount, _0x100a09.currencyCode)
  }):t("customer.lastOpPayment", {
    'amount':formatCurrencyAmount(_0x100a09.amount, _0x100a09.currencyCode)
  }):t('customer.noOps');
  const _0x94f7d8=_0x9630e2.filter(_0x346599=>"payment"===_0x346599.type);
  function _0x40e1ef() {
    showAllTxns=!showAllTxns, qs("#showMoreLink")&&(qs("#showMoreLink").textContent=showAllTxns?t('customer.hideOps'):t("customer.showMoreShort")), qs("#toggleAllLink")&&(qs("#toggleAllLink").innerHTML=showAllTxns?t("customer.filterHide"):t('customer.filterShow')), renderTimeline(_0x9630e2);
  }
  function _0x343223(_0x1bda2e) {
    const _0xae293f=(qs('#custName')?.['textContent']||"كشف-حساب").trim();
    return'كشف-حساب-'+safeFileName(_0xae293f)+'.'+_0x1bda2e;
  }
  qs("#payFreq").textContent=_0x94f7d8.length?_0x94f7d8.length+'\x20'+t('customer.times'):t("customer.none2"), renderTimeline(_0x9630e2), window.toggleAll=_0x40e1ef, qs("#showMoreLink")?.['addEventListener']('click', _0x44dad0=> {
    _0x44dad0.preventDefault(), _0x40e1ef();
  }), window.printStatement=function() {
    window.print();
  }, window.downloadStatementPdf=async function() {
    try {
      if(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["generateCustomerStatementPdf"]) {
        const _0x3ae1f8=DB.getSettings(), _0x5c4b4e=_0x9630e2.map(_0x2145fb=>_0x2145fb.date).filter(Boolean).sort(), _0x12eb41=_0x5dcfa5=>String(_0x5dcfa5||'').split('-').map(_0x378fbf=>String(Number(_0x378fbf))).join('/'), _0x3b74b3=JSON.stringify({
          'customerName':_0x5008f4.name||'—', 'businessName':(_0x3ae1f8.shopName||"نوريكس").trim(), 'address':(_0x3ae1f8.address||'').trim(), 'phone':(_0x3ae1f8.phone||'').trim(), 'language':'en'===currentUiLanguage()?'en':'ar', 'currency':[...new Set((_0x9630e2||[]).map(_0x45977c=>effectiveCurrencyCode(_0x45977c.currencyCode)))].map(currencyLabelForCode).join(',\x20'), 'defaultCurrencyCode':effectiveCurrencyCode(_0x3ae1f8.currency), 'fromDate':_0x12eb41(_0x5c4b4e[0])||'—', 'toDate':_0x12eb41(_0x5c4b4e[_0x5c4b4e.length-1]||_0x5c4b4e[0])||'—', 'transactions':(_0x9630e2||[]).map(_0x31e9b5=>({
            ..._0x31e9b5, 'currencyCode':effectiveCurrencyCode(_0x31e9b5.currencyCode), 'date':_0x12eb41(_0x31e9b5.date)
          }))
        });
        toast("info", "جاري تجهيز كشف الحساب...");
        const _0x533b70=JSON.parse(window.Android["generateCustomerStatementPdf"](_0x3b74b3, _0x343223("pdf")));
        return toast(_0x533b70&&_0x533b70.success?"success":'error', _0x533b70&&_0x533b70.success?"تم حفظ كشف الحساب في مجلد NORYX (داخل التنزيلات)":"تعذر حفظ كشف الحساب");
      }
      if(!window.html2canvas||!window.jspdf)return toast("error", "تعذر تجهيز أدوات PDF");
      const _0x466d27=qs('.container-app');
      if(!_0x466d27)return toast("error", t("customer.noStatementToExport"));
      toast("info", "جاري تجهيز ملف PDF...");
      const _0x25796c=await(function() {
        const _0x419dfb=qsa(".no-export"); return _0x419dfb.forEach(_0x3706ea=> {
          _0x3706ea.dataset["_prevDisplay"]=_0x3706ea.style["display"], _0x3706ea.style["display"]="none";
        }), Promise.resolve(html2canvas(_0x466d27, {
          'scale':2, 'backgroundColor':"#ffffff", 'useCORS':true, 'allowTaint':false
        }))["finally"](()=> {
          _0x419dfb.forEach(_0x1d7c6b=> {
            _0x1d7c6b.style['display']=_0x1d7c6b.dataset["_prevDisplay"]||'', delete _0x1d7c6b.dataset["_prevDisplay"];
          });
        });
      }
      ()), {
        jsPDF:_0x5c1344
      }
      =window.jspdf, _0x3054a8=new _0x5c1344({
        'unit':'px', 'format':[_0x25796c.width, _0x25796c.height]
      });
      if(_0x3054a8.addImage(_0x25796c.toDataURL("image/png"), "PNG", 0, 0, _0x25796c.width, _0x25796c.height), window.IS_ANDROID_APP) {
        const _0x157fb4=await androidSaveFile(_0x3054a8.output('datauristring'), _0x343223("pdf"), "application/pdf");
        toast(_0x157fb4&&_0x157fb4.success?"success":"error", _0x157fb4&&_0x157fb4.success?'تم\x20حفظ\x20الملف\x20في\x20مجلد\x20NORYX\x20(داخل\x20التنزيلات)':'تعذر\x20حفظ\x20الملف');
      }
      else _0x3054a8.save(_0x343223("pdf"));
    }
    catch(_0x385215) {
      console.error("downloadStatementPdf خطأ:", _0x385215), toast('error', "تعذر إنشاء ملف PDF");
    }
  }, window.downloadStatementWord=async function() {
    try {
      const _0x37d29e=qs(".container-app");
      if(!_0x37d29e)return toast("error", t('customer.noStatementToExport'));
      toast("info", 'جاري\x20تجهيز\x20ملف\x20Word...');
      const _0x168cd4=qsa('.no-export');
      _0x168cd4.forEach(_0x44c6a0=> {
        _0x44c6a0.dataset['_prevDisplay']=_0x44c6a0.style['display'], _0x44c6a0.style["display"]="none";
      });
      const _0x3f5375=_0x37d29e.outerHTML;
      _0x168cd4.forEach(_0x24d2fa=> {
        _0x24d2fa.style['display']=_0x24d2fa.dataset['_prevDisplay']||'', delete _0x24d2fa.dataset['_prevDisplay'];
      });
      const _0x1b994f=new Blob(['\ufeff', '<html\x20xmlns:o=\x27urn:schemas-microsoft-com:office:office\x27\x20xmlns:w=\x27urn:schemas-microsoft-com:office:word\x27\x20xmlns=\x27http://www.w3.org/TR/REC-html40\x27>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<head>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<meta\x20charset=\x22utf-8\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<title>كشف\x20حساب</title>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20</head>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<body\x20dir=\x22rtl\x22\x20style=\x22font-family:Cairo,Tahoma,sans-serif;\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20'+_0x3f5375+"\n                </body>\n                </html>"], {
        'type':'application/msword'
      });
      if(window.IS_ANDROID_APP) {
        const _0x1813d0=await new Promise((_0x50efe4, _0x21414c)=> {
          const _0x5e69d9=new FileReader(); _0x5e69d9.onload=()=>_0x50efe4(_0x5e69d9.result), _0x5e69d9.onerror=_0x21414c, _0x5e69d9.readAsDataURL(_0x1b994f);
        }), _0x5d2173=await androidSaveFile(_0x1813d0, _0x343223("doc"), 'application/msword');
        toast(_0x5d2173&&_0x5d2173.success?"success":"error", _0x5d2173&&_0x5d2173.success?"تم حفظ ملف Word في مجلد NORYX (داخل التنزيلات)":"تعذر حفظ الملف");
      }
      else {
        const _0x2c91d8=document.createElement('a');
        _0x2c91d8.href=URL.createObjectURL(_0x1b994f), _0x2c91d8.download=_0x343223("doc"), document.body["appendChild"](_0x2c91d8), _0x2c91d8.click(), _0x2c91d8.remove(), toast("success", "تم تجهيز ملف Word");
      }
    }
    catch(_0x44dd53) {
      console.error("downloadStatementWord خطأ:", _0x44dd53), toast("error", "تعذر إنشاء ملف Word");
    }
  }, qs("#menuBtn")?.["addEventListener"]("click", async _0x27a207=> {
    _0x27a207.preventDefault(), await Swal.fire({
      'title':_0x5008f4.name, 'showConfirmButton':false, 'showCancelButton':true, 'cancelButtonText':"إلغاء", 'html':"\n                    <div style=\"display:flex;flex-direction:column;gap:10px;\">\n\n                        <button\n                            type=\"button\"\n                            id=\"menuAddDebtBtn\"\n                            class=\"swal2-styled\"\n                            style=\"background:#0B2A5B;width:100%;margin:0;color:#FFFFFF\">\n                            إضافة دين\n                        </button>\n\n                        <button\n                            type=\"button\"\n                            id=\"menuEditBtn\"\n                            class=\"swal2-styled\"\n                            style=\"background:#1E9E5A;width:100%;margin:0;#FFFFFF\">\n                            تعديل بيانات العميل\n                        </button>\n\n                        <button\n                            type=\"button\"\n                            id=\"menuDeleteBtn\"\n                            class=\"swal2-styled\"\n                            style=\"background:#E5484D;width:100%;margin:0;color:#FFFFFF\">\n                            حذف العميل\n                        </button>\n\n                    </div>\n                ", 'didOpen':()=> {
        document.getElementById("menuAddDebtBtn")?.["addEventListener"]("click", ()=> {
          Swal.close(), location.href="new-debt.html?id="+_0x5008f4.id;
        }), document.getElementById("menuEditBtn")?.["addEventListener"]('click', ()=> {
          Swal.close(), location.href="customers.html?edit="+_0x5008f4.id;
        }), document.getElementById('menuDeleteBtn')?.["addEventListener"]("click", async()=> {
          Swal.close(), await confirmDialog("حذف العميل؟", "سيتم حذف العميل وكل سجلاته من الديون والمدفوعات والفواتير نهائياً. لا يمكن التراجع عن هذا الإجراء.")&&(window.androidAutoBackup&&window.androidAutoBackup(), Android.deleteCustomer(_0x5008f4.id["toString"]())?(window.Sync&&window.Sync["requestPush"](), toast('success', "تم حذف العميل"), setTimeout(()=>location.href="customers.html", 700)):toast("error", "تعذر حذف العميل"));
        });
      }
    });
  });
}
function formatTxnInvoiceNo(_0x38657e, _0x8d7c17) {
  const _0x4b86d5=String(null==_0x38657e?'':_0x38657e).replace(/[^0-9]/g, ''), _0x9960fc=_0x4b86d5?_0x4b86d5.padStart(3, '0'):'000';
  let _0x150d4a=new Date().getFullYear();
  if(_0x8d7c17) {
    const _0x62b620=parseInt(String(_0x8d7c17).slice(0, 4), 10);
    Number.isFinite(_0x62b620)&&_0x62b620>1900&&(_0x150d4a=_0x62b620);
  }
  return'RCV-'+_0x150d4a+'-'+_0x9960fc;
}
async function openTxnActions(_0x599538, _0x35cb14) {
  const _0x584608=(window.__debtixCustomerTransactions||[]).find(_0x5ac69c=>String(_0x5ac69c.id)===String(_0x35cb14)&&_0x5ac69c.type===_0x599538);
  if(_0x584608)return await Swal.fire({
    'title':"إدارة العملية", 'html':"<div class=\"debtix-txn-menu\">\n          <button type=\"button\" id=\"txnEditBtn\" class=\"swal2-styled\"\nstyle=\"background:#0B2A5B;color:#FFFFFF;\">\n    تعديل\n</button>\n<button type=\"button\" id=\"txnDeleteBtn\" class=\"swal2-styled\"\nstyle=\"background:#E5484D;color:#FFFFFF;\">\n    حذف\n</button>\n        </div>", 'showConfirmButton':false, 'showCancelButton':true, 'cancelButtonText':"إلغاء", 'didOpen':()=> {
      document.getElementById("txnEditBtn")?.["addEventListener"]("click", ()=> {
        Swal.close(), editCustomerTransaction(_0x584608);
      }), document.getElementById("txnDeleteBtn")?.["addEventListener"]("click", ()=> {
        Swal.close(), deleteCustomerTransaction(_0x584608);
      });
    }
  });
}
async function editCustomerTransaction(_0x5ab3e3) {
  const _0x3f52a2="debt"===_0x5ab3e3.type, _0x402b9b="<div class=\"text-muted-app\" style=\"text-align:center;margin:8px 0\">العملة: "+escapeHtml(currencyLabelForCode(_0x5ab3e3.currencyCode))+"</div><input id=\"txnAmountInput\" class=\"swal2-input\" data-debtix-input=\"decimal\" inputmode=\"decimal\" placeholder=\"المبلغ\" value=\""+escapeHtml(String(_0x5ab3e3.amount??''))+"\">\n      <input id=\"txnDateInput\" class=\"swal2-input\" type=\"date\" value=\""+escapeHtml(String(_0x5ab3e3.date||'').slice(0, 10))+"\">\n      <input id=\"txnTimeInput\" class=\"swal2-input\" placeholder=\"الوقت (اختياري)\" value=\""+escapeHtml(String(_0x5ab3e3.time||''))+"\">\n      <input id=\"txnReasonInput\" class=\"swal2-input\" data-debtix-input=\"text\" placeholder=\"الملاحظة\" value=\""+escapeHtml(String(_0x5ab3e3.reason||''))+"\">\n      "+(_0x3f52a2?"<input id=\"txnDiscountInput\" class=\"swal2-input\" data-debtix-input=\"decimal\" inputmode=\"decimal\" placeholder=\"الخصم\" value=\""+escapeHtml(0===Number(_0x5ab3e3.discount||0)?'':String(_0x5ab3e3.discount))+'\x22>':''), _0x389afa=await Swal.fire({
    'title':'تعديل\x20العملية', 'customClass': {
      'popup':"debtix-transaction-edit-dialog"
    }, 'html':_0x402b9b, 'focusConfirm':false, 'showCancelButton':true, 'confirmButtonText':"حفظ التعديل", 'cancelButtonText':"إلغاء", 'preConfirm':()=> {
      const _0x1ee8b3=document.getElementById("txnAmountInput")?.["value"].trim()||'', _0xf81e72=document.getElementById("txnDateInput")?.["value"].trim()||'', _0x3824bd=document.getElementById("txnTimeInput")?.["value"].trim()||'', _0x1bfcb8=document.getElementById('txnReasonInput')?.['value'].trim()||'', _0x335fd5=_0x3f52a2&&document.getElementById('txnDiscountInput')?.["value"].trim()||'0', _0x507c6a=parseUserAmount(_0x1ee8b3), _0x27a7b8=parseUserAmount(_0x335fd5); return _0x507c6a<=0||_0x27a7b8<0||_0x27a7b8>_0x507c6a?(Swal.showValidationMessage("تحقق من المبلغ والخصم"), false): {
        'amount':_0x1ee8b3, 'date':_0xf81e72, 'time':_0x3824bd, 'reason':_0x1bfcb8, 'discount':_0x335fd5
      };
    }
  });
  if(_0x389afa.isConfirmed&&_0x389afa.value)try {
    if(!Android.updateTransaction(_0x5ab3e3.type, String(_0x5ab3e3.id), _0x389afa.value["amount"], _0x389afa.value["reason"], _0x389afa.value["date"], _0x389afa.value["time"], _0x389afa.value['discount']))return void toast("error", "تعذر تعديل العملية");
    toast("success", "تم تعديل العملية وطلب المزامنة"), loadCustomerProfile();
  }
  catch(_0xd722b7) {
    console.error("transaction update failed", _0xd722b7), toast("error", "تعذر تعديل العملية");
  }
}
async function deleteCustomerTransaction(_0x597c0a) {
  const _0x15b73a="debt"===_0x597c0a.type?"الدين":'السداد';
  if((await Swal.fire({
    'title':"تأكيد حذف العملية", 'text':"هل أنت متأكد من حذف "+_0x15b73a+'\x20بقيمة\x20'+formatCurrencyAmount(_0x597c0a.amount, _0x597c0a.currencyCode)+"؟ سيتم تحديث الرصيد والتقارير والمزامنة.", 'icon':"warning", 'showCancelButton':true, 'confirmButtonText':'حذف\x20العملية', 'cancelButtonText':"إلغاء", 'confirmButtonColor':"#E5484D"
  })).isConfirmed)try {
    if(!Android.deleteTransaction(_0x597c0a.type, String(_0x597c0a.id)))return void toast("error", "تعذر حذف العملية");
    toast("success", 'تم\x20حذف\x20العملية\x20وطلب\x20المزامنة'), loadCustomerProfile();
  }
  catch(_0x3fb156) {
    console.error("transaction delete failed", _0x3fb156), toast("error", "تعذر حذف العملية");
  }
}
function renderTimeline(_0x34657b) {
  const _0x1bf2dc=qs("#txnTimeline");
  if(!_0x1bf2dc)return;
  const _0x4e5b63=new Map(), _0x46f28d=Object.create(null);
  for(let _0x18d453=_0x34657b.length-1; _0x18d453>=0; _0x18d453--) {
    const _0x28cc80=_0x34657b[_0x18d453], _0x218063=effectiveCurrencyCode(_0x28cc80.currencyCode);
    _0x46f28d[_0x218063]=(_0x46f28d[_0x218063]||0)+("debt"===_0x28cc80.type?Number(_0x28cc80.amount)-Number(_0x28cc80.discount||0):-Number(_0x28cc80.amount)), _0x4e5b63["set"](_0x28cc80.type+'_'+_0x28cc80.id, {
      'amount':_0x46f28d[_0x218063], 'code':_0x218063
    });
  }
  const _0x195e2f=showAllTxns?_0x34657b:_0x34657b.slice(0, 3);
  _0x195e2f.length?_0x1bf2dc.innerHTML=_0x195e2f.map(_0x4d0567=> {
    const _0x28e71c="debt"===_0x4d0567.type, _0x457ea3=formatSystemDate(_0x4d0567.date), _0x2b6c75=formatSystemTime(_0x4d0567.time); return'\x0a\x0a<div\x20class=\x22tl-item\x22>\x0a\x0a\x20\x20\x20\x20<div\x20class=\x22tl-dot\x20'+_0x4d0567.type+'\x22>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20<i\x20class=\x22fa-solid\x20'+(_0x28e71c?"fa-arrow-trend-up":'fa-check')+'\x22></i>\x0a\x0a\x20\x20\x20\x20</div>\x0a\x0a\x20\x20\x20\x20<div>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22tl-title\x20'+_0x4d0567.type+"\">\n            "+(_0x28e71c?'🧾':'💵')+"\n            "+(_0x28e71c?t('customer.newDebtEntry'):t("customer.settlement"))+"\n            "+(_0x4d0567.invoiceNumber?" — "+formatTxnInvoiceNo(_0x4d0567.invoiceNumber, _0x4d0567.date):'')+"\n        </div>\n\n        <div class=\"tl-sub\">\n\n            "+escapeHtml(_0x457ea3)+"\n\n            "+(_0x2b6c75?" - "+escapeHtml(_0x2b6c75):'')+"\n\n            "+(_0x4d0567.reason?" — "+escapeHtml(_0x4d0567.reason):'')+'\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20</div>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20'+((()=> {
      const _0x42e60d=_0x4e5b63["get"](_0x4d0567.type+'_'+_0x4d0567.id); return null==_0x42e60d?'':"\n                    <div class=\"tl-sub text-muted-app\">\n                        "+t('customer.balanceAfter')+":\n                        "+formatCurrencyAmount(Math.max(_0x42e60d.amount, 0), _0x42e60d.code)+"\n                    </div>\n                ";
    })())+"\n\n    </div>\n\n    <div class=\"tl-amount "+_0x4d0567.type+"\">\n        "+formatCurrencyAmount(_0x4d0567.amount, _0x4d0567.currencyCode)+"\n    </div>\n    <button type=\"button\" class=\"txn-actions no-export\" aria-label=\"إدارة العملية\" onclick=\"openTxnActions('"+_0x4d0567.type+"', '"+String(_0x4d0567.id).replace(/'/g, '\x5c\x27')+'\x27);event.stopPropagation();\x22>⋮</button>\x0a\x0a</div>\x0a\x0a';
  }).join(''):_0x1bf2dc.innerHTML='\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22empty-state\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20'+t("customer.noOps")+"\n        </div>\n        ";
}
window.addItemRow=addItemRow, window.removeItemRow=removeItemRow, window.toggleItemsMode=toggleItemsMode;
let currentInvoiceType="credit";
function setInvoiceType(_0x3a4b0c) {
  currentInvoiceType=_0x3a4b0c, qs("#btnCredit")?.["classList"].toggle("active", 'credit'===_0x3a4b0c), qs('#btnCash')?.["classList"].toggle("active", 'cash'===_0x3a4b0c);
  const _0x138f09=qs("#dueDateField");
  _0x138f09&&(_0x138f09.style["display"]="credit"===_0x3a4b0c?"block":"none");
}
function initNewDebtPage() {
  fillCurrencySelect("debtCurrency"), bindAmountCurrencyField('debtAmount', "debtCurrency"), qs("#debtCurrency")?.["addEventListener"]("change", ()=> {
    const _0x23b909=currencyLabelForCode(selectedCurrencyCode('debtCurrency')); qs('#debtAmountCurrency')&&(qs("#debtAmountCurrency").textContent=_0x23b909); const _0x2bb59e=qs("#discountSuffix"); _0x2bb59e&&(_0x2bb59e.textContent='amount'===discountType?currencyDisplayName(getCurrencyMeta(selectedCurrencyCode("debtCurrency"))):'%'), recomputeItemsTotal(), updateDiscountPreview();
  }), console.log("INIT NEW DEBT PAGE"), setInvoiceType("credit");
  const _0x177cf0=qs('#debtAmountCurrency');
  _0x177cf0&&(_0x177cf0.textContent=currencyLabelForCode(selectedCurrencyCode("debtCurrency"))), setDiscountType("amount");
  const _0xe81ee6=qs("#customerSelect"), _0x11d755=JSON.parse(Android.getCustomers());
  _0xe81ee6.innerHTML="\n        <option value=\"\">\n            اختر العميل\n        </option>\n\n        <option value=\"__new__\">\n            + إضافة عميل جديد\n        </option>\n    "+_0x11d755.map(_0x342f09=>"\n            <option value=\""+_0x342f09.id+'\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20'+escapeHtml(_0x342f09.name)+'\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20</option>\x0a\x20\x20\x20\x20\x20\x20\x20\x20').join(''), _0xe81ee6.addEventListener("change", async _0x28c4ff=> {
    if("__new__"!==_0x28c4ff.target["value"])return; const _0x51a523=await quickAddCustomerViaPrompt(); if(_0x51a523) {
      const _0x13b0f1=JSON.parse(Android.getCustomer(_0x51a523)||"null"); if(_0x13b0f1) {
        const _0x4edd14=document.createElement("option"); _0x4edd14.value=String(_0x13b0f1.id), _0x4edd14.textContent=_0x13b0f1.name, _0xe81ee6.insertBefore(_0x4edd14, _0xe81ee6.children[1]||null);
      }
      _0xe81ee6.value=_0x51a523;
    }
    else _0xe81ee6.value='';
  });
  const _0x499ea2=getParam('id');
  _0x499ea2&&(_0xe81ee6.value=_0x499ea2);
  try {
    const _0x5ccd7b=JSON.parse(Android.getAllTransactions()||'[]'), _0x1c9988=Object.create(null), _0x2b525f=Object.create(null);
    _0x5ccd7b.forEach(_0x496228=> {
      const _0x6ddcf0=effectiveCurrencyCode(_0x496228.currencyCode), _0x57dbaa=String(_0x496228.customerId??"unknown")+'\x00'+_0x6ddcf0; _0x1c9988[_0x57dbaa]=(_0x1c9988[_0x57dbaa]||0)+('debt'===_0x496228.type?Number(_0x496228.amount||0)-Number(_0x496228.discount||0):'payment'===_0x496228.type?-Number(_0x496228.amount||0):0);
    }), Object.entries(_0x1c9988).forEach(([_0x3d1054, _0x357e27])=> {
      const _0x33df8f=_0x3d1054.slice(_0x3d1054.indexOf('\x00')+1); _0x2b525f[_0x33df8f]=(_0x2b525f[_0x33df8f]||0)+Math.max(0, _0x357e27);
    }), qs("#currentTotal").textContent=formatCurrencyBalances(_0x2b525f);
  }
  catch(_0x39c4d2) {
    qs("#currentTotal").textContent='—';
  }
  qs("#debtDate").value=todayISO(), qs('#debtDate').max=todayISO();
  const _0x41f167=()=> {
    const _0x3418b3=qs("#debtDueDate");
    _0x3418b3&&(_0x3418b3.min=qs("#debtDate").value||todayISO());
  };
  _0x41f167(), qs("#debtDate").addEventListener("change", _0x41f167), qs("#newDebtForm").addEventListener("submit", _0x536d78=> {
    _0x536d78.preventDefault(); const _0x894b0=_0x536d78.target["querySelectorAll"]("button[type=\"submit\"]"); if([..._0x894b0].some(_0x4fb890=>_0x4fb890.disabled))return; _0x894b0.forEach(_0x599f70=>_0x599f70.disabled=true); const _0x18c1a1=_0xe81ee6.value, _0x210280=parseUserAmount(qs('#debtAmount').value), _0x1c3b3d=getDiscountAmount(); if(!_0x18c1a1)return _0x894b0.forEach(_0x22c953=>_0x22c953.disabled=false), toast("error", t("validation.chooseCustomer")); if(!_0x210280||_0x210280<=0)return _0x894b0.forEach(_0x16298e=>_0x16298e.disabled=false), toast("error", t("validation.enterValidAmount")); if(null===_0x1c3b3d)return _0x894b0.forEach(_0x56d38a=>_0x56d38a.disabled=false), toast("error", "نسبة الخصم يجب ألا تتجاوز 100%"); if(_0x1c3b3d<0||_0x1c3b3d>_0x210280)return _0x894b0.forEach(_0x450703=>_0x450703.disabled=false), toast("error", 'الخصم\x20لا\x20يمكن\x20أن\x20يكون\x20أكبر\x20من\x20المبلغ'); const _0x35ede3=qs("#debtReason").value["trim"](), _0x5c6337=qs('#debtDate').value||todayISO(), _0x30be71=qs("#debtDueDate")?.['value']||''; if(_0x30be71&&_0x30be71<_0x5c6337)return _0x894b0.forEach(_0x41628b=>_0x41628b.disabled=false), toast('error', t('validation.dueDateBeforeDate')); let _0x1a5440=''; if(itemsModeActive) {
      const _0x32c463=collectDebtItems(); if(!_0x32c463||_0x32c463.error)return _0x894b0.forEach(_0x38eda4=>_0x38eda4.disabled=false), toast('error', "يرجى تعبئة اسم/كمية/مبلغ كل صنف بشكل صحيح"); _0x1a5440=JSON.stringify(_0x32c463.items);
    }
    let _0x5daed2=false; try {
      _0x5daed2=true===Android.addDebt(_0x18c1a1, _0x210280.toString(), _0x35ede3, _0x5c6337, _0x1c3b3d.toString(), nowTime(), _0x30be71, currentInvoiceType, _0x1a5440, selectedCurrencyCode("debtCurrency"));
    }
    catch(_0x4af282) {
      console.error("debt save failed", _0x4af282);
    }
    _0x5daed2?(window.Sync&&window.Sync["requestPush"](), window.androidAutoBackup&&window.androidAutoBackup(), toast("success", t("messages.debtSaved")), '1'===sessionStorage.getItem("diouni_print_after_save")?(sessionStorage.removeItem("diouni_print_after_save"), setTimeout(()=> {
      location.href="invoices.html?type=debt&custId="+encodeURIComponent(_0x18c1a1)+"&autoPrint=1";
    }, 500)):setTimeout(()=> {
      location.href="customer.html?id="+_0x18c1a1;
    }, 500)):toast('error', t("messages.saveFailed")), _0x894b0.forEach(_0x265655=>_0x265655.disabled=false);
  });
}
function saveAndPrint() {
  const _0x2061d0=document.getElementById('newDebtForm');
  _0x2061d0&&(sessionStorage.setItem("diouni_print_after_save", '1'), _0x2061d0.requestSubmit());
}
window.setInvoiceType=setInvoiceType, document.getElementById("txnTimeline")&&(loadCustomerProfile(), window.refreshCurrentPageData=loadCustomerProfile), document.getElementById("newDebtForm")&&initNewDebtPage(), window.saveAndPrint=saveAndPrint;
