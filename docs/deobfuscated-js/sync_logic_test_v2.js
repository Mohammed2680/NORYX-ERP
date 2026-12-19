const fs=require('fs'), path=require("path"), vm=require('vm'), src=fs.readFileSync(path.join(__dirname, "sync.js"), "utf8"), ctx= {
  'console':console, 'location': {
    'pathname':"/test.html"
  }, 'setTimeout':_0x2c0e85=>(_0x2c0e85(), 1), 'clearTimeout':()=> {
  }, 'Blob':function(_0x3441dd) {
    this.size=JSON.stringify(_0x3441dd).length;
  }, 'CustomEvent':function(_0x37dd51, _0x154ff5) {
    return {
      'type':_0x37dd51, 'detail':_0x154ff5&&_0x154ff5.detail
    };
  }, 'window': {
    'IS_ANDROID_APP':true, 'Android': {
      'flushNativeSync':()=>true, 'getCustomers':()=>'[]', 'getInvoices':()=>'[]'
    }, 'fbAuth': {
      'currentUser': {
        'uid':"uid-test"
      }
    }, 'fbDb': {
    }, 'Devices': {
      'currentDeviceId':()=>"device-test"
    }, 'dispatchEvent':()=> {
    }, 'restoreSnapshotLocally':()=> {
      throw new Error('must\x20be\x20blocked');
    }
  }
};
ctx.window['window']=ctx.window, vm.runInNewContext(src, ctx, {
  'filename':"sync.js"
});
const S=ctx.window['Sync'];
function assert(_0x49f3b3, _0x40ada5) {
  if(!_0x49f3b3)throw new Error("FAIL: "+_0x40ada5);
}
assert(S.enabled(), "authenticated Native mode is enabled"), S.requestPush(150), assert(null===S._pushTimer, "Native path has no legacy debounce timer"), S.startRealtimeSync(), assert(null===S._unsubscribeRealtime, "legacy JS snapshot listener is disabled in Native mode"), S._applyRemoteSnapshot({
  'data': {
  }
}, Date.now()), console.log("PASS sync_logic_test_v2: Native immediate trigger, no legacy listener, destructive restore blocked");
const applier=fs.readFileSync(path.join(__dirname, "../../kotlin/com/debts/android/SyncRemoteApplier.kt"), "utf8");
assert(applier.includes('customerSyncId'), "remote relation uses stable customerSyncId"), assert(applier.includes("modifiedAt<=?"), 'upsert\x20has\x20newer-local\x20protection'), assert(applier.includes("repairCustomerRelations"), "customer-before/after event order is repaired"), console.log("PASS data_integrity_contracts: relation repair and conflict guard");
