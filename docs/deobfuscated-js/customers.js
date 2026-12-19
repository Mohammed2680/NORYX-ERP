(Auth.requireAuth(), renderBottomNav('customers'));
let currentFilter=window.DEBTIX_INITIAL_CUSTOMER_FILTER||'all', currentSort="recent", customersCache=null, currencyLabelCache=null, lastListRenderSignature=null, lastHeroRenderSignature=null;
const balancesCache=new Map(), activityCache=new Map(), derivedCustomerCache=new Map();
let allTransactionsCache=null;
function invalidateCustomersCache() {
  customersCache=null, currencyLabelCache=null, lastListRenderSignature=null, lastHeroRenderSignature=null, balancesCache.clear(), activityCache.clear(), derivedCustomerCache.clear(), allTransactionsCache=null;
}
function getCurrencyLabelForRender() {
  if(null!==currencyLabelCache)return currencyLabelCache;
  try {
    currencyLabelCache=currencyDisplayName(getCurrencyMeta(DB.getSettings().currency));
  }
  catch(_0x59cee7) {
    currencyLabelCache=currLabel();
  }
  return currencyLabelCache;
}
const modal=()=>new bootstrap[("Modal")](document.getElementById("customerModal"));
function statusOf(_0x3899eb) {
  return _0x3899eb.bal>0?"debtor":"paid";
}
function badgeHtml(_0x254b9e) {
  return'paid'===_0x254b9e?"\n        <span class=\"badge-status badge-paid\">\n        "+t("customers.paidBadge")+"\n        </span>\n        ":"debtor"===_0x254b9e?"\n        <span class=\"badge-status badge-late\">\n        "+t("customers.debtorBadge")+"\n        </span>\n        ":'';
}
function getAndroidCustomers() {
  if(Array.isArray(customersCache))return customersCache;
  try {
    const _0xd657bf=Android.getCustomersWithBalances, _0x3fa871="function"==typeof _0xd657bf?_0xd657bf.call(Android):Android.getCustomers();
    return customersCache=JSON.parse(_0x3fa871||'[]'), Array.isArray(customersCache)||(customersCache=[]), customersCache.forEach(_0xd0af64=> {
      Object.prototype["hasOwnProperty"].call(_0xd0af64, "balance")&&balancesCache['set'](String(_0xd0af64.id), Number(_0xd0af64.balance)||0);
    }), customersCache;
  }
  catch(_0x124af0) {
    return customersCache=[], customersCache;
  }
}
function getCustomerBalance(_0x48d7e9) {
  const _0x2a0b50=String(_0x48d7e9);
  if(balancesCache.has(_0x2a0b50))return balancesCache['get'](_0x2a0b50);
  try {
    const _0x9a40ad=Number(Android.getBalance(_0x48d7e9.toString()))||0;
    return balancesCache["set"](_0x2a0b50, _0x9a40ad), _0x9a40ad;
  }
  catch(_0xd3e6e7) {
    return balancesCache["set"](_0x2a0b50, 0), 0;
  }
}
function getCustomerTransactions(_0x57a368) {
  const _0x503064=String(_0x57a368), _0x4b57a2=activityCache["get"](_0x503064);
  if(_0x4b57a2&&Array.isArray(_0x4b57a2.transactions))return _0x4b57a2.transactions;
  try {
    if(null===allTransactionsCache&&window.Android&&"function"==typeof Android.getAllTransactions) {
      const _0x19974f=Android.getAllTransactions(), _0x3598b5=JSON.parse(_0x19974f||'[]');
      allTransactionsCache=Array.isArray(_0x3598b5)?_0x3598b5:[];
    }
    if(Array.isArray(allTransactionsCache)) {
      const _0x39764f=allTransactionsCache.filter(_0x5ba897=>String(_0x5ba897.customerId)===_0x503064);
      return activityCache["set"](_0x503064, {
        'transactions':_0x39764f
      }), _0x39764f;
    }
    const _0x3e0a62=window.Android&&"function"==typeof Android.getTransactions?Android.getTransactions(_0x503064):'[]', _0x5d23a0=JSON.parse(_0x3e0a62||'[]'), _0x1d63ad=Array.isArray(_0x5d23a0)?_0x5d23a0:[];
    return activityCache["set"](_0x503064, {
      'transactions':_0x1d63ad
    }), _0x1d63ad;
  }
  catch(_0x9ef116) {
    return activityCache["set"](_0x503064, {
      'transactions':[]
    }), [];
  }
}
function transactionTime(_0x57f7d9) {
  const _0x5a69a0=Number(_0x57f7d9?.["modifiedAt"]||0);
  if(Number.isFinite(_0x5a69a0)&&_0x5a69a0>0)return _0x5a69a0;
  const _0x3b8464=String(_0x57f7d9?.["date"]||''), _0x37e485=String(_0x57f7d9?.['time']||''), _0x1b2013=Date.parse(_0x3b8464+'T'+(_0x37e485||'00:00'));
  if(Number.isFinite(_0x1b2013))return _0x1b2013;
  const fallback=Date.parse(_0x3b8464);
  return Number.isFinite(fallback)?fallback:0;
}
function getCustomerLastActivity(_0x3c2c1b) {
  return getCustomerTransactions(_0x3c2c1b).slice().sort((_0x43d27f, _0x3896ea)=>transactionTime(_0x3896ea)-transactionTime(_0x43d27f)||Number(_0x3896ea.id||0)-Number(_0x43d27f.id||0))[0]||null;
}
function lastActivityLabel(_0x1c2c07) {
  if(!_0x1c2c07)return "لا يوجد";
  const _0x509cc3=transactionTime(_0x1c2c07);
  return _0x509cc3>0?timeAgo(new Date(_0x509cc3).toISOString()):"لا يوجد";
}
function getCustomerCurrencyBalances(_0x1e94d5) {
  return currencyBalances(getCustomerTransactions(_0x1e94d5));
}
function getCustomerOutstandingBalances(_0x422a85) {
  const _0x278608=getCustomerCurrencyBalances(_0x422a85), _0x29bf56=Object.create(null);
  return Object.entries(_0x278608).forEach(([_0x14d20c, _0x40ee5d])=> {
    Number(_0x40ee5d)>0.0001&&(_0x29bf56[_0x14d20c]=Number(_0x40ee5d));
  }), _0x29bf56;
}
function customerHasOutstandingBalance(_0x31f8d2) {
  return Object.keys(getCustomerOutstandingBalances(_0x31f8d2)).length>0;
}
function isCustomerLateMultiCurrency(_0x144004) {
  const _0x372555=getCustomerTransactions(_0x144004), _0x5112f5=new Set(_0x372555.map(_0x1599c9=>effectiveCurrencyCode(_0x1599c9.currencyCode))), _0x5adb06=Date.now();
  return[..._0x5112f5].some(_0xfc79ea=> {
    const _0x5f7dba=_0x372555.filter(_0x363144=>"debt"===_0x363144.type&&effectiveCurrencyCode(_0x363144.currencyCode)===_0xfc79ea).map(_0x41a7b5=>({
      ..._0x41a7b5, 'remaining':Math.max(0, Number(_0x41a7b5.amount||0)-Number(_0x41a7b5.discount||0))
    })).sort((_0x4a473b, _0x6f7e29)=>transactionTime(_0x4a473b)-transactionTime(_0x6f7e29)||Number(_0x4a473b.id||0)-Number(_0x6f7e29.id||0)); let _0x58f5b9=_0x372555.filter(_0x142ccb=>"payment"===_0x142ccb.type&&effectiveCurrencyCode(_0x142ccb.currencyCode)===_0xfc79ea).reduce((_0x161db7, _0x273b07)=>_0x161db7+Math.max(0, Number(_0x273b07.amount||0)), 0); return _0x5f7dba.map(_0x393403=> {
      const _0x5e45e3=Math.min(_0x393403.remaining, _0x58f5b9); return _0x58f5b9-=_0x5e45e3, {
        ..._0x393403, 'remaining':_0x393403.remaining-_0x5e45e3
      };
    }).filter(_0x52c663=>_0x52c663.remaining>0.0001).some(_0x2b0c45=> {
      const _0x420a22=transactionTime({
        'date':_0x2b0c45.dueDate, 'time':"23:59"
      }), _0x1f13b9=transactionTime(_0x2b0c45); return _0x2b0c45.dueDate&&_0x420a22>0&&_0x420a22<_0x5adb06||_0x1f13b9>0&&_0x5adb06-_0x1f13b9>=86400000;
    });
  });
}
function customerOutstandingSortValue(_0x3c1e5e) {
  return Object.values(_0x3c1e5e|| {
  }).reduce((_0x385e21, _0x5f3d40)=>_0x385e21+Math.max(0, Number(_0x5f3d40)||0), 0);
}
function isCustomerLate(_0x46adc6, _0x5d52cb) {
  if(Number(_0x5d52cb)<=0)return false;
  const _0x1e9f17=getCustomerTransactions(_0x46adc6), _0x434957=_0x1e9f17.filter(_0x412c42=>'debt'===_0x412c42.type).map(_0x22ccc3=>({
    ..._0x22ccc3, 'remaining':Math.max(0, Number(_0x22ccc3.amount||0)-Number(_0x22ccc3.discount||0))
  })).sort((_0x5365f5, _0x398197)=>transactionTime(_0x5365f5)-transactionTime(_0x398197)||Number(_0x5365f5.id||0)-Number(_0x398197.id||0));
  let _0x1f1fbf=_0x1e9f17.filter(_0x3640e0=>"payment"===_0x3640e0.type).reduce((_0x4d7f9f, _0x17448e)=>_0x4d7f9f+Math.max(0, Number(_0x17448e.amount||0)), 0);
  const _0x1ebae0=_0x434957.map(_0x5af1bf=> {
    const _0x419c77=Math.min(_0x5af1bf.remaining, _0x1f1fbf); return _0x1f1fbf-=_0x419c77, {
      ..._0x5af1bf, 'remaining':_0x5af1bf.remaining-_0x419c77
    };
  }).filter(_0x360709=>_0x360709.remaining>0.0001);
  if(!_0x1ebae0.length)return false;
  const _0x51d529=Date.now();
  return _0x1ebae0.some(_0x4c6de9=> {
    const _0x1f7b4b=transactionTime({
      'date':_0x4c6de9.dueDate, 'time':"23:59"
    }), _0x51557a=transactionTime(_0x4c6de9); return _0x4c6de9.dueDate&&_0x1f7b4b>0&&_0x1f7b4b<_0x51d529||_0x51557a>0&&_0x51d529-_0x51557a>=864000000;
  });
}
function customerCardText(_0x2bfa1a, _0x477826) {
  return window.I18N&&'en'===window.I18N["lang"]?_0x477826:_0x2bfa1a;
}
function customerCurrencyName(_0x5d9f48) {
  try {
    return currencyDisplayName(getCurrencyMeta(effectiveCurrencyCode(_0x5d9f48)));
  }
  catch(_0x4ac4b7) {
    return String(_0x5d9f48||'');
  }
}
function getCustomerPaymentTotals(_0x6d3dca) {
  const _0x48c954=Object.create(null);
  return getCustomerTransactions(_0x6d3dca).forEach(_0x5ad756=> {
    if("payment"!==_0x5ad756.type)return; const _0x133be5=Math.max(0, Number(_0x5ad756.amount||0)); if(_0x133be5<=0.0001)return; const _0x434c08=effectiveCurrencyCode(_0x5ad756.currencyCode); _0x48c954[_0x434c08]=(_0x48c954[_0x434c08]||0)+_0x133be5;
  }), _0x48c954;
}
function customerMoneyHtml(_0x557e8b, _0x5f2432) {
  return "<span class=\"customer-money-value\" dir=\""+(window.I18N&&'en'===window.I18N['lang']?"ltr":"rtl")+"\"><bdi class=\"customer-money-number\" dir=\"ltr\">"+escapeHtml(fmtMoney(Math.abs(Number(_0x557e8b)||0)))+'</bdi><bdi\x20class=\x22customer-money-currency\x22\x20dir=\x22rtl\x22>'+escapeHtml(currencyLabelForCode(_0x5f2432))+'</bdi></span>';
}
function customerHasPaymentHistory(_0x318206) {
  return Object.values(_0x318206|| {
  }).some(_0x113eb2=>Number(_0x113eb2)>0.0001);
}
function customerMatchesFilter(_0x43f64f, _0x11efc3) {
  return "all"===_0x11efc3||('paid'===_0x11efc3?_0x43f64f.hasPayments:_0x43f64f.status===_0x11efc3);
}
function customerAccountSummaryHtml(_0x538b98, _0x31e1e2) {
  const _0x3e3aef=Object.entries(_0x538b98|| {
  }), _0x2466ca=customerCardText("ملخص الحساب", "Account summary"), _0x2e49d="<div class=\"customer-account-footer\"><span>"+escapeHtml(customerCardText("عرض تفاصيل الحساب", "View account details"))+"</span><i class=\"fa-solid fa-chevron-left\" aria-hidden=\"true\"></i></div>";
  if(!_0x3e3aef.length)return "<div class=\"customer-account-summary\"><div class=\"customer-account-summary-title\">"+escapeHtml(_0x2466ca)+"</div><div class=\"customer-account-empty\">"+escapeHtml(customerCardText("لا توجد عمليات مسجلة", 'No\x20transactions\x20recorded'))+"</div>"+_0x2e49d+"</div>";
  const _0x267efa=1===_0x3e3aef.length, _0x48161d=_0x3e3aef.map(([_0x18d783, _0x3dab49])=> {
    const _0x323dad=Number(_0x3dab49)||0, _0x3b07e4=Math.abs(_0x323dad)<=0.0001?0:_0x323dad, _0x59aaa8=_0x3b07e4>0?'debt':_0x3b07e4<0?"credit":"settled", _0x3113df=customerCurrencyName(_0x18d783), _0x1608f5=customerMoneyHtml(Math.abs(_0x3b07e4), _0x18d783), _0x32ede5=Math.max(0, Number(_0x31e1e2&&_0x31e1e2[_0x18d783]||0)), _0x359b19='debt'===_0x59aaa8?_0x267efa?customerCardText('المبلغ\x20المستحق\x20على\x20العميل', "Amount due from customer"):customerCardText("عليه", "Owed"):"credit"===_0x59aaa8?customerCardText("له رصيد", "Credit balance"):customerCardText("تم السداد", 'Settled'), _0x2829ce=_0x32ede5>0.0001?"<div class=\"customer-balance-payment-row\"><span class=\"customer-balance-payment-label\">"+escapeHtml(customerCardText("إجمالي السداد", 'Total\x20paid'))+'</span>'+customerMoneyHtml(_0x32ede5, _0x18d783)+"</div>":''; return'<div\x20class=\x22customer-balance-tile\x20customer-balance-'+_0x59aaa8+(_0x267efa?" customer-balance-single":'')+"\"><div class=\"customer-balance-tile-top\"><span class=\"customer-balance-currency\">"+escapeHtml(_0x3113df)+"</span>"+(_0x267efa?"<span class=\"customer-balance-unit\">"+escapeHtml(customerCardText("عملة الحساب", 'Account\x20currency'))+'</span>':'')+'</div><div\x20class=\x22customer-balance-amount\x22>'+_0x1608f5+"</div><div class=\"customer-balance-state\">"+escapeHtml(_0x359b19)+"</div>"+_0x2829ce+"</div>";
  }).join('');
  return "<div class=\"customer-account-summary\"><div class=\"customer-account-summary-title\">"+escapeHtml(_0x2466ca)+"</div><div class=\"customer-balance-grid "+(_0x267efa?'is-single':"is-multiple")+'\x22>'+_0x48161d+"</div>"+_0x2e49d+"</div>";
}
function customerPaymentSummaryHtml(_0x3f598c, _0x33370e) {
  const _0x40afd5=Object.entries(_0x3f598c|| {
  }).filter(([, _0x1d3ba0])=>Number(_0x1d3ba0)>0.0001), _0x50a90e=customerCardText("ملخص السداد", "Payment summary"), _0x2d0474="<div class=\"customer-account-footer\"><span>"+escapeHtml(customerCardText("عرض تفاصيل الحساب", "View account details"))+"</span><i class=\"fa-solid fa-chevron-left\" aria-hidden=\"true\"></i></div>";
  if(!_0x40afd5.length)return "<div class=\"customer-account-summary\"><div class=\"customer-account-summary-title\">"+escapeHtml(_0x50a90e)+"</div><div class=\"customer-account-empty\">"+escapeHtml(customerCardText("لا توجد دفعات مسجلة", "No payments recorded"))+"</div>"+_0x2d0474+"</div>";
  const _0x4da18d=1===_0x40afd5.length, _0x11c911=_0x40afd5.map(([_0x1ddb7c, _0x1b7cb8])=> {
    const _0x5bd9aa=Math.max(0, Number(_0x1b7cb8)||0), _0x4737f2=Math.max(0, Number(_0x33370e&&_0x33370e[_0x1ddb7c]||0)), _0x3545e6=_0x4737f2>0.0001?"has-remaining":"no-remaining"; return "<div class=\"customer-balance-tile customer-balance-payment-card"+(_0x4da18d?" customer-balance-single":'')+"\"><div class=\"customer-balance-tile-top\"><span class=\"customer-balance-currency\">"+escapeHtml(customerCurrencyName(_0x1ddb7c))+"</span>"+(_0x4da18d?"<span class=\"customer-balance-unit\">"+escapeHtml(customerCardText('عملة\x20السداد', "Payment currency"))+"</span>":'')+"</div><div class=\"customer-payment-paid-label\">"+escapeHtml(customerCardText("المبلغ المدفوع", "Amount paid"))+'</div><div\x20class=\x22customer-balance-amount\x22>'+customerMoneyHtml(_0x5bd9aa, _0x1ddb7c)+'</div><div\x20class=\x22customer-payment-remaining-row\x20'+_0x3545e6+"\"><span>"+escapeHtml(customerCardText('المتبقي', 'Remaining'))+"</span><b>"+customerMoneyHtml(_0x4737f2, _0x1ddb7c)+'</b></div></div>';
  }).join('');
  return "<div class=\"customer-account-summary\"><div class=\"customer-account-summary-title\">"+escapeHtml(_0x50a90e)+"</div><div class=\"customer-balance-grid "+(_0x4da18d?"is-single":"is-multiple")+'\x22>'+_0x11c911+"</div>"+_0x2d0474+"</div>";
}
function customerAccountStatusBadge(_0x22bea5, _0x20a326, _0x41b8bf, _0x3eb95d, _0x3f08e5) {
  const _0x39eba0=Object.entries(_0x3eb95d|| {
  }).some(([_0x953d41, _0x53ad30])=>Number(_0x53ad30)>0.0001&&Number(_0x3f08e5&&_0x3f08e5[_0x953d41]||0)>0.0001), _0x572936='<span\x20class=\x22badge-status\x20badge-partial\x22>'+escapeHtml(customerCardText("سداد جزئي", "Partial payment"))+"</span>";
  if("late"===_0x22bea5) {
    const _0x129938="<span class=\"badge-status badge-late\">"+escapeHtml(customerCardText("متأخر", "Overdue"))+'</span>';
    return _0x39eba0?"<span class=\"customer-list-status-group\">"+_0x129938+_0x572936+'</span>':_0x129938;
  }
  if(_0x39eba0)return _0x572936;
  if("debtor"===_0x22bea5)return badgeHtml(_0x22bea5);
  const _0x598ceb=Object.entries(_0x20a326|| {
  });
  if(!_0x41b8bf&&!_0x598ceb.length)return "<span class=\"badge-status badge-neutral\">"+escapeHtml(customerCardText("لا توجد عمليات", "No transactions"))+"</span>";
  const _0x1e3109=_0x598ceb.some(([, _0x4be6af])=>Number(_0x4be6af)<-0.0001);
  return "<span class=\"badge-status badge-paid\">"+escapeHtml(_0x1e3109?customerCardText('له\x20رصيد', "Credit balance"):customerCardText("تم السداد", "Settled"))+"</span>";
}
function renderList() {
  const _0x522d10=qs('#searchBox').value["trim"]().toLowerCase();
  let _0x168532=getAndroidCustomers().filter(_0x3175c3=>_0x3175c3.name["toLowerCase"]().includes(_0x522d10)||(_0x3175c3.phone||'').includes(_0x522d10));
  _0x168532=_0x168532.map(_0x49c7b2=> {
    const _0x40d830=getCustomerCurrencyBalances(_0x49c7b2.id), _0x2fb246=getCustomerPaymentTotals(_0x49c7b2.id), _0x36032c=customerHasPaymentHistory(_0x2fb246), _0x21550f=getCustomerOutstandingBalances(_0x49c7b2.id), _0x3cf67d=customerOutstandingSortValue(_0x21550f), _0x2c7860=String(_0x49c7b2.id)+':'+JSON.stringify(_0x40d830)+':'+JSON.stringify(_0x2fb246)+':'+JSON.stringify(_0x21550f); let _0xc27001=derivedCustomerCache["get"](_0x2c7860); if(!_0xc27001) {
      const _0x93a014=Object.keys(_0x21550f).length>0; _0xc27001= {
        'last':getCustomerLastActivity(_0x49c7b2.id), 'status':_0x93a014?isCustomerLateMultiCurrency(_0x49c7b2.id)?"late":"debtor":'paid'
      }, derivedCustomerCache["set"](_0x2c7860, _0xc27001);
    }
    return {
      'c':_0x49c7b2, 'bal':_0x3cf67d, 'outstanding':_0x21550f, 'balances':_0x40d830, 'paymentTotals':_0x2fb246, 'hasPayments':_0x36032c, 'status':_0xc27001.status, 'last':_0xc27001.last
    };
  }), "all"!==currentFilter&&(_0x168532=_0x168532.filter(_0x245546=>customerMatchesFilter(_0x245546, currentFilter))), "nameAsc"===currentSort?_0x168532.sort((_0x51fbb3, _0x3782a1)=>_0x51fbb3.c["name"].localeCompare(_0x3782a1.c["name"], 'ar')):"recent"===currentSort?_0x168532.sort((_0x3e13af, _0x16496c)=>transactionTime(_0x16496c.last)-transactionTime(_0x3e13af.last)||Number(_0x16496c.c['id'])-Number(_0x3e13af.c['id'])):'amountDesc'===currentSort?_0x168532.sort((_0x1244e4, _0x4f3078)=>_0x4f3078.bal-_0x1244e4.bal):"amountAsc"===currentSort&&_0x168532.sort((_0x504145, _0x11aa03)=>_0x504145.bal-_0x11aa03.bal);
  const _0x5b47e0=[_0x522d10, currentFilter, currentSort, _0x168532.map(_0x3344d0=>_0x3344d0.c['id']+':'+JSON.stringify(_0x3344d0.balances)+':'+JSON.stringify(_0x3344d0.paymentTotals)+':'+JSON.stringify(_0x3344d0.outstanding)+':'+_0x3344d0.status+':'+transactionTime(_0x3344d0.last)).join(',')].join('|');
  if(_0x5b47e0===lastListRenderSignature)return;
  lastListRenderSignature=_0x5b47e0, qs("#customerList").innerHTML=_0x168532.length?_0x168532.map(({
    c:_0x389907, balances:_0x13eb3f, outstanding:_0x2385ac, paymentTotals:_0x29b90e, status:_0x2ef951, last:_0x3a8f49
  })=> {
    const _0x16c958=avatarColorFor(_0x389907.id); return "\n<div class=\"list-card customer-list-card\" onclick=\"location.href='customer.html?id="+_0x389907.id+'\x27\x22>\x0a\x20\x20<div\x20class=\x22customer-list-head\x22>\x0a\x20\x20\x20\x20<div\x20class=\x22customer-list-profile\x22>\x0a\x20\x20\x20\x20<div\x20class=\x22avatar\x22\x20style=\x22background:'+_0x16c958.bg+";color:"+_0x16c958.fg+'\x22>'+escapeHtml(initialLetter(_0x389907.name))+'</div>\x0a\x20\x20\x20\x20\x20\x20<div\x20class=\x22customer-list-copy\x22><div\x20class=\x22lc-name\x20customer-list-name\x22>'+escapeHtml(_0x389907.name)+"</div><div class=\"lc-meta customer-list-activity\">"+escapeHtml(customerCardText("آخر نشاط:", "Last active:"))+'\x20'+escapeHtml(lastActivityLabel(_0x3a8f49))+"</div></div>\n    </div>\n    <div class=\"customer-list-status\">"+customerAccountStatusBadge(_0x2ef951, _0x13eb3f, _0x3a8f49, _0x29b90e, _0x2385ac)+"</div>\n  </div>\n  <div class=\"customer-list-divider\"></div>\n  "+("paid"===currentFilter?customerPaymentSummaryHtml(_0x29b90e, _0x2385ac):customerAccountSummaryHtml(_0x13eb3f, _0x29b90e))+"\n</div>";
  }).join(''):"<div class=\"empty-state\"><i class=\"fa-regular fa-user\"></i>"+(_0x522d10?'لا\x20يوجد\x20'+escapeHtml(qs('#searchBox').value['trim']()):t("customers.noMatchingCustomers"))+"</div>";
}
function renderHero() {
  const _0x574ec6=qs("#customersDebtCarousel");
  _0x574ec6&&"function"==typeof window.renderDebtCurrencyCarousel&&window.renderDebtCurrencyCarousel(_0x574ec6, Array.isArray(allTransactionsCache)?allTransactionsCache:null);
}
setInterval(()=> {
  "hidden"!==document.visibilityState&&(lastListRenderSignature=null, renderList());
}, 30000);
const initialCustomerSearch=getParam("search");
function openCustomerForm(_0x4859b7) {
  qs('#customerForm').reset(), qs("#cId").value=_0x4859b7?.['id']||'', qs("#customerModalTitle").textContent=_0x4859b7?"تعديل بيانات العميل":"إضافة عميل جديد", _0x4859b7&&(qs('#cName').value=_0x4859b7.name||'', qs('#cPhone').value=_0x4859b7.phone||'', qs("#cAddress")&&(qs('#cAddress').value=_0x4859b7.address||''), qs("#cNotes")&&(qs("#cNotes").value=_0x4859b7.notes||'')), modal().show();
}
initialCustomerSearch&&(qs("#searchBox").value=initialCustomerSearch), qs("#searchBox").addEventListener("input", debounce(renderList, 250)), qsa('.chip').forEach(_0x1419a0=> {
  _0x1419a0.addEventListener('click', ()=> {
    qsa(".chip").forEach(_0x4e2251=>_0x4e2251.classList["remove"]("active")), _0x1419a0.classList['add']("active"), currentFilter=_0x1419a0.dataset["filter"], renderList();
  });
}), qs("#sortSelect").addEventListener("change", _0x2c55a6=> {
  currentSort=_0x2c55a6.target["value"], renderList();
}), qs("#addCustomerBtn").addEventListener("click", ()=> {
  openCustomerForm();
}), qs("#customerForm").addEventListener("submit", _0x4a3ce6=> {
  _0x4a3ce6.preventDefault(); const _0x5a48ae=_0x4a3ce6.target["querySelector"]("button[type=\"submit\"]"); if(_0x5a48ae?.['disabled'])return; _0x5a48ae&&(_0x5a48ae.disabled=true); const _0x3aa5bb=qs('#cId').value["trim"](), _0x3495c=qs("#cName").value['trim'](), _0x410139=qs('#cPhone').value["trim"](), _0x57d4cd=qs("#cAddress")?.["value"].trim()||'', _0xe779e2=qs("#cNotes")?.['value'].trim()||''; let _0x8be843=false; try {
    _0x8be843=_0x3aa5bb?Android.updateCustomer(_0x3aa5bb, _0x3495c, _0x410139, _0x57d4cd, _0xe779e2):Android.addCustomer(_0x3495c, _0x410139, '0', _0x57d4cd, _0xe779e2);
  }
  catch(_0x5f1de6) {
    console.error("customer save failed", _0x5f1de6);
  }
  _0x8be843?(invalidateCustomersCache(), window.Sync&&window.Sync["requestPush"](), window.androidAutoBackup&&window.androidAutoBackup(), toast("success", _0x3aa5bb?t("messages.customerUpdated"):t("messages.customerAdded")), bootstrap.Modal['getInstance'](qs("#customerModal"))?.["hide"](), renderList(), renderHero()):toast("error", _0x3aa5bb?t('messages.customerUpdateFailed'):t("messages.customerAddFailed")), _0x5a48ae&&(_0x5a48ae.disabled=false);
}), renderHero(), renderList(), '1'===getParam('new')&&openCustomerForm();
const editId=getParam("edit");
if(editId)try {
  const existing=JSON.parse(Android.getCustomer(editId));
  existing&&existing.id&&openCustomerForm(existing);
}
catch(_0x1f662d) {
}
window.refreshCurrentPageData=function() {
  invalidateCustomersCache(), renderHero(), renderList();
};
