Auth.requireAuth();
const enabledInput=qs("#printingEnabledInput"), paperSizeInput=qs("#paperSizeInput"), copiesInput=qs("#copiesInput"), connectionInput=qs("#printerConnectionInput"), legacyPrintSettings=DB.getSettings().printSettings|| {
};
function readRawLocalPrinterSettings() {
  try {
    const _0x5dd486=window.Android&&'function'==typeof window.Android["getLocalPrinterSettings"]?window.Android["getLocalPrinterSettings"]():localStorage.getItem("noryx_printer_local.v1");
    return JSON.parse(_0x5dd486||'{}');
  }
  catch(_0x3cde32) {
    return {
    };
  }
}
function normalizePaperSize(_0x4fedf1) {
  const _0x4ed69f=String(_0x4fedf1||'').toLowerCase();
  return['58', '80', 'a4'].includes(_0x4ed69f)?_0x4ed69f:'80';
}
function normalizeConnection(_0x13643a) {
  return["bluetooth", "wifi", "usb"].includes(_0x13643a)?_0x13643a:"bluetooth";
}
function currentValues() {
  const _0x1cf73a=NoryxPrint.readSettings(), _0x99e86=readRawLocalPrinterSettings(), _0x4fc9b4=String(legacyPrintSettings.defaultPaperSize||'80').toLowerCase(), _0x24b35c=_0x99e86.paperSize||(Number(_0x99e86.paperHeightMm)>=297?'a4':Number(_0x99e86.paperWidthMm)>=80?'80':null!=_0x99e86.paperWidthMm?'58':'');
  return {
    ..._0x1cf73a, 'enabled':'boolean'==typeof _0x99e86.enabled?_0x99e86.enabled:true===_0x1cf73a.enabled, 'connectionType':normalizeConnection(_0x99e86.connectionType||_0x1cf73a.connectionType), 'paperSize':normalizePaperSize(_0x24b35c||_0x4fc9b4||_0x1cf73a.paperSize), 'copies':Math.min(5, Math.max(1, Number(_0x99e86.copies??legacyPrintSettings.copies??_0x1cf73a.copies)||1))
  };
}
const initial=currentValues();
function savePreferences(_0x13868e=false) {
  const _0x13900b=NoryxPrint.readSettings(), _0x37b6dd=enabledInput.checked, _0x5cdce5= {
    ..._0x13900b, 'enabled':_0x37b6dd, 'mode':_0x37b6dd?'direct':"preview", 'connectionType':normalizeConnection(connectionInput.value), 'paperSize':normalizePaperSize(paperSizeInput.value), 'copies':Math.min(5, Math.max(1, Number(copiesInput.value)||1))
  };
  copiesInput.value=_0x5cdce5.copies;
  const _0x2a79fa=NoryxPrint.saveSettings(_0x5cdce5);
  return _0x2a79fa&&_0x13868e&&_0x37b6dd&&NoryxPrint.discoverSelectedTransport(true), _0x2a79fa;
}
enabledInput.checked=initial.enabled, paperSizeInput.value=initial.paperSize, copiesInput.value=initial.copies, connectionInput.value=initial.connectionType, enabledInput.addEventListener("change", ()=>savePreferences(enabledInput.checked)), connectionInput.addEventListener("change", ()=>savePreferences(true)), paperSizeInput.addEventListener('change', ()=>savePreferences()), copiesInput.addEventListener("change", ()=>savePreferences()), initial.enabled&&NoryxPrint.discoverSelectedTransport(false);
