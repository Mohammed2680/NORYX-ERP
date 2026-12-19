!(function() {
  'use strict'; function _0x636e38() {
    var _0x145eed=document.getElementById("dailyUsageReminderRow"), _0x1ebead=document.getElementById("dailyUsageReminderLabel"); if(_0x145eed&&_0x1ebead) {
      var _0x241ac9='en'==('en'===(document.documentElement["lang"]||'ar').toLowerCase()?'en':'ar'); try {
        window.Android["setDailyUsageReminderLanguage"](_0x241ac9?'en':'ar');
      }
      catch(_0x1e70de) {
      }
      _0x1ebead.textContent=_0x241ac9?"Daily usage reminder":"تذكير الاستخدام اليومي", _0x145eed.setAttribute("aria-label", _0x241ac9?'Daily\x20usage\x20reminder\x20at\x208:00\x20PM':"تذكير الاستخدام اليومي الساعة 8:00 مساءً");
    }
  }
  function _0x25122d() {
    var _0x1859af=document.getElementById("dailyUsageReminderToggle"); if(_0x1859af) {
      _0x636e38(); try {
        var _0x36e48f=window.Android["getDailyUsageReminderPreferences"](), _0x2775ec=JSON.parse(_0x36e48f||'{}'); _0x1859af.checked=true===_0x2775ec.enabled;
      }
      catch(_0x15035e) {
        _0x1859af.checked=false;
      }
      _0x1859af.addEventListener('change', function() {
        var _0x3a0188=!!_0x1859af.checked, _0x17aa68=false; try {
          _0x17aa68=!!window.Android["setDailyUsageReminderEnabled"](_0x3a0188);
        }
        catch(_0x272188) {
        }
        _0x17aa68||(_0x1859af.checked=!_0x3a0188);
      }), window.addEventListener("debtix:language-changed", _0x636e38);
    }
  }
  window.IS_ANDROID_APP&&window.Android&&("loading"===document.readyState?document.addEventListener("DOMContentLoaded", _0x25122d, {
    'once':true
  }):_0x25122d());
}
());
