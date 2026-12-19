const Sync= {
  '_pushTimer':null, '_log'(_0x5a636b, _0x2c30a2) {
    try {
      const _0x194af2=window.fbAuth&&window.fbAuth["currentUser"]&&window.fbAuth["currentUser"].uid||'-', _0x3c4c6f=window.Devices&&window.Devices["currentDeviceId"]&&window.Devices["currentDeviceId"]()||'-';
      console.log("[SYNC] "+_0x5a636b, Object.assign({
        'uid':_0x194af2, 'deviceId':_0x3c4c6f, 'page':location.pathname['split']('/').pop()
      }, _0x2c30a2|| {
      }));
    }
    catch(_0x2490ce) {
    }
  }, '_dirty':false, '_pushInFlight':false, '_unsubscribeRealtime':null, '_lastAppliedUpdatedAtMs':undefined, 'enabled':()=>!!(window.IS_ANDROID_APP&&window.Android&&window.fbDb&&window.fbAuth&&window.fbAuth['currentUser']), '_userDocRef'() {
    const _0x1e2128=window.fbAuth['currentUser'].uid;
    return window.fbDb["collection"]("users").doc(_0x1e2128).collection("sync").doc("snapshot");
  }, '_lastAppliedKey':()=>"debtix_last_sync_applied_ms_"+(window.fbAuth&&window.fbAuth["currentUser"]&&window.fbAuth["currentUser"].uid||"unknown"), '_loadLastAppliedVersion'() {
    try {
      const _0x5b1375=localStorage.getItem(this._lastAppliedKey());
      this._lastAppliedUpdatedAtMs=null===_0x5b1375?null:Number(_0x5b1375)||0;
    }
    catch(_0x26642a) {
      this._lastAppliedUpdatedAtMs=null;
    }
  }, '_persistLastAppliedVersion'(_0x27b8e2) {
    this._lastAppliedUpdatedAtMs=_0x27b8e2;
    try {
      localStorage.setItem(this._lastAppliedKey(), String(_0x27b8e2));
    }
    catch(_0x41387a) {
    }
  }, 'buildSnapshot':()=>({
    'version':3, 'customers':JSON.parse(window.Android&&Android.getCustomers&&Android.getCustomers()||'[]'), 'invoices':JSON.parse(window.Android&&Android.getInvoices&&Android.getInvoices()||'[]'), 'financeEntries':JSON.parse(window.Android&&Android.getFinanceEntries&&Android.getFinanceEntries('all')||'[]'), 'tradeRecords':JSON.parse(window.Android&&Android.getTradeRecords&&Android.getTradeRecords()||'[]'), 'paymentMethods':window.DB&&DB.getPaymentMethods?DB.getPaymentMethods():[], 'settings':window.DB&&DB.getSettings?DB.getSettings(): {
    }, 'exportedAt':new Date().toISOString()
  }), 'requestPush'(_0x5bcad7=0) {
    if(this.enabled()) {
      if(this._log("Local write started"), clearTimeout(this._pushTimer), !window.IS_ANDROID_APP||!window.Android||'function'!=typeof window.Android['flushNativeSync']||window.Android["isNativeSyncEnabled"]&&!window.Android["isNativeSyncEnabled"]())this._dirty=true, this._pushTimer=setTimeout(()=>this.pushNow(), Math.max(0, _0x5bcad7));
      else try {
        const _0x1c5dd4=true===window.Android["flushNativeSync"]();
        this._dirty=false, this._log(_0x1c5dd4?"Native Outbox flush requested immediately":"Native Outbox flush request rejected");
      }
      catch(_0x121d6c) {
        this._log("Native Outbox flush request failed; legacy snapshot is disabled in Native mode", {
          'error':String(_0x121d6c&&_0x121d6c.name||_0x121d6c)
        });
      }
    }
  }, async 'pushNow'() {
    if(this.enabled()) {
      this._pushInFlight=true, this._log("Uploading to Firestore");
      try {
        const _0x51b57c=this.buildSnapshot();
        if(new Blob([JSON.stringify(_0x51b57c)]).size>943718.4)return console.warn("Sync: حجم النسخة قريب من أو تجاوز حد Firestore (1MB)، لن تُرفع"), void(window.Utils&&window.Utils["toast"]&&window.Utils["toast"]("warning", "بيانات كثيرة جداً (صور بدقة عالية على الأرجح) — تعذّرت المزامنة السحابية لهذه المرة. جرّب صوراً أصغر."));
        await this._userDocRef()["set"]({
          'data':_0x51b57c, 'updatedAt':firebase.firestore["FieldValue"].serverTimestamp()
        }), this._dirty=false;
        try {
          const _0x7b952=await this._userDocRef()["get"](), _0x365b86=_0x7b952.exists?_0x7b952.data():null;
          _0x365b86&&_0x365b86.updatedAt&&"function"==typeof _0x365b86.updatedAt["toMillis"]&&(this._persistLastAppliedVersion(_0x365b86.updatedAt["toMillis"]()), this._log("Firestore write success", {
            'updatedAt':_0x365b86.updatedAt['toMillis']()
          }));
        }
        catch(_0x1bed72) {
        }
      }
      catch(_0x21ffa6) {
        console.warn("Sync: تعذر رفع النسخة للسحابة، ستتم المزامنة عند توفر الإنترنت", _0x21ffa6);
      }
      finally {
        this._pushInFlight=false;
      }
    }
  }, async 'pullIfLocalEmpty'() {
    if(this.enabled()) {
      if(!window.IS_ANDROID_APP||!window.Android||"function"!=typeof window.Android["flushNativeSync"]||window.Android["isNativeSyncEnabled"]&&!window.Android['isNativeSyncEnabled']())try {
        if(JSON.parse(Android.getCustomers&&Android.getCustomers()||'[]').length>0)return;
        const _0x5d0af2=await this._userDocRef()["get"]();
        if(!_0x5d0af2.exists)return;
        const _0x44bc1c=_0x5d0af2.data(), _0x5a61a2=_0x44bc1c&&_0x44bc1c.data;
        if(!_0x5a61a2)return;
        "function"==typeof window.restoreSnapshotLocally&&(await window.restoreSnapshotLocally(_0x5a61a2), console.info("Sync: تم استرجاع آخر نسخة سحابية لجهاز جديد"), _0x44bc1c.updatedAt&&"function"==typeof _0x44bc1c.updatedAt["toMillis"]&&this._persistLastAppliedVersion(_0x44bc1c.updatedAt['toMillis']()));
      }
      catch(_0x2c84a6) {
        console.warn("Sync: تعذر سحب النسخة السحابية", _0x2c84a6);
      }
      else this._log('Blocked\x20legacy\x20empty-device\x20snapshot\x20pull\x20in\x20Native\x20mode');
    }
  }, 'startRealtimeSync'() {
    if(this.enabled()) {
      if(!window.IS_ANDROID_APP||!window.Android||"function"!=typeof window.Android['flushNativeSync']||window.Android['isNativeSyncEnabled']&&!window.Android["isNativeSyncEnabled"]()) {
        if(!this._unsubscribeRealtime) {
          this._loadLastAppliedVersion(), this._log("Listener starting", {
            'lastAppliedMs':this._lastAppliedUpdatedAtMs
          });
          try {
            this._unsubscribeRealtime=this._userDocRef().onSnapshot(_0x5e4d1a=>this._onRemoteSnapshot(_0x5e4d1a), _0x9f57a7=>console.warn('Sync:\x20تعذرت\x20المراقبة\x20اللحظية\x20للسحابة', _0x9f57a7));
          }
          catch(_0x443b61) {
            console.warn("Sync: تعذر بدء المزامنة اللحظية", _0x443b61);
          }
        }
      }
      else this._log("Legacy full-snapshot listener disabled in Native per-record mode");
    }
  }, 'stopRealtimeSync'() {
    if(this._unsubscribeRealtime) {
      this._log("Listener stopped (explicit unsubscribe)");
      try {
        this._unsubscribeRealtime();
      }
      catch(_0x530052) {
      }
      this._unsubscribeRealtime=null;
    }
  }, '_onRemoteSnapshot'(_0x2bb614) {
    if(!_0x2bb614||!_0x2bb614.exists)return;
    const _0x5a3361=_0x2bb614.metadata["fromCache"]?'cache':"server";
    if(this._log('Listener\x20triggered', {
      'hasPendingWrites':_0x2bb614.metadata["hasPendingWrites"], 'snapshotSource':_0x5a3361
    }), _0x2bb614.metadata["hasPendingWrites"])return void this._log("Ignored: own pending write (echo)");
    if(_0x2bb614.metadata["fromCache"])return void this._log("Ignored: snapshot from local cache, not server-confirmed");
    const _0x4f941a=_0x2bb614.data();
    if(!_0x4f941a||!_0x4f941a.updatedAt||"function"!=typeof _0x4f941a.updatedAt['toMillis'])return void this._log("Ignored: no resolved updatedAt yet");
    const _0x26d3dc=_0x4f941a.updatedAt["toMillis"]();
    if(_0x26d3dc) {
      if(this._log("Remote snapshot received", {
        'updatedAt':_0x26d3dc, 'lastAppliedMs':this._lastAppliedUpdatedAtMs
      }), null===this._lastAppliedUpdatedAtMs)return this._log("Baseline only (first observation on this device), not applying", {
        'updatedAt':_0x26d3dc
      }), void this._persistLastAppliedVersion(_0x26d3dc);
      _0x26d3dc<=this._lastAppliedUpdatedAtMs?this._log("Ignored: stale or duplicate (already applied)", {
        'updatedAt':_0x26d3dc
      }):this._dirty||this._pushInFlight?this._log("Deferred: local unpushed change pending", {
        'dirty':this._dirty, 'pushInFlight':this._pushInFlight
      }):this._applyRemoteSnapshot(_0x4f941a, _0x26d3dc);
    }
  }, async '_applyRemoteSnapshot'(_0x32e193, _0x48b5e3) {
    if(window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["flushNativeSync"]&&(!window.Android["isNativeSyncEnabled"]||window.Android["isNativeSyncEnabled"]()))return void this._log("Blocked legacy full-snapshot restore in Native mode");
    const _0x559164=_0x32e193.data;
    if(_0x559164&&'function'==typeof window.restoreSnapshotLocally) {
      this._log("Applying remote snapshot", {
        'updatedAt':_0x48b5e3
      });
      try {
        await window.restoreSnapshotLocally(_0x559164), this._persistLastAppliedVersion(_0x48b5e3), this._log("Local database updated", {
          'updatedAt':_0x48b5e3
        });
        try {
          window.dispatchEvent(new CustomEvent("diouni:remote-update", {
            'detail': {
              'updatedAt':_0x48b5e3
            }
          })), this._log("UI refresh dispatched");
        }
        catch(_0x4b397a) {
        }
      }
      catch(_0x543667) {
        console.warn("Sync: تعذر تطبيق التحديث اللحظي القادم من جهاز آخر", _0x543667);
      }
    }
  }, async 'manualSync'() {
    if(!this.enabled())return {
      'success':false, 'message':'المزامنة\x20غير\x20متاحة\x20(تحقق\x20من\x20تسجيل\x20الدخول\x20والاتصال)'
    };
    if(this._log("Manual sync started"), window.IS_ANDROID_APP&&window.Android&&"function"==typeof window.Android["flushNativeSync"]&&(!window.Android["isNativeSyncEnabled"]||window.Android['isNativeSyncEnabled']()))try {
      const _0x826aff=true===window.Android['flushNativeSync']();
      return this._log(_0x826aff?"Native manual flush requested":'Native\x20manual\x20flush\x20rejected'), _0x826aff? {
        'success':true, 'message':"تم تشغيل مسار المزامنة Native"
      }
      : {
        'success':false, 'message':'تعذر\x20تشغيل\x20خدمة\x20المزامنة\x20Native\x20—\x20تحقق\x20من\x20الجلسة\x20والجهاز\x20والاتصال'
      };
    }
    catch(_0x19cbef) {
      return console.warn("Sync: فشل تشغيل Native manual sync", _0x19cbef), {
        'success':false, 'message':"تعذر تشغيل خدمة المزامنة Native"
      };
    }
    try {
      (this._dirty||this._pushInFlight)&&(clearTimeout(this._pushTimer), await this.pushNow());
      const _0x5d6184=await this._userDocRef()["get"]();
      if(!_0x5d6184.exists)return await this.pushNow(), {
        'success':true, 'message':'تمت\x20المزامنة\x20(تم\x20رفع\x20أول\x20نسخة\x20سحابية\x20لهذا\x20الحساب)'
      };
      const _0x54719f=_0x5d6184.data();
      undefined===this._lastAppliedUpdatedAtMs&&this._loadLastAppliedVersion();
      const _0x389907=_0x54719f&&_0x54719f.updatedAt&&"function"==typeof _0x54719f.updatedAt["toMillis"]?_0x54719f.updatedAt['toMillis']():0;
      return _0x389907&&null!==this._lastAppliedUpdatedAtMs&&_0x389907>this._lastAppliedUpdatedAtMs?await this._applyRemoteSnapshot(_0x54719f, _0x389907):null===this._lastAppliedUpdatedAtMs&&this._persistLastAppliedVersion(_0x389907||0), {
        'success':true, 'message':'تمت\x20المزامنة\x20بنجاح'
      };
    }
    catch(_0x5134ec) {
      return console.warn('Sync:\x20فشلت\x20المزامنة\x20اليدوية', _0x5134ec), {
        'success':false, 'message':_0x5134ec&&"unavailable"===_0x5134ec.code?"تعذر الاتصال بالخادم — تحقق من الإنترنت":"فشلت المزامنة — حاول مرة أخرى"
      };
    }
  }
};
window.Sync=Sync;
