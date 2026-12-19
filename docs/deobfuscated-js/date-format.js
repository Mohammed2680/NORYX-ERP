((()=> {
  'use strict'; const _0x53dcb8=new WeakMap(); function _0x4402b6(_0x4ad7d6) {
    const _0x24b5d1=_0x53dcb8["get"](_0x4ad7d6); _0x24b5d1&&_0x24b5d1();
  }
  function _0x4317e1(_0x4a796f) {
    if(!_0x4a796f||"true"===_0x4a796f.dataset["dateFormatReady"])return; const _0x15796a=_0x4a796f.parentElement; if(!_0x15796a)return; const _0x16f419=document.createElement("div"); _0x16f419.className="date-format-wrap", _0x15796a.insertBefore(_0x16f419, _0x4a796f), _0x16f419.appendChild(_0x4a796f); const _0x104681=document.createElement("span"); _0x104681.className="date-format-display", _0x104681.setAttribute("aria-hidden", "true"), _0x16f419.appendChild(_0x104681), _0x4a796f.classList["add"]("date-format-input"), _0x4a796f.dataset["dateFormatReady"]='true'; const _0x2250ff=()=> {
      const _0xd21078=String(_0x4a796f.value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/), _0x2d36df=_0xd21078?_0xd21078[1]+'/'+_0xd21078[2]+'/'+_0xd21078[3]:''; _0x104681.textContent=_0x2d36df||"YYYY/MM/DD", _0x104681.classList['toggle']("is-placeholder", !_0x2d36df);
    }; _0x53dcb8["set"](_0x4a796f, _0x2250ff), _0x4a796f.addEventListener('input', _0x2250ff), _0x4a796f.addEventListener("change", _0x2250ff), _0x4a796f.addEventListener("blur", _0x2250ff), _0x2250ff();
  }
  function _0x53095f(_0x3ee291) {
    _0x3ee291&&(_0x3ee291.matches&&_0x3ee291.matches("input[type=\"date\"]")&&_0x4317e1(_0x3ee291), _0x3ee291.querySelectorAll&&_0x3ee291.querySelectorAll("input[type=\"date\"]").forEach(_0x4317e1));
  }
  function _0x5a78ea() {
    !(function() {
      const _0x5f38a6=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"); _0x5f38a6&&_0x5f38a6['get']&&_0x5f38a6["set"]&&_0x5f38a6.configurable&&Object.defineProperty(HTMLInputElement.prototype, "value", {
        'configurable':true, 'enumerable':_0x5f38a6.enumerable, 'get'() {
          return _0x5f38a6['get'].call(this);
        }, 'set'(_0x4f45c3) {
          _0x5f38a6["set"].call(this, _0x4f45c3), "date"===this.type&&_0x4402b6(this);
        }
      });
    }
    ()), _0x53095f(document), new MutationObserver(_0x57293f=> {
      _0x57293f.forEach(_0x2b332b=> {
        if('attributes'===_0x2b332b.type) {
          const _0x2ca9e1=_0x2b332b.target; return void(_0x2ca9e1&&"INPUT"===_0x2ca9e1.tagName&&"date"===_0x2ca9e1.type&&(_0x4317e1(_0x2ca9e1), _0x4402b6(_0x2ca9e1)));
        }
        _0x2b332b.addedNodes["forEach"](_0x1585f5=> {
          _0x1585f5.nodeType===Node.ELEMENT_NODE&&_0x53095f(_0x1585f5);
        });
      });
    }).observe(document.documentElement, {
      'childList':true, 'subtree':true, 'attributes':true, 'attributeFilter':["type", "value"]
    });
  }"loading"===document.readyState?document.addEventListener("DOMContentLoaded", _0x5a78ea, {
    'once':true
  }):_0x5a78ea();
})());
