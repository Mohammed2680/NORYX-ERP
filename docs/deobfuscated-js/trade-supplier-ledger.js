((()=> {
  'use strict'; const _0x7c9535=['suppliers', "purchases", 'invoices', "vouchers", "returns", "movements", 'companyMovements'], _0xab68f8=_0x23074c=>String(_0x23074c??'').replace(/[&<>"']/g, _0x2799f3=>({
    '&':'&amp;', '<':"&lt;", '>':"&gt;", '\x22':"&quot;", '\x27':"&#39;"
  }
  [_0x2799f3])), _0x3a4772=()=>window.Android&&"function"==typeof Android.getTradeRecords&&"function"==typeof Android.replaceTradeRecords, _0x1af728=_0x1907e2=>"debtix_trade_v1_"+_0x1907e2+'_'+btoa(unescape(encodeURIComponent(String((window.Auth?.["currentUser"]?.()|| {
  }).email||"anonymous").toLowerCase()))).replace(/=+$/g, ''), _0x5e629e=()=> {
    try {
      return _0x3a4772()?JSON.parse(Android.getTradeRecords()||'[]'):_0x7c9535.flatMap(_0x2aa051=>JSON.parse(localStorage.getItem(_0x1af728(_0x2aa051))||'[]').map(_0x56d5ae=>({
        'entityType':_0x2aa051, 'recordId':String(_0x56d5ae.id), 'payload':_0x56d5ae, 'deletedAt':_0x56d5ae.deletedAt||null
      })));
    }
    catch(_0x1dc975) {
      return console.error('Supplier\x20statement\x20read\x20failed', _0x1dc975), [];
    }
  }, _0x3db927=_0x51e108=>_0x5e629e().filter(_0x2c349e=>_0x2c349e.entityType===_0x51e108&&!_0x2c349e.deletedAt&&!_0x2c349e.payload?.["deletedAt"]).map(_0x130c21=>({
    ..._0x130c21.payload|| {
    }, 'id':String(_0x130c21.recordId||_0x130c21.payload?.['id']||'')
  })), _0x10f40d=_0x241164=>null!=_0x241164&&''!==_0x241164&&Number.isFinite(Number(_0x241164)), _0x498b86=_0x3f20b5=>Number(_0x3f20b5||0), _0x3fb234=_0x21719c=>String(_0x21719c?.['currencyCode']||"UNSPECIFIED").trim()||"UNSPECIFIED", _0x586af5=(_0x3654ad, _0x20ab6b)=> {
    if(!_0x10f40d(_0x3654ad))return''; try {
      if("function"==typeof window.formatCurrencyAmount)return window.formatCurrencyAmount(Number(_0x3654ad), _0x20ab6b||"UNSPECIFIED");
    }
    catch(_0x42001b) {
    }
    const _0x38d681="function"==typeof window.fmtMoneyLabel?window.fmtMoneyLabel(Number(_0x3654ad)):Number(_0x3654ad).toLocaleString("en-US", {
      'maximumFractionDigits':2
    }); let _0x54f78f=_0x20ab6b||"UNSPECIFIED"; try {
      "UNSPECIFIED"!==_0x54f78f&&"function"==typeof window.getCurrencyMeta&&(_0x54f78f=window.getCurrencyMeta(_0x54f78f)?.['nameAr']||_0x54f78f);
    }
    catch(_0x386317) {
    }
    return _0x38d681+'\x20'+("UNSPECIFIED"===_0x54f78f?"العملة غير محددة":_0x54f78f);
  }, _0x24e759=_0x3caa9e=> {
    if(!_0x3caa9e)return''; try {
      if("function"==typeof window.formatSystemDate)return window.formatSystemDate(_0x3caa9e);
    }
    catch(_0x213200) {
    }
    try {
      if("function"==typeof window.toWesternDigits)return window.toWesternDigits(_0x3caa9e);
    }
    catch(_0x1cca4a) {
    }
    return _0x3caa9e;
  }, _0x2fb7f5=_0x233dba=> {
    if(!_0x233dba.originalId)return''; const _0x2e26e2=(_0x2a0d3f=> {
      const _0x500246=String(_0x2a0d3f.originalSourceType||("sale"===_0x2a0d3f.returnKind?"sales":'purchases')); return _0x3db927(_0x500246).find(_0x1f5383=>String(_0x1f5383.id)===String(_0x2a0d3f.originalId||''))||null;
    })(_0x233dba), _0x50b4d0=_0x2e26e2?.['customerInvoiceNumber']||_0x2e26e2?.['invoiceNumber']||_0x2e26e2?.["number"]; return _0x50b4d0?"العملية الأصلية #"+_0xab68f8(_0x50b4d0):"معرّف العملية الأصلية "+_0xab68f8(_0x233dba.originalId);
  }, _0x5e43c7=(_0x3f3842, _0xc26039, _0x5b398b=()=>true)=> {
    const _0x2b40cb=new Map(); return _0x3f3842.forEach(_0x1dfed7=> {
      if(!_0x5b398b(_0x1dfed7))return; const _0x5ebfb0=_0xc26039(_0x1dfed7); if(!_0x10f40d(_0x5ebfb0))return; const _0x24b08d=_0x3fb234(_0x1dfed7); _0x2b40cb["set"](_0x24b08d, (_0x2b40cb['get'](_0x24b08d)||0)+Number(_0x5ebfb0));
    }), [..._0x2b40cb.entries()];
  }, _0x41497a=_0x513d6a=> {
    const _0x91a271=String(_0x513d6a), _0x1b8bbc=_0x3db927("purchases"), _0x2e0b1b=_0x3db927("invoices"), _0x1fc53a=(_0x59b18e, _0x1a1bb0)=> {
      const _0x1b352e=("invoices"===_0x59b18e?_0x2e0b1b:_0x1b8bbc).find(_0x321a3b=>String(_0x321a3b.id)===String(_0x1a1bb0)); return Boolean(_0x1b352e&&String(_0x1b352e.supplierId||'')===_0x91a271);
    }, _0x3b91fb=[]; return _0x1b8bbc.filter(_0x3b8de9=>String(_0x3b8de9.supplierId||'')===_0x91a271).forEach(_0x2ecfe4=>_0x3b91fb.push({
      'kind':"purchase", 'id':_0x2ecfe4.id
    })), _0x2e0b1b.filter(_0x1bbee3=>("supplier"===_0x1bbee3.type||!_0x1bbee3.type)&&String(_0x1bbee3.supplierId||'')===_0x91a271).forEach(_0x12c594=>_0x3b91fb.push({
      'kind':"invoice", 'id':_0x12c594.id
    })), _0x3db927("vouchers").filter(_0x388cb6=>String(_0x388cb6.supplierId||'')===_0x91a271).forEach(_0x2fb414=>_0x3b91fb.push({
      'kind':"voucher", 'id':_0x2fb414.id
    })), _0x3db927("companyMovements").filter(_0x863943=>String(_0x863943.supplierId||'')===_0x91a271).forEach(_0x48e4a0=>_0x3b91fb.push({
      'kind':"company movement", 'id':_0x48e4a0.id
    })), _0x3db927('movements').filter(_0x2b0f09=>String(_0x2b0f09.supplierId||'')===_0x91a271).forEach(_0x1508d5=>_0x3b91fb.push({
      'kind':"stock movement", 'id':_0x1508d5.id
    })), _0x3db927("returns").filter(_0x4c1ec6=>"purchase"===_0x4c1ec6.returnKind&&(String(_0x4c1ec6.supplierId||'')===_0x91a271||"invoices"===_0x4c1ec6.originalSourceType&&_0x1fc53a("invoices", _0x4c1ec6.originalId)||(!_0x4c1ec6.originalSourceType||"purchases"===_0x4c1ec6.originalSourceType)&&_0x1fc53a("purchases", _0x4c1ec6.originalId))).forEach(_0x305241=>_0x3b91fb.push({
      'kind':'return', 'id':_0x305241.id
    })), _0x3b91fb;
  }, _0x4a6ca2=_0x132d85=>_0x3db927("suppliers").find(_0x1e4c9f=>String(_0x1e4c9f.id)===String(_0x132d85))||null, _0x1f9ecd=_0x7b1d46=> {
    const _0x3e5162=_0x4a6ca2(_0x7b1d46); if(!_0x3e5162)return void window.toast?.("error", "تعذر العثور على المورد المرتبط"); const _0x3d6f42=[..._0x3db927("purchases").filter(_0x1922e0=>String(_0x1922e0.supplierId||'')===String(_0x7b1d46)), ..._0x3db927('invoices').filter(_0x483911=>("supplier"===_0x483911.type||!_0x483911.type)&&String(_0x483911.supplierId||'')===String(_0x7b1d46))], _0x4f1c88=_0x3db927("vouchers").filter(_0x7fbaf1=>String(_0x7fbaf1.supplierId||'')===String(_0x7b1d46)), _0x130376=_0x3db927('returns').filter(_0x28fc60=>"purchase"===_0x28fc60.returnKind&&_0x41497a(_0x7b1d46).some(_0x4070c8=>"return"===_0x4070c8.kind&&_0x4070c8.id===_0x28fc60.id)), _0xa7cd23=_0x5e43c7(_0x3d6f42, _0x23390a=>_0x23390a.total), _0x29a77e=_0x5e43c7(_0x3d6f42, _0x2873d5=>_0x2873d5.paid), _0x5b06fb=_0x5e43c7(_0x3d6f42, _0x3cb934=>_0x498b86(_0x3cb934.total)-_0x498b86(_0x3cb934.paid), _0x2d9981=>_0x10f40d(_0x2d9981.total)&&_0x10f40d(_0x2d9981.paid)), _0x507971=_0x5e43c7(_0x4f1c88, _0x1bc8af=>_0x1bc8af.amount, _0x5688a4=>'payment'===_0x5688a4.type), _0x4d2f48=_0x5e43c7(_0x4f1c88, _0x2ad5c0=>_0x2ad5c0.amount, _0x31eedd=>"receipt"===_0x31eedd.type), _0x2d3a76=_0x5e43c7(_0x130376, _0x5c797c=>_0x5c797c.amount), _0x2ffc94=(_0x51209d=> {
      const _0x598e79=String(_0x51209d); return[..._0x3db927("purchases").filter(_0x7d7ed8=>String(_0x7d7ed8.supplierId||'')===_0x598e79).map(_0x37b010=>({
        'id':_0x37b010.id, 'kind':"purchase", 'title':'شراء\x20من\x20مورد', 'amount':_0x37b010.total, 'code':_0x3fb234(_0x37b010), 'date':_0x37b010.date, 'details':[_0x37b010.productName||_0x37b010.product, _0x10f40d(_0x37b010.qty)?"الكمية "+window.formatDisplayNumber(_0x37b010.qty)+(_0x37b010.unit?'\x20'+_0x37b010.unit:''):'', _0x10f40d(_0x37b010.unitCost)?"سعر الوحدة "+_0x586af5(_0x37b010.unitCost, _0x3fb234(_0x37b010)):'', _0x10f40d(_0x37b010.paid)?"المدفوع المسجل "+_0x586af5(_0x37b010.paid, _0x3fb234(_0x37b010)):'', _0x10f40d(_0x37b010.remaining)?"المتبقي المسجل "+_0x586af5(_0x37b010.remaining, _0x3fb234(_0x37b010)):_0x10f40d(_0x37b010.total)&&_0x10f40d(_0x37b010.paid)?"المتبقي "+_0x586af5(Math.max(0, _0x498b86(_0x37b010.total)-_0x498b86(_0x37b010.paid)), _0x3fb234(_0x37b010)):''].filter(Boolean), 'reference':_0x37b010.number?"رقم العملية "+_0x37b010.number:''
      })), ..._0x3db927("invoices").filter(_0x44f071=>("supplier"===_0x44f071.type||!_0x44f071.type)&&String(_0x44f071.supplierId||'')===_0x598e79).map(_0x47162c=>({
        'id':_0x47162c.id, 'kind':'invoice', 'title':"فاتورة مورد", 'amount':_0x47162c.total, 'code':_0x3fb234(_0x47162c), 'date':_0x47162c.date, 'details':[_0x47162c.productName||_0x47162c.product, _0x10f40d(_0x47162c.qty)?"الكمية "+window.formatDisplayNumber(_0x47162c.qty)+(_0x47162c.unit?'\x20'+_0x47162c.unit:''):'', _0x10f40d(_0x47162c.unitCost)?"سعر الوحدة "+_0x586af5(_0x47162c.unitCost, _0x3fb234(_0x47162c)):'', _0x10f40d(_0x47162c.paid)?"المدفوع المسجل "+_0x586af5(_0x47162c.paid, _0x3fb234(_0x47162c)):'', _0x10f40d(_0x47162c.remaining)?"المتبقي المسجل "+_0x586af5(_0x47162c.remaining, _0x3fb234(_0x47162c)):_0x10f40d(_0x47162c.total)&&_0x10f40d(_0x47162c.paid)?"المتبقي "+_0x586af5(Math.max(0, _0x498b86(_0x47162c.total)-_0x498b86(_0x47162c.paid)), _0x3fb234(_0x47162c)):''].filter(Boolean), 'reference':_0x47162c.number?'رقم\x20الفاتورة\x20'+_0x47162c.number:''
      })), ..._0x3db927("vouchers").filter(_0x468951=>String(_0x468951.supplierId||'')===_0x598e79).map(_0x153bdf=>({
        'id':_0x153bdf.id, 'kind':"voucher", 'voucherType':_0x153bdf.type, 'title':"receipt"===_0x153bdf.type?"سند قبض مرتبط بالمورد":"سند صرف للمورد", 'amount':_0x153bdf.amount, 'code':_0x3fb234(_0x153bdf), 'date':_0x153bdf.date, 'details':[_0x153bdf.party, _0x153bdf.account, _0x153bdf.paymentMethod, _0x153bdf.note].filter(Boolean), 'reference':_0x153bdf.number?"رقم السند "+_0x153bdf.number:''
      })), ..._0x3db927("returns").filter(_0x12a54f=>"purchase"===_0x12a54f.returnKind&&_0x41497a(_0x598e79).some(_0x5e32a7=>"return"===_0x5e32a7.kind&&_0x5e32a7.id===_0x12a54f.id)).map(_0xbd69fb=>({
        'id':_0xbd69fb.id, 'kind':'return', 'title':"مرتجع مشتريات", 'amount':_0xbd69fb.amount, 'code':_0x3fb234(_0xbd69fb), 'date':_0xbd69fb.date, 'details':[_0xbd69fb.productName, _0x10f40d(_0xbd69fb.qty)?"الكمية "+window.formatDisplayNumber(_0xbd69fb.qty)+(_0xbd69fb.unit?'\x20'+_0xbd69fb.unit:''):'', _0xbd69fb.note].filter(Boolean), 'reference':_0x2fb7f5(_0xbd69fb)
      }))].sort((_0x27afae, _0x85ae4d)=>String(_0x85ae4d.date||'').localeCompare(String(_0x27afae.date||'')));
    })(_0x7b1d46), _0x4de205=((()=> {
      let _0x3d14c9=document.getElementById("supplierStatementModal"); return _0x3d14c9||(_0x3d14c9=document.createElement("div"), _0x3d14c9.id="supplierStatementModal", _0x3d14c9.className="supplier-statement-backdrop", _0x3d14c9.hidden=true, _0x3d14c9.setAttribute("role", "dialog"), _0x3d14c9.setAttribute("aria-modal", "true"), _0x3d14c9.setAttribute("aria-label", "كشف حساب المورد"), _0x3d14c9.innerHTML="<section class=\"supplier-statement-card\"><button type=\"button\" class=\"supplier-statement-close\" data-supplier-statement-close aria-label=\"إغلاق\">×</button><div data-supplier-statement-content></div></section>", document.body["appendChild"](_0x3d14c9), _0x3d14c9.addEventListener("click", _0xc4d489=> {
        (_0xc4d489.target===_0x3d14c9||_0xc4d489.target["closest"]("[data-supplier-statement-close]"))&&(_0x3d14c9.hidden=true);
      }), _0x3d14c9);
    })()), _0x41c09b=_0x4de205.querySelector('[data-supplier-statement-content]'), _0x207daf=(_0x372a0d, _0x4c43f0, _0x215716='')=>_0x4c43f0.length?"<article class=\"trade-card "+_0x215716+"\"><div class=\"label\">"+_0xab68f8(_0x372a0d)+"</div><div class=\"value supplier-statement-values\">"+(_0x1204ab=>_0x1204ab.map(([_0x4e945a, _0x10dea3])=>"<span>"+_0xab68f8(_0x586af5(_0x10dea3, _0x4e945a))+"</span>").join('')||'')(_0x4c43f0)+"</div></article>":'', _0x4cc1be=_0x2ffc94.length?_0x2ffc94.map(_0x46bc2a=> {
      const _0x449710=[_0x46bc2a.reference, _0x46bc2a.date?"التاريخ "+_0x24e759(_0x46bc2a.date):'', ..._0x46bc2a.details].filter(Boolean).map(_0xab68f8).join(" · "); return "<article class=\"trade-row supplier-statement-row\"><div class=\"sale-operation-content\"><div class=\"sale-operation-heading\"><div><h3>"+(null==_0x46bc2a.amount||''===_0x46bc2a.amount?_0xab68f8(_0x46bc2a.title):_0xab68f8(_0x46bc2a.title)+'\x20·\x20<bdi>'+_0xab68f8(_0x586af5(_0x46bc2a.amount, _0x46bc2a.code))+"</bdi>")+"</h3>"+(_0x449710?"<small>"+_0x449710+"</small>":'')+"</div><span class=\"sale-operation-badge "+("return"===_0x46bc2a.kind?'trade-badge-return':"voucher"===_0x46bc2a.kind&&"payment"===_0x46bc2a.voucherType?"trade-badge-expense":"voucher"===_0x46bc2a.kind&&"receipt"===_0x46bc2a.voucherType?"trade-badge-income":'')+'\x22>'+("voucher"===_0x46bc2a.kind?"سند مستقل":"return"===_0x46bc2a.kind?"مرتجع مستقل":'عملية\x20شراء')+'</span></div></div></article>';
    }).join(''):"<div class=\"trade-empty\">لا توجد عمليات مرتبطة بهذا المورد</div>"; _0x41c09b.innerHTML="<header class=\"supplier-statement-header\"><h2>كشف حساب المورد</h2><strong>"+_0xab68f8(_0x3e5162.name||'')+"</strong>"+(_0x3e5162.phone?"<small dir=\"ltr\">"+_0xab68f8(_0x3e5162.phone)+'</small>':'')+'</header><div\x20class=\x22trade-cards\x20supplier-statement-summary\x22>'+_0x207daf('إجمالي\x20المشتريات', _0xa7cd23, 'amber')+_0x207daf('المدفوع\x20المسجل\x20في\x20المشتريات', _0x29a77e, "green")+_0x207daf("المتبقي من المشتريات", _0x5b06fb, "red")+_0x207daf("سندات الصرف المرتبطة — مستقلة", _0x507971, "red")+_0x207daf("سندات القبض المرتبطة — مستقلة", _0x4d2f48, "green")+_0x207daf("مرتجعات المشتريات — مستقلة", _0x2d3a76, "amber")+"</div><div class=\"trade-list supplier-statement-list\">"+_0x4cc1be+"</div>", _0x4de205.hidden=false;
  }, _0x2f7c90=async _0x23e4ab=> {
    if(!_0x4a6ca2(_0x23e4ab))return void window.toast?.("error", 'لم\x20يتم\x20العثور\x20على\x20المورد'); const _0x598cc4=_0x41497a(_0x23e4ab); if(_0x598cc4.length)return void window.toast?.("error", "لا يمكن حذف المورد لوجود "+_0x598cc4.length+" عملية مرتبطة؛ احتفظ بالسجل لسلامة كشف الحساب"); const _0x56b7d7="سيتم إخفاء المورد من القائمة. هل تريد المتابعة؟"; let _0xd8f469=false; try {
      _0xd8f469='function'==typeof window.confirmDialog?await window.confirmDialog('تأكيد\x20حذف\x20المورد', _0x56b7d7, "حذف المورد"):window.confirm(_0x56b7d7);
    }
    catch(_0x1aa891) {
      _0xd8f469=false;
    }
    if(_0xd8f469)try {
      if(!(_0x1c383d=> {
        const _0x102259=String(_0x1c383d), _0x2dc8de=Date.now(); if(_0x3a4772()) {
          const _0x4e7386=_0x5e629e().find(_0x4e6216=>"suppliers"===_0x4e6216.entityType&&String(_0x4e6216.recordId||_0x4e6216.payload?.['id']||'')===_0x102259&&!_0x4e6216.deletedAt&&!_0x4e6216.payload?.["deletedAt"]); return!!_0x4e7386&&(_0x4e7386.deletedAt=_0x2dc8de, _0x4e7386.modifiedAt=_0x2dc8de, _0x4e7386.payload= {
            ..._0x4e7386.payload|| {
            }, 'deletedAt':_0x2dc8de, 'modifiedAt':_0x2dc8de
          }, true===Android.replaceTradeRecords(JSON.stringify([_0x4e7386])));
        }
        const _0x1e205e=JSON.parse(localStorage.getItem(_0x1af728("suppliers"))||'[]'), _0x1cba05=_0x1e205e.find(_0x40c499=>String(_0x40c499.id)===_0x102259&&!_0x40c499.deletedAt); return!!_0x1cba05&&(_0x1cba05.deletedAt=_0x2dc8de, _0x1cba05.modifiedAt=_0x2dc8de, localStorage.setItem(_0x1af728('suppliers'), JSON.stringify(_0x1e205e)), window.Sync?.["requestPush"]?.(250), true);
      })(_0x23e4ab))throw new Error('supplier\x20delete\x20rejected'); window.refreshCurrentPageData?.(), window.toast?.("success", "تم حذف المورد");
    }
    catch(_0x3df1fc) {
      console.error("Supplier deletion failed", _0x3df1fc), window.toast?.("error", 'تعذر\x20حذف\x20المورد');
    }
  }; document.addEventListener("click", _0x34e826=> {
    const _0x41b6ac=_0x34e826.target['closest']("[data-supplier-statement]"), _0x4b6849=_0x34e826.target["closest"]("[data-del-s]"); if(_0x41b6ac)return _0x34e826.preventDefault(), _0x34e826.stopImmediatePropagation(), void _0x1f9ecd(_0x41b6ac.dataset["supplierStatement"]); _0x4b6849&&(_0x34e826.preventDefault(), _0x34e826.stopImmediatePropagation(), _0x2f7c90(_0x4b6849.dataset["delS"]));
  }, true);
})());
