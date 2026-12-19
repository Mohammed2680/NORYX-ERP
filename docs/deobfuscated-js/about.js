(Auth.requireAuth(), (function() {
  try {
    if(window.IS_ANDROID_APP&&window.Android&&window.Android["getAppVersion"]) {
      const _0x3c6a04=window.Android["getAppVersion"]()||'1.2.2'; qs("#aboutVersion").textContent=t("about.version")+'\x20'+_0x3c6a04;
    }
    else qs("#aboutVersion").textContent=t("about.version")+" 1.2.2";
  }
  catch(_0x471772) {
    qs('#aboutVersion').textContent=t("about.version")+" 1.2.2";
  }
}
()), (function() {
  const _0x5f2dfb=new Date().getFullYear(), _0x31c51d=qs("#aboutCopyright"); _0x31c51d&&(_0x31c51d.textContent='©\x20'+_0x5f2dfb+'\x20'+t("about.rightsReserved"));
}
()), qs('#btnPrivacy')?.["addEventListener"]("click", ()=> {
  try {
    window.IS_ANDROID_APP&&window.Android&&window.Android["openPrivacyPolicy"]?window.Android["openPrivacyPolicy"]():window.open("https://debtix.mtaltawaf.com/privacy", "_blank");
  }
  catch(_0x3d3ad6) {
    console.error("Privacy Policy error:", _0x3d3ad6);
  }
}), qs("#btnContact")?.["addEventListener"]("click", ()=> {
  try {
    window.IS_ANDROID_APP&&window.Android&&window.Android["openContact"]?window.Android['openContact']():window.open('https://debtix.mtaltawaf.com/contact', '_blank');
  }
  catch(_0x1ae06f) {
    console.error('Contact\x20error:', _0x1ae06f);
  }
}), qs("#btnRate")?.["addEventListener"]("click", ()=> {
  try {
    window.IS_ANDROID_APP&&window.Android&&window.Android['rateApp']?window.Android['rateApp']():toast("info", t('about.androidOnly'));
  }
  catch(_0x1575b6) {
    toast('error', t("about.cannotOpenStore"));
  }
}), qs("#btnShare")?.["addEventListener"]("click", ()=> {
  const _0x5606b8=window.I18N&&'en'===window.I18N["lang"]?'Try\x20Noryx,\x20the\x20easy\x20way\x20to\x20manage\x20your\x20customers’\x20debts\x20and\x20invoices.\x0aDownload\x20the\x20Noryx\x20app\x20from\x20the\x20Google\x20Play\x20Store:\x0ahttps://debtix.mtaltawaf.com/app':"جرّب تطبيق نوريكس لإدارة ديون عملائك وفواتيرك بسهولة\nقم بتحميل تطبيق نوريكس Noryx من متجر جوجل بلاي\nhttps://debtix.mtaltawaf.com/app"; try {
    window.IS_ANDROID_APP&&window.Android&&window.Android["shareText"]?window.Android["shareText"](_0x5606b8):navigator.share?navigator.share({
      'text':_0x5606b8
    }):toast("info", t("about.androidOnly"));
  }
  catch(_0x2ff177) {
    toast("error", t("about.cannotShare"));
  }
}));
