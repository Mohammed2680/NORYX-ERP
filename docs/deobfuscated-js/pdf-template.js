!function(_0x208e4f) {
  'use strict';
  function _0x4cd303(_0x2f628f) {
    return'function'==typeof _0x208e4f.escapeHtml?_0x208e4f.escapeHtml(String(null==_0x2f628f?'':_0x2f628f)):String(null==_0x2f628f?'':_0x2f628f).replace(/[&<>"']/g, function(_0x1ca2d7) {
      return {
        '&':"&amp;", '<':"&lt;", '>':"&gt;", '\x22':"&quot;", '\x27':"&#39;"
      }
      [_0x1ca2d7];
    });
  }
  function _0x2b4bff(_0x3ccca3) {
    var _0x1c70e7=String(null==_0x3ccca3?'':_0x3ccca3).replace(/[٠-٩]/g, function(_0x9e1e1b) {
      return'٠١٢٣٤٥٦٧٨٩'["indexOf"](_0x9e1e1b);
    }).replace(/[۰-۹]/g, function(_0xe8f0d9) {
      return'۰۱۲۳۴۵۶۷۸۹'["indexOf"](_0xe8f0d9);
    }).trim();
    return/^(?:—|\.\.\.|\.)$/['test'](_0x1c70e7)?'':_0x1c70e7;
  }
  function _0x2dfb9e() {
    var _0x41de47=_0x208e4f.DB&&"function"==typeof DB.getSettings&&DB.getSettings()|| {
    }, _0x328a5a=_0x41de47.invoiceIdentity|| {
    }, print=_0x41de47.printSettings|| {
    }, _0x590081=function(_0x50ba5f, fallback) {
      return/^#[0-9a-f]{6}$/i["test"](String(_0x50ba5f||''))?_0x50ba5f:fallback;
    };
    return {
      'shopName':_0x2b4bff(_0x41de47.shopName||_0x41de47.storeName||'نوريكس')||"نوريكس", 'address':_0x2b4bff(_0x41de47.address), 'phone':_0x2b4bff(_0x41de47.phone), 'logo':/^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i['test'](String(_0x328a5a.logo||''))?_0x328a5a.logo:'', 'primaryColor':_0x590081(_0x328a5a.primaryColor, "#0B2A5B"), 'accentColor':_0x590081(_0x328a5a.accentColor, "#8EF0B2"), 'showLogo':false!==print.showLogo, 'debtNoticeText':_0x2b4bff(_0x41de47.debtNoticeText)
    };
  }
  function _0x25794e(_0x5bada7) {
    _0x5bada7=_0x5bada7|| {
    };
    var _0x3df451=_0x2dfb9e(), _0x408aa0=_0x5bada7.direction||_0x208e4f.I18N&&I18N.dir||'rtl', _0x508fbd="ltr"===_0x408aa0?"left":"right", _0x2406f9=_0x5bada7.columns||[], _0x288dda=_0x5bada7.rows||[], _0x2a6563=_0x5bada7.summary||[], _0x1346e1=_0x3df451.showLogo&&_0x3df451.logo?"<img src=\""+_0x4cd303(_0x3df451.logo)+"\" style=\"max-width:74px;max-height:54px;object-fit:contain;display:block;margin:0 auto 4px\">":"<div style=\"font-size:18px;font-weight:800;color:"+_0x3df451.primaryColor+";margin-bottom:4px\">Noryx</div>", _0x3a0546=[];
    _0x3df451.address&&_0x3a0546.push("<div style=\"font-size:9px;color:#555;margin-top:2px\">"+_0x4cd303("ltr"===_0x408aa0?'Address:\x20':"العنوان: ")+_0x4cd303(_0x3df451.address)+"</div>"), _0x3df451.phone&&_0x3a0546.push("<div style=\"font-size:9px;color:#555;margin-top:2px;direction:ltr\">"+_0x4cd303("ltr"===_0x408aa0?'Phone:\x20':"رقم الهاتف: ")+_0x4cd303(_0x3df451.phone)+"</div>");
    var _0xff0892=_0x2a6563.length?'<div\x20style=\x22margin:10px\x200\x208px;border:1px\x20solid\x20#e1e5eb;border-radius:6px;overflow:hidden\x22>'+_0x2a6563.map(function(_0x11e625, _0x18cb99) {
      return "<div style=\"display:flex;justify-content:space-between;gap:12px;padding:7px 9px;font-size:10px;"+(_0x18cb99<_0x2a6563.length-1?"border-bottom:1px solid #e1e5eb;":'')+"\"><span>"+_0x4cd303(_0x2b4bff(_0x11e625[0]))+'</span><b>'+_0x4cd303(_0x2b4bff(_0x11e625[1]))+"</b></div>";
    }).join('')+'</div>':'', _0x35384f="<table style=\"width:100%;table-layout:fixed;border-collapse:collapse;font-family:Arial,sans-serif;font-size:9px;direction:"+_0x408aa0+"\"><thead><tr>"+_0x2406f9.map(function(_0x45d6c9) {
      return'<th\x20style=\x22border:1px\x20solid\x20'+_0x3df451.primaryColor+";padding:6px 4px;text-align:"+_0x508fbd+";background:"+_0x3df451.primaryColor+';color:#fff;font-weight:800;word-break:break-word\x22>'+_0x4cd303(_0x45d6c9)+"</th>";
    }).join('')+"</tr></thead><tbody>"+_0x288dda.map(function(_0x148ab6) {
      return "<tr>"+_0x148ab6.map(function(_0x1b0054) {
        return "<td style=\"border:1px solid #e1e5eb;padding:5px 4px;text-align:"+_0x508fbd+';color:#232a34;background:#fff;word-break:break-word;overflow-wrap:anywhere;line-height:1.25\x22>'+_0x4cd303(_0x2b4bff(_0x1b0054))+'</td>';
      }).join('')+"</tr>";
    }).join('')+'</tbody></table>', _0x382cc1=document.createElement("div");
    if(_0x382cc1.style["cssText"]="position:fixed;left:-100000px;top:0;width:595px;min-height:842px;background:#fff;color:#232a34;padding:24px;z-index:-1;box-sizing:border-box;font-family:Arial,sans-serif;direction:"+_0x408aa0+";display:flex;flex-direction:column;", _0x382cc1.innerHTML='<div\x20style=\x22text-align:center;border-bottom:3px\x20solid\x20'+_0x3df451.accentColor+";padding-bottom:9px;margin-bottom:10px\">"+_0x1346e1+"<div style=\"font-size:18px;font-weight:800;color:"+_0x3df451.primaryColor+";margin:2px 0\">"+_0x4cd303(_0x3df451.shopName)+"</div>"+_0x3a0546.join('')+'<div\x20style=\x22font-size:15px;font-weight:800;color:'+_0x3df451.primaryColor+";margin-top:8px\">"+_0x4cd303(_0x2b4bff(_0x5bada7.title||''))+"</div><div style=\"font-size:9px;color:#666;margin-top:3px\">"+_0x4cd303(_0x2b4bff(_0x5bada7.subtitle||new Date().toLocaleDateString(undefined, {
      'numberingSystem':"latn"
    })))+'</div></div>'+_0xff0892+"<div>"+_0x35384f+"</div>"+(_0x3df451.debtNoticeText?"<div style=\"margin-top:8px;font-size:9px;color:#666;text-align:center\">"+_0x4cd303(_0x3df451.debtNoticeText)+"</div>":'')+"<div style=\"flex:1;min-height:14px\"></div><div style=\"border-top:1px solid #e1e5eb;padding-top:8px;display:flex;align-items:center;justify-content:center;gap:12px;font-size:8px;color:#777\"><div id=\"debtixQr\" style=\"width:48px;height:48px;background:#fff\"></div><div><div style=\"font-weight:700\">"+_0x4cd303("ltr"===_0x408aa0?"Download Noryx":"حمّل تطبيق نوريكس")+"</div><div style=\"margin-top:3px\">"+_0x4cd303("ltr"===_0x408aa0?"Created with Noryx | نوريكس":"تم إنشاء هذا بواسطة نوريكس | Noryx")+"</div></div></div>", document.body['appendChild'](_0x382cc1), _0x208e4f.QRCode&&_0x382cc1.querySelector("#debtixQr"))try {
      new _0x208e4f[("QRCode")](_0x382cc1.querySelector("#debtixQr"), {
        'text':'https://debtix.mtaltawaf.com/app', 'width':48, 'height':48, 'correctLevel':_0x208e4f.QRCode["CorrectLevel"].M
      });
    }
    catch(_0x4df052) {
    }
    return _0x382cc1;
  }
  _0x208e4f.DebtixPdfTemplate= {
    'build':_0x25794e, 'save':async function(_0x524734) {
      if(!_0x208e4f.html2canvas||!_0x208e4f.jspdf||!_0x208e4f.jspdf['jsPDF'])throw new Error('PDF\x20tools\x20unavailable');
      var _0xdd948=_0x25794e(_0x524734|| {
      });
      try {
        await new Promise(function(_0x202d92) {
          requestAnimationFrame(function() {
            requestAnimationFrame(_0x202d92);
          });
        });
        var _0x2f832e=await _0x208e4f.html2canvas(_0xdd948, {
          'scale':Math.min(2, _0x208e4f.devicePixelRatio||1.5), 'backgroundColor':'#fff', 'useCORS':true, 'logging':false, 'removeContainer':true
        }), _0x708e49=new(0, _0x208e4f[("jspdf")][("jsPDF")])({
          'unit':'px', 'format':[_0x2f832e.width, _0x2f832e.height]
        });
        _0x708e49.addImage(_0x2f832e.toDataURL('image/png'), "PNG", 0, 0, _0x2f832e.width, _0x2f832e.height);
        var _0x212f7d=_0x524734&&_0x524734.filename||"debtix-document.pdf", _0x5b655f=_0x708e49.output("datauristring");
        if(_0x208e4f.IS_ANDROID_APP&&"function"==typeof _0x208e4f.androidSaveFile) {
          var _0x59f87b=await _0x208e4f.androidSaveFile(_0x5b655f, _0x212f7d, 'application/pdf');
          if(!_0x59f87b||!_0x59f87b.success)throw new Error("save failed");
        }
        else _0x708e49.save(_0x212f7d);
        return true;
      }
      finally {
        _0xdd948.remove();
      }
    }, 'getSettings':_0x2dfb9e
  };
}
(window);
