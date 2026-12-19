!(function() {
  'use strict'; const _0x1d52d9= {
    'printers':[], 'defaultPrinterId':'', 'enabled':false, 'connectionType':"bluetooth", 'paperSize':'80', 'mode':'preview', 'copies':1, 'paperWidthMm':80, 'paperHeightMm':200, 'orientation':"portrait"
  }, _0x4a61b9=()=>!(!window.Android||"function"!=typeof window.Android["getLocalPrinterSettings"]); let _0x3a3353=null, _0x393d4c=[], _0x39aaef=[], _0x2677c8=[]; function _0x4fa219(_0x1d8500, fallback) {
    try {
      return JSON.parse(_0x1d8500);
    }
    catch(_0x1c8841) {
      return fallback;
    }
  }
  function _0x5992f2() {
    let _0x3af11c; _0x3af11c=_0x4a61b9()?_0x4fa219(window.Android['getLocalPrinterSettings'](), _0x1d52d9):_0x4fa219(localStorage.getItem('noryx_printer_local.v1')||'{}', _0x1d52d9), _0x3af11c=_0x3af11c|| {
    }; const printers=Array.isArray(_0x3af11c.printers)?_0x3af11c.printers:[], _0x1b1935=printers.find(_0x30770b=>_0x30770b.id===_0x3af11c.defaultPrinterId), _0x11ac24='wifi_tcp'===_0x1b1935?.["transport"]?"wifi":"usb"===_0x1b1935?.["transport"]?"usb":"bluetooth", _0x3d5a88="boolean"==typeof _0x3af11c.enabled?_0x3af11c.enabled:"direct"===_0x3af11c.mode, _0x10a032=null!=_0x3af11c.paperSize||null!=_0x3af11c.paperWidthMm||null!=_0x3af11c.paperHeightMm, _0x3cfa2c=['58', '80', 'a4'].includes(String(_0x3af11c.paperSize||'').toLowerCase())?String(_0x3af11c.paperSize).toLowerCase():Number(_0x3af11c.paperHeightMm)>=297?'a4':Number(_0x3af11c.paperWidthMm)>=80?'80':_0x10a032?'58':'80', _0x54990f=['bluetooth', "wifi", "usb"].includes(_0x3af11c.connectionType)?_0x3af11c.connectionType:_0x11ac24; return {
      ..._0x1d52d9, ..._0x3af11c, 'enabled':_0x3d5a88, 'connectionType':_0x54990f, 'paperSize':_0x3cfa2c, 'mode':_0x3d5a88?"direct":"preview", 'printers':printers
    };
  }
  function _0x5de983(_0x4c1c2b) {
    const _0x585f63=['58', '80', 'a4'].includes(String(_0x4c1c2b.paperSize||'').toLowerCase())?String(_0x4c1c2b.paperSize).toLowerCase():'80', _0xb2e210=true===_0x4c1c2b.enabled||"direct"===_0x4c1c2b.mode, _0x45a7fb= {
      'printers':(Array.isArray(_0x4c1c2b.printers)?_0x4c1c2b.printers:[]).slice(0, 25), 'defaultPrinterId':String(_0x4c1c2b.defaultPrinterId||''), 'enabled':_0xb2e210, 'connectionType':["bluetooth", "wifi", 'usb'].includes(_0x4c1c2b.connectionType)?_0x4c1c2b.connectionType:"bluetooth", 'paperSize':_0x585f63, 'mode':_0xb2e210?"direct":"preview", 'copies':Math.min(5, Math.max(1, Number(_0x4c1c2b.copies)||1)), 'paperWidthMm':'80'===_0x585f63?80:'a4'===_0x585f63?210:58, 'paperHeightMm':'a4'===_0x585f63?297:200, 'orientation':"landscape"===_0x4c1c2b.orientation?"landscape":"portrait"
    }; if(_0x4a61b9()) {
      const _0x37a1c3=window.Android["saveLocalPrinterSettings"](JSON.stringify(_0x45a7fb)); return _0x37a1c3||_0x58648c("error", "تعذر حفظ إعدادات الطابعة محلياً"), !!_0x37a1c3;
    }
    try {
      return localStorage.setItem('noryx_printer_local.v1', JSON.stringify(_0x45a7fb)), true;
    }
    catch(_0xe1f12a) {
      return _0x58648c("error", 'تعذر\x20حفظ\x20الإعدادات\x20على\x20هذا\x20الجهاز'), false;
    }
  }
  function _0x58648c(_0x5d33d2, _0x4888b8) {
    "function"==typeof window.toast?window.toast(_0x5d33d2, _0x4888b8):window.Swal?.["fire"]?window.Swal['fire']({
      'toast':true, 'position':"top", 'icon':"error"===_0x5d33d2?'error':"success", 'title':_0x4888b8, 'showConfirmButton':false, 'timer':3500
    }):console.info('[NORYX\x20print]', _0x4888b8);
  }
  function _0x595d4b(_0x5dcb99=_0x5992f2()) {
    if('a4'===_0x5dcb99.paperSize)return null; const _0x5df656=_0x5dcb99.printers['filter'](_0x16fc4c=>'wifi'===_0x5dcb99.connectionType?"wifi_tcp"===_0x16fc4c.transport:"usb"===_0x5dcb99.connectionType?'usb'===_0x16fc4c.transport:["bluetooth_spp", "bluetooth_ble"].includes(_0x16fc4c.transport)); return _0x5df656.find(_0x473db1=>_0x473db1.id===_0x5dcb99.defaultPrinterId)||_0x5df656[0]||null;
  }
  function _0x4c10c2(_0x2c1470) {
    return String(_0x2c1470??'').replace(/[&<>"']/g, _0x1abe35=>({
      '&':"&amp;", '<':"&lt;", '>':"&gt;", '\x22':'&quot;', '\x27':"&#39;"
    }
    [_0x1abe35]));
  }
  function _0x2770f7() {
    return "printer-"+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2, 9);
  }
  function _0x4a7078(_0x3f7ccd) {
    return!!_0x3f7ccd&&"android_print"!==_0x3f7ccd.transport;
  }
  function _0x28712d(_0x4e0429, _0x2db338) {
    const _0x5399cd=Math.min(2048, Math.max(128, Number(_0x2db338.widthDots)||384)), _0x5d449e="<style id=\"noryx-thermal-layout\">\n      @page{size:"+(Number(_0x2db338.paperWidthMm)||58)+"mm auto;margin:0}html,body{width:"+_0x5399cd+"px!important;min-width:"+_0x5399cd+'px!important;margin:0!important;padding:0!important;background:#fff!important;overflow:visible!important}\x0a\x20\x20\x20\x20\x20\x20body{display:block!important;box-sizing:border-box!important}\x0a\x20\x20\x20\x20\x20\x20#invoiceCard,.invoice-card,.invoice-wrap,.v-sheet{width:'+_0x5399cd+"px!important;max-width:"+_0x5399cd+"px!important;min-width:0!important;margin:0!important;box-sizing:border-box!important;transform:none!important;box-shadow:none!important}\n      .v-sheet{position:relative!important;height:auto!important;min-height:0!important;overflow:visible!important;padding:14px!important;border:0!important;direction:rtl!important;font-family:Arial,Tahoma,sans-serif!important}\n      .v-header{height:auto!important;padding:10px 4px!important;display:flex!important;flex-direction:column!important;gap:8px!important;direction:rtl!important;text-align:center!important}\n      .v-business{width:100%!important;font-size:13px!important;line-height:1.45!important;text-align:center!important}\n      .v-business-en{display:grid!important;grid-template-columns:1fr 1fr!important;direction:rtl!important}\n      .v-title{width:100%!important;text-align:center!important}.v-title-en{font-size:16px!important}.v-title-ar{font-size:20px!important}.v-title .v-logo{width:52px!important;height:38px!important}\n      .v-body{position:relative!important;padding:5px 0!important;font-size:15px!important}\n      .v-line{min-height:0!important;display:block!important;padding:8px 0!important;white-space:normal!important;overflow-wrap:anywhere!important}\n      .v-line span{display:block!important;font-size:13px!important;margin-bottom:3px!important}.v-line b{display:block!important;min-width:0!important;overflow:visible!important;text-overflow:clip!important;white-space:normal!important;line-height:1.5!important;font-size:15px!important}\n      .v-line.v-amount b{height:auto!important;line-height:1.5!important;padding:6px!important}.v-signatures{margin:18px 0 8px!important;justify-content:center!important}.v-signatures div{min-width:120px!important}.v-footer{position:static!important;height:auto!important;padding:7px 2px!important;text-align:center!important;font-size:10px!important}\n    </style>"; return String(_0x4e0429||'').replace(/<\/head>/i, _0x5d449e+'</head>');
  }
  function _0xa5eb1a(_0x25c02c) {
    return/<article\b[^>]*class=["'][^"']*\bv-sheet\b/i['test'](String(_0x25c02c||''));
  }
  function _0x44d5f2(_0x4b21bb, _0x564861=_0x5992f2()) {
    const _0x23200b=String(_0x4b21bb||''); if(_0xa5eb1a(_0x23200b))return _0x23200b; const _0x43e87b=_0x564861.paperSize||'58', _0x1b40eb='a4'===_0x43e87b?"190mm":'80'===_0x43e87b?"80mm":"58mm", _0x39973f="<style id=\"noryx-paper-size\">@page{size:"+('a4'===_0x43e87b?'A4':'80'===_0x43e87b?"80mm auto":"58mm auto")+";margin:"+('a4'===_0x43e87b?"8mm":'0')+"}@media print{html,body{width:"+_0x1b40eb+"!important;max-width:"+_0x1b40eb+"!important}#invoiceCard,.invoice-card,.invoice-wrap,.v-sheet{width:"+_0x1b40eb+"!important;max-width:"+_0x1b40eb+"!important;min-width:0!important;box-sizing:border-box!important}}</style>"; return _0x23200b.replace(/<\/head>/i, _0x39973f+"</head>");
  }
  function _0x3648fe(_0x373d85, _0x44415f) {
    const _0x178e6e=Math.min(5, Math.max(1, Number(_0x44415f)||1)); if(_0x178e6e<=1||String(_0x373d85||'').length*_0x178e6e>1900000)return String(_0x373d85||''); try {
      const _0x2bc054=new DOMParser().parseFromString(String(_0x373d85||''), "text/html"), _0x1206a1=_0x2bc054.body["innerHTML"]; return _0x2bc054.body['innerHTML']=Array["from"]({
        'length':_0x178e6e
      }, (_0x17f87f, _0x3424e4)=>"<div class=\"noryx-print-copy\""+(_0x3424e4?'\x20style=\x22break-before:page;page-break-before:always\x22':'')+'>'+_0x1206a1+"</div>").join(''), "<!doctype html>"+_0x2bc054.documentElement["outerHTML"];
    }
    catch(_0x13c36e) {
      return String(_0x373d85||'');
    }
  }
  function _0x37afd1(_0x1fa383, _0x1b28c2, _0x26cae9=null) {
    _0x29bde9(); const _0x55dd83=document.createElement("div"); _0x55dd83.id='noryx-print-preview', _0x55dd83.setAttribute('role', "dialog"), _0x55dd83.setAttribute('aria-modal', "true"), _0x55dd83.setAttribute("aria-label", "معاينة الطباعة"); const _0x57957e=_0xa5eb1a(_0x1fa383), _0x587f33=_0x57957e&&!/id=["']noryx-thermal-layout["']/i["test"](String(_0x1fa383||'')); _0x587f33&&_0x55dd83.classList['add']("noryx-fixed-voucher"), _0x55dd83.innerHTML="<style>\n      #noryx-print-preview{position:fixed;inset:0;z-index:2147483000;background:rgba(8,17,35,.74);display:flex;flex-direction:column;font-family:system-ui,sans-serif;direction:rtl;color:#16213a}\n      #noryx-print-preview .noryx-toolbar{display:flex;align-items:center;gap:8px;padding:10px;background:#0b2a5b;color:#fff;flex-wrap:wrap}\n      #noryx-print-preview .noryx-toolbar strong{margin-inline-end:auto}\n      #noryx-print-preview button{border:0;border-radius:8px;padding:9px 14px;font-weight:700;cursor:pointer}\n      #noryx-print-preview .noryx-print-action{background:#8ef0b2;color:#092b1a}\n      #noryx-print-preview .noryx-close{background:#fff;color:#1c2740}\n      #noryx-print-preview .noryx-paper{flex:1;min-height:0;background:#dfe4ec;padding:12px;overflow:auto;display:flex;justify-content:center}\n      #noryx-print-preview iframe{border:0;background:#fff;width:min(100%,980px);height:100%;min-height:65vh;box-shadow:0 8px 30px #0003}\n      #noryx-print-preview.noryx-fixed-voucher .noryx-paper{align-items:center;justify-content:center}\n      #noryx-print-preview.noryx-fixed-voucher iframe{flex:0 0 auto;min-height:0;max-width:none}\n      @media print{body>*:not(#noryx-print-preview){display:none!important}#noryx-print-preview{position:static;inset:auto;display:block;background:#fff;color:#000}#noryx-print-preview .noryx-toolbar{display:none!important}#noryx-print-preview .noryx-paper{display:block;padding:0;overflow:visible;background:#fff}#noryx-print-preview iframe{width:100%;height:auto;min-height:0;box-shadow:none}}\n    </style><div class=\"noryx-toolbar\"><strong>معاينة: "+_0x4c10c2(_0x1b28c2||"NORYX")+"</strong><button type=\"button\" class=\"noryx-print-action\" data-print-confirm>طباعة</button><button type=\"button\" class=\"noryx-close\" data-print-close>إغلاق</button></div><div class=\"noryx-paper\"><iframe title=\"معاينة المستند\" sandbox=\"allow-same-origin allow-modals\" ></iframe></div>", document.body["appendChild"](_0x55dd83); const _0x145d57=_0x55dd83.querySelector("iframe"), _0x45fce7=document.createElement("div"); if(_0x45fce7.hidden=true, _0x45fce7.style["cssText"]="align-self:center;max-width:560px;padding:16px 20px;border-radius:12px;background:#fff;color:#16213a;line-height:1.7;text-align:center;direction:rtl", _0x45fce7.textContent=_0x4a61b9()&&"function"==typeof window.Android?.["printHtmlDocument"]?"تعذرت معاينة السند في WebView. اضغط «طباعة» لفتح الطباعة النظامية في Android.":"تعذرت معاينة السند. أعد فتح المعاينة أو اطبع من المتصفح.", _0x55dd83.querySelector(".noryx-paper").appendChild(_0x45fce7), _0x587f33) {
      const _0x487460=()=> {
        const _0x1605d5=_0x145d57.contentDocument, _0x441277=_0x1605d5?.["querySelector"](".v-sheet"), _0x526bff=_0x55dd83.querySelector(".noryx-paper"); if(!_0x1605d5||!_0x441277||!_0x526bff)return; const _0x5b1281=_0x441277.offsetWidth||860, _0x18ba05=_0x441277.offsetHeight||583, _0x36c884=Math.max(1, _0x526bff.clientWidth-24), _0x902864=Math.max(1, _0x526bff.clientHeight-24), _0x138aee=Math.min(1, _0x36c884/_0x5b1281, _0x902864/_0x18ba05), _0x22293f=Math.max(1, Math.round(_0x5b1281*_0x138aee)), _0x1190d4=Math.max(1, Math.round(_0x18ba05*_0x138aee)); Object.assign(_0x1605d5.documentElement["style"], {
          'width':_0x22293f+'px', 'height':_0x1190d4+'px', 'minHeight':_0x1190d4+'px', 'overflow':'hidden'
        }), Object.assign(_0x1605d5.body['style'], {
          'width':_0x5b1281+'px', 'height':_0x18ba05+'px', 'minHeight':_0x18ba05+'px', 'margin':'0', 'padding':'0', 'display':"flex", 'justifyContent':"flex-start", 'alignItems':'flex-start', 'overflow':"hidden", 'transformOrigin':'top\x20left', 'transform':"scale("+_0x138aee+')'
        }), Object.assign(_0x145d57.style, {
          'width':_0x22293f+'px', 'height':_0x1190d4+'px', 'minHeight':'0', 'maxWidth':'none', 'flex':"0 0 auto", 'overflow':"hidden"
        });
      }; _0x145d57.addEventListener('load', _0x487460), window.addEventListener("resize", _0x487460), _0x55dd83.__noryxVoucherFit=_0x487460;
    }
    const _0x51ae6a=_0x413714(_0x145d57, _0x1fa383); if(_0x587f33) {
      const _0x1b0549=()=> {
        _0x145d57.hidden=true, _0x45fce7.hidden=false;
      }; Promise.resolve(_0x51ae6a).then(()=> {
        const _0x33b9a6=_0x145d57.contentDocument?.['querySelector'](".v-sheet"), _0x44a50c=_0x33b9a6?.["getBoundingClientRect"]?.(); (!_0x33b9a6||!_0x44a50c||_0x44a50c.width<=0||_0x44a50c.height<=0)&&_0x1b0549();
      })['catch'](_0x1b0549);
    }
    return _0x55dd83.querySelector("[data-print-close]").addEventListener("click", _0x29bde9), _0x55dd83.addEventListener("click", _0x246f15=> {
      _0x246f15.target===_0x55dd83&&_0x29bde9();
    }), _0x55dd83.querySelector("[data-print-confirm]").addEventListener("click", async()=> {
      const _0x2d5674=_0x5992f2(), _0x2e06ce=_0x595d4b(_0x2d5674); let _0x218bfe=false, frameworkFallbackAttempted=false; const openFrameworkFallback=()=> {
        if(frameworkFallbackAttempted||!_0x57957e||!_0x4a61b9()||"function"!=typeof window.Android?.["printHtmlDocument"])return false; frameworkFallbackAttempted=true; try {
          return!!window.Android["printHtmlDocument"](_0x3648fe(_0x1fa383, _0x2d5674.copies), _0x1b28c2||"NORYX")&&(_0x58648c("info", "تعذرت معاينة الصورة؛ فُتحت واجهة الطباعة النظامية في Android"), _0x29bde9(), true);
        }
        catch(_0x51dc9a) {
          return false;
        }
      }; try {
        if(_0x2d5674.enabled&&_0x4a7078(_0x2e06ce)&&_0x4a61b9()) {
          let _0x34b387=true; try {
            await _0x3db33b(_0x145d57);
          }
          catch(_0x2dd8d9) {
            _0x34b387=false;
          }
          const _0x1a19d7=_0x34b387?_0x26cae9||_0x145d57.contentDocument?.["querySelector"]('#invoiceCard,.v-sheet,main,body'):null, _0x25a246=_0x1a19d7?.["getBoundingClientRect"]?.(); if(!_0x1a19d7||!_0x25a246||_0x25a246.width<=0||_0x25a246.height<=0||!window.html2canvas) {
            if(openFrameworkFallback())return; throw new Error("تعذر تجهيز معاينة السند أو صورة الطباعة؛ استخدم Android Print Framework أو متصفحاً متوافقاً");
          }
          const _0x20caeb=(await window.html2canvas(_0x1a19d7, {
            'scale':2, 'backgroundColor':'#fff', 'useCORS':true, 'logging':false, 'windowWidth':_0x1a19d7.scrollWidth||undefined
          })).toDataURL("image/png"); return _0x218bfe=true, (window.Android["submitPrinterRaster"](_0x20caeb, _0x1b28c2||"NORYX", _0x2e06ce.id, _0x2d5674.copies)&&_0x58648c("success", "أُنشئت مهمة الطباعة؛ راقب حالتها قبل إعادة الإرسال"), void _0x29bde9());
        }
        if(_0x4a61b9()&&"function"==typeof window.Android?.["printHtmlDocument"])window.Android["printHtmlDocument"](_0x3648fe(_0x1fa383, _0x2d5674.copies), _0x1b28c2||'NORYX')?_0x58648c('success', "فُتحت خدمة الطباعة في Android"):_0x58648c("error", "تعذر فتح خدمة الطباعة"); else _0x145d57.hidden=false, _0x45fce7.hidden=true, await _0x3db33b(_0x145d57), _0x55dd83.__noryxVoucherFit&&(_0x145d57.removeEventListener("load", _0x55dd83.__noryxVoucherFit), window.removeEventListener("resize", _0x55dd83.__noryxVoucherFit), delete _0x55dd83.__noryxVoucherFit, ['width', 'height', 'min-height', 'max-width', "flex", "overflow"].forEach(_0x23a593=>_0x145d57.style["removeProperty"](_0x23a593))), await _0x413714(_0x145d57, _0x3648fe(_0x1fa383, _0x2d5674.copies)), _0x145d57.contentWindow['focus'](), _0x145d57.contentWindow["print"](); _0x29bde9();
      }
      catch(_0x5e07d9) {
        if(!_0x218bfe&&openFrameworkFallback())return; console.error("NORYX print failed", _0x5e07d9), _0x58648c('error', _0x5e07d9?.["message"]||"تعذرت الطباعة");
      }
    }), _0x55dd83;
  }
  function _0x3db33b(_0x1454b1) {
    return _0x1454b1.__noryxLoadPromise?_0x1454b1.__noryxLoadPromise:"complete"===_0x1454b1.contentDocument?.['readyState']&&_0x1454b1.contentDocument?.['body']?.["childNodes"]?.["length"]?Promise.resolve():new Promise((_0x1acc96, _0x47a802)=> {
      const _0x1f9010=setTimeout(()=>_0x47a802(new Error('انتهت\x20مهلة\x20تجهيز\x20المعاينة')), 8000); _0x1454b1.addEventListener("load", ()=> {
        clearTimeout(_0x1f9010), setTimeout(_0x1acc96, 180);
      }, {
        'once':true
      });
    });
  }
  function _0x29bde9() {
    const _0x89260f=document.getElementById("noryx-print-preview"), _0x12d85e=_0x89260f?.['__noryxVoucherFit']; _0x12d85e&&(window.removeEventListener("resize", _0x12d85e), _0x89260f.querySelector("iframe")?.['removeEventListener']("load", _0x12d85e)), _0x89260f?.['remove']();
  }
  function _0x413714(_0xe42fcb, _0x1b8bf6) {
    const _0x13df19=String(_0x1b8bf6||''); let _0x1c095e, _0x4491f7, _0x624aaf, _0x130e7f=false; const _0x40c7f0=new Promise((_0x4c1f1a, _0x215df3)=> {
      _0x1c095e=_0x4c1f1a, _0x4491f7=_0x215df3;
    }), _0x2a8829=_0x61b4cf=> {
      _0x130e7f||(_0x130e7f=true, clearTimeout(_0x624aaf), _0x61b4cf?_0x4491f7(_0x61b4cf):_0x1c095e());
    }; _0xe42fcb.__noryxLoadPromise=_0x40c7f0, _0xe42fcb.addEventListener("load", ()=> {
      setTimeout(()=>_0x2a8829(), 180);
    }, {
      'once':true
    }), _0x624aaf=setTimeout(()=>_0x2a8829(new Error("انتهت مهلة تجهيز المعاينة")), 8000); try {
      if('srcdoc'in _0xe42fcb)_0xe42fcb.srcdoc=_0x13df19; else {
        const _0x2b71d3=_0xe42fcb.contentDocument||_0xe42fcb.contentWindow?.["document"]; if(!_0x2b71d3)throw new Error('Preview\x20frame\x20document\x20is\x20unavailable'); _0x2b71d3.open(), _0x2b71d3.write(_0x13df19), _0x2b71d3.close(), setTimeout(()=>_0x2a8829(), 180);
      }
    }
    catch(_0x357141) {
      try {
        const _0x29a39c=_0xe42fcb.contentDocument||_0xe42fcb.contentWindow?.["document"]; if(!_0x29a39c)throw _0x357141; _0x29a39c.open(), _0x29a39c.write(_0x13df19), _0x29a39c.close(), setTimeout(()=>_0x2a8829(), 180);
      }
      catch(fallbackError) {
        _0x2a8829(fallbackError);
      }
    }
    return _0x40c7f0;
  }
  function _0x260f4b(_0x1611e3, _0x38669d="NORYX") {
    const _0x136593=_0x5992f2(), _0x3c38c6=_0x595d4b(_0x136593), _0x1d23f1=_0x44d5f2(String(_0x1611e3||''), _0x136593); if(_0x3a3353= {
      'html':_0x1d23f1, 'title':String(_0x38669d||"NORYX"), 'element':null
    }, _0x136593.enabled&&_0x4a7078(_0x3c38c6)&&_0x4a61b9())return _0x37afd1(_0x28712d(_0x3a3353.html, _0x3c38c6), _0x3a3353.title), document.querySelector('#noryx-print-preview\x20[data-print-confirm]')?.["click"](), true; if(_0x136593.enabled&&_0x4a61b9()&&"function"==typeof window.Android["printHtmlDocument"]) {
      const _0x40410b=window.Android['printHtmlDocument'](_0x3648fe(_0x3a3353.html, _0x136593.copies), _0x3a3353.title); return _0x40410b||_0x58648c("error", "تعذر فتح خدمة الطباعة النظامية"), !!_0x40410b;
    }
    return _0x37afd1(_0x3a3353.html, _0x3a3353.title), true;
  }
  function _0x5af8f6(_0x28bb83, _0x57c651="NORYX") {
    if(!_0x28bb83)return _0x58648c('error', "لم يتم العثور على محتوى المستند للطباعة"), false; const _0x3cc0f4=function(_0x3ad49c, _0x27e377) {
      const _0x184dbf=_0x3ad49c.cloneNode(true), _0xee1332=[..._0x3ad49c.querySelectorAll('canvas')], _0x3df74b=[..._0x184dbf.querySelectorAll("canvas")]; _0xee1332.forEach((_0x55b352, _0x53df8f)=> {
        try {
          const _0xc03897=document.createElement("img"); _0xc03897.src=_0x55b352.toDataURL("image/png"), _0xc03897.alt="signature or code", _0xc03897.style["cssText"]='width:'+_0x55b352.width+"px;height:"+_0x55b352.height+"px;max-width:100%;", _0x3df74b[_0x53df8f]?.["replaceWith"](_0xc03897);
        }
        catch(_0x5d6089) {
        }
      }); let printableMarkup=_0x184dbf.outerHTML; const _0x26c955=_0x3ad49c.closest(".invoice-wrap"); if(_0x26c955&&_0x26c955!==_0x3ad49c) {
        const _0xb88c23=_0x26c955.cloneNode(true), _0x10b5a9=_0xb88c23.querySelector('#'+_0x3ad49c.id); _0x10b5a9&&_0x10b5a9.replaceWith(_0x184dbf), _0xb88c23.querySelectorAll(".no-print").forEach(_0x367175=>_0x367175.remove()), printableMarkup=_0xb88c23.outerHTML;
      }
      const _0x297e25=[...document.querySelectorAll("link[rel=\"stylesheet\"],style")].map(_0x3e8c01=>_0x3e8c01.outerHTML).join('\x0a'), _0x481115=document.documentElement['dir']||'rtl'; return "<!doctype html><html lang=\""+_0x4c10c2(document.documentElement['lang']||'ar')+"\" dir=\""+_0x4c10c2(_0x481115)+'\x22><head><meta\x20charset=\x22utf-8\x22><meta\x20name=\x22viewport\x22\x20content=\x22width=device-width,initial-scale=1\x22><base\x20href=\x22'+_0x4c10c2(document.baseURI)+"\"><title>"+_0x4c10c2(_0x27e377)+'</title>'+_0x297e25+"<style>html,body{margin:0;background:#fff!important}body{padding:8px}.noryx-preview-hide{display:none!important}@media print{body{padding:0!important}#invoiceCard,.v-sheet{break-inside:avoid}}</style></head><body>"+printableMarkup+'</body></html>';
    }
    (_0x28bb83, _0x57c651), _0x17ce60=_0x5992f2(), _0x32fe85=_0x595d4b(_0x17ce60), _0x5012c7=_0x44d5f2(_0x3cc0f4, _0x17ce60); if(_0x3a3353= {
      'html':_0x5012c7, 'title':String(_0x57c651||'NORYX'), 'element':_0x28bb83
    }, _0x17ce60.enabled&&_0x4a7078(_0x32fe85)&&_0x4a61b9())try {
      if(!window.html2canvas)throw new Error("مكتبة العرض غير متاحة؛ استخدم خدمة الطباعة في Android"); return window.html2canvas(_0x28bb83, {
        'scale':2, 'backgroundColor':"#fff", 'useCORS':true, 'logging':false
      }).then(_0x453c36=> {
        window.Android["submitPrinterRaster"](_0x453c36.toDataURL('image/png'), _0x57c651, _0x32fe85.id, _0x17ce60.copies)&&_0x58648c("success", "أُنشئت مهمة الطباعة المباشرة؛ لم يصل تأكيد خروج الورقة");
      })["catch"](_0x3ef6f5=>_0x58648c("error", _0x3ef6f5?.["message"]||"تعذر تجهيز صورة الطباعة")), true;
    }
    catch(_0x273773) {
      return _0x58648c("error", _0x273773?.["message"]||"تعذرت الطباعة المباشرة"), false;
    }
    if(_0x17ce60.enabled&&_0x4a61b9()&&'function'==typeof window.Android["printHtmlDocument"]) {
      const _0x49539f=window.Android["printHtmlDocument"](_0x3648fe(_0x5012c7, _0x17ce60.copies), _0x57c651); return _0x49539f||_0x58648c("error", "تعذر فتح خدمة الطباعة النظامية"), !!_0x49539f;
    }
    return _0x37afd1(_0x5012c7, _0x57c651, _0x28bb83), true;
  }
  function printCurrentDocument() {
    const _0x31b716=document.querySelector("#invoiceCard, [data-noryx-print-root], .invoice-card"); return _0x31b716?_0x5af8f6(_0x31b716, document.getElementById('invTopTitle')?.['textContent']?.["trim"]()||"فاتورة NORYX"):_0x3a3353?_0x260f4b(_0x3a3353.html, _0x3a3353.title):"function"==typeof _0x41a904&&_0x41a904.call(window);
  }
  const _0x41a904='function'==typeof window.print?window.print["bind"](window):null; function _0x53c626() {
    const _0xbe3ad6=document.getElementById("printerJobs"); if(!_0xbe3ad6)return; _0x4a61b9()&&(_0x2677c8=_0x4fa219(window.Android["getPrinterJobs"](), [])); const _0x4ed40a= {
      'queued':'في\x20قائمة\x20الانتظار', 'connecting':"جارٍ الاتصال أو التجهيز", 'connected':"تم الاتصال فقط", 'device_detected':'اكتشاف\x20USB\x20فقط', 'sending':"جارٍ إرسال البيانات", 'sent_unconfirmed':'أُرسلت\x20البيانات\x20بلا\x20تأكيد\x20خروج\x20الورقة', 'completed':'اكتملت\x20المهمة\x20وفق\x20خدمة\x20الطباعة', 'failed':"فشلت المهمة", 'cancelled':'أُلغيت\x20المهمة', 'outcome_unknown':'النتيجة\x20غير\x20مؤكدة'
    }; _0xbe3ad6.innerHTML=_0x2677c8.length?_0x2677c8.slice().reverse().slice(0, 8).map(_0x266ebf=>"<div style=\"padding:7px;border-bottom:1px solid #e7ebf2\"><b>"+_0x4c10c2(_0x266ebf.documentName)+"</b><small style=\"display:block;color:#667085\">"+_0x4c10c2(_0x4ed40a[_0x266ebf.state]||_0x266ebf.state)+" · "+_0x4c10c2(_0x266ebf.detail)+(_0x266ebf.bytesSent?'\x20·\x20'+Number(_0x266ebf.bytesSent)+" بايت":'')+"</small></div>").join(''):"<small class=\"text-muted-app\">لا توجد مهام طباعة مسجلة.</small>";
  }
  function _0x2bd545() {
    const _0x45943a=_0x5992f2(), _0xa47709=document.getElementById('printerModeInput'), _0x2a70a6=document.getElementById("printerCopiesInput"); _0xa47709&&(_0xa47709.value=_0x45943a.mode), _0x2a70a6&&(_0x2a70a6.value=_0x45943a.copies), (function() {
      const _0x37be5a=document.getElementById('printerList'); if(!_0x37be5a)return; const _0x45dd4a=_0x5992f2(); _0x37be5a.innerHTML=_0x45dd4a.printers["length"]?_0x45dd4a.printers["map"](_0x4d431e=>"<div class=\"printer-item\" style=\"display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px;border-bottom:1px solid #e7ebf2\"><span style=\"flex:1;min-width:140px\"><b>"+_0x4c10c2(_0x4d431e.name)+"</b><small style=\"display:block;color:#667085\">"+_0x4c10c2(_0x4d431e.transport)+" · "+_0x4c10c2(_0x4d431e.protocol)+" · "+_0x4c10c2(_0x4d431e.address||'—')+"</small></span><button type=\"button\" class=\"btn-app btn-outline\" data-printer-default=\""+_0x4c10c2(_0x4d431e.id)+'\x22>'+(_0x4d431e.id===_0x45dd4a.defaultPrinterId?'الافتراضية':'تعيين\x20افتراضية')+"</button><button type=\"button\" class=\"btn-app btn-outline\" data-printer-edit=\""+_0x4c10c2(_0x4d431e.id)+"\">تعديل</button><button type=\"button\" class=\"btn-app btn-outline\" data-printer-delete=\""+_0x4c10c2(_0x4d431e.id)+"\">حذف</button></div>").join(''):"<small class=\"text-muted-app\">لا توجد طابعة محفوظة بعد.</small>", _0x37be5a.querySelectorAll('[data-printer-default]').forEach(_0x4e5e81=>_0x4e5e81.addEventListener("click", ()=> {
        const _0x28c089=_0x5992f2(); _0x28c089.defaultPrinterId=_0x4e5e81.dataset["printerDefault"], _0x5de983(_0x28c089), _0x2bd545();
      })), _0x37be5a.querySelectorAll("[data-printer-edit]").forEach(_0x3b5548=>_0x3b5548.addEventListener("click", ()=>_0x3312cc(_0x45dd4a.printers["find"](_0x4ededd=>_0x4ededd.id===_0x3b5548.dataset["printerEdit"])))), _0x37be5a.querySelectorAll("[data-printer-delete]").forEach(_0x1ad3f4=>_0x1ad3f4.addEventListener("click", ()=> {
        const _0x2fc8f5=_0x5992f2(); _0x2fc8f5.printers=_0x2fc8f5.printers["filter"](_0x36de89=>_0x36de89.id!==_0x1ad3f4.dataset["printerDelete"]), _0x2fc8f5.defaultPrinterId===_0x1ad3f4.dataset["printerDelete"]&&(_0x2fc8f5.defaultPrinterId=_0x2fc8f5.printers[0]?.['id']||''), _0x5de983(_0x2fc8f5), _0x2bd545();
      }));
    }
    ()), _0x53c626();
  }
  function _0x284074(_0x42a71d) {
    return document.getElementById(_0x42a71d)?.["value"]?.["trim"]()||'';
  }
  function _0x3312cc(_0x55e03b=null) {
    const _0x75bdd5=_0x55e03b|| {
      'id':'', 'name':'', 'transport':"wifi_tcp", 'protocol':"escpos", 'address':'', 'port':9100, 'paperWidthMm':80, 'widthDots':576, 'serviceUuid':'', 'writeCharacteristicUuid':'', 'usbVendorId':'', 'usbProductId':''
    }; Object.entries({
      'printerIdInput':'id', 'printerNameInput':"name", 'printerTransportInput':"transport", 'printerProtocolInput':"protocol", 'printerAddressInput':"address", 'printerPortInput':'port', 'printerPaperWidthInput':"paperWidthMm", 'printerWidthDotsInput':"widthDots", 'printerServiceUuidInput':"serviceUuid", 'printerWriteUuidInput':'writeCharacteristicUuid', 'printerUsbVendorInput':"usbVendorId", 'printerUsbProductInput':'usbProductId'
    }).forEach(([_0x5de0e5, _0x5c0af8])=> {
      const _0x424baa=document.getElementById(_0x5de0e5); _0x424baa&&(_0x424baa.value=_0x75bdd5[_0x5c0af8]??'');
    }), document.getElementById('printerTransportInput')?.["dispatchEvent"](new Event("change"));
  }
  function _0x51799a() {
    const _0x5d1b6f=(function() {
      const _0x5c1d4e=_0x284074("printerTransportInput")||"wifi_tcp", _0x522774=Number(_0x284074("printerPaperWidthInput"))||80; return {
        'id':_0x284074("printerIdInput")||_0x2770f7(), 'name':_0x284074('printerNameInput')||"NORYX Printer", 'transport':_0x5c1d4e, 'protocol':"android_print"===_0x5c1d4e?'android':_0x284074("printerProtocolInput")||"escpos", 'address':_0x284074("printerAddressInput"), 'port':Number(_0x284074("printerPortInput"))||9100, 'paperWidthMm':_0x522774, 'widthDots':Number(_0x284074("printerWidthDotsInput"))||(_0x522774<=58?384:576), 'serviceUuid':_0x284074("printerServiceUuidInput"), 'writeCharacteristicUuid':_0x284074("printerWriteUuidInput"), 'usbVendorId':Number(_0x284074('printerUsbVendorInput'))||-1, 'usbProductId':Number(_0x284074("printerUsbProductInput"))||-1, 'cutAfterPrint':false
      };
    }
    ()); if(!_0x5d1b6f.name)return void _0x58648c("error", 'أدخل\x20اسم\x20الطابعة'); if("wifi_tcp"===_0x5d1b6f.transport&&!_0x5d1b6f.address)return void _0x58648c("error", 'أدخل\x20عنوان\x20IP\x20للطابعة'); if(('bluetooth_spp'===_0x5d1b6f.transport||'bluetooth_ble'===_0x5d1b6f.transport)&&!/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/i["test"](_0x5d1b6f.address))return void _0x58648c("error", "أدخل عنوان MAC صالحاً للطابعة"); if(!('bluetooth_ble'!==_0x5d1b6f.transport||_0x5d1b6f.serviceUuid&&_0x5d1b6f.writeCharacteristicUuid))return void _0x58648c("error", 'أدخل\x20UUID\x20خدمة\x20BLE\x20وUUID\x20خاصية\x20الكتابة\x20الخاصة\x20بطراز\x20الطابعة'); if("usb"===_0x5d1b6f.transport&&_0x5d1b6f.usbVendorId<0&&_0x5d1b6f.usbProductId<0)return void _0x58648c('error', "اختر جهاز USB متصلاً أولاً"); const _0x5c9a58=_0x5992f2(), _0x2c532a=_0x5c9a58.printers["some"](_0x3ad86e=>_0x3ad86e.id===_0x5d1b6f.id); _0x5c9a58.printers=_0x2c532a?_0x5c9a58.printers['map'](_0xc4c46b=>_0xc4c46b.id===_0x5d1b6f.id?_0x5d1b6f:_0xc4c46b):[..._0x5c9a58.printers, _0x5d1b6f], _0x5c9a58.defaultPrinterId&&_0x2c532a||(_0x5c9a58.defaultPrinterId=_0x5d1b6f.id), _0x5de983(_0x5c9a58)&&(_0x58648c("success", 'حُفظت\x20الطابعة\x20على\x20هذا\x20الجهاز\x20فقط'), _0x3312cc(), _0x2bd545());
  }
  function _0x3cc457(_0x114604, _0x810661) {
    const _0x557e07=document.getElementById(_0x810661); _0x557e07&&(_0x557e07.innerHTML=_0x114604.length?_0x114604.map((_0x29c5cb, _0x424213)=>"<button type=\"button\" class=\"btn-app btn-outline\" data-discovered=\""+_0x424213+"\" style=\"margin:3px\">"+_0x4c10c2(_0x29c5cb.name)+'\x20·\x20'+_0x4c10c2(_0x29c5cb.transport)+"</button>").join(''):"<small class=\"text-muted-app\">لم يتم العثور على أجهزة متوافقة.</small>", _0x557e07.querySelectorAll('[data-discovered]').forEach(_0x22176c=>_0x22176c.addEventListener("click", ()=> {
      return _0x15b38e=_0x114604[Number(_0x22176c.dataset["discovered"])], _0x3312cc({
        ..._0x15b38e, 'id':'', 'paperWidthMm':80, 'widthDots':576, 'port':9100, 'protocol':"escpos", 'serviceUuid':'', 'writeCharacteristicUuid':''
      }), void _0x58648c("success", ("bluetooth_ble"===_0x15b38e.transport?'BLE\x20عام:\x20يلزم\x20إدخال\x20UUIDs\x20التي\x20توفرها\x20الشركة\x20المصنّعة؛\x20الاكتشاف\x20لا\x20يثبت\x20توافق\x20بروتوكول\x20الطابعة.':'')||'تم\x20اختيار\x20'+_0x15b38e.name+"؛ احفظه لإضافته محلياً"); var _0x15b38e;
    })));
  }
  function _0x14c2c7(_0xee0125) {
    if(!_0xee0125||!_0xee0125.transport)return false; const _0x55d992=_0x5992f2(); let _0x4acab2=_0x55d992.printers["find"](_0x2c26cf=>function(_0x548e80, _0x56e707) {
      return!(!_0x548e80||!_0x56e707||_0x548e80.transport!==_0x56e707.transport)&&("usb"===_0x56e707.transport?Number(_0x548e80.usbVendorId)===Number(_0x56e707.vendorId)&&Number(_0x548e80.usbProductId)===Number(_0x56e707.productId):String(_0x548e80.address||'').toLowerCase()===String(_0x56e707.address||'').toLowerCase());
    }
    (_0x2c26cf, _0xee0125)); if("bluetooth_ble"===_0xee0125.transport&&!_0x4acab2)return false; const _0x3dbd70='80'===_0x55d992.paperSize?80:58; _0x4acab2=_0x4acab2? {
      ..._0x4acab2, 'name':_0xee0125.name||_0x4acab2.name, 'address':_0xee0125.address||_0x4acab2.address, 'port':Number(_0xee0125.port)||_0x4acab2.port, 'usbVendorId':Number(_0xee0125.vendorId??_0x4acab2.usbVendorId), 'usbProductId':Number(_0xee0125.productId??_0x4acab2.usbProductId)
    }
    : {
      'id':_0x2770f7(), 'name':_0xee0125.name||"NORYX Printer", 'transport':_0xee0125.transport, 'protocol':_0xee0125.protocol||"escpos", 'address':_0xee0125.address||'', 'port':Number(_0xee0125.port)||9100, 'paperWidthMm':_0x3dbd70, 'widthDots':_0x3dbd70>=80?576:384, 'serviceUuid':_0xee0125.serviceUuid||'', 'writeCharacteristicUuid':_0xee0125.writeCharacteristicUuid||'', 'usbVendorId':Number(_0xee0125.vendorId??_0xee0125.usbVendorId)||-1, 'usbProductId':Number(_0xee0125.productId??_0xee0125.usbProductId)||-1, 'cutAfterPrint':false
    }; const _0x530877=_0x55d992.printers["findIndex"](_0x41d053=>_0x41d053.id===_0x4acab2.id); _0x530877>=0?_0x55d992.printers[_0x530877]=_0x4acab2:_0x55d992.printers["push"](_0x4acab2), _0x55d992.defaultPrinterId=_0x4acab2.id, _0x55d992.connectionType="wifi_tcp"===_0x4acab2.transport?"wifi":"usb"===_0x4acab2.transport?"usb":"bluetooth", _0x55d992.enabled=true, _0x55d992.mode="direct"; const _0x41b34b=_0x5de983(_0x55d992); return _0x41b34b&&_0x4a61b9()&&"bluetooth_ble"!==_0x4acab2.transport&&window.Android['testPrinterConnection'](_0x4acab2.id), _0x41b34b;
  }
  window.print=printCurrentDocument, window.NoryxPrint=Object.freeze({
    'readSettings':_0x5992f2, 'saveSettings':_0x5de983, 'discoverSelectedTransport':function(_0x192a17=false) {
      const _0x5753c0=_0x5992f2(); if(!_0x5753c0.enabled||!_0x4a61b9())return false; if(!_0x192a17&&_0x595d4b(_0x5753c0))return true; if("bluetooth"===_0x5753c0.connectionType)return _0x393d4c=[], !!window.Android["discoverBluetoothPrinters"](); if("usb"===_0x5753c0.connectionType) {
        _0x39aaef=_0x4fa219(window.Android["getUsbPrinters"](), []); const _0x4ef63d=_0x39aaef[0]; return!!_0x4ef63d&&_0x14c2c7(_0x4ef63d);
      }
      if('wifi'===_0x5753c0.connectionType&&"function"==typeof window.Android["discoverWifiPrinters"])return!!window.Android['discoverWifiPrinters'](); return false;
    }, 'openHtmlPreview':_0x260f4b, 'printHtmlDirect':async function(_0x441164, _0x9c4606="NORYX") {
      const _0x48b87b=_0x5992f2(), _0x1f0583=_0x595d4b(_0x48b87b), _0x26b639=String(_0x9c4606||'NORYX'), _0x2531db=_0x44d5f2(String(_0x441164||''), _0x48b87b); if(_0x3a3353= {
        'html':_0x2531db, 'title':_0x26b639, 'element':null
      }, _0x48b87b.enabled&&_0x4a7078(_0x1f0583)&&_0x4a61b9()&&"function"==typeof window.Android["submitPrinterRaster"]) {
        let _0x11d3d5=null, _0x2a18db=false; try {
          if(!window.html2canvas)throw new Error('مكتبة\x20تجهيز\x20صورة\x20الطباعة\x20غير\x20متاحة'); _0x11d3d5=document.createElement('iframe'), _0x11d3d5.setAttribute("aria-hidden", "true"), _0x11d3d5.tabIndex=-1, _0x11d3d5.style["cssText"]="position:fixed;left:-100000px;top:0;width:860px;height:583px;border:0;opacity:0;pointer-events:none;z-index:-1;", document.body["appendChild"](_0x11d3d5), await _0x413714(_0x11d3d5, _0x28712d(_0x2531db, _0x1f0583)); const _0x1dff24=_0x11d3d5.contentDocument?.["querySelector"]('.v-sheet,#invoiceCard,.invoice-card,main,body'), _0x34a0fd=_0x1dff24?.["getBoundingClientRect"]?.(); if(!_0x1dff24||!_0x34a0fd||_0x34a0fd.width<=0||_0x34a0fd.height<=0||!_0x1dff24.textContent?.["trim"]())throw new Error("تعذر تجهيز محتوى السند للطباعة المباشرة"); const _0x1e43ac=await window.html2canvas(_0x1dff24, {
            'scale':2, 'backgroundColor':"#fff", 'useCORS':true, 'logging':false, 'windowWidth':_0x1dff24.scrollWidth||undefined
          }), _0x4d7e95=_0x1e43ac.getContext?.('2d'), _0x2f556a=_0x4d7e95?.["getImageData"]?.(0, 0, _0x1e43ac.width, _0x1e43ac.height)?.["data"]; if(!_0x2f556a?.["length"])throw new Error("تعذر فحص صورة السند قبل الطباعة"); let _0x3a95c3=0; for(let _0x5cd1cc=0; _0x5cd1cc<_0x2f556a.length&&!((_0x2f556a[_0x5cd1cc]<235||_0x2f556a[_0x5cd1cc+1]<235||_0x2f556a[_0x5cd1cc+2]<235)&&++_0x3a95c3>=8); _0x5cd1cc+=64); if(_0x3a95c3<8)throw new Error("صورة السند الناتجة فارغة؛ لم تُرسل للطابعة"); const _0x28d428=_0x1e43ac.toDataURL("image/png"); _0x2a18db=true; const _0x3ef0e6=window.Android['submitPrinterRaster'](_0x28d428, _0x26b639, _0x1f0583.id, _0x48b87b.copies); return _0x3ef0e6?_0x58648c('success', "أُنشئت مهمة الطباعة؛ لا يتوفر تأكيد خروج الورقة"):_0x58648c("info", 'نتيجة\x20إرسال\x20الطباعة\x20غير\x20مؤكدة؛\x20لن\x20تتم\x20إعادة\x20الإرسال\x20تلقائياً'), !!_0x3ef0e6;
        }
        catch(_0x20ff3e) {
          if(!_0x2a18db&&"function"==typeof window.Android?.["printHtmlDocument"])try {
            if(window.Android["printHtmlDocument"](_0x3648fe(_0x2531db, _0x48b87b.copies), _0x26b639))return _0x58648c("info", "تعذرت الطباعة المباشرة؛ فُتحت خدمة الطباعة النظامية في Android"), true;
          }
          catch(_0x21d42e) {
          }
          return _0x58648c("error", _0x20ff3e?.["message"]||'تعذرت\x20طباعة\x20السند'), false;
        }
        finally {
          _0x11d3d5?.["remove"]();
        }
      }
      if(_0x4a61b9()&&"function"==typeof window.Android['printHtmlDocument'])try {
        const _0x15cff0=window.Android['printHtmlDocument'](_0x3648fe(_0x2531db, _0x48b87b.copies), _0x26b639); return _0x15cff0?_0x58648c("info", 'فُتحت\x20خدمة\x20الطباعة\x20النظامية\x20في\x20Android'):_0x58648c('error', "تعذر فتح خدمة الطباعة النظامية"), !!_0x15cff0;
      }
      catch(_0x15652c) {
        return _0x58648c("error", _0x15652c?.["message"]||"تعذرت طباعة السند"), false;
      }
      const _0xf41ccd=window.open('', "_blank"); return _0xf41ccd?(_0xf41ccd.document['open'](), _0xf41ccd.document['write'](_0x3648fe(_0x2531db, _0x48b87b.copies)), _0xf41ccd.document["close"](), setTimeout(()=> {
        try {
          _0xf41ccd.focus(), _0xf41ccd.print();
        }
        catch(_0x3ea78f) {
          _0x58648c('error', _0x3ea78f?.["message"]||'تعذرت\x20الطباعة');
        }
      }, 250), true):(_0x58648c("error", "تعذر فتح نافذة الطباعة"), false);
    }, 'openElementPreview':_0x5af8f6, 'printCurrentDocument':printCurrentDocument, 'refreshSettingsUi':_0x2bd545, 'refreshJobs':_0x53c626, 'closePreview':_0x29bde9
  }), (function() {
    const _0x16d060=_0x5992f2().paperSize, _0x5b4b9f=document.querySelector(".invoice-wrap"); if(!_0x5b4b9f||!['58', '80', 'a4'].includes(_0x16d060))return; _0x5b4b9f.classList['remove']('paper-58', "paper-80", "paper-a4"), _0x5b4b9f.classList["add"]("paper-"+_0x16d060); const _0x5d0c70=document.getElementById("dynamicPageSize")||Object.assign(document.createElement('style'), {
      'id':"dynamicPageSize"
    }); _0x5d0c70.textContent="@page{size:"+('a4'===_0x16d060?'A4':_0x16d060+"mm auto")+";margin:0}", _0x5d0c70.parentNode||document.head["appendChild"](_0x5d0c70);
  }
  ()), window.addEventListener("noryx:print-discovery-device", _0x4438e7=> {
    const _0x5d70aa=_0x4438e7.detail|| {
    }; _0x393d4c.some(_0x2541b4=>_0x2541b4.id===_0x5d70aa.id)||_0x393d4c.push(_0x5d70aa);
  }), window.addEventListener('noryx:print-discovery', _0x222daa=> {
    const _0x3aa21a=_0x222daa.detail?.["state"]; if("complete"===_0x3aa21a) {
      const _0x147512=[..._0x393d4c, ..._0x222daa.detail?.['devices']||[]], _0x52ad79=[...new Map(_0x147512.map(_0x1927f2=>[_0x1927f2.id, _0x1927f2])).values()], _0x3d01d5=_0x52ad79.find(_0x5c2a52=>"bluetooth_spp"===_0x5c2a52.transport), _0xda8990=_0x52ad79.find(_0x18bf95=>"bluetooth_ble"===_0x18bf95.transport); _0x14c2c7(_0x3d01d5||_0xda8990)||_0x58648c("info", "לא נמצאה طابعة Bluetooth متوافقة تلقائياً؛ ستظل خدمة طباعة Android متاحة.");
    }
    else "failed"===_0x3aa21a&&_0x58648c('info', _0x222daa.detail?.["detail"]||"تعذر اكتشاف Bluetooth؛ ستظل خدمة Android متاحة.");
  }), window.addEventListener("noryx:print-wifi-device", _0x2f9f34=>_0x14c2c7(_0x2f9f34.detail|| {
  })), window.addEventListener('noryx:print-wifi-discovery', _0x2c4369=> {
    (_0x2c4369.detail?.["devices"]||[]).length||_0x58648c("info", 'لم\x20يُعثر\x20على\x20طابعة\x20Wi-Fi\x20تلقائياً؛\x20استخدم\x20خدمة\x20الطباعة\x20في\x20Android.');
  }), window.addEventListener("noryx:print-job", _0x49f1ea=> {
    const _0x364d15=_0x49f1ea.detail|| {
    }, _0x3b6918=_0x2677c8.findIndex(_0xc6c662=>_0xc6c662.id===_0x364d15.id); _0x3b6918>=0?_0x2677c8[_0x3b6918]=_0x364d15:_0x2677c8.push(_0x364d15), _0x2677c8=_0x2677c8.slice(-100), _0x53c626(), 'sent_unconfirmed'===_0x364d15.state||"outcome_unknown"===_0x364d15.state?_0x58648c('error', (_0x364d15.detail||"نتيجة الطباعة غير مؤكدة")+". لا تعِد الإرسال قبل فحص الورقة والطابعة."):"failed"===_0x364d15.state&&_0x58648c("error", _0x364d15.detail||"فشلت مهمة الطباعة");
  }), window.addEventListener("noryx:print-error", _0xe2091a=>_0x58648c("error", _0xe2091a.detail?.["detail"]||"تعذرت مهمة الطباعة")), window.addEventListener("noryx:print-permission", ()=>_0x58648c("info", "امنح إذن Bluetooth؛ لن تُرسل البيانات قبل الموافقة.")), document.getElementById("printerLocalSettings")&&(_0x2bd545(), document.getElementById("printerModeInput")?.["addEventListener"]("change", ()=> {
    const _0x47843c=_0x5992f2(); _0x47843c.mode=_0x284074("printerModeInput"), _0x5de983(_0x47843c);
  }), document.getElementById("printerCopiesInput")?.["addEventListener"]("change", ()=> {
    const _0x217bf8=_0x5992f2(); _0x217bf8.copies=Number(_0x284074("printerCopiesInput"))||1, _0x5de983(_0x217bf8);
  }), document.getElementById("printerSaveBtn")?.['addEventListener']('click', _0x51799a), document.getElementById("printerClearFormBtn")?.["addEventListener"]("click", ()=>_0x3312cc()), document.getElementById("printerTransportInput")?.["addEventListener"]("change", ()=> {
    const _0x1f9f0f=_0x284074('printerTransportInput'), _0x3a9c2f=document.getElementById("printerBleUuidFields"); _0x3a9c2f&&(_0x3a9c2f.hidden="bluetooth_ble"!==_0x1f9f0f); const _0x496852=document.getElementById("printerProtocolInput"); _0x496852&&(_0x496852.disabled="android_print"===_0x1f9f0f, 'android_print'===_0x1f9f0f&&(_0x496852.value='android'));
  }), document.getElementById("printerSearchBluetoothBtn")?.['addEventListener']("click", ()=> {
    _0x4a61b9()?(_0x393d4c=[], _0x3cc457([], "printerDiscoveryResults"), window.Android["discoverBluetoothPrinters"]()):_0x58648c('error', "بحث Bluetooth المباشر غير متاح في هذا المتصفح؛ استخدم تطبيق Android أو خدمة الطباعة بالنظام.");
  }), document.getElementById("printerSearchUsbBtn")?.["addEventListener"]("click", ()=> {
    _0x39aaef=_0x4a61b9()?_0x4fa219(window.Android['getUsbPrinters'](), []):[], _0x3cc457(_0x39aaef, "printerUsbResults"), _0x4a61b9()||_0x58648c("error", "اكتشاف USB متاح في تطبيق Android فقط.");
  }), document.getElementById("printerBluetoothSettingsBtn")?.["addEventListener"]("click", ()=> {
    _0x4a61b9()&&window.Android["openBluetoothSettings"]()||_0x58648c("error", 'تعذر\x20فتح\x20إعدادات\x20Bluetooth');
  }), document.getElementById("printerTestBtn")?.["addEventListener"]('click', ()=> {
    const _0x30c315=_0x5992f2(); _0x4a61b9()?_0x30c315.defaultPrinterId?(window.Android['testPrinterConnection'](_0x30c315.defaultPrinterId), _0x58648c('success', 'بدأ\x20فحص\x20الاتصال\x20فقط؛\x20لن\x20تُطبع\x20ورقة\x20اختبار')):_0x58648c("error", "احفظ طابعة واجعلها الافتراضية أولاً"):_0x58648c("error", 'اختبار\x20الاتصال\x20المباشر\x20يتطلب\x20تطبيق\x20Android؛\x20إعدادات\x20هذا\x20المتصفح\x20محلية\x20فقط.');
  }));
}
());
