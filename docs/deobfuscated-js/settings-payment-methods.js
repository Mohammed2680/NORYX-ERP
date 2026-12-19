Auth.requireAuth();
const modal=()=>new bootstrap[("Modal")](document.getElementById("methodModal"));
let draggedId=null;
function loadSectionSettings() {
  const _0x2b9d0f=DB.getSettings();
  qs("#pmEnabled").checked=true===_0x2b9d0f.paymentMethodsUserConfigured&&true===_0x2b9d0f.paymentMethodsEnabled, qs("#pmScope").value=_0x2b9d0f.paymentMethodsScope||'all', qs("#paymentNoteInput").value=_0x2b9d0f.paymentNote||'';
}
function renderList() {
  const _0x451a31=DB.getPaymentMethods()||[], _0x1e1eae=qs('#methodsList');
  _0x451a31.length?(_0x1e1eae.innerHTML=_0x451a31.map(_0x24fa9b=>"\n\n    <div\n      class=\"pm-row\"\n      draggable=\"true\"\n      data-id=\""+escapeHtml(_0x24fa9b.id)+"\"\n    >\n\n      <div class=\"pm-row-drag\">\n        <i class=\"fa-solid fa-grip-lines\"></i>\n      </div>\n\n\n      "+(_0x24fa9b.logo?"\n            <img\n              src=\""+_0x24fa9b.logo+'\x22\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20class=\x22pm-row-logo\x22\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20alt=\x22\x22\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20':"\n            <div class=\"pm-row-icon\">\n              <i class=\""+(_0x24fa9b.icon||"fa-solid fa-circle-dot")+'\x22></i>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20</div>\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20')+"\n\n\n      <div\n        class=\"pm-row-info\"\n        onclick=\"openMethodForm('"+escapeHtml(_0x24fa9b.id)+"')\"\n      >\n\n        <div class=\"pm-row-name\">\n          "+escapeHtml(_0x24fa9b.name)+'\x0a\x20\x20\x20\x20\x20\x20\x20\x20</div>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20<div\x20class=\x22pm-row-meta\x22>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20\x20\x20'+(true===_0x24fa9b.visible?"مفعلة":"غير مفعلة")+"\n\n          ·\n\n          "+('credit'===_0x24fa9b.scope?'آجلة\x20فقط':"كل الفواتير")+"\n\n        </div>\n\n      </div>\n\n\n      <!--\n        التفعيل اختياري:\n        الوسيلة لا تكون مفعلة إلا إذا كانت visible === true\n      -->\n\n      <label\n        class=\"switch\"\n        style=\"flex:0 0 auto;\"\n      >\n\n        <input\n          type=\"checkbox\"\n          "+(true===_0x24fa9b.visible?'checked':'')+"\n          onchange=\"toggleVisible('"+escapeHtml(_0x24fa9b.id)+"', this.checked)\"\n        >\n\n        <span class=\"slider\"></span>\n\n      </label>\n\n    </div>\n\n  ").join(''), qsa('.pm-row').forEach(_0x346e77=> {
    _0x346e77.addEventListener("dragstart", ()=> {
      draggedId=_0x346e77.dataset['id'], _0x346e77.classList["add"]("dragging");
    }), _0x346e77.addEventListener("dragend", ()=> {
      _0x346e77.classList["remove"]('dragging');
    }), _0x346e77.addEventListener("dragover", _0x67c42f=> {
      _0x67c42f.preventDefault();
    }), _0x346e77.addEventListener('drop', _0x3f9570=> {
      _0x3f9570.preventDefault(); const _0x1017d2=_0x346e77.dataset['id']; if(!draggedId||draggedId===_0x1017d2)return; const _0x2a6eea=qsa(".pm-row").map(_0x1babdd=>_0x1babdd.dataset['id']), _0x55001f=_0x2a6eea.indexOf(draggedId), _0xd873b1=_0x2a6eea.indexOf(_0x1017d2); -1!==_0x55001f&&-1!==_0xd873b1&&(_0x2a6eea.splice(_0x55001f, 1), _0x2a6eea.splice(_0xd873b1, 0, draggedId), DB.reorderPaymentMethods(_0x2a6eea), renderList());
    });
  })):_0x1e1eae.innerHTML="\n      <div class=\"empty-state\">\n        <i class=\"fa-regular fa-credit-card\"></i>\n        لا توجد وسائل سداد بعد\n      </div>\n    ";
}
function toggleVisible(_0x7500ca, _0x4e08c5) {
  DB.savePaymentMethod({
    'id':_0x7500ca, 'visible':true===_0x4e08c5
  }), toast("success", _0x4e08c5?"تم تفعيل وسيلة السداد":"تم تعطيل وسيلة السداد"), renderList();
}
qs("#pmEnabled").addEventListener('change', _0x279cc1=> {
  DB.saveSettings({
    'paymentMethodsEnabled':_0x279cc1.target["checked"], 'paymentMethodsUserConfigured':true
  }), toast("success", _0x279cc1.target["checked"]?'تم\x20تفعيل\x20قسم\x20طرق\x20السداد':"تم تعطيل قسم طرق السداد");
}), qs("#pmScope").addEventListener("change", _0x2958ec=> {
  DB.saveSettings({
    'paymentMethodsScope':_0x2958ec.target['value']
  }), toast("success", 'تم\x20تحديث\x20نطاق\x20الظهور');
}), qs("#paymentNoteInput").addEventListener("change", _0x24572b=> {
  DB.saveSettings({
    'paymentNote':_0x24572b.target["value"].trim()
  }), toast("success", 'تم\x20تحديث\x20رسالة\x20السداد');
}), window.toggleVisible=toggleVisible;
let currentDetailRows=0;
function addDetailRow(_0xd874cd='', _0x1f2b4e='') {
  const _0x408b2e=qs('#detailsWrap'), _0x5eae06=currentDetailRows++, _0x4e0b7d=document.createElement('div');
  _0x4e0b7d.className="detail-row", _0x4e0b7d.dataset["idx"]=_0x5eae06, _0x4e0b7d.innerHTML="\n\n        <input\n  class=\"control\"\n  placeholder=\"اسم صاحب الحساب / المستفيد\"\n  value=\""+escapeHtml(_0xd874cd)+"\"\n  style=\"margin-bottom:6px;\"\n>\n\n<div style=\"display:flex;gap:8px;\">\n\n  <input\n    class=\"control\"\n    placeholder=\"رقم الحساب أو المحفظة\"\n    value=\""+escapeHtml(_0x1f2b4e)+'\x22\x0a\x20\x20\x20\x20style=\x22flex:1;\x22\x0a\x20\x20>\x0a\x0a\x20\x20\x20\x20\x20\x20<button\x0a\x20\x20\x20\x20\x20\x20\x20\x20type=\x22button\x22\x0a\x20\x20\x20\x20\x20\x20\x20\x20class=\x22icon-btn\x22\x0a\x20\x20\x20\x20\x20\x20\x20\x20style=\x22color:var(--red);\x22\x0a\x20\x20\x20\x20\x20\x20\x20\x20onclick=\x22this.closest(\x27.detail-row\x27).remove()\x22\x0a\x20\x20\x20\x20\x20\x20>\x0a\x0a\x20\x20\x20\x20\x20\x20\x20\x20<i\x20class=\x22fa-solid\x20fa-xmark\x22></i>\x0a\x0a\x20\x20\x20\x20\x20\x20</button>\x0a\x0a\x20\x20\x20\x20</div>\x0a\x0a\x20\x20', _0x408b2e.appendChild(_0x4e0b7d);
}
function openMethodForm(_0x46cb10) {
  if(qs("#methodForm").reset(), qs("#detailsWrap").innerHTML='', currentDetailRows=0, qs("#mLogoFile").value='', qs("#mQrFile").value='', qs("#mLogoLabel").textContent="ارفع صورة الشعار", qs("#mQrLabel").textContent="ارفع صورة QR", qs("#mId").value=_0x46cb10||'', qs("#deleteMethodBtn").style["display"]=_0x46cb10?"flex":"none", _0x46cb10) {
    const _0x5174cc=DB.getPaymentMethods().find(_0x3135df=>_0x3135df.id===_0x46cb10);
    if(!_0x5174cc)return void toast("error", "تعذر العثور على وسيلة السداد");
    qs("#methodModalTitle").textContent="تعديل وسيلة السداد", qs("#mName").value=_0x5174cc.name||'', qs('#mIconSelect').value=_0x5174cc.icon||"fa-solid fa-wallet", qs("#mVisible").checked=true===_0x5174cc.visible, qs("#mScope").value=_0x5174cc.scope||"all", qs("#methodForm").dataset["logo"]=_0x5174cc.logo||'', qs("#methodForm").dataset['qr']=_0x5174cc.qr||'', _0x5174cc.logo&&(qs("#mLogoLabel").textContent="تم رفع شعار ✓"), _0x5174cc.qr&&(qs("#mQrLabel").textContent="تم رفع QR ✓"), (_0x5174cc.details||[]).forEach(_0x537c37=> {
      addDetailRow(_0x537c37.label, _0x537c37.value);
    });
  }
  else qs("#methodModalTitle").textContent="إضافة وسيلة سداد جديدة", qs("#methodForm").dataset["logo"]='', qs("#methodForm").dataset['qr']='', qs('#mVisible').checked=false;
  qs('#detailsWrap').children['length']||addDetailRow(), modal().show();
}
async function deleteCurrentMethod() {
  const _0x5c7054=qs('#mId').value;
  _0x5c7054&&await confirmDialog('حذف\x20وسيلة\x20السداد؟', "لن تظهر هذه الوسيلة بعد الآن في الفواتير.")&&(DB.deletePaymentMethod(_0x5c7054), bootstrap.Modal["getInstance"](qs("#methodModal"))?.["hide"](), toast("success", "تم حذف الوسيلة"), renderList());
}
window.addDetailRow=addDetailRow, window.openMethodForm=openMethodForm, qs('#mLogoFile').addEventListener("change", async _0x49085b=> {
  const _0x5e0273=_0x49085b.target["files"]?.[0]; if(_0x5e0273)try {
    const _0x5d05bb=await fileToDataUrl(_0x5e0273); qs("#methodForm").dataset["logo"]=_0x5d05bb, qs('#mLogoLabel').textContent="تم رفع شعار ✓";
  }
  catch(_0x27f5c1) {
    console.error("Logo upload error:", _0x27f5c1), toast("error", "تعذر رفع الشعار");
  }
}), qs('#mQrFile').addEventListener("change", async _0x45f7b0=> {
  const _0x54816c=_0x45f7b0.target['files']?.[0]; if(_0x54816c)try {
    const _0x3ca173=await fileToDataUrl(_0x54816c, 600); qs('#methodForm').dataset['qr']=_0x3ca173, qs("#mQrLabel").textContent="تم رفع QR ✓";
  }
  catch(_0xfe805f) {
    console.error('QR\x20upload\x20error:', _0xfe805f), toast("error", "تعذر رفع صورة QR");
  }
}), qs('#methodForm').addEventListener("submit", _0x2e6092=> {
  _0x2e6092.preventDefault(); const _0x5dd14c=qsa("#detailsWrap .detail-row").map(_0x2de356=> {
    const _0x328b3a=_0x2de356.querySelectorAll("input"); return {
      'label':_0x328b3a[0].value["trim"](), 'value':_0x328b3a[1].value["trim"]()
    };
  }).filter(_0x5a1c8d=>_0x5a1c8d.label||_0x5a1c8d.value), _0x56a676=true===qs("#mVisible").checked; DB.savePaymentMethod({
    'id':qs("#mId").value||undefined, 'name':qs("#mName").value["trim"](), 'icon':qs('#mIconSelect').value, 'logo':qs('#methodForm').dataset["logo"]||'', 'qr':qs("#methodForm").dataset['qr']||'', 'details':_0x5dd14c, 'visible':_0x56a676, 'scope':qs("#mScope").value
  }), bootstrap.Modal["getInstance"](qs("#methodModal"))?.['hide'](), toast("success", _0x56a676?"تم حفظ وتفعيل وسيلة السداد":"تم حفظ وسيلة السداد بدون تفعيل"), renderList();
}), window.deleteCurrentMethod=deleteCurrentMethod, loadSectionSettings(), renderList();
