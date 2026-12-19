const Devices= {
  '_statusUnsub':null, 'enabled':()=>!!(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["getDeviceId"]&&window.fbDb&&window.fbAuth&&window.fbAuth["currentUser"]), 'currentDeviceId'() {
    try {
      const _0x5479e2='debtix_stable_device_id_v1', _0x5e1a74=window.localStorage?.["getItem"](_0x5479e2);
      if(_0x5e1a74)return _0x5e1a74;
      if(window.Android&&"function"==typeof window.Android["getDeviceId"]) {
        const _0x5ef223=window.Android["getDeviceId"]()||null;
        if(_0x5ef223) {
          try {
            window.localStorage?.["setItem"](_0x5479e2, _0x5ef223);
          }
          catch(_0x2b5650) {
          }
          return _0x5ef223;
        }
      }
    }
    catch(_0x787bb5) {
    }
    return null;
  }, '_devicesCollectionRef'() {
    const _0x54ae2c=window.fbAuth["currentUser"].uid;
    return window.fbDb["collection"]("users").doc(_0x54ae2c).collection("devices");
  }, '_deviceDocRef'(_0x16f534) {
    return this._devicesCollectionRef().doc(_0x16f534);
  }, async 'registerOrCheck'() {
    if(!this.enabled())return {
      'status':"skipped"
    };
    const _0x3213f4=this.currentDeviceId();
    if(!_0x3213f4)return {
      'status':"skipped"
    };
    try {
      const _0x2980ad=this._deviceDocRef(_0x3213f4), _0x4b1296=await _0x2980ad["get"]();
      if(!_0x4b1296.exists) {
        let _0x1e1fbd="جهاز أندرويد";
        try {
          "function"==typeof window.Android['getDeviceLabel']&&(_0x1e1fbd=window.Android["getDeviceLabel"]()||_0x1e1fbd);
        }
        catch(_0x35fb98) {
        }
        return await _0x2980ad['set']({
          'deviceId':_0x3213f4, 'deviceName':_0x1e1fbd, 'platform':"android", 'status':"active", 'createdAt':firebase.firestore['FieldValue'].serverTimestamp(), 'lastActiveAt':firebase.firestore["FieldValue"].serverTimestamp()
        }), {
          'status':"active", 'isNew':true
        };
      }
      return "disabled"===(_0x4b1296.data()|| {
      }).status? {
        'status':"disabled"
      }
      :(_0x2980ad['set']({
        'lastActiveAt':firebase.firestore['FieldValue'].serverTimestamp()
      }, {
        'merge':true
      })["catch"](()=> {
      }), {
        'status':"active"
      });
    }
    catch(_0x5dd3a6) {
      return console.warn("Devices: تعذر تسجيل/التحقق من الجهاز", _0x5dd3a6), {
        'status':'unknown'
      };
    }
  }, 'startStatusWatch'(_0x4986b2) {
    if(!this.enabled())return;
    if(this._statusUnsub)return;
    const _0x23942d=this.currentDeviceId();
    if(_0x23942d)try {
      this._statusUnsub=this._deviceDocRef(_0x23942d).onSnapshot(_0xd897bb=> {
        (!_0xd897bb.exists||"disabled"===(_0xd897bb.data()|| {
        }).status)&&"function"==typeof _0x4986b2&&_0x4986b2();
      }, _0x7087a6=>console.warn("Devices: تعذرت مراقبة حالة الجهاز", _0x7087a6));
    }
    catch(_0x465271) {
      console.warn("Devices: تعذر بدء مراقبة حالة الجهاز", _0x465271);
    }
  }, 'stopStatusWatch'() {
    if(this._statusUnsub) {
      try {
        this._statusUnsub();
      }
      catch(_0x3be740) {
      }
      this._statusUnsub=null;
    }
  }, async 'list'() {
    if(!this.enabled())return[];
    const _0x47e017=this.currentDeviceId(), _0x4961c1=await this._devicesCollectionRef()["get"](), _0x4ccd22=[];
    return _0x4961c1.forEach(_0x44680c=> {
      const _0x28f64d=_0x44680c.data()|| {
      }; _0x4ccd22.push({
        'id':_0x44680c.id, 'deviceName':_0x28f64d.deviceName||"جهاز غير معروف", 'platform':_0x28f64d.platform||"android", 'status':"disabled"===_0x28f64d.status?"disabled":"active", 'createdAt':_0x28f64d.createdAt&&"function"==typeof _0x28f64d.createdAt["toDate"]?_0x28f64d.createdAt["toDate"]():null, 'lastActiveAt':_0x28f64d.lastActiveAt&&'function'==typeof _0x28f64d.lastActiveAt["toDate"]?_0x28f64d.lastActiveAt["toDate"]():null, 'isCurrent':_0x44680c.id===_0x47e017
      });
    }), _0x4ccd22.sort((_0xa456c2, _0x4d17df)=> {
      const _0x326626=_0xa456c2.lastActiveAt?_0xa456c2.lastActiveAt['getTime']():0; return(_0x4d17df.lastActiveAt?_0x4d17df.lastActiveAt["getTime"]():0)-_0x326626;
    }), _0x4ccd22;
  }, async 'disable'(_0x399c82) {
    return!(!this.enabled()||!_0x399c82||(await this._deviceDocRef(_0x399c82)["set"]({
      'status':'disabled'
    }, {
      'merge':true
    }), 0));
  }, async 'enable'(_0x1169dd) {
    return!(!this.enabled()||!_0x1169dd||(await this._deviceDocRef(_0x1169dd)["set"]({
      'status':"active"
    }, {
      'merge':true
    }), 0));
  }, async 'remove'(_0x46e9ec) {
    return!(!this.enabled()||!_0x46e9ec||(await this._deviceDocRef(_0x46e9ec)['delete'](), 0));
  }
};
async function handleDeviceDisabledOrRemoved() {
  try {
    window.Android?.["setNativeDeviceReady"]?.(false);
  }
  catch(_0x3c87e8) {
  }
  window.Sync&&"function"==typeof window.Sync["stopRealtimeSync"]&&window.Sync['stopRealtimeSync'](), Devices.stopStatusWatch(), window.Utils&&window.Utils['toast']&&window.Utils["toast"]("error", 'تم\x20تعطيل\x20هذا\x20الجهاز\x20من\x20إدارة\x20الأجهزة،\x20تم\x20تسجيل\x20خروجك.'), window.Auth&&"function"==typeof window.Auth['logout']&&await window.Auth['logout']();
}
function bootstrapDeviceGate() {
  window.__FIREBASE_READY__&&window.fbAuth&&window.fbAuth['onAuthStateChanged'](async function(_0x28907e) {
    if(!_0x28907e)return void Devices.stopStatusWatch(); if('function'==typeof window.consumeDebtixNewUserWelcome&&await window.consumeDebtixNewUserWelcome(_0x28907e), !Devices.enabled())return; let _0x5739a7; "function"==typeof window.consumeRealLoginSuccess&&window.consumeRealLoginSuccess(); try {
      _0x5739a7=await Devices.registerOrCheck();
    }
    catch(_0x4e534a) {
      return void console.warn("Devices: فشل التحقق من الجهاز عند بدء الصفحة", _0x4e534a);
    }
    if(_0x5739a7) {
      if('disabled'!==_0x5739a7.status) {
        if("active"===_0x5739a7.status) {
          try {
            window.Android?.['setNativeDeviceReady']?.(true);
          }
          catch(_0x2b2291) {
          }
          Devices.startStatusWatch(handleDeviceDisabledOrRemoved), window.Sync&&"function"==typeof window.Sync['pullIfLocalEmpty']&&await window.Sync["pullIfLocalEmpty"](), window.Sync&&'function'==typeof window.Sync["startRealtimeSync"]&&window.Sync["startRealtimeSync"]();
        }
      }
      else await handleDeviceDisabledOrRemoved();
    }
  });
}
window.Devices=Devices, "loading"===document.readyState?document.addEventListener("DOMContentLoaded", bootstrapDeviceGate):bootstrapDeviceGate();
