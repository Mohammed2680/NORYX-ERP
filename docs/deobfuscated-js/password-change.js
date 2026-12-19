((()=> {
  'use strict'; const _0x3cca2c=document.getElementById("changePasswordView"), _0x119c67=document.getElementById("passwordRecoveryView"), _0x51afb6=document.getElementById("changePasswordForm"), _0x427fd5=document.getElementById("changePasswordSubmit"), _0xf17bf1=document.getElementById("passwordMessage"), _0x55295d=document.getElementById("forgotPasswordLink"), _0x2ed987=document.getElementById("passwordRecoveryForm"), _0x4dc77e=document.getElementById('recoveryEmail'), _0x43bea1=document.getElementById("recoverySubmit"), _0x2a1c9c=document.getElementById("recoveryMessage"), backToChangePassword=document.getElementById("backToChangePassword"), _0x316bf3=document.getElementById("passwordPageTitle"), _0x3cc556=document.getElementById("passwordPageIntro"), _0x17a971=document.querySelector(".password-hero-icon"), _0x1f4688=()=>window.firebase?.["auth"]?.().currentUser||window.fbAuth?.["currentUser"], _0x2af3fa=_0x5a65c4=>window.I18N?.["translateText"]?.(_0x5a65c4)||_0x5a65c4; function _0x302c80(_0x277c90, _0x1812e0, _0xcba086="error") {
    _0x277c90&&(_0x277c90.textContent=_0x2af3fa(_0x1812e0), _0x277c90.className="password-message "+_0xcba086, _0x277c90.hidden=false);
  }
  function _0x3608d2(_0x266afc) {
    _0x266afc&&(_0x266afc.textContent='', _0x266afc.hidden=true, _0x266afc.className="password-message");
  }
  function _0x5bbdfc(_0x1c25ac) {
    _0x427fd5.disabled=_0x1c25ac, _0x427fd5.textContent=_0x2af3fa(_0x1c25ac?"جارٍ حفظ كلمة المرور...":'حفظ\x20كلمة\x20المرور\x20الجديدة');
  }
  function _0x519887(_0x440299) {
    _0x43bea1.disabled=_0x440299, _0x43bea1.textContent=_0x2af3fa(_0x440299?'جارٍ\x20إرسال\x20الرابط...':'إرسال\x20رابط\x20الاستعادة');
  }
  document.querySelectorAll(".password-visibility").forEach(_0x5bcf59=> {
    _0x5bcf59.addEventListener("click", ()=> {
      const _0xfd1697=document.getElementById(_0x5bcf59.dataset['target']); if(!_0xfd1697)return; const _0x5841a2='text'===_0xfd1697.type; _0xfd1697.type=_0x5841a2?'password':"text", _0x5bcf59.setAttribute("aria-label", _0x5841a2?"إظهار كلمة المرور":"إخفاء كلمة المرور"), _0x5bcf59.innerHTML='<i\x20class=\x22fa-solid\x20'+(_0x5841a2?"fa-eye":"fa-eye-slash")+'\x22></i>';
    });
  }), _0x51afb6.addEventListener('submit', async _0x24c3d6=> {
    _0x24c3d6.preventDefault(), _0x24c3d6.stopPropagation(), _0x3608d2(_0xf17bf1); const _0x2c174a=document.getElementById("currentPassword").value, _0x45662b=document.getElementById("newPassword").value, _0x37af95=document.getElementById("confirmPassword").value; if(!_0x2c174a)return _0x302c80(_0xf17bf1, 'يرجى\x20إدخال\x20كلمة\x20المرور\x20الحالية'); if(_0x45662b.length<6)return _0x302c80(_0xf17bf1, "كلمة المرور الجديدة غير صالحة؛ استخدم 6 أحرف على الأقل"); if(_0x45662b!==_0x37af95)return _0x302c80(_0xf17bf1, "كلمتا المرور الجديدتان غير متطابقتين"); if(_0x2c174a===_0x45662b)return _0x302c80(_0xf17bf1, "يجب اختيار كلمة مرور جديدة مختلفة عن الحالية"); const _0x4643ab=_0x1f4688(); if(!_0x4643ab?.["email"])return _0x302c80(_0xf17bf1, 'انتهت\x20جلسة\x20الدخول،\x20سجّل\x20الدخول\x20مرة\x20أخرى'); if(!window.firebase?.["auth"]||!window.firebase['auth'].EmailAuthProvider)return _0x302c80(_0xf17bf1, 'نظام\x20المصادقة\x20غير\x20متاح\x20حاليًا'); _0x5bbdfc(true); try {
      const _0x268cfa=window.firebase['auth'].EmailAuthProvider["credential"](_0x4643ab.email, _0x2c174a); await _0x4643ab.reauthenticateWithCredential(_0x268cfa), await _0x4643ab.updatePassword(_0x45662b), _0x51afb6.reset(), _0x302c80(_0xf17bf1, "تم تغيير كلمة المرور بنجاح", "success");
    }
    catch(_0x4f1c45) {
      console.warn('password\x20change\x20failed', _0x4f1c45), _0x302c80(_0xf17bf1, function(_0x225ad2) {
        const _0x52750d=_0x225ad2?.["code"]||''; return "auth/wrong-password"===_0x52750d||"auth/invalid-credential"===_0x52750d?'كلمة\x20المرور\x20الحالية\x20غير\x20صحيحة':"auth/network-request-failed"===_0x52750d?"تعذر الاتصال بالخادم، تحقق من الإنترنت وحاول مرة أخرى":'auth/weak-password'===_0x52750d?"كلمة المرور الجديدة غير صالحة؛ استخدم 6 أحرف على الأقل":"auth/requires-recent-login"===_0x52750d?"انتهت صلاحية الجلسة، سجّل الدخول مرة أخرى ثم حاول تغيير كلمة المرور":"auth/too-many-requests"===_0x52750d?'محاولات\x20كثيرة،\x20الرجاء\x20الانتظار\x20قليلًا\x20قبل\x20إعادة\x20المحاولة':"auth/user-disabled"===_0x52750d?"هذا الحساب موقوف ولا يمكن تغيير كلمة المرور حاليًا":"تعذر تغيير كلمة المرور، حاول مرة أخرى";
      }
      (_0x4f1c45));
    }
    finally {
      _0x5bbdfc(false);
    }
  }), _0x55295d.addEventListener("click", _0x5423f7=> {
    _0x5423f7.preventDefault(), _0x5423f7.stopPropagation(), _0x3608d2(_0xf17bf1), _0x3cca2c.hidden=true, _0x119c67.hidden=false, _0x316bf3&&(_0x316bf3.textContent=_0x2af3fa("استعادة كلمة المرور")), _0x3cc556&&(_0x3cc556.hidden=true), _0x17a971&&(_0x17a971.innerHTML="<span aria-hidden=\"true\">🔑</span>"), _0x4dc77e.value=_0x4dc77e.value||_0x1f4688()?.["email"]||'', _0x4dc77e.focus({
      'preventScroll':true
    });
  }), backToChangePassword.addEventListener("click", _0x3c9114=> {
    _0x3c9114.preventDefault(), _0x3c9114.stopPropagation(), _0x3608d2(_0x2a1c9c), _0x119c67.hidden=true, _0x3cca2c.hidden=false, _0x316bf3&&(_0x316bf3.textContent=_0x2af3fa("تغيير كلمة المرور")), _0x3cc556&&(_0x3cc556.hidden=false), _0x17a971&&(_0x17a971.innerHTML="<i class=\"fa-solid fa-lock\"></i>");
  }), _0x2ed987.addEventListener("submit", async _0x513947=> {
    _0x513947.preventDefault(), _0x513947.stopPropagation(), _0x3608d2(_0x2a1c9c); const _0x70ca5=_0x4dc77e.value["trim"](); if(!_0x70ca5)return _0x302c80(_0x2a1c9c, 'يرجى\x20إدخال\x20البريد\x20الإلكتروني'); if(!_0x4dc77e.checkValidity())return _0x302c80(_0x2a1c9c, 'صيغة\x20البريد\x20الإلكتروني\x20غير\x20صحيحة'); if(!window.__FIREBASE_READY__||!window.fbAuth||'function'!=typeof window.fbAuth['sendPasswordResetEmail'])return _0x302c80(_0x2a1c9c, "نظام المصادقة غير متاح حاليًا، تحقق من الاتصال وحاول مرة أخرى"); _0x519887(true); try {
      await window.fbAuth["sendPasswordResetEmail"](_0x70ca5), _0x302c80(_0x2a1c9c, "تم إرسال رابط استعادة كلمة المرور. افحص بريدك الوارد ومجلد الرسائل غير المرغوب فيها.", "success");
    }
    catch(_0x19a3b5) {
      console.warn("password recovery failed", _0x19a3b5), _0x302c80(_0x2a1c9c, (_0x41435e=_0x19a3b5, {
        'auth/invalid-email':"صيغة البريد الإلكتروني غير صحيحة", 'auth/user-not-found':"لا يوجد حساب مسجّل بهذا البريد الإلكتروني", 'auth/too-many-requests':"محاولات كثيرة، الرجاء الانتظار قليلًا قبل إعادة المحاولة", 'auth/network-request-failed':"تعذر الاتصال بالخادم، تحقق من الإنترنت", 'auth/operation-not-allowed':"إرسال البريد غير مفعّل في Firebase Authentication لهذا المشروع"
      }
      [_0x41435e?.["code"]]||"تعذر إرسال رابط الاستعادة، حاول مرة أخرى"));
    }
    finally {
      _0x519887(false);
    }
    var _0x41435e;
  });
})());
