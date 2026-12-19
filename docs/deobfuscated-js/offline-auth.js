!(function() {
  'use strict'; let _0x4c5a47=false; function _0x420624() {
    return!(!window.IS_ANDROID_APP||!window.Android||"function"!=typeof window.Android["startOfflineLoginFromWeb"]);
  }
  function _0x4597ee() {
    const _0x5ba758=document.querySelector("#loginForm button[type=\"submit\"]"); _0x5ba758&&(_0x5ba758.disabled=false, _0x5ba758.dataset['originalText']&&(_0x5ba758.textContent=_0x5ba758.dataset["originalText"])); const _0x1525d6=document.getElementById('biometricLoginBtn'); _0x1525d6&&(_0x1525d6.disabled=false, _0x1525d6.style["opacity"]='1', _0x1525d6.style["transform"]="scale(1)");
  }
  function _0x5e218f(_0x1809e7) {
    return "no_credentials"===_0x1809e7?"لم يُفعّل دخول Offline لهذا الحساب على هذا الجهاز. اتصل بالإنترنت وسجّل الدخول مرة واحدة مع تفعيل الخيار أولاً.":'biometric_unavailable'===_0x1809e7?"البصمة مفعّلة لهذا الحساب، لكن المصادقة غير متاحة الآن. لن نفتح بيانات الحساب دون التحقق.":"تعذر التحقق من اعتماد الدخول دون إنترنت على هذا الجهاز.";
  }
  window.onOfflineLoginResult=function(_0x4170cf) {
    _0x4c5a47=false, _0x4597ee(), "success"!==_0x4170cf?"cancelled"!==_0x4170cf&&(window.Swal&&'function'==typeof window.Swal['fire']?window.Swal["fire"]({
      'icon':"error", 'title':"تعذر الدخول دون إنترنت", 'text':_0x5e218f(_0x4170cf)
    }):window.alert(_0x5e218f(_0x4170cf))):window.location["replace"]("dashboard.html");
  }, window.startOfflineLoginFromBiometricButton=function() {
    if(!_0x420624()||_0x4c5a47)return false; _0x4c5a47=true; try {
      return window.Android["startOfflineLoginFromWeb"](true), true;
    }
    catch(_0x5e89d2) {
      return _0x4c5a47=false, _0x4597ee(), window.console&&console.warn("تعذر بدء الدخول المحلي بالبصمة", _0x5e89d2), false;
    }
  }; const _0x3f0c0a=window.onBiometricAuthResult; if("function"==typeof _0x3f0c0a&&(window.onBiometricAuthResult=function(_0xe8a11a) {
    let _0x38fd47; try {
      _0x38fd47=_0x3f0c0a.apply(this, arguments);
    }
    catch(_0x2369ee) {
      throw _0x4597ee(), _0x2369ee;
    }
    return _0x38fd47&&"function"==typeof _0x38fd47["finally"]?_0x38fd47["finally"](_0x4597ee):(_0x4597ee(), _0x38fd47);
  }), window.Swal&&"function"==typeof window.Swal["fire"]) {
    const _0x3a7365=window.Swal["fire"].bind(window.Swal); window.Swal["fire"]=function(_0x3023fd) {
      return!_0x4c5a47&&_0x420624()&&_0x3023fd&&"object"==typeof _0x3023fd&&"فشل تسجيل الدخول"===_0x3023fd.title&&'تعذر\x20الاتصال\x20بالخادم،\x20تحقق\x20من\x20الإنترنت'===_0x3023fd.text?_0x3a7365({
        'icon':'warning', 'title':"تعذر الاتصال بخادم الدخول", 'text':"يمكنك متابعة الحساب الذي سبق تفعيل الدخول دون إنترنت له على هذا الجهاز. كلمة المرور لا يمكن التحقق منها دون اتصال؛ وستُطلب البصمة إذا كانت مفعّلة في إعدادات الحساب.", 'showCancelButton':true, 'confirmButtonText':"متابعة دون إنترنت", 'cancelButtonText':"إلغاء"
      }).then(function(_0x2864e6) {
        if(!_0x2864e6||!_0x2864e6.isConfirmed)return _0x3a7365.apply(window.Swal, [_0x3023fd]); if(_0x4c5a47)return _0x2864e6; _0x4c5a47=true; try {
          return window.Android["startOfflineLoginFromWeb"](false), _0x2864e6;
        }
        catch(_0x1773e2) {
          return _0x4c5a47=false, _0x4597ee(), window.console&&console.warn('تعذر\x20بدء\x20الدخول\x20دون\x20إنترنت', _0x1773e2), _0x3a7365.apply(window.Swal, [_0x3023fd]);
        }
      }):_0x3a7365.apply(window.Swal, arguments);
    };
  }
}
());
