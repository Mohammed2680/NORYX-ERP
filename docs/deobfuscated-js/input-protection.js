!function(_0x3c8dcb, _0x924137) {
  'use strict';
  var _0x30a3bc=/(amount|price|qty|quantity|discount|balance|total|paid|payment|debt|percent|percentage|phone|mobile|tel|currency|number|invoice|count|subtotal|cost|rate|width|height|copies|المبلغ|السعر|الكمية|خصم|الرصيد|الإجمالي|المدفوع|الدين|النسبة|الهاتف|الجوال|رقم|عدد|التكلفة|العرض|الارتفاع|النسخ)/i, _0x100fe5=/(amount|price|qty|quantity|discount|balance|total|paid|payment|debt|percent|currency|subtotal|cost|rate|المبلغ|السعر|الكمية|خصم|الرصيد|الإجمالي|المدفوع|الدين|النسبة|التكلفة)/i;
  function _0x52cba6(_0x147f33) {
    return String(null==_0x147f33?'':_0x147f33).replace(/[٠-٩]/g, function(_0x25ac29) {
      return String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0x25ac29));
    }).replace(/[۰-۹]/g, function(_0x4440bf) {
      return String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0x4440bf));
    });
  }
  function _0x311cd3(_0x41f3fd) {
    var _0x17d9bc=_0x52cba6(_0x41f3fd).match(/^(\d{4})[-\/]?(\d{2})[-\/]?(\d{2})/);
    return _0x17d9bc?_0x17d9bc[1]+'/'+_0x17d9bc[2]+'/'+_0x17d9bc[3]:'';
  }
  function _0x45fd93(_0x26b0bd) {
    var _0x1b7bf3, _0x416f16, _0x29a979, _0x1af60f=_0x52cba6(_0x26b0bd).trim(), _0x2d9663=_0x1af60f.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/)||_0x1af60f.match(/^(\d{4})(\d{2})(\d{2})$/);
    if(_0x2d9663)_0x1b7bf3=Number(_0x2d9663[1]), _0x416f16=Number(_0x2d9663[2]), _0x29a979=Number(_0x2d9663[3]);
    else {
      if(!(_0x2d9663=_0x1af60f.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/)))return'';
      _0x29a979=Number(_0x2d9663[1]), _0x416f16=Number(_0x2d9663[2]), _0x1b7bf3=Number(_0x2d9663[3]);
    }
    var _0x4e8cc1=new Date(Date.UTC(_0x1b7bf3, _0x416f16-1, _0x29a979));
    return _0x4e8cc1.getUTCFullYear()!==_0x1b7bf3||_0x4e8cc1.getUTCMonth()!==_0x416f16-1||_0x4e8cc1.getUTCDate()!==_0x29a979?'':String(_0x1b7bf3).padStart(4, '0')+'-'+String(_0x416f16).padStart(2, '0')+'-'+String(_0x29a979).padStart(2, '0');
  }
  function _0x99b000(_0x46fa1d) {
    var _0x3a0477=_0x52cba6(_0x46fa1d).trim(), _0x487649=_0x3a0477.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/)||_0x3a0477.match(/^(\d{4})(\d{2})(\d{2})$/);
    if(_0x487649)return _0x487649[1]+'/'+String(_0x487649[2]).padStart(2, '0')+'/'+String(_0x487649[3]).padStart(2, '0');
    var _0x3ab3da=_0x3a0477.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
    if(_0x3ab3da)return _0x3ab3da[3]+'/'+String(_0x3ab3da[2]).padStart(2, '0')+'/'+String(_0x3ab3da[1]).padStart(2, '0');
    var _0x3925b6=_0x3a0477.replace(/[^0-9]/g, '').slice(0, 8);
    return _0x3925b6.length>4?_0x3925b6.slice(0, 4)+'/'+_0x3925b6.slice(4, 6)+(_0x3925b6.length>6?'/'+_0x3925b6.slice(6):''):_0x3925b6;
  }
  function _0x3782e0(_0x19ea0e) {
    if('SELECT'===_0x19ea0e.tagName)return'text';
    if((_0x42a0b7=_0x19ea0e)&&('1'===_0x42a0b7.dataset["debtixDate"]||/^(date|datetime-local)$/["test"](String(_0x42a0b7.getAttribute("type")||'').toLowerCase())))return "date";
    var _0x42a0b7, _0x33afd0=String(_0x19ea0e.getAttribute('data-debtix-input')||'').toLowerCase();
    if('text'===_0x33afd0)return "text";
    if("integer"===_0x33afd0||"decimal"===_0x33afd0||"phone"===_0x33afd0)return _0x33afd0;
    var _0xae555d=String(_0x19ea0e.getAttribute("type")||'').toLowerCase(), _0xba6ab8=String(_0x19ea0e.getAttribute("inputmode")||'').toLowerCase(), _0x3599c9=[_0x19ea0e.id, _0x19ea0e.name, _0x19ea0e.getAttribute('aria-label'), _0x19ea0e.getAttribute("placeholder"), _0x19ea0e.className].join('\x20');
    return "number"===_0xae555d||"tel"===_0xae555d||"numeric"===_0xba6ab8||"decimal"===_0xba6ab8||"tel"===_0xba6ab8||_0x30a3bc.test(_0x3599c9)?"tel"===_0xae555d||'tel'===_0xba6ab8||/phone|mobile|tel|الهاتف|الجوال/i["test"](_0x3599c9)?'phone':_0x100fe5.test(_0x3599c9)||"number"===_0xae555d||'decimal'===_0xba6ab8?"decimal":"integer":"text";
  }
  function _0x2abfda(_0x281c6f, _0x5da09f) {
    if("date"===_0x5da09f)return _0x99b000(_0x281c6f);
    if("text"===_0x5da09f)return _0x52cba6(_0x281c6f);
    var _0x118d36=_0x52cba6(_0x281c6f).replace(/٫/g, '.').replace(/\s+/g, '').replace(/[^0-9.]/g, '');
    if("decimal"!==_0x5da09f&&-1!==_0x118d36.indexOf('.')&&(_0x118d36=_0x118d36.split('.')[0]), 'decimal'===_0x5da09f) {
      var _0x1d1d17=_0x118d36.split('.');
      _0x118d36=_0x1d1d17.shift()+(_0x1d1d17.length?'.'+_0x1d1d17.join(''):'');
    }
    return _0x118d36;
  }
  function _0x9ff5ae(_0x173ff9) {
    var _0x481a48=_0x173ff9.dataset["debtixInputKind"]||_0x3782e0(_0x173ff9);
    if('date'===_0x481a48&&'date'===String(_0x173ff9.type).toLowerCase()) {
      var _0x3d9a68="ltr"===_0x173ff9.dataset["debtixDateDirection"]?'ltr':"rtl";
      return _0x173ff9.dir=_0x3d9a68, _0x173ff9.style["direction"]=_0x3d9a68, void(_0x173ff9.style['textAlign']="ltr"===_0x3d9a68?'left':'right');
    }
    if("text"!==_0x481a48)return _0x173ff9.dir="ltr", void(_0x173ff9.style["textAlign"]='left');
    var _0x59e4e1=(_0x924137.documentElement["lang"]||'ar').toLowerCase();
    _0x173ff9.dir=0===_0x59e4e1.indexOf('en')?'ltr':"rtl", _0x173ff9.style["textAlign"]="rtl"===_0x173ff9.dir?"right":"left";
  }
  function _0x383441(_0x1bba81) {
    if(_0x1bba81&&"file"===String(_0x1bba81.type||'').toLowerCase())return;
    if(_0x1bba81&&_0x1bba81.tagName&&'value'in _0x1bba81) {
      var _0x35fcc4=_0x1bba81.dataset['debtixInputKind']||(_0x1bba81.dataset['debtixInputKind']=_0x3782e0(_0x1bba81));
      if("date"===_0x35fcc4) {
        if(_0x1bba81.dataset["debtixDate"]='1', 'date'===String(_0x1bba81.type).toLowerCase())return _0x9ff5ae(_0x1bba81), void _0x1bba81.setCustomValidity('');
        var _0xab032=_0x52cba6(_0x1bba81.value||'');
        /^\d{4}[-\/]\d{2}[-\/]\d{2}/["test"](_0xab032)&&(_0xab032=_0x311cd3(_0xab032)), _0x1bba81.inputMode='numeric', _0x1bba81.placeholder='YYYY/MM/DD', _0x1bba81.setAttribute("aria-label", _0x1bba81.getAttribute("aria-label")||'YYYY/MM/DD');
        var _0x39d191=_0x99b000(_0xab032);
        return _0x1bba81.value!==_0x39d191&&(_0x1bba81.value=_0x39d191), _0x9ff5ae(_0x1bba81), void _0x1bba81.setCustomValidity('');
      }
      var _0x3f3e3c=_0x2abfda(_0x1bba81.value, _0x35fcc4);
      if(_0x1bba81.value!==_0x3f3e3c) {
        var _0x161ddd=_0x1bba81.selectionStart;
        if(_0x1bba81.value=_0x3f3e3c, "number"==typeof _0x161ddd&&_0x1bba81.setSelectionRange)try {
          _0x1bba81.setSelectionRange(Math.min(_0x3f3e3c.length, _0x161ddd), Math.min(_0x3f3e3c.length, _0x161ddd));
        }
        catch(_0x25e155) {
        }
      }/^(?:\.|1\/1|١\/١)$/["test"](String(_0x1bba81.value||'').trim())&&(_0x1bba81.value=''), _0x9ff5ae(_0x1bba81), _0x1bba81.setCustomValidity('');
    }
  }
  function _0x3abfea(_0x212baa) {
    return _0x212baa&&1===_0x212baa.nodeType&&/^(INPUT|TEXTAREA|SELECT)$/["test"](_0x212baa.tagName);
  }
  function _0x42e1b5(_0x2b44a7) {
    if(_0x2b44a7) {
      if(3!==_0x2b44a7.nodeType||!_0x2b44a7.parentElement||/^(SCRIPT|STYLE|NOSCRIPT)$/i["test"](_0x2b44a7.parentElement["tagName"])) {
        _0x3abfea(_0x2b44a7)&&_0x383441(_0x2b44a7);
        for(var _0x3e50ae=_0x2b44a7.querySelectorAll?_0x2b44a7.querySelectorAll('input,textarea,select'):[], _0x2b26b8=0; _0x2b26b8<_0x3e50ae.length; _0x2b26b8++)_0x383441(_0x3e50ae[_0x2b26b8]);
      }
      else _0x2b44a7.nodeValue=_0x52cba6(_0x2b44a7.nodeValue);
    }
  }
  function _0x387c0c(_0x1e3743) {
    for(var _0x5c61f0=_0x1e3743.querySelectorAll("input[data-debtix-date=\"1\"]"), _0xccce7a=0; _0xccce7a<_0x5c61f0.length; _0xccce7a++) {
      var _0x11d92a=_0x5c61f0[_0xccce7a];
      _0x11d92a.dataset["debtixDisplayDate"]&&(_0x11d92a.value=_0x11d92a.dataset['debtixDisplayDate'], delete _0x11d92a.dataset["debtixDisplayDate"]), _0x383441(_0x11d92a);
    }
  }
  function _0x4e251d(_0x55cd37) {
    for(var _0x362c66=_0x55cd37.querySelectorAll('input,textarea,select'), _0xa96340=0; _0xa96340<_0x362c66.length; _0xa96340++) {
      var _0x5a3a02=_0x362c66[_0xa96340];
      _0x383441(_0x5a3a02);
      var _0x10330b=_0x5a3a02.dataset["debtixInputKind"]||_0x3782e0(_0x5a3a02);
      if("date"===_0x10330b) {
        if(_0x5a3a02.value&&!_0x45fd93(_0x5a3a02.value))return _0x5a3a02.setCustomValidity('Use\x20YYYY/MM/DD'), _0x5a3a02.focus(), false;
      }
      else {
        if('text'!==_0x10330b&&_0x5a3a02.value&&!/^\d+(?:\.\d+)?$/["test"](_0x5a3a02.value))return _0x5a3a02.setCustomValidity("Invalid numeric value"), _0x5a3a02.focus(), false;
      }
    }
    return true;
  }
  function _0x148ab4(_0x56b6b0) {
    _0x3abfea(_0x56b6b0.target)&&_0x383441(_0x56b6b0.target);
  }
  function _0x3537d9(_0x86772b) {
    var _0x311915=_0x86772b.target;
    if(_0x3abfea(_0x311915)) {
      var _0x1bd238=_0x311915.dataset["debtixInputKind"]||_0x3782e0(_0x311915);
      if("text"!==_0x1bd238) {
        _0x86772b.preventDefault();
        var _0x446c62=(_0x86772b.clipboardData||_0x3c8dcb.clipboardData).getData("text"), _0x24272d=null==_0x311915.selectionStart?_0x311915.value["length"]:_0x311915.selectionStart, _0x1d8f1a=null==_0x311915.selectionEnd?_0x311915.value["length"]:_0x311915.selectionEnd;
        _0x311915.value=_0x2abfda(_0x311915.value["slice"](0, _0x24272d)+_0x446c62+_0x311915.value["slice"](_0x1d8f1a), _0x1bd238), _0x383441(_0x311915), _0x311915.dispatchEvent(new Event('input', {
          'bubbles':true
        }));
      }
    }
  }
  function _0x571d15() {
    _0x42e1b5(_0x924137), _0x924137.addEventListener('input', _0x148ab4, true), _0x924137.addEventListener("paste", _0x3537d9, true), _0x924137.addEventListener("drop", function(_0x43662e) {
      _0x3abfea(_0x43662e.target)&&"text"!==(_0x43662e.target["dataset"].debtixInputKind||_0x3782e0(_0x43662e.target))&&_0x43662e.preventDefault();
    }, true), _0x924137.addEventListener("submit", function(_0x13ccb1) {
      _0x4e251d(_0x13ccb1.target)?(function(_0x524a65) {
        for(var _0x4f7685=_0x524a65.querySelectorAll('input[data-debtix-date=\x221\x22],\x20input[type=\x22date\x22],\x20input[data-debtix-input-kind=\x22date\x22]'), _0x32b2b4=0; _0x32b2b4<_0x4f7685.length; _0x32b2b4++) {
          var _0x10c534=_0x4f7685[_0x32b2b4]; if("date"!==String(_0x10c534.type).toLowerCase()) {
            var _0x42a824=_0x45fd93(_0x10c534.value); _0x10c534.dataset["debtixDisplayDate"]=_0x10c534.value, _0x42a824?_0x10c534.value=_0x42a824:_0x10c534.value["trim"]()&&_0x10c534.setCustomValidity("Use YYYY/MM/DD");
          }
        }
      }
      (_0x13ccb1.target), _0x3c8dcb.setTimeout(function() {
        _0x387c0c(_0x13ccb1.target);
      }, 0)):(_0x13ccb1.preventDefault(), _0x387c0c(_0x13ccb1.target));
    }, true), _0x924137.addEventListener('change', _0x148ab4, true), _0x3c8dcb.addEventListener('debtix:languagechange', function() {
      _0x42e1b5(_0x924137);
    });
    var _0x2b6fe0=new MutationObserver(function(_0x4f60bb) {
      _0x4f60bb.forEach(function(_0x201f61) {
        for(var _0x2fa778=0; _0x2fa778<_0x201f61.addedNodes["length"]; _0x2fa778++)_0x42e1b5(_0x201f61.addedNodes[_0x2fa778]);
      });
    });
    _0x924137.body&&_0x2b6fe0.observe(_0x924137.body, {
      'childList':true, 'subtree':true
    }), _0x3c8dcb.InputProtection= {
      'western':_0x52cba6, 'sanitize':_0x2abfda, 'normalizeField':_0x383441, 'validateForm':_0x4e251d, 'scan':_0x42e1b5, 'displayToIso':_0x45fd93, 'isoToDisplay':_0x311cd3
    };
  }"loading"===_0x924137.readyState?_0x924137.addEventListener('DOMContentLoaded', _0x571d15, {
    'once':true
  }):_0x571d15();
}
(window, document);
