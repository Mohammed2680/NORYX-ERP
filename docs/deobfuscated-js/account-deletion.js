!(function() {
  'use strict'; function _0x4762ea() {
    if(!window.Android||'function'!=typeof window.Android["deleteAccount"])return null; const _0x2d18fe=window.Android["deleteAccount"](); try {
      return JSON.parse(_0x2d18fe||'{}');
    }
    catch(_0x50fee4) {
      return {
        'ok':false, 'error':'INVALID_NATIVE_RESPONSE'
      };
    }
  }
  function _0x3a6f3b() {
    return'en'===document.documentElement["lang"];
  }
  function _0x45ae7e() {
    return _0x3a6f3b()? {
      'title':'Delete\x20Account', 'text':"Account deletion is permanent. Once the deletion process is completed, you may lose access to your account and associated data. This action cannot be undone.", 'inputLabel':"Type DELETE to confirm", 'inputPlaceholder':'DELETE', 'invalid':"Type DELETE exactly to continue", 'unavailable':'Firebase\x20Authentication\x20is\x20not\x20ready.\x20Please\x20sign\x20in\x20again\x20and\x20try\x20again.', 'success':"Your account and data were permanently deleted.", 'error':'The\x20account\x20could\x20not\x20be\x20deleted\x20completely.\x20Your\x20local\x20data\x20was\x20kept.\x20Please\x20sign\x20in\x20again\x20and\x20retry.'
    }
    : {
      'title':'حذف\x20الحساب', 'text':'حذف\x20الحساب\x20إجراء\x20نهائي.\x20بعد\x20إتمام\x20عملية\x20الحذف\x20قد\x20تفقد\x20إمكانية\x20الوصول\x20إلى\x20حسابك\x20والبيانات\x20المرتبطة\x20به.\x20لا\x20يمكن\x20التراجع\x20عن\x20هذه\x20العملية.', 'inputLabel':'اكتب\x20حذف\x20للتأكيد', 'inputPlaceholder':"حذف", 'invalid':"اكتب كلمة حذف كما هي للمتابعة", 'unavailable':"خدمة Firebase Authentication غير جاهزة. سجّل الدخول مرة أخرى ثم حاول.", 'success':"تم حذف الحساب والبيانات نهائياً.", 'error':"تعذر إكمال حذف الحساب. تم الاحتفاظ بالبيانات المحلية. سجّل الدخول وحاول مرة أخرى."
    };
  }
  async function _0x28d172(_0x748679) {
    const _0x35cdf8=(_0x748679.providerData||[]).map(_0x5b41f6=>_0x5b41f6&&_0x5b41f6.providerId); if(_0x35cdf8.includes("password")) {
      const _0x2e96ec=_0x45ae7e(), _0x242839="undefined"==typeof Swal? {
        'isConfirmed':true, 'value':window.prompt(_0x2e96ec.inputLabel)
      }
      :await Swal.fire({
        'title':_0x3a6f3b()?"Verify your identity":"تأكيد هويتك", 'input':"password", 'inputLabel':_0x3a6f3b()?'Current\x20password':"كلمة المرور الحالية", 'showCancelButton':true, 'confirmButtonText':_0x3a6f3b()?"Verify":"تحقق", 'cancelButtonText':_0x3a6f3b()?'Cancel':"إلغاء", 'reverseButtons':true, 'inputAttributes': {
          'autocomplete':'current-password'
        }
      }); if(!_0x242839.isConfirmed||!_0x242839.value)throw new Error("REAUTHENTICATION_CANCELLED"); const _0x377786=firebase.auth['EmailAuthProvider'].credential(_0x748679.email, _0x242839.value); return void await _0x748679.reauthenticateWithCredential(_0x377786);
    }
    if(_0x35cdf8.includes("google.com")) {
      const _0x37c3b9=new firebase.auth[("GoogleAuthProvider")](); return void await _0x748679.reauthenticateWithPopup(_0x37c3b9);
    }
    throw new Error("REAUTHENTICATION_PROVIDER_UNSUPPORTED");
  }
  window.deleteAccount=async function() {
    if(await(async function() {
      const _0x5913b5=_0x45ae7e(); return "undefined"==typeof Swal?window.confirm(_0x5913b5.text):(await Swal.fire({
        'icon':'warning', 'title':_0x5913b5.title, 'text':_0x5913b5.text, 'input':"text", 'inputLabel':_0x5913b5.inputLabel, 'inputPlaceholder':_0x5913b5.inputPlaceholder, 'inputAttributes': {
          'dir':_0x3a6f3b()?'ltr':"rtl", 'autocomplete':"off"
        }, 'showCancelButton':true, 'confirmButtonText':_0x5913b5.title, 'cancelButtonText':_0x3a6f3b()?"Cancel":"إلغاء", 'confirmButtonColor':'#dc3545', 'reverseButtons':true, 'inputValidator':_0x29c86=>_0x29c86&&_0x29c86.trim()===(_0x3a6f3b()?"DELETE":"حذف")?undefined:_0x5913b5.invalid
      })).isConfirmed;
    }
    ()))try {
      const _0xcba0b0=_0x4762ea(), _0x582c6c=_0x45ae7e(); if(null===_0xcba0b0)return void('function'==typeof toast&&toast("error", _0x582c6c.unavailable)); if(!_0xcba0b0.ok&&'REQUIRES_RECENT_LOGIN'===_0xcba0b0.error) {
        const _0x506066=window.fbAuth&&window.fbAuth["currentUser"]; if(!_0x506066)throw new Error("FIREBASE_AUTH_REQUIRED"); await _0x28d172(_0x506066); const _0x53d294=_0x4762ea(); if(!_0x53d294||!_0x53d294.ok||!_0x53d294.deleted)throw new Error(_0x53d294&&_0x53d294.error?_0x53d294.error:'ACCOUNT_DELETE_FAILED'); Object.assign(_0xcba0b0, _0x53d294);
      }
      if(!_0xcba0b0.ok||!_0xcba0b0.deleted)throw new Error(_0xcba0b0.error||"ACCOUNT_DELETE_FAILED"); if(_0xcba0b0.firebaseDeleteRequired) {
        await(async function() {
          const _0x4573ff=window.fbAuth, _0x8c3cfa=_0x4573ff&&_0x4573ff.currentUser; if(!_0x8c3cfa||"function"!=typeof _0x8c3cfa["delete"])throw new Error("FIREBASE_AUTH_REQUIRED"); try {
            await _0x8c3cfa["delete"]();
          }
          catch(_0x55b668) {
            if(_0x55b668&&"auth/requires-recent-login"===_0x55b668.code)return await _0x28d172(_0x8c3cfa), void await _0x8c3cfa["delete"](); throw _0x55b668;
          }
        }
        ()); const _0x2e1be2=window.Android&&"function"==typeof window.Android["finalizeAccountDeletion"]?window.Android['finalizeAccountDeletion']():'{}', _0x23ad77=JSON.parse(_0x2e1be2||'{}'); if(!_0x23ad77.ok||!_0x23ad77.localDeleted)throw new Error(_0x23ad77.error||"LOCAL_ACCOUNT_DELETE_FAILED");
      }"function"==typeof toast&&toast("success", _0x582c6c.success), window.Auth&&"function"==typeof window.Auth["logout"]?await window.Auth["logout"]():location.href="login.html";
    }
    catch(_0x4a6cda) {
      console.error("Final account deletion failed", _0x4a6cda), "function"==typeof toast&&toast("error", _0x45ae7e().error);
    }
  };
}
());
