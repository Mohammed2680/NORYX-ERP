function _safeText(_0x28b88a, _0x5373f1) {
  try {
    const _0x1f0201=qs(_0x28b88a);
    _0x1f0201&&(_0x1f0201.textContent=null==_0x5373f1?'':String(_0x5373f1));
  }
  catch(_0x1440a8) {
  }
}
function _safeMoney(_0x1ef861, _0x3c8bbf, _0x1def73) {
  try {
    const _0x1222f5=qs(_0x1ef861);
    _0x1222f5&&(_0x1222f5.innerHTML=invoiceMoneyHtml(_0x3c8bbf, _0x1def73));
  }
  catch(_0x3360a8) {
    _safeText(_0x1ef861, money(_0x3c8bbf, _0x1def73));
  }
}
function _safeHtml(_0x3b6bf9, _0x2d1818) {
  try {
    const _0x578d2b=qs(_0x3b6bf9);
    _0x578d2b&&(_0x578d2b.innerHTML=_0x2d1818||'');
  }
  catch(_0x4a0137) {
  }
}
function _safeShow(_0x1110a7, _0x2d3552) {
  try {
    const _0x22bcc9=qs(_0x1110a7);
    _0x22bcc9&&(_0x22bcc9.style["display"]=_0x2d3552);
  }
  catch(_0x1f6e67) {
  }
}
function _safeAddClass(_0x19c798, _0x4e0682) {
  try {
    const _0x1bd8e4=qs(_0x19c798);
    _0x1bd8e4&&_0x1bd8e4.classList["add"](_0x4e0682);
  }
  catch(_0x593406) {
  }
}
function _num(_0x54a508, fallback) {
  const _0x4c2c1c=Number(_0x54a508);
  return Number.isFinite(_0x4c2c1c)?_0x4c2c1c:fallback||0;
}
function invoiceTranslate(_0x2fc5ce, fallback) {
  try {
    return "function"==typeof window.t?window.t(_0x2fc5ce):fallback;
  }
  catch(_0xd794c0) {
    return fallback;
  }
}
function parseNativeJson(_0x5e5d53, fallback) {
  if(null==_0x5e5d53||''===_0x5e5d53)return fallback;
  if('object'==typeof _0x5e5d53)return _0x5e5d53;
  try {
    return JSON.parse(String(_0x5e5d53));
  }
  catch(_0xf31c2c) {
    return fallback;
  }
}
try {
  Auth.requireAuth();
}
catch(_0x50e321) {
  console.warn("Auth.requireAuth فشل:", _0x50e321);
}
const type=getParam("type")||"debt", custId=getParam("custId"), txnId=getParam("txnId");
let settings= {
};
try {
  settings=DB.getSettings()|| {
  };
}
catch(_0x5dda74) {
  console.warn("تعذر تحميل الإعدادات:", _0x5dda74);
}
const identity=settings.invoiceIdentity|| {
}, printSettings=settings.printSettings|| {
};
function safeInvoiceImageDataUrl(_0x4c4611) {
  const _0x53300c=String(_0x4c4611||'').trim();
  return/^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i['test'](_0x53300c)?_0x53300c:'';
}
try {
  identity.primaryColor&&document.documentElement["style"].setProperty("--navy", identity.primaryColor), identity.accentColor&&document.documentElement["style"].setProperty("--green", identity.accentColor);
  const logoWrap=qs("#invoiceLogoWrap"), safeLogo=safeInvoiceImageDataUrl(identity.logo);
  if(logoWrap&&false!==printSettings.showLogo&&safeLogo) {
    logoWrap.replaceChildren();
    const logo=document.createElement("img");
    logo.src=safeLogo, logo.alt="شعار النشاط التجاري", logo.style['width']="100%", logo.style["height"]="100%", logo.style['objectFit']='contain', logo.style["borderRadius"]="16px", logoWrap.appendChild(logo);
  }
  else _safeShow("#invoiceLogoWrap", 'none');
}
catch(_0x446db8) {
  console.warn("خطأ في تجهيز الهوية:", _0x446db8);
}
_safeText("#shopNameInv", settings.shopName||'نوريكس'), _safeText('#shopAddrInv', settings.address||''), _safeText('#shopPhoneInv', settings.phone?"هاتف: "+settings.phone:''), settings.address||_safeShow('#shopAddrInv', "none"), settings.phone||_safeShow("#shopPhoneInv", "none"), (function() {
  try {
    let _0x2e1988=null; try {
      _0x2e1988=localStorage.getItem('aman_theme');
    }
    catch(_0x35333e) {
    }
    !_0x2e1988&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches&&(_0x2e1988="dark"), 'dark'===_0x2e1988?document.documentElement["setAttribute"]("data-theme", "dark"):"light"===_0x2e1988&&document.documentElement["setAttribute"]('data-theme', "light");
  }
  catch(_0x4a5716) {
    console.warn('خطأ\x20في\x20تهيئة\x20المظهر:', _0x4a5716);
  }
}
());
const invoiceWrap=qs('.invoice-wrap');
function applyPaperSize(_0x2dbeb9) {
  try {
    if(!invoiceWrap||!_0x2dbeb9)return;
    invoiceWrap.classList["remove"]('paper-58', 'paper-80', 'paper-a4', "paper-a5", "paper-custom");
    const _0x14204a=String(_0x2dbeb9).toLowerCase();
    if(invoiceWrap.classList['add']("paper-"+_0x14204a), "custom"===_0x14204a) {
      const _0x36088a=Math.min(500, Math.max(20, Number(printSettings.customPaperWidthMm)||58));
      invoiceWrap.style["maxWidth"]=Math.min(700, Math.round(3.78*_0x36088a))+'px', invoiceWrap.style["setProperty"]("--custom-paper-width", _0x36088a+'mm');
    }
    else invoiceWrap.style['maxWidth']='', invoiceWrap.style["removeProperty"]("--custom-paper-width");
    qsa("#paperSizeBar .chip").forEach(_0x130a15=>_0x130a15.classList['toggle']('active', _0x130a15.dataset["size"]===_0x2dbeb9));
    try {
      localStorage.setItem("aman_last_paper_size", String(_0x2dbeb9));
    }
    catch(_0x55c128) {
    }"function"==typeof applyDynamicPageSize&&applyDynamicPageSize();
  }
  catch(_0x3cad59) {
    console.warn("applyPaperSize خطأ:", _0x3cad59);
  }
}
function currentPaperSize() {
  try {
    const _0x5704ba=[...invoiceWrap?invoiceWrap.classList:[]].find(_0x21f8fb=>_0x21f8fb.startsWith('paper-'));
    return _0x5704ba?_0x5704ba.replace("paper-", ''):'58';
  }
  catch(_0x54dd9b) {
    return'58';
  }
}
function applyDynamicPageSize() {
  try {
    const _0x58ce6e= {
      58:"58mm auto", 80:"80mm auto", 'a4':"210mm 297mm", 'a5':'148mm\x20210mm', 'custom':Math.min(500, Math.max(20, Number(printSettings.customPaperWidthMm)||58))+"mm "+Math.min(1000, Math.max(20, Number(printSettings.customPaperHeightMm)||200))+'mm'
    }, _0x573d14=currentPaperSize();
    let _0x51c7cf=document.getElementById("dynamicPageSize");
    _0x51c7cf||(_0x51c7cf=document.createElement('style'), _0x51c7cf.id='dynamicPageSize', document.head["appendChild"](_0x51c7cf)), _0x51c7cf.textContent='@page\x20{\x20size:\x20'+(_0x58ce6e[_0x573d14]||"auto")+"; margin: 0; }";
  }
  catch(_0xb5abc0) {
    console.warn("applyDynamicPageSize خطأ:", _0xb5abc0);
  }
}
applyPaperSize(getParam("paper")||printSettings.defaultPaperSize||'58'), qsa("#paperSizeBar .chip").forEach(_0x28e060=>_0x28e060.addEventListener('click', ()=>applyPaperSize(_0x28e060.dataset["size"]))), applyDynamicPageSize(), window.addEventListener("beforeprint", applyDynamicPageSize);
try {
  const card=qs('#invoiceCard');
  card&&(card.classList["add"]("font-"+(printSettings.fontSize||'md')), card.classList['add']('margin-'+(printSettings.margin||'md')));
}
catch(_0x5721c9) {
  console.warn("خطأ في تطبيق إعدادات الخط/الهوامش:", _0x5721c9);
}
let customer=null, allTxns=[], txn=null;
try {
  const safeCustId=String(custId||'');
  customer=parseNativeJson(Android.getCustomer(safeCustId), {
  }), customer&&null!=customer.id||(customer=null);
  const rawTxns=parseNativeJson(Android.getInvoicesByCustomer(safeCustId), []), txnList=Array.isArray(rawTxns)?rawTxns:rawTxns&&(rawTxns.transactions||rawTxns.items||rawTxns.data)||[];
  allTxns=Array.isArray(txnList)?txnList.filter(_0x5e5f5e=>_0x5e5f5e&&"object"==typeof _0x5e5f5e):[];
  const wantedType=getParam('type'), strictTxn='1'===getParam("strictTxn"), matchingTxn=txnId&&allTxns.find(_0xf8c33c=>_0xf8c33c&&(String(_0xf8c33c.id)===String(txnId)||String(_0xf8c33c.transactionId)===String(txnId))&&(!strictTxn||!wantedType||String(_0xf8c33c.type)===String(wantedType)))||null;
  txn=matchingTxn||(strictTxn?null:allTxns.find(_0x2bfdb3=>_0x2bfdb3&&(!wantedType||String(_0x2bfdb3.type)===String(wantedType)))||allTxns[0]||null);
}
catch(_0x3c4d41) {
  console.warn("خطأ في تحميل بيانات الفاتورة:", _0x3c4d41);
}
if(customer&&txn)try {
  renderInvoice(customer, allTxns, txn, type, settings, identity, printSettings), '1'===getParam("autoPrint")&&setTimeout(()=> {
    window.print();
  }, 450);
}
catch(_0x414cfc) {
  console.error("خطأ غير متوقع أثناء بناء الفاتورة:", _0x414cfc);
  const cardEl=qs("#invoiceCard");
  cardEl&&(cardEl.innerHTML="<div class=\"empty-state\"><i class=\"fa-solid fa-triangle-exclamation\"></i>حدث خطأ غير متوقع أثناء عرض الفاتورة</div>");
}
else {
  _safeShow(".inv-actions", "none"), _safeShow('#paperSizeBar', 'none');
  const cardEl=qs("#invoiceCard");
  cardEl&&(cardEl.innerHTML='<div\x20class=\x22empty-state\x22><i\x20class=\x22fa-regular\x20fa-file\x22></i>لا\x20توجد\x20بيانات\x20كافية\x20لعرض\x20الفاتورة</div>');
}
function renderInvoiceCurrencySummaries(_0x14d7f4, _0x58a052, _0x4a5018, _0x29aa43, _0x2661a5) {
  const _0x48654e=qs("#invCurrencySummaries");
  if(!_0x48654e)return;
  const _0x35358c=_0x2661a5>-1?_0x2661a5:_0x14d7f4.length, _0x34193c=_0x35358c<_0x14d7f4.length?_0x14d7f4.slice(_0x35358c):_0x14d7f4.slice(), _0x1dcfa9=_0x35358c<_0x14d7f4.length?_0x14d7f4.slice(_0x35358c+1):_0x14d7f4.slice(), _0x4eb268=new Set([invoiceCurrencyCode(_0x58a052, _0x29aa43)]), _0x438d98=[];
  if((_0x4a5018?_0x34193c:_0x34193c.filter(_0x566be7=>_0x4eb268.has(invoiceCurrencyCode(_0x566be7, _0x29aa43)))).forEach(_0xa6129f=> {
    const _0x564345=invoiceCurrencyCode(_0xa6129f, _0x29aa43); _0x438d98.includes(_0x564345)||_0x438d98.push(_0x564345);
  }), !_0x438d98.length)return void(_0x48654e.innerHTML='');
  const _0x3b5377=(_0x91ce7e, fallback)=>invoiceTranslate(_0x91ce7e, fallback);
  _0x48654e.innerHTML=_0x438d98.map(_0x855977=> {
    const _0x402fb8=_0x34193c.filter(_0x2febaa=>invoiceCurrencyCode(_0x2febaa, _0x29aa43)===_0x855977), _0x23bc51=_0x1dcfa9.filter(_0x50beba=>invoiceCurrencyCode(_0x50beba, _0x29aa43)===_0x855977).reduce((_0x4805b8, _0x326f67)=>_0x4805b8+("debt"===_0x326f67.type?_num(_0x326f67.amount)-_num(_0x326f67.discount)-Math.min(Math.max(0, _num(_0x326f67.paidAmount)), Math.max(0, _num(_0x326f67.amount)-_num(_0x326f67.discount))):'payment'===_0x326f67.type?-_num(_0x326f67.amount):0), 0), _0x54c46d=_0x402fb8.reduce((_0x2078ee, _0x2fe183)=>_0x2078ee+("debt"===_0x2fe183.type?_num(_0x2fe183.amount):0), 0), _0x843054=_0x402fb8.reduce((_0x2fcb4c, _0x4ea88c)=>_0x2fcb4c+('debt'===_0x4ea88c.type?_num(_0x4ea88c.discount):0), 0), _0x2b39d3=_0x402fb8.reduce((_0x347c15, _0x254910)=>_0x347c15+('payment'===_0x254910.type?_num(_0x254910.amount):"debt"===_0x254910.type?Math.min(Math.max(0, _num(_0x254910.paidAmount)), Math.max(0, _num(_0x254910.amount)-_num(_0x254910.discount))):0), 0), _0x162f1a=_0x402fb8.reduce((_0x4f1723, _0x2c29b1)=>_0x4f1723+("debt"===_0x2c29b1.type?_num(_0x2c29b1.amount)-_num(_0x2c29b1.discount)-Math.min(Math.max(0, _num(_0x2c29b1.paidAmount)), Math.max(0, _num(_0x2c29b1.amount)-_num(_0x2c29b1.discount))):"payment"===_0x2c29b1.type?-_num(_0x2c29b1.amount):0), 0), _0x68ade0=getCurrencyMeta(_0x855977), _0x26eff9=currencyDisplayName(_0x68ade0)||_0x855977, _0x41f86f=(_0x5a01ec, _0x541b13, _0x1feb98)=>"<div class=\"inv-currency-card__row "+_0x5a01ec+"\"><span>"+_0x541b13+'</span><b>'+(_0x55cea8=>invoiceMoneyHtml(_0x55cea8, _0x855977))(_0x1feb98)+"</b></div>"; return'<section\x20class=\x22inv-currency-card\x22\x20data-currency-code=\x22'+escapeHtml(_0x855977)+"\"><div class=\"inv-currency-card__head\"><span class=\"inv-currency-card__title\">"+escapeHtml(_0x26eff9)+"</span><span class=\"inv-currency-card__code\">"+escapeHtml(_0x855977)+"</span></div>"+_0x41f86f('', _0x3b5377("invoice.prevBalance", "الرصيد السابق"), _0x23bc51)+_0x41f86f("inv-currency-card__row--added", _0x4a5018?_0x3b5377("invoice.invoiceTotal", 'إجمالي\x20الديون\x20والمبالغ\x20المضافة'):_0x3b5377("invoice.amountPaid", 'المبلغ\x20المدفوع'), _0x4a5018?_0x54c46d:_0x855977===invoiceCurrencyCode(_0x58a052, _0x29aa43)?_num(_0x58a052.amount):0)+(_0x4a5018&&_0x843054>0?_0x41f86f('', _0x3b5377("invoice.totalDiscount", "إجمالي الخصم"), _0x843054):'')+(_0x4a5018?_0x41f86f("inv-currency-card__row--paid", _0x3b5377('invoice.amountPaid', "إجمالي المدفوعات"), _0x2b39d3):'')+_0x41f86f("inv-currency-card__row--final", _0x3b5377("invoice.balanceAfter", 'الرصيد\x20النهائي\x20المستحق'), Math.max(_0x162f1a, 0))+"</section>";
  }).join('');
}
function renderInvoice(_0x13b7df, _0x35eb64, _0x22efcc, _0x22a426, _0x59b180, _0x3ff270, printSettings2) {
  _0x13b7df=_0x13b7df&&"object"==typeof _0x13b7df?_0x13b7df: {
  }, _0x35eb64=Array.isArray(_0x35eb64)?_0x35eb64:[], _0x59b180=_0x59b180&&"object"==typeof _0x59b180?_0x59b180: {
  }, _0x3ff270=_0x3ff270&&"object"==typeof _0x3ff270?_0x3ff270: {
  }, printSettings2=printSettings2&&"object"==typeof printSettings2?printSettings2: {
  };
  const _0x54d878=(_0x22efcc=_0x22efcc&&'object'==typeof _0x22efcc?_0x22efcc: {
  })&&_0x22efcc.type?'payment'!==_0x22efcc.type:"debt"===_0x22a426, _0x1f9254=_0x54d878?_0x22efcc.invoiceType||'credit':'cash', _0x26fd96=invoiceCurrencyCode(_0x22efcc, _0x59b180), _0x39bd91=_0x54d878?invoiceTranslate('invoice.invoiceTitleDebt', "فاتورة دين"):invoiceTranslate("invoice.invoiceTitlePayment", 'فاتورة\x20سداد');
  document.title=_0x39bd91+'\x20-\x20'+(_0x59b180.shopName||"نوريكس"), _safeText("#invTopTitle", _0x39bd91);
  const _0x4d997e=safeInvoiceNo(_0x22efcc.invoiceNumber, _0x22efcc.date, _0x22efcc.invoiceYear);
  _safeText("#invNumber", _0x4d997e), _safeText("#invDate", _0x22efcc.date?formatSystemDate(_0x22efcc.date):'—'), _safeText('#invTime', _0x22efcc.time?formatSystemTime(_0x22efcc.time):'—'), _0x22efcc.issuedBy?_safeText("#invEmployee", _0x22efcc.issuedBy):_safeShow("#invEmployeeRow", "none");
  const _0x45b626=qs("#invType");
  _0x45b626&&(_0x45b626.textContent="cash"===_0x1f9254?'نقدية':"آجلة", _0x45b626.className="inv-type-badge "+("cash"===_0x1f9254?"type-cash":"type-credit")), _0x54d878&&"cash"!==_0x1f9254&&_0x22efcc.dueDate&&(_safeShow("#invDueRow", 'flex'), _safeText("#invDueDate", formatSystemDate(_0x22efcc.dueDate)));
  const _0x259aba=(_0x35eb64||[]).filter(Boolean).slice().sort((_0x530660, _0x3c5468)=> {
    const _0x3c9736=String(_0x3c5468.date||'').localeCompare(String(_0x530660.date||'')); return 0!==_0x3c9736?_0x3c9736:_num(_0x3c5468.id)-_num(_0x530660.id);
  }), _0xfa3863=qs("#invItemsBody"), _0x348b02=_0x54d878?function(_0x33dc62) {
    let _0x5beed9=_0x33dc62&&(null!=_0x33dc62.items?_0x33dc62.items:_0x33dc62.itemsJson);
    if(null==_0x5beed9||''===_0x5beed9)return null;
    if("string"==typeof _0x5beed9)try {
      _0x5beed9=JSON.parse(_0x5beed9);
    }
    catch(_0x28a159) {
      return null;
    }
    return Array.isArray(_0x5beed9)&&_0x5beed9.length?_0x5beed9:null;
  }
  (_0x22efcc):null;
  if(_0x348b02&&_0xfa3863)_0xfa3863.innerHTML=_0x348b02.map(_0x273fe2=> {
    const _0x46e6ca=escapeHtml(_0x273fe2&&(_0x273fe2.name||_0x273fe2.productName||_0x273fe2.product)||'—'), _0x219703=_num(_0x273fe2&&(_0x273fe2.quantity??_0x273fe2.qty??_0x273fe2.count), 1), _0x17839e=escapeHtml(_0x273fe2&&(_0x273fe2.unit||_0x273fe2.unitName)||''); return "<tr><td>"+_0x46e6ca+"</td><td>"+(_0x17839e?_0x219703+'\x20'+_0x17839e:String(_0x219703))+'</td><td>'+invoiceMoneyHtml(_num(_0x273fe2&&(_0x273fe2.amount??_0x273fe2.total), _0x219703*_num(_0x273fe2&&_0x273fe2.unitPrice)), _0x26fd96)+'</td></tr>';
  }).join('');
  else {
    const _0x44ba86=_0x54d878?_0x22efcc.reason||"دين جديد":"دفعة سداد";
    _0xfa3863&&(_0xfa3863.innerHTML='<tr><td>'+escapeHtml(_0x44ba86)+"</td><td>1</td><td>"+invoiceMoneyHtml(_0x22efcc.amount, _0x26fd96)+"</td></tr>");
  }
  _safeText("#invCustName", _0x13b7df.name||'—'), _0x13b7df.phone?_safeText("#invCustPhone", _0x13b7df.phone):_safeShow("#invCustPhoneRow", "none");
  const _0x2a382c=_0x259aba.findIndex(_0x1cd1dc=>_0x1cd1dc&&String(_0x1cd1dc.id)===String(_0x22efcc.id)), _0x4b6666=(_0x2a382c>-1?_0x259aba.slice(_0x2a382c+1):[]).filter(_0x29da7e=>invoiceCurrencyCode(_0x29da7e, _0x59b180)===_0x26fd96).reduce((_0x46780c, _0x3a3644)=> {
    if(!_0x3a3644)return _0x46780c; const _0x534987=_num(_0x3a3644.amount); return'debt'===_0x3a3644.type?_0x46780c+(_0x534987-_num(_0x3a3644.discount)):_0x46780c-_0x534987;
  }, 0), _0x243ece=_0x54d878?_num(_0x22efcc.discount):0, _0x5d7a45=_num(_0x22efcc.amount), _0x5b6a0a=Math.max(_0x5d7a45-_0x243ece, 0), _0x3b7abf=_0x54d878?Math.min(_0x5b6a0a, Math.max(0, _num(_0x22efcc.paidAmount, "cash"===_0x1f9254?_0x5b6a0a:0))):_0x5d7a45, _0x5686c6=_0x54d878?Math.max(0, _0x5b6a0a-_0x3b7abf):0, _0x493256=_0x259aba.filter(_0x307317=>invoiceCurrencyCode(_0x307317, _0x59b180)===_0x26fd96).reduce((_0x4abfd5, _0x426a14)=>_0x4abfd5+("debt"===_0x426a14.type?_num(_0x426a14.amount)-_num(_0x426a14.discount)-Math.min(Math.max(0, _num(_0x426a14.paidAmount)), Math.max(0, _num(_0x426a14.amount)-_num(_0x426a14.discount))):-_num(_0x426a14.amount)), 0), _0x35c89a=currencyBalances(_0x259aba, _0x5783df=>"debt"===_0x5783df.type?_num(_0x5783df.amount)-Math.min(Math.max(0, _num(_0x5783df.paidAmount)), Math.max(0, _num(_0x5783df.amount)-_num(_0x5783df.discount))):_num(_0x5783df.amount));
  renderInvoiceCurrencySummaries(_0x259aba, _0x22efcc, _0x54d878, _0x59b180, _0x2a382c), _safeMoney("#invPrevBalance", Math.max(_0x4b6666, 0), _0x26fd96), _safeMoney("#invPaid", _0x3b7abf, _0x26fd96), _safeMoney("#invNewTotal", _0x54d878?_0x5d7a45:_0x3b7abf, _0x26fd96), _safeMoney('#invRemainingRow', _0x5686c6, _0x26fd96), _0x243ece>0?_safeMoney('#invDiscount', _0x243ece, _0x26fd96):_safeShow('#invDiscountRow', "none"), _safeShow('#invRemainingDebtRow', _0x54d878&&_0x5686c6>0.000001?"flex":"none"), _safeShow('#invGrandTotalRow', "none"), _safeShow("#invNewTotalRow", 'flex');
  try {
    const _0x18e331=qs("#invPrevBalance")?.["closest"](".inv-row"), _0x50dfe9=qs('#invPaidRow'), _0x31d3ce=qs('#invDiscountRow'), _0x51e2ec=qs("#invNewTotalRow"), _0x11a018=_0x18e331?_0x18e331.parentNode:null;
    _0x11a018&&[_0x18e331, _0x50dfe9, _0x31d3ce, _0x51e2ec].forEach(_0xf7284=> {
      _0xf7284&&_0x11a018.appendChild(_0xf7284);
    });
  }
  catch(_0x2f21ee) {
    console.warn("إعادة ترتيب صندوق المبالغ خطأ:", _0x2f21ee);
  }
  _safeShow(".inv-remain", "flex"), _safeHtml('#invRemaining', invoiceBalanceLinesHtml(_0x35c89a, _0x26fd96));
  let _0x55497e="due";
  _0x55497e=_0x493256<=0.0001?"paid":_0x54d878&&_0x3b7abf>0.000001&&_0x5686c6>0.000001?"partial":"due", _0x54d878&&"cash"===_0x1f9254&&(_0x55497e="paid"), _0x54d878||(_0x55497e="paid");
  const _0x4585c1= {
    'paid': {
      'text':'مسدد', 'cls':"status-paid"
    }, 'partial': {
      'text':"مسدد جزئياً", 'cls':"status-due"
    }, 'due': {
      'text':"مستحق", 'cls':"status-due"
    }, 'late': {
      'text':"متأخر", 'cls':'status-late'
    }
  }, _0x2fe0b5=_0x4585c1[_0x55497e]||_0x4585c1.due, _0x1af919=qs("#invDebtStatus");
  if(_0x1af919&&(_0x1af919.textContent=_0x2fe0b5.text, _0x1af919.className="debt-status-pill "+_0x2fe0b5.cls), _0x54d878&&"credit"===_0x1f9254&&'paid'!==_0x55497e&&(_safeText("#invDebtNotice", _0x59b180.debtNoticeText||"إشعار دين: نأمل التكرم بسداد المبلغ المستحق في أقرب وقت. شكرًا لكم."), _safeAddClass("#invDebtNotice", 'show')), _0x22efcc.notes&&(_safeShow("#invNotesBox", "block"), _safeText("#invNotesText", _0x22efcc.notes)), _0x54d878?renderPaymentMethods(_0x54d878, _0x1f9254, _0x59b180):_safeShow("#invPaymentSection", "none"), _0x54d878||_safeText("#invThanks", "شكرًا لتعاملكم معنا، نأمل مراجعة الحساب باستمرار."), false!==printSettings2.showSignature) {
    if(_safeShow("#invSignRow", "flex"), _0x3ff270.stamp) {
      _safeShow('#invStampBox', "block");
      const _0x531110=qs('#invStampImg'), _0x5cebe1=safeInvoiceImageDataUrl(_0x3ff270.stamp);
      _0x531110&&_0x5cebe1&&(_0x531110.src=_0x5cebe1);
    }
    try {
      initSignaturePad(_0x22efcc);
    }
    catch(_0x495e23) {
      console.warn("تعذر تهيئة توقيع الفاتورة:", _0x495e23);
    }
  }
  false===printSettings2.showSignature&&(_safeShow("#invSignRow", 'none'), _safeShow("#invStampBox", "none"), _safeShow('#signClearWrap', "none"));
  const _0x4f8888=qs("#qrCanvasWrap"), _0x3302c5=qs("#barcodeWrap");
  if(_0x4f8888&&(_0x4f8888.innerHTML=''), _0x3302c5&&(_0x3302c5.innerHTML=''), false!==printSettings2.showQR&&window.QRCode&&_0x4f8888)try {
    new QRCode(_0x4f8888, {
      'text':JSON.stringify({
        'v':"AMAN-VERIFY", 'id':_0x4d997e, 'cust':_0x13b7df.name, 'amt':_0x5d7a45, 'cur':currencyLabelForCode(_0x26fd96), 'currencyCode':_0x26fd96, 'date':_0x22efcc.date
      }), 'width':56, 'height':56, 'colorDark':'#0B2A5B', 'colorLight':"#ffffff"
    }), _safeText("#invVerifyText", "رمز التحقق من صحة الفاتورة: "+_0x4d997e);
  }
  catch(_0x1103a9) {
    console.warn("تعذر إنشاء QR:", _0x1103a9);
  }
  else _0x4f8888&&(_0x4f8888.style["display"]="none");
  if(_0x3302c5) {
    _0x3302c5.style["display"]="block";
    try {
      const _0x2235bd=String(_0x4d997e||_0x22efcc.invoiceNumber||_0x22efcc.id||'0').replace(/[^0-9A-Za-z-]/g, '')||'0';
      if('function'!=typeof window.JsBarcode)throw new Error('JsBarcode\x20غير\x20محملة');
      const _0x27df96=document.createElementNS("http://www.w3.org/2000/svg", "svg");
      _0x27df96.setAttribute("role", "img"), _0x27df96.setAttribute("aria-label", "Barcode "+_0x2235bd), _0x3302c5.appendChild(_0x27df96), window.JsBarcode(_0x27df96, _0x2235bd, {
        'format':"CODE128", 'height':42, 'width':2, 'displayValue':false, 'margin':0, 'background':"#ffffff", 'lineColor':'#111111'
      });
    }
    catch(_0x3a857b) {
      console.warn("تعذر إنشاء الباركود:", _0x3a857b), _0x3302c5.textContent=String(_0x4d997e||_0x22efcc.invoiceNumber||_0x22efcc.id||''), _0x3302c5.style["fontFamily"]="monospace", _0x3302c5.style["fontWeight"]="700", _0x3302c5.style["letterSpacing"]='2px';
    }
  }
  _safeText('#invThanks', _0x59b180.invoiceThanksText||"شكرًا لتعاملكم معنا، نأمل مراجعة الحساب باستمرار.");
}
function renderPaymentMethods(_0x50a5f7, _0x2b47d3, _0x503999) {
  const _0x1870be=qs('#invPaymentSection'), _0xd75405=qs("#invPaymentMethods");
  if(!_0x1870be||!_0xd75405)return;
  const _0x205424=_0x50a5f7&&"credit"===_0x2b47d3;
  if(false===_0x503999.paymentMethodsEnabled||"creditOnly"===_0x503999.paymentMethodsScope&&!_0x205424)return void(_0x1870be.style["display"]='none');
  let _0x4fe8d9=[];
  try {
    const _0x3c416a=DB.getPaymentMethods();
    _0x4fe8d9=(Array.isArray(_0x3c416a)?_0x3c416a:[]).filter(_0x25b319=>_0x25b319&&false!==_0x25b319.visible&&("credit"!==_0x25b319.scope||_0x205424));
  }
  catch(_0x5ae5ca) {
    console.warn("تعذر تحميل طرق السداد:", _0x5ae5ca);
  }
  _0x4fe8d9.length?(_0xd75405.innerHTML=_0x4fe8d9.map((_0x2c100a, _0x5df066)=> {
    const _0x20ff79=_0x2c100a.logo?"<img src=\""+escapeHtml(_0x2c100a.logo)+"\" class=\"pm-logo\" alt=\""+escapeHtml(_0x2c100a.name||'')+'\x22\x20onerror=\x22this.style.display=\x27none\x27\x22>':"<div class=\"pm-icon\"><i class=\""+escapeHtml(_0x2c100a.icon||"fa-solid fa-circle-dot")+"\"></i></div>", _0x21ff0c=(Array.isArray(_0x2c100a.details)?_0x2c100a.details:[]).filter(_0x5b443d=>_0x5b443d&&_0x5b443d.value).map((_0x12e452, _0x210667)=>"\n        <div class=\"pm-detail\">\n          <span>"+escapeHtml(_0x12e452.label||'')+"</span>\n          <b>"+escapeHtml(String(_0x12e452.value))+"</b>\n          <button type=\"button\" class=\"pm-copy-btn no-print\" title=\"نسخ\" onclick=\"copyPmDetail(this, '"+escapeAttr(String(_0x12e452.value))+"')\">\n            <i class=\"fa-regular fa-copy\"></i>\n          </button>\n        </div>").join(''), _0x373dc4=_0x2c100a.qr?"<img src=\""+_0x2c100a.qr+"\" class=\"pm-qr\" alt=\"QR\" onerror=\"this.style.display='none'\">":''; return "\n      <div class=\"pm-item\" data-pm-index=\""+_0x5df066+'\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22pm-item-head\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20'+_0x20ff79+"\n          <div class=\"pm-name\">"+escapeHtml(_0x2c100a.name||'')+'</div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20</div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20'+_0x21ff0c+"\n        "+_0x373dc4+"\n      </div>";
  }).join(''), _safeText("#invPaymentNote", _0x503999.paymentNote||''), _0x1870be.classList['add']("show"), _0x1870be.style["display"]=''):_0x1870be.style['display']='none';
}
async function copyPmDetail(_0x18e4c8, _0x46b75c) {
  try {
    if(await navigator.clipboard["writeText"](_0x46b75c), toast('success', 'تم\x20نسخ\x20البيانات'), _0x18e4c8) {
      const _0x388274=_0x18e4c8.querySelector('i');
      _0x388274&&(_0x388274.className='fa-solid\x20fa-check', setTimeout(()=> {
        _0x388274.className='fa-regular\x20fa-copy';
      }, 1200));
    }
  }
  catch(_0x1d9c97) {
    toast("error", "تعذر نسخ البيانات");
  }
}
function initSignaturePad(_0x4da8ec) {
  const _0x4b602e=qs("#custSignCanvas"), _0x4bfa94=qs("#custSignImg");
  if(!_0x4b602e)return;
  if(_0x4b602e._amanBound)return;
  function _0x4aa59d() {
    _0x4b602e.style["display"]="block", _0x4bfa94&&(_0x4bfa94.style["display"]="none");
    try {
      const _0x2c8cfc=_0x4b602e.getContext('2d');
      _0x2c8cfc&&_0x2c8cfc.clearRect(0, 0, _0x4b602e.width, _0x4b602e.height);
    }
    catch(_0x2d50b5) {
    }
    _safeShow("#signClearWrap", "none");
  }
  var _0x496835;
  _0x4b602e._amanBound=true, _0x4da8ec.custSignature?(_0x496835=_0x4da8ec.custSignature, _0x4bfa94&&(_0x4bfa94.src=_0x496835, _0x4bfa94.style["display"]="block"), _0x4b602e.style["display"]="none", _safeShow("#signClearWrap", "block")):_0x4aa59d();
  const _0x260af5=_0x4b602e.getContext('2d');
  if(!_0x260af5)return;
  _0x260af5.strokeStyle="#0B2A5B", _0x260af5.lineWidth=2, _0x260af5.lineCap="round";
  let _0x563a09=false, _0x5c52ca=false;
  function _0x5d1e7b(_0x34e116) {
    const _0xf6f3e=_0x4b602e.getBoundingClientRect(), _0x407118=_0x34e116.touches?_0x34e116.touches[0]:_0x34e116;
    return {
      'x':(_0x407118.clientX-_0xf6f3e.left)*(_0x4b602e.width/_0xf6f3e.width), 'y':(_0x407118.clientY-_0xf6f3e.top)*(_0x4b602e.height/_0xf6f3e.height)
    };
  }
  function _0x293779(_0x220826) {
    _0x563a09=true;
    const _0x4c6e25=_0x5d1e7b(_0x220826);
    _0x260af5.beginPath(), _0x260af5.moveTo(_0x4c6e25.x, _0x4c6e25.y), _safeShow("#signClearWrap", "block");
  }
  function _0x4b94a9(_0x3dec60) {
    if(!_0x563a09)return;
    _0x3dec60.preventDefault&&_0x3dec60.preventDefault();
    const _0x52b432=_0x5d1e7b(_0x3dec60);
    _0x260af5.lineTo(_0x52b432.x, _0x52b432.y), _0x260af5.stroke(), _0x5c52ca=true;
  }
  function _0x573a03() {
    if(_0x563a09&&(_0x563a09=false, _0x5c52ca))try {
      const _0x41a341=_0x4b602e.toDataURL("image/png");
      _0x4da8ec&&null!=_0x4da8ec.id&&(Android.saveInvoiceSignature(String(_0x4da8ec.id), _0x41a341), _0x4da8ec.custSignature=_0x41a341);
    }
    catch(_0x17f4c9) {
      console.warn("تعذر حفظ التوقيع:", _0x17f4c9);
    }
  }
  _0x4b602e.addEventListener('mousedown', _0x293779), _0x4b602e.addEventListener("mousemove", _0x4b94a9), window.addEventListener('mouseup', _0x573a03), _0x4b602e.addEventListener("touchstart", _0x293779, {
    'passive':true
  }), _0x4b602e.addEventListener('touchmove', _0x4b94a9, {
    'passive':false
  }), _0x4b602e.addEventListener('touchend', _0x573a03), _0x4b602e._amanShowBlank=_0x4aa59d;
}
function clearSignature() {
  try {
    const _0x39f15e=qs("#custSignCanvas");
    _0x39f15e&&_0x39f15e.getContext&&_0x39f15e.getContext('2d').clearRect(0, 0, _0x39f15e.width, _0x39f15e.height), _0x39f15e&&(_0x39f15e.style["display"]="block");
    const _0x14faf4=qs("#custSignImg");
    _0x14faf4&&(_0x14faf4.style["display"]="none"), _safeShow('#signClearWrap', 'none'), txn&&null!=txn.id&&(Android.saveInvoiceSignature(String(txn.id), ''), txn.custSignature=null);
  }
  catch(_0x4254e1) {
    console.warn("تعذر مسح التوقيع:", _0x4254e1);
  }
}
function escapeHtml(_0x95fbf8) {
  return null==_0x95fbf8?'':String(_0x95fbf8).replace(/&/g, "&amp;").replace(/</g, '&lt;').replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function escapeAttr(_0x44dd75) {
  return escapeHtml(_0x44dd75).replace(/'/g, '&#39;');
}
function safeMoney(_0x3a9910) {
  try {
    return fmtMoney(_num(_0x3a9910));
  }
  catch(_0x1ed87b) {
    return _num(_0x3a9910).toFixed(2);
  }
}
function safeInvoiceNo(_0x465479, _0x5d4edc, _0x3e0ae6) {
  try {
    return formatInvoiceNo(_0x465479, _0x5d4edc, _0x3e0ae6);
  }
  catch(_0x5db492) {
    return "RCV-"+new Date().getFullYear()+"-000";
  }
}
function formatInvoiceNo(_0x2e38ba, _0x1ae514, _0x89107a) {
  const _0x3c404c=String(null==_0x2e38ba?'':_0x2e38ba).replace(/[^0-9]/g, ''), _0x5c325f=_0x3c404c?_0x3c404c.padStart(3, '0'):"000";
  let _0x3ae31a=Number(_0x89107a)>1900?Number(_0x89107a):new Date().getFullYear();
  if(_0x1ae514) {
    const _0x327cd3=parseInt(String(_0x1ae514).slice(0, 4), 10);
    Number(_0x89107a)<=1900&&Number.isFinite(_0x327cd3)&&_0x327cd3>1900&&(_0x3ae31a=_0x327cd3);
  }
  return'RCV-'+_0x3ae31a+'-'+_0x5c325f;
}
function currLabel() {
  try {
    return currencyDisplaySymbol(getCurrencyMeta(settings&&settings.currency));
  }
  catch(_0x530c9a) {
    return'en'===window.I18N?.['lang']?"Currency":"ريال";
  }
}
function invoiceCurrencyCode(_0x390571, _0x411f87) {
  const fallback=_0x411f87&&"string"==typeof _0x411f87.currency&&_0x411f87.currency?_0x411f87.currency:"YER";
  let _0x56eb74=_0x390571;
  _0x56eb74&&'object'==typeof _0x56eb74&&(_0x56eb74=_0x56eb74.currencyCode||_0x56eb74.currency_code||_0x56eb74.currency||_0x56eb74.currencyName||_0x56eb74.currencySymbol), _0x56eb74&&'object'==typeof _0x56eb74&&(_0x56eb74=_0x56eb74.code), _0x56eb74=String(_0x56eb74||'').trim(), _0x56eb74&&"UNSPECIFIED"!==_0x56eb74.toUpperCase()||(_0x56eb74=fallback), /^[a-z]{3}$/i["test"](_0x56eb74)&&(_0x56eb74=_0x56eb74.toUpperCase());
  try {
    return getCurrencyMeta(_0x56eb74).code||"YER";
  }
  catch(_0xf3d612) {
    return _0x56eb74||'YER';
  }
}
function invoiceMoneyHtml(_0x18a846, _0x4b2846) {
  const _0x512808=invoiceCurrencyCode(_0x4b2846||txn2, settings);
  let _0x1aad4f=_0x512808;
  try {
    _0x1aad4f=currencyLabelForCode(_0x512808);
  }
  catch(_0x503377) {
    console.warn('تعذر\x20تنسيق\x20عملة\x20الفاتورة:', _0x503377);
  }
  const _0xac2f84=_num(_0x18a846);
  return "<span class=\"invoice-money\" dir=\"rtl\"><span class=\"invoice-money__amount\">"+(_0xac2f84<0?'−':'')+escapeHtml(safeMoney(Math.abs(_0xac2f84)))+"</span><span class=\"invoice-money__currency\">"+escapeHtml(_0x1aad4f)+'</span></span>';
}
function invoiceBalanceLinesHtml(_0x1a344d, fallbackCode) {
  const _0x3944d0=Object.entries(_0x1a344d|| {
  }).filter(([, _0x5d9699])=>Math.abs(Number(_0x5d9699)||0)>0.0001);
  return _0x3944d0.length||_0x3944d0.push([invoiceCurrencyCode(fallbackCode, settings), 0]), "<span class=\"invoice-balance-stack\" dir=\"rtl\">"+_0x3944d0.map(([_0x33246d, _0x2e0702])=> {
    const _0x22fb2e=invoiceCurrencyCode(_0x33246d, settings), _0x19b2e8=Number(_0x2e0702)||0; let _0x3db965=''; try {
      const _0x3ac521=getCurrencyMeta(_0x22fb2e); _0x3db965='en'===window.I18N?.["lang"]?_0x3ac521.nameEn||_0x3ac521.nameAr||_0x22fb2e: {
        'YER':'ريال\x20يمني', 'SAR':"ريال سعودي", 'USD':'$'
      }
      [_0x22fb2e]||String(_0x3ac521.nameAr||_0x3ac521.nameEn||_0x22fb2e).replace(/^ال/, '');
    }
    catch(_0x546c61) {
      _0x3db965=_0x22fb2e;
    }
    return "<span class=\"invoice-balance-line\" dir=\"rtl\"><span class=\"invoice-balance-amount\" dir=\"ltr\">"+(_0x19b2e8<0?'−':'')+escapeHtml(safeMoney(Math.abs(_0x19b2e8)))+"</span><span class=\"invoice-balance-currency\">"+escapeHtml(_0x3db965)+'</span></span>';
  }).join('')+"</span>";
}
function money(_0x41f045, _0x10386e) {
  const _0x186edf=invoiceCurrencyCode(_0x10386e||txn2, settings);
  let _0x54bc89=_0x186edf;
  try {
    _0x54bc89=currencyLabelForCode(_0x186edf);
  }
  catch(_0x3b2247) {
    console.warn('تعذر\x20تنسيق\x20عملة\x20الفاتورة:', _0x3b2247);
  }
  return safeMoney(_0x41f045)+'\x20'+_0x54bc89;
}
async function _captureInvoicePdfLight(_0x20331d, _0x48dd71) {
  const _0x4316f1=document.documentElement, _0x3a5e3d=_0x4316f1.getAttribute("data-theme");
  try {
    return _0x4316f1.setAttribute('data-theme', 'light'), await new Promise(_0x508df5=>requestAnimationFrame(()=>requestAnimationFrame(_0x508df5))), await html2canvas(_0x20331d, _0x48dd71);
  }
  finally {
    null===_0x3a5e3d?_0x4316f1.removeAttribute("data-theme"):_0x4316f1.setAttribute("data-theme", _0x3a5e3d);
  }
}
function exportScale() {
  const _0x2014b5=currentPaperSize();
  return'58'===_0x2014b5||'80'===_0x2014b5?3:2;
}
function invoiceFileName(_0x4914a3) {
  let _0x573685='000000';
  try {
    _0x573685=txn?formatInvoiceNo(txn.invoiceNumber, txn.date, txn.invoiceYear):"000000";
  }
  catch(_0x3f90e1) {
  }
  return _0x573685+'.'+_0x4914a3;
}
async function downloadPdf() {
  try {
    if(!window.html2canvas||!window.jspdf)return toast('error', "تعذر تجهيز أدوات PDF");
    const _0x522fd8=qs('#invoiceCard');
    if(!_0x522fd8)return toast("error", 'لا\x20توجد\x20فاتورة\x20لتصديرها');
    toast("info", "جاري تجهيز ملف PDF...");
    const _0xf66ed8=await _captureInvoicePdfLight(_0x522fd8, {
      'scale':exportScale(), 'backgroundColor':"#ffffff", 'useCORS':true, 'allowTaint':false
    }), {
      jsPDF:_0x513de3
    }
    =window.jspdf, _0x9b1258=new _0x513de3({
      'unit':'px', 'format':[_0xf66ed8.width, _0xf66ed8.height]
    });
    if(_0x9b1258.addImage(_0xf66ed8.toDataURL("image/png"), "PNG", 0, 0, _0xf66ed8.width, _0xf66ed8.height), window.IS_ANDROID_APP) {
      const _0x57ce5b=_0x9b1258.output('datauristring'), _0x508a57=await androidSaveFile(_0x57ce5b, invoiceFileName("pdf"), "application/pdf");
      toast(_0x508a57&&_0x508a57.success?'success':"error", _0x508a57&&_0x508a57.success?"تم حفظ الملف في مجلد NORYX (داخل التنزيلات)":'تعذر\x20حفظ\x20الملف');
    }
    else _0x9b1258.save(invoiceFileName("pdf"));
  }
  catch(_0x3f3efb) {
    console.error("downloadPdf خطأ:", _0x3f3efb), toast("error", 'تعذر\x20إنشاء\x20ملف\x20PDF');
  }
}
async function downloadPng() {
  try {
    if(!window.html2canvas)return toast("error", "تعذر تجهيز الصورة");
    const _0x473821=qs("#invoiceCard");
    if(!_0x473821)return toast("error", "لا توجد فاتورة لتصديرها");
    toast('info', "جاري تجهيز الصورة...");
    const _0x70ce7d=(await html2canvas(_0x473821, {
      'scale':exportScale(), 'backgroundColor':"#ffffff", 'useCORS':true, 'allowTaint':false
    })).toDataURL("image/png");
    if(window.IS_ANDROID_APP) {
      const _0x4e5296=await androidSaveFile(_0x70ce7d, invoiceFileName("png"), "image/png");
      toast(_0x4e5296&&_0x4e5296.success?'success':"error", _0x4e5296&&_0x4e5296.success?"تم حفظ الصورة في مجلد NORYX (داخل التنزيلات)":"تعذر حفظ الصورة");
    }
    else {
      const _0x57a910=document.createElement('a');
      _0x57a910.href=_0x70ce7d, _0x57a910.download=invoiceFileName("png"), document.body["appendChild"](_0x57a910), _0x57a910.click(), _0x57a910.remove();
    }
  }
  catch(_0x1250e1) {
    console.error("downloadPng خطأ:", _0x1250e1), toast("error", "تعذر إنشاء الصورة");
  }
}
async function downloadWord() {
  try {
    const _0x3783d5=qs("#invoiceCard");
    if(!_0x3783d5)return toast("error", "لا توجد فاتورة لتصديرها");
    toast("info", "جاري تجهيز ملف Word...");
    const _0x3df8e5="<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>\n    <head><meta charset=\"utf-8\"><title>فاتورة</title></head>\n    <body dir=\"rtl\" style=\"font-family:Cairo,Tahoma,sans-serif;\">"+_0x3783d5.outerHTML+"</body></html>", _0x3094db=new Blob(['\ufeff', _0x3df8e5], {
      'type':"application/msword"
    });
    if(window.IS_ANDROID_APP) {
      const _0x20597b=await new Promise((_0x31a950, _0x506f0d)=> {
        const _0x312a38=new FileReader(); _0x312a38.onload=()=>_0x31a950(_0x312a38.result), _0x312a38.onerror=_0x506f0d, _0x312a38.readAsDataURL(_0x3094db);
      }), _0x250fc6=await androidSaveFile(_0x20597b, invoiceFileName("doc"), "application/msword");
      toast(_0x250fc6&&_0x250fc6.success?'success':"error", _0x250fc6&&_0x250fc6.success?"تم حفظ ملف Word في مجلد NORYX (داخل التنزيلات)":"تعذر حفظ الملف");
    }
    else {
      const _0x5c51de=document.createElement('a');
      _0x5c51de.href=URL.createObjectURL(_0x3094db), _0x5c51de.download=invoiceFileName("doc"), document.body["appendChild"](_0x5c51de), _0x5c51de.click(), _0x5c51de.remove(), toast("success", "تم تجهيز ملف Word");
    }
  }
  catch(_0x113875) {
    console.error("downloadWord خطأ:", _0x113875), toast("error", "تعذر إنشاء ملف Word");
  }
}
async function shareWhatsapp() {
  const _0xf2998c='فاتورة\x20من\x20'+(settings.shopName||"نوريكس")+'\x20-\x20العميل:\x20'+(customer?.["name"]||'')+" - المبلغ: "+money(txn?.["amount"]||0)+" - رقم الفاتورة: "+(txn?safeInvoiceNo(txn.invoiceNumber, txn.date, txn.invoiceYear):'');
  try {
    if(window.IS_ANDROID_APP) {
      if(window.html2canvas&&window.jspdf&&"function"==typeof androidShareFile) {
        const _0x56e7bc=qs("#invoiceCard");
        if(_0x56e7bc) {
          const _0x2d0b5a=await _captureInvoicePdfLight(_0x56e7bc, {
            'scale':exportScale(), 'backgroundColor':"#ffffff", 'useCORS':true
          }), {
            jsPDF:_0x3bedc8
          }
          =window.jspdf, _0x4a9922=new _0x3bedc8({
            'unit':'px', 'format':[_0x2d0b5a.width, _0x2d0b5a.height]
          });
          _0x4a9922.addImage(_0x2d0b5a.toDataURL("image/png"), "PNG", 0, 0, _0x2d0b5a.width, _0x2d0b5a.height);
          const _0x2bf051=_0x4a9922.output("datauristring");
          return androidShareFile(_0x2bf051, invoiceFileName("pdf"), 'application/pdf', _0xf2998c);
        }
      }
      if("function"==typeof androidOpenWhatsapp)return androidOpenWhatsapp(_0xf2998c);
    }
    if(navigator.canShare&&window.html2canvas) {
      const _0x4db3d3=qs("#invoiceCard");
      if(_0x4db3d3) {
        const _0x2b0c6c=await html2canvas(_0x4db3d3, {
          'scale':exportScale(), 'backgroundColor':'#ffffff', 'useCORS':true
        }), _0x5a753d=await new Promise(_0x488794=>_0x2b0c6c.toBlob(_0x488794, "image/png")), _0x2900f0=new File([_0x5a753d], invoiceFileName("png"), {
          'type':'image/png'
        });
        if(navigator.canShare({
          'files':[_0x2900f0]
        }))return void await navigator.share({
          'files':[_0x2900f0], 'text':_0xf2998c
        });
      }
    }
    window.open("https://wa.me/?text="+encodeURIComponent(_0xf2998c), "_blank");
  }
  catch(_0x4af8c1) {
    console.error('shareWhatsapp\x20خطأ:', _0x4af8c1);
    try {
      window.open("https://wa.me/?text="+encodeURIComponent(_0xf2998c), "_blank");
    }
    catch(_0x45d595) {
      toast('error', "تعذر فتح واتساب");
    }
  }
}
function shareTelegram() {
  try {
    const _0x20cdc8="فاتورة من "+(settings.shopName||"نوريكس")+'\x20-\x20العميل:\x20'+(customer?.["name"]||'')+'\x20-\x20المبلغ:\x20'+money(txn?.["amount"]||0);
    if(window.IS_ANDROID_APP)return androidOpenTelegram(_0x20cdc8);
    window.open("https://t.me/share/url?url="+encodeURIComponent(location.href)+"&text="+encodeURIComponent(_0x20cdc8), "_blank");
  }
  catch(_0x1ed6ad) {
    console.error("shareTelegram خطأ:", _0x1ed6ad), toast("error", "تعذر فتح تيليجرام");
  }
}
function shareEmail() {
  try {
    const _0x16c9d3="فاتورة "+(txn?safeInvoiceNo(txn.invoiceNumber, txn.date, txn.invoiceYear):'')+'\x20-\x20'+(settings.shopName||"نوريكس"), _0x3ca216="مرفق تفاصيل الفاتورة:\nالعميل: "+(customer?.["name"]||'')+"\nالمبلغ: "+money(txn?.['amount']||0)+"\nالتاريخ: "+(txn?.['date']||'');
    if(window.IS_ANDROID_APP)return androidSendEmail(_0x16c9d3, _0x3ca216);
    window.location["href"]="mailto:?subject="+encodeURIComponent(_0x16c9d3)+"&body="+encodeURIComponent(_0x3ca216);
  }
  catch(_0x297080) {
    console.error("shareEmail خطأ:", _0x297080), toast("error", "تعذر فتح البريد الإلكتروني");
  }
}
window.copyPmDetail=copyPmDetail, window.clearSignature=clearSignature, window.shareWhatsapp=shareWhatsapp, window.shareTelegram=shareTelegram, window.shareEmail=shareEmail, window.downloadPdf=downloadPdf, window.downloadPng=downloadPng, window.refreshCurrentPageData=function() {
  if(customer&&txn)try {
    const _0x5038c4=JSON.parse(Android.getCustomer(custId)||'{}');
    if(!_0x5038c4||null==_0x5038c4.id)return;
    const _0x680159=parseNativeJson(Android.getInvoicesByCustomer(String(custId||'')), []), _0x1320c7=Array.isArray(_0x680159)?_0x680159:_0x680159&&(_0x680159.transactions||_0x680159.items||_0x680159.data)||[], _0x5f1d1c=txnId&&_0x1320c7.find(_0x4001f4=>_0x4001f4&&(String(_0x4001f4.id)===String(txnId)||String(_0x4001f4.transactionId)===String(txnId)))||_0x1320c7[0]||null;
    if(!_0x5f1d1c)return;
    customer=_0x5038c4, allTxns=_0x1320c7, txn=_0x5f1d1c, renderInvoice(customer, allTxns, txn, type, settings, identity, printSettings);
  }
  catch(_0x337b7d) {
    console.warn("تعذر تحديث الفاتورة تلقائياً بعد مزامنة", _0x337b7d);
  }
}, window.downloadWord=downloadWord;
