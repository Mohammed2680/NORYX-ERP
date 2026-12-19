!(function() {
  'use strict'; if(!document.body["classList"].contains('customer-erp-page'))return; const _0x4fc6b0=_0xf110c6=>document.querySelector(_0xf110c6), _0x2888e1=["YER", "SAR", "USD"], _0x1c0acd= {
    'YER': {
      'ar':"الريال اليمني", 'en':'Yemeni\x20rial', 'symbol':"ر.ي"
    }, 'SAR': {
      'ar':"الريال السعودي", 'en':'Saudi\x20riyal', 'symbol':"ر.س"
    }, 'USD': {
      'ar':'الدولار\x20الأمريكي', 'en':"US dollar", 'symbol':'$'
    }
  }, _0xd0587b=_0x31f453=>String(_0x31f453?.['type']||'')+'_'+String(_0x31f453?.['id']??''), _0xc23275=String("function"==typeof getParam&&(getParam('id')||getParam("custId")||getParam('customerId'))||''); let _0x2057ec=null, _0xf1f09b=[], _0x64b261=false, _0x13836a="movements"; const _0x774f3f=()=>'en'===window.I18N?.["lang"]||'en'===document.documentElement["lang"], _0x5f2bff=(_0x361c58, _0x26f9c2)=>_0x774f3f()?_0x26f9c2:_0x361c58, _0x411462=_0x25ec06=>String(null==_0x25ec06?'':_0x25ec06).replace(/[&<>"']/g, _0xed18a9=>({
    '&':'&amp;', '<':'&lt;', '>':"&gt;", '\x22':"&quot;", '\x27':'&#39;'
  }
  [_0xed18a9])), _0x301123=_0x5880c8=> {
    const _0x267734=Number(_0x5880c8); return Number.isFinite(_0x267734)?_0x267734:0;
  }; function _0x7b10cd(_0x5d66ec) {
    try {
      return effectiveCurrencyCode(_0x5d66ec?.["currencyCode"]);
    }
    catch(_0x15387a) {
      return String(_0x5d66ec?.["currencyCode"]||"YER");
    }
  }
  function _0x281f86(_0x4b080d) {
    return _0x1c0acd[_0x4b080d]?.["symbol"]||("function"==typeof currencyLabelForCode?currencyLabelForCode(_0x4b080d):_0x4b080d);
  }
  function _0x482ad4(_0x226ab7) {
    if(_0x1c0acd[_0x226ab7])return _0x5f2bff(_0x1c0acd[_0x226ab7].ar, _0x1c0acd[_0x226ab7].en); try {
      return "function"==typeof currencyDisplayName?currencyDisplayName(getCurrencyMeta(_0x226ab7)):_0x226ab7;
    }
    catch(_0xde3eb8) {
      return _0x226ab7;
    }
  }
  function _0x46a44a(_0x3fa2de, _0x1315f4) {
    let _0x42714d; try {
      _0x42714d="function"==typeof formatDisplayNumber?formatDisplayNumber(_0x301123(_0x3fa2de), 6):_0x301123(_0x3fa2de).toLocaleString('en-US');
    }
    catch(_0x55d257) {
      _0x42714d=_0x301123(_0x3fa2de).toLocaleString("en-US");
    }
    return _0x42714d+'\x20'+_0x281f86(_0x1315f4);
  }
  function _0x43a258(_0x37d866) {
    return "<span class=\"customer-money\" dir=\""+(_0x774f3f()?"ltr":"rtl")+'\x22>'+_0x411462(_0x37d866)+"</span>";
  }
  function _0x34050f(_0x34d9bd, _0x30521f) {
    return _0x43a258(_0x46a44a(_0x34d9bd, _0x30521f));
  }
  function _0x52345f(_0x4a1eaa, _0x501efe) {
    const _0xac8878=_0x301123(_0x4a1eaa); return Math.abs(_0xac8878)<=0.0001?_0x46a44a(0, _0x501efe):(_0xac8878<0?'−\x20':'+\x20')+_0x46a44a(Math.abs(_0xac8878), _0x501efe);
  }
  function _0x4cc781(_0x370273) {
    return "debt"===_0x370273?.["type"]?_0x301123(_0x370273.amount)-_0x301123(_0x370273.discount):'payment'===_0x370273?.["type"]?-_0x301123(_0x370273.amount):0;
  }
  function _0xfeaf1(_0x4e3d6e) {
    return String(_0x4e3d6e?.["date"]||'').slice(0, 10);
  }
  function _0x30394c(_0x496385) {
    return String(_0x496385?.["time"]||'');
  }
  function _0x215d95(_0x22a114) {
    const _0x46e4c2=Number(_0x22a114?.['id']); return Number.isFinite(_0x46e4c2)?_0x46e4c2:0;
  }
  function _0x585a99(_0x2a59d2, _0x604339) {
    return _0xfeaf1(_0x2a59d2).localeCompare(_0xfeaf1(_0x604339))||_0x30394c(_0x2a59d2).localeCompare(_0x30394c(_0x604339))||_0x215d95(_0x2a59d2)-_0x215d95(_0x604339)||String(_0x2a59d2.type).localeCompare(String(_0x604339.type));
  }
  function _0x587adf(_0x4b4916, _0x26b19f) {
    return _0x585a99(_0x26b19f, _0x4b4916);
  }
  function _0x12d53f(_0x154747) {
    if(!_0x154747)return _0x5f2bff("غير متوفر", "Not available"); try {
      return'function'==typeof formatSystemDate?formatSystemDate(_0x154747):_0x154747;
    }
    catch(_0x124fe9) {
      return _0x154747;
    }
  }
  function _0x4e9199(_0x4754e3) {
    if(!_0x4754e3)return''; try {
      return'function'==typeof formatSystemTime?formatSystemTime(_0x4754e3):_0x4754e3;
    }
    catch(_0x447488) {
      return _0x4754e3;
    }
  }
  function _0x39f4e0(_0x5868fc) {
    return "payment"===_0x5868fc.type?_0x5f2bff("سداد دفعة", "Payment"):null!=_0x5868fc.invoiceNumber&&''!==String(_0x5868fc.invoiceNumber)?_0x5f2bff("فاتورة بيع", 'Sales\x20invoice'):_0x5f2bff("دين", "Debt");
  }
  function _0x16aa94(_0x263aa6) {
    if(null!=_0x263aa6.invoiceNumber&&''!==String(_0x263aa6.invoiceNumber)) {
      if("function"==typeof formatTxnInvoiceNo)return formatTxnInvoiceNo(_0x263aa6.invoiceNumber, _0x263aa6.date); return "RCV-"+(Number(_0x263aa6.invoiceYear)||Number(String(_0x263aa6.date||'').slice(0, 4))||new Date().getFullYear())+'-'+String(_0x263aa6.invoiceNumber).padStart(3, '0');
    }
    return _0x5f2bff("رقم العملية ", "Operation ")+String(_0x263aa6.id??'—');
  }
  function _0x14668a(_0x13dfb1) {
    const _0x5d386e=Object.create(null); return(_0x13dfb1||[]).forEach(_0x38d274=> {
      if(!_0x38d274||'debt'!==_0x38d274.type&&"payment"!==_0x38d274.type)return; const _0x697916=_0x7b10cd(_0x38d274), _0x59f63=_0x5d386e[_0x697916]||(_0x5d386e[_0x697916]= {
        'debt':0, 'payment':0, 'balance':0, 'count':0
      }); "debt"===_0x38d274.type?_0x59f63.debt+=_0x301123(_0x38d274.amount)-_0x301123(_0x38d274.discount):_0x59f63.payment+=_0x301123(_0x38d274.amount), _0x59f63.balance+=_0x4cc781(_0x38d274), _0x59f63.count+=1;
    }), _0x5d386e;
  }
  function _0x5ca2ea() {
    const _0x57be10=new Set(Object.keys(_0x14668a(_0xf1f09b))); return _0x57be10.size||_0x57be10.add("YER"), [..._0x57be10].sort((_0x469410, _0x3aa61a)=> {
      const _0xb25da5=_0x2888e1.indexOf(_0x469410), _0x5b0e6b=_0x2888e1.indexOf(_0x3aa61a); return _0xb25da5>=0||_0x5b0e6b>=0?(_0xb25da5<0?100:_0xb25da5)-(_0x5b0e6b<0?100:_0x5b0e6b):_0x482ad4(_0x469410).localeCompare(_0x482ad4(_0x3aa61a), _0x774f3f()?'en':'ar');
    });
  }
  function _0x1e1359(_0x24e3c0, _0x4e792f) {
    const _0x17069f=Array["from"](_0x24e3c0.querySelectorAll("[data-currency-card]")), _0x39cd25=_0x24e3c0.querySelector('[data-customer-currency-track]'); if(!_0x17069f.length)return; _0x4e792f=(_0x4e792f%_0x17069f.length+_0x17069f.length)%_0x17069f.length, _0x39cd25&&(_0x39cd25.style['transform']="translate3d("+100*-_0x4e792f+"%,0,0)"), _0x24e3c0.dataset["activeCurrencyCode"]=_0x17069f[_0x4e792f].dataset["currencyCard"]||'', _0x24e3c0.querySelectorAll("[data-customer-currency-dot]").forEach((_0x599e60, _0x1681de)=> {
      _0x599e60.setAttribute("aria-current", _0x1681de===_0x4e792f?"true":"false");
    }); const _0x50c681=_0x24e3c0.querySelector("[data-customer-currency-count]"); _0x50c681&&(_0x50c681.textContent=_0x17069f.length>1?_0x4e792f+1+'\x20/\x20'+_0x17069f.length:'');
  }
  function _0x5b4a00(_0x5376f8) {
    const _0x16f834=_0x5376f8.querySelector("[data-customer-currency-viewport]"); _0x16f834&&window.NoryxCurrencyCarouselGesture&&window.NoryxCurrencyCarouselGesture['bind'](_0x16f834, {
      'getCount':()=>_0x5376f8.querySelectorAll('[data-currency-card]').length, 'cycleOnTap':false, 'onStep':_0x1fc5ef=>function(_0x33607f, _0x37c66e) {
        const _0xc16e57=Array["from"](_0x33607f.querySelectorAll("[data-currency-card]")); if(_0xc16e57.length<2)return; const _0x5de1b3=_0xc16e57.findIndex(_0x58ee15=>_0x58ee15.dataset["currencyCard"]===_0x33607f.dataset["activeCurrencyCode"]); _0x1e1359(_0x33607f, Math.max(0, _0x5de1b3)+_0x37c66e);
      }
      (_0x5376f8, _0x1fc5ef)
    }), _0x5376f8.querySelectorAll("[data-customer-currency-dot]").forEach(_0x5dbfa1=>_0x5dbfa1.addEventListener("click", _0xf46893=> {
      _0xf46893.stopPropagation(), _0x1e1359(_0x5376f8, Number(_0x5dbfa1.dataset["index"]));
    }));
  }
  function _0x2532a3(_0x5bf798, _0x123667) {
    const _0x5509d1=(_0x2895b0=_0x123667.balance)>0.0001? {
      'text':_0x5f2bff('مستحق\x20على\x20العميل', "Due from customer"), 'css':"currency-due", 'tone':'due'
    }
    :_0x2895b0<-0.0001? {
      'text':_0x5f2bff("رصيد لصالح العميل", "Customer credit"), 'css':"currency-credit", 'tone':'credit'
    }
    : {
      'text':_0x5f2bff('الرصيد\x20متعادل', "Settled"), 'css':'currency-even', 'tone':"even"
    }; var _0x2895b0; const _0x54cc30=_0x123667.balance<-0.0001?'−\x20'+_0x46a44a(Math.abs(_0x123667.balance), _0x5bf798):_0x46a44a(Math.max(0, _0x123667.balance), _0x5bf798), _0x36edd9=[[_0x5f2bff("إجمالي الديون", 'Total\x20debts'), _0x34050f(_0x123667.debt, _0x5bf798), ''], [_0x5f2bff("إجمالي التحصيل", "Total collections"), _0x34050f(_0x123667.payment, _0x5bf798), ''], [_0x5f2bff("الرصيد الحالي", "Current balance"), _0x43a258(_0x54cc30), _0x5509d1.tone]]; return "<article class=\"currency-card "+_0x5509d1.css+"\" data-currency-card=\""+_0x411462(_0x5bf798)+"\"><div class=\"currency-card-head\"><span class=\"currency-code-badge\" dir=\"ltr\">"+_0x411462(_0x5bf798)+'</span><div\x20class=\x22currency-card-name\x22>'+_0x411462(_0x482ad4(_0x5bf798))+"</div></div><div class=\"currency-card-balance "+_0x5509d1.tone+'\x22>'+_0x43a258(_0x54cc30)+'</div><div\x20class=\x22currency-summary-divider\x22\x20aria-hidden=\x22true\x22></div><div\x20class=\x22currency-total-list\x22>'+_0x36edd9.map(([_0x27f739, _0x44567, _0x57a609])=>"<div class=\"currency-total-row\"><span>"+_0x411462(_0x27f739)+"</span><b class=\"currency-total-value "+_0x411462(_0x57a609)+'\x22>'+_0x44567+'</b></div>').join('')+'</div></article>';
  }
  function _0x5550a5() {
    if(!_0x2057ec)return; _0x4fc6b0("#custName").textContent=_0x2057ec.name||_0x5f2bff("عميل", 'Customer'), _0x4fc6b0("#customerAvatar").innerHTML="<i class=\"fa-regular fa-user\"></i>"; const _0x4ef55a=String(_0x2057ec.phone||'').trim()||'—'; _0x4fc6b0("#custPhone").textContent=_0x4ef55a, _0x4fc6b0('#custPhoneSummary')&&(_0x4fc6b0("#custPhoneSummary").textContent=_0x4ef55a); const _0x4267a8=String(_0x2057ec.address||'').trim()||'—'; _0x4fc6b0('#custAddress').textContent=_0x4267a8, _0x4fc6b0("#custAddressDetail").textContent=_0x4267a8; const _0x48cea5=String(_0x2057ec.notes||'').trim()||'—'; _0x4fc6b0("#custNotes").textContent=_0x48cea5, _0x4fc6b0('#custNotesSummary')&&(_0x4fc6b0("#custNotesSummary").textContent=_0x48cea5), _0x4fc6b0('#customerRegisteredDate').textContent=_0x5f2bff("غير متوفر", "Not available"); const {
      state:_0x46a89b, age:_0x24a33e
    }
    =(function() {
      const _0x446d9d=Object.create(null); _0xf1f09b.forEach(_0x41317d=> {
        const _0x547b04=_0x7b10cd(_0x41317d), _0xef6260=_0x446d9d[_0x547b04]||(_0x446d9d[_0x547b04]= {
          'debts':[], 'payments':0
        }); "debt"===_0x41317d.type?_0xef6260.debts["push"]({
          'date':_0xfeaf1(_0x41317d), 'dueDate':String(_0x41317d.dueDate||''), 'remaining':Math.max(0, _0x301123(_0x41317d.amount)-_0x301123(_0x41317d.discount)), 'original':_0x41317d
        }):'payment'===_0x41317d.type&&(_0xef6260.payments+=Math.max(0, _0x301123(_0x41317d.amount)));
      }); const _0x44b4ec=new Date(); _0x44b4ec.setHours(0, 0, 0, 0); const _0x403271=[]; let _0x2cb388=false; Object.values(_0x446d9d).forEach(_0x5632c1=> {
        _0x5632c1.debts['sort']((_0x2ca5a6, _0x35ef80)=>_0x2ca5a6.date["localeCompare"](_0x35ef80.date)||_0x215d95(_0x2ca5a6.original)-_0x215d95(_0x35ef80.original)); let _0xa5f525=_0x5632c1.payments; _0x5632c1.debts["forEach"](_0x43ae32=> {
          const _0x3f3d0a=Math.min(_0x43ae32.remaining, _0xa5f525); if(_0x43ae32.remaining-=_0x3f3d0a, _0xa5f525-=_0x3f3d0a, _0x43ae32.remaining>0.0001) {
            _0x403271.push(_0x43ae32); const _0x1ce599=_0x43ae32.date?new Date(_0x43ae32.date+"T00:00:00"):null, _0xfd9de5=_0x43ae32.dueDate?new Date(_0x43ae32.dueDate+"T23:59:59"):null; (_0xfd9de5&&Number.isFinite(_0xfd9de5.getTime())&&_0xfd9de5<new Date()||_0x1ce599&&Number.isFinite(_0x1ce599.getTime())&&_0x44b4ec-_0x1ce599>=86400000)&&(_0x2cb388=true);
          }
        });
      }); const _0x4033cb=_0x403271.map(_0x5f3b3e=>_0x5f3b3e.date).filter(Boolean).sort(); let _0x2927e1=_0x5f2bff('—', '—'); if(_0x4033cb.length) {
        const _0x148602=new Date(_0x4033cb[0]+"T00:00:00"); Number.isFinite(_0x148602.getTime())&&(_0x2927e1=Math.max(0, Math.floor((_0x44b4ec-_0x148602)/86400000))+'\x20'+_0x5f2bff('يوم', "days"));
      }
      const _0x3563aa=_0x14668a(_0xf1f09b), _0x48cae8=Object.values(_0x3563aa).some(_0x2e72ae=>_0x2e72ae.balance>0.0001), _0x44c140=Object.values(_0x3563aa).some(_0x44eebc=>_0x44eebc.balance<-0.0001); let _0x20ff6c; return _0x20ff6c=_0x48cae8?_0x2cb388? {
        'text':_0x5f2bff("متأخر", "Overdue"), 'css':"status-due"
      }
      : {
        'text':_0x5f2bff("مدين", 'Outstanding'), 'css':'status-due'
      }
      :_0x44c140? {
        'text':_0x5f2bff("له رصيد دائن", "Customer credit"), 'css':"status-credit"
      }
      : {
        'text':_0x5f2bff('مسدد', "Settled"), 'css':"status-paid"
      }, {
        'state':_0x20ff6c, 'age':_0x2927e1
      };
    }
    ()), _0x5542d4=_0x4fc6b0("#customerStatus"); _0x5542d4.textContent=_0x5f2bff('عميل\x20نشط', 'Active\x20customer'), _0x5542d4.className='customer-status-badge\x20status-active'; const _0x3d7bf3=_0x4fc6b0("#customerBalanceStatus"); _0x3d7bf3&&(_0x3d7bf3.textContent=_0x46a89b.text, _0x3d7bf3.className="customer-financial-status "+_0x46a89b.css), _0x4fc6b0('#debtAge').textContent=_0x24a33e; const _0x4a3805=_0xf1f09b.filter(_0x5b7a24=>"payment"===_0x5b7a24.type); _0x4fc6b0("#payFreq").textContent=_0x4a3805.length?_0x4a3805.length+'\x20'+_0x5f2bff('مرة', "payments"):_0x5f2bff('لا\x20يوجد', 'None'); const _0x467a63=_0xf1f09b.slice().sort(_0x587adf)[0]; _0x4fc6b0("#lastOpText").textContent=_0x467a63?('debt'===_0x467a63.type?_0x5f2bff('آخر\x20حركة:\x20دين\x20', "Last activity: debt "):_0x5f2bff("آخر حركة: سداد ", "Last activity: payment "))+_0x46a44a(_0x301123(_0x467a63.amount), _0x7b10cd(_0x467a63)):_0x5f2bff("لا توجد عمليات بعد", 'No\x20transactions\x20yet'); const _0x5ba73a=encodeURIComponent(_0xc23275); _0x4fc6b0("#addDebtAction").href="new-debt.html?id="+_0x5ba73a, _0x4fc6b0("#recordPaymentAction").href="payment.html?id="+_0x5ba73a;
  }
  function _0x13930c() {
    const _0x4f51b=Object.create(null), _0x4220a9=new Map(); return _0xf1f09b.slice().sort(_0x585a99).forEach(_0x1c52c6=> {
      const _0x36783b=_0x7b10cd(_0x1c52c6); _0x4f51b[_0x36783b]=(_0x4f51b[_0x36783b]||0)+_0x4cc781(_0x1c52c6), _0x4220a9['set'](_0xd0587b(_0x1c52c6), _0x4f51b[_0x36783b]);
    }), {
      'balance':_0x4f51b, 'after':_0x4220a9
    };
  }
  function _0x56832c() {
    return {
      'currency':_0x4fc6b0("#filterCurrency")?.["value"]||"all", 'type':_0x4fc6b0('#filterType')?.["value"]||"all", 'from':_0x4fc6b0("#filterFromDate")?.["value"]||'', 'to':_0x4fc6b0("#filterToDate")?.['value']||''
    };
  }
  function _0xd16c2c(_0x3bbe9c=_0x56832c()) {
    if(_0x3bbe9c["from"]&&_0x3bbe9c.to&&_0x3bbe9c['from']>_0x3bbe9c.to)return {
      'invalid':true, 'list':[]
    }; const _0x306507=_0xf1f09b.filter(_0x5b235f=>("all"===_0x3bbe9c.currency||_0x7b10cd(_0x5b235f)===_0x3bbe9c.currency)&&("all"===_0x3bbe9c.type||_0x5b235f.type===_0x3bbe9c.type)&&function(_0x3be188, _0x1b3c20) {
      const _0x286535=_0xfeaf1(_0x3be188); return!((_0x1b3c20["from"]||_0x1b3c20.to)&&!_0x286535)&&(!_0x1b3c20["from"]||_0x286535>=_0x1b3c20['from'])&&(!_0x1b3c20.to||_0x286535<=_0x1b3c20.to);
    }
    (_0x5b235f, _0x3bbe9c)).sort(_0x587adf); return {
      'invalid':false, 'list':_0x306507
    };
  }
  function _0x24ca6d() {
    const _0x595900=_0x4fc6b0("#filterCurrency"); if(!_0x595900)return; const _0x3c0890=_0x595900.value||"all"; _0x595900.innerHTML="<option value=\"all\">"+_0x411462(_0x5f2bff("جميع العملات", "All currencies"))+'</option>'+_0x5ca2ea().map(_0x39a005=>"<option value=\""+_0x411462(_0x39a005)+'\x22>'+_0x411462(_0x482ad4(_0x39a005)+'\x20('+_0x281f86(_0x39a005)+')')+'</option>').join(''), _0x595900.value=[..._0x595900.options].some(_0x353139=>_0x353139.value===_0x3c0890)?_0x3c0890:'all'; const _0x39e898=_0x4fc6b0("#filterType"); if(_0x39e898) {
      const _0x3aee6a=_0x39e898.value||"all"; _0x39e898.innerHTML='<option\x20value=\x22all\x22>'+_0x411462(_0x5f2bff('جميع\x20العمليات', "All operations"))+"</option><option value=\"debt\">"+_0x411462(_0x5f2bff("الديون والفواتير", "Debts and invoices"))+"</option><option value=\"payment\">"+_0x411462(_0x5f2bff("السداد", "Payments"))+"</option>", _0x39e898.value=["all", 'debt', "payment"].includes(_0x3aee6a)?_0x3aee6a:"all";
    }
  }
  function _0x31ce2f(_0x42b91e, _0x327566) {
    const _0x2c861c=_0x4fc6b0("#filteredSummary"); if(_0x327566)return void(_0x2c861c.innerHTML="<div class=\"customer-empty-state\">"+_0x411462(_0x5f2bff("تاريخ البداية يجب أن يسبق تاريخ النهاية.", 'Start\x20date\x20must\x20not\x20be\x20after\x20end\x20date.'))+'</div>'); if(!_0x42b91e.length)return void(_0x2c861c.innerHTML="<div class=\"filtered-summary-card\"><div class=\"filtered-summary-title\">"+_0x411462(_0x5f2bff("الحركات المطابقة", "Matching transactions"))+"</div><div class=\"filtered-summary-row\"><span>"+_0x411462(_0x5f2bff("عدد الحركات", 'Transactions'))+'</span><b>0</b></div></div>'); const _0x44ab19=_0x14668a(_0x42b91e), _0x4f645b=function(_0x495b68, _0x4b7b0b) {
      if("all"!==_0x4b7b0b)return[_0x4b7b0b]; const _0x4ddf00=[...new Set(_0x495b68.map(_0x7b10cd))]; return _0x4ddf00.length?_0x4ddf00.sort((_0x32547c, _0x1b4d2a)=>_0x5ca2ea().indexOf(_0x32547c)-_0x5ca2ea().indexOf(_0x1b4d2a)):[];
    }
    (_0x42b91e, _0x56832c().currency); _0x2c861c.innerHTML=_0x4f645b.map(_0x2dd35f=> {
      const _0x4998ca=_0x44ab19[_0x2dd35f]|| {
        'debt':0, 'payment':0, 'balance':0, 'count':0
      }, _0x2fa061="debt"===_0x56832c().type?_0x5f2bff("إجمالي المدين المعروض", "Displayed debit"):"payment"===_0x56832c().type?_0x5f2bff("إجمالي المدفوع المعروض", "Displayed paid"):_0x5f2bff("صافي الحركات المعروضة", "Displayed net movement"), _0x4a0fed="debt"===_0x56832c().type?_0x46a44a(_0x4998ca.debt, _0x2dd35f):'payment'===_0x56832c().type?_0x46a44a(_0x4998ca.payment, _0x2dd35f):_0x52345f(_0x4998ca.balance, _0x2dd35f); return "<div class=\"filtered-summary-card\"><div class=\"filtered-summary-title\">"+_0x411462(_0x482ad4(_0x2dd35f)+'\x20('+_0x281f86(_0x2dd35f)+')')+"</div><div class=\"filtered-summary-row\"><span>"+_0x411462(_0x5f2bff("المدين", 'Debit'))+"</span><b>"+_0x34050f(_0x4998ca.debt, _0x2dd35f)+'</b></div><div\x20class=\x22filtered-summary-row\x22><span>'+_0x411462(_0x5f2bff("المدفوع", "Paid"))+"</span><b>"+_0x34050f(_0x4998ca.payment, _0x2dd35f)+'</b></div><div\x20class=\x22filtered-summary-row\x22><span>'+_0x411462(_0x2fa061)+"</span><b>"+_0x43a258(_0x4a0fed)+"</b></div><div class=\"filtered-summary-row\"><span>"+_0x411462(_0x5f2bff("عدد الحركات", "Transactions"))+"</span><b>"+_0x411462(String(_0x4998ca.count))+"</b></div></div>";
    }).join('');
  }
  function _0x48ebb4(_0x1dbb1c, _0x12d178) {
    const _0x57c9fa=_0x7b10cd(_0x1dbb1c), _0x13db84="debt"===_0x1dbb1c.type, _0x183d30=_0x4cc781(_0x1dbb1c), _0x4f1b85=Math.abs(_0x183d30), _0x1ee951=_0x13db84?_0x183d30:0, _0x466ce2=_0x13db84?0:_0x301123(_0x1dbb1c.amount), _0x2769ce=_0x12d178["get"](_0xd0587b(_0x1dbb1c))||0, _0x55e73f=_0x39f4e0(_0x1dbb1c), _0x3b0c1b=_0x13db84?"debt":"payment", _0x431364=!_0x13db84&&_0x2769ce>0.0001, _0x5ec273=_0x13db84?"debt":_0x431364?"payment partial":"payment full", _0x5a98fe=_0x13db84?_0x5f2bff("عليه دين", "Due"):_0x431364?_0x5f2bff("سداد جزئي", "Partial payment"):_0x5f2bff("تم السداد", "Paid in full"), _0x169229=_0x46a44a(_0x4f1b85, _0x57c9fa), _0x405714=_0x4e9199(_0x1dbb1c.time), _0x2c8701=_0x1dbb1c.reason||(_0x13db84?_0x5f2bff("عملية دين مسجلة", "Debt recorded"):_0x5f2bff("دفعة سداد مسجلة", "Payment recorded")), _0x4e3d1e=_0x2769ce>0.0001?'due':_0x2769ce<-0.0001?"credit":'', _0x32338b=_0x13db84?"<span class=\"operation-value-label\">"+_0x411462(_0x5f2bff('قيمة\x20العملية', "Transaction amount"))+"</span><strong class=\"operation-amount "+_0x3b0c1b+'\x22>'+_0x43a258(_0x169229)+"</strong>":"<strong class=\"operation-amount "+_0x3b0c1b+'\x22>'+_0x43a258(_0x169229)+"</strong>", _0x494731=function(_0x50e9b4, _0x48ce1d, _0x376c2d) {
      const _0x43d47f="payment"===_0x50e9b4?.['type']?-_0x301123(_0x48ce1d):_0x301123(_0x48ce1d); return Math.abs(_0x43d47f)<=0.0001?_0x46a44a(0, _0x376c2d):(_0x43d47f<0?'-':'+')+_0x46a44a(Math.abs(_0x43d47f), _0x376c2d);
    }
    (_0x1dbb1c, _0x2769ce, _0x57c9fa), _0xdc7e8d=_0x13db84?'fa-receipt':'fa-money-bill-wave'; return "<article class=\"customer-operation-card\" data-operation-card=\""+_0x411462(_0xd0587b(_0x1dbb1c))+'\x22><div\x20class=\x22operation-header\x22><div\x20class=\x22operation-heading-group\x22><span\x20class=\x22operation-type-icon\x20'+_0x3b0c1b+"\" aria-hidden=\"true\"><i class=\"fa-solid "+_0xdc7e8d+"\"></i></span><div class=\"operation-heading-copy\"><div class=\"operation-card-title\">"+_0x411462(_0x55e73f)+'</div><div\x20class=\x22operation-reference-row\x22><span\x20class=\x22currency-code-badge\x22\x20dir=\x22ltr\x22>'+_0x411462(_0x281f86(_0x57c9fa))+"</span><span class=\"operation-reference\" dir=\"ltr\">"+_0x411462(_0x16aa94(_0x1dbb1c))+"</span></div><p class=\"operation-description\">"+_0x411462(_0x2c8701)+"</p></div></div><div class=\"operation-head-actions\"><button class=\"txn-actions\" type=\"button\" data-action-type=\""+_0x411462(_0x1dbb1c.type)+'\x22\x20data-action-id=\x22'+_0x411462(String(_0x1dbb1c.id))+"\" aria-label=\""+_0x411462(_0x5f2bff("خيارات العملية", "Transaction options"))+"\">⋮</button><span class=\"operation-status-badge "+_0x5ec273+'\x22>'+_0x411462(_0x5a98fe)+'</span></div></div><div\x20class=\x22operation-divider\x22\x20aria-hidden=\x22true\x22></div><div\x20class=\x22operation-value-block\x22>'+_0x32338b+'</div><div\x20class=\x22operation-financials\x22><div\x20class=\x22operation-financial-tile\x20operation-tile-debit\x22><span\x20class=\x22operation-tile-icon\x22><i\x20class=\x22fa-solid\x20fa-circle-exclamation\x22\x20aria-hidden=\x22true\x22></i></span><div\x20class=\x22operation-tile-copy\x22><span>'+_0x411462(_0x5f2bff("المدين", 'Debit'))+"</span><b>"+(_0x13db84?_0x34050f(_0x1ee951, _0x57c9fa):'—')+"</b></div></div><div class=\"operation-financial-tile operation-tile-credit\"><span class=\"operation-tile-icon\"><i class=\"fa-solid fa-hand-holding-dollar\" aria-hidden=\"true\"></i></span><div class=\"operation-tile-copy\"><span>"+_0x411462(_0x5f2bff('المدفوع', "Paid"))+"</span><b>"+(_0x13db84?'—':_0x34050f(_0x466ce2, _0x57c9fa))+'</b></div></div></div><div\x20class=\x22operation-footer\x22><div\x20class=\x22operation-running\x22><span>'+_0x411462(_0x5f2bff("الرصيد بعد العملية", "Balance after operation"))+"</span><b class=\""+_0x4e3d1e+'\x22>'+_0x43a258(_0x494731)+"</b></div><div class=\"operation-meta\"><span><i class=\"fa-regular fa-calendar\" aria-hidden=\"true\"></i>"+_0x411462(_0x12d53f(_0x1dbb1c.date))+"</span>"+(_0x405714?"<span><i class=\"fa-regular fa-clock\" aria-hidden=\"true\"></i>"+_0x411462(_0x405714)+"</span>":'')+"</div></div><details class=\"operation-details\"><summary>"+_0x411462(_0x5f2bff("عرض تفاصيل العملية", "View transaction details"))+'</summary><div\x20class=\x22operation-details-body\x22>'+function(_0x5158fa) {
      const _0x4c4152=[]; if(_0x4c4152.push("<div class=\"operation-detail-item\">"+_0x411462(_0x5f2bff('نوع\x20العملية', "Operation type"))+": <b>"+_0x411462(_0x39f4e0(_0x5158fa))+"</b></div>"), _0x4c4152.push("<div class=\"operation-detail-item\">"+_0x411462(_0x5f2bff("المرجع", "Reference"))+": <b dir=\"ltr\">"+_0x411462(_0x16aa94(_0x5158fa))+"</b></div>"), _0x4c4152.push("<div class=\"operation-detail-item\">"+_0x411462(_0x5f2bff("العملة", "Currency"))+':\x20<b>'+_0x411462(_0x482ad4(_0x7b10cd(_0x5158fa)))+'\x20('+_0x411462(_0x281f86(_0x7b10cd(_0x5158fa)))+")</b></div>"), "debt"===_0x5158fa.type) {
        _0x4c4152.push("<div class=\"operation-detail-item\">"+_0x411462(_0x5f2bff("إجمالي الفاتورة", "Invoice amount"))+':\x20<b>'+_0x34050f(_0x5158fa.amount, _0x7b10cd(_0x5158fa))+"</b></div>"), 0!==_0x301123(_0x5158fa.discount)&&_0x4c4152.push("<div class=\"operation-detail-item\">"+_0x411462(_0x5f2bff("الخصم", "Discount"))+": <b>"+_0x34050f(_0x5158fa.discount, _0x7b10cd(_0x5158fa))+"</b></div>"), _0x5158fa.dueDate&&_0x4c4152.push('<div\x20class=\x22operation-detail-item\x22>'+_0x411462(_0x5f2bff("موعد الاستحقاق", "Due date"))+": <b>"+_0x411462(_0x12d53f(_0x5158fa.dueDate))+"</b></div>"), null!=_0x5158fa.paidAmount&&_0x301123(_0x5158fa.paidAmount)>0.0001&&_0x4c4152.push('<div\x20class=\x22operation-detail-item\x22>'+_0x411462(_0x5f2bff("دفعات مرتبطة بالفاتورة", "Payments linked to invoice"))+": <b>"+_0x34050f(_0x5158fa.paidAmount, _0x7b10cd(_0x5158fa))+"</b></div>"); const _0x4a16c8=Array.isArray(_0x5158fa.items)?_0x5158fa.items:[]; if(_0x4a16c8.length) {
          const _0x30a9e7=_0x4a16c8.map(_0x59fc46=> {
            const _0x5c7c4b=_0x59fc46?.["name"]||_0x59fc46?.["productName"]||_0x59fc46?.["title"]||_0x5f2bff("صنف", 'Item'), _0x440601=_0x301123(_0x59fc46?.["quantity"]??_0x59fc46?.["qty"]), _0x28da7c=_0x301123(_0x59fc46?.["unitPrice"]??_0x59fc46?.["price"]), _0x423c3b=_0x301123(_0x59fc46?.["amount"]??_0x59fc46?.["total"]??_0x440601*_0x28da7c); return "<li>"+_0x411462(_0x5c7c4b)+" — "+_0x411462(_0x5f2bff("الكمية", "Qty"))+':\x20'+_0x411462(String(_0x440601))+" — "+_0x411462(_0x5f2bff('سعر\x20الوحدة', 'Unit\x20price'))+':\x20'+_0x34050f(_0x28da7c, _0x7b10cd(_0x5158fa))+" — "+_0x411462(_0x5f2bff('الإجمالي', 'Total'))+':\x20'+_0x34050f(_0x423c3b, _0x7b10cd(_0x5158fa))+"</li>";
          }).join(''); _0x4c4152.push("<ul class=\"operation-items\">"+_0x30a9e7+"</ul>");
        }
      }
      return _0x5158fa.reason&&_0x4c4152.push("<div class=\"operation-detail-item\">"+_0x411462(_0x5f2bff("الوصف", "Description"))+": <b>"+_0x411462(_0x5158fa.reason)+"</b></div>"), _0x4c4152.join('');
    }
    (_0x1dbb1c)+"</div></details></article>";
  }
  function _0x48d46c() {
    const _0x370c89=_0x4fc6b0("#customerOperationList"), _0x23b716=_0x56832c(), _0x5667a4=_0xd16c2c(_0x23b716); if("data"!==_0x13836a) {
      const _0x3f88b6="debt"===_0x23b716.type?"invoices":"payment"===_0x23b716.type?'payments':'movements'; _0x13836a=_0x3f88b6; const _0x16baac= {
        'all':_0x5f2bff("الكل · الديون · الدفعات", "All · invoices · payments"), 'debt':_0x5f2bff("الفواتير", "Invoices"), 'payment':_0x5f2bff("الدفعات", 'Payments')
      }, _0x4ef732=_0x4fc6b0("#activeFilterLabel"); _0x4ef732&&(_0x4ef732.textContent=_0x16baac[_0x23b716.type]||_0x16baac.all), document.querySelectorAll('.customer-profile-tab').forEach(_0x1af55c=> {
        const _0x4856a3=_0x1af55c.dataset['profileTab']===_0x3f88b6; _0x1af55c.classList["toggle"]("active", _0x4856a3), _0x1af55c.setAttribute("aria-selected", _0x4856a3?"true":'false');
      });
    }
    _0x31ce2f(_0x5667a4.list, _0x5667a4.invalid); const _0x220909=_0x4fc6b0("#showAllOperations"); if(_0x5667a4.invalid)return _0x370c89.innerHTML="<div class=\"customer-empty-state\">"+_0x411462(_0x5f2bff("راجع نطاق التاريخ، لا يمكن أن يكون (من) بعد (إلى).", "Check the date range: start cannot be after end."))+"</div>", _0x220909.hidden=true, void(_0x4fc6b0('#statementSection').hidden||_0x23bce6()); if(!_0x5667a4.list["length"])return _0x370c89.innerHTML="<div class=\"customer-empty-state\"><i class=\"fa-regular fa-folder-open\"></i><br>"+_0x411462(_0x5f2bff("لا توجد عمليات تطابق الفلاتر المحددة.", "No transactions match the selected filters."))+"</div>", _0x220909.hidden=true, void(_0x4fc6b0('#statementSection').hidden||_0x23bce6()); const _0x3b414c=_0x64b261?_0x5667a4.list["length"]:Math.min(5, _0x5667a4.list['length']), _0x23cf22=_0x13930c().after; _0x370c89.innerHTML=_0x5667a4.list["slice"](0, _0x3b414c).map(_0x409c09=>_0x48ebb4(_0x409c09, _0x23cf22)).join(''), _0x370c89.querySelectorAll(".txn-actions").forEach(_0x4b9ace=>_0x4b9ace.addEventListener("click", _0x235554=> {
      _0x235554.stopPropagation(), "function"==typeof window.openTxnActions&&window.openTxnActions(_0x4b9ace.dataset["actionType"], _0x4b9ace.dataset['actionId']);
    })), _0x220909.hidden=_0x5667a4.list["length"]<=5, _0x220909.textContent=_0x64b261?_0x5f2bff("عرض عدد أقل", "Show fewer"):_0x5f2bff("عرض المزيد من العمليات", "Show more transactions"), _0x4fc6b0("#statementSection").hidden||_0x23bce6();
  }
  function _0x6408d3() {
    const _0x5756d4=_0x56832c(); if(_0x5756d4['from']&&_0x5756d4.to&&_0x5756d4["from"]>_0x5756d4.to)return {
      'invalid':true, 'range':_0x5756d4, 'groups':[], 'visible':[]
    }; const _0x20aa0f=_0xf1f09b.filter(_0x18e5ed=>("all"===_0x5756d4.currency||_0x7b10cd(_0x18e5ed)===_0x5756d4.currency)&&(!_0x5756d4.to||_0xfeaf1(_0x18e5ed)&&_0xfeaf1(_0x18e5ed)<=_0x5756d4.to)), _0x561321=Object.create(null), _0x5abe3d=Object.create(null); _0x20aa0f.forEach(_0x12f0ac=> {
      const _0x5ad7b9=_0x7b10cd(_0x12f0ac), _0xd92670=_0xfeaf1(_0x12f0ac); _0x5756d4["from"]&&_0xd92670&&_0xd92670<_0x5756d4["from"]&&(_0x561321[_0x5ad7b9]=(_0x561321[_0x5ad7b9]||0)+_0x4cc781(_0x12f0ac)), _0x5abe3d[_0x5ad7b9]=(_0x5abe3d[_0x5ad7b9]||0)+_0x4cc781(_0x12f0ac);
    }); const _0x15bfdf=_0xf1f09b.filter(_0x1ad905=>("all"===_0x5756d4.currency||_0x7b10cd(_0x1ad905)===_0x5756d4.currency)&&(!_0x5756d4.to||_0xfeaf1(_0x1ad905)&&_0xfeaf1(_0x1ad905)<=_0x5756d4.to)&&(!_0x5756d4['from']||_0xfeaf1(_0x1ad905)&&_0xfeaf1(_0x1ad905)>=_0x5756d4["from"])).sort(_0x585a99).filter(_0x198be5=>'all'===_0x5756d4.type||_0x198be5.type===_0x5756d4.type), _0x3225c4=_0x13930c().after, _0x23e96f="all"!==(_0x326aca= {
      'range':_0x5756d4, 'opening':_0x561321, 'visible':_0x15bfdf
    }).range["currency"]?[_0x326aca.range["currency"]]:_0x5ca2ea().filter(_0x131426=> {
      const _0x578b6b=_0x326aca.opening[_0x131426]||0, _0x2365e7=_0x326aca.visible['some'](_0x1d73e4=>_0x7b10cd(_0x1d73e4)===_0x131426), _0x461d69=_0xf1f09b.some(_0x4935b1=>_0x7b10cd(_0x4935b1)===_0x131426&&(!_0x326aca.range['to']||_0xfeaf1(_0x4935b1)<=_0x326aca.range['to'])); return _0x2365e7||Math.abs(_0x578b6b)>0.0001||_0x461d69;
    }); var _0x326aca; const _0x1321f8=_0x23e96f.map(_0x30ed82=> {
      const _0x55b20b=_0x15bfdf.filter(_0x1bfb26=>_0x7b10cd(_0x1bfb26)===_0x30ed82).sort(_0x585a99), _0x45f265=_0x55b20b.reduce((_0x2c1f26, _0x1e6a2f)=>("debt"===_0x1e6a2f.type?_0x2c1f26.debit+=_0x301123(_0x1e6a2f.amount)-_0x301123(_0x1e6a2f.discount):_0x2c1f26.credit+=_0x301123(_0x1e6a2f.amount), _0x2c1f26), {
        'debit':0, 'credit':0
      }); return {
        'code':_0x30ed82, 'rows':_0x55b20b, 'opening':_0x561321[_0x30ed82]||0, 'debit':_0x45f265.debit, 'credit':_0x45f265.credit, 'ending':_0x5abe3d[_0x30ed82]||0, 'after':_0x3225c4
      };
    }); return {
      'invalid':false, 'range':_0x5756d4, 'groups':_0x1321f8, 'visible':_0x15bfdf
    };
  }
  function _0x102d50(_0x245851) {
    return(_0x245851["from"]?_0x12d53f(_0x245851["from"]):_0x5f2bff('البداية', "Beginning"))+" — "+(_0x245851.to?_0x12d53f(_0x245851.to):_0x5f2bff('حتى\x20الآن', "To date"));
  }
  function _0x469173(_0x2941ff, _0x166bfb, _0x33da90=true) {
    const _0x3f8da6=_0x2941ff.code, _0x553599=_0x2941ff.opening, _0x5b6499=_0x2941ff.ending, _0x56c003=_0x5b6499>0.0001?"due":_0x5b6499<-0.0001?'credit':''; return "<article class=\"statement-currency-card\"><div class=\"statement-currency-title\"><span>"+_0x411462(_0x482ad4(_0x3f8da6))+"</span><span class=\"currency-code-badge\" dir=\"ltr\">"+_0x411462(_0x281f86(_0x3f8da6))+'</span></div><div\x20class=\x22statement-balance-summary\x22>'+_0x1d511e(_0x5f2bff("الرصيد الافتتاحي", "Opening balance"), _0x52345f(_0x553599, _0x3f8da6), _0x553599<-0.0001?"credit":_0x553599>0.0001?"due":'')+_0x1d511e(_0x5f2bff("المدين المعروض", "Displayed debit"), _0x46a44a(_0x2941ff.debit, _0x3f8da6), '')+_0x1d511e(_0x5f2bff("إجمالي المدفوع", "Total paid"), _0x46a44a(_0x2941ff.credit, _0x3f8da6), '')+_0x1d511e(_0x5f2bff('الرصيد\x20في\x20نهاية\x20الفترة', 'Balance\x20at\x20period\x20end'), _0x52345f(_0x5b6499, _0x3f8da6), _0x56c003)+'</div>'+(_0x33da90?"<div class=\"statement-table-wrap\"><table class=\"statement-table\"><thead><tr>"+[_0x5f2bff("التاريخ والوقت", "Date and time"), _0x5f2bff("نوع الحركة", "Type"), _0x5f2bff('المرجع', "Reference"), _0x5f2bff('الوصف', 'Description'), _0x5f2bff("مدين", 'Debit'), _0x5f2bff("المدفوع", "Paid"), _0x5f2bff("العملة", "Currency"), _0x5f2bff("الرصيد الجاري", "Running balance")].map(_0x49e83d=>"<th>"+_0x411462(_0x49e83d)+"</th>").join('')+"</tr></thead><tbody>"+(_0x2941ff.rows["length"]?function(_0x5b0031) {
      return _0x5b0031.rows["map"](_0x23da85=> {
        const _0x38ac2e=_0x5b0031.code, _0x3c294d="debt"===_0x23da85.type, _0x15bc74=_0x3c294d?_0x301123(_0x23da85.amount)-_0x301123(_0x23da85.discount):0, _0xfab39e=_0x3c294d?0:_0x301123(_0x23da85.amount), _0x51d0cb=_0x5b0031.after["get"](_0xd0587b(_0x23da85))||0, _0xaa03d0=_0x12d53f(_0x23da85.date)+(_0x4e9199(_0x23da85.time)?'\x20'+_0x4e9199(_0x23da85.time):''); return'<tr>'+[[_0x5f2bff("التاريخ والوقت", "Date and time"), _0xaa03d0, ''], [_0x5f2bff("نوع الحركة", "Type"), _0x39f4e0(_0x23da85), ''], [_0x5f2bff("المرجع", 'Reference'), _0x16aa94(_0x23da85), ''], [_0x5f2bff("الوصف", "Description"), _0x23da85.reason||'—', ''], [_0x5f2bff("مدين", 'Debit'), _0x15bc74?_0x46a44a(_0x15bc74, _0x38ac2e):'—', "amount-cell debit-cell"], [_0x5f2bff("المدفوع", "Paid"), _0xfab39e?_0x46a44a(_0xfab39e, _0x38ac2e):'—', "amount-cell credit-cell"], [_0x5f2bff("العملة", "Currency"), _0x281f86(_0x38ac2e), "amount-cell"], [_0x5f2bff("الرصيد الجاري", "Running balance"), _0x52345f(_0x51d0cb, _0x38ac2e), "amount-cell balance-cell "+(_0x51d0cb>0.0001?"due":_0x51d0cb<-0.0001?'credit':'')]].map(([_0x3d0a0f, _0x2c3942, _0x47a561])=> {
          const _0x574c2d=_0x47a561.includes('amount-cell')&&'—'!==_0x2c3942?_0x43a258(_0x2c3942):_0x411462(_0x2c3942); return "<td class=\""+_0x47a561+"\" data-label=\""+_0x411462(_0x3d0a0f)+'\x22>'+_0x574c2d+"</td>";
        }).join('')+"</tr>";
      }).join('');
    }
    (_0x2941ff):'<tr><td\x20colspan=\x228\x22\x20class=\x22statement-no-rows\x22>'+_0x411462(_0x166bfb)+"</td></tr>")+"</tbody></table></div>":'')+'</article>';
  }
  function _0x1d511e(_0x2fb38a, _0x1445b2, _0x38e0ec) {
    return "<div class=\"statement-summary-item\"><span>"+_0x411462(_0x2fb38a)+"</span><b class=\""+_0x411462(_0x38e0ec||'')+'\x22>'+_0x43a258(_0x1445b2)+"</b></div>";
  }
  function _0x23bce6() {
    const _0x391718=_0x4fc6b0("#statementGroups"), _0x2aea6b=_0x4fc6b0("#statementEmpty"), _0x8abe48=_0x4fc6b0("#statementFilterNote"), _0x31efdc=_0x6408d3(); if(_0x31efdc.invalid)return _0x391718.innerHTML='', _0x2aea6b.hidden=false, _0x2aea6b.textContent=_0x5f2bff("تاريخ البداية يجب أن يسبق تاريخ النهاية.", "Start date must not be after end date."), _0x31efdc; const _0x1a1273='debt'===_0x31efdc.range["type"]?_0x5f2bff("الديون والفواتير", 'Debts\x20and\x20invoices'):"payment"===_0x31efdc.range['type']?_0x5f2bff('السداد', "Payments"):_0x5f2bff("جميع العمليات", "All operations"), _0x214413="all"===_0x31efdc.range['currency']?_0x5f2bff('جميع\x20العملات،\x20كل\x20عملة\x20مستقلة', "All currencies, kept separate"):_0x482ad4(_0x31efdc.range['currency'])+'\x20('+_0x281f86(_0x31efdc.range["currency"])+')'; return _0x8abe48.textContent=_0x5f2bff("العملة: ", "Currency: ")+_0x214413+" — "+_0x5f2bff("النوع: ", "Type: ")+_0x1a1273+'\x20—\x20'+_0x102d50(_0x31efdc.range), _0x391718.innerHTML=_0x31efdc.groups["map"](_0x4cdb80=>_0x469173(_0x4cdb80, _0x5f2bff('لا\x20توجد\x20حركات\x20في\x20الفترة\x20المحددة؛\x20يعرض\x20الرصيد\x20الافتتاحي\x20والختامي\x20كما\x20هو.', "No movement in the selected period; opening and ending balances are shown."), false)).join(''), _0x2aea6b.hidden=_0x31efdc.groups["length"]>0, _0x31efdc;
  }
  function _0x3a7513(_0x327238) {
    const _0x38adc5=_0x327238.groups['map'](_0x13a63e=>_0x469173(_0x13a63e, _0x5f2bff("لا توجد حركات في الفترة المحددة.", "No movement in the selected period."))).join(''), _0x3a1d13=_0x5f2bff("كشف حساب العميل", "Customer statement"), _0x4c1819=_0x12d53f("function"==typeof todayISO?todayISO():new Date().toISOString().slice(0, 10)); return "<div class=\"customer-export-document\" dir=\""+(_0x774f3f()?'ltr':"rtl")+"\"><h1>"+_0x411462(_0x3a1d13)+'</h1><p\x20class=\x22export-subtitle\x22>'+_0x411462(_0x2057ec?.["name"]||_0x5f2bff("العميل", "Customer"))+" — "+_0x411462(_0x102d50(_0x327238.range))+'\x20—\x20'+_0x411462(_0x5f2bff("تاريخ الإصدار: ", "Issued: "))+_0x411462(_0x4c1819)+"</p><div class=\"statement-currency-groups\">"+_0x38adc5+"</div><p class=\"export-subtitle\">"+_0x411462(_0x5f2bff("تم إنشاء الكشف بواسطة NORYX. الرصيد الجاري مستقل لكل عملة.", 'Generated\x20by\x20NORYX.\x20Running\x20balances\x20are\x20independent\x20for\x20each\x20currency.'))+"</p></div>";
  }
  function _0x18e342(_0x32b6db) {
    return "NORYX-statement-"+(String(_0x2057ec?.['name']||"customer").trim().replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, '-').slice(0, 60)||"customer")+'.'+_0x32b6db;
  }
  function _0x2b01de(_0x1648e2, _0x4a67df, _0x31bc87) {
    try {
      if(window.IS_ANDROID_APP&&"function"==typeof window.androidSaveFile) {
        const _0x502734=window.androidSaveFile(_0x1648e2, _0x4a67df, _0x31bc87); return _0x502734&&_0x502734.success?(toast("success", _0x5f2bff("تم حفظ الملف في مجلد NORYX (داخل التنزيلات).", 'Saved\x20in\x20the\x20NORYX\x20folder\x20in\x20Downloads.')), true):(toast("error", _0x5f2bff("تعذر حفظ الملف.", "Could not save the file.")), false);
      }
      const _0x4215bc=document.createElement('a'); return _0x4215bc.href=_0x1648e2, _0x4215bc.download=_0x4a67df, document.body["appendChild"](_0x4215bc), _0x4215bc.click(), _0x4215bc.remove(), toast("success", _0x5f2bff("تم تنزيل الملف.", "The file was downloaded.")), true;
    }
    catch(_0x54d91c) {
      return console.error('customer\x20statement\x20download', _0x54d91c), toast("error", _0x5f2bff("تعذر تنزيل الملف.", 'Could\x20not\x20download\x20the\x20file.')), false;
    }
  }
  async function _0x4973db(_0x3cba57, _0x24a146, _0x55c84c) {
    const _0x26d8e9=_0x5f2bff("كشف حساب العميل: ", "Customer statement: ")+String(_0x2057ec?.['name']||''); try {
      if(window.IS_ANDROID_APP&&"function"==typeof window.androidShareFile&&window.androidShareFile(_0x3cba57, _0x24a146, _0x55c84c, _0x26d8e9))return toast("success", _0x5f2bff("تم فتح قائمة مشاركة كشف الحساب.", 'Statement\x20sharing\x20opened.')), true; const _0x3edca7=function(_0x4fb60c) {
        const [_0x2e77f6, _0x4f4174]=String(_0x4fb60c).split(',', 2), _0x3a88a1=(_0x2e77f6.match(/^data:([^;]+)/)||[null, "application/octet-stream"])[1], _0x56886d=atob(_0x4f4174||''), _0x1f995f=new Uint8Array(_0x56886d.length); for(let _0x2a7370=0; _0x2a7370<_0x56886d.length; _0x2a7370++)_0x1f995f[_0x2a7370]=_0x56886d.charCodeAt(_0x2a7370); return new Blob([_0x1f995f], {
          'type':_0x3a88a1
        });
      }
      (_0x3cba57); if(navigator.share&&"function"==typeof File) {
        const _0x3cd590=new File([_0x3edca7], _0x24a146, {
          'type':_0x55c84c
        }); if(!navigator.canShare||navigator.canShare({
          'files':[_0x3cd590]
        }))return await navigator.share({
          'files':[_0x3cd590], 'text':_0x26d8e9
        }), true;
      }
      return _0x2b01de(_0x3cba57, _0x24a146, _0x55c84c), toast("info", _0x5f2bff("المشاركة المباشرة غير متاحة هنا؛ تم تنزيل الملف للمشاركة اليدوية.", "Direct sharing is unavailable; the file was downloaded for manual sharing.")), false;
    }
    catch(_0x174e7b) {
      return console.error("customer statement share", _0x174e7b), toast("error", _0x5f2bff("تعذرت مشاركة كشف الحساب.", "Could not share the statement.")), false;
    }
  }
  async function exportExcel(_0x10a05d) {
    try {
      if(!window.XlsxWriter)throw new Error('XlsxWriter\x20missing'); const _0x2297a8=_0x6408d3(); if(_0x2297a8.invalid)return void toast("error", _0x5f2bff("تحقق من الفترة الزمنية.", "Check the date range.")); const _0x1c3daf=window.XlsxWriter["createXlsxDataUrl"](function(_0x206a3f) {
        const _0x5d513d=[[_0x5f2bff('كشف\x20حساب\x20العميل', "Customer statement"), "NORYX"], [_0x5f2bff("العميل", "Customer"), String(_0x2057ec?.["name"]||'')], [_0x5f2bff('الفترة', "Period"), _0x102d50(_0x206a3f.range)], [_0x5f2bff("العملة", "Currency"), "all"===_0x206a3f.range['currency']?_0x5f2bff("كل عملة مستقلة", "Currencies kept separate"):_0x482ad4(_0x206a3f.range['currency'])], [], [_0x5f2bff("العملة", "Currency"), _0x5f2bff("الرصيد الافتتاحي", "Opening balance"), _0x5f2bff("إجمالي المدين المعروض", "Displayed debit"), _0x5f2bff("إجمالي المدفوع", "Total paid"), _0x5f2bff("الرصيد في نهاية الفترة", 'Balance\x20at\x20period\x20end')]]; _0x206a3f.groups["forEach"](_0x4ad61c=>_0x5d513d.push([_0x482ad4(_0x4ad61c.code)+'\x20('+_0x281f86(_0x4ad61c.code)+')', _0x52345f(_0x4ad61c.opening, _0x4ad61c.code), _0x46a44a(_0x4ad61c.debit, _0x4ad61c.code), _0x46a44a(_0x4ad61c.credit, _0x4ad61c.code), _0x52345f(_0x4ad61c.ending, _0x4ad61c.code)])), _0x5d513d.push([]), _0x5d513d.push([_0x5f2bff("التاريخ والوقت", "Date and time"), _0x5f2bff("النوع", "Type"), _0x5f2bff('المرجع', 'Reference'), _0x5f2bff('الوصف', 'Description'), _0x5f2bff("العملة", "Currency"), _0x5f2bff("مدين", "Debit"), _0x5f2bff('المدفوع', "Paid"), _0x5f2bff('الرصيد\x20الجاري', "Running balance")]); const _0x5cd4d=_0x13930c().after; return _0x206a3f.visible["slice"]().sort(_0x585a99).forEach(_0x4e3a07=> {
          const _0x688484=_0x7b10cd(_0x4e3a07), _0x1fa934="debt"===_0x4e3a07.type, _0x44ff39=_0x1fa934?_0x301123(_0x4e3a07.amount)-_0x301123(_0x4e3a07.discount):0, _0x53db4e=_0x1fa934?0:_0x301123(_0x4e3a07.amount); _0x5d513d.push([_0x12d53f(_0x4e3a07.date)+(_0x4e9199(_0x4e3a07.time)?'\x20'+_0x4e9199(_0x4e3a07.time):''), _0x39f4e0(_0x4e3a07), _0x16aa94(_0x4e3a07), String(_0x4e3a07.reason||''), _0x281f86(_0x688484), _0x44ff39?_0x46a44a(_0x44ff39, _0x688484):'—', _0x53db4e?_0x46a44a(_0x53db4e, _0x688484):'—', _0x52345f(_0x5cd4d["get"](_0xd0587b(_0x4e3a07))||0, _0x688484)]);
        }), _0x5d513d;
      }
      (_0x2297a8), "Statement"), _0x5a28dc=_0x18e342('xlsx'), _0x4cef04=window.XlsxWriter["MIME_TYPE"]; _0x10a05d?await _0x4973db(_0x1c3daf, _0x5a28dc, _0x4cef04):_0x2b01de(_0x1c3daf, _0x5a28dc, _0x4cef04);
    }
    catch(_0xc68fe7) {
      console.error("customer statement Excel", _0xc68fe7), toast('error', _0x5f2bff('تعذر\x20إنشاء\x20ملف\x20Excel.', "Could not create the Excel file."));
    }
  }
  async function exportPdf(_0x1fbc83) {
    try {
      const _0x24096d=_0x6408d3(); if(_0x24096d.invalid)return void toast('error', _0x5f2bff("تحقق من الفترة الزمنية.", 'Check\x20the\x20date\x20range.')); toast("info", _0x5f2bff("جاري تجهيز كشف الحساب...", 'Preparing\x20the\x20statement...')); const _0x47da3b=await async function(_0x48e191) {
        if(!window.html2canvas||!window.jspdf?.['jsPDF'])throw new Error(_0x5f2bff("أدوات PDF غير متاحة.", "PDF tools are unavailable.")); const _0x1d05df=_0x4fc6b0("#customerExportRoot"), _0x9b8347=(_0x10400e=_0x1d05df, _0x1e41c1=_0x3a7513(_0x48e191), _0x10400e.innerHTML=_0x1e41c1, _0x10400e.style["display"]="block", _0x10400e.style['position']="fixed", _0x10400e.style["top"]='0', _0x10400e.style["left"]="-12000px", _0x10400e.style["zIndex"]='-1', _0x10400e.style["width"]="794px", _0x10400e.style['background']="#fff", _0x10400e.setAttribute('aria-hidden', "true"), _0x10400e.firstElementChild); var _0x10400e, _0x1e41c1; try {
          document.fonts?.["ready"]&&await document.fonts["ready"]; const _0x534799=await window.html2canvas(_0x9b8347, {
            'scale':2, 'backgroundColor':"#ffffff", 'useCORS':true, 'allowTaint':false, 'windowWidth':794, 'logging':false
          }), {
            jsPDF:_0x1d26e0
          }
          =window.jspdf, _0x5b8142=new _0x1d26e0({
            'orientation':'portrait', 'unit':'mm', 'format':'a4', 'compress':true
          }), _0x444eef=9, _0x104af8=210-2*_0x444eef, _0x4bb3ef=297-2*_0x444eef, _0x29c08a=_0x104af8/_0x534799.width, _0x5ce3dc=Math.max(1, Math.floor(_0x4bb3ef/_0x29c08a)); let _0x641c5=0; for(let _0x435967=0; _0x435967<_0x534799.height; _0x435967+=_0x5ce3dc) {
            _0x641c5>0&&_0x5b8142.addPage(); const _0xfad0ff=Math.min(_0x5ce3dc, _0x534799.height-_0x435967), _0x57b200=document.createElement('canvas'); _0x57b200.width=_0x534799.width, _0x57b200.height=_0xfad0ff, _0x57b200.getContext('2d').drawImage(_0x534799, 0, _0x435967, _0x534799.width, _0xfad0ff, 0, 0, _0x534799.width, _0xfad0ff), _0x5b8142.addImage(_0x57b200.toDataURL("image/jpeg", 0.94), 'JPEG', _0x444eef, _0x444eef, _0x104af8, _0xfad0ff*_0x29c08a, undefined, "FAST"), _0x641c5+=1;
          }
          return _0x5b8142.output('datauristring');
        }
        finally {
          !function(_0x1acf8f) {
            _0x1acf8f.innerHTML='', _0x1acf8f.style["display"]="none", _0x1acf8f.style["position"]='', _0x1acf8f.style["top"]='', _0x1acf8f.style["left"]='', _0x1acf8f.style["zIndex"]='', _0x1acf8f.style["width"]='';
          }
          (_0x1d05df);
        }
      }
      (_0x24096d), _0x48c474=_0x18e342('pdf'); _0x1fbc83?await _0x4973db(_0x47da3b, _0x48c474, 'application/pdf'):_0x2b01de(_0x47da3b, _0x48c474, "application/pdf");
    }
    catch(_0x4502a5) {
      console.error('customer\x20statement\x20PDF', _0x4502a5), toast("error", _0x5f2bff('تعذر\x20إنشاء\x20PDF\x20لكشف\x20الحساب.', 'Could\x20not\x20create\x20the\x20statement\x20PDF.'));
    }
  }
  async function _0x1eb47b() {
    try {
      const _0xe3ed92=_0x6408d3(); if(_0xe3ed92.invalid)return void toast('error', _0x5f2bff("تحقق من الفترة الزمنية.", 'Check\x20the\x20date\x20range.')); const _0x482f77="<style>body{font-family:Cairo,Tahoma,Arial,sans-serif;background:#fff;color:#172033;margin:18px}.customer-export-document{width:100%;max-width:none;padding:0;direction:"+(_0x774f3f()?"ltr":"rtl")+"}.customer-export-document h1{margin:0 0 6px;color:#0b2a5b;font-size:22px}.customer-export-document .export-subtitle{margin:0 0 12px;color:#566174;font-size:10px;line-height:1.6}.statement-currency-card{margin:0 0 12px;padding:10px;border:1px solid #dce2eb;border-radius:8px;page-break-inside:avoid}.statement-currency-title{margin-bottom:7px;font-weight:bold}.statement-balance-summary{display:table;width:100%;margin-bottom:7px}.statement-summary-item{display:table-cell;width:25%;padding:5px;background:#f4f6fa}.statement-summary-item span,.statement-summary-item b{display:block;font-size:9px}.statement-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8px}.statement-table th,.statement-table td{border:1px solid #e4e8ef;padding:4px;text-align:start;vertical-align:top;word-wrap:break-word}.statement-table th{background:#e5eefc;color:#173b70}.customer-money{display:inline-block;unicode-bidi:isolate;white-space:nowrap}.amount-cell{text-align:start}.export-subtitle:last-child{margin-top:10px}</style>", _0x43c541="<!doctype html><html dir=\""+(_0x774f3f()?"ltr":"rtl")+'\x22><head><meta\x20charset=\x22utf-8\x22><title>'+_0x411462(_0x5f2bff("كشف حساب العميل", "Customer statement"))+"</title>"+_0x482f77+"</head><body>"+_0x3a7513(_0xe3ed92)+"</body></html>", _0x2cccb4=new Blob(['\ufeff', _0x43c541], {
        'type':"application/msword"
      }), _0x3436bb=_0x18e342('doc'); if(window.IS_ANDROID_APP&&"function"==typeof window.androidSaveFile)_0x2b01de(await function(_0x45ed6d) {
        return new Promise((_0x4d7e5f, _0x19cfa6)=> {
          const _0xac61df=new FileReader(); _0xac61df.onload=()=>_0x4d7e5f(_0xac61df.result), _0xac61df.onerror=_0x19cfa6, _0xac61df.readAsDataURL(_0x45ed6d);
        });
      }
      (_0x2cccb4), _0x3436bb, "application/msword"); else {
        const _0x200fab=document.createElement('a'); _0x200fab.href=URL.createObjectURL(_0x2cccb4), _0x200fab.download=_0x3436bb, document.body['appendChild'](_0x200fab), _0x200fab.click(), _0x200fab.remove(), setTimeout(()=>URL.revokeObjectURL(_0x200fab.href), 1000);
      }
    }
    catch(_0x168336) {
      console.error("customer statement Word", _0x168336), toast('error', _0x5f2bff("تعذر إنشاء ملف Word.", "Could not create the Word file."));
    }
  }
  function printStatement() {
    const _0x14bd8b=_0x6408d3(); if(_0x14bd8b.invalid)return void toast("error", _0x5f2bff("تحقق من الفترة الزمنية.", "Check the date range.")); _0x4fc6b0("#customerPrintRoot").innerHTML=_0x3a7513(_0x14bd8b), document.body['classList'].add("customer-print-statement"); const _0x367168=()=>document.body["classList"].remove("customer-print-statement"); window.addEventListener('afterprint', _0x367168, {
      'once':true
    }), setTimeout(_0x367168, 10000), setTimeout(()=>window.print(), 80);
  }
  function _0x44fa2d() {
    window.Swal&&Swal.fire({
      'title':_0x2057ec?.["name"]||_0x5f2bff("إدارة العميل", "Manage customer"), 'showConfirmButton':false, 'showCancelButton':true, 'cancelButtonText':_0x5f2bff('إغلاق', "Close"), 'html':'<div\x20class=\x22customer-menu-actions\x22><button\x20type=\x22button\x22\x20id=\x22erpCustomerEdit\x22\x20class=\x22swal2-styled\x22>'+_0x411462(_0x5f2bff("تعديل بيانات العميل", 'Edit\x20customer'))+'</button><button\x20type=\x22button\x22\x20id=\x22erpCustomerDelete\x22\x20class=\x22swal2-styled\x22>'+_0x411462(_0x5f2bff('حذف\x20العميل', 'Delete\x20customer'))+'</button></div>', 'didOpen':()=> {
        _0x4fc6b0("#erpCustomerEdit")?.['addEventListener']("click", ()=> {
          Swal.close(), location.href="customers.html?edit="+encodeURIComponent(_0xc23275);
        }), _0x4fc6b0("#erpCustomerDelete")?.['addEventListener']("click", async()=> {
          Swal.close(); if(await confirmDialog(_0x5f2bff("حذف العميل؟", "Delete customer?"), _0x5f2bff("سيتم حذف العميل وسجلاته وفق آلية التطبيق الحالية. لا يمكن التراجع عن ذلك.", "The customer and related records will be deleted using the current app flow. This cannot be undone.")))try {
            window.androidAutoBackup&&window.androidAutoBackup(), window.Android?.["deleteCustomer"]?.(_0xc23275)?(window.Sync?.['requestPush']?.(), toast("success", _0x5f2bff("تم حذف العميل.", "Customer deleted.")), setTimeout(()=> {
              location.href='customers.html';
            }, 650)):toast('error', _0x5f2bff("تعذر حذف العميل.", "Could not delete customer."));
          }
          catch(_0x215d0e) {
            console.error("delete customer", _0x215d0e), toast("error", _0x5f2bff('تعذر\x20حذف\x20العميل.', 'Could\x20not\x20delete\x20customer.'));
          }
        });
      }
    });
  }
  function _0x135077(_0x3a639f) {
    const _0x535f9a=String(_0xc23275||getParam('id')||''); if(!_0x535f9a||"debt"!==_0x3a639f&&'payment'!==_0x3a639f)return false; const _0x4da57f=_0xf1f09b.filter(_0x1db8ad=> {
      if(!_0x1db8ad||_0x1db8ad.type!==_0x3a639f)return false; const _0x5a2ce3=_0x1db8ad.customerId??_0x1db8ad.custId??_0x1db8ad.clientId; return null==_0x5a2ce3||String(_0x5a2ce3)===_0x535f9a;
    }).slice().sort((_0x182ac4, _0x325b16)=>_0xfeaf1(_0x325b16).localeCompare(_0xfeaf1(_0x182ac4))||String(_0x325b16.time||'').localeCompare(String(_0x182ac4.time||''))||_0x215d95(_0x325b16)-_0x215d95(_0x182ac4))[0]; if(!_0x4da57f) {
      const _0x310b63="payment"===_0x3a639f?_0x5f2bff("لا توجد فاتورة سداد مسجلة لهذا العميل.", "No payment invoice is recorded for this customer."):_0x5f2bff("لا توجد فاتورة دين مسجلة لهذا العميل.", "No debt invoice is recorded for this customer."); return "function"==typeof toast?toast("error", _0x310b63):window.alert(_0x310b63);
    }
    const _0x80884c=_0x4da57f.id??_0x4da57f.transactionId; if(null==_0x80884c||''===String(_0x80884c).trim()) {
      const _0x4346ee=_0x5f2bff('تعذر\x20تحديد\x20رقم\x20العملية\x20لفتح\x20الفاتورة.', "Could not identify the transaction to open its invoice."); return "function"==typeof toast?toast('error', _0x4346ee):window.alert(_0x4346ee);
    }
    const _0x199ed3="invoices.html?type="+encodeURIComponent(_0x3a639f)+"&custId="+encodeURIComponent(_0x535f9a)+'&txnId='+encodeURIComponent(String(_0x80884c))+"&strictTxn=1"; return window.location['href']=_0x199ed3, false;
  }
  function _0x49cad5() {
    if(!String(_0xc23275||getParam('id')||''))return false; const _0x1cfd23='<div\x20class=\x22customer-invoice-choice-list\x22><button\x20type=\x22button\x22\x20class=\x22customer-invoice-choice-btn\x22\x20data-invoice-type=\x22payment\x22>'+_0x411462(_0x5f2bff("سداد", "Payment"))+"</button><button type=\"button\" class=\"customer-invoice-choice-btn\" data-invoice-type=\"debt\">"+_0x411462(_0x5f2bff("دين", "Debt"))+"</button></div>"; if(window.Swal&&"function"==typeof window.Swal['fire'])return window.Swal["fire"]({
      'title':_0x5f2bff("اختيار الفاتورة", "Choose invoice"), 'html':_0x1cfd23, 'showConfirmButton':false, 'showCancelButton':true, 'cancelButtonText':_0x5f2bff("إلغاء", "Cancel"), 'didOpen':()=> {
        document.querySelectorAll('.customer-invoice-choice-btn').forEach(_0x2fea5f=>_0x2fea5f.addEventListener("click", ()=> {
          const _0x33d8b4=_0x2fea5f.dataset["invoiceType"]; window.Swal&&"function"==typeof window.Swal["close"]&&window.Swal["close"](), _0x135077(_0x33d8b4);
        }));
      }
    }), false; const _0x572e06=window.prompt(_0x5f2bff("اكتب 1 لآخر فاتورة سداد أو 2 لآخر فاتورة دين", "Enter 1 for latest payment invoice or 2 for latest debt invoice")); return'1'===_0x572e06?_0x135077("payment"):'2'===_0x572e06&&_0x135077("debt");
  }
  function _0x5860fe() {
    const _0xee5ff6=(_0x211e8d, _0x365b28)=> {
      const _0x4ca0a2=_0x4fc6b0(_0x211e8d); _0x4ca0a2&&(_0x4ca0a2.textContent=_0x365b28);
    }; _0xee5ff6(".customer-erp-top-title", _0x5f2bff('ملف\x20العميل', "Customer profile")), _0xee5ff6("#currencyHeading", _0x5f2bff("الأرصدة حسب العملة", 'Balances\x20by\x20currency')), _0xee5ff6("#operationsHeading", _0x5f2bff('سجل\x20الحركات\x20المالية', "Financial transaction history")), _0xee5ff6("#customerDataHeading", _0x5f2bff("بيانات العميل", "Customer details")), _0xee5ff6("#customerPhoneSummaryLabel", _0x5f2bff("رقم الهاتف:", "Phone:")), _0xee5ff6("#customerAddressLabel", _0x5f2bff("العنوان:", "Address:")), _0xee5ff6("#customerNotesSummaryLabel", _0x5f2bff('الملاحظة:', 'Note:')), _0xee5ff6("#customerAddressDetailLabel", _0x5f2bff("العنوان:", "Address:")), _0xee5ff6("#customerPhoneLabel", _0x5f2bff('رقم\x20الهاتف:', "Phone:")), _0xee5ff6("#customerRegisteredLabel", _0x5f2bff("تاريخ التسجيل", "Registration date")), _0xee5ff6('#customerNotesLabel', _0x5f2bff("الملاحظة:", 'Note:')), _0xee5ff6("#debtAgeLabel", _0x5f2bff("عمر الدين:", 'Debt\x20age:')), _0xee5ff6("#payFreqLabel", _0x5f2bff("تكرار السداد:", "Payment frequency:")), _0xee5ff6("#customerStatus", _0x5f2bff('عميل\x20نشط', "Active customer")); const _0x11d8d4=_0x4fc6b0("#customerFilters")?.['querySelectorAll'](".filter-control > span")||[]; [_0x5f2bff("العملة", "Currency"), _0x5f2bff("نوع العملية", "Operation type"), _0x5f2bff('من\x20تاريخ', "From date"), _0x5f2bff("إلى تاريخ", "To date")].forEach((_0x4e1e7f, _0x42c355)=> {
      _0x11d8d4[_0x42c355]&&(_0x11d8d4[_0x42c355].textContent=_0x4e1e7f);
    }); const _0x2da04b=[_0x5f2bff("الحركات", "Movements"), _0x5f2bff('الفواتير', "Invoices"), _0x5f2bff("الدفعات", 'Payments'), _0x5f2bff("البيانات", "Details")]; ["#tabMovements", "#tabInvoices", "#tabPayments", "#tabData"].forEach((_0x8dfe24, _0x3781f4)=>_0xee5ff6(_0x8dfe24, _0x2da04b[_0x3781f4])); const _0x175f3a=[_0x5f2bff("إضافة دين", 'Add\x20debt'), _0x5f2bff("تسجيل دفعة", 'Record\x20payment'), _0x5f2bff("كشف حساب", "Statement"), _0x5f2bff("طباعة", "Print")]; ['#addDebtAction', '#recordPaymentAction', "#openStatementAction", "#quickPrintAction"].forEach((_0x588b29, _0xec0b91)=> {
      const _0x29ce05=_0x4fc6b0(_0x588b29); if(_0x29ce05) {
        const _0x27f813=_0x29ce05.querySelector(".action-label"); _0x27f813&&(_0x27f813.textContent=_0x175f3a[_0xec0b91]);
      }
    }); const _0x232bf4=_0x4fc6b0('#latestInvoiceAction'); _0x232bf4&&(_0x232bf4.innerHTML="<i class=\"fa-solid fa-receipt\"></i> "+_0x411462(_0x5f2bff("اختيار الفاتورة", "Choose invoice"))); const _0x521a95=_0x4fc6b0("#resetFilters"); _0x521a95&&(_0x521a95.innerHTML="<i class=\"fa-solid fa-rotate-left\"></i> "+_0x411462(_0x5f2bff("إعادة ضبط", "Reset"))); const _0x14e742=_0x4fc6b0('#toggleFilters'); _0x14e742&&_0x14e742.setAttribute("aria-label", _0x5f2bff("تصفية الحركات", 'Filter\x20movements')); const _0x27a905=_0x4fc6b0('#statementHeading'); _0x27a905&&(_0x27a905.textContent=_0x5f2bff("كشف الحساب", "Account statement")); const _0x3fae86=_0x4fc6b0('#statementSubtitle'); _0x3fae86&&(_0x3fae86.textContent=_0x5f2bff('الأرصدة\x20الجارية\x20محسوبة\x20باستقلال\x20لكل\x20عملة', "Running balances are independent for each currency.")); const _0x2346cf=[_0x5f2bff("طباعة", 'Print'), "PDF", 'Excel', "Word", _0x5f2bff("مشاركة PDF", 'Share\x20PDF'), _0x5f2bff("مشاركة Excel", 'Share\x20Excel')]; ["#printStatementAction", "#pdfStatementAction", "#excelStatementAction", "#wordStatementAction", "#shareStatementAction", '#shareExcelStatementAction'].forEach((_0xdcfe2b, _0x482cd6)=> {
      const _0x2b0ccf=_0x4fc6b0(_0xdcfe2b); _0x2b0ccf&&(_0x2b0ccf.innerHTML='<i\x20class=\x22'+['fa-solid\x20fa-print', "fa-solid fa-file-pdf", "fa-solid fa-file-excel", "fa-solid fa-file-word", "fa-solid fa-share-nodes", "fa-solid fa-share-nodes"][_0x482cd6]+"\"></i><span>"+_0x411462(_0x2346cf[_0x482cd6])+'</span>');
    }), _0x4fc6b0("#closeStatementAction")?.["setAttribute"]("aria-label", _0x5f2bff("إغلاق كشف الحساب", "Close statement")); const _0x372b0f=_0x4fc6b0("#latestInvoiceAction"); _0x372b0f?.["setAttribute"]("aria-label", _0x5f2bff("اختيار الفاتورة", "Choose invoice"));
  }
  function _0x7496cf(_0x101083) {
    _0x13836a=_0x101083, document.querySelectorAll('.customer-profile-tab').forEach(_0x257ab8=> {
      const _0x24e45e=_0x257ab8.dataset["profileTab"]===_0x101083; _0x257ab8.classList["toggle"]('active', _0x24e45e), _0x257ab8.setAttribute("aria-selected", _0x24e45e?"true":"false");
    }); const _0x18dfc8="data"===_0x101083, _0x596b0f=_0x4fc6b0("#customerDataPanel"), _0x5057d8=_0x4fc6b0('.operations-section'); if(_0x596b0f&&(_0x596b0f.hidden=!_0x18dfc8), _0x5057d8&&(_0x5057d8.hidden=_0x18dfc8), _0x18dfc8)return; const _0x11fb77=_0x4fc6b0("#filterType"); _0x11fb77&&(_0x11fb77.value= {
      'movements':"all", 'invoices':'debt', 'payments':"payment"
    }
    [_0x101083]||'all'), _0x64b261=false, _0x48d46c();
  }
  function _0x2d13ef() {
    _0x2057ec&&(_0x5550a5(), (function() {
      const _0x15561f=_0x4fc6b0('#currencyCards'); if(!_0x15561f)return; const _0x435974=_0x15561f.dataset["activeCurrencyCode"]||'', _0x315651=_0x14668a(_0xf1f09b), _0x39690d=_0x5ca2ea(), _0x164839=_0x39690d.map(_0x42e488=>_0x2532a3(_0x42e488, _0x315651[_0x42e488]|| {
        'debt':0, 'payment':0, 'balance':0
      })).join(''); if(1===_0x39690d.length)return _0x15561f.innerHTML=_0x164839, void(_0x15561f.dataset["activeCurrencyCode"]=_0x39690d[0]); _0x15561f.innerHTML="<div class=\"customer-currency-viewport\" data-customer-currency-viewport role=\"region\" tabindex=\"0\" aria-roledescription=\"carousel\" aria-label=\""+_0x411462(_0x5f2bff("ملخص الحساب حسب العملة، اسحب للتنقل", "Account summary by currency, swipe to navigate"))+"\"><div class=\"customer-currency-track\" data-customer-currency-track>"+_0x164839+"</div></div><div class=\"customer-currency-footer\"><div class=\"customer-currency-dots\" role=\"group\" aria-label=\""+_0x411462(_0x5f2bff("اختيار العملة", 'Choose\x20currency'))+'\x22>'+_0x39690d.map((_0x8ca8a4, _0x56ec41)=>'<button\x20class=\x22customer-currency-dot\x22\x20type=\x22button\x22\x20data-customer-currency-dot\x20data-index=\x22'+_0x56ec41+"\" aria-current=\"false\" aria-label=\""+_0x411462(_0x5f2bff("عرض "+_0x482ad4(_0x8ca8a4), "Show "+_0x482ad4(_0x8ca8a4)))+"\"></button>").join('')+"</div><span class=\"customer-currency-count\" data-customer-currency-count aria-live=\"polite\"></span></div>"; const _0x25ca8c=_0x39690d.indexOf(_0x435974); _0x1e1359(_0x15561f, _0x25ca8c>=0?_0x25ca8c:0), _0x5b4a00(_0x15561f);
    }
    ()), _0x24ca6d(), _0x48d46c(), window.__DEBTIX_CUSTOMER_PROFILE_STATE__= {
      'customerId':_0xc23275, 'signature':JSON.stringify({
        'customer':_0x2057ec, 'transactions':_0xf1f09b
      })
    });
  }
  function _0x560389() {
    if(_0xc23275&&window.Android?.["getCustomer"]&&window.Android?.["getTransactions"])try {
      const _0x9ec7a4=JSON.parse(window.Android["getCustomer"](_0xc23275)||'{}'); if(!_0x9ec7a4||!_0x9ec7a4.id) {
        const _0x92770b=_0x4fc6b0('.customer-erp-container'); return void(_0x92770b&&(_0x92770b.innerHTML='<div\x20class=\x22customer-empty-state\x22>'+_0x411462(_0x5f2bff('تعذر\x20العثور\x20على\x20العميل.', 'Customer\x20not\x20found.'))+'</div>'));
      }
      const _0x5191e8=JSON.parse(window.Android["getTransactions"](_0xc23275)||'[]'); _0x2057ec=_0x9ec7a4, _0xf1f09b=(Array.isArray(_0x5191e8)?_0x5191e8:[]).filter(_0x5c7925=>_0x5c7925&&("debt"===_0x5c7925.type||"payment"===_0x5c7925.type)).map(_0x508776=>({
        ..._0x508776
      })), window.__debtixCustomerTransactions=_0xf1f09b, window.__DEBTIX_CUSTOMER_PROFILE_STATE__= {
        'customerId':_0xc23275, 'signature':JSON.stringify({
          'customer':_0x2057ec, 'transactions':_0xf1f09b
        })
      }, _0x2d13ef();
    }
    catch(_0x3ca76a) {
      console.error("load customer profile", _0x3ca76a), toast("error", _0x5f2bff('تعذر\x20تحميل\x20بيانات\x20العميل.', "Could not load customer data."));
    }
  }
  _0x5860fe(), ["#filterCurrency", '#filterType', "#filterFromDate", '#filterToDate'].forEach(_0x109ba3=>_0x4fc6b0(_0x109ba3)?.["addEventListener"]("change", ()=> {
    _0x48d46c();
  })), document.querySelectorAll(".customer-profile-tab").forEach(_0x435108=>_0x435108.addEventListener('click', ()=>_0x7496cf(_0x435108.dataset["profileTab"]))), _0x4fc6b0("#toggleFilters")?.["addEventListener"]("click", ()=> {
    const _0x342a24=_0x4fc6b0('#customerFilters'), _0x1506ed=_0x4fc6b0("#toggleFilters"); _0x342a24&&_0x1506ed&&(_0x342a24.hidden=!_0x342a24.hidden, _0x1506ed.setAttribute("aria-expanded", _0x342a24.hidden?"false":"true"));
  }), _0x4fc6b0("#resetFilters")?.["addEventListener"]('click', ()=> {
    _0x4fc6b0("#filterCurrency").value="all", _0x4fc6b0('#filterType').value="all", _0x4fc6b0('#filterFromDate').value='', _0x4fc6b0("#filterToDate").value='', _0x64b261=false, _0x7496cf('movements');
  }), _0x4fc6b0("#showAllOperations")?.["addEventListener"]("click", ()=> {
    _0x64b261=!_0x64b261, _0x48d46c();
  }), _0x4fc6b0("#openStatementAction")?.['addEventListener']("click", ()=> {
    const _0x4dcaf8=_0x4fc6b0("#statementSection"); _0x4dcaf8.hidden=false, _0x23bce6(), _0x4dcaf8.scrollIntoView({
      'behavior':'smooth', 'block':"start"
    });
  }), _0x4fc6b0('#closeStatementAction')?.["addEventListener"]("click", ()=> {
    _0x4fc6b0("#statementSection").hidden=true;
  }), _0x4fc6b0("#latestInvoiceAction")?.["addEventListener"]("click", _0x49cad5), _0x4fc6b0('#menuBtn')?.["addEventListener"]("click", _0x44fa2d), _0x4fc6b0("#quickPrintAction")?.["addEventListener"]("click", printStatement), _0x4fc6b0('#printStatementAction')?.["addEventListener"]("click", printStatement), _0x4fc6b0("#pdfStatementAction")?.["addEventListener"]('click', ()=>exportPdf(false)), _0x4fc6b0('#excelStatementAction')?.["addEventListener"]('click', ()=>exportExcel(false)), _0x4fc6b0("#wordStatementAction")?.["addEventListener"]("click", _0x1eb47b), _0x4fc6b0("#shareStatementAction")?.['addEventListener']('click', ()=>exportPdf(true)), _0x4fc6b0("#shareExcelStatementAction")?.['addEventListener']("click", ()=>exportExcel(true)), window.addEventListener("debtix:languagechange", ()=> {
    _0x5860fe(), _0x24ca6d(), _0x2d13ef();
  }), window.addEventListener("pageshow", ()=> {
    _0xc23275&&_0x560389();
  }), window.loadCustomerProfile=_0x560389, window.refreshCurrentPageData=_0x560389, window.renderCustomerProfile=_0x560389, window.printStatement=printStatement, window.downloadStatementPdf=()=>exportPdf(false), window.downloadStatementWord=_0x1eb47b, "function"==typeof renderBottomNav&&renderBottomNav('customers'), _0xc23275&&_0x560389();
}
());
