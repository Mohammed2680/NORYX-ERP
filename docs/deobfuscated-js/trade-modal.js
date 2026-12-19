!(function() {
  'use strict'; var _0x20f976=["supplierForm", 'productForm', 'movementForm', "purchaseForm", "saleForm", "invoiceForm", "voucherForm", 'returnForm', 'companyForm'], _0x3dea4d=null, _0x9f63a5=null, _0x1e444e=null, _0x247c25=null; function _0x2a91e0() {
    return document.getElementById("tradeModalRoot");
  }
  function _0x3f7bc7() {
    if(_0x3dea4d&&_0x9f63a5) {
      for(_0x247c25&&(_0x247c25.disconnect(), _0x247c25=null); _0x9f63a5.firstChild; )_0x3dea4d.appendChild(_0x9f63a5.firstChild); _0x3dea4d.hidden=true, _0x3dea4d.removeAttribute("data-trade-modal-active"), _0x3dea4d=null, _0x9f63a5=null; var _0x3a3651=_0x2a91e0(); _0x3a3651&&(_0x3a3651.hidden=true), document.body["classList"].remove('trade-modal-open'), _0x1e444e&&document.contains(_0x1e444e)&&_0x1e444e.focus({
        'preventScroll':true
      }), _0x1e444e=null;
    }
  }
  function _0x3c2dd8(_0x415e2d) {
    if(_0x3dea4d!==_0x415e2d) {
      _0x3dea4d&&_0x3f7bc7(); var _0x3e8d40=_0x2a91e0(), _0x4174d6=_0x3e8d40&&_0x3e8d40.querySelector('.trade-modal-card'); if(_0x3e8d40&&_0x4174d6&&_0x415e2d&&_0x415e2d.innerHTML["trim"]()) {
        for(_0x1e444e=document.activeElement, _0x3dea4d=_0x415e2d, _0x9f63a5=_0x4174d6, (_0x247c25=new MutationObserver(function() {
          _0x3dea4d===_0x415e2d&&_0x415e2d.hidden&&_0x3f7bc7();
        })).observe(_0x415e2d, {
          'attributes':true, 'attributeFilter':["hidden"]
        }); _0x415e2d.firstChild; )_0x4174d6.appendChild(_0x415e2d.firstChild); _0x415e2d.setAttribute("data-trade-modal-active", 'true'), _0x3e8d40.hidden=false, document.body['classList'].add("trade-modal-open"); var _0x2f9122=_0x3e8d40.querySelector("[data-trade-modal-close]"); _0x2f9122&&_0x2f9122.focus({
          'preventScroll':true
        });
      }
    }
  }
  function _0x30dbc2() {
    if(!_0x3dea4d)for(var _0x4f659e=0; _0x4f659e<_0x20f976.length; _0x4f659e+=1) {
      var _0x4f727d=document.getElementById(_0x20f976[_0x4f659e]); if(_0x4f727d&&!_0x4f727d.hidden&&_0x4f727d.innerHTML["trim"]())return void _0x3c2dd8(_0x4f727d);
    }
  }
  function _0x2a0a37() {
    _0x3dea4d&&_0x3dea4d.hidden?_0x3f7bc7():_0x30dbc2();
  }
  document.addEventListener("DOMContentLoaded", function() {
    var _0x50add5=_0x2a91e0(); if(_0x50add5) {
      var _0x32db4a=_0x50add5.querySelector("[data-trade-modal-close]"); _0x32db4a&&_0x32db4a.addEventListener("click", _0x3f7bc7), _0x50add5.addEventListener("click", function(_0x3de76e) {
        _0x3de76e.target===_0x50add5&&_0x3f7bc7();
      }), _0x50add5.addEventListener("submit", function() {
        setTimeout(function() {
          _0x3dea4d&&_0x3dea4d.hidden&&_0x3f7bc7();
        }, 0);
      }), document.addEventListener("click", function(_0x378aab) {
        var _0x15524e=_0x378aab.target['closest']('#tradeModalRoot\x20form\x20button:not([type=button])'); if(_0x15524e) {
          var _0x1b96f5=_0x15524e.form; _0x1b96f5&&"function"==typeof _0x1b96f5.checkValidity&&!_0x1b96f5.checkValidity()||setTimeout(function() {
            _0x3dea4d&&_0x3dea4d.hidden&&_0x3f7bc7();
          }, 250);
        }
      }, true), document.addEventListener("keydown", function(_0xbc23b9) {
        "Escape"===_0xbc23b9.key&&_0x3f7bc7();
      }), new MutationObserver(_0x2a0a37).observe(document.body, {
        'subtree':true, 'childList':true, 'attributes':true, 'attributeFilter':["hidden"]
      }), _0x30dbc2();
    }
  });
}
());
