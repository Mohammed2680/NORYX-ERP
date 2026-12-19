((()=> {
  const _0x7fa91c=document.getElementById("debtFile"), _0x2aaf30=document.getElementById("newDebtForm"), _0x29769f=document.getElementById('debtUploadBox'); if(!_0x7fa91c||!_0x2aaf30||!_0x29769f)return; const _0x155c20=document.getElementById('debtFilePreview'), _0x4dbfed=document.getElementById("debtFileName"), _0x16f20a=document.getElementById("debtUploadIcon"), _0x4f8a7b=document.getElementById("debtUploadText"), _0x2cd79e=document.getElementById("clearDebtFile"); let _0x5de3c1='', _0x115ee9=false, _0x32c12d=false; const _0x2b115f=(_0x22f28b, _0x3f2d96)=>window.I18N&&'en'===window.I18N['lang']||'en'===document.documentElement["lang"]?_0x3f2d96:_0x22f28b; function toastError(_0x29c7b0) {
    "function"==typeof window.toast?window.toast("error", _0x29c7b0):window.alert(_0x29c7b0);
  }
  function _0x4dc79b(_0x47fd3a) {
    return!(!window.Android||"function"!=typeof window.Android["setPendingDebtAttachment"])&&window.Android["setPendingDebtAttachment"](_0x47fd3a);
  }
  function _0x3fb67f(_0x200924) {
    if(_0x5de3c1&&URL.revokeObjectURL(_0x5de3c1), !_0x200924)return _0x5de3c1='', _0x155c20.removeAttribute("src"), _0x155c20.classList["add"]("hidden"), _0x4dbfed.classList["add"]("hidden"), _0x2cd79e.classList["add"]("hidden"), _0x16f20a.classList["remove"]("hidden"), _0x4f8a7b.classList["remove"]("hidden"), void _0x29769f.classList["remove"]('has-image'); _0x5de3c1=URL.createObjectURL(_0x200924), _0x155c20.src=_0x5de3c1, _0x155c20.classList['remove']('hidden'), _0x4dbfed.textContent=_0x200924.name||_0x2b115f('صورة\x20مرفقة', "Attached image"), _0x4dbfed.classList['remove']("hidden"), _0x2cd79e.classList["remove"]("hidden"), _0x16f20a.classList["add"]("hidden"), _0x4f8a7b.classList["add"]('hidden'), _0x29769f.classList["add"]("has-image");
  }
  _0x7fa91c.addEventListener('change', ()=> {
    const _0xd165c=_0x7fa91c.files&&_0x7fa91c.files[0]; return _0xd165c?_0xd165c.type&&_0xd165c.type["startsWith"]('image/')?_0xd165c.size>15728640?(_0x7fa91c.value='', _0x3fb67f(null), void toastError(_0x2b115f("حجم الصورة أكبر من 15 ميغابايت.", "Image is larger than 15 MB."))):void _0x3fb67f(_0xd165c):(_0x7fa91c.value='', _0x3fb67f(null), void toastError(_0x2b115f("اختر ملف صورة صالحًا.", "Please choose a valid image file."))):_0x3fb67f(null);
  }), _0x2cd79e.addEventListener("click", _0x27fd85=> {
    _0x27fd85.preventDefault(), _0x27fd85.stopPropagation(), _0x7fa91c.value='', _0x3fb67f(null); try {
      _0x4dc79b('');
    }
    catch(_0x254358) {
    }
  }), _0x2aaf30.addEventListener("submit", async _0x12f57d=> {
    if(_0x32c12d)return void(_0x32c12d=false); const _0x19e255=_0x7fa91c.files&&_0x7fa91c.files[0]; if(_0x19e255) {
      if(_0x12f57d.preventDefault(), _0x12f57d.stopImmediatePropagation(), !_0x115ee9) {
        _0x115ee9=true; try {
          if(!_0x4dc79b(await(_0x15c863=_0x19e255, new Promise((_0x549f3e, _0x32ffd6)=> {
            const _0x4583bf=new FileReader(); _0x4583bf.onerror=()=>_0x32ffd6(new Error(_0x2b115f('تعذرت\x20قراءة\x20الصورة.', 'Could\x20not\x20read\x20the\x20image.'))), _0x4583bf.onload=()=> {
              const _0xa47253=new Image(); _0xa47253.onerror=()=>_0x32ffd6(new Error(_0x2b115f("تعذر فتح الصورة المحددة.", "Could not open the selected image."))), _0xa47253.onload=()=> {
                const _0x87e692=Math.min(1, 1280/Math.max(_0xa47253.naturalWidth, _0xa47253.naturalHeight)), _0x48ab59=document.createElement('canvas'); _0x48ab59.width=Math.max(1, Math.round(_0xa47253.naturalWidth*_0x87e692)), _0x48ab59.height=Math.max(1, Math.round(_0xa47253.naturalHeight*_0x87e692)); const _0x1891a1=_0x48ab59.getContext('2d'); if(!_0x1891a1)return _0x32ffd6(new Error(_0x2b115f("تعذر تجهيز الصورة للحفظ.", 'Could\x20not\x20prepare\x20the\x20image\x20for\x20saving.'))); _0x1891a1.fillStyle="#ffffff", _0x1891a1.fillRect(0, 0, _0x48ab59.width, _0x48ab59.height), _0x1891a1.drawImage(_0xa47253, 0, 0, _0x48ab59.width, _0x48ab59.height); let _0x41c939=''; for(const _0x5393e3 of[0.76, 0.66, 0.56])if(_0x41c939=_0x48ab59.toDataURL('image/jpeg', _0x5393e3), _0x41c939.length<=1200000)break; _0x41c939.length>1200000?_0x32ffd6(new Error(_0x2b115f("تعذر ضغط الصورة إلى حجم مناسب؛ اختر صورة أصغر.", "Could not compress the image enough; choose a smaller image."))):_0x549f3e(_0x41c939);
              }, _0xa47253.src=String(_0x4583bf.result||'');
            }, _0x4583bf.readAsDataURL(_0x15c863);
          }))))throw new Error(_0x2b115f("تعذر حفظ الصورة؛ حاول اختيار صورة أصغر.", "Could not save the image; try a smaller one.")); _0x32c12d=true; const _0xe7606f=_0x12f57d.submitter||_0x2aaf30.querySelector("button[type=\"submit\"]"); _0xe7606f?_0x2aaf30.requestSubmit(_0xe7606f):_0x2aaf30.requestSubmit(), setTimeout(()=> {
            _0x32c12d=false;
          }, 0);
        }
        catch(_0x43795d) {
          try {
            _0x4dc79b('');
          }
          catch(_0x1a7398) {
          }
          toastError(_0x43795d&&_0x43795d.message?_0x43795d.message:_0x2b115f("تعذر حفظ صورة السند.", "Could not save the attachment."));
        }
        finally {
          _0x115ee9=false;
        }
      }
    }
    else try {
      _0x4dc79b('');
    }
    catch(_0x30ef9e) {
    }
    var _0x15c863;
  }, true), _0x2aaf30.addEventListener("reset", ()=> {
    _0x7fa91c.value='', _0x3fb67f(null); try {
      _0x4dc79b('');
    }
    catch(_0x196414) {
    }
  }), window.addEventListener("pagehide", ()=> {
    try {
      _0x4dc79b('');
    }
    catch(_0x4ba091) {
    }
    _0x5de3c1&&URL.revokeObjectURL(_0x5de3c1);
  }, {
    'once':true
  });
})());
