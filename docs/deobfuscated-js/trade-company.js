((()=> {
  'use strict'; const _0x3273ab=document, _0x2bb550=()=> {
    const _0x34ea72=new Date(); return _0x34ea72.getFullYear()+'-'+String(_0x34ea72.getMonth()+1).padStart(2, '0')+'-'+String(_0x34ea72.getDate()).padStart(2, '0');
  }, _0x1dbddf=_0x4bacf8=>"tr_"+_0x4bacf8+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2, 8), _0x3698d1=_0x180eca=>"function"==typeof window.toWesternDigits?window.toWesternDigits(_0x180eca):String(_0x180eca??'').replace(/[٠-٩]/g, _0x9be747=>String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0x9be747))).replace(/[۰-۹]/g, _0x30002c=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0x30002c))), _0x226601=_0x15e70e=>_0x3698d1(_0x15e70e).replace(/[&<>"']/g, _0x117869=>({
    '&':"&amp;", '<':'&lt;', '>':"&gt;", '\x22':"&quot;", '\x27':"&#39;"
  }
  [_0x117869])), _0x10441f=(_0x127567, _0xa25ca9="UNSPECIFIED")=> {
    const _0x415045=String(_0xa25ca9||"UNSPECIFIED").trim()||"UNSPECIFIED", _0x39cf7d=Number(_0x127567); if(!Number.isFinite(_0x39cf7d))return''; try {
      if('function'==typeof window.formatCurrencyAmount&&"UNSPECIFIED"!==_0x415045)return window.formatCurrencyAmount(_0x39cf7d, _0x415045);
    }
    catch(_0x463db4) {
    }
    const _0x5d30e7='function'==typeof window.fmtMoneyLabel?window.fmtMoneyLabel(_0x39cf7d):_0x39cf7d.toLocaleString("en-US", {
      'maximumFractionDigits':2
    }); if('UNSPECIFIED'===_0x415045)return _0x5d30e7+'\x20(العملة\x20غير\x20محددة)'; let _0x39539c=_0x415045; try {
      _0x39539c=window.getCurrencyMeta?.(_0x415045)?.["nameAr"]||_0x415045;
    }
    catch(_0xe182c3) {
    }
    return _0x5d30e7+'\x20'+_0x39539c;
  }, _0x4a2630=_0x11cc17=> {
    const _0x2b9c26=new Map(); return _0x11cc17.forEach(_0x3c75d6=> {
      if(null==_0x3c75d6.amount||''===_0x3c75d6.amount||!Number.isFinite(Number(_0x3c75d6.amount)))return; const _0x43f756=String(_0x3c75d6.currencyCode||"UNSPECIFIED").trim()||"UNSPECIFIED"; _0x2b9c26["set"](_0x43f756, (_0x2b9c26["get"](_0x43f756)||0)+Number(_0x3c75d6.amount));
    }), _0x2b9c26;
  }, _0x4a69cf=(_0x1f862e, _0x4e5c64)=> {
    const _0x72719c=new Map(_0x1f862e); return _0x4e5c64.forEach((_0x13c9c0, _0x17c0ef)=>_0x72719c["set"](_0x17c0ef, (_0x72719c["get"](_0x17c0ef)||0)-_0x13c9c0)), [..._0x72719c.entries()];
  }, _0x56fa67=_0xaecc45=> {
    const _0x126915=String(_0xaecc45??'0').replace(/[٠-٩]/g, _0x33ba85=>String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0x33ba85))).replace(/[۰-۹]/g, _0xea4d55=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0xea4d55))).replace(/٫/g, '.').replace(/٬/g, '').trim(), _0x2cff98="function"==typeof parseUserAmount?parseUserAmount(_0x126915):_0x126915.replace(',', '.'), _0x351d9c=Number(_0x2cff98); return Number.isFinite(_0x351d9c)?Math.abs(_0x351d9c):0;
  }, _0x28d25b=_0x4ddb29=>'function'==typeof window.formatDisplayNumber?window.formatDisplayNumber(Number(_0x4ddb29)||0, 6):new Intl[("NumberFormat")]('en'===_0x3273ab.documentElement["lang"]?"en-US":'ar-YE', {
    'maximumFractionDigits':6, 'numberingSystem':"latn"
  }).format(Number(_0x4ddb29)||0), _0x188960=_0x1c4b2c=>_0x1c4b2c?"function"==typeof window.formatSystemDate?window.formatSystemDate(_0x1c4b2c):_0x3698d1(_0x1c4b2c):'', _0x2e8e53=_0x332b72=>String(_0x332b72??'').trim()||'وحدة', _0x48eb18=()=> {
    try {
      const _0x5d7b20=DB.getSettings()|| {
      }; return {
        'settings':_0x5d7b20, 'identity':_0x5d7b20.invoiceIdentity|| {
        }, 'print':_0x5d7b20.printSettings|| {
        }
      };
    }
    catch(_0x43e871) {
      return {
        'settings': {
        }, 'identity': {
        }, 'print': {
        }
      };
    }
  }, _0x1cbce2=()=>window.Android&&"function"==typeof Android.getTradeRecords&&"function"==typeof Android.replaceTradeRecords, _0x32dcc0=_0x4a868a=>'debtix_trade_v1_'+_0x4a868a+'_'+btoa(unescape(encodeURIComponent(String((window.Auth?.["currentUser"]?.()|| {
  }).email||"anonymous").toLowerCase()))).replace(/=+$/g, ''), _0x1198cf=['products', "sales", "purchases", "returns", 'invoices', "movements", "vouchers", "companyMovements"], _0x1872e4=()=> {
    const _0x3595d0=Object.fromEntries(_0x1198cf.map(_0x5b181c=>[_0x5b181c, []])); try {
      _0x1cbce2()?JSON.parse(Android.getTradeRecords()||'[]').forEach(_0x5ba1de=> {
        _0x3595d0[_0x5ba1de.entityType]&&!_0x5ba1de.deletedAt&&_0x3595d0[_0x5ba1de.entityType].push({
          ..._0x5ba1de.payload|| {
          }, 'id':String(_0x5ba1de.recordId||_0x5ba1de.payload?.['id'])
        });
      }):_0x1198cf.forEach(_0x3d62e2=> {
        _0x3595d0[_0x3d62e2]=JSON.parse(localStorage.getItem(_0x32dcc0(_0x3d62e2))||'[]').filter(_0x7dab=>!_0x7dab.deletedAt);
      });
    }
    catch(_0x1d8d10) {
      console.error('Company\x20activity\x20read\x20failed', _0x1d8d10);
    }
    return _0x3595d0;
  }, _0x4facd7=()=> {
    try {
      return!(!window.Android||"function"!=typeof Android.isCloudRestoreInProgress||true!==Android.isCloudRestoreInProgress())&&(window.toast?.("info", 'جارٍ\x20استعادة\x20بيانات\x20التجارة\x20من\x20السحابة،\x20انتظر\x20لحظات\x20ثم\x20أعد\x20المحاولة'), true);
    }
    catch(_0x14c5d4) {
      return false;
    }
  }, _0x390f67=_0x36161f=> {
    const _0x339323=[], _0x370c6f=new Map((_0x36161f.products||[]).map(_0x368135=>[String(_0x368135.id), _0x368135])), _0x4571f9=new Map((_0x411c06()||[]).map(_0x103594=>[String(_0x103594.id), _0x103594])), _0x4fb2a4=new Map((_0x316639()||[]).map(_0x370449=>[String(_0x370449.id), _0x370449])), _0x28838a=_0x5dbd0a=>null!=_0x5dbd0a&&''!==_0x5dbd0a&&Number.isFinite(Number(_0x5dbd0a)), _0x21401c=_0x35ceaf=> {
      const _0x151d01=_0x35ceaf|| {
      }, _0x5e14ea=_0x370c6f["get"](String(_0x151d01.productId||_0x151d01.product_id||''))|| {
      }, _0x40c0bf=_0x151d01.qty??_0x151d01.quantity; return {
        'name':String(_0x151d01.productName||_0x151d01.name||_0x5e14ea.name||'').trim(), 'qty':_0x28838a(_0x40c0bf)?Number(_0x40c0bf):null, 'unit':String(_0x151d01.unit||_0x5e14ea.unit||'').trim()
      };
    }, _0x568ef6=(_0x152904, _0xb0f044)=> {
      const _0xe6d5a=_0x152904?_0xb0f044["get"](String(_0x152904)):null; return String(_0xe6d5a?.["name"]||_0xe6d5a?.["fullName"]||'').trim();
    }, _0x477faa=_0x3b0834=> {
      if(!_0x3b0834.productId&&!_0x3b0834.productName&&!_0x3b0834.product&&null==_0x3b0834.qty)return[]; const _0x1c216a=_0x21401c(_0x3b0834); return _0x1c216a.name||null!=_0x1c216a.qty?[_0x1c216a]:[];
    }, _0x14a732=(_0x3439f1, _0x360e5f, _0x18f108, _0x21e634, _0x58670f, _0x3c4c09, _0x525420= {
    })=> {
      const _0x27aeef=Number(_0x21e634||0); !_0x360e5f||!Number.isFinite(_0x27aeef)||_0x27aeef<=0||_0x339323.push({
        ..._0x360e5f, ..._0x525420, 'id':"derived_"+_0x3439f1+'_'+_0x360e5f.id, 'sourceType':_0x3439f1, 'sourceId':String(_0x360e5f.id), 'type':_0x18f108, 'amount':_0x27aeef, 'party':String(_0x58670f||''), 'account':String(_0x360e5f.account||''), 'paymentMethod':String(_0x360e5f.paymentMethod||''), 'note':String(_0x3c4c09||'')
      });
    }; return _0x36161f.sales["forEach"](_0x46feb5=> {
      const _0x18136d=window.NoryxSalesModel?.["invoiceAmounts"]?.(_0x46feb5, _0x36161f.products)|| {
        'items':[], 'total':Number(_0x46feb5.total||0), 'cost':null, 'costComplete':false, 'paid':null
      }, _0x312a6a=window.NoryxResolveSaleLedgerLink?.(_0x46feb5), _0x83d878=null!=_0x312a6a?.["paidAmount"]&&Number.isFinite(Number(_0x312a6a.paidAmount))?Math.max(0, Math.min(_0x18136d.total, Number(_0x312a6a.paidAmount))):null==_0x18136d.paid?"cash"===_0x46feb5.invoiceType?_0x18136d.total:0:_0x18136d.paid, _0x10aa52=(_0x18136d.items||[]).map(_0x21401c).filter(_0x677ded=>_0x677ded.name||null!=_0x677ded.qty), _0x3da7d3=_0x10aa52.map(_0x5789d4=>_0x5789d4.name).filter(Boolean), _0x112c16=_0x3da7d3.length?_0x3da7d3.join('،\x20'):_0x46feb5.productName||_0x46feb5.product||'', _0x2f3cd6=true===_0x18136d.costComplete&&_0x28838a(_0x18136d.total)&&_0x28838a(_0x18136d.cost)?Number(_0x18136d.total)-Number(_0x18136d.cost):null, _0x5e4928=_0x46feb5.customerId?String(_0x46feb5.customer||'').trim()||_0x568ef6(_0x46feb5.customerId, _0x4571f9):''; _0x14a732('sales', _0x46feb5, "income", _0x83d878, _0x46feb5.customer||"بيع مباشر", 'مقبوض\x20بيع\x20·\x20'+_0x112c16, {
        'counterpartyName':_0x5e4928, 'movementItems':_0x10aa52, 'saleProfit':_0x2f3cd6, 'saleProfitComplete':null!=_0x2f3cd6
      });
    }), _0x36161f.purchases['forEach'](_0x5c5ffa=> {
      const _0x318e5b=_0x5c5ffa.supplierId?String(_0x5c5ffa.supplierName||'').trim()||_0x568ef6(_0x5c5ffa.supplierId, _0x4fb2a4):''; _0x14a732("purchases", _0x5c5ffa, "expense", _0x5c5ffa.total, _0x5c5ffa.supplierName||"شراء مباشر", "شراء · "+(_0x5c5ffa.productName||_0x5c5ffa.product||''), {
        'counterpartyName':_0x318e5b, 'movementItems':_0x477faa(_0x5c5ffa)
      });
    }), _0x36161f.returns["forEach"](_0x556e5a=> {
      const _0x5e5574="sale"===_0x556e5a.returnKind?_0x568ef6(_0x556e5a.customerId, _0x4571f9):_0x568ef6(_0x556e5a.supplierId, _0x4fb2a4); _0x14a732("returns", _0x556e5a, "sale"===_0x556e5a.returnKind?'expense':"income", _0x556e5a.amount, _0x556e5a.party||_0x5e5574, "sale"===_0x556e5a.returnKind?"مرتجع مبيعات":"مرتجع مشتريات", {
        'counterpartyName':String(_0x556e5a.party||_0x5e5574||'').trim(), 'movementItems':_0x477faa(_0x556e5a), 'returnId':String(_0x556e5a.id)
      });
    }), _0x36161f.invoices["forEach"](_0x232fbd=> {
      const _0x12b256=_0x232fbd.supplierId?String(_0x232fbd.supplierName||'').trim()||_0x568ef6(_0x232fbd.supplierId, _0x4fb2a4):''; _0x14a732("invoices", _0x232fbd, 'expense', _0x232fbd.total, _0x232fbd.supplierName||'فاتورة\x20مورد', "فاتورة مورد #"+(_0x232fbd.number||''), {
        'counterpartyName':_0x12b256, 'movementItems':_0x477faa(_0x232fbd)
      });
    }), _0x36161f.vouchers["forEach"](_0x3d6479=> {
      const _0x35a072=_0x3d6479.customerId?_0x568ef6(_0x3d6479.customerId, _0x4571f9):_0x3d6479.supplierId?_0x568ef6(_0x3d6479.supplierId, _0x4fb2a4):''; _0x14a732('vouchers', _0x3d6479, "receipt"===_0x3d6479.type?"income":"expense", _0x3d6479.amount, _0x3d6479.party||_0x3d6479.account, _0x3d6479.note||("receipt"===_0x3d6479.type?"سند قبض":"سند صرف"), {
        'counterpartyName':String(_0x35a072||_0x3d6479.party||'').trim()
      });
    }), _0x36161f.movements["filter"](_0x57c82d=>!(_0x57c82d.saleId||_0x57c82d.purchaseId||_0x57c82d.invoiceId||_0x57c82d.returnId||_0x57c82d.sourceId)).forEach(_0x42eb85=>_0x14a732("movements", _0x42eb85, 'in'===_0x42eb85.type?'stock_in':'stock_out', _0x42eb85.value, _0x42eb85.account||_0x42eb85.party, _0x42eb85.reason||"حركة مخزون", {
      'qty':_0x42eb85.qty, 'productId':_0x42eb85.productId, 'movementItems':_0x477faa(_0x42eb85)
    })), _0x36161f.companyMovements["filter"](_0x1d0195=>!_0x1d0195.sourceId&&!_0x1d0195.returnId).forEach(_0x1e410b=>_0x339323.push({
      ..._0x1e410b, 'sourceType':"companyMovements", 'sourceId':String(_0x1e410b.id), 'counterpartyName':String(_0x1e410b.party||'').trim(), 'movementItems':_0x477faa(_0x1e410b)
    })), _0x339323;
  }, _0x481d80=_0x2369cd=>({
    'sales':"البيع", 'purchases':"الشراء", 'returns':'المرتجع', 'invoices':'الفاتورة', 'vouchers':"السند", 'movements':"حركة المخزون", 'companyMovements':"الحركة اليدوية"
  }
  [_0x2369cd.sourceType]||"العملية"), _0x553860=_0x3ed9ea=>({
    'income':"إيراد", 'expense':"مصروف", 'transfer':"تحويل داخلي", 'stock_in':"زيادة مخزون", 'stock_out':"نقص مخزون"
  }
  [_0x3ed9ea]||"حركة"), _0x38a31c=_0x1c438d=>"sales"===_0x1c438d.sourceType?_0x1c438d.customerId?"بيع لعميل":'بيع\x20مباشر':"purchases"===_0x1c438d.sourceType?_0x1c438d.supplierId?'شراء\x20من\x20مورد':'شراء\x20مباشر':'invoices'===_0x1c438d.sourceType?"فاتورة مورد":"returns"===_0x1c438d.sourceType?"sale"===_0x1c438d.returnKind?"مرتجع مبيعات":"مرتجع مشتريات":"vouchers"===_0x1c438d.sourceType?"receipt"===_0x1c438d.type?'سند\x20قبض':"سند صرف":"companyMovements"===_0x1c438d.sourceType?"income"===_0x1c438d.type?"إيراد يدوي":"expense"===_0x1c438d.type?'مصروف\x20يدوي':_0x553860(_0x1c438d.type):'حركة\x20مخزون', _0x31746d=_0xbb8bf6=>({
    'sales':"فاتورة مبيعات", 'purchases':"عملية شراء", 'invoices':'فاتورة\x20مورد', 'returns':"سجل مرتجع", 'vouchers':"سند قبض أو صرف", 'movements':"حركة مخزون", 'companyMovements':"حركة مسجلة في الشركة"
  }
  [_0xbb8bf6.sourceType]||"مصدر الحركة"), _0x15f73c=_0x5e2848=> {
    const _0x29200a='income'===_0x5e2848.type?"income":'expense'===_0x5e2848.type?'expense':"neutral", _0x3300a3=_0x38a31c(_0x5e2848), _0x30ca04=_0x31746d(_0x5e2848), _0x981d12=_0x5e2848.currencyCode||'UNSPECIFIED', _0x371988=_0x188960(_0x5e2848.date), _0x348479=(_0x5e2848.movementItems||[]).map(_0x245d34=>"<span><strong>"+_0x226601(_0x245d34.name||"صنف غير محدد")+'</strong>'+(null==_0x245d34.qty?'':'\x20<bdi>'+_0x28d25b(_0x245d34.qty)+"</bdi>"+(_0x245d34.unit?'\x20'+_0x226601(_0x245d34.unit):''))+"</span>").join(''), _0x2617bb=[_0x371988?'<span><small>التاريخ</small><strong>'+_0x226601(_0x371988)+'</strong></span>':'', _0x5e2848.counterpartyName?"<span><small>الطرف</small><strong>"+_0x226601(_0x5e2848.counterpartyName)+"</strong></span>":'', "<span><small>المصدر</small><strong>"+_0x226601(_0x30ca04)+"</strong></span>"].filter(Boolean).join(''), _0xa0d64a=[["مصدر الحركة", ''+_0x30ca04+(_0x5e2848.number?'\x20#'+_0x5e2848.number:'')], ["التصنيف", _0x3300a3], _0x371988?["التاريخ", _0x371988]:null, _0x5e2848.counterpartyName?["العميل / المورد / الطرف", _0x5e2848.counterpartyName]:null, _0x5e2848.sourceId?['معرّف\x20العملية\x20الأصلية', _0x5e2848.sourceId]:null, _0x5e2848.originalId?["مرجع العملية التي أنشأت المرتجع", ((_0x5e2848.originalSourceType||'')+'\x20'+_0x5e2848.originalId).trim()]:null, _0x5e2848.paymentMethod?["طريقة الدفع", _0x5e2848.paymentMethod]:null, _0x5e2848.account?["الحساب", _0x5e2848.account]:null, _0x5e2848.note?['البيان', _0x5e2848.note]:null].filter(Boolean).map(([_0x28e101, _0x396108])=>"<div class=\"company-movement-detail-row\"><small>"+_0x226601(_0x28e101)+"</small><strong>"+_0x226601(_0x396108)+"</strong></div>").join(''), _0x35b17b=(_0x5e2848.movementItems||[]).map(_0x559c2b=>"<div class=\"company-movement-detail-row\"><small>الصنف والكمية</small><strong>"+_0x226601(_0x559c2b.name||"صنف غير محدد")+(null==_0x559c2b.qty?'':" · "+_0x28d25b(_0x559c2b.qty)+(_0x559c2b.unit?'\x20'+_0x226601(_0x559c2b.unit):''))+"</strong></div>").join(''), _0x16a02b='sales'===_0x5e2848.sourceType&&true===_0x5e2848.saleProfitComplete&&Number.isFinite(Number(_0x5e2848.saleProfit))?"<div class=\"company-movement-profit "+(Number(_0x5e2848.saleProfit)<0?'company-movement-profit-loss':'')+'\x22><span>ربح\x20البيع</span><strong><bdi>'+_0x226601(_0x10441f(_0x5e2848.saleProfit, _0x981d12))+"</bdi></strong></div>":'', _0x5baedc="<button type=\"button\" class=\"trade-btn danger\" data-company-delete-type=\""+_0x226601(_0x5e2848.sourceType)+"\" data-company-delete=\""+_0x226601(_0x5e2848.sourceId)+"\">حذف</button>"; return "<article class=\"trade-row company-movement-card company-movement-"+_0x29200a+'\x22\x20data-company-movement-card=\x22'+_0x226601(_0x5e2848.id)+"\" data-company-source-type=\""+_0x226601(_0x5e2848.sourceType||'')+'\x22><div\x20class=\x22company-movement-main\x22><div\x20class=\x22company-movement-heading\x22><h3>'+_0x226601(_0x553860(_0x5e2848.type))+"</h3><span class=\"company-movement-category\">"+_0x226601(_0x3300a3)+"</span></div><div class=\"company-movement-amount\"><span>قيمة الحركة</span><strong><bdi>"+_0x226601(_0x10441f(_0x5e2848.amount, _0x981d12))+'</bdi></strong></div>'+(_0x2617bb?"<div class=\"company-movement-meta\">"+_0x2617bb+'</div>':'')+(_0x348479?"<div class=\"company-movement-products\">"+_0x348479+"</div>":'')+_0x16a02b+"<div class=\"company-movement-details-panel\" data-company-movement-details=\""+_0x226601(_0x5e2848.id)+"\" hidden>"+_0xa0d64a+_0x35b17b+"</div></div><div class=\"row-actions company-movement-actions\"><button type=\"button\" class=\"trade-btn secondary\" data-company-details=\""+_0x226601(_0x5e2848.id)+"\" aria-expanded=\"false\">التفاصيل</button><button type=\"button\" class=\"trade-btn secondary\" data-company-png=\""+_0x226601(_0x5e2848.id)+"\">PNG</button>"+_0x5baedc+"</div></article>";
  }, _0x55040b=(_0x7ee540, _0x56f005)=> {
    const _0x2ffa65=((()=> {
      try {
        return _0x1cbce2()?JSON.parse(Android.getTradeRecords()||'[]'):_0x1198cf.flatMap(_0x53f63b=>JSON.parse(localStorage.getItem(_0x32dcc0(_0x53f63b))||'[]').map(_0x403fde=>({
          'entityType':_0x53f63b, 'recordId':String(_0x403fde.id), 'payload':_0x403fde
        })));
      }
      catch(_0x34dcf0) {
        return console.error("Company activity rows failed", _0x34dcf0), [];
      }
    })()), _0x878b9d=String(_0x56f005); let _0x4a96a6=false; if(_0x2ffa65.some(_0x594910=> {
      if("returns"!==_0x594910.entityType||_0x594910.deletedAt)return false; const _0x2d877a=_0x594910.payload|| {
      }; return String(_0x2d877a.originalId||'')===_0x878b9d&&('sales'===_0x7ee540?"sale"===_0x2d877a.returnKind:"purchases"===_0x7ee540?"purchase"===_0x2d877a.returnKind&&"invoices"!==_0x2d877a.originalSourceType:'invoices'===_0x7ee540&&("purchase"===_0x2d877a.returnKind&&'invoices'===_0x2d877a.originalSourceType));
    }))return window.toast?.('error', 'لا\x20يمكن\x20حذف\x20عملية\x20مرتبطة\x20بمرتجع؛\x20احتفظ\x20بالسجل\x20وصححها\x20بحركة\x20عكسية'), false; const _0x3d526d=_0x2ffa65.filter(_0x52799e=> {
      if("movements"!==_0x52799e.entityType||_0x52799e.deletedAt)return false; const _0x7f3d3d=_0x52799e.payload|| {
      }; return String(_0x7f3d3d.saleId||'')===_0x878b9d||String(_0x7f3d3d.purchaseId||'')===_0x878b9d||String(_0x7f3d3d.invoiceId||'')===_0x878b9d||String(_0x7f3d3d.sourceId||'')===_0x878b9d||String(_0x7f3d3d.returnId||'')===_0x878b9d;
    }); if("purchases"===_0x7ee540||"invoices"===_0x7ee540) {
      const _0x335ae6=_0x2ffa65.filter(_0xf1674d=>"movements"===_0xf1674d.entityType&&!_0xf1674d.deletedAt).map(_0x47c089=>({
        ..._0x47c089.payload|| {
        }, 'id':String(_0x47c089.recordId||_0x47c089.payload?.['id']||'')
      })), _0x1823a8=_0x2ffa65.filter(_0x278e81=>"products"===_0x278e81.entityType&&!_0x278e81.deletedAt).map(_0x355355=>({
        ..._0x355355.payload|| {
        }, 'id':String(_0x355355.recordId||_0x355355.payload?.['id']||'')
      })); for(const _0x2bee6a of _0x3d526d) {
        const _0xf9ebe9=_0x2bee6a.payload|| {
        }; if('in'!==_0xf9ebe9.type)continue; const _0xa9a4ea=_0x1823a8.find(_0x4c284d=>String(_0x4c284d.id)===String(_0xf9ebe9.productId))|| {
          'id':_0xf9ebe9.productId, 'unit':_0xf9ebe9.unit||"وحدة"
        }, _0x1421af=window.DebtixInventoryLedger?.["summarizeMovements"](_0xa9a4ea, _0x335ae6)||[], _0x56371d=_0x2e8e53(_0xf9ebe9.unit||_0xa9a4ea.unit); if((_0x1421af.find(_0x4cf27f=>_0x4cf27f.unit===_0x56371d)?.["balance"]||0)-_0x56fa67(_0xf9ebe9.qty)<-0.000001)return window.toast?.("error", "لا يمكن حذف التوريد لأن ذلك يجعل رصيد المخزون سالبًا"), false;
      }
    }
    const _0x1c3009=Date.now(), _0x5bd9d2=[]; if(_0x2ffa65.forEach(_0x16cebb=> {
      const _0xe6f46c=_0x16cebb.payload|| {
      }, _0x15334d=String(_0x16cebb.recordId||_0xe6f46c.id||''); (_0x16cebb.entityType===_0x7ee540&&_0x15334d===_0x878b9d||'movements'===_0x16cebb.entityType&&(String(_0xe6f46c.saleId||'')===_0x878b9d||String(_0xe6f46c.purchaseId||'')===_0x878b9d||String(_0xe6f46c.invoiceId||'')===_0x878b9d||String(_0xe6f46c.sourceId||'')===_0x878b9d||String(_0xe6f46c.returnId||'')===_0x878b9d)||"companyMovements"===_0x16cebb.entityType&&(String(_0xe6f46c.sourceId||'')===_0x878b9d||String(_0xe6f46c.returnId||'')===_0x878b9d))&&!_0x16cebb.deletedAt&&(_0x16cebb.deletedAt=_0x1c3009, _0x16cebb.modifiedAt=_0x1c3009, _0x16cebb.payload&&(_0x16cebb.payload["deletedAt"]=_0x1c3009, _0x16cebb.payload['modifiedAt']=_0x1c3009), _0x5bd9d2.push(_0x16cebb), _0x4a96a6=true);
    }), _0x4a96a6&&"sales"===_0x7ee540&&_0x1cbce2()&&"function"==typeof Android.saveTradeSaleBundle) {
      if(_0x4facd7())return false; const _0x2812eb=_0x2ffa65.find(_0x2ad773=>"sales"===_0x2ad773.entityType&&String(_0x2ad773.recordId||_0x2ad773.payload?.['id']||'')===_0x878b9d), _0x236588= {
        ..._0x2812eb?.["payload"]|| {
        }, 'id':_0x878b9d
      }, _0x4a710a=window.NoryxResolveSaleLedgerLink?.(_0x236588)|| {
        'syncId':String(_0x236588.customerInvoiceSyncId||'')
      }; if(_0x236588.customerId&&!_0x4a710a.syncId)return window.toast?.("error", "تعذر تحديد فاتورة العميل المرتبطة؛ لم يُحذف البيع لحماية رصيد العميل"), false; _0x2812eb?.["payload"]&&_0x4a710a.syncId&&(_0x2812eb.payload["customerInvoiceSyncId"]=_0x4a710a.syncId); try {
        const _0x26d6dc=JSON.parse(Android.saveTradeSaleBundle(JSON.stringify(_0x5bd9d2), JSON.stringify({
          'id':_0x878b9d, 'action':"delete", 'customerId':_0x236588.customerId||'', 'customerInvoiceSyncId':_0x4a710a.syncId||''
        }))||'{}'); if(true!==_0x26d6dc.success)throw new Error(_0x26d6dc.message||"native delete failed"); return _0x5b1b5c(), window.refreshCurrentPageData?.(), window.toast?.('success', 'تم\x20حذف\x20'+_0x481d80({
          'sourceType':_0x7ee540
        })+" والحركات والقيود المرتبطة"), true;
      }
      catch(_0x2972d5) {
        return console.error("Sale bundle delete failed", _0x2972d5), window.toast?.("error", _0x2972d5?.["message"]||"تعذر حذف البيع وقيوده المرتبطة"), false;
      }
    }
    return!(!_0x4a96a6||!(_0x9725a6=>_0x1cbce2()?!_0x4facd7()&&true===Android.replaceTradeRecords(JSON.stringify(_0x9725a6)):(_0x1198cf.forEach(_0x59ed03=>localStorage.setItem(_0x32dcc0(_0x59ed03), JSON.stringify(_0x9725a6.filter(_0x2dc62c=>_0x2dc62c.entityType===_0x59ed03).map(_0x48ae0e=>_0x48ae0e.payload|| {
    })))), window.Sync?.["requestPush"]?.(250), true))(_0x2ffa65))&&(_0x5b1b5c(), window.refreshCurrentPageData?.(), window.toast?.("success", "تم حذف "+_0x481d80({
      'sourceType':_0x7ee540
    })+" والحركات المرتبطة"), true);
  }, _0x19007b=(_0x29d2b3, _0x45a0c4)=> {
    try {
      if(_0x1cbce2()) {
        if(_0x4facd7())return false; const _0x32934c=JSON.parse(Android.getTradeRecords()||'[]').filter(_0x3df26c=>!(_0x3df26c.entityType===_0x29d2b3&&String(_0x3df26c.recordId)===String(_0x45a0c4.id))); if(_0x32934c.push({
          'entityType':_0x29d2b3, 'recordId':String(_0x45a0c4.id), 'payload':_0x45a0c4, 'createdAt':_0x45a0c4.createdAt, 'modifiedAt':_0x45a0c4.modifiedAt
        }), !Android.replaceTradeRecords(JSON.stringify(_0x32934c)))throw new Error("native storage rejected");
      }
      else {
        const _0x3e8f6b=JSON.parse(localStorage.getItem(_0x32dcc0(_0x29d2b3))||'[]').filter(_0x4556be=>String(_0x4556be.id)!==String(_0x45a0c4.id)); _0x3e8f6b.push(_0x45a0c4), localStorage.setItem(_0x32dcc0(_0x29d2b3), JSON.stringify(_0x3e8f6b)), window.Sync?.["requestPush"]?.(250);
      }
      return _0x5b1b5c(), true;
    }
    catch(_0x501bee) {
      return console.error(_0x501bee), window.toast?.("error", "تعذر حفظ العملية"), false;
    }
  }, _0x274b55=(_0x4a4af6, _0x268caf)=> {
    const _0x515009=_0x1872e4()[_0x4a4af6].find(_0x9438a2=>String(_0x9438a2.id)===String(_0x268caf)); _0x515009&&_0x19007b(_0x4a4af6, {
      ..._0x515009, 'deletedAt':Date.now(), 'modifiedAt':Date.now()
    })&&window.toast?.('success', "vouchers"===_0x4a4af6&&"payment"===_0x515009.type?"تم حذف سند الصرف وعملية المصروفات المالية المرتبطة":"تم الحذف بنجاح");
  }; window.DebtixCompanyLedger= {
    'removeSource':_0x55040b, 'recordMovement'(_0x29d1ee, _0x37f0d1, _0x3f492e, _0xbd54e7, _0x56d54b, _0x4bc45a) {
      const _0xe75caf= {
        'id':_0x1dbddf('m'), 'type':_0x29d1ee, 'amount':Number(_0x37f0d1)||0, 'date':_0x3f492e||_0x2bb550(), 'party':String(_0xbd54e7||''), 'account':'', 'paymentMethod':'', 'note':String(_0x56d54b||''), 'sourceId':String(_0x4bc45a||''), 'createdAt':Date.now(), 'modifiedAt':Date.now()
      }; return _0xe75caf.amount>0&&_0x19007b("companyMovements", _0xe75caf);
    }
  }; const _0x411c06=()=> {
    try {
      return JSON.parse(window.Android?.['getCustomersWithBalances']?.()||window.Android?.["getCustomers"]?.()||'[]');
    }
    catch(_0x57e5cf) {
      return window.DB?.['getCustomers']?.()||[];
    }
  }, _0x316639=()=> {
    const _0x26db2e=_0x1872e4(); try {
      return JSON.parse(window.Android?.["getTradeRecords"]?.()||'[]').filter(_0x1ddded=>"suppliers"===_0x1ddded.entityType&&!_0x1ddded.deletedAt).map(_0x22cf8e=>({
        ..._0x22cf8e.payload|| {
        }, 'id':_0x22cf8e.recordId
      }));
    }
    catch(_0x24b073) {
      return _0x26db2e.suppliers||[];
    }
  }, _0x4f02d7=()=>String(Math.max(1000, ..._0x1872e4().vouchers["map"](_0x4852a8=>Number(_0x4852a8.number)||0))+1), _0x25d406=(_0x8241ae, _0x79b420, _0x4db762=null)=> {
    const _0x13366c=_0x3273ab.getElementById("vouchers"===_0x8241ae?"voucherForm":"companyForm"); _0x13366c&&(["voucherForm", "companyForm"].forEach(_0x39c047=> {
      const _0x8695e8=_0x3273ab.getElementById(_0x39c047); _0x8695e8&&_0x8695e8!==_0x13366c&&(_0x8695e8.hidden=true);
    }), _0x13366c.innerHTML=((_0x100722, _0x3c6deb='')=> {
      const _0x4089b5="vouchers"===_0x100722, _0x4b8a8d=_0x411c06().map(_0x419961=>"<option value=\""+_0x226601(_0x419961.id)+'\x22>'+_0x226601(_0x419961.name||_0x419961.fullName||'')+"</option>").join(''), _0xcc16da=_0x316639().map(_0x4b240a=>"<option value=\""+_0x226601(_0x4b240a.id)+'\x22>'+_0x226601(_0x4b240a.name||'')+"</option>").join(''); return "<h2>"+(_0x4089b5?"payment"===_0x3c6deb?"سند صرف":"سند قبض":"حركة الشركة")+"</h2>\n      <form class=\"trade-form\" data-company-form=\""+_0x100722+"\">\n        <div class=\"grid\">\n          "+(_0x4089b5?'<div><label>نوع\x20السند\x20*</label><select\x20name=\x22type\x22><option\x20value=\x22receipt\x22\x20'+("receipt"===_0x3c6deb?'selected':'')+'>سند\x20قبض</option><option\x20value=\x22payment\x22\x20'+("payment"===_0x3c6deb?"selected":'')+">سند صرف</option></select></div>":"<div><label>نوع الحركة *</label><select name=\"type\"><option value=\"income\">إيراد</option><option value=\"expense\">مصروف</option><option value=\"transfer\">تحويل داخلي</option><option value=\"stock_in\">جرد زيادة</option><option value=\"stock_out\">جرد نقص</option></select></div>")+"\n          "+(_0x4089b5?"<div><label>رقم السند</label><input name=\"number\" readonly value=\""+_0x226601(_0x4f02d7())+'\x22></div>':'')+"\n          <div><label>المبلغ والعملة *</label><div class=\"amount-currency-field\"><input name=\"amount\" type=\"text\" inputmode=\"decimal\" required placeholder=\"0.00\"><select name=\"currencyCode\" id=\"voucherCurrency\" aria-label=\"العملة\"></select></div></div>\n          <div><label>التاريخ *</label><input name=\"date\" type=\"date\" required value=\""+_0x2bb550()+"\" dir=\"ltr\" data-debtix-date-direction=\"ltr\"></div>\n          "+(_0x4089b5?"<div><label>الطرف</label><input name=\"party\" list=\"voucherParties\" placeholder=\"اسم العميل أو المورد\"></div><div><label>ربط العميل</label><select name=\"customerId\"><option value=\"\">بدون ربط</option>"+_0x4b8a8d+"</select></div><div><label>ربط المورد</label><select name=\"supplierId\"><option value=\"\">بدون ربط</option>"+_0xcc16da+"</select></div>":"<div><label>الحساب / المخزن</label><input name=\"party\" placeholder=\"اختياري\"></div>")+'\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<div><label>طريقة\x20الدفع</label><input\x20name=\x22paymentMethod\x22\x20data-debtix-input=\x22text\x22\x20type=\x22text\x22\x20autocomplete=\x22off\x22\x20placeholder=\x22نقدي،\x20تحويل،\x20شبكة...\x22></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<div><label>الحساب\x20المرتبط</label><input\x20name=\x22account\x22\x20data-debtix-input=\x22text\x22\x20type=\x22text\x22\x20autocomplete=\x22off\x22\x20placeholder=\x22الصندوق\x20أو\x20البنك\x22></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20</div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20'+(_0x4089b5?"<datalist id=\"voucherParties\"></datalist>":'')+'\x0a\x20\x20\x20\x20\x20\x20\x20\x20<label>البيان\x20والملاحظات</label><textarea\x20name=\x22note\x22\x20placeholder=\x22اكتب\x20تفاصيل\x20العملية\x22></textarea>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22form-actions\x22><button\x20class=\x22trade-btn\x20'+('payment'===_0x3c6deb?"danger":"green")+"\" type=\"submit\">حفظ السند</button><button class=\"trade-btn secondary\" type=\"button\" data-form-cancel>إلغاء</button></div>\n      </form>";
    })(_0x8241ae, _0x4db762?.['type']||_0x79b420), _0x13366c.hidden=false, fillCurrencySelect(_0x13366c.querySelector("#voucherCurrency")), bindAmountCurrencyField(_0x13366c.querySelector("[name=amount]"), _0x13366c.querySelector("#voucherCurrency")), _0x4db762&&Object.keys(_0x4db762).forEach(_0x47391e=> {
      const _0x26d161=_0x13366c.querySelector('[name=\x22'+_0x47391e+'\x22]'); _0x26d161&&'id'!==_0x47391e&&(_0x26d161.value="date"===_0x26d161.type?(_0x2ca2a5=> {
        const _0x1ba5a5=_0x3698d1(_0x2ca2a5).trim(), _0x33751e=_0x1ba5a5.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/), _0x5d12f8=_0x33751e?_0x33751e[1]+'-'+String(_0x33751e[2]).padStart(2, '0')+'-'+String(_0x33751e[3]).padStart(2, '0'):window.InputProtection?.["displayToIso"]?.(_0x1ba5a5)||''; if(!_0x5d12f8)return''; const [_0x363dad, _0x298e11, _0x72abff]=_0x5d12f8.split('-').map(Number), _0x4f8e43=new Date(Date.UTC(_0x363dad, _0x298e11-1, _0x72abff)); return _0x4f8e43.getUTCFullYear()===_0x363dad&&_0x4f8e43.getUTCMonth()===_0x298e11-1&&_0x4f8e43.getUTCDate()===_0x72abff?_0x5d12f8:'';
      })(_0x4db762[_0x47391e]):_0x4db762[_0x47391e]??'');
    }), _0x13366c.querySelector('form').addEventListener("submit", _0x5484ac=> {
      if(_0x5484ac.preventDefault(), '1'===_0x5484ac.submitter?.["dataset"]?.['busy'])return; _0x5484ac.submitter&&(_0x5484ac.submitter["dataset"].busy='1'); const _0x574ccd=new FormData(_0x5484ac.currentTarget), _0x2a7a3e=(_0x50d5c8=>"function"==typeof parseUserAmount?Number(parseUserAmount(_0x50d5c8)||0):Number(String(_0x50d5c8??'').replace(',', '.'))||0)(_0x574ccd['get']("amount")); if(!_0x2a7a3e||_0x2a7a3e<0)return window.toast?.("error", "أدخل مبلغًا صالحًا"), void(_0x5484ac.submitter&&delete _0x5484ac.submitter["dataset"].busy); const _0x4d3c71=String(_0x574ccd["get"]("type")||_0x79b420||"income"), _0xa345ef= {
        'id':_0x4db762?.['id']||_0x1dbddf("vouchers"===_0x8241ae?'v':'m'), 'number':String(_0x574ccd["get"]("number")||''), 'type':_0x4d3c71, 'amount':_0x2a7a3e, 'currencyCode':String(_0x574ccd["get"]("currencyCode")||selectedCurrencyCode('voucherCurrency')), 'date':String(_0x574ccd["get"]("date")||_0x2bb550()), 'party':String(_0x574ccd["get"]('party')||'').trim(), 'customerId':String(_0x574ccd["get"]("customerId")||''), 'supplierId':String(_0x574ccd['get']("supplierId")||''), 'paymentMethod':String(_0x574ccd['get']("paymentMethod")||'').trim(), 'account':String(_0x574ccd["get"]("account")||'').trim(), 'note':String(_0x574ccd["get"]("note")||'').trim(), 'createdAt':_0x4db762?.["createdAt"]||Date.now(), 'modifiedAt':Date.now()
      }; try {
        ((_0x4a6cb8, _0x166368)=> {
          if(_0x166368||"receipt"!==_0x4a6cb8.type||!_0x4a6cb8.customerId||!window.Android||'function'!=typeof window.Android["addPayment"])return true; const _0x59509e=window.Android['addPayment'](String(_0x4a6cb8.customerId), String(_0x4a6cb8.amount), _0x4a6cb8.note||_0x4a6cb8.paymentMethod||"سند قبض", _0x4a6cb8.date, new Date().toTimeString().slice(0, 5), _0x4a6cb8.currencyCode||selectedCurrencyCode("voucherCurrency")); if(true!==_0x59509e&&"true"!==_0x59509e)throw new Error('customer\x20payment\x20rejected'); _0x4a6cb8.customerLedgerSynced=true;
        })(_0xa345ef, Boolean(_0x4db762)), ((_0x34261e, _0x5026c2)=> {
          if(_0x5026c2||"payment"!==_0x34261e.type||!_0x34261e.supplierId||!window.Android||"function"!=typeof window.Android['addSupplierFinanceEntry'])return true; const _0x241561=window.Android["addSupplierFinanceEntry"](String(_0x34261e.supplierId), "payment", String(_0x34261e.amount), _0x34261e.note||"سند صرف للمورد", _0x34261e.date, new Date().toTimeString().slice(0, 5), String(_0x34261e.id), 'voucher_payment'); if(true!==_0x241561&&"true"!==_0x241561)throw new Error("supplier payment rejected"); _0x34261e.supplierLedgerSynced=true;
        })(_0xa345ef, Boolean(_0x4db762)), _0x19007b(_0x8241ae, _0xa345ef)&&(_0x13366c.hidden=true, window.toast?.("success", "vouchers"===_0x8241ae&&'payment'===_0x4d3c71?"تم حفظ سند الصرف وتسجيله في المصروفات المالية":"تم الحفظ بنجاح"));
      }
      catch(_0x2bebf3) {
        console.error("Voucher ledger sync failed", _0x2bebf3), window.toast?.('error', "تعذر تسجيل السند في رصيد العميل؛ لم يتم حفظه");
      }
    }), _0x13366c.querySelector("[data-form-cancel]").onclick=()=> {
      _0x13366c.hidden=true;
    });
  }, _0x16dfd3=(_0x4e07d2, _0xad1567)=> {
    const _0x329c5b='receipt'===_0x4e07d2.type, _0x3c5468=_0x329c5b?"سند قبض":"سند صرف", _0x40c82f=_0x329c5b?"Receipt Voucher":"Payment Voucher", _0x40899f=_0xad1567.settings|| {
    }, _0x1b13ad=_0xad1567.identity|| {
    }, printSettings=_0xad1567.print|| {
    }, _0x188751=_0x4e07d2.date?"function"==typeof window.formatSystemDate?window.formatSystemDate(_0x4e07d2.date):_0x3698d1(_0x4e07d2.date):'—', _0xc014b6=false!==printSettings.showLogo&&_0x1b13ad.logo||'', _0x468e79=_0xc014b6?"<img class=\"v-logo\" src=\""+_0x226601(_0xc014b6)+"\" alt=\"شعار النشاط\">":'', _0x4d38b1=_0x40899f.shopName||_0x40899f.storeName||'نوريكس', _0x42f3a1=String(_0x4e07d2.currencyCode||"UNSPECIFIED").trim()||'UNSPECIFIED', _0x3787d8=_0x10441f(_0x4e07d2.amount, _0x42f3a1), _0x22be69=_0x329c5b?'استلمنا\x20من\x20الأخ/ت:-':"تم الصرف إلى الأخ/ت:-", _0x5f54b3=_0x4e07d2.party||_0x4e07d2.account||'—', _0x774525=/^#[0-9a-f]{6}$/i["test"](String(_0x1b13ad.primaryColor||''))?_0x1b13ad.primaryColor:"#0B2A5B", _0x2ad1b8=false!==printSettings.showSignature&&_0x1b13ad.stamp?"<img class=\"v-signature-image\" src=\""+_0x226601(_0x1b13ad.stamp)+"\" alt=\"التوقيع\">":''; return "<article class=\"v-sheet\" style=\"--v-primary:"+_0x774525+"\">\n      <header class=\"v-header\">\n        <div class=\"v-business v-business-en\"><div><b>التاريخ:</b> "+_0x226601(_0x188751)+'</div><div><b>رقم\x20السند:</b>\x20'+_0x226601(_0x4e07d2.number||'—')+"</div></div>\n        <div class=\"v-title\">"+_0x468e79+"<div class=\"v-title-en\">"+_0x40c82f+"</div><div class=\"v-title-ar\">"+_0x3c5468+"</div></div>\n        <div class=\"v-business v-business-ar\"><div class=\"v-business-name\">"+_0x226601(_0x4d38b1)+"</div><div><b>العنوان:</b> "+_0x226601(_0x40899f.address||'—')+"</div><div><b>للتواصل:</b> "+_0x226601(_0x40899f.phone||'—')+'</div></div>\x0a\x20\x20\x20\x20\x20\x20</header>\x0a\x20\x20\x20\x20\x20\x20<main\x20class=\x22v-body\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22v-line\x22><span>'+_0x22be69+'</span><b>'+_0x226601(_0x5f54b3)+"</b></div>\n        <div class=\"v-line v-amount\"><span>مبلغ وقدره:</span><b>"+_0x226601(_0x3787d8)+"</b></div>\n        <div class=\"v-line v-counterpart\"><span>ذلك مقابل:</span><b>"+_0x226601(_0x4e07d2.note||(_0x329c5b?"تم استلام المبلغ":"تم صرف المبلغ"))+"</b></div>\n        <div class=\"v-signatures\"><div><span>المستلم <small>Receiver</small></span>"+_0x2ad1b8+"<i></i></div></div>\n      </main>\n      <footer class=\"v-footer\"><span>تم إنشاء السند بواسطة تطبيق نوريكس | Noryx</span></footer>\n    </article>";
  }, _0x1dce71=async(_0x2618fb, _0x399441)=> {
    if("returns"===_0x2618fb)return "function"!=typeof window.NoryxTradeReturnActions?.["delete"]?window.toast?.('error', "مسار حذف المرتجع الآمن غير متاح؛ لم تُحذف الحركة"):(await window.NoryxTradeReturnActions["delete"](_0x399441), void _0x5b1b5c()); if('vouchers'===_0x2618fb) {
      const _0x361dee=_0x1872e4().vouchers["find"](_0x5ca741=>String(_0x5ca741.id)===String(_0x399441)); if(!_0x361dee)return window.toast?.("error", "لم يتم العثور على السند الأصلي"); if(true===_0x361dee.customerLedgerSynced||true===_0x361dee.supplierLedgerSynced||_0x361dee.customerId&&false!==_0x361dee.customerLedgerSynced||_0x361dee.supplierId&&false!==_0x361dee.supplierLedgerSynced)return window.toast?.("error", 'لا\x20يمكن\x20حذف\x20هذا\x20السند\x20من\x20حركة\x20الشركة\x20لأن\x20قيد\x20العميل\x20أو\x20المورد\x20لا\x20يملك\x20معرّف\x20عكس\x20دقيق؛\x20لم\x20يُحذف\x20أي\x20سجل'); if(!window.confirm('سيتم\x20حذف\x20السند\x20الأصلي.\x20هل\x20تريد\x20المتابعة؟'))return; return void _0x274b55("vouchers", _0x399441);
    }
    window.confirm("سيتم حذف العملية الأصلية وحركاتها المرتبطة حسب مسارها المعتاد. هل تريد المتابعة؟")&&_0x55040b(_0x2618fb||"companyMovements", _0x399441);
  }, _0x5b1b5c=()=> {
    const _0x143cf0=_0x1872e4(), _0x4b8cee=_0x390f67(_0x143cf0), _0x25e157=(_0x22df78=>_0x22df78.movements["map"](_0x83aaa=> {
      const _0x4e2060=_0x22df78.products['find'](_0x4d1080=>String(_0x4d1080.id)===String(_0x83aaa.productId))|| {
      }, _0x3fae37='in'===_0x83aaa.type, _0x3e2418=_0x83aaa.saleId?"بيع":_0x83aaa.purchaseId?"شراء":_0x83aaa.invoiceId?"فاتورة مورد":_0x83aaa.returnId?"مرتجع":"تسوية جرد"; return {
        ..._0x83aaa, 'productName':_0x83aaa.productName||_0x4e2060.name||_0x83aaa.productId||"صنف غير محدد", 'unit':_0x2e8e53(_0x83aaa.unit||_0x4e2060.unit), 'qty':_0x56fa67(_0x83aaa.qty), 'direction':_0x3fae37?'up':"down", 'label':_0x3fae37?"زيادة":"نقص", 'arrow':_0x3fae37?'↑':'↓', 'sourceLabel':_0x3e2418, 'reasonLabel':String(_0x83aaa.reason||_0x3e2418)
      };
    }))(_0x143cf0), _0x42242e=String(_0x3273ab.getElementById("companySearch")?.["value"]||_0x3273ab.getElementById("companySearchCompany")?.["value"]||'').trim().toLowerCase(), _0x3c3259=_0x3273ab.getElementById("companyMovementFilter")?.['value']||"all", _0x4a1e38=_0x4b8cee.filter(_0x54439b=>"movements"!==_0x54439b.sourceType), _0x3e652f=_0x143cf0.vouchers['filter'](_0x271cd6=>!_0x42242e||((_0x271cd6.number||'')+'\x20'+(_0x271cd6.type||'')+'\x20'+(_0x271cd6.party||'')+'\x20'+(_0x271cd6.supplierId||'')+'\x20'+(_0x271cd6.customerId||'')+'\x20'+(_0x271cd6.account||'')+'\x20'+(_0x271cd6.note||'')+'\x20'+(_0x271cd6.date||'')).toLowerCase().includes(_0x42242e)), _0x2559d3=_0x4a1e38.filter(_0x14f3b0=> {
      const _0x4e3edb=((_0x14f3b0.type||'')+'\x20'+_0x553860(_0x14f3b0.type)+'\x20'+_0x38a31c(_0x14f3b0)+'\x20'+_0x31746d(_0x14f3b0)+'\x20'+(_0x14f3b0.party||'')+'\x20'+(_0x14f3b0.counterpartyName||'')+'\x20'+(_0x14f3b0.account||'')+'\x20'+(_0x14f3b0.note||'')+'\x20'+(_0x14f3b0.sourceId||'')+'\x20'+(_0x14f3b0.number||'')+'\x20'+(_0x14f3b0.movementItems||[]).map(_0x539eea=>_0x539eea.name).join('\x20')).toLowerCase(); return _0x421b48=_0x14f3b0, (!(_0x3ff6f6=_0x3c3259)||"all"===_0x3ff6f6||('income'===_0x3ff6f6||"expense"===_0x3ff6f6?_0x421b48.type===_0x3ff6f6:"purchases"===_0x3ff6f6?"purchases"===_0x421b48.sourceType||'invoices'===_0x421b48.sourceType:_0x421b48.sourceType===_0x3ff6f6))&&(!_0x42242e||_0x4e3edb.includes(_0x42242e)); var _0x421b48, _0x3ff6f6;
    }), _0x3b67b4=_0x3273ab.getElementById('voucherStats'), _0x164275=_0x3273ab.getElementById("companyStats"); if(!_0x3b67b4||!_0x164275)return; const _0x134845=_0x3e652f.filter(_0x6e2350=>"receipt"===_0x6e2350.type), _0x4cf3df=_0x3e652f.filter(_0x4f94f0=>"payment"===_0x4f94f0.type), _0x6a9ee=_0x4a2630(_0x134845), _0x373f4b=_0x4a2630(_0x4cf3df), _0x210ec4=_0x4a2630(_0x4a1e38.filter(_0x2bca2c=>"income"===_0x2bca2c.type)), _0xedfa45=_0x4a2630(_0x4a1e38.filter(_0x3ebad6=>'expense'===_0x3ebad6.type)), _0x49e62a=new Map(); _0x143cf0.sales["forEach"](_0x56a466=> {
      const _0x19f356=String(_0x56a466.currencyCode||'UNSPECIFIED'), _0x51e1da=window.NoryxSalesModel?.["invoiceAmounts"]?.(_0x56a466, _0x143cf0.products), _0x41dd4f=_0x49e62a["get"](_0x19f356)|| {
        'value':0, 'incomplete':false
      }; true===_0x51e1da?.["costComplete"]&&Number.isFinite(Number(_0x51e1da.total))&&Number.isFinite(Number(_0x51e1da.cost))?_0x41dd4f.value+=Number(_0x51e1da.total)-Number(_0x51e1da.cost):_0x41dd4f.incomplete=true, _0x49e62a['set'](_0x19f356, _0x41dd4f);
    }); const _0x64c845=(_0x369fc7, _0x2b83e7, _0x47ab8a='')=>"<div class=\"trade-card "+_0x47ab8a+"\"><div class=\"label\">"+_0x369fc7+"</div><div class=\"value\">"+_0x2b83e7+"</div></div>", _0x3d66ef=(_0x506484, _0x2e17bb, _0x5b3ba5='')=>_0x64c845(_0x506484, (_0x37350e=>_0x37350e.length?'<div\x20class=\x22trade-currency-groups\x22>'+_0x37350e.map(([_0x2c2861, _0x315f1e])=>"<span><bdi>"+_0x226601(_0x10441f(_0x315f1e, _0x2c2861))+"</bdi></span>").join('')+"</div>":"<span class=\"trade-currency-empty\">—</span>")(_0x2e17bb), _0x5b3ba5); var _0x1ffb3d, _0x1ce73a; _0x3b67b4.innerHTML=(_0x1ffb3d="عدد السندات", _0x1ce73a=_0x3e652f.length, "<div class=\"trade-card\"><div class=\"label\">"+_0x1ffb3d+"</div><div class=\"value\">"+_0x28d25b(_0x1ce73a)+'</div></div>'+_0x3d66ef("القبض حسب العملة", [..._0x6a9ee.entries()], "green")+_0x3d66ef('الصرف\x20حسب\x20العملة', [..._0x373f4b.entries()], "red")+_0x3d66ef('الصافي\x20حسب\x20العملة', _0x4a69cf(_0x6a9ee, _0x373f4b), 'amber')); const _0x3c58ea=_0x49e62a.size?'<div\x20class=\x22trade-currency-groups\x22>'+[..._0x49e62a.entries()].map(([_0x2b62c5, _0x34e297])=>"<span class=\""+(_0x34e297.incomplete?"company-profit-incomplete":'')+"\"><bdi>"+(_0x34e297.incomplete?"غير مكتمل":_0x226601(_0x10441f(_0x34e297.value, _0x2b62c5)))+"</bdi>"+(_0x34e297.incomplete?'<small>'+_0x226601("UNSPECIFIED"===_0x2b62c5?'العملة\x20غير\x20محددة':_0x2b62c5)+"</small>":'')+"</span>").join('')+"</div>":"<span class=\"trade-currency-empty\">—</span>"; _0x164275.innerHTML=_0x3d66ef('إجمالي\x20الإيرادات\x20حسب\x20العملة', [..._0x210ec4.entries()], 'green')+_0x3d66ef('إجمالي\x20المصروفات\x20حسب\x20العملة', [..._0xedfa45.entries()], "red")+_0x3d66ef('صافي\x20الحركة\x20حسب\x20العملة', _0x4a69cf(_0x210ec4, _0xedfa45), 'amber')+_0x64c845("صافي الأرباح حسب العملة", _0x3c58ea, "company-profit-stat"); const _0x356ba0=_0x3273ab.getElementById('voucherList'), _0x418c6a=_0x3273ab.getElementById("companyList"), _0x126aaa=_0x3273ab.getElementById('companyInventoryStats'), _0x4dcf79=_0x3273ab.getElementById("companyInventoryList"); if(_0x356ba0.innerHTML=_0x3e652f.length?_0x3e652f.sort((_0x448b66, _0x1f8c03)=>String(_0x1f8c03.date||'').localeCompare(String(_0x448b66.date||''))).map(_0x2bac6a=> {
      const _0x4b165d="receipt"===_0x2bac6a.type, _0x314a38=_0x4b165d?"سند قبض":"سند صرف", _0xc896a1=_0x188960(_0x2bac6a.date), _0x5b0334=[_0x2bac6a.party?"الطرف: "+_0x2bac6a.party:'', _0xc896a1?"التاريخ: "+_0xc896a1:'', _0x2bac6a.account?"الحساب: "+_0x2bac6a.account:'', _0x2bac6a.paymentMethod?"طريقة الدفع: "+_0x2bac6a.paymentMethod:'', _0x2bac6a.note?"البيان: "+_0x2bac6a.note:''].filter(Boolean).map(_0x226601).join(" · "); return "<article class=\"trade-row sale-operation-row voucher-operation-row "+(_0x4b165d?"voucher-receipt":"voucher-payment")+'\x22><div\x20class=\x22sale-operation-content\x22><div\x20class=\x22sale-operation-heading\x22><div><h3>'+_0x314a38+(_0x2bac6a.number?'\x20#'+_0x226601(_0x2bac6a.number):'')+"</h3></div><span class=\"voucher-kind-badge\">"+(_0x4b165d?'قبض':"صرف")+"</span></div><div class=\"voucher-operation-total\"><span>المبلغ</span><strong><bdi>"+_0x226601(_0x10441f(_0x2bac6a.amount, _0x2bac6a.currencyCode||"UNSPECIFIED"))+"</bdi></strong></div>"+(_0x5b0334?'<div\x20class=\x22voucher-operation-details\x22>'+_0x5b0334+"</div>":'')+"</div><div class=\"row-actions sale-actions\"><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-voucher-edit=\""+_0x226601(_0x2bac6a.id)+'\x22><span>تعديل</span></button><button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x20sale-action-btn\x22\x20data-voucher-print=\x22'+_0x226601(_0x2bac6a.id)+"\"><span>طباعة</span></button><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-voucher-pdf=\""+_0x226601(_0x2bac6a.id)+"\"><span>PDF</span></button><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-voucher-png=\""+_0x226601(_0x2bac6a.id)+"\"><span>PNG</span></button><button type=\"button\" class=\"trade-btn danger sale-action-btn\" data-voucher-delete=\""+_0x226601(_0x2bac6a.id)+'\x22><span>حذف</span></button></div></article>';
    }).join(''):"<div class=\"trade-empty\">لا توجد سندات بعد</div>", _0x418c6a.innerHTML=_0x2559d3.length?_0x2559d3.sort((_0x5c59fa, _0x4553c9)=>String(_0x4553c9.date||'').localeCompare(String(_0x5c59fa.date||''))).map(_0x15f73c).join(''):"<div class=\"trade-empty\">لا توجد حركات مطابقة للفلتر</div>", _0x126aaa&&_0x4dcf79) {
      const _0x271fab=_0x25e157.filter(_0x4e0969=>'up'===_0x4e0969.direction), _0x29a118=_0x25e157.filter(_0x533877=>"down"===_0x533877.direction), _0x4738ce=_0x7223e0=> {
        const _0x50480c=new Map(); return _0x7223e0.forEach(_0x47afd2=>_0x50480c["set"](_0x47afd2.unit, (_0x50480c['get'](_0x47afd2.unit)||0)+_0x56fa67(_0x47afd2.qty))), [..._0x50480c.entries()].sort(([_0xaa5e97], [_0x108e12])=>_0xaa5e97.localeCompare(_0x108e12, 'ar'));
      }, _0x3c0198=new Map(); _0x25e157.forEach(_0x341ee4=>_0x3c0198['set'](_0x341ee4.unit, (_0x3c0198["get"](_0x341ee4.unit)||0)+('up'===_0x341ee4.direction?_0x56fa67(_0x341ee4.qty):-_0x56fa67(_0x341ee4.qty)))); const _0x182832=(_0x465ddc, _0x56691c, _0x1cb8a7='')=>"<div class=\"trade-card inventory-stat-card "+_0x1cb8a7+"\"><div class=\"label\">"+_0x226601(_0x465ddc)+'</div><div\x20class=\x22value\x20inventory-stat-value\x22>'+_0x56691c+"</div></div>", _0x314d32=(_0x4b7af9, _0x127a34=false)=>_0x4b7af9.length?'<div\x20class=\x22inventory-unit-totals\x22>'+_0x4b7af9.map(([_0x3a53cb, _0x43482d])=> {
        const _0xd1faf7=_0x127a34?_0x43482d>0?'+'+_0x28d25b(_0x43482d):_0x43482d<0?'−'+_0x28d25b(Math.abs(_0x43482d)):_0x28d25b(0):_0x28d25b(_0x43482d); return'<span\x20class=\x22inventory-unit-total\x20'+(_0x127a34?_0x43482d>0?'inventory-net-positive':_0x43482d<0?"inventory-net-negative":'':'')+'\x22><strong>'+_0xd1faf7+"</strong><small>"+_0x226601(_0x3a53cb)+"</small></span>";
      }).join('')+"</div>":'<span\x20class=\x22inventory-stat-empty\x22>'+_0x28d25b(0)+'</span>'; _0x126aaa.innerHTML=_0x182832('عدد\x20الحركات', _0x28d25b(_0x25e157.length))+_0x182832('إجمالي\x20الزيادة\x20↑', _0x314d32(_0x4738ce(_0x271fab)), 'green')+_0x182832("إجمالي النقص ↓", _0x314d32(_0x4738ce(_0x29a118)), 'red')+_0x182832('صافي\x20التغيير', _0x314d32([..._0x3c0198.entries()].sort(([_0x52b731], [_0x40f199])=>_0x52b731.localeCompare(_0x40f199, 'ar')), true)), _0x4dcf79.innerHTML=_0x25e157.length?_0x25e157.sort((_0x534563, _0x12bfd7)=>String(_0x12bfd7.date).localeCompare(String(_0x534563.date))).map(_0x1ebaa7=> {
        const _0x26b701='up'===_0x1ebaa7.direction, _0x48da52=''+(_0x26b701?'+':'−')+_0x28d25b(_0x1ebaa7.qty); return "<article class=\"trade-row inventory-movement-row "+(_0x26b701?"inventory-movement-in":"inventory-movement-out")+'\x22><div\x20class=\x22inventory-movement-content\x22><div\x20class=\x22inventory-movement-heading\x22><span\x20class=\x22inventory-direction-badge\x20'+(_0x26b701?'inventory-up':"inventory-down")+"\"><span class=\"inventory-arrow\" aria-hidden=\"true\">"+_0x1ebaa7.arrow+"</span>"+_0x226601(_0x1ebaa7.label)+"</span><h3>"+_0x226601(_0x1ebaa7.productName)+'</h3></div><div\x20class=\x22inventory-movement-details\x22><span\x20class=\x22inventory-quantity\x22><small>الكمية</small><strong>'+_0x48da52+'\x20'+_0x226601(_0x1ebaa7.unit)+"</strong></span><span class=\"inventory-reason\"><small>السبب</small><strong>"+_0x226601(_0x1ebaa7.reasonLabel)+"</strong></span><time datetime=\""+_0x226601(_0x1ebaa7.date||'')+"\"><small>التاريخ</small><strong>"+_0x226601(_0x1ebaa7.date||'—')+'</strong></time></div></div></article>';
      }).join(''):"<div class=\"trade-empty\">لا توجد حركات أصناف بعد</div>";
    }
  }; document.addEventListener("DOMContentLoaded", ()=> {
    _0x3273ab.getElementById("voucherForm")&&(_0x3273ab.getElementById("addReceiptBtn").onclick=()=>_0x25d406("vouchers", "receipt"), _0x3273ab.getElementById('addPaymentBtn').onclick=()=>_0x25d406('vouchers', "payment"), _0x3273ab.getElementById("addCompanyMovementBtn").onclick=()=>_0x25d406("companyMovements", "income"), _0x3273ab.getElementById('companySearch')?.['addEventListener']("input", _0x5b1b5c), _0x3273ab.getElementById("companySearchCompany")?.["addEventListener"]("input", _0x5b1b5c), _0x3273ab.getElementById("companyMovementFilter")?.["addEventListener"]('change', _0x5b1b5c), _0x3273ab.getElementById("exportCompanyBtn")?.["addEventListener"]('click', ()=> {
      const _0x5cb1ad=_0x1872e4(), _0x363162=[['النوع', "رقم السند", "التاريخ", "المبلغ", 'الطرف\x20/\x20الحساب', "طريقة الدفع", "البيان"], ..._0x5cb1ad.vouchers["map"](_0x2a79cf=>["receipt"===_0x2a79cf.type?"سند قبض":'سند\x20صرف', _0x2a79cf.number, _0x2a79cf.date, _0x2a79cf.amount, _0x2a79cf.party||_0x2a79cf.account, _0x2a79cf.paymentMethod, _0x2a79cf.note]), ..._0x390f67(_0x5cb1ad).map(_0x268b94=>[_0x481d80(_0x268b94), _0x268b94.number||'', _0x268b94.date, _0x268b94.amount, _0x268b94.party||_0x268b94.account, _0x268b94.paymentMethod, _0x268b94.note])], _0x18a339=window.XlsxWriter?.["createXlsxDataUrl"]?.(_0x363162, "Noryx"); if(_0x18a339) {
        const _0x1dcc8c=document.createElement('a'); _0x1dcc8c.href=_0x18a339, _0x1dcc8c.download="debtix-company-"+_0x2bb550()+".xlsx", _0x1dcc8c.click();
      }
      else window.toast?.("error", "تعذر إنشاء ملف Excel");
    }), _0x3273ab.getElementById('exportCompanyBtn2')?.['addEventListener']("click", ()=>_0x3273ab.getElementById('exportCompanyBtn')?.["click"]()), _0x3273ab.addEventListener("click", _0x232f2a=> {
      const _0x52aa6a=_0x232f2a.target["closest"]("[data-company-details]"); if(_0x52aa6a) {
        const _0x491714=_0x52aa6a.closest('[data-company-movement-card]'), _0x5a00e3=_0x491714?.["querySelector"]("[data-company-movement-details]"); return void(_0x5a00e3&&(_0x5a00e3.hidden=!_0x5a00e3.hidden, _0x52aa6a.setAttribute("aria-expanded", String(!_0x5a00e3.hidden))));
      }
      const _0x511b5e=_0x232f2a.target['closest']("[data-company-png]"); if(_0x511b5e)return void(async _0x19d02f=> {
        const _0x53915e=[..._0x3273ab.querySelectorAll("[data-company-movement-card]")].find(_0x34dc31=>String(_0x34dc31.dataset["companyMovementCard"])===String(_0x19d02f)); if(!_0x53915e)return window.toast?.('error', "تعذر العثور على بطاقة الحركة"); let _0x46bfe9=null; try {
          if(!window.html2canvas)throw new Error("html2canvas unavailable"); const _0x1a1d79=_0x53915e.cloneNode(true); _0x1a1d79.querySelector('.company-movement-actions')?.["remove"](), _0x1a1d79.querySelectorAll("[data-company-movement-details]").forEach(_0x5007b1=> {
            _0x5007b1.hidden=false, _0x5007b1.removeAttribute("hidden");
          }), _0x46bfe9=document.createElement("div"), _0x46bfe9.className="trade-list company-movement-export-surface", _0x46bfe9.setAttribute("aria-hidden", "true"), _0x46bfe9.style["cssText"]='position:fixed;left:-100000px;top:0;width:'+Math.max(280, Math.round(_0x53915e.getBoundingClientRect().width))+"px;max-width:none;padding:12px;box-sizing:border-box;z-index:-1;background:#fff;direction:rtl;", _0x1a1d79.style['cssText']="width:100%;max-width:none;margin:0;", _0x46bfe9.appendChild(_0x1a1d79), document.body["appendChild"](_0x46bfe9), await new Promise(_0x17a73f=>setTimeout(_0x17a73f, 60)); const _0xc8f75c=(await html2canvas(_0x1a1d79, {
            'scale':Math.min(2, window.devicePixelRatio||1.5), 'backgroundColor':"#fff", 'useCORS':true, 'logging':false
          })).toDataURL("image/png"), _0x2efcfd='حركة-الشركة-'+String(_0x19d02f).replace(/[^\w.-]/g, '_')+".png"; let _0x2a6951=false; if(window.IS_ANDROID_APP&&"function"==typeof window.androidSaveImageToGallery)_0x2a6951=window.androidSaveImageToGallery(_0xc8f75c, _0x2efcfd); else {
            const _0x49613d=document.createElement('a'); _0x49613d.href=_0xc8f75c, _0x49613d.download=_0x2efcfd, document.body['appendChild'](_0x49613d), _0x49613d.click(), _0x49613d.remove(), _0x2a6951=true;
          }
          if(!_0x2a6951)throw new Error("gallery save failed"); window.toast?.("success", "تم حفظ صورة الحركة");
        }
        catch(_0x4451ea) {
          console.error("Company movement PNG failed", _0x4451ea), window.toast?.("error", "تعذر تصدير الحركة كصورة");
        }
        finally {
          _0x46bfe9?.["remove"]();
        }
      })(_0x511b5e.dataset["companyPng"]); const _0x51e91b=_0x232f2a.target['closest']("[data-company-delete]"); if(_0x51e91b)return void _0x1dce71(_0x51e91b.dataset["companyDeleteType"], _0x51e91b.dataset["companyDelete"]); const _0x2b0de0=_0x232f2a.target["closest"]("[data-voucher-print]"); if(_0x2b0de0)return void(_0x532edf=> {
        const _0x638f3e=_0x48eb18(), _0x190209="receipt"===_0x532edf.type?"سند قبض":'سند\x20صرف', _0x4395e4="<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\"><title>"+_0x190209+'\x20#'+_0x226601(_0x532edf.number)+'</title><style>\x0a\x20\x20\x20\x20@page{size:A4\x20landscape;margin:0}\x0a\x20\x20\x20\x20*{box-sizing:border-box}\x0a\x20\x20\x20\x20html,body{margin:0;background:#fff!important;font-family:Arial,\x22Tahoma\x22,sans-serif;color:#202020}\x0a\x20\x20\x20\x20body{min-width:0}\x0a\x20\x20\x20\x20.v-sheet{position:relative;width:860px;height:583px;overflow:hidden;background:#fff;border:1px\x20solid\x20#dedede;direction:rtl}\x0a\x20\x20\x20\x20.v-sheet:before,.v-sheet:after{content:\x22\x22;position:absolute;left:0;right:0;height:4px;background:var(--v-primary);z-index:2}.v-sheet:before{top:0}.v-sheet:after{bottom:0;background:#8EF0B2}\x0a\x20\x20\x20\x20.v-header{height:150px;padding:20px\x2028px\x2014px;display:grid;grid-template-columns:1fr\x201fr\x201fr;align-items:center;gap:14px;border-bottom:1px\x20solid\x20#e5e5e5;direction:ltr}\x0a\x20\x20\x20\x20.v-business{font-size:13px;line-height:1.7;min-width:0;color:#333}\x0a\x20\x20\x20\x20.v-business\x20div{overflow-wrap:anywhere}\x0a\x20\x20\x20\x20.v-business\x20b{font-weight:700}.v-business-name{font-size:18px;line-height:1.25;font-weight:800;margin-bottom:2px}\x0a\x20\x20\x20\x20.v-business-en{direction:ltr;text-align:left}\x0a\x20\x20\x20\x20.v-business-ar{direction:rtl;text-align:right}\x0a\x20\x20\x20\x20.v-title{text-align:center;line-height:1.1;direction:rtl;color:var(--v-primary)}\x0a\x20\x20\x20\x20.v-title-en{font-size:21px;direction:ltr;white-space:nowrap}\x0a\x20\x20\x20\x20.v-title-ar{font-size:25px;margin-top:5px;font-weight:700}\x0a\x20\x20\x20\x20.v-title\x20.v-logo{display:block;width:78px;height:58px;object-fit:contain;margin:0\x20auto\x207px}\x0a\x20\x20\x20\x20.v-body{position:relative;padding:9px\x2035px\x200;font-size:18px}\x0a\x20\x20\x20\x20.v-line{min-height:52px;display:flex;align-items:center;gap:10px;direction:rtl;border-bottom:1px\x20dotted\x20#999;white-space:nowrap}\x0a\x20\x20\x20\x20.v-line\x20span{font-size:18px;flex:0\x200\x20auto}\x0a\x20\x20\x20\x20.v-line\x20b{font-weight:400;min-width:0;flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis}\x0a\x20\x20\x20\x20.v-line.v-amount{min-height:52px}\x0a\x20\x20\x20\x20.v-line.v-amount\x20b{border:1px\x20solid\x20#777;height:34px;line-height:32px;padding:0\x209px}\x0a\x20\x20\x20\x20.v-line.v-counterpart{min-height:58px}\x0a\x20\x20\x20\x20.v-signatures{display:flex;justify-content:flex-end;margin:40px\x2045px\x200;direction:rtl;text-align:center}\x0a\x20\x20\x20\x20.v-signatures\x20div{display:flex;flex-direction:column;align-items:center;gap:9px;font-size:17px;min-width:160px}\x0a\x20\x20\x20\x20.v-signatures\x20small{font-size:14px;margin-right:5px;color:#555}\x0a\x20\x20\x20\x20.v-signatures\x20i{display:block;width:140px;border-bottom:1px\x20dotted\x20#777;height:1px}\x0a\x20\x20\x20\x20.v-signature-image{display:block;max-width:130px;max-height:52px;object-fit:contain}\x0a\x20\x20\x20\x20.v-footer{position:absolute;bottom:0;left:0;right:0;height:38px;border-top:1px\x20solid\x20#dedede;background:#fff;display:flex;align-items:center;justify-content:center;direction:rtl;font-size:12px;color:#333}\x0a\x20\x20\x20\x20@media\x20screen{html,body{width:100%;min-height:100%;background:#fff!important}body{display:flex;justify-content:center;align-items:flex-start;padding:12px}.v-sheet{flex:0\x200\x20auto;box-shadow:0\x201px\x206px\x20rgba(0,0,0,.08)}}\x0a\x20\x20\x20\x20@media\x20print{html,body{width:297mm!important;height:210mm!important;min-width:297mm!important;min-height:210mm!important;margin:0!important;padding:0!important;background:#fff!important;overflow:hidden!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{display:flex!important;justify-content:center!important;align-items:center!important}.v-sheet{width:277mm!important;height:187.7mm!important;margin:0!important;border:1px\x20solid\x20#dedede;box-shadow:none!important;transform:none!important}}\x0a\x20\x20</style></head><body>'+_0x16dfd3(_0x532edf, _0x638f3e)+"</body></html>", _0xdfa4ba=_0x190209+'\x20#'+(_0x532edf.number||_0x532edf.id); if(window.NoryxPrint?.["printHtmlDirect"])return window.NoryxPrint["printHtmlDirect"](_0x4395e4, _0xdfa4ba); if("function"==typeof window.Android?.['printHtmlDocument']) {
          const _0x3ab059=window.Android["printHtmlDocument"](_0x4395e4, _0xdfa4ba); return _0x3ab059||window.toast?.("error", "تعذر فتح خدمة الطباعة النظامية"), !!_0x3ab059;
        }
        const _0x530d98=window.open('', "_blank"); _0x530d98?(_0x530d98.document["open"](), _0x530d98.document["write"](_0x4395e4), _0x530d98.document["close"](), setTimeout(()=> {
          try {
            _0x530d98.focus(), _0x530d98.print();
          }
          catch(_0x58e923) {
          }
        }, 250)):window.toast?.('error', "تعذر فتح نافذة الطباعة");
      })(_0x1872e4().vouchers['find'](_0x3ee8ce=>String(_0x3ee8ce.id)===String(_0x2b0de0.dataset['voucherPrint']))); const _0x32271b=_0x232f2a.target["closest"]("[data-voucher-pdf]"); if(_0x32271b)return void(async _0x5f0647=> {
        let _0x143beb=null; try {
          if(!window.html2canvas||!window.jspdf?.['jsPDF'])throw new Error("PDF tools unavailable"); _0x143beb=document.createElement("iframe"), _0x143beb.setAttribute('aria-hidden', "true"), _0x143beb.style["cssText"]="position:fixed;left:-100000px;top:0;width:860px;height:583px;border:0;z-index:-1;pointer-events:none;", document.body["appendChild"](_0x143beb); const _0x4a2b75="<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=860, initial-scale=1\"><style>\n    @page{size:A4 landscape;margin:0}\n    *{box-sizing:border-box}\n    html,body{margin:0;background:#fff!important;font-family:Arial,\"Tahoma\",sans-serif;color:#202020}\n    body{min-width:0}\n    .v-sheet{position:relative;width:860px;height:583px;overflow:hidden;background:#fff;border:1px solid #dedede;direction:rtl}\n    .v-sheet:before,.v-sheet:after{content:\"\";position:absolute;left:0;right:0;height:4px;background:var(--v-primary);z-index:2}.v-sheet:before{top:0}.v-sheet:after{bottom:0;background:#8EF0B2}\n    .v-header{height:150px;padding:20px 28px 14px;display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;gap:14px;border-bottom:1px solid #e5e5e5;direction:ltr}\n    .v-business{font-size:13px;line-height:1.7;min-width:0;color:#333}\n    .v-business div{overflow-wrap:anywhere}\n    .v-business b{font-weight:700}.v-business-name{font-size:18px;line-height:1.25;font-weight:800;margin-bottom:2px}\n    .v-business-en{direction:ltr;text-align:left}\n    .v-business-ar{direction:rtl;text-align:right}\n    .v-title{text-align:center;line-height:1.1;direction:rtl;color:var(--v-primary)}\n    .v-title-en{font-size:21px;direction:ltr;white-space:nowrap}\n    .v-title-ar{font-size:25px;margin-top:5px;font-weight:700}\n    .v-title .v-logo{display:block;width:78px;height:58px;object-fit:contain;margin:0 auto 7px}\n    .v-body{position:relative;padding:9px 35px 0;font-size:18px}\n    .v-line{min-height:52px;display:flex;align-items:center;gap:10px;direction:rtl;border-bottom:1px dotted #999;white-space:nowrap}\n    .v-line span{font-size:18px;flex:0 0 auto}\n    .v-line b{font-weight:400;min-width:0;flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis}\n    .v-line.v-amount{min-height:52px}\n    .v-line.v-amount b{border:1px solid #777;height:34px;line-height:32px;padding:0 9px}\n    .v-line.v-counterpart{min-height:58px}\n    .v-signatures{display:flex;justify-content:flex-end;margin:40px 45px 0;direction:rtl;text-align:center}\n    .v-signatures div{display:flex;flex-direction:column;align-items:center;gap:9px;font-size:17px;min-width:160px}\n    .v-signatures small{font-size:14px;margin-right:5px;color:#555}\n    .v-signatures i{display:block;width:140px;border-bottom:1px dotted #777;height:1px}\n    .v-signature-image{display:block;max-width:130px;max-height:52px;object-fit:contain}\n    .v-footer{position:absolute;bottom:0;left:0;right:0;height:38px;border-top:1px solid #dedede;background:#fff;display:flex;align-items:center;justify-content:center;direction:rtl;font-size:12px;color:#333}\n    @media screen{html,body{width:100%;min-height:100%;background:#fff!important}body{display:flex;justify-content:center;align-items:flex-start;padding:12px}.v-sheet{flex:0 0 auto;box-shadow:0 1px 6px rgba(0,0,0,.08)}}\n    @media print{html,body{width:297mm!important;height:210mm!important;min-width:297mm!important;min-height:210mm!important;margin:0!important;padding:0!important;background:#fff!important;overflow:hidden!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{display:flex!important;justify-content:center!important;align-items:center!important}.v-sheet{width:277mm!important;height:187.7mm!important;margin:0!important;border:1px solid #dedede;box-shadow:none!important;transform:none!important}}\n  </style></head><body>"+_0x16dfd3(_0x5f0647, _0x48eb18())+"</body></html>"; _0x143beb.contentDocument["open"](), _0x143beb.contentDocument["write"](_0x4a2b75), _0x143beb.contentDocument['close'](), await new Promise(_0x35d8f3=>setTimeout(_0x35d8f3, 120)); const _0x3b7eeb=await html2canvas(_0x143beb.contentDocument["querySelector"](".v-sheet"), {
            'scale':2, 'width':860, 'height':583, 'backgroundColor':"#fff", 'useCORS':true, 'logging':false
          }), {
            jsPDF:_0x4b45d9
          }
          =window.jspdf, _0x165f24=new _0x4b45d9({
            'orientation':"landscape", 'unit':'mm', 'format':'a4'
          }); _0x165f24.addImage(_0x3b7eeb.toDataURL("image/png"), "PNG", 10, 11.15, 277, 187.7); const _0x13d5db="سند-"+("receipt"===_0x5f0647.type?"قبض":"صرف")+'-'+(_0x5f0647.number||_0x5f0647.id)+".pdf"; window.IS_ANDROID_APP&&"function"==typeof androidSaveFile?await androidSaveFile(_0x165f24.output("datauristring"), _0x13d5db, "application/pdf"):_0x165f24.save(_0x13d5db), window.toast?.('success', "تم حفظ ملف PDF");
        }
        catch(_0x13ed33) {
          console.error("Voucher PDF failed", _0x13ed33), window.toast?.('error', "تعذر إنشاء ملف PDF");
        }
        finally {
          _0x143beb?.["remove"]();
        }
      })(_0x1872e4().vouchers['find'](_0xf76262=>String(_0xf76262.id)===String(_0x32271b.dataset["voucherPdf"]))); const _0x348ced=_0x232f2a.target['closest']("[data-voucher-png]"); if(_0x348ced)return void(async _0x46ea0d=> {
        let _0x54a8ff=null; try {
          if(!window.html2canvas)throw new Error('html2canvas\x20unavailable'); _0x54a8ff=document.createElement("iframe"), _0x54a8ff.setAttribute("aria-hidden", "true"), _0x54a8ff.style["cssText"]="position:fixed;left:-100000px;top:0;width:860px;height:583px;border:0;z-index:-1;pointer-events:none;", document.body['appendChild'](_0x54a8ff); const _0x139579='<!doctype\x20html><html\x20lang=\x22ar\x22\x20dir=\x22rtl\x22><head><meta\x20charset=\x22utf-8\x22><meta\x20name=\x22viewport\x22\x20content=\x22width=860,\x20initial-scale=1\x22><style>\x0a\x20\x20\x20\x20@page{size:A4\x20landscape;margin:0}\x0a\x20\x20\x20\x20*{box-sizing:border-box}\x0a\x20\x20\x20\x20html,body{margin:0;background:#fff!important;font-family:Arial,\x22Tahoma\x22,sans-serif;color:#202020}\x0a\x20\x20\x20\x20body{min-width:0}\x0a\x20\x20\x20\x20.v-sheet{position:relative;width:860px;height:583px;overflow:hidden;background:#fff;border:1px\x20solid\x20#dedede;direction:rtl}\x0a\x20\x20\x20\x20.v-sheet:before,.v-sheet:after{content:\x22\x22;position:absolute;left:0;right:0;height:4px;background:var(--v-primary);z-index:2}.v-sheet:before{top:0}.v-sheet:after{bottom:0;background:#8EF0B2}\x0a\x20\x20\x20\x20.v-header{height:150px;padding:20px\x2028px\x2014px;display:grid;grid-template-columns:1fr\x201fr\x201fr;align-items:center;gap:14px;border-bottom:1px\x20solid\x20#e5e5e5;direction:ltr}\x0a\x20\x20\x20\x20.v-business{font-size:13px;line-height:1.7;min-width:0;color:#333}\x0a\x20\x20\x20\x20.v-business\x20div{overflow-wrap:anywhere}\x0a\x20\x20\x20\x20.v-business\x20b{font-weight:700}.v-business-name{font-size:18px;line-height:1.25;font-weight:800;margin-bottom:2px}\x0a\x20\x20\x20\x20.v-business-en{direction:ltr;text-align:left}\x0a\x20\x20\x20\x20.v-business-ar{direction:rtl;text-align:right}\x0a\x20\x20\x20\x20.v-title{text-align:center;line-height:1.1;direction:rtl;color:var(--v-primary)}\x0a\x20\x20\x20\x20.v-title-en{font-size:21px;direction:ltr;white-space:nowrap}\x0a\x20\x20\x20\x20.v-title-ar{font-size:25px;margin-top:5px;font-weight:700}\x0a\x20\x20\x20\x20.v-title\x20.v-logo{display:block;width:78px;height:58px;object-fit:contain;margin:0\x20auto\x207px}\x0a\x20\x20\x20\x20.v-body{position:relative;padding:9px\x2035px\x200;font-size:18px}\x0a\x20\x20\x20\x20.v-line{min-height:52px;display:flex;align-items:center;gap:10px;direction:rtl;border-bottom:1px\x20dotted\x20#999;white-space:nowrap}\x0a\x20\x20\x20\x20.v-line\x20span{font-size:18px;flex:0\x200\x20auto}\x0a\x20\x20\x20\x20.v-line\x20b{font-weight:400;min-width:0;flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis}\x0a\x20\x20\x20\x20.v-line.v-amount{min-height:52px}\x0a\x20\x20\x20\x20.v-line.v-amount\x20b{border:1px\x20solid\x20#777;height:34px;line-height:32px;padding:0\x209px}\x0a\x20\x20\x20\x20.v-line.v-counterpart{min-height:58px}\x0a\x20\x20\x20\x20.v-signatures{display:flex;justify-content:flex-end;margin:40px\x2045px\x200;direction:rtl;text-align:center}\x0a\x20\x20\x20\x20.v-signatures\x20div{display:flex;flex-direction:column;align-items:center;gap:9px;font-size:17px;min-width:160px}\x0a\x20\x20\x20\x20.v-signatures\x20small{font-size:14px;margin-right:5px;color:#555}\x0a\x20\x20\x20\x20.v-signatures\x20i{display:block;width:140px;border-bottom:1px\x20dotted\x20#777;height:1px}\x0a\x20\x20\x20\x20.v-signature-image{display:block;max-width:130px;max-height:52px;object-fit:contain}\x0a\x20\x20\x20\x20.v-footer{position:absolute;bottom:0;left:0;right:0;height:38px;border-top:1px\x20solid\x20#dedede;background:#fff;display:flex;align-items:center;justify-content:center;direction:rtl;font-size:12px;color:#333}\x0a\x20\x20\x20\x20@media\x20screen{html,body{width:100%;min-height:100%;background:#fff!important}body{display:flex;justify-content:center;align-items:flex-start;padding:12px}.v-sheet{flex:0\x200\x20auto;box-shadow:0\x201px\x206px\x20rgba(0,0,0,.08)}}\x0a\x20\x20\x20\x20@media\x20print{html,body{width:297mm!important;height:210mm!important;min-width:297mm!important;min-height:210mm!important;margin:0!important;padding:0!important;background:#fff!important;overflow:hidden!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{display:flex!important;justify-content:center!important;align-items:center!important}.v-sheet{width:277mm!important;height:187.7mm!important;margin:0!important;border:1px\x20solid\x20#dedede;box-shadow:none!important;transform:none!important}}\x0a\x20\x20</style></head><body>'+_0x16dfd3(_0x46ea0d, _0x48eb18())+"</body></html>"; _0x54a8ff.contentDocument["open"](), _0x54a8ff.contentDocument["write"](_0x139579), _0x54a8ff.contentDocument["close"](), await new Promise(_0x9b400e=>setTimeout(_0x9b400e, 120)); const _0x3b05e4=(await html2canvas(_0x54a8ff.contentDocument["querySelector"](".v-sheet"), {
            'scale':2, 'width':860, 'height':583, 'backgroundColor':"#fff", 'useCORS':true, 'logging':false
          })).toDataURL("image/png"), _0x23a35e="سند-"+("receipt"===_0x46ea0d.type?"قبض":'صرف')+'-'+(_0x46ea0d.number||_0x46ea0d.id)+".png"; let _0x4bf95e=false; if(window.IS_ANDROID_APP&&"function"==typeof window.androidSaveImageToGallery)_0x4bf95e=window.androidSaveImageToGallery(_0x3b05e4, _0x23a35e); else {
            const _0x187e50=document.createElement('a'); _0x187e50.href=_0x3b05e4, _0x187e50.download=_0x23a35e, document.body['appendChild'](_0x187e50), _0x187e50.click(), _0x187e50.remove(), _0x4bf95e=true;
          }
          if(!_0x4bf95e)throw new Error("gallery save failed"); window.toast?.('success', "تم حفظ صورة السند في المعرض");
        }
        catch(_0x108010) {
          console.error("Voucher PNG failed", _0x108010), window.toast?.('error', "تعذر حفظ صورة السند");
        }
        finally {
          _0x54a8ff?.["remove"]();
        }
      })(_0x1872e4().vouchers["find"](_0x20e235=>String(_0x20e235.id)===String(_0x348ced.dataset["voucherPng"]))); const _0x5ca8fc=_0x232f2a.target["closest"]("[data-voucher-edit]"); if(_0x5ca8fc) {
        const _0x3ae973=_0x1872e4().vouchers['find'](_0x2836a6=>String(_0x2836a6.id)===String(_0x5ca8fc.dataset["voucherEdit"])); return void(_0x3ae973&&_0x25d406('vouchers', _0x3ae973.type, _0x3ae973));
      }
      const _0x3be706=_0x232f2a.target["closest"]("[data-voucher-delete]"); if(_0x3be706)return void _0x274b55("vouchers", _0x3be706.dataset["voucherDelete"]); const _0x5cdc90=_0x232f2a.target['closest']("[data-company-edit]"); if(_0x5cdc90) {
        const _0x448003=_0x1872e4().companyMovements["find"](_0x310cc0=>String(_0x310cc0.id)===String(_0x5cdc90.dataset["companyEdit"])); return void(_0x448003&&_0x25d406('companyMovements', _0x448003.type, _0x448003));
      }
      const _0x4d0d56=_0x232f2a.target["closest"]("[data-company-delete-legacy]"); _0x4d0d56&&_0x1dce71(_0x4d0d56.dataset['companyDeleteType']||'companyMovements', _0x4d0d56.dataset["companyDeleteLegacy"]);
    }), window.addEventListener('debtix:remote-update', _0x5b1b5c), window.addEventListener("diouni:remote-update", _0x5b1b5c), window.addEventListener("pageshow", _0x5b1b5c), _0x5b1b5c());
  });
})());
