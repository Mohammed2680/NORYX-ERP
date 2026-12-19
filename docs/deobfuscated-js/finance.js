!(function() {
  try {
    Auth.requireAuth();
  }
  catch(_0x5212b0) {
    return void(location.href="login.html");
  }
  const _0x48ed9c= {
    'income':"الدخل", 'expense':'المصروفات', 'saving':"الحصالة"
  }; let _0x1cde0a=null, _0x5e04c9=false; function _0x2d530b(_0x4d0a07) {
    return "income"===_0x4d0a07?"الدخل":"expense"===_0x4d0a07?'المصروف':"الادخار";
  }
  function _0x3c8fa1() {
    return null===_0x1cde0a&&(_0x1cde0a=(function() {
      try {
        return JSON.parse(Android.getFinanceEntries("all")||'[]');
      }
      catch(_0x79d184) {
        return[];
      }
    }
    ())), _0x1cde0a;
  }
  function _0x45a99c(_0x4c761c) {
    return String(_0x4c761c??'').replace(/[&<>"']/g, _0x58a712=>({
      '&':"&amp;", '<':"&lt;", '>':"&gt;", '\x22':"&quot;", '\x27':"&#039;"
    }
    [_0x58a712]));
  }
  function _0x1912f6(_0x3e3498, _0x35d16d, _0x40831b="حسناً", _0x514e22=false) {
    return new Promise(_0x202e20=> {
      const backdrop=document.createElement("div"); backdrop.className='finance-editor-backdrop', backdrop.innerHTML="<section class=\"finance-editor finance-message\" role=\"dialog\" aria-modal=\"true\"><div class=\"finance-editor-head\"><h2>"+_0x45a99c(_0x3e3498)+"</h2><button type=\"button\" class=\"finance-editor-close\" aria-label=\"إغلاق\">×</button></div><p class=\"finance-message-text\">"+_0x45a99c(_0x35d16d)+"</p><div class=\"actions\"><button type=\"button\" class=\"btn-app\" data-cancel>إلغاء</button><button type=\"button\" class=\"btn-app "+(_0x514e22?"btn-danger":'btn-navy')+"\" data-ok>"+_0x45a99c(_0x40831b)+"</button></div></section>", document.body["appendChild"](backdrop); const _0x5993a7=_0x5d669f=> {
        backdrop.remove(), _0x202e20(_0x5d669f);
      }; backdrop.querySelector("[data-cancel]").onclick=()=>_0x5993a7(false), backdrop.querySelector("[data-ok]").onclick=()=>_0x5993a7(true), backdrop.querySelector('.finance-editor-close').onclick=()=>_0x5993a7(false), backdrop.onclick=_0x6fa9a6=> {
        _0x6fa9a6.target===backdrop&&_0x5993a7(false);
      };
    });
  }
  function _0x27f841() {
    const _0x15f742=new Date(); return {
      'date':_0x15f742.getFullYear()+'-'+String(_0x15f742.getMonth()+1).padStart(2, '0')+'-'+String(_0x15f742.getDate()).padStart(2, '0'), 'time':String(_0x15f742.getHours()).padStart(2, '0')+':'+String(_0x15f742.getMinutes()).padStart(2, '0')
    };
  }
  function _0x3d5316(_0x475750) {
    const _0x5a58af=Object.create(null); return _0x475750.forEach(_0x32b50c=> {
      const _0x3917c2=effectiveCurrencyCode(_0x32b50c.currencyCode); _0x5a58af[_0x3917c2]=(_0x5a58af[_0x3917c2]||0)+(Number(_0x32b50c.amount)||0);
    }), _0x5a58af;
  }
  function _0x4d8c13(_0xfe7733) {
    const _0x1ac3e1=Object.entries(_0xfe7733).filter(([, _0x9b6519])=>Math.abs(_0x9b6519)>0.0001); return _0x1ac3e1.length?"<div class=\"fcur-list\">"+_0x1ac3e1.map(([_0x35e92a, _0x394ce6])=>"<div class=\"fcur-line\"><span>"+_0x45a99c(formatCurrencyAmount(_0x394ce6, _0x35e92a))+"</span></div>").join('')+"</div>":"<div class=\"fcur-list\"><div class=\"fcur-line\"><span>"+_0x45a99c(formatCurrencyAmount(0, effectiveCurrencyCode('')))+"</span></div></div>";
  }
  function _0x3648a5() {
    const _0x49f30f=_0x3c8fa1(), _0x4a0500=document.body["dataset"].financeType||'all'; !function(_0x2764d9) {
      ["income", "expense", "saving"].forEach(_0x18a088=> {
        const _0x5b8c4d=document.querySelector("#sum-"+_0x18a088); _0x5b8c4d&&(_0x5b8c4d.textContent=(_0x2c569b=> {
          const _0x11068d=Object.create(null); return _0x2764d9.filter(_0xd208c8=>_0xd208c8.type===_0x2c569b).forEach(_0x47a7c6=> {
            const _0x5bd65b=effectiveCurrencyCode(_0x47a7c6.currencyCode); _0x11068d[_0x5bd65b]=(_0x11068d[_0x5bd65b]||0)+(Number(_0x47a7c6.amount)||0);
          }), formatCurrencyBalances(_0x11068d, false);
        })(_0x18a088));
      }), document.querySelectorAll("#sum-balance,#sum-balance-card").forEach(_0x13e392=> {
        const _0x3acf72=Object.create(null); _0x2764d9.forEach(_0x1ae5ed=> {
          const _0x3270c6=effectiveCurrencyCode(_0x1ae5ed.currencyCode); _0x3acf72[_0x3270c6]=(_0x3acf72[_0x3270c6]||0)+("income"===_0x1ae5ed.type?Number(_0x1ae5ed.amount||0):-Number(_0x1ae5ed.amount||0));
        }), _0x13e392.textContent=formatCurrencyBalances(_0x3acf72, false);
      }); const _0x481ea0=new Date().toISOString().slice(0, 7), _0xd4e139=_0x2764d9.filter(_0x1e6946=>(_0x1e6946.date||'').slice(0, 7)===_0x481ea0); ["income", "expense", "saving"].forEach(_0x3b8447=> {
        const _0x3346c1=document.querySelector("#month-"+_0x3b8447); if(_0x3346c1) {
          const _0x4006b4=Object.create(null); _0xd4e139.filter(_0x66842=>_0x66842.type===_0x3b8447).forEach(_0x4df19e=> {
            const _0xd38b=effectiveCurrencyCode(_0x4df19e.currencyCode); _0x4006b4[_0xd38b]=(_0x4006b4[_0xd38b]||0)+Number(_0x4df19e.amount||0);
          }), _0x3346c1.textContent=formatCurrencyBalances(_0x4006b4, false);
        }
      });
    }
    (_0x49f30f), function(_0x2010d2) {
      const _0x3a9412=document.querySelector('#financeList'); _0x3a9412&&(_0x2010d2.length?_0x3a9412.innerHTML=_0x2010d2.map(_0xd1b35=> {
        const _0x56fd0d=!!_0xd1b35.linkedPayment, _0x1dc052=!!_0xd1b35.linkedVoucher||'trade_voucher'===_0xd1b35.sourceType, _0x1e6216=_0x56fd0d||_0x1dc052, _0x5e2b23=_0x1dc052?'·\x20مرتبط\x20بسند\x20صرف':_0x56fd0d?'·\x20سداد\x20دين\x20مرتبط':'', _0x357429=_0x56fd0d&&_0xd1b35.customerName?"<div class=\"row-customer\">العميل: "+_0x45a99c(_0xd1b35.customerName)+'</div>':'', _0x576754=_0x1e6216?'':'<div\x20class=\x22row-actions\x22><button\x20class=\x22finance-action\x22\x20onclick=\x22Finance.edit('+_0xd1b35.id+')\x22>تعديل</button><button\x20class=\x22finance-action\x22\x20onclick=\x22Finance.remove('+_0xd1b35.id+")\">حذف</button></div>"; return "<div class=\"finance-row\"><div class=\"row-main\"><div class=\"row-title\">"+_0x45a99c(_0xd1b35.description||_0xd1b35.category||_0x48ed9c[_0xd1b35.type]||"عملية مالية")+"</div>"+_0x357429+"<div class=\"row-meta\">"+_0x45a99c(_0xd1b35.date?formatSystemDateTime(_0xd1b35.date, _0xd1b35.time):'-')+" · "+_0x45a99c(_0xd1b35.category||_0x48ed9c[_0xd1b35.type]||'')+'\x20'+_0x5e2b23+'</div></div><div\x20class=\x22row-right\x22><div\x20class=\x22row-amount\x20'+_0x45a99c(_0xd1b35.type)+'\x22>'+("expense"===_0xd1b35.type?'-':'+')+formatCurrencyAmount(_0xd1b35.amount, _0xd1b35.currencyCode)+"</div>"+_0x576754+"</div></div>";
      }).join(''):_0x3a9412.innerHTML="<div class=\"finance-empty\"><i class=\"fa-regular fa-folder-open\"></i><br>لا توجد عمليات مالية بعد</div>");
    }
    ("all"===_0x4a0500?_0x49f30f:_0x49f30f.filter(_0x29d4ab=>_0x29d4ab.type===_0x4a0500)); try {
      !function(_0x3a3973, _0x368d7b) {
        const _0x2e5c57=document.querySelector("#financeSectionCards"); if(!_0x2e5c57||!_0x48ed9c[_0x368d7b])return; const _0x14cf61=_0x3a3973.filter(_0x4a48d4=>_0x4a48d4.type===_0x368d7b), _0x4b07d8=_0x27f841().date["slice"](0, 7), _0x576478=_0x14cf61.filter(_0xb9283e=>String(_0xb9283e.date||'').slice(0, 7)===_0x4b07d8), _0x2b3c81=_0x27f841().date, _0x3c1691=_0x14cf61.filter(_0xe725eb=>String(_0xe725eb.date||'')===_0x2b3c81), _0x2a5202= {
          'income':'fa-arrow-down', 'expense':"fa-arrow-up", 'saving':'fa-piggy-bank'
        }
        [_0x368d7b], _0x4e18fd= {
          'income':["إجمالي الدخل", "دخل هذا الشهر", 'دخل\x20اليوم', "عدد عمليات الدخل"], 'expense':["إجمالي المصروفات", 'مصروفات\x20هذا\x20الشهر', "مصروفات اليوم", "عدد عمليات الصرف"], 'saving':["إجمالي الحصالة", "ادخار هذا الشهر", 'ادخار\x20اليوم', "عدد عمليات الحصالة"]
        }
        [_0x368d7b], _0x1e082b=(_0x2349af, _0x1cdd82, _0x2e3fa8, _0x26ac93)=>"<div class=\"finance-card"+(_0x2e3fa8?" wide":'')+"\"><div class=\"fi fi-"+_0x368d7b+"\"><i class=\"fa-solid "+(_0x26ac93||_0x2a5202)+"\"></i></div><div class=\"title\">"+_0x45a99c(_0x2349af)+'</div>'+_0x1cdd82+"</div>"; let _0x3d30de=''; if("saving"===_0x368d7b)_0x3d30de="<div class=\"fsub\">عدد الأهداف: "+new Set(_0x14cf61.map(_0x2afb56=>String(_0x2afb56.goal||'').trim()).filter(Boolean)).size+"</div>"; else {
          if('expense'===_0x368d7b) {
            const _0x12ff35=Object.create(null); _0x14cf61.forEach(_0x5a006f=> {
              const _0x10828e=String(_0x5a006f.category||"أخرى"); _0x12ff35[_0x10828e]=(_0x12ff35[_0x10828e]||0)+1;
            }); const _0x3f46ca=Object.entries(_0x12ff35).sort((_0x1cb190, _0xbc362e)=>_0xbc362e[1]-_0x1cb190[1])[0]; _0x3d30de=_0x3f46ca?'<div\x20class=\x22fsub\x22>الأكثر\x20تكراراً:\x20'+_0x45a99c(_0x3f46ca[0])+"</div>":'';
          }
        }
        _0x2e5c57.innerHTML=_0x1e082b(_0x4e18fd[0], _0x4d8c13(_0x3d5316(_0x14cf61)), true)+_0x1e082b(_0x4e18fd[1], _0x4d8c13(_0x3d5316(_0x576478)), false, 'fa-calendar')+_0x1e082b(_0x4e18fd[2], _0x4d8c13(_0x3d5316(_0x3c1691)), false, 'fa-clock-rotate-left')+_0x1e082b(_0x4e18fd[3], "<div class=\"fcount\">"+_0x14cf61.length+"</div>"+_0x3d30de, true, "fa-clipboard-list");
      }
      (_0x49f30f, _0x4a0500);
    }
    catch(_0x24cdf6) {
      console.error(_0x24cdf6);
    }
    window.renderDebtCurrencyCarousel&&window.renderDebtCurrencyCarousel("financeDebtCarousel", _0x49f30f);
  }
  window.Finance= {
    'load':function(_0x5e8777) {
      _0x5e8777&&(_0x1cde0a=null), _0x3648a5(), function(_0x2ed6db) {
        const _0x3c372a=document.querySelector("#financeForm"); if(!_0x3c372a||_0x3c372a.dataset["bound"])return; _0x3c372a.dataset["bound"]='1', _0x27f841(); const _0x1cf06f=document.querySelector('#financeAddModal'), _0x2136f6=document.querySelector("#openFinanceAdd"), _0x42f6d4=()=> {
          const _0x43eaad=_0x27f841(); _0x3c372a.date['value']||(_0x3c372a.date["value"]=_0x43eaad.date), _0x3c372a.time["value"]||(_0x3c372a.time["value"]=_0x43eaad.time);
        }, _0x1289ce=()=> {
          _0x1cf06f&&(_0x1cf06f.hidden=true, document.body["classList"].remove('finance-modal-open'));
        }; _0x42f6d4(), fillCurrencySelect(_0x3c372a.elements['currencyCode']), bindAmountCurrencyField(_0x3c372a.elements['amount'], _0x3c372a.elements["currencyCode"]), _0x2136f6&&_0x2136f6.addEventListener("click", ()=> {
          if(!_0x1cf06f)return; const _0x4fb1bf=_0x27f841(); _0x3c372a.date['value']=_0x4fb1bf.date, _0x3c372a.time['value']=_0x4fb1bf.time, _0x1cf06f.hidden=false, document.body["classList"].add("finance-modal-open"), setTimeout(()=> {
            try {
              _0x3c372a.elements["amount"].focus();
            }
            catch(_0x2d84cb) {
            }
          }, 60);
        }), _0x1cf06f&&(_0x1cf06f.querySelectorAll("[data-close-add]").forEach(_0x1cad3e=>_0x1cad3e.addEventListener("click", _0x1289ce)), _0x1cf06f.addEventListener("click", _0x4509fc=> {
          _0x4509fc.target===_0x1cf06f&&_0x1289ce();
        })), document.addEventListener("keydown", _0x4830f7=> {
          "Escape"===_0x4830f7.key&&_0x1cf06f&&!_0x1cf06f.hidden&&_0x1289ce();
        }), _0x3c372a.addEventListener("submit", _0x2fabfe=> {
          if(_0x2fabfe.preventDefault(), _0x5e04c9)return void toast("info", 'جارٍ\x20حفظ\x20العملية\x20السابقة،\x20انتظر\x20لحظة'); const _0x1a60cb="function"==typeof parseUserAmount?parseUserAmount(_0x3c372a.amount["value"]):Number(String(_0x3c372a.amount['value']).replace(/,/g, '')); if(!Number.isFinite(Number(_0x1a60cb))||Number(_0x1a60cb)<=0)return void toast("error", "يرجى إدخال مبلغ صحيح أكبر من صفر"); _0x5e04c9=true; let _0x38e913=false; try {
            _0x38e913=Android.addFinanceEntry(_0x2ed6db, _0x3c372a.amount["value"], _0x3c372a.category["value"], _0x3c372a.description["value"], _0x3c372a.date["value"], _0x3c372a.time["value"], _0x3c372a.notes["value"], _0x3c372a.goal?_0x3c372a.goal["value"]:'', selectedCurrencyCode(_0x3c372a.elements["currencyCode"]));
          }
          catch(_0x3e7c8f) {
            console.error(_0x3e7c8f), _0x38e913=false;
          }
          finally {
            _0x5e04c9=false;
          }
          if(_0x38e913) {
            const _0x17115e=_0x3c372a.elements["currencyCode"].value; _0x3c372a.reset(), _0x3c372a.elements["currencyCode"].value=_0x17115e, _0x42f6d4(), _0x1289ce(), _0x1cde0a=null, Finance.load(true), toast("success", "تم حفظ "+_0x2d530b(_0x2ed6db)+'\x20بنجاح');
          }
          else toast('error', "فشل حفظ "+_0x2d530b(_0x2ed6db)+"، تحقق من المبلغ والبيانات");
        });
      }
      (document.body["dataset"].financeType||"income");
    }, 'remove':async function(_0x4cca12) {
      if(_0x5e04c9)return; if(!await _0x1912f6('حذف\x20العملية', "هل تريد حذف هذه العملية؟", "حذف", true))return; _0x5e04c9=true; let _0x4f0545=false; try {
        _0x4f0545=Android.deleteFinanceEntry(String(_0x4cca12));
      }
      catch(_0x3f41cd) {
        console.error(_0x3f41cd), _0x4f0545=false;
      }
      finally {
        _0x5e04c9=false;
      }
      _0x4f0545?(_0x1cde0a=_0x3c8fa1().filter(_0x5b08dc=>String(_0x5b08dc.id)!==String(_0x4cca12)), _0x3648a5(), toast('success', "تم حذف العملية بنجاح")):toast('error', 'فشل\x20حذف\x20العملية');
    }, 'deleteAll':async function() {
      if(_0x5e04c9)return; if(!await _0x1912f6("حذف سجل المالية بالكامل", 'سيتم\x20حذف\x20العمليات\x20المالية\x20اليدوية\x20ومزامنتها\x20للحذف\x20على\x20الأجهزة\x20الأخرى.\x20ستبقى\x20المصروفات\x20المرتبطة\x20بسندات\x20الصرف؛\x20احذفها\x20من\x20السند\x20الأصلي.\x20لا\x20يمكن\x20التراجع\x20عن\x20ذلك.', 'حذف\x20السجل\x20بالكامل', true))return; _0x5e04c9=true; let _0xed83c9=-1; try {
        _0xed83c9=Number(Android.deleteAllFinanceEntries()||0);
      }
      catch(_0x4cbad3) {
        console.error(_0x4cbad3), _0xed83c9=-1;
      }
      finally {
        _0x5e04c9=false;
      }
      _0xed83c9>=0?(_0x1cde0a=[], _0x3648a5(), toast("success", "تم حذف "+_0xed83c9+'\x20عملية\x20مالية\x20ومزامنة\x20الحذف')):toast("error", 'فشل\x20حذف\x20السجل\x20المالي');
    }, 'edit':function(_0x8e43f4) {
      const _0x32de80=_0x3c8fa1().find(_0x1f54aa=>String(_0x1f54aa.id)===String(_0x8e43f4)); if(!_0x32de80)return; const backdrop=document.createElement("div"); backdrop.className="finance-editor-backdrop", backdrop.innerHTML="<section class=\"finance-editor\" role=\"dialog\" aria-modal=\"true\" aria-label=\"إدارة العملية\"><div class=\"finance-editor-head\"><h2>إدارة العملية</h2><button type=\"button\" class=\"finance-editor-close\" aria-label=\"إغلاق\">×</button></div><form id=\"financeEditForm\"><div class=\"field\"><label>المبلغ</label><input class=\"control\" name=\"amount\" type=\"text\" inputmode=\"decimal\" data-debtix-input=\"decimal\" placeholder=\"0.00\" min=\"0.01\" step=\"0.01\" required value=\""+_0x45a99c(_0x32de80.amount)+"\"></div><div class=\"field\"><label>العملة</label><select class=\"control\" name=\"currencyCode\"></select></div><div class=\"field\"><label>التصنيف</label><input class=\"control\" name=\"category\" required value=\""+_0x45a99c(_0x32de80.category||'')+'\x22></div><div\x20class=\x22field\x22><label>البيان\x20والتفاصيل</label><textarea\x20class=\x22control\x22\x20name=\x22description\x22>'+_0x45a99c(_0x32de80.description||'')+"</textarea></div><div class=\"field\"><label>التاريخ</label><input class=\"control\" name=\"date\" type=\"date\" required value=\""+_0x45a99c(_0x32de80.date||_0x27f841().date)+"\"></div><div class=\"field\"><label>الوقت</label><input class=\"control\" name=\"time\" type=\"time\" required value=\""+_0x45a99c(_0x32de80.time||_0x27f841().time)+"\"></div><div class=\"field\"><label>ملاحظات</label><textarea class=\"control\" name=\"notes\">"+_0x45a99c(_0x32de80.notes||'')+'</textarea></div>'+("saving"===_0x32de80.type?"<div class=\"field\"><label>هدف الحصالة</label><input class=\"control\" name=\"goal\" value=\""+_0x45a99c(_0x32de80.goal||'')+'\x22></div>':'')+"<div class=\"actions\"><button type=\"button\" class=\"btn-app\" id=\"cancelFinanceEdit\">إلغاء</button><button type=\"submit\" class=\"btn-app btn-navy\">حفظ التعديل</button></div></form></section>", document.body["appendChild"](backdrop), fillCurrencySelect(backdrop.querySelector("#financeEditForm [name=currencyCode]"), _0x32de80.currencyCode||"UNSPECIFIED"), bindAmountCurrencyField(backdrop.querySelector("#financeEditForm [name=amount]"), backdrop.querySelector("#financeEditForm [name=currencyCode]")); const _0x86b20c=()=>backdrop.remove(); backdrop.querySelector(".finance-editor-close").onclick=_0x86b20c, backdrop.querySelector("#cancelFinanceEdit").onclick=_0x86b20c, backdrop.addEventListener("click", _0x237e55=> {
        _0x237e55.target===backdrop&&_0x86b20c();
      }), backdrop.querySelector("#financeEditForm").onsubmit=_0x148350=> {
        if(_0x148350.preventDefault(), _0x5e04c9)return void toast("info", "جارٍ حفظ العملية السابقة، انتظر لحظة"); const _0x5b9a16=_0x148350.currentTarget, _0x31dbbb=getCurrencyMeta(DB.getSettings().currency).code, _0x5e6dda=_0x5b9a16.elements["currencyCode"].value, _0x21fb14=_0x32de80.currencyCode&&"UNSPECIFIED"!==_0x32de80.currencyCode||_0x5e6dda!==_0x31dbbb?_0x5e6dda:''; _0x5e04c9=true; let _0x216252=false; try {
          _0x216252=Android.updateFinanceEntry(String(_0x8e43f4), _0x32de80.type, _0x5b9a16.amount["value"], _0x5b9a16.category["value"], _0x5b9a16.description['value'], _0x5b9a16.date["value"], _0x5b9a16.time["value"], _0x5b9a16.notes['value'], _0x5b9a16.goal?_0x5b9a16.goal["value"]:'', _0x21fb14);
        }
        catch(_0x5e7631) {
          console.error(_0x5e7631), _0x216252=false;
        }
        finally {
          _0x5e04c9=false;
        }
        _0x216252?(Object.assign(_0x32de80, {
          'amount':Number(_0x5b9a16.amount["value"]), 'category':_0x5b9a16.category["value"], 'description':_0x5b9a16.description["value"], 'date':_0x5b9a16.date["value"], 'time':_0x5b9a16.time["value"], 'notes':_0x5b9a16.notes["value"], 'goal':_0x5b9a16.goal?_0x5b9a16.goal["value"]:'', 'currencyCode':_0x21fb14
        }), _0x86b20c(), _0x3648a5(), toast("success", "تم تعديل "+_0x2d530b(_0x32de80.type)+" بنجاح")):toast('error', "فشل حفظ التعديل، تحقق من البيانات");
      };
    }
  }, window.refreshCurrentPageData=function() {
    Finance.load(true);
  }, document.addEventListener('DOMContentLoaded', Finance.load);
}
());
