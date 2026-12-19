!(function() {
  try {
    var _0x5704a3=null; try {
      window.Android&&"function"==typeof window.Android["getAppSettings"]&&(_0x5704a3=JSON.parse(window.Android['getAppSettings']()||'{}'));
    }
    catch(_0x558f4b) {
    }
    if(!_0x5704a3) {
      var _0x2f2527=localStorage.getItem("aman_settings"); _0x5704a3=_0x2f2527?JSON.parse(_0x2f2527):null;
    }
    var _0x186872=_0x5704a3&&_0x5704a3.theme?_0x5704a3.theme:"system", _0x25a1b2=false; try {
      window.Android&&"function"==typeof window.Android["getSystemTheme"]?_0x25a1b2="dark"===window.Android["getSystemTheme"]():window.matchMedia&&(_0x25a1b2=window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    catch(_0x28e4fb) {
    }
    var _0x5a7fe3="dark"===_0x186872?'dark':"light"===_0x186872?"light":_0x25a1b2?"dark":'light'; document.documentElement["setAttribute"]('data-theme', _0x5a7fe3), document.documentElement["classList"].add("theme-bootstrapped"), document.documentElement["style"].colorScheme=_0x5a7fe3;
  }
  catch(_0x26aa71) {
    document.documentElement["setAttribute"]("data-theme", 'light'), document.documentElement["style"].colorScheme="light";
  }
}
());
