(Auth.requireAuth(), renderBottomNav('customers'), fillCurrencySelect("paymentCurrency"), bindAmountCurrencyField("payAmount", "paymentCurrency"));
const payAmountCurrencyLabel=qs("#payAmountCurrency");
payAmountCurrencyLabel&&(payAmountCurrencyLabel.textContent=currencyLabelForCode(selectedCurrencyCode('paymentCurrency')));
const select=qs('#customerSelect');
function loadCustomers() {
  let _0x2f1715=[];
  try {
    _0x2f1715=JSON.parse(Android.getCustomers());
  }
  catch(_0x382514) {
    _0x2f1715=[];
  }
  select.innerHTML='\x0a\x20\x20\x20\x20<option\x20value=\x22\x22>\x0a\x20\x20\x20\x20اختر\x20عميل...\x0a\x20\x20\x20\x20</option>\x0a\x20\x20\x20\x20<option\x20value=\x22__new__\x22>\x0a\x20\x20\x20\x20+\x20إضافة\x20عميل\x20جديد\x0a\x20\x20\x20\x20</option>\x0a\x20\x20\x20\x20'+_0x2f1715.map(_0x5ac83d=>"\n    <option value=\""+_0x5ac83d.id+'\x22>\x0a\x20\x20\x20\x20'+escapeHtml(_0x5ac83d.name)+"\n    </option>\n    ").join(''), select.onchange=async _0x1be60e=> {
    if("__new__"!==_0x1be60e.target['value'])return;
    const _0x1a379b=await quickAddCustomerViaPrompt();
    if(_0x1a379b) {
      const _0x23337e=JSON.parse(Android.getCustomer(_0x1a379b)||"null");
      if(_0x23337e) {
        const _0x579753=document.createElement("option");
        _0x579753.value=String(_0x23337e.id), _0x579753.textContent=_0x23337e.name, select.insertBefore(_0x579753, select.children[1]||null);
      }
      select.value=_0x1a379b;
    }
    else select.value='';
    updateBalance();
  };
}
loadCustomers();
const presetId=getParam('id');
function getCustomerBalance(_0x1acb5e, _0x48908b) {
  try {
    if(!_0x1acb5e)return 0;
    const _0x5c8a8d=JSON.parse(Android.getTransactions(String(_0x1acb5e))||'[]');
    return balanceForCurrency(Array.isArray(_0x5c8a8d)?_0x5c8a8d:[], effectiveCurrencyCode(_0x48908b||selectedCurrencyCode('paymentCurrency')));
  }
  catch(_0x67ff1c) {
    return 0;
  }
}
function updateBalance() {
  const _0x5c65c4=select.value, _0xb7fbec=selectedCurrencyCode("paymentCurrency"), _0x5d55d5=_0x5c65c4?getCustomerBalance(_0x5c65c4, _0xb7fbec):0, _0x4ab43e=Math.max(_0x5d55d5, 0);
  qs('#custBalance').textContent=formatCurrencyAmount(_0x4ab43e, _0xb7fbec), qs("#btnFull")?.['classList'].contains('active')&&(qs("#payAmount").value=_0x4ab43e);
}
function setPayType(_0x321bcb) {
  const _0x1f8328="full"===_0x321bcb;
  if(qs("#btnFull")?.["classList"].toggle("active", _0x1f8328), qs("#btnPartial")?.['classList'].toggle("active", !_0x1f8328), _0x1f8328) {
    const _0x292d09=getCustomerBalance(select.value, selectedCurrencyCode('paymentCurrency'));
    qs("#payAmount").value=Math.max(_0x292d09, 0), qs("#payAmount").setAttribute('readonly', "readonly");
  }
  else qs("#payAmount").removeAttribute("readonly");
}
function savePaymentAndPrint() {
  const _0x2f9ca6=document.getElementById("paymentForm");
  _0x2f9ca6&&(sessionStorage.setItem("diouni_print_after_save", '1'), _0x2f9ca6.requestSubmit());
}
presetId&&(select.value=presetId), select.addEventListener("change", updateBalance), qs("#paymentCurrency")?.["addEventListener"]("change", ()=> {
  payAmountCurrencyLabel&&(payAmountCurrencyLabel.textContent=currencyLabelForCode(selectedCurrencyCode('paymentCurrency'))), updateBalance();
}), updateBalance(), window.refreshCurrentPageData=updateBalance, window.setPayType=setPayType, qs('#paymentForm').addEventListener('submit', _0x55c9dd=> {
  _0x55c9dd.preventDefault(); const _0x5ce54f=_0x55c9dd.target["querySelectorAll"]("button[type=\"submit\"]"); if([..._0x5ce54f].some(_0x56a40e=>_0x56a40e.disabled))return; _0x5ce54f.forEach(_0x298a19=>_0x298a19.disabled=true); const _0x67e8e8=select.value, _0x5aa8be=parseUserAmount(qs('#payAmount').value); if(!_0x67e8e8)return _0x5ce54f.forEach(_0x278191=>_0x278191.disabled=false), toast("error", t("validation.chooseCustomerPlease")); if(!_0x5aa8be||_0x5aa8be<=0)return _0x5ce54f.forEach(_0x1ebf40=>_0x1ebf40.disabled=false), toast("error", t("validation.enterValidAmount")); const _0x2aec99=qs("#payNotes")?.['value'].trim()||'', _0x497e15=todayISO(); let _0x2ad7b7=false; try {
    _0x2ad7b7=true===Android.addPayment(_0x67e8e8, _0x5aa8be.toString(), _0x2aec99, _0x497e15, nowTime(), selectedCurrencyCode("paymentCurrency"));
  }
  catch(_0x236bc0) {
    console.error("payment save failed", _0x236bc0);
  }
  _0x2ad7b7?(window.Sync&&window.Sync["requestPush"](), window.androidAutoBackup&&window.androidAutoBackup(), toast('success', t("messages.paymentSaved")), '1'===sessionStorage.getItem('diouni_print_after_save')?(sessionStorage.removeItem("diouni_print_after_save"), setTimeout(()=> {
    location.href="invoices.html?type=payment&custId="+_0x67e8e8+"&autoPrint=1";
  }, 500)):setTimeout(()=> {
    location.href="customer.html?id="+_0x67e8e8;
  }, 500)):(_0x5ce54f.forEach(_0x21dc16=>_0x21dc16.disabled=false), toast("error", t('messages.paymentFailed'))), _0x5ce54f.forEach(_0x11c52f=>_0x11c52f.disabled=false);
}), window.savePaymentAndPrint=savePaymentAndPrint;
