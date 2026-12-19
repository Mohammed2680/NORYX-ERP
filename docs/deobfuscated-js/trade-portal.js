!(function() {
  'use strict'; function _0x227ed3(_0x21652d, fallback) {
    try {
      var _0x4fd02a=JSON.parse(_0x21652d||''); return null==_0x4fd02a?fallback:_0x4fd02a;
    }
    catch(_0x5d5c5a) {
      return fallback;
    }
  }
  function _0x2a5441(_0x4e55fc, _0x463c68) {
    var _0xfafd32=document.getElementById(_0x4e55fc); if(_0xfafd32) {
      var _0x562d76=String(null==_0x463c68?'':_0x463c68); _0xfafd32.textContent=/^(?:0(?:\.0+)?|0\s*\/\s*0)$/["test"](_0x562d76.trim())?'':_0x562d76;
    }
  }
  function _0x33c19c() {
    var _0x5d4109=(function() {
      var _0x583814= {
        'suppliers':[], 'products':[], 'movements':[], 'purchases':[]
      }; try {
        if(window.Android&&"function"==typeof window.Android['getTradeRecords']) {
          var _0x3d64b6=_0x227ed3(window.Android['getTradeRecords'](), []); if(Array.isArray(_0x3d64b6))return _0x3d64b6.forEach(function(_0x23dda5) {
            if(_0x23dda5&&!_0x23dda5.deletedAt) {
              var _0x36081c=_0x23dda5.entityType; if(Object.prototype["hasOwnProperty"].call(_0x583814, _0x36081c)) {
                var _0x29d25d=_0x23dda5.payload&&"object"==typeof _0x23dda5.payload?_0x23dda5.payload: {
                }; _0x583814[_0x36081c].push(Object.assign({
                }, _0x29d25d, {
                  'id':String(null==_0x23dda5.recordId?_0x29d25d.id:_0x23dda5.recordId)
                }));
              }
            }
          }), _0x583814;
        }
      }
      catch(_0x4ff248) {
        console.warn("Could not read trade summary from Android", _0x4ff248);
      }
      try {
        var _0x599309="anonymous"; if(window.Auth&&'function'==typeof window.Auth["currentUser"]) {
          var _0x41e9ff=window.Auth["currentUser"](); _0x41e9ff&&_0x41e9ff.email&&(_0x599309=String(_0x41e9ff.email).toLowerCase());
        }
        var _0x2b0313=btoa(unescape(encodeURIComponent(_0x599309))).replace(/=+$/g, ''); ["suppliers", 'products', "movements", "purchases"].forEach(function(_0x1c9dcd) {
          var _0x34f4cf, _0x32624c=(_0x34f4cf=_0x227ed3(window.localStorage['getItem']("debtix_trade_v1_"+_0x1c9dcd+'_'+_0x2b0313), []), Array.isArray(_0x34f4cf)?_0x34f4cf:[]); _0x583814[_0x1c9dcd]=_0x32624c.filter(function(_0x295716) {
            return _0x295716&&!_0x295716.deletedAt;
          });
        });
      }
      catch(_0xfddc7a) {
        console.warn('Could\x20not\x20read\x20trade\x20summary\x20from\x20local\x20storage', _0xfddc7a);
      }
      return _0x583814;
    }
    ()), _0x528971=0, _0xea292a=0; _0x5d4109.products['forEach'](function(_0x1dabf2) {
      var _0x59e659, _0x4c2f56=(_0x59e659=_0x1dabf2.id, _0x5d4109.movements["reduce"](function(_0x52c5ea, _0x2aca10) {
        if(String(_0x2aca10.productId)!==String(_0x59e659))return _0x52c5ea; var _0x22eb30=Number(_0x2aca10.qty)||0; return _0x52c5ea+('in'===_0x2aca10.type?_0x22eb30:-_0x22eb30);
      }, 0)); _0x4c2f56<=0?_0xea292a+=1:_0x4c2f56<=(Number(_0x1dabf2.minQty)||0)&&(_0x528971+=1);
    }), _0x2a5441('tradeProductCount', _0x5d4109.products["length"]), _0x2a5441("tradeSupplierCount", _0x5d4109.suppliers["length"]), _0x2a5441("tradePurchaseCount", _0x5d4109.purchases["length"]), _0x2a5441("tradeStockAlerts", _0x528971+_0xea292a), function(_0x397d50, _0x156a4c) {
      var _0x6b4bde=document.getElementById("tradeQuickTip"), _0x1d3b52=document.getElementById("tradeTipIcon"), _0xe4d071=document.getElementById('tradeTipAction'), _0x536a51=document.getElementById("tradeTipActionText"); if(_0x6b4bde) {
        var _0x326537='en'===document.documentElement["lang"]||window.I18N&&'en'===window.I18N["lang"], _0x430b89=_0x397d50.products["length"]>0, _0x19a672=_0x156a4c>0; if(_0x6b4bde.classList["toggle"]('is-low', _0x430b89&&_0x19a672), _0xe4d071.href='trade-section.html?section=inventory', !_0x430b89)return _0x2a5441("tradeTipTitle", _0x326537?"Quick tip":'نصيحة\x20سريعة'), _0x2a5441('tradeTipText', _0x326537?"Start by adding products to your inventory to keep quantities and sales organized.":"ابدأ بإضافة أصنافك إلى المخزن لتتمكن من متابعة الكميات والمبيعات بسهولة."), _0x536a51&&(_0x536a51.textContent=_0x326537?"Add a product":"إضافة صنف"), void(_0x1d3b52&&(_0x1d3b52.src="icons/svg/trade-home-inventory.svg")); if(_0x19a672)return _0x2a5441("tradeTipTitle", _0x326537?"Quick tip":'نصيحة\x20سريعة'), _0x2a5441('tradeTipText', _0x326537?'Review\x20low-stock\x20products\x20regularly\x20so\x20sales\x20are\x20not\x20interrupted\x20unexpectedly.':"راجع الأصناف منخفضة الكمية باستمرار حتى لا تتوقف المبيعات بشكل مفاجئ."), _0x536a51&&(_0x536a51.textContent=_0x326537?"Review inventory":"مراجعة المخزن"), void(_0x1d3b52&&(_0x1d3b52.src="icons/svg/trade-home-alert.svg")); _0x2a5441("tradeTipTitle", _0x326537?"Quick tip":'نصيحة\x20سريعة'), _0x2a5441('tradeTipText', _0x326537?"Your inventory looks healthy. Keep quantities up to date after each purchase or sale.":"مخزونك مستقر حاليًا. واصل تحديث الكميات بعد كل عملية شراء أو بيع."), _0x536a51&&(_0x536a51.textContent=_0x326537?"View inventory":"عرض المخزن"), _0x1d3b52&&(_0x1d3b52.src="icons/svg/trade-home-sparkles.svg");
      }
    }
    (_0x5d4109, _0x528971+_0xea292a);
  }
  window.refreshTradePortalSummary=_0x33c19c, _0x33c19c(), window.addEventListener("pageshow", _0x33c19c), window.addEventListener("diouni:remote-update", _0x33c19c), window.addEventListener("focus", _0x33c19c), window.addEventListener("storage", _0x33c19c), window.addEventListener("debtix:remote-update", _0x33c19c), document.addEventListener("visibilitychange", function() {
    "visible"===document.visibilityState&&_0x33c19c();
  });
}
());
