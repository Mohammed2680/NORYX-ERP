(Auth.requireAuth(), renderBottomNav('settings'));
const user=Auth.currentUser(), settings=DB.getSettings();
function renderCountryOptions() {
  const _0x1a178b=qs('#countryInput');
  if(!_0x1a178b)return;
  const _0x2822a4=window.DEBTIX_COUNTRIES||[];
  _0x1a178b.innerHTML=_0x2822a4.map(_0x3062e7=>"<option value=\""+escapeHtml(_0x3062e7.code)+'\x22>'+escapeHtml(('en'===window.I18N?.["lang"]?_0x3062e7.nameEn:_0x3062e7.nameAr)||_0x3062e7.code)+'</option>').join(''), _0x1a178b.value=DB.getSettings().countryCode||'YE';
}
function renderCurrencyOptions() {
  const _0x5bba19=window.I18N?.['lang']||'ar';
  qs("#currencyInput").innerHTML=CURRENCIES.map(_0x530f5d=>"<option value=\""+_0x530f5d.code+'\x22>'+escapeHtml('en'===_0x5bba19&&_0x530f5d.nameEn||_0x530f5d.nameAr)+'\x20('+_0x530f5d.code+")</option>").join(''), qs('#currencyInput').value=getCurrencyMeta(DB.getSettings().currency).code;
}
function normalizeThemePreference(_0x412cb7) {
  return "dark"===_0x412cb7||'light'===_0x412cb7||"system"===_0x412cb7?_0x412cb7:'system';
}
function syncAppearanceSelection() {
  const _0x3a08b2=normalizeThemePreference(DB.getSettings().theme);
  document.querySelectorAll("[data-theme-choice]").forEach(_0x14498a=> {
    _0x14498a.checked=_0x14498a.value===_0x3a08b2;
  });
}
function syncLanguageSelection() {
  const _0x47acd0=window.I18N?.["lang"]||'ar';
  document.querySelectorAll("[data-language-choice]").forEach(_0x3c9648=> {
    const _0x494a4e=_0x3c9648.dataset["languageChoice"]===_0x47acd0; _0x3c9648.setAttribute("aria-checked", String(_0x494a4e));
  });
}
function changePasswordFromSettings() {
  location.href="change-password.html";
}
function requestAccountDeletion() {
  location.href="https://debtix.mtaltawaf.com/delete-account";
}
function showDriveProgress(_0x288a8c) {
  const _0xf35b13=qs("#driveProgressRow"), _0x3ce963=qs("#driveProgressText");
  _0xf35b13&&_0x3ce963&&(_0x3ce963.textContent=_0x288a8c, _0xf35b13.classList['remove']("hidden"));
}
function hideDriveProgress() {
  const _0x4476b4=qs("#driveProgressRow");
  _0x4476b4&&_0x4476b4.classList["add"]('hidden');
}
qs("#userEmail").textContent=user?.["email"]||'—', qs("#userShop").textContent=settings.shopName||"نوريكس", qs("#userAvatar").textContent=initialLetter(settings.shopName||user?.["name"]||'؟'), qs("#shopNameInput").value=settings.shopName||'', renderCurrencyOptions(), renderCountryOptions(), document.querySelectorAll("[data-settings-section] .settings-section-trigger").forEach(_0x1d8420=> {
  _0x1d8420.addEventListener("click", ()=> {
    const _0x34f2e5='true'===_0x1d8420.getAttribute("aria-expanded"); _0x1d8420.setAttribute("aria-expanded", String(!_0x34f2e5)); const _0xa863d4=document.getElementById(_0x1d8420.getAttribute("aria-controls")); _0xa863d4&&(_0xa863d4.hidden=_0x34f2e5);
  });
}), window.changePasswordFromSettings=changePasswordFromSettings, window.requestAccountDeletion=requestAccountDeletion, (function() {
  const _0x5f491e=qs("#customizeAppTrigger"), _0x4c6ae9=qs("#customizeAppPanel"); _0x5f491e&&_0x4c6ae9&&_0x5f491e.addEventListener('click', ()=> {
    const _0x3500a4="true"===_0x5f491e.getAttribute('aria-expanded'); _0x5f491e.setAttribute("aria-expanded", String(!_0x3500a4)), _0x4c6ae9.hidden=_0x3500a4;
  }), document.querySelectorAll("[data-theme-choice]").forEach(_0x100969=> {
    _0x100969.addEventListener('change', ()=> {
      _0x100969.checked&&(DB.saveSettings({
        'theme':_0x100969.value
      }), window.Sync&&window.Sync["requestPush"](), applyTheme());
    });
  }), document.querySelectorAll("[data-language-choice]").forEach(_0x301f83=> {
    _0x301f83.addEventListener("click", ()=> {
      const _0x2bf9a6=_0x301f83.dataset["languageChoice"]; 'ar'!==_0x2bf9a6&&'en'!==_0x2bf9a6||(DB.saveSettings({
        'language':_0x2bf9a6
      }), window.I18N?.["setLanguage"]&&window.I18N["setLanguage"](_0x2bf9a6), "function"==typeof renderBottomNav&&renderBottomNav('settings'), renderCurrencyOptions(), syncLanguageSelection());
    });
  }), syncAppearanceSelection(), syncLanguageSelection();
}
()), qs("#shopNameInput").addEventListener("change", _0x2971ee=> {
  DB.saveSettings({
    'shopName':_0x2971ee.target["value"].trim(), 'shopNameUserConfigured':true
  }), window.Sync&&window.Sync["requestPush"](), toast('success', 'تم\x20تحديث\x20اسم\x20النشاط');
}), qs('#currencyInput').addEventListener('change', _0x53918b=> {
  DB.saveSettings({
    'currency':_0x53918b.target["value"]
  }), window.Sync&&window.Sync["requestPush"](), toast("success", "تم تحديث العملة، وستظهر في كل الديون والفواتير والتقارير");
}), qs('#countryInput')?.['addEventListener']("change", _0x118aea=> {
  const _0x56a80d=(window.DEBTIX_COUNTRIES||[]).find(_0x5a68cb=>_0x5a68cb.code===_0x118aea.target["value"]); _0x56a80d&&(DB.saveSettings({
    'countryCode':_0x56a80d.code, 'countryName':_0x56a80d.nameAr, 'currency':_0x56a80d.currencyCode
  }), renderCurrencyOptions(), window.Sync&&window.Sync["requestPush"](), toast("success", "تم تحديث الدولة والعملة الافتراضية"));
});
const DRIVE_BACKUP_FILENAME="noryx-cloud-backup.json";
function backupToGoogleDrive() {
  if(!window.IS_ANDROID_APP||!window.Android||!window.Android["driveBackup"])return void toast("error", "هذه الميزة متاحة داخل تطبيق نوريكس على أندرويد فقط");
  const _0x4fc76c=window.Sync&&window.Sync["buildSnapshot"]?window.Sync["buildSnapshot"](): {
  };
  showDriveProgress("جارٍ تسجيل الدخول بحساب Google..."), window.Android['driveBackup'](JSON.stringify(_0x4fc76c), DRIVE_BACKUP_FILENAME);
}
async function restoreFromGoogleDrive() {
  window.IS_ANDROID_APP&&window.Android&&window.Android["driveListBackups"]?await confirmDialog("استعادة من Google Drive؟", "سيتم استبدال جميع بياناتك الحالية بآخر نسخة محفوظة على Drive.")&&(showDriveProgress("جارٍ البحث عن النسخ المتوفرة..."), window.Android["driveListBackups"](DRIVE_BACKUP_FILENAME)):toast("error", "هذه الميزة متاحة داخل تطبيق نوريكس على أندرويد فقط");
}
function textToBase64DataUrl(_0x348c74, _0x20c89f="application/json") {
  const _0x59dfe1=new TextEncoder().encode(_0x348c74);
  let _0x257678='';
  return _0x59dfe1.forEach(_0x384560=>_0x257678+=String.fromCharCode(_0x384560)), "data:"+_0x20c89f+";base64,"+btoa(_0x257678);
}
function backupData() {
  const filename='noryx-cloud-backup-auto-'+new Date().toISOString().replace(/[:.]/g, '-')+'.json';
  if(window.IS_ANDROID_APP&&window.Android&&typeof Android.saveFullRestoreSnapshot==='function') {
    let result=null;
    try {
      result=JSON.parse(Android.saveFullRestoreSnapshot(filename)||'{}');
    }
    catch(e) {
      result=null;
    } return void(result&&result.success?toast('success', 'تم حفظ النسخة الاحتياطية في مجلد NORYX (داخل التنزيلات)'):toast('error', 'تعذر حفظ النسخة الاحتياطية على الجهاز'));
  } toast('error', 'هذه الميزة متاحة داخل تطبيق نوريكس على أندرويد فقط');
}function readLocalBackupFile(_0x206802) {
  return _0x206802?"function"==typeof _0x206802.text?_0x206802.text():new Promise((_0x160167, _0x1ddc1e)=> {
    const _0x2952dd=new FileReader(); _0x2952dd.onload=()=>_0x160167(String(_0x2952dd.result||'')), _0x2952dd.onerror=()=>_0x1ddc1e(new Error("تعذر قراءة ملف النسخة الاحتياطية")), _0x2952dd.readAsText(_0x206802, "UTF-8");
  }):Promise.reject(new Error("لم يتم اختيار ملف"));
}
async function loadSampleDataAction() {
  await confirmDialog("تحميل بيانات تجريبية؟", "سيتم إضافة عملاء وعمليات تجريبية لتجربة التطبيق. لا تستخدم هذا الخيار في النسخة النهائية المسلَّمة للعميل.")&&([{
    'name':"محمد العامري", 'phone':"777123456", 'amount':25000, 'reason':"بضاعة متنوعة"
  }, {
    'name':'أحمد\x20الحضرمي', 'phone':'733222111', 'amount':12500, 'reason':"مواد بناء"
  }, {
    'name':"سالم قايد", 'phone':"770555444", 'amount':8000, 'reason':"قطع غيار"
  }].forEach(_0x173c0a=> {
    const _0x5a84a4=Android.addCustomerReturnId(_0x173c0a.name, _0x173c0a.phone, '0', '', ''); _0x5a84a4&&'-1'!==_0x5a84a4&&Android.addDebt(_0x5a84a4, String(_0x173c0a.amount), _0x173c0a.reason, todayISO(), '0', '', '', "credit");
  }), window.Sync&&window.Sync["requestPush"](), toast('success', "تم تحميل البيانات التجريبية"), setTimeout(()=>location.reload(), 700));
}
async function prepareForDelivery() {
  await confirmDialog("تهيئة التطبيق للتسليم؟", "سيتم حذف جميع العملاء والفواتير والديون والمدفوعات والسجلات نهائياً، مع الإبقاء على إعدادات النشاط وطرق السداد وهوية الفاتورة كما هي. سيبدأ ترقيم الفواتير من جديد. لا يمكن التراجع عن هذا الإجراء.", "نعم، احذف كل شيء")&&(window.androidAutoBackup&&window.androidAutoBackup(), Android.wipeAllData(), window.Sync&&window.Sync['requestPush'](), toast("success", "تم تهيئة التطبيق بنجاح — جاهز للتسليم بحالة نظيفة"), setTimeout(()=>location.reload(), 900));
}
async function doLogout() {
  await confirmDialog("تسجيل الخروج؟", "سيتم تسجيل خروجك من التطبيق.")&&Auth.logout();
}
function shareCrashReportFromSettings() {
  try {
    if(window.Android&&"function"==typeof window.Android["shareLastCrashReport"])return void window.Android["shareLastCrashReport"]();
  }
  catch(_0xfb7f47) {
  }
  try {
    toast("info", "لا يوجد تقرير تعطل محفوظ أو لا تتوفر المشاركة حالياً");
  }
  catch(_0x2d577e) {
  }
}
window.backupToGoogleDrive=backupToGoogleDrive, window.restoreFromGoogleDrive=restoreFromGoogleDrive, window.onDriveBackupEvent=async function(_0x59207f) {
  let _0x53205d;
  try {
    _0x53205d=JSON.parse(_0x59207f);
  }
  catch(_0x2c4845) {
    return;
  }
  if(_0x53205d.status==='restored') {
    hideDriveProgress();
    toast('success', 'تم استعادة البيانات من Google Drive بنجاح');
    setTimeout(()=>location.reload(), 384);
    return;
  }
  switch(_0x53205d.status) {
    case "signing_in":showDriveProgress('جارٍ\x20تسجيل\x20الدخول\x20بحساب\x20Google...');
    break;
    case "uploading":showDriveProgress("جارٍ رفع النسخة الاحتياطية إلى Google Drive...");
    break;
    case "downloading":showDriveProgress("جارٍ تنزيل النسخة الاحتياطية من Google Drive...");
    break;
    case "success":hideDriveProgress(), toast("success", 'تم\x20رفع\x20النسخة\x20الاحتياطية\x20إلى\x20Google\x20Drive\x20بنجاح');
    break;
    case "listed": {
      hideDriveProgress();
      const _0xfef80a=_0x53205d.files||[];
      if(0===_0xfef80a.length)return void toast("error", "لا توجد نسخة احتياطية محفوظة على Google Drive بعد");
      showDriveProgress("جارٍ تنزيل آخر نسخة احتياطية..."), window.Android["driveRestore"](_0xfef80a[0].id);
      break;
    }
    case "downloaded":try {
      const _0x3dd4d2=JSON.parse(_0x53205d.content);
      window.androidAutoBackup&&window.androidAutoBackup(), await restoreSnapshotLocally(_0x3dd4d2), window.Sync&&window.Sync["requestPush"](), hideDriveProgress(), toast("success", 'تم\x20استعادة\x20البيانات\x20من\x20Google\x20Drive\x20بنجاح'), setTimeout(()=>location.reload(), 900);
    }
    catch(_0x36b9b4) {
      hideDriveProgress(), toast('error', "الملف المستعاد من Drive غير صالح");
    }
    break;
    case'error':hideDriveProgress(), toast("error", _0x53205d.message||"حدث خطأ في الاتصال بـ Google Drive");
  }
}, (function() {
  const _0x9e5603=qs('#notifyDue'), _0x41055e=qs("#notifyLate"); if(!_0x9e5603||!_0x41055e)return; if(!window.IS_ANDROID_APP||!window.Android)return; try {
    const _0x1d0cab="function"==typeof Android.getNotificationPreferences?Android.getNotificationPreferences():'{}', _0x34f885=JSON.parse(_0x1d0cab||'{}'); "boolean"==typeof _0x34f885.notifyDue&&(_0x9e5603.checked=_0x34f885.notifyDue), "boolean"==typeof _0x34f885.notifyLate&&(_0x41055e.checked=_0x34f885.notifyLate);
  }
  catch(_0x4382c9) {
  }
  const _0x56ee48=(_0x4aa30f, _0x293844)=>_0x4aa30f.addEventListener('change', ()=> {
    const _0x1b8e01=_0x4aa30f.checked; let _0x39b652=false; try {
      _0x39b652="function"==typeof Android.setNotificationPreference&&Android.setNotificationPreference(_0x293844, _0x1b8e01);
    }
    catch(_0x20f31d) {
    }
    if(!_0x39b652)return _0x4aa30f.checked=!_0x1b8e01, void toast("error", "تعذر حفظ إعداد الإشعارات"); toast("success", _0x1b8e01?"تم تفعيل التنبيه":'تم\x20إيقاف\x20التنبيه');
  }); _0x56ee48(_0x9e5603, 'notifyDue'), _0x56ee48(_0x41055e, "notifyLate");
}
()), (function() {
  const _0x4d6414=qs("#biometricToggle"); if(_0x4d6414) {
    if(window.IS_ANDROID_APP&&window.Android&&window.Android["isBiometricEnabled"]) {
      try {
        _0x4d6414.checked=!!window.Android['isBiometricEnabled']();
      }
      catch(_0x28f8e1) {
        _0x4d6414.checked=false;
      }
      _0x4d6414.addEventListener("change", _0x24c28e=> {
        const _0xbd25a9=_0x24c28e.target['checked']; try {
          const _0x3e22cc=window.Android["setBiometricEnabled"](_0xbd25a9), _0x528a3f=JSON.parse(_0x3e22cc||'{}'); _0x528a3f.success?toast("success", _0xbd25a9?"تم تفعيل تسجيل الدخول بالبصمة":"تم إيقاف تسجيل الدخول بالبصمة"):(_0x24c28e.target["checked"]=!_0xbd25a9, toast("error", _0x528a3f.message||"تعذر تنفيذ العملية"));
        }
        catch(_0x1b7dcf) {
          _0x24c28e.target["checked"]=!_0xbd25a9, toast("error", 'تعذر\x20تنفيذ\x20العملية');
        }
      });
    }
    else _0x4d6414.closest(".settings-group")?.['remove']();
  }
}
()), window.backupData=backupData, qs('#restoreFile').addEventListener("change", async _0x3c1d0f=> {
  const _0x5db344=_0x3c1d0f.target["files"][0]; if(_0x5db344)try {
    if(!await confirmDialog("استعادة البيانات؟", 'سيتم\x20استبدال\x20جميع\x20بياناتك\x20الحالية\x20بالنسخة\x20المستوردة.'))return; const _0x252cc9=await readLocalBackupFile(_0x5db344), _0x3cb410=JSON.parse(_0x252cc9); if(!_0x3cb410||"object"!=typeof _0x3cb410||Array.isArray(_0x3cb410)||!(Array.isArray(_0x3cb410.customers)||Array.isArray(_0x3cb410.invoices)||Array.isArray(_0x3cb410.txns)))throw new Error("ملف النسخة الاحتياطية غير صالح أو غير متوافق"); if(window.androidAutoBackup&&window.androidAutoBackup(), !await restoreSnapshotLocally(_0x3cb410))throw new Error("تعذر استعادة البيانات على هذا الجهاز"); window.Sync&&window.Sync["requestPush"](); let _0x25233f="تم استعادة البيانات بنجاح"; try {
      window.IS_ANDROID_APP&&window.Android&&window.Android["checkDatabaseIntegrity"]&&false===JSON.parse(window.Android['checkDatabaseIntegrity']()||'{}').integrityOk&&(_0x25233f='تمت\x20الاستعادة،\x20لكن\x20ظهرت\x20مشكلة\x20في\x20سلامة\x20قاعدة\x20البيانات\x20—\x20يُنصح\x20بمراجعة\x20البيانات');
    }
    catch(_0x1c5a49) {
    }
    toast("success", _0x25233f), setTimeout(()=>location.reload(), 900);
  }
  catch(_0x1d2b62) {
    console.warn(_0x1d2b62), toast("error", "ملف غير صالح");
  }
  finally {
    _0x3c1d0f.target["value"]='';
  }
}), window.loadSampleDataAction=loadSampleDataAction, window.prepareForDelivery=prepareForDelivery, window.doLogout=doLogout;
