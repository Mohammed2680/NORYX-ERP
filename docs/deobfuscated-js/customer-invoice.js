!(function() {
  function _0x25cb22(_0x3d7522) {
    var _0x5e0c0f=String(_0x3d7522&&_0x3d7522.date||''), _0x1921fa=String(_0x3d7522&&_0x3d7522.time||''), _0x3f2133=_0x5e0c0f&&_0x1921fa?Date.parse(_0x5e0c0f+'T'+_0x1921fa):NaN; if(Number.isFinite(_0x3f2133))return _0x3f2133; for(var _0x112677=["createdAt", 'occurredAt', 'operationTime', "timestamp"], _0x244cfc=0; _0x244cfc<_0x112677.length; _0x244cfc+=1) {
      var _0x509576=Number(_0x3d7522&&_0x3d7522[_0x112677[_0x244cfc]]||0); if(Number.isFinite(_0x509576)&&_0x509576>0)return _0x509576<100000000000?1000*_0x509576:_0x509576;
    }
    var _0x52f206=Number(_0x3d7522&&_0x3d7522.modifiedAt||0); return Number.isFinite(_0x52f206)&&_0x52f206>0?_0x52f206:(_0x3f2133=_0x5e0c0f?Date.parse(_0x5e0c0f):NaN, Number.isFinite(_0x3f2133)?_0x3f2133:0);
  }
  window.printStatement=async function() {
    try {
      if("function"==typeof window.downloadStatementPdf&&(await window.downloadStatementPdf(), window.Android&&"function"==typeof Android.printCustomerStatementPdf))return Android.printCustomerStatementPdf(''), false;
    }
    catch(_0x213004) {
      console.warn("تعذر بدء طباعة كشف الحساب:", _0x213004);
    }
    return false;
  }, window.openLatestCustomerInvoice=function() {
    var _0x1fb908=getParam('id'), _0x98cd07=function(_0x36447d) {
      try {
        var _0x208647=Android.getTransactions(String(_0x36447d)), _0x46a104=JSON.parse(_0x208647||'[]'); return Array.isArray(_0x46a104)?_0x46a104:[];
      }
      catch(_0x5c1cdb) {
        return console.warn("تعذر تحميل عمليات العميل للفواتير:", _0x5c1cdb), [];
      }
    }
    (_0x1fb908); if(!_0x98cd07.length)return "function"==typeof toast?toast("error", "لا توجد عملية يمكن إصدار فاتورة لها"):window.alert("لا توجد عملية يمكن إصدار فاتورة لها"), false; var _0x3253fd=_0x98cd07.slice().sort(function(_0x284fc2, _0x19c204) {
      return _0x25cb22(_0x19c204)-_0x25cb22(_0x284fc2)||Number(_0x19c204.id||0)-Number(_0x284fc2.id||0);
    })[0], _0x18c5cb="payment"===_0x3253fd.type?'payment':'debt', _0x499457="invoices.html?type="+encodeURIComponent(_0x18c5cb)+"&custId="+encodeURIComponent(_0x1fb908)+"&txnId="+encodeURIComponent(String(_0x3253fd.id)); return window.location["href"]=_0x499457, false;
  };
}
());
