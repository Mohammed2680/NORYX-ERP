!(function() {
  'use strict'; if(window.DebtixEmailVerification)return; const _0x513ad4="debtixPendingSignupEmail"; let _0x506cde=null, _0x77d622=null, _0x3bd0c2=false; function _0x54eba1(_0xb191bc, _0x37380a, _0x24365d) {
    _0xb191bc.textContent=_0x37380a||'', _0x24365d?_0xb191bc.dataset['kind']=_0x24365d:delete _0xb191bc.dataset['kind'];
  }
  function _0x2f0aa7() {
    try {
      localStorage.removeItem(_0x513ad4);
    }
    catch(_0x2a77b3) {
    }
  }
  function _0x14ebc0(_0x234fdd, _0x1f13f6) {
    if(_0x1f13f6=_0x1f13f6|| {
    }, !_0x234fdd||!_0x234fdd.uid||!_0x234fdd.email)return Promise.resolve(false); if(_0x506cde&&_0x77d622===_0x234fdd.uid)return _0x506cde; if(_0x506cde)return _0x506cde; const _0x1a6499=window.I18N&&'en'===window.I18N["lang"], _0x4080e2=_0x1a6499? {
      'close':'Close', 'title':"Verify your email", 'intro':false===_0x1f13f6.verificationSent?"We couldn't confirm that the email was sent. You can resend it here.":'Your\x20account\x20was\x20created\x20successfully.\x20We\x20sent\x20you\x20an\x20email\x20to\x20verify\x20your\x20address.', 'instruction':"Open your inbox and tap the verification link. We'll check it automatically.", 'signIn':"Sign in", 'resend':'Resend\x20verification\x20email', 'later':"Later", 'footnote':"Didn't receive the email? Check your spam folder.", 'successTitle':"Email verified — tap Sign in", 'refreshError':"Couldn't refresh the status. Check your connection and try again.", 'wait':_0x347e2e=>"Please wait "+_0x347e2e+" seconds before resending.", 'sending':"Sending the verification email…", 'sent':"Verification email sent. Check your inbox and spam folder.", 'tooMany':"Too many requests. Wait a little, then try again.", 'resendError':"Couldn't send the email right now. Check your connection and try again.", 'sendFailed':'The\x20email\x20couldn\x27t\x20be\x20sent\x20automatically.\x20You\x20can\x20resend\x20it\x20now.'
    }
    : {
      'close':'إغلاق', 'title':"تحقّق من بريدك الإلكتروني", 'intro':false===_0x1f13f6.verificationSent?"تعذر تأكيد إرسال الرسالة؛ يمكنك إعادة إرسالها من هنا.":"تم إنشاء حسابك بنجاح. أرسلنا إليك رسالة لتأكيد بريدك الإلكتروني.", 'instruction':"افتح بريدك واضغط رابط التأكيد، وسيتم التحقق تلقائياً.", 'signIn':'تسجيل\x20الدخول', 'resend':"إعادة إرسال رسالة التأكيد", 'later':"لاحقاً", 'footnote':"لم تصلك الرسالة؟ تحقّق من مجلد الرسائل غير المرغوب فيها.", 'successTitle':'تم\x20التحقق\x20من\x20بريدك\x20الإلكتروني،\x20اضغط\x20على\x20تسجيل\x20الدخول', 'refreshError':"تعذر تحديث الحالة الآن. تحقق من الاتصال ثم أعد المحاولة.", 'wait':_0x370684=>'يرجى\x20الانتظار\x20'+_0x370684+'\x20ثانية\x20قبل\x20إعادة\x20الإرسال.', 'sending':"جارٍ إرسال رسالة التأكيد…", 'sent':"تم إرسال رسالة التأكيد. افحص بريدك ومجلد الرسائل غير المرغوب فيها.", 'tooMany':'أُرسلت\x20طلبات\x20كثيرة.\x20انتظر\x20قليلاً\x20ثم\x20حاول\x20مجدداً.', 'resendError':"تعذر إرسال الرسالة الآن. تحقق من الاتصال ثم حاول مجدداً.", 'sendFailed':'تعذر\x20إرسال\x20الرسالة\x20تلقائياً.\x20يمكنك\x20إعادة\x20إرسالها\x20الآن.'
    }; return(function() {
      if(document.getElementById("debtixEmailVerificationStyles"))return; const _0x3414dd=document.createElement("style"); _0x3414dd.id="debtixEmailVerificationStyles", _0x3414dd.textContent="\n    .debtix-email-backdrop{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(8,25,51,.48)}\n    .debtix-email-card{position:relative;box-sizing:border-box;width:min(100%,430px);max-height:min(84dvh,740px);overflow:auto;background:#fff;border-radius:24px;padding:22px 20px 17px;text-align:center;direction:rtl;color:#102f5f;box-shadow:0 24px 80px rgba(5,30,65,.24);font-family:inherit}\n    .debtix-email-card[data-language=\"en\"]{direction:ltr}\n    .debtix-email-card[data-language=\"en\"] .debtix-email-close{left:auto;right:11px}\n    .debtix-email-close{position:absolute;top:10px;left:11px;width:34px;height:34px;border:0;border-radius:50%;background:#f3f5fb;color:#5c6980;font-size:22px;cursor:pointer}\n    .debtix-email-mark{width:88px;height:88px;margin:4px auto 12px;display:grid;place-items:center;background:transparent;color:#a5dc86}\n    .debtix-email-success-icon{position:relative;box-sizing:content-box;width:5em;height:5em;border:4px solid #a5dc86;border-radius:50%;font-size:16px;color:#a5dc86}\n    .debtix-email-success-circular-line{position:absolute;width:3.75em;height:7.5em;border-radius:50%;background:transparent}\n    .debtix-email-success-circular-line-left{top:-.4375em;left:-2.0635em;transform:rotate(-45deg);transform-origin:3.75em 3.75em;border-radius:7.5em 0 0 7.5em}\n    .debtix-email-success-circular-line-right{top:-.6875em;left:1.875em;transform:rotate(-45deg);transform-origin:0 3.75em;border-radius:0 7.5em 7.5em 0}\n    .debtix-email-success-ring{position:absolute;z-index:2;top:-.25em;left:-.25em;box-sizing:content-box;width:100%;height:100%;border: .25em solid rgba(165,220,134,.3);border-radius:50%}\n    .debtix-email-success-fix{position:absolute;z-index:1;top:.5em;left:1.625em;width:.4375em;height:5.625em;transform:rotate(-45deg);background:transparent}\n    .debtix-email-success-line{display:block;position:absolute;z-index:2;height:.3125em;border-radius:.125em;background:#a5dc86}\n    .debtix-email-success-line-tip{top:2.875em;left:.8125em;width:1.5625em;transform:rotate(45deg)}\n    .debtix-email-success-line-long{top:2.375em;right:.5em;width:2.9375em;transform:rotate(-45deg)}\n    .debtix-email-success-icon-show .debtix-email-success-line-tip{animation:.75s ease 0s 1 normal none running debtix-success-line-tip}\n    .debtix-email-success-icon-show .debtix-email-success-line-long{animation:.75s ease 0s 1 normal none running debtix-success-line-long}\n    .debtix-email-success-icon-show .debtix-email-success-circular-line-right{animation:4.25s ease-in 0s 1 normal none running debtix-rotate-success-circle}\n    @keyframes debtix-success-line-tip{0%{top:1.1875em;left:.0625em;width:0}54%{top:1.0625em;left:.125em;width:0}70%{top:2.1875em;left:-.375em;width:3.125em}84%{top:3em;left:1.3125em;width:1.0625em}100%{top:2.8125em;left:.8125em;width:1.5625em}}\n    @keyframes debtix-success-line-long{0%,65%{top:3.375em;right:2.875em;width:0}84%{top:2.1875em;right:0;width:3.4375em}100%{top:2.375em;right:.5em;width:2.9375em}}\n    @keyframes debtix-rotate-success-circle{0%,5%{transform:rotate(-45deg)}12%,100%{transform:rotate(-405deg)}}\n    .debtix-email-card h2{margin:0 0 8px;font-size:clamp(1.25rem,4.8vw,1.65rem);font-weight:800;color:#102f5f}\n    .debtix-email-intro{margin:0 auto 12px;color:#606d80;font-size:.91rem;line-height:1.7;overflow-wrap:anywhere}\n    .debtix-email-instruction{background:#f3f5fb;border-radius:17px;padding:12px 13px;margin:0 0 8px;color:#102f5f;font-size:.88rem;line-height:1.65}\n    .debtix-email-status{min-height:22px;margin:7px 0 8px;color:#66748a;font-size:.81rem;line-height:1.5}\n    .debtix-email-status:empty{display:none}\n    .debtix-email-status[data-kind=\"success\"]{color:#168750}.debtix-email-status[data-kind=\"error\"]{color:#b42318}\n    .debtix-email-actions{display:grid;gap:4px}\n    .debtix-email-primary,.debtix-email-resend,.debtix-email-later{width:100%;min-height:46px;border:0;border-radius:13px;font:inherit;font-size:.91rem;font-weight:700;cursor:pointer}\n    .debtix-email-primary{min-height:52px;background:#102f5f;color:#fff;box-shadow:0 8px 18px rgba(16,47,95,.15)}\n    .debtix-email-primary:disabled,.debtix-email-resend:disabled{opacity:.6;cursor:wait}\n    .debtix-email-resend,.debtix-email-later{background:transparent;color:#102f5f}\n    .debtix-email-footnote{margin:7px 0 0;color:#778397;font-size:.74rem;line-height:1.55}\n    @media(max-width:480px){.debtix-email-backdrop{padding:10px}.debtix-email-card{width:min(100%,400px);max-height:82dvh;padding:20px 16px 14px;border-radius:22px}.debtix-email-mark{width:88px;height:88px}}\n    @media(prefers-reduced-motion:reduce){.debtix-email-success-line-tip{animation:none!important;top:2.8125em;left:.8125em;width:1.5625em}.debtix-email-success-line-long{animation:none!important;top:2.375em;right:.5em;width:2.9375em}.debtix-email-success-circular-line-right{animation:none!important;transform:rotate(-405deg)}}\n  ", document.head['appendChild'](_0x3414dd);
    }
    ()), _0x77d622=_0x234fdd.uid, _0x506cde=new Promise(_0x4aab50=> {
      const backdrop=document.createElement("div"); backdrop.className='debtix-email-backdrop', backdrop.setAttribute("role", "presentation"); const _0x43f8c5=document.createElement("section"); _0x43f8c5.className='debtix-email-card', _0x43f8c5.setAttribute('role', "dialog"), _0x43f8c5.setAttribute("aria-modal", "true"), _0x43f8c5.setAttribute("aria-labelledby", "debtixEmailTitle"), _0x43f8c5.dataset["language"]=_0x1a6499?'en':'ar'; const _0x5b8b0f=document.createElement("button"); _0x5b8b0f.type="button", _0x5b8b0f.className="debtix-email-close", _0x5b8b0f.setAttribute("aria-label", _0x4080e2.close), _0x5b8b0f.textContent='×'; const _0x40ecb6=document.createElement("div"); _0x40ecb6.className="debtix-email-mark", _0x40ecb6.innerHTML="<div class=\"debtix-email-success-icon debtix-email-success-icon-show\"><div class=\"debtix-email-success-circular-line debtix-email-success-circular-line-left\"></div><span class=\"debtix-email-success-line debtix-email-success-line-tip\"></span><span class=\"debtix-email-success-line debtix-email-success-line-long\"></span><div class=\"debtix-email-success-ring\"></div><div class=\"debtix-email-success-fix\"></div><div class=\"debtix-email-success-circular-line debtix-email-success-circular-line-right\"></div></div>"; const _0x3ab4ce=document.createElement('h2'); _0x3ab4ce.id="debtixEmailTitle", _0x3ab4ce.textContent=_0x4080e2.title; const _0x5973c0=document.createElement('p'); _0x5973c0.className="debtix-email-intro", _0x5973c0.textContent=_0x4080e2.intro; const _0x30c3b2=document.createElement('div'); _0x30c3b2.className="debtix-email-instruction"; const _0x5c9824=document.createElement("span"); _0x5c9824.textContent=_0x4080e2.instruction, _0x30c3b2.appendChild(_0x5c9824); const _0x2a772f=document.createElement("div"); _0x2a772f.className='debtix-email-status', _0x2a772f.setAttribute("role", "status"), _0x2a772f.setAttribute("aria-live", 'polite'); const _0x4a314a=document.createElement('div'); _0x4a314a.className="debtix-email-actions"; const _0x25ace8=document.createElement("button"); _0x25ace8.type='button', _0x25ace8.className='debtix-email-primary', _0x25ace8.textContent=_0x4080e2.signIn, _0x25ace8.hidden=true; const _0x2d3a6d=document.createElement('button'); _0x2d3a6d.type="button", _0x2d3a6d.className='debtix-email-resend', _0x2d3a6d.textContent=_0x4080e2.resend; const _0x207134=document.createElement('button'); _0x207134.type="button", _0x207134.className='debtix-email-later', _0x207134.textContent=_0x4080e2.later; const _0x1cbda1=document.createElement('p'); _0x1cbda1.className="debtix-email-footnote", _0x1cbda1.textContent=_0x4080e2.footnote; let _0x4986d3=false, _0x367be4=true===_0x234fdd.emailVerified, _0x409171=false, _0x45c8ca=false, _0x3116dc=0, _0x4d1f31=null; const _0x39b064=()=> {
        _0x409171||(_0x409171=true, _0x367be4=true, _0x2f0aa7(), _0x3ab4ce.textContent=_0x4080e2.successTitle, _0x5973c0.hidden=true, _0x30c3b2.hidden=true, _0x54eba1(_0x2a772f, ''), _0x25ace8.hidden=false, _0x2d3a6d.hidden=true, _0x207134.hidden=true, _0x1cbda1.hidden=true);
      }, _0x4276a5=async _0x2b1baa=> {
        if(_0x4986d3||_0x367be4)return _0x367be4; if(_0x45c8ca)return false; if('hidden'===document.visibilityState&&!_0x2b1baa)return false; _0x45c8ca=true; try {
          await _0x234fdd.reload(); const _0x1c0477=window.fbAuth&&window.fbAuth["currentUser"]; return true===(_0x1c0477&&_0x1c0477.uid===_0x234fdd.uid?_0x1c0477:_0x234fdd).emailVerified&&_0x39b064(), _0x367be4;
        }
        catch(_0x545179) {
          return console.warn("Email verification refresh failed", _0x545179), _0x2b1baa&&!_0x367be4&&_0x54eba1(_0x2a772f, _0x4080e2.refreshError, 'error'), false;
        }
        finally {
          _0x45c8ca=false;
        }
      }, _0x55e338=()=>_0x4276a5(true), _0x1f6bb0=()=> {
        "visible"===document.visibilityState&&_0x4276a5(true);
      }, _0x449272=_0x491454=> {
        if(!_0x4986d3) {
          if(_0x4986d3=true, _0x4d1f31&&clearInterval(_0x4d1f31), window.removeEventListener("focus", _0x55e338), document.removeEventListener("visibilitychange", _0x1f6bb0), !_0x491454&&!_0x367be4)try {
            localStorage.setItem(_0x513ad4, _0x234fdd.email);
          }
          catch(_0x3c8aaf) {
          }
          backdrop.remove(), _0x506cde=null, _0x77d622=null, _0x4aab50(!!_0x491454||_0x367be4);
        }
      }; _0x5b8b0f.addEventListener('click', ()=>_0x449272(false)), _0x207134.addEventListener('click', ()=>_0x449272(false)), _0x25ace8.addEventListener("click", ()=>_0x449272(true)), backdrop.addEventListener("click", _0x48d12f=> {
        _0x48d12f.target===backdrop&&_0x449272(false);
      }), _0x2d3a6d.addEventListener('click', async()=> {
        if(_0x2d3a6d.disabled||_0x367be4)return; const _0xbb98ad=Date.now(), _0x50e858=function(_0x53956a) {
          try {
            return Number(localStorage.getItem("debtixEmailResendAt:"+_0x53956a)||0);
          }
          catch(_0x458665) {
            return 0;
          }
        }
        (_0x234fdd.email); if(_0xbb98ad<_0x50e858) {
          const _0x14429e=Math.ceil((_0x50e858-_0xbb98ad)/1000); return void _0x54eba1(_0x2a772f, _0x4080e2.wait(_0x14429e), "error");
        }
        _0x2d3a6d.disabled=true, function(_0x4cb1e5, _0x24cb39) {
          try {
            localStorage.setItem("debtixEmailResendAt:"+_0x4cb1e5, String(_0x24cb39));
          }
          catch(_0xd661f6) {
          }
        }
        (_0x234fdd.email, _0xbb98ad+60000), _0x54eba1(_0x2a772f, _0x4080e2.sending); try {
          const _0x1ed966=window.fbAuth&&window.fbAuth['currentUser'], _0x30397b=_0x1ed966&&_0x1ed966.uid===_0x234fdd.uid?_0x1ed966:_0x234fdd; await _0x30397b.sendEmailVerification(), _0x54eba1(_0x2a772f, _0x4080e2.sent, "success");
        }
        catch(_0x1ccf9c) {
          console.warn("Email verification resend failed", _0x1ccf9c); const _0x825c4c="auth/too-many-requests"===(_0x1ccf9c&&_0x1ccf9c.code)?_0x4080e2.tooMany:_0x4080e2.resendError; _0x54eba1(_0x2a772f, _0x825c4c, "error");
        }
        finally {
          _0x2d3a6d.disabled=false;
        }
      }), _0x43f8c5.append(_0x5b8b0f, _0x40ecb6, _0x3ab4ce, _0x5973c0, _0x30c3b2, _0x2a772f, _0x4a314a, _0x1cbda1), _0x4a314a.append(_0x25ace8, _0x2d3a6d, _0x207134), backdrop.appendChild(_0x43f8c5), document.body["appendChild"](backdrop), _0x5b8b0f.focus(), window.addEventListener("focus", _0x55e338), document.addEventListener("visibilitychange", _0x1f6bb0), _0x4d1f31=setInterval(()=> {
        if(_0x3116dc++>=45)return clearInterval(_0x4d1f31), void(_0x4d1f31=null); _0x4276a5(false);
      }, 8000), _0x367be4?_0x39b064():false===_0x1f13f6.verificationSent&&_0x54eba1(_0x2a772f, _0x4080e2.sendFailed, "error");
    }), _0x506cde;
  }
  function _0x16d9d7() {
    let _0x31c82a=''; try {
      _0x31c82a=localStorage.getItem(_0x513ad4)||'';
    }
    catch(_0x52d8c5) {
    }
    if(!_0x31c82a)return; const _0x540311=window.fbAuth; _0x540311&&'function'==typeof _0x540311.onAuthStateChanged&&!_0x3bd0c2&&(_0x3bd0c2=true, _0x540311.onAuthStateChanged(_0x509c72=> {
      _0x509c72&&_0x509c72.email&&_0x509c72.email["toLowerCase"]()===_0x31c82a.toLowerCase()&&(true===_0x509c72.emailVerified?_0x2f0aa7():_0x14ebc0(_0x509c72, {
        'verificationSent':false
      }));
    }));
  }
  window.DebtixEmailVerification= {
    'show':_0x14ebc0, 'clearPendingReminder':_0x2f0aa7
  }, window.showDebtixEmailVerification=_0x14ebc0, "loading"===document.readyState?document.addEventListener("DOMContentLoaded", _0x16d9d7, {
    'once':true
  }):setTimeout(_0x16d9d7, 0);
}
());
