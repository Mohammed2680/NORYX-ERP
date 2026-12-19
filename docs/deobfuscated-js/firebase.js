const firebaseConfig= {
  'apiKey':"AIzaSyDq41HSRANgCdqBw5U4I_0U263eiz2Q8uE", 'authDomain':"debtix-web-b2ba1.firebaseapp.com", 'projectId':'debtix-web-b2ba1', 'storageBucket':"debtix-web-b2ba1.firebasestorage.app", 'messagingSenderId':"97332781212", 'appId':"1:97332781212:web:e42711dd11c1a403d74d59", 'measurementId':'G-X3T88VRZNC'
};
window.__FIREBASE_READY__=false;
try {
  if(window.firebase) {
    firebase.apps["length"]||firebase.initializeApp(firebaseConfig), window.fbAuth=firebase.auth(), window.fbDb=firebase.firestore();
    try {
      window.fbDb["enablePersistence"]({
        'synchronizeTabs':true
      })["catch"](()=> {
      });
    }
    catch(_0x450917) {
    }
    try {
      "function"==typeof firebase.storage&&(window.fbStorage=firebase.storage());
    }
    catch(_0x3cabd2) {
      console.error('❌\x20Firebase\x20Storage\x20Error:', _0x3cabd2.message);
    }
    window.__FIREBASE_READY__=true;
    try {
      !window.__NATIVE_AUTH_HANDOFF_ATTACHED__&&window.fbAuth&&'function'==typeof window.fbAuth["onAuthStateChanged"]&&(window.__NATIVE_AUTH_HANDOFF_ATTACHED__=true, window.fbAuth["onAuthStateChanged"](function(_0x2bd426) {
        try {
          "function"==typeof window.syncRestorationStatusFromNative&&window.syncRestorationStatusFromNative(), _0x2bd426&&window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["setCurrentUser"]&&(window.Android['setCurrentUser'](_0x2bd426.uid), (_0x2bd426.providerData||[]).some(function(_0x311080) {
            return _0x311080&&"google.com"===_0x311080.providerId;
          })&&'function'==typeof _0x2bd426.getIdToken&&"function"==typeof window.Android["setNativeGoogleIdToken"]&&_0x2bd426.getIdToken(false).then(function(_0x59bd37) {
            try {
              window.Android["setNativeGoogleIdToken"](_0x59bd37);
            }
            catch(_0x679614) {
              console.warn("تعذر تمرير Google Token إلى Native", _0x679614);
            }
          })['catch'](function(_0x2fc1c5) {
            console.warn("تعذر الحصول على Google Token", _0x2fc1c5);
          }));
        }
        catch(_0x5e027b) {
          console.warn("تعذر ربط جلسة Firebase Web مع Native", _0x5e027b);
        }
      }));
    }
    catch(_0x5c5185) {
      console.warn("تعذر تهيئة Native Auth handoff", _0x5c5185);
    }
    console.log("✅ Firebase متصل بنجاح");
  }
  else console.error("❌ Firebase SDK غير محمل");
}
catch(_0x540ffd) {
  console.error('❌\x20Firebase\x20Error:', _0x540ffd.message);
}
!(function() {
  if(!window.__debtixLaravelTokenBridgeBound&&(window.__debtixLaravelTokenBridgeBound=true, !_0x4b04b9()))var _0x1d0d3d=0, _0x2a6e7c=setInterval(function() {
    (_0x4b04b9()||++_0x1d0d3d>=40)&&clearInterval(_0x2a6e7c);
  }, 250); function _0x4b04b9() {
    var _0x5c0e7b=window.fbAuth; return!(!_0x5c0e7b||"function"!=typeof _0x5c0e7b.onIdTokenChanged||!window.Android||'function'!=typeof window.Android["setWebFirebaseIdToken"])&&(_0x5c0e7b.onIdTokenChanged(function(_0x419e4d) {
      _0x419e4d&&"function"==typeof _0x419e4d.getIdToken&&_0x419e4d.getIdToken(false).then(function(_0xe1cc31) {
        _0xe1cc31&&window.Android["setWebFirebaseIdToken"](_0x419e4d.uid, _0xe1cc31);
      })['catch'](function() {
      });
    }), true);
  }
}
());
