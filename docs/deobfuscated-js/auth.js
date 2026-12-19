(!(function() {
  'use strict'; function _0x57c9b2(_0x4c8c72) {
    return document.getElementById(_0x4c8c72);
  }
  function toast(_0x3de1a6, _0x22715c) {
    const _0x1f42d6=window.I18N?.["translateText"]?window.I18N["translateText"](_0x22715c):_0x22715c; try {
      if(window.Utils&&"function"==typeof Utils.toast)return void Utils.toast(_0x3de1a6, _0x1f42d6);
    }
    catch(_0x2fefcc) {
    }
    try {
      if(window.Swal)return void Swal.fire({
        'toast':true, 'position':"top", 'icon':"error"===_0x3de1a6?"error":"info", 'title':_0x1f42d6, 'showConfirmButton':false, 'timer':2200
      });
    }
    catch(_0x23cff7) {
    }
    console.log(_0x1f42d6);
  }
  function _0x54a232(_0x5cdef6) {
    const _0x2bc1dc=String(_0x5cdef6??''), _0x4f3d1b=document.createElement("div"); return _0x4f3d1b.textContent=_0x2bc1dc, _0x4f3d1b.innerHTML;
  }
  function _0x50d078() {
    return window.Android&&'function'==typeof window.Android["authenticateBiometric"]?window.Android["authenticateBiometric"]:null;
  }
  function _0x528bc9() {
    const _0x1703d7=_0x57c9b2("biometricLoginWrap"), _0x326c67=_0x57c9b2("biometricRetryBtn"), _0x37b0ab=_0x57c9b2("loginForm"); if(!_0x1703d7||!_0x326c67||!_0x37b0ab)return; if(!window.IS_ANDROID_APP||!window.Android)return void(_0x1703d7.style["display"]='none'); if(!_0x50d078())return void(_0x1703d7.style["display"]="none"); const _0xf62e7d=_0x37b0ab.querySelector("button[type=\"submit\"]"); if(_0xf62e7d) {
      let _0xe7980a=_0x57c9b2('loginActionRow'); _0xe7980a||(_0xe7980a=document.createElement("div"), _0xe7980a.id="loginActionRow", _0xe7980a.style["cssText"]="\n                display:flex;\n                align-items:stretch;\n                gap:10px;\n                width:100%;\n                margin-top:4px;\n            ", _0xf62e7d.parentNode["insertBefore"](_0xe7980a, _0xf62e7d), _0xe7980a.appendChild(_0xf62e7d), _0xe7980a.appendChild(_0x1703d7));
    }
    _0x1703d7.classList["remove"]("hidden"), _0x1703d7.style["cssText"]="\n        display:flex !important;\n        align-items:center;\n        justify-content:center;\n        margin:0 !important;\n        padding:0 !important;\n        flex:0 0 58px;\n        width:58px;\n        min-width:58px;\n    ", _0x326c67.classList["remove"]("hidden"), _0x326c67.style["cssText"]="\n        width:58px !important;\n        height:58px !important;\n        min-width:58px;\n        border-radius:16px !important;\n        background:linear-gradient(\n            135deg,\n            var(--navy),\n            var(--navy-dark)\n        );\n        border:2px solid var(--green);\n        display:flex !important;\n        align-items:center;\n        justify-content:center;\n        cursor:pointer;\n        box-shadow:var(--shadow);\n        transition:\n            transform .15s ease,\n            opacity .15s ease;\n        padding:0;\n    "; const _0x1f1154=_0x1703d7.querySelector("span"); _0x1f1154&&(_0x1f1154.style["display"]='none'), _0x326c67.onclick=async function() {
      if(!_0x326c67.disabled) {
        _0x326c67.disabled=true, _0x326c67.style["opacity"]="0.65", _0x326c67.style["transform"]="scale(.96)"; try {
          const _0x5ed46c=_0x50d078(); if(!_0x5ed46c)throw new Error("Biometric bridge unavailable"); _0x5ed46c.call(window.Android);
        }
        catch(_0x21f589) {
          console.error('Biometric\x20start\x20error:', _0x21f589), _0x326c67.disabled=false, _0x326c67.style['opacity']='1', _0x326c67.style["transform"]="scale(1)", toast("error", "تعذر بدء المصادقة بالبصمة");
        }
      }
    }, _0x326c67.onmousedown=function() {
      _0x326c67.style['transform']="scale(.94)";
    }, _0x326c67.onmouseup=function() {
      _0x326c67.style['transform']="scale(1)";
    }, _0x326c67.onmouseleave=function() {
      _0x326c67.style["transform"]="scale(1)";
    };
  }
  function _0x3febaa() {
    const _0xb13b91=_0x57c9b2("biometricLoginWrap"), _0x3c4ad8=_0x57c9b2("tabLogin"); if(!_0xb13b91)return; const _0x40445b=_0x3c4ad8?.["classList"].contains('active'); _0x40445b?_0x528bc9():_0xb13b91.style["display"]='none';
  }
  window.switchTab=function(_0x50b853) {
    const _0x3c0260='login'===_0x50b853; _0x57c9b2("tabLogin")?.['classList'].toggle('active', _0x3c0260), _0x57c9b2("tabSignup")?.["classList"].toggle("active", !_0x3c0260), _0x57c9b2("loginForm")?.["classList"].toggle("hidden", !_0x3c0260), _0x57c9b2("signupForm")?.["classList"].toggle("hidden", _0x3c0260), _0x3febaa();
  }, window.togglePass=function(_0x5c0a41, _0x13e9e1) {
    const _0x2c7305=_0x57c9b2(_0x5c0a41); _0x2c7305&&_0x13e9e1&&("password"===_0x2c7305.type?(_0x2c7305.type="text", _0x13e9e1.classList["remove"]("fa-eye"), _0x13e9e1.classList["add"]("fa-eye-slash")):(_0x2c7305.type="password", _0x13e9e1.classList["remove"]("fa-eye-slash"), _0x13e9e1.classList["add"]("fa-eye")));
  }, window.sendVerificationEmail=async function(_0x5b7d60) {
    const _0x209863=_0x5b7d60||window.fbAuth&&window.fbAuth["currentUser"]; if(!_0x209863||!_0x209863.email)throw new Error("لا توجد جلسة بريد إلكتروني لإرسال رابط التحقق"); return true===_0x209863.emailVerified||await _0x209863.sendEmailVerification(), true;
  }, window.forgotPassword=function() {
    window.__FIREBASE_READY__&&window.fbAuth?Swal.fire({
      'title':"استعادة كلمة المرور", 'input':"email", 'inputPlaceholder':"البريد الإلكتروني", 'confirmButtonText':"إرسال الرابط", 'showCancelButton':true, 'cancelButtonText':"إلغاء", 'inputValidator':_0x220a45=> {
        if(!_0x220a45||!_0x220a45.trim())return'الرجاء\x20إدخال\x20البريد\x20الإلكتروني';
      }
    }).then(async _0x4e4ed8=> {
      if(_0x4e4ed8.isConfirmed)try {
        await fbAuth.sendPasswordResetEmail(_0x4e4ed8.value["trim"]()), Swal.fire('تم', "تم قبول طلب الاستعادة. افحص البريد الوارد ومجلد الرسائل غير المرغوب فيها؛ قد يتأخر وصول الرسالة قليلاً.", "success");
      }
      catch(_0x1403fc) {
        const _0x58ca99= {
          'auth/invalid-email':"صيغة البريد الإلكتروني غير صحيحة", 'auth/user-not-found':"لا يوجد حساب مسجّل بهذا البريد الإلكتروني", 'auth/too-many-requests':'محاولات\x20كثيرة،\x20الرجاء\x20الانتظار\x20قليلاً\x20قبل\x20إعادة\x20المحاولة', 'auth/network-request-failed':"تعذر الاتصال بالخادم، تحقق من الإنترنت", 'auth/operation-not-allowed':'إرسال\x20البريد\x20غير\x20مفعّل\x20في\x20Firebase\x20Authentication\x20لهذا\x20المشروع', 'auth/invalid-continue-uri':"رابط التطبيق غير مسموح به في Authorized domains داخل Firebase"
        }; Swal.fire("خطأ", _0x58ca99[_0x1403fc.code]||_0x1403fc.message, 'error');
      }
    }):Swal.fire("تعذر الاتصال", "لا يوجد اتصال بالخادم حالياً، حاول مرة أخرى بعد التأكد من الإنترنت", "error");
  }, window.handleGoogleSignIn=function() {
    if(!window.IS_ANDROID_APP||!window.Android)return void toast("info", "تسجيل الدخول بجوجل متاح داخل تطبيق أندرويد فقط"); const _0x547445=window.Android["googleSignIn"]; if("function"!=typeof _0x547445)return void Swal.fire({
      'icon':'error', 'title':"غير متاح", 'text':'لم\x20يتم\x20ربط\x20تسجيل\x20الدخول\x20عبر\x20Google\x20مع\x20تطبيق\x20Android\x20بعد'
    }); const _0x28e083=_0x57c9b2("googleSignInBtn"); _0x28e083&&(_0x28e083.disabled=true, _0x28e083.dataset["originalText"]=_0x28e083.textContent, _0x28e083.textContent="جاري الدخول..."); try {
      _0x547445.call(window.Android);
    }
    catch(_0x5bd28e) {
      _0x28e083&&(_0x28e083.disabled=false), Swal.fire({
        'icon':"error", 'title':"خطأ", 'text':"تعذر بدء تسجيل الدخول عبر جوجل"
      });
    }
  }, window.onGoogleSignInResult=async function(_0x3ead2c) {
    const _0x33d997=_0x57c9b2("googleSignInBtn"); let _0x11e6d2; _0x33d997&&(_0x33d997.disabled=false, _0x33d997.textContent=_0x33d997.dataset["originalText"]||'تسجيل\x20الدخول\x20عبر\x20Google'); try {
      _0x11e6d2="string"==typeof _0x3ead2c?JSON.parse(_0x3ead2c):_0x3ead2c;
    }
    catch(_0x1bb871) {
      return void Swal.fire({
        'icon':'error', 'title':"خطأ", 'text':'تعذر\x20قراءة\x20نتيجة\x20تسجيل\x20الدخول\x20عبر\x20جوجل'
      });
    }
    if(_0x11e6d2&&'cancelled'!==_0x11e6d2.status) {
      if("error"!==_0x11e6d2.status) {
        if("success"===_0x11e6d2.status&&_0x11e6d2.idToken) {
          if(window.fbAuth&&window.fbDb)try {
            window.__googleSignInInProgress=true; const _0x121b75=firebase.auth['GoogleAuthProvider'].credential(_0x11e6d2.idToken), _0x42a9be=await fbAuth.signInWithCredential(_0x121b75), _0x25a84f=_0x42a9be.user; try {
              window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["setNativeGoogleIdToken"]&&window.Android["setNativeGoogleIdToken"](_0x11e6d2.idToken);
            }
            catch(_0x5041fd) {
              console.warn("تعذر بدء جلسة Google Native", _0x5041fd);
            }
            const _0x5dc63b=!(!_0x42a9be.additionalUserInfo||!_0x42a9be.additionalUserInfo['isNewUser']); let _0x3f00be=''; if(_0x5dc63b) {
              const _0x4422be=await Swal.fire({
                'icon':"info", 'title':"تأكيد إنشاء الحساب", 'html':'\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20سيقوم\x20تطبيق\x20<b>نوريكس</b>\x20بإنشاء\x20حساب\x20جديد\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20باستخدام\x20بيانات\x20حساب\x20جوجل\x20التالية:\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<br><br>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<b>الاسم:</b>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20'+_0x54a232(_0x11e6d2.displayName||_0x25a84f.displayName||'—')+"\n\n                        <br>\n\n                        <b>البريد الإلكتروني:</b>\n                        "+_0x54a232(_0x11e6d2.email||_0x25a84f.email||'—')+'\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20<br><br>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20هل\x20توافق\x20على\x20المتابعة؟\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20', 'input':"text", 'inputLabel':"اسم النشاط", 'inputPlaceholder':"مثال: محل الأمانة للتجارة", 'inputValue':'', 'inputAttributes': {
                  'maxlength':'80', 'autocomplete':"organization", 'dir':"auto"
                }, 'inputValidator':_0x137c79=> {
                  const _0x1606f2=String(_0x137c79||'').normalize("NFC").trim(); return _0x1606f2?Array["from"](_0x1606f2).length>80?"اسم النشاط يجب ألا يتجاوز 80 حرفاً":undefined:"يرجى إدخال اسم النشاط";
                }, 'showCancelButton':true, 'confirmButtonText':"موافق، إنشاء الحساب", 'cancelButtonText':"إلغاء", 'confirmButtonColor':"#0B2A5B"
              }); if(!_0x4422be.isConfirmed) {
                try {
                  await _0x25a84f["delete"]();
                }
                catch(_0x2872d3) {
                  try {
                    await fbAuth.signOut();
                  }
                  catch(_0x182658) {
                  }
                }
                return void(window.__googleSignInInProgress=false);
              }
              _0x3f00be=String(_0x4422be.value||'').normalize("NFC").trim();
            }
            _0x5dc63b&&"function"==typeof window.queueDebtixNewUserWelcome&&window.queueDebtixNewUserWelcome(_0x25a84f.uid); try {
              window.sessionStorage["setItem"]("debtixWelcomeKind", _0x5dc63b?"new":"existing");
            }
            catch(_0x2f0319) {
            }
            if('function'==typeof window.markRealLoginSuccess&&window.markRealLoginSuccess(), _0x5dc63b)try {
              if("function"!=typeof window.persistNewUserActivityName)throw new Error("Activity name persistence is unavailable"); const _0x2fee3f=await window.persistNewUserActivityName(_0x25a84f.uid, _0x3f00be, "google_signup"); _0x2fee3f.profileSaved&&_0x2fee3f.settingsSaved||await Swal.fire({
                'icon':'warning', 'title':'تم\x20إنشاء\x20الحساب', 'text':'تم\x20حفظ\x20الحساب،\x20لكن\x20تعذر\x20حفظ\x20اسم\x20النشاط\x20في\x20أحد\x20مخزني\x20البيانات.\x20يمكنك\x20مراجعة\x20الاسم\x20من\x20صفحة\x20الإعدادات.'
              });
            }
            catch(_0x294de2) {
              console.error("Google activity name persistence failed:", _0x294de2), await Swal.fire({
                'icon':"warning", 'title':"تم إنشاء الحساب", 'text':"تعذر حفظ اسم النشاط تلقائياً. يرجى مراجعته من صفحة الإعدادات."
              });
            }
            else {
              const _0x3537c6=fbDb.collection("users").doc(_0x25a84f.uid); _0x3537c6['get']().then(_0x8f947a=>_0x8f947a.exists?null:_0x3537c6["set"]({
                'email':_0x25a84f.email||'', 'createdAt':firebase.firestore["FieldValue"].serverTimestamp()
              }, {
                'merge':true
              }))["catch"](_0x10b919=>console.warn("Google profile bootstrap failed:", _0x10b919));
            }
            window.__googleSignInInProgress=false, window.location["replace"]("index.html");
          }
          catch(_0x46446a) {
            window.__googleSignInInProgress=false, console.error('Google\x20Firebase\x20Authentication\x20Error:', _0x46446a), Swal.fire({
              'icon':'error', 'title':"خطأ", 'text':_0x46446a.message||"فشل تسجيل الدخول عبر جوجل"
            });
          }
          else Swal.fire({
            'icon':"error", 'title':'خطأ', 'text':"Firebase غير جاهز حالياً"
          });
        }
      }
      else Swal.fire({
        'icon':"error", 'title':'خطأ', 'text':_0x11e6d2.message||'فشل\x20تسجيل\x20الدخول\x20عبر\x20جوجل'
      });
    }
  }, window.onBiometricAuthResult=async function(_0x4a7deb) {
    const _0x497bd3=_0x57c9b2('biometricRetryBtn'); if(_0x497bd3&&(_0x497bd3.disabled=false, _0x497bd3.style["opacity"]='1', _0x497bd3.style["transform"]='scale(1)'), "success"===_0x4a7deb) {
      const _0x1c1ed1=await new Promise(function(_0x50e0fb) {
        if(_0x4f99fd)return void _0x50e0fb(_0x1c6b5e); let _0x3071ce=false; const _0x1f77b9=setTimeout(function() {
          _0x3071ce||(_0x3071ce=true, _0x50e0fb(_0x1c6b5e));
        }, 3000); _0x1ced00.push(function(_0x595680) {
          _0x3071ce||(_0x3071ce=true, clearTimeout(_0x1f77b9), _0x50e0fb(_0x595680));
        });
      }); if(!_0x1c1ed1)return void toast("error", 'لا\x20يوجد\x20حساب\x20مسجّل\x20على\x20هذا\x20الجهاز\x20بعد.\x20سجّل\x20الدخول\x20أولاً\x20بالبريد\x20وكلمة\x20المرور.'); window.__biometricRetryConfirmed=true; try {
        history.replaceState(null, '', location.pathname);
      }
      catch(_0x5b52d3) {
      }
      try {
        window.Android&&'function'==typeof window.Android["setCurrentUser"]&&window.Android["setCurrentUser"](_0x1c1ed1.uid);
      }
      catch(_0x3c41a3) {
      }
      return void(location.href='dashboard.html');
    }'cancelled'!==_0x4a7deb&&toast("error", "تعذر التحقق بالبصمة، جرّب مجدداً أو استخدم كلمة المرور");
  }; let _0x4dfc97=false; function _0x59c507() {
    _0x4dfc97||(_0x4dfc97=true, _0x57c9b2("authSplash")?.["classList"].add('hide'), document.querySelector(".auth-wrap")?.["classList"].add("ready"), setTimeout(_0x528bc9, 50));
  }
  setTimeout(_0x59c507, 1000); const _0x3a99da='1'===new URLSearchParams(location.search)["get"]("forceManualLogin"), _0x1d3830='1'===new URLSearchParams(location.search)["get"]("biometricRetry"); window.__biometricRetryConfirmed=false; let _0x4f99fd=false, _0x1c6b5e=null; const _0x1ced00=[]; document.addEventListener("DOMContentLoaded", function() {
    if(_0x528bc9(), window.__FIREBASE_READY__&&window.fbAuth&&window.fbAuth["onAuthStateChanged"](function(_0x403119) {
      _0x4f99fd=true, _0x1c6b5e=_0x403119; try {
        _0x403119&&window.IS_ANDROID_APP&&window.Android&&'function'==typeof window.Android["setCurrentUser"]&&window.Android["setCurrentUser"](_0x403119.uid);
      }
      catch(_0xe93da8) {
        console.warn('تعذر\x20ربط\x20جلسة\x20Web\x20المستعادة\x20مع\x20Native', _0xe93da8);
      }
      for(; _0x1ced00.length; ) {
        const _0x348c5e=_0x1ced00.shift(); try {
          _0x348c5e(_0x403119);
        }
        catch(_0x4a6f11) {
        }
      }
    }), !window.__FIREBASE_READY__) {
      console.error("Firebase غير متصل"); try {
        if(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android['getCurrentUser']&&"function"==typeof window.Android["getOfflineLoginStatus"]) {
          let _0x35737a=window.Android["getCurrentUser"](); if(_0x35737a&&"guest"!==_0x35737a||"function"!=typeof window.Android['getOfflineLastUid']||(_0x35737a=window.Android["getOfflineLastUid"]()), _0x35737a&&'guest'!==_0x35737a) {
            const _0x5ed8d9=JSON.parse(window.Android["getOfflineLoginStatus"](_0x35737a)).status; if('ok'===_0x5ed8d9)return void(location.href="dashboard.html"); const _0x55e03a="error"===_0x5ed8d9?"تعذر التحقق من بيانات الدخول بدون إنترنت.":'لا\x20يوجد\x20تسجيل\x20دخول\x20محفوظ\x20بدون\x20إنترنت.\x20اتصل\x20بالإنترنت\x20وسجّل\x20الدخول\x20أولاً.'; window.Swal?Swal.fire("تعذر الدخول", _0x55e03a, 'error'):alert(_0x55e03a);
          }
          else {
            const _0x3e19c9="يجب تسجيل الدخول مرة واحدة مع اتصال بالإنترنت."; window.Swal?Swal.fire('تعذر\x20الدخول', _0x3e19c9, "error"):alert(_0x3e19c9);
          }
        }
      }
      catch(_0x2a24e6) {
        console.warn("تعذر عرض رسالة الدخول بدون إنترنت", _0x2a24e6);
      }
      return void _0x59c507();
    }
    const _0x1d320d=window.fbAuth; window.fbDb, _0x1d320d.onAuthStateChanged(async function(_0x18c7fd) {
      if(_0x18c7fd) {
        if(_0x3a99da) {
          try {
            history.replaceState(null, '', location.pathname);
          }
          catch(_0x5dbccd) {
          }
          try {
            window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["clearCurrentUser"]&&window.Android["clearCurrentUser"]();
          }
          catch(_0x1c330c) {
          }
          try {
            await _0x1d320d.signOut();
          }
          catch(_0x5e0c57) {
          }
          return void _0x59c507();
        }
        if(_0x1d3830&&!window.__biometricRetryConfirmed)return _0x59c507(), void _0x528bc9(); if((_0x18c7fd.providerData||[]).some(function(_0x15aefe) {
          return _0x15aefe&&'password'===_0x15aefe.providerId;
        })&&true!==_0x18c7fd.emailVerified) {
          if(true===window.__signupInProgress)return; if((await Swal.fire({
            'icon':"warning", 'title':"تحقق من بريدك الإلكتروني", 'text':"هذا الحساب غير موثق. يمكنك إعادة إرسال رابط التحقق الآن ثم فتحه من بريدك.", 'showCancelButton':true, 'confirmButtonText':"إعادة إرسال الرابط", 'cancelButtonText':"إلغاء"
          })).isConfirmed)try {
            await window.sendVerificationEmail(_0x18c7fd), await Swal.fire({
              'icon':"success", 'title':"تم إرسال رابط التحقق", 'text':'افحص\x20البريد\x20الوارد\x20ومجلد\x20الرسائل\x20غير\x20المرغوب\x20فيها.', 'confirmButtonText':"حسناً"
            });
          }
          catch(_0x37e4ea) {
            await Swal.fire({
              'icon':"error", 'title':"تعذر إرسال رابط التحقق", 'text':_0x37e4ea.message||"تحقق من إعدادات Email/Password وقوالب البريد في Firebase.", 'confirmButtonText':'حسناً'
            });
          }
          try {
            await _0x1d320d.signOut();
          }
          catch(_0x572beb) {
          }
          return void _0x59c507();
        }
        try {
          window.Auth&&"function"==typeof Auth.login&&Auth.login(_0x18c7fd.email||'');
        }
        catch(_0x550731) {
        }
        try {
          if(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["setCurrentUser"]) {
            window.__nativeBoundUid!==_0x18c7fd.uid&&(window.Android["setCurrentUser"](_0x18c7fd.uid), window.__nativeBoundUid=_0x18c7fd.uid); try {
              (_0x18c7fd.providerData||[]).some(_0x59f296=>_0x59f296&&'google.com'===_0x59f296.providerId)&&"function"==typeof _0x18c7fd.getIdToken&&'function'==typeof window.Android["setNativeGoogleIdToken"]&&_0x18c7fd.getIdToken(false).then(_0x5eeb76=> {
                try {
                  window.Android["setNativeGoogleIdToken"](_0x5eeb76);
                }
                catch(_0x2d289d) {
                }
              })["catch"](()=> {
              });
            }
            catch(_0x1f73ef) {
            }
          }
        }
        catch(_0xe54f6f) {
          console.error("تعذر ربط الجلسة بقاعدة البيانات المحلية", _0xe54f6f);
        }
        !window.__googleSignInInProgress&&(location.pathname["includes"]("login")||location.href["includes"]("login.html"))&&(location.href="dashboard.html");
      }
      else _0x59c507();
    }); const _0x35d8a1=_0x57c9b2("loginForm"); _0x35d8a1&&_0x35d8a1.addEventListener("submit", async function(_0x5743ed) {
      _0x5743ed.preventDefault(); const _0x536094=_0x57c9b2('loginEmail')?.["value"].trim(), _0x43c7f0=_0x57c9b2("loginPass")?.['value']; if(!_0x536094||!_0x43c7f0)return void Swal.fire({
        'icon':"warning", 'title':"بيانات ناقصة", 'text':"الرجاء إدخال البريد الإلكتروني وكلمة المرور"
      }); const _0x57455f=_0x35d8a1.querySelector("button[type=\"submit\"]"); _0x57455f&&(_0x57455f.disabled=true, _0x57455f.dataset["originalText"]=_0x57455f.textContent, _0x57455f.textContent="جاري الدخول..."); try {
        const _0x575e48=await _0x1d320d.signInWithEmailAndPassword(_0x536094, _0x43c7f0); if(_0x575e48.user&&true===_0x575e48.user["emailVerified"])try {
          const _0xc3acc6=window.sessionStorage["getItem"]("debtixPendingWelcomeEmail")===_0x536094; _0xc3acc6&&"function"==typeof window.queueDebtixNewUserWelcome&&window.queueDebtixNewUserWelcome(_0x575e48.user["uid"]), window.sessionStorage["removeItem"]("debtixPendingWelcomeEmail"), window.sessionStorage["setItem"]('debtixWelcomeKind', _0xc3acc6?"new":"existing");
        }
        catch(_0x20823a) {
        }
        _0x575e48.user&&true===_0x575e48.user["emailVerified"]&&"function"==typeof window.markRealLoginSuccess&&window.markRealLoginSuccess(); try {
          window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["setNativeEmailPassword"]&&window.Android["setNativeEmailPassword"](_0x536094, _0x43c7f0);
        }
        catch(_0x98b736) {
          console.warn("تعذر تجهيز جلسة Firebase Native", _0x98b736);
        }
        try {
          _0x57c9b2('offlineLoginEnable')?.['checked']&&window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["enableOfflineLogin"]&&_0x575e48&&_0x575e48.user&&_0x575e48.user["uid"]&&window.Android["enableOfflineLogin"](_0x575e48.user["uid"]);
        }
        catch(_0xead767) {
          console.warn('تعذر\x20تفعيل\x20الدخول\x20بدون\x20إنترنت', _0xead767);
        }
        Swal.fire({
          'icon':"success", 'title':"تم تسجيل الدخول", 'text':"مرحباً بك 👋", 'timer':1200, 'showConfirmButton':false
        });
      }
      catch(_0x33d176) {
        console.error("Login error:", _0x33d176); const _0x57a6f0= {
          'auth/invalid-email':"صيغة البريد الإلكتروني غير صحيحة", 'auth/user-disabled':"تم تعطيل هذا الحساب", 'auth/user-not-found':"لا يوجد حساب بهذا البريد الإلكتروني", 'auth/wrong-password':'كلمة\x20المرور\x20غير\x20صحيحة', 'auth/invalid-credential':'البريد\x20الإلكتروني\x20أو\x20كلمة\x20المرور\x20غير\x20صحيحة', 'auth/too-many-requests':'محاولات\x20كثيرة،\x20الرجاء\x20الانتظار\x20قليلاً', 'auth/network-request-failed':'تعذر\x20الاتصال\x20بالخادم،\x20تحقق\x20من\x20الإنترنت'
        }; Swal.fire({
          'icon':"error", 'title':"فشل تسجيل الدخول", 'text':_0x57a6f0[_0x33d176.code]||_0x33d176.message||"تعذر تسجيل الدخول"
        }), _0x57455f&&(_0x57455f.disabled=false, _0x57455f.textContent=_0x57455f.dataset["originalText"]||"تسجيل الدخول");
      }
    }); const _0x213aec=_0x57c9b2("signupForm"); _0x213aec&&_0x213aec.addEventListener("submit", async function(_0x20fd24) {
      _0x20fd24.preventDefault(); const _0x2376f0=_0x57c9b2("suShop")?.["value"].trim(), _0x7f27c=_0x57c9b2("suCountry")?.['value']||'YE', _0x41f693=_0x57c9b2('suEmail')?.["value"].trim(), _0x44f53e=_0x57c9b2("suPass")?.['value']; if(!(_0x2376f0&&_0x7f27c&&_0x41f693&&_0x44f53e))return void Swal.fire({
        'icon':"warning", 'title':"بيانات ناقصة", 'text':"الرجاء تعبئة جميع الحقول المطلوبة"
      }); if(_0x44f53e.length<6)return void Swal.fire({
        'icon':'warning', 'title':"كلمة المرور قصيرة", 'text':"يجب أن تكون كلمة المرور 6 أحرف على الأقل"
      }); const _0x2a89ef=_0x213aec.querySelector("button[type=\"submit\"]"); _0x2a89ef&&(_0x2a89ef.disabled=true, _0x2a89ef.dataset["originalText"]=_0x2a89ef.textContent, _0x2a89ef.textContent="جاري إنشاء الحساب..."), window.__signupInProgress=true; try {
        const _0x3d0a24=(await _0x1d320d.createUserWithEmailAndPassword(_0x41f693, _0x44f53e)).user, _0x782b95=_0x3d0a24.uid; "function"==typeof window.queueDebtixNewUserWelcome&&window.queueDebtixNewUserWelcome(_0x782b95); try {
          window.sessionStorage["setItem"]('debtixPendingWelcomeEmail', _0x41f693);
        }
        catch(_0x60b8) {
        }
        let _0x51dcde, _0x10aca6=false, _0x533da3=null, _0x7234c0=false; try {
          await Promise.race([window.sendVerificationEmail(_0x3d0a24), new Promise((_0x3b481e, _0xa50125)=> {
            _0x51dcde=setTimeout(()=>_0xa50125(new Error('EMAIL_VERIFICATION_TIMEOUT')), 15000);
          })])['finally'](()=>clearTimeout(_0x51dcde)), _0x10aca6=true;
        }
        catch(_0x1912e3) {
          _0x533da3=_0x1912e3, console.error("Email verification send failed", _0x1912e3);
        }
        if("function"==typeof window.showDebtixEmailVerification?_0x7234c0=await window.showDebtixEmailVerification(_0x3d0a24, {
          'verificationSent':_0x10aca6
        }):(console.error("Independent email verification dialog is unavailable"), "function"==typeof window.alert&&window.alert("تم إنشاء الحساب. افتح رسالة التأكيد في بريدك الإلكتروني.")), _0x7234c0) {
          try {
            if("function"!=typeof window.persistNewUserActivityName)throw new Error('Activity\x20name\x20persistence\x20is\x20unavailable'); const _0xa848d7=await window.persistNewUserActivityName(_0x782b95, _0x2376f0, "manual_signup"), _0x175842=(window.DEBTIX_COUNTRIES||[]).find(_0x4d79d9=>_0x4d79d9.code===_0x7f27c); _0x175842&&(DB.saveSettings({
              'countryCode':_0x175842.code, 'countryName':_0x175842.nameAr, 'currency':_0x175842.currencyCode
            }), await fbDb.collection('users').doc(_0x782b95)["set"]({
              'countryCode':_0x175842.code, 'countryName':_0x175842.nameAr, 'currency':_0x175842.currencyCode
            }, {
              'merge':true
            })), _0xa848d7.profileSaved&&_0xa848d7.settingsSaved||await Swal.fire({
              'icon':"warning", 'title':'تم\x20إنشاء\x20الحساب', 'text':"تم حفظ الحساب، لكن تعذر حفظ اسم النشاط في أحد مخزني البيانات. يمكنك مراجعة الاسم من صفحة الإعدادات."
            });
          }
          catch(_0x48393a) {
            console.error("Signup activity name persistence failed:", _0x48393a), await Swal.fire({
              'icon':"warning", 'title':'تم\x20إنشاء\x20الحساب', 'text':'تعذر\x20حفظ\x20اسم\x20النشاط\x20تلقائياً.\x20يرجى\x20مراجعته\x20من\x20صفحة\x20الإعدادات.'
            });
          }
          return window.__signupInProgress=false, void window.location['replace']("index.html");
        }
        try {
          await _0x1d320d.signOut();
        }
        catch(_0x17eed5) {
        }
        window.__signupInProgress=false;
      }
      catch(_0x2e8851) {
        window.__signupInProgress=false, console.error("Signup error:", _0x2e8851); const _0x310b87= {
          'auth/email-already-in-use':"هذا البريد الإلكتروني مستخدم بالفعل", 'auth/invalid-email':"صيغة البريد الإلكتروني غير صحيحة", 'auth/weak-password':"كلمة المرور ضعيفة، استخدم كلمة مرور أقوى", 'auth/network-request-failed':"تعذر الاتصال بالخادم، تحقق من الإنترنت", 'auth/operation-not-allowed':'تسجيل\x20الدخول\x20بالبريد\x20الإلكتروني\x20غير\x20مفعّل\x20في\x20Firebase'
        }; Swal.fire({
          'icon':"error", 'title':"خطأ", 'text':_0x310b87[_0x2e8851.code]||_0x2e8851.message||"تعذر إنشاء الحساب"
        }), _0x2a89ef&&(_0x2a89ef.disabled=false, _0x2a89ef.textContent=_0x2a89ef.dataset['originalText']||"إنشاء حساب");
      }
    }), setTimeout(function() {
      _0x528bc9();
    }, 100);
  }), window.addEventListener("pageshow", function() {
    setTimeout(function() {
      _0x528bc9(), _0x3febaa();
    }, 50);
  }), window.addEventListener("resize", function() {
    const _0x4e9901=_0x57c9b2('biometricLoginWrap'); _0x4e9901&&_0x57c9b2("loginActionRow")&&(_0x4e9901.style['display']="flex");
  });
}
()), (function() {
  if('1'!==new URLSearchParams(window.location['search'])["get"]("recover"))return; const _0x4bb698=()=> {
    "function"==typeof window.forgotPassword&&window.forgotPassword();
  }; "loading"===document.readyState?document.addEventListener("DOMContentLoaded", _0x4bb698, {
    'once':true
  }):setTimeout(_0x4bb698, 0);
}
()));
