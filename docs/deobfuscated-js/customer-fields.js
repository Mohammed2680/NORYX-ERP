!(function() {
  'use strict'; function _0x55266e(_0x4d451d) {
    return String(null==_0x4d451d?'':_0x4d451d).trim()||'—';
  }
  function _0x22fb68() {
    if(window.Android&&"function"==typeof Android.getCustomer&&"function"==typeof window.getParam) {
      var _0x21b6ff=getParam('id')||getParam("custId")||getParam("customerId"); if(_0x21b6ff) {
        if(document.getElementById("txnTimeline")) {
          var _0x4f0f50=window.__DEBTIX_CUSTOMER_PROFILE_STATE__; if(_0x4f0f50&&String(_0x4f0f50.customerId)===String(_0x21b6ff))return;
        }
        var _0x178159; try {
          _0x178159=JSON.parse(Android.getCustomer(String(_0x21b6ff))||'{}');
        }
        catch(_0x587388) {
          _0x178159=null;
        }
        if(!_0x178159||!_0x178159.id)try {
          var _0x115633=JSON.parse("function"==typeof Android.getCustomersWithBalances?Android.getCustomersWithBalances():Android.getCustomers()); _0x178159=(Array.isArray(_0x115633)?_0x115633:[]).find(function(_0x3a1b36) {
            return String(_0x3a1b36.id)===String(_0x21b6ff);
          })||null;
        }
        catch(_0x620dc8) {
          _0x178159=null;
        }
        if(_0x178159) {
          var _0x23dfb2=document.getElementById("custPhone"), _0x4d429a=document.getElementById("custAddress"), _0x786e82=document.getElementById('custNotes'); _0x23dfb2&&(_0x23dfb2.textContent=_0x55266e(_0x178159.phone)), _0x4d429a&&(_0x4d429a.textContent=_0x55266e(_0x178159.address)), _0x786e82&&(_0x786e82.textContent=_0x55266e(_0x178159.notes)); var _0x5609ff=document.getElementById("invCustPhoneRow"); if(_0x5609ff&&!document.getElementById('invCustAddressRow')) {
            var _0x2135b=document.createElement("div"); _0x2135b.className="inv-row", _0x2135b.id="invCustAddressRow", _0x2135b.innerHTML='<span>العنوان</span><b\x20id=\x22invCustAddress\x22></b>', _0x5609ff.insertAdjacentElement('afterend', _0x2135b);
          }
          if(_0x5609ff&&!document.getElementById("invCustNotesRow")) {
            var _0x9b50b3=document.createElement("div"); _0x9b50b3.className='inv-row', _0x9b50b3.id="invCustNotesRow", _0x9b50b3.innerHTML="<span>ملاحظات</span><b id=\"invCustNotes\"></b>", (document.getElementById('invCustAddressRow')||_0x5609ff).insertAdjacentElement("afterend", _0x9b50b3);
          }
          var _0x4c5eb4=document.getElementById('invCustAddress'), _0x2c37ad=document.getElementById("invCustNotes"); _0x4c5eb4&&(_0x4c5eb4.textContent=_0x55266e(_0x178159.address)), _0x2c37ad&&(_0x2c37ad.textContent=_0x55266e(_0x178159.notes));
        }
      }
    }
  }
  document.getElementById("txnTimeline")||("loading"===document.readyState?document.addEventListener("DOMContentLoaded", _0x22fb68, {
    'once':true
  }):_0x22fb68(), window.addEventListener("pageshow", _0x22fb68));
}
());
