!(function() {
  'use strict'; function _0x15d6db() {
    return(document.documentElement["lang"]||'').toLowerCase().startsWith('en')? {
      'choose':'Choose\x20from\x20contacts', 'name':"Name", 'phone':'Phone'
    }
    : {
      'choose':"اختيار من جهات الاتصال", 'name':'الاسم', 'phone':"رقم الهاتف"
    };
  }
  function _0x4208ac(_0x5e2a5c) {
    _0x5e2a5c&&(_0x5e2a5c.dispatchEvent(new Event("input", {
      'bubbles':true
    })), _0x5e2a5c.dispatchEvent(new Event("change", {
      'bubbles':true
    })));
  }
  function _0x444c2f() {
    try {
      window.DebtixNative&&'function'==typeof window.DebtixNative["chooseContactFromWeb"]&&window.DebtixNative['chooseContactFromWeb']();
    }
    catch(_0x1725f4) {
    }
  }
  function _0x52f41b() {
    var _0x386696=document.createElement("button"); return _0x386696.type='button', _0x386696.className="btn-app btn-light debtix-contact-picker-button", _0x386696.style["marginTop"]='8px', _0x386696.textContent=_0x15d6db().choose, _0x386696.addEventListener("click", _0x444c2f), _0x386696;
  }
  function _0x272724(_0x19b531, _0x480510) {
    return Array.prototype["slice"].call(_0x19b531.querySelectorAll("input, textarea")).find(function(_0x356a00) {
      var _0x1e238e=((_0x356a00.id||'')+'\x20'+(_0x356a00.name||'')+'\x20'+(_0x356a00.placeholder||'')).toLowerCase(); return _0x480510.some(function(_0x516fd0) {
        return _0x1e238e.indexOf(_0x516fd0)>=0;
      });
    })||null;
  }
  function _0x49373c(_0xe18618, _0xbea22b) {
    for(var _0x177b8b=Array.prototype["slice"].call(_0xe18618.querySelectorAll("label")), _0x424214=0; _0x424214<_0x177b8b.length; _0x424214+=1) {
      var _0x368649=(_0x177b8b[_0x424214].textContent||'').toLowerCase(); if(_0xbea22b.some(function(_0x5a0cbb) {
        return _0x368649.indexOf(_0x5a0cbb)>=0;
      })) {
        var _0x286174=_0x177b8b[_0x424214].getAttribute("for"); if(_0x286174) {
          var _0x2208f0=_0xe18618.querySelector('#'+CSS.escape(_0x286174)); if(_0x2208f0)return _0x2208f0;
        }
        var _0x48865b=_0x177b8b[_0x424214].parentElement&&_0x177b8b[_0x424214].parentElement["querySelector"]("input, textarea"); if(_0x48865b)return _0x48865b;
      }
    }
    return null;
  }
  function _0x13f826(_0x435224, _0x58b7f3, _0x14e053) {
    if(_0x435224&&!_0x435224.querySelector(".debtix-contact-picker-button")) {
      var _0x3a8972=_0x52f41b(), _0x41b6be=_0x14e053||_0x58b7f3; _0x41b6be&&_0x41b6be.parentElement?_0x41b6be.parentElement["insertAdjacentElement"]("afterend", _0x3a8972):_0x435224.insertBefore(_0x3a8972, _0x435224.firstChild);
    }
  }
  function _0x20a9db() {
    var _0x24f22e, _0x12bcb3, _0xb149e8, _0x3c787f, _0x152616; !(function() {
      ["productForm", 'movementForm', 'purchaseForm', 'saleForm', 'invoiceForm'].forEach(function(_0x293c65) {
        var _0x41a9cc=document.getElementById(_0x293c65); _0x41a9cc&&_0x41a9cc.querySelectorAll(".debtix-contact-picker-button").forEach(function(_0x5daec5) {
          _0x5daec5.remove();
        });
      }); var _0x24de6f=document.getElementById("supplierForm"), _0x5d803a=_0x24de6f&&"true"===_0x24de6f.getAttribute('data-trade-modal-active'), _0x2b86ff=document.querySelector("#tradeModalRoot .trade-modal-card"); _0x2b86ff&&!_0x5d803a&&_0x2b86ff.querySelectorAll(".debtix-contact-picker-button").forEach(function(_0x5bab67) {
        _0x5bab67.remove();
      });
    }
    ()), (_0x24f22e=document.getElementById("customerForm"))&&_0x13f826(_0x24f22e, document.getElementById("cName"), document.getElementById("cPhone")), (function() {
      var _0x1ea0b5=document.getElementById("swalNewCustPhone"); if(_0x1ea0b5&&!document.querySelector('.debtix-swal-contact-button')) {
        var _0x334adf=_0x52f41b(); _0x334adf.className+=" debtix-swal-contact-button", _0x334adf.style["display"]="block", _0x334adf.style["width"]="auto", _0x334adf.style["margin"]="2px auto 0", _0x334adf.style["padding"]="3px 9px", _0x334adf.style["fontSize"]=".72rem", _0x334adf.style["lineHeight"]="1.25", _0x334adf.style['borderRadius']="6px", _0x1ea0b5.insertAdjacentElement("afterend", _0x334adf);
      }
    }
    ()), _0x12bcb3=document.getElementById('supplierForm'), _0xb149e8=document.querySelector('#tradeModalRoot\x20.trade-modal-card'), _0x3c787f=_0x12bcb3&&"true"===_0x12bcb3.getAttribute('data-trade-modal-active'), (_0x152616=_0x12bcb3&&_0x12bcb3.innerHTML['trim']()?_0x12bcb3:_0x3c787f?_0xb149e8:null)&&_0x13f826(_0x152616, _0x272724(_0x152616, ["suppliername", 'vendorname', 'name'])||_0x49373c(_0x152616, ["مورد", "الاسم", "supplier", 'vendor', "name"]), _0x272724(_0x152616, ["supplierphone", "vendorphone", "phone", 'tel', "mobile"])||_0x49373c(_0x152616, ["الهاتف", "رقم", "phone", "mobile", "tel"])); var _0x2e0c44=_0x15d6db().choose; Array.prototype["forEach"].call(document.querySelectorAll('.debtix-contact-picker-button'), function(_0x4d0d9e) {
      _0x4d0d9e.textContent!==_0x2e0c44&&(_0x4d0d9e.textContent=_0x2e0c44);
    });
  }
  window.addEventListener("debtix:contactpicked", function(_0x1eaaeb) {
    var _0x20c741=_0x1eaaeb.detail|| {
    }, _0x4e420f=_0x20c741.name||'', _0x58e53b=_0x20c741.phone||'', _0x55c1f8=document.getElementById("swalNewCustName"), _0xe1a6bc=document.getElementById("swalNewCustPhone"); if(_0x55c1f8||_0xe1a6bc)return _0x55c1f8&&_0x4e420f&&(_0x55c1f8.value=_0x4e420f), _0xe1a6bc&&_0x58e53b&&(_0xe1a6bc.value=_0x58e53b), _0x4208ac(_0x55c1f8), void _0x4208ac(_0xe1a6bc); var _0x5b3539=document.getElementById('cName'), _0x3182a8=document.getElementById('cPhone'); if(_0x5b3539&&_0x3182a8)return _0x4e420f&&(_0x5b3539.value=_0x4e420f), _0x58e53b&&(_0x3182a8.value=_0x58e53b), _0x4208ac(_0x5b3539), void _0x4208ac(_0x3182a8); var _0x3be2a8=document.getElementById("supplierForm"), _0x2dc203=document.querySelector('#tradeModalRoot\x20.trade-modal-card'), _0x4b54b4=_0x3be2a8&&"true"===_0x3be2a8.getAttribute("data-trade-modal-active"), _0x1df5b9=_0x3be2a8&&_0x3be2a8.innerHTML["trim"]()?_0x3be2a8:_0x4b54b4?_0x2dc203:null; if(_0x1df5b9) {
      var _0x34dcef=_0x272724(_0x1df5b9, ["suppliername", "vendorname", "name"])||_0x49373c(_0x1df5b9, ["مورد", "الاسم", 'supplier', "vendor", "name"]), _0x4e6eab=_0x272724(_0x1df5b9, ["supplierphone", "vendorphone", "phone", "tel", "mobile"])||_0x49373c(_0x1df5b9, ['الهاتف', "رقم", 'phone', 'mobile', "tel"]); _0x34dcef&&_0x4e420f&&(_0x34dcef.value=_0x4e420f), _0x4e6eab&&_0x58e53b&&(_0x4e6eab.value=_0x58e53b), _0x4208ac(_0x34dcef), _0x4208ac(_0x4e6eab);
    }
  }), document.addEventListener('DOMContentLoaded', function() {
    _0x20a9db(), new MutationObserver(_0x20a9db).observe(document.body, {
      'childList':true, 'subtree':true, 'attributes':true, 'attributeFilter':["hidden"]
    }), window.addEventListener("debtix:languagechange", _0x20a9db);
  });
}
());
