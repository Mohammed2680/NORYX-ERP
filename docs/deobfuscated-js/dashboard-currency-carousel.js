!(function() {
  'use strict'; const _0xfaca01=["YER", 'SAR', 'USD']; let _0x491fa2=Object.create(null), _0xe7d1df=[], _0x46ac13=''; const _0x3cfb05=_0x4aa268=>document.getElementById(_0x4aa268), _0x1ee60a=()=>'en'===window.I18N?.['lang']||'en'===document.documentElement['lang']; function _0x1549a6(_0x1f7c8e, _0x56b1f1) {
    return Object.keys(_0x1f7c8e|| {
    }).filter(_0x24f22a=>Number(_0x1f7c8e[_0x24f22a])>0.000001).sort(function(_0x210778) {
      const _0x50ab64=new Map(); return(_0x210778||[]).slice().sort((_0x440eb8, _0xd6452a)=> {
        const _0x15bcf5=String(_0x440eb8.date||'')+'\x20'+String(_0x440eb8.time||''), _0x157526=String(_0xd6452a.date||'')+'\x20'+String(_0xd6452a.time||''); return _0x15bcf5.localeCompare(_0x157526)||(Number(_0x440eb8.id)||0)-(Number(_0xd6452a.id)||0);
      }).forEach((_0x547b18, _0x42ff95)=> {
        const _0x3f98d1=effectiveCurrencyCode(_0x547b18.currencyCode); _0x50ab64.has(_0x3f98d1)||_0x50ab64["set"](_0x3f98d1, _0x42ff95);
      }), (_0x3a934e, _0x50c5ba)=> {
        const _0x1dab41=_0xfaca01.indexOf(_0x3a934e), _0x5cfd06=_0xfaca01.indexOf(_0x50c5ba); return-1!==_0x1dab41||-1!==_0x5cfd06?(-1===_0x1dab41?99:_0x1dab41)-(-1===_0x5cfd06?99:_0x5cfd06):(_0x50ab64["get"](_0x3a934e)??Number.MAX_SAFE_INTEGER)-(_0x50ab64["get"](_0x50c5ba)??Number.MAX_SAFE_INTEGER)||_0x3a934e.localeCompare(_0x50c5ba);
      };
    }
    (_0x56b1f1)).map(_0x46ed92=>({
      'code':_0x46ed92, 'amount':Number(_0x1f7c8e[_0x46ed92])
    }));
  }
  function _0x3ed789(_0x40b6dc, _0x617b16, _0x41aa1b, _0x5c3464) {
    if(!_0x617b16.length)return; _0x40b6dc=Math.max(0, Math.min(_0x40b6dc, _0x617b16.length-1)), _0x46ac13=_0x617b16[_0x40b6dc].code; const _0x1fc80d=_0x3cfb05("currencyCarouselName"); _0x1fc80d&&(_0x1fc80d.textContent=currencyDisplayName(getCurrencyMeta(_0x46ac13))), _0x41aa1b.style['transform']="translate3d("+100*-_0x40b6dc+"%,0,0)", _0x41aa1b.setAttribute("aria-label", (_0x1ee60a()?"Currency ":"العملة ")+(_0x40b6dc+1)+(_0x1ee60a()?" of ":" من ")+_0x617b16.length), _0x5c3464.querySelectorAll('.currency-carousel-dot').forEach((_0x6da0aa, _0xe9f10)=> {
      _0x6da0aa.setAttribute('aria-current', _0xe9f10===_0x40b6dc?'true':"false"), _0x6da0aa.setAttribute("aria-label", (_0x1ee60a()?"Show ":"عرض ")+currencyDisplayName(getCurrencyMeta(_0x617b16[_0xe9f10].code)));
    }); const _0x3d7ee5=_0x3cfb05("currencyCarouselCount"); _0x3d7ee5&&(_0x3d7ee5.textContent=_0x40b6dc+1+" / "+_0x617b16.length), function(_0x1d585a) {
      try {
        localStorage.setItem("debtix_dashboard_last_currency", _0x1d585a);
      }
      catch(_0x5737cd) {
      }
    }
    (_0x46ac13);
  }
  function _0x7afb46(_0x114a3e, _0xe4631a) {
    _0x491fa2=_0x114a3e||Object.create(null), _0xe7d1df=_0xe4631a||[]; const _0x31bfb5=_0x3cfb05("currencyCarouselTrack"), _0x565584=_0x3cfb05('currencyCarouselDots'); if(!_0x31bfb5||!_0x565584)return; _0x13e227(); const _0x256833=_0x1549a6(_0x491fa2, _0xe7d1df); if(!_0x256833.length)return _0x46ac13='', void function(_0x94452f, _0xfb436c) {
      _0x94452f.style["transform"]="translate3d(0,0,0)", _0x94452f.innerHTML="<div class=\"currency-carousel-slide\"><div class=\"currency-carousel-empty\">"+(_0x1ee60a()?"No outstanding debts":'لا\x20توجد\x20ديون\x20مستحقة')+'</div></div>', _0xfb436c.innerHTML=''; const _0x523786=_0x3cfb05("currencyCarouselName"); _0x523786&&(_0x523786.textContent=''); const _0x1250d8=_0x3cfb05("currencyCarouselCount"); _0x1250d8&&(_0x1250d8.textContent='');
    }
    (_0x31bfb5, _0x565584); const _0x460c10=(function() {
      try {
        return localStorage.getItem("debtix_dashboard_last_currency")||'';
      }
      catch(_0x26f41c) {
        return'';
      }
    }
    ()); let _0x1dcc58=_0x256833.findIndex(_0x274a45=>_0x274a45.code===(_0x46ac13||_0x460c10)); _0x1dcc58<0&&(_0x1dcc58=_0x256833.findIndex(_0x1891d9=>"YER"===_0x1891d9.code)), _0x1dcc58<0&&(_0x1dcc58=0), _0x31bfb5.innerHTML=_0x256833.map(_0x124f0b=> {
      const _0x4d4a79=getCurrencyMeta(_0x124f0b.code); return'<div\x20class=\x22currency-carousel-slide\x22\x20role=\x22group\x22\x20aria-roledescription=\x22slide\x22\x20aria-label=\x22'+escapeHtml(currencyDisplayName(_0x4d4a79))+"\"><div class=\"hc-amount\">"+escapeHtml(formatCurrencyAmount(_0x124f0b.amount, _0x124f0b.code))+"</div><span class=\"currency-code\">"+escapeHtml(_0x124f0b.code)+'</span></div>';
    }).join(''), _0x565584.innerHTML=_0x256833.length>1?_0x256833.map((_0x38ea53, _0x61dda5)=>"<button class=\"currency-carousel-dot\" type=\"button\" data-index=\""+_0x61dda5+"\" aria-current=\"false\" aria-label=\""+escapeHtml((_0x1ee60a()?'Show\x20':"عرض ")+currencyDisplayName(getCurrencyMeta(_0x38ea53.code)))+"\"></button>").join(''):'', _0x565584.querySelectorAll(".currency-carousel-dot").forEach(_0x230016=>_0x230016.addEventListener("click", _0x2b832e=> {
      _0x2b832e.stopPropagation(), _0x3ed789(Number(_0x230016.dataset["index"]), _0x256833, _0x31bfb5, _0x565584);
    })), _0x3ed789(_0x1dcc58, _0x256833, _0x31bfb5, _0x565584);
  }
  function _0x13e227() {
    const _0x48322a=_0x3cfb05('currencyCarouselViewport'); _0x48322a&&window.NoryxCurrencyCarouselGesture?.["bind"](_0x48322a, {
      'getCount':()=>_0x1549a6(_0x491fa2, _0xe7d1df).length, 'cycleOnTap':false, 'onStep':_0x1369d3=>function(_0x3d5efa) {
        const _0x58d265=_0x1549a6(_0x491fa2, _0xe7d1df); if(_0x58d265.length<2)return; _0x3ed789((Math.max(0, _0x58d265.findIndex(_0x191054=>_0x191054.code===_0x46ac13))+_0x3d5efa+_0x58d265.length)%_0x58d265.length, _0x58d265, _0x3cfb05('currencyCarouselTrack'), _0x3cfb05("currencyCarouselDots"));
      }
      (_0x1369d3)
    });
  }
  document.addEventListener('DOMContentLoaded', ()=> {
    _0x13e227(), window.addEventListener("debtix:languagechange", ()=>_0x7afb46(_0x491fa2, _0xe7d1df));
  }), window.renderCurrencyCarousel=_0x7afb46;
}
());
