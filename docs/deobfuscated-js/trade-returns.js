((()=> {
  'use strict'; const _0x23fc14=document, _0x554dc3=()=> {
    const _0x1578eb=new Date(); return _0x1578eb.getFullYear()+'-'+String(_0x1578eb.getMonth()+1).padStart(2, '0')+'-'+String(_0x1578eb.getDate()).padStart(2, '0');
  }, _0x55d70b=()=>"tr_return_"+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2, 9), _0x32754c=_0x42931d=>String(_0x42931d??'').replace(/[&<>"']/g, _0x45d617=>({
    '&':"&amp;", '<':"&lt;", '>':'&gt;', '\x22':'&quot;', '\x27':'&#39;'
  }
  [_0x45d617])), _0x186e5b=_0x5b2922=> {
    const _0x2beac0=String(_0x5b2922??'0').replace(/[٠-٩]/g, _0x1864b0=>String("٠١٢٣٤٥٦٧٨٩"['indexOf'](_0x1864b0))).replace(/[۰-۹]/g, _0x389afb=>String('۰۱۲۳۴۵۶۷۸۹'["indexOf"](_0x389afb))).replace(/٫/g, '.').replace(/[٬,]/g, '').trim(), _0xd1014a="function"==typeof parseUserAmount?parseUserAmount(_0x2beac0):_0x2beac0, _0x400990=Number(_0xd1014a); return Number.isFinite(_0x400990)?_0x400990:0;
  }, _0x24c963=_0x51acc2=> {
    const _0x4c7cec=Number(_0x51acc2)||0; try {
      if('function'==typeof window.formatDisplayNumber)return window.formatDisplayNumber(_0x4c7cec, 6);
    }
    catch(_0x4cb41f) {
    }
    return new Intl.NumberFormat("en-US", {
      'maximumFractionDigits':6
    }).format(_0x4c7cec);
  }, _0x38ec0e=_0x47b1d0=> {
    try {
      if('function'==typeof window.formatSystemDate)return window.formatSystemDate(_0x47b1d0);
    }
    catch(_0xa5352d) {
    }
    return "function"==typeof window.toWesternDigits?window.toWesternDigits(_0x47b1d0):String(_0x47b1d0??'').replace(/[٠-٩]/g, _0x2edfbe=>String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0x2edfbe))).replace(/[۰-۹]/g, _0x4d3ebb=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0x4d3ebb)));
  }, _0x4c618c=()=>window.Android&&"function"==typeof Android.getTradeRecords&&"function"==typeof Android.replaceTradeRecords, _0x238ce2=_0x5d0e51=>"debtix_trade_v1_"+_0x5d0e51+'_'+btoa(unescape(encodeURIComponent(String((window.Auth?.["currentUser"]?.()|| {
  }).email||'anonymous').toLowerCase()))).replace(/=+$/g, ''), _0x2439b9=()=> {
    try {
      return _0x4c618c()?JSON.parse(window.Android['getTradeRecords']()||'[]'):["sales", "purchases", "invoices", "returns", "movements", "companyMovements"].flatMap(_0x4037fe=>JSON.parse(localStorage.getItem(_0x238ce2(_0x4037fe))||'[]').map(_0x2a2ebf=>({
        'entityType':_0x4037fe, 'recordId':String(_0x2a2ebf.id), 'payload':_0x2a2ebf, 'deletedAt':_0x2a2ebf.deletedAt||null
      })));
    }
    catch(_0x1127a8) {
      return[];
    }
  }, _0x220213=_0x2ba15=>_0x4c618c()?!((()=> {
    try {
      return!(!window.Android||'function'!=typeof Android.isCloudRestoreInProgress||true!==Android.isCloudRestoreInProgress()||(window.toast?.("info", "جارٍ استعادة بيانات التجارة من السحابة، انتظر لحظات ثم أعد المحاولة"), 0));
    }
    catch(_0x4e9bc0) {
      return false;
    }
  })())&&true===window.Android["replaceTradeRecords"](JSON.stringify(_0x2ba15)):(['sales', "purchases", 'invoices', "returns", "movements", "companyMovements"].forEach(_0x146dd7=>localStorage.setItem(_0x238ce2(_0x146dd7), JSON.stringify(_0x2ba15.filter(_0xa4c24a=>_0xa4c24a.entityType===_0x146dd7).map(_0x5816e8=>_0x5816e8.payload|| {
  })))), window.Sync?.["requestPush"]?.(250), true), _0x5f389e=_0x2c4a57=>_0x2439b9().filter(_0x453e85=>_0x453e85.entityType===_0x2c4a57&&!_0x453e85.deletedAt&&!_0x453e85.payload?.["deletedAt"]).map(_0x1210b7=>({
    ..._0x1210b7.payload|| {
    }, 'id':String(_0x1210b7.recordId||_0x1210b7.payload?.['id']||'')
  })), _0x2355e1=()=>_0x5f389e("products"), _0x3aeca4=()=>_0x5f389e("movements"), _0x3a0d84=(_0x4168ed, _0x59195a, _0x31fccb, _0x40fdf8, _0x3f6af1='', _0x3622fa='')=> {
    const _0x3aa5c8=_0x5f389e("returns").filter(_0x590050=>(!_0x3622fa||String(_0x590050.id)!==String(_0x3622fa))&&(!(_0x590050.returnKind!==_0x4168ed||String(_0x590050.originalId)!==String(_0x59195a)||_0x590050.originalSourceType&&_0x590050.originalSourceType!==_0x40fdf8)&&("sale"!==_0x4168ed||!_0x3f6af1||(String(_0x590050.originalItemId||_0x590050.saleItemId||'')===String(_0x3f6af1)||!_0x590050.originalItemId&&!_0x590050.saleItemId&&String(_0x3f6af1).startsWith("legacy:"))))).reduce((_0x4d20c6, _0x4d4bba)=>_0x4d20c6+Math.max(0, _0x186e5b(_0x4d4bba.qty)), 0); return Math.max(0, _0x186e5b(_0x31fccb)-_0x3aa5c8);
  }, _0xf4871d=_0x1d6762=>'sale'===_0x1d6762?_0x5f389e("sales").flatMap(_0x4a4eca=>(window.NoryxSalesModel?.["itemsForSale"]?.(_0x4a4eca, _0x2355e1())||[]).map(_0x2fcc8e=>({
    ..._0x4a4eca, ..._0x2fcc8e, 'sourceType':"sales", 'saleInvoice':_0x4a4eca, 'saleItemId':_0x2fcc8e.itemId, 'itemId':_0x2fcc8e.itemId
  }))):[..._0x5f389e("purchases").map(_0x3048a3=>({
    ..._0x3048a3, 'sourceType':"purchases"
  })), ..._0x5f389e("invoices").filter(_0x390706=>"supplier"===_0x390706.type||!_0x390706.type).map(_0x1a08eb=>({
    ..._0x1a08eb, 'sourceType':"invoices"
  }))], _0x19a75e=_0x18225c=>"sale"===_0x18225c?"مرتجع مبيعات":'مرتجع\x20مشتريات', _0x30686e=_0x2e5f44=>(_0x2e5f44.originalSourceType||("sale"===_0x2e5f44.returnKind?"sales":"purchases"))+':'+(_0x2e5f44.originalId||'')+('sale'===_0x2e5f44.returnKind?':'+(_0x2e5f44.originalItemId||_0x2e5f44.saleItemId||''):''), _0x253c93=(_0x721d3d, _0x5b33fa='')=>_0xf4871d(_0x721d3d).filter(_0x94a649=>_0x3a0d84(_0x721d3d, _0x94a649.id, _0x94a649.qty, _0x94a649.sourceType, _0x94a649.itemId||_0x94a649.saleItemId, _0x5b33fa)>0).map(_0x4420e5=> {
    const _0x14e80c="sale"===_0x721d3d?_0x4420e5.customer||'بيع\x20مباشر':_0x4420e5.supplierName||'شراء\x20مباشر', _0x3184db=_0x4420e5.productName||_0x4420e5.product||_0x4420e5.productId||'', _0x17a29b="sale"===_0x721d3d?':'+(_0x4420e5.itemId||_0x4420e5.saleItemId):'', _0x566702=_0x4420e5.sourceType+':'+_0x4420e5.id+_0x17a29b, _0x49750a=_0x3a0d84(_0x721d3d, _0x4420e5.id, _0x4420e5.qty, _0x4420e5.sourceType, _0x4420e5.itemId||_0x4420e5.saleItemId, _0x5b33fa); return'<option\x20value=\x22'+_0x32754c(_0x566702)+'\x22>'+_0x32754c(_0x14e80c)+" · "+_0x32754c(_0x3184db)+" · "+_0x32754c(_0x38ec0e(_0x4420e5.date))+" · متاح "+_0x24c963(_0x49750a)+'\x20'+_0x32754c(_0x4420e5.unit||"وحدة")+"</option>";
  }).join(''), _0x134532=(_0x4ba26a, _0x2dabc5)=> {
    const {
      sourceType:_0x4e0a98, id:_0x3016ad, itemId:_0x48b1fa
    }
    =(_0x50022a=> {
      const _0x7fceea=String(_0x50022a||''), _0x8032fb=_0x7fceea.indexOf(':'); if(_0x8032fb<0)return {
        'sourceType':"purchases", 'id':_0x7fceea, 'itemId':''
      }; const _0x3cf360=_0x7fceea.indexOf(':', _0x8032fb+1); return _0x3cf360<0? {
        'sourceType':_0x7fceea.slice(0, _0x8032fb), 'id':_0x7fceea.slice(_0x8032fb+1), 'itemId':''
      }
      : {
        'sourceType':_0x7fceea.slice(0, _0x8032fb), 'id':_0x7fceea.slice(_0x8032fb+1, _0x3cf360), 'itemId':_0x7fceea.slice(_0x3cf360+1)
      };
    })(_0x2dabc5); return _0xf4871d(_0x4ba26a).find(_0x5e4c0b=>String(_0x5e4c0b.id)===_0x3016ad&&_0x5e4c0b.sourceType===_0x4e0a98&&("sale"!==_0x4ba26a||String(_0x5e4c0b.itemId||_0x5e4c0b.saleItemId)===_0x48b1fa))||null;
  }, _0x382c5f=_0x59239b=>null!=_0x59239b&&''!==_0x59239b&&Number.isFinite(Number(_0x59239b)), _0x3b4237=(_0x10c1ea, _0x45bcfb)=> {
    const _0x366ddc=String(_0x45bcfb||"UNSPECIFIED").trim()||'UNSPECIFIED'; try {
      if("function"==typeof window.formatCurrencyAmount&&"UNSPECIFIED"!==_0x366ddc)return window.formatCurrencyAmount(Number(_0x10c1ea)||0, _0x366ddc);
    }
    catch(_0x2e0bfb) {
    }
    const _0x188686="function"==typeof window.fmtMoneyLabel?window.fmtMoneyLabel(Number(_0x10c1ea)||0):(Number(_0x10c1ea)||0).toLocaleString('en-US', {
      'maximumFractionDigits':2
    }); if("UNSPECIFIED"===_0x366ddc)return _0x188686+" (العملة غير محددة)"; let _0x57d928=_0x366ddc; try {
      _0x57d928=window.getCurrencyMeta?.(_0x366ddc)?.["nameAr"]||_0x366ddc;
    }
    catch(_0x252180) {
    }
    return _0x188686+'\x20'+_0x57d928;
  }, _0x4e2cd8=(_0x49b4e6, _0x404de7)=> {
    const _0x229595=new Map(); return _0x49b4e6.forEach(_0x4acd1e=> {
      const _0x56c58e=_0x404de7(_0x4acd1e); if(!_0x382c5f(_0x56c58e))return; const _0x2a2a89=String(_0x4acd1e.currencyCode||"UNSPECIFIED").trim()||"UNSPECIFIED"; _0x229595["set"](_0x2a2a89, (_0x229595['get'](_0x2a2a89)||0)+Number(_0x56c58e));
    }), [..._0x229595.entries()].map(([_0x241b0e, _0x1f0616])=>"<span><bdi>"+_0x32754c(_0x3b4237(_0x1f0616, _0x241b0e))+"</bdi></span>").join('')||'';
  }, _0x3276d1=_0x5092cb=> {
    if(!_0x5092cb.originalId)return''; const _0x5442d4="sale"===_0x5092cb.returnKind?"sale":"purchase", _0x3fd9ba=_0xf4871d(_0x5442d4).find(_0x5de18f=>String(_0x5de18f.id)===String(_0x5092cb.originalId)&&_0x5de18f.sourceType===String(_0x5092cb.originalSourceType||('sale'===_0x5442d4?"sales":"purchases"))&&("sale"!==_0x5442d4||String(_0x5de18f.itemId||_0x5de18f.saleItemId)===String(_0x5092cb.originalItemId||_0x5092cb.saleItemId||''))), _0x22533a=_0x3fd9ba?.["saleInvoice"]||_0x3fd9ba, _0x2699ac=_0x22533a?.["customerInvoiceNumber"]||_0x22533a?.["invoiceNumber"]||_0x22533a?.["number"]; return _0x2699ac?"العملية الأصلية #"+_0x32754c(_0x2699ac):'';
  }, _0x557005=()=> {
    const _0x492194=_0x23fc14.getElementById("returnsList"), _0x3c4acf=_0x23fc14.getElementById("returnsStats"); if(!_0x492194||!_0x3c4acf)return; const _0x6b03f5=_0x5f389e("returns").sort((_0x4f1f16, _0x41e7e4)=>String(_0x41e7e4.date||'').localeCompare(String(_0x4f1f16.date||''))), _0x4bb8b5=_0x6b03f5.filter(_0x128514=>"sale"===_0x128514.returnKind), _0x17b32f=_0x6b03f5.filter(_0x37fb75=>"purchase"===_0x37fb75.returnKind); _0x3c4acf.innerHTML="<div class=\"trade-card\"><div class=\"label\">عدد المرتجعات</div><div class=\"value\">"+_0x24c963(_0x6b03f5.length)+'</div></div><div\x20class=\x22trade-card\x20red\x22><div\x20class=\x22label\x22>مرتجع\x20المبيعات\x20حسب\x20العملة</div><div\x20class=\x22value\x20trade-currency-groups\x22>'+(_0x4e2cd8(_0x4bb8b5, _0x434165=>_0x434165.amount)||'—')+"</div></div><div class=\"trade-card amber\"><div class=\"label\">مرتجع المشتريات حسب العملة</div><div class=\"value trade-currency-groups\">"+(_0x4e2cd8(_0x17b32f, _0x5b9fff=>_0x5b9fff.amount)||'—')+"</div></div>", _0x492194.innerHTML=_0x6b03f5.length?_0x6b03f5.map(_0x4872f9=> {
      const _0x1cbb16=_0x32754c(_0x4872f9.id), _0x49a25e='sale'===_0x4872f9.returnKind?"sale":"purchase", _0x10e778=String(_0x4872f9.productName||_0x4872f9.productId||'').trim(), _0x1538ae='sale'===_0x49a25e?_0x4872f9.unitPrice:_0x4872f9.unitCost, _0x4240f5=[_0x4872f9.party?"الطرف: "+_0x4872f9.party:'', _0x10e778?"الصنف: "+_0x10e778:'', _0x382c5f(_0x4872f9.qty)?"الكمية: "+_0x24c963(_0x4872f9.qty)+(_0x4872f9.unit?'\x20'+_0x4872f9.unit:''):'', _0x382c5f(_0x1538ae)?"سعر الوحدة: "+_0x3b4237(_0x1538ae, _0x4872f9.currencyCode):'', _0x4872f9.date?"التاريخ: "+_0x38ec0e(_0x4872f9.date):'', _0x3276d1(_0x4872f9), _0x4872f9.note?'البيان:\x20'+_0x4872f9.note:''].filter(Boolean).map(_0x32754c).join(" · "); return "<article class=\"trade-row sale-operation-row return-operation-row "+("sale"===_0x49a25e?'return-sale':"return-purchase")+"\" data-return-card-id=\""+_0x1cbb16+"\"><div class=\"sale-operation-content\"><div class=\"sale-operation-heading\"><div><h3>"+_0x19a75e(_0x49a25e)+"</h3></div><span class=\"return-kind-badge\">"+("sale"===_0x49a25e?"مرتجع مبيعات":"مرتجع مشتريات")+"</span></div>"+(_0x382c5f(_0x4872f9.amount)?"<div class=\"return-operation-total\"><span>قيمة المرتجع</span><strong><bdi>"+_0x32754c(_0x3b4237(_0x4872f9.amount, _0x4872f9.currencyCode))+"</bdi></strong></div>":'')+(_0x4240f5?"<div class=\"return-operation-details\">"+_0x4240f5+"</div>":'')+"</div><div class=\"row-actions sale-actions\"><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-return-edit=\""+_0x1cbb16+'\x22\x20aria-label=\x22تعديل\x20المرتجع\x22><img\x20class=\x22sale-action-icon\x22\x20src=\x22icons/svg/edit.svg\x22\x20alt=\x22\x22\x20aria-hidden=\x22true\x22><span>تعديل</span></button><button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x20sale-action-btn\x22\x20data-return-png=\x22'+_0x1cbb16+"\" aria-label=\"حفظ صورة المرتجع\"><img class=\"sale-action-icon\" src=\"icons/svg/file-image.svg\" alt=\"\" aria-hidden=\"true\"><span>PNG</span></button><button type=\"button\" class=\"trade-btn danger sale-action-btn\" data-return-delete=\""+_0x1cbb16+'\x22\x20aria-label=\x22حذف\x20المرتجع\x22><img\x20class=\x22sale-action-icon\x22\x20src=\x22icons/svg/trash-solid-full.svg\x22\x20alt=\x22\x22\x20aria-hidden=\x22true\x22><span>حذف</span></button></div></article>';
    }).join(''):"<div class=\"trade-empty\">لا توجد مرتجعات بعد</div>";
  }, _0x5e8a08=(_0x4c739d, _0x5ac4b7)=>({
    'movementRows':_0x4c739d.filter(_0x15e50a=>'movements'===_0x15e50a.entityType&&String(_0x15e50a.payload?.["returnId"]||'')===String(_0x5ac4b7)&&!_0x15e50a.deletedAt&&!_0x15e50a.payload?.["deletedAt"]), 'companyRows':_0x4c739d.filter(_0x1677c6=>!("companyMovements"!==_0x1677c6.entityType||String(_0x1677c6.payload?.["returnId"]||'')!==String(_0x5ac4b7)&&String(_0x1677c6.payload?.["sourceId"]||'')!==String(_0x5ac4b7)||_0x1677c6.deletedAt||_0x1677c6.payload?.["deletedAt"]))
  }), _0x3aa855=(_0x22e128, _0x542e5f, _0xd5217e)=>(_0x22e128.payload= {
    ..._0x542e5f, 'modifiedAt':_0xd5217e
  }, _0x22e128.modifiedAt=_0xd5217e, _0x22e128), _0x2843cb=(_0x47d603, _0x45faed, _0x2f58f8)=> {
    if(!window.Android||"function"!=typeof window.Android["saveTradeSaleReturnBundle"])return false; const _0x599ace=JSON.parse(window.Android["saveTradeSaleReturnBundle"](JSON.stringify(_0x47d603), JSON.stringify({
      ..._0x45faed, 'action':_0x2f58f8, 'time':new Date().toTimeString().slice(0, 5)
    }))||'{}'); if(true!==_0x599ace.success)throw new Error(_0x599ace.message||"تعذر تنفيذ معاملة المرتجع الذرية"); return true;
  }, _0x854345=_0x5228bb=> {
    window.refreshCurrentPageData?.(), window.dispatchEvent(new CustomEvent("diouni:remote-update")), window.toast?.("success", _0x5228bb);
  }, _0x334552=(_0x4fdd03=null)=> {
    const _0x26a2ae=_0x23fc14.getElementById("returnForm"); if(!_0x26a2ae)return; const _0x25aeaa=Boolean(_0x4fdd03), _0x26f814="purchase"===_0x4fdd03?.['returnKind']?"purchase":'sale'; _0x26a2ae.hidden=false, _0x26a2ae.innerHTML="<h2>"+(_0x25aeaa?"تعديل المرتجع":"تسجيل مرتجع")+"</h2><form class=\"trade-form\"><div class=\"grid\"><div><label>نوع المرتجع *</label><select name=\"kind\"><option value=\"sale\">مرتجع مبيعات</option><option value=\"purchase\">مرتجع مشتريات</option></select></div><div><label>العملية الأصلية *</label><select name=\"originalId\"><option value=\"\">اختر العملية</option>"+_0x253c93(_0x26f814, _0x4fdd03?.['id']||'')+"</select></div><div><label>الكمية *</label><input name=\"qty\" type=\"text\" inputmode=\"decimal\" required></div><div><label>المبلغ والعملة</label><div class=\"amount-currency-field\"><input name=\"amountPreview\" data-amount-field type=\"text\" inputmode=\"decimal\" placeholder=\"يُحسب تلقائيًا\" readonly><select name=\"currencyCode\" id=\"returnCurrency\" aria-label=\"العملة\"></select></div></div><div><label>التاريخ *</label><input name=\"date\" type=\"date\" value=\""+_0x554dc3()+'\x22\x20required></div></div><label>البيان</label><textarea\x20name=\x22note\x22\x20placeholder=\x22سبب\x20المرتجع\x22></textarea><div\x20class=\x22form-actions\x22><button\x20class=\x22trade-btn\x20danger\x22\x20type=\x22submit\x22>'+(_0x25aeaa?"حفظ التعديل":"حفظ المرتجع")+'</button><button\x20class=\x22trade-btn\x20secondary\x22\x20type=\x22button\x22\x20data-return-cancel>إلغاء</button></div></form>'; const _0xe6d2e0=_0x26a2ae.querySelector("form"); fillCurrencySelect(_0xe6d2e0.elements["currencyCode"]), bindAmountCurrencyField(_0xe6d2e0.elements["amountPreview"], _0xe6d2e0.elements["currencyCode"]); const _0x321b99=_0xe6d2e0.elements["kind"], _0x245ed2=_0xe6d2e0.elements["originalId"], _0x3bf892=_0xe6d2e0.elements['qty']; if(_0x25aeaa) {
      _0x321b99.value=_0x26f814, _0x245ed2.value=_0x30686e(_0x4fdd03), _0x321b99.disabled=true, _0x245ed2.disabled=true, _0x3bf892.value=_0x4fdd03.qty??'', _0xe6d2e0.elements["date"].value=_0x4fdd03.date||_0x554dc3(), _0xe6d2e0.elements['note'].value=_0x4fdd03.note||'', _0xe6d2e0.elements["currencyCode"].value=_0x4fdd03.currencyCode||"UNSPECIFIED", _0xe6d2e0.elements["currencyCode"].disabled=true; const _0x16d5b9=_0x134532(_0x26f814, _0x30686e(_0x4fdd03)); _0x16d5b9&&(_0x3bf892.max=String(_0x3a0d84(_0x26f814, _0x16d5b9.id, _0x16d5b9.qty, _0x16d5b9.sourceType, _0x16d5b9.itemId||_0x16d5b9.saleItemId, _0x4fdd03.id)));
    }
    let _0x158668=false; const _0x2834f1=()=> {
      const _0x400efc=_0x25aeaa?_0x26f814:String(_0x321b99.value||"sale"), _0x3d7ce7=_0x134532(_0x400efc, _0x25aeaa?_0x30686e(_0x4fdd03):_0x245ed2.value); if(!_0x3d7ce7)return void(_0xe6d2e0.elements["amountPreview"].value=''); const _0x51648c=_0x186e5b(_0x3d7ce7.total), _0x48d28a=_0x186e5b(_0x3d7ce7.qty), _0xc992ff=_0x25aeaa?"sale"===_0x26f814?_0x4fdd03.unitPrice:_0x4fdd03.unitCost:null, _0x19c7c1=_0x382c5f(_0xc992ff)?Number(_0xc992ff):"sale"===_0x400efc?_0x382c5f(_0x3d7ce7.unitPrice)?_0x186e5b(_0x3d7ce7.unitPrice):_0x48d28a>0?_0x51648c/_0x48d28a:0:_0x382c5f(_0x3d7ce7.unitCost)?_0x186e5b(_0x3d7ce7.unitCost):_0x48d28a>0?_0x51648c/_0x48d28a:0, _0x5797e1=_0x25aeaa?_0x4fdd03.currencyCode:_0x3d7ce7.currencyCode||selectedCurrencyCode('returnCurrency'); _0xe6d2e0.elements['amountPreview'].value=_0x3b4237(Math.max(0, _0x186e5b(_0x3bf892.value)*_0x19c7c1), _0x5797e1);
    }; _0x321b99.onchange=()=> {
      _0x25aeaa||(_0x245ed2.innerHTML="<option value=\"\">اختر العملية</option>"+_0x253c93(_0x321b99.value), _0x3bf892.value='', _0x3bf892.removeAttribute("max"), _0x2834f1());
    }, _0x3bf892.oninput=()=> {
      const _0xb19e57=_0x25aeaa?_0x26f814:String(_0x321b99.value||"sale"), _0x3915bb=_0x134532(_0xb19e57, _0x25aeaa?_0x30686e(_0x4fdd03):_0x245ed2.value); _0x3915bb&&(_0x3bf892.max=String(_0x3a0d84(_0xb19e57, _0x3915bb.id, _0x3915bb.qty, _0x3915bb.sourceType, _0x3915bb.itemId||_0x3915bb.saleItemId, _0x4fdd03?.['id']||''))), _0x2834f1();
    }, _0x245ed2.onchange=()=> {
      if(_0x25aeaa)return; _0x3bf892.oninput(); const _0x9a93e1=_0x134532(_0x321b99.value, _0x245ed2.value); _0x9a93e1?.['currencyCode']&&(_0xe6d2e0.elements["currencyCode"].value=_0x9a93e1.currencyCode), _0x2834f1();
    }, _0x25aeaa&&_0x2834f1(), _0xe6d2e0.onsubmit=_0x126ee5=> {
      if(_0x126ee5.preventDefault(), _0x158668)return; const _0x7ec8fd=new FormData(_0xe6d2e0), _0x374d5d=_0x25aeaa?_0x26f814:String(_0x7ec8fd['get']("kind")), _0x4df064=_0x134532(_0x374d5d, _0x25aeaa?_0x30686e(_0x4fdd03):_0x7ec8fd["get"]("originalId")), _0x2c2679=_0x186e5b(_0x7ec8fd["get"]("qty")), _0x463db1=String(_0x4df064?.['itemId']||_0x4df064?.['saleItemId']||''); if(!_0x4df064||!Number.isFinite(_0x2c2679)||_0x2c2679<=0||_0x2c2679>_0x3a0d84(_0x374d5d, _0x4df064.id, _0x4df064.qty, _0x4df064.sourceType, _0x463db1, _0x4fdd03?.['id']||''))return window.toast?.("error", 'الكمية\x20غير\x20صالحة\x20أو\x20تجاوزت\x20الكمية\x20المتاحة\x20لهذا\x20البند'); if(_0x25aeaa&&(String(_0x4df064.id)!==String(_0x4fdd03.originalId)||_0x4df064.sourceType!==String(_0x4fdd03.originalSourceType||("sale"===_0x26f814?"sales":'purchases'))||"sale"===_0x26f814&&_0x463db1!==String(_0x4fdd03.originalItemId||_0x4fdd03.saleItemId||'')))return window.toast?.('error', "لا يمكن تغيير العملية الأصلية المرتبطة بالمرتجع"); const _0x2c7627=_0x2355e1().find(_0x222b55=>String(_0x222b55.id)===String(_0x4df064.productId))|| {
      }, _0x43c73f=_0x3aeca4().find(_0x9e25f4=>"sale"===_0x374d5d?String(_0x9e25f4.saleId||'')===String(_0x4df064.id)&&String(_0x9e25f4.saleItemId||'')===_0x463db1:String(_0x9e25f4.purchaseId||'')===String(_0x4df064.id)||String(_0x9e25f4.invoiceId||'')===String(_0x4df064.id)), _0x53fb1f=String(_0x4fdd03?.["unit"]||_0x4df064.unit||_0x43c73f?.["unit"]||_0x2c7627.unit||'وحدة').trim()||"وحدة"; if("purchase"===_0x374d5d) {
        const _0x418848=window.DebtixInventoryLedger?.["summarizeMovements"](_0x2c7627.id?_0x2c7627: {
          'id':_0x4df064.productId, 'unit':_0x53fb1f
        }, _0x3aeca4()).find(_0x47464e=>_0x47464e.unit===_0x53fb1f), _0x2c2542=_0x25aeaa?_0x186e5b(_0x4fdd03.qty):0; if(_0x2c2679>Number(_0x418848?.["balance"]||0)+_0x2c2542)return window.toast?.("error", "لا يمكن إرجاع كمية أكبر من الرصيد المتاح في المخزون");
      }
      const _0x4f2693=_0x186e5b(_0x4df064.total), _0x4e5b1f=_0x186e5b(_0x4df064.qty); if(_0x4e5b1f<=0)return window.toast?.("error", "لا توجد كمية أصلية صالحة لهذا البند"); const _0x55e2ca=_0x25aeaa?"sale"===_0x374d5d?_0x4fdd03.unitPrice:_0x4fdd03.unitCost:null, _0x672caa=_0x382c5f(_0x55e2ca)?Number(_0x55e2ca):'sale'===_0x374d5d?_0x382c5f(_0x4df064.unitPrice)?_0x186e5b(_0x4df064.unitPrice):_0x4f2693/_0x4e5b1f:_0x382c5f(_0x4df064.unitCost)?_0x186e5b(_0x4df064.unitCost):_0x4f2693/_0x4e5b1f, _0x4d09a9=_0x2c2679*_0x672caa, _0x339a32=String(_0x7ec8fd["get"]("date")||_0x554dc3()), _0x41f8c1=Date.now(), _0x40c630=String(_0x25aeaa?_0x4fdd03.currencyCode||'UNSPECIFIED':_0x4df064.currencyCode||_0x7ec8fd['get']("currencyCode")||selectedCurrencyCode("returnCurrency")), _0x500b62= {
        ..._0x4fdd03|| {
        }, 'id':_0x4fdd03?.['id']||_0x55d70b(), 'returnKind':_0x374d5d, 'originalSourceType':_0x4df064.sourceType, 'originalId':String(_0x4df064.id), 'originalItemId':"sale"===_0x374d5d?_0x463db1:'', 'saleItemId':"sale"===_0x374d5d?_0x463db1:'', 'productId':String(_0x4df064.productId||''), 'productName':String(_0x4df064.productName||_0x4df064.product||_0x2c7627.name||''), 'unit':_0x53fb1f, 'currencyCode':_0x40c630, 'originalQty':_0x186e5b(_0x4df064.qty), 'unitPrice':'sale'===_0x374d5d?_0x672caa:undefined, 'unitCost':"purchase"===_0x374d5d?_0x672caa:undefined, 'qty':_0x2c2679, 'amount':_0x4d09a9, 'date':_0x339a32, 'party':_0x4fdd03?.["party"]??("sale"===_0x374d5d?_0x4df064.customer||'':_0x4df064.supplierName||''), 'customerId':_0x4fdd03?.["customerId"]??_0x4df064.customerId??'', 'supplierId':_0x4fdd03?.["supplierId"]??_0x4df064.supplierId??'', 'note':String(_0x7ec8fd["get"]("note")||'').trim(), 'createdAt':_0x4fdd03?.['createdAt']||_0x41f8c1, 'modifiedAt':_0x41f8c1
      }, _0x57b573=_0x2439b9(), _0x553e30=_0x57b573.findIndex(_0x378827=>"returns"===_0x378827.entityType&&String(_0x378827.recordId||_0x378827.payload?.['id']||'')===String(_0x500b62.id)&&!_0x378827.deletedAt&&!_0x378827.payload?.["deletedAt"]); if(_0x25aeaa&&_0x553e30<0)return window.toast?.("error", "تعذر العثور على سجل المرتجع الأصلي؛ لم يتم التعديل"); if(_0x25aeaa&&(_0x500b62.customerLedgerSynced||_0x500b62.customerId)&&(!_0x500b62.customerPaymentSyncId||!_0x500b62.customerInvoiceSyncId)&&false!==_0x500b62.customerLedgerSynced)return window.toast?.("error", "رابط قيد العميل القديم غير معروف بدقة؛ لم يتم تعديل المرتجع لحماية الرصيد"); if(_0x25aeaa&&(_0x500b62.supplierLedgerSynced||_0x500b62.supplierPaymentSyncId||_0x500b62.supplierReturnSyncId))return window.toast?.("error", "يوجد رابط مالي قديم للمورد لا يمكن تحديثه ذرياً؛ لم يتم تعديل المرتجع لحماية الحساب"); if(_0x25aeaa) {
        const {
          movementRows:_0x48b049, companyRows:_0x22afab
        }
        =_0x5e8a08(_0x57b573, _0x500b62.id); if(1!==_0x48b049.length||1!==_0x22afab.length)return window.toast?.("error", "تعذر إثبات حركة المخزون وحركة الشركة المرتبطتين بدقة؛ لم يتم التعديل"); _0x57b573[_0x553e30]=_0x3aa855(_0x57b573[_0x553e30], _0x500b62, _0x41f8c1); const _0x5decaf=_0x48b049[0], _0xbde175=_0x5decaf.payload|| {
        }; _0x3aa855(_0x5decaf, {
          ..._0xbde175, 'productId':_0x500b62.productId, 'productName':_0x500b62.productName, 'unit':_0x53fb1f, 'type':'sale'===_0x374d5d?'in':"out", 'qty':_0x2c2679, 'value':_0x4d09a9, 'currencyCode':_0x40c630, 'reason':_0x19a75e(_0x374d5d), 'sourceType':'return', 'originalSourceType':_0x4df064.sourceType, 'originalId':String(_0x4df064.id), 'originalItemId':"sale"===_0x374d5d?_0x463db1:'', 'saleItemId':"sale"===_0x374d5d?_0x463db1:'', 'returnId':_0x500b62.id, 'saleId':"sale"===_0x374d5d?String(_0x4df064.id):'', 'purchaseId':'purchase'===_0x374d5d&&"purchases"===_0x4df064.sourceType?String(_0x4df064.id):'', 'invoiceId':"purchase"===_0x374d5d&&"invoices"===_0x4df064.sourceType?String(_0x4df064.id):'', 'date':_0x339a32
        }, _0x41f8c1); const _0x191f8d=_0x22afab[0], _0x3c7ae3=_0x191f8d.payload|| {
        }; _0x3aa855(_0x191f8d, {
          ..._0x3c7ae3, 'type':"sale"===_0x374d5d?'expense':'income', 'amount':_0x4d09a9, 'currencyCode':_0x40c630, 'date':_0x339a32, 'party':_0x500b62.party, 'note':_0x19a75e(_0x374d5d), 'sourceId':_0x500b62.id, 'returnId':_0x500b62.id
        }, _0x41f8c1);
      }
      else {
        const _0x3975d1=_0x55d70b(), _0x17fead=_0x55d70b(); _0x57b573.push({
          'entityType':'returns', 'recordId':_0x500b62.id, 'payload':_0x500b62, 'createdAt':_0x41f8c1, 'modifiedAt':_0x41f8c1
        }), _0x57b573.push({
          'entityType':"movements", 'recordId':_0x3975d1, 'payload': {
            'id':_0x3975d1, 'productId':_0x500b62.productId, 'productName':_0x500b62.productName, 'unit':_0x53fb1f, 'type':"sale"===_0x374d5d?'in':'out', 'qty':_0x2c2679, 'value':_0x4d09a9, 'currencyCode':_0x500b62.currencyCode, 'reason':_0x19a75e(_0x374d5d), 'sourceType':"return", 'originalSourceType':_0x4df064.sourceType, 'originalId':String(_0x4df064.id), 'originalItemId':"sale"===_0x374d5d?_0x463db1:undefined, 'saleItemId':"sale"===_0x374d5d?_0x463db1:undefined, 'returnId':_0x500b62.id, 'saleId':'sale'===_0x374d5d?String(_0x4df064.id):undefined, 'purchaseId':"purchase"===_0x374d5d&&"purchases"===_0x4df064.sourceType?String(_0x4df064.id):undefined, 'invoiceId':"purchase"===_0x374d5d&&"invoices"===_0x4df064.sourceType?String(_0x4df064.id):undefined, 'date':_0x339a32, 'createdAt':_0x41f8c1, 'modifiedAt':_0x41f8c1
          }, 'createdAt':_0x41f8c1, 'modifiedAt':_0x41f8c1
        }), _0x57b573.push({
          'entityType':"companyMovements", 'recordId':_0x17fead, 'payload': {
            'id':_0x17fead, 'type':"sale"===_0x374d5d?"expense":'income', 'amount':_0x4d09a9, 'currencyCode':_0x500b62.currencyCode, 'date':_0x339a32, 'party':_0x500b62.party, 'note':_0x19a75e(_0x374d5d), 'sourceId':_0x500b62.id, 'returnId':_0x500b62.id, 'createdAt':_0x41f8c1, 'modifiedAt':_0x41f8c1
          }, 'createdAt':_0x41f8c1, 'modifiedAt':_0x41f8c1
        });
      }
      _0x158668=true, _0xe6d2e0.querySelector("[type=\"submit\"]").disabled=true; try {
        if(!_0x2843cb(_0x57b573, _0x500b62, _0x25aeaa?"update":"create")) {
          if(_0x4c618c()&&"sale"===_0x374d5d&&_0x500b62.customerId)throw new Error("لا تتوفر معاملة ذرية لقيد العميل؛ لم يتم حفظ المرتجع المرتبط"); if(!_0x25aeaa&&'sale'===_0x374d5d&&_0x500b62.customerId&&window.Android&&"function"==typeof window.Android["addPayment"]) {
            if(true!==window.Android["addPayment"](String(_0x500b62.customerId), String(_0x4d09a9), "مرتجع مبيعات", _0x339a32, new Date().toTimeString().slice(0, 5), _0x40c630))throw new Error('customer\x20reverse\x20rejected'); _0x500b62.customerLedgerSynced=true;
          }
          if(!_0x220213(_0x57b573))throw new Error("storage rejected");
        }
        _0x26a2ae.hidden=true, _0x557005(), _0x854345(_0x25aeaa?"تم تعديل المرتجع وتحديث القيود والحركات المرتبطة":"تم حفظ المرتجع وعكس حركة المخزون");
      }
      catch(_0x35f80e) {
        console.error('Return\x20save\x20failed', _0x35f80e), window.toast?.("error", _0x35f80e?.['message']||"تعذر حفظ المرتجع");
      }
      finally {
        _0x158668=false;
      }
    }, _0x26a2ae.querySelector("[data-return-cancel]").onclick=()=> {
      _0x26a2ae.hidden=true;
    };
  }, _0x1cfbc0=async _0x4316de=> {
    const _0x3092ec=_0x5f389e('returns').find(_0xad6fc3=>String(_0xad6fc3.id)===String(_0x4316de)); if(!_0x3092ec)return window.toast?.("error", "لم يتم العثور على المرتجع"); if("sale"===_0x3092ec.returnKind&&(_0x3092ec.customerLedgerSynced||_0x3092ec.customerId)&&(!_0x3092ec.customerPaymentSyncId||!_0x3092ec.customerInvoiceSyncId)&&false!==_0x3092ec.customerLedgerSynced)return window.toast?.("error", "رابط قيد العميل القديم غير معروف بدقة؛ لم يتم حذف المرتجع لحماية الرصيد"); if(_0x3092ec.supplierLedgerSynced||_0x3092ec.supplierPaymentSyncId||_0x3092ec.supplierReturnSyncId)return window.toast?.("error", 'يوجد\x20رابط\x20مالي\x20قديم\x20للمورد\x20لا\x20يمكن\x20حذفه\x20ذرياً؛\x20لم\x20يتم\x20حذف\x20المرتجع\x20لحماية\x20الحساب'); const _0x5458e0="سيتم حذف المرتجع وعكس حركة المخزون وحركة الشركة وأي قيد عميل مرتبط به. هل تريد المتابعة؟"; let _0x1339d4=false; try {
      _0x1339d4="function"==typeof window.confirmDialog?await window.confirmDialog('تأكيد\x20حذف\x20المرتجع', _0x5458e0, "حذف المرتجع"):window.confirm(_0x5458e0);
    }
    catch(_0xd4a92d) {
      _0x1339d4=false;
    }
    if(!_0x1339d4)return; const _0x513ae0=_0x2439b9(), _0x43c724=Date.now(), _0x4c50c6=_0x513ae0.find(_0x174a7c=>'returns'===_0x174a7c.entityType&&String(_0x174a7c.recordId||_0x174a7c.payload?.['id']||'')===String(_0x3092ec.id)&&!_0x174a7c.deletedAt&&!_0x174a7c.payload?.["deletedAt"]), {
      movementRows:_0x44ca89, companyRows:_0x5b3936
    }
    =_0x5e8a08(_0x513ae0, _0x3092ec.id); if(!_0x4c50c6||1!==_0x44ca89.length||1!==_0x5b3936.length)return window.toast?.('error', "تعذر إثبات روابط المرتجع وحركاته بدقة؛ لم يتم حذف أي سجل"); [_0x4c50c6, ..._0x44ca89, ..._0x5b3936].forEach(_0x288078=> {
      _0x288078.deletedAt=_0x43c724, _0x288078.modifiedAt=_0x43c724, _0x288078.payload= {
        ..._0x288078.payload|| {
        }, 'deletedAt':_0x43c724, 'modifiedAt':_0x43c724
      };
    }); try {
      if(!_0x2843cb(_0x513ae0, {
        ..._0x3092ec, 'id':String(_0x3092ec.id)
      }, "delete")) {
        if(_0x4c618c()&&"sale"===_0x3092ec.returnKind&&_0x3092ec.customerId)throw new Error('لا\x20تتوفر\x20معاملة\x20ذرية\x20لقيد\x20العميل؛\x20لم\x20يتم\x20حذف\x20المرتجع'); if(!_0x220213(_0x513ae0))throw new Error("storage rejected");
      }
      _0x557005(), _0x854345("تم حذف المرتجع وعكس القيود والحركات المرتبطة");
    }
    catch(_0x3c8bc4) {
      console.error("Return delete failed", _0x3c8bc4), window.toast?.('error', _0x3c8bc4?.['message']||'تعذر\x20حذف\x20المرتجع\x20المرتبط');
    }
  }; window.NoryxTradeReturnActions=Object.freeze({
    'delete':_0x1cfbc0
  }), document.addEventListener("DOMContentLoaded", ()=> {
    _0x23fc14.getElementById("returnsList")&&(_0x23fc14.getElementById("addReturnBtn").onclick=()=>_0x334552(), _0x23fc14.addEventListener("click", _0x1d2082=> {
      const _0x43d77e=_0x1d2082.target["closest"]("[data-return-edit]"); if(_0x43d77e) {
        const _0x32504b=_0x5f389e("returns").find(_0x234863=>String(_0x234863.id)===String(_0x43d77e.dataset["returnEdit"])); return void(_0x32504b&&_0x334552(_0x32504b));
      }
      const _0x43444e=_0x1d2082.target['closest']('[data-return-png]'); if(_0x43444e)return void(async _0x390f62=> {
        const _0x58538c=[..._0x23fc14.querySelectorAll("[data-return-card-id]")].find(_0x410a2a=>String(_0x410a2a.dataset['returnCardId'])===String(_0x390f62)); if(!_0x58538c)return window.toast?.("error", "تعذر العثور على بطاقة المرتجع"); try {
          if(!window.html2canvas)throw new Error("html2canvas unavailable"); const _0x1f1360=(await window.html2canvas(_0x58538c, {
            'scale':Math.min(2, window.devicePixelRatio||1.5), 'backgroundColor':"#fff", 'useCORS':true, 'logging':false
          })).toDataURL('image/png'), _0x5b3f50="مرتجع-"+_0x390f62+".png"; let _0x40dcc9=false; if(window.IS_ANDROID_APP&&"function"==typeof window.androidSaveImageToGallery)_0x40dcc9=window.androidSaveImageToGallery(_0x1f1360, _0x5b3f50); else {
            const _0x5ab375=_0x23fc14.createElement('a'); _0x5ab375.href=_0x1f1360, _0x5ab375.download=_0x5b3f50, _0x23fc14.body["appendChild"](_0x5ab375), _0x5ab375.click(), _0x5ab375.remove(), _0x40dcc9=true;
          }
          if(!_0x40dcc9)throw new Error('gallery\x20save\x20failed'); window.toast?.("success", "تم حفظ صورة المرتجع في المعرض");
        }
        catch(_0x2fbcac) {
          console.error("Return PNG failed", _0x2fbcac), window.toast?.('error', "تعذر حفظ صورة المرتجع");
        }
      })(_0x43444e.dataset['returnPng']); const _0x9cceec=_0x1d2082.target["closest"]("[data-return-delete]"); _0x9cceec&&_0x1cfbc0(_0x9cceec.dataset["returnDelete"]);
    }), window.addEventListener('diouni:remote-update', _0x557005), window.addEventListener("debtix:remote-update", _0x557005), window.addEventListener("pageshow", _0x557005), _0x557005());
  });
})());
