((()=> {
  'use strict'; const _0x254f0e=new WeakSet(); window.NoryxCurrencyCarouselGesture=Object.freeze({
    'bind':function(_0x4f6eea, _0x3e2750) {
      if(!_0x4f6eea||_0x254f0e.has(_0x4f6eea)||!_0x3e2750||'function'!=typeof _0x3e2750.onStep)return false; const _0x5577a6="function"==typeof _0x3e2750.getCount?_0x3e2750.getCount:()=>0, _0x35ee1c=true===_0x3e2750.cycleOnTap; let _0x11a6fd=null, _0x194a6d=null; const _0x47df71=_0x1495a6=>Boolean(_0x1495a6?.["closest"]?.('button,\x20a,\x20input,\x20select,\x20textarea,\x20summary,\x20[contenteditable=\x27true\x27]')), _0x3dd515=()=> {
        const _0xeff4eb=Number(_0x5577a6()); return Number.isFinite(_0xeff4eb)?Math.max(0, Math.floor(_0xeff4eb)):0;
      }, _0x5e2b79=(_0x51625f, _0x1156be)=> {
        _0x3dd515()<2||(Math.abs(_0x51625f)>=34&&Math.abs(_0x51625f)>=1*Math.abs(_0x1156be)?_0x3e2750.onStep(_0x51625f<0?1:-1):_0x35ee1c&&Math.abs(_0x51625f)<10&&Math.abs(_0x1156be)<10&&_0x3e2750.onStep(1));
      }; _0x4f6eea.addEventListener("touchstart", _0x21cae2=> {
        if(_0x47df71(_0x21cae2.target))return void(_0x194a6d=null); const _0x20c2fe=_0x21cae2.touches; _0x194a6d=_0x20c2fe&&1===_0x20c2fe.length? {
          'x':_0x20c2fe[0].clientX, 'y':_0x20c2fe[0].clientY
        }
        :null;
      }, {
        'passive':true
      }), _0x4f6eea.addEventListener("touchend", _0x2f940d=> {
        if(!_0x194a6d)return; const _0x8dcf0a=_0x194a6d; _0x194a6d=null; const _0x25cf9b=_0x2f940d.changedTouches&&_0x2f940d.changedTouches[0]; _0x25cf9b&&_0x5e2b79(_0x25cf9b.clientX-_0x8dcf0a.x, _0x25cf9b.clientY-_0x8dcf0a.y);
      }, {
        'passive':true
      }), _0x4f6eea.addEventListener('touchcancel', ()=> {
        _0x194a6d=null;
      }, {
        'passive':true
      }), _0x4f6eea.addEventListener("pointerdown", _0x5a60f9=> {
        if("touch"!==_0x5a60f9.pointerType&&false!==_0x5a60f9.isPrimary&&!_0x47df71(_0x5a60f9.target)&&("mouse"!==_0x5a60f9.pointerType||0===_0x5a60f9.button)&&(_0x11a6fd= {
          'x':_0x5a60f9.clientX, 'y':_0x5a60f9.clientY, 'pointerId':_0x5a60f9.pointerId
        }, null!=_0x5a60f9.pointerId&&"function"==typeof _0x4f6eea.setPointerCapture))try {
          _0x4f6eea.setPointerCapture(_0x5a60f9.pointerId);
        }
        catch(_0x54ff47) {
        }
      }), _0x4f6eea.addEventListener("pointerup", _0x4ddbc5=> {
        if(!_0x11a6fd||null!=_0x11a6fd.pointerId&&_0x4ddbc5.pointerId!==_0x11a6fd.pointerId)return; const _0xcd573f=_0x11a6fd; _0x11a6fd=null, _0x5e2b79(_0x4ddbc5.clientX-_0xcd573f.x, _0x4ddbc5.clientY-_0xcd573f.y);
      }); const _0x32fe23=_0x40b923=> {
        _0x40b923&&_0x11a6fd&&null!=_0x40b923.pointerId&&_0x40b923.pointerId!==_0x11a6fd.pointerId||(_0x11a6fd=null);
      }; return _0x4f6eea.addEventListener('pointercancel', _0x32fe23), _0x4f6eea.addEventListener('lostpointercapture', _0x32fe23), _0x4f6eea.addEventListener('keydown', _0xf0c112=> {
        "ArrowLeft"!==_0xf0c112.key&&"ArrowRight"!==_0xf0c112.key||_0x3dd515()<2||(_0xf0c112.preventDefault(), _0x3e2750.onStep("ArrowLeft"===_0xf0c112.key?1:-1));
      }), _0x254f0e.add(_0x4f6eea), true;
    }
  });
})());
