const fs=require('fs'), path=require("path"), vm=require('vm'), source=fs.readFileSync(path.join(__dirname, "sync.js"), "utf8"), logs=[];
let nativeFlushCalls=0, restoreCalls=0;
const context= {
  'console': {
    'log':(..._0xaf3fc3)=>logs.push(_0xaf3fc3), 'warn':(..._0x455349)=>logs.push(_0x455349)
  }, 'setTimeout':_0x1741d7=>(_0x1741d7(), 1), 'clearTimeout':()=> {
  }, 'CustomEvent':function(_0x296cf6, _0x123af7) {
    this.type=_0x296cf6, this.detail=_0x123af7&&_0x123af7.detail;
  }, 'location': {
    'pathname':"/reports.html"
  }, 'Blob':function(_0x336fff) {
    this.size=JSON.stringify(_0x336fff).length;
  }, 'window': {
    'IS_ANDROID_APP':true, 'Android': {
      'flushNativeSync':()=>(nativeFlushCalls+=1, true), 'getCustomers':()=>'[]', 'getInvoices':()=>'[]'
    }, 'fbAuth': {
      'currentUser': {
        'uid':'uid-test'
      }
    }, 'fbDb': {
    }, 'Devices': {
      'currentDeviceId':()=>'device-test'
    }, 'dispatchEvent':()=> {
    }, 'restoreSnapshotLocally':()=> {
      restoreCalls+=1;
    }, 'CustomEvent':function(_0x437c6, _0xbf5f7f) {
      this.type=_0x437c6, this.detail=_0xbf5f7f&&_0xbf5f7f.detail;
    }
  }
};
context.window["window"]=context.window, vm.runInNewContext(source, context, {
  'filename':'sync.js'
});
const S=context.window["Sync"];
function assert(_0x285f77, _0x589b91) {
  if(!_0x285f77)throw new Error('FAIL:\x20'+_0x589b91);
}
assert(true===S.enabled(), "Native sync is enabled with authenticated Web session"), S.requestPush(0), assert(1===nativeFlushCalls, 'local\x20write\x20requests\x20Native\x20Outbox\x20immediately'), assert(null===S._pushTimer, "Native path does not schedule legacy debounce timer"), S._applyRemoteSnapshot({
  'data': {
  }
}, Date.now()), assert(0===restoreCalls, 'Native\x20path\x20blocks\x20destructive\x20legacy\x20snapshot\x20restore'), console.log("PASS native sync smoke test");
