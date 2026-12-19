((()=> {
  'use strict'; const _0x37cd0d=_0x4e672e=>!!_0x4e672e&&!_0x4e672e.deletedAt, _0x28d7b7=_0x1888a3=>String(_0x1888a3??''), _0x1a2c8e=_0x414283=>String(_0x414283??'').trim()||"وحدة", _0x339b6f=_0x55e9d8=> {
    const _0x269228=String(_0x55e9d8??'0').replace(/[٠-٩]/g, _0x3ef270=>String("٠١٢٣٤٥٦٧٨٩"["indexOf"](_0x3ef270))).replace(/[۰-۹]/g, _0x1e6b44=>String("۰۱۲۳۴۵۶۷۸۹"["indexOf"](_0x1e6b44))).replace(/٫/g, '.').replace(/[٬,]/g, '').trim(), _0x1545da=Number(_0x269228); return Number.isFinite(_0x1545da)?_0x1545da:0;
  }, _0x26888b=_0x254beb=> {
    const _0x1032a0=_0x339b6f(_0x254beb); return Number.isFinite(_0x1032a0)&&_0x1032a0>0?_0x1032a0:0;
  }, _0x17ae78=_0x515d36=>(Array.isArray(_0x515d36)?_0x515d36:[]).filter(_0x37cd0d); function _0x18389f(_0x27ca9c, _0x87426a) {
    const _0x411b73=new Map(), _0x4f4b61=_0x28d7b7(_0x27ca9c?.['id']); for(const _0x777e39 of _0x17ae78(_0x87426a)) {
      if(_0x28d7b7(_0x777e39.productId)!==_0x4f4b61)continue; const _0x464d30=_0x26888b(_0x777e39.qty), _0x4d24ce='in'===_0x777e39.type?'in':"out"===_0x777e39.type?"out":null; if(!_0x4d24ce||!_0x464d30)continue; const _0x3e2ac4=_0x1a2c8e(_0x777e39.unit||_0x27ca9c?.['unit']), _0x364569=_0x411b73["get"](_0x3e2ac4)|| {
        'unit':_0x3e2ac4, 'inbound':0, 'outbound':0, 'net':0, 'balance':0, 'movementCount':0
      }; 'in'===_0x4d24ce?(_0x364569.inbound+=_0x464d30, _0x364569.balance+=_0x464d30):(_0x364569.outbound+=_0x464d30, _0x364569.balance-=_0x464d30), _0x364569.net=_0x364569.inbound-_0x364569.outbound, _0x364569.movementCount+=1, _0x411b73["set"](_0x3e2ac4, _0x364569);
    }
    return[..._0x411b73.values()].sort((_0x38f57b, _0x81c724)=>_0x38f57b.unit["localeCompare"](_0x81c724.unit));
  }
  const _0x54af54= {
    'numberOf':_0x339b6f, 'positiveQuantity':_0x26888b, 'unitOf':_0x1a2c8e, 'summarizeMovements':_0x18389f, 'aggregateByUnit':function(_0x4699cf, _0x2bfbbf) {
      const _0xc4fb9b=new Map(_0x17ae78(_0x2bfbbf).map(_0x192a68=>[_0x28d7b7(_0x192a68.id), _0x192a68])), _0x172b81=new Map(); for(const _0x4f41bc of _0x17ae78(_0x4699cf)) {
        const _0xacfba0=_0x26888b(_0x4f41bc.qty), _0x1ee9f5='in'===_0x4f41bc.type?'in':"out"===_0x4f41bc.type?"out":null; if(!_0x1ee9f5||!_0xacfba0)continue; const _0x2be431=_0xc4fb9b["get"](_0x28d7b7(_0x4f41bc.productId)), _0xa21968=_0x1a2c8e(_0x4f41bc.unit||_0x2be431?.["unit"]), _0x46b2c1=_0x172b81["get"](_0xa21968)|| {
          'unit':_0xa21968, 'inbound':0, 'outbound':0, 'net':0, 'movementCount':0
        }; 'in'===_0x1ee9f5?_0x46b2c1.inbound+=_0xacfba0:_0x46b2c1.outbound+=_0xacfba0, _0x46b2c1.net=_0x46b2c1.inbound-_0x46b2c1.outbound, _0x46b2c1.movementCount+=1, _0x172b81['set'](_0xa21968, _0x46b2c1);
      }
      return[..._0x172b81.values()].sort((_0x203935, _0x22fd80)=>_0x203935.unit["localeCompare"](_0x22fd80.unit));
    }, 'summarizeProduct':function({
      product:_0x5bb601, movements:movements=[], purchases:purchases=[], invoices:invoices=[], sales:sales=[], returns:returns=[]
    }) {
      const _0x3ff754=_0x18389f(_0x5bb601, movements), _0x5a22be=_0x1a2c8e(_0x5bb601?.['unit']), _0x579e13=_0x3ff754.find(_0x549b78=>_0x549b78.unit===_0x5a22be)|| {
        'unit':_0x5a22be, 'inbound':0, 'outbound':0, 'net':0, 'balance':0, 'movementCount':0
      }, _0x85e2f3=_0x17ae78(movements).filter(_0x1e8a6b=>_0x28d7b7(_0x1e8a6b.productId)===_0x28d7b7(_0x5bb601?.['id'])).sort((_0x3006b0, _0x5a423c)=>String(_0x5a423c.date||'').localeCompare(String(_0x3006b0.date||''))||_0x339b6f(_0x5a423c.createdAt)-_0x339b6f(_0x3006b0.createdAt)), _0x355b03=_0x85e2f3.find(_0x2ee98b=>'in'===_0x2ee98b.type&&_0x26888b(_0x2ee98b.qty))?.['date']||'', _0x2c1c40=function(_0x23aeba, _0x1f87b6, _0x5af265, _0x1663ff) {
        const _0x4ec2e9=_0x28d7b7(_0x23aeba?.['id']), _0x44060f=[..._0x17ae78(_0x1f87b6).map(_0x5e05b0=>({
          ..._0x5e05b0, 'inventorySourceType':'purchases'
        })), ..._0x17ae78(_0x5af265).filter(_0x54904a=>"supplier"===_0x54904a.type||!_0x54904a.type).map(_0x236282=>({
          ..._0x236282, 'inventorySourceType':"invoices"
        }))].filter(_0xced4a8=>_0x28d7b7(_0xced4a8.productId)===_0x4ec2e9&&_0x26888b(_0xced4a8.qty)), _0x37831e=new Map(); for(const _0x31250b of _0x17ae78(_0x1663ff)) {
          if('purchase'!==_0x31250b.returnKind||_0x28d7b7(_0x31250b.productId)!==_0x4ec2e9)continue; const _0x1e7e12='invoices'===_0x31250b.originalSourceType?"invoices":'purchases', _0x543f9b=_0x44060f.find(_0x4b9e9e=>_0x4b9e9e.inventorySourceType===_0x1e7e12&&_0x28d7b7(_0x4b9e9e.id)===_0x28d7b7(_0x31250b.originalId))||_0x44060f.find(_0x114de0=>_0x28d7b7(_0x114de0.id)===_0x28d7b7(_0x31250b.originalId)); if(!_0x543f9b)continue; const _0x499fcb=_0x543f9b.inventorySourceType+':'+_0x28d7b7(_0x543f9b.id); _0x37831e["set"](_0x499fcb, (_0x37831e["get"](_0x499fcb)||0)+_0x26888b(_0x31250b.qty));
        }
        const _0x363388=new Map(); let _0x295ee0=false; for(const _0x3cf259 of _0x44060f) {
          const _0x1e27ce=_0x26888b(_0x3cf259.qty), _0x248ee8=Number.isFinite(Number(_0x3cf259.unitCost))&&''!==_0x3cf259.unitCost?_0x339b6f(_0x3cf259.unitCost):_0x1e27ce>0?_0x339b6f(_0x3cf259.total)/_0x1e27ce:0; if(!Number.isFinite(_0x248ee8)||_0x248ee8<0) {
            _0x295ee0=true; continue;
          }
          const _0x2072fe=_0x3cf259.inventorySourceType+':'+_0x28d7b7(_0x3cf259.id), _0x2552ca=_0x37831e["get"](_0x2072fe)||0, _0x5caded=Math.min(_0x2552ca, _0x1e27ce); _0x5caded<_0x2552ca&&(_0x295ee0=true); const _0x56727a=Math.max(0, _0x1e27ce-_0x5caded), _0x56a15e=String(_0x3cf259.currencyCode||'UNSPECIFIED'), _0x42ec9e=_0x363388["get"](_0x56a15e)|| {
            'currencyCode':_0x56a15e, 'quantity':0, 'costTotal':0, 'sourceCount':0
          }; _0x42ec9e.quantity+=_0x56727a, _0x42ec9e.costTotal+=_0x56727a*_0x248ee8, _0x42ec9e.sourceCount+=1, _0x363388["set"](_0x56a15e, _0x42ec9e);
        }
        const _0x1a7070=[..._0x363388.values()].filter(_0x243e91=>_0x243e91.quantity>0).map(_0x2f5b53=>({
          ..._0x2f5b53, 'cost':_0x2f5b53.quantity>0?_0x2f5b53.costTotal/_0x2f5b53.quantity:null
        })), _0x377f9a=1===_0x1a7070.length?_0x1a7070[0]:null; return {
          'cost':_0x377f9a&&!_0x295ee0?_0x377f9a.cost:null, 'currencyCode':_0x377f9a?.['currencyCode']||'', 'quantity':_0x377f9a?_0x377f9a.quantity:_0x1a7070.reduce((_0x4e9ddb, _0x162088)=>_0x4e9ddb+_0x162088.quantity, 0), 'incomplete':_0x295ee0||_0x1a7070.length>1, 'byCurrency':_0x1a7070
        };
      }
      (_0x5bb601, purchases, invoices, returns), _0x3d2c2e=function(_0x284cee, _0x52f791, _0x50f29e) {
        const _0x5a41eb=_0x28d7b7(_0x284cee?.['id']), _0x196e98="undefined"!=typeof window?window.NoryxSalesModel:null, _0x42cd4c=[]; for(const _0x5f57eb of _0x17ae78(_0x52f791)) {
          const _0x583337=_0x196e98?.["itemsForSale"]?_0x196e98.itemsForSale(_0x5f57eb):_0x28d7b7(_0x5f57eb.productId)?[{
            'itemId':"legacy:"+_0x28d7b7(_0x5f57eb.id)+':0', 'productId':_0x28d7b7(_0x5f57eb.productId), 'qty':_0x339b6f(_0x5f57eb.qty), 'total':_0x339b6f(_0x5f57eb.total), 'cost':_0x339b6f(_0x5f57eb.cost), 'costUnit':_0x339b6f(_0x5f57eb.qty)>0?_0x339b6f(_0x5f57eb.cost)/_0x339b6f(_0x5f57eb.qty):0
          }]:[]; for(const _0x11825b of _0x583337) {
            if(_0x28d7b7(_0x11825b.productId)!==_0x5a41eb||!_0x26888b(_0x11825b.qty))continue; const _0x33a1b9=Array.isArray(_0x5f57eb.items)?_0x5f57eb.items['find']((_0x4594fd, _0x4c3ea3)=>_0x28d7b7(_0x4594fd?.["itemId"]||_0x4594fd?.['lineId']||_0x4594fd?.['id']||'legacy:'+_0x28d7b7(_0x5f57eb.id)+':'+_0x4c3ea3)===_0x28d7b7(_0x11825b.itemId)):null, _0x85890=_0x33a1b9?null!=_0x33a1b9.cost&&Number.isFinite(Number(_0x33a1b9.cost))||null!=_0x33a1b9.costUnit&&Number.isFinite(Number(_0x33a1b9.costUnit)):null!=_0x5f57eb.cost&&Number.isFinite(Number(_0x5f57eb.cost)); _0x42cd4c.push({
              'sale':_0x5f57eb, 'item':_0x11825b, 'key':_0x28d7b7(_0x5f57eb.id)+'\x00'+_0x28d7b7(_0x11825b.itemId), 'currencyCode':String(_0x5f57eb.currencyCode||"UNSPECIFIED"), 'qty':_0x26888b(_0x11825b.qty), 'revenue':_0x339b6f(_0x11825b.total), 'cost':_0x339b6f(_0x11825b.cost), 'costUnit':_0x339b6f(_0x11825b.costUnit), 'costValid':_0x85890
            });
          }
        }
        const _0x5d702a=new Map(_0x42cd4c.map(_0x58ecc2=>[_0x58ecc2.key, _0x58ecc2])), _0xcf65d8=new Map(); for(const _0x3a242c of _0x42cd4c) {
          const _0x61a34f=_0xcf65d8["get"](_0x3a242c.currencyCode)|| {
            'currencyCode':_0x3a242c.currencyCode, 'revenue':0, 'cost':0, 'profit':0, 'incomplete':false
          }; _0x61a34f.revenue+=_0x3a242c.revenue, _0x3a242c.costValid?_0x61a34f.cost+=_0x3a242c.cost:_0x61a34f.incomplete=true, _0xcf65d8["set"](_0x3a242c.currencyCode, _0x61a34f);
        }
        const _0x38ac20=new Map(); for(const _0x5bc7a2 of _0x17ae78(_0x50f29e)) {
          if("sale"!==_0x5bc7a2.returnKind||_0x28d7b7(_0x5bc7a2.productId)!==_0x5a41eb)continue; const _0x39f4ea=_0x28d7b7(_0x5bc7a2.originalId), _0x519062=_0x42cd4c.filter(_0x31befd=>_0x28d7b7(_0x31befd.sale['id'])===_0x39f4ea); let _0x56fa73=_0x5bc7a2.originalItemId?_0x5d702a["get"](_0x39f4ea+'\x00'+_0x28d7b7(_0x5bc7a2.originalItemId)):1===_0x519062.length?_0x519062[0]:null; if(!_0x56fa73) {
            const _0x470b0f=_0xcf65d8["get"](String(_0x5bc7a2.currencyCode||"UNSPECIFIED")); _0x470b0f&&(_0x470b0f.incomplete=true); continue;
          }
          const _0x17ecdb=_0x38ac20['get'](_0x56fa73.key)||0, _0x40aeeb=_0x26888b(_0x5bc7a2.qty), _0x593117=Math.min(_0x40aeeb, Math.max(0, _0x56fa73.qty-_0x17ecdb)); if(_0x593117<_0x40aeeb) {
            const _0x53b52c=_0xcf65d8["get"](_0x56fa73.currencyCode); _0x53b52c&&(_0x53b52c.incomplete=true);
          }
          _0x38ac20["set"](_0x56fa73.key, _0x17ecdb+_0x593117); const _0xb6d1a3=_0x40aeeb>0?_0x593117/_0x40aeeb:0, _0x4234b3=_0xcf65d8["get"](_0x56fa73.currencyCode); _0x4234b3&&(_0x4234b3.revenue-=_0x339b6f(_0x5bc7a2.amount)*_0xb6d1a3, _0x56fa73.costValid?_0x4234b3.cost-=_0x56fa73.costUnit*_0x593117:_0x4234b3.incomplete=true);
        }
        const _0x49e506=[..._0xcf65d8.values()].map(_0x3a85eb=>({
          ..._0x3a85eb, 'profit':_0x3a85eb.revenue-_0x3a85eb.cost
        })), _0x3cff55=1===_0x49e506.length?_0x49e506[0]:null, _0x3701ba=_0x49e506.some(_0x1a479c=>_0x1a479c.incomplete)||_0x49e506.length>1; return {
          'profit':_0x3cff55&&!_0x3cff55.incomplete?_0x3cff55.profit:null, 'revenue':_0x3cff55?_0x3cff55.revenue:null, 'cost':_0x3cff55?_0x3cff55.cost:null, 'incomplete':_0x3701ba, 'byCurrency':_0x49e506
        };
      }
      (_0x5bb601, sales, returns), _0x314670=_0x339b6f(_0x5bb601?.['sellPrice']), _0x1470af=null==_0x2c1c40.cost?null:_0x579e13.balance*(_0x314670-_0x2c1c40.cost); return {
        'primaryUnit':_0x5a22be, 'currentStock':_0x579e13.balance, 'inbound':_0x579e13.inbound, 'outbound':_0x579e13.outbound, 'net':_0x579e13.net, 'movementCount':_0x579e13.movementCount, 'byUnit':_0x3ff754, 'history':_0x85e2f3, 'lastReceipt':_0x355b03, 'averageCost':_0x2c1c40, 'realizedProfit':_0x3d2c2e, 'expectedProfit':_0x1470af, 'invalidUnitCount':_0x3ff754.filter(_0x1964f2=>_0x1964f2.unit!==_0x5a22be&&(_0x1964f2.inbound||_0x1964f2.outbound)).length
      };
    }
  }; ("undefined"!=typeof window?window:globalThis).DebtixInventoryLedger=_0x54af54;
})());
