((()=> {
  'use strict'; const _0xefbe75= {
    'period':"month", 'supplierFilter':'', 'productFilter':'', 'editKind':null, 'editId':null
  }, _0x245bc5="undefined"!=typeof Android&&"function"==typeof Android.getTradeRecords&&"function"==typeof Android.replaceTradeRecords; let _0x19188c=null; const _0xa7877c=()=> {
    try {
      return'undefined'!=typeof Android&&"function"==typeof Android.isCloudRestoreInProgress&&true===Android.isCloudRestoreInProgress();
    }
    catch(_0x441de7) {
      return false;
    }
  }, _0x582863=()=> {
    try {
      "function"==typeof toast&&toast('info', "جارٍ استعادة بيانات التجارة من السحابة، انتظر لحظات ثم أعد المحاولة");
    }
    catch(_0x586237) {
    }
    const _0x5bdfc6=new Error("TRADE_RESTORE_IN_PROGRESS"); return _0x5bdfc6.restoreGuard=true, _0x5bdfc6;
  }, _0x24c9bb=()=>"tr_"+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2, 8), _0x62dec0=()=> {
    const _0x43f6d2=new Date(); return _0x43f6d2.getFullYear()+'-'+String(_0x43f6d2.getMonth()+1).padStart(2, '0')+'-'+String(_0x43f6d2.getDate()).padStart(2, '0');
  }, _0x724e6d=_0x45f8fc=>"debtix_trade_v1_"+_0x45f8fc+'_'+btoa(unescape(encodeURIComponent(((()=> {
    try {
      return(Auth.currentUser()?.["email"]||"anonymous").toLowerCase();
    }
    catch(_0x2779ac) {
      return "anonymous";
    }
  })())))).replace(/=+$/g, ''), _0x3ca549=()=> {
    const _0x206d6c= {
      'suppliers':[], 'products':[], 'movements':[], 'invoices':[], 'purchases':[], 'sales':[], 'returns':[], 'vouchers':[], 'companyMovements':[]
    }; try {
      JSON.parse(Android.getTradeRecords()||'[]').forEach(_0x167b0a=> {
        _0x167b0a?.["entityType"]&&(_0x206d6c[_0x167b0a.entityType]||(_0x206d6c[_0x167b0a.entityType]=[])).push({
          ..._0x167b0a.payload|| {
          }, 'id':String(_0x167b0a.recordId||_0x167b0a.payload?.['id']||''), 'createdAt':_0x167b0a.createdAt||_0x167b0a.payload?.["createdAt"], 'modifiedAt':_0x167b0a.modifiedAt||_0x167b0a.payload?.["modifiedAt"], 'deletedAt':_0x167b0a.deletedAt??_0x167b0a.payload?.["deletedAt"]??undefined
        });
      });
    }
    catch(_0x106dd4) {
      console.error("Trade native read failed", _0x106dd4);
    }
    return _0x206d6c;
  }, _0x1301c5=_0xfcc79b=> {
    if(_0x245bc5)return _0x19188c||(_0x19188c=_0x3ca549()), _0x19188c[_0xfcc79b]||[]; try {
      return JSON.parse(localStorage.getItem(_0x724e6d(_0xfcc79b))||'[]');
    }
    catch(_0x43cad9) {
      return[];
    }
  }, _0x5cb806=(_0x12c3e5, _0x2f9fd7)=> {
    if(_0x245bc5) {
      if(_0xa7877c())throw _0x582863(); _0x19188c=_0x3ca549(), _0x19188c[_0x12c3e5]=_0x2f9fd7; const _0x4ad5ea=[]; if([_0x12c3e5].forEach(_0x302ba8=>(_0x19188c[_0x302ba8]||[]).forEach(_0x4dcb23=>_0x4ad5ea.push({
        'entityType':_0x302ba8, 'recordId':String(_0x4dcb23.id), 'payload':_0x4dcb23, 'createdAt':_0x4dcb23.createdAt||Date.now(), 'modifiedAt':_0x4dcb23.modifiedAt||Date.now(), ..._0x4dcb23.deletedAt? {
          'deletedAt':_0x4dcb23.deletedAt
        }
        : {
        }
      }))), !Android.replaceTradeRecords(JSON.stringify(_0x4ad5ea)))throw _0x19188c=null, new Error("Native trade storage rejected the data"); return void(_0x19188c=null);
    }
    localStorage.setItem(_0x724e6d(_0x12c3e5), JSON.stringify(_0x2f9fd7)), window.Sync&&window.Sync["requestPush"](250);
  }, _0x5e77f7=_0x88e47c=>_0x1301c5(_0x88e47c).filter(_0x17de40=>!_0x17de40.deletedAt), _0x4053f7=()=>_0x5e77f7("suppliers"), _0x1d24cc=()=>_0x5e77f7("products"), _0x5e550a=()=>_0x5e77f7("movements"), _0x574caa=()=>_0x5e77f7("invoices"), _0x2db1c4=()=>_0x5e77f7("purchases"), _0x4ea99a=()=>_0x5e77f7('sales'), _0x573107=_0x3747be=>"function"==typeof fmtMoneyLabel?fmtMoneyLabel(Number(_0x3747be)||0):String(Number(_0x3747be)||0), _0x10795e=_0x20b60e=>String(_0x20b60e??'').replace(/[٠-٩]/g, _0x26435f=>String('٠١٢٣٤٥٦٧٨٩'["indexOf"](_0x26435f))).replace(/[۰-۹]/g, _0x14c5be=>String('۰۱۲۳۴۵۶۷۸۹'['indexOf'](_0x14c5be))), _0x5e8e65=[["مركز التجارة", 'Trade\x20Center'], ["إدارة الموردين والمشتريات والمبيعات والمخزون والأرباح", "Manage suppliers, purchases, sales, inventory and profits"], ["أقسام التجارة", "Trade sections"], ["الموردون", "Suppliers"], ["المخزن", 'Inventory'], ["الفواتير", 'Invoices'], ["المشتريات", 'Purchases'], ["المبيعات", "Sales"], ["التقارير", "Reports"], ['بحث\x20في\x20الموردين', "Search suppliers"], ["بحث في الأصناف", "Search products"], ["إضافة مورد", "Add supplier"], ["إضافة صنف", "Add product"], ["تسجيل حركة", "Record movement"], ['إنشاء\x20فاتورة', "Create invoice"], ["تسجيل مشتريات", "Record purchase"], ["تسجيل بيع", "Record sale"], ["فاتورة مورد", "Supplier invoice"], ["حركة مخزن", "Inventory movement"], ["اليوم", "Today"], ['هذا\x20الأسبوع', 'This\x20week'], ["هذا الشهر", "This month"], ['الشهر\x20السابق', "Previous month"], ["كل الفترات", "All periods"], ["Excel", "Excel"], ['PDF', "PDF"], ["PNG", 'PNG'], ["عدد الموردين", "Suppliers"], ["إجمالي التوريد", 'Total\x20supplied'], ["المدفوع", "Paid"], ["المستحق", "Due"], ["عدد الأصناف", 'Products'], ["إجمالي الداخل", "Total in"], ["إجمالي الخارج", "Total out"], ["منخفض / نافد", "Low / out of stock"], ["عدد المشتريات", 'Purchases'], ["إجمالي المشتريات", "Total purchases"], ["المتبقي", 'Remaining'], ['عدد\x20المبيعات', "Sales"], ["إجمالي المبيعات", "Total sales"], ["التكلفة", "Cost"], ["الربح", "Profit"], ['هامش\x20الربح', "Profit margin"], ["بدون تفاصيل", 'No\x20details'], ['بدون\x20تصنيف', "Uncategorized"], ["بدون مورد", "No supplier"], ["شراء مباشر", "Direct purchase"], ["بيع مباشر", "Direct sale"], ["لا يوجد موردون بعد", "No suppliers yet"], ["لا توجد أصناف بعد", "No products yet"], ['لا\x20توجد\x20فواتير\x20بعد', "No invoices yet"], ["لا توجد مشتريات بعد", "No purchases yet"], ["لا توجد مبيعات بعد", 'No\x20sales\x20yet'], ["تعديل", "Edit"], ["حذف", "Delete"], ["حفظ", 'Save'], ["إلغاء", "Cancel"], ["إضافة", 'Add'], ['تعديل\x20مورد', 'Edit\x20supplier'], ["إضافة مورد", "Add supplier"], ["تعديل صنف", "Edit product"], ["إضافة صنف", "Add product"], ['تسجيل\x20عملية\x20بيع', 'Record\x20sale'], ["تسجيل عملية شراء", "Record purchase"], ['تسجيل\x20حركة\x20مخزن', "Record inventory movement"], ["إنشاء فاتورة", 'Create\x20invoice'], ["تقرير التجارة", "Trade report"], ["ملخص الفترة", 'Period\x20summary'], ["البند", "Item"], ["القيمة", 'Value'], ["رقم", 'Number'], ["النوع", 'Type'], ['المورد', 'Supplier'], ["العميل", "Customer"], ["التاريخ", "Date"], ["الصنف", "Product"], ['الكمية', "Quantity"], ["الإجمالي", "Total"], ["سعر الوحدة", 'Unit\x20price'], ["سعر البيع للوحدة", 'Sale\x20price\x20per\x20unit'], ['سعر\x20الشراء\x20للوحدة', "Purchase price per unit"], ["التكلفة الفعلية للوحدة", "Actual unit cost"], ["الوحدة", 'Unit'], ["التصنيف", 'Category'], ["الحد الأدنى", 'Minimum\x20level'], ['سعر\x20الشراء', "Purchase price"], ["سعر البيع", "Sale price"], ["الهاتف", "Phone"], ['الشركة', "Company"], ["العنوان", 'Address'], ["الاسم", "Name"], ["المدفوع", "Paid"], ["الأرباح", 'Profit'], ["المبيعات", "Sales"], ["المشتريات", "Purchases"], ["قيمة المخزون الحالي", "Current inventory value"], ["دخول", 'In'], ["خروج", "Out"], ["القيمة", "Value"], ["العملة", 'Currency'], ['المخزون', "Stock"], ["شراء", "Purchase"], ["بيع", "Sale"], ["الربح", 'Profit'], ["يرجى إدخال كمية صالحة", "Please enter a valid quantity"], ['لا\x20يمكن\x20أن\x20يصبح\x20المخزون\x20سالباً', "Stock cannot become negative"], ["يرجى إدخال قيمة صالحة؛ مثال الكمية ٢٣٫٠١", "Please enter a valid value; example quantity 23.01"], ["تم حفظ الملف في مجلد NORYX", "File saved in the NORYX folder"], ["تعذر حفظ الملف", "Could not save the file"], ["تعذر إنشاء ملف Excel", "Could not create Excel file"], ["تعذر حفظ العملية على هذا الجهاز", "Could not save the operation on this device"], ['تم', "Done"]]; function _0x524efd() {
    return window.I18N&&window.I18N['lang']||'ar';
  }
  const _0x4d191b=_0x129701=>'function'==typeof escapeHtml?escapeHtml(_0x129701):String(_0x129701??''), _0x5773f8=_0x43226c=>"function"==typeof parseUserAmount?parseUserAmount(_0x43226c):Number(_0x43226c)||0, _0x510645=(_0x420548, _0x282c88)=> {
    try {
      const _0x403a80=_0x1301c5(_0x420548), _0x438c4d=_0x403a80.findIndex(_0x560a2e=>_0x560a2e.id===_0x282c88.id); return _0x438c4d<0?_0x403a80.push(_0x282c88):_0x403a80[_0x438c4d]=_0x282c88, _0x5cb806(_0x420548, _0x403a80), true;
    }
    catch(_0xe38613) {
      return _0xe38613&&_0xe38613.restoreGuard||(console.error('Trade\x20save\x20failed', _0xe38613), toast("error", "تعذر حفظ العملية على هذا الجهاز")), false;
    }
  }, _0x215bf1=(_0x590bbe, _0x4ddf5c)=> {
    const _0x1a97a4=_0x1301c5(_0x590bbe), _0x1c4a92=_0x1a97a4.find(_0xb970ce=>_0xb970ce.id===_0x4ddf5c); if(_0x1c4a92)try {
      _0x1c4a92.deletedAt=Date.now(), _0x1c4a92.modifiedAt=Date.now(), _0x5cb806(_0x590bbe, _0x1a97a4);
    }
    catch(_0x5af222) {
      _0x19188c=null, _0x5af222&&_0x5af222.restoreGuard||(console.error('Trade\x20delete\x20failed', _0x5af222), "function"==typeof toast&&toast("error", "تعذر حذف العملية على هذا الجهاز"));
    }
  }, _0x5c28ad=_0x214763=> {
    const _0x3f163b=_0x1d24cc().find(_0x53f2c0=>String(_0x53f2c0.id)===String(_0x214763))|| {
      'id':_0x214763, 'unit':'وحدة'
    }, _0x24dcc3=String(_0x3f163b.unit||"وحدة").trim(); return _0x5e550a().filter(_0x344448=>String(_0x344448.productId)===String(_0x214763)).reduce((_0x2eca5f, _0x287325)=> {
      const _0x44ced2=Number(_0x287325.qty); return!Number.isFinite(_0x44ced2)||_0x44ced2<=0||String(_0x287325.unit||_0x24dcc3).trim()!==_0x24dcc3?_0x2eca5f:'in'===_0x287325.type?_0x2eca5f+_0x44ced2:"out"===_0x287325.type?_0x2eca5f-_0x44ced2:_0x2eca5f;
    }, 0);
  }, _0x8923b2=_0x404462=>_0x1d24cc().find(_0x313f78=>_0x313f78.id===_0x404462)|| {
  }, _0x29d5b1=(_0x3a57ef, _0x11e413)=>new Date((_0x3a57ef||_0x62dec0())+'T00:00:00')>=(_0x5d37ac=> {
    const _0xd5a38e=new Date(); return _0xd5a38e.setHours(0, 0, 0, 0), "today"===_0x5d37ac?_0xd5a38e:"week"===_0x5d37ac?(_0xd5a38e.setDate(_0xd5a38e.getDate()-(_0xd5a38e.getDay()+6)%7), _0xd5a38e):"previous"===_0x5d37ac?(_0xd5a38e.setMonth(_0xd5a38e.getMonth()-1), _0xd5a38e.setDate(1), _0xd5a38e):"month"!==_0x5d37ac?new Date(0):(_0xd5a38e.setDate(1), _0xd5a38e);
  })(_0x11e413); function _0x8f9317(_0x2ef3db, _0x4c0251) {
    const _0x2986ac=_0x4c0251.split(',')[0].match(/data:([^;]+)/)?.[1]||"application/octet-stream"; if(window.IS_ANDROID_APP&&window.androidSaveFile) {
      const _0x33d9fa=window.androidSaveFile(_0x4c0251, _0x2ef3db, _0x2986ac); return _0x33d9fa&&_0x33d9fa.success?(toast('success', "تم حفظ الملف في مجلد NORYX"), true):(toast("error", 'تعذر\x20حفظ\x20الملف'), false);
    }
    const _0x4ea365=document.createElement('a'); return _0x4ea365.href=_0x4c0251, _0x4ea365.download=_0x2ef3db, document.body["appendChild"](_0x4ea365), _0x4ea365.click(), _0x4ea365.remove(), true;
  }
  function _0x162150(_0x4d0c21, _0x44ecb6) {
    const _0x4e4ac6=window.XlsxWriter?.["createXlsxDataUrl"](_0x44ecb6, "Noryx"); _0x4e4ac6?_0x8f9317(_0x4d0c21, _0x4e4ac6):toast("error", 'تعذر\x20إنشاء\x20ملف\x20Excel');
  }
  let _0x3de06e=false; async function _0x311290(_0x5c57c7, _0x3edfe2) {
    if(_0x3de06e)return; _0x3de06e=true; const _0x4b39b7=document.getElementById('tradePrint'), _0x4e3bfe=_0x4b39b7.style["display"]; _0x4b39b7.style['display']="block"; const _0x4e467a=document.createElement("div"), _0x5432cc=_0x3edfe2[0]||[]; _0x4e467a.style["cssText"]="position:fixed;left:-100000px;top:0;width:900px;background:#fff;color:#111;padding:28px;z-index:-1;font-family:Arial,sans-serif;direction:"+('en'===_0x524efd()?"ltr":'rtl'), _0x4e467a.innerHTML="<h1 style=\"color:#0B2A5B;margin-top:0\">Noryx — "+_0x4d191b(_0x5c57c7)+"</h1><p>"+_0x4d191b(_0x62dec0())+"</p><table style=\"width:100%;border-collapse:collapse\"><thead><tr>"+_0x5432cc.map(_0x85c756=>"<th style=\"border:1px solid #aaa;padding:10px;text-align:"+('en'===_0x524efd()?"left":"right")+";background:#eef4ff\">"+_0x4d191b(_0x85c756)+"</th>").join('')+"</tr></thead><tbody>"+_0x3edfe2.slice(1).map(_0x1020da=>"<tr>"+_0x1020da.map(_0x3a1ad2=>"<td style=\"border:1px solid #ccc;padding:10px;text-align:"+('en'===_0x524efd()?'left':"right")+'\x22>'+_0x4d191b(_0x3a1ad2)+"</td>").join('')+"</tr>").join('')+"</tbody></table>", _0x4b39b7.appendChild(_0x4e467a); try {
      if(!window.html2canvas)throw new Error('html2canvas\x20unavailable'); await new Promise(_0x3eb04f=>requestAnimationFrame(()=>requestAnimationFrame(_0x3eb04f))); const _0x6ce9a8=(await window.html2canvas(_0x4e467a, {
        'scale':Math.min(2, window.devicePixelRatio||1.5), 'backgroundColor':'#fff', 'useCORS':true, 'logging':false, 'removeContainer':true
      })).toDataURL("image/png"); _0x8f9317('debtix-'+safeFileName(_0x5c57c7)+'-'+_0x62dec0()+".png", _0x6ce9a8);
    }
    catch(_0xf0e86f) {
      console.error("Trade PNG export failed", _0xf0e86f), toast("error", 'en'===_0x524efd()?'Could\x20not\x20create\x20PNG':"تعذر إنشاء صورة PNG");
    }
    finally {
      _0x4e467a.remove(), _0x4b39b7.style["display"]=_0x4e3bfe, _0x3de06e=false;
    }
  }
  const _0x1b8b5a=async _0x218f47=> {
    let _0x42a4cc='', _0x520b30=false; if(_0x218f47 instanceof Blob?(_0x42a4cc=URL.createObjectURL(_0x218f47), _0x520b30=true):_0x42a4cc=String(_0x218f47||''), !_0x42a4cc)return''; try {
      const _0x2628aa=await(_0x20041f=_0x42a4cc, new Promise((_0x350d6a, _0x73e42a)=> {
        const _0x21a318=new Image(); _0x21a318.onload=()=>_0x350d6a(_0x21a318), _0x21a318.onerror=()=>_0x73e42a(new Error('image-decode-failed')), _0x21a318.src=_0x20041f;
      })), _0x182b46=_0x2628aa.naturalWidth||_0x2628aa.width, _0x3494bb=_0x2628aa.naturalHeight||_0x2628aa.height; if(!_0x182b46||!_0x3494bb)throw new Error("image-empty"); let _0xf42fa4=900, _0x4e5d69=''; for(let _0x4156e1=0; _0x4156e1<6; _0x4156e1++) {
        const _0x3831b0=Math.min(1, _0xf42fa4/Math.max(_0x182b46, _0x3494bb)), _0x4a6732=Math.max(1, Math.round(_0x182b46*_0x3831b0)), _0x42cca3=Math.max(1, Math.round(_0x3494bb*_0x3831b0)), _0x5770d2=document.createElement("canvas"); _0x5770d2.width=_0x4a6732, _0x5770d2.height=_0x42cca3; const _0x42decb=_0x5770d2.getContext('2d'); _0x42decb.fillStyle='#ffffff', _0x42decb.fillRect(0, 0, _0x4a6732, _0x42cca3), _0x42decb.drawImage(_0x2628aa, 0, 0, _0x4a6732, _0x42cca3); for(const _0x17db29 of[0.82, 0.72, 0.62, 0.52, 0.42]) {
          const _0x1d974c=_0x5770d2.toDataURL("image/jpeg", _0x17db29); if(_0x4e5d69=_0x1d974c, _0x1d974c.length<=160000)return _0x1d974c;
        }
        _0xf42fa4=Math.round(0.75*_0xf42fa4);
      }
      if(_0x4e5d69&&_0x4e5d69.length<=240000)return _0x4e5d69; throw new Error("image-too-large");
    }
    finally {
      _0x520b30&&URL.revokeObjectURL(_0x42a4cc);
    }
    var _0x20041f;
  }; window.DebtixTradeImage= {
    'compress':_0x1b8b5a, 'maxChars':160000
  }; let _0x57a153=false; const _0x35c9b7=(_0x597d4e, _0x28eafb)=> {
    const _0x30dc64= {
    }; return _0x597d4e.forEach(_0x34d5e2=> {
      const _0x200d79=String(_0x34d5e2.currencyCode||"UNSPECIFIED").trim()||'UNSPECIFIED', _0x1ffe4b=Number(_0x28eafb(_0x34d5e2)); Number.isFinite(_0x1ffe4b)&&(_0x30dc64[_0x200d79]=(_0x30dc64[_0x200d79]||0)+_0x1ffe4b);
    }), _0x30dc64;
  }, _0xce427=_0x2e3753=>Object.entries(_0x2e3753).filter(([, _0xbb5cba])=>Math.abs(_0xbb5cba)>0.000001).map(([_0x232b6a, _0x54db8f])=>'UNSPECIFIED'===_0x232b6a?_0x573107(_0x54db8f)+'\x20(العملة\x20غير\x20محددة)':"function"==typeof formatCurrencyAmount?formatCurrencyAmount(_0x54db8f, _0x232b6a):_0x573107(_0x54db8f)+'\x20'+_0x232b6a).join('،\x20'), _0x486158=()=>[..._0x2db1c4().filter(_0x3151fe=>String(_0x3151fe.supplierId||'')), ..._0x574caa().filter(_0x2a601e=>("supplier"===_0x2a601e.type||!_0x2a601e.type)&&String(_0x2a601e.supplierId||''))], _0x30c055=(_0x8c1d1f, _0x25ecc8, _0x3e70f8='')=> {
    const _0x12333d=String(_0x25ecc8??''); return "<div class=\"trade-card "+_0x3e70f8+"\"><div class=\"label\">"+_0x8c1d1f+"</div><div class=\"value\">"+('number'==typeof _0x25ecc8?new Intl[("NumberFormat")]('en'===_0x524efd()?'en-US':"ar-YE", {
      'maximumFractionDigits':0, 'numberingSystem':"latn"
    }).format(_0x25ecc8):/^(?:0(?:\.0+)?%?|0\s*\/\s*0)$/['test'](_0x12333d.trim())?'':_0x12333d)+"</div></div>";
  }; function _0x3ede78() {
    const _0x503311=_0xefbe75.supplierFilter["toLowerCase"](), _0xa7e693=_0x4053f7().filter(_0xaf548d=>((_0xaf548d.name||'')+'\x20'+(_0xaf548d.company||'')+'\x20'+(_0xaf548d.phone||'')).toLowerCase().includes(_0x503311)), _0x4759e4=_0x486158(), _0x5c9626='en'===_0x524efd(), _0x498942=(_0xfc037, _0x296306)=>_0x5c9626?_0x296306:_0xfc037, _0x1dfa12=_0x141cdc=>null!=_0x141cdc&&''!==_0x141cdc&&Number.isFinite(Number(_0x141cdc)), _0x475b92=(_0x5710a5, _0x197be7)=> {
      const _0x2d7c56= {
      }; return _0x5710a5.forEach(_0x3c2250=> {
        const _0x2c7cdc=_0x197be7(_0x3c2250); if(!_0x1dfa12(_0x2c7cdc))return; const _0x4c0249=String(_0x3c2250.currencyCode||"UNSPECIFIED").trim()||"UNSPECIFIED"; _0x2d7c56[_0x4c0249]=(_0x2d7c56[_0x4c0249]||0)+Number(_0x2c7cdc);
      }), Object.entries(_0x2d7c56).map(([_0x20b7bf, _0xb69c6])=>((_0x5637f7, _0x2fb88d)=>"UNSPECIFIED"===_0x2fb88d?_0x573107(_0x5637f7)+" (العملة غير محددة)":"function"==typeof formatCurrencyAmount?formatCurrencyAmount(Number(_0x5637f7), _0x2fb88d):_0x573107(_0x5637f7)+'\x20'+_0x2fb88d)(_0xb69c6, _0x20b7bf)).join('،\x20');
    }, _0x268bee=document.getElementById("supplierList"); _0x268bee&&(_0x268bee.innerHTML=_0xa7e693.length?_0xa7e693.map(_0x3e88ad=> {
      const _0x4b5675=_0x4d191b(_0x3e88ad.id), _0xdaa975=_0x4759e4.filter(_0x40cfa1=>String(_0x40cfa1.supplierId||'')===String(_0x3e88ad.id||'')), _0x596181=_0x475b92(_0xdaa975, _0x4c050f=>_0x4c050f.total), _0xc1326f=_0x475b92(_0xdaa975, _0x538d93=>_0x538d93.paid), _0x309ac8=_0xdaa975.filter(_0x531d90=>_0x1dfa12(_0x531d90.total)&&_0x1dfa12(_0x531d90.paid)).map(_0x3f0315=>({
        ..._0x3f0315, '_statementDue':Math.max(0, Number(_0x3f0315.total)-Number(_0x3f0315.paid))
      })), _0x1f5178=_0x475b92(_0x309ac8, _0x186ec2=>_0x186ec2._statementDue), _0x33b643=[_0x596181?"<span>"+_0x498942('إجمالي\x20المشتريات', 'Purchases')+": <b>"+_0x4d191b(_0x596181)+"</b></span>":'', _0xc1326f?"<span>"+_0x498942("المدفوع المسجل", "Recorded paid")+": <b>"+_0x4d191b(_0xc1326f)+"</b></span>":'', _0x1f5178?"<span>"+_0x498942('المتبقي\x20من\x20بيانات\x20الشراء', "Purchase balance")+": <b>"+_0x4d191b(_0x1f5178)+'</b></span>':''].filter(Boolean).join(''), _0x7a1e8b=[_0x3e88ad.phone?_0x498942("الهاتف", "Phone")+':\x20'+_0x4d191b(_0x3e88ad.phone):'', _0x3e88ad.company?_0x4d191b(_0x3e88ad.company):''].filter(Boolean).join('\x20·\x20'); return "<article class=\"trade-row sale-operation-row supplier-operation-row\" data-supplier-card-id=\""+_0x4b5675+"\"><div class=\"sale-operation-content\" dir=\""+(_0x5c9626?"ltr":"rtl")+"\"><div class=\"sale-operation-heading\"><div><h3>"+_0x4d191b(_0x3e88ad.name||'')+"</h3>"+(_0x7a1e8b?"<small>"+_0x7a1e8b+"</small>":'')+"</div><span class=\"sale-operation-badge\">"+_0x498942('مورد', 'Supplier')+"</span></div>"+(_0x33b643?'<div\x20class=\x22sale-payment-info\x20supplier-finance-summary\x22>'+_0x33b643+'</div>':'')+"</div><div class=\"row-actions sale-actions\"><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-edit-s=\""+_0x4b5675+"\" aria-label=\""+_0x498942("تعديل المورد", "Edit supplier")+"\"><img class=\"sale-action-icon\" src=\"icons/svg/edit.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x498942("تعديل", "Edit")+"</span></button><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-supplier-statement=\""+_0x4b5675+"\" aria-label=\""+_0x498942("كشف حساب المورد", 'Supplier\x20statement')+"\"><img class=\"sale-action-icon\" src=\"icons/svg/file-image.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x498942("كشف الحساب", "Statement")+'</span></button><button\x20type=\x22button\x22\x20class=\x22trade-btn\x20danger\x20sale-action-btn\x22\x20data-del-s=\x22'+_0x4b5675+'\x22\x20aria-label=\x22'+_0x498942("حذف المورد", 'Delete\x20supplier')+"\"><img class=\"sale-action-icon\" src=\"icons/svg/trash-solid-full.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x498942("حذف", "Delete")+"</span></button></div></article>";
    }).join(''):_0x40f8bf(_0x5c9626?"No suppliers yet":"لا يوجد موردون بعد"));
  }
  function _0x5a5bbc() {
    const _0x3f124a=_0xefbe75.productFilter["toLowerCase"](), _0x3994d5=_0x1d24cc().filter(_0xfd86ab=>((_0xfd86ab.name||'')+'\x20'+(_0xfd86ab.category||'')).toLowerCase().includes(_0x3f124a)), _0x24cdd4=document.getElementById('productList'); if(!_0x24cdd4)return; const _0xec0bf9='en'===_0x524efd(), _0x30bf6a=(_0x4fe55b, _0x4e601f)=>_0xec0bf9?_0x4e601f:_0x4fe55b, _0x4ab159=_0x2caad5=>new Intl[("NumberFormat")](_0xec0bf9?"en-US":"ar-YE", {
      'maximumFractionDigits':6, 'numberingSystem':"latn"
    }).format(Number(_0x2caad5)||0), _0xfbe6eb=_0x223be3=>_0x573107(_0x223be3), _0x1d2693=_0x17178f=>''+(Number(_0x17178f)>0?'+':Number(_0x17178f)<0?'−':'')+_0x4ab159(Math.abs(Number(_0x17178f)||0)), _0x3673cf=window.DebtixInventoryLedger, _0xd5c507=_0x5e550a(), _0x342db7=_0x2db1c4(), _0x834167=_0x574caa(), _0x3506b5=_0x4ea99a(), _0x5f3368=_0x5e77f7('returns'); _0x24cdd4.innerHTML=_0x3994d5.length?_0x3994d5.map(_0x1e9a34=> {
      const _0x4e7868=_0x3673cf.summarizeProduct({
        'product':_0x1e9a34, 'movements':_0xd5c507, 'purchases':_0x342db7, 'invoices':_0x834167, 'sales':_0x3506b5, 'returns':_0x5f3368
      }), _0x3f2dd9=_0x4d191b(_0x4e7868.primaryUnit), _0x571ae9=_0x4ab159(_0x4e7868.currentStock)+'\x20'+_0x3f2dd9, _0x104b0a=_0x4e7868.history['length']?_0x4e7868.history["map"](_0x4f35db=> {
        const _0x4210f5='in'===_0x4f35db.type, _0x374cbd=_0x4f35db.reason||(_0x4f35db.saleId?_0x30bf6a("بيع", "Sale"):_0x4f35db.purchaseId?_0x30bf6a("شراء", 'Purchase'):_0x4f35db.invoiceId?_0x30bf6a("فاتورة مورد", "Supplier invoice"):_0x4f35db.returnId?_0x30bf6a("مرتجع", "Return"):_0x4210f5?_0x30bf6a("إضافة مخزون", "Stock added"):_0x30bf6a("إخراج مخزون", "Stock removed")); return "<div class=\"inventory-history-row "+(_0x4210f5?"inventory-history-in":'inventory-history-out')+"\"><div><strong>"+(_0x4210f5?'↑':'↓')+'\x20'+_0x4d191b(_0x374cbd)+"</strong><small>"+_0x4d191b(_0x39f55f(_0x4f35db.date||'—'))+(_0x4f35db.sourceId?" · "+_0x4d191b(_0x4f35db.sourceId):'')+"</small></div><strong>"+(_0x4210f5?'+':'−')+_0x4ab159(_0x4f35db.qty)+'\x20'+_0x4d191b(_0x4f35db.unit||_0x1e9a34.unit||'وحدة')+'</strong></div>';
      }).join(''):'<div\x20class=\x22trade-empty\x22>'+_0x30bf6a("لا توجد حركات مسجلة لهذا الصنف", "No stock movements recorded for this item")+"</div>", _0x4d1d4a=_0x4e7868.byUnit["filter"](_0x1183a2=>_0x1183a2.unit!==_0x4e7868.primaryUnit&&(_0x1183a2.inbound||_0x1183a2.outbound)).length?"<div class=\"inventory-product-breakdown\"><strong>"+_0x30bf6a("أرصدة محفوظة بوحدات أخرى، دون تحويل أو جمع", 'Balances\x20in\x20other\x20units,\x20kept\x20separate')+'</strong>'+_0x4e7868.byUnit["map"](_0x3daed8=>"<div><span>"+_0x4d191b(_0x3daed8.unit)+"</span><strong>"+_0x1d2693(_0x3daed8.balance)+'\x20'+_0x4d191b(_0x3daed8.unit)+"</strong></div>").join('')+"</div>":'', _0x4b8ec3=null==_0x4e7868.averageCost["cost"]?'—':_0xfbe6eb(_0x4e7868.averageCost['cost']), _0x5e6731=''+_0xfbe6eb(_0x4e7868.realizedProfit["profit"])+(_0x4e7868.realizedProfit['incomplete']?" · "+_0x30bf6a('بيانات\x20تاريخية\x20غير\x20مكتملة', "historical data incomplete"):''), _0x4e1395=null==_0x4e7868.expectedProfit?'—':_0xfbe6eb(_0x4e7868.expectedProfit), _0x833b06=_0x1e9a34.category?_0x30bf6a("صنف "+_0x1e9a34.category, 'Product\x20'+_0x1e9a34.category):_0x30bf6a("صنف بدون تصنيف", "Uncategorized product"); return "<article class=\"trade-row inventory-product-card\"><div class=\"inventory-product-heading\"><div class=\"inventory-product-identity\">"+(_0x1e9a34.imageData?"<img class=\"inventory-product-image\" src=\""+_0x4d191b(_0x1e9a34.imageData)+"\" alt=\""+_0x4d191b(_0x1e9a34.name)+'\x22>':"<div class=\"inventory-product-image inventory-product-image-placeholder\" aria-hidden=\"true\"><i class=\"fa-solid fa-box\"></i></div>")+"<div><h3>"+_0x4d191b(_0x1e9a34.name)+" <small>("+_0x3f2dd9+")</small></h3><p>"+_0x4d191b(_0x833b06)+'</p></div></div><div\x20class=\x22inventory-stock-highlight\x22><span>'+_0x30bf6a('متوفر', "Available")+"</span><strong>"+_0x571ae9+"</strong></div></div><div class=\"inventory-product-metrics\"><div class=\"inventory-product-metric inventory-up\"><small>"+_0x30bf6a("الزيادة", 'Increased')+"</small><strong>+"+_0x4ab159(_0x4e7868.inbound)+'\x20'+_0x3f2dd9+"</strong></div><div class=\"inventory-product-metric inventory-down\"><small>"+_0x30bf6a("النقص", "Decreased")+"</small><strong>−"+_0x4ab159(_0x4e7868.outbound)+'\x20'+_0x3f2dd9+"</strong></div><div class=\"inventory-product-metric\"><small>"+_0x30bf6a('صافي\x20الحركة', "Net movement")+"</small><strong>"+_0x1d2693(_0x4e7868.net)+'\x20'+_0x3f2dd9+"</strong></div><div class=\"inventory-product-metric\"><small>"+_0x30bf6a("آخر دخول للمخزون", "Last stock receipt")+"</small><strong>"+_0x4d191b(_0x39f55f(_0x4e7868.lastReceipt||'—'))+"</strong></div></div>"+_0x4d1d4a+"<div class=\"inventory-money-facts\"><span>"+_0x30bf6a("سعر الشراء الحالي", "Current purchase price")+"<strong>"+_0xfbe6eb(_0x1e9a34.buyPrice)+"</strong></span><span>"+_0x30bf6a("سعر البيع الحالي", "Current sale price")+"<strong>"+_0xfbe6eb(_0x1e9a34.sellPrice)+"</strong></span><span>"+_0x30bf6a("متوسط تكلفة التوريد المرجح", "Weighted average cost")+"<strong>"+_0x4b8ec3+"</strong></span><span>"+_0x30bf6a('الربح\x20المحقق\x20من\x20المبيعات', "Realized sales profit")+'<strong>'+_0x5e6731+"</strong></span><span>"+_0x30bf6a("الربح المتوقع للمخزون الحالي", 'Expected\x20profit\x20on\x20current\x20stock')+"<strong>"+_0x4e1395+"</strong></span></div><details><summary>"+_0x30bf6a("سجل الحركات الكامل", 'Complete\x20movement\x20history')+'\x20·\x20'+_0x4e7868.history["length"]+"</summary><div class=\"inventory-history-list\">"+_0x104b0a+'</div></details><div\x20class=\x22row-actions\x22><button\x20class=\x22trade-btn\x20secondary\x22\x20data-edit-p=\x22'+_0x4d191b(_0x1e9a34.id)+'\x22>'+_0x30bf6a("تعديل", "Edit")+"</button><button class=\"trade-btn danger\" data-del-p=\""+_0x4d191b(_0x1e9a34.id)+'\x22>'+_0x30bf6a("حذف", "Delete")+"</button></div></article>";
    }).join(''):_0x40f8bf(_0x30bf6a("لا توجد أصناف بعد", "No products yet"));
  }
  const _0x40f8bf=_0x9046bf=>'<div\x20class=\x22trade-empty\x22>'+_0x9046bf+"</div>"; function _0x1dcdf3() {
    const _0x1fdcbe=_0xefbe75.period, _0x24ace5=_0x2db1c4().filter(_0x4091e7=>_0x29d5b1(_0x4091e7.date, _0x1fdcbe)), _0x542156=_0x4ea99a().filter(_0x430eb7=>_0x29d5b1(_0x430eb7.date, _0x1fdcbe)), _0x584dcb=_0x35c9b7(_0x542156, _0x51d995=>_0x262e58(_0x51d995).total), _0x318a09=_0x35c9b7(_0x24ace5, _0x261113=>Number(_0x261113.total||0)), _0x57ca0e= {
    }; _0x542156.forEach(_0x8784db=> {
      const _0x311434=_0x262e58(_0x8784db), _0x288ad1=String(_0x8784db.currencyCode||effectiveCurrencyCode()), _0x2d6dc6=_0x57ca0e[_0x288ad1]|| {
        'value':0, 'incomplete':false
      }; true===_0x311434.costComplete?_0x2d6dc6.value+=Number(_0x311434.total||0)-Number(_0x311434.cost||0):_0x2d6dc6.incomplete=true, _0x57ca0e[_0x288ad1]=_0x2d6dc6;
    }); const _0x565d99=_0x35572e=>_0xce427(_0x35572e)||'0', _0x1db962=Object.entries(_0x57ca0e).map(([_0x1333b8, _0x140315])=>''+_0x496733(_0x140315.value, _0x1333b8)+(_0x140315.incomplete?" · الربح غير مكتمل":'')).join('،\x20')||'0', _0x28fc8e=Object.entries(_0x584dcb).map(([_0x517fcb, _0x206197])=>'<tr><td>المبيعات</td><td>'+_0x496733(_0x206197, _0x517fcb)+"</td></tr>").join(''), _0x11ddf5=Object.entries(_0x318a09).map(([_0x571012, _0x59fe86])=>"<tr><td>المشتريات</td><td>"+_0x496733(_0x59fe86, _0x571012)+"</td></tr>").join(''), _0x2c961a=Object.entries(_0x57ca0e).map(([_0x5b732d, _0x2bdba2])=>"<tr><td>الأرباح · "+_0x4d191b(_0x5b732d)+"</td><td>"+(_0x2bdba2.incomplete?'غير\x20مكتمل':_0x496733(_0x2bdba2.value, _0x5b732d))+"</td></tr>").join(''); document.getElementById('reportContent').innerHTML="<div class=\"trade-cards\">"+_0x30c055("المبيعات حسب العملة", _0x565d99(_0x584dcb), "green")+_0x30c055("المشتريات حسب العملة", _0x565d99(_0x318a09), "amber")+_0x30c055("الربح حسب العملة", _0x1db962, "green")+_0x30c055("هامش الربح", "حسب العملة")+"</div><div class=\"trade-section\"><h2>ملخص الفترة · العملات مفصولة</h2><table class=\"trade-report-table\"><tr><th>البند</th><th>القيمة والعملة</th></tr>"+_0x28fc8e+_0x11ddf5+_0x2c961a+"<tr><td>عدد المبيعات</td><td>"+_0x542156.length+"</td></tr><tr><td>عدد المشتريات</td><td>"+_0x24ace5.length+"</td></tr></table></div>";
  }
  function _0x3ee7e7(_0x2e8556) {
    return window.NoryxSalesModel?.["itemsForSale"]?window.NoryxSalesModel["itemsForSale"](_0x2e8556|| {
    }, _0x1d24cc()):[];
  }
  function _0x262e58(_0x2d4cd2) {
    const _0x3edb72=window.NoryxSalesModel?.["invoiceAmounts"]?window.NoryxSalesModel["invoiceAmounts"](_0x2d4cd2|| {
    }, _0x1d24cc()): {
      'items':[], 'total':Number(_0x2d4cd2?.['total']||0), 'cost':null, 'costComplete':false, 'paid':null, 'remaining':null
    }; if(_0x2d4cd2?.["customerId"]) {
      const _0x46ff40=_0x360bfd(_0x2d4cd2); if(null!=_0x46ff40.paidAmount&&Number.isFinite(Number(_0x46ff40.paidAmount))) {
        const _0x10f358=Math.max(0, Math.min(Number(_0x3edb72.total||0), Number(_0x46ff40.paidAmount))); return {
          ..._0x3edb72, 'paid':_0x10f358, 'remaining':Math.max(0, Number(_0x3edb72.total||0)-_0x10f358)
        };
      }
    }
    return _0x3edb72;
  }
  function _0x496733(_0x116c16, _0x70b432) {
    const _0x1e8a19=Number(_0x116c16); if(!Number.isFinite(_0x1e8a19))return'—'; try {
      if("function"==typeof window.formatCurrencyAmount)return window.formatCurrencyAmount(_0x1e8a19, _0x70b432||effectiveCurrencyCode());
    }
    catch(_0x3d27a6) {
    }
    const _0x93af81="function"==typeof window.currencyLabelForCode?window.currencyLabelForCode(_0x70b432||effectiveCurrencyCode()):_0x70b432||''; return''+new Intl[("NumberFormat")]('en-US', {
      'maximumFractionDigits':6, 'numberingSystem':"latn"
    }).format(_0x1e8a19)+(_0x93af81?'\x20'+_0x93af81:'');
  }
  function _0x4b65d6(_0x44d2fa) {
    if(null==_0x44d2fa||''===_0x44d2fa)return''; const _0x75e043=Number(_0x44d2fa); if(!Number.isFinite(_0x75e043))return _0x10795e(_0x44d2fa); try {
      if("function"==typeof window.formatDisplayNumber)return window.formatDisplayNumber(_0x75e043);
    }
    catch(_0x4dcb31) {
    }
    return new Intl[("NumberFormat")]("en-US", {
      'maximumFractionDigits':6, 'numberingSystem':'latn'
    }).format(_0x75e043);
  }
  function _0x39f55f(_0x4d04bf) {
    const _0x2380b3=String(_0x4d04bf??'').trim(); return _0x2380b3?'function'==typeof window.formatSystemDate?window.formatSystemDate(_0x2380b3):_0x10795e(_0x2380b3):'';
  }
  function _0xf483aa(_0x1da388, _0x2fb7ee, _0x3149e8, _0x286dcd) {
    if(_0x3149e8&&String(_0x3149e8.productId)===String(_0x1da388)&&String(_0x286dcd||'')===String(_0x2fb7ee||'')&&null!=_0x3149e8.costUnit&&''!==_0x3149e8.costUnit&&Number.isFinite(Number(_0x3149e8.costUnit)))return {
      'costUnit':Number(_0x3149e8.costUnit), 'complete':true
    }; const _0x1db2a0=_0x8923b2(_0x1da388); try {
      const _0x8c1c8b=window.DebtixInventoryLedger?.["summarizeProduct"]({
        'product':_0x1db2a0, 'movements':_0x5e550a(), 'purchases':_0x2db1c4(), 'invoices':_0x574caa(), 'sales':_0x4ea99a(), 'returns':_0x5e77f7('returns')
      }), _0x453730=(_0x8c1c8b?.["averageCost"]?.["byCurrency"]||[]).find(_0x5f1eb7=>String(_0x5f1eb7.currencyCode||"UNSPECIFIED")===String(_0x2fb7ee||"UNSPECIFIED")); if(_0x453730&&Number.isFinite(Number(_0x453730.cost)))return {
        'costUnit':Number(_0x453730.cost), 'complete':true
      }; if(String(_0x2fb7ee||'')===String(effectiveCurrencyCode()||'')&&Number.isFinite(Number(_0x8c1c8b?.['averageCost']?.["cost"])))return {
        'costUnit':Number(_0x8c1c8b.averageCost["cost"]), 'complete':true
      };
    }
    catch(_0x38cfb9) {
    }
    const _0x564dc8=String(_0x1db2a0.currencyCode||''), _0x1417a0=String(effectiveCurrencyCode()||''); if(null!=_0x1db2a0.buyPrice&&''!==_0x1db2a0.buyPrice&&(_0x564dc8&&_0x564dc8===_0x2fb7ee||!_0x564dc8&&_0x1417a0===_0x2fb7ee)) {
      const _0x4d2994=Number(_0x1db2a0.buyPrice); if(Number.isFinite(_0x4d2994)&&_0x4d2994>=0)return {
        'costUnit':_0x4d2994, 'complete':true
      };
    }
    return {
      'costUnit':null, 'complete':false
    };
  }
  function _0x4fd801(_0x235e22) {
    if(Array.isArray(_0x235e22))return _0x235e22; if('string'==typeof _0x235e22)try {
      const _0x10b4a1=JSON.parse(_0x235e22); return Array.isArray(_0x10b4a1)?_0x10b4a1:[];
    }
    catch(_0x5c7a91) {
    }
    return[];
  }
  function _0x360bfd(_0x6ea90e) {
    if(!_0x6ea90e?.["customerId"]||!window.Android||"function"!=typeof Android.getInvoices)return {
      'syncId':String(_0x6ea90e?.["customerInvoiceSyncId"]||''), 'invoiceNumber':_0x6ea90e?.["customerInvoiceNumber"]||'', 'paidAmount':null!=_0x6ea90e?.["paid"]&&Number.isFinite(Number(_0x6ea90e.paid))?Number(_0x6ea90e.paid):null
    }; const _0x41bc73=_0x3ee7e7(_0x6ea90e), _0xd110e8=[]; try {
      const _0x2ff9bf=JSON.parse(Android.getInvoices()||'[]'); if(_0x6ea90e.customerInvoiceSyncId) {
        const _0x4d777a=(Array.isArray(_0x2ff9bf)?_0x2ff9bf:[]).find(_0x294f7c=>String(_0x294f7c.syncId||'')===String(_0x6ea90e.customerInvoiceSyncId)); if(_0x4d777a)return {
          'syncId':String(_0x4d777a.syncId), 'invoiceNumber':_0x4d777a.invoiceNumber||_0x6ea90e.customerInvoiceNumber||'', 'paidAmount':null!=_0x4d777a.paidAmount&&Number.isFinite(Number(_0x4d777a.paidAmount))?Number(_0x4d777a.paidAmount):null!=_0x6ea90e.paid&&Number.isFinite(Number(_0x6ea90e.paid))?Number(_0x6ea90e.paid):null, 'initialPaidAmount':_0x4d777a.initialPaidAmount, 'externalPaidAmount':_0x4d777a.externalPaidAmount
        };
      }
      for(const _0x407472 of Array.isArray(_0x2ff9bf)?_0x2ff9bf:[]) {
        if("debt"!==String(_0x407472.type||'')||String(_0x407472.customerId||'')!==String(_0x6ea90e.customerId||''))continue; if(String(_0x407472.date||'')!==String(_0x6ea90e.date||'')||Math.abs(Number(_0x407472.amount||0)-Number(_0x6ea90e.total||0))>0.000001)continue; if(String(_0x407472.currencyCode||"UNSPECIFIED")!==String(_0x6ea90e.currencyCode||effectiveCurrencyCode()))continue; if(Math.abs(Number(_0x407472.discount||0))>0.000001)continue; const _0x9c5242="بيع "+(1===_0x41bc73.length?_0x41bc73[0].productName:"عدة أصناف"); if(_0x407472.reason&&String(_0x407472.reason)!==_0x9c5242)continue; const _0x1436cd=_0x4fd801(_0x407472.items); let _0x110e7d=false; if(_0x1436cd.length) {
          if(_0x41bc73.length===_0x1436cd.length) {
            const _0x5adafa=_0x1436cd.slice(); _0x110e7d=_0x41bc73.every(_0x2c5a0e=> {
              const _0x365008=_0x5adafa.findIndex(_0x590c6c=>String(_0x590c6c.productId||'')===String(_0x2c5a0e.productId||'')&&Math.abs(Number(_0x590c6c.qty??_0x590c6c.quantity??0)-Number(_0x2c5a0e.qty||0))<0.000001&&Math.abs(Number(_0x590c6c.unitPrice||0)-Number(_0x2c5a0e.unitPrice||0))<0.000001); return!(_0x365008<0)&&(_0x5adafa.splice(_0x365008, 1), true);
            });
          }
        }
        else _0x110e7d=1===_0x41bc73.length&&String(_0x407472.reason||'')==="بيع "+_0x41bc73[0].productName; _0x110e7d&&_0x407472.syncId&&_0xd110e8.push(_0x407472);
      }
    }
    catch(_0x38e756) {
      console.warn("Unable to resolve legacy sale invoice", _0x38e756);
    }
    return 1===_0xd110e8.length? {
      'syncId':String(_0xd110e8[0].syncId), 'invoiceNumber':_0xd110e8[0].invoiceNumber||'', 'paidAmount':null!=_0xd110e8[0].paidAmount&&Number.isFinite(Number(_0xd110e8[0].paidAmount))?Number(_0xd110e8[0].paidAmount):null, 'initialPaidAmount':_0xd110e8[0].initialPaidAmount, 'externalPaidAmount':_0xd110e8[0].externalPaidAmount
    }
    :_0x6ea90e.customerInvoiceSyncId? {
      'syncId':String(_0x6ea90e.customerInvoiceSyncId), 'invoiceNumber':_0x6ea90e.customerInvoiceNumber||'', 'paidAmount':null!=_0x6ea90e.paid&&Number.isFinite(Number(_0x6ea90e.paid))?Number(_0x6ea90e.paid):null, 'error':"linked-record-not-found"
    }
    : {
      'syncId':'', 'invoiceNumber':'', 'paidAmount':null, 'error':_0xd110e8.length>1?"ambiguous":"missing"
    };
  }
  function _0x8261ea(_0x2b607) {
    const _0xc44803=document.getElementById('saleForm'); if(!_0xc44803)return; const _0x48738d=_0x1d24cc(), _0x42d150=((()=> {
      try {
        return JSON.parse(window.Android?.["getCustomers"]?.()||'[]');
      }
      catch(_0x220d61) {
        return[];
      }
    })()), _0x2dba44=_0x2b607?_0x3ee7e7(_0x2b607):[], _0x3cee6b=_0x2b607?_0x262e58(_0x2b607): {
      'total':0, 'paid':null
    }, _0x266a49=_0x2b607?_0x360bfd(_0x2b607): {
      'syncId':'', 'invoiceNumber':'', 'paidAmount':null
    }; if(_0x2b607&&_0x5e77f7('returns').some(_0x3cbabe=>"sale"===_0x3cbabe.returnKind&&String(_0x3cbabe.originalId||'')===String(_0x2b607.id)))return void toast("error", "لا يمكن تعديل فاتورة لها مرتجع مسجل؛ احتفظ بالسجل وأجرِ عملية تصحيح مستقلة"); if(_0x2b607?.["customerId"]&&!_0x2b607.customerInvoiceSyncId&&_0x266a49.error)return void toast("error", "ambiguous"===_0x266a49.error?'تعذر\x20تحديد\x20فاتورة\x20العميل\x20المرتبطة\x20بهذا\x20البيع\x20بشكل\x20فريد؛\x20لم\x20يُفتح\x20التعديل\x20لتجنب\x20إنشاء\x20قيد\x20مكرر':"تعذر العثور على فاتورة العميل القديمة المرتبطة بهذا البيع؛ راجع حساب العميل قبل التعديل"); const _0x46de5d=_0x2b607?null!=_0x266a49.paidAmount?Number(_0x266a49.paidAmount):null!=_0x3cee6b.paid?_0x3cee6b.paid:'cash'===_0x2b607.invoiceType?Number(_0x3cee6b.total||0):0:0, _0x2c1355=_0x42d150.map(_0x1e74f0=>"<option value=\""+_0x4d191b(_0x1e74f0.id)+'\x22>'+_0x4d191b(_0x1e74f0.name)+"</option>").join(''); _0xc44803.hidden=false, _0xc44803.dataset['saleInvoiceUi']='multi-v3', _0xc44803.innerHTML="<h2>"+(_0x2b607?'تعديل\x20فاتورة\x20مبيعات':'فاتورة\x20مبيعات\x20جديدة')+"</h2><form class=\"trade-form\" data-sale-invoice-form data-ui-version=\"multi-v3\">\n      <div class=\"grid\">\n        <div><label>العميل</label><select name=\"party\"><option value=\"\">بيع مباشر</option>"+_0x2c1355+'</select></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div><label>التاريخ</label><input\x20name=\x22date\x22\x20type=\x22date\x22\x20value=\x22'+_0x4d191b(_0x2b607?.['date']||_0x62dec0())+'\x22\x20required></div>\x0a\x20\x20\x20\x20\x20\x20</div>\x0a\x20\x20\x20\x20\x20\x20<section\x20class=\x22sale-items-section\x22><div\x20class=\x22sale-items-heading\x22><strong>بنود\x20الفاتورة</strong><button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x22\x20data-sale-add-item>+\x20أصناف</button></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22sale-item-columns-head\x22><span>الصنف</span><span>الكمية</span><span>السعر</span><span>الإجمالي</span></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20data-sale-items-list></div>\x0a\x20\x20\x20\x20\x20\x20</section>\x0a\x20\x20\x20\x20\x20\x20<div\x20class=\x22grid\x22>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div><label>إجمالي\x20الفاتورة</label><div\x20class=\x22sale-invoice-total-display\x22\x20role=\x22textbox\x22\x20aria-readonly=\x22true\x22\x20aria-live=\x22polite\x22><span\x20data-sale-invoice-total-number>0</span><bdi\x20data-sale-invoice-total-currency></bdi></div><input\x20name=\x22invoiceTotal\x22\x20type=\x22hidden\x22\x20value=\x220\x22></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div><label>المدفوع</label><div\x20class=\x22amount-currency-field\x22><input\x20name=\x22paid\x22\x20id=\x22salePaid\x22\x20data-amount-field=\x22true\x22\x20type=\x22text\x22\x20inputmode=\x22decimal\x22\x20value=\x22'+_0x4d191b(0===Number(_0x46de5d)?'':_0x46de5d)+"\" placeholder=\"0\"><select name=\"currencyCode\" id=\"tradeCurrency\" aria-label=\"العملة\"></select></div></div>\n        <div><label>المتبقي</label><input name=\"remaining\" type=\"text\" readonly value=\"0\"></div>\n      </div>\n      <button type=\"submit\" class=\"trade-btn green\">"+(_0x2b607?"حفظ التعديل":"حفظ الفاتورة")+'</button>\x0a\x20\x20\x20\x20\x20\x20<button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x22\x20data-close=\x22saleForm\x22>إلغاء</button>\x0a\x20\x20\x20\x20</form>'; const _0x3a5795=_0xc44803.querySelector('form'), _0x221424=_0x3a5795.querySelector('#tradeCurrency'); fillCurrencySelect(_0x221424), _0x221424.value=_0x2b607?.['currencyCode']||effectiveCurrencyCode(), bindAmountCurrencyField(_0x3a5795.elements["paid"], _0x221424); const _0x37a70b=_0x3a5795.querySelector("[data-sale-items-list]"), _0x2d4174=_0xf15256=> {
      const _0x10aa7a=document.createElement("div"); var _0x580870; _0x10aa7a.className='sale-item-row', _0x10aa7a.dataset["saleItemRow"]='1', _0x10aa7a.dataset["itemId"]=_0xf15256?.["itemId"]||_0xf15256?.['lineId']||_0xf15256?.['id']||_0x24c9bb(), _0x10aa7a.innerHTML="<div class=\"sale-item-fields\">\n        <div><label>الصنف</label><select data-sale-product required>"+(_0x580870=_0xf15256?.["productId"], "<option value=\"\">اختر الصنف</option>"+(_0x48738d.some(_0x2ab8a3=>String(_0x2ab8a3.id)===String(_0x580870))||!_0x580870?'':"<option value=\""+_0x4d191b(_0x580870)+"\" selected>صنف محفوظ سابقاً ("+_0x4d191b(_0x580870)+")</option>")+_0x48738d.map(_0x39fd06=>"<option value=\""+_0x4d191b(_0x39fd06.id)+'\x22>'+_0x4d191b(_0x39fd06.name||_0x39fd06.id)+"</option>").join(''))+'</select></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div><label>الكمية</label><input\x20data-sale-qty\x20type=\x22text\x22\x20inputmode=\x22decimal\x22\x20value=\x22'+_0x4d191b(_0xf15256?.["qty"]??_0xf15256?.["quantity"]??'')+'\x22\x20placeholder=\x220\x22\x20required></div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div><label>السعر</label><input\x20data-sale-price\x20data-amount-field=\x22true\x22\x20type=\x22text\x22\x20inputmode=\x22decimal\x22\x20value=\x22'+_0x4d191b(_0xf15256?.["unitPrice"]??'')+"\" placeholder=\"0.00\" required><small class=\"sale-currency-note\" data-sale-currency></small></div>\n        <div><label>الإجمالي</label><div class=\"sale-line-total\" data-sale-line-total>—</div></div>\n      </div><button type=\"button\" class=\"trade-btn danger sale-item-remove\" data-sale-remove-item>حذف الصنف</button>"; const _0x285163=_0x10aa7a.querySelector("[data-sale-product]"); return _0xf15256?.["productId"]&&(_0x285163.value=String(_0xf15256.productId)), _0x10aa7a;
    }, _0x3e3a54=()=> {
      const _0x287be2=[..._0x37a70b.querySelectorAll("[data-sale-item-row]")]; let _0x55af07=0; _0x287be2.forEach(_0x20f251=> {
        _0x55af07+=(_0x3a29dc=> {
          const _0x1d67b5=_0x8923b2(_0x3a29dc.querySelector('[data-sale-product]').value), _0x388a14=_0x5773f8(_0x3a29dc.querySelector("[data-sale-qty]").value), _0x2d43a9=_0x5773f8(_0x3a29dc.querySelector('[data-sale-price]').value), _0x18a2ce=Number.isFinite(_0x388a14)&&Number.isFinite(_0x2d43a9)?_0x388a14*_0x2d43a9:0; return _0x3a29dc.querySelector("[data-sale-line-total]").textContent=_0x388a14>0&&_0x2d43a9>=0?_0x496733(_0x18a2ce, _0x221424.value):'—', _0x3a29dc.querySelector('[data-sale-currency]').textContent="function"==typeof window.currencyLabelForCode?window.currencyLabelForCode(_0x221424.value):_0x221424.value, _0x3a29dc.querySelector("[data-sale-remove-item]").hidden=_0x37a70b.children["length"]<=1, {
            'product':_0x1d67b5, 'qty':_0x388a14, 'price':_0x2d43a9, 'total':_0x18a2ce
          };
        })(_0x20f251).total;
      }); const _0x5e39ae=_0x55af07||0; _0x3a5795.elements["invoiceTotal"].value=_0x496733(_0x5e39ae, _0x221424.value); const _0x180b00=_0x3a5795.querySelector("[data-sale-invoice-total-number]"), _0x1509a6=_0x3a5795.querySelector('[data-sale-invoice-total-currency]'); _0x180b00&&(_0x180b00.textContent="function"==typeof window.formatDisplayNumber?window.formatDisplayNumber(_0x5e39ae):String(_0x5e39ae)), _0x1509a6&&(_0x1509a6.textContent="function"==typeof window.currencyLabelForCode?window.currencyLabelForCode(_0x221424.value):_0x221424.value); const _0xb4a853=_0x3a5795.elements['paid'].value["trim"](), _0x10dd95=_0xb4a853?_0x5773f8(_0xb4a853):0; _0x3a5795.elements['remaining'].value=_0x10dd95>_0x55af07?"المدفوع أكبر من الإجمالي":_0x496733(Math.max(0, _0x55af07-_0x10dd95), _0x221424.value), _0x3a5795.elements["remaining"].setCustomValidity(_0x10dd95>_0x55af07?"المدفوع لا يمكن أن يتجاوز إجمالي الفاتورة":'');
    }; (_0x2dba44.length?_0x2dba44:[{
    }]).forEach(_0x52a060=>_0x37a70b.appendChild(_0x2d4174(_0x52a060))), _0x3a5795.querySelector("[name=party]").value=_0x2b607?.["customerId"]||'', _0x3e3a54(), _0x3a5795.querySelector("[data-sale-add-item]").onclick=()=> {
      _0x37a70b.appendChild(_0x2d4174({
      })), _0x3e3a54();
    }, _0x37a70b.addEventListener("click", _0x43b695=> {
      if(!_0x43b695.target["closest"]('[data-sale-remove-item]'))return; const _0x283d59=_0x43b695.target["closest"]("[data-sale-item-row]"); _0x37a70b.children["length"]>1&&_0x283d59.remove(), _0x3e3a54();
    }), _0x37a70b.addEventListener("input", _0x25cae4=> {
      _0x25cae4.target["matches"]("[data-sale-qty], [data-sale-price]")&&_0x3e3a54();
    }), _0x37a70b.addEventListener("change", _0x2d6d80=> {
      if(_0x2d6d80.target["matches"]('[data-sale-product]')) {
        const _0x2bda04=_0x2d6d80.target["closest"]("[data-sale-item-row]"), _0xf7a260=_0x8923b2(_0x2d6d80.target['value']), _0xfbf84=_0x2bda04.querySelector("[data-sale-price]"); null==_0xf7a260.sellPrice||''===_0xf7a260.sellPrice||_0xfbf84.value||String(_0x221424.value)!==String(effectiveCurrencyCode())||(_0xfbf84.value=_0xf7a260.sellPrice);
      }
      _0x3e3a54();
    }), _0x3a5795.elements["paid"].addEventListener("input", _0x3e3a54); let _0x1e1871=_0x221424.value; _0x221424.addEventListener("change", ()=> {
      _0x1e1871&&_0x1e1871!==_0x221424.value&&(_0x37a70b.querySelectorAll("[data-sale-price]").forEach(_0x540ae0=> {
        _0x540ae0.value='';
      }), _0x3a5795.elements["paid"].value=''), _0x1e1871=_0x221424.value, _0x3e3a54();
    }), _0x3a5795.onsubmit=_0x59c2ff=> {
      if(_0x59c2ff.preventDefault(), _0xa7877c())return void _0x582863(); const _0x5f481=_0x3a5795.querySelector("[type=\"submit\"]"); if(!_0x5f481.disabled) {
        _0x5f481.disabled=true; try {
          const _0x5c26b2=[..._0x37a70b.querySelectorAll("[data-sale-item-row]")]; if(!_0x5c26b2.length)throw new Error("أضف صنفاً واحداً على الأقل إلى الفاتورة"); const _0x1d9221=String(_0x221424.value||effectiveCurrencyCode()), _0x40791d=_0x2b607||null, _0x292aae=new Map(_0x3ee7e7(_0x40791d).map(_0x19cb0c=>[String(_0x19cb0c.itemId), _0x19cb0c])), _0x244bc9=[]; for(const _0x175e97 of _0x5c26b2) {
            const _0x3180c3=String(_0x175e97.querySelector("[data-sale-product]").value||''), _0x4e7e01=_0x8923b2(_0x3180c3), _0x7ac6ee=_0x5773f8(_0x175e97.querySelector("[data-sale-qty]").value), _0x20d2e8=_0x5773f8(_0x175e97.querySelector("[data-sale-price]").value); if(!_0x3180c3||!Number.isFinite(_0x7ac6ee)||_0x7ac6ee<=0||!Number.isFinite(_0x20d2e8)||_0x20d2e8<0)throw new Error("تحقق من الصنف والكمية والسعر في كل بند"); const _0x1596ca=String(_0x175e97.dataset["itemId"]||_0x24c9bb()), _0x557802=_0x292aae["get"](_0x1596ca), _0x5b68d6=String(_0x4e7e01.unit||_0x557802?.['unit']||'وحدة').trim()||"وحدة", _0x5c21e8=_0xf483aa(_0x3180c3, _0x1d9221, _0x557802, _0x40791d?.["currencyCode"]), _0x8f3cb2=_0x5c21e8.complete?_0x7ac6ee*_0x5c21e8.costUnit:null; _0x244bc9.push({
              'itemId':_0x1596ca, 'productId':_0x3180c3, 'productName':String(_0x4e7e01.name||_0x557802?.["productName"]||''), 'unit':_0x5b68d6, 'qty':_0x7ac6ee, 'unitPrice':_0x20d2e8, 'total':_0x7ac6ee*_0x20d2e8, 'costUnit':_0x5c21e8.costUnit, 'cost':_0x8f3cb2, 'currencyCode':_0x1d9221
            });
          }
          const _0x686d48=_0x244bc9.reduce((_0x16e198, _0x31b4f9)=>_0x16e198+_0x31b4f9.total, 0), _0x3566de=_0x3a5795.elements["paid"].value["trim"]()?_0x5773f8(_0x3a5795.elements["paid"].value):0; if(!Number.isFinite(_0x3566de)||_0x3566de<0||_0x3566de-_0x686d48>0.000001)throw new Error("المدفوع يجب أن يكون بين صفر وإجمالي الفاتورة"); const _0x1c3d22=Math.min(_0x686d48, _0x3566de), _0xc142a8=_0x40791d?_0x5e550a().filter(_0x417f4a=>String(_0x417f4a.saleId||'')===String(_0x40791d.id)):[], _0xb77045=new Map(); _0xc142a8.filter(_0x3618c5=>"out"===_0x3618c5.type).forEach(_0x215342=> {
            const _0x4e961f=String(_0x215342.productId)+'\x00'+String(_0x215342.unit||"وحدة"); _0xb77045["set"](_0x4e961f, (_0xb77045["get"](_0x4e961f)||0)+Number(_0x215342.qty||0));
          }); const _0x19f21d=new Map(); _0x244bc9.forEach(_0x116b11=> {
            const _0x39d217=_0x116b11.productId+'\x00'+_0x116b11.unit; _0x19f21d['set'](_0x39d217, (_0x19f21d["get"](_0x39d217)||0)+_0x116b11.qty);
          }); for(const [_0x1a3a06, _0x6008c2]of _0x19f21d) {
            const [_0x4ca0b5]=_0x1a3a06.split('\x00'); if(_0x6008c2>_0x5c28ad(_0x4ca0b5)+(_0xb77045['get'](_0x1a3a06)||0)+0.000001)throw new Error("لا يمكن إتمام الفاتورة لأن الكمية المطلوبة تتجاوز المخزون المتاح");
          }
          let _0x5cf326=_0x40791d?_0x360bfd(_0x40791d): {
            'syncId':'', 'invoiceNumber':''
          }; if(_0x40791d?.["customerId"]&&!_0x40791d.customerInvoiceSyncId&&!_0x5cf326.syncId)throw new Error('تعذر\x20ربط\x20فاتورة\x20العميل\x20القديمة\x20بأمان؛\x20لم\x20يُحفظ\x20التعديل\x20لتجنب\x20تكرار\x20الدين'); const _0x381700=_0x244bc9.every(_0x5b5189=>null!=_0x5b5189.cost&&Number.isFinite(Number(_0x5b5189.cost))), _0x1423e8=_0x244bc9.reduce((_0x3b5de5, _0x41dbe1)=>_0x3b5de5+(null==_0x41dbe1.cost?0:Number(_0x41dbe1.cost)), 0), _0x2b0f8c=String(_0x3a5795.elements["party"].value||''); if(_0x40791d?.["customerId"]&&String(_0x40791d.customerId)!==_0x2b0f8c)throw new Error('لا\x20يمكن\x20تغيير\x20العميل\x20في\x20فاتورة\x20مرتبطة\x20بحسابه؛\x20أنشئ\x20فاتورة\x20جديدة\x20لتجنب\x20تغيير\x20سجل\x20الدين'); const _0x553796=_0x42d150.find(_0x475ba6=>String(_0x475ba6.id)===_0x2b0f8c)|| {
          }, _0x5e295c=Date.now(), _0x59d0bc= {
            'id':String(_0x40791d?.['id']||_0x24c9bb()), 'customerId':_0x2b0f8c, 'customer':_0x553796.name||'', 'invoiceType':_0x686d48>0&&_0x1c3d22>=_0x686d48-0.000001?'cash':"credit", 'items':_0x244bc9, 'total':_0x686d48, 'cost':_0x1423e8, 'costComplete':_0x381700, 'paid':_0x1c3d22, 'paidAmount':_0x1c3d22, 'remaining':Math.max(0, _0x686d48-_0x1c3d22), 'paymentStatus':_0x1c3d22>=_0x686d48-0.000001?"مدفوعة":_0x1c3d22>0?'مدفوعة\x20جزئياً':"غير مدفوعة", 'currencyCode':_0x1d9221, 'date':String(_0x3a5795.elements["date"].value||_0x62dec0()), 'createdAt':_0x40791d?.["createdAt"]||_0x5e295c, 'modifiedAt':_0x5e295c, 'customerInvoiceSyncId':_0x5cf326.syncId||_0x40791d?.["customerInvoiceSyncId"]||'', 'customerInvoiceNumber':_0x5cf326.invoiceNumber||_0x40791d?.["customerInvoiceNumber"]||''
          }; 1===_0x244bc9.length?Object.assign(_0x59d0bc, {
            'productId':_0x244bc9[0].productId, 'productName':_0x244bc9[0].productName, 'unit':_0x244bc9[0].unit, 'qty':_0x244bc9[0].qty, 'unitPrice':_0x244bc9[0].unitPrice
          }):_0x59d0bc.productName=_0x244bc9.length+'\x20أصناف'; const _0x13d796=_0x244bc9.map(_0x1d6d34=>({
            'id':_0x24c9bb(), 'productId':_0x1d6d34.productId, 'productName':_0x1d6d34.productName, 'unit':_0x1d6d34.unit, 'type':"out", 'qty':_0x1d6d34.qty, 'value':_0x1d6d34.total, 'reason':"بيع", 'sourceType':"sale", 'date':_0x59d0bc.date, 'saleId':_0x59d0bc.id, 'saleItemId':_0x1d6d34.itemId, 'currencyCode':_0x1d9221, 'createdAt':_0x5e295c, 'modifiedAt':_0x5e295c
          })); if(_0x245bc5) {
            if("function"!=typeof Android.saveTradeSaleBundle)throw new Error("يتطلب حفظ فاتورة المبيعات تحديث التطبيق إلى النسخة الجديدة"); const _0x3270f8=_0xc142a8.map(_0x21b7e8=>({
              'entityType':"movements", 'recordId':String(_0x21b7e8.id), 'payload': {
                ..._0x21b7e8, 'deletedAt':_0x5e295c, 'modifiedAt':_0x5e295c
              }, 'createdAt':_0x21b7e8.createdAt||_0x5e295c, 'modifiedAt':_0x5e295c, 'deletedAt':_0x5e295c
            })); let _0x437665; _0x3270f8.push({
              'entityType':"sales", 'recordId':_0x59d0bc.id, 'payload':_0x59d0bc, 'createdAt':_0x59d0bc.createdAt, 'modifiedAt':_0x5e295c
            }), _0x13d796.forEach(_0x28f301=>_0x3270f8.push({
              'entityType':"movements", 'recordId':_0x28f301.id, 'payload':_0x28f301, 'createdAt':_0x5e295c, 'modifiedAt':_0x5e295c
            })); try {
              _0x437665=JSON.parse(Android.saveTradeSaleBundle(JSON.stringify(_0x3270f8), JSON.stringify({
                ..._0x59d0bc, 'action':'upsert'
              }))||'{}');
            }
            catch(_0x267d72) {
              throw new Error("تعذر تحديث فاتورة البيع وحساب العميل");
            }
            if(true!==_0x437665.success)throw new Error(_0x437665.message||"تعذر حفظ فاتورة البيع وحساب العميل"); _0x59d0bc.customerInvoiceSyncId=String(_0x437665.customerInvoiceSyncId||''), _0x59d0bc.customerInvoiceNumber=_0x437665.invoiceNumber||_0x59d0bc.customerInvoiceNumber||'', _0x19188c=null, window.Sync?.["requestPush"]?.(250), window.androidAutoBackup?.();
          }
          else {
            if(_0xc142a8.forEach(_0x56b82b=>_0x215bf1("movements", _0x56b82b.id)), !_0x510645("sales", _0x59d0bc))throw new Error('تعذر\x20حفظ\x20الفاتورة\x20على\x20هذا\x20الجهاز'); for(const _0x8bb61f of _0x13d796)if(!_0x510645("movements", _0x8bb61f))throw new Error("تعذر حفظ حركة صنف في المخزون");
          }
          toast('success', _0x40791d?'تم\x20تعديل\x20فاتورة\x20المبيعات\x20وحساب\x20العميل':'تم\x20حفظ\x20فاتورة\x20المبيعات'), _0xefbe75.editKind=null, _0xefbe75.editId=null, _0xc44803.hidden=true, _0x2a5bfe();
        }
        catch(_0x433428) {
          console.error("Sale invoice save failed", _0x433428), _0x433428?.['restoreGuard']||toast("error", _0x433428?.["message"]||"تعذر حفظ فاتورة المبيعات");
        }
        finally {
          _0x5f481.disabled=false;
        }
      }
    };
  }
  function _0x2aa11b(_0x37f2e2) {
    if("sale"===_0x37f2e2)return void _0x8261ea(null); const _0x269fc2="sale"===_0x37f2e2, _0x129f92=document.getElementById(_0x269fc2?"saleForm":"purchaseForm"), _0x2f997b=_0x1d24cc(), _0x121d19=_0x4053f7(), _0x31da31=((()=> {
      try {
        return _0x269fc2?JSON.parse(window.Android?.["getCustomers"]?.()||'[]'):[];
      }
      catch(_0x27772f) {
        return[];
      }
    })()); _0x129f92.hidden=false, _0x129f92.innerHTML="<h2>"+(_0x269fc2?"تسجيل عملية بيع":'تسجيل\x20عملية\x20شراء')+"</h2><form class=\"trade-form\"><div class=\"grid\"><div><label>الصنف *</label><select name=\"productId\">"+_0x2f997b.map(_0x450f4d=>"<option value=\""+_0x450f4d.id+'\x22>'+_0x4d191b(_0x450f4d.name)+"</option>").join('')+"</select></div><div><label>"+(_0x269fc2?"العميل":"المورد")+"</label>"+(_0x269fc2?"<select name=\"party\"><option value=\"\">بيع مباشر</option>"+_0x31da31.map(_0x1a4ff2=>"<option value=\""+_0x1a4ff2.id+'\x22>'+_0x4d191b(_0x1a4ff2.name)+"</option>").join('')+'</select>':"<select name=\"party\"><option value=\"\">شراء مباشر</option>"+_0x121d19.map(_0x226143=>"<option value=\""+_0x226143.id+'\x22>'+_0x4d191b(_0x226143.name)+"</option>").join('')+"</select>")+(_0x269fc2?"<div><label>نوع البيع</label><select name=\"invoiceType\"><option value=\"cash\">نقدي</option><option value=\"credit\">آجل / دين</option></select></div>":'')+'</div><div><label>الكمية\x20*</label><input\x20name=\x22qty\x22\x20type=\x22text\x22\x20inputmode=\x22decimal\x22\x20placeholder=\x22مثال:\x20٢٣٫٠١\x22\x20required></div><div><label>'+(_0x269fc2?"سعر بيع الحبة":"سعر شراء الحبة")+" *</label><div class=\"amount-currency-field\"><input name=\"unit\" data-amount-field=\"true\" type=\"text\" inputmode=\"decimal\" required placeholder=\"0.00\"><select name=\"currencyCode\" id=\"tradeCurrency\" aria-label=\"العملة\"></select></div></div><div><label>"+(_0x269fc2?"تكلفة الشراء للحبة":"المدفوع للمورد")+"</label><input name=\"extra\" type=\"text\" inputmode=\"decimal\" value=\"\"></div><div><label>التاريخ</label><input name=\"date\" type=\"date\" value=\""+_0x62dec0()+"\"></div></div><button type=\"submit\" class=\"trade-btn "+(_0x269fc2?"green":"amber")+'\x22>حفظ</button>\x20<button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x22\x20data-close=\x22'+(_0x269fc2?"saleForm":"purchaseForm")+"\">إلغاء</button></form>", fillCurrencySelect(_0x129f92.querySelector('#tradeCurrency')), bindAmountCurrencyField(_0x129f92.querySelector("[name=unit]"), _0x129f92.querySelector("#tradeCurrency")), _0x129f92.querySelector("form").onsubmit=_0x219fc0=> {
      _0x219fc0.preventDefault(); const _0x15ea98=new FormData(_0x219fc0.target), _0x4dbb0a=_0x15ea98["get"]("productId"), _0x1acce7=_0x5773f8(_0x15ea98['get']("qty")), _0x27be8a=_0x5773f8(_0x15ea98["get"]('unit')), _0x591416=_0x5773f8(_0x15ea98["get"]("extra")); if(!_0x1acce7||_0x1acce7<=0||!Number.isFinite(_0x1acce7))return void toast("error", "يرجى إدخال كمية صالحة"); const _0x566329=_0x269fc2?"sales":"purchases", _0x4c565e=_0xefbe75.editKind===_0x566329?_0x5e77f7(_0x566329).find(_0x5a848f=>String(_0x5a848f.id)===String(_0xefbe75.editId)):null, _0x4cd0a8=_0x4c565e?_0x5e550a().filter(_0x2d69c2=>String(_0x2d69c2.saleId||_0x2d69c2.purchaseId||'')===String(_0x4c565e.id)):[], _0x176247=_0x4cd0a8[0]||null; if(_0x4c565e&&_0x5e77f7('returns').some(_0x521b90=>_0x521b90.returnKind===(_0x269fc2?"sale":'purchase')&&String(_0x521b90.originalId)===String(_0x4c565e.id)))return void toast("error", "لا يمكن تعديل عملية لها مرتجع مسجل؛ احتفظ بالسجل وأجرِ عملية تصحيح مستقلة"); const _0x246deb=String(_0x8923b2(_0x4dbb0a).unit||"وحدة").trim(), _0xb61b5c=_0x269fc2&&_0x4c565e&&String(_0x4c565e.productId)===String(_0x4dbb0a)?_0x4cd0a8.filter(_0x54a97c=>"out"===_0x54a97c.type&&String(_0x54a97c.productId)===String(_0x4dbb0a)&&String(_0x54a97c.unit||_0x246deb).trim()===_0x246deb).reduce((_0xa7c828, _0x2e0f50)=>_0xa7c828+(Number(_0x2e0f50.qty)||0), 0):0; if(_0x269fc2&&_0x1acce7>_0x5c28ad(_0x4dbb0a)+_0xb61b5c)return void toast('error', "لا يمكن أن يصبح المخزون سالباً"); if(!_0x269fc2&&'in'===_0x176247?.["type"]) {
        const _0x10acea=String(_0x176247.unit||_0x8923b2(_0x176247.productId).unit||"وحدة").trim(), _0x2bdee6=_0x4cd0a8.filter(_0x17c81d=>'in'===_0x17c81d.type&&String(_0x17c81d.productId)===String(_0x176247.productId)&&String(_0x17c81d.unit||_0x10acea).trim()===_0x10acea).reduce((_0xc9a97a, _0x58b654)=>_0xc9a97a+(Number(_0x58b654.qty)||0), 0); if(_0x5c28ad(_0x176247.productId)-(_0x10acea===String(_0x8923b2(_0x176247.productId).unit||"وحدة").trim()?_0x2bdee6:0)+(String(_0x176247.productId)===String(_0x4dbb0a)&&_0x10acea===_0x246deb?_0x1acce7:0)<0)return void toast("error", 'لا\x20يمكن\x20تعديل\x20الشراء\x20لأن\x20ذلك\x20يجعل\x20رصيد\x20الصنف\x20سالباً');
      }
      const _0x489ea5=_0x121d19.find(_0x283565=>String(_0x283565.id)===String(_0x15ea98['get']("party"))), _0x2ef4e2=_0x4c565e, _0xfb6fdf= {
        'id':_0x2ef4e2?_0x2ef4e2.id:_0x24c9bb(), 'productId':_0x4dbb0a, 'productName':_0x8923b2(_0x4dbb0a).name||'', 'unit':_0x246deb, 'currencyCode':selectedCurrencyCode("tradeCurrency"), 'qty':_0x1acce7, 'date':_0x15ea98['get']("date")||_0x62dec0(), 'createdAt':_0x2ef4e2?.["createdAt"]||Date.now(), 'modifiedAt':Date.now()
      }; if(_0x2ef4e2&&_0x4cd0a8.forEach(_0x1bff6f=>_0x215bf1('movements', _0x1bff6f.id)), _0x269fc2) {
        _0xfb6fdf.customerId=_0x15ea98["get"]("party")||'', _0xfb6fdf.customer=_0x31da31.find(_0x195050=>String(_0x195050.id)===String(_0x15ea98["get"]("party")))?.["name"]||'', _0xfb6fdf.invoiceType=_0x15ea98['get']("invoiceType")||'cash', _0xfb6fdf.unitPrice=_0x27be8a, _0xfb6fdf.total=_0x1acce7*_0x27be8a, _0xfb6fdf.cost=_0x1acce7*(_0x591416||Number(_0x8923b2(_0x4dbb0a).buyPrice||0)); if(false===(!(_0xfb6fdf.customerId&&!_0x2ef4e2&&window.Android&&"function"==typeof window.Android['addDebt'])||window.Android["addDebt"](String(_0xfb6fdf.customerId), String(_0xfb6fdf.total), 'بيع\x20'+(_0x8923b2(_0x4dbb0a).name||''), _0xfb6fdf.date, '0', new Date().toTimeString().slice(0, 5), '', _0xfb6fdf.invoiceType, JSON.stringify([{
          'productId':_0x4dbb0a, 'name':_0x8923b2(_0x4dbb0a).name||'', 'qty':_0x1acce7, 'unitPrice':_0x27be8a, 'total':_0xfb6fdf.total
        }]), _0xfb6fdf.currencyCode||selectedCurrencyCode("tradeCurrency"))))return void toast('error', "تعذر تسجيل البيع في حساب العميل"); if(!_0x510645("sales", _0xfb6fdf))return; !_0x2ef4e2&&window.DebtixCompanyLedger?.['recordMovement']('income', _0xfb6fdf.total, _0xfb6fdf.date, _0xfb6fdf.customer, "بيع "+(_0x8923b2(_0x4dbb0a).name||''), _0xfb6fdf.id), !_0x2ef4e2||_0x4cd0a8.length?_0x510645('movements', {
          'id':_0x24c9bb(), 'productId':_0x4dbb0a, 'productName':_0x8923b2(_0x4dbb0a).name||'', 'unit':_0xfb6fdf.unit, 'type':"out", 'qty':_0x1acce7, 'value':_0xfb6fdf.total, 'reason':'بيع', 'sourceType':"sale", 'date':_0xfb6fdf.date, 'saleId':_0xfb6fdf.id, 'createdAt':Date.now(), 'modifiedAt':Date.now()
        }):toast("info", "تم تحديث العملية القديمة دون ترحيل حركة مخزون تاريخية مفقودة");
      }
      else {
        const _0x3e46a4=String(_0x15ea98['get']('party')||''); if(_0xfb6fdf.supplierId=_0x3e46a4, _0xfb6fdf.supplierName=_0x489ea5?.['name']||(_0x3e46a4&&_0x2ef4e2&&String(_0x2ef4e2.supplierId||'')===_0x3e46a4?_0x2ef4e2.supplierName:''), _0xfb6fdf.unitCost=_0x27be8a, _0xfb6fdf.total=_0x1acce7*_0x27be8a, _0xfb6fdf.paid=Math.min(_0xfb6fdf.total, _0x591416), !_0x510645("purchases", _0xfb6fdf))return; !_0x2ef4e2&&window.DebtixCompanyLedger?.['recordMovement']('expense', _0xfb6fdf.total, _0xfb6fdf.date, _0xfb6fdf.supplierName, "شراء "+(_0x8923b2(_0x4dbb0a).name||''), _0xfb6fdf.id), !_0x2ef4e2||_0x4cd0a8.length?_0x510645('movements', {
          'id':_0x24c9bb(), 'productId':_0x4dbb0a, 'productName':_0x8923b2(_0x4dbb0a).name||'', 'unit':_0xfb6fdf.unit, 'type':'in', 'qty':_0x1acce7, 'value':_0xfb6fdf.total, 'reason':"شراء", 'sourceType':"purchase", 'date':_0xfb6fdf.date, 'purchaseId':_0xfb6fdf.id, 'createdAt':Date.now(), 'modifiedAt':Date.now()
        }):toast("info", 'تم\x20تحديث\x20العملية\x20القديمة\x20دون\x20ترحيل\x20حركة\x20مخزون\x20تاريخية\x20مفقودة');
      }
      toast("success", _0x2ef4e2?"تم تعديل العملية بنجاح":"تم حفظ العملية بنجاح"), _0xefbe75.editKind=null, _0xefbe75.editId=null, _0x129f92.hidden=true, _0x2a5bfe();
    };
  }
  function _0x197ff5(_0x4fa369) {
    const _0x1bf91b=_0x4053f7().find(_0x480794=>String(_0x480794.id)===String(_0x4fa369))|| {
    }, _0x310201=document.getElementById("supplierForm"); _0x310201.hidden=false, _0x310201.innerHTML="<h2>"+(_0x4fa369?'تعديل\x20مورد':"إضافة مورد")+"</h2><form class=\"trade-form\"><div class=\"grid\"><div><label>الاسم *</label><input name=\"name\" required value=\""+_0x4d191b(_0x1bf91b.name)+"\"></div><div><label>الهاتف</label><input name=\"phone\" value=\""+_0x4d191b(_0x1bf91b.phone)+"\"></div><div><label>الشركة</label><input name=\"company\" value=\""+_0x4d191b(_0x1bf91b.company)+'\x22></div><div><label>العنوان</label><input\x20name=\x22address\x22\x20value=\x22'+_0x4d191b(_0x1bf91b.address)+'\x22></div></div><button\x20class=\x22trade-btn\x22>حفظ</button></form>', _0x310201.querySelector("form").onsubmit=_0x19d699=> {
      _0x19d699.preventDefault(); const _0x1e06d5=new FormData(_0x19d699.target); _0x510645('suppliers', {
        ..._0x1bf91b, 'id':_0x4fa369||_0x24c9bb(), 'name':_0x1e06d5['get']('name').trim(), 'phone':_0x1e06d5["get"]("phone"), 'company':_0x1e06d5["get"]("company"), 'address':_0x1e06d5['get']("address"), 'createdAt':_0x1bf91b.createdAt||Date.now(), 'modifiedAt':Date.now()
      }), _0x310201.hidden=true, _0x2a5bfe();
    };
  }
  function _0x1c5fab(_0x44f90e) {
    const _0x54cc7c=_0x1d24cc().find(_0x9dfda0=>_0x9dfda0.id===_0x44f90e)|| {
    }, _0x2308e0=document.getElementById("productForm"), _0xd291b5=String(_0x54cc7c.unit||"وحدة"), _0x5b8178=['قطعة', "كيلو", "جرام", "لتر", "متر", 'صندوق', "كرتون", "حبة", "وحدة"].includes(_0xd291b5), _0x4ad96c=_0x5b8178?_0xd291b5:"__custom__"; _0x2308e0.hidden=false, _0x2308e0.innerHTML='<h2>'+(_0x44f90e?"تعديل صنف":"إضافة صنف")+"</h2><form class=\"trade-form\"><div class=\"grid\"><div><label>الاسم *</label><input name=\"name\" required value=\""+_0x4d191b(_0x54cc7c.name)+"\"></div><div><label>التصنيف</label><input name=\"category\" value=\""+_0x4d191b(_0x54cc7c.category)+"\"></div><div><label>الوحدة</label><select name=\"unit\"><option value=\"قطعة\">قطعة</option><option value=\"كيلو\">كيلو</option><option value=\"جرام\">جرام</option><option value=\"لتر\">لتر</option><option value=\"متر\">متر</option><option value=\"صندوق\">صندوق</option><option value=\"كرتون\">كرتون</option><option value=\"حبة\">حبة</option><option value=\"وحدة\">وحدة</option><option value=\"__custom__\">أخرى</option></select><input name=\"customUnit\" type=\"text\" placeholder=\"اكتب الوحدة\" value=\""+(_0x5b8178?'':_0x4d191b(_0xd291b5))+"\" style=\"display:"+(_0x5b8178?"none":'block')+";margin-top:7px\"></div><div><label>الحد الأدنى</label><input name=\"min\" type=\"text\" inputmode=\"decimal\" min=\"0\" value=\""+(_0x54cc7c.minQty??'')+"\"></div><div><label>سعر الشراء</label><input name=\"buy\" type=\"text\" inputmode=\"decimal\" min=\"0\" value=\""+(_0x54cc7c.buyPrice??'')+"\"></div><div><label>سعر البيع</label><input name=\"sell\" type=\"text\" inputmode=\"decimal\" min=\"0\" value=\""+(_0x54cc7c.sellPrice??'')+'\x22></div><div><label>صورة\x20الصنف</label><input\x20name=\x22image\x22\x20type=\x22file\x22\x20accept=\x22image/*\x22><small\x20class=\x22trade-form-hint\x22>اختياري\x20—\x20PNG\x20أو\x20JPG</small>'+(_0x54cc7c.imageData?"<img class=\"product-image-preview\" src=\""+_0x4d191b(_0x54cc7c.imageData)+"\" alt=\"صورة الصنف\">":'')+"</div></div><button class=\"trade-btn\">حفظ</button></form>"; const _0x3dca7b=_0x2308e0.querySelector('select[name=\x22unit\x22]'), _0x1a5e45=_0x2308e0.querySelector("input[name=\"customUnit\"]"); _0x3dca7b.value=_0x4ad96c, _0x3dca7b.onchange=()=> {
      const _0x183952='__custom__'===_0x3dca7b.value; _0x1a5e45.style['display']=_0x183952?"block":"none", _0x183952&&_0x1a5e45.focus();
    }, _0x2308e0.querySelector("form").onsubmit=_0x3849bc=> {
      _0x3849bc.preventDefault(); const _0x4942df=new FormData(_0x3849bc.target), _0x22c07b="__custom__"===_0x4942df["get"]("unit")?String(_0x4942df['get']("customUnit")||'').trim():String(_0x4942df['get']('unit')||"وحدة"); if(!_0x22c07b)return void toast("error", "يرجى إدخال الوحدة"); if(_0x44f90e&&_0x22c07b!==_0xd291b5&&_0x5e550a().some(_0x47ed19=>String(_0x47ed19.productId)===String(_0x44f90e)))return void toast('error', "لا يمكن تغيير وحدة صنف لديه حركات مخزون؛ سجّل الصنف بوحدة جديدة لتجنب خلط الكميات"); const _0x715f1=_0x4942df["get"]('image'), _0x342504=_0x2bb6c8=> {
        _0x510645("products", {
          ..._0x54cc7c, 'id':_0x44f90e||_0x24c9bb(), 'name':String(_0x4942df["get"]("name")||'').trim(), 'category':_0x4942df['get']("category"), 'unit':_0x22c07b, 'minQty':_0x5773f8(_0x4942df["get"]('min')), 'buyPrice':_0x5773f8(_0x4942df['get']("buy")), 'sellPrice':_0x5773f8(_0x4942df["get"]("sell")), 'imageData':_0x2bb6c8||_0x54cc7c.imageData||'', 'createdAt':_0x54cc7c.createdAt||Date.now(), 'modifiedAt':Date.now()
        })&&(_0x2308e0.hidden=true, toast('success', _0x44f90e?"تم تعديل الصنف بنجاح":"تمت إضافة الصنف بنجاح"), _0x2a5bfe());
      }; if(_0x715f1&&_0x715f1.size) {
        const _0x1c893f=_0x3849bc.target['querySelector']('button[type=\x22submit\x22],\x20.trade-btn'); _0x1c893f&&(_0x1c893f.disabled=true), _0x1b8b5a(_0x715f1).then(_0x395e0b=>_0x342504(_0x395e0b))["catch"](()=>toast("error", "تعذر تجهيز صورة الصنف؛ جرّب صورة أخرى"))["finally"](()=> {
          _0x1c893f&&(_0x1c893f.disabled=false);
        });
      }
      else _0x342504('');
    };
  }
  function _0x50104b() {
    const _0x303999=document.getElementById('invoiceForm'), _0x456772=_0x4053f7(), _0x173144=_0x1d24cc(), _0x55f7e8="invoice"===_0xefbe75.editKind?_0x5e77f7("invoices").find(_0x1525c9=>String(_0x1525c9.id)===String(_0xefbe75.editId)):null; _0x55f7e8&&_0x5e77f7("returns").some(_0x33d416=>"purchase"===_0x33d416.returnKind&&'invoices'===_0x33d416.originalSourceType&&String(_0x33d416.originalId)===String(_0x55f7e8.id))?toast("error", "لا يمكن تعديل فاتورة لها مرتجع مسجل؛ احتفظ بالسجل وأجرِ تصحيحًا مستقلًا"):(_0x303999.hidden=false, _0x303999.innerHTML='<h2>إنشاء\x20فاتورة</h2><form\x20class=\x22trade-form\x22><div\x20class=\x22grid\x22><div><label>المورد</label><select\x20name=\x22supplierId\x22>'+_0x456772.map(_0x547a26=>"<option value=\""+_0x547a26.id+'\x22>'+_0x4d191b(_0x547a26.name)+'</option>').join('')+"</select></div><div><label>الصنف</label><select name=\"productId\">"+_0x173144.map(_0x4a3209=>'<option\x20value=\x22'+_0x4a3209.id+'\x22>'+_0x4d191b(_0x4a3209.name)+'</option>').join('')+"</select></div><div><label>الكمية</label><input name=\"qty\" type=\"text\" inputmode=\"decimal\" placeholder=\"مثال: ٢٣٫٠١\" required></div><div><label>الإجمالي</label><input name=\"total\" data-amount-field=\"true\" type=\"text\" inputmode=\"decimal\" required></div><div><label>المدفوع</label><input name=\"paid\" type=\"text\" inputmode=\"decimal\" value=\"\"></div><div><label>العملة</label><select name=\"currencyCode\" id=\"invoiceCurrency\" aria-label=\"العملة\"></select></div><div><label>التاريخ</label><input name=\"date\" type=\"date\" value=\""+_0x62dec0()+"\"></div></div><button class=\"trade-btn\">حفظ</button></form>", fillCurrencySelect(_0x303999.querySelector("#invoiceCurrency")), bindAmountCurrencyField(_0x303999.querySelector('[name=total]'), _0x303999.querySelector("#invoiceCurrency")), _0x303999.querySelector('form').onsubmit=_0x57fb92=> {
      _0x57fb92.preventDefault(); const _0x4f131e=new FormData(_0x57fb92.target), _0x20c680=_0x5773f8(_0x4f131e["get"]("qty")), _0x21b866=_0x5773f8(_0x4f131e['get']("total")); if(!Number.isFinite(_0x20c680)||_0x20c680<=0||!Number.isFinite(_0x21b866)||_0x21b866<0)return void toast("error", 'يرجى\x20إدخال\x20قيمة\x20صالحة؛\x20مثال\x20الكمية\x20٢٣٫٠١'); const _0x46f916=_0x456772.find(_0xe20e5a=>String(_0xe20e5a.id)===String(_0x4f131e["get"]("supplierId"))), _0x39c79c=_0x8923b2(_0x4f131e["get"]("productId")), _0x5dd59f=_0x55f7e8?_0x5e550a().filter(_0x566058=>String(_0x566058.invoiceId||'')===String(_0x55f7e8.id)):[], _0x7025c6=_0x5dd59f[0]||null, _0x2c5340=String(_0x39c79c.unit||'وحدة').trim(), _0x4667d4= {
        'id':_0x55f7e8?_0x55f7e8.id:_0x24c9bb(), 'number':_0x55f7e8?.['number']||String(1000+_0x574caa().length+1), 'type':"supplier", 'supplierId':_0x4f131e['get']('supplierId'), 'supplierName':_0x46f916?.['name']||'', 'productId':_0x4f131e["get"]("productId"), 'productName':_0x39c79c.name||'', 'unit':_0x2c5340, 'currencyCode':selectedCurrencyCode("invoiceCurrency"), 'qty':_0x20c680, 'unitCost':_0x20c680?_0x21b866/_0x20c680:0, 'total':_0x21b866, 'paid':Math.min(_0x21b866, _0x5773f8(_0x4f131e["get"]('paid'))), 'date':_0x4f131e['get']("date")||_0x62dec0(), 'createdAt':_0x55f7e8?.["createdAt"]||Date.now(), 'modifiedAt':Date.now()
      }; if('in'===_0x7025c6?.["type"]) {
        const _0x52f435=_0x8923b2(_0x7025c6.productId), _0x4df906=String(_0x7025c6.unit||_0x52f435.unit||"وحدة").trim(), _0x2d6aee=_0x5dd59f.filter(_0x280b17=>'in'===_0x280b17.type&&String(_0x280b17.productId)===String(_0x7025c6.productId)&&String(_0x280b17.unit||_0x4df906).trim()===_0x4df906).reduce((_0x24f48f, _0x23a49c)=>_0x24f48f+(Number(_0x23a49c.qty)||0), 0); if(_0x5c28ad(_0x7025c6.productId)-(_0x4df906===String(_0x52f435.unit||"وحدة").trim()?_0x2d6aee:0)+(String(_0x7025c6.productId)===String(_0x4667d4.productId)&&_0x4df906===_0x2c5340?_0x20c680:0)<0)return void toast("error", "لا يمكن تعديل الفاتورة لأن ذلك يجعل رصيد المخزون سالباً");
      }
      _0x7025c6&&_0x5e77f7('returns').some(_0x446e4f=>'purchase'===_0x446e4f.returnKind&&"invoices"===_0x446e4f.originalSourceType&&String(_0x446e4f.originalId)===String(_0x55f7e8.id))?toast('error', 'لا\x20يمكن\x20تعديل\x20فاتورة\x20لها\x20مرتجع\x20مسجل'):(_0x5dd59f.forEach(_0x165903=>_0x215bf1("movements", _0x165903.id)), _0x510645('invoices', _0x4667d4)&&(!_0x55f7e8||_0x5dd59f.length?_0x510645('movements', {
        'id':_0x24c9bb(), 'productId':_0x4667d4.productId, 'productName':_0x4667d4.productName, 'unit':_0x2c5340, 'type':'in', 'qty':_0x20c680, 'value':_0x21b866, 'reason':"فاتورة مورد", 'sourceType':"invoice", 'invoiceId':String(_0x4667d4.id), 'date':_0x4667d4.date, 'createdAt':Date.now(), 'modifiedAt':Date.now()
      }):toast('info', "حُفظت الفاتورة القديمة دون إعادة ترحيلها للمخزون حفاظًا على الرصيد؛ استخدم حركة تسوية عند الحاجة"), _0xefbe75.editKind=null, _0xefbe75.editId=null, _0x303999.hidden=true, _0x2a5bfe()));
    });
  }
  function _0x3d6064(_0x520a2d, _0x9dc8ea) {
    const _0x3f98e2=_0x5e77f7(_0x520a2d).find(_0x3b298e=>String(_0x3b298e.id)===String(_0x9dc8ea)); if(!_0x3f98e2)return[]; const _0x55b4c9=String(_0x3f98e2.currencyCode||effectiveCurrencyCode()), _0x569abc="UNSPECIFIED"===_0x55b4c9?"غير محددة":window.currencyLabelForCode?.(_0x55b4c9)||_0x55b4c9, _0x232203=_0x31a55=>null==_0x31a55||''===_0x31a55?'':"UNSPECIFIED"===_0x55b4c9?_0x4b65d6(_0x31a55):_0x496733(_0x31a55, _0x55b4c9); if("sales"!==_0x520a2d)return[['فاتورة\x20شراء', "الصنف", "التاريخ", "الكمية", "سعر الوحدة", "الإجمالي", "التكلفة", 'الربح', 'العملة'], [_0x3f98e2.supplierName||"شراء مباشر", _0x3f98e2.productName||_0x8923b2(_0x3f98e2.productId).name, _0x39f55f(_0x3f98e2.date), _0x4b65d6(_0x3f98e2.qty), _0x232203(_0x3f98e2.unitCost), _0x232203(_0x3f98e2.total), _0x232203(_0x3f98e2.total), '-', _0x569abc]]; const _0x6d6fa5=_0x262e58(_0x3f98e2); return[["العميل", "رقم الفاتورة", "التاريخ", "الصنف", 'الكمية', "سعر البيع", "إجمالي البند", "إجمالي الفاتورة", "المدفوع", "المتبقي", 'العملة'], ..._0x6d6fa5.items['map']((_0xb15c4c, _0x55fd5a)=>[_0x3f98e2.customer||"بيع مباشر", _0x10795e(_0x3f98e2.customerInvoiceNumber||_0x3f98e2.id), _0x39f55f(_0x3f98e2.date), _0xb15c4c.productName||_0x8923b2(_0xb15c4c.productId).name||'—', _0x4b65d6(_0xb15c4c.qty), _0x232203(_0xb15c4c.unitPrice), _0x232203(_0xb15c4c.total), 0===_0x55fd5a?_0x232203(_0x6d6fa5.total):'', 0===_0x55fd5a?_0x232203(_0x6d6fa5.paid):'', 0===_0x55fd5a?_0x232203(_0x6d6fa5.remaining):'', _0x569abc])];
  }
  function _0x19c5d9(_0x5db370, _0x7607b1) {
    const _0x469522=_0x5e77f7(_0x5db370).find(_0x59c053=>String(_0x59c053.id)===String(_0x7607b1)); if(!_0x469522)return; const _0x3a4d90="sales"===_0x5db370?"sale":"purchase"; if(_0x5e77f7("returns").some(_0x3de245=>_0x3de245.returnKind===_0x3a4d90&&String(_0x3de245.originalId)===String(_0x469522.id)))return void toast('error', "لا يمكن تعديل عملية لها مرتجع مسجل؛ احتفظ بالسجل وأجرِ عملية تصحيح مستقلة"); _0xefbe75.editKind=_0x5db370, _0xefbe75.editId=_0x7607b1; const _0xd8f1c7='sales'===_0x5db370?"sale":"purchase"; if("sales"===_0x5db370)return void _0x8261ea(_0x469522); _0x2aa11b(_0xd8f1c7); const _0x3082a0=document.getElementById("sale"===_0xd8f1c7?'saleForm':"purchaseForm").querySelector("form"), _0x17fa91=_0x3082a0.elements['party']; if('sales'!==_0x5db370&&_0x469522.supplierId&&!Array["from"](_0x17fa91.options).some(_0x4b3114=>String(_0x4b3114.value)===String(_3bacbd.supplierId))) {
      const _0x2f2379=document.createElement("option"); _0x2f2379.value=String(_3bacbd.supplierId), _0x2f2379.textContent=String(_3bacbd.supplierName||"مورد مرتبط"), _0x17fa91.appendChild(_0x2f2379);
    }
    _0x3082a0.elements['productId'].value=_0x469522.productId, _0x17fa91.value="sales"===_0x5db370?_0x469522.customerId||'':_0x469522.supplierId||'', _0x3082a0.elements["invoiceType"]&&(_0x3082a0.elements["invoiceType"].value=_0x469522.invoiceType||"cash"), _0x3082a0.elements["qty"].value=_0x469522.qty, _0x3082a0.elements["unit"].value="sales"===_0x5db370?_0x469522.unitPrice:_0x469522.unitCost, _0x3082a0.elements["extra"].value='sales'===_0x5db370?_0x469522.cost/_0x469522.qty||0:_0x469522.paid, _0x3082a0.elements["date"].value=_0x469522.date, _0x3082a0.elements["currencyCode"]&&(_0x3082a0.elements["currencyCode"].value=_0x469522.currencyCode||effectiveCurrencyCode());
  }
  function _0x2a5bfe() {
    !(function() {
      const _0x4c398d=_0x4053f7(), _0x5df955=_0x1d24cc(), _0x2e9ab0=_0x5e550a(), _0x869625=(_0x574caa(), _0x2db1c4()), _0x2062d6=_0x4ea99a(), _0x2c4eba=_0x869625.reduce((_0x19bc71, _0x47f88d)=>_0x19bc71+Number(_0x47f88d.total||0), 0), _0xeacad7=_0x869625.reduce((_0x56eba3, _0x2d83c4)=>_0x56eba3+Number(_0x2d83c4.paid||0), 0), _0x144baa=_0x2062d6.reduce((_0x55db89, _0x487f32)=>_0x55db89+Number(_0x487f32.total||0), 0); document.getElementById('supplierStats').innerHTML=((()=> {
        const _0x2fb080=_0x486158(), _0x548374=_0x48295a=>null!=_0x48295a&&''!==_0x48295a&&Number.isFinite(Number(_0x48295a)), _0x42dc7b=_0xce427(_0x35c9b7(_0x2fb080.filter(_0x19474e=>_0x548374(_0x19474e.total)), _0x3fe15b=>Number(_0x3fe15b.total))), _0x17c7e9=_0xce427(_0x35c9b7(_0x2fb080.filter(_0x29fc1a=>_0x548374(_0x29fc1a.paid)), _0x525934=>Number(_0x525934.paid))), _0x5cc492=_0x2fb080.filter(_0x16d1ed=>_0x548374(_0x16d1ed.total)&&_0x548374(_0x16d1ed.paid)).map(_0x4616f4=>({
          ..._0x4616f4, '_displayDue':Math.max(0, Number(_0x4616f4.total)-Number(_0x4616f4.paid))
        })), _0x2bb0a0=_0xce427(_0x35c9b7(_0x5cc492, _0x3c4e1c=>_0x3c4e1c._displayDue)); return _0x30c055("عدد الموردين", String(_0x4c398d.length))+_0x30c055("إجمالي التوريد", _0x42dc7b||'—', "green")+_0x30c055("المدفوع", _0x17c7e9||'—')+_0x30c055("المستحق", _0x2bb0a0||'—', 'red');
      })()); const _0x577e39=_0x5df955.filter(_0x3a8518=>_0x5c28ad(_0x3a8518.id)>0&&_0x5c28ad(_0x3a8518.id)<=Number(_0x3a8518.minQty||0)).length, _0x2938e8=_0x5df955.filter(_0x174349=>_0x5c28ad(_0x174349.id)<=0).length, _0x2de8fa='en'===_0x524efd(), _0x307678=window.DebtixInventoryLedger["aggregateByUnit"](_0x2e9ab0, _0x5df955), _0x42b132=_0x4a9fc9=>''+(Number(_0x4a9fc9)>0?'+':Number(_0x4a9fc9)<0?'−':'')+(_0xc42df2=>new Intl.NumberFormat(_0x2de8fa?"en-US":"ar-YE", {
        'maximumFractionDigits':6, 'numberingSystem':"latn"
      }).format(Number(_0xc42df2)||0))(Math.abs(Number(_0x4a9fc9)||0)), _0x5b99cf=(_0x5a782e, _0x3a3355, _0x1ec895, _0x92c4d2)=> {
        const _0x5349a4=_0x307678.map(_0x45c6fe=>"<span><small>"+_0x4d191b(_0x45c6fe.unit)+"</small><strong>"+_0x42b132(_0x45c6fe[_0x1ec895])+'\x20'+_0x4d191b(_0x45c6fe.unit)+"</strong></span>").join(''); return "<div class=\"trade-card "+_0x92c4d2+"\"><div class=\"label\">"+(_0x2de8fa?_0x3a3355:_0x5a782e)+"</div><div class=\"value\"><div class=\"inventory-summary-by-unit\">"+(_0x5349a4||'0')+"</div></div></div>";
      }; document.getElementById('inventoryStats').innerHTML=_0x30c055(_0x2de8fa?'Products':"عدد الأصناف", _0x5df955.length)+_0x30c055(_0x2de8fa?"Stock movements":"عدد حركات المخزون", _0x307678.reduce((_0x126f3d, _0x446d94)=>_0x126f3d+_0x446d94.movementCount, 0))+_0x5b99cf("الزيادة حسب الوحدة", "Increases by unit", "inbound", 'green')+_0x5b99cf('النقص\x20حسب\x20الوحدة', "Decreases by unit", "outbound", "red")+_0x5b99cf('صافي\x20الحركة\x20حسب\x20الوحدة', 'Net\x20change\x20by\x20unit', "net", '')+_0x30c055(_0x2de8fa?"Low / out of stock":"منخفض / نافد", _0x577e39+" / "+_0x2938e8, 'amber'), document.getElementById("purchaseStats").innerHTML=_0x30c055("عدد المشتريات", _0x869625.length)+_0x30c055("إجمالي المشتريات", _0x573107(_0x2c4eba), "amber")+_0x30c055("المدفوع", _0x573107(_0xeacad7))+_0x30c055("المتبقي", _0x573107(_0x2c4eba-_0xeacad7), "red"), document.getElementById("salesStats").innerHTML=_0x30c055('عدد\x20المبيعات', _0x2062d6.length)+_0x30c055("إجمالي المبيعات", _0x573107(_0x144baa), 'green'); const _0x221059=_0x47ec15=>null!=_0x47ec15&&''!==_0x47ec15&&Number.isFinite(Number(_0x47ec15)), _0x528b64=_0x35c9b7(_0x869625.filter(_0x4c8ad9=>_0x221059(_0x4c8ad9.total)), _0x3d5f72=>Number(_0x3d5f72.total)), _0x215b52=_0x35c9b7(_0x869625.filter(_0x1761d9=>_0x221059(_0x1761d9.paid)), _0x440847=>Number(_0x440847.paid)), _0x375335=_0x869625.filter(_0x2adb42=>_0x221059(_0x2adb42.remaining)||_0x221059(_0x2adb42.total)&&_0x221059(_0x2adb42.paid)).map(_0x19448f=>({
        ..._0x19448f, '_summaryDue':_0x221059(_0x19448f.remaining)?Number(_0x19448f.remaining):Math.max(0, Number(_0x19448f.total)-Number(_0x19448f.paid))
      })), _0x28366f=_0x35c9b7(_0x375335, _0x4adb08=>_0x4adb08._summaryDue); document.getElementById("purchaseStats").innerHTML=_0x30c055("عدد المشتريات", _0x869625.length)+_0x30c055("إجمالي المشتريات حسب العملة", _0xce427(_0x528b64)||'—', "amber")+_0x30c055("المدفوع حسب العملة", _0xce427(_0x215b52)||'—')+_0x30c055("المتبقي حسب العملة", _0xce427(_0x28366f)||'—', 'red'); const _0x4bf80e= {
      }; _0x2062d6.forEach(_0x199ac6=> {
        const _0x10c52a=_0x262e58(_0x199ac6), _0x376d79=String(_0x199ac6.currencyCode||'UNSPECIFIED'); _0x4bf80e[_0x376d79]=(_0x4bf80e[_0x376d79]||0)+Number(_0x10c52a.total||0);
      }), document.getElementById("salesStats").innerHTML=_0x30c055('عدد\x20المبيعات', _0x2062d6.length)+_0x30c055("إجمالي المبيعات حسب العملة", _0xce427(_0x4bf80e)||'0', "green");
    }
    ()), _0x3ede78(), _0x5a5bbc(), (function() {
      const _0x4dfad5=_0x574caa().sort((_0x514d9f, _0x1743ea)=>String(_0x1743ea.date||'').localeCompare(String(_0x514d9f.date||''))), _0x50185e=document.getElementById("invoiceList"); if(!_0x50185e)return; const _0x3f724d=_0x2c30be=>null!=_0x2c30be&&''!==_0x2c30be&&Number.isFinite(Number(_0x2c30be)); _0x50185e.innerHTML=_0x4dfad5.length?_0x4dfad5.map(_0x20bf2e=> {
        const _0x26fb66=_0x4d191b(_0x10795e(_0x20bf2e.id)), _0x37bea0=String(_0x20bf2e.currencyCode||effectiveCurrencyCode()), _0x15d94c="UNSPECIFIED"===_0x37bea0, _0x4549fe=_0xefff53=>_0x15d94c?_0x4b65d6(_0xefff53):_0x496733(_0xefff53, _0x37bea0), _0x10677d=_0x3f724d(_0x20bf2e.total)?_0x4549fe(_0x20bf2e.total):'—', _0x1c72f7=_0x3f724d(_0x20bf2e.remaining)?Number(_0x20bf2e.remaining):_0x3f724d(_0x20bf2e.total)&&_0x3f724d(_0x20bf2e.paid)?Number(_0x20bf2e.total)-Number(_0x20bf2e.paid):null, _0xb7dd8b=null==_0x1c72f7?'':_0x4549fe(_0x1c72f7), _0x29b8aa=_0x15d94c?" (العملة غير محددة)":'', _0x4d8579=_0x39f55f(_0x20bf2e.date); return "<article class=\"trade-row\"><div><h3>فاتورة "+("supplier"===_0x20bf2e.type?"مورد":"مخزن")+'\x20#'+_0x4d191b(_bc5a5f(_0x20bf2e.number||''))+"</h3><small>"+_0x4d191b(_0x20bf2e.supplierName||'بدون\x20مورد')+" · "+_0x4d191b(_0x4d8579)+" · "+_0x4d191b(_0x10677d)+_0x4d191b(_0x29b8aa)+(''===_0xb7dd8b?'':" · المتبقي "+_0x4d191b(_0xb7dd8b)+_0x4d191b(_0x29b8aa))+"</small></div><div class=\"row-actions\"><button class=\"trade-btn secondary\" data-edit-inv=\""+_0x26fb66+'\x22>تعديل</button><button\x20class=\x22trade-btn\x20secondary\x22\x20data-png-inv=\x22'+_0x26fb66+"\"><img class=\"trade-local-icon\" src=\""+TRADE_ICONS.png+"\"> PNG</button><button class=\"trade-btn secondary\" data-xlsx-inv=\""+_0x26fb66+"\">Excel</button><button class=\"trade-btn danger\" data-del-inv=\""+_0x26fb66+"\">حذف</button></div></article>";
      }).join(''):_0x40f8bf('لا\x20توجد\x20فواتير\x20بعد');
    }
    ()), (function() {
      const _0x15e233=_0x2db1c4().sort((_0x340118, _0x71378c)=>String(_0x71378c.date||'').localeCompare(String(_0x340118.date||''))), _0x70bf91=_0x4053f7(), _0x605216='en'===_0x524efd(), _0x46a9af=(_0x3981ab, _0x8a07d7)=>_0x605216?_0x8a07d7:_0x3981ab, _0x2acc87=_0x517c98=>null!=_0x517c98&&''!==_0x517c98&&Number.isFinite(Number(_0x517c98)), _0x34033c=(_0x4cf46b, _0x191880)=>"UNSPECIFIED"===_0x191880?_0x573107(_0x4cf46b)+" (العملة غير محددة)":_0x4d191b(_0x496733(_0x4cf46b, _0x191880)), _0x347839=document.getElementById('purchaseList'); _0x347839&&(_0x347839.innerHTML=_0x15e233.length?_0x15e233.map(_0x164acc=> {
        const _0x1dd8fd=_0x4d191b(_0x164acc.id), _0x30cba0=String(_0x164acc.supplierId||'').trim(), _0x428b0a=_0x30cba0?_0x70bf91.find(_0x1f10db=>String(_0x1f10db.id)===_0x30cba0):null, _0x44ac86=_0x30cba0?String(_0x164acc.supplierName||_0x428b0a?.["name"]||'').trim():'', _0xfe07ea=Boolean(_0x30cba0), _0x4d3213=_0x44ac86||(_0xfe07ea?_0x46a9af('شراء\x20من\x20مورد', "Supplier purchase"):_0x46a9af("شراء مباشر", 'Direct\x20purchase')), _0x19a00d=_0x8923b2(_0x164acc.productId)|| {
        }, _0x9c9dc4=String(_0x164acc.productName||_0x19a00d.name||'').trim(), _0x529922=String(_0x164acc.currencyCode||"UNSPECIFIED"), _0xc83866=_0x2acc87(_0x164acc.qty)?_0x4d191b(_0x4b65d6(_0x164acc.qty)):'', _0x57958f=String(_0x164acc.unit||_0x19a00d.unit||'').trim(), _0x5cd5e5=_0x2acc87(_0x164acc.unitCost)?_0x34033c(_0x164acc.unitCost, _0x529922):'', _0x1d1415=_0x2acc87(_0x164acc.total)?_0x34033c(_0x164acc.total, _0x529922):'', _0x561b00=_0x2acc87(_0x164acc.paid), _0x1ccce1=_0x2acc87(_0x164acc.remaining), _0x1fe326=_0x561b00?Number(_0x164acc.paid):null, _0x29627f=_0x1ccce1?Number(_0x164acc.remaining):_0x561b00&&_0x2acc87(_0x164acc.total)?Math.max(0, Number(_0x164acc.total)-_0x1fe326):null, _0x56f46a=_0xfe07ea?_0x46a9af('المدفوع\x20للمورد', 'Paid\x20to\x20supplier'):_0x46a9af("المدفوع", "Paid"), _0x52be30=_0xfe07ea?_0x46a9af("المتبقي للمورد", 'Remaining\x20to\x20supplier'):_0x46a9af("المتبقي", 'Remaining'), _0x5171ad=null==_0x1fe326&&null==_0x29627f?'':"<div class=\"sale-payment-info purchase-payment-info\">"+(null==_0x1fe326?'':'<span>'+_0x56f46a+':\x20<bdi>'+_0x34033c(_0x1fe326, _0x529922)+"</bdi></span>")+(null==_0x29627f?'':"<span>"+_0x52be30+": <bdi>"+_0x34033c(_0x29627f, _0x529922)+'</bdi></span>')+"</div>", _0x1451e1=_0xfe07ea?"<span class=\"purchase-operation-badge\">"+_0x46a9af("شراء من مورد", "Supplier purchase")+"</span>":'', _0x31eda4=_0x9c9dc4?"<div class=\"purchase-operation-product\"><small>"+_0x46a9af("الصنف", 'Item')+"</small><strong>"+_0x4d191b(_0x9c9dc4)+"</strong></div>":'', _0x3708ce=_0x164acc.date?"<time>"+_0x4d191b(_0x39f55f(_0x164acc.date))+"</time>":'', _0x45f7ac=_0x31eda4||_0x3708ce?"<div class=\"purchase-operation-meta\">"+_0x31eda4+_0x3708ce+"</div>":'', _0x233a96=[_0xc83866?"<span>"+_0x46a9af("الكمية", 'Qty')+": <strong><bdi>"+_0xc83866+"</bdi>"+(_0x57958f?'\x20'+_0x4d191b(_0x57958f):'')+"</strong></span>":'', _0x5cd5e5?'<span>'+_0x46a9af("سعر الوحدة", "Unit price")+':\x20<strong><bdi>'+_0x5cd5e5+"</bdi></strong></span>":''].filter(Boolean).join(''); return "<article class=\"trade-row sale-operation-row purchase-operation-row\" data-purchase-card-id=\""+_0x1dd8fd+'\x22><div\x20class=\x22sale-operation-content\x22\x20dir=\x22'+(_0x605216?"ltr":'rtl')+"\"><div class=\"sale-operation-heading\"><div><h3>"+_0x4d191b(_0x4d3213)+"</h3></div>"+_0x1451e1+"</div>"+(_0x1d1415?"<div class=\"sale-operation-total\"><span>"+_0x46a9af("إجمالي الشراء", 'Purchase\x20total')+"</span><strong><bdi>"+_0x1d1415+"</bdi></strong></div>":'')+_0x45f7ac+(_0x233a96?"<div class=\"purchase-operation-terms\">"+_0x233a96+"</div>":'')+_0x5171ad+"</div><div class=\"row-actions sale-actions\"><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-edit-purchase=\""+_0x1dd8fd+"\" aria-label=\""+_0x46a9af("تعديل عملية الشراء", 'Edit\x20purchase')+"\"><img class=\"sale-action-icon\" src=\"icons/svg/edit.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x46a9af("تعديل", 'Edit')+'</span></button><button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x20sale-action-btn\x22\x20data-noryx-thermal-print=\x22purchase\x22\x20data-record-id=\x22'+_0x1dd8fd+"\" aria-label=\""+_0x46a9af("طباعة إيصال الشراء", "Print purchase receipt")+"\"><img class=\"sale-action-icon\" src=\"icons/svg/print-solid-full.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x46a9af('طباعة', 'Print')+"</span></button><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-png-purchase=\""+_0x1dd8fd+"\" aria-label=\""+_0x46a9af("تصدير صورة عملية الشراء", "Export purchase image")+"\"><img class=\"sale-action-icon\" src=\"icons/svg/file-image.svg\" alt=\"\" aria-hidden=\"true\"><span>PNG</span></button><button type=\"button\" class=\"trade-btn danger sale-action-btn\" data-del-purchase=\""+_0x1dd8fd+"\" aria-label=\""+_0x46a9af("حذف عملية الشراء", "Delete purchase")+"\"><img class=\"sale-action-icon\" src=\"icons/svg/trash-solid-full.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x46a9af('حذف', "Delete")+"</span></button></div></article>";
      }).join(''):_0x40f8bf(_0x46a9af('No\x20purchases\x20yet', 'لا\x20توجد\x20مشتريات\x20بعد')));
    }
    ()), (function() {
      const _0xf49935=_0x4ea99a().sort((_0x194fe6, _0x113864)=>String(_0x113864.date||'').localeCompare(String(_0x194fe6.date||''))), _0x229a46='en'===_0x524efd(), _0x3c0718=(_0xf4fd8d, _0x1a357f)=>_0x229a46?_0x1a357f:_0xf4fd8d, _0x49845f=_0x16617e=>null!=_0x16617e&&''!==_0x16617e&&Number.isFinite(Number(_0x16617e)), _0x2e65f5=_0x20618e=>String(_0x20618e?.['productName']||_0x8923b2(_0x20618e?.["productId"]).name||'').trim(), _0x2f9c1e=document.getElementById('saleList'); _0x2f9c1e&&(_0x2f9c1e.innerHTML=_0xf49935.length?_0xf49935.map(_0x4b878d=> {
        const _0xf8374=_0x262e58(_0x4b878d), _0x19a1d8=String(_0x4b878d.currencyCode||"UNSPECIFIED"), _0x44e58d=Array.isArray(_0xf8374.items)?_0xf8374.items:[], _0x401c9d=_0x44e58d.length, _0x41c6f9=_0x4d191b(_0x4b878d.id), _0x146ba5=_0x2afc31=>'UNSPECIFIED'===_0x19a1d8?_0x573107(_0x2afc31)+" (العملة غير محددة)":_0x4d191b(_0x496733(_0x2afc31, _0x19a1d8)), _0x5eda11=_0x401c9d>0?"<span class=\"sale-operation-badge "+(1===_0x401c9d?"sale-item-count-single":"sale-item-count-multiple")+'\x22>'+(1===_0x401c9d?_0x3c0718("صنف واحد", "1 item"):_0x401c9d+'\x20'+_0x3c0718("أصناف", "items"))+"</span>":'', _0x38d916=((()=> {
          const _0x24bcca=String(_0x4b878d.paymentStatus||'').trim().toLowerCase(), _0x47000a=String(_0x4b878d.invoiceType||'').trim().toLowerCase(); let _0x28f78e='', _0x4d84bc=''; return["مدفوعة جزئياً", "مدفوعة جزئيا", "جزئي", "partial", "partially paid"].includes(_0x24bcca)?(_0x28f78e='partial', _0x4d84bc=_0x3c0718("جزئي", "Partial")):["غير مدفوعة", 'آجل', "unpaid", "credit"].includes(_0x24bcca)?(_0x28f78e="credit", _0x4d84bc=_0x3c0718("آجل", "Credit")):["مدفوعة", 'مسدد', "مسددة", "paid", 'settled'].includes(_0x24bcca)?(_0x28f78e="cash"===_0x47000a?"cash":'paid', _0x4d84bc="cash"===_0x28f78e?_0x3c0718("نقدي", "Cash"):_0x3c0718("مسدد", "Paid")):"نقدي"===_0x24bcca||"cash"===_0x24bcca||"cash"===_0x47000a?(_0x28f78e="cash", _0x4d84bc=_0x3c0718("نقدي", 'Cash')):"آجل"!==_0x24bcca&&"credit"!==_0x24bcca&&"credit"!==_0x47000a||(_0x28f78e='credit', _0x4d84bc=_0x3c0718("آجل", "Credit")), _0x28f78e?"<span class=\"sale-operation-badge sale-payment-badge sale-payment-badge-"+_0x28f78e+'\x22>'+_0x4d84bc+"</span>":'';
        })()), _0x3816d9=_0x5eda11||_0x38d916?"<span class=\"sale-operation-badges\">"+_0x5eda11+_0x38d916+"</span>":'', _0x573bd1=_0x3f5660=>Array.isArray(_0x4b878d.items)&&_0x4b878d.items['length']?_0x4b878d.items[_0x3f5660]|| {
        }
        :0===_0x3f5660?_0x4b878d: {
        }, _0x27318d=(_0x3e7fcc, _0x4fcc78, _0x4feb3d, _0x593b23)=>((_0x2ab0ef, _0x1ddb40)=>_0x1ddb40.some(_0x4ad1b8=>null!=_0x573bd1(_0x2ab0ef)[_0x4ad1b8]&&''!==_0x573bd1(_0x2ab0ef)[_0x4ad1b8]))(_0x4fcc78, _0x4feb3d)&&_0x49845f(_0x3e7fcc[_0x593b23])?_0x3e7fcc[_0x593b23]:null, _0x3b7e24=_0x44e58d[0]|| {
        }, _0x1d2c5e=_0x2e65f5(_0x3b7e24), _0x389e6c=_0x27318d(_0x3b7e24, 0, ["qty", "quantity"], "qty"), _0xc110a6=_0x27318d(_0x3b7e24, 0, ["unitPrice", "price"], "unitPrice"), _0x150e91=1===_0x401c9d?[_0x1d2c5e?"<div class=\"sale-item-field\"><span>"+_0x3c0718('الصنف', "Item")+':</span><strong>'+_0x4d191b(_0x1d2c5e)+'</strong></div>':'', null!=_0x389e6c?"<div class=\"sale-item-field\"><span>"+_0x3c0718('الكمية', "Qty")+':</span><strong><bdi>'+_0x4d191b(_0x4b65d6(_0x389e6c))+"</bdi></strong></div>":'', null!=_0xc110a6?"<div class=\"sale-item-field\"><span>"+_0x3c0718("سعر الوحدة", "Unit price")+":</span><strong><bdi>"+_0x146ba5(_0xc110a6)+"</bdi></strong></div>":''].filter(Boolean).join(''):'', _0x53427c=_0x150e91?'<div\x20class=\x22sale-single-item\x22>'+_0x150e91+'</div>':'', _0x44627f=null==_0xf8374.paid&&null==_0xf8374.remaining?'':"<div class=\"sale-payment-info\">"+(null==_0xf8374.paid?'':"<span>"+_0x3c0718('المدفوع', "Paid")+':\x20<bdi>'+_0x146ba5(_0xf8374.paid)+"</bdi></span>")+(null==_0xf8374.remaining?'':"<span>"+_0x3c0718("المتبقي", 'Remaining')+':\x20<bdi>'+_0x146ba5(_0xf8374.remaining)+"</bdi></span>")+"</div>", _0x4cd613=_0x44e58d.map((_0x146b15, _0xcdaf0a)=> {
          const _0x2b2d9b=_0x2e65f5(_0x146b15), _0x33da2b=_0x27318d(_0x146b15, _0xcdaf0a, ["qty", "quantity"], 'qty'), _0x1d5b2b=_0x27318d(_0x146b15, _0xcdaf0a, ['unitPrice', "price"], "unitPrice"), _0xaf9c83=_0x27318d(_0x146b15, _0xcdaf0a, ["total", "amount"], "total"), _0x4bf436=_0x2b2d9b?"<div class=\"sale-item-detail-name\"><small>"+_0x3c0718("الصنف", "Item")+'\x20'+(_0xcdaf0a+1)+":</small><strong>"+_0x4d191b(_0x2b2d9b)+'</strong></div>':'', _0x2ac19c=[null!=_0x33da2b?'<span\x20class=\x22sale-item-detail-field\x22><span>'+_0x3c0718("الكمية", "Qty")+":</span><strong><bdi>"+_0x4d191b(_0x4b65d6(_0x33da2b))+"</bdi></strong></span>":'', null!=_0x1d5b2b?"<span class=\"sale-item-detail-field\"><span>"+_0x3c0718("سعر الوحدة", "Unit price")+":</span><strong><bdi>"+_0x146ba5(_0x1d5b2b)+"</bdi></strong></span>":''].filter(Boolean).join(''), _0x3e30a3=null!=_0xaf9c83?'<div\x20class=\x22sale-item-detail-total\x22><small>'+_0x3c0718('الإجمالي', "Total")+"</small><strong><bdi>"+_0x146ba5(_0xaf9c83)+"</bdi></strong></div>":''; return _0x4bf436||_0x2ac19c||_0x3e30a3?"<article class=\"sale-item-detail\"><div class=\"sale-item-detail-body\">"+_0x4bf436+(_0x2ac19c?"<div class=\"sale-item-detail-facts\">"+_0x2ac19c+"</div>":'')+"</div>"+_0x3e30a3+'</article>':'';
        }).filter(Boolean).join(''), _0x57578c=_0x401c9d>1&&_0x4cd613?"<section class=\"sale-card-items-section\"><h4>"+_0x3c0718('تفاصيل\x20الأصناف', "Item details")+"</h4><details class=\"sale-items-details\"><summary>"+_0x3c0718("عرض تفاصيل الأصناف", 'Show\x20item\x20details')+'</summary><div\x20class=\x22sale-item-detail-list\x22>'+_0x4cd613+"</div></details></section>":'', _0x484a22=_0x4d191b(_0x4b878d.customer||_0x3c0718("بيع مباشر", "Direct sale")), _0x59639b=_0x4b878d.date?"<small>"+_0x4d191b(_0x39f55f(_0x4b878d.date))+"</small>":'', _0x3106b4=_0x49845f(_0xf8374.total)?"<div class=\"sale-operation-total\"><span>"+_0x3c0718('إجمالي\x20البيع', "Sale total")+"</span><strong><bdi>"+_0x146ba5(_0xf8374.total)+'</bdi></strong></div>':''; return "<article class=\"trade-row sale-operation-row\" data-sale-card-id=\""+_0x41c6f9+"\"><div class=\"sale-operation-content\" dir=\""+(_0x229a46?"ltr":'rtl')+"\"><div class=\"sale-operation-heading\"><div><h3>"+_0x484a22+"</h3>"+_0x59639b+"</div>"+_0x3816d9+"</div>"+_0x3106b4+_0x53427c+_0x57578c+_0x44627f+"</div><div class=\"row-actions sale-actions\"><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-edit-sale=\""+_0x41c6f9+"\" aria-label=\""+_0x3c0718("تعديل عملية البيع", 'Edit\x20sale')+"\"><img class=\"sale-action-icon\" src=\"icons/svg/edit.svg\" alt=\"\" aria-hidden=\"true\"><span>"+_0x3c0718('تعديل', "Edit")+'</span></button><button\x20type=\x22button\x22\x20class=\x22trade-btn\x20secondary\x20sale-action-btn\x22\x20data-noryx-thermal-print=\x22sale\x22\x20data-record-id=\x22'+_0x41c6f9+"\" aria-label=\""+_0x3c0718('طباعة\x20إيصال\x20البيع', "Print sale receipt")+'\x22><img\x20class=\x22sale-action-icon\x22\x20src=\x22icons/svg/print-solid-full.svg\x22\x20alt=\x22\x22\x20aria-hidden=\x22true\x22><span>'+_0x3c0718("طباعة", "Print")+"</span></button><button type=\"button\" class=\"trade-btn secondary sale-action-btn\" data-png-sale=\""+_0x41c6f9+'\x22\x20aria-label=\x22'+_0x3c0718('تصدير\x20صورة\x20العملية', "Export sale image")+"\"><img class=\"sale-action-icon\" src=\"icons/svg/file-image.svg\" alt=\"\" aria-hidden=\"true\"><span>PNG</span></button><button type=\"button\" class=\"trade-btn danger sale-action-btn\" data-del-sale=\""+_0x41c6f9+"\" aria-label=\""+_0x3c0718("حذف عملية البيع", 'Delete\x20sale')+'\x22><img\x20class=\x22sale-action-icon\x22\x20src=\x22icons/svg/trash-solid-full.svg\x22\x20alt=\x22\x22\x20aria-hidden=\x22true\x22><span>'+_0x3c0718("حذف", "Delete")+"</span></button></div></article>";
      }).join(''):_0x40f8bf(_0x3c0718("No sales yet", 'لا\x20توجد\x20مبيعات\x20بعد')));
    }
    ()), _0x1dcdf3(), (function() {
      const _0x5cd193=document.querySelector(".trade-page"); if(!_0x5cd193)return; const _0xe273ec='en'===_0x524efd(), _0x32dc37=_0xe273ec?_0x5e8e65:_0x5e8e65.map(([_0x42454d, _0x2e86ad])=>[_0x2e86ad, _0x42454d]), _0xcf2716=_0x44db3c=>_0x32dc37.reduce((_0x26c09f, [_0x251722, _0x535c6c])=>_0x26c09f.split(_0x251722).join(_0x535c6c), String(_0x44db3c)), _0x34a596=document.createTreeWalker(_0x5cd193, NodeFilter.SHOW_TEXT), _0x3cacdf=[]; for(; _0x34a596.nextNode(); )_0x3cacdf.push(_0x34a596.currentNode); _0x3cacdf.forEach(_0x583b68=> {
        _0x583b68.parentElement&&!['SCRIPT', 'STYLE'].includes(_0x583b68.parentElement['tagName'])&&(_0x583b68.nodeValue=_0xcf2716(_0x583b68.nodeValue));
      }), _0x5cd193.querySelectorAll("input[placeholder], [title], [aria-label]").forEach(_0x349317=>["placeholder", "title", 'aria-label'].forEach(_0x50e2ea=> {
        _0x349317.hasAttribute(_0x50e2ea)&&_0x349317.setAttribute(_0x50e2ea, _0xcf2716(_0x349317.getAttribute(_0x50e2ea)));
      })), document.title=_0xe273ec?"Trade - Noryx":"التجارة - نوريكس", document.documentElement["lang"]=_0xe273ec?'en':'ar', document.documentElement['dir']=_0xe273ec?'ltr':'rtl';
    }
    ()), (function() {
      const _0x8b1c7b=document.querySelector(".trade-page"); if(!_0x8b1c7b)return; const _0x542299=document.createTreeWalker(_0x8b1c7b, NodeFilter.SHOW_TEXT), _0x576dc7=[]; for(; _0x542299.nextNode(); )_0x576dc7.push(_0x542299.currentNode); _0x576dc7.forEach(_0x117d8b=> {
        _0x117d8b.nodeValue=_0x10795e(_0x117d8b.nodeValue);
      }), _0x8b1c7b.querySelectorAll("input").forEach(_0x369476=> {
        _0x369476.value&&(_0x369476.value=_0x10795e(_0x369476.value));
      });
    }
    ());
  }
  window.NoryxResolveSaleLedgerLink=_0x360bfd, document.querySelectorAll('.trade-tab').forEach(_0x47fe1a=>_0x47fe1a.onclick=()=> {
    return _0x320d4b=_0x47fe1a.dataset['tab'], document.querySelectorAll(".trade-tab").forEach(_0x34462c=>_0x34462c.classList["toggle"]("active", _0x34462c.dataset['tab']===_0x320d4b)), void document.querySelectorAll(".trade-panel").forEach(_0x5567ec=>_0x5567ec.classList["toggle"]("active", _0x5567ec.id==="panel-"+_0x320d4b)); var _0x320d4b;
  }), document.getElementById("supplierSearch").oninput=_0x2ff0f9=> {
    _0xefbe75.supplierFilter=_0x2ff0f9.target['value'], _0x3ede78();
  }, document.getElementById("productSearch").oninput=_0x1cf6e5=> {
    _0xefbe75.productFilter=_0x1cf6e5.target["value"], _0x5a5bbc();
  }, document.getElementById("reportPeriod").onchange=_0x1953c2=> {
    _0xefbe75.period=_0x1953c2.target["value"], _0x1dcdf3();
  }, document.getElementById('addSupplierBtn').onclick=()=>_0x197ff5(), document.getElementById("addProductBtn").onclick=()=>_0x1c5fab(), document.getElementById("movementBtn").onclick=function() {
    const _0xbc186e=document.getElementById("movementForm"), _0x5cca51=_0x1d24cc(); _0xbc186e.hidden=false, _0xbc186e.innerHTML="<h2>تسجيل حركة مخزن</h2><form class=\"trade-form\"><div class=\"grid\"><div><label>النوع</label><select name=\"type\"><option value=\"in\">دخول</option><option value=\"out\">خروج</option></select></div><div><label>الصنف</label><select name=\"productId\">"+_0x5cca51.map(_0x36df5f=>"<option value=\""+_0x36df5f.id+'\x22>'+_0x4d191b(_0x36df5f.name)+"</option>").join('')+'</select></div><div><label>الكمية</label><input\x20name=\x22qty\x22\x20type=\x22text\x22\x20inputmode=\x22decimal\x22\x20min=\x220.01\x22\x20step=\x22any\x22\x20required></div><div><label>القيمة\x20المالية\x20(اختياري)</label><input\x20name=\x22value\x22\x20type=\x22text\x22\x20inputmode=\x22decimal\x22\x20min=\x220\x22></div><div><label>سبب\x20الحركة\x20*</label><input\x20name=\x22reason\x22\x20type=\x22text\x22\x20maxlength=\x22120\x22\x20placeholder=\x22مثال:\x20تسوية\x20جرد\x20أو\x20تلف\x22\x20required></div></div><label>التاريخ</label><input\x20name=\x22date\x22\x20type=\x22date\x22\x20value=\x22'+_0x62dec0()+"\"><button class=\"trade-btn green\">حفظ</button></form>", _0xbc186e.querySelector("form").onsubmit=_0x439e91=> {
      _0x439e91.preventDefault(); const _0x2845f0=new FormData(_0x439e91.target), _0x58a4b6=_0x2845f0["get"]("productId"), _0x399b79=_0x5773f8(_0x2845f0["get"]("qty")); !Number.isFinite(_0x399b79)||_0x399b79<=0?toast('error', "يرجى إدخال كمية موجبة وصالحة"):"out"===_0x2845f0["get"]('type')&&_0x399b79>_0x5c28ad(_0x58a4b6)?toast("error", "لا يمكن أن يصبح المخزون سالباً"):(_0x510645("movements", {
        'id':_0x24c9bb(), 'productId':_0x58a4b6, 'productName':_0x5cca51.find(_0x172ad7=>String(_0x172ad7.id)===String(_0x58a4b6))?.["name"]||'', 'unit':_0x5cca51.find(_0x1449ab=>String(_0x1449ab.id)===String(_0x58a4b6))?.["unit"]||"وحدة", 'type':_0x2845f0["get"]('type'), 'qty':_0x399b79, 'value':_0x5773f8(_0x2845f0["get"]("value")), 'reason':String(_0x2845f0["get"]("reason")||"تسوية جرد").trim(), 'sourceType':"adjustment", 'date':_0x2845f0["get"]("date")||_0x62dec0(), 'createdAt':Date.now(), 'modifiedAt':Date.now()
      }), _0xbc186e.hidden=true, _0x2a5bfe());
    };
  }, document.getElementById("addInvoiceBtn").onclick=_0x50104b, document.getElementById("addPurchaseBtn").onclick=()=>_0x2aa11b("purchase"), document.getElementById("addSaleBtn").onclick=()=>_0x8261ea(null), document.addEventListener("input", _0x21ed8a=> {
    _0x21ed8a.target["closest"](".trade-page")&&"INPUT"===_0x21ed8a.target["tagName"]&&(_0x21ed8a.target["value"]=_0x10795e(_0x21ed8a.target["value"]));
  }), document.getElementById("exportInvoicesBtn").onclick=()=>_0x162150('debtix-invoices.xlsx', [["رقم", 'النوع', 'المورد', 'التاريخ', "الإجمالي", "المدفوع", "المتبقي", "العملة"], ..._0x574caa().map(_0x4a3fe9=>[_0x4a3fe9.number, "مورد", _0x4a3fe9.supplierName, _0x4a3fe9.date, _0x4a3fe9.total, _0x4a3fe9.paid, _0x4a3fe9.total-_0x4a3fe9.paid, currLabel()])]), document.getElementById("exportPurchasesBtn").onclick=()=>_0x162150("debtix-purchases.xlsx", [["المورد", "الصنف", 'التاريخ', "الكمية", "سعر الشراء", "الإجمالي", "العملة"], ..._0x2db1c4().map(_0x39323b=>[_0x39323b.supplierName, _0x8923b2(_0x39323b.productId).name, _0x39323b.date, _0x39323b.qty, _0x39323b.unitCost, _0x39323b.total, currLabel()])]), document.getElementById("exportSalesBtn").onclick=()=> {
    const _0x5538e4=[['العميل', "رقم الفاتورة", 'التاريخ', "الصنف", "الكمية", 'سعر\x20البيع', "إجمالي البند", "إجمالي الفاتورة", "المدفوع", "المتبقي", "العملة"]]; _0x4ea99a().forEach(_0x217a24=> {
      const _0x4db679=_0x262e58(_0x217a24), _0x398efe=_0x217a24.currencyCode||effectiveCurrencyCode(); _0x4db679.items["forEach"]((_0x2751da, _0x113315)=>_0x5538e4.push([_0x217a24.customer||"بيع مباشر", _0x217a24.customerInvoiceNumber||_0x217a24.id, _0x217a24.date, _0x2751da.productName||_0x8923b2(_0x2751da.productId).name||_0x2751da.productId, _0x2751da.qty, _0x2751da.unitPrice, _0x2751da.total, 0===_0x113315?_0x4db679.total:'', 0===_0x113315&&null!=_0x4db679.paid?_0x4db679.paid:'', 0===_0x113315&&null!=_0x4db679.remaining?_0x4db679.remaining:'', _0x398efe]));
    }), _0x162150('noryx-sales.xlsx', _0x5538e4);
  }, document.getElementById('exportReportBtn').onclick=()=> {
    const _0x33e8ee=_0x4ea99a().filter(_0x1d8ff6=>_0x29d5b1(_0x1d8ff6.date, _0xefbe75.period)), _0xf8ce12=_0x2db1c4().filter(_0x23330a=>_0x29d5b1(_0x23330a.date, _0xefbe75.period)), _0x11728d=[['البند', 'القيمة', "العملة"]]; Object.entries(_0x35c9b7(_0x33e8ee, _0x2c9c80=>_0x262e58(_0x2c9c80).total)).forEach(([_0x83dae7, _0x5cb046])=>_0x11728d.push(["المبيعات", _0x5cb046, _0x83dae7])), Object.entries(_0x35c9b7(_0xf8ce12, _0x4338fe=>_0x4338fe.total)).forEach(([_0x50f607, _0xf49acc])=>_0x11728d.push(["المشتريات", _0xf49acc, _0x50f607])); const _0x1c8e81= {
    }; _0x33e8ee.forEach(_0xfd6a7f=> {
      const _0x30a1d2=_0x262e58(_0xfd6a7f), _0x35d433=String(_0xfd6a7f.currencyCode||effectiveCurrencyCode()), _0x37abb0=_0x1c8e81[_0x35d433]|| {
        'value':0, 'incomplete':false
      }; _0x30a1d2.costComplete?_0x37abb0.value+=_0x30a1d2.total-_0x30a1d2.cost:_0x37abb0.incomplete=true, _0x1c8e81[_0x35d433]=_0x37abb0;
    }), Object.entries(_0x1c8e81).forEach(([_0x10593c, _0x2f546c])=>_0x11728d.push([_0x2f546c.incomplete?"الأرباح (غير مكتملة)":"الأرباح", _0x2f546c.incomplete?'':_0x2f546c.value, _0x10593c])), _0x162150("noryx-trade-report.xlsx", _0x11728d);
  }, document.getElementById('pdfReportBtn').onclick=async()=> {
    try {
      const _0xa480b4=_0x4ea99a(), _0x2dbf6d=_0x2db1c4(), _0x1efeea=[]; Object.entries(_0x35c9b7(_0xa480b4, _0x30ab23=>_0x262e58(_0x30ab23).total)).forEach(([_0x5322d8, _0x2afd6a])=>_0x1efeea.push(["المبيعات · "+_0x5322d8, _0x496733(_0x2afd6a, _0x5322d8)])), Object.entries(_0x35c9b7(_0x2dbf6d, _0x53c868=>_0x53c868.total)).forEach(([_0x45a3f6, _0x1facbf])=>_0x1efeea.push(["المشتريات · "+_0x45a3f6, _0x496733(_0x1facbf, _0x45a3f6)])); const _0x45a766= {
      }; _0xa480b4.forEach(_0x4e1b75=> {
        const _0x3d7058=_0x262e58(_0x4e1b75), _0x432264=String(_0x4e1b75.currencyCode||effectiveCurrencyCode()), _0x1cd528=_0x45a766[_0x432264]|| {
          'value':0, 'incomplete':false
        }; _0x3d7058.costComplete?_0x1cd528.value+=_0x3d7058.total-_0x3d7058.cost:_0x1cd528.incomplete=true, _0x45a766[_0x432264]=_0x1cd528;
      }), Object.entries(_0x45a766).forEach(([_0x374afb, _0x4e1c95])=>_0x1efeea.push(["الأرباح · "+_0x374afb, _0x4e1c95.incomplete?'غير\x20مكتملة\x20لوجود\x20تكلفة\x20غير\x20مسجلة':_0x496733(_0x4e1c95.value, _0x374afb)])), await window.DebtixPdfTemplate['save']({
        'title':"تقرير التجارة", 'subtitle':_0x62dec0(), 'columns':["البند", "القيمة"], 'rows':_0x1efeea, 'filename':'تقرير-التجارة.pdf'
      }), toast("success", 'تم\x20حفظ\x20الملف\x20في\x20مجلد\x20NORYX');
    }
    catch(_0x379511) {
      console.error("Shared trade PDF error", _0x379511), toast("error", "تعذر إنشاء ملف PDF");
    }
  }, document.addEventListener("click", _0x295c08=> {
    const _0x2373c6=_0x295c08.target["closest"]("button"); if(_0x2373c6) {
      if(_0x2373c6.dataset['delSale']) {
        const _0xc39300=String(_0x2373c6.dataset["delSale"]), _0x147180=_0x4ea99a().find(_0x4459c2=>String(_0x4459c2.id)===_0xc39300); if(!_0x147180)return void toast("error", 'لم\x20يتم\x20العثور\x20على\x20عملية\x20البيع'); const _0x5d5dc3=(_0x262e58(_0x147180).items||[]).length, _0x1be959=_0x5d5dc3>1?"سيتم حذف عملية البيع كاملة بجميع أصنافها ("+_0x5d5dc3+" أصناف) وحركات المخزون المرتبطة بها. لا يمكن التراجع عن هذا الإجراء.":"سيتم حذف عملية البيع وحركات المخزون المرتبطة بها. لا يمكن التراجع عن هذا الإجراء.", _0x5e2975='function'==typeof window.confirmDialog?window.confirmDialog("تأكيد حذف عملية البيع", _0x1be959, "حذف العملية"):Promise.resolve(window.confirm(_0x1be959)); return void Promise.resolve(_0x5e2975).then(_0x59d8a0=> {
          if(!_0x59d8a0)return; false!==(window.DebtixCompanyLedger?.["removeSource"]?window.DebtixCompanyLedger["removeSource"]("sales", _0xc39300):(_0x215bf1("sales", _0xc39300), true))&&_0x2a5bfe();
        })["catch"](_0x3e8078=> {
          console.error("Sale deletion confirmation failed", _0x3e8078), toast("error", "تعذر حذف عملية البيع");
        });
      }
      if(_0x2373c6.dataset["close"])document.getElementById(_0x2373c6.dataset["close"]).hidden=true; else {
        if(_0x2373c6.dataset["editS"]&&_0x197ff5(_0x2373c6.dataset["editS"]), _0x2373c6.dataset["delS"]&&(_0x215bf1("suppliers", _0x2373c6.dataset["delS"]), _0x2a5bfe()), _0x2373c6.dataset["editP"]&&_0x1c5fab(_0x2373c6.dataset["editP"]), _0x2373c6.dataset["delP"]&&((()=> {
          const _0x2acc19=String(_0x2373c6.dataset["delP"]); ["movements", "sales", "purchases", "invoices", 'returns'].some(_0x1c8d9d=>_0x1301c5(_0x1c8d9d).some(_0x5896b5=>String(_0x5896b5.productId||'')===_0x2acc19||"sales"===_0x1c8d9d&&Array.isArray(_0x5896b5.items)&&_0x5896b5.items["some"](_0x5ee5e0=>String(_0x5ee5e0.productId||'')===_0x2acc19)))?toast('error', 'لا\x20يمكن\x20حذف\x20صنف\x20له\x20عمليات\x20أو\x20سجل\x20مخزون؛\x20احتفظ\x20بسجله\x20لتجنب\x20فقدان\x20التاريخ'):(_0x215bf1("products", _0x2acc19), _0x2a5bfe());
        })()), _0x2373c6.dataset["editInv"]&&function(_0x16a4af) {
          const _0x4192d4=_0x574caa().find(_0xbb45db=>_0xbb45db.id===_0x16a4af); if(!_0x4192d4)return; _0xefbe75.editKind="invoice", _0xefbe75.editId=_0x16a4af, _0x50104b(); const _0x1b668d=document.getElementById("invoiceForm").querySelector("form").elements; _0x1b668d.supplierId['value']=_0x4192d4.supplierId, _0x1b668d.productId["value"]=_0x4192d4.productId, _0x1b668d.qty['value']=_0x4192d4.qty, _0x1b668d.total["value"]=_0x4192d4.total, _0x1b668d.paid["value"]=_0x4192d4.paid, _0x1b668d.date["value"]=_0x4192d4.date;
        }
        (_0x2373c6.dataset["editInv"]), _0x2373c6.dataset["delInv"]&&(window.DebtixCompanyLedger?.["removeSource"]?window.DebtixCompanyLedger["removeSource"]('invoices', _0x2373c6.dataset["delInv"]):_0x215bf1("invoices", _0x2373c6.dataset['delInv']), _0x2a5bfe()), _0x2373c6.dataset["editPurchase"]&&_0x19c5d9("purchases", _0x2373c6.dataset["editPurchase"]), _0x2373c6.dataset["delPurchase"]&&(window.DebtixCompanyLedger?.["removeSource"]?window.DebtixCompanyLedger["removeSource"]("purchases", _0x2373c6.dataset["delPurchase"]):_0x215bf1('purchases', _0x2373c6.dataset["delPurchase"]), _0x2a5bfe()), _0x2373c6.dataset['editSale']&&_0x19c5d9("sales", _0x2373c6.dataset['editSale']), _0x2373c6.dataset["pngInv"]||_0x2373c6.dataset["xlsxInv"]) {
          const _0x2e4d36=_0x574caa().find(_0x3edfef=>_0x3edfef.id===(_0x2373c6.dataset["pngInv"]||_0x2373c6.dataset["xlsxInv"])); if(_0x2e4d36) {
            const _0x273b9a=[["رقم", "النوع", "المورد", "التاريخ", "الصنف", "الكمية", "الإجمالي", "المدفوع", "المتبقي", 'العملة'], [(_0x40d19f=_0x2e4d36).number, "مورد", _0x40d19f.supplierName, _0x40d19f.date, _0x8923b2(_0x40d19f.productId).name, _0x40d19f.qty, _0x40d19f.total, _0x40d19f.paid, _0x40d19f.total-_0x40d19f.paid, currLabel()]]; _0x2373c6.dataset['pngInv']?_0x311290("فاتورة-"+_0x2e4d36.number, function(_0x46dd9d) {
              const _0x24f7af=String(_0x46dd9d.currencyCode||effectiveCurrencyCode()), _0x174800="UNSPECIFIED"===_0x24f7af, _0x785d47=_0x1a3bd2=>null!=_0x1a3bd2&&''!==_0x1a3bd2&&Number.isFinite(Number(_0x1a3bd2)), _0x5d4f9b=_0x3efeb3=>_0x785d47(_0x3efeb3)?_0x174800?_0x4b65d6(_0x3efeb3):_0x496733(_0x3efeb3, _0x24f7af):'', _0x4d1198=_0x785d47(_0x46dd9d.remaining)?_0x46dd9d.remaining:_0x785d47(_0x46dd9d.total)&&_0x785d47(_0x46dd9d.paid)?Number(_0x46dd9d.total)-Number(_0x46dd9d.paid):null, _0x4b682b=_0x174800?"غير محددة":window.currencyLabelForCode?.(_0x24f7af)||_0x24f7af; return[["رقم", "النوع", "المورد", "التاريخ", 'الصنف', "الكمية", "الإجمالي", "المدفوع", "المتبقي", "العملة"], [_0x10795e(_0x46dd9d.number||''), "مورد", _0x46dd9d.supplierName||'بدون\x20مورد', _0x39f55f(_0x46dd9d.date), _0x46dd9d.productName||_0x8923b2(_0x46dd9d.productId).name||'', _0x4b65d6(_0x46dd9d.qty), _0x5d4f9b(_0x46dd9d.total), _0x5d4f9b(_0x46dd9d.paid), _0x5d4f9b(_0x4d1198), _0x4b682b]];
            }
            (_0x2e4d36)):_0x162150("debtix-invoice-"+_0x2e4d36.number+".xlsx", _0x273b9a);
          }
        }
        _0x2373c6.dataset["pngPurchase"]&&_0x311290("مشتريات", _0x3d6064("purchases", _0x2373c6.dataset["pngPurchase"])), _0x2373c6.dataset['pngSale']&&_0x311290('مبيعات', _0x3d6064('sales', _0x2373c6.dataset["pngSale"]));
      }
    }
    var _0x40d19f;
  }), window.addEventListener("diouni:remote-update", ()=> {
    _0x245bc5&&(_0x19188c=null), _0x2a5bfe();
  }), window.addEventListener("debtix:remote-update", _0xaf50fc=> {
    _0xaf50fc&&_0xaf50fc.detail&&_0xaf50fc.detail["native"]&&_0x245bc5&&(_0x19188c=null);
  }), window.addEventListener("debtix:languagechange", ()=> {
    _0x245bc5&&(_0x19188c=null), _0x2a5bfe();
  }), window.addEventListener("pageshow", _0x1a29d7=> {
    _0x1a29d7&&_0x1a29d7.persisted&&_0x245bc5&&(_0x19188c=null);
  }), window.refreshCurrentPageData=function() {
    _0x245bc5&&(_0x19188c=null), _0x2a5bfe();
  }, _0x2a5bfe(), setTimeout(()=> {
    (async()=> {
      if(_0x57a153||!_0x245bc5||_0xa7877c())return; const _0x1e2bf9=_0x1d24cc().filter(_0x23384c=>"string"==typeof _0x23384c.imageData&&_0x23384c.imageData["length"]>240000); if(_0x1e2bf9.length) {
        _0x57a153=true; try {
          for(const _0x364186 of _0x1e2bf9) {
            let _0x4da499=''; try {
              _0x4da499=await _0x1b8b5a(_0x364186.imageData);
            }
            catch(_0xcea0b5) {
              _0x4da499='';
            }
            const _0x24a5fb=_0x1301c5("products"), _0x3bfe3a=_0x24a5fb.findIndex(_0x18769d=>String(_0x18769d.id)===String(_0x364186.id)); if(!(_0x3bfe3a<0)) {
              _0x24a5fb[_0x3bfe3a]= {
                ..._0x24a5fb[_0x3bfe3a], 'imageData':_0x4da499, 'modifiedAt':Date.now()
              }; try {
                _0x5cb806("products", _0x24a5fb);
              }
              catch(_0x4a9bb5) {
                break;
              }
            }
          }
        }
        finally {
          _0x57a153=false;
        }
      }
    })()["catch"](()=> {
    });
  }, 1500);
})());
