!(function() {
  'use strict'; if(window.IS_ANDROID_APP&&!window.__DEBTIX_ANDROID_NAVIGATION_INITIALIZED) {
    window.__DEBTIX_ANDROID_NAVIGATION_INITIALIZED=true; var _0x1a338d="debtix-android-navigation-style", _0x347daa="debtix:scroll:"+location.pathname, _0x4dbdb4=null, _0x45ffdb=false, _0x2c47a7=false; !(function() {
      if(document.head&&!document.getElementById(_0x1a338d)) {
        var _0x2957e6=document.createElement("style"); _0x2957e6.id=_0x1a338d, _0x2957e6.textContent=[":root { --debtix-safe-bottom: env(safe-area-inset-bottom, 0px); }", ".bottom-nav, [data-bottom-nav], #bottomNav { position: fixed !important; left: 0 !important; right: 0 !important; bottom: 0 !important; z-index: 30 !important; transform: none !important; transition: none !important; animation: none !important; will-change: auto !important; }", ".bottom-nav .bn-item { transition: none !important; animation: none !important; }", 'html,\x20body\x20{\x20overscroll-behavior-x:\x20none;\x20}'].join('\x0a'), document.head["appendChild"](_0x2957e6);
      }
    }
    ()), 'loading'===document.readyState?document.addEventListener("DOMContentLoaded", _0x23a071, {
      'once':true
    }):_0x23a071();
  }
  function _0x5b9ffb() {
    return document.querySelector('.bottom-nav,\x20[data-bottom-nav],\x20#bottomNav');
  }
  function _0x2313c4() {
    var _0x40619e=_0x5b9ffb(); if(_0x40619e) {
      var _0x5804c2=location.pathname["split"]('/').pop()||'index.html', _0x51ae29='trade-section.html'===_0x5804c2?'trade.html':_0x5804c2; _0x40619e.querySelectorAll("[data-nav-key], .bottom-nav a, .bottom-nav button").forEach(function(_0x574985) {
        var _0x3840e7=_0x574985.getAttribute("href")||'', _0x382f63=_0x3840e7&&_0x3840e7.split('?')[0].split('/').pop()===_0x51ae29; _0x574985.classList['toggle']("active", _0x382f63), _0x382f63?_0x574985.setAttribute("aria-current", 'page'):_0x574985.removeAttribute('aria-current');
      });
    }
  }
  function _0x103daf() {
    clearTimeout(_0x4dbdb4), _0x4dbdb4=setTimeout(function() {
      try {
        sessionStorage.setItem(_0x347daa, JSON.stringify({
          'y':window.scrollY||0
        }));
      }
      catch(_0x55d796) {
      }
    }, 120);
  }
  function _0x153c82() {
    try {
      var _0x84b9ad=JSON.parse(sessionStorage.getItem(_0x347daa)||'{}'); _0x84b9ad&&Number.isFinite(_0x84b9ad.y)&&_0x84b9ad.y>0&&requestAnimationFrame(function() {
        window.scrollTo(0, _0x84b9ad.y);
      });
    }
    catch(_0x367a13) {
    }
  }
  function _0x553f6f() {
    if(window.visualViewport) {
      var _0x34e1ba=window.visualViewport, _0x33f907=Math.max(0, window.innerHeight-_0x34e1ba.height-_0x34e1ba.offsetTop)>120; _0x33f907!==_0x2c47a7&&(_0x2c47a7=_0x33f907, document.body["classList"].toggle("debtix-keyboard-visible", _0x33f907));
    }
  }
  function _0x343cac(_0x1855cf) {
    var _0x45fb31=_0x5b9ffb(); return _0x45fb31?!(_0x1855cf.target!==_0x45fb31&&!_0x45fb31.contains(_0x1855cf.target))||Array.prototype["some"].call(_0x1855cf.addedNodes||[], function(_0x4bbcb1) {
      return _0x4bbcb1===_0x45fb31||1===_0x4bbcb1.nodeType&&(_0x4bbcb1.contains(_0x45fb31)||_0x4bbcb1.querySelector(".bottom-nav, [data-bottom-nav], #bottomNav"));
    }):_0x1855cf.addedNodes&&_0x1855cf.addedNodes["length"]>0;
  }
  function _0x23a071() {
    _0x2313c4(), _0x153c82(), window.addEventListener("scroll", _0x103daf, {
      'passive':true
    }), window.addEventListener("pageshow", function() {
      _0x2313c4(), _0x153c82();
    }), window.addEventListener("pagehide", _0x103daf), window.visualViewport&&(window.visualViewport["addEventListener"]("resize", _0x553f6f, {
      'passive':true
    }), window.visualViewport["addEventListener"]('scroll', _0x553f6f, {
      'passive':true
    }), _0x553f6f()); var _0x19a957=new MutationObserver(function(_0x4242ea) {
      _0x4242ea.some(_0x343cac)&&(_0x45ffdb||(_0x45ffdb=true, requestAnimationFrame(function() {
        _0x45ffdb=false, _0x2313c4();
      })));
    }); document.body&&_0x19a957.observe(document.body, {
      'childList':true, 'subtree':true
    });
  }
}
());
