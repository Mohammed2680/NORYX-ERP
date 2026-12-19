!(function() {
  'use strict'; const _0x12cab8=undefined!==window.Android; if(window.IS_ANDROID_APP=_0x12cab8, !_0x12cab8)return; window.androidSaveFile=function(_0x29fbdf, _0x119b1d, _0x13bd7d) {
    try {
      return!!window.Android["saveFile"]&&JSON.parse(window.Android["saveFile"](_0x29fbdf, _0x119b1d, _0x13bd7d));
    }
    catch(_0x284408) {
      return console.log(_0x284408), false;
    }
  }, window.androidSaveImageToGallery=function(_0xd64d81, _0x450fec) {
    try {
      return!!window.Android["saveImageToGallery"]&&true===JSON.parse(window.Android["saveImageToGallery"](_0xd64d81, _0x450fec)).success;
    }
    catch(_0x4618f3) {
      return console.log(_0x4618f3), false;
    }
  }, window.androidAutoBackup=function() {
    try {
      if(!window.Android||!window.Android["autoBackup"])return false; const _0x3bfc13=window.Sync&&window.Sync["buildSnapshot"]?window.Sync["buildSnapshot"](): {
        'customers':JSON.parse(window.Android['getCustomers']&&window.Android['getCustomers']()||'[]'), 'invoices':JSON.parse(window.Android["getInvoices"]&&window.Android["getInvoices"]()||'[]'), 'settings':window.DB&&DB.getSettings?DB.getSettings(): {
        }, 'exportedAt':new Date().toISOString()
      }; return window.Android["autoBackup"](JSON.stringify(_0x3bfc13)), true;
    }
    catch(_0x153dc8) {
      return console.warn('تعذر\x20إنشاء\x20نسخة\x20احتياطية\x20تلقائية', _0x153dc8), false;
    }
  }, window.androidShareFile=function(_0x887f16, _0x42f942, _0x339298, _0x46c2e7) {
    try {
      if(window.Android["shareFile"])return window.Android["shareFile"](_0x887f16, _0x42f942, _0x339298, _0x46c2e7||''), true;
    }
    catch(_0x2ce58d) {
      console.log(_0x2ce58d);
    }
    return false;
  }, window.androidCopyText=function(_0x215819) {
    try {
      if(window.Android["copyText"])return window.Android["copyText"](_0x215819), true;
    }
    catch(_0x3dfdcb) {
    }
    return false;
  }, window.androidShareText=function(_0xda3c74) {
    try {
      window.Android["shareText"]&&window.Android['shareText'](_0xda3c74);
    }
    catch(_0x35df81) {
    }
  }, window.androidOpenWhatsapp=function(_0x38d352) {
    try {
      window.Android["openWhatsapp"]&&window.Android['openWhatsapp'](_0x38d352);
    }
    catch(_0x4acab3) {
    }
  }, window.androidOpenTelegram=function(_0x394e74) {
    try {
      window.Android["openTelegram"]&&window.Android["openTelegram"](_0x394e74);
    }
    catch(_0x54fb14) {
    }
  }, window.androidSendEmail=function(_0x55eecd, _0x29caad) {
    try {
      window.Android["sendEmail"]&&window.Android["sendEmail"](_0x55eecd, _0x29caad);
    }
    catch(_0x478604) {
    }
  }; const _0x47a2f7=window.print; window.print=function() {
    try {
      window.Android["printPage"]?window.Android["printPage"]():_0x47a2f7();
    }
    catch(_0x5b3ee1) {
      _0x47a2f7();
    }
  }, navigator.clipboard||(navigator.clipboard= {
  }), navigator.clipboard["writeText"]=function(_0x1072ae) {
    try {
      return androidCopyText(_0x1072ae), Promise.resolve();
    }
    catch(_0x3073f5) {
      return Promise.reject(_0x3073f5);
    }
  };
}
());
