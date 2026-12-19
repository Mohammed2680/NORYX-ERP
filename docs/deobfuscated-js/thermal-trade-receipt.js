!(function() {
  'use strict'; const _0x108a97=new Set(["sales", "purchases", "invoices", 'products', "suppliers"]); function _0x31185b(_0x99736e) {
    return "function"==typeof window.toWesternDigits?window.toWesternDigits(_0x99736e):String(null==_0x99736e?'':_0x99736e).replace(/[٠-٩]/g, _0x118303=>String("٠١٢٣٤٥٦٧٨٩"['indexOf'](_0x118303))).replace(/[۰-۹]/g, _0x1786b0=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0x1786b0)));
  }
  function _0x52e778(_0x530a70) {
    return _0x31185b(_0x530a70).replace(/[&<>"']/g, _0x344dd6=>({
      '&':"&amp;", '<':"&lt;", '>':'&gt;', '\x22':"&quot;", '\x27':'&#39;'
    }
    [_0x344dd6]));
  }
  function _0x14743e(_0x477b3f) {
    const _0x166f31=String(_0x477b3f||'').trim(); return/^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i["test"](_0x166f31)?_0x166f31:'';
  }
  function _0xb02c59(_0xafa22e, fallback) {
    try {
      return "string"==typeof _0xafa22e?JSON.parse(_0xafa22e):null==_0xafa22e?fallback:_0xafa22e;
    }
    catch(_0x4d3f5f) {
      return fallback;
    }
  }
  function _0x324922(_0x205a49) {
    return "debtix_trade_v1_"+_0x205a49+'_'+btoa(unescape(encodeURIComponent((function() {
      try {
        return String(window.Auth?.["currentUser"]?.()?.["email"]||"anonymous").toLowerCase();
      }
      catch(_0x413a79) {
        return "anonymous";
      }
    }
    ())))).replace(/=+$/g, '');
  }
  function _0x40e5a9(_0x1bac9f) {
    if(!_0x108a97.has(_0x1bac9f))return[]; try {
      if(window.Android&&"function"==typeof window.Android["getTradeRecords"]) {
        const _0x57dfb6=_0xb02c59(window.Android['getTradeRecords']()||'[]', []); return(Array.isArray(_0x57dfb6)?_0x57dfb6:[]).filter(_0x2dcdb9=>_0x2dcdb9&&_0x2dcdb9.entityType===_0x1bac9f&&!_0x2dcdb9.deletedAt&&!_0x2dcdb9.payload?.["deletedAt"]).map(_0x597ad1=>({
          ..._0x597ad1.payload|| {
          }, 'id':String(_0x597ad1.recordId||_0x597ad1.payload?.['id']||'')
        }));
      }
      return _0xb02c59(localStorage.getItem(_0x324922(_0x1bac9f))||'[]', []).filter(_0x37d3c9=>_0x37d3c9&&!_0x37d3c9.deletedAt);
    }
    catch(_0x5559e4) {
      return console.warn("Thermal receipt could not read trade records", _0x5559e4), [];
    }
  }
  function _0x541e9e() {
    try {
      return window.DB?.['getSettings']?.()|| {
      };
    }
    catch(_0x391c96) {
      return {
      };
    }
  }
  function _0x2fa141() {
    const _0x2b36a8=String(function() {
      try {
        return window.NoryxPrint?.["readSettings"]?.()||_0xb02c59(localStorage.getItem("noryx_printer_local.v1"), {
        });
      }
      catch(_0x1e6a05) {
        return {
        };
      }
    }
    ().paperSize||'80').toLowerCase(); return['58', '80', 'a4'].includes(_0x2b36a8)?_0x2b36a8:'80';
  }
  function _0x117964(_0x1c0a64, _0x144286=6) {
    if(null==_0x1c0a64||''===_0x1c0a64)return''; const _0x3b08da=Number(_0x1c0a64); return Number.isFinite(_0x3b08da)?new Intl[("NumberFormat")]("en-US", {
      'maximumFractionDigits':_0x144286
    }).format(_0x3b08da):'';
  }
  function _0x33b22a(_0x1bc776, _0x2690d8) {
    if(null==_0x1bc776||''===_0x1bc776)return''; const _0x5ffbb5=Number(_0x1bc776); if(!Number.isFinite(_0x5ffbb5))return''; const _0x1fb48d=_0x5ffbb5, _0xa2a5a3=String(_0x2690d8||'').trim(); if(_0xa2a5a3) {
      try {
        if("function"==typeof window.formatCurrencyAmount)return _0x52e778(window.formatCurrencyAmount(_0x1fb48d, _0xa2a5a3));
      }
      catch(_0x171669) {
      }
      try {
        if('function'==typeof window.currencyLabelForCode)return _0x117964(_0x1fb48d, 2)+'\x20'+_0x52e778(window.currencyLabelForCode(_0xa2a5a3));
      }
      catch(_0x2c8770) {
      }
    }
    return _0xa2a5a3?_0x117964(_0x1fb48d, 2)+'\x20'+_0x52e778(_0xa2a5a3):_0x117964(_0x1fb48d, 2);
  }
  function _0x87a5f5(_0x4bbd7a, _0x152b21, _0x15605d='') {
    return null==_0x152b21||''===_0x152b21?'':"<div class=\"receipt-row "+_0x15605d+"\"><span>"+_0x52e778(_0x4bbd7a)+"</span><b>"+_0x152b21+'</b></div>';
  }
  function _0x487b8a(_0x353887, _0xce785e, _0x430330) {
    const _0x3ba9bd=_0x541e9e(), _0x1ee9cb=_0x2fa141(), _0x4d72d3=String(_0x353887.currencyCode||''), _0x500a35=null==_0x353887.total||''===_0x353887.total?null:Number(_0x353887.total), _0xfddcb0=Number.isFinite(_0x500a35)?_0x500a35:null, _0x1f9be4=function(_0x508994, _0x4ae64d, _0x2bf6ec) {
      if('sale'===_0x4ae64d)return {
        'label':"العميل", 'name':_0x508994.customer||_0x2bf6ec.customers["find"](_0x3340d1=>String(_0x3340d1.id)===String(_0x508994.customerId))?.["name"]||"بيع مباشر", 'phone':_0x508994.customerPhone||_0x2bf6ec.customers["find"](_0x46ef9a=>String(_0x46ef9a.id)===String(_0x508994.customerId))?.["phone"]||''
      }; return {
        'label':"المورد", 'name':_0x508994.supplierName||_0x2bf6ec.suppliers["find"](_0x446165=>String(_0x446165.id)===String(_0x508994.supplierId))?.["name"]||'شراء\x20مباشر', 'phone':_0x508994.supplierPhone||_0x2bf6ec.suppliers['find'](_0x696034=>String(_0x696034.id)===String(_0x508994.supplierId))?.["phone"]||''
      };
    }
    (_0x353887, _0xce785e, _0x430330), _0x4c9f92="sale"===_0xce785e?"فاتورة مبيعات":'فاتورة\x20مشتريات', _0x34f69e=_0x353887.invoiceNumber||_0x353887.number||'', _0x7d069f=String(_0x353887.id||''), _0x304b61=_0x34f69e?_0x87a5f5("رقم الفاتورة", '<bdi\x20dir=\x22ltr\x22>'+_0x52e778(_0x34f69e)+'</bdi>'):_0x87a5f5("رقم العملية", "<bdi dir=\"ltr\">"+_0x52e778(_0x7d069f.slice(-10)||'—')+"</bdi>"), _0x32b6a=function(_0x58991f) {
      const _0x45e0c0=_0x31185b(String(_0x58991f||'').trim()); if(!_0x45e0c0)return''; const _0x206e5b=_0x45e0c0.match(/^(\d{4})-(\d{2})-(\d{2})/); return _0x206e5b?_0x206e5b[3]+'/'+_0x206e5b[2]+'/'+_0x206e5b[1]:_0x52e778(_0x45e0c0);
    }
    (_0x353887.date), _0x2e1f36=function(_0x1f6815) {
      const _0x5e6ab3=Number(_0x1f6815.createdAt||_0x1f6815.created_at||0); if(!Number.isFinite(_0x5e6ab3)||_0x5e6ab3<1000000000000)return''; try {
        return new Intl[("DateTimeFormat")]("en-US", {
          'hour':"2-digit", 'minute':'2-digit'
        }).format(new Date(_0x5e6ab3));
      }
      catch(_0xa29ec9) {
        return'';
      }
    }
    (_0x353887), _0x3eb7f8=_0x3ba9bd.invoiceIdentity|| {
    }, printSettings=_0x3ba9bd.printSettings|| {
    }, _0x4429ca=false!==printSettings.showLogo?_0x14743e(_0x3eb7f8.logo):'', _0x5528a5=false!==printSettings.showSignature?_0x14743e(_0x3eb7f8.stamp):'', _0x204f90=_0x430330.products['find'](_0x88c1e6=>String(_0x88c1e6.id)===String(_0x353887.productId))|| {
    }, _0x33ce46=function(_0x361b87, _0x5882b7, _0x1a86e8, _0x2002f3) {
      let _0x3b398c=Array.isArray(_0x361b87.items)?_0x361b87.items:_0xb02c59(_0x361b87.items, []); Array.isArray(_0x3b398c)&&_0x3b398c.length||(_0x3b398c=[_0x361b87]); const _0x21be22=_0x3b398c.map(_0x50e7cc=> {
        const _0x4ab566=_0x50e7cc|| {
        }, _0x3f3f09=_0x5882b7&&String(_0x5882b7.id)===String(_0x4ab566.productId||_0x361b87.productId)?_0x5882b7: {
        }, _0x1903b6=_0x4ab566.productName||_0x4ab566.name||(1===_0x3b398c.length?_0x361b87.productName:'')||_0x3f3f09.name||_0x4ab566.productId||'', _0x12fd69=_0x4ab566.unit||(1===_0x3b398c.length?_0x361b87.unit:'')||_0x3f3f09.unit||'', _0x26dcb5=_0x4ab566.qty??_0x4ab566.quantity??(1===_0x3b398c.length?_0x361b87.qty:null), _0x2d1acb=_0x4ab566.unitPrice??_0x4ab566.price??('sale'===_0x1a86e8?_0x361b87.unitPrice:_0x361b87.unitCost??_0x361b87.unitPrice), _0x2a8ad4=_0x4ab566.total??_0x4ab566.amount??(1===_0x3b398c.length?_0x361b87.total:null), _0x554078=null==_0x26dcb5?'':_0x117964(_0x26dcb5), _0x597945=null==_0x2d1acb||''===_0x2d1acb?'':_0x33b22a(_0x2d1acb, _0x2002f3), _0x1af162=null==_0x2a8ad4||''===_0x2a8ad4?null!=_0x26dcb5&&null!=_0x2d1acb?_0x33b22a(Number(_0x26dcb5)*Number(_0x2d1acb), _0x2002f3):'':_0x33b22a(_0x2a8ad4, _0x2002f3); return {
          'itemName':''+_0x52e778(_0x1903b6)+(_0x12fd69?'\x20<small>('+_0x52e778(_0x12fd69)+")</small>":''), 'quantity':_0x554078, 'unitPrice':_0x597945, 'total':_0x1af162, 'hasDetails':!!(_0x1903b6||_0x554078||_0x597945||_0x1af162)
        };
      }); return {
        'hasDetails':_0x21be22.some(_0x4c321c=>_0x4c321c.hasDetails), 'tableRows':_0x21be22.map(_0x220dee=>"<tr><td>"+(_0x220dee.itemName||'—')+"</td><td><bdi dir=\"ltr\">"+(_0x220dee.quantity||'—')+"</bdi></td><td><bdi>"+_0x220dee.unitPrice+"</bdi></td><td><bdi>"+_0x220dee.total+"</bdi></td></tr>").join(''), 'stacked':_0x21be22.map(_0x1fe83f=>_0x1fe83f.hasDetails?"<div class=\"receipt-item-stacked\"><strong>"+(_0x1fe83f.itemName||'—')+"</strong><div>"+(_0x1fe83f.quantity?"<span>الكمية: <bdi>"+_0x1fe83f.quantity+"</bdi></span>":'')+(_0x1fe83f.unitPrice?'<span>السعر:\x20<bdi>'+_0x1fe83f.unitPrice+'</bdi></span>':'')+"</div>"+(_0x1fe83f.total?"<b class=\"item-total\">الإجمالي: <bdi>"+_0x1fe83f.total+"</bdi></b>":'')+'</div>':'').join('')
      };
    }
    (_0x353887, _0x204f90, _0xce785e, _0x4d72d3), _0x48f18b=[_0x3ba9bd.address?'<div>'+_0x52e778(_0x3ba9bd.address)+"</div>":'', _0x3ba9bd.phone?"<div>هاتف: <bdi dir=\"ltr\">"+_0x52e778(_0x3ba9bd.phone)+'</bdi></div>':'', _0x3ba9bd.email||_0x3ba9bd.invoiceEmail?"<div><bdi dir=\"ltr\">"+_0x52e778(_0x3ba9bd.email||_0x3ba9bd.invoiceEmail)+"</bdi></div>":''].filter(Boolean).join(''), _0x3bc411=_0x353887.createdByName||_0x353887.userName||_0x353887.employeeName||'', _0x3ada17=_0x3bc411?_0x87a5f5("الموظف", _0x52e778(_0x3bc411)):'', _0x165bba="sale"!==_0xce785e&&(_0x353887.supplierInvoiceNumber||_0x353887.vendorInvoiceNumber)?_0x87a5f5("رقم فاتورة المورد", "<bdi dir=\"ltr\">"+_0x52e778(_0x353887.supplierInvoiceNumber||_0x353887.vendorInvoiceNumber)+"</bdi>"):'', _0x32f237=function(_0x5e14b1, _0x3d1348, _0x572f04, _0x5db9cd) {
      const _0x5c5ee7=[], _0x3eb2c2=null==_0x572f04?null:Number(_0x572f04), _0x4ffb42=Number(_0x5e14b1.discount||0), _0x2700e2=Number(_0x5e14b1.tax||_0x5e14b1.taxAmount||0), _0x5330e0=Number(_0x5e14b1.fees||_0x5e14b1.additionalFees||0); if(_0x4ffb42>0&&_0x5c5ee7.push(_0x87a5f5("الخصم", _0x33b22a(_0x4ffb42, _0x5db9cd))), _0x2700e2>0&&_0x5c5ee7.push(_0x87a5f5('الضريبة', _0x33b22a(_0x2700e2, _0x5db9cd))), _0x5330e0>0&&_0x5c5ee7.push(_0x87a5f5('رسوم\x20إضافية', _0x33b22a(_0x5330e0, _0x5db9cd))), "sale"===_0x3d1348) {
        const _0x3fee04=String(_0x5e14b1.invoiceType||''); _0x5e14b1.paymentMethod?_0x5c5ee7.push(_0x87a5f5('طريقة\x20الدفع', _0x52e778(_0x5e14b1.paymentMethod))):"cash"===_0x3fee04?_0x5c5ee7.push(_0x87a5f5("نوع البيع", "نقدي")):"credit"===_0x3fee04&&_0x5c5ee7.push(_0x87a5f5('نوع\x20البيع', "آجل / دين")); const _0xb470ed=_0x5e14b1.paidAmount??_0x5e14b1.paid; if(null!=_0xb470ed&&''!==_0xb470ed) {
          const _0x242241=Number(_0xb470ed); if(Number.isFinite(_0x242241)) {
            _0x5c5ee7.push(_0x87a5f5("المدفوع", _0x33b22a(_0x242241, _0x5db9cd), "receipt-paid")); const _0x23ffc4=null!=_0x5e14b1.remainingAmount&&Number.isFinite(Number(_0x5e14b1.remainingAmount))?Math.max(0, Number(_0x5e14b1.remainingAmount)):null!=_0x3eb2c2&&Number.isFinite(_0x3eb2c2)?Math.max(0, _0x3eb2c2-_0x242241):null; null!=_0x23ffc4&&_0x5c5ee7.push(_0x87a5f5("المتبقي", _0x33b22a(_0x23ffc4, _0x5db9cd)));
          }
        }
        _0x5e14b1.paymentStatus&&_0x5c5ee7.push(_0x87a5f5("حالة السداد", _0x52e778(_0x5e14b1.paymentStatus), "receipt-status"));
      }
      else {
        if(null!=_0x5e14b1.paid&&''!==_0x5e14b1.paid) {
          const _0x317919=Number(_0x5e14b1.paid||0); if(!Number.isFinite(_0x317919))return _0x5c5ee7.join(''); if(_0x5c5ee7.push(_0x87a5f5("المدفوع للمورد", _0x33b22a(_0x317919, _0x5db9cd), "receipt-paid")), null!=_0x3eb2c2&&Number.isFinite(_0x3eb2c2)) {
            const _0x55850d=Math.max(0, _0x3eb2c2-_0x317919); _0x55850d>0&&_0x5c5ee7.push(_0x87a5f5("المتبقي للمورد", _0x33b22a(_0x55850d, _0x5db9cd)));
          }
          _0x5e14b1.paymentStatus&&_0x5c5ee7.push(_0x87a5f5("حالة السداد", _0x52e778(_0x5e14b1.paymentStatus), "receipt-status"));
        }
      }
      return _0x5c5ee7.join('');
    }
    (_0x353887, _0xce785e, _0xfddcb0, _0x4d72d3), _0x56f79b='a4'===_0x1ee9cb?'190mm':_0x1ee9cb+'mm', _0x303d1c=_0x5528a5?"<div class=\"receipt-stamp\"><img src=\""+_0x5528a5+"\" alt=\"\"></div>":''; return "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>"+_0x4c9f92+"</title><style>\n      *{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#000;font-family:Arial,Tahoma,sans-serif;font-size:12px;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n      body{width:"+_0x56f79b+';max-width:'+_0x56f79b+";margin:0 auto;padding:3mm}.receipt{width:100%;margin:0 auto;background:#fff;color:#000}\n      .receipt-head{text-align:center;padding:0 0 7px}.receipt-logo{display:block;width:auto;max-width:30mm;max-height:18mm;object-fit:contain;filter:grayscale(1);margin:0 auto 5px}\n      .shop-name{font-size:17px;font-weight:800;line-height:1.25}.shop-lines{margin-top:3px;font-size:10px}.rule{border:0;border-top:1px dotted #333;margin:7px 0}\n      .receipt-title{text-align:center;font-weight:800;font-size:16px;margin:4px 0}.receipt-meta{display:grid;grid-template-columns:1fr;gap:2px}.receipt-row{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:2px 0}.receipt-row>span{flex:1}.receipt-row>b{text-align:left;max-width:65%;overflow-wrap:anywhere}.receipt-party{font-weight:700}.receipt-items{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:4px}.receipt-items th{font-weight:700;text-align:right;padding:4px 2px;border-bottom:1px dotted #333}.receipt-items td{padding:5px 2px;vertical-align:top;overflow-wrap:anywhere}.receipt-items th:nth-child(2),.receipt-items td:nth-child(2){text-align:center;width:13%}.receipt-items th:nth-child(3),.receipt-items td:nth-child(3){text-align:left;width:23%}.receipt-items th:nth-child(4),.receipt-items td:nth-child(4){text-align:left;width:25%}.receipt-items tr{break-inside:avoid;page-break-inside:avoid}.receipt-item-stacked{display:none}.receipt-total{font-size:15px;font-weight:900;border-top:1px dotted #111;margin-top:5px;padding-top:5px}.receipt-paid{font-weight:700}.receipt-status{font-weight:800}.receipt-note{margin-top:6px;overflow-wrap:anywhere}.receipt-qr{text-align:center;margin:8px auto 4px}.receipt-qr img{width:20mm;height:20mm;image-rendering:pixelated}.receipt-stamp{text-align:center;margin:5px auto}.receipt-stamp img{max-width:24mm;max-height:12mm;object-fit:contain;filter:grayscale(1)}.receipt-footer{text-align:center;font-size:10px;margin:8px 0 1px}.receipt-footer div+div{margin-top:2px}\n      .paper-58 .receipt-items{display:none}.paper-58 .receipt-item-stacked{display:block;padding:5px 0;border-bottom:1px dotted #777;break-inside:avoid;page-break-inside:avoid}.paper-58 .receipt-item-stacked>strong{display:block;overflow-wrap:anywhere}.paper-58 .receipt-item-stacked>div{display:flex;justify-content:space-between;gap:4px;font-size:10px;margin-top:3px}.paper-58 .item-total{display:block;text-align:left;margin-top:2px}.paper-58 .receipt-title{font-size:14px}.paper-58 .shop-name{font-size:15px}\n      @media print{body{margin:0 auto;padding:2mm}.receipt{break-inside:auto} .receipt-head,.receipt-title,.receipt-total,.receipt-footer{break-inside:avoid;page-break-inside:avoid}}\n      </style></head><body class=\"paper-"+_0x1ee9cb+"\"><main id=\"invoiceCard\" class=\"receipt paper-"+_0x1ee9cb+"\">\n      <header class=\"receipt-head\">"+(_0x4429ca?"<img class=\"receipt-logo\" src=\""+_0x4429ca+'\x22\x20alt=\x22\x22>':'')+(_0x3ba9bd.shopName?"<div class=\"shop-name\">"+_0x52e778(_0x3ba9bd.shopName)+"</div>":'')+(_0x48f18b?"<div class=\"shop-lines\">"+_0x48f18b+"</div>":'')+"</header>\n      <hr class=\"rule\"><div class=\"receipt-title\">"+_0x4c9f92+"</div><div class=\"receipt-meta\">"+_0x304b61+_0x165bba+(_0x32b6a?_0x87a5f5('التاريخ', "<bdi dir=\"ltr\">"+_0x52e778(_0x32b6a)+"</bdi>"):'')+(_0x2e1f36?_0x87a5f5('الوقت', '<bdi\x20dir=\x22ltr\x22>'+_0x52e778(_0x2e1f36)+"</bdi>"):'')+_0x3ada17+'</div>\x0a\x20\x20\x20\x20\x20\x20<hr\x20class=\x22rule\x22><div\x20class=\x22receipt-row\x20receipt-party\x22><span>'+_0x1f9be4.label+"</span><b>"+_0x52e778(_0x1f9be4.name)+"</b></div>"+(_0x1f9be4.phone?"<div class=\"receipt-row\"><span>الهاتف</span><b><bdi dir=\"ltr\">"+_0x52e778(_0x1f9be4.phone)+"</bdi></b></div>":'')+"\n      "+(_0x33ce46.hasDetails?"<hr class=\"rule\"><table class=\"receipt-items\"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>"+_0x33ce46.tableRows+"</tbody></table>"+_0x33ce46.stacked:'')+"\n      "+(null==_0xfddcb0?'':'<div\x20class=\x22receipt-row\x20receipt-total\x22><span>الإجمالي\x20النهائي</span><b><bdi>'+_0x33b22a(_0xfddcb0, _0x4d72d3)+"</bdi></b></div>")+_0x32f237+"\n      "+(_0x353887.notes?"<hr class=\"rule\"><div class=\"receipt-note\"><b>ملاحظات:</b> "+_0x52e778(_0x353887.notes)+"</div>":'')+_0x303d1c+"\n      <hr class=\"rule\"><div class=\"receipt-footer\"><div>"+_0x52e778(_0x3ba9bd.receiptThankYou||_0x3ba9bd.thankYouText||"شكراً لتعاملكم معنا")+"</div>"+(_0x3ba9bd.invoiceFooter?"<div>"+_0x52e778(_0x3ba9bd.invoiceFooter)+'</div>':'')+'</div>\x0a\x20\x20\x20\x20\x20\x20</main></body></html>';
  }
  async function printRecord(_0x3e8842, _0x9bd3aa) {
    let _0x4cfb2b=function(_0x3d6eb8, _0x5636fa) {
      return _0x40e5a9(_0x3d6eb8).find(_0x8ab878=>String(_0x8ab878.id)===String(_0x5636fa))||null;
    }
    ("sale"===_0x3e8842?"sales":'invoice'===_0x3e8842?"invoices":'purchases', _0x9bd3aa); if(!_0x4cfb2b)return'function'==typeof window.toast&&window.toast("error", "تعذر العثور على بيانات العملية للطباعة"), false; const _0x48d81a="sale"===_0x3e8842?"sale":'purchase', _0x410fbf=(function() {
      let _0x51b33f=[]; try {
        window.Android&&"function"==typeof window.Android['getCustomers']?_0x51b33f=_0xb02c59(window.Android["getCustomers"]()||'[]', []):'function'==typeof window.DB?.["getCustomers"]&&(_0x51b33f=_0xb02c59(window.DB['getCustomers'](), []));
      }
      catch(_0x27a137) {
      }
      return Array.isArray(_0x51b33f)||(_0x51b33f=[]), {
        'products':_0x40e5a9("products"), 'suppliers':_0x40e5a9("suppliers"), 'customers':_0x51b33f
      };
    }
    ()), _0x295e82=_0x541e9e(); if("sale"===_0x3e8842&&"function"==typeof window.NoryxResolveSaleLedgerLink) {
      const _0x2ec9e2=window.NoryxResolveSaleLedgerLink(_0x4cfb2b); if(null!=_0x2ec9e2?.["paidAmount"]&&Number.isFinite(Number(_0x2ec9e2.paidAmount))) {
        const _0x335813=Math.max(0, Math.min(Number(_0x4cfb2b.total||0), Number(_0x2ec9e2.paidAmount))); _0x4cfb2b= {
          ..._0x4cfb2b, 'paidAmount':_0x335813, 'remainingAmount':Math.max(0, Number(_0x4cfb2b.total||0)-_0x335813), 'paymentStatus':_0x335813>=Number(_0x4cfb2b.total||0)-0.000001?"مدفوعة":_0x335813>0?'مدفوعة\x20جزئياً':"غير مدفوعة"
        };
      }
    }
    let _0x5eb839=_0x487b8a(_0x4cfb2b, _0x48d81a, _0x410fbf), _0x29515a=''; var _0x2176c0; if(false!==(_0x295e82.printSettings|| {
    }).showQR&&(_0x29515a=await(_0x2176c0='NORYX:'+_0x48d81a+':'+(_0x4cfb2b.invoiceNumber||_0x4cfb2b.number||_0x4cfb2b.id), new Promise(_0x180836=> {
      if(!_0x2176c0||"function"!=typeof window.QRCode)return _0x180836(''); const _0x3c7f99=document.createElement('div'); _0x3c7f99.style["cssText"]='position:fixed;left:-10000px;top:0;width:100px;height:100px', document.body['appendChild'](_0x3c7f99); try {
        new window.QRCode(_0x3c7f99, {
          'text':String(_0x2176c0), 'width':88, 'height':88, 'colorDark':"#000000", 'colorLight':"#ffffff"
        }), setTimeout(()=> {
          try {
            const _0x38c58d=_0x3c7f99.querySelector("canvas"), _0x2e869a=_0x3c7f99.querySelector("img"); _0x180836(_0x38c58d?.["toDataURL"]("image/png")||_0x2e869a?.['src']||'');
          }
          catch(_0x2a50d3) {
            _0x180836('');
          }
          finally {
            _0x3c7f99.remove();
          }
        }, 80);
      }
      catch(_0x1bec69) {
        _0x3c7f99.remove(), _0x180836('');
      }
    }))), _0x29515a) {
      const _0x3da361="<hr class=\"rule\"><div class=\"receipt-footer\">"; _0x5eb839=_0x5eb839.replace(_0x3da361, "<div class=\"receipt-qr\"><img src=\""+_0x29515a+"\" alt=\"QR\"></div>"+_0x3da361);
    }
    return window.NoryxPrint?.["openHtmlPreview"]?window.NoryxPrint['openHtmlPreview'](_0x5eb839, ("sale"===_0x48d81a?'فاتورة\x20مبيعات':"فاتورة مشتريات")+'\x20'+(_0x4cfb2b.number||_0x4cfb2b.invoiceNumber||String(_0x4cfb2b.id).slice(-8))):("function"==typeof window.toast&&window.toast("error", 'محرك\x20الطباعة\x20غير\x20متاح'), false);
  }
  function _0x511b08(_0x5bb204, _0x40a56d, _0x4986e4) {
    const _0x184f0f=document.getElementById(_0x5bb204); _0x184f0f&&_0x184f0f.querySelectorAll('.trade-row').forEach(_0xd218f8=> {
      const _0x37c236=_0xd218f8.querySelector(_0x40a56d), _0x23e4fe=_0xd218f8.querySelector(".row-actions"); if(!_0x37c236||!_0x23e4fe||_0x23e4fe.querySelector("[data-noryx-thermal-print]"))return; const _0x1ce7fc=_0x37c236.dataset["sale"===_0x4986e4?"pngSale":"invoice"===_0x4986e4?"pngInv":"pngPurchase"]; if(!_0x1ce7fc)return; const _0x3fa3c1=document.createElement("button"); _0x3fa3c1.type='button', _0x3fa3c1.className="trade-btn secondary", _0x3fa3c1.dataset["noryxThermalPrint"]=_0x4986e4, _0x3fa3c1.dataset["recordId"]=_0x1ce7fc, _0x3fa3c1.textContent='en'===document.documentElement["lang"]?"Print":"طباعة", _0x23e4fe.insertBefore(_0x3fa3c1, _0x37c236.nextSibling);
    });
  }
  function _0x7df228() {
    _0x511b08("saleList", "[data-png-sale]", "sale"), _0x511b08("purchaseList", '[data-png-purchase]', "purchase"), _0x511b08("invoiceList", "[data-png-inv]", "invoice");
  }
  document.addEventListener("click", _0x59a6c5=> {
    const _0x5d2895=_0x59a6c5.target["closest"]("[data-noryx-thermal-print]"); _0x5d2895&&(_0x59a6c5.preventDefault(), _0x59a6c5.stopPropagation(), printRecord(_0x5d2895.dataset['noryxThermalPrint'], _0x5d2895.dataset["recordId"])["catch"](_0x43fa92=> {
      console.error("Thermal receipt failed", _0x43fa92), 'function'==typeof window.toast&&window.toast("error", _0x43fa92?.["message"]||"تعذر تجهيز الفاتورة للطباعة");
    }));
  }); const _0x56ad8a=new MutationObserver(_0x7df228), _0x540e28=()=> {
    ["saleList", "purchaseList", 'invoiceList'].forEach(_0xf07d3=> {
      const _0x13df48=document.getElementById(_0xf07d3); _0x13df48&&_0x56ad8a.observe(_0x13df48, {
        'childList':true, 'subtree':true
      });
    }), _0x7df228();
  }; 'loading'===document.readyState?document.addEventListener("DOMContentLoaded", _0x540e28, {
    'once':true
  }):_0x540e28();
}
());
