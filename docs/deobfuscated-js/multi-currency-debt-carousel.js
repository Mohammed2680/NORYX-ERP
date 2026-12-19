!(function() {
  'use strict'; const _0x2112c6=['YER', 'SAR', "USD"], _0x963e44=new WeakMap(), _0x48a201=new WeakMap(); function _0x5e2b35() {
    return'en'===window.I18N?.["lang"]||'en'===document.documentElement['lang'];
  }
  function _0x4b70c1(_0x1307d5) {
    return String(_0x1307d5??'').replace(/[&<>"']/g, _0x2cad1a=>({
      '&':"&amp;", '<':"&lt;", '>':"&gt;", '\x22':"&quot;", '\x27':"&#039;"
    }
    [_0x2cad1a]));
  }
  function _0x69009(_0x31a30d) {
    const _0x5218e2=Number(_0x31a30d?.["modifiedAt"]||0); if(Number.isFinite(_0x5218e2)&&_0x5218e2>0)return _0x5218e2; const _0x52c1d4=Date.parse(String(_0x31a30d?.['date']||'')+'T'+String(_0x31a30d?.["time"]||"00:00")); return Number.isFinite(_0x52c1d4)?_0x52c1d4:Number(_0x31a30d?.['id'])||0;
  }
  function _0x3bd59f(_0x56f675, _0xa6f7a5) {
    const _0x2ba231=function(_0x55d76f, _0x1de575) {
      const _0x44ce3f=Object.create(null); return(_0x55d76f||[]).forEach(_0x2c777d=> {
        if(!_0x2c777d||'object'!=typeof _0x2c777d)return; const _0x34b44c="finance"===_0x1de575; if(_0x34b44c?!["income", 'expense', "saving"].includes(_0x2c777d.type):"debt"!==_0x2c777d.type&&"payment"!==_0x2c777d.type)return; const _0x1fc464=effectiveCurrencyCode(_0x2c777d.currencyCode), _0xb57b09=Number(_0x2c777d.amount||0)||0, _0x36f267=_0x34b44c?"income"===_0x2c777d.type?_0xb57b09:-_0xb57b09:"debt"===_0x2c777d.type?_0xb57b09-(Number(_0x2c777d.discount||0)||0):-_0xb57b09; _0x44ce3f[_0x1fc464]=(_0x44ce3f[_0x1fc464]||0)+_0x36f267;
      }), _0x44ce3f;
    }
    (_0x56f675, _0xa6f7a5), _0x2ccc89=Object.keys(_0x2ba231).filter(_0x483335=>"finance"===_0xa6f7a5?Math.abs(_0x2ba231[_0x483335])>0.000001:_0x2ba231[_0x483335]>0.000001); return "finance"!==_0xa6f7a5||_0x2ccc89.length||Object.keys(_0x2ba231).forEach(_0x59d0a7=>_0x2ccc89.push(_0x59d0a7)), _0x2ccc89.sort(function(_0x19f083, _0x26a8f7) {
      const _0x18de81=new Map(); return(_0x19f083||[]).filter(_0x38cfed=>_0x38cfed&&("finance"===_0x26a8f7?["income", 'expense', "saving"].includes(_0x38cfed.type):"debt"===_0x38cfed.type||"payment"===_0x38cfed.type)).slice().sort((_0x5cf8f4, _0x2b35d2)=>_0x69009(_0x5cf8f4)-_0x69009(_0x2b35d2)||(Number(_0x5cf8f4.id)||0)-(Number(_0x2b35d2.id)||0)).forEach((_0x3b8ffa, _0x3347dc)=> {
        const _0x55df0a=effectiveCurrencyCode(_0x3b8ffa.currencyCode); _0x18de81.has(_0x55df0a)||_0x18de81["set"](_0x55df0a, _0x3347dc);
      }), (_0x4d4399, _0x3b67c2)=> {
        const _0x287760=_0x2112c6.indexOf(_0x4d4399), _0x51668c=_0x2112c6.indexOf(_0x3b67c2); return-1!==_0x287760||-1!==_0x51668c?(-1===_0x287760?99:_0x287760)-(-1===_0x51668c?99:_0x51668c):(_0x18de81["get"](_0x4d4399)??Number.MAX_SAFE_INTEGER)-(_0x18de81["get"](_0x3b67c2)??Number.MAX_SAFE_INTEGER)||_0x4d4399.localeCompare(_0x3b67c2);
      };
    }
    (_0x56f675, _0xa6f7a5)).map(_0x11e2aa=>({
      'code':_0x11e2aa, 'amount':_0x2ba231[_0x11e2aa]
    }));
  }
  function _0x2e0207(_0x234934) {
    return _0x234934?.["dataset"].carouselVariant||"customers";
  }
  function _0x5e67ca(_0x1145ff) {
    const _0x41ff8d=_0x2e0207(_0x1145ff); return _0x1145ff.querySelector("customer"===_0x41ff8d?"#totalDebt":"finance"===_0x41ff8d?"#sum-balance":'#heroTotal');
  }
  function _0x92c3d0(_0x1bccbb, _0x1d7660, _0x1527c1) {
    if(!_0x1527c1.length)return; const _0x32f8fd=_0x5e67ca(_0x1bccbb), _0x1c6257=_0x32f8fd?.['querySelector']("[data-currency-track]"), _0x2b040d=_0x32f8fd?.["querySelector"]("[data-currency-dots]"); if(!_0x1c6257||!_0x2b040d)return; _0x1d7660=Math.max(0, Math.min(_0x1d7660, _0x1527c1.length-1)), _0x963e44["set"](_0x1bccbb, _0x1d7660), _0x48a201["set"](_0x1bccbb, _0x1527c1[_0x1d7660].code), _0x1c6257.style["transform"]='translate3d('+100*-_0x1d7660+"%,0,0)"; const _0x35a451=_0x32f8fd.querySelector("[data-currency-count]"); _0x35a451&&(_0x35a451.textContent=_0x1527c1.length>1?_0x1d7660+1+" / "+_0x1527c1.length:''), _0x2b040d.querySelectorAll('.currency-carousel-dot').forEach((_0x105a2a, _0x598af6)=>_0x105a2a.setAttribute("aria-current", _0x598af6===_0x1d7660?"true":"false"));
  }
  function _0x5801e8(_0x6534f2, _0x2ab528) {
    if(!_0x6534f2)return; _0x6534f2.__debtTransactions=Array.isArray(_0x2ab528)?_0x2ab528:[]; const _0x27b9ca=function(_0x46c28c) {
      const _0x43dc7b=_0x5e67ca(_0x46c28c); if(!_0x43dc7b)return null; let _0x17f424=_0x43dc7b.querySelector("[data-currency-viewport]"); return _0x17f424||(_0x43dc7b.classList['add']("debt-currency-slot"), _0x43dc7b.innerHTML="<div class=\"currency-carousel-viewport\" data-currency-viewport role=\"region\" tabindex=\"0\" aria-roledescription=\"carousel\" aria-label=\"إجمالي الديون حسب العملة\"><div class=\"currency-carousel-track\" data-currency-track></div></div><div class=\"currency-carousel-footer\" data-currency-footer><div class=\"currency-carousel-dots\" data-currency-dots role=\"group\" aria-label=\"اختيار العملة\"></div><span class=\"currency-carousel-count\" data-currency-count></span></div>", _0x43dc7b.querySelector("[data-currency-viewport]"));
    }
    (_0x6534f2); if(!_0x27b9ca)return; const _0x38b8dd=_0x5e67ca(_0x6534f2), _0x12bdc3=_0x3bd59f(_0x6534f2.__debtTransactions, _0x2e0207(_0x6534f2)); if(!_0x12bdc3.length)return function(_0x11de43) {
      const _0x5f0ee2=_0x5e67ca(_0x11de43); if(!_0x5f0ee2)return; const _0x2d2d92=_0x5f0ee2.querySelector("[data-currency-track]"), _0x114f8d=_0x5f0ee2.querySelector("[data-currency-dots]"); _0x2d2d92&&(_0x2d2d92.innerHTML='<div\x20class=\x22currency-carousel-slide\x22><div\x20class=\x22debt-currency-empty\x22>'+(_0x5e2b35()?'No\x20outstanding\x20debts':"لا توجد ديون مستحقة")+'</div></div>'), _0x114f8d&&(_0x114f8d.innerHTML=''); const _0x16c05d=_0x5f0ee2.querySelector("[data-currency-count]"); _0x16c05d&&(_0x16c05d.textContent='');
    }
    (_0x6534f2); const _0x3f0588=_0x38b8dd.querySelector("[data-currency-track]"), _0x28e80d=_0x38b8dd.querySelector("[data-currency-dots]"); _0x3f0588.innerHTML=_0x12bdc3.map(_0x591f44=>"<div class=\"currency-carousel-slide\" role=\"group\" aria-roledescription=\"slide\" aria-label=\""+_0x4b70c1(currencyDisplayName(getCurrencyMeta(_0x591f44.code)))+"\"><div class=\"debt-currency-amount\">"+_0x4b70c1(formatCurrencyAmount(_0x591f44.amount, _0x591f44.code))+"</div><span class=\"debt-currency-code\">"+_0x4b70c1(_0x591f44.code)+"</span></div>").join(''), _0x28e80d.innerHTML=_0x12bdc3.length>1?_0x12bdc3.map((_0x4b71f0, _0x2e39d3)=>"<button class=\"currency-carousel-dot\" type=\"button\" data-index=\""+_0x2e39d3+'\x22\x20aria-current=\x22false\x22\x20aria-label=\x22'+_0x4b70c1((_0x5e2b35()?"Show ":"عرض ")+currencyDisplayName(getCurrencyMeta(_0x4b71f0.code)))+'\x22></button>').join(''):'', _0x28e80d.querySelectorAll(".currency-carousel-dot").forEach(_0x30dc63=>_0x30dc63.addEventListener('click', _0x289c19=> {
      _0x289c19.stopPropagation(); const _0xa50c9e=_0x3bd59f(_0x6534f2.__debtTransactions, _0x2e0207(_0x6534f2)); _0x92c3d0(_0x6534f2, Number(_0x30dc63.dataset["index"]), _0xa50c9e);
    })); let _0x3365a9=_0x12bdc3.findIndex(_0x134272=>_0x134272.code===_0x48a201['get'](_0x6534f2)); _0x3365a9<0&&(_0x3365a9=_0x12bdc3.findIndex(_0x41a31f=>"YER"===_0x41a31f.code)), _0x92c3d0(_0x6534f2, _0x3365a9<0?0:_0x3365a9, _0x12bdc3), window.NoryxCurrencyCarouselGesture?.['bind'](_0x27b9ca, {
      'getCount':()=>_0x3bd59f(_0x6534f2.__debtTransactions, _0x2e0207(_0x6534f2)).length, 'cycleOnTap':false, 'onStep':_0x1993ab=> {
        const _0x28edf=_0x3bd59f(_0x6534f2.__debtTransactions, _0x2e0207(_0x6534f2)); if(_0x28edf.length<2)return; let _0x2dfc19=_0x28edf.findIndex(_0x48225c=>_0x48225c.code===_0x48a201["get"](_0x6534f2)); _0x2dfc19<0&&(_0x2dfc19=_0x963e44['get'](_0x6534f2)||0), _0x92c3d0(_0x6534f2, (_0x2dfc19+_0x1993ab+_0x28edf.length)%_0x28edf.length, _0x28edf);
      }
    });
  }
  function _0x5f9599() {
    try {
      if(window.Android&&"function"==typeof Android.getAllTransactions) {
        const _0x199f3e=JSON.parse(Android.getAllTransactions()||'[]'); return Array.isArray(_0x199f3e)?_0x199f3e:[];
      }
    }
    catch(_0x336f54) {
    }
    return[];
  }
  window.renderDebtCurrencyCarousel=function(_0x2786b2, _0x4c5615) {
    _0x5801e8('string'==typeof _0x2786b2?document.getElementById(_0x2786b2):_0x2786b2, Array.isArray(_0x4c5615)?_0x4c5615:_0x5f9599());
  }, document.addEventListener("DOMContentLoaded", ()=> {
    document.querySelectorAll("[data-debt-currency-carousel]").forEach(_0x136d3f=> {
      ("customer"!==_0x136d3f.dataset["carouselVariant"]&&"finance"!==_0x136d3f.dataset["carouselVariant"]||Array.isArray(_0x136d3f.__debtTransactions))&&_0x5801e8(_0x136d3f, _0x136d3f.__debtTransactions||_0x5f9599());
    }), window.addEventListener("debtix:languagechange", ()=>document.querySelectorAll("[data-debt-currency-carousel]").forEach(_0x3f70af=>_0x5801e8(_0x3f70af, _0x3f70af.__debtTransactions||_0x5f9599())));
  });
}
());
