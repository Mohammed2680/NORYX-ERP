!(function() {
  'use strict'; const _0x18dbe7=new Set(["نوريكس", "debtix"]), _0x3fde2a=new Set(["manual_signup", "google_signup", "settings"]); function _0x47b1c4(_0x31a36a) {
    return String(null==_0x31a36a?'':_0x31a36a).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f]/g, '\x20').trim();
  }
  function _0x199508(_0x2da978) {
    const _0x565e24=_0x47b1c4(_0x2da978).toLocaleLowerCase(); return!_0x565e24||_0x18dbe7.has(_0x565e24);
  }
  function _0x314996() {
    if(!window.DB||"function"!=typeof window.DB["getSettings"])throw new Error("إعدادات التطبيق غير جاهزة."); return window.DB["getSettings"]()|| {
    };
  }
  function _0x32aca1(_0x298136, _0x5c6501, _0x4468f6) {
    try {
      localStorage.setItem("debtix_activity_name_v1:"+_0x298136, JSON.stringify({
        'name':_0x5c6501, 'source':_0x4468f6
      }));
    }
    catch(_0x1d54a5) {
    }
  }
  function _0x1f8a69(_0x3a9701) {
    if(!window.IS_ANDROID_APP)return; const _0x5a5b22=window.Android; if(!_0x5a5b22||"function"!=typeof _0x5a5b22.setCurrentUser||true!==_0x5a5b22.setCurrentUser(_0x3a9701))throw new Error('تعذر\x20ربط\x20إعدادات\x20النشاط\x20بحساب\x20المستخدم\x20الحالي.');
  }
  function _0x588bb2(_0x2bcd65, _0x14714d, _0x385105) {
    let _0x31d0b0=null; return Promise.race([_0x2bcd65, new Promise((_0x4b8892, _0x4a3ecd)=> {
      _0x31d0b0=setTimeout(()=>_0x4a3ecd(new Error(_0x385105||'PROFILE_SAVE_TIMEOUT')), _0x14714d);
    })])["finally"](()=>clearTimeout(_0x31d0b0));
  }
  async function _0x99fb94(_0x438793, _0x3a59e1, _0x1694b2, _0x151f96) {
    if(!window.fbDb||"function"!=typeof window.fbDb["collection"])throw new Error("خدمة ملف المستخدم غير متاحة."); const _0x270fd6=window.fbDb['collection']('users').doc(_0x438793); let _0x5ba575=null; try {
      _0x5ba575=await _0x270fd6["get"]();
    }
    catch(_0x4311f9) {
    }
    const _0x279854= {
      'shopName':_0x3a59e1, 'activityNameSource':_0x1694b2, 'email':_0x151f96&&_0x151f96.email||'', 'updatedAt':firebase.firestore['FieldValue'].serverTimestamp()
    }; _0x5ba575&&!_0x5ba575.exists&&(_0x279854.createdAt=firebase.firestore["FieldValue"].serverTimestamp()), await _0x270fd6["set"](_0x279854, {
      'merge':true
    });
  }
  function _0xd6de2b(_0x22ca18, _0x4eddee, _0x3f82e4) {
    const _0x145fba=_0x314996(), _0x543ef4=_0x47b1c4(_0x145fba.shopName||_0x145fba.storeName||''), _0xd477f6=!!window.IS_ANDROID_APP; if(!_0xd477f6) {
      let _0xc99fbe=''; try {
        _0xc99fbe=localStorage.getItem('debtix_settings_owner_uid_v1')||'';
      }
      catch(_0x251b64) {
      }
      if(!_0x3f82e4&&_0xc99fbe&&_0xc99fbe!==_0x22ca18)return false; if(!_0x3f82e4&&!_0xc99fbe&&!_0x199508(_0x543ef4))return false; if(_0x3f82e4&&_0xc99fbe&&_0xc99fbe!==_0x22ca18)return false; if(_0x3f82e4&&!_0xc99fbe&&!_0x199508(_0x543ef4))return false;
    }
    window.DB["saveSettings"]({
      'shopName':_0x4eddee, 'storeName':_0x4eddee, 'shopNameUserConfigured':true
    }); const _0x17d149=_0x314996(); if(_0x47b1c4(_0x17d149.shopName||_0x17d149.storeName||'')!==_0x4eddee||true!==_0x17d149.shopNameUserConfigured)return false; if(!_0xd477f6)try {
      localStorage.setItem("debtix_settings_owner_uid_v1", _0x22ca18);
    }
    catch(_0x5c1f0c) {
    }
    return true;
  }
  window.persistNewUserActivityName=async function(_0x10213d, _0x140d68, _0x5013ff) {
    const _0x1832cf=String(_0x10213d||'').trim(), _0x42a5f1=String(_0x5013ff||''), _0x4f3a91=function(_0x21c25e) {
      const _0x13a630=_0x47b1c4(_0x21c25e), _0x2a1750=Array["from"](_0x13a630).length; if(!_0x13a630)throw new Error("يرجى إدخال اسم النشاط."); if(_0x2a1750>80)throw new Error('اسم\x20النشاط\x20يجب\x20ألا\x20يتجاوز\x2080\x20حرفاً.'); return _0x13a630;
    }
    (_0x140d68), _0x254ab0=window.fbAuth&&window.fbAuth["currentUser"]; if(!_0x1832cf||!_0x254ab0||_0x254ab0.uid!==_0x1832cf)throw new Error("جلسة الحساب لا تطابق المستخدم الذي يجري حفظ بياناته."); if(!_0x3fde2a.has(_0x42a5f1))throw new Error("مصدر اسم النشاط غير صالح."); _0x1f8a69(_0x1832cf), _0x32aca1(_0x1832cf, _0x4f3a91, _0x42a5f1); const _0xf2b1d3= {
      'profileSaved':false, 'settingsSaved':false
    }; try {
      _0xf2b1d3.settingsSaved=_0xd6de2b(_0x1832cf, _0x4f3a91, true);
    }
    catch(_0x3cc048) {
      _0xf2b1d3.settingsError=_0x3cc048, console.error("Activity name settings save failed:", _0x3cc048);
    }
    try {
      await _0x588bb2(_0x99fb94(_0x1832cf, _0x4f3a91, _0x42a5f1, _0x254ab0), 10000, "PROFILE_SAVE_TIMEOUT"), _0xf2b1d3.profileSaved=true;
    }
    catch(_0x2fb498) {
      _0xf2b1d3.profileError=_0x2fb498, console.error("Activity name profile save failed:", _0x2fb498);
    }
    if(!_0xf2b1d3.profileSaved&&!_0xf2b1d3.settingsSaved)throw _0xf2b1d3.profileError||_0xf2b1d3.settingsError||new Error("تعذر حفظ اسم النشاط."); return _0xf2b1d3;
  }, window.hydrateActivityNameFromProfile=async function(_0x45388f) {
    const _0x3744a6=_0x45388f||window.fbAuth&&window.fbAuth["currentUser"], _0x30815e=_0x3744a6&&String(_0x3744a6.uid||'').trim(); if(!_0x30815e||!window.fbDb)return false; try {
      _0x1f8a69(_0x30815e);
    }
    catch(_0x8484ed) {
      return console.warn('Activity\x20name\x20UID\x20binding\x20deferred:', _0x8484ed), false;
    }
    let _0x40e209=null; try {
      const _0x45c460=await window.fbDb["collection"]("users").doc(_0x30815e)["get"](); _0x40e209=_0x45c460&&_0x45c460.exists?_0x45c460.data():null;
    }
    catch(_0xe02975) {
      console.warn("Activity name profile read failed:", _0xe02975);
    }
    let _0x31050b=_0x40e209?_0x47b1c4(_0x40e209.shopName):'', _0x27abda=_0x40e209&&_0x40e209.activityNameSource; const _0x4fb680=function(_0x4b6cfa) {
      try {
        const _0x1de7cc=localStorage.getItem("debtix_activity_name_v1:"+_0x4b6cfa); if(!_0x1de7cc)return null; const _0x228c8e=JSON.parse(_0x1de7cc); if(!_0x228c8e||!_0x3fde2a.has(_0x228c8e.source))return null; const _0x3bedab=_0x47b1c4(_0x228c8e.name); return _0x3bedab? {
          'name':_0x3bedab, 'source':_0x228c8e.source
        }
        :null;
      }
      catch(_0x523d6b) {
        return null;
      }
    }
    (_0x30815e); if(!_0x4fb680||_0x31050b&&_0x3fde2a.has(_0x27abda)||(_0x31050b=_0x4fb680.name, _0x27abda=_0x4fb680.source), !_0x31050b||Array["from"](_0x31050b).length>80)return false; const _0x1f8c01=Array.isArray(_0x3744a6.providerData)?_0x3744a6.providerData:[], _0x2b7863=!_0x1f8c01.some(_0x2bf466=>_0x2bf466&&"google.com"===_0x2bf466.providerId)&&_0x1f8c01.some(_0x3b07be=>_0x3b07be&&"password"===_0x3b07be.providerId); if(!_0x3fde2a.has(_0x27abda)&&!_0x2b7863)return false; const _0x4b99d2=document.getElementById('shopNameInput'); if(_0x4b99d2&&"true"===_0x4b99d2.dataset["activityNameEdited"])return false; let _0x3bd741; try {
      _0x3bd741=_0x314996();
    }
    catch(_0x1b6d03) {
      return false;
    }
    const _0x5f3b6c=_0x47b1c4(_0x3bd741.shopName||_0x3bd741.storeName||''); if(_0x199508(_0x5f3b6c))try {
      _0xd6de2b(_0x30815e, _0x31050b, false);
    }
    catch(_0x494976) {
      console.warn("Activity name settings hydration failed:", _0x494976);
    }
    let _0x329f81=!(!_0x4b99d2||_0x4b99d2.value&&!_0x199508(_0x4b99d2.value)); if(_0x4b99d2&&!window.IS_ANDROID_APP)try {
      const _0x13f6be=localStorage.getItem("debtix_settings_owner_uid_v1")||''; (_0x13f6be&&_0x13f6be!==_0x30815e||!_0x13f6be&&!_0x199508(_0x5f3b6c))&&(_0x329f81=true);
    }
    catch(_0x155884) {
    }
    _0x4b99d2&&_0x329f81&&(_0x4b99d2.value=_0x31050b); const _0x18e445=document.getElementById("userShop"); return _0x18e445&&("value"in _0x18e445?_0x18e445.value=_0x31050b:_0x18e445.textContent=_0x31050b), _0x32aca1(_0x30815e, _0x31050b, _0x3fde2a.has(_0x27abda)?_0x27abda:"manual_signup"), true;
  }; const _0x1efdd3=document.getElementById('shopNameInput'); _0x1efdd3&&(_0x1efdd3.addEventListener("input", ()=> {
    _0x1efdd3.dataset['activityNameEdited']="true";
  }), _0x1efdd3.addEventListener('change', ()=> {
    const _0x679789=window.fbAuth&&window.fbAuth["currentUser"], _0xec42fe=_0x47b1c4(_0x1efdd3.value); if(_0x679789&&_0xec42fe&&!(Array["from"](_0xec42fe).length>80)&&(_0x32aca1(_0x679789.uid, _0xec42fe, "settings"), Promise.resolve().then(()=>_0x588bb2(_0x99fb94(_0x679789.uid, _0xec42fe, "settings", _0x679789), 10000, "PROFILE_SAVE_TIMEOUT"))["catch"](_0x4706a8=>console.warn("Activity name profile update failed:", _0x4706a8)), !window.IS_ANDROID_APP))try {
      localStorage.setItem("debtix_settings_owner_uid_v1", _0x679789.uid);
    }
    catch(_0x408eee) {
    }
  }), async function() {
    const _0x1e757d=window.fbAuth; return _0x1e757d?_0x1e757d.currentUser?_0x1e757d.currentUser:"function"!=typeof _0x1e757d.onAuthStateChanged?null:new Promise(_0x542d96=> {
      let _0x59d848=null, _0xc17380=null, _0x265549=false; const _0x283bd0=_0x264155=> {
        _0x265549||(_0x265549=true, _0x59d848&&_0x59d848(), clearTimeout(_0xc17380), _0x542d96(_0x264155||null));
      }; _0xc17380=setTimeout(()=>_0x283bd0(_0x1e757d.currentUser||null), 10000), _0x59d848=_0x1e757d.onAuthStateChanged(_0x283bd0), _0x265549&&_0x59d848&&_0x59d848(), _0x1e757d.currentUser&&_0x283bd0(_0x1e757d.currentUser);
    }):null;
  }
  ().then(_0x3acde2=> {
    _0x3acde2&&window.hydrateActivityNameFromProfile(_0x3acde2);
  })['catch'](_0xb403cf=>console.warn("Activity name hydration failed:", _0xb403cf)));
}
());
