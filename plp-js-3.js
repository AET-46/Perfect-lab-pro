function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == typeof o ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != typeof t && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
// ===== SMART WHATSAPP SEND =====
// Shows a modal to pick recipient: client/supplier/delegate/admin, then opens WhatsApp
function waOrCopy(text, opts) {
  // opts = {type:'general'|'client'|'supplier'|'delegate'|'tech', name:'...' }
  opts = opts || {};
  // Build recipient list
  const recipients = [];
  if (opts.type === 'client' && opts.name) {
    const cl = (DB.get('clients') || []).find(x => x.name === opts.name) || {};
    if (cl.wa || cl.phone) recipients.push({
      label: '📱 العميل: ' + opts.name,
      phone: cl.wa || cl.phone
    });
  }
  if (opts.type === 'supplier' && opts.name) {
    const sup = (DB.get('suppliers') || []).find(x => x.name === opts.name) || {};
    if (sup.wa || sup.phone) recipients.push({
      label: '🏢 المورد: ' + opts.name,
      phone: sup.wa || sup.phone
    });
  }
  if (opts.type === 'delegate' && opts.name) {
    const del = (DB.get('delegates') || []).find(x => x.name === opts.name) || {};
    if (del.wa || del.phone) recipients.push({
      label: '🤝 المندوب: ' + opts.name,
      phone: del.wa || del.phone
    });
  }
  if (opts.type === 'tech' && opts.name) {
    const emp = (DB.get('employees') || []).find(x => x.name === opts.name) || {};
    if (emp.wa || emp.phone) recipients.push({
      label: '👨‍🔧 الفني: ' + opts.name,
      phone: emp.wa || emp.phone
    });
  }
  // Always add admin numbers if available (أرقام الإدارة المسجلة في البيانات الأساسية)
  _getAdminNumbers().forEach(a => recipients.push({
    label: '⚙️ ' + a.label + ': ' + a.phone,
    phone: a.phone
  }));
  // جروبات واتساب (روابط دعوة) — فتح الرابط + نسخ النص لأن واتساب لا يسمح بإرسال نص جاهز لجروب عبر رابط الدعوة
  _getWaGroups().forEach(g => recipients.push({
    label: '📢 ' + (g.name || 'جروب واتساب'),
    phone: null,
    group: true,
    link: g.link
  }));
  // Copy button always available
  recipients.push({
    label: '📋 نسخ النص فقط',
    phone: null
  });
  if (recipients.length === 1 && recipients[0].group) {
    _waGroupSend(text, recipients[0].link);
    return;
  }
  if (recipients.length === 1 && !recipients[0].phone) {
    // Only copy option
    _waCopyOnly(text);
    return;
  }
  if (recipients.length === 1) {
    // Only admin, send directly
    wa(recipients[0].phone, text);
    return;
  }
  // Show pick modal
  _showWaPickModal(text, recipients);
}
// نسخ النص وفتح رابط جروب الواتساب — واتساب لا يسمح بحقن نص جاهز داخل جروب عبر رابط الدعوة
function _waGroupSend(text, link) {
  const openLink = () => {
    if (link) window.open(link, '_blank');
  };
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      toast('✅ تم نسخ النص — الصقه داخل الجروب بعد فتحه');
      openLink();
    }).catch(() => {
      _waFallback(text);
      openLink();
    });
  } else {
    _waFallback(text);
    openLink();
  }
}
function _waCopyOnly(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => toast('✅ تم نسخ الملخص — افتح واتساب والصق')).catch(() => _waFallback(text));
  } else {
    _waFallback(text);
  }
}
function _showWaPickModal(text, recipients) {
  // Remove old modal if any
  const old = document.getElementById('_wa_pick_modal');
  if (old) old.remove();
  const btns = recipients.map((r, i) => r.phone ? `<button onclick="window._waPick(${i})" style="display:block;width:100%;margin-bottom:8px;padding:10px 14px;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;border:none;border-radius:9px;font-family:Cairo,sans-serif;font-size:13px;font-weight:700;cursor:pointer;text-align:right">💬 ${r.label}</button>` : r.group ? `<button onclick="window._waPick(${i})" style="display:block;width:100%;margin-bottom:8px;padding:10px 14px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;border:none;border-radius:9px;font-family:Cairo,sans-serif;font-size:13px;font-weight:700;cursor:pointer;text-align:right">${r.label}</button>` : `<button onclick="window._waPick(${i})" style="display:block;width:100%;margin-bottom:8px;padding:10px 14px;background:var(--bg4);color:var(--text);border:1px solid var(--border2);border-radius:9px;font-family:Cairo,sans-serif;font-size:13px;font-weight:600;cursor:pointer;text-align:right">📋 ${r.label}</button>`).join('');
  const modal = document.createElement('div');
  modal.id = '_wa_pick_modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  modal.innerHTML = `<div style="background:var(--bg2);border:1px solid var(--border2);border-radius:14px;padding:22px;max-width:360px;width:100%;direction:rtl">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
      <h3 style="font-size:15px;font-weight:800;color:var(--gold2)">💬 إرسال عبر واتساب</h3>
      <button onclick="document.getElementById('_wa_pick_modal').remove()" style="background:var(--bg3);border:1px solid var(--border);border-radius:7px;width:30px;height:30px;cursor:pointer;font-size:14px;color:var(--text2)">✕</button>
    </div>
    <p style="font-size:12px;color:var(--text3);margin-bottom:14px">اختر جهة الإرسال:</p>
    ${btns}
  </div>`;
  document.body.appendChild(modal);
  // Store recipients and text for callback
  window._waPickData = {
    text,
    recipients
  };
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.remove();
  });
}
window._waPick = function (i) {
  var _document$getElementB;
  const {
    text,
    recipients
  } = window._waPickData || {};
  (_document$getElementB = document.getElementById('_wa_pick_modal')) === null || _document$getElementB === void 0 || _document$getElementB.remove();
  if (!recipients || !text) return;
  const r = recipients[i];
  if (r && r.phone) wa(r.phone, text);else if (r && r.group) _waGroupSend(text, r.link);else _waCopyOnly(text);
};
// ===== END SMART WHATSAPP SEND =====
function _waFallback(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('✅ تم نسخ الملخص — افتح واتساب والصق');
  } catch (e) {
    toast('تعذّر النسخ — يرجى النسخ يدوياً', 'err');
  }
}
function copyReportSummary(type) {
  // Build and copy the same text as the WA functions
  const c = cur();
  const arc = DB.get('archive') || [];
  const sep = '━━━━━━━━━━━━━━━━━━━━━━━━';
  const li = DB.get('labinfo') || {};
  const labLine = (li.name || 'Perfect Lab Pro') + (li.ph1 ? ' | 📞 ' + li.ph1 : '') + (li.wa ? ' | 💬 ' + li.wa : '');
  let text = '';
  if (type === 'ov') {
    const tRev = arc.reduce(function (s, r) {
      return s + +r.total;
    }, 0);
    const tCol = (DB.get('treasury') || []).filter(function (t) {
      return t.type === 'in' && !t.isTransfer && (t.accType === 'client' || t.accType === 'archive');
    }).reduce(function (s, t) {
      return s + (+t.amount || 0);
    }, 0);
    const tPen = Math.max(0, tRev - tCol);
    text = ['🦷 ' + labLine, sep, '📈 النظرة العامة', '📅 ' + new Date().toLocaleDateString('ar-EG'), '', '📊 إجمالي الإيرادات: ' + fmt(tRev) + ' ' + c, '✅ المحصّل: ' + fmt(tCol) + ' ' + c, '🔴 المتبقي: ' + fmt(tPen) + ' ' + c, sep, labLine].join('\n');
  } else if (type === 'del') {
    const degs = DB.get('delegates') || [];
    const delM = {};
    // FIX #COMM-RATE-SYNC: تطبيق نفس الإصلاح من النسخ الأخرى — التجميع يحتفظ
    // بكل حالة لحساب العمولة بدقة لكل عميل بنسبته عبر getDelegateCommRate،
    // بدل نسبة المندوب الإجمالية المبسطة التي كانت تتجاهل أي تخصيص أو تعطيل
    // للعمولة لكل عميل (هذه النسخة الرابعة فاتت وقت إصلاح الجلسة السابقة).
    arc.forEach(function (r) {
      if (!r.delegate) return;
      if (!delM[r.delegate]) delM[r.delegate] = {
        cnt: 0,
        tot: 0,
        cases: []
      };
      delM[r.delegate].cnt++;
      delM[r.delegate].tot += +r.total;
      delM[r.delegate].cases.push(r);
    });
    const commByDg = {};
    Object.entries(delM).forEach(function (e) {
      commByDg[e[0]] = e[1].cases.reduce(function (s, r) {
        return s + _commBase(r) * (_recCommRate(r, e[0]) / 100);
      }, 0);
    });
    const totC = Object.values(commByDg).reduce(function (s, v) {
      return s + v;
    }, 0);
    const lines = ['🦷 ' + labLine, sep, '🤝 تقرير المناديب', '📅 ' + new Date().toLocaleDateString('ar-EG'), ''];
    Object.entries(delM).forEach(function (e) {
      lines.push('  • ' + e[0] + ': ' + fmt(e[1].tot) + ' ' + c + ' (عمولة: ' + fmt(commByDg[e[0]]) + ' ' + c + ')');
    });
    lines.push(sep, '💰 إجمالي العمولات: ' + fmt(totC) + ' ' + c, sep, labLine);
    text = lines.join('\n');
  } else if (type === 'prod') {
    const prices = DB.get('prices') || [];
    const catByProdId = {},
      catByName = {};
    prices.forEach(function (p) {
      catByProdId[p.id] = p.cat || '📦 غير مصنف';
      catByName[p.name] = p.cat || '📦 غير مصنف';
    });
    const prodM = {};
    arc.forEach(function (r) {
      if (!r.product) return;
      if (!prodM[r.product]) prodM[r.product] = {
        cnt: 0,
        units: 0,
        tot: 0,
        cat: catByProdId[r.productId] || catByName[r.product] || '📦 غير مصنف'
      };
      prodM[r.product].cnt++;
      prodM[r.product].units += +r.qty || 0;
      prodM[r.product].tot += +r.total;
    });
    const gT = Object.values(prodM).reduce(function (s, v) {
      return s + v.tot;
    }, 0) || 1;
    const deptM = {};
    Object.entries(prodM).forEach(function (e) {
      const n = e[0],
        v = e[1];
      if (!deptM[v.cat]) deptM[v.cat] = {
        tot: 0,
        items: []
      };
      deptM[v.cat].tot += v.tot;
      deptM[v.cat].items.push([n, v]);
    });
    const lines = ['🦷 ' + labLine, sep, '🦷 تقرير المنتجات', '📅 ' + new Date().toLocaleDateString('ar-EG'), ''];
    Object.entries(deptM).sort(function (a, b) {
      return b[1].tot - a[1].tot;
    }).forEach(function (e) {
      const dept = e[0],
        dv = e[1];
      lines.push('📂 ' + dept + ' — ' + fmt(dv.tot) + ' ' + c);
      dv.items.sort(function (a, b) {
        return b[1].tot - a[1].tot;
      }).forEach(function (e2) {
        const n = e2[0],
          v = e2[1];
        lines.push('    • ' + n + ': ' + v.cnt + ' حالة | ' + v.units + ' يونت | ' + fmt(v.tot) + ' ' + c + ' (' + (v.tot / gT * 100).toFixed(1) + '%)');
      });
    });
    lines.push(sep, '💰 إجمالي المبيعات: ' + fmt(gT) + ' ' + c, sep, labLine);
    text = lines.join('\n');
  } else if (type === 'cl') {
    var _document$getElementB2, _document$getElementB3;
    const clFrom = ((_document$getElementB2 = document.getElementById('cl-rep-from')) === null || _document$getElementB2 === void 0 ? void 0 : _document$getElementB2.value) || '';
    const clTo = ((_document$getElementB3 = document.getElementById('cl-rep-to')) === null || _document$getElementB3 === void 0 ? void 0 : _document$getElementB3.value) || today();
    const {
      clList,
      totalDebt,
      byDelegate,
      creditList,
      totalCredit
    } = _buildClDebtReport(clFrom, clTo);
    const periodActive = !!clFrom;
    const debtors = clList.filter(function (e) {
      return e[1].rem > 0;
    });
    const lines = ['🦷 ' + labLine, sep, '👥 مديونيات العملاء', '📅 ' + (clFrom || 'كل الفترة') + ' ← ' + clTo, ''];
    debtors.forEach(function (e) {
      lines.push('  • ' + e[1].name + ': ' + fmt(e[1].rem) + ' ' + c);
    });
    lines.push(sep, '💰 إجمالي المديونيات: ' + fmt(totalDebt) + ' ' + c);
    if (creditList.length) {
      lines.push(sep, '💚 عملاء دائنين للمعمل:');
      creditList.forEach(function (e) {
        lines.push('  • ' + e[1].name + ': ' + fmt(-e[1].bal) + ' ' + c);
      });
      lines.push('إجمالي الأرصدة الدائنة: ' + fmt(totalCredit) + ' ' + c);
    }
    if (byDelegate.length) {
      lines.push(sep, '🤝 المديونيات حسب المندوب:', '');
      byDelegate.forEach(function (d, di) {
        lines.push('*👤 ' + d.name + ' — إجمالي: ' + fmt(d.total) + ' ' + c + (periodActive ? ' | تحصيل الفترة: ' + fmt(d.totalPaidPeriod) + ' ' + c : '') + '*');
        lines.push('------------------------------------------');
        d.clients.forEach(function (v) {
          lines.push('    • ' + v.name + ': ' + fmt(v.rem) + ' ' + c + (periodActive ? ' (تحصيل الفترة: ' + fmt(v.paidPeriod) + ' ' + c + ')' : ''));
        });
        if (di < byDelegate.length - 1) lines.push('');
      });
    }
    lines.push(sep, labLine);
    text = lines.join('\n');
  } else if (type === 'tech') {
    var _document$getElementB4, _document$getElementB5;
    const from = ((_document$getElementB4 = document.getElementById('tr-rep-from')) === null || _document$getElementB4 === void 0 ? void 0 : _document$getElementB4.value) || '';
    const to = ((_document$getElementB5 = document.getElementById('tr-rep-to')) === null || _document$getElementB5 === void 0 ? void 0 : _document$getElementB5.value) || today();
    const filtered = _techReportSource().filter(function (r) {
      const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
      return (!from || d >= from) && (!to || d <= to);
    });
    const totals = {};
    const tMap = buildTechMap(filtered, '');
    Object.keys(tMap).forEach(function (name) {
      Object.entries(tMap[name]).forEach(function ([s, cd]) {
        if (!totals[name]) totals[name] = 0;
        totals[name] += _techAmt(cd, s, name);
      });
    });
    const grand = Object.values(totals).reduce(function (s, v) {
      return s + v;
    }, 0);
    const lines = ['🦷 ' + labLine, sep, '👨‍🔧 تقرير الفنيين', '📅 ' + (from || 'البداية') + ' ← ' + to, ''];
    Object.entries(totals).forEach(function (e) {
      lines.push('  • ' + e[0] + ': ' + fmt(e[1]) + ' ' + c);
    });
    lines.push(sep, '💰 الإجمالي: ' + fmt(grand) + ' ' + c, sep, labLine);
    text = lines.join('\n');
  } else if (type === 'salary') {
    var _document$getElementB6, _document$getElementB7;
    const from = ((_document$getElementB6 = document.getElementById('sal-from')) === null || _document$getElementB6 === void 0 ? void 0 : _document$getElementB6.value) || '';
    const to = ((_document$getElementB7 = document.getElementById('sal-to')) === null || _document$getElementB7 === void 0 ? void 0 : _document$getElementB7.value) || today();
    const ym = from ? from.slice(0, 7) : today().slice(0, 7);
    const employees = DB.get('employees') || [];
    let totNet = 0;
    const lines = ['🦷 ' + labLine, sep, '💰 تقرير الرواتب', '📅 ' + (from || 'البداية') + ' ← ' + to, ''];
    employees.forEach(function (emp) {
      const empArc = (DB.get('archive') || []).filter(function (r) {
        const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
        return (!from || d >= from) && (!to || d <= to) && r.technicians && Object.values(r.technicians).includes(emp.name);
      });
      const prod = empArc.reduce(function (s, r) {
        const stages = r.technicians ? Object.values(r.technicians).filter(function (v) {
          return v === emp.name;
        }).length : 0;
        const ts = r.technicians ? Object.values(r.technicians).filter(Boolean).length : 1;
        return s + +r.total * (stages / (ts || 1));
      }, 0);
      const pb = Math.round(prod * (emp.rate || 0) / 100);
      const att = getAttSummary(emp.id, from, to);
      // FIX #SALARY-HISTORY: نفس منطق التقرير الأساسي
      const net = Math.max(0, _empBaseForMonth(emp, ym) + pb + att.bonuses + att.allowances - att.totalDeduct);
      totNet += net;
      lines.push('  • ' + emp.name + ': ' + fmt(net) + ' ' + c);
    });
    lines.push(sep, '💰 إجمالي الرواتب: ' + fmt(totNet) + ' ' + c, sep, labLine);
    text = lines.join('\n');
  } else if (type === 'treasury') {
    var _document$getElementB8, _document$getElementB9;
    const from = ((_document$getElementB8 = document.getElementById('trep-from')) === null || _document$getElementB8 === void 0 ? void 0 : _document$getElementB8.value) || '';
    const to = ((_document$getElementB9 = document.getElementById('trep-to')) === null || _document$getElementB9 === void 0 ? void 0 : _document$getElementB9.value) || today();
    const list = (DB.get('treasury') || []).filter(function (t) {
      const d = t.date || '';
      return (!from || d >= from) && (!to || d <= to);
    });
    const tIn = list.filter(function (t) {
      return t.type === 'in';
    }).reduce(function (s, t) {
      return s + (+t.amount || 0);
    }, 0);
    const tOut = list.filter(function (t) {
      return t.type === 'out';
    }).reduce(function (s, t) {
      return s + (+t.amount || 0);
    }, 0);
    const net = tIn - tOut;
    text = ['🦷 ' + labLine, sep, '🏦 تقرير الخزنة', '📅 ' + (from || 'البداية') + ' ← ' + to, '', '📥 الوارد: ' + fmt(tIn) + ' ' + c, '📤 الصادر: ' + fmt(tOut) + ' ' + c, (net >= 0 ? '✅' : '🔴') + ' الصافي: ' + fmt(Math.abs(net)) + ' ' + c + (net < 0 ? ' (عجز)' : ' (فائض)'), sep, labLine].join('\n');
  }
  if (text) waOrCopy(text);else toast('لا توجد بيانات للنسخ', 'err');
}
// ======================================================
// PART 2 — DEPT WITHDRAWAL / DEPT INVENTORY / FIXED ASSETS / SPARE PARTS
// ======================================================

// ---- Helpers ----
function dwNextId() {
  const list = DB.get('dept_withdrawals') || [];
  const max = list.reduce((m, x) => Math.max(m, +x.id || 0), 0);
  return max + 1;
}
function diNextId() {
  const list = DB.get('dept_inventory') || [];
  const max = list.reduce((m, x) => Math.max(m, +x.id || 0), 0);
  return max + 1;
}
function faNextId() {
  const list = DB.get('fixed_assets') || [];
  const max = list.reduce((m, x) => Math.max(m, +x.id || 0), 0);
  return max + 1;
}
function spNextId() {
  const list = DB.get('spare_parts_consumption') || [];
  const max = list.reduce((m, x) => Math.max(m, +x.id || 0), 0);
  return max + 1;
}

// ============================================================
// 1. DEPT WITHDRAWAL — صرف الخامات للأقسام
// ============================================================
function openDeptWithdrawalModal(id) {
  refreshDeptDropdowns();
  if (!can('dept-withdrawal.add')) {
    toast('ليس لديك صلاحية لإضافة صرف للأقسام', 'err');
    return;
  }
  const c = cur();
  document.getElementById('dw-cur').textContent = c;
  if (id) {
    const rec = (DB.get('dept_withdrawals') || []).find(x => x.id == id);
    if (!rec) return;
    document.getElementById('dw-modal-title').textContent = 'تعديل الصرف #' + id;
    document.getElementById('dw-date').value = rec.date || today();
    document.getElementById('dw-dept').value = rec.dept || '';
    document.getElementById('dw-notes').value = rec.notes || '';
    document.getElementById('dw-items-tb').innerHTML = '';
    (rec.items || []).forEach(it => addDwItem(it));
    document.getElementById('dw-items-tb').dataset.editId = id;
  } else {
    document.getElementById('dw-modal-title').textContent = 'صرف خامات للقسم';
    document.getElementById('dw-date').value = today();
    document.getElementById('dw-dept').value = '';
    document.getElementById('dw-notes').value = '';
    document.getElementById('dw-items-tb').innerHTML = '';
    document.getElementById('dw-items-tb').dataset.editId = '';
    addDwItem();
  }
  calcDwTotal();
  openOv('ov-dept-withdrawal');
}
function addDwItem(it) {
  const id = Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const tb = document.getElementById('dw-items-tb');
  const tr = document.createElement('tr');
  tr.id = 'dwrow-' + id;
  tr.innerHTML = `
    <td style="padding:5px;min-width:200px">
      <div style="position:relative">
        <input id="dwsearch-${id}" type="text" value="${it ? esc(it.name) : ''}" placeholder="ابحث أو اكتب الخامة..." autocomplete="off"
          oninput="onDwSearch('${id}')" onfocus="onDwSearch('${id}')"
          onblur="setTimeout(()=>hideDwDrop('${id}'),200)"
          style="width:100%;background:var(--bg3);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:12px">
        <div id="dwdrop-${id}" style="display:none;position:absolute;top:100%;right:0;left:0;background:var(--bg2);border:1px solid var(--border2);border-radius:8px;z-index:999;max-height:180px;overflow-y:auto;box-shadow:0 4px 20px rgba(0,0,0,.3)"></div>
        <input type="hidden" id="dwmat-${id}" value="${it ? esc(it.name) : ''}">
      </div>
    </td>
    <td style="padding:5px"><input type="number" min="0" step="0.001" value="${it ? it.qty : ''}" class="dw-qty" id="dwqty-${id}" oninput="_updateDwPriceEstimate('${id}',(document.getElementById('dwmat-${id}')||{}).value||(document.getElementById('dwsearch-${id}')||{}).value||'');calcDwTotal()" style="width:80px;background:var(--bg3);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:12px"></td>
    <td style="padding:5px"><input type="text" value="${it ? esc(it.unit) : ''}" id="dwunit-${id}" class="dw-unit" style="width:65px;background:var(--bg3);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:12px"></td>
    <td style="padding:5px"><input type="number" min="0" step="0.01" value="${it ? it.price : ''}" id="dwprice-${id}" class="dw-price" readonly title="تقدير أولي — سيُستبدل تلقائياً بتكلفة FIFO الحقيقية عند الحفظ" style="width:90px;background:var(--bg3);border:1px solid var(--gold);color:var(--gold2);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:12px;font-weight:700;cursor:not-allowed" placeholder="FIFO تلقائي"></td>
    <td style="padding:5px;font-size:12px;font-weight:700;color:var(--gold2);min-width:70px" id="dwline-${id}">0.00</td>
    <td style="padding:5px"><button class="btn btn-sm" style="background:var(--red);color:#fff;padding:4px 8px" onclick="document.getElementById('dwrow-${id}').remove();calcDwTotal()">✕</button></td>`;
  tb.appendChild(tr);
  // إذا كان تعديلاً — ملء القيم
  if (it && it.name) {
    document.getElementById('dwmat-' + id).value = it.name;
    document.getElementById('dwsearch-' + id).value = it.name;
    document.getElementById('dwprice-' + id).value = it.price || '';
    document.getElementById('dwunit-' + id).value = it.unit || '';
  }
  calcDwTotal();
}
function onDwSearch(id) {
  const inp = document.getElementById('dwsearch-' + id);
  const drop = document.getElementById('dwdrop-' + id);
  const q = (inp.value || '').trim().toLowerCase();
  const inv = DB.get('inventory') || [];
  const results = q.length >= 1 ? inv.filter(x => x.name.toLowerCase().includes(q)) : inv;
  if (!results.length && q.length < 1) {
    drop.style.display = 'none';
    return;
  }
  drop.innerHTML = results.slice(0, 30).map(x => {
    // أحضر سعر آخر دفعة FIFO
    const batches = DB.get('batches') || [];
    const lastBatch = batches.filter(b => b.material === x.name && (b.qtyRemaining || b.remaining || 0) > 0).sort((a, b) => new Date(a.entryDate || a.date) - new Date(b.entryDate || b.date))[0];
    const priceHint = lastBatch ? `| سعر FIFO: ${fmt(lastBatch.unitCost || 0)}` : '';
    return `<div onclick="selectDwMat('${id}','${esc(x.name)}')" style="padding:8px 12px;font-size:12px;cursor:pointer;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center" onmouseover="this.style.background='var(--bg3)'" onmouseout="this.style.background=''">
      <span>${esc(x.name)}</span>
      <span style="font-size:10px;color:var(--text3)">${x.unit || ''} رصيد:${x.qty || 0} ${priceHint}</span>
    </div>`;
  }).join('');
  drop.style.display = 'block';
}
function selectDwMat(id, name) {
  document.getElementById('dwmat-' + id).value = name;
  document.getElementById('dwsearch-' + id).value = name;
  document.getElementById('dwdrop-' + id).style.display = 'none';
  // ملء الوحدة تلقائياً
  const inv = DB.get('inventory') || [];
  const item = inv.find(x => x.name === name);
  if (item) document.getElementById('dwunit-' + id).value = item.unit || '';
  _updateDwPriceEstimate(id, name);
  calcDwTotal();
}

// تقدير سعر مرجّح بناءً على الكمية المدخلة فعلياً، بمحاكاة نفس ترتيب FIFO
// (تقدير للعرض فقط — السعر الحقيقي المسجَّل يُحسب لاحقاً في _applyDeptWithdrawalFIFO)
function _updateDwPriceEstimate(id, name) {
  var _document$getElementB0;
  const priceEl = document.getElementById('dwprice-' + id);
  if (!priceEl) return;
  if (!name) {
    priceEl.value = '';
    priceEl.title = 'اختر الخامة أولاً';
    return;
  }
  const qty = +((_document$getElementB0 = document.getElementById('dwqty-' + id)) === null || _document$getElementB0 === void 0 ? void 0 : _document$getElementB0.value) || 0;
  const batches = DB.get('batches') || [];
  const itemBatches = batches.filter(b => b.material === name && (b.qtyRemaining || 0) > 0 && b.status !== 'exhausted').sort((a, b) => new Date(a.entryDate || a.date) - new Date(b.entryDate || b.date));
  if (!itemBatches.length) {
    priceEl.value = 0;
    priceEl.title = 'لا يوجد رصيد دفعات لهذه الخامة';
    return;
  }
  if (qty <= 0) {
    // لا توجد كمية بعد — اعرض سعر أقدم دفعة كإرشاد مبدئي فقط
    priceEl.value = itemBatches[0].unitCost || 0;
    priceEl.title = 'سعر أقدم دفعة (FIFO) — تقدير مبدئي حتى إدخال الكمية';
    return;
  }
  let remaining = qty,
    cost = 0;
  itemBatches.forEach(b => {
    if (remaining <= 0) return;
    const deduct = Math.min(remaining, b.qtyRemaining || 0);
    cost += deduct * (+b.unitCost || 0);
    remaining -= deduct;
  });
  if (remaining > 0) {
    // الكمية أكبر من الرصيد المتاح — أكمل التقدير على آخر سعر دفعة معروف
    const lastCost = itemBatches[itemBatches.length - 1].unitCost || 0;
    cost += remaining * lastCost;
  }
  priceEl.value = (cost / qty).toFixed(2);
  priceEl.title = 'متوسط FIFO مرجّح لهذه الكمية (تقدير — التكلفة الفعلية تُحسب عند الحفظ)';
}
function hideDwDrop(id) {
  const d = document.getElementById('dwdrop-' + id);
  if (d) d.style.display = 'none';
}

// FIX #CLEANUP-DEAD-FEATURE: حُذفت onDwItemChange — موثّقة بتعليقها الأصلي
// "legacy — kept for compatibility" وغير مستدعاة من أي onchange فعلي بالـHTML.

function calcDwTotal() {
  let total = 0;
  document.querySelectorAll('#dw-items-tb tr[id^="dwrow-"]').forEach(tr => {
    var _document$getElementB1, _document$getElementB10;
    const rowId = tr.id.replace('dwrow-', '');
    const qty = +((_document$getElementB1 = document.getElementById('dwqty-' + rowId)) === null || _document$getElementB1 === void 0 ? void 0 : _document$getElementB1.value) || 0;
    const price = +((_document$getElementB10 = document.getElementById('dwprice-' + rowId)) === null || _document$getElementB10 === void 0 ? void 0 : _document$getElementB10.value) || 0;
    const lt = qty * price;
    const ltEl = document.getElementById('dwline-' + rowId);
    if (ltEl) ltEl.textContent = fmt(lt);
    total += lt;
  });
  const el = document.getElementById('dw-total');
  if (el) el.textContent = fmt(total);
}
function saveDeptWithdrawal() {
  if (!can('dept-withdrawal.add')) {
    toast('ليس لديك صلاحية إضافة صرف الأقسام', 'err');
    return;
  }
  const date = document.getElementById('dw-date').value;
  const dept = document.getElementById('dw-dept').value;
  if (!date || !dept) {
    toast('التاريخ والقسم مطلوبان', 'err');
    return;
  }
  const items = [];
  let valid = true;
  document.querySelectorAll('#dw-items-tb tr[id^="dwrow-"]').forEach(tr => {
    var _document$getElementB11, _document$getElementB12, _document$getElementB13, _document$getElementB14, _document$getElementB15;
    const rowId = tr.id.replace('dwrow-', '');
    const name = ((_document$getElementB11 = document.getElementById('dwmat-' + rowId)) === null || _document$getElementB11 === void 0 ? void 0 : _document$getElementB11.value) || ((_document$getElementB12 = document.getElementById('dwsearch-' + rowId)) === null || _document$getElementB12 === void 0 ? void 0 : _document$getElementB12.value) || '';
    const qty = +((_document$getElementB13 = document.getElementById('dwqty-' + rowId)) === null || _document$getElementB13 === void 0 ? void 0 : _document$getElementB13.value) || 0;
    const unit = ((_document$getElementB14 = document.getElementById('dwunit-' + rowId)) === null || _document$getElementB14 === void 0 ? void 0 : _document$getElementB14.value) || '';
    // السعر المعروض هنا تقديري فقط (آخر سعر FIFO معروف وقت الاختيار) — سيُستبدل تلقائياً
    // بالتكلفة الحقيقية المرجّحة من الدفعات الفعلية داخل _applyDeptWithdrawalFIFO أدناه
    const price = +((_document$getElementB15 = document.getElementById('dwprice-' + rowId)) === null || _document$getElementB15 === void 0 ? void 0 : _document$getElementB15.value) || 0;
    if (!name || qty <= 0) {
      valid = false;
      return;
    }
    items.push({
      name,
      qty,
      unit,
      price,
      total: qty * price
    });
  });
  if (!valid || items.length === 0) {
    toast('أضف صنفاً واحداً على الأقل بكمية صحيحة', 'err');
    return;
  }
  const total = items.reduce((s, x) => s + x.total, 0);
  const notes = document.getElementById('dw-notes').value;
  const tb = document.getElementById('dw-items-tb');
  const editId = tb.dataset.editId ? +tb.dataset.editId : null;
  const list = DB.get('dept_withdrawals') || [];
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx >= 0) {
      _revertDeptWithdrawalFIFO(list[idx]);
      list[idx] = _objectSpread(_objectSpread({}, list[idx]), {}, {
        date,
        dept,
        items,
        total,
        notes,
        updatedAt: Date.now()
      });
      // تُحدِّث items[].price/total و list[idx].total بالتكلفة الحقيقية من FIFO (بالمرجع)
      _applyDeptWithdrawalFIFO(list[idx]);
    }
  } else {
    const rec = {
      id: dwNextId(),
      date,
      dept,
      items,
      total,
      notes,
      createdAt: Date.now()
    };
    list.push(rec);
    // تُحدِّث items[].price/total و rec.total بالتكلفة الحقيقية من FIFO (بالمرجع)
    _applyDeptWithdrawalFIFO(rec);
  }
  DB.set('dept_withdrawals', list);
  closeOv('ov-dept-withdrawal');
  renderDeptWithdrawals();
  toast('✅ تم حفظ الصرف — التكلفة محسوبة تلقائياً بسعر FIFO الحقيقي');
}
function _applyDeptWithdrawalFIFO(rec) {
  const batches = DB.get('batches') || [];
  const inventory = DB.get('inventory') || [];
  const log = []; // سجل التوزيع للـ revert الدقيق
  (rec.items || []).forEach(it => {
    let remaining = it.qty;
    const itLog = [];
    let actualCost = 0; // التكلفة الحقيقية المرجّحة من أسعار الدفعات الفعلية
    // خصم FIFO من أقدم دفعة (material + qtyRemaining هي الحقول الصحيحة)
    const itemBatches = batches.filter(b => b.material === it.name && (b.qtyRemaining || 0) > 0 && b.status !== 'exhausted').sort((a, b) => new Date(a.entryDate || a.date) - new Date(b.entryDate || b.date));
    let lastUnitCost = 0;
    itemBatches.forEach(b => {
      if (remaining <= 0) return;
      const deduct = Math.min(remaining, b.qtyRemaining || 0);
      b.qtyUsed = (+b.qtyUsed || 0) + deduct;
      b.qtyRemaining = (b.qtyRemaining || 0) - deduct;
      if (b.qtyRemaining <= 0) b.status = 'exhausted';
      itLog.push({
        batchId: b.id,
        deducted: deduct,
        unitCost: +b.unitCost || 0
      });
      actualCost += deduct * (+b.unitCost || 0);
      lastUnitCost = +b.unitCost || 0;
      remaining -= deduct;
    });
    // لو الكمية المطلوبة أكبر من إجمالي المتاح في الدفعات (رصيد ناقص):
    // نكمّل الباقي على آخر سعر دفعة معروف بدل تجاهله بصمت (يحافظ على دقة التكلفة قدر الإمكان)
    if (remaining > 0) {
      const fallbackCost = lastUnitCost || it.price || 0;
      actualCost += remaining * fallbackCost;
      itLog.push({
        batchId: null,
        deducted: remaining,
        unitCost: fallbackCost,
        shortfall: true
      });
      remaining = 0;
    }
    // خصم من رصيد المخزون
    const invItem = inventory.find(x => x.name === it.name);
    if (invItem) invItem.qty = Math.max(0, (+invItem.qty || 0) - it.qty);
    // حدّث الصنف بالتكلفة الحقيقية والسعر الفعلي (متوسط مرجّح) بدل القيمة المُدخلة يدوياً
    it.total = actualCost;
    it.price = it.qty > 0 ? actualCost / it.qty : 0;
    log.push({
      name: it.name,
      qty: it.qty,
      cost: actualCost,
      batches: itLog
    });
  });
  // أعد حساب إجمالي السجل بعد تحديث تكلفة كل صنف
  rec.total = (rec.items || []).reduce((s, x) => s + (+x.total || 0), 0);
  // احفظ سجل التوزيع داخل السجل نفسه لاستخدامه في الـ revert
  rec._fifoLog = log;
  DB.set('batches', batches);
  DB.set('inventory', inventory);
}
function _revertDeptWithdrawalFIFO(rec) {
  const batches = DB.get('batches') || [];
  const inventory = DB.get('inventory') || [];
  // revert دقيق: نرجع كل دفعة بالضبط
  if (rec._fifoLog && rec._fifoLog.length) {
    rec._fifoLog.forEach(itLog => {
      itLog.batches.forEach(bl => {
        const b = batches.find(x => x.id === bl.batchId);
        if (b) {
          b.qtyRemaining = (b.qtyRemaining || 0) + bl.deducted;
          b.qtyUsed = Math.max(0, (+b.qtyUsed || 0) - bl.deducted);
          if (b.qtyRemaining > 0) b.status = 'active';
        }
      });
      const invItem = inventory.find(x => x.name === itLog.name);
      if (invItem) invItem.qty = (+invItem.qty || 0) + itLog.qty;
    });
  } else {
    // fallback للسجلات القديمة بدون _fifoLog
    (rec.items || []).forEach(it => {
      const invItem = inventory.find(x => x.name === it.name);
      if (invItem) invItem.qty = (+invItem.qty || 0) + it.qty;
    });
  }
  DB.set('batches', batches);
  DB.set('inventory', inventory);
}
function renderDeptWithdrawals() {
  var _document$getElementB16;
  // تحديث قائمة الأقسام من الـ map
  const _dwf = document.getElementById('dw-filter-dept');
  if (_dwf) {
    const _sv = _dwf.value;
    _dwf.innerHTML = '<option value="">جميع الأقسام</option>';
    getDeptNames().forEach(d => {
      const o = document.createElement('option');
      o.value = d;
      o.textContent = d;
      _dwf.appendChild(o);
    });
    if (_sv) _dwf.value = _sv;
  }
  const list = DB.get('dept_withdrawals') || [];
  const filterDept = ((_document$getElementB16 = document.getElementById('dw-filter-dept')) === null || _document$getElementB16 === void 0 ? void 0 : _document$getElementB16.value) || '';
  const c = cur();
  // Stats
  const total = list.reduce((s, x) => s + x.total, 0);
  const byDept = {};
  list.forEach(x => {
    byDept[x.dept] = (byDept[x.dept] || 0) + x.total;
  });
  const topDept = Object.entries(byDept).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('dw-stats').innerHTML = `
    <div class="stat" style="--c:var(--blue)"><label>إجمالي عمليات الصرف</label><div class="val">${list.length}</div></div>
    <div class="stat" style="--c:var(--gold)"><label>إجمالي قيمة الصرف</label><div class="val">${fmt(total)}</div><div class="sub">${c}</div></div>
    <div class="stat" style="--c:var(--orange)"><label>أعلى قسم استهلاكاً</label><div class="val" style="font-size:15px">${topDept ? topDept[0] : '—'}</div><div class="sub">${topDept ? fmt(topDept[1]) + ' ' + c : '—'}</div></div>`;
  const filtered = filterDept ? list.filter(x => x.dept === filterDept) : list;
  const tb = document.getElementById('dw-tb');
  tb.innerHTML = filtered.sort((a, b) => b.createdAt - a.createdAt).map(r => {
    var _r$items;
    return `
    <tr>
      <td><strong>#${r.id}</strong></td>
      <td>${r.date || '—'}</td>
      <td>${badge(r.dept, 'bg-purple')}</td>
      <td>${((_r$items = r.items) === null || _r$items === void 0 ? void 0 : _r$items.length) || 0} صنف</td>
      <td style="color:var(--gold2);font-weight:700">${fmt(r.total)} ${c}</td>
      <td style="color:var(--text2);font-size:11px">${esc(r.notes || '—')}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="showDwDetails(${r.id})">📋 تفاصيل</button> <button class="btn btn-ghost btn-sm" onclick="openDeptWithdrawalModal(${r.id})">✏️</button> <button class="btn btn-sm" style="background:var(--red);color:#fff" onclick="delDeptWithdrawal(${r.id})">🗑️</button></td>
    </tr>`;
  }).join('');
  document.getElementById('dw-empty').style.display = filtered.length ? 'none' : 'block';
}
function showDwDetails(id) {
  const rec = (DB.get('dept_withdrawals') || []).find(x => x.id == id);
  if (!rec) return;
  const c = cur();
  document.getElementById('dw-details-body').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px">
      <div class="ibox"><div class="irow"><label>رقم الصرف</label><span>#${rec.id}</span></div></div>
      <div class="ibox"><div class="irow"><label>التاريخ</label><span>${rec.date || '—'}</span></div></div>
      <div class="ibox"><div class="irow"><label>القسم</label><span>${badge(rec.dept, 'bg-purple')}</span></div></div>
    </div>
    <table style="width:100%;border-collapse:collapse">
      <thead style="background:var(--bg3)"><tr><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">الصنف</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">الكمية</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">الوحدة</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">سعر الوحدة</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">الإجمالي</th></tr></thead>
      <tbody>${(rec.items || []).map(it => `<tr><td style="padding:8px;font-size:12px">${esc(it.name)}</td><td style="padding:8px;font-size:12px">${it.qty}</td><td style="padding:8px;font-size:12px">${esc(it.unit || '—')}</td><td style="padding:8px;font-size:12px">${fmt(it.price)} ${c}</td><td style="padding:8px;font-size:12px;font-weight:700;color:var(--gold2)">${fmt(it.total)} ${c}</td></tr>`).join('')}</tbody>
    </table>
    <div style="text-align:left;margin-top:10px;font-size:14px;font-weight:800;padding:10px;background:var(--bg3);border-radius:7px">الإجمالي الكلي: <span style="color:var(--gold2)">${fmt(rec.total)} ${c}</span></div>
    ${rec.notes ? `<div style="margin-top:8px;font-size:12px;color:var(--text2)">ملاحظات: ${esc(rec.notes)}</div>` : ''}`;
  openOv('ov-dw-details');
}
function delDeptWithdrawal(id) {
  if (!can('dept-withdrawal.delete')) {
    toast('ليس لديك صلاحية حذف صرف الأقسام', 'err');
    return;
  }
  confirm2('حذف عملية الصرف #' + id + '؟', () => {
    const list = DB.get('dept_withdrawals') || [];
    const rec = list.find(x => x.id === id);
    if (rec) _revertDeptWithdrawalFIFO(rec);
    DB.set('dept_withdrawals', list.filter(x => x.id !== id));
    renderDeptWithdrawals();
    toast('تم الحذف');
  });
}

// ============================================================
// 2. DEPT INVENTORY — جرد الأقسام الدوري
// ============================================================
function openDeptInventoryModal() {
  refreshDeptDropdowns();
  document.getElementById('di-dept').value = '';
  document.getElementById('di-from').value = '';
  document.getElementById('di-to').value = today();
  document.getElementById('di-notes').value = '';
  document.getElementById('di-items-tb').innerHTML = '';
  document.getElementById('di-items-section').style.display = 'none';
  document.getElementById('di-empty-msg').style.display = 'block';
  openOv('ov-dept-inventory');
}
function loadDeptInventoryItems() {
  const dept = document.getElementById('di-dept').value;
  const from = document.getElementById('di-from').value;
  const to = document.getElementById('di-to').value;
  if (!dept || !from || !to) {
    document.getElementById('di-items-section').style.display = 'none';
    document.getElementById('di-empty-msg').style.display = 'block';
    return;
  }
  // Get withdrawals for this dept in this period
  const withdrawals = (DB.get('dept_withdrawals') || []).filter(r => r.dept === dept && r.date >= from && r.date <= to);
  // Get inventory for type info
  const invMap = {};
  (DB.get('inventory') || []).forEach(x => {
    invMap[x.name] = x.type || '';
  });
  // Aggregate by item — separate raw/semi from spare-parts
  const byItem = {};
  const bySpare = {};
  withdrawals.forEach(r => {
    (r.items || []).forEach(it => {
      const tp = invMap[it.name] || '';
      const target = tp === 'قطعة غيار إنتاجية' ? bySpare : byItem;
      if (!target[it.name]) target[it.name] = {
        name: it.name,
        unit: it.unit || '',
        withdrawn: 0,
        totalCost: 0,
        type: tp
      };
      target[it.name].withdrawn += it.qty;
      target[it.name].totalCost += it.total;
    });
  });
  const items = Object.values(byItem);
  const spareItems = Object.values(bySpare);
  if (!items.length && !spareItems.length) {
    document.getElementById('di-items-section').style.display = 'none';
    document.getElementById('di-empty-msg').style.display = 'block';
    document.getElementById('di-empty-msg').textContent = 'لا يوجد صرف لهذا القسم في الفترة المحددة';
    return;
  }
  document.getElementById('di-empty-msg').style.display = 'none';
  document.getElementById('di-items-section').style.display = 'block';
  // render raw/semi rows
  const tb = document.getElementById('di-items-tb');
  tb.innerHTML = items.map((it, i) => `
    <tr>
      <td style="padding:7px;font-size:12px;font-weight:600">${esc(it.name)}<br><span style="font-size:9px;color:var(--text3)">${esc(it.type || 'خامة')}</span></td>
      <td style="padding:7px;font-size:12px">${esc(it.unit)}</td>
      <td style="padding:7px;font-size:12px;color:var(--blue2)">${fmt(it.withdrawn)}</td>
      <td style="padding:7px"><input type="number" min="0" step="0.001" value="" class="di-actual" data-withdrawn="${it.withdrawn}" data-cost="${it.withdrawn > 0 ? it.totalCost / it.withdrawn : 0}" style="width:90px;background:var(--bg3);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:12px" oninput="calcDiTotals()" placeholder="0"></td>
      <td style="padding:7px;font-size:12px;font-weight:700;color:var(--orange)" class="di-consumed">—</td>
      <td style="padding:7px;font-size:12px;font-weight:700;color:var(--teal)" class="di-cost">—</td>
      <td style="padding:7px"><input type="text" placeholder="ملاحظات..." style="width:100px;background:var(--bg3);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:11px" class="di-item-note"></td>
    </tr>`).join('');
  tb.dataset.items = JSON.stringify(items);
  // render spare parts rows
  const stb = document.getElementById('di-spare-tb');
  const spEmpty = document.getElementById('di-spare-empty');
  if (spareItems.length) {
    stb.innerHTML = spareItems.map((it, i) => `
      <tr>
        <td style="padding:7px;font-size:12px;font-weight:600">${esc(it.name)}<br><span style="font-size:9px;color:var(--orange)">قطعة غيار إنتاجية</span></td>
        <td style="padding:7px;font-size:12px">${esc(it.unit)}</td>
        <td style="padding:7px;font-size:12px;color:var(--blue2)">${fmt(it.withdrawn)}</td>
        <td style="padding:7px"><input type="number" min="0" step="0.001" value="" class="di-spare-actual" data-withdrawn="${it.withdrawn}" data-cost="${it.withdrawn > 0 ? it.totalCost / it.withdrawn : 0}" style="width:90px;background:var(--bg3);border:1px solid rgba(249,115,22,.3);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:12px" oninput="calcDiTotals()" placeholder="0"></td>
        <td style="padding:7px;font-size:12px;font-weight:700;color:var(--orange)" class="di-spare-consumed">—</td>
        <td style="padding:7px;font-size:12px;font-weight:700;color:var(--orange)" class="di-spare-cost">—</td>
        <td style="padding:7px"><input type="text" placeholder="ملاحظات..." style="width:100px;background:var(--bg3);border:1px solid var(--border);color:var(--text);padding:5px 8px;border-radius:6px;font-family:Cairo,sans-serif;font-size:11px" class="di-spare-note"></td>
      </tr>`).join('');
    stb.dataset.items = JSON.stringify(spareItems);
    if (spEmpty) spEmpty.style.display = 'none';
  } else {
    stb.innerHTML = '';
    stb.dataset.items = '[]';
    if (spEmpty) spEmpty.style.display = 'block';
  }
  calcDiTotals();
}
function calcDiTotals() {
  const c = cur();
  let totalConsumed = 0;
  let totalRawCost = 0;
  document.querySelectorAll('#di-items-tb tr').forEach(tr => {
    const inp = tr.querySelector('.di-actual');
    if (!inp) return;
    const actual = +inp.value || 0;
    const withdrawn = +inp.dataset.withdrawn || 0;
    const unitCost = +inp.dataset.cost || 0;
    const consumed = Math.max(0, withdrawn - actual);
    const cost = consumed * unitCost;
    tr.querySelector('.di-consumed').textContent = fmt(consumed);
    tr.querySelector('.di-cost').textContent = fmt(cost) + ' ' + c;
    totalConsumed += consumed;
    totalRawCost += cost;
  });
  let totalSpareCost = 0;
  document.querySelectorAll('#di-spare-tb tr').forEach(tr => {
    const inp = tr.querySelector('.di-spare-actual');
    if (!inp) return;
    const actual = +inp.value || 0;
    const withdrawn = +inp.dataset.withdrawn || 0;
    const unitCost = +inp.dataset.cost || 0;
    const consumed = Math.max(0, withdrawn - actual);
    const cost = consumed * unitCost;
    tr.querySelector('.di-spare-consumed').textContent = fmt(consumed);
    tr.querySelector('.di-spare-cost').textContent = fmt(cost) + ' ' + c;
    totalSpareCost += cost;
  });
  const grandTotal = totalRawCost + totalSpareCost;
  const el1 = document.getElementById('di-consumed-total');
  const el2 = document.getElementById('di-cost-total');
  const el3 = document.getElementById('di-spare-cost-total');
  const el4 = document.getElementById('di-grand-total');
  if (el1) el1.textContent = fmt(totalConsumed);
  if (el2) el2.textContent = fmt(totalRawCost) + ' ' + c;
  if (el3) el3.textContent = fmt(totalSpareCost) + ' ' + c;
  if (el4) el4.textContent = fmt(grandTotal) + ' ' + c;
}
function saveDeptInventory() {
  if (!can('dept-inventory.add')) {
    toast('ليس لديك صلاحية إضافة جرد الأقسام', 'err');
    return;
  }
  const dept = document.getElementById('di-dept').value;
  const from = document.getElementById('di-from').value;
  const to = document.getElementById('di-to').value;
  const notes = document.getElementById('di-notes').value;
  if (!dept || !from || !to) {
    toast('القسم والفترة مطلوبة', 'err');
    return;
  }
  const tb = document.getElementById('di-items-tb');
  const stb = document.getElementById('di-spare-tb');
  if (!tb.children.length && !stb.children.length) {
    toast('لا توجد أصناف', 'err');
    return;
  }
  const items = [];
  const c = cur();
  // حفظ الخامات
  document.querySelectorAll('#di-items-tb tr').forEach((tr, i) => {
    var _tr$querySelector, _tr$querySelector2;
    const allItems = JSON.parse(tb.dataset.items || '[]');
    const it = allItems[i];
    if (!it) return;
    const actual = +((_tr$querySelector = tr.querySelector('.di-actual')) === null || _tr$querySelector === void 0 ? void 0 : _tr$querySelector.value) || 0;
    const consumed = Math.max(0, it.withdrawn - actual);
    const unitCost = it.withdrawn > 0 ? it.totalCost / it.withdrawn : 0;
    const cost = consumed * unitCost;
    const note = ((_tr$querySelector2 = tr.querySelector('.di-item-note')) === null || _tr$querySelector2 === void 0 ? void 0 : _tr$querySelector2.value) || '';
    items.push({
      name: it.name,
      unit: it.unit,
      withdrawn: it.withdrawn,
      actual,
      consumed,
      cost,
      note,
      itemType: 'raw'
    });
  });
  // حفظ قطع الغيار الإنتاجية
  const spareItems = [];
  document.querySelectorAll('#di-spare-tb tr').forEach((tr, i) => {
    var _tr$querySelector3, _tr$querySelector4;
    const allSpares = JSON.parse(stb.dataset.items || '[]');
    const it = allSpares[i];
    if (!it) return;
    const actual = +((_tr$querySelector3 = tr.querySelector('.di-spare-actual')) === null || _tr$querySelector3 === void 0 ? void 0 : _tr$querySelector3.value) || 0;
    const consumed = Math.max(0, it.withdrawn - actual);
    const unitCost = it.withdrawn > 0 ? it.totalCost / it.withdrawn : 0;
    const cost = consumed * unitCost;
    const note = ((_tr$querySelector4 = tr.querySelector('.di-spare-note')) === null || _tr$querySelector4 === void 0 ? void 0 : _tr$querySelector4.value) || '';
    spareItems.push({
      name: it.name,
      unit: it.unit,
      withdrawn: it.withdrawn,
      actual,
      consumed,
      cost,
      note,
      itemType: 'spare'
    });
  });
  const totalWithdrawn = items.reduce((s, x) => s + x.withdrawn, 0);
  const totalConsumed = items.reduce((s, x) => s + x.consumed, 0);
  const totalCost = items.reduce((s, x) => s + x.cost, 0);
  const totalSpareCost = spareItems.reduce((s, x) => s + x.cost, 0);
  const grandTotal = totalCost + totalSpareCost;

  // ── حساب اليونت من الأرشيف تلقائياً ──
  const archive = DB.get('archive') || [];
  const prices = DB.get('prices') || [];
  // جلب فئات الإنتاج المرتبطة بهذا القسم من جدول الربط
  const linkedCats = getCatsForDept(dept);
  const deptUnits = archive.filter(r => {
    const rd = r.date || r.archivedAt && _localDay(r.archivedAt) || '';
    if (rd < from || rd > to) return false;
    if (!linkedCats.length) {
      // fallback اذا لم يعرف الربط بعد
      const pr = prices.find(p => p.name === r.product || p.id === r.productId);
      const cat = (pr === null || pr === void 0 ? void 0 : pr.prodCat) || '';
      return cat === dept || r.product === dept || r.productCat === dept;
    }
    // الربط الصحيح بالـ map
    const pr = prices.find(p => p.name === r.product || p.id === r.productId);
    const cat = (pr === null || pr === void 0 ? void 0 : pr.prodCat) || getProductionCat(r.product) || '';
    return linkedCats.includes(cat);
  }).reduce((s, r) => s + (+r.qty || +r.count || 1), 0);
  const costPerUnit = deptUnits > 0 ? grandTotal / deptUnits : 0;
  const rec = {
    id: diNextId(),
    dept,
    from,
    to,
    notes,
    items,
    spareItems,
    totalWithdrawn,
    totalConsumed,
    totalCost,
    totalSpareCost,
    grandTotal,
    // ── بيانات التكلفة بالوحدة ──
    archiveUnits: deptUnits,
    costPerUnit,
    createdAt: Date.now()
  };
  const list = DB.get('dept_inventory') || [];
  list.push(rec);
  DB.set('dept_inventory', list);
  closeOv('ov-dept-inventory');
  renderDeptInventory();
  const unitMsg = deptUnits > 0 ? ` | تكلفة اليونت: ${fmt(costPerUnit)} ج.م (${deptUnits} وحدة)` : '';
  toast(`✅ تم حفظ الجرد — إجمالي التكلفة: ${fmt(grandTotal)} ${c}${unitMsg}`);
}
function renderDeptInventory() {
  var _document$getElementB17, _document$getElementB18, _document$getElementB19, _document$getElementB20;
  qdrInjectBar('di-filter-from', 'di-filter-to', 'renderDeptInventory');
  // تحديث قائمة الأقسام من الـ map
  const _dif = document.getElementById('di-filter-dept');
  if (_dif) {
    const _sv = _dif.value;
    _dif.innerHTML = '<option value="">الكل</option>';
    getDeptNames().forEach(d => {
      const o = document.createElement('option');
      o.value = d;
      o.textContent = d;
      _dif.appendChild(o);
    });
    if (_sv) _dif.value = _sv;
  }
  if (!can('dept-inventory.view')) {
    toast('ليس لديك صلاحية لعرض جرد الأقسام', 'err');
    return;
  }
  const list = DB.get('dept_inventory') || [];
  const filterDept = ((_document$getElementB17 = document.getElementById('di-filter-dept')) === null || _document$getElementB17 === void 0 ? void 0 : _document$getElementB17.value) || '';
  const filterFrom = ((_document$getElementB18 = document.getElementById('di-filter-from')) === null || _document$getElementB18 === void 0 ? void 0 : _document$getElementB18.value) || '';
  const filterTo = ((_document$getElementB19 = document.getElementById('di-filter-to')) === null || _document$getElementB19 === void 0 ? void 0 : _document$getElementB19.value) || today();
  if (!((_document$getElementB20 = document.getElementById('di-filter-to')) !== null && _document$getElementB20 !== void 0 && _document$getElementB20.value)) {
    const el = document.getElementById('di-filter-to');
    if (el) el.value = today();
  }
  const c = cur();
  const filtered = list.filter(r => {
    if (filterDept && r.dept !== filterDept) return false;
    if (filterFrom && r.to < filterFrom) return false;
    if (filterTo && r.from > filterTo) return false;
    return true;
  });
  const totalRawCost = filtered.reduce((s, x) => s + (+x.totalCost || 0), 0);
  const totalSpareCost = filtered.reduce((s, x) => s + (+x.totalSpareCost || 0), 0);
  const totalGrand = totalRawCost + totalSpareCost;
  document.getElementById('di-stats').innerHTML = `
    <div class="stat" style="--c:var(--blue)"><label>سجلات الجرد</label><div class="val">${filtered.length}</div></div>
    <div class="stat" style="--c:var(--teal)"><label>تكلفة الخامات</label><div class="val">${fmt(totalRawCost)}</div><div class="sub">${c}</div></div>
    <div class="stat" style="--c:var(--orange)"><label>تكلفة قطع الغيار</label><div class="val">${fmt(totalSpareCost)}</div><div class="sub">${c}</div></div>
    <div class="stat" style="--c:var(--gold)"><label>إجمالي التكاليف</label><div class="val">${fmt(totalGrand)}</div><div class="sub">${c}</div></div>`;
  const tb = document.getElementById('di-tb');
  // تحديث header الجدول
  const tbl = tb.closest('table');
  if (tbl) {
    const thead = tbl.querySelector('thead tr');
    if (thead && thead.cells.length < 9) {
      thead.innerHTML = '<th>رقم الجرد</th><th>التاريخ</th><th>القسم</th><th>الفترة</th><th>إجمالي المسحوب</th><th>إجمالي المستهلك</th><th>تكلفة الخامات</th><th>تكلفة قط.غيار</th><th>الإجمالي الكلي</th><th style="color:var(--gold2)">📦 اليونت</th><th style="color:var(--gold2)">💰 تكلفة اليونت</th><th>تفاصيل</th>';
    }
  }
  tb.innerHTML = filtered.sort((a, b) => b.createdAt - a.createdAt).map(r => `
    <tr>
      <td><strong>#${r.id}</strong></td>
      <td>${r.createdAt ? _localDay(r.createdAt) : '—'}</td>
      <td>${badge(r.dept, 'bg-purple')}</td>
      <td style="font-size:11px;color:var(--text2)">${r.from} — ${r.to}</td>
      <td style="color:var(--blue2)">${fmt(r.totalWithdrawn || 0)}</td>
      <td style="color:var(--orange);font-weight:700">${fmt(r.totalConsumed || 0)}</td>
      <td style="color:var(--teal);font-weight:700">${fmt(r.totalCost || 0)} ${c}</td>
      <td style="color:var(--orange);font-weight:700">${fmt(r.totalSpareCost || 0)} ${c}</td>
      <td style="color:var(--gold2);font-weight:800">${fmt(r.grandTotal || r.totalCost || 0)} ${c}</td>
      <td style="color:var(--blue2);font-weight:700;text-align:center">${r.archiveUnits || 0} وحدة</td>
      <td style="color:var(--gold2);font-weight:800;text-align:center">${r.costPerUnit ? fmt(r.costPerUnit) + ' ' + c : '<span style="color:var(--text3);font-size:11px">لا يوجد بيانات أرشيف</span>'}</td>
      <td><button class="btn btn-ghost btn-sm" onclick="showDiDetails(${r.id})">📊 تفاصيل</button> <button class="btn btn-sm" style="background:var(--red);color:#fff" onclick="delDeptInventory(${r.id})">🗑️</button></td>
    </tr>`).join('');
  document.getElementById('di-empty').style.display = filtered.length ? 'none' : 'block';
}
function showDiDetails(id) {
  const rec = (DB.get('dept_inventory') || []).find(x => x.id == id);
  if (!rec) return;
  const c = cur();
  const spareSection = rec.spareItems && rec.spareItems.length ? `
    <div style="margin-top:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><div style="width:4px;height:16px;background:var(--orange);border-radius:2px"></div><strong style="font-size:12px;color:var(--orange)">قطع الغيار الإنتاجية</strong></div>
      <table style="width:100%;border-collapse:collapse">
        <thead style="background:rgba(249,115,22,.06)"><tr><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">القطعة</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">الوحدة</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المسحوب</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المتبقي</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المستهلك</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">التكلفة</th></tr></thead>
        <tbody>${(rec.spareItems || []).map(it => `<tr><td style="padding:8px;font-size:12px">${esc(it.name)}</td><td style="padding:8px;font-size:12px">${esc(it.unit || '—')}</td><td style="padding:8px;font-size:12px;color:var(--blue2)">${fmt(it.withdrawn)}</td><td style="padding:8px;font-size:12px">${fmt(it.actual)}</td><td style="padding:8px;font-size:12px;color:var(--orange);font-weight:700">${fmt(it.consumed)}</td><td style="padding:8px;font-size:12px;color:var(--orange);font-weight:700">${fmt(it.cost)} ${c}</td></tr>`).join('')}</tbody>
      </table>
    </div>` : '';
  document.getElementById('di-details-body').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px">
      <div class="ibox"><div class="irow"><label>القسم</label><span>${badge(rec.dept, 'bg-purple')}</span></div></div>
      <div class="ibox"><div class="irow"><label>الفترة</label><span style="font-size:11px">${rec.from} — ${rec.to}</span></div></div>
      <div class="ibox"><div class="irow"><label>تكلفة الخامات</label><span style="color:var(--teal)">${fmt(rec.totalCost || 0)} ${c}</span></div></div>
      <div class="ibox"><div class="irow"><label>تكلفة قطع الغيار</label><span style="color:var(--orange)">${fmt(rec.totalSpareCost || 0)} ${c}</span></div></div>
    </div>
    <div style="background:linear-gradient(135deg,rgba(201,168,76,.08),rgba(201,168,76,.03));border:1px solid rgba(201,168,76,.2);border-radius:8px;padding:10px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:13px;font-weight:800;color:var(--gold2)">إجمالي تكاليف الإنتاج</span>
      <span style="font-size:18px;font-weight:900;color:var(--gold2)">${fmt(rec.grandTotal || rec.totalCost || 0)} ${c}</span>
    </div>
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><div style="width:4px;height:16px;background:var(--teal);border-radius:2px"></div><strong style="font-size:12px;color:var(--teal)">الخامات ونصف المصنع</strong></div>
    <table style="width:100%;border-collapse:collapse">
      <thead style="background:var(--bg3)"><tr><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المادة</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">الوحدة</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المسحوب</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المتبقي</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">المستهلك</th><th style="padding:8px;text-align:right;font-size:11px;color:var(--text3);border-bottom:1px solid var(--border)">التكلفة</th></tr></thead>
      <tbody>${(rec.items || []).map(it => `<tr><td style="padding:8px;font-size:12px">${esc(it.name)}</td><td style="padding:8px;font-size:12px">${esc(it.unit || '—')}</td><td style="padding:8px;font-size:12px;color:var(--blue2)">${fmt(it.withdrawn)}</td><td style="padding:8px;font-size:12px">${fmt(it.actual)}</td><td style="padding:8px;font-size:12px;color:var(--orange);font-weight:700">${fmt(it.consumed)}</td><td style="padding:8px;font-size:12px;color:var(--teal);font-weight:700">${fmt(it.cost)} ${c}</td></tr>`).join('')}</tbody>
    </table>
    ${spareSection}`;
  openOv('ov-di-details');
}
function delDeptInventory(id) {
  confirm2('حذف سجل الجرد #' + id + '؟', () => {
    DB.set('dept_inventory', (DB.get('dept_inventory') || []).filter(x => x.id !== id));
    renderDeptInventory();
    toast('تم الحذف');
  });
}

// ============================================================
// DEPT-PRODCAT MAP — ربط الأقسام بفئات الإنتاج
// ============================================================
const PROD_CAT_BADGE = {
  'zirconia': '🔵 زيركون',
  'porcelain': '🟤 معدن/بورسلين',
  'removable': '🟢 متحرك',
  'orthodontic': '🟣 تقويم'
};
function getDeptMap() {
  return DB.get('dept_prodcat_map') || [];
}
function getCatsForDept(deptName) {
  const map = getDeptMap();
  const entry = map.find(e => e.name === deptName);
  return entry ? entry.cats : [];
}
function getDeptNames() {
  return getDeptMap().map(e => e.name);
}
function renderDeptProdCatMap() {
  const map = getDeptMap();
  const prices = DB.get('prices') || [];
  const tb = document.getElementById('dept-map-tb');
  const empty = document.getElementById('dept-map-empty');
  if (!tb) return;
  if (!map.length) {
    tb.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';
  tb.innerHTML = map.map(e => {
    const catBadges = (e.cats || []).map(cat => {
      const lbl = PROD_CAT_BADGE[cat] || cat;
      return `<span style="background:rgba(201,168,76,.12);border:1px solid rgba(201,168,76,.3);border-radius:12px;padding:2px 10px;font-size:11px;font-weight:700;color:var(--gold2);margin-left:4px">${lbl}</span>`;
    }).join('');
    const linkedCount = prices.filter(p => (e.cats || []).includes(p.prodCat)).length;
    return `<tr>
      <td><strong>${esc(e.name)}</strong></td>
      <td>${catBadges || '<span style="color:var(--text3);font-size:11px">غير محدد</span>'}</td>
      <td style="text-align:center"><span style="background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.3);border-radius:10px;padding:2px 9px;font-size:11px;color:var(--blue2)">${linkedCount} منتج</span></td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="openEditDeptMap('${e.id}')">تعديل</button>
        <button class="btn btn-sm" style="background:var(--red);color:#fff;margin-right:4px" onclick="delDeptMapEntry('${e.id}')">حذف</button>
      </td>
    </tr>`;
  }).join('');
}
function openAddDeptMap() {
  document.getElementById('dmap-edit-id').value = '';
  document.getElementById('dmap-name').value = '';
  document.getElementById('dmap-cat-zirconia').checked = false;
  document.getElementById('dmap-cat-porcelain').checked = false;
  document.getElementById('dmap-cat-removable').checked = false;
  document.getElementById('dmap-cat-orthodontic').checked = false;
  document.getElementById('dept-map-modal-title').textContent = 'اضافة قسم جديد';
  openOv('ov-dept-map');
}
function openEditDeptMap(id) {
  const map = getDeptMap();
  const entry = map.find(e => e.id === id);
  if (!entry) return;
  document.getElementById('dmap-edit-id').value = id;
  document.getElementById('dmap-name').value = entry.name;
  document.getElementById('dmap-cat-zirconia').checked = (entry.cats || []).includes('zirconia');
  document.getElementById('dmap-cat-porcelain').checked = (entry.cats || []).includes('porcelain');
  document.getElementById('dmap-cat-removable').checked = (entry.cats || []).includes('removable');
  document.getElementById('dmap-cat-orthodontic').checked = (entry.cats || []).includes('orthodontic');
  document.getElementById('dept-map-modal-title').textContent = 'تعديل القسم: ' + entry.name;
  openOv('ov-dept-map');
}
function closeDeptMapOv() {
  closeOv('ov-dept-map');
}
function saveDeptMapEntry() {
  const editId = document.getElementById('dmap-edit-id').value;
  const name = (document.getElementById('dmap-name').value || '').trim();
  if (!name) {
    toast('ادخل اسم القسم', 'err');
    return;
  }
  const cats = ['zirconia', 'porcelain', 'removable', 'orthodontic'].filter(c => {
    var _document$getElementB21;
    return (_document$getElementB21 = document.getElementById('dmap-cat-' + c)) === null || _document$getElementB21 === void 0 ? void 0 : _document$getElementB21.checked;
  });
  if (!cats.length) {
    toast('اختر فئة انتاج واحدة على الاقل', 'err');
    return;
  }
  const map = getDeptMap();
  if (map.some(e => e.name === name && e.id !== editId)) {
    toast('اسم القسم موجود بالفعل', 'err');
    return;
  }
  if (editId) {
    const idx = map.findIndex(e => e.id === editId);
    if (idx >= 0) {
      map[idx].name = name;
      map[idx].cats = cats;
    }
  } else {
    map.push({
      id: 'dpm_' + Date.now(),
      name,
      cats
    });
  }
  DB.set('dept_prodcat_map', map);
  closeDeptMapOv();
  renderDeptProdCatMap();
  refreshDeptDropdowns();
  toast('تم حفظ ربط القسم');
  logActivity('dept_map_save', {
    name,
    cats
  });
}
function delDeptMapEntry(id) {
  const map = getDeptMap();
  const entry = map.find(e => e.id === id);
  if (!entry) return;
  confirm2('حذف القسم "' + entry.name + '" من جدول الربط؟', () => {
    DB.set('dept_prodcat_map', map.filter(e => e.id !== id));
    renderDeptProdCatMap();
    refreshDeptDropdowns();
    toast('تم الحذف');
  });
}
function refreshDeptDropdowns() {
  const depts = getDeptNames();
  ['di-dept', 'dw-dept', 'fa-dept', 'sp-dept', 'di-filter-dept', 'dw-filter-dept'].forEach(sid => {
    const sel = document.getElementById(sid);
    if (!sel) return;
    const saved = sel.value;
    const firstOpt = sel.options[0] ? sel.options[0].cloneNode(true) : null;
    sel.innerHTML = '';
    if (firstOpt) sel.appendChild(firstOpt);
    depts.forEach(d => {
      const o = document.createElement('option');
      o.value = d;
      o.textContent = d;
      sel.appendChild(o);
    });
    if (saved && depts.includes(saved)) sel.value = saved;
  });
}

// ════════════════════════════════════════════════════════════
// ربط الأقسام بفئات المخزون — نظام مستقل تمامًا عن ربط فئات الإنتاج
// يُستخدم في "جرد المخزن" لتقسيم تكلفة الاستهلاك على الأقسام بدقة
// ════════════════════════════════════════════════════════════
function getDeptInvMap() {
  return DB.get('dept_inv_cat_map') || [];
}
function renderDeptInvMap() {
  const map = getDeptInvMap();
  const tb = document.getElementById('dept-inv-map-tb');
  const empty = document.getElementById('dept-inv-map-empty');
  if (!tb) return;
  if (!map.length) {
    tb.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';
  tb.innerHTML = map.map(e => {
    const catBadges = (e.invCats || []).map(c => `<span class="badge bg-blue" style="margin-left:4px">${esc(c)}</span>`).join('') || '<span style="color:var(--text3);font-size:11px">بدون فئات</span>';
    return `<tr>
      <td><strong>${esc(e.name)}</strong></td>
      <td>${catBadges}</td>
      <td style="white-space:nowrap">
        <button class="btn btn-ghost btn-sm" onclick="openEditDeptInvMap('${e.id}')">✏️</button>
        <button class="btn btn-ghost btn-sm" style="color:var(--red)" onclick="delDeptInvMapEntry('${e.id}')">🗑️</button>
      </td>
    </tr>`;
  }).join('');
}
function openAddDeptInvMap() {
  document.getElementById('dimap-edit-id').value = '';
  document.getElementById('dimap-name').value = '';
  document.getElementById('dimap-modal-title').textContent = 'إضافة قسم';
  _renderDimapCatsCheckboxes([]);
  openOv('ov-dept-inv-map');
}
function openEditDeptInvMap(id) {
  const entry = getDeptInvMap().find(e => e.id === id);
  if (!entry) return;
  document.getElementById('dimap-edit-id').value = id;
  document.getElementById('dimap-name').value = entry.name;
  document.getElementById('dimap-modal-title').textContent = 'تعديل القسم: ' + entry.name;
  _renderDimapCatsCheckboxes(entry.invCats || []);
  openOv('ov-dept-inv-map');
}
// يبني قائمة الفئات ديناميكيًا من inv_cats الفعلية (وليست قيمًا ثابتة بالكود) — حتى تدعم أي فئة يضيفها المستخدم لاحقًا
function _renderDimapCatsCheckboxes(selectedCats) {
  const allCats = DB.get('inv_cats') || [];
  const editId = document.getElementById('dimap-edit-id').value;
  const wrap = document.getElementById('dimap-cats-list');
  if (!allCats.length) {
    wrap.innerHTML = '<div style="font-size:11px;color:var(--text3)">لا توجد فئات مخزون معرّفة — أضفها أولاً من صفحة المخزون</div>';
    return;
  }
  wrap.innerHTML = allCats.map(c => {
    const usedBy = getDeptInvMap().find(e => e.id !== editId && (e.invCats || []).includes(c));
    const disabled = usedBy ? 'disabled' : '';
    const note = usedBy ? ` <span style="color:var(--text3);font-size:10px">(مرتبطة بقسم "${esc(usedBy.name)}")</span>` : '';
    return `<label style="display:flex;align-items:center;gap:8px;cursor:${usedBy ? 'not-allowed' : 'pointer'};font-size:13px;opacity:${usedBy ? '.5' : '1'}">
      <input type="checkbox" class="dimap-cat-cb" value="${esc(c)}" ${selectedCats.includes(c) ? 'checked' : ''} ${disabled} style="width:15px;height:15px">
      <span>${esc(c)}</span>${note}
    </label>`;
  }).join('');
}
function saveDeptInvMapEntry() {
  const editId = document.getElementById('dimap-edit-id').value;
  const name = (document.getElementById('dimap-name').value || '').trim();
  if (!name) {
    toast('ادخل اسم القسم', 'err');
    return;
  }
  const map = getDeptInvMap();
  if (map.some(e => e.name === name && e.id !== editId)) {
    toast('اسم القسم موجود بالفعل', 'err');
    return;
  }
  const invCats = Array.from(document.querySelectorAll('.dimap-cat-cb:checked')).map(cb => cb.value);
  if (editId) {
    const idx = map.findIndex(e => e.id === editId);
    if (idx >= 0) {
      map[idx].name = name;
      map[idx].invCats = invCats;
    }
  } else {
    map.push({
      id: 'dim_' + Date.now(),
      name,
      invCats
    });
  }
  DB.set('dept_inv_cat_map', map);
  closeOv('ov-dept-inv-map');
  renderDeptInvMap();
  toast('تم حفظ ربط القسم بفئات المخزون');
}
function delDeptInvMapEntry(id) {
  const map = getDeptInvMap();
  const entry = map.find(e => e.id === id);
  if (!entry) return;
  confirm2('حذف الربط', 'حذف القسم "' + entry.name + '" من جدول ربط المخزون؟ (فئاته ستصبح مصروفًا تشغيليًا عامًا غير مخصص لقسم)', () => {
    DB.set('dept_inv_cat_map', map.filter(e => e.id !== id));
    renderDeptInvMap();
    toast('تم الحذف');
  });
}

// ============================================================
// 3. FIXED ASSETS — الأصول الثابتة
// ============================================================
let _faDocs = [];
let _faMaint = [];
function _faPopulateRespList() {
  const dl = document.getElementById('fa-resp-list');
  if (!dl) return;
  const emps = DB.get('employees') || [];
  dl.innerHTML = emps.map(e => `<option value="${esc(e.name || '')}">`).join('');
}
function openAssetModal(id) {
  refreshDeptDropdowns();
  if (!can('fixed-assets.add')) {
    toast('ليس لديك صلاحية لإضافة أصول ثابتة', 'err');
    return;
  }
  const c = cur();
  _faPopulateRespList();
  if (id) {
    const rec = (DB.get('fixed_assets') || []).find(x => x.id == id);
    if (!rec) return;
    document.getElementById('fa-modal-title').textContent = 'تعديل الأصل #' + id;
    document.getElementById('fa-name').value = rec.name || '';
    document.getElementById('fa-cat').value = rec.cat || '';
    document.getElementById('fa-purchase-date').value = rec.purchaseDate || '';
    document.getElementById('fa-cost').value = rec.cost || '';
    document.getElementById('fa-life').value = rec.life || 5;
    document.getElementById('fa-no-dep').checked = !!rec.noDep;
    document.getElementById('fa-salvage-pct').value = rec.salvagePct != null ? rec.salvagePct : 35;
    document.getElementById('fa-salvage').value = rec.salvage || 0;
    document.getElementById('fa-dept').value = rec.dept || '';
    document.getElementById('fa-status').value = rec.status || 'نشط';
    document.getElementById('fa-notes').value = rec.notes || '';
    document.getElementById('fa-name').dataset.editId = id;
    document.getElementById('fa-market-value').value = rec.marketValue || '';
    document.getElementById('fa-market-updated').textContent = rec.marketValueDate ? 'آخر تحديث: ' + rec.marketValueDate : 'لم يتم التحديث بعد';
    document.getElementById('fa-location').value = rec.location || '';
    document.getElementById('fa-responsible').value = rec.responsible || '';
    document.getElementById('fa-warranty').value = rec.warrantyExpiry || '';
    document.getElementById('fa-maint-interval').value = rec.maintIntervalMonths || '';
    document.getElementById('fa-cases').value = rec.casesLinked || '';
    _faDocs = (rec.docs || []).slice();
    _faMaint = (rec.maintenance || []).slice();
    const faImgPrev = document.getElementById('fa-img-prev'),
      faImgPh = document.getElementById('fa-img-ph'),
      faImgData = document.getElementById('fa-img-data');
    if (rec.img) {
      faImgData.value = rec.img;
      faImgPrev.src = rec.img;
      faImgPrev.style.display = 'block';
      faImgPh.style.display = 'none';
    } else {
      faImgData.value = '';
      faImgPrev.src = '';
      faImgPrev.style.display = 'none';
      faImgPh.style.display = 'flex';
    }
  } else {
    document.getElementById('fa-modal-title').textContent = 'إضافة أصل ثابت';
    document.getElementById('fa-name').value = '';
    document.getElementById('fa-cat').value = '';
    document.getElementById('fa-purchase-date').value = today();
    document.getElementById('fa-cost').value = '';
    document.getElementById('fa-life').value = 5;
    document.getElementById('fa-no-dep').checked = false;
    document.getElementById('fa-salvage-pct').value = 35;
    document.getElementById('fa-salvage').value = 0;
    document.getElementById('fa-dept').value = '';
    document.getElementById('fa-status').value = 'نشط';
    document.getElementById('fa-notes').value = '';
    document.getElementById('fa-name').dataset.editId = '';
    document.getElementById('fa-market-value').value = '';
    document.getElementById('fa-market-updated').textContent = 'لم يتم التحديث بعد';
    document.getElementById('fa-location').value = '';
    document.getElementById('fa-responsible').value = '';
    document.getElementById('fa-warranty').value = '';
    document.getElementById('fa-maint-interval').value = '';
    document.getElementById('fa-cases').value = '';
    _faDocs = [];
    _faMaint = [];
    rmImg('fa-img-prev', 'fa-img-ph', 'fa-img-data');
  }
  document.getElementById('fam-date').value = today();
  document.getElementById('fam-desc').value = '';
  document.getElementById('fam-cost').value = '';
  document.getElementById('fam-tech').value = '';
  renderFaDocs();
  renderFaMaint();
  calcAssetDepreciation();
  openOv('ov-fixed-asset');
}

// ── مستندات الأصل ──
function addFaDoc(input) {
  // FIX #DOCS-COMPRESS: نفس إصلاح addDgDoc — ضغط الصور فقط (1000×1000, quality 0.75)
  // قبل التخزين لتقليل استهلاك حصة تنزيل Firebase؛ الملفات غير الصور تُحفظ كما هي.
  [...input.files].forEach(f => {
    const r = new FileReader();
    r.onload = e => {
      if (f.type && f.type.startsWith('image/')) {
        compressImage(e.target.result, 1000, 1000, 0.75, compressed => {
          _faDocs.push({
            name: f.name,
            data: compressed
          });
          renderFaDocs();
        });
      } else {
        _faDocs.push({
          name: f.name,
          data: e.target.result
        });
        renderFaDocs();
      }
    };
    r.readAsDataURL(f);
  });
  input.value = '';
}
function renderFaDocs() {
  const el = document.getElementById('fa-docs');
  if (!el) return;
  el.innerHTML = _faDocs.length ? _faDocs.map((d, i) => `<div class="doc-item">📄 ${esc(d.name)}<div style="display:flex;gap:6px"><a href="${d.data}" download="${esc(d.name)}">⬇️</a><span style="cursor:pointer;color:var(--red)" onclick="_faDocs.splice(${i},1);renderFaDocs()">🗑️</span></div></div>`).join('') : `<div style="font-size:11px;color:var(--text3);padding:6px 2px">لا توجد مستندات مرفوعة بعد</div>`;
}

// ── سجل الصيانة ──
function addFaMaintEntry() {
  const date = document.getElementById('fam-date').value || today();
  const desc = document.getElementById('fam-desc').value.trim();
  const cost = +document.getElementById('fam-cost').value || 0;
  const tech = document.getElementById('fam-tech').value.trim();
  if (!desc) {
    toast('اكتب وصف الصيانة أولاً', 'err');
    return;
  }
  _faMaint.push({
    id: Date.now(),
    date,
    desc,
    cost,
    tech
  });
  document.getElementById('fam-desc').value = '';
  document.getElementById('fam-cost').value = '';
  document.getElementById('fam-tech').value = '';
  renderFaMaint();
}
function delFaMaintEntry(id) {
  _faMaint = _faMaint.filter(m => m.id !== id);
  renderFaMaint();
}
function renderFaMaint() {
  var _document$getElementB22;
  const el = document.getElementById('fa-maint-list');
  if (!el) return;
  const c = cur();
  const totalCost = _faMaint.reduce((s, m) => s + (+m.cost || 0), 0);
  const sorted = _faMaint.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  el.innerHTML = (sorted.length ? sorted.map(m => `<div class="doc-item"><span>🗓️ ${m.date} — ${esc(m.desc)}${m.tech ? ' <span style="color:var(--text3)">(الفني: ' + esc(m.tech) + ')</span>' : ''}</span><div style="display:flex;align-items:center;gap:10px"><b style="color:var(--gold2)">${fmt(m.cost || 0)} ${c}</b><span style="cursor:pointer;color:var(--red)" onclick="delFaMaintEntry(${m.id})">🗑️</span></div></div>`).join('') : `<div style="font-size:11px;color:var(--text3);padding:6px 2px">لا توجد سجلات صيانة بعد</div>`) + (_faMaint.length ? `<div style="text-align:left;font-size:11px;color:var(--text3);margin-top:6px">إجمالي تكلفة الصيانة المسجّلة: <b style="color:var(--gold2)">${fmt(totalCost)} ${c}</b></div>` : '');
  // تحديث تنبيه الصيانة القادمة
  const interval = +((_document$getElementB22 = document.getElementById('fa-maint-interval')) === null || _document$getElementB22 === void 0 ? void 0 : _document$getElementB22.value) || 0;
  const nextEl = document.getElementById('fa-maint-next');
  if (nextEl) {
    if (!interval) {
      nextEl.textContent = '';
    } else {
      const lastDate = sorted[0] ? sorted[0].date : document.getElementById('fa-purchase-date').value || today();
      const due = new Date(lastDate);
      due.setMonth(due.getMonth() + interval);
      nextEl.textContent = '— الصيانة القادمة المتوقعة: ' + due.toISOString().split('T')[0];
    }
  }
}
function _onAssetCatChange() {
  const cat = document.getElementById('fa-cat').value;
  const noDep = document.getElementById('fa-no-dep');
  if (cat === '🌍 أرض') noDep.checked = true; // الأرض عادة لا تُهلك محاسبيًا
  calcAssetDepreciation();
}
function calcAssetDepreciation() {
  var _document$getElementB23, _document$getElementB24, _document$getElementB25, _document$getElementB26, _document$getElementB27;
  const cost = +((_document$getElementB23 = document.getElementById('fa-cost')) === null || _document$getElementB23 === void 0 ? void 0 : _document$getElementB23.value) || 0;
  const life = +((_document$getElementB24 = document.getElementById('fa-life')) === null || _document$getElementB24 === void 0 ? void 0 : _document$getElementB24.value) || 1;
  const noDep = (_document$getElementB25 = document.getElementById('fa-no-dep')) === null || _document$getElementB25 === void 0 ? void 0 : _document$getElementB25.checked;
  const salvagePct = noDep ? 100 : +((_document$getElementB26 = document.getElementById('fa-salvage-pct')) === null || _document$getElementB26 === void 0 ? void 0 : _document$getElementB26.value) || 0;
  const salvage = noDep ? cost : cost * salvagePct / 100;
  const salvageEl = document.getElementById('fa-salvage');
  if (salvageEl) salvageEl.value = salvage.toFixed(2);
  const salvagePctEl = document.getElementById('fa-salvage-pct'),
    lifeEl = document.getElementById('fa-life');
  if (salvagePctEl) salvagePctEl.disabled = !!noDep;
  if (lifeEl) lifeEl.disabled = !!noDep;
  const purchaseDate = ((_document$getElementB27 = document.getElementById('fa-purchase-date')) === null || _document$getElementB27 === void 0 ? void 0 : _document$getElementB27.value) || today();
  const box = document.getElementById('fa-calc-box');
  if (!cost || !life) {
    if (box) box.style.display = 'none';
    return;
  }
  const annualDep = noDep ? 0 : (cost - salvage) / life;
  const monthlyDep = annualDep / 12;
  const monthsElapsed = _monthsDiff(new Date(purchaseDate), new Date());
  const bookVal = noDep ? cost : Math.max(salvage, cost - monthlyDep * monthsElapsed);
  const c = cur();
  if (document.getElementById('fa-annual-dep')) document.getElementById('fa-annual-dep').textContent = noDep ? 'لا يُهلك' : fmt(annualDep) + ' ' + c;
  if (document.getElementById('fa-monthly-dep')) document.getElementById('fa-monthly-dep').textContent = noDep ? 'لا يُهلك' : fmt(monthlyDep) + ' ' + c;
  if (document.getElementById('fa-book-val')) document.getElementById('fa-book-val').textContent = fmt(bookVal) + ' ' + c;
  if (box) box.style.display = 'block';
}
function _monthsDiff(d1, d2) {
  return (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
}
function _calcBookValue(asset) {
  const cost = +asset.cost || 0;
  const life = +asset.life || 1;
  const salvage = +asset.salvage || 0;
  const annualDep = (cost - salvage) / life;
  const monthlyDep = annualDep / 12;
  const monthsElapsed = _monthsDiff(new Date(asset.purchaseDate || today()), new Date());
  return Math.max(salvage, cost - monthlyDep * monthsElapsed);
}
function saveFixedAsset() {
  if (!can('fixed-assets.add')) {
    toast('ليس لديك صلاحية إضافة الأصول الثابتة', 'err');
    return;
  }
  const name = document.getElementById('fa-name').value.trim();
  const cat = document.getElementById('fa-cat').value;
  const purchaseDate = document.getElementById('fa-purchase-date').value;
  const cost = +document.getElementById('fa-cost').value || 0;
  const life = +document.getElementById('fa-life').value || 1;
  const noDep = document.getElementById('fa-no-dep').checked;
  const salvagePct = noDep ? 100 : +document.getElementById('fa-salvage-pct').value || 0;
  const salvage = noDep ? cost : cost * salvagePct / 100;
  const dept = document.getElementById('fa-dept').value;
  const status = document.getElementById('fa-status').value;
  const notes = document.getElementById('fa-notes').value;
  const img = document.getElementById('fa-img-data').value || '';
  const marketValueRaw = document.getElementById('fa-market-value').value;
  const marketValue = marketValueRaw !== '' ? +marketValueRaw : null;
  const location = document.getElementById('fa-location').value.trim();
  const responsible = document.getElementById('fa-responsible').value.trim();
  const warrantyExpiry = document.getElementById('fa-warranty').value || '';
  const maintIntervalMonths = +document.getElementById('fa-maint-interval').value || 0;
  const casesLinked = +document.getElementById('fa-cases').value || 0;
  const docs = [..._faDocs];
  const maintenance = [..._faMaint];
  if (!name || !purchaseDate || !cost) {
    toast('الاسم وتاريخ الشراء والتكلفة مطلوبة', 'err');
    return;
  }
  const editId = document.getElementById('fa-name').dataset.editId ? +document.getElementById('fa-name').dataset.editId : null;
  const list = DB.get('fixed_assets') || [];
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx >= 0) {
      var _list$idx$marketValue;
      // نحدّث تاريخ "آخر تحديث للقيمة السوقية" ونسجّل في السجل التاريخي بس لو الرقم اتغيّر فعليًا
      const valueChanged = marketValue !== ((_list$idx$marketValue = list[idx].marketValue) !== null && _list$idx$marketValue !== void 0 ? _list$idx$marketValue : null);
      const marketValueDate = valueChanged ? today() : list[idx].marketValueDate;
      const marketValueHistory = (list[idx].marketValueHistory || []).slice();
      if (valueChanged && marketValue != null) marketValueHistory.push({
        date: today(),
        value: marketValue
      });
      list[idx] = _objectSpread(_objectSpread({}, list[idx]), {}, {
        name,
        cat,
        purchaseDate,
        cost,
        life,
        noDep,
        salvagePct,
        salvage,
        dept,
        status,
        notes,
        img,
        marketValue,
        marketValueDate,
        marketValueHistory,
        location,
        responsible,
        warrantyExpiry,
        maintIntervalMonths,
        casesLinked,
        docs,
        maintenance,
        updatedAt: Date.now()
      });
    }
  } else {
    list.push({
      id: faNextId(),
      name,
      cat,
      purchaseDate,
      cost,
      life,
      noDep,
      salvagePct,
      salvage,
      dept,
      status,
      notes,
      img,
      marketValue,
      marketValueDate: marketValue != null ? today() : null,
      marketValueHistory: marketValue != null ? [{
        date: today(),
        value: marketValue
      }] : [],
      location,
      responsible,
      warrantyExpiry,
      maintIntervalMonths,
      casesLinked,
      docs,
      maintenance,
      createdAt: Date.now()
    });
  }
  DB.set('fixed_assets', list);
  closeOv('ov-fixed-asset');
  renderFixedAssets();
  toast('تم حفظ الأصل');
}
function _faMaintTotalCost(x) {
  return (x.maintenance || []).reduce((s, m) => s + (+m.cost || 0), 0);
}
function _faLastMaintDate(x) {
  const sorted = (x.maintenance || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return sorted[0] ? sorted[0].date : null;
}
function _faNextMaintDue(x) {
  const interval = +x.maintIntervalMonths || 0;
  if (!interval) return null;
  const last = _faLastMaintDate(x) || x.purchaseDate || today();
  const due = new Date(last);
  due.setMonth(due.getMonth() + interval);
  return due.toISOString().split('T')[0];
}
function _faMaintTag(x) {
  const due = _faNextMaintDue(x);
  if (!due) return '';
  const days = Math.floor((new Date(due) - new Date()) / 86400000);
  if (days < 0) return `<span class="fa2-tag danger">⚠️ صيانة متأخرة</span>`;
  if (days <= 14) return `<span class="fa2-tag warn">🔧 صيانة قريبة (${due})</span>`;
  return `<span class="fa2-tag ok">🔧 القادمة: ${due}</span>`;
}
function _faWarrantyTag(x) {
  if (!x.warrantyExpiry) return '';
  const days = Math.floor((new Date(x.warrantyExpiry) - new Date()) / 86400000);
  if (days < 0) return `<span class="fa2-tag">🛡️ الضمان منتهي</span>`;
  if (days <= 30) return `<span class="fa2-tag warn">🛡️ الضمان ينتهي قريبًا</span>`;
  return `<span class="fa2-tag ok">🛡️ ساري حتى ${x.warrantyExpiry}</span>`;
}
function faFilterCards(q) {
  const qq = (q || '').toLowerCase();
  let vis = 0;
  document.querySelectorAll('#fa-tb .fa2-card').forEach(card => {
    const show = !qq || (card.dataset.search || '').includes(qq);
    card.style.display = show ? '' : 'none';
    if (show) vis++;
  });
  const emEl = document.getElementById('fa-empty');
  if (emEl && q) emEl.style.display = vis === 0 ? 'block' : 'none';
}
function renderFixedAssets() {
  var _document$getElementB28, _document$getElementB29;
  const list = DB.get('fixed_assets') || [];
  const filterCat = ((_document$getElementB28 = document.getElementById('fa-filter-cat')) === null || _document$getElementB28 === void 0 ? void 0 : _document$getElementB28.value) || '';
  const filterStatus = ((_document$getElementB29 = document.getElementById('fa-filter-status')) === null || _document$getElementB29 === void 0 ? void 0 : _document$getElementB29.value) || '';
  const c = cur();
  const active = list.filter(x => x.status === 'نشط');
  const totalCost = list.reduce((s, x) => s + (+x.cost || 0), 0);
  const totalMonthlyDep = active.reduce((s, x) => {
    const life = +x.life || 1;
    const salvage = +x.salvage || 0;
    return s + ((+x.cost || 0) - salvage) / life / 12;
  }, 0);
  const totalBookVal = list.reduce((s, x) => s + _calcBookValue(x), 0);
  const totalMarketVal = list.reduce((s, x) => s + (x.marketValue != null ? +x.marketValue : _calcBookValue(x)), 0);
  const totalMaintCost = list.reduce((s, x) => s + _faMaintTotalCost(x), 0);
  // Totals bar (glass stats داخل الـ hero)
  const totalsEl = document.getElementById('fa-totals');
  if (totalsEl) totalsEl.innerHTML = `
    <div class="fa2-stat"><div class="lbl">🖥️ عدد الأصول</div><b>${list.length}</b><small>${active.length} نشط</small></div>
    <div class="fa2-stat"><div class="lbl">💰 إجمالي التكلفة</div><b>${fmt(totalCost)}</b><small>${c}</small></div>
    <div class="fa2-stat"><div class="lbl">📉 الإهلاك الشهري</div><b>${fmt(totalMonthlyDep)}</b><small>${c}</small></div>
    <div class="fa2-stat"><div class="lbl">📊 القيمة الدفترية</div><b>${fmt(totalBookVal)}</b><small>${c}</small></div>
    <div class="fa2-stat"><div class="lbl">💎 القيمة السوقية</div><b>${fmt(totalMarketVal)}</b><small>${c}</small></div>
    <div class="fa2-stat"><div class="lbl">🛠️ إجمالي الصيانة</div><b>${fmt(totalMaintCost)}</b><small>${c}</small></div>`;
  const filtered = list.filter(x => {
    if (filterCat && x.cat !== filterCat) return false;
    if (filterStatus && x.status !== filterStatus) return false;
    return true;
  });
  const tb = document.getElementById('fa-tb');
  tb.innerHTML = filtered.map(x => {
    const life = +x.life || 1;
    const salvage = +x.salvage || 0;
    const monthlyDep = ((+x.cost || 0) - salvage) / life / 12;
    const bookVal = _calcBookValue(x);
    const pct = _assetAgeUsedPct(x);
    const pctColor = pct >= 90 ? 'var(--red)' : pct >= 70 ? 'var(--fa-amber)' : 'var(--fa-emerald)';
    const statusColor = x.status === 'نشط' ? 'rgba(16,224,160,.18);color:var(--fa-emerald)' : x.status === 'متوقف' ? 'rgba(245,192,69,.18);color:var(--fa-amber)' : 'rgba(156,163,175,.18);color:var(--text2)';
    const maintCost = _faMaintTotalCost(x);
    const costPerCase = +x.casesLinked > 0 ? ((+x.cost || 0) + maintCost) / +x.casesLinked : null;
    const searchStr = [x.name, x.cat, x.dept, x.status, x.location, x.responsible].join(' ').toLowerCase();
    return `<div class="fa2-card" data-search="${esc(searchStr)}">
      <div class="fa2-card-top">
        ${x.img ? `<img class="fa2-card-img" src="${x.img}">` : `<div class="fa2-card-ph">🖥️</div>`}
        <div style="flex:1;min-width:0">
          <div class="fa2-card-name">${esc(x.name)}</div>
          <div class="fa2-card-cat">${badge(x.cat || '—', 'bg-blue')} ${badge(x.dept || 'عام', 'bg-purple')}</div>
        </div>
        <span class="fa2-status" style="background:${statusColor}">${x.status}</span>
      </div>
      <div class="fa2-card-body">
        <div class="fa2-kv"><span>تاريخ الشراء</span><b>${x.purchaseDate || '—'}</b></div>
        <div class="fa2-kv"><span>التكلفة</span><b>${fmt(+x.cost || 0)} ${c}</b></div>
        <div class="fa2-kv"><span>القيمة الدفترية</span><b style="color:var(--fa-emerald)">${fmt(bookVal)} ${c}</b></div>
        <div class="fa2-kv"><span>💎 القيمة السوقية</span><b style="color:var(--fa-amber)">${x.marketValue != null ? fmt(+x.marketValue) + ' ' + c : 'لم تُحدَّث'}</b></div>
        ${x.location ? `<div class="fa2-kv"><span>📍 المكان</span><b>${esc(x.location)}</b></div>` : ''}
        ${x.responsible ? `<div class="fa2-kv"><span>👤 المسؤول</span><b>${esc(x.responsible)}</b></div>` : ''}
        ${maintCost ? `<div class="fa2-kv"><span>🛠️ إجمالي الصيانة</span><b>${fmt(maintCost)} ${c}</b></div>` : ''}
        ${costPerCase != null ? `<div class="fa2-kv"><span>📊 تكلفة/حالة</span><b>${fmt(costPerCase)} ${c}</b></div>` : ''}
        ${!x.noDep ? `<div class="fa2-bar"><i style="width:${pct}%;background:${pctColor}"></i></div><div style="font-size:10px;color:var(--text3)">استهلاك العمر الافتراضي: ${pct}%</div>` : ''}
        <div class="fa2-tags">
          ${x.noDep ? '<span class="fa2-tag ok">🌍 أصل لا يُهلك</span>' : ''}
          ${_faMaintTag(x)}
          ${_faWarrantyTag(x)}
          ${x.docs && x.docs.length ? `<span class="fa2-tag">📎 ${x.docs.length} مستند</span>` : ''}
        </div>
      </div>
      <div class="fa2-card-foot">
        <span style="font-size:10px;color:var(--text3)">#${x.id}</span>
        <div class="fa2-actions">
          <button title="تعديل" onclick="openAssetModal(${x.id})">✏️</button>
          <button title="حذف" onclick="delFixedAsset(${x.id})">🗑️</button>
        </div>
      </div>
    </div>`;
  }).join('');
  document.getElementById('fa-empty').style.display = filtered.length ? 'none' : 'block';
  loadFactoryInfo();
  renderFactoryValuation();
}

// ── نسبة استهلاك عمر الأصل + شارات المتابعة ──
function _assetAgeUsedPct(asset) {
  const life = +asset.life || 1;
  const monthsElapsed = _monthsDiff(new Date(asset.purchaseDate || today()), new Date());
  return Math.max(0, Math.min(100, Math.round(monthsElapsed / (life * 12) * 100)));
}
function _assetFollowUpBadges(x) {
  let html = '';
  if (x.noDep) {
    html += `<div style="font-size:10px;color:var(--teal)">🌍 أصل لا يُهلك</div>`;
  } else {
    const pct = _assetAgeUsedPct(x);
    const pctColor = pct >= 90 ? 'var(--red)' : pct >= 70 ? 'var(--orange)' : 'var(--teal)';
    html += `<div style="font-size:10px;color:var(--text3);margin-bottom:2px">استهلاك العمر: <span style="color:${pctColor};font-weight:700">${pct}%</span></div>
      <div style="width:100%;height:5px;background:var(--bg4);border-radius:3px;overflow:hidden;margin-bottom:4px"><div style="width:${pct}%;height:100%;background:${pctColor}"></div></div>`;
    if (pct >= 90 && x.status === 'نشط') html += `<div style="font-size:10px;color:var(--red)">⚠️ قارب على نهاية العمر الافتراضي</div>`;
  }
  const daysSinceUpdate = x.marketValueDate ? Math.floor((new Date() - new Date(x.marketValueDate)) / (1000 * 60 * 60 * 24)) : null;
  if (daysSinceUpdate === null) html += `<div style="font-size:10px;color:var(--gold2)">🔔 لم تُحدَّد قيمة سوقية</div>`;else if (daysSinceUpdate > 180) html += `<div style="font-size:10px;color:var(--gold2)">🔔 القيمة السوقية قديمة (${daysSinceUpdate} يوم)</div>`;
  return html;
}

// ── بيانات المعمل (تُقرأ/تُحفظ من نفس labinfo المستخدم في باقي النظام) ──
function loadFactoryInfo() {
  const li = DB.get('labinfo') || {};
  const sv = (id, v) => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = v || '';
  };
  sv('fi-name', li.name);
  sv('fi-addr', li.addr);
  sv('fi-founded', li.founded);
  sv('fi-area', li.area);
  sv('fi-capital', li.capital);
  sv('fi-staff', li.staff);
}
function saveFactoryInfo() {
  const li = DB.get('labinfo') || {};
  const gv = id => {
    var _document$getElementB30;
    return ((_document$getElementB30 = document.getElementById(id)) === null || _document$getElementB30 === void 0 ? void 0 : _document$getElementB30.value) || '';
  };
  Object.assign(li, {
    name: gv('fi-name') || li.name,
    addr: gv('fi-addr') || li.addr,
    founded: gv('fi-founded'),
    area: gv('fi-area'),
    capital: gv('fi-capital'),
    staff: gv('fi-staff')
  });
  DB.set('labinfo', li);
  toast('تم حفظ بيانات المعمل');
  renderFactoryValuation();
}

// ── التقييم الشامل لقيمة المعمل (قراءة فقط — لا يُعدّل أي حسابات محاسبية قائمة) ──
function renderFactoryValuation() {
  const body = document.getElementById('fa-valuation-body');
  if (!body) return;
  const c = cur();
  const todayStr = today();
  const ym = todayStr.slice(0, 7);
  const [yr, mo] = ym.split('-').map(Number);
  const fromDate = ym + '-01';
  const pnl = _calcPnL(fromDate, todayStr);
  const {
    closingRaw,
    closingSemi,
    closingFin,
    treasury,
    fixedAssets,
    upTo
  } = pnl;
  const totalStock = closingRaw + closingSemi + closingFin;
  const trSetup = DB.get('trSetup') || {
    cash: 'نقدي',
    net: 'شبكة',
    bank: 'بنكي'
  };
  const trUpTo = treasury.filter(t => upTo(t.date));
  const totalCash = _boxBal(trUpTo, 'cash') + _boxBal(trUpTo, 'net') + _boxBal(trUpTo, 'bank');
  // مديونية العملاء
  const arc = DB.get('archive') || [];
  const arcUpTo = arc.filter(r => {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    return upTo(d);
  });
  const arcTotalUpTo = arcUpTo.reduce((s, r) => s + (+r.total || 0), 0);
  const clientPaidUpTo = (DB.get('treasury') || []).filter(t => upTo(t.date || '') && t.type === 'in' && !t.isTransfer && (t.accType === 'client' || t.accType === 'archive')).reduce((s, t) => s + (+t.amount || 0), 0);
  const settledUpTo = (DB.get('settlements') || []).filter(s => upTo(s.date || '')).reduce((s, x) => s + (+x.amount || 0), 0);
  const clientsOBDebt = (DB.get('clients') || []).reduce((s, cl) => {
    const ob = _getClientOpeningBalance(cl.id);
    return s + (ob > 0 ? ob : 0);
  }, 0);
  const totalClientDebt = Math.max(0, arcTotalUpTo - clientPaidUpTo - settledUpTo) + clientsOBDebt;
  // الأصول الثابتة
  const totalBookVal = fixedAssets.reduce((s, x) => s + _calcBookValue(x), 0);
  const totalMarketVal = fixedAssets.reduce((s, x) => s + (x.marketValue != null ? +x.marketValue : _calcBookValue(x)), 0);
  // مستحقات الموردين (الخصوم)
  const suppDebt = (DB.get('suppliers') || []).reduce((s, sup) => {
    const d = getSupDebt(sup.id);
    return s + (+d.debt || 0);
  }, 0);
  const totalAssetsBook = totalCash + totalStock + totalClientDebt + totalBookVal;
  const totalAssetsMarket = totalCash + totalStock + totalClientDebt + totalMarketVal;
  const netWorthBook = totalAssetsBook - suppDebt;
  const netWorthMarket = totalAssetsMarket - suppDebt;
  const totalOriginalCost = fixedAssets.reduce((s, x) => s + (+x.cost || 0), 0);
  const growthPct = totalOriginalCost > 0 ? Math.round((totalMarketVal - totalOriginalCost) / totalOriginalCost * 100) : 0;
  const Row = (lbl, val, color = 'var(--text)') => `<tr><td style="padding:7px 10px;color:var(--text2)">${lbl}</td><td style="padding:7px 10px;text-align:left;font-weight:700;color:${color}">${fmt(val)} ${c}</td></tr>`;
  body.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
      <div style="background:var(--bg3);border-radius:10px;padding:14px;text-align:center;border:1px solid var(--border)">
        <div style="font-size:11px;color:var(--text3);margin-bottom:6px">🧾 قيمة الأصول وقت الشراء (إجمالي التكلفة الأصلية)</div>
        <div style="font-size:19px;font-weight:900;color:var(--text)">${fmt(totalOriginalCost)} ${c}</div>
      </div>
      <div style="background:rgba(201,168,76,.12);border-radius:10px;padding:14px;text-align:center;border:1px solid var(--gold)">
        <div style="font-size:11px;color:var(--text3);margin-bottom:6px">💎 قيمة الأصول الآن (بالتقدير السوقي)</div>
        <div style="font-size:19px;font-weight:900;color:var(--gold2)">${fmt(totalMarketVal)} ${c}</div>
        <div style="font-size:10px;color:${growthPct >= 0 ? 'var(--green)' : 'var(--red)'};margin-top:4px">${growthPct >= 0 ? '▲' : '▼'} ${Math.abs(growthPct)}% ${growthPct >= 0 ? 'زيادة' : 'نقص'} عن سعر الشراء</div>
      </div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:12px">
      <tr><td colspan="2" style="padding:10px 10px 4px;font-size:11px;font-weight:800;color:var(--text3)">تفاصيل التقييم الشامل — يشمل النقدية والمخزون والمديونيات مع الأصول</td></tr>
      ${Row('💵 النقدية بكل الخزائن', totalCash)}
      ${Row('📦 المخزون (خامات+نصف مصنع+منتج نهائي)', totalStock)}
      ${Row('🧾 مديونيات العملاء (مستحقة لنا)', totalClientDebt)}
      ${Row('🖥️ الأصول الثابتة — دفترية', totalBookVal, 'var(--teal)')}
      ${Row('💎 الأصول الثابتة — سوقية تقديرية', totalMarketVal, 'var(--gold2)')}
      <tr style="border-top:1px solid var(--border)"><td style="padding:7px 10px;color:var(--text2)">📉 مستحقات الموردين (مطروحة)</td><td style="padding:7px 10px;text-align:left;font-weight:700;color:var(--red)">− ${fmt(suppDebt)} ${c}</td></tr>
      <tr style="background:var(--bg3)"><td style="padding:10px;font-weight:800">🏭 صافي قيمة المعمل — بالقيمة الدفترية</td><td style="padding:10px;text-align:left;font-weight:900;font-size:14px;color:var(--teal)">${fmt(netWorthBook)} ${c}</td></tr>
      <tr style="background:rgba(201,168,76,.12)"><td style="padding:10px;font-weight:800">🏭 صافي قيمة المعمل — بالقيمة السوقية التقديرية</td><td style="padding:10px;text-align:left;font-weight:900;font-size:15px;color:var(--gold2)">${fmt(netWorthMarket)} ${c}</td></tr>
    </table>
    <div style="font-size:11px;color:var(--text3);margin-top:8px">* الرقمان بيتحدّثوا لحظيًا حسب بيانات الخزينة والمخزون والمديونيات حتى تاريخ اليوم (${todayStr}). الرواتب المستحقة غير مطروحة هنا — راجع صفحة "الميزان المحاسبي" للتفاصيل الكاملة.</div>`;
}
function delFixedAsset(id) {
  if (!can('fixed-assets.delete')) {
    toast('ليس لديك صلاحية حذف الأصول الثابتة', 'err');
    return;
  }
  confirm2('حذف هذا الأصل؟', () => {
    DB.set('fixed_assets', (DB.get('fixed_assets') || []).filter(x => x.id !== id));
    renderFixedAssets();
    toast('تم الحذف');
  });
}

// ── تقرير طباعة/PDF لكل الأصول الثابتة ──
function printAssetsReport() {
  const list = DB.get('fixed_assets') || [];
  if (!list.length) {
    toast('لا توجد أصول لعرضها في التقرير', 'err');
    return;
  }
  const c = cur();
  const li = DB.get('labinfo') || {};
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:44px;object-fit:contain;border-radius:6px">' : '<div style="font-size:30px">🖥️</div>';
  const totalCost = list.reduce((s, x) => s + (+x.cost || 0), 0);
  const totalBookVal = list.reduce((s, x) => s + _calcBookValue(x), 0);
  const totalMarketVal = list.reduce((s, x) => s + (x.marketValue != null ? +x.marketValue : _calcBookValue(x)), 0);
  const totalMaint = list.reduce((s, x) => s + _faMaintTotalCost(x), 0);
  const rows = list.map((x, i) => {
    const bookVal = _calcBookValue(x);
    return '<tr style="' + (i % 2 === 0 ? 'background:#f8f9fa' : '') + '">' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700">' + esc(x.name) + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px">' + esc(x.cat || '—') + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px">' + (x.purchaseDate || '—') + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px">' + fmt(+x.cost || 0) + ' ' + c + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;font-weight:700;color:#0d9488">' + fmt(bookVal) + ' ' + c + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;font-weight:700;color:#8a6520">' + (x.marketValue != null ? fmt(+x.marketValue) + ' ' + c : '—') + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px">' + esc(x.location || '—') + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px">' + esc(x.responsible || '—') + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-size:10px">' + esc(x.status) + '</td>' + '</tr>';
  }).join('');
  const html = '<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">' + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap">' + '<style>*{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}body{background:#e8edf5;padding:20px}.pp{background:#fff;max-width:210mm;margin:0 auto;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.15);border:1px solid #dde3ee}@media print{body{background:#fff;padding:0}.pp{box-shadow:none;border-radius:0}@page{size:A4;margin:10mm}}</style>' + '</head><body><div class="pp">' + '<div style="background:#fff;border-bottom:3px solid #c9a84c;padding:16px 24px;display:flex;justify-content:space-between;align-items:center">' + '<div style="display:flex;align-items:center;gap:12px">' + logo + '<div><div style="font-size:16px;font-weight:900;color:#0d1b3e">' + (li.name || 'Perfect Lab Pro') + '</div><div style="font-size:10px;color:#666;margin-top:2px">' + (li.addr || '') + '</div></div></div>' + '<div style="text-align:left"><div style="font-size:10px;color:#555;letter-spacing:2px;text-transform:uppercase">FIXED ASSETS REPORT</div><div style="font-size:13px;font-weight:700;color:#8a6520">تقرير الأصول الثابتة</div><div style="font-size:10px;color:#666;margin-top:2px">' + today() + '</div></div>' + '</div>' + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:16px 24px">' + '<div style="background:#f4f6fb;border-radius:8px;padding:10px;text-align:center"><div style="font-size:10px;color:#666">عدد الأصول</div><div style="font-size:15px;font-weight:900;color:#0d1b3e">' + list.length + '</div></div>' + '<div style="background:#f4f6fb;border-radius:8px;padding:10px;text-align:center"><div style="font-size:10px;color:#666">إجمالي التكلفة</div><div style="font-size:14px;font-weight:900;color:#0d1b3e">' + fmt(totalCost) + ' ' + c + '</div></div>' + '<div style="background:#eefaf7;border-radius:8px;padding:10px;text-align:center"><div style="font-size:10px;color:#666">القيمة الدفترية</div><div style="font-size:14px;font-weight:900;color:#0d9488">' + fmt(totalBookVal) + ' ' + c + '</div></div>' + '<div style="background:rgba(201,168,76,.12);border-radius:8px;padding:10px;text-align:center"><div style="font-size:10px;color:#666">القيمة السوقية</div><div style="font-size:14px;font-weight:900;color:#8a6520">' + fmt(totalMarketVal) + ' ' + c + '</div></div>' + '</div>' + '<div style="padding:0 24px 20px">' + '<table style="width:100%;border-collapse:collapse">' + '<thead><tr style="background:linear-gradient(90deg,#1a3a6b,#0f2a52);color:#fff">' + '<th style="padding:7px 8px;text-align:right;font-size:10px">الاسم</th><th style="padding:7px 8px;text-align:right;font-size:10px">الفئة</th><th style="padding:7px 8px;text-align:right;font-size:10px">تاريخ الشراء</th><th style="padding:7px 8px;text-align:right;font-size:10px">التكلفة</th><th style="padding:7px 8px;text-align:right;font-size:10px">القيمة الدفترية</th><th style="padding:7px 8px;text-align:right;font-size:10px">القيمة السوقية</th><th style="padding:7px 8px;text-align:right;font-size:10px">المكان</th><th style="padding:7px 8px;text-align:right;font-size:10px">المسؤول</th><th style="padding:7px 8px;text-align:right;font-size:10px">الحالة</th>' + '</tr></thead><tbody>' + rows + '</tbody>' + '<tfoot><tr style="background:#1a3a6b;color:#e8c96a"><td colspan="3" style="padding:8px;font-size:11px;font-weight:800">الإجمالي (إجمالي الصيانة: ' + fmt(totalMaint) + ' ' + c + ')</td><td style="padding:8px;font-size:11px;font-weight:900">' + fmt(totalCost) + ' ' + c + '</td><td style="padding:8px;font-size:11px;font-weight:900">' + fmt(totalBookVal) + ' ' + c + '</td><td style="padding:8px;font-size:11px;font-weight:900" colspan="4">' + fmt(totalMarketVal) + ' ' + c + '</td></tr></tfoot>' + '</table>' + '<div style="margin-top:16px;padding-top:10px;border-top:2px solid #e5e7eb;display:flex;justify-content:space-between;font-size:10px;color:#555">' + '<span>🦷 ' + (li.name || 'Perfect Lab Pro') + '</span><span>طُبع: ' + new Date().toLocaleDateString('ar-EG') + '</span>' + '</div></div></div>' + '\x3cscript>window.onload=function(){setTimeout(function(){window.print();},800);}<\/script></body></html>';
  _doPrint(html);
}

// ============================================================
// 4. SPARE PARTS — قطع الغيار بالجرد الرجعي
// ============================================================
function openSpareSettlementModal(id) {
  refreshDeptDropdowns();
  if (!can('spare-parts.add')) {
    toast('ليس لديك صلاحية لتسوية قطع الغيار', 'err');
    return;
  }
  // Populate item select from inventory (productive spare parts)
  const inv = DB.get('inventory') || [];
  const sel = document.getElementById('sp-item');
  sel.innerHTML = '<option value="">-- اختر الصنف --</option>' + inv.map(x => `<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('');
  document.getElementById('sp-dept').value = '';
  document.getElementById('sp-start').value = '';
  document.getElementById('sp-end').value = today();
  document.getElementById('sp-notes').value = '';
  document.getElementById('sp-total-cost').textContent = '—';
  document.getElementById('sp-products-count').value = '';
  document.getElementById('sp-per-unit').textContent = '—';
  document.getElementById('sp-calc-note').textContent = '';
  document.getElementById('sp-warn').style.display = 'none';
  sel.dataset.editId = '';
  if (id) {
    const rec = (DB.get('spare_parts_consumption') || []).find(x => x.id == id);
    if (rec) {
      sel.value = rec.item || '';
      document.getElementById('sp-dept').value = rec.dept || '';
      document.getElementById('sp-start').value = rec.start || '';
      document.getElementById('sp-end').value = rec.end || '';
      document.getElementById('sp-notes').value = rec.notes || '';
      document.getElementById('sp-products-count').value = rec.productsCount || '';
      sel.dataset.editId = id;
      calcSpareProducts();
    }
  }
  openOv('ov-spare-settlement');
}
function loadSparePartInfo() {
  calcSpareProducts();
}
function calcSpareProducts() {
  const item = document.getElementById('sp-item').value;
  const dept = document.getElementById('sp-dept').value;
  const start = document.getElementById('sp-start').value;
  const end = document.getElementById('sp-end').value;
  const c = cur();
  if (!item || !start || !end) {
    document.getElementById('sp-total-cost').textContent = '—';
    return;
  }
  // Find withdrawal cost from dept_withdrawals
  const withdrawals = (DB.get('dept_withdrawals') || []).filter(r => {
    if (dept && r.dept !== dept) return false;
    return r.date >= start && r.date <= end;
  });
  let totalCost = 0;
  withdrawals.forEach(r => {
    (r.items || []).forEach(it => {
      if (it.name === item) totalCost += it.total;
    });
  });
  document.getElementById('sp-total-cost').textContent = fmt(totalCost) + ' ' + c;
  // Count products from archive in this period for this dept
  const archive = DB.get('archive') || [];
  // فلترة الأرشيف بالفترة ثم بالقسم عبر الـ map
  const prices_sp = DB.get('prices') || [];
  const linkedCats_sp = dept ? getCatsForDept(dept) : [];
  const arcFiltered = archive.filter(r => {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    if (d < start || d > end) return false;
    if (!dept || !linkedCats_sp.length) return true; // لو مش محدد قسم أو مفيش ربط — خد الكل
    const pr = prices_sp.find(p => p.name === r.product || p.id === r.productId);
    const cat = (pr === null || pr === void 0 ? void 0 : pr.prodCat) || getProductionCat(r.product) || '';
    return linkedCats_sp.includes(cat);
  });
  const productsCount = arcFiltered.reduce((s, r) => s + (+r.qty || 1), 0);
  if (!document.getElementById('sp-products-count').value) {
    document.getElementById('sp-products-count').value = productsCount;
  }
  document.getElementById('sp-calc-note').innerHTML = `تم جلب <strong>${arcFiltered.length}</strong> سجل أرشيف (${productsCount} منتج) في الفترة من ${start} إلى ${end}`;
  calcSparePerUnit();
  // Show warning if no cost found
  const warn = document.getElementById('sp-warn');
  if (totalCost === 0) {
    warn.style.display = 'block';
    warn.textContent = '⚠️ لم يتم العثور على صرف لهذا الصنف في الفترة المحددة. تأكد من صرف القطعة عبر صرف الأقسام.';
  } else {
    warn.style.display = 'none';
  }
}
function calcSparePerUnit() {
  const totalCostText = document.getElementById('sp-total-cost').textContent;
  const totalCost = parseFloat(totalCostText) || 0;
  const count = +document.getElementById('sp-products-count').value || 0;
  if (totalCost && count) {
    const perUnit = totalCost / count;
    document.getElementById('sp-per-unit').textContent = fmt(perUnit);
  } else {
    document.getElementById('sp-per-unit').textContent = '—';
  }
}
function saveSpareSettlement() {
  if (!can('spare-parts.add')) {
    toast('ليس لديك صلاحية تسوية قطع الغيار', 'err');
    return;
  }
  const item = document.getElementById('sp-item').value;
  const dept = document.getElementById('sp-dept').value;
  const start = document.getElementById('sp-start').value;
  const end = document.getElementById('sp-end').value;
  const notes = document.getElementById('sp-notes').value;
  const productsCount = +document.getElementById('sp-products-count').value || 0;
  if (!item || !start || !end || !productsCount) {
    toast('أكمل البيانات المطلوبة وعدد المنتجات', 'err');
    return;
  }
  // Re-calc cost
  const c = cur();
  const withdrawals = (DB.get('dept_withdrawals') || []).filter(r => {
    if (dept && r.dept !== dept) return false;
    return r.date >= start && r.date <= end;
  });
  let totalCost = 0;
  withdrawals.forEach(r => {
    (r.items || []).forEach(it => {
      if (it.name === item) totalCost += it.total;
    });
  });
  const costPerUnit = totalCost / productsCount;
  const editId = document.getElementById('sp-item').dataset.editId ? +document.getElementById('sp-item').dataset.editId : null;
  const list = DB.get('spare_parts_consumption') || [];
  // If edit, revert previous retroactive effect
  if (editId) {
    const old = list.find(x => x.id === editId);
    if (old && old.applied) _revertSpareRetroactive(old);
  }
  const rec = {
    id: editId || spNextId(),
    item,
    dept,
    start,
    end,
    totalCost,
    productsCount,
    costPerUnit,
    notes,
    applied: false,
    createdAt: Date.now()
  };
  // Apply retroactively to archive
  const updated = _applySpareRetroactive(rec);
  rec.applied = true;
  rec.affectedCount = updated;
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx >= 0) list[idx] = rec;
  } else {
    list.push(rec);
  }
  DB.set('spare_parts_consumption', list);
  closeOv('ov-spare-settlement');
  renderSpareParts();
  toast('تم التطبيق على ' + updated + ' سجل في الأرشيف');
}
function _applySpareRetroactive(rec) {
  const archive = DB.get('archive') || [];
  let count = 0;
  archive.forEach(r => {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    if (d >= rec.start && d <= rec.end) {
      const qty = +r.qty || 1;
      r.sparePartsCost = (+r.sparePartsCost || 0) + rec.costPerUnit * qty;
      // Update total cost in record if possible
      r._spareParts = r._spareParts || [];
      r._spareParts.push({
        id: rec.id,
        item: rec.item,
        added: rec.costPerUnit * qty
      });
      count++;
    }
  });
  _listRowWrite('archive', archive);
  return count;
}
function _revertSpareRetroactive(rec) {
  const archive = DB.get('archive') || [];
  archive.forEach(r => {
    if (r._spareParts) {
      const entry = r._spareParts.find(x => x.id === rec.id);
      if (entry) {
        r.sparePartsCost = Math.max(0, (+r.sparePartsCost || 0) - entry.added);
        r._spareParts = r._spareParts.filter(x => x.id !== rec.id);
      }
    }
  });
  _listRowWrite('archive', archive);
}
function renderSpareParts() {
  const list = DB.get('spare_parts_consumption') || [];
  const c = cur();
  const totalCost = list.reduce((s, x) => s + (+x.totalCost || 0), 0);
  document.getElementById('sp-stats').innerHTML = `
    <div class="stat" style="--c:var(--blue)"><label>إجمالي التسويات</label><div class="val">${list.length}</div></div>
    <div class="stat" style="--c:var(--orange)"><label>إجمالي تكلفة القطع</label><div class="val">${fmt(totalCost)}</div><div class="sub">${c}</div></div>`;
  const tb = document.getElementById('sp-tb');
  tb.innerHTML = list.sort((a, b) => b.createdAt - a.createdAt).map(r => `
    <tr>
      <td><strong>${esc(r.item)}</strong></td>
      <td>${badge(r.dept || 'عام', 'bg-purple')}</td>
      <td style="font-size:11px">${r.start || '—'}</td>
      <td style="font-size:11px">${r.end || '—'}</td>
      <td style="color:var(--gold2);font-weight:700">${fmt(r.totalCost)} ${c}</td>
      <td>${r.productsCount}</td>
      <td style="color:var(--teal);font-weight:700">${fmt(r.costPerUnit)} ${c}</td>
      <td>${r.applied ? badge('مُطبَّق', 'bg-green') : badge('معلق', 'bg-orange')}${r.affectedCount ? ' (' + r.affectedCount + ' سجل)' : ''}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="openSpareSettlementModal(${r.id})">✏️</button>
        <button class="btn btn-sm" style="background:var(--red);color:#fff" onclick="delSparePart(${r.id})">🗑️</button>
      </td>
    </tr>`).join('');
  document.getElementById('sp-empty').style.display = list.length ? 'none' : 'block';
}
function delSparePart(id) {
  if (!can('spare-parts.add')) {
    toast('ليس لديك صلاحية حذف قطع الغيار', 'err');
    return;
  }
  confirm2('حذف هذه التسوية وإلغاء تأثيرها الرجعي؟', () => {
    const list = DB.get('spare_parts_consumption') || [];
    const rec = list.find(x => x.id === id);
    if (rec && rec.applied) _revertSpareRetroactive(rec);
    DB.set('spare_parts_consumption', list.filter(x => x.id !== id));
    renderSpareParts();
    toast('تم الحذف وإلغاء التأثير الرجعي');
  });
}

// FIX #CLEANUP-DEAD-FEATURE: حُذف نظام "أرقام واتساب وقوالب الرسائل" بالكامل
// (كان يتضمن مودالي إضافة/تعديل ov-wa-num و ov-wa-tpl، ودوال
// openWaNumModal/saveWaNum/renderWaNumbers/delWaNum/openWaTplModal/saveWaTpl/
// renderWaTemplates/delWaTpl/useTemplateNow/wtUpdatePreview) — لم تكن هناك أي
// صفحة قائمة (wa-num-tb/wa-tpl-grid) تعرض السجلات، ولا أي زر بالواجهة يفتح
// المودالات لأول مرة، فلم يكن للميزة أي نقطة دخول فعلية للمستخدم. هذه الميزة
// مختلفة عن نظام "أرقام الإدمن" الجديد قيد التطوير حالياً.
// === TEAM MONITOR PAGE (واتساب + تتبع الفريق) ===================
// ================================================================

// ================================================================
// END — Team Monitor (removed)
// ================================================================

// ================================================================
// FIX #CLEANUP-DEAD-FEATURE: حُذف نظام "زيارات المندوب العامة" بالكامل
// (calcVisitDuration, openVisitModal, saveVisit, ومودال ov-visit في HTML)
// — كانت بقايا من صفحة "متابعة الفريق" (Team Monitor) المحذوفة سابقاً،
// ولم يكن هناك أي زر بالواجهة يستدعي openVisitModal لفتح المودال أصلاً.
// النظام الفعّال البديل لتسجيل الزيارات هو "زيارة عميل محتمل"
// (openProspectVisitModal / saveProspectVisit) في صفحة العملاء المحتملين.
// ================================================================

// ================================================================
// PROSPECTS MODULE — العملاء المحتملون v21
// ================================================================

function proResultBadge(r) {
  const m = {
    interested: '<span class="badge bg-green">✅ مهتم</span>',
    not_interested: '<span class="badge bg-red">❌ غير مهتم</span>',
    follow: '<span class="badge bg-blue">🔄 متابعة</span>',
    contracted: '<span class="badge bg-gold">🤝 تعاقد</span>',
    new: '<span class="badge bg-gray">🆕 جديد</span>'
  };
  return m[r] || '<span class="badge bg-gray">—</span>';
}
function swProspectTab(id, el) {
  document.querySelectorAll('#pg-prospects .ms').forEach(x => x.classList.remove('on'));
  document.querySelectorAll('#pg-prospects .tab').forEach(x => x.classList.remove('on'));
  document.getElementById(id).classList.add('on');
  if (el) el.classList.add('on');
  if (id === 'prt-visits') renderProspectVisits();
  if (id === 'prt-followups') renderProspectFollowups();
  if (id === 'prt-analytics') renderProspectAnalytics();
}
function renderProspectKPIs() {
  const prospects = DB.get('prospects') || [];
  const visits = DB.get('prospect_visits') || [];
  const total = prospects.length;
  const interested = prospects.filter(p => p.status === 'interested' || p.status === 'contracted').length;
  const contracted = prospects.filter(p => p.status === 'contracted').length;
  const today_visits = visits.filter(v => v.date === today()).length;
  const conversion = total > 0 ? Math.round(contracted / total * 100) : 0;
  const el = document.getElementById('pros-stats');
  if (!el) return;
  el.innerHTML = `
    <div class="stat" style="--c:var(--blue)"><div class="ico">🏥</div><label>إجمالي المحتملين</label><div class="val">${total}</div></div>
    <div class="stat" style="--c:var(--green)"><div class="ico">✅</div><label>مهتمون</label><div class="val">${interested}</div></div>
    <div class="stat" style="--c:var(--gold)"><div class="ico">🤝</div><label>تم التعاقد</label><div class="val">${contracted}</div></div>
    <div class="stat" style="--c:var(--teal)"><div class="ico">📋</div><label>زيارات اليوم</label><div class="val">${today_visits}</div></div>
    <div class="stat" style="--c:var(--purple)"><div class="ico">📈</div><label>نسبة التحويل</label><div class="val">${conversion}%</div></div>
  `;
  const nb = document.getElementById('nb-prospects');
  if (nb) nb.textContent = total;
}
function renderProspectsList() {
  var _document$getElementB31, _document$getElementB32, _document$getElementB33;
  const prospects = DB.get('prospects') || [];
  const visits = DB.get('prospect_visits') || [];
  const search = (((_document$getElementB31 = document.getElementById('pros-search')) === null || _document$getElementB31 === void 0 ? void 0 : _document$getElementB31.value) || '').toLowerCase();
  const filterResult = ((_document$getElementB32 = document.getElementById('pros-filter-result')) === null || _document$getElementB32 === void 0 ? void 0 : _document$getElementB32.value) || '';
  const filterDel = ((_document$getElementB33 = document.getElementById('pros-filter-delegate')) === null || _document$getElementB33 === void 0 ? void 0 : _document$getElementB33.value) || '';
  const delegates = DB.get('delegates') || [];
  const delSel = document.getElementById('pros-filter-delegate');
  if (delSel && delSel.options.length <= 1) {
    delegates.forEach(d => {
      const o = document.createElement('option');
      o.value = d.name;
      o.textContent = d.name;
      delSel.appendChild(o);
    });
  }
  let list = prospects.filter(p => {
    const q = search ? (p.center || '').toLowerCase().includes(search) || (p.doctor || '').toLowerCase().includes(search) || (p.address || '').toLowerCase().includes(search) || (p.gov || '').includes(search) : true;
    const r = filterResult ? p.status === filterResult : true;
    const d = filterDel ? p.delegate === filterDel : true;
    return q && r && d;
  });
  const tb = document.getElementById('pros-tb');
  const empty = document.getElementById('pros-empty');
  if (!list.length) {
    tb.innerHTML = '';
    if (empty) empty.style.display = '';
    return;
  }
  if (empty) empty.style.display = 'none';
  tb.innerHTML = list.map((p, i) => {
    const lastVisit = visits.filter(v => v.prospectId === p.id).sort((a, b) => b.date.localeCompare(a.date))[0];
    const hasGPS = p.lat && p.lng;
    const mapLink = hasGPS ? `https://www.google.com/maps?q=${p.lat},${p.lng}` : p.mapsLink || '';
    const location = p.gov ? p.gov + (p.city ? ' / ' + p.city : '') : '—';
    return `<tr>
      <td class="chk-col"><input type="checkbox" data-id="${p.id}" class="row-chk" data-tb="pros-tb"></td>
      <td>${i + 1}</td>
      <td>${p.centerImg ? `<img src="${p.centerImg}" style="width:28px;height:28px;border-radius:6px;object-fit:cover;margin-left:6px;vertical-align:middle">` : ''}
        <strong>${esc(p.center)}</strong></td>
      <td>${p.doctorImg ? `<img src="${p.doctorImg}" style="width:24px;height:24px;border-radius:50%;object-fit:cover;margin-left:4px;vertical-align:middle">` : ''} ${esc(p.doctor)}</td>
      <td style="font-size:11px">${esc(location)}</td>
      <td dir="ltr">${esc(p.phone || '—')}</td>
      <td>${esc(p.delegate || '—')}</td>
      <td style="text-align:center">${p.units ? esc(String(p.units)) : '—'}</td>
      <td style="font-size:11px">${p.createdAt ? new Date(p.createdAt).toLocaleDateString('ar-EG') : '—'}</td>
      <td style="font-size:11px">${lastVisit ? lastVisit.date : '—'}</td>
      <td>${proResultBadge(p.status || 'new')}</td>
      <td>${mapLink ? `<a href="${mapLink}" target="_blank" class="btn btn-ghost btn-sm" style="padding:3px 8px">🗺️</a>` : '<span style="color:var(--text3);font-size:10px">—</span>'}</td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" onclick="openProspectVisitModal('',${p.id})">📋 زيارة</button>
          <button class="btn btn-blue btn-sm" onclick="openProspectModal(${p.id})">✏️</button>
          <button class="btn btn-green btn-sm" onclick="openActivateProspect(${p.id})">✅ تفعيل</button>
          <button class="btn btn-red btn-sm" onclick="deleteProspect(${p.id})">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join('');
}
function renderProspectVisits() {
  var _document$getElementB34, _document$getElementB35;
  const visits = DB.get('prospect_visits') || [];
  const prospects = DB.get('prospects') || [];
  const filterDel = ((_document$getElementB34 = document.getElementById('pv-filter-del')) === null || _document$getElementB34 === void 0 ? void 0 : _document$getElementB34.value) || '';
  const filterDate = ((_document$getElementB35 = document.getElementById('pv-filter-date')) === null || _document$getElementB35 === void 0 ? void 0 : _document$getElementB35.value) || '';
  const delegates = DB.get('delegates') || [];
  const dSel = document.getElementById('pv-filter-del');
  if (dSel && dSel.options.length <= 1) {
    delegates.forEach(d => {
      const o = document.createElement('option');
      o.value = d.name;
      o.textContent = d.name;
      dSel.appendChild(o);
    });
  }
  let list = [...visits].filter(v => {
    const d = filterDel ? v.delegate === filterDel : true;
    const dt = filterDate ? v.date === filterDate : true;
    return d && dt;
  }).sort((a, b) => b.date.localeCompare(a.date));
  const tb = document.getElementById('pros-visits-tb');
  const empty = document.getElementById('pros-visits-empty');
  if (!list.length) {
    tb.innerHTML = '';
    if (empty) empty.style.display = '';
    return;
  }
  if (empty) empty.style.display = 'none';
  tb.innerHTML = list.map((v, i) => {
    const pr = prospects.find(p => p.id === v.prospectId) || {};
    return `<tr>
      <td>${i + 1}</td><td>${esc(pr.center || v.center || '—')}</td>
      <td>${esc(v.doctor || pr.doctor || '—')}</td>
      <td>${esc(v.delegate || '—')}</td><td>${v.date || '—'}</td>
      <td>${proResultBadge(v.result)}</td>
      <td style="font-size:11px;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(v.notes || '—')}</td>
      <td>
        <button class="btn btn-blue btn-sm" onclick="openProspectVisitModal(${v.id})">✏️</button>
        <button class="btn btn-red btn-sm" onclick="deleteProspectVisit(${v.id})">🗑️</button>
      </td>
    </tr>`;
  }).join('');
}
function renderProspectFollowups() {
  // followups are now derived from prospects with status=follow
  const prospects = DB.get('prospects') || [];
  const visits = DB.get('prospect_visits') || [];
  const pending = prospects.filter(p => p.status === 'follow' || p.status === 'interested' || p.status === 'new');
  const grid = document.getElementById('pros-followups-grid');
  const empty = document.getElementById('pros-followups-empty');
  if (!pending.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = '';
    return;
  }
  if (empty) empty.style.display = 'none';
  grid.innerHTML = pending.map(p => {
    const lastVisit = visits.filter(v => v.prospectId === p.id).sort((a, b) => b.date.localeCompare(a.date))[0];
    const statusColor = {
      follow: 'var(--blue)',
      interested: 'var(--green)',
      new: 'var(--text3)'
    };
    const bc = statusColor[p.status || 'new'] || 'var(--text3)';
    return `<div style="background:var(--bg2);border:1px solid var(--border);border-right:4px solid ${bc};border-radius:10px;padding:14px">
      <div style="font-weight:700;font-size:13px">${esc(p.center)}</div>
      <div style="font-size:11px;color:var(--text2);margin:4px 0">👨‍⚕️ ${esc(p.doctor)} | 🚗 ${esc(p.delegate || '—')}</div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:8px">📅 آخر زيارة: ${lastVisit ? lastVisit.date : 'لم تتم بعد'}</div>
      ${proResultBadge(p.status || 'new')}
      <div style="margin-top:8px;display:flex;gap:6px">
        <button class="btn btn-ghost btn-sm" onclick="openProspectVisitModal('',${p.id})">📋 زيارة جديدة</button>
        <button class="btn btn-green btn-sm" onclick="openActivateProspect(${p.id})">✅ تفعيل</button>
      </div>
    </div>`;
  }).join('');
}
function renderProspectAnalytics() {
  const prospects = DB.get('prospects') || [];
  const visits = DB.get('prospect_visits') || [];
  const delegates = DB.get('delegates') || [];
  const grid = document.getElementById('pros-analytics-grid');
  if (!grid) return;

  // --- Build delegate stats ---
  const delStats = {};
  delegates.forEach(d => {
    delStats[d.name] = {
      name: d.name,
      line: d.line || '—',
      visits: 0,
      contracted: 0,
      interested: 0,
      follow: 0,
      not_interested: 0,
      prospects: 0
    };
  });
  visits.forEach(v => {
    if (!delStats[v.delegate]) delStats[v.delegate] = {
      name: v.delegate,
      line: '—',
      visits: 0,
      contracted: 0,
      interested: 0,
      follow: 0,
      not_interested: 0,
      prospects: 0
    };
    delStats[v.delegate].visits++;
    if (v.result === 'contracted') delStats[v.delegate].contracted++;
    if (v.result === 'interested') delStats[v.delegate].interested++;
    if (v.result === 'follow') delStats[v.delegate].follow++;
    if (v.result === 'not_interested') delStats[v.delegate].not_interested++;
  });
  prospects.forEach(p => {
    if (p.delegate) {
      if (!delStats[p.delegate]) delStats[p.delegate] = {
        name: p.delegate,
        line: '—',
        visits: 0,
        contracted: 0,
        interested: 0,
        follow: 0,
        not_interested: 0,
        prospects: 0
      };
      delStats[p.delegate].prospects++;
    }
  });

  // --- Sort by visits desc ---
  const delArr = Object.values(delStats).sort((a, b) => b.visits - a.visits);
  const maxVisits = Math.max(...delArr.map(d => d.visits), 1);

  // --- Build line stats (group delegates by line) ---
  const lineStats = {};
  delArr.forEach(d => {
    const ln = d.line || 'غير محدد';
    if (!lineStats[ln]) lineStats[ln] = {
      line: ln,
      delegates: [],
      visits: 0,
      contracted: 0
    };
    lineStats[ln].delegates.push(d.name);
    lineStats[ln].visits += d.visits;
    lineStats[ln].contracted += d.contracted;
  });
  const lineArr = Object.values(lineStats).sort((a, b) => b.visits - a.visits);

  // --- Status summary ---
  const statusMap = {
    interested: 0,
    not_interested: 0,
    follow: 0,
    contracted: 0,
    new: 0
  };
  prospects.forEach(p => {
    const s = p.status || 'new';
    if (s in statusMap) statusMap[s]++;
  });
  const total = prospects.length || 1;
  const convRate = Math.round(statusMap.contracted / total * 100);

  // --- Last 7 days visits ---
  const days = Array.from({
    length: 7
  }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();
  const dayCounts = days.map(d => visits.filter(v => v.date === d).length);
  const maxDay = Math.max(...dayCounts, 1);

  // --- Delegate rows ---
  const delRows = delArr.length ? delArr.map((d, i) => {
    const conv = d.visits > 0 ? Math.round(d.contracted / d.visits * 100) : 0;
    const barW = Math.round(d.visits / maxVisits * 100);
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
    const convColor = conv >= 30 ? 'var(--green)' : conv >= 15 ? 'var(--gold)' : 'var(--red)';
    return `<tr style="border-bottom:1px solid var(--border)">
      <td style="padding:8px 10px;font-weight:700">${medal} ${esc(d.name)}</td>
      <td style="padding:8px 10px;text-align:center;font-size:11px;color:var(--text2)">${esc(d.line)}</td>
      <td style="padding:8px 10px;text-align:center"><span style="color:var(--teal);font-weight:700">${d.prospects}</span></td>
      <td style="padding:8px 10px">
        <div style="display:flex;align-items:center;gap:6px">
          <div style="flex:1;background:var(--bg3);border-radius:4px;height:8px;overflow:hidden">
            <div style="width:${barW}%;background:var(--blue);height:100%;border-radius:4px"></div>
          </div>
          <span style="font-weight:700;min-width:20px;text-align:center">${d.visits}</span>
        </div>
      </td>
      <td style="padding:8px 10px;text-align:center"><span style="color:var(--green);font-weight:700">${d.interested}</span></td>
      <td style="padding:8px 10px;text-align:center"><span style="color:var(--orange);font-weight:700">${d.follow}</span></td>
      <td style="padding:8px 10px;text-align:center"><span style="color:var(--gold);font-weight:900">${d.contracted}</span></td>
      <td style="padding:8px 10px;text-align:center;font-weight:900;color:${convColor}">${conv}%</td>
    </tr>`;
  }).join('') : `<tr><td colspan="8" style="padding:20px;text-align:center;color:var(--text3)">لا توجد بيانات زيارات بعد</td></tr>`;

  // --- Line rows ---
  const lineRows = lineArr.length ? lineArr.map(l => {
    const conv = l.visits > 0 ? Math.round(l.contracted / l.visits * 100) : 0;
    return `<tr style="border-bottom:1px solid var(--border)">
      <td style="padding:8px 10px;font-weight:700">${esc(l.line)}</td>
      <td style="padding:8px 10px;font-size:11px;color:var(--text2)">${l.delegates.map(n => esc(n)).join('، ')}</td>
      <td style="padding:8px 10px;text-align:center;font-weight:700">${l.visits}</td>
      <td style="padding:8px 10px;text-align:center;font-weight:900;color:var(--gold)">${l.contracted}</td>
      <td style="padding:8px 10px;text-align:center;font-weight:900;color:${conv >= 30 ? 'var(--green)' : conv >= 15 ? 'var(--gold)' : 'var(--red)'}">${conv}%</td>
    </tr>`;
  }).join('') : `<tr><td colspan="5" style="padding:20px;text-align:center;color:var(--text3)">لا توجد بيانات</td></tr>`;
  grid.innerHTML = `
    <!-- مقارنة المناديب -->
    <div class="card" style="grid-column:1/-1">
      <div class="card-head">
        <h3>🏆 مقارنة المناديب — الزيارات والتحويل</h3>
        <span style="font-size:11px;color:var(--text3)">${delArr.length} مندوب</span>
      </div>
      <div style="overflow-x:auto;touch-action:pan-y pan-x;-webkit-overflow-scrolling:touch">
        <table style="width:100%;font-size:12px;border-collapse:collapse">
          <thead><tr style="background:var(--bg3)">
            <th style="padding:9px 10px;text-align:right">المندوب</th>
            <th style="padding:9px 10px;text-align:center">الخط</th>
            <th style="padding:9px 10px;text-align:center">الإضافات</th>
            <th style="padding:9px 10px;text-align:right">الزيارات</th>
            <th style="padding:9px 10px;text-align:center">مهتم</th>
            <th style="padding:9px 10px;text-align:center">متابعة</th>
            <th style="padding:9px 10px;text-align:center">تعاقد</th>
            <th style="padding:9px 10px;text-align:center">التحويل%</th>
          </tr></thead>
          <tbody>${delRows}</tbody>
        </table>
      </div>
    </div>

    <!-- مقارنة الخطوط -->
    <div class="card">
      <div class="card-head"><h3>🗺️ مقارنة الخطوط</h3></div>
      <div style="overflow-x:auto;touch-action:pan-y pan-x;-webkit-overflow-scrolling:touch">
        <table style="width:100%;font-size:12px;border-collapse:collapse">
          <thead><tr style="background:var(--bg3)">
            <th style="padding:8px;text-align:right">الخط</th>
            <th style="padding:8px;text-align:right">المناديب</th>
            <th style="padding:8px;text-align:center">الزيارات</th>
            <th style="padding:8px;text-align:center">تعاقد</th>
            <th style="padding:8px;text-align:center">التحويل%</th>
          </tr></thead>
          <tbody>${lineRows}</tbody>
        </table>
      </div>
    </div>

    <!-- حالات العملاء -->
    <div class="card">
      <div class="card-head"><h3>📈 حالات العملاء المحتملين</h3></div>
      <div style="padding:14px">
        <div class="ibox">
          <div class="irow"><label>${proResultBadge('new')}</label><span>${statusMap.new}</span></div>
          <div class="irow"><label>${proResultBadge('interested')}</label><span>${statusMap.interested}</span></div>
          <div class="irow"><label>${proResultBadge('follow')}</label><span>${statusMap.follow}</span></div>
          <div class="irow"><label>${proResultBadge('not_interested')}</label><span>${statusMap.not_interested}</span></div>
          <div class="irow"><label>${proResultBadge('contracted')}</label><span>${statusMap.contracted}</span></div>
        </div>
        <div style="margin-top:12px;text-align:center;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.3);border-radius:8px;padding:14px">
          <div style="font-size:28px;font-weight:900;color:var(--green)">${convRate}%</div>
          <div style="font-size:11px;color:var(--text2);margin-top:3px">نسبة التحويل الإجمالية</div>
          <div style="font-size:10px;color:var(--text3);margin-top:2px">${statusMap.contracted} تعاقد من ${total} عميل</div>
        </div>
      </div>
    </div>

    <!-- الزيارات آخر 7 أيام -->
    <div class="card" style="grid-column:1/-1">
      <div class="card-head"><h3>📅 الزيارات — آخر 7 أيام</h3></div>
      <div style="padding:16px;display:flex;gap:10px;align-items:flex-end;height:140px">
        ${days.map((d, i) => `
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
            <div style="font-size:11px;font-weight:700;color:var(--gold)">${dayCounts[i] || ''}</div>
            <div style="width:100%;background:${dayCounts[i] > 0 ? 'rgba(59,130,246,.75)' : 'var(--bg3)'};border-radius:5px 5px 0 0;height:${Math.max(4, dayCounts[i] / maxDay * 95)}px;transition:height .3s"></div>
            <div style="font-size:9px;color:var(--text3)">${d.slice(5)}</div>
          </div>`).join('')}
      </div>
    </div>
  `;
}
function fillProspectCities() {
  fillCities('pr-gov', 'pr-city');
}
function onManualCoords() {
  var _document$getElementB36, _document$getElementB37;
  const lat = (_document$getElementB36 = document.getElementById('pr-lat')) === null || _document$getElementB36 === void 0 ? void 0 : _document$getElementB36.value;
  const lng = (_document$getElementB37 = document.getElementById('pr-lng')) === null || _document$getElementB37 === void 0 ? void 0 : _document$getElementB37.value;
  if (lat && lng) showLocationPreview(lat, lng);
}
function openProspectModal(editId) {
  document.getElementById('pr-edit-id').value = editId || '';
  document.getElementById('prospect-modal-title').textContent = editId ? '✏️ تعديل عميل محتمل' : '🏥 إضافة عميل محتمل';
  ['pr-center', 'pr-doctor', 'pr-phone', 'pr-whatsapp', 'pr-address', 'pr-notes', 'pr-maps-link'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['pr-lat', 'pr-lng'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('pr-doctors-count').value = 1;
  const unitsEl = document.getElementById('pr-units');
  if (unitsEl) unitsEl.value = '';
  const prev = document.getElementById('pr-center-preview');
  if (prev) prev.style.display = 'none';
  const dprev = document.getElementById('pr-doctor-preview');
  if (dprev) dprev.style.display = 'none';
  document.getElementById('pr-center-img-data').value = '';
  document.getElementById('pr-doctor-img-data').value = '';
  document.getElementById('pr-location-preview').style.display = 'none';
  document.getElementById('doctors-rows').innerHTML = '';
  // Fill gov
  popGov('pr-gov');
  // Fill delegates
  const dels = DB.get('delegates') || [];
  const delSel = document.getElementById('pr-delegate');
  delSel.innerHTML = '<option value="">-- اختر مندوب --</option>' + dels.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
  if (editId) {
    const p = (DB.get('prospects') || []).find(x => x.id === +editId);
    if (p) {
      document.getElementById('pr-center').value = p.center || '';
      document.getElementById('pr-doctor').value = p.doctor || '';
      document.getElementById('pr-phone').value = p.phone || '';
      document.getElementById('pr-whatsapp').value = p.whatsapp || '';
      document.getElementById('pr-address').value = p.address || '';
      document.getElementById('pr-lat').value = p.lat || '';
      document.getElementById('pr-lng').value = p.lng || '';
      document.getElementById('pr-notes').value = p.notes || '';
      document.getElementById('pr-delegate').value = p.delegate || '';
      document.getElementById('pr-doctors-count').value = p.doctorsCount || 1;
      const unitsEl2 = document.getElementById('pr-units');
      if (unitsEl2) unitsEl2.value = p.units || '';
      if (p.gov) {
        popGov('pr-gov', p.gov);
        fillCities('pr-gov', 'pr-city', p.city || '');
      }
      if (p.lat && p.lng) showLocationPreview(p.lat, p.lng);
      if (p.mapsLink) document.getElementById('pr-maps-link').value = p.mapsLink;
      if (p.centerImg) {
        const el = document.getElementById('pr-center-preview');
        el.src = p.centerImg;
        el.style.display = 'block';
        document.getElementById('pr-center-img-data').value = p.centerImg;
      }
      if (p.doctorImg) {
        const el = document.getElementById('pr-doctor-preview');
        el.src = p.doctorImg;
        el.style.display = 'block';
        document.getElementById('pr-doctor-img-data').value = p.doctorImg;
      }
      if (p.doctors && p.doctors.length > 0) p.doctors.forEach(d => addDoctorRow(d));
    }
  }
  openOv('ov-prospect');
}
function addDoctorRow(data) {
  const wrap = document.getElementById('doctors-rows');
  const rowId = 'dr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
  const div = document.createElement('div');
  div.id = rowId;
  div.style.cssText = 'display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin-bottom:8px';
  div.innerHTML = `
    <div class="fg"><label>اسم الطبيب</label><input type="text" class="dr-name" value="${esc((data === null || data === void 0 ? void 0 : data.name) || '')}" placeholder="د. اسم الطبيب"></div>
    <button class="btn btn-red btn-sm" style="margin-bottom:0" onclick="document.getElementById('${rowId}').remove()">✕</button>
  `;
  wrap.appendChild(div);
}
function saveProspect() {
  var _document$getElementB38, _find, _find2;
  if (!can('prospects.add') && !can('prospects.edit')) {
    toast('ليس لديك صلاحية إضافة أو تعديل العملاء المحتملين', 'err');
    return;
  }
  const center = document.getElementById('pr-center').value.trim();
  const doctor = document.getElementById('pr-doctor').value.trim();
  if (!center || !doctor) {
    toast('اسم المركز والدكتور مطلوبان', 'err');
    return;
  }
  const editId = document.getElementById('pr-edit-id').value;
  const extraDoctors = [...document.querySelectorAll('#doctors-rows > div')].map(row => {
    var _row$querySelector;
    return {
      name: ((_row$querySelector = row.querySelector('.dr-name')) === null || _row$querySelector === void 0 ? void 0 : _row$querySelector.value.trim()) || ''
    };
  }).filter(d => d.name);
  const mapsLinkVal = document.getElementById('pr-maps-link').value.trim();
  const lat = parseFloat(document.getElementById('pr-lat').value) || null;
  const lng = parseFloat(document.getElementById('pr-lng').value) || null;
  // Build maps link from coords if no manual link
  const finalMapsLink = mapsLinkVal || (lat && lng ? `https://www.google.com/maps?q=${lat},${lng}` : '');
  const rec = {
    id: editId ? +editId : Date.now(),
    center,
    doctor,
    phone: document.getElementById('pr-phone').value.trim(),
    whatsapp: document.getElementById('pr-whatsapp').value.trim(),
    gov: document.getElementById('pr-gov').value,
    city: document.getElementById('pr-city').value,
    address: document.getElementById('pr-address').value.trim(),
    lat,
    lng,
    mapsLink: finalMapsLink,
    notes: document.getElementById('pr-notes').value.trim(),
    delegate: document.getElementById('pr-delegate').value,
    doctorsCount: +document.getElementById('pr-doctors-count').value || 1,
    units: +((_document$getElementB38 = document.getElementById('pr-units')) === null || _document$getElementB38 === void 0 ? void 0 : _document$getElementB38.value) || 0,
    doctors: extraDoctors,
    centerImg: document.getElementById('pr-center-img-data').value || null,
    doctorImg: document.getElementById('pr-doctor-img-data').value || null,
    status: editId ? ((_find = (DB.get('prospects') || []).find(p => p.id === +editId)) === null || _find === void 0 ? void 0 : _find.status) || 'new' : 'new',
    createdAt: editId ? ((_find2 = (DB.get('prospects') || []).find(p => p.id === +editId)) === null || _find2 === void 0 ? void 0 : _find2.createdAt) || Date.now() : Date.now()
  };
  let list = DB.get('prospects') || [];
  // تحقق من تكرار التليفون
  const recPhone = (rec.phone || '').replace(/\s/g, '');
  if (recPhone) {
    const dupPhone = list.find(p => p.id !== +editId && (p.phone || '').replace(/\s/g, '') === recPhone);
    if (dupPhone) {
      toast('⚠️ رقم التليفون مستخدم بالفعل: ' + dupPhone.center + ' — ' + dupPhone.doctor, 'err');
      return;
    }
  }
  // تحقق من تكرار المركز + المدينة
  const dupCenter = list.find(p => p.id !== +editId && p.center.trim().toLowerCase() === center.trim().toLowerCase() && (p.city || '') === rec.city && (p.gov || '') === rec.gov);
  if (dupCenter) {
    toast('⚠️ هذا المركز مسجل بالفعل في نفس المنطقة: ' + dupCenter.center, 'err');
    return;
  }
  const oldRec = editId ? list.find(p => p.id === +editId) : null;
  if (editId) list = list.map(p => p.id === +editId ? rec : p);else list.push(rec);
  _saveKeyedList('prospects', list);
  // FIX #PROSPECTS-ACTLOG: تسجيل إضافة/تعديل العميل المحتمل في سجل النشاط —
  // كانت غائبة تماماً فيبدو نشاط المندوب في السجل وكأنه "تسجيل دخول" فقط.
  logActivity(editId ? 'prospect.edit' : 'prospect.add', {
    client: rec.center + ' — ' + rec.doctor,
    before: oldRec ? snapshotFields(oldRec, ['center', 'doctor', 'phone', 'delegate', 'status']) : null,
    after: snapshotFields(rec, ['center', 'doctor', 'phone', 'delegate', 'status'])
  });
  closeOv('ov-prospect');
  renderProspects();
  toast('✅ تم الحفظ');
}
function deleteProspect(id) {
  if (!can('prospects.delete')) {
    toast('ليس لديك صلاحية حذف العملاء المحتملين', 'err');
    return;
  }
  confirm2('حذف', 'هل تريد حذف هذا العميل المحتمل؟', () => {
    const list = DB.get('prospects') || [];
    const rec = list.find(p => p.id === +id);
    _saveKeyedList('prospects', list.filter(p => p.id !== +id));
    logActivity('prospect.delete', {
      client: rec ? rec.center + ' — ' + rec.doctor : '#' + id,
      before: rec ? snapshotFields(rec, ['center', 'doctor', 'phone']) : null
    });
    renderProspects();
    toast('تم الحذف');
  });
}
function openProspectVisitModal(editId, prospectId) {
  document.getElementById('pv-edit-id').value = editId || '';
  document.getElementById('pv-notes').value = '';
  document.getElementById('pv-date').value = today();
  document.getElementById('pv-result').value = '';
  const dels = DB.get('delegates') || [];
  const delSel = document.getElementById('pv-delegate');
  delSel.innerHTML = '<option value="">-- اختر --</option>' + dels.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
  const prList = DB.get('prospects') || [];
  const prSel = document.getElementById('pv-prospect');
  prSel.innerHTML = '<option value="">-- اختر عميل محتمل --</option>' + prList.map(p => `<option value="${p.id}">${esc(p.center)} — ${esc(p.doctor)}</option>`).join('');
  prSel.onchange = function () {
    fillDoctorsForProspect(this.value);
  };
  document.getElementById('pv-doctor').innerHTML = '<option value="">-- اختر الدكتور --</option>';
  if (prospectId) {
    prSel.value = prospectId;
    fillDoctorsForProspect(prospectId);
  }
  if (editId) {
    const v = (DB.get('prospect_visits') || []).find(x => x.id === +editId);
    if (v) {
      prSel.value = v.prospectId || '';
      fillDoctorsForProspect(v.prospectId);
      document.getElementById('pv-delegate').value = v.delegate || '';
      document.getElementById('pv-date').value = v.date || today();
      document.getElementById('pv-result').value = v.result || '';
      document.getElementById('pv-notes').value = v.notes || '';
      setTimeout(() => {
        document.getElementById('pv-doctor').value = v.doctor || '';
      }, 100);
    }
  }
  openOv('ov-prospect-visit');
}
function fillDoctorsForProspect(pid) {
  const drSel = document.getElementById('pv-doctor');
  if (!pid) {
    drSel.innerHTML = '<option value="">-- اختر الدكتور --</option>';
    return;
  }
  const p = (DB.get('prospects') || []).find(x => x.id === +pid);
  if (!p) {
    drSel.innerHTML = '<option value="">-- اختر الدكتور --</option>';
    return;
  }
  const options = [{
    name: p.doctor
  }, ...(p.doctors || [])];
  drSel.innerHTML = '<option value="">-- اختر الدكتور --</option>' + options.filter(d => d.name).map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
}
function saveProspectVisit() {
  if (!can('prospects.visit')) {
    toast('ليس لديك صلاحية تسجيل الزيارات', 'err');
    return;
  }
  const delegate = document.getElementById('pv-delegate').value;
  const prospectId = +document.getElementById('pv-prospect').value;
  const doctor = document.getElementById('pv-doctor').value;
  const date = document.getElementById('pv-date').value || today();
  const result = document.getElementById('pv-result').value;
  if (!delegate || !prospectId || !result) {
    toast('المندوب والعميل والنتيجة مطلوبة', 'err');
    return;
  }
  const editId = document.getElementById('pv-edit-id').value;
  const rec = {
    id: editId ? +editId : Date.now(),
    delegate,
    prospectId,
    doctor,
    date,
    result,
    notes: document.getElementById('pv-notes').value.trim(),
    createdAt: Date.now()
  };
  let list = DB.get('prospect_visits') || [];
  if (editId) list = list.map(v => v.id === +editId ? rec : v);else list.push(rec);
  _saveKeyedList('prospect_visits', list);
  let pros = DB.get('prospects') || [];
  const idx = pros.findIndex(p => p.id === prospectId);
  if (idx >= 0) {
    pros[idx].status = result;
    _saveKeyedList('prospects', pros);
  }
  // FIX #PROSPECTS-ACTLOG: تسجيل الزيارة الميدانية في سجل النشاط
  logActivity(editId ? 'prospect_visit.edit' : 'prospect_visit.add', {
    client: (pros[idx] ? pros[idx].center + ' — ' + pros[idx].doctor : '#' + prospectId) + ' — ' + delegate,
    note: 'النتيجة: ' + result + (rec.notes ? ' | ' + rec.notes : '')
  });
  closeOv('ov-prospect-visit');
  renderProspects();
  toast('✅ تم حفظ الزيارة');
}
function deleteProspectVisit(id) {
  if (!can('prospects.visit')) {
    toast('ليس لديك صلاحية حذف الزيارات', 'err');
    return;
  }
  confirm2('حذف', 'هل تريد حذف هذه الزيارة؟', () => {
    const list = DB.get('prospect_visits') || [];
    const rec = list.find(v => v.id === +id);
    _saveKeyedList('prospect_visits', list.filter(v => v.id !== +id));
    logActivity('prospect_visit.delete', {
      note: rec ? 'زيارة ' + (rec.delegate || '') + ' بتاريخ ' + (rec.date || '') : '#' + id
    });
    renderProspectVisits();
    toast('تم الحذف');
  });
}

// ================================================================
// تقرير نشاط المناديب اليومي (عملاء محتملون + زيارات) → إرسال للإدارة
// ================================================================
// "يوم العمل": المندوب يعمل تقريباً من 5 مساءً حتى 5 صباحاً، فأي إدخال قبل
// الساعة 6 صباحاً يُحسب على يوم العمل السابق — بحيث تتجمع بيانات وردية واحدة معاً
// حتى لو امتدت لما بعد منتصف الليل.
function _workDayISO(ts) {
  const d = new Date(ts || Date.now());
  if (d.getHours() < 6) d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}
function _workDayDefault() {
  return _workDayISO(Date.now());
}
function _arDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return new Date(+y, +m - 1, +d).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
function openProspectsReportModal() {
  const dateEl = document.getElementById('pr-rep-date');
  if (dateEl) dateEl.value = _workDayDefault();
  const fromEl = document.getElementById('pr-rep-from');
  if (fromEl) fromEl.value = _workDayDefault();
  const toEl = document.getElementById('pr-rep-to');
  if (toEl) toEl.value = _workDayDefault();
  const modeEl = document.getElementById('pr-rep-mode');
  if (modeEl) modeEl.value = 'single';
  _toggleProspectsReportMode();
  const dels = DB.get('delegates') || [];
  const sel = document.getElementById('pr-rep-delegate');
  if (sel) sel.innerHTML = '<option value="">كل المناديب</option>' + dels.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
  openOv('ov-prospects-report');
}
function _toggleProspectsReportMode() {
  var _document$getElementB39;
  const mode = ((_document$getElementB39 = document.getElementById('pr-rep-mode')) === null || _document$getElementB39 === void 0 ? void 0 : _document$getElementB39.value) || 'single';
  const s = document.getElementById('pr-rep-single-wrap'),
    f = document.getElementById('pr-rep-from-wrap'),
    t = document.getElementById('pr-rep-to-wrap');
  if (s) s.style.display = mode === 'single' ? '' : 'none';
  if (f) f.style.display = mode === 'range' ? '' : 'none';
  if (t) t.style.display = mode === 'range' ? '' : 'none';
}
function sendProspectsActivityReport() {
  var _document$getElementB40;
  const mode = ((_document$getElementB40 = document.getElementById('pr-rep-mode')) === null || _document$getElementB40 === void 0 ? void 0 : _document$getElementB40.value) || 'single';
  let from, to;
  if (mode === 'single') {
    from = to = document.getElementById('pr-rep-date').value || _workDayDefault();
  } else {
    from = document.getElementById('pr-rep-from').value;
    to = document.getElementById('pr-rep-to').value;
    if (!from || !to) {
      toast('اختر تاريخ البداية والنهاية', 'err');
      return;
    }
    if (from > to) {
      const tmp = from;
      from = to;
      to = tmp;
    }
  }
  const delegateFilter = document.getElementById('pr-rep-delegate').value;
  const text = _buildProspectsActivityReport(from, to, delegateFilter);
  closeOv('ov-prospects-report');
  // إرسال للإدارة + جروبات الواتساب المسجّلة (بدون خلط بعملاء/موردين)
  const recipients = [];
  _getAdminNumbers().forEach(a => recipients.push({
    label: '⚙️ ' + a.label + ': ' + a.phone,
    phone: a.phone
  }));
  _getWaGroups().forEach(g => recipients.push({
    label: '📢 ' + (g.name || 'جروب واتساب'),
    phone: null,
    group: true,
    link: g.link
  }));
  recipients.push({
    label: '📋 نسخ النص فقط',
    phone: null
  });
  if (!recipients.length) {
    _waCopyOnly(text);
    return;
  }
  if (recipients.length === 1 && recipients[0].group) {
    _waGroupSend(text, recipients[0].link);
    return;
  }
  if (recipients.length === 1 && !recipients[0].phone) {
    _waCopyOnly(text);
    return;
  }
  if (recipients.length === 1) {
    wa(recipients[0].phone, text);
    return;
  }
  _showWaPickModal(text, recipients);
}
function _gatherProspectsActivity(from, to, delegateFilter) {
  const allProspects = DB.get('prospects') || [];
  const prospectsById = {};
  allProspects.forEach(p => prospectsById[p.id] = p);
  const prospects = allProspects.filter(p => {
    const wd = _workDayISO(p.createdAt);
    return wd >= from && wd <= to && (!delegateFilter || p.delegate === delegateFilter);
  });
  const visits = (DB.get('prospect_visits') || []).filter(v => {
    const wd = _workDayISO(v.createdAt);
    return wd >= from && wd <= to && (!delegateFilter || v.delegate === delegateFilter);
  });
  const delNames = [...new Set([...prospects.map(p => p.delegate || 'بدون مندوب'), ...visits.map(v => v.delegate || 'بدون مندوب')])].sort();
  return {
    prospects,
    visits,
    prospectsById,
    delNames
  };
}
function _buildProspectsActivityReport(from, to, delegateFilter) {
  const li = DB.get('labinfo') || {};
  const {
    prospects,
    visits,
    prospectsById,
    delNames
  } = _gatherProspectsActivity(from, to, delegateFilter);
  const sep = '· · · · · · · · · · · ·';
  const periodLabel = from === to ? 'يوم عمل: ' + _arDate(from) : 'من ' + _arDate(from) + ' إلى ' + _arDate(to);
  const lines = ['🦷 *Perfect Lab*', '📊 تقرير نشاط المناديب', periodLabel + (delegateFilter ? ' · 👤 ' + delegateFilter : ''), sep, `عملاء جدد: ${prospects.length}   |   زيارات: ${visits.length}`, sep];
  const resultLabel = {
    interested: '✅ مهتم',
    not_interested: '❌ غير مهتم',
    follow: '🔄 متابعة',
    contracted: '🤝 تعاقد'
  };
  if (!delNames.length) {
    lines.push('لا يوجد نشاط مسجل في هذه الفترة.');
  }
  delNames.forEach(delName => {
    const dPros = prospects.filter(p => (p.delegate || 'بدون مندوب') === delName);
    const dVis = visits.filter(v => (v.delegate || 'بدون مندوب') === delName);
    if (!dPros.length && !dVis.length) return;
    lines.push('', '👤 *المندوب: ' + delName + '*', `عملاء محتملون جدد: ${dPros.length} | زيارات: ${dVis.length}`, '───────────────');

    // قائمة العملاء المحتملين الجدد — سطر واحد لكل عميل (اسم العيادة فقط + الوقت)، والعنوان تحته
    if (dPros.length) {
      const sortedPros = [...dPros].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      sortedPros.forEach(p => {
        const timeStr = p.createdAt ? new Date(p.createdAt).toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit'
        }) : '—';
        lines.push(`🦷 *${p.center}* _${timeStr}_`);
        const locParts = [];
        if (p.city) locParts.push(p.city);
        if (p.address) locParts.push(p.address);
        if (locParts.length) lines.push(`   📍 ${locParts.join('، ')}`);
      });
    }

    // قسم منفصل للزيارات الميدانية — بدل خلطها مع العملاء الجدد في نفس الخط الزمني
    if (dVis.length) {
      const sortedVis = [...dVis].sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      lines.push('', '📋 *الزيارات الميدانية:*');
      sortedVis.forEach(v => {
        const pr = prospectsById[v.prospectId] || {};
        const timeStr = v.createdAt ? new Date(v.createdAt).toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit'
        }) : '—';
        lines.push(`• ${pr.center || '—'}${v.doctor ? ' — د. ' + v.doctor : ''} → ${resultLabel[v.result] || v.result || '—'} (${timeStr})`);
        if (v.notes) lines.push(`   📝 ${v.notes}`);
      });
    }
  });
  lines.push('', sep, '📤 تقرير تلقائي من نظام ' + (li.name || 'Perfect Lab Pro'));
  return lines.join('\n');
}
// نسخة مطبوعة/PDF من نفس التقرير — بنفس الطابع البصري لباقي مستندات النظام (فواتير/بطاقات راتب)
function printProspectsActivityReport() {
  var _document$getElementB41;
  const mode = ((_document$getElementB41 = document.getElementById('pr-rep-mode')) === null || _document$getElementB41 === void 0 ? void 0 : _document$getElementB41.value) || 'single';
  let from, to;
  if (mode === 'single') {
    from = to = document.getElementById('pr-rep-date').value || _workDayDefault();
  } else {
    from = document.getElementById('pr-rep-from').value;
    to = document.getElementById('pr-rep-to').value;
    if (!from || !to) {
      toast('اختر تاريخ البداية والنهاية', 'err');
      return;
    }
    if (from > to) {
      const tmp = from;
      from = to;
      to = tmp;
    }
  }
  const delegateFilter = document.getElementById('pr-rep-delegate').value;
  const li = DB.get('labinfo') || {};
  const {
    prospects,
    visits,
    prospectsById,
    delNames
  } = _gatherProspectsActivity(from, to, delegateFilter);
  const resultLabel = {
    interested: 'مهتم',
    not_interested: 'غير مهتم',
    follow: 'متابعة',
    contracted: 'تعاقد'
  };
  const resultColor = {
    interested: '#166534',
    not_interested: '#b91c1c',
    follow: '#1d4ed8',
    contracted: '#b8860b'
  };
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:50px;object-fit:contain;border-radius:6px">' : '<div style="font-size:36px">🦷</div>';
  const contact = [li.ph1 ? '📞 ' + li.ph1 : '', li.wa ? '💬 ' + li.wa : '', li.addr ? '📍 ' + li.addr : ''].filter(Boolean).join(' | ');
  const periodLabel = from === to ? _arDate(from) : _arDate(from) + ' — ' + _arDate(to);
  const delSections = delNames.map(delName => {
    const dPros = prospects.filter(p => (p.delegate || 'بدون مندوب') === delName);
    const dVis = visits.filter(v => (v.delegate || 'بدون مندوب') === delName);
    if (!dPros.length && !dVis.length) return '';
    const timeline = [...dPros.map(p => ({
      ts: p.createdAt || 0,
      type: 'prospect',
      data: p
    })), ...dVis.map(v => ({
      ts: v.createdAt || 0,
      type: 'visit',
      data: v
    }))].sort((a, b) => a.ts - b.ts);
    const rows = timeline.map(ev => {
      const timeStr = ev.ts ? new Date(ev.ts).toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit'
      }) : '—';
      if (ev.type === 'prospect') {
        const p = ev.data;
        return '<tr>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px;white-space:nowrap">' + timeStr + '</td>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px"><span style="background:#eef2ff;color:#3730a3;padding:2px 8px;border-radius:5px;font-weight:700">➕ عميل جديد</span></td>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:11px"><strong>' + esc(p.center) + '</strong>' + (p.doctor ? ' — د. ' + esc(p.doctor) : '') + '<div style="font-size:9.5px;color:#666">' + [p.gov ? esc(p.gov) + (p.city ? ' / ' + esc(p.city) : '') : '', p.units ? '🪑 ' + p.units + ' وحدة' : '', p.phone ? '📞 ' + esc(p.phone) : ''].filter(Boolean).join(' &nbsp;|&nbsp; ') + '</div></td>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px;color:#555">—</td></tr>';
      } else {
        const v = ev.data;
        const pr = prospectsById[v.prospectId] || {};
        return '<tr>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px;white-space:nowrap">' + timeStr + '</td>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px"><span style="background:#f0fdf4;color:#166534;padding:2px 8px;border-radius:5px;font-weight:700">📋 زيارة</span></td>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:11px"><strong>' + esc(pr.center || '—') + '</strong>' + (v.doctor ? ' — د. ' + esc(v.doctor) : '') + (v.notes ? '<div style="font-size:9.5px;color:#666">📝 ' + esc(v.notes) + '</div>' : '') + '</td>' + '<td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700;color:' + (resultColor[v.result] || '#555') + '">' + (resultLabel[v.result] || v.result || '—') + '</td></tr>';
      }
    }).join('');
    return '<div style="padding:14px 20px 6px">' + '<div style="display:flex;justify-content:space-between;align-items:center;background:#f5f2e8;border:1px solid #ece6d3;border-radius:8px;padding:8px 14px;margin-bottom:8px">' + '<div style="font-size:12.5px;font-weight:900;color:#0d1b3e">👤 ' + esc(delName) + '</div>' + '<div style="font-size:10px;color:#555">عملاء جدد: <strong style="color:#1d4ed8">' + dPros.length + '</strong> &nbsp;|&nbsp; زيارات: <strong style="color:#166534">' + dVis.length + '</strong></div>' + '</div>' + '<table style="width:100%;border-collapse:collapse;margin-bottom:10px">' + '<thead><tr style="background:#1a3a6b;color:#fff">' + '<th style="padding:7px 8px;text-align:right;font-size:10px;font-weight:700;width:60px">الوقت</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10px;font-weight:700;width:90px">النوع</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10px;font-weight:700">التفاصيل</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10px;font-weight:700;width:80px">النتيجة</th>' + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }).join('') || '<div style="padding:40px;text-align:center;color:#888;font-size:12px">لا يوجد نشاط مسجل في هذه الفترة</div>';
  const html = '<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">' + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap">' + '<style>*{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}body{background:#e8edf5;padding:20px}.pp{background:#fff;max-width:210mm;margin:0 auto;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.15);border:1px solid #dde3ee}@media print{body{background:#fff;padding:0}.pp{box-shadow:none;border-radius:0}@page{size:A4;margin:10mm}}</style>' + '</head><body><div class="pp">' + '<div style="background:#fff;border-bottom:3px solid #c9a84c;padding:0">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 24px">' + '<div style="display:flex;align-items:center;gap:14px">' + logo + '<div>' + '<div style="font-size:17px;font-weight:900;color:#0d1b3e">' + (li.name || 'Perfect Lab Pro') + '</div>' + '<div style="font-size:10px;color:#444;margin-top:2px">' + contact + '</div>' + '</div></div>' + '<div style="text-align:left">' + '<div style="font-size:11px;color:#555;letter-spacing:2px;text-transform:uppercase">FIELD ACTIVITY REPORT</div>' + '<div style="font-size:13px;font-weight:700;color:#b8860b;margin-top:2px">تقرير نشاط المناديب</div>' + '</div></div>' + '<div style="background:#f5f2e8;border-top:1px solid #ece6d3;padding:12px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' + '<div><div style="font-size:10px;color:#9a8a5a;letter-spacing:1px">الفترة</div>' + '<div style="font-size:16px;font-weight:900;color:#0d1b3e">📅 ' + periodLabel + '</div>' + '<div style="font-size:11px;color:#444;margin-top:2px">' + (delegateFilter ? 'المندوب: ' + esc(delegateFilter) : 'كل المناديب') + '</div></div>' + '<div style="background:#fff;border:1px solid #e0d8bc;border-radius:10px;padding:10px 18px;text-align:center">' + '<div style="font-size:10px;color:#9a8a5a">عملاء جدد / زيارات</div>' + '<div style="font-size:15px;font-weight:900;color:#0d1b3e;margin-top:2px">' + prospects.length + ' / ' + visits.length + '</div>' + '</div></div>' + '<div style="height:4px;background:linear-gradient(90deg,#c9a84c,#e8c96a,#c9a84c)"></div>' + delSections + '<div style="margin:6px 20px 18px;padding-top:14px;border-top:2px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#555">' + '<span>🦷 ' + (li.name || 'Perfect Lab Pro') + (li.ph1 ? ' | ' + li.ph1 : '') + '</span>' + '<span>طُبع: ' + new Date().toLocaleDateString('ar-EG') + '</span>' + '</div></div>' + '\\x3cscript>window.onload=function(){setTimeout(function(){window.print();},800);}<\\/script></body></html>';
  _doPrint(html);
}
function openActivateProspect(id) {
  const p = (DB.get('prospects') || []).find(x => x.id === +id);
  if (!p) return;
  document.getElementById('act-prospect-id').value = id;
  document.getElementById('act-center').value = p.center || '';
  document.getElementById('act-doctor').value = p.doctor || '';
  document.getElementById('act-phone').value = p.phone || '';
  document.getElementById('act-wa').value = p.whatsapp || '';
  document.getElementById('act-gov').value = p.gov || '';
  document.getElementById('act-city').value = p.city || '';
  document.getElementById('act-address').value = p.address || '';
  document.getElementById('act-map').value = p.mapsLink || (p.lat && p.lng ? `https://www.google.com/maps?q=${p.lat},${p.lng}` : '');
  document.getElementById('act-discount').value = 0;
  const dels = DB.get('delegates') || [];
  const dSel = document.getElementById('act-delegate');
  dSel.innerHTML = '<option value="">-- بدون --</option>' + dels.map(d => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('');
  dSel.value = p.delegate || '';
  openOv('ov-activate-prospect');
}
function confirmActivateProspect() {
  const id = +document.getElementById('act-prospect-id').value;
  const name = (document.getElementById('act-doctor').value || '').trim();
  if (!name) {
    toast('اسم الدكتور مطلوب', 'err');
    return;
  }
  const newClient = {
    id: 'c_' + Date.now(),
    name,
    center: document.getElementById('act-center').value.trim(),
    phone: document.getElementById('act-phone').value.trim(),
    wa: document.getElementById('act-wa').value.trim(),
    gov: document.getElementById('act-gov').value,
    city: document.getElementById('act-city').value,
    addr: document.getElementById('act-address').value.trim(),
    map: document.getElementById('act-map').value.trim(),
    delegate: document.getElementById('act-delegate').value,
    discount: +document.getElementById('act-discount').value || 0,
    balance: 0,
    notes: '',
    img: '',
    phonesExtra: '',
    createdAt: Date.now(),
    fromProspect: id
  };
  const clients = DB.get('clients') || [];
  clients.push(newClient);
  DB.set('clients', clients);
  let pros = DB.get('prospects') || [];
  const idx = pros.findIndex(p => p.id === id);
  if (idx >= 0) {
    pros[idx].status = 'contracted';
    pros[idx].activatedClientId = newClient.id;
  }
  _saveKeyedList('prospects', pros);
  // FIX #PROSPECTS-ACTLOG: تسجيل تفعيل العميل المحتمل كعميل فعلي
  logActivity('prospect.activate', {
    client: newClient.center + ' — ' + newClient.name,
    note: 'تم تحويله لعميل فعلي'
  });
  closeOv('ov-activate-prospect');
  renderProspects();
  if (typeof renderClients === 'function') renderClients();
  toast('✅ تم تفعيل العميل وإضافته للعملاء الفعليين');
}

// ---- GPS helpers ----
function shareMyLocation() {
  if (!navigator.geolocation) {
    toast('المتصفح لا يدعم GPS', 'err');
    return;
  }
  toast('جاري تحديد الموقع...', 'ok');
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude.toFixed(6);
    const lng = pos.coords.longitude.toFixed(6);
    document.getElementById('pr-lat').value = lat;
    document.getElementById('pr-lng').value = lng;
    // Auto-build maps link
    document.getElementById('pr-maps-link').value = `https://www.google.com/maps?q=${lat},${lng}`;
    showLocationPreview(lat, lng);
    toast('✅ تم تحديد الموقع');
  }, err => {
    const msgs = {
      1: 'رُفض الوصول للموقع — فعّل الإذن من إعدادات المتصفح',
      2: 'تعذر الحصول على الموقع — تأكد من تشغيل GPS',
      3: 'انتهت مهلة الطلب — حاول مجدداً'
    };
    toast(msgs[err.code] || 'تعذر الحصول على الموقع', 'err');
  }, {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  });
}
function openGoogleMapsLink() {
  const lat = document.getElementById('pr-lat').value;
  const lng = document.getElementById('pr-lng').value;
  const link = document.getElementById('pr-maps-link').value;
  if (link) {
    window.open(link, '_blank');
    return;
  }
  if (lat && lng) {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
    return;
  }
  window.open('https://www.google.com/maps', '_blank');
}

// ===== GPS functions for client modal =====
function clGetGPS() {
  if (!navigator.geolocation) {
    toast('المتصفح لا يدعم GPS', 'err');
    return;
  }
  toast('⏳ جاري تحديد موقعك...');
  navigator.geolocation.getCurrentPosition(pos => {
    const lat = pos.coords.latitude.toFixed(6);
    const lng = pos.coords.longitude.toFixed(6);
    const url = 'https://www.google.com/maps?q=' + lat + ',' + lng;
    document.getElementById('cl-map').value = url;
    const prev = document.getElementById('cl-location-preview');
    if (prev) {
      prev.style.display = 'block';
      prev.innerHTML = '📍 ' + parseFloat(lat).toFixed(4) + ', ' + parseFloat(lng).toFixed(4) + ' — <a href="' + url + '" target="_blank" style="color:var(--green)">فتح في الخريطة ↗</a>';
    }
    toast('✅ تم تحديد الموقع');
  }, err => {
    const msgs = {
      1: 'رُفض الوصول للموقع',
      2: 'تعذر الحصول على الموقع',
      3: 'انتهت مهلة الطلب'
    };
    toast(msgs[err.code] || 'خطأ في GPS', 'err');
  }, {
    enableHighAccuracy: true,
    timeout: 10000
  });
}
function clOpenMaps() {
  const map = document.getElementById('cl-map').value;
  if (map) window.open(map, '_blank');else window.open('https://maps.google.com', '_blank');
}

// FIX #CLIENT-SEND-LOCATION: إرسال موقع العيادة عبر واتساب — يعرض قائمة اختيار
// (المندوب المرتبط + أرقام الإدارة + جروبات واتساب + نسخ النص) بنفس نظام waOrCopy الموحّد
function clSendLocationWa(clientId) {
  var _document$getElementB42, _document$getElementB43, _document$getElementB44, _document$getElementB45;
  const clients = DB.get('clients') || [];
  const cl = clientId ? clients.find(x => x.id === clientId) : null;
  // لو الفورم مفتوح على نفس العميل (أو عميل جديد لسه ما اتحفظش)، استخدم قيم الفورم الحالية
  const formOpen = (_document$getElementB42 = document.getElementById('ov-client')) === null || _document$getElementB42 === void 0 ? void 0 : _document$getElementB42.classList.contains('open');
  const useForm = formOpen && (!cl || _clId === clientId);
  const name = useForm ? (((_document$getElementB43 = document.getElementById('cl-name')) === null || _document$getElementB43 === void 0 ? void 0 : _document$getElementB43.value) || '').trim() : (cl === null || cl === void 0 ? void 0 : cl.name) || '';
  const map = useForm ? (((_document$getElementB44 = document.getElementById('cl-map')) === null || _document$getElementB44 === void 0 ? void 0 : _document$getElementB44.value) || '').trim() : (cl === null || cl === void 0 ? void 0 : cl.map) || '';
  const delegateId = useForm ? ((_document$getElementB45 = document.getElementById('cl-delegate-id')) === null || _document$getElementB45 === void 0 ? void 0 : _document$getElementB45.value) || '' : (cl === null || cl === void 0 ? void 0 : cl.delegateId) || '';
  if (!map) {
    toast('لا يوجد رابط موقع محفوظ لهذا العميل — سجّل الموقع أولاً', 'err');
    return;
  }
  const msg = `📍 موقع عيادة: ${name || 'بدون اسم'}\n${map}`;
  const dgs = DB.get('delegates') || [];
  const dg = delegateId ? dgs.find(d => d.id === delegateId) : null;
  waOrCopy(msg, dg ? {
    type: 'delegate',
    name: dg.name
  } : {});
}

// ===== Balance type toggle =====
document.addEventListener('change', function (e) {
  if (e.target.id === 'cl-bal-type') {
    const show = !!e.target.value;
    ['cl-bal-amount-wrap', 'cl-bal-note-wrap'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? '' : 'none';
    });
  }
});
function extractCoordsFromLink(url) {
  if (!url) return;
  const patterns = [/@(-?\d+\.?\d*),(-?\d+\.?\d*)/, /q=(-?\d+\.?\d*),(-?\d+\.?\d*)/, /place\/.*@(-?\d+\.?\d*),(-?\d+\.?\d*)/, /\?ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/, /mlat=(-?\d+\.?\d*)&mlon=(-?\d+\.?\d*)/];
  for (const pat of patterns) {
    const m = url.match(pat);
    if (m) {
      const lat = parseFloat(m[1]).toFixed(6);
      const lng = parseFloat(m[2]).toFixed(6);
      document.getElementById('pr-lat').value = lat;
      document.getElementById('pr-lng').value = lng;
      showLocationPreview(lat, lng);
      toast('✅ تم استخراج الإحداثيات');
      return;
    }
  }
  // If no coords found but URL looks valid, still save the link
  if (url.includes('maps')) toast('لم يتم العثور على إحداثيات — احفظ الرابط يدوياً', 'err');
}
function showLocationPreview(lat, lng) {
  const el = document.getElementById('pr-location-preview');
  if (!el) return;
  const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  el.style.display = 'block';
  el.innerHTML = `📍 ${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)} — <a href="${mapUrl}" target="_blank" style="color:var(--green)">فتح في الخريطة ↗</a>`;
}
function loadImgPreview(input, previewId, dataId) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    toast('الصورة أكبر من 2MB', 'err');
    return;
  }
  const reader = new FileReader();
  reader.onload = e => {
    // FIX #DOCS-COMPRESS: كانت الصورة الخام (لحد 2MB) بتتخزن كاملة في Firebase.
    // نضغطها هنا (600×600, quality 0.75) قبل الحفظ — نفس سبب إصلاح addDgDoc.
    compressImage(e.target.result, 600, 600, 0.75, compressed => {
      document.getElementById(previewId).src = compressed;
      document.getElementById(previewId).style.display = 'block';
      document.getElementById(dataId).value = compressed;
    });
  };
  reader.readAsDataURL(file);
}
function renderProspects() {
  renderProspectKPIs();
  renderProspectsList();
  // FIX #PROSPECTS-REALTIME-RENDER: تحديث تبويب الزيارات والمتابعات كمان لو مفتوحين
  // حالياً — مش بس التحليلات — عشان أي زيارة/متابعة وصلت من جهاز تاني تظهر فوراً.
  const visTab = document.getElementById('prt-visits');
  if (visTab && visTab.classList.contains('on')) renderProspectVisits();
  const fuTab = document.getElementById('prt-followups');
  if (fuTab && fuTab.classList.contains('on')) renderProspectFollowups();
  const anaTab = document.getElementById('prt-analytics');
  if (anaTab && anaTab.classList.contains('on')) renderProspectAnalytics();
}

// FIX: merged into central goPage dispatch — no more chain override
window._goPage_prospects = function (p) {
  if (p === 'prospects') renderProspects();
};

// ================================================================
// END — Prospects Module v21
// ================================================================