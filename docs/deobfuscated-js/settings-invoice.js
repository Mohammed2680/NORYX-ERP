Auth.requireAuth();
const settings=DB.getSettings(), identity=settings.invoiceIdentity|| {
}, printSettings=settings.printSettings|| {
};
function safeInvoiceImageDataUrl(_0xb25493) {
  const _0x141087=String(_0xb25493||'').trim();
  return/^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i["test"](_0x141087)?_0x141087:'';
}
function renderImagePreview(_0x4b64ee, _0xc7d3ec, fallbackHtml) {
  const _0x5af3d4=qs(_0x4b64ee);
  if(!_0x5af3d4)return;
  _0x5af3d4.replaceChildren();
  const _0x3c8225=safeInvoiceImageDataUrl(_0xc7d3ec);
  if(!_0x3c8225)return void(_0x5af3d4.innerHTML=fallbackHtml);
  const _0x8b40fe=document.createElement('img');
  _0x8b40fe.src=_0x3c8225, _0x5af3d4.appendChild(_0x8b40fe);
}
function refreshPreviews() {
  const _0xc3fc7d=DB.getSettings().invoiceIdentity|| {
  };
  renderImagePreview("#logoPreview", _0xc3fc7d.logo, "<i class=\"fa-solid fa-shield-halved\"></i>"), renderImagePreview('#stampPreview', _0xc3fc7d.stamp, "<i class=\"fa-solid fa-file-signature\"></i>");
}
function saveField(_0x49033d, _0x4a0b2d) {
  DB.saveSettings({
    [_0x49033d]:_0x4a0b2d
  }), toast("success", "تم الحفظ");
}
function saveIdentity(_0x2b8939) {
  DB.saveSettings({
    'invoiceIdentity': {
      ...DB.getSettings().invoiceIdentity|| {
      }, ..._0x2b8939
    }
  }), refreshPreviews(), toast("success", "تم الحفظ");
}
function savePrintOption(_0xa82d45, _0x225e4a) {
  const _0x347222=DB.getSettings();
  DB.saveSettings({
    'printSettings': {
      ..._0x347222.printSettings|| {
      }, [_0xa82d45]:Boolean(_0x225e4a)
    }
  }), toast('success', 'تم\x20الحفظ');
}
async function clearIdentityImage(_0x122152) {
  const _0xe3a50c= {
    'logo':'شعار\x20النشاط\x20التجاري', 'stamp':"الختم"
  };
  if(!await confirmDialog("حذف "+(_0xe3a50c[_0x122152]||"الصورة")+'؟', "يمكنك رفع صورة جديدة لاحقاً في أي وقت."))return;
  saveIdentity({
    [_0x122152]:''
  });
  const _0x452754=document.getElementById(_0x122152+"File");
  _0x452754&&(_0x452754.value=''), toast("success", "تم حذف "+(_0xe3a50c[_0x122152]||"الصورة"));
}
qs("#shopNameInput").value=settings.shopName||'', qs("#shopAddressInput").value=settings.address||'', qs("#shopPhoneInput").value=settings.phone||'', qs("#ownerNameInput").value=settings.ownerName||'', qs("#primaryColorInput").value=identity.primaryColor||"#0B2A5B", qs("#accentColorInput").value=identity.accentColor||'#8EF0B2', qs('#debtNoticeInput').value=settings.debtNoticeText||'', qs('#showBusinessLogoInput').checked=true===printSettings.showLogo, qs("#showInvoiceSignaturesInput").checked=true===printSettings.showSignature, refreshPreviews(), qs("#shopNameInput").addEventListener("change", _0x272046=>saveField('shopName', _0x272046.target["value"].trim())), qs("#shopAddressInput").addEventListener('change', _0xa0b025=>saveField("address", _0xa0b025.target["value"].trim())), qs('#shopPhoneInput').addEventListener("change", _0x108503=>saveField('phone', _0x108503.target["value"].trim())), qs("#ownerNameInput").addEventListener("change", _0xf060b6=>saveField("ownerName", _0xf060b6.target["value"].trim())), qs('#debtNoticeInput').addEventListener("change", _0x29a76a=>saveField("debtNoticeText", _0x29a76a.target["value"].trim())), qs("#primaryColorInput").addEventListener('change', _0x4eff56=>saveIdentity({
  'primaryColor':_0x4eff56.target["value"]
})), qs("#accentColorInput").addEventListener("change", _0x133c33=>saveIdentity({
  'accentColor':_0x133c33.target["value"]
})), qs("#logoFile").addEventListener("change", async _0x2df48a=>saveIdentity({
  'logo':await fileToDataUrl(_0x2df48a.target["files"][0])
})), qs("#stampFile").addEventListener("change", async _0x7ac113=>saveIdentity({
  'stamp':await fileToDataUrl(_0x7ac113.target["files"][0], 300)
})), qs("#showBusinessLogoInput").addEventListener("change", _0x5e332a=>savePrintOption("showLogo", _0x5e332a.target["checked"])), qs("#showInvoiceSignaturesInput").addEventListener("change", _0xa26cd4=>savePrintOption("showSignature", _0xa26cd4.target["checked"])), window.clearIdentityImage=clearIdentityImage;
