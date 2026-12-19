const CURRENCY="ريال", CURRENCIES=[{
  'code':'YER', 'symbol':"ر.ي", 'nameAr':"ريال يمني", 'nameEn':"Yemeni rial"
}, {
  'code':"SAR", 'symbol':'ر.س', 'nameAr':"ريال سعودي", 'nameEn':"Saudi riyal"
}, {
  'code':"USD", 'symbol':'$', 'nameAr':"دولار أمريكي", 'nameEn':"US dollar"
}, {
  'code':'EGP', 'symbol':"ج.م", 'nameAr':"جنيه مصري", 'nameEn':"Egyptian pound"
}, {
  'code':'AED', 'symbol':"د.إ", 'nameAr':"درهم إماراتي", 'nameEn':'UAE\x20dirham'
}, {
  'code':"SDG", 'symbol':"ج.س", 'nameAr':"جنيه سوداني", 'nameEn':"Sudanese pound"
}, {
  'code':"KWD", 'symbol':"د.ك", 'nameAr':"دينار كويتي", 'nameEn':'Kuwaiti\x20dinar'
}, {
  'code':"QAR", 'symbol':"ر.ق", 'nameAr':"ريال قطري", 'nameEn':"Qatari riyal"
}, {
  'code':"OMR", 'symbol':'ر.ع', 'nameAr':"ريال عُماني", 'nameEn':'Omani\x20rial'
}, {
  'code':"BHD", 'symbol':"د.ب", 'nameAr':"دينار بحريني", 'nameEn':"Bahraini dinar"
}, {
  'code':'JOD', 'symbol':'د.أ', 'nameAr':"دينار أردني", 'nameEn':"Jordanian dinar"
}, {
  'code':"IQD", 'symbol':"د.ع", 'nameAr':'دينار\x20عراقي', 'nameEn':"Iraqi dinar"
}, {
  'code':"EUR", 'symbol':'€', 'nameAr':"يورو", 'nameEn':"Euro"
}, {
  'code':"GBP", 'symbol':'£', 'nameAr':"جنيه إسترليني", 'nameEn':"British pound"
}, {
  'code':"TRY", 'symbol':'₺', 'nameAr':"ليرة تركية", 'nameEn':"Turkish lira"
}], ARAB_CURRENCY_CATALOG=[['SAR', "الريال السعودي", "Saudi Riyal", "ر.س", "SAR"], ["AED", "الدرهم الإماراتي", "UAE Dirham", "د.إ", "AED"], ['KWD', 'الدينار\x20الكويتي', 'Kuwaiti\x20Dinar', "د.ك", "KWD"], ['QAR', "الريال القطري", "Qatari Riyal", "ر.ق", "QAR"], ["BHD", "الدينار البحريني", 'Bahraini\x20Dinar', "د.ب", "BHD"], ["OMR", "الريال العُماني", 'Omani\x20Rial', "ر.ع", "OMR"], ["YER", 'الريال\x20اليمني', "Yemeni Rial", "ر.ي", "YER"], ['IQD', "الدينار العراقي", "Iraqi Dinar", "د.ع", "IQD"], ["JOD", "الدينار الأردني", "Jordanian Dinar", 'د.أ', 'JOD'], ["ILS", "الشيكل الإسرائيلي", "Israeli Shekel", '₪', '₪'], ['LBP', "الليرة اللبنانية", 'Lebanese\x20Pound', "ل.ل", "LBP"], ["SYP", "الليرة السورية", "Syrian Pound", "ل.س", "SYP"], ["EGP", "الجنيه المصري", "Egyptian Pound", "ج.م", 'EGP'], ['SDG', 'الجنيه\x20السوداني', 'Sudanese\x20Pound', "ج.س", "SDG"], ["LYD", 'الدينار\x20الليبي', "Libyan Dinar", "د.ل", "LYD"], ["TND", "الدينار التونسي", "Tunisian Dinar", "د.ت", "TND"], ["DZD", 'الدينار\x20الجزائري', "Algerian Dinar", "د.ج", "DZD"], ["MAD", "الدرهم المغربي", "Moroccan Dirham", "د.م", "MAD"], ["MRU", "الأوقية الموريتانية", "Mauritanian Ouguiya", 'أ.م', "MRU"], ["SOS", 'الشلن\x20الصومالي', 'Somali\x20Shilling', "ش.ص", 'SOS'], ["DJF", 'الفرنك\x20الجيبوتي', "Djiboutian Franc", "ف.ج", "DJF"], ["KMF", "الفرنك القمري", "Comorian Franc", "ف.ق", "KMF"]].map(([_0x2ff3c3, _0x1d8390, _0x183ec5, _0x2b4eaa, _0x16e3da])=>({
  'code':_0x2ff3c3, 'nameAr':_0x1d8390, 'nameEn':_0x183ec5, 'symbol':_0x2b4eaa, 'symbolEn':_0x16e3da
}));
function getCurrencyMeta(_0x3da515) {
  const _0x24a4de=_0x3da515||"YER", _0x513202=CURRENCIES.find(_0x754bc7=>_0x754bc7.code===_0x24a4de);
  if(_0x513202)return _0x513202;
  return CURRENCIES.find(_0x36fc3a=>_0x36fc3a.nameAr===_0x24a4de)|| {
    'code':_0x24a4de, 'symbol':_0x24a4de, 'nameAr':_0x24a4de, 'nameEn':_0x24a4de
  };
}
function currentUiLanguage() {
  return window.I18N&&window.I18N["lang"]||'ar';
}
function currencyDisplayName(_0x23ac05) {
  return'en'===currentUiLanguage()?_0x23ac05.nameEn||_0x23ac05.nameAr||_0x23ac05.code:_0x23ac05.nameAr||_0x23ac05.nameEn||_0x23ac05.code;
}
function currencyDisplaySymbol(_0x2f9174) {
  return'en'===currentUiLanguage()?_0x2f9174.symbolEn||_0x2f9174.symbol||_0x2f9174.code:_0x2f9174.symbol||_0x2f9174.symbolEn||_0x2f9174.code;
}
function currencyLabelForCode(_0x11469a) {
  return currencyDisplaySymbol(getCurrencyMeta(_0x11469a&&"UNSPECIFIED"!==_0x11469a?_0x11469a:DB.getSettings().currency));
}
function selectedCurrencyCode(_0x4492b5) {
  const _0x33491f="string"==typeof _0x4492b5?document.getElementById(_0x4492b5):_0x4492b5;
  return _0x33491f&&_0x33491f.value||getCurrencyMeta(DB.getSettings().currency).code||"YER";
}
function effectiveCurrencyCode(_0x2b07d7) {
  return _0x2b07d7&&"UNSPECIFIED"!==_0x2b07d7?_0x2b07d7:getCurrencyMeta(DB.getSettings().currency).code||'YER';
}
function fillCurrencySelect(_0x572b63, _0xe86dee) {
  const _0x1f3f98="string"==typeof _0x572b63?document.getElementById(_0x572b63):_0x572b63;
  if(!_0x1f3f98)return;
  const _0x4ab3c4=_0xe86dee&&'UNSPECIFIED'!==_0xe86dee?_0xe86dee:getCurrencyMeta(DB.getSettings().currency).code||'YER', _0x1e64d3=CURRENCIES.map(_0x5e752e=>"<option value=\""+escapeHtml(_0x5e752e.code)+'\x22>'+escapeHtml(_0x5e752e.nameAr||currencyDisplayName(_0x5e752e))+"</option>").join('');
  _0x1f3f98.innerHTML=_0x1e64d3, _0x1f3f98.value=CURRENCIES.some(_0x2b9052=>_0x2b9052.code===_0x4ab3c4)?_0x4ab3c4:'YER';
}
function isMonetaryInput(_0x59c614) {
  if(!_0x59c614||"INPUT"!==_0x59c614.tagName)return false;
  const _0xb92f40=[_0x59c614.id, _0x59c614.name, _0x59c614.dataset["amountField"]||''].join('\x20');
  return/amount|debtDiscount|txnDiscountInput/i["test"](_0xb92f40)||"true"===_0x59c614.dataset["amountField"];
}
function amountFractionDigits(_0x5e04c6) {
  const _0x2fb0c4=_0x5e04c6.closest(".amount-currency-field"), _0x1e6b68=_0x2fb0c4?.["querySelector"]("select.amount-currency-select")||_0x5e04c6.form?.["querySelector"]("select[name=\"currencyCode\"]"), _0xb4b361=_0x1e6b68?.["value"]||"USD";
  try {
    return new Intl[("NumberFormat")]("en-US", {
      'style':"currency", 'currency':_0xb4b361
    }).resolvedOptions().maximumFractionDigits;
  }
  catch(_0x2eb6e2) {
    return 2;
  }
}
function prepareMonetaryInput(_0x29934c) {
  if(isMonetaryInput(_0x29934c)&&'1'!==_0x29934c.dataset["amountPrepared"]) {
    if(_0x29934c.dataset["amountPrepared"]='1', _0x29934c.dataset["debtixInput"]='decimal', _0x29934c.inputMode='decimal', _0x29934c.autocomplete="off", "number"===_0x29934c.type&&(_0x29934c.type="text"), _0x29934c.placeholder=_0x29934c.placeholder||"0.00", _0x29934c.classList["add"]('amount-entry-input'), !_0x29934c.closest(".amount-currency-field")) {
      let _0x4fd94=_0x29934c.closest('.amount-entry-field');
      _0x4fd94||(_0x4fd94=document.createElement("div"), _0x4fd94.className='amount-entry-field', _0x29934c.parentNode["insertBefore"](_0x4fd94, _0x29934c), _0x4fd94.appendChild(_0x29934c));
    }
    _0x29934c.addEventListener('input', ()=> {
      const _0x5b0671=_0x29934c.value; let _0x11b79a=_0x5b0671.replace(/[٠-٩]/g, _0x718f47=>String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0x718f47))).replace(/[۰-۹]/g, _0x58d9aa=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0x58d9aa))).replace(/٫/g, '.').replace(/[^0-9.]/g, ''); const _0x526fc8=_0x11b79a.indexOf('.'); if(_0x526fc8>=0&&(_0x11b79a=_0x11b79a.slice(0, _0x526fc8+1)+_0x11b79a.slice(_0x526fc8+1).replace(/\./g, '').slice(0, amountFractionDigits(_0x29934c))), _0x11b79a!==_0x5b0671) {
        const _0x28a65e=_0x29934c.selectionStart; if(_0x29934c.value=_0x11b79a, "number"==typeof _0x28a65e)try {
          _0x29934c.setSelectionRange(Math.min(_0x28a65e, _0x11b79a.length), Math.min(_0x28a65e, _0x11b79a.length));
        }
        catch(_0x134f6b) {
        }
      }
      _0x29934c.selectionStart===_0x29934c.value["length"]&&(_0x29934c.scrollLeft=_0x29934c.scrollWidth);
    });
  }
}
function enhanceMonetaryInputs(_0x10c02f=document) {
  _0x10c02f&&_0x10c02f.querySelectorAll&&(_0x10c02f.matches&&_0x10c02f.matches('input')&&prepareMonetaryInput(_0x10c02f), _0x10c02f.querySelectorAll('input').forEach(prepareMonetaryInput));
}
function bindAmountCurrencyField(_0x3ac2f3, _0x2c5c36) {
  const _0x16d324="string"==typeof _0x3ac2f3?document.getElementById(_0x3ac2f3):_0x3ac2f3, _0x380b38="string"==typeof _0x2c5c36?document.getElementById(_0x2c5c36):_0x2c5c36;
  if(!_0x16d324||!_0x380b38||'1'===_0x16d324.dataset['amountCurrencyBound'])return;
  _0x16d324.dataset['amountField']='true', prepareMonetaryInput(_0x16d324);
  let _0x528f62=_0x16d324.closest(".amount-currency-field");
  _0x528f62||(_0x528f62=document.createElement("div"), _0x528f62.className='amount-currency-field', _0x16d324.parentNode["insertBefore"](_0x528f62, _0x16d324), _0x528f62.appendChild(_0x16d324)), _0x380b38.classList['add']("amount-currency-select"), _0x380b38.parentNode!==_0x528f62&&_0x528f62.appendChild(_0x380b38), _0x528f62.classList['add']("amount-currency-field--bound"), 'debtAmount'===_0x16d324.id&&_0x528f62.classList["add"]("amount-currency-field--debt-amount"), _0x528f62.querySelectorAll('.amount-currency-symbol,\x20.amount-currency-arrow').forEach(_0x40af7d=>_0x40af7d.remove());
  const _0x5ccc5e=()=> {
    const _0x1aab6e=getCurrencyMeta(_0x380b38.value);
    _0x528f62.dataset["currencyCode"]=_0x1aab6e.code;
  };
  _0x380b38.addEventListener('change', _0x5ccc5e), _0x16d324.dataset["amountCurrencyBound"]='1', _0x5ccc5e();
}
function enhanceAmountCurrencyFields(_0x4e446d=document) {
  _0x4e446d&&_0x4e446d.querySelectorAll&&_0x4e446d.querySelectorAll("select[name=\"currencyCode\"], select[id$=\"Currency\"]").forEach(_0x10247d=> {
    const _0x5416f9=(_0x10247d.form||_0x10247d.closest("form")||_0x4e446d).querySelector("input[name=\"amount\"], input[id$=\"Amount\"], input[data-amount-field]"); _0x5416f9&&bindAmountCurrencyField(_0x5416f9, _0x10247d);
  });
}
function formatCurrencyAmount(_0x362e45, _0x40b80d) {
  return fmtMoney(_0x362e45)+'\x20'+currencyLabelForCode(_0x40b80d);
}
function currencyBalances(_0x2b61ba, _0x5f04e6) {
  const _0xe0be87=Object.create(null);
  return(_0x2b61ba||[]).forEach(_0x3da1a5=> {
    const _0x165acb=effectiveCurrencyCode(_0x3da1a5.currencyCode); Object.prototype['hasOwnProperty'].call(_0xe0be87, _0x165acb)||(_0xe0be87[_0x165acb]=0); const _0x1f5ed3=Number(_0x5f04e6?_0x5f04e6(_0x3da1a5):_0x3da1a5.amount||0)||0; _0xe0be87[_0x165acb]+='debt'===_0x3da1a5.type?_0x1f5ed3-Number(_0x3da1a5.discount||0):'payment'===_0x3da1a5.type?-_0x1f5ed3:0;
  }), _0xe0be87;
}
function formatCurrencyBalances(_0x39bdc8, _0x1e0f90=true) {
  const _0x315fb1=Object.entries(_0x39bdc8|| {
  }).filter(([, _0x43019d])=> {
    const _0x3d88c4=Number(_0x43019d); return Number.isFinite(_0x3d88c4)&&(!_0x1e0f90||_0x3d88c4>=-0.0001);
  });
  return _0x315fb1.length?_0x315fb1.map(([_0x30acde, _0x254fae])=> {
    const _0x5f37f1=Number(_0x254fae), _0x3e57da=Math.abs(_0x5f37f1)<=0.0001?0:_0x5f37f1; return(_0x3e57da<0?'−':'')+formatCurrencyAmount(Math.abs(_0x3e57da), _0x30acde);
  }).join('،\x20'):formatCurrencyAmount(0, effectiveCurrencyCode(DB.getSettings().currency));
}
function balanceForCurrency(_0x482cac, _0x31bd05) {
  return(_0x482cac||[]).reduce((_0x2029ca, _0x387a97)=>effectiveCurrencyCode(_0x387a97.currencyCode)!==_0x31bd05?_0x2029ca:_0x2029ca+("debt"===_0x387a97.type?Number(_0x387a97.amount||0)-Number(_0x387a97.discount||0):"payment"===_0x387a97.type?-Number(_0x387a97.amount||0):0), 0);
}
function currLabel() {
  try {
    return currencyDisplaySymbol(getCurrencyMeta(DB.getSettings().currency));
  }
  catch(_0x140224) {
    return'en'===currentUiLanguage()?"Currency":"ريال";
  }
}
function fmtMoneyLabel(_0x451fae) {
  return formatCurrencyAmount(_0x451fae, effectiveCurrencyCode(DB.getSettings().currency));
}
[...ARAB_CURRENCY_CATALOG, ...window.DEBTIX_CURRENCY_EXTENSIONS||[]].forEach(_0x882e9b=> {
  const _0x2429fe=CURRENCIES.find(_0x179f3b=>_0x179f3b.code===_0x882e9b.code); _0x2429fe?Object.assign(_0x2429fe, _0x882e9b):CURRENCIES.push(_0x882e9b);
});
const AVATAR_COLORS=[{
  'bg':"#DCE8FF", 'fg':"#0B2A5B"
}, {
  'bg':'#D6F7E4', 'fg':"#157a45"
}, {
  'bg':"#FDE2E2", 'fg':"#C0392B"
}, {
  'bg':'#FFF0CF', 'fg':'#8a5b00'
}];
function toWesternDigits(_0x4d7863) {
  return String(_0x4d7863??'').replace(/[٠-٩]/g, _0xb77100=>String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0xb77100))).replace(/[۰-۹]/g, _0x204b6d=>String('۰۱۲۳۴۵۶۷۸۹'["indexOf"](_0x204b6d)));
}
function parseDisplayNumber(_0x594f9a) {
  if(null==_0x594f9a||''===String(_0x594f9a).trim())return null;
  const _0x37ab8d=toWesternDigits(_0x594f9a).trim().replace(/[٬,،\s_]/g, '').replace(/٫/g, '.');
  if(!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/["test"](_0x37ab8d))return null;
  const _0x843fcf=Number(_0x37ab8d);
  return Number.isFinite(_0x843fcf)?_0x843fcf:null;
}
function formatDisplayNumber(_0x5bd063, _0x574f80=6) {
  const _0x56f94c=parseDisplayNumber(_0x5bd063);
  if(null==_0x56f94c)return null==_0x5bd063?'':toWesternDigits(_0x5bd063);
  const _0x4e677d=Number(_0x574f80), _0x11a5c5=Number.isFinite(_0x4e677d)?Math.min(20, Math.max(0, Math.trunc(_0x4e677d))):6;
  return toWesternDigits(_0x56f94c.toLocaleString('en-US', {
    'maximumFractionDigits':_0x11a5c5
  }));
}
function shouldNormalizeDisplayText(_0x3f6aa6) {
  const _0x2978d5=_0x3f6aa6&&(_0x3f6aa6.nodeType===Node.ELEMENT_NODE?_0x3f6aa6:_0x3f6aa6.parentElement);
  return Boolean(_0x2978d5&&!_0x2978d5.closest('script,\x20style,\x20template,\x20noscript,\x20textarea')&&!_0x2978d5.isContentEditable);
}
function normalizeWesternDigits(_0x31fefe=document) {
  if(!_0x31fefe)return;
  if(_0x31fefe.nodeType===Node.TEXT_NODE) {
    if(!shouldNormalizeDisplayText(_0x31fefe))return;
    const _0x17c94b=toWesternDigits(_0x31fefe.nodeValue);
    return void(_0x17c94b!==_0x31fefe.nodeValue&&(_0x31fefe.nodeValue=_0x17c94b));
  }
  if(!_0x31fefe.querySelectorAll||!document.createTreeWalker)return;
  const _0x403640=document.createTreeWalker(_0x31fefe, NodeFilter.SHOW_TEXT), _0x188721=[];
  let _0x592c14;
  for(; _0x592c14=_0x403640.nextNode(); )_0x188721.push(_0x592c14);
  _0x188721.forEach(_0x44ca87=> {
    if(!shouldNormalizeDisplayText(_0x44ca87))return; const _0x3c4af2=toWesternDigits(_0x44ca87.nodeValue); _0x3c4af2!==_0x44ca87.nodeValue&&(_0x44ca87.nodeValue=_0x3c4af2);
  }), _0x31fefe.querySelectorAll?.("input, textarea, select").forEach(_0x101702=> {
    _0x101702.placeholder&&(_0x101702.placeholder=toWesternDigits(_0x101702.placeholder));
  });
}
function fmtMoney(_0x477bb8) {
  return toWesternDigits((_0x477bb8=Number(_0x477bb8||0)).toLocaleString('en-US', {
    'maximumFractionDigits':6
  }));
}
let systemHour12Cache;
function systemDisplayLocale() {
  try {
    return navigator.languages&&navigator.languages[0]||navigator.language||Intl.DateTimeFormat().resolvedOptions().locale||"en-US";
  }
  catch(_0x5a786e) {
    return "en-US";
  }
}
function parseDisplayDate(_0xf0c36e) {
  if(_0xf0c36e instanceof Date)return _0xf0c36e;
  const _0x12276b=String(_0xf0c36e??'').trim(), _0x306e21=/^(\d{4})[-\/](\d{2})[-\/](\d{2})$/["exec"](_0x12276b);
  if(_0x306e21)return new Date(Number(_0x306e21[1]), Number(_0x306e21[2])-1, Number(_0x306e21[3]));
  const _0x43f12b=new Date(_0x12276b);
  return Number.isNaN(_0x43f12b.getTime())?null:_0x43f12b;
}
function systemHour12() {
  if("boolean"==typeof systemHour12Cache)return systemHour12Cache;
  try {
    systemHour12Cache=window.Android&&"function"==typeof window.Android['is24HourFormat']?!Boolean(window.Android["is24HourFormat"]()):undefined;
  }
  catch(_0x5c1888) {
    systemHour12Cache=undefined;
  }
  return systemHour12Cache;
}
function formatSystemDate(_0x1e5afc) {
  const _0x7e9420=parseDisplayDate(_0x1e5afc);
  if(!_0x7e9420)return toWesternDigits(String(_0x1e5afc??''));
  try {
    return toWesternDigits(new Intl[("DateTimeFormat")](systemDisplayLocale(), {
      'year':'numeric', 'month':'2-digit', 'day':'2-digit', 'numberingSystem':"latn"
    }).format(_0x7e9420));
  }
  catch(_0x47c997) {
    return toWesternDigits(_0x7e9420.getFullYear()+'/'+String(_0x7e9420.getMonth()+1).padStart(2, '0')+'/'+String(_0x7e9420.getDate()).padStart(2, '0'));
  }
}
function formatSystemTime(_0x51b999) {
  const _0x1140c2=String(_0x51b999??'').trim();
  if(!_0x1140c2)return'';
  const _0x43b0df=toWesternDigits(_0x1140c2).replace(/[\u061c\u200e\u200f\u202a-\u202e\u064b-\u065f\u0670]/g, '').trim().toLowerCase(), _0x3e45b4=/\s*(صباحا|مساءا|مساء|ص|م|am|pm)\.?$/['exec'](_0x43b0df), _0xd893a6=_0x3e45b4?_0x43b0df.slice(0, _0x3e45b4.index).trim():_0x43b0df, _0x1cdbda=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/["exec"](_0xd893a6);
  let _0x3f8245=null;
  if(_0x1cdbda) {
    let _0x327001=Number(_0x1cdbda[1]);
    const _0x59a8c8=_0x3e45b4?.[1];
    'ص'===_0x59a8c8||"صباحا"===_0x59a8c8||'am'===_0x59a8c8?_0x327001%=12:'م'!==_0x59a8c8&&"مساءا"!==_0x59a8c8&&"مساء"!==_0x59a8c8&&'pm'!==_0x59a8c8||(_0x327001=_0x327001%12+12), _0x3f8245=new Date(1970, 0, 1, _0x327001, Number(_0x1cdbda[2]), Number(_0x1cdbda[3]||0), 0);
  }
  else _0x3f8245=parseDisplayDate(_0x43b0df);
  if(!_0x3f8245||Number.isNaN(_0x3f8245.getTime()))return toWesternDigits(_0x1140c2);
  try {
    const _0x3c9cd1= {
      'hour':"numeric", 'minute':"2-digit", 'numberingSystem':"latn"
    }, _0x2debb5=systemHour12();
    return "boolean"==typeof _0x2debb5&&(_0x3c9cd1.hour12=_0x2debb5), toWesternDigits(new Intl[("DateTimeFormat")](systemDisplayLocale(), _0x3c9cd1).format(_0x3f8245));
  }
  catch(_0x459991) {
    return toWesternDigits(_0x1140c2);
  }
}
function formatSystemDateTime(_0x3ad770, _0x37af74) {
  const _0x3eefb1=formatSystemDate(_0x3ad770), _0x3b8b01=formatSystemTime(_0x37af74);
  return _0x3b8b01?_0x3eefb1+" - "+_0x3b8b01:_0x3eefb1;
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function nowTime() {
  return new Date().toLocaleTimeString("en-US", {
    'hour':'2-digit', 'minute':'2-digit'
  });
}
function timeAgo(_0x1fb0bb) {
  const _0x54949f=(Date.now()-new Date(_0x1fb0bb).getTime())/1000;
  if(!Number.isFinite(_0x54949f)||_0x54949f<0)return "الآن";
  if(_0x54949f<60)return "الآن";
  if(_0x54949f<3600) {
    const _0x34716d=Math.floor(_0x54949f/60);
    return 1===_0x34716d?"قبل دقيقة":2===_0x34716d?"قبل دقيقتين":'قبل\x20'+_0x34716d+" دقائق";
  }
  if(_0x54949f<86400) {
    const _0x3f8d36=Math.floor(_0x54949f/3600);
    return 1===_0x3f8d36?"قبل ساعة":2===_0x3f8d36?'قبل\x20ساعتين':'قبل\x20'+_0x3f8d36+'\x20ساعات';
  }
  if(_0x54949f<172800)return "أمس";
  const _0x420a2e=Math.floor(_0x54949f/86400);
  return 2===_0x420a2e?'قبل\x20يومين':"قبل "+_0x420a2e+" أيام";
}
function uid() {
  return Date.now().toString(36)+Math.random().toString(36).slice(2, 8);
}
function initialLetter(_0x50e785) {
  return(_0x50e785||'؟').trim().charAt(0);
}
function avatarColorFor(_0x3174bc) {
  let _0x55056e=0;
  for(const _0x3ecf9a of String(_0x3174bc))_0x55056e+=_0x3ecf9a.charCodeAt(0);
  return AVATAR_COLORS[_0x55056e%AVATAR_COLORS.length];
}
function qs(_0x1c7ca3, _0x38d8e8=document) {
  return _0x38d8e8.querySelector(_0x1c7ca3);
}
function qsa(_0x44d974, _0x25f624=document) {
  return[..._0x25f624.querySelectorAll(_0x44d974)];
}
function getParam(_0xe14ef4) {
  return new URLSearchParams(location.search)["get"](_0xe14ef4);
}
function toast(_0x1449a0, _0x13b4ee) {
  const _0x3c0a89=window.I18N?.["translateText"]?window.I18N['translateText'](_0x13b4ee):_0x13b4ee;
  window.Swal?Swal.fire({
    'icon':_0x1449a0, 'title':_0x3c0a89, 'toast':true, 'position':"top", 'timer':2200, 'showConfirmButton':false, 'showCloseButton':false, 'customClass': {
      'popup':"debtix-inline-toast"
    }, 'background':"var(--card)", 'color':"var(--text)"
  }):console.warn("[toast:fallback]", _0x1449a0, _0x3c0a89);
}
async function confirmDialog(_0x15a216, _0x2ac3a9, _0x4c527b="تأكيد") {
  const _0x19308c=_0x145247=>window.I18N?.["translateText"]?window.I18N["translateText"](_0x145247):_0x145247;
  return window.Swal?(await Swal.fire({
    'title':_0x19308c(_0x15a216), 'text':_0x19308c(_0x2ac3a9), 'icon':'warning', 'showCancelButton':true, 'confirmButtonText':_0x19308c(_0x4c527b), 'cancelButtonText':_0x19308c("إلغاء"), 'confirmButtonColor':'#E5484D', 'cancelButtonColor':"#0B2A5B"
  })).isConfirmed:confirm(_0x19308c(_0x15a216));
}
function fileToDataUrl(_0x49a8d, _0x3ea82b=480) {
  return new Promise((_0x1dc4d1, _0x346762)=> {
    if(!_0x49a8d)return _0x1dc4d1(''); const _0x5372f2=new FileReader(); _0x5372f2.onerror=()=>_0x346762(new Error("تعذر قراءة الملف")), _0x5372f2.onload=()=> {
      const _0x21679d=new Image(); _0x21679d.onload=()=> {
        const _0x3290c7=Math.min(1, _0x3ea82b/_0x21679d.width), _0x20527d=document.createElement("canvas"); _0x20527d.width=Math.round(_0x21679d.width*_0x3290c7), _0x20527d.height=Math.round(_0x21679d.height*_0x3290c7), _0x20527d.getContext('2d').drawImage(_0x21679d, 0, 0, _0x20527d.width, _0x20527d.height), _0x1dc4d1(_0x20527d.toDataURL("image/png", 0.9));
      }, _0x21679d.onerror=()=>_0x1dc4d1(_0x5372f2.result), _0x21679d.src=_0x5372f2.result;
    }, _0x5372f2.readAsDataURL(_0x49a8d);
  });
}
function safeFileName(_0x456d14) {
  return String(_0x456d14||'').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '\x20').trim();
}
function parseUserAmount(_0x12dcb3) {
  let _0x52ce08=String(_0x12dcb3??'').trim().replace(/[٠-٩]/g, _0x19cf37=>String("٠١٢٣٤٥٦٧٨٩"['indexOf'](_0x19cf37))).replace(/[۰-۹]/g, _0xaac9c=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0xaac9c))).replace(/[٬,،\s_]/g, '').replace(/٫/g, '.').replace(/[^0-9.\-]/g, '');
  const _0x1540fb=_0x52ce08.indexOf('.');
  -1!==_0x1540fb&&(_0x52ce08=_0x52ce08.slice(0, _0x1540fb+1)+_0x52ce08.slice(_0x1540fb+1).replace(/\./g, ''));
  const _0x5e063a=Number(_0x52ce08);
  return Number.isFinite(_0x5e063a)?_0x5e063a:0;
}
function debounce(_0x24f3e3, _0x313ef7=250) {
  let _0x52f8e7=null;
  return(..._0x8d816b)=> {
    clearTimeout(_0x52f8e7), _0x52f8e7=setTimeout(()=>_0x24f3e3(..._0x8d816b), _0x313ef7);
  };
}
async function quickAddCustomerViaPrompt() {
  const {
    value:_0x5aed63
  }
  =await Swal.fire({
    'title':"إضافة عميل جديد", 'customClass': {
      'popup':"debtix-compact-customer-dialog"
    }, 'html':"<input id=\"swalNewCustName\" class=\"swal2-input\" placeholder=\"اسم العميل\" autocomplete=\"name\"><input id=\"swalNewCustPhone\" class=\"swal2-input\" placeholder=\"رقم الهاتف (اختياري)\" inputmode=\"tel\" autocomplete=\"tel\">", 'focusConfirm':false, 'showCancelButton':true, 'confirmButtonText':"إضافة", 'cancelButtonText':"إلغاء", 'buttonsStyling':true, 'preConfirm':()=> {
      const _0x5a28d5=document.getElementById('swalNewCustName')?.["value"].trim(), _0x408574=document.getElementById("swalNewCustPhone")?.["value"].trim()||''; return _0x5a28d5? {
        'name':_0x5a28d5, 'phone':_0x408574
      }
      :(Swal.showValidationMessage(t("validation.enterCustomerName")), false);
    }
  });
  if(!_0x5aed63)return null;
  try {
    const _0x2afcd9=Android.addCustomerReturnId(_0x5aed63.name, _0x5aed63.phone, '0', '', '');
    return _0x2afcd9&&'-1'!==_0x2afcd9?(window.Sync&&window.Sync['requestPush'](), window.androidAutoBackup&&window.androidAutoBackup(), toast("success", t("messages.customerAdded")), _0x2afcd9):(toast("error", t("messages.customerAddFailed")), null);
  }
  catch(_0x4e4b40) {
    return toast("error", t("messages.customerAddFailed")), null;
  }
}
function escapeHtml(_0x543423) {
  return String(_0x543423??'').replace(/[&<>"']/g, _0x120690=>({
    '&':'&amp;', '<':"&lt;", '>':'&gt;', '\x22':'&quot;', '\x27':"&#39;"
  }
  [_0x120690]));
}
window.bindAmountCurrencyField=bindAmountCurrencyField, window.enhanceAmountCurrencyFields=enhanceAmountCurrencyFields, window.formatCurrencyAmount=formatCurrencyAmount, window.formatCurrencyBalances=formatCurrencyBalances, window.formatDisplayNumber=formatDisplayNumber, window.parseDisplayNumber=parseDisplayNumber, window.toWesternDigits=toWesternDigits, window.normalizeWesternDigits=normalizeWesternDigits, window.formatSystemDate=formatSystemDate, window.formatSystemTime=formatSystemTime, window.formatSystemDateTime=formatSystemDateTime, window.parseUserAmount=parseUserAmount;
const DB_KEYS= {
  'customers':"aman_customers", 'txns':"aman_txns", 'settings':"aman_settings", 'user':"aman_user"
};
function defaultPaymentMethods() {
  return[{
    'id':"pm_cash", 'name':"نقدية", 'icon':"fa-solid fa-money-bill-wave", 'logo':'', 'qr':'', 'details':[], 'visible':false, 'scope':"all", 'order':0
  }, {
    'id':"pm_wallets", 'name':"المحافظ الإلكترونية", 'icon':"fa-solid fa-wallet", 'logo':'', 'qr':'', 'details':[], 'visible':false, 'scope':'all', 'order':1
  }, {
    'id':"pm_naqta", 'name':"نقطة حاسب", 'icon':"fa-solid fa-cash-register", 'logo':'', 'qr':'', 'details':[], 'visible':false, 'scope':"all", 'order':2
  }, {
    'id':"pm_kuraimi", 'name':"الكريمي", 'icon':"fa-solid fa-building-columns", 'logo':'', 'qr':'', 'details':[], 'visible':false, 'scope':"all", 'order':3
  }, {
    'id':"pm_bank", 'name':"الحساب البنكي", 'icon':"fa-solid fa-university", 'logo':'', 'qr':'', 'details':[{
      'label':"رقم الآيبان (IBAN)", 'value':''
    }, {
      'label':'اسم\x20المستفيد', 'value':''
    }], 'visible':false, 'scope':"all", 'order':4
  }, {
    'id':"pm_other", 'name':"أخرى", 'icon':"fa-solid fa-ellipsis-vertical", 'logo':'', 'qr':'', 'details':[{
      'label':"التفاصيل", 'value':''
    }], 'visible':false, 'scope':'all', 'order':5
  }];
}
function defaultSettings() {
  return {
    'shopName':'نوريكس', 'countryCode':'YE', 'countryName':"اليمن", 'currency':"YER", 'theme':"system", 'language':null, 'address':'', 'phone':'', 'ownerName':'', 'invoiceIdentity': {
      'logo':'', 'icon':'', 'stamp':'', 'primaryColor':"#0B2A5B", 'accentColor':"#8EF0B2"
    }, 'printSettings': {
      'defaultPaperSize':'58', 'customPaperWidthMm':58, 'customPaperHeightMm':200, 'defaultFileType':'pdf', 'showLogo':false, 'fontSize':'md', 'margin':'md', 'showQR':false, 'showSignature':false, 'copies':1
    }, 'paymentMethods':defaultPaymentMethods(), 'paymentMethodsEnabled':false, 'paymentMethodsScope':"all", 'paymentNote':"يرجى إرسال إشعار التحويل مع ذكر رقم الفاتورة لتأكيد عملية السداد، وشكرًا لتعاملكم معنا.", 'paymentMethodsUserConfigured':false
  };
}
function deepMerge(_0x37881d, _0x2aa493) {
  const _0x4fcfe0=Array.isArray(_0x37881d)?_0x37881d.slice(): {
    ..._0x37881d
  };
  return _0x2aa493&&'object'==typeof _0x2aa493?(Object.keys(_0x2aa493).forEach(_0x313d1e=> {
    _0x2aa493[_0x313d1e]&&'object'==typeof _0x2aa493[_0x313d1e]&&!Array.isArray(_0x2aa493[_0x313d1e])&&_0x37881d&&"object"==typeof _0x37881d[_0x313d1e]&&!Array.isArray(_0x37881d[_0x313d1e])?_0x4fcfe0[_0x313d1e]=deepMerge(_0x37881d[_0x313d1e], _0x2aa493[_0x313d1e]):_0x4fcfe0[_0x313d1e]=_0x2aa493[_0x313d1e];
  }), _0x4fcfe0):_0x4fcfe0;
}
function ensureBaseData() {
  localStorage.getItem(DB_KEYS.customers)||localStorage.setItem(DB_KEYS.customers, '[]'), localStorage.getItem(DB_KEYS.txns)||localStorage.setItem(DB_KEYS.txns, '[]'), localStorage.getItem(DB_KEYS.settings)||localStorage.setItem(DB_KEYS.settings, JSON.stringify(defaultSettings()));
}
const SAMPLE_DATA= {
  'customers':[{
    'id':'c1', 'name':"محمد صالح", 'phone':"777123456", 'address':"صنعاء - شارع الخمسين", 'notes':'', 'createdAt':new Date(Date.now()-7200000).toISOString()
  }, {
    'id':'c2', 'name':"أحمد عبدالله سالم", 'phone':"733222111", 'address':'صنعاء', 'notes':'', 'createdAt':new Date(Date.now()-86400000).toISOString()
  }, {
    'id':'c3', 'name':'شركة\x20السلام', 'phone':"011555222", 'address':"صنعاء - المنطقة التجارية", 'notes':'عميل\x20جملة', 'createdAt':new Date(Date.now()-432000000).toISOString()
  }, {
    'id':'c4', 'name':"ناصر العامري", 'phone':"770444888", 'address':"تعز", 'notes':'', 'createdAt':new Date(Date.now()-259200000).toISOString()
  }], 'txns':[{
    'id':'t1', 'customerId':'c1', 'type':"debt", 'amount':50000, 'reason':"بضائع متنوعة", 'date':"2024-10-24", 'time':"10:30 ص", 'notes':'', 'invoiceType':"credit"
  }, {
    'id':'t2', 'customerId':'c2', 'type':"debt", 'amount':38500, 'reason':'كرتون\x20زيت\x20الطبخ', 'date':"2024-10-10", 'time':"09:00 ص", 'notes':'', 'invoiceType':"credit"
  }, {
    'id':'t3', 'customerId':'c2', 'type':"payment", 'amount':5000, 'method':'نقدية', 'date':'2024-10-12', 'time':"04:15 م", 'notes':"دفعة نقدية"
  }, {
    'id':'t4', 'customerId':'c2', 'type':"debt", 'amount':12000, 'reason':"كيس سكر 10 كيلو", 'date':todayISO(), 'time':"10:30 ص", 'notes':'', 'invoiceType':'credit'
  }, {
    'id':'t5', 'customerId':'c3', 'type':"debt", 'amount':274700, 'reason':"توريد بضاعة شهرية", 'date':'2024-09-01', 'time':"12:00 م", 'notes':'', 'invoiceType':"credit"
  }, {
    'id':'t6', 'customerId':'c4', 'type':'debt', 'amount':20000, 'reason':"دين سابق", 'date':'2024-07-01', 'time':"09:00 ص", 'notes':'', 'invoiceType':"credit"
  }, {
    'id':'t7', 'customerId':'c4', 'type':"payment", 'amount':20000, 'method':"تحويل بنكي", 'date':'2024-07-20', 'time':"01:00 م", 'notes':"تسديد كامل"
  }]
};
ensureBaseData();
const DB= {
  'getCustomers':()=>JSON.parse(localStorage.getItem(DB_KEYS.customers)||'[]'), 'getCustomer'(_0x50e0a1) {
    return this.getCustomers().find(_0x5b98ea=>_0x5b98ea.id===_0x50e0a1)||null;
  }, 'saveCustomer'(_0x4424ed) {
    const _0x519f8b=this.getCustomers();
    if(_0x4424ed.id) {
      const _0xa1d2b4=_0x519f8b.findIndex(_0x107ef9=>_0x107ef9.id===_0x4424ed.id);
      _0xa1d2b4>-1&&(_0x519f8b[_0xa1d2b4]= {
        ..._0x519f8b[_0xa1d2b4], ..._0x4424ed
      });
    }
    else _0x4424ed.id=uid(), _0x4424ed.createdAt=new Date().toISOString(), _0x519f8b.unshift(_0x4424ed);
    return localStorage.setItem(DB_KEYS.customers, JSON.stringify(_0x519f8b)), _0x4424ed;
  }, 'deleteCustomer'(_0x34e7d2) {
    localStorage.setItem(DB_KEYS.customers, JSON.stringify(this.getCustomers().filter(_0x1c10e4=>_0x1c10e4.id!==_0x34e7d2))), localStorage.setItem(DB_KEYS.txns, JSON.stringify(this.getTxns().filter(_0x56e133=>_0x56e133.customerId!==_0x34e7d2)));
  }, 'getTxns':()=>JSON.parse(localStorage.getItem(DB_KEYS.txns)||'[]'), 'getTxn'(_0x4642d9) {
    return this.getTxns().find(_0x117f96=>_0x117f96.id===_0x4642d9)||null;
  }, 'getTxnsFor'(_0x465e24) {
    return this.getTxns().filter(_0x48f542=>_0x48f542.customerId===_0x465e24).sort((_0x4c23b6, _0x119ae9)=>_0x4c23b6.date+(_0x4c23b6.time||'')<_0x119ae9.date+(_0x119ae9.time||'')?1:-1);
  }, 'addTxn'(_0xb3b466) {
    _0xb3b466.id=uid(), _0xb3b466.createdAt=new Date().toISOString(), _0xb3b466.issuedBy=Auth.currentUser()&&(this.getSettings().ownerName||Auth.currentUser().name)||'';
    const _0x245e42=this.getTxns();
    return _0x245e42.unshift(_0xb3b466), localStorage.setItem(DB_KEYS.txns, JSON.stringify(_0x245e42)), _0xb3b466;
  }, 'deleteTxn'(_0xd3b356) {
    localStorage.setItem(DB_KEYS.txns, JSON.stringify(this.getTxns().filter(_0x2f016c=>_0x2f016c.id!==_0xd3b356)));
  }, 'formatInvoiceNo':_0x4c1b28=>String(_0x4c1b28||0).padStart(6, '0'), 'balanceFor'(_0x559331) {
    return this.getTxns().filter(_0x3acff8=>_0x3acff8.customerId===_0x559331).reduce((_0x39243e, _0x3cf8c5)=> {
      const _0x1bfcdc=Number(_0x3cf8c5.amount||0), _0x5968db=Number(_0x3cf8c5.discount||0); return _0x39243e+("debt"===_0x3cf8c5.type?_0x1bfcdc-_0x5968db:-_0x1bfcdc);
    }, 0);
  }, 'lastTxnFor'(_0x2eaf38) {
    return this.getTxnsFor(_0x2eaf38)[0]||null;
  }, 'totalDebt'() {
    return this.getCustomers().reduce((_0x3795bc, _0xc5b225)=>_0x3795bc+Math.max(this.balanceFor(_0xc5b225.id), 0), 0);
  }, 'todayCollected'() {
    return this.getTxns().filter(_0x4d9a18=>"payment"===_0x4d9a18.type&&_0x4d9a18.date===todayISO()).reduce((_0x8681, _0xc54f32)=>_0x8681+Number(_0xc54f32.amount||0), 0);
  }, 'lateCustomers'() {
    return this.getCustomers().filter(_0x56414b=> {
      if(this.balanceFor(_0x56414b.id)<=0)return false; if(this.getTxnsFor(_0x56414b.id).some(_0x24ebaf=>_0x24ebaf.dueDate&&new Date(_0x24ebaf.dueDate)<new Date()&&"debt"===_0x24ebaf.type))return true; const _0x44846f=this.lastTxnFor(_0x56414b.id); if(!_0x44846f)return true; const _0x362ded=(Date.now()-new Date(_0x44846f.date).getTime())/86400000; return _0x362ded>30||"debt"===_0x44846f.type&&_0x362ded>14;
    });
  }, 'debtStatusFor'(_0x459bb9, _0x19f217) {
    return this.balanceFor(_0x459bb9)<=0?'paid':_0x19f217&&_0x19f217.dueDate&&new Date(_0x19f217.dueDate)<new Date()||this.lateCustomers().some(_0x29d5ea=>_0x29d5ea.id===_0x459bb9)?"late":"due";
  }, 'getSettings'() {
    let _0x2da81b;
    if(window.IS_ANDROID_APP&&window.Android&&window.Android["getAppSettings"])try {
      const _0x276dc0=JSON.parse(window.Android['getAppSettings']()||'{}');
      _0x2da81b=deepMerge(defaultSettings(), _0x276dc0);
    }
    catch(_0x4f52d3) {
      console.error("تعذر قراءة الإعدادات من قاعدة البيانات، سيتم استخدام نسخة احتياطية مؤقتة", _0x4f52d3);
    }
    if(!_0x2da81b) {
      const _0x39d765=JSON.parse(localStorage.getItem(DB_KEYS.settings)||'{}');
      _0x2da81b=deepMerge(defaultSettings(), _0x39d765);
    }
    const _0x132c7e=new Set((_0x2da81b.paymentMethods||[]).map(_0x4ccbd7=>_0x4ccbd7.id));
    return defaultPaymentMethods().forEach(_0x193c88=> {
      _0x132c7e.has(_0x193c88.id)||_0x2da81b.paymentMethods["push"]({
        ..._0x193c88
      });
    }), _0x2da81b.paymentMethods=(_0x2da81b.paymentMethods||[]).filter(_0x5ecb15=>_0x5ecb15&&'pm_amal'!==_0x5ecb15.id), true!==_0x2da81b.paymentMethodsUserConfigured&&(_0x2da81b.paymentMethodsEnabled=false, _0x2da81b.paymentMethods=_0x2da81b.paymentMethods["map"](_0x3bf878=>({
      ..._0x3bf878, 'visible':false
    }))), _0x2da81b;
  }, 'saveSettings'(_0x46b0bf) {
    const _0x449342= {
      ...this.getSettings(), ..._0x46b0bf|| {
      }
    };
    if(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["saveAppSettings"])try {
      if(true===window.Android["saveAppSettings"](JSON.stringify(_0x449342)))return _0x449342;
      throw new Error('native-settings-save-returned-false');
    }
    catch(_0x4a1b01) {
      console.error("تعذر حفظ الإعدادات Native؛ لم يتم استخدام Web fallback حتى لا تبقى البيانات خارج SQLite/Outbox", _0x4a1b01);
      try {
        toast("error", 'تعذر\x20حفظ\x20الإعدادات.\x20لم\x20تُحفظ\x20العملية\x20خارج\x20قاعدة\x20البيانات.');
      }
      catch(_0x270d04) {
      }
      throw _0x4a1b01;
    }
    return localStorage.setItem(DB_KEYS.settings, JSON.stringify(_0x449342)), _0x449342;
  }, 'getPaymentMethods'() {
    return(this.getSettings().paymentMethods||[]).slice().sort((_0x2f4c34, _0x5cc948)=>(_0x2f4c34.order||0)-(_0x5cc948.order||0));
  }, 'savePaymentMethod'(_0x2d9efd) {
    const _0x3746e7=this.getSettings().paymentMethods||[];
    if(_0x2d9efd.id) {
      const _0x3662ee=_0x3746e7.findIndex(_0x2ee17d=>_0x2ee17d.id===_0x2d9efd.id);
      _0x3662ee>-1?_0x3746e7[_0x3662ee]= {
        ..._0x3746e7[_0x3662ee], ..._0x2d9efd
      }
      :_0x3746e7.push({
        ..._0x2d9efd, 'order':_0x3746e7.length
      });
    }
    else _0x2d9efd.id="pm_"+uid(), _0x2d9efd.order=_0x3746e7.length, _0x3746e7.push(_0x2d9efd);
    return this.saveSettings({
      'paymentMethods':_0x3746e7
    }), window.Sync&&window.Sync["requestPush"](), _0x2d9efd;
  }, 'deletePaymentMethod'(_0x50882b) {
    const _0x31d7f8=(this.getSettings().paymentMethods||[]).filter(_0x2fa5b2=>_0x2fa5b2.id!==_0x50882b);
    this.saveSettings({
      'paymentMethods':_0x31d7f8
    }), window.Sync&&window.Sync["requestPush"]();
  }, 'reorderPaymentMethods'(_0x5d81eb) {
    const _0x272f6f=this.getSettings().paymentMethods||[];
    _0x5d81eb.forEach((_0x135eae, _0x47b224)=> {
      const _0x5e2b34=_0x272f6f.find(_0x5cf2d4=>_0x5cf2d4.id===_0x135eae); _0x5e2b34&&(_0x5e2b34.order=_0x47b224);
    }), this.saveSettings({
      'paymentMethods':_0x272f6f
    }), window.Sync&&window.Sync["requestPush"]();
  }, 'wipeAllData'({
    keepSettings:keepSettings=true
  }
  = {
  }) {
    localStorage.setItem(DB_KEYS.customers, '[]'), localStorage.setItem(DB_KEYS.txns, '[]'), keepSettings||localStorage.setItem(DB_KEYS.settings, JSON.stringify(defaultSettings()));
  }, 'loadSampleData'() {
    localStorage.setItem(DB_KEYS.customers, JSON.stringify(SAMPLE_DATA.customers)), localStorage.setItem(DB_KEYS.txns, JSON.stringify(SAMPLE_DATA.txns));
  }
}, Auth= {
  'currentUser':()=>JSON.parse(localStorage.getItem(DB_KEYS.user)||'null'), 'isLoggedIn'() {
    return!!this.currentUser();
  }, 'login'(_0x3f35e8) {
    localStorage.setItem(DB_KEYS.user, JSON.stringify({
      'email':_0x3f35e8, 'name':_0x3f35e8.split('@')[0]
    }));
  }, async 'logout'() {
    try {
      window.Sync&&'function'==typeof window.Sync["stopRealtimeSync"]&&window.Sync['stopRealtimeSync'](), window.Devices&&"function"==typeof window.Devices['stopStatusWatch']&&window.Devices["stopStatusWatch"]();
    }
    catch(_0x3f889b) {
    }
    try {
      window.androidAutoBackup&&window.androidAutoBackup();
    }
    catch(_0x4c9848) {
    }
    try {
      window.fbAuth&&'function'==typeof window.fbAuth["signOut"]&&await window.fbAuth["signOut"]()['catch'](()=> {
      });
    }
    catch(_0x8ecd7b) {
    }
    try {
      window.IS_ANDROID_APP&&window.Android&&window.Android["clearCurrentUser"]&&window.Android["clearCurrentUser"]();
    }
    catch(_0x5028de) {
    }
    localStorage.removeItem(DB_KEYS.user), localStorage.removeItem("aman_last_navigation_page");
    try {
      window.IS_ANDROID_APP&&window.Android&&'function'==typeof window.Android['clearLastNavigationPage']&&window.Android["clearLastNavigationPage"]();
    }
    catch(_0x7240d5) {
    }
    location.replace("login.html");
  }, 'requireAuth'() {
    if(this.isLoggedIn())return true;
    try {
      const _0x145c1f=window.fbAuth&&window.fbAuth["currentUser"];
      if(_0x145c1f&&_0x145c1f.uid)return this.login(_0x145c1f.email||''), true;
    }
    catch(_0x2fe2ae) {
    }
    try {
      const _0x5e78c4=window.Android;
      if(_0x5e78c4&&'function'==typeof _0x5e78c4.isOfflineSessionActive&&_0x5e78c4.isOfflineSessionActive())return true;
    }
    catch(_0x4cf610) {
    }
    return location.replace("login.html"), false;
  }
};
function systemThemeIsDark() {
  try {
    if(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["getSystemTheme"])return "dark"===window.Android['getSystemTheme']();
  }
  catch(_0x175cc4) {
  }
  try {
    return!!window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  catch(_0x474234) {
    return false;
  }
}
function resolveAppTheme(_0x34d6ab) {
  return'dark'===_0x34d6ab||'light'===_0x34d6ab?_0x34d6ab:systemThemeIsDark()?'dark':"light";
}
function applyTheme() {
  let _0x526122='system';
  try {
    _0x526122=DB.getSettings().theme||'system';
  }
  catch(_0x21319d) {
  }
  const _0x5dd36b=resolveAppTheme(_0x526122);
  document.documentElement["setAttribute"]("data-theme", _0x5dd36b), document.documentElement["style"].colorScheme=_0x5dd36b;
}
window.resolveAppTheme=resolveAppTheme, window.applyTheme=applyTheme, window.onNativeSystemThemeChanged=function() {
  try {
    "system"===(DB.getSettings().theme||'system')&&(applyTheme(), window.dispatchEvent(new Event('debtix:theme-changed')));
  }
  catch(_0x5cd13a) {
  }
};
try {
  const systemMedia=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)");
  systemMedia&&"function"==typeof systemMedia.addEventListener&&systemMedia.addEventListener('change', ()=>window.onNativeSystemThemeChanged());
}
catch(_0x15070b) {
}
async function restoreSnapshotLocally(snapshot) {
  if(!window.IS_ANDROID_APP||!window.Android) return false;
  if(!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot)) throw new Error('ملف النسخة الاحتياطية غير صالح أو غير متوافق مع نوريكس');
  const payload=JSON.stringify(snapshot);
  if(typeof Android.beginSnapshotRestore==='function'&&typeof Android.appendSnapshotRestoreChunk==='function'&&typeof Android.finishSnapshotRestore==='function') {
    if(!Android.beginSnapshotRestore()) throw new Error('تعذر بدء الاستعادة الآمنة');
    const chunkSize=262144;
    for(let offset=0; offset<payload.length; offset+=chunkSize) {
      if(!Android.appendSnapshotRestoreChunk(payload.slice(offset, offset+chunkSize))) throw new Error('تعذر نقل ملف النسخة الاحتياطية بالكامل');
    } if(!Android.finishSnapshotRestore()) throw new Error('تعذر تنفيذ الاستعادة الذرية');
    return true;
  } if(typeof Android.restoreSnapshotAtomically==='function') {
    if(!Android.restoreSnapshotAtomically(payload)) throw new Error('تعذر تنفيذ الاستعادة الذرية');
    return true;
  } throw new Error('واجهة الاستعادة غير متاحة');
}function openNativeCustomerDetailsFromWebView(_0x569c60, _0x22e262) {
  return true;
}
function openNativeDebtFromWebView(_0x2b122a) {
  return true;
}"loading"===document.readyState?document.addEventListener("DOMContentLoaded", applyTheme):applyTheme(), window.restoreSnapshotLocally=restoreSnapshotLocally, 'loading'===document.readyState?document.addEventListener("DOMContentLoaded", ()=> {
  enhanceAmountCurrencyFields(), enhanceMonetaryInputs();
}):(enhanceAmountCurrencyFields(), enhanceMonetaryInputs()), new MutationObserver(_0x4fb901=>_0x4fb901.forEach(_0x4a8af6=>_0x4a8af6.addedNodes["forEach"](_0x359112=> {
  1===_0x359112.nodeType&&enhanceMonetaryInputs(_0x359112);
}))).observe(document.documentElement, {
  'childList':true, 'subtree':true
});
let lastRememberedRoute='';
function rememberCurrentRoute() {
  try {
    const _0x32cde2=(location.pathname||'').split('/').pop(), _0x34542=_0x32cde2+(location.search||'');
    if(!_0x32cde2||"login.html"===_0x32cde2||"index.html"===_0x32cde2)return;
    if(lastRememberedRoute===_0x34542)return;
    lastRememberedRoute=_0x34542, localStorage.setItem('aman_last_navigation_page', _0x34542), window.Android&&"function"==typeof window.Android['setLastNavigationPage']&&window.Android["setLastNavigationPage"](_0x34542);
  }
  catch(_0x4656b6) {
  }
}
function renderBottomNav(_0x94821) {
  const _0x518133=document.getElementById("bottomNav");
  if(!_0x518133||!document.body)return;
  _0x518133.hidden=false, _0x518133.classList['remove']("hidden"), _0x518133.style["removeProperty"]("display"), rememberCurrentRoute();
  const _0x4f307b=window.t||(_0x159ea9=>_0x159ea9), _0x2aa9a2=[{
    'key':"home", 'href':'dashboard.html', 'icon':"fa-house", 'label':_0x4f307b("nav.home")
  }, {
    'key':"customers", 'href':"customers.html", 'icon':"fa-user-group", 'label':_0x4f307b("nav.customers")
  }, {
    'key':"add", 'href':'new-debt.html', 'icon':"fa-circle-plus", 'label':_0x4f307b('nav.add'), 'center':true
  }, {
    'key':'finance', 'href':"finance.html", 'icon':'fa-wallet', 'label':'en'===window.I18N?.["lang"]?"Finance":"المالية"
  }, {
    'key':'reports', 'href':'reports.html', 'icon':'fa-chart-column', 'label':_0x4f307b('nav.reports')
  }, {
    'key':'trade', 'href':'trade.html', 'icon':'fa-cart-shopping', 'label':'en'===window.I18N?.["lang"]?"Trade":"التجارة"
  }, {
    'key':"settings", 'href':"settings.html", 'icon':"fa-gear", 'label':_0x4f307b("nav.settings")
  }], _0x5680ca=Array.prototype['slice'].call(_0x518133.children);
  _0x5680ca.length===_0x2aa9a2.length&&_0x2aa9a2.every((_0x3dbec8, _0x539f10)=> {
    const _0x33fbcc=_0x5680ca[_0x539f10]; return _0x33fbcc&&'A'===_0x33fbcc.tagName&&_0x33fbcc.getAttribute('data-nav-key')===_0x3dbec8.key;
  })?_0x2aa9a2.forEach((_0x2619d1, _0x353f42)=> {
    const _0x99a8c3=_0x5680ca[_0x353f42]; _0x99a8c3.classList["toggle"]('active', _0x2619d1.key===_0x94821), _0x99a8c3.classList["toggle"]("center-add", Boolean(_0x2619d1.center)), _0x99a8c3.getAttribute("href")!==_0x2619d1.href&&_0x99a8c3.setAttribute("href", _0x2619d1.href); const _0x2e4eb9=_0x99a8c3.querySelector("span"); _0x2e4eb9&&_0x2e4eb9.textContent!==_0x2619d1.label&&(_0x2e4eb9.textContent=_0x2619d1.label);
  }):_0x518133.innerHTML=_0x2aa9a2.map(_0x474ff2=>'<a\x20data-nav-key=\x22'+_0x474ff2.key+"\" class=\"bn-item "+(_0x474ff2.key===_0x94821?"active":'')+'\x20'+(_0x474ff2.center?"center-add":'')+"\" href=\""+_0x474ff2.href+'\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<i\x20class=\x22fa-solid\x20'+_0x474ff2.icon+"\"></i><span data-ui-copy-protected>"+_0x474ff2.label+"</span>\n      </a>").join('');
}
function ensureBottomNav(_0x4ba299) {
  const _0x2a82d0=(location.pathname||'').split('/').pop();
  if(!document.body||"login.html"===_0x2a82d0||'index.html'===_0x2a82d0)return;
  let _0x50b04d=document.getElementById('bottomNav');
  _0x50b04d||(_0x50b04d=document.createElement('nav'), _0x50b04d.id="bottomNav", _0x50b04d.className="bottom-nav", document.body["appendChild"](_0x50b04d)), renderBottomNav(_0x4ba299);
}
window.ensureBottomNav=ensureBottomNav;
const initialNavKey=activeNavKeyForPath(location.pathname);
function activeNavKeyForPath(_0x3cc249) {
  const _0x145e08=(_0x3cc249||'').split('/').pop();
  return "dashboard.html"===_0x145e08||''===_0x145e08?"home":"customers.html"===_0x145e08||"customer.html"===_0x145e08||'payment.html'===_0x145e08?'customers':"trade.html"===_0x145e08?"trade":"reports.html"===_0x145e08?"reports":"settings.html"===_0x145e08||"settings-devices.html"===_0x145e08?"settings":'new-debt.html'===_0x145e08?"add":"finance.html"===_0x145e08?"finance":'notifications.html'===_0x145e08?"home":null;
}
function restoreBottomNavAfterLifecycle() {
  const _0x1d7bd9=activeNavKeyForPath(location.pathname);
  _0x1d7bd9&&ensureBottomNav(_0x1d7bd9);
}
initialNavKey&&ensureBottomNav(initialNavKey), window.addEventListener("debtix:languagechange", ()=> {
  const _0x3dbd2d=activeNavKeyForPath(location.pathname); _0x3dbd2d&&ensureBottomNav(_0x3dbd2d);
}), window.rememberCurrentRoute=rememberCurrentRoute, window.restoreBottomNavAfterLifecycle=restoreBottomNavAfterLifecycle, window.addEventListener('pageshow', restoreBottomNavAfterLifecycle), window.addEventListener("visibilitychange", ()=> {
  'visible'===document.visibilityState&&restoreBottomNavAfterLifecycle();
});
const RESTORATION_STATUS_ID='debtixRestorationStatus', POST_LOGIN_NOTICE_DURATION_MS=2500;
let restorationUi= {
  'active':false, 'welcomePending':false, 'welcomeShown':false, 'realLoginEligible':false, 'completionPending':false
};
function consumeWelcomeKind() {
  try {
    const _0x566ea4=window.sessionStorage["getItem"]("debtixWelcomeKind");
    return window.sessionStorage["removeItem"]("debtixWelcomeKind"), "new"===_0x566ea4?"new":"existing";
  }
  catch(_0x1d1664) {
    return'existing';
  }
}
function restorationCopy(_0x15caaf="existing") {
  return window.I18N&&'en'===window.I18N['lang']? {
    'welcome':"new"===_0x15caaf?'Welcome\x20😊':"Welcome back ☺️", 'welcomeBody':'', 'restoring':'🔄\x20Restoring\x20your\x20data.\x20This\x20may\x20take\x20a\x20minute\x20or\x20two,\x20please\x20wait..', 'success':"Your data has been restored successfully", 'failed':"We couldn't restore your data. Please try again."
  }
  : {
    'welcome':"new"===_0x15caaf?"أهلاً وسهلاً بك 😊":'مرحباً\x20بعودتك\x20☺️', 'welcomeBody':'', 'restoring':"🔄 جاري استعادة بياناتك، قد تستغرق العملية دقيقة أو دقيقتين، يرجى الانتظار..", 'success':"تمت استعادة بياناتك بنجاح", 'failed':"تعذرت استعادة بياناتك، يرجى المحاولة مرة أخرى."
  };
}
function ensureRestorationStatusStyle() {
  if(document.getElementById("debtixRestorationStatusStyle"))return;
  const _0x3f8c4f=document.createElement("style");
  _0x3f8c4f.id="debtixRestorationStatusStyle", _0x3f8c4f.textContent="\n    #debtixRestorationStatus {\n      position:fixed; inset:0; z-index:1000; display:flex;\n      align-items:center; justify-content:center; padding:24px;\n      background:rgba(7,28,64,.92); color:#fff; text-align:center;\n }\n    #debtixRestorationStatus .drs-card {\n      width:min(100%,420px); padding:28px 22px; border-radius:22px;\n      background:linear-gradient(135deg,#0B2A5B,#071c40);\n      box-shadow:0 18px 50px rgba(0,0,0,.28);\n }\n    #debtixRestorationStatus .drs-title { margin:0 0 14px; font-size:1.2rem; font-weight:800; }\n    #debtixRestorationStatus .drs-body { margin:0; line-height:1.8; font-size:.95rem; }\n    #debtixRestorationStatus .drs-spinner {\n      width:30px; height:30px; margin:0 auto 18px; border-radius:50%;\n      border:3px solid rgba(255,255,255,.25); border-top-color:#8EF0B2;\n      animation:debtixRestorationSpin 1s linear infinite;\n }\n    @keyframes debtixRestorationSpin { to { transform:rotate(360deg); } }\n  ", document.head["appendChild"](_0x3f8c4f);
}
function showRestorationStatus(_0x294eb9, _0x5a8d04, _0x4bdd1b=true) {
  if(!document.body)return;
  ensureRestorationStatusStyle();
  let _0xe6d662=document.getElementById(RESTORATION_STATUS_ID);
  _0xe6d662||(_0xe6d662=document.createElement("div"), _0xe6d662.id=RESTORATION_STATUS_ID, _0xe6d662.setAttribute("role", 'status'), _0xe6d662.setAttribute("aria-live", "polite"), document.body["appendChild"](_0xe6d662)), _0xe6d662.innerHTML='<div\x20class=\x22drs-card\x22><div\x20class=\x22drs-spinner\x22\x20aria-hidden=\x22true\x22></div><h1\x20class=\x22drs-title\x22></h1><p\x20class=\x22drs-body\x22></p></div>', _0xe6d662.querySelector(".drs-spinner").hidden=!_0x4bdd1b, _0xe6d662.querySelector(".drs-title").textContent=_0x294eb9, _0xe6d662.querySelector(".drs-body").textContent=_0x5a8d04, _0xe6d662.hidden=false;
}
function hideRestorationStatus() {
  document.getElementById(RESTORATION_STATUS_ID)?.['remove'](), document.getElementById("debtixRestorationStatusStyle")?.["remove"]();
}
function closeRestorationSwal() {
  window.Swal&&Swal.isVisible&&Swal.isVisible()&&Swal.close();
}
function showPostLoginWelcome(_0x3203ca=2500, _0x39dd9f=null) {
  const _0x9b4836=restorationCopy("new"===_0x39dd9f?"new":consumeWelcomeKind());
  if(restorationUi.welcomePending)return;
  const _0x4c0f7e=Math.max(0, Number(_0x3203ca)||0);
  if(_0x4c0f7e<=0)return;
  restorationUi.welcomePending=true, restorationUi.welcomeShown=true;
  const _0x46c304=()=> {
    restorationUi.welcomePending=false, restorationUi.active||restorationUi.completionPending||"restoring"===nativeRestorationState()?restorationUi.completionPending?showRestorationSuccess():(restorationUi.active||nativeRestorationState(), hideRestorationStatus()):hideRestorationStatus();
  };
  if(!window.Swal)return showRestorationStatus(_0x9b4836.welcome, _0x9b4836.welcomeBody, false), void setTimeout(_0x46c304, _0x4c0f7e);
  Swal.fire({
    'icon':"success", 'title':_0x9b4836.welcome, 'text':_0x9b4836.welcomeBody, 'toast':true, 'position':'top', 'timer':_0x4c0f7e, 'showConfirmButton':false, 'showCloseButton':false, 'customClass': {
      'popup':"debtix-inline-toast"
    }, 'background':'var(--card)', 'color':"var(--text)", 'allowOutsideClick':false, 'allowEscapeKey':false
  }).then(_0x46c304);
}
function scheduleDebtixNewUserWelcomeRetry(_0x131d24) {
  const _0x4b8d41=window.__debtixWelcomeRetryAttempts||(window.__debtixWelcomeRetryAttempts= {
  }), _0xbeda74=_0x4b8d41[_0x131d24]||0;
  _0xbeda74>=10||(_0x4b8d41[_0x131d24]=_0xbeda74+1, setTimeout(()=> {
    const _0x209b3f=window.fbAuth, _0x5236be=_0x209b3f&&_0x209b3f.currentUser; _0x5236be&&_0x5236be.uid===_0x131d24&&"function"==typeof window.consumeDebtixNewUserWelcome&&window.consumeDebtixNewUserWelcome(_0x5236be);
  }, 1200));
}
function queueDebtixNewUserWelcome(_0x1c5666) {
  const _0x5d1a3f=String(_0x1c5666||'').trim();
  if(!_0x5d1a3f)return false;
  try {
    const _0x4bafd7=window.Android;
    if(_0x4bafd7&&"function"==typeof _0x4bafd7.queueNewUserWelcome&&_0x4bafd7.queueNewUserWelcome(_0x5d1a3f))return true;
  }
  catch(_0x4ab145) {
  }
  const _0x11da0c="debtixPendingNewUserWelcome:"+_0x5d1a3f;
  try {
    return window.localStorage['setItem'](_0x11da0c, '1'), true;
  }
  catch(_0x42bda2) {
    try {
      return window.sessionStorage["setItem"](_0x11da0c, '1'), true;
    }
    catch(_0xe162dd) {
      return false;
    }
  }
}
async function consumeDebtixNewUserWelcome(_0x2d404e) {
  let _0x569d66=_0x2d404e;
  const _0x2eb3b7=String(_0x569d66&&_0x569d66.uid||'').trim();
  if(!_0x2eb3b7)return false;
  if(_0x569d66&&true!==_0x569d66.emailVerified&&(_0x569d66.providerData||[]).some(_0x392be6=>_0x392be6&&"password"===_0x392be6.providerId)) {
    try {
      if("function"!=typeof _0x569d66.reload)return scheduleDebtixNewUserWelcomeRetry(_0x2eb3b7), false;
      await _0x569d66.reload();
    }
    catch(_0x27d1ac) {
      return scheduleDebtixNewUserWelcomeRetry(_0x2eb3b7), false;
    }
    const _0x8b3161=window.fbAuth&&window.fbAuth["currentUser"];
    if(_0x8b3161&&_0x8b3161.uid===_0x2eb3b7&&(_0x569d66=_0x8b3161), true!==_0x569d66.emailVerified)return scheduleDebtixNewUserWelcomeRetry(_0x2eb3b7), false;
  }
  if(restorationUi.welcomePending)return scheduleDebtixNewUserWelcomeRetry(_0x2eb3b7), false;
  try {
    if(window.Swal&&"function"==typeof Swal.isVisible&&Swal.isVisible()) {
      const _0x599386="function"==typeof Swal.getPopup?Swal.getPopup():null;
      if(_0x599386&&!_0x599386.classList["contains"]('swal2-toast'))return scheduleDebtixNewUserWelcomeRetry(_0x2eb3b7), false;
    }
  }
  catch(_0x5d231f) {
  }
  const _0x4a8e03='debtixPendingNewUserWelcome:'+_0x2eb3b7;
  let _0x1a12f4=false;
  try {
    const _0x175ccb=window.Android;
    _0x1a12f4=!(!_0x175ccb||"function"!=typeof _0x175ccb.consumeNewUserWelcome||!_0x175ccb.consumeNewUserWelcome(_0x2eb3b7));
  }
  catch(_0x3f9177) {
  }
  if(!_0x1a12f4)try {
    _0x1a12f4='1'===window.localStorage["getItem"](_0x4a8e03);
  }
  catch(_0x33c4c0) {
  }
  if(!_0x1a12f4)try {
    _0x1a12f4='1'===window.sessionStorage['getItem'](_0x4a8e03);
  }
  catch(_0x491795) {
  }
  if(!_0x1a12f4)return false;
  try {
    showPostLoginWelcome(2500, "new");
  }
  catch(_0x2d168c) {
    return scheduleDebtixNewUserWelcomeRetry(_0x2eb3b7), false;
  }
  try {
    window.localStorage["removeItem"](_0x4a8e03);
  }
  catch(_0x4f2f86) {
  }
  try {
    window.sessionStorage['removeItem'](_0x4a8e03);
  }
  catch(_0x33769d) {
  }
  try {
    window.sessionStorage["removeItem"]("debtixWelcomeKind");
  }
  catch(_0xe0da25) {
  }
  try {
    delete window.__debtixWelcomeRetryAttempts[_0x2eb3b7];
  }
  catch(_0x79d4af) {
  }
  return restorationUi.realLoginEligible=true, true;
}
function markRealLoginSuccess() {
  try {
    return!(!window.Android||'function'!=typeof window.Android["markRealLoginSuccess"]||!window.Android["markRealLoginSuccess"]());
  }
  catch(_0x59c641) {
    return false;
  }
}
function consumeRealLoginSuccess() {
  try {
    if(!window.Android||"function"!=typeof window.Android["consumeRealLoginSuccess"])return false;
    const _0x35dd76=!!window.Android['consumeRealLoginSuccess']();
    return _0x35dd76&&(restorationUi.realLoginEligible=true, showPostLoginWelcome(), syncRestorationStatusFromNative()), _0x35dd76;
  }
  catch(_0x152f31) {
    return false;
  }
}
function showRestorationInProgress() {
  restorationUi.realLoginEligible&&!restorationUi.welcomeShown&&showPostLoginWelcome();
}
function showRestorationSuccess() {
  restorationUi.active=false, restorationUi.welcomePending=false, restorationUi.completionPending=false, hideRestorationStatus(), closeRestorationSwal();
  const _0x151471=restorationCopy();
  window.Swal?Swal.fire({
    'icon':'success', 'title':_0x151471.success, 'toast':true, 'position':"top", 'timer':2200, 'showConfirmButton':false, 'showCloseButton':false, 'customClass': {
      'popup':'debtix-inline-toast'
    }, 'background':"var(--card)", 'color':"var(--text)"
  }):toast('success', _0x151471.success);
}
function nativeRestorationState() {
  try {
    return window.Android&&"function"==typeof window.Android['getRestorationState']?window.Android["getRestorationState"]():'idle';
  }
  catch(_0x4717b5) {
    return "idle";
  }
}
function syncRestorationStatusFromNative() {
  try {
    const _0x55536c=nativeRestorationState();
    if(!restorationUi.realLoginEligible)return;
    "restoring"===_0x55536c?(restorationUi.active=true, restorationUi.welcomePending||showRestorationInProgress()):'restoring'===_0x55536c||restorationUi.active||hideRestorationStatus();
  }
  catch(_0x4e6e81) {
    hideRestorationStatus();
  }
}
function openDebtixQrAccess() {
  try {
    if(window.Android&&"function"==typeof window.Android["openQrAccess"]&&window.Android['openQrAccess']())return true;
  }
  catch(_0xc6a3a5) {
  }
  return toast("error", window.I18N&&'en'===window.I18N["lang"]?'QR\x20access\x20is\x20not\x20available\x20on\x20this\x20device.':'ميزة\x20الوصول\x20عبر\x20QR\x20غير\x20متاحة\x20على\x20هذا\x20الجهاز.'), false;
}
window.queueDebtixNewUserWelcome=queueDebtixNewUserWelcome, window.consumeDebtixNewUserWelcome=consumeDebtixNewUserWelcome, window.onNativeRestorationStarted=function() {
  restorationUi.realLoginEligible&&(restorationUi.active=true, restorationUi.completionPending=false, restorationUi.welcomePending||showRestorationInProgress());
}, window.onNativeRestorationCompleted=function() {
  restorationUi.realLoginEligible&&restorationUi.active&&(restorationUi.welcomePending?restorationUi.completionPending=true:showRestorationSuccess());
}, window.onNativeRestorationFailed=function() {
  if(!restorationUi.active&&!restorationUi.welcomePending)return;
  restorationUi.active=false, restorationUi.welcomePending=false, restorationUi.completionPending=false, hideRestorationStatus(), closeRestorationSwal();
  const _0x34250f=restorationCopy();
  window.Swal?Swal.fire({
    'icon':"error", 'title':_0x34250f.failed, 'toast':true, 'position':"top", 'timer':3200, 'showConfirmButton':false, 'showCloseButton':false, 'customClass': {
      'popup':"debtix-inline-toast"
    }, 'background':"var(--card)", 'color':"var(--text)"
  }):toast("error", _0x34250f.failed);
}, window.openDebtixQrAccess=openDebtixQrAccess, window.markRealLoginSuccess=markRealLoginSuccess, window.consumeRealLoginSuccess=consumeRealLoginSuccess, window.syncRestorationStatusFromNative=syncRestorationStatusFromNative, window.showPostLoginWelcome=showPostLoginWelcome, window.DB=DB, window.Auth=Auth, window.Utils= {
  'fmtMoney':fmtMoney, 'todayISO':todayISO, 'nowTime':nowTime, 'timeAgo':timeAgo, 'uid':uid, 'initialLetter':initialLetter, 'avatarColorFor':avatarColorFor, 'qs':qs, 'qsa':qsa, 'getParam':getParam, 'toast':toast, 'confirmDialog':confirmDialog, 'applyTheme':applyTheme, 'renderBottomNav':renderBottomNav, 'fileToDataUrl':fileToDataUrl, 'safeFileName':safeFileName, 'debounce':debounce, 'escapeHtml':escapeHtml
}, window.addEventListener('diouni:remote-update', function(_0x218482) {
  if(_0x218482&&_0x218482.persisted)try {
    "function"==typeof window.refreshCurrentPageData&&window.refreshCurrentPageData();
  }
  catch(_0x2a5a5d) {
    console.warn('تعذر\x20تحديث\x20الواجهة\x20تلقائياً\x20بعد\x20استلام\x20مزامنة', _0x2a5a5d);
  }
}), document.addEventListener("DOMContentLoaded", ()=> {
  rememberCurrentRoute(), syncRestorationStatusFromNative(), normalizeWesternDigits(document); let _0x21725f=0; const _0x5073ea=new MutationObserver(_0x24e9f8=> {
    clearTimeout(_0x21725f), _0x21725f=setTimeout(()=> {
      const _0x3507ba=new Set(); _0x24e9f8.forEach(_0x311367=> {
        "characterData"===_0x311367.type?_0x3507ba.add(_0x311367.target):_0x311367.addedNodes?.['forEach'](_0x53ae12=> {
          _0x53ae12.nodeType!==Node.ELEMENT_NODE&&_0x53ae12.nodeType!==Node.TEXT_NODE||_0x3507ba.add(_0x53ae12);
        });
      }), _0x3507ba.forEach(_0x14f199=>normalizeWesternDigits(_0x14f199));
    }, 80);
  }); document.body&&_0x5073ea.observe(document.body, {
    'childList':true, 'characterData':true, 'subtree':true
  });
}), (function() {
  const _0x38d027=['input', "textarea", "select", "[contenteditable=\"true\"]", '[data-allow-copy]', '[data-copy-amount]', ".hc-amount", ".lc-amount", ".tl-amount", ".item-line-total", ".it-value", '.row-amount', '.finance-summary\x20.amount', ".finance-balance", '.inv-total-box', "#heroTotal", '#stToday', '#stRemain', "#sum-balance-card", "#sum-income", "#sum-expense", "#sum-saving", "#month-income", "#month-expense", "#month-saving"].join(',\x20'), _0x29fc0d=_0x57ada8=> {
    const _0x1cd96f=(_0x31200f=_0x57ada8)?_0x31200f.nodeType===Node.ELEMENT_NODE?_0x31200f:_0x31200f.parentElement:null; var _0x31200f; return Boolean(_0x1cd96f&&_0x1cd96f.closest(_0x38d027));
  }, _0x21f4b3=()=> {
    Boolean(window.IS_ANDROID_APP||window.Android)&&(document.documentElement["classList"].add("android-ui-copy-guard"), document.addEventListener('selectstart', _0x4c7e5e=> {
      _0x29fc0d(_0x4c7e5e.target)||_0x4c7e5e.preventDefault();
    }, true), document.addEventListener("contextmenu", _0x337da4=> {
      _0x29fc0d(_0x337da4.target)||_0x337da4.preventDefault();
    }, true), document.addEventListener("copy", _0xd27b31=> {
      const _0x218d13=window.getSelection(); var _0x1b2942; _0x218d13&&!_0x218d13.isCollapsed&&(_0x1b2942=_0x218d13, Boolean(_0x1b2942&&!_0x1b2942.isCollapsed&&_0x29fc0d(_0x1b2942.anchorNode)&&_0x29fc0d(_0x1b2942.focusNode))||_0xd27b31.preventDefault());
    }, true), document.addEventListener("cut", _0x419e45=> {
      _0x29fc0d(_0x419e45.target)||_0x419e45.preventDefault();
    }, true));
  }; "loading"===document.readyState?document.addEventListener('DOMContentLoaded', _0x21f4b3, {
    'once':true
  }):_0x21f4b3();
}
()), 'serviceWorker'in navigator&&window.addEventListener("load", ()=> {
  navigator.serviceWorker["register"]('service-worker.js')["catch"](()=> {
  });
}), (function() {
  if(window.__debtixSubmitGuardInstalled)return; window.__debtixSubmitGuardInstalled=true; let _0x1fab93=0; document.addEventListener("submit", ()=> {
    _0x1fab93=Date.now()+1500;
  }, true); const _0x48bb00=_0x3fb583=> {
    if(Date.now()>_0x1fab93)return; _0x1fab93=0; try {
      console.error("[submit-guard]", _0x3fb583);
    }
    catch(_0xe95d1d) {
    }
    const _0xb9e6dc=_0x3fb583&&(_0x3fb583.message||_0x3fb583.reason||String(_0x3fb583))||''; "function"==typeof toast&&toast("error", "تعذر حفظ العملية"+(_0xb9e6dc?':\x20'+String(_0xb9e6dc).slice(0, 120):''));
  }; window.addEventListener("error", _0x2f86b8=>_0x48bb00(_0x2f86b8.error||_0x2f86b8.message)), window.addEventListener("unhandledrejection", _0x4d3143=>_0x48bb00(_0x4d3143.reason));
}
());
