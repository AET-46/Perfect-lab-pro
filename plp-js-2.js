function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == typeof o ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != typeof t && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != typeof (o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
// ============================================================
// PAGED PRINT ENGINE + ALL REPORT PRINT/WA FUNCTIONS
// ============================================================
function printPagedReport(opts) {
  const title = opts.title || 'تقرير';
  const subtitle = opts.subtitle || '';
  const color = opts.color || '#1a3a6b';
  const accentColor = opts.accentColor || '#c9a84c';
  const headers = opts.headers || [];
  const rows = opts.rows || [];
  const footerRow = opts.footerRow || null;
  const pageSize = opts.pageSize || 20;
  const introHTML = opts.introHTML || '';
  const appendHTML = opts.appendHTML || '';
  const li = DB.get('labinfo') || {};
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:44px;object-fit:contain">' : '';
  const contact = [li.ph1 ? '📞 ' + li.ph1 : '', li.wa ? '💬 ' + li.wa : '', li.addr ? '📍 ' + li.addr : ''].filter(Boolean).join(' | ');
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  let pages = '';
  for (let pg = 0; pg < totalPages; pg++) {
    const pageRows = rows.slice(pg * pageSize, (pg + 1) * pageSize);
    const isLast = pg === totalPages - 1;
    const rowsHTML = pageRows.map(function (r, i) {
      return '<tr style="' + (i % 2 === 0 ? 'background:#f8f9fa' : '') + '">' + r.map(function (cell) {
        return '<td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:11px">' + cell + '</td>';
      }).join('') + '</tr>';
    }).join('');
    const footerHTML = isLast && footerRow ? '<tfoot><tr style="background:' + color + ';color:#fff">' + footerRow.map(function (cell) {
      return '<td style="padding:8px;font-weight:700;font-size:12px">' + cell + '</td>';
    }).join('') + '</tr></tfoot>' : '';
    const lastFooter = isLast ? '<div style="margin-top:16px;padding-top:10px;border-top:1px solid #ccc;display:flex;justify-content:space-between;font-size:10px;color:#888">' + '<span>' + (li.name || '') + (li.ph1 ? ' | ' + li.ph1 : '') + '</span>' + '<span>طُبع: ' + new Date().toLocaleDateString('ar-EG') + '</span>' + '<div style="border:1px dashed #ccc;padding:4px 16px;border-radius:4px;min-width:100px;text-align:center">توقيع المحاسب</div></div>' : '';
    pages += '<div class="pp" style="page-break-after:' + (isLast ? 'auto' : 'always') + '">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px;background:#fff;border-bottom:3px solid ' + color + '">' + '<div style="display:flex;align-items:center;gap:12px">' + logo + '<div><div style="font-size:15px;font-weight:900;color:' + color + '">' + (li.name || 'Perfect Lab Pro') + '</div>' + '<div style="font-size:10px;color:#444444">' + contact + '</div></div></div>' + '<div style="text-align:left"><div style="font-size:13px;font-weight:700;color:' + color + '">' + title + '</div>' + (subtitle ? '<div style="font-size:11px;color:#444444">' + subtitle + '</div>' : '') + '<div style="font-size:10px;color:#555555">صفحة ' + (pg + 1) + ' من ' + totalPages + '</div></div></div>' + '<div style="background:' + accentColor + ';height:4px;margin-bottom:12px"></div>' + (pg === 0 ? introHTML : '') + '<table style="width:100%;border-collapse:collapse"><thead><tr style="background:' + color + ';color:#fff">' + headers.map(function (h) {
      return '<th style="padding:7px 8px;text-align:right;font-weight:700;font-size:11px">' + h + '</th>';
    }).join('') + '</tr></thead><tbody>' + rowsHTML + '</tbody>' + footerHTML + '</table>' + (isLast ? appendHTML : '') + lastFooter + '</div>';
  }
  const html = '<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">' + '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">' + '<style>*{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}body{background:#f5f5f5;padding:16px}.pp{background:#fff;max-width:210mm;margin:0 auto 20px;border-radius:10px;overflow:hidden;padding:0 0 16px;box-shadow:0 2px 12px rgba(0,0,0,.1)}table{table-layout:auto;width:100%}' + '@media print{body{background:#fff;padding:0}.pp{box-shadow:none;border-radius:0;margin-bottom:0;page-break-after:always}@page{size:A4;margin:10mm}}' + '</style>' + '</head><body>' + pages + '\x3cscript>window.onload=function(){setTimeout(function(){window.print();},800);}<\/script></body></html>';
  _doPrint(html);
}
function printClientCardPaged(returnPagesOnly) {
  var _document$getElementB, _document$getElementB2, _document$getElementB3;
  const clientKey = ((_document$getElementB = document.getElementById('cc-client')) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.value) || '';
  if (!clientKey) {
    toast('اختر عميلاً أولاً', 'err');
    return;
  }
  const {
    id: clientId,
    name: clientName
  } = _resolveClientKey(clientKey);
  const from = ((_document$getElementB2 = document.getElementById('cc-from')) === null || _document$getElementB2 === void 0 ? void 0 : _document$getElementB2.value) || '';
  const to = ((_document$getElementB3 = document.getElementById('cc-to')) === null || _document$getElementB3 === void 0 ? void 0 : _document$getElementB3.value) || today();
  const c = cur();
  const li = DB.get('labinfo') || {};
  const cl = (DB.get('clients') || []).find(function (x) {
    return x.id === clientId;
  }) || {};
  const res = _clientAccountSummary(clientKey, from, to);
  const statusMap = {
    unpaid: 'غير مسدد',
    partial: 'جزئي',
    settled: 'مسدد',
    done: 'منتهي'
  };
  const statusColor = {
    unpaid: '#ef4444',
    partial: '#f97316',
    settled: '#22c55e',
    done: '#555555'
  };
  const pageSize = 20;
  const rows = res.periodArc;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:50px;object-fit:contain;border-radius:6px">' : '<div style="font-size:36px">🦷</div>';
  const contact = [li.ph1 ? '📞 ' + li.ph1 : '', li.wa ? '💬 ' + li.wa : '', li.addr ? '📍 ' + li.addr : ''].filter(Boolean).join(' | ');
  let pages = '';
  for (let pg = 0; pg < totalPages; pg++) {
    const pageRows = rows.slice(pg * pageSize, (pg + 1) * pageSize);
    const isLast = pg === totalPages - 1;
    // Cumulative running total up to this page
    const cumRows = rows.slice(0, (pg + 1) * pageSize);
    const cumTotal = cumRows.reduce(function (s, r) {
      return s + +r.total;
    }, 0);
    const rowsHTML = pageRows.map(function (r, i) {
      return '<tr style="' + (i % 2 === 0 ? 'background:#f8f9fa' : '') + '">' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700">' + esc(r.invId || '#' + r.caseId || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + esc(r.noteName || r.caseId || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px">' + esc(r.product || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;text-align:center">' + (r.qty || 0) + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;text-align:center;color:#444444">' + fmt(r.price || 0) + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700;color:#c9a84c">' + fmt(r.total) + ' ' + c + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + (r.archivedAt ? _localDay(r.archivedAt) : r.date || '—') + '</td>' + '</tr>';
    }).join('');
    const cumFooter = '<tr style="background:linear-gradient(90deg,#1a3a6b,#0f2a52);color:#fff">' + '<td colspan="5" style="padding:8px 10px;font-size:11px;font-weight:700;color:#e8c96a">📊 ' + (isLast ? 'إجمالي فواتير الفترة' : 'إجمالي تراكمي حتى الصفحة ' + (pg + 1)) + '</td>' + '<td colspan="2" style="padding:8px 10px;font-size:11px;font-weight:900;color:#e8c96a">' + fmt(isLast ? res.withdrawn : cumTotal) + ' ' + c + '</td>' + '</tr>';
    const pageBreak = isLast ? 'auto' : 'always';
    pages += '<div class="pp" style="page-break-after:' + (isLast ? 'auto' : 'always') + '">'
    // Header بشكل خطاب رسمي (letterhead): شريط كحلي أعلى الصفحة + عنوان "كشف حساب" ثنائي اللغة
    + '<div style="height:6px;background:linear-gradient(90deg,#0d1b3e,#1a3a6b 50%,#0d1b3e)"></div>' + '<div style="background:#fff;border-bottom:3px solid #c9a84c;padding:0">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:18px 24px">' + '<div style="display:flex;align-items:center;gap:14px">' + logo + '<div>' + '<div style="font-size:17px;font-weight:900;color:#0d1b3e;letter-spacing:.3px">' + (li.name || 'Perfect Lab Pro') + '</div>' + '<div style="font-size:10px;color:#444;margin-top:2px">' + contact + '</div>' + '</div></div>' + '<div style="text-align:left;flex-shrink:0">' + '<div style="font-size:9px;font-weight:800;color:#9a8a5a;letter-spacing:2px;text-transform:uppercase">Statement of Account</div>' + '<div style="font-size:14px;font-weight:800;color:#8a6520;margin-top:3px">كشف حساب رسمي</div>' + '<div style="font-size:10px;color:#9a8a5a;margin-top:3px">صفحة ' + (pg + 1) + ' من ' + totalPages + '</div>' + '</div></div>'
    // Client info bar
    + '<div style="background:#f5f2e8;border-top:1px solid #ece6d3;padding:12px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' + '<div>' + '<div style="font-size:10px;color:#9a8a5a;letter-spacing:1px">العميل</div>' + '<div style="font-size:20px;font-weight:900;color:#0d1b3e">' + esc(clientName) + '</div>' + (cl.phone ? '<div style="font-size:11.5px;color:#444;margin-top:2px;white-space:nowrap">📞 ' + _fmtPhoneDisplay(cl.phone) + '</div>' : '') + '</div>' + '<div style="background:#fff;border:1px solid #e0d8bc;border-radius:10px;padding:9px 16px;text-align:center;flex-shrink:0">' + '<div style="font-size:9.5px;color:#9a8a5a">الفترة</div>' + '<div style="font-size:13px;font-weight:800;color:#0d1b3e;margin-top:2px;white-space:nowrap">📅 ' + (from || 'البداية') + ' ← ' + to + '</div>' + '</div></div>'
    // Summary stats bar
    + '<div style="display:grid;grid-template-columns:repeat(4,1fr);background:#fff">' + '<div style="padding:12px 10px;text-align:center;border-left:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">مديونية سابقة</div>' + '<div style="font-size:14px;font-weight:900;color:' + (res.prevDebt < -0.005 ? '#166534' : '#b91c1c') + ';margin-top:3px">' + _balShort(res.prevDebt, c) + '</div>' + '</div>' + '<div style="padding:12px 10px;text-align:center;border-left:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">إجمالي الفواتير</div>' + '<div style="font-size:14px;font-weight:900;color:#0d1b3e;margin-top:3px">' + fmt(res.withdrawn) + ' ' + c + '</div>' + '</div>' + '<div style="padding:12px 10px;text-align:center;border-left:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">إجمالي المدفوع</div>' + '<div style="font-size:14px;font-weight:900;color:#166534;margin-top:3px">' + fmt(res.paid) + ' ' + c + '</div>' + '</div>' + '<div style="padding:12px 10px;text-align:center;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:rgba(255,255,255,.4)">' + _balWord(res.totalDebt) + '</div>' + '<div style="font-size:14px;font-weight:900;color:' + (res.totalDebt > 0 ? '#b91c1c' : '#166534') + ';margin-top:3px">' + fmt(Math.abs(res.totalDebt)) + ' ' + c + '</div>' + '</div>' + '</div>'
    // Gold accent bar
    + '<div style="height:4px;background:linear-gradient(90deg,#c9a84c,#e8c96a,#c9a84c)"></div>' + '</div>'
    // Table
    + '<div style="padding:16px 20px">' + '<div style="font-size:11px;font-weight:800;color:#1a3a6b;border-right:4px solid #c9a84c;padding-right:10px;margin-bottom:10px">📋 تفاصيل الفواتير (' + rows.length + ' فاتورة) — الصفحة ' + (pg + 1) + ' من ' + totalPages + '</div>' + '<table style="width:100%;border-collapse:collapse">' + '<thead><tr style="background:linear-gradient(90deg,#1a3a6b,#0f2a52);color:#fff">' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">رقم الفاتورة</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">البيان</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">المنتج</th>' + '<th style="padding:7px 8px;text-align:center;font-size:10.5px;font-weight:700">ك</th>' + '<th style="padding:7px 8px;text-align:center;font-size:10.5px;font-weight:700">السعر</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">الإجمالي</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">التاريخ</th>' + '</tr></thead>' + '<tbody>' + rowsHTML + '</tbody>' + '<tfoot>' + cumFooter + '</tfoot>' + '</table>' + (isLast && res.periodTrs.length ? '<div style="font-size:11px;font-weight:800;color:#1a3a6b;border-right:4px solid #c9a84c;padding-right:10px;margin:18px 0 10px">💵 التعاملات المالية (' + res.periodTrs.length + ')</div>' + '<table style="width:100%;border-collapse:collapse">' + '<thead><tr style="background:linear-gradient(90deg,#1a3a6b,#0f2a52);color:#fff">' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">رقم</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">النوع</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">المبلغ</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">الخزنة</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">التاريخ</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px;font-weight:700">ملاحظات</th>' + '</tr></thead>' + '<tbody>' + res.periodTrs.slice().sort(function (a, b) {
      return (a.date || '').localeCompare(b.date || '');
    }).map(function (t, i) {
      return '<tr style="' + (i % 2 === 0 ? 'background:#f8f9fa' : '') + '">' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700">T-' + t.num + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;color:' + (t.type === 'in' ? '#166534' : '#b91c1c') + '">' + (t.type === 'in' ? '▲ مقبوضات' : '▼ مدفوعات') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700;color:' + (t.type === 'in' ? '#166534' : '#b91c1c') + '">' + fmt(t.amount) + ' ' + c + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + esc(t.box || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + (t.date || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + esc(t.notes || '—') + '</td>' + '</tr>';
    }).join('') + '</tbody>' + '</table>' : '') + (isLast ? '<div style="margin-top:20px;padding-top:14px;border-top:2px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#555">' + '<span>🦷 ' + (li.name || 'Perfect Lab Pro') + (li.ph1 ? ' | ' + li.ph1 : '') + '</span>' + '<span style="color:#b8922a;font-weight:800;letter-spacing:.5px">مُصدَر إلكترونيًا — طُبع: ' + new Date().toLocaleDateString('ar-EG') + '</span>' + '<div style="border:1px dashed #d1d5db;padding:6px 24px;border-radius:6px;text-align:center;min-width:120px">' + '<div style="height:28px"></div><div style="font-size:10px">توقيع المحاسب</div></div>' + '</div>' : '') + '</div>' + '</div>';
  }
  const html = '<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">' + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap">' + '<style>*{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}body{background:#e8edf5;padding:20px}.pp{background:#fff;max-width:210mm;margin:0 auto 24px;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.15)}@media print{body{background:#fff;padding:0}.pp{box-shadow:none;border-radius:0;margin-bottom:0;page-break-after:always}@page{size:A4;margin:10mm}}</style>' + '</head><body>' + pages + '\x3cscript>window.onload=function(){setTimeout(function(){window.print();},800);}<\/script></body></html>';
  if (returnPagesOnly) return {
    pages: pages,
    clientName: clientName
  };
  _doPrint(html);
}
function printSupCardPaged() {
  var _document$getElementB4, _document$getElementB5, _document$getElementB6;
  const supId = ((_document$getElementB4 = document.getElementById('sc-sup')) === null || _document$getElementB4 === void 0 ? void 0 : _document$getElementB4.value) || '';
  if (!supId) {
    toast('اختر مورداً أولاً', 'err');
    return;
  }
  const from = ((_document$getElementB5 = document.getElementById('sc-from')) === null || _document$getElementB5 === void 0 ? void 0 : _document$getElementB5.value) || '';
  const to = ((_document$getElementB6 = document.getElementById('sc-to')) === null || _document$getElementB6 === void 0 ? void 0 : _document$getElementB6.value) || today();
  const c = cur();
  const li = DB.get('labinfo') || {};
  const sups = DB.get('suppliers') || [];
  const sup = sups.find(function (x) {
    return x.id === supId;
  }) || {};
  const allPurs = DB.get('purchases') || [];
  // FIX #SUP-CARD-SAME-NUMBERS: كارت المورد بقى بياخد أرقامه من نفس دالة حساب المورد (_supAccount)
  // اللي كشف المديونيات وقائمة الموردين ورسالة الواتساب بيستخدموها. قبل كده كان بيحسب لوحده من
  // purchases.paid وبيتجاهل الرصيد الافتتاحي والدفعات المسجلة، فكان بيطلع رقم مختلف عن الكشف.
  const _saObDate = _supObDate(supId);
  const _effFrom = _saObDate && (!from || from < _saObDate) ? _saObDate : from;
  const purs = allPurs.filter(function (p) {
    return p.supId === supId && (!_effFrom || p.date >= _effFrom) && (!to || p.date <= to);
  });
  const _saAll = _supAccount(supId, '', to);
  const _saPrev = _effFrom ? _supAccount(supId, '', _dayBefore(_effFrom)) : {
    total: 0,
    paid: 0,
    withdrawn: 0
  };
  const prevDebt = _saPrev.total;
  const withdrawn = purs.reduce(function (s, p) {
    return s + +p.total;
  }, 0);
  const paid = Math.round((_saAll.paid - _saPrev.paid) * 100) / 100;
  const totalDebt = _saAll.total;
  const _preCount = allPurs.filter(function (p) {
    return p.supId === supId && _saObDate && (p.date || '') < _saObDate && (!to || p.date <= to);
  }).length;
  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(purs.length / pageSize));
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:50px;object-fit:contain;border-radius:6px">' : '<div style="font-size:36px">🏢</div>';
  const contact = [li.ph1 ? '📞 ' + li.ph1 : '', li.wa ? '💬 ' + li.wa : '', li.addr ? '📍 ' + li.addr : ''].filter(Boolean).join(' | ');
  let pages = '';
  for (let pg = 0; pg < totalPages; pg++) {
    const pageRows = purs.slice(pg * pageSize, (pg + 1) * pageSize);
    const isLast = pg === totalPages - 1;
    const cumPurs = purs.slice(0, (pg + 1) * pageSize);
    const cumTotal = cumPurs.reduce(function (s, p) {
      return s + +p.total;
    }, 0);
    const cumPaid = cumPurs.reduce(function (s, p) {
      return s + +p.paid;
    }, 0);
    const cumRem = cumPurs.reduce(function (s, p) {
      return s + +p.remain;
    }, 0);
    const rowsHTML = pageRows.map(function (p, i) {
      return '<tr style="' + (i % 2 === 0 ? 'background:#f8f9fa' : '') + '">' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700">' + esc(p.invNo || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px">' + esc(p.material || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;text-align:center">' + (p.qty || 0) + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + esc(p.unit || '—') + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;font-weight:700;color:#c9a84c">' + fmt(p.total) + ' ' + c + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;color:#059669">' + fmt(p.paid || 0) + ' ' + c + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10.5px;color:#dc2626;font-weight:700">' + fmt(p.remain || 0) + ' ' + c + '</td>' + '<td style="padding:7px 8px;border-bottom:1px solid #e5e7eb;font-size:10px;color:#444444">' + (p.date || '—') + '</td>' + '</tr>';
    }).join('');
    const cumFooter = '<tr style="background:linear-gradient(90deg,#1c1c3a,#2d1b69);color:#fff">' + '<td colspan="4" style="padding:8px 10px;font-size:11px;font-weight:700;color:#e8c96a">📊 ' + (isLast ? 'الإجمالي النهائي' : 'إجمالي تراكمي حتى الصفحة ' + (pg + 1)) + '</td>' + '<td style="padding:8px 10px;font-size:11px;font-weight:900;color:#e8c96a">' + fmt(isLast ? withdrawn : cumTotal) + ' ' + c + '</td>' + '<td style="padding:8px 10px;font-size:11px;font-weight:900;color:#86efac">' + fmt(isLast ? paid : cumPaid) + ' ' + c + '</td>' + '<td colspan="2" style="padding:8px 10px;font-size:11px;font-weight:900;color:' + (isLast ? totalDebt > 0.005 ? '#fca5a5' : '#86efac' : cumRem > 0 ? '#fca5a5' : '#86efac') + '">' + fmt(isLast ? Math.abs(totalDebt) : cumRem) + ' ' + c + (isLast && totalDebt < -0.005 ? ' (دفعنا زيادة)' : '') + '</td>' + '</tr>';
    pages += '<div class="pp" style="page-break-after:' + (isLast ? 'auto' : 'always') + '">' + '<div style="background:#fff;border-bottom:3px solid #7c3aed;padding:0">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 24px">' + '<div style="display:flex;align-items:center;gap:14px">' + logo + '<div>' + '<div style="font-size:17px;font-weight:900;color:#1c1c3a">' + (li.name || 'Perfect Lab Pro') + '</div>' + '<div style="font-size:10px;color:#444;margin-top:2px">' + contact + '</div>' + '</div></div>' + '<div style="text-align:left">' + '<div style="font-size:11px;color:#555555;letter-spacing:2px;text-transform:uppercase">SUPPLIER CARD</div>' + '<div style="font-size:13px;font-weight:700;color:#6d28d9;margin-top:2px">كارت حساب مورد</div>' + '<div style="font-size:10px;color:#666;margin-top:3px">صفحة ' + (pg + 1) + ' من ' + totalPages + '</div>' + '</div></div>' + '<div style="background:#f6f2fc;border-top:1px solid #e6dcf7;padding:12px 24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' + '<div>' + '<div style="font-size:10px;color:#8a6ab0;letter-spacing:1px">المورد</div>' + '<div style="font-size:20px;font-weight:900;color:#1c1c3a">' + esc(sup.name || '—') + '</div>' + (sup.phone ? '<div style="font-size:11px;color:#444;margin-top:2px">📞 ' + esc(sup.phone) + '</div>' : '') + '</div>' + '<div style="background:#fff;border:1px solid #ddd0f0;border-radius:10px;padding:10px 18px;text-align:center">' + '<div style="font-size:10px;color:#8a6ab0">الفترة</div>' + '<div style="font-size:12px;font-weight:700;color:#1c1c3a;margin-top:2px">📅 ' + (_effFrom || 'البداية') + ' ← ' + to + '</div>' + (_saObDate ? '<div style="font-size:9px;color:#8a6ab0;margin-top:3px">رصيد افتتاحي ' + fmt(_saAll.ob) + ' ' + c + ' من ' + _saObDate + '</div>' : '') + '</div></div>' + '<div style="display:grid;grid-template-columns:repeat(4,1fr);background:#fff">' + '<div style="padding:12px 10px;text-align:center;border-left:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">مديونية سابقة</div>' + '<div style="font-size:14px;font-weight:900;color:' + (prevDebt > 0 ? '#b91c1c' : '#166534') + ';margin-top:3px">' + fmt(Math.abs(prevDebt)) + ' ' + c + '</div>' + '</div>' + '<div style="padding:12px 10px;text-align:center;border-left:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">إجمالي المشتريات</div>' + '<div style="font-size:14px;font-weight:900;color:#1c1c3a;margin-top:3px">' + fmt(withdrawn) + ' ' + c + '</div>' + '</div>' + '<div style="padding:12px 10px;text-align:center;border-left:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">إجمالي المدفوع</div>' + '<div style="font-size:14px;font-weight:900;color:#166534;margin-top:3px">' + fmt(paid) + ' ' + c + '</div>' + '</div>' + '<div style="padding:12px 10px;text-align:center;border-bottom:1px solid #e5e7eb">' + '<div style="font-size:9px;color:#777">' + (totalDebt < -0.005 ? 'دفعنا زيادة' : 'الإجمالي المتبقي') + '</div>' + '<div style="font-size:14px;font-weight:900;color:' + (totalDebt > 0.005 ? '#b91c1c' : '#166534') + ';margin-top:3px">' + fmt(Math.abs(totalDebt)) + ' ' + c + '</div>' + '</div></div>' + '<div style="height:4px;background:linear-gradient(90deg,#c9a84c,#e8c96a,#7c3aed,#c9a84c)"></div>' + '</div>' + '<div style="padding:16px 20px">' + '<div style="font-size:11px;font-weight:800;color:#1c1c3a;border-right:4px solid #7c3aed;padding-right:10px;margin-bottom:10px">🛒 فواتير الشراء (' + purs.length + ' فاتورة) — الصفحة ' + (pg + 1) + ' من ' + totalPages + '</div>' + (_preCount ? '<div style="font-size:9.5px;color:#8a6ab0;margin:-4px 0 8px;padding-right:10px">ℹ️ فيه ' + _preCount + ' فاتورة قبل ' + _saObDate + ' داخلة في الرصيد الافتتاحي (مش بتتحسب تاني هنا)</div>' : '') + '<table style="width:100%;border-collapse:collapse">' + '<thead><tr style="background:linear-gradient(90deg,#1c1c3a,#2d1b69);color:#fff">' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">رقم الفاتورة</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">الخامة</th>' + '<th style="padding:7px 8px;text-align:center;font-size:10.5px">الكمية</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">الوحدة</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">الإجمالي</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">المدفوع</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">المتبقي</th>' + '<th style="padding:7px 8px;text-align:right;font-size:10.5px">التاريخ</th>' + '</tr></thead>' + '<tbody>' + rowsHTML + '</tbody>' + '<tfoot>' + cumFooter + '</tfoot>' + '</table>' + (isLast ? '<div style="margin-top:20px;padding-top:14px;border-top:2px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#555">' + '<span>🦷 ' + (li.name || 'Perfect Lab Pro') + (li.ph1 ? ' | ' + li.ph1 : '') + '</span>' + '<span>طُبع: ' + new Date().toLocaleDateString('ar-EG') + '</span>' + '<div style="border:1px dashed #d1d5db;padding:6px 24px;border-radius:6px;text-align:center;min-width:120px">' + '<div style="height:28px"></div><div style="font-size:10px">توقيع المحاسب</div></div>' + '</div>' : '') + '</div>' + '</div>';
  }
  const html = '<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">' + '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap">' + '<style>*{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}body{background:#e8e8f5;padding:20px}.pp{background:#fff;max-width:210mm;margin:0 auto 24px;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.15)}@media print{body{background:#fff;padding:0}.pp{box-shadow:none;border-radius:0;margin-bottom:0;page-break-after:always}@page{size:A4;margin:10mm}}</style>' + '</head><body>' + pages + '\x3cscript>window.onload=function(){setTimeout(function(){window.print();},800);}<\/script></body></html>';
  _doPrint(html);
}
function printTechReportPaged() {
  var _document$getElementB7, _document$getElementB8;
  const from = ((_document$getElementB7 = document.getElementById('tr-rep-from')) === null || _document$getElementB7 === void 0 ? void 0 : _document$getElementB7.value) || '';
  const to = ((_document$getElementB8 = document.getElementById('tr-rep-to')) === null || _document$getElementB8 === void 0 ? void 0 : _document$getElementB8.value) || today();
  const c = cur();
  const arc = _techReportSource();
  const filtered = arc.filter(function (r) {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    return (!from || d >= from) && (!to || d <= to);
  });
  const techMap = buildTechMap(filtered, '');
  const rows = [];
  let grandTotal = 0;
  Object.keys(techMap).sort().forEach(function (name) {
    Object.entries(techMap[name]).forEach(function ([s, cd]) {
      const amt = _techAmt(cd, s, name);
      const rate = _techRateEff(cd, s, name);
      grandTotal += amt;
      rows.push([esc(name), esc(s), cd.cases.size, cd.units, fmt(rate) + ' ' + c, fmt(amt) + ' ' + c]);
    });
  });
  printPagedReport({
    title: 'تقرير الفنيين — تقرير إنتاجي',
    subtitle: (from || 'البداية') + ' → ' + to,
    color: '#4c1d95',
    accentColor: '#c9a84c',
    headers: ['الفني', 'المرحلة', 'الحالات', 'الوحدات', 'السعر/وحدة', 'المستحق'],
    rows: rows,
    footerRow: ['الإجمالي', '', '', '', '', fmt(grandTotal) + ' ' + c],
    pageSize: 20
  });
}
function printDelCasesReport() {
  var _document$getElementB9, _document$getElementB0;
  const from = ((_document$getElementB9 = document.getElementById('del-rep-from')) === null || _document$getElementB9 === void 0 ? void 0 : _document$getElementB9.value) || '';
  const to = ((_document$getElementB0 = document.getElementById('del-rep-to')) === null || _document$getElementB0 === void 0 ? void 0 : _document$getElementB0.value) || today();
  const c = cur();
  const degs = DB.get('delegates') || [];
  const arc = DB.get('archive') || [];
  const filtered = arc.filter(function (r) {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    return (!from || d >= from) && (!to || d <= to);
  });
  const rows = [];
  let grandTotal = 0;
  const byDelegate = {};
  filtered.forEach(function (r) {
    if (!r.delegate) return;
    if (!byDelegate[r.delegate]) byDelegate[r.delegate] = [];
    byDelegate[r.delegate].push(r);
  });
  Object.keys(byDelegate).sort().forEach(function (name) {
    byDelegate[name].forEach(function (r) {
      const rate = _recCommRate(r, name);
      const comm = _commBase(r) * (rate / 100);
      grandTotal += comm;
      rows.push([esc(name), '#' + esc(String(r.caseId || r.invId || '-')), esc(r.client || '-'), esc(r.noteName || '-'), fmt(+r.total || 0) + ' ' + c, rate + '%', fmt(comm) + ' ' + c]);
    });
  });
  printPagedReport({
    title: 'تقرير المناديب — كشف حالات تفصيلي',
    subtitle: (from || 'البداية') + ' → ' + to,
    color: '#f97316',
    accentColor: '#c9a84c',
    headers: ['المندوب', 'رقم الحالة', 'العميل', 'المريض', 'الإجمالي', 'النسبة', 'العمولة'],
    rows: rows,
    footerRow: ['إجمالي العمولة', '', '', '', '', '', fmt(grandTotal) + ' ' + c],
    pageSize: 20
  });
}

// ════════════════════════════════════════════════════════════
// طباعة كشف فردي لفني أو مندوب واحد (لتسليمه للشخص نفسه)
// كل سطر يوضح طريقة الحساب + خانة توقيع واستلام أسفل الصفحة
// ════════════════════════════════════════════════════════════
function _printPersonSlip(opts) {
  const {
    personLabel,
    personName,
    ym,
    rows,
    calcLines,
    grandTotal,
    salaryLine,
    color
  } = opts;
  const c = cur();
  const li = DB.get('labinfo') || {};
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:46px;object-fit:contain">' : '';
  const contact = [li.ph1 ? '📞 ' + li.ph1 : '', li.wa ? '💬 ' + li.wa : '', li.addr ? '📍 ' + li.addr : ''].filter(Boolean).join(' | ');
  const rowsHTML = rows.map((r, i) => '<tr style="' + (i % 2 === 0 ? 'background:#f8f9fa' : '') + '">' + r.map(cell => '<td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:11px">' + cell + '</td>').join('') + '</tr>').join('');
  const calcHTML = calcLines.map(l => '<div style="font-size:10.5px;color:#555;padding:2px 0">• ' + l + '</div>').join('');
  const html = '<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8">' + '<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">' + '<style>*{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact}body{background:#f5f5f5;padding:16px}.pp{background:#fff;max-width:210mm;margin:0 auto;border-radius:10px;overflow:hidden;padding:0 0 16px;box-shadow:0 2px 12px rgba(0,0,0,.1)}' + '@media print{body{background:#fff;padding:0}.pp{box-shadow:none;border-radius:0}@page{size:A4;margin:10mm}}</style></head><body>' + '<div class="pp">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px;background:' + color + ';color:#fff">' + '<div style="display:flex;align-items:center;gap:12px">' + logo + '<div><div style="font-size:16px;font-weight:900">' + (li.name || 'Perfect Lab Pro') + '</div>' + '<div style="font-size:10px;opacity:.7">' + contact + '</div></div></div>' + '<div style="text-align:left"><div style="font-size:14px;font-weight:800">كشف مستحقات ' + personLabel + '</div>' + '<div style="font-size:12px;font-weight:700;opacity:.9">' + esc(personName) + '</div>' + '<div style="font-size:10px;opacity:.7">شهر ' + ym + ' &nbsp;|&nbsp; طُبع: ' + new Date().toLocaleDateString('ar-EG') + '</div></div></div>' + '<div style="background:#c9a84c;height:4px"></div>' + '<div style="padding:14px 20px">' + '<table style="width:100%;border-collapse:collapse"><thead><tr style="background:' + color + ';color:#fff">' + opts.headers.map(h => '<th style="padding:7px 8px;text-align:right;font-weight:700;font-size:11px">' + h + '</th>').join('') + '</tr></thead><tbody>' + rowsHTML + '</tbody>' + '<tfoot><tr style="background:' + color + ';color:#fff"><td colspan="' + (opts.headers.length - 1) + '" style="padding:8px;font-weight:700;font-size:12px">' + (salaryLine ? 'إجمالي المستحقات (شامل الراتب الثابت)' : 'الإجمالي') + '</td>' + '<td style="padding:8px;font-weight:900;font-size:13px">' + fmt(grandTotal) + ' ' + c + '</td></tr></tfoot></table>' + '<div style="margin-top:14px;background:#f8f9fa;border-radius:8px;padding:10px 14px">' + '<div style="font-size:11px;font-weight:700;color:#333;margin-bottom:6px">📝 طريقة الحساب:</div>' + calcHTML + (salaryLine ? '<div style="font-size:10.5px;color:#555;padding:2px 0">• ' + salaryLine + '</div>' : '') + '</div>' + '<div style="margin-top:24px;display:flex;justify-content:space-between;font-size:10px;color:#888">' + '<span>' + (li.name || '') + (li.ph1 ? ' | ' + li.ph1 : '') + '</span><span>تاريخ الاستلام: ____ / ____ / ______</span></div>' + '<div style="margin-top:18px;display:flex;justify-content:space-between;gap:20px">' + '<div style="flex:1;border:1px dashed #ccc;border-radius:6px;padding:18px 10px;text-align:center;font-size:11px;color:#666">توقيع المحاسب / الإدارة</div>' + '<div style="flex:1;border:1px dashed #ccc;border-radius:6px;padding:18px 10px;text-align:center;font-size:11px;color:#666">توقيع الاستلام — ' + esc(personName) + '</div>' + '</div></div></div>' + '\x3cscript>window.onload=function(){setTimeout(function(){window.print();},800);}<\/script></body></html>';
  _doPrint(html);
}
function printSingleTechSlip(name) {
  var _document$getElementB1, _document$getElementB10;
  const from = ((_document$getElementB1 = document.getElementById('tr-rep-from')) === null || _document$getElementB1 === void 0 ? void 0 : _document$getElementB1.value) || '';
  const to = ((_document$getElementB10 = document.getElementById('tr-rep-to')) === null || _document$getElementB10 === void 0 ? void 0 : _document$getElementB10.value) || today();
  const ym = (from || today()).slice(0, 7);
  const c = cur();
  const arc = _techReportSource();
  const filtered = arc.filter(r => {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    return (!from || d >= from) && (!to || d <= to);
  });
  const caseRows = [];
  const _ppK = _techPrepaidKeys();
  filtered.forEach(r => {
    const techs = r.technicians || {};
    const myStages = Object.entries(techs).filter(([, t]) => t === name).map(([s]) => s);
    if (!myStages.length) return;
    const qty = (+r.qty || 0) * (r.payFactor === 0.5 ? 0.5 : 1);
    myStages.forEach(stage => {
      if (!r._prepay && r.payKey && _ppK.has(r.payKey + '|' + stage)) return;
      const snap = r.techRateSnap && r.techRateSnap[stage];
      const rate = snap !== undefined && snap !== null && !isNaN(+snap) ? +snap : getRate(stage, name);
      caseRows.push({
        client: r.client || '-',
        patient: r.noteName || '-',
        product: (r.product || '-') + (r._prepay ? ' (محاسب مسبقاً)' : ''),
        qty,
        stage,
        rate,
        amt: qty * rate,
        date: r.archivedAt ? _localDay(r.archivedAt) : r.date || '-'
      });
    });
  });
  caseRows.sort((a, b) => a.date.localeCompare(b.date));
  if (!caseRows.length) {
    toast('لا توجد حالات لهذا الفني في الفترة المحددة', 'err');
    return;
  }
  const grandTotal = caseRows.reduce((s, x) => s + x.amt, 0);
  const rows = caseRows.map((x, i) => [i + 1, esc(x.client), esc(x.patient), esc(x.product), x.qty, esc(x.stage), fmt(x.rate) + ' ' + c, fmt(x.amt) + ' ' + c, esc(x.date)]);
  // تجميع خطوط الشرح بحسب المرحلة (كل مرحلة سطر واحد يلخص العدد × السعر)
  const byStage = {};
  caseRows.forEach(x => {
    if (!byStage[x.stage]) byStage[x.stage] = {
      qty: 0,
      amt: 0
    };
    byStage[x.stage].qty += x.qty;
    byStage[x.stage].amt += x.amt;
  });
  const calcLines = Object.entries(byStage).map(([stage, d]) => `${esc(stage)}: ${d.qty} وحدة = ${fmt(d.amt)} ${c}`);
  _printPersonSlip({
    personLabel: 'الفني',
    personName: name,
    ym,
    color: '#1e3a5f',
    headers: ['#', 'العميل', 'المريض', 'المنتج', 'العدد', 'المرحلة', 'السعر', 'المستحق', 'التاريخ'],
    rows,
    calcLines,
    grandTotal
  });
}
function printSingleDelegateSlip(name) {
  var _document$getElementB11, _document$getElementB12;
  const from = ((_document$getElementB11 = document.getElementById('del-rep-from')) === null || _document$getElementB11 === void 0 ? void 0 : _document$getElementB11.value) || '';
  const to = ((_document$getElementB12 = document.getElementById('del-rep-to')) === null || _document$getElementB12 === void 0 ? void 0 : _document$getElementB12.value) || today();
  const ym = (from || today()).slice(0, 7);
  const c = cur();
  const arc = DB.get('archive') || [];
  const degs = DB.get('delegates') || [];
  const info = degs.find(d => d.name === name) || {};
  const filtered = arc.filter(r => {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    return (!from || d >= from) && (!to || d <= to) && r.delegate === name;
  });
  if (!filtered.length && !(info.salary > 0)) {
    toast('لا توجد حالات أو راتب لهذا المندوب في الفترة المحددة', 'err');
    return;
  }
  let commTotal = 0;
  const rows = filtered.map((r, i) => {
    const rate = _recCommRate(r, name);
    const comm = _commBase(r) * (rate / 100);
    commTotal += comm;
    return [i + 1, '#' + esc(String(r.caseId || r.invId || '-')), esc(r.client || '-'), esc(r.noteName || '-'), fmt(+r.total || 0) + ' ' + c, rate + '%', fmt(comm) + ' ' + c, r.archivedAt ? _localDay(r.archivedAt) : r.date || '-'];
  });
  const calcLines = [`إجمالي عمولة ${filtered.length} حالة بنسب متفاوتة حسب اتفاق كل عميل = ${fmt(commTotal)} ${c}`];
  const salaryLine = info.salary > 0 ? `الراتب الثابت الشهري = ${fmt(info.salary)} ${c}` : '';
  _printPersonSlip({
    personLabel: 'المندوب',
    personName: name,
    ym,
    color: '#9a4a0a',
    headers: ['#', 'رقم الحالة', 'العميل', 'المريض', 'الإجمالي', 'النسبة', 'العمولة', 'التاريخ'],
    rows,
    calcLines,
    grandTotal: commTotal + (info.salary || 0),
    salaryLine
  });
}
function printSalaryReportPaged() {
  var _document$getElementB13, _document$getElementB14;
  const from = ((_document$getElementB13 = document.getElementById('sal-from')) === null || _document$getElementB13 === void 0 ? void 0 : _document$getElementB13.value) || '';
  const to = ((_document$getElementB14 = document.getElementById('sal-to')) === null || _document$getElementB14 === void 0 ? void 0 : _document$getElementB14.value) || today();
  const ym = from ? from.slice(0, 7) : today().slice(0, 7);
  const c = cur();
  const employees = DB.get('employees') || [];
  const arc = DB.get('archive') || [];
  const rows = [];
  let totNet = 0,
    totPrev = 0,
    totDue = 0;
  employees.forEach(function (emp) {
    const empArc = arc.filter(function (r) {
      const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
      return (!from || d >= from) && (!to || d <= to) && r.technicians && Object.values(r.technicians).includes(emp.name);
    });
    const prod = empArc.reduce(function (s, r) {
      const stages = r.technicians ? Object.values(r.technicians).filter(function (v) {
        return v === emp.name;
      }).length : 0;
      const totalStages = r.technicians ? Object.values(r.technicians).filter(Boolean).length : 1;
      return s + +r.total * (stages / (totalStages || 1));
    }, 0);
    const prodBonus = Math.round(prod * (emp.rate || 0) / 100);
    const att = getAttSummary(emp.id, from, to);
    // FIX #SALARY-HISTORY: نفس منطق التقرير الأساسي
    const baseSalary = _empBaseForMonth(emp, ym);
    const net = Math.max(0, baseSalary + prodBonus + att.bonuses + att.allowances - att.totalDeduct - getEmpAdvances(emp.id, ym)); // السلف بتتخصم زي الشاشة
    totNet += net;
    const led = _empRowLedger(emp, ym, net); // الراتب تراكمي: الباقي من الشهور السابقة بيتنقل
    totPrev += led.prevTotal;
    totDue += Math.max(0, led.totalRem);
    rows.push([esc(emp.name), esc(emp.role || '—'), fmt(baseSalary) + ' ' + c, fmt(prodBonus) + ' ' + c, fmt(att.bonuses + att.allowances) + ' ' + c, fmt(att.totalDeduct) + ' ' + c, fmt(net) + ' ' + c, fmt(led.prevTotal) + ' ' + c, fmt(Math.max(0, led.totalRem)) + ' ' + c]);
  });
  // الفنيين والمناديب: رصيد تلقائي تراكمي (مستحقات الفترة / رصيد سابق / المتبقي)
  (DB.get('technicians') || []).forEach(function (t) {
    const b = _techBalance(t.name, from, to);
    if (Math.abs(b.prev) < 0.005 && b.earned < 0.005 && b.paid < 0.005 && Math.abs(b.remaining) < 0.005) return;
    totPrev += b.prev;
    totDue += Math.max(0, b.remaining);
    rows.push([esc(t.name), 'فني', '—', '—', '—', '—', fmt(b.earned) + ' ' + c, fmt(b.prev) + ' ' + c, fmt(Math.max(0, b.remaining)) + ' ' + c]);
  });
  (DB.get('delegates') || []).forEach(function (d) {
    const b = _dgBalance(d.name, from, to);
    if (Math.abs(b.prev) < 0.005 && b.earned < 0.005 && b.paid < 0.005 && Math.abs(b.remaining) < 0.005) return;
    totPrev += b.prev;
    totDue += Math.max(0, b.remaining);
    rows.push([esc(d.name), 'مندوب', '—', '—', '—', '—', fmt(b.earned) + ' ' + c, fmt(b.prev) + ' ' + c, fmt(Math.max(0, b.remaining)) + ' ' + c]);
  });
  printPagedReport({
    title: 'تقرير الرواتب — كشف رواتب',
    subtitle: (from || 'البداية') + ' → ' + to,
    color: '#0f4c5c',
    accentColor: '#c9a84c',
    headers: ['الموظف', 'الوظيفة', 'الراتب الثابت', 'بونص إنتاج', 'مكافآت/بدلات', 'الخصومات', 'صافي الشهر (الفنيين/المناديب: مستحقات الفترة)', 'متبقي سابق', 'إجمالي المستحق'],
    rows: rows,
    footerRow: ['الإجمالي', '', '', '', '', '', fmt(totNet) + ' ' + c, fmt(totPrev) + ' ' + c, fmt(totDue) + ' ' + c],
    pageSize: 20
  });
}
function _treasuryPeriodData(from, to, boxFilter) {
  const allTr = DB.get('treasury') || [];
  const ts = DB.get('trSetup') || {
    cash: 'نقدي',
    net: 'شبكة',
    bank: 'بنكي'
  };
  const c = ts.cur || 'ج.م';
  const bxL = _objectSpread({
    cash: ts.cash || 'نقدي',
    net: ts.net || 'شبكة',
    bank: ts.bank || 'بنكي'
  }, Object.fromEntries(getExtraBoxes().map(b => [b.id, (b.icon || '💼') + ' ' + b.name])));
  const list = allTr.filter(t => {
    const d = t.date || '';
    return (!from || d >= from) && (!to || d <= to) && (!boxFilter || t.box === boxFilter) && !t.isTransfer;
  });
  const transfersList = allTr.filter(t => {
    const d = t.date || '';
    return (!from || d >= from) && (!to || d <= to) && (!boxFilter || t.box === boxFilter) && t.isTransfer;
  });
  const totalIn = list.filter(t => t.type === 'in').reduce((s, t) => s + (+t.amount || 0), 0);
  const totalOut = list.filter(t => t.type === 'out').reduce((s, t) => s + (+t.amount || 0), 0);
  const allBoxIds = Object.keys(bxL);
  const boxIdsToShow = boxFilter ? [boxFilter] : allBoxIds;
  const boxBalances = boxIdsToShow.map(bid => {
    const opening = allTr.filter(t => t.box === bid && t.date && (!from || t.date < from)).reduce((s, t) => s + (t.type === 'in' ? +t.amount : -+t.amount || 0), 0);
    const periodTx = allTr.filter(t => t.box === bid && t.date && (!from || t.date >= from) && (!to || t.date <= to));
    const pIn = periodTx.filter(t => t.type === 'in').reduce((s, t) => s + (+t.amount || 0), 0);
    const pOut = periodTx.filter(t => t.type === 'out').reduce((s, t) => s + (+t.amount || 0), 0);
    return {
      bid,
      label: bxL[bid],
      opening,
      pIn,
      pOut,
      closing: opening + pIn - pOut,
      hasActivity: periodTx.length > 0 || opening !== 0
    };
  }).filter(b => b.hasActivity);
  return {
    list,
    transfersList,
    totalIn,
    totalOut,
    net: totalIn - totalOut,
    boxBalances,
    bxL,
    c
  };
}
function printTreasuryReportPaged() {
  var _document$getElementB15, _document$getElementB16, _document$getElementB17;
  const from = ((_document$getElementB15 = document.getElementById('trep-from')) === null || _document$getElementB15 === void 0 ? void 0 : _document$getElementB15.value) || '';
  const to = ((_document$getElementB16 = document.getElementById('trep-to')) === null || _document$getElementB16 === void 0 ? void 0 : _document$getElementB16.value) || today();
  const boxFilter = ((_document$getElementB17 = document.getElementById('trep-box')) === null || _document$getElementB17 === void 0 ? void 0 : _document$getElementB17.value) || '';
  const {
    list,
    transfersList,
    totalIn,
    totalOut,
    net: netV,
    boxBalances,
    bxL,
    c
  } = _treasuryPeriodData(from, to, boxFilter);
  const rows = list.slice().sort(function (a, b) {
    return (a.date || '').localeCompare(b.date || '');
  }).map(function (t) {
    return [t.date || '—', t.type === 'in' ? '▲ وارد' : '▼ صادر', esc(bxL[t.box] || t.box || '—'), esc(t.accName || '—'), (t.type === 'in' ? '+' : '-') + fmt(t.amount) + ' ' + c, esc(t.notes || '—')];
  });
  const introHTML = boxBalances.length ? '<div style="padding:0 20px 14px"><div style="font-size:12px;font-weight:800;color:#1a3d1f;margin-bottom:6px">🏦 أرصدة الخزائن (افتتاحي ← ختامي)</div>' + '<table style="width:100%;border-collapse:collapse;margin-bottom:4px"><thead><tr style="background:#eef2ee">' + '<th style="padding:6px 8px;text-align:right;font-size:10.5px">الخزنة</th><th style="padding:6px 8px;text-align:right;font-size:10.5px">افتتاحي</th><th style="padding:6px 8px;text-align:right;font-size:10.5px">مقبوضات</th><th style="padding:6px 8px;text-align:right;font-size:10.5px">مدفوعات</th><th style="padding:6px 8px;text-align:right;font-size:10.5px">ختامي</th></tr></thead>' + '<tbody>' + boxBalances.map(function (b) {
    return '<tr><td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:10.5px;font-weight:700">' + esc(b.label) + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:10.5px">' + fmt(b.opening) + ' ' + c + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:10.5px;color:#166534">+' + fmt(b.pIn) + ' ' + c + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:10.5px;color:#b91c1c">-' + fmt(b.pOut) + ' ' + c + '</td>' + '<td style="padding:6px 8px;border-bottom:1px solid #eee;font-size:10.5px;font-weight:900;color:#a87e1f">' + fmt(b.closing) + ' ' + c + '</td></tr>';
  }).join('') + '</tbody></table>' + '<div style="font-size:9.5px;color:#888">ملحوظة: الإجماليات أدناه تشغيلية فقط (لا تشمل التحويلات الداخلية بين الخزائن)</div>' + '</div>' : '';
  const appendHTML = transfersList.length ? '<div style="padding:16px 20px 0"><div style="font-size:12px;font-weight:800;color:#666;margin-bottom:6px">🔄 تحويلات داخلية بين الخزائن (' + transfersList.length + ' — غير محتسبة أعلاه)</div>' + '<table style="width:100%;border-collapse:collapse"><thead><tr style="background:#f3f3f3">' + '<th style="padding:5px 8px;text-align:right;font-size:10px">التاريخ</th><th style="padding:5px 8px;text-align:right;font-size:10px">الاتجاه</th><th style="padding:5px 8px;text-align:right;font-size:10px">الخزنة</th><th style="padding:5px 8px;text-align:right;font-size:10px">المبلغ</th></tr></thead>' + '<tbody>' + transfersList.slice().sort(function (a, b) {
    return (a.date || '').localeCompare(b.date || '');
  }).map(function (t) {
    return '<tr><td style="padding:5px 8px;border-bottom:1px solid #f0f0f0;font-size:10px">' + (t.date || '—') + '</td>' + '<td style="padding:5px 8px;border-bottom:1px solid #f0f0f0;font-size:10px">' + (t.type === 'in' ? '▲ وارد' : '▼ صادر') + '</td>' + '<td style="padding:5px 8px;border-bottom:1px solid #f0f0f0;font-size:10px">' + esc(bxL[t.box] || t.box) + '</td>' + '<td style="padding:5px 8px;border-bottom:1px solid #f0f0f0;font-size:10px;font-weight:700">' + fmt(t.amount) + ' ' + c + '</td></tr>';
  }).join('') + '</tbody></table></div>' : '';
  printPagedReport({
    title: 'تقرير الخزنة — كشف حساب بنكي',
    subtitle: (from || 'البداية') + ' → ' + to,
    color: '#1a3d1f',
    accentColor: '#c9a84c',
    headers: ['التاريخ', 'النوع', 'الخزنة', 'الحساب', 'المبلغ', 'ملاحظات'],
    rows: rows,
    footerRow: ['', '', '', '', 'صافي: ' + (netV >= 0 ? '+' : '') + fmt(netV) + ' ' + c, ''],
    pageSize: 20,
    introHTML: introHTML,
    appendHTML: appendHTML
  });
}
function printGeneralReport(type) {
  const c = cur();
  const arc = DB.get('archive') || [];
  var titles = {
    ov: 'تقرير النظرة العامة — لوحة المؤشرات',
    del: 'تقرير أداء المناديب',
    prod: 'تقرير تحليل المنتجات',
    cl: 'تقرير العملاء والمديونيات'
  };
  var colors = {
    ov: '#1a3a6b',
    del: '#14532d',
    prod: '#7c2d12',
    cl: '#7f1d1d'
  };
  var accentColors = {
    ov: '#c9a84c',
    del: '#c9a84c',
    prod: '#c9a84c',
    cl: '#c9a84c'
  };
  if (type === 'cl') {
    var _document$getElementB18, _document$getElementB19;
    const clFrom = ((_document$getElementB18 = document.getElementById('cl-rep-from')) === null || _document$getElementB18 === void 0 ? void 0 : _document$getElementB18.value) || '';
    const clTo = ((_document$getElementB19 = document.getElementById('cl-rep-to')) === null || _document$getElementB19 === void 0 ? void 0 : _document$getElementB19.value) || today();
    const {
      clList,
      totalDebt,
      totalCredit
    } = _buildClDebtReport(clFrom, clTo);
    const rows = clList.map(function (e) {
      const v = e[1];
      return [esc(v.name), esc(v.phone || '—'), v.cnt, (v.prevDebt || 0) < -0.005 ? _balShort(v.prevDebt, c) : fmt(v.prevDebt || 0) + ' ' + c, fmt(v.tot) + ' ' + c, fmt(v.paidPeriod || 0) + ' ' + c, _adjCell(v.adjPeriod, c), _balCell(v.balPeriod, v.remPeriod || 0, c), _balCell(v.bal, v.rem, c)];
    });
    printPagedReport({
      title: titles[type],
      subtitle: (clFrom || 'البداية') + ' ← ' + clTo,
      color: colors[type],
      accentColor: accentColors[type],
      headers: ['العميل', 'الهاتف', 'الحالات', 'مديونية سابقة', 'المسحوب', 'المحصّل (الفترة)', 'تسويات − مردود', 'المتبقي (نهاية الفترة)', 'المتبقي الآن'],
      rows: rows,
      footerRow: ['الإجمالي', '', '', '', '', '', '', '', fmt(totalDebt) + ' ' + c + (totalCredit > 0.005 ? ' | عملاء دائنين للمعمل: ' + fmt(totalCredit) + ' ' + c : '')],
      pageSize: 25
    });
  } else if (type === 'del') {
    const degs = DB.get('delegates') || [];
    const delM = {};
    // FIX #COMM-RATE-SYNC: التجميع الآن يحتفظ بكل حالة (cases) لحساب العمولة
    // بدقة لكل عميل بنسبته الخاصة عبر getDelegateCommRate، بدل نسبة المندوب
    // الإجمالية المبسطة التي كانت تتجاهل أي تخصيص أو تعطيل للعمولة لكل عميل.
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
    const rows = Object.entries(delM).map(function (e) {
      const n = e[0];
      const v = e[1];
      const comm = v.cases.reduce(function (s, r) {
        return s + _commBase(r) * (_recCommRate(r, n) / 100);
      }, 0);
      const avgRate = v.tot > 0 ? comm / v.tot * 100 : 0;
      return [esc(n), v.cnt, fmt(v.tot) + ' ' + c, avgRate.toFixed(1) + '%', fmt(comm) + ' ' + c];
    });
    printPagedReport({
      title: titles[type],
      subtitle: new Date().toLocaleDateString('ar-EG'),
      color: colors[type],
      accentColor: accentColors[type],
      headers: ['المندوب', 'الحالات', 'المبيعات', 'نسبة العمولة (متوسط)', 'العمولة'],
      rows: rows,
      footerRow: null,
      pageSize: 25
    });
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
    const grandTotal = Object.values(prodM).reduce(function (s, v) {
      return s + v.tot;
    }, 0);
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
    const rows = [];
    Object.entries(deptM).sort(function (a, b) {
      return b[1].tot - a[1].tot;
    }).forEach(function (e) {
      const dept = e[0],
        dv = e[1];
      rows.push(['<strong style="color:#a87e1f;font-size:12px">📂 ' + esc(dept) + '</strong>', '', '', '<strong style="color:#a87e1f">' + fmt(dv.tot) + ' ' + c + '</strong>', '']);
      dv.items.sort(function (a, b) {
        return b[1].tot - a[1].tot;
      }).forEach(function (e2) {
        const n = e2[0],
          v = e2[1];
        rows.push(['&nbsp;&nbsp;&nbsp;' + esc(n), v.cnt, v.units, fmt(v.tot) + ' ' + c, (v.tot / gT * 100).toFixed(1) + '%']);
      });
    });
    printPagedReport({
      title: titles[type],
      subtitle: new Date().toLocaleDateString('ar-EG'),
      color: colors[type],
      accentColor: accentColors[type],
      headers: ['المنتج', 'الحالات', 'اليونت', 'الإيرادات', 'النسبة'],
      rows: rows,
      footerRow: ['💰 إجمالي المبيعات', '', '', fmt(grandTotal) + ' ' + c, ''],
      pageSize: 30
    });
  } else {
    const mon = {};
    arc.forEach(function (r) {
      var k;
      if (r.archivedAt) {
        var dd = new Date(r.archivedAt);
        k = dd.getFullYear() + '-' + String(dd.getMonth() + 1).padStart(2, '0');
      } else if (r.date && r.date.length >= 7) {
        k = r.date.slice(0, 7);
      } else return;
      if (!mon[k]) mon[k] = {
        cnt: 0,
        rev: 0,
        col: 0
      };
      mon[k].cnt++;
      mon[k].rev += +r.total;
    });
    (DB.get('treasury') || []).filter(function (t) {
      return t.type === 'in' && !t.isTransfer && (t.accType === 'client' || t.accType === 'archive') && t.date;
    }).forEach(function (t) {
      const k = t.date.slice(0, 7);
      if (mon[k]) mon[k].col += +t.amount || 0;
    });
    var mN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const rows = Object.entries(mon).sort(function (a, b) {
      return b[0].localeCompare(a[0]);
    }).map(function (e) {
      var yr = e[0].split('-')[0];
      var mo = e[0].split('-')[1];
      var v = e[1];
      return [mN[+mo - 1] + ' ' + yr, v.cnt, fmt(v.rev) + ' ' + c, fmt(v.col) + ' ' + c];
    });
    const totRev = arc.reduce(function (s, r) {
      return s + +r.total;
    }, 0);
    const totCol = (DB.get('treasury') || []).filter(function (t) {
      return t.type === 'in' && !t.isTransfer && (t.accType === 'client' || t.accType === 'archive');
    }).reduce(function (s, t) {
      return s + (+t.amount || 0);
    }, 0);
    printPagedReport({
      title: titles[type],
      subtitle: new Date().toLocaleDateString('ar-EG'),
      color: colors[type],
      accentColor: accentColors[type],
      headers: ['الشهر', 'الحالات', 'الإيرادات', 'المحصّل'],
      rows: rows,
      footerRow: ['الإجمالي', '', fmt(totRev) + ' ' + c, fmt(totCol) + ' ' + c],
      pageSize: 25
    });
  }
}
function _sep() {
  return '━━━━━━━━━━━━━━━━━━━━━━━━';
}
function _labLine() {
  const li = DB.get('labinfo') || {};
  const parts = [li.name || 'Perfect Lab Pro'];
  if (li.ph1) parts.push('📞 ' + li.ph1);
  if (li.wa) parts.push('💬 ' + li.wa);
  return parts.join(' | ');
}
function sendClientCardWA() {
  var _document$getElementB20, _document$getElementB21, _document$getElementB22;
  const clientKey = ((_document$getElementB20 = document.getElementById('cc-client')) === null || _document$getElementB20 === void 0 ? void 0 : _document$getElementB20.value) || '';
  if (!clientKey) {
    toast('اختر عميلاً أولاً', 'err');
    return;
  }
  const {
    id: clientId,
    name: clientName
  } = _resolveClientKey(clientKey);
  const from = ((_document$getElementB21 = document.getElementById('cc-from')) === null || _document$getElementB21 === void 0 ? void 0 : _document$getElementB21.value) || '';
  const to = ((_document$getElementB22 = document.getElementById('cc-to')) === null || _document$getElementB22 === void 0 ? void 0 : _document$getElementB22.value) || today();
  const c = cur();
  const cl = (DB.get('clients') || []).find(function (x) {
    return x.id === clientId;
  }) || {};
  const res = _clientAccountSummary(clientKey, from, to);
  const debtLine = res.totalDebt > 0.005 ? '🔴 ' + _balWord(res.totalDebt) + ': ' + fmt(res.totalDebt) + ' ' + c : res.totalDebt < -0.005 ? '✅ ' + _balWord(res.totalDebt) + ': ' + fmt(Math.abs(res.totalDebt)) + ' ' + c : '✅ حساب مسوّى';
  const msg = ['🦷 ' + _labLine(), _sep(), '📋 كارت حساب العميل: ' + clientName, '📅 الفترة: ' + (from || 'البداية') + ' ← ' + to, '', '📊 ملخص الحساب:', Math.abs(res.prevDebt) > 0.005 ? '💳 ' + (res.prevDebt < 0 ? 'رصيد سابق (عميل دائن للمعمل): ' : 'مديونية سابقة: ') + fmt(Math.abs(res.prevDebt)) + ' ' + c : null, '💰 إجمالي الفواتير: ' + fmt(res.withdrawn) + ' ' + c, '✅ إجمالي المدفوع: ' + fmt(res.paid) + ' ' + c, debtLine, _sep(), _labLine()].filter(function (x) {
    return x !== null;
  }).join('\n');
  waOrCopy(msg, {
    type: 'client',
    name: clientName
  });
}

// FIX #CLIENTCARD-IMAGE-TO-WA: بعد ما جرّبنا PDF عن طريق html2pdf.js طلعت فاضية
// ومعاها علامة "Free license" جايه من نسخة html2canvas المجمّعة جواه — استبدلنا
// الحل بالكامل بصورة PNG (المجاني بدون أي علامة)،
// وده أبسط وأضمن وأسهل في العرض على واتساب من ملف PDF أصلاً.
// ملحوظة: العنصر بيتصيّر جوه الشاشة الفعلية (مش بره الشاشة بـ left:-99999px) عشان
// نضمن التصيير صح على موبايلات كتير — فبنغطيه بأوفرلاي تحميل لحد ما نخلص، وبعدين
// نشيل الاتنين.
// FIX #ARABIC-TEXT-OVERLAP: استبدلنا html2canvas بمكتبة html-to-image لأن html2canvas
// بيرسم كل حرف عربي لوحده بحساباته الخاصة للعرض (مش بيستخدم محرك تشكيل نصوص حقيقي)،
// وده بيبوّظ الحروف المتصلة في العربي فتظهر متراكبة/ملخبطة فوق بعض (بالذات مع خط Cairo
// بوزن Bold/Black). html-to-image بترسم عن طريق تحويل العنصر لـ SVG (foreignObject)
// وتسيب المتصفح نفسه يرسم النص زي ما بيظهر فعليًا على الشاشة، فالتشكيل والاتصال بين
// الحروف العربية بيطلع سليم 100%.
function _loadHtml2Canvas(cb) {
  if (window.htmlToImage) {
    cb();
    return;
  }
  if (window._h2cCbs) {
    window._h2cCbs.push(cb);
    return;
  }
  window._h2cCbs = [cb];
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js';
  s.onload = function () {
    const cbs = window._h2cCbs || [];
    window._h2cCbs = null;
    cbs.forEach(function (f) {
      f();
    });
  };
  s.onerror = function () {
    window._h2cCbs = null;
    toast('❌ تعذّر تحميل مكتبة الصور — تأكد من الاتصال بالإنترنت', 'err');
  };
  document.head.appendChild(s);
}
function _clientCardImageHTML(clientName, cl, res, from, to, c, li) {
  const debtPos = res.totalDebt > 0;
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:44px;object-fit:contain;border-radius:6px">' : '<div style="font-size:30px">🦷</div>';
  const row = function (label, val, color) {
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #eee">' + '<span style="font-size:12.5px;color:#666">' + label + '</span>' + '<span style="font-size:14.5px;font-weight:900;color:' + (color || '#0d1b3e') + '">' + val + '</span></div>';
  };
  return '<div style="width:420px;background:#fff;font-family:Cairo,sans-serif;border-radius:0;overflow:hidden;box-shadow:0 2px 14px rgba(13,27,62,.10)">' + '<div style="height:6px;background:linear-gradient(90deg,#0d1b3e,#1a3a6b 50%,#0d1b3e)"></div>' + '<div style="background:#fff;border-bottom:3px solid #c9a84c;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px">' + '<div style="display:flex;align-items:center;gap:12px">' + logo + '<div style="font-size:18px;font-weight:900;color:#0d1b3e;letter-spacing:.3px">' + esc(li.name || 'Perfect Lab Pro') + '</div></div>' + '<div style="text-align:left">' + '<div style="font-size:9px;font-weight:800;color:#9a8a5a;letter-spacing:2px;text-transform:uppercase">Statement of Account</div>' + '<div style="font-size:12.5px;font-weight:800;color:#8a6520;margin-top:2px">كشف حساب</div>' + '</div>' + '</div>' + '<div style="background:#f5f2e8;padding:14px 18px">' + '<div style="font-size:10px;color:#9a8a5a;letter-spacing:1px">العميل</div>' + '<div style="font-size:19px;font-weight:900;color:#0d1b3e;margin-top:2px">' + esc(clientName) + '</div>' + (cl.phone ? '<div style="font-size:11.5px;color:#555;margin-top:3px;white-space:nowrap">📞 ' + _fmtPhoneDisplay(cl.phone) + '</div>' : '') + '<div style="font-size:14px;font-weight:800;color:#8a6520;margin-top:6px;white-space:nowrap">📅 الفترة: ' + (from || 'البداية') + ' ← ' + to + '</div>' + '</div>' + '<div style="padding:6px 0">' + (res.prevDebt ? row('مديونية سابقة', _balShort(res.prevDebt, c), res.prevDebt < 0 ? '#166534' : '#b91c1c') : '') + row('إجمالي فواتير الفترة', fmt(res.withdrawn) + ' ' + c) + row('إجمالي المدفوع', fmt(res.paid) + ' ' + c, '#166534') + '</div>' + '<div style="margin:14px 18px;padding:14px;border-radius:10px;text-align:center;background:' + (debtPos ? 'rgba(220,38,38,.08)' : 'rgba(22,163,74,.08)') + ';border:2px solid ' + (debtPos ? '#dc2626' : '#16a34a') + '">' + '<div style="font-size:11px;color:#666">' + _balWord(res.totalDebt) + '</div>' + '<div style="font-size:22px;font-weight:900;color:' + (debtPos ? '#b91c1c' : '#166534') + ';margin-top:4px">' + fmt(Math.abs(res.totalDebt)) + ' ' + c + '</div>' + '</div>' + '<div style="height:3px;background:linear-gradient(90deg,#c9a84c,#e8c96a,#c9a84c)"></div>' + '<div style="padding:10px 18px 14px;display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#999">' + '<span>' + (li.ph1 ? '📞 ' + esc(li.ph1) : '') + '</span>' + '<span style="color:#b8922a;font-weight:800;letter-spacing:.5px">مُصدَر إلكترونيًا</span>' + '<span>' + new Date().toLocaleDateString('ar-EG') + '</span>' + '</div></div>';
}
function _buildClientCardImage(cb, pixelRatio) {
  var _document$getElementB23, _document$getElementB24, _document$getElementB25;
  // cb(blob, fileName, clientName) — عملية مشتركة: تجهيز البيانات + التصيير +
  // التحويل لصورة. مفصولة عن أي إجراء (تحميل/مشاركة) عشان الاتنين يستخدموها.
  const pr = pixelRatio || 2;
  const clientKey = ((_document$getElementB23 = document.getElementById('cc-client')) === null || _document$getElementB23 === void 0 ? void 0 : _document$getElementB23.value) || '';
  if (!clientKey) {
    toast('اختر عميلاً أولاً', 'err');
    return;
  }
  const {
    id: clientId,
    name: clientName
  } = _resolveClientKey(clientKey);
  const from = ((_document$getElementB24 = document.getElementById('cc-from')) === null || _document$getElementB24 === void 0 ? void 0 : _document$getElementB24.value) || '';
  const to = ((_document$getElementB25 = document.getElementById('cc-to')) === null || _document$getElementB25 === void 0 ? void 0 : _document$getElementB25.value) || today();
  const c = cur();
  const li = DB.get('labinfo') || {};
  const cl = (DB.get('clients') || []).find(function (x) {
    return x.id === clientId;
  }) || {};
  const res = _clientAccountSummary(clientKey, from, to);
  toast('⏳ جارِ إنشاء الصورة...', 'ok');
  _loadHtml2Canvas(function () {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,12,16,.88);z-index:99998;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700';
    overlay.textContent = '⏳ جارِ إنشاء الصورة...';
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;top:0;left:0;z-index:99997';
    holder.innerHTML = _clientCardImageHTML(clientName, cl, res, from, to, c, li);
    document.body.appendChild(holder);
    document.body.appendChild(overlay);
    setTimeout(function () {
      // FIX #CARD-4K: كارت العميل التفصيلي بعرض 3840 بكسل + JPEG جودة عالية (التصميم زي ما هو)
      const _w = Math.max(1, holder.offsetWidth || holder.getBoundingClientRect().width || 1);
      const _pr4k = _cardPixelRatio(_w, holder.offsetHeight || 1, _CARD_TARGET_W);
      window.htmlToImage.toBlob(holder, {
        pixelRatio: _pr4k,
        backgroundColor: '#ffffff',
        type: 'image/jpeg',
        quality: 0.95
      }).then(function (blob) {
        holder.remove();
        overlay.remove();
        const fileName = 'كارت-' + clientName.replace(/[^ء-ي0-9a-zA-Z]/g, '_') + '-' + today() + '.jpg';
        if (!blob) {
          toast('❌ تعذّر إنشاء الصورة', 'err');
          return;
        }
        try {
          const _iu = URL.createObjectURL(blob),
            _img = new Image();
          _img.onload = function () {
            try {
              const _cv = document.createElement('canvas');
              _cv.width = _img.naturalWidth;
              _cv.height = _img.naturalHeight;
              const _cx = _cv.getContext('2d');
              _cx.fillStyle = '#ffffff';
              _cx.fillRect(0, 0, _cv.width, _cv.height);
              _cx.drawImage(_img, 0, 0);
              _cv.toBlob(function (jb) {
                URL.revokeObjectURL(_iu);
                _freeCanvas(_cv);
                cb(jb || blob, fileName, clientName);
              }, 'image/jpeg', _cardJpegQ());
            } catch (e) {
              URL.revokeObjectURL(_iu);
              cb(blob, fileName, clientName);
            }
          };
          _img.onerror = function () {
            URL.revokeObjectURL(_iu);
            cb(blob, fileName, clientName);
          };
          _img.src = _iu;
        } catch (e) {
          cb(blob, fileName, clientName);
        }
      }).catch(function (e) {
        if (holder.parentNode) holder.remove();
        if (overlay.parentNode) overlay.remove();
        toast('❌ حصل خطأ في إنشاء الصورة: ' + (e && e.message || 'غير معروف'), 'err');
      });
    }, 60);
  });
}
// زر مضمون 100%: تحميل مباشر على الجهاز — لا يعتمد على user activation
// (بعكس navigator.share اللي بتفشل بصمت لو استغرق التصيير وقت طويل)
function downloadClientCardImage() {
  _buildClientCardImage(function (blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 5000);
    toast('✅ اتحفظت الصورة في مجلد التنزيلات بجهازك', 'ok');
  }, 5);
}
// زر المشاركة عبر واتساب — بيحاول Web Share API (لو الجلسة لسه فيها user
// activation هيفتح شاشة المشاركة مباشرة بالملف)، ولو فشل لأي سبب (انتهت
// الصلاحية، غير مدعومة، المستخدم لغاها) بيرجع تلقائيًا لنفس التحميل المضمون
// + يفتح واتساب بنص جاهز عشان يرفق الملف يدويًا — يعني الصورة هتتحفظ على أي حال.
function shareClientCardImage() {
  _buildClientCardImage(function (blob, fileName, clientName) {
    const file = new File([blob], fileName, {
      type: 'image/png'
    });
    const fallback = function () {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 5000);
      toast('✅ اتحفظت الصورة في التنزيلات — أرفقها في واتساب اللي هيفتح دلوقتي', 'ok');
      setTimeout(function () {
        const msg = ['🦷 ' + _labLine(), _sep(), '📋 كارت حساب العميل: ' + clientName, '🖼️ مرفق صورة بملخص الحساب.', _sep(), _labLine()].join('\n');
        waOrCopy(msg, {
          type: 'client',
          name: clientName
        });
      }, 500);
    };
    if (navigator.canShare && navigator.canShare({
      files: [file]
    })) {
      navigator.share({
        files: [file],
        title: 'كارت حساب ' + clientName,
        text: '📋 كارت حساب العميل: ' + clientName
      }).catch(function (e) {
        if (e && e.name === 'AbortError') return; // المستخدم لغى شاشة المشاركة بنفسه — مش خطأ
        fallback();
      });
    } else {
      fallback();
    }
  });
}

// ===== #FEAT-MSG-AS-IMAGE: تحويل أي رسالة نصية (خزنة/فاتورة/بروفة) لصورة PNG =====
// نفس فكرة FIX #CLIENTCARD-IMAGE-TO-WA بالظبط: بنستخدم نفس _loadHtml2Canvas
// (html-to-image) المُحمّلة مرة واحدة ومُشتركة مع كل ميزات الصور التانية في
// النظام، عشان نضمن رسم عربي سليم 100% (نفس سبب FIX #ARABIC-TEXT-OVERLAP فوق).
// الصورة الناتجة بابل شكله زي شاشة واتساب فعليًا، بنفس نص الرسالة اللي هيتبعت
// حرفيًا (من غير أي تلخيص أو تغيير)، عشان تصلح كبديل فعلي لو العميل مالوش رقم
// واتساب مسجّل أو المستخدم عايز يرفقها يدويًا في تطبيق تاني.
function _msgImageHTML(msg) {
  const li = DB.get('labinfo') || {};
  const safe = esc(msg).replace(/\n/g, '<br>');
  return '<div style="width:420px;background:#e5ddd5;padding:18px;font-family:Cairo,sans-serif">' + '<div style="background:#fff;border-radius:10px;padding:16px 18px;box-shadow:0 1px 3px rgba(0,0,0,.15);' + 'font-size:13.5px;line-height:2;color:#111;white-space:pre-wrap;direction:rtl;text-align:right">' + safe + '</div>' + '<div style="text-align:center;margin-top:10px;font-size:9px;color:#8a8a8a">' + esc(li.name || 'Perfect Lab Pro') + ' • ' + new Date().toLocaleDateString('ar-EG') + '</div>' + '</div>';
}
// عملية مشتركة: تجهيز الصورة (نفس نمط _buildClientCardImage) — بترجع blob فاضي
// مباشرة لأي زر (تحميل/مشاركة) يستخدمها.
function _buildMsgImageBlob(msg, cb, pixelRatio) {
  const pr = pixelRatio || 2;
  toast('⏳ جارِ إنشاء الصورة...', 'ok');
  _loadHtml2Canvas(function () {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,12,16,.88);z-index:99998;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700';
    overlay.textContent = '⏳ جارِ إنشاء الصورة...';
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;top:0;left:0;z-index:99997';
    holder.innerHTML = _msgImageHTML(msg);
    document.body.appendChild(holder);
    document.body.appendChild(overlay);
    setTimeout(function () {
      window.htmlToImage.toBlob(holder.firstElementChild, {
        pixelRatio: pr,
        backgroundColor: '#e5ddd5'
      }).then(function (blob) {
        holder.remove();
        overlay.remove();
        if (!blob) {
          toast('❌ تعذّر إنشاء الصورة', 'err');
          return;
        }
        cb(blob);
      }).catch(function (e) {
        if (holder.parentNode) holder.remove();
        if (overlay.parentNode) overlay.remove();
        toast('❌ حصل خطأ في إنشاء الصورة: ' + (e && e.message || 'غير معروف'), 'err');
      });
    }, 60);
  });
}
// زر عام "🖼️ صورة": يحوّل نص أي رسالة (خزنة/فاتورة/بروفة) لصورة PNG.
// بيحاول Web Share API أولاً (يفتح شاشة المشاركة مباشرة باختيار أي تطبيق —
// واتساب/فيسبوك/تليجرام/إيميل)، ولو مش مدعومة أو فشلت لأي سبب غير إلغاء
// المستخدم نفسه، بيرجع تلقائيًا لتحميل مضمون 100% على جهاز المستخدم
// (نفس فكرة fallback في shareClientCardImage بالظبط).
function shareMsgAsImage(msg, fileNameBase) {
  if (!msg) {
    toast('لا توجد رسالة لتحويلها لصورة', 'err');
    return;
  }
  _buildMsgImageBlob(msg, function (blob) {
    const fileName = (fileNameBase || 'رسالة').replace(/[^ء-ي0-9a-zA-Z_-]/g, '_') + '-' + today() + '.png';
    const file = new File([blob], fileName, {
      type: 'image/png'
    });
    const fallback = function () {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 5000);
      toast('✅ اتحفظت الصورة في التنزيلات — ارفقها يدويًا في أي تطبيق (واتساب/فيسبوك/تليجرام)', 'ok');
    };
    if (navigator.canShare && navigator.canShare({
      files: [file]
    })) {
      navigator.share({
        files: [file],
        title: fileNameBase || 'رسالة'
      }).catch(function (e) {
        if (e && e.name === 'AbortError') return; // المستخدم لغى شاشة المشاركة بنفسه — مش خطأ
        fallback();
      });
    } else {
      fallback();
    }
  });
}
// نسخة "📥 HD" من نفس الميزة — تصيير بدقة أعلى (pixelRatio:5) وتحميل مباشر مضمون
// (بدون شاشة مشاركة)، لنفس سبب FIX #DOC-IMAGE-HD-DOWNLOAD المطبّق على باقي الصور.
function downloadMsgAsImageHD(msg, fileNameBase) {
  if (!msg) {
    toast('لا توجد رسالة لتحويلها لصورة', 'err');
    return;
  }
  _buildMsgImageBlob(msg, function (blob) {
    _forceDownloadDocBlob(blob, fileNameBase || 'رسالة');
  }, 5);
}

// ===== #FEAT-BRANDED-DOC-IMAGES: قوالب صور رسمية (إشعار بروفة/فاتورة) بنفس تصميم كشف الحساب =====
// نفس هوية الألوان المستخدمة بالفعل في _clientCardImageHTML (كحلي #0d1b3e + ذهبي
// #c9a84c) — دي هوية العلامة الموحّدة في كل مستندات النظام (طباعة/PDF/كارت)،
// فبنبني عليها بدل ما نخترع لوحة ألوان جديدة، مع إضافة عنصر "الشارة القطرية"
// وشريط الفوتر الكحلي عشان يطابقوا التصميم المطلوب بالظبط.
function _docDateBadgeHTML() {
  const d = new Date();
  const mon = d.toLocaleDateString('en-US', {
    month: 'short'
  }).toUpperCase();
  return '<div style="background:#fff;border:2px solid #C69A3A;border-radius:8px;text-align:center;overflow:hidden;min-width:44px;flex-shrink:0">' + '<div style="background:#C69A3A;color:#fff;font-size:9px;font-weight:800;padding:1px 4px">' + mon + '</div>' + '<div style="color:#123A66;font-size:15px;font-weight:900;padding:2px 4px">' + d.getDate() + '</div></div>';
}
function _docRibbonHTML(icon) {
  return '<div style="position:absolute;top:0;left:0;width:92px;height:92px;background:linear-gradient(135deg,#123A66,#061E43);clip-path:polygon(0 0,100% 0,0 100%)"></div>' + '<div style="position:absolute;top:0;left:34px;width:4px;height:92px;background:linear-gradient(180deg,#C69A3A,#E1B85A);clip-path:polygon(0 0,100% 0,0 58%)"></div>' + '<div style="position:absolute;top:14px;left:14px;width:44px;height:44px;border-radius:12px;background:#fff;box-shadow:0 3px 10px rgba(11,42,85,.25);display:flex;align-items:center;justify-content:center;font-size:20px">' + icon + '</div>';
}
function _docSmallIconBadgeHTML(icon) {
  return '<div style="width:48px;height:48px;border-radius:12px;background:#123A66;border:2px solid #C69A3A;color:#E1B85A;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">' + icon + '</div>';
}
function _docTitleBlockHTML(titleEn, titleAr) {
  return '<div style="text-align:right">' + '<div style="font-size:9.5px;font-weight:800;color:#9a8a5a;letter-spacing:2px;text-transform:uppercase">' + titleEn + '</div>' + '<div style="font-size:19px;font-weight:900;color:#123A66;margin-top:2px">' + titleAr + '</div>' + '<div style="height:3px;width:52px;background:linear-gradient(90deg,#C69A3A,#E1B85A);border-radius:2px;margin-top:6px"></div>' + '</div>';
}
function _docTitleSubtitleHTML(titleAr, subtitleAr) {
  return '<div style="text-align:right">' + '<div style="font-size:20px;font-weight:900;color:#123A66">' + titleAr + '</div>' + '<div style="font-size:12.5px;font-weight:700;color:#6b7280;margin-top:2px">' + subtitleAr + '</div>' + '<div style="height:3px;width:52px;background:linear-gradient(90deg,#C69A3A,#E1B85A);border-radius:2px;margin-top:6px"></div>' + '</div>';
}
function _docLogoBlockHTML(li) {
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:52px;object-fit:contain">' : '<div style="font-size:32px">🦷</div>';
  return '<div style="display:flex;align-items:center;gap:14px;flex-shrink:0">' + logo + '<div style="width:1px;height:38px;background:#D9DEE7;flex-shrink:0"></div>' + '<div style="font-size:24px;font-weight:900;color:#123A66;font-family:Georgia,\'Times New Roman\',serif;white-space:nowrap">' + esc(li.name || 'Perfect Lab') + '</div>' + '</div>';
}
function _statementFooterHTML(li) {
  const dateStr = new Date().toLocaleDateString('en-GB').split('/').join('/');
  const item = (icon, html) => '<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:#666"><span style="width:20px;height:20px;border-radius:50%;background:#F8FAFC;border:1px solid #D9DEE7;color:#123A66;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + icon + '</span>' + html + '</div>';
  return '<div style="margin:0 22px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:10px;border-top:1px solid #D9DEE7">' + (li.ph1 ? item('📞', 'للاستفسار ' + esc(li.ph1)) : '<span></span>') + item('🛡️', 'مصدر إلكترونيًا — لا يحتاج إلى توقيع أو ختم') + item('📅', 'تاريخ الإصدار: ' + dateStr) + '</div>';
}
function _invoiceFooterHTML(li) {
  const item = (icon, val, label) => val ? '<div style="display:flex;align-items:center;gap:6px;color:#fff;font-size:11px"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.14);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + icon + '</span><span>' + esc(val) + (label ? ' <span style="opacity:.75">' + label + '</span>' : '') + '</span></div>' : '';
  return '<div style="height:3px;background:linear-gradient(90deg,#C69A3A,#E1B85A,#C69A3A)"></div>' + '<div style="background:#123A66;padding:12px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' + item('📍', li.addr, '') + (li.wa || li.ph2 ? item('💬', li.wa || li.ph2, '') : '') + (li.ph1 ? item('📞', li.ph1, 'الحسابات') : '') + '</div>';
}
function _docFooterBarHTML(li) {
  const item = (icon, val, label) => val ? '<div style="display:flex;align-items:center;gap:7px;color:#fff;font-size:11px;font-weight:700"><span style="width:22px;height:22px;border-radius:50%;border:1.5px solid #E1B85A;color:#E1B85A;display:inline-flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0">' + icon + '</span><span>' + esc(val) + (label ? ' <span style="opacity:.7;font-weight:600">' + esc(label) + '</span>' : '') + '</span></div>' : '';
  return '<div style="height:3px;background:linear-gradient(90deg,#C69A3A,#E1B85A,#C69A3A)"></div>' + '<div style="background:#123A66;padding:12px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' + item('📞', li.ph1, 'الحسابات') + (li.wa || li.ph3 ? item('💬', li.wa || li.ph3, '') : '') + '</div>';
}
// صف واحد: أفاتار العميل + اسمه على جانب، وأيقونة تقويم + التاريخ على الجانب الآخر (لإشعار الفاتورة)
function _docClientDateRowHTML(clientName) {
  return '<div style="margin:16px 22px;border:1px solid #D9DEE7;border-radius:14px;overflow:hidden;display:flex;align-items:center;padding:14px 18px;justify-content:space-between">' + '<div style="display:flex;align-items:center;gap:10px"><div style="width:34px;height:34px;border-radius:50%;background:#123A66;color:#E1B85A;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">📅</div>' + '<span style="font-size:16px;font-weight:900;color:#123A66;white-space:nowrap">' + dateAr() + '</span></div>' + '<div style="width:1px;height:26px;background:#D9DEE7"></div>' + '<div style="display:flex;align-items:center;gap:10px"><div style="width:34px;height:34px;border-radius:50%;background:#F8FAFC;border:1px solid #D9DEE7;color:#123A66;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">👤</div>' + '<span style="font-size:16px;font-weight:900;color:#123A66">' + esc(clientName) + '</span></div>' + '</div>';
}
// صف بيانات "العميل"/"التاريخ" — نفس صندوق كشف الحساب الكريمي
function _docClientInfoBoxHTML(clientName, cl, dateBadge) {
  return '<div style="margin:16px 22px;border:1px solid #D9DEE7;border-radius:12px;overflow:hidden">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #D9DEE7">' + '<span style="font-size:11.5px;color:#999">العميل</span>' + '<div style="text-align:left"><div style="font-size:16px;font-weight:900;color:#123A66">' + esc(clientName) + '</div>' + (cl && cl.phone ? '<div style="font-size:11.5px;color:#666;margin-top:2px">📞 ' + _fmtPhoneDisplay(cl.phone) + '</div>' : '') + '</div></div>' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px">' + '<span style="font-size:11.5px;color:#999">التاريخ</span>' + '<div style="display:flex;align-items:center;gap:10px"><span style="font-size:14px;font-weight:800;color:#123A66">' + dateAr() + '</span>' + (dateBadge ? _docDateBadgeHTML() : '') + '</div></div>' + '</div>';
}
// تجميع صفوف حسب المنتج لعرض جدولي (صف واحد لكل منتج، بعكس _buildGroupedSection النصية)
function _docGroupedTableRows(rows) {
  const order = [],
    groups = {},
    names = {};
  rows.forEach(r => {
    const key = r.productId || r.product || '—';
    if (!groups[key]) {
      groups[key] = [];
      order.push(key);
    }
    groups[key].push(r);
    names[key] = r.product || names[key] || '—';
  });
  return order.map(key => {
    const list = groups[key];
    const qty = list.reduce((s, r) => s + (+r.qty || 0), 0);
    const total = list.reduce((s, r) => s + (+r.total || (+r.price || 0) * (+r.qty || 0)), 0);
    return {
      name: names[key],
      qty,
      price: qty ? total / qty : 0,
      total
    };
  });
}
// قائمة مصغّرة مجمّعة (نقطة ملوّنة + عنوان المجموعة + أسطر الحالات) — تُستخدم في عمود
// "البروفات" و"فاتورة مبيعات" بإشعار الفاتورة، بنفس منطق تلوين _GROUP_COLOR_CYCLE
const _DOC_DOT_COLORS = ['#2563eb', '#168A58', '#f59e0b', '#9333ea', '#B32626', '#0891b2', '#84cc16', '#ec4899'];
function _docGroupedListHTML(rows, withPrice, c) {
  if (!rows.length) return '<div style="padding:14px;text-align:center;color:#999;font-size:12px">لا توجد بيانات</div>';
  const order = [],
    groups = {},
    names = {};
  rows.forEach(r => {
    const key = r.productId || r.product || '—';
    if (!groups[key]) {
      groups[key] = [];
      order.push(key);
    }
    groups[key].push(r);
    names[key] = r.product || names[key] || '—';
  });
  order.forEach(key => groups[key].sort((a, b) => _caseNoSortVal(a.noteName) - _caseNoSortVal(b.noteName)));
  return order.map((key, idx) => {
    const list = groups[key];
    const color = _DOC_DOT_COLORS[idx % _DOC_DOT_COLORS.length];
    const itemsHtml = list.map(r => {
      const cn = _extractCaseNo(r.noteName) || '';
      const label = r.noteName && r.noteName.trim() ? r.noteName : r.product || '—';
      const unitPrice = r.price != null && r.price !== '' ? +r.price : r.qty ? +r.total / +r.qty : 0;
      return '<div style="border-bottom:1px solid #E6EAF1;padding:5px 0"><div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0;font-size:13.5px;line-height:1.55">' + '<span style="color:#1F2937;font-weight:700">' + (cn ? '<b style="color:#0B2A55;font-size:14px">' + esc(cn) + '</b> ' : '') + esc(cn ? label.replace(cn, '').replace(/^[\s/]+|[\s/]+$/g, '') || label : label) + '</span>' + '<span style="color:#111827;font-weight:800;white-space:nowrap">' + (withPrice ? (r.qty || 0) + ' × ' + fmt(unitPrice) + ' = ' + fmt(r.total || unitPrice * (r.qty || 0)) + ' ' + c : '× ' + (r.qty || 0)) + '</span>' + '</div>' + (r.teeth && r.teeth.length ? '<div style="font-size:11px;color:#7A5C12;padding:0 0 3px;font-weight:700">🦷 ' + esc(teethText(r.teeth, ' | ')) + '</div>' : '') + '</div>';
    }).join('');
    return '<div style="margin-bottom:12px">' + '<div style="display:flex;align-items:center;gap:7px;font-size:15.5px;font-weight:900;color:#0B2A55;margin-bottom:6px">' + '<span style="width:9px;height:9px;border-radius:50%;background:' + color + ';display:inline-block;flex-shrink:0"></span>' + esc(names[key]) + ' (' + list.length + ')</div>' + itemsHtml + '</div>';
  }).join('');
}

// ===== إشعار بروفة (الصورة تطابق تصميم "إشعار بروفة" المرجعي) =====
// u20261227-106 (تصحيح أحمد ٢٨/١٢ ٧:٠٩م): كارت البروفة = التصميم المعتمد بس:
// بني، «إشعار بروفة»، مفيش أي فلوس، صف لكل حالة (رقم الحالة + اسم المريض + العدد قبل النوع + صليب الأسنان).
// التصميم القديم (جدول أزرق بأسعار وإجمالي) اتشال من المسار ده نهائيًا.
// الكارت بيتولد من نفس دالة التصميم المعتمدة PLCard.renderNoticeCard — مفيش تصميم موازي.
function _proofCardPayload(clientName, selectedIds) {
  return _cardPayloadFor({
    type: 'proof',
    clientName: clientName,
    ids: Array.isArray(selectedIds) ? selectedIds.slice() : []
  });
}
function _proofCardHD(clientName, selectedIds, done) {
  var pl = null;
  try {
    pl = _proofCardPayload(clientName, selectedIds);
  } catch (e) {
    pl = null;
  }
  if (!pl || !pl.rows || !pl.rows.length) {
    toast('مفيش حالات بروفة للعميل ده', 'err');
    return;
  }
  _loadPLCard(function (err) {
    if (err || !window.PLCard || typeof PLCard.renderNoticeCard !== 'function') {
      toast('تعذّر تحميل تصميم الكارت', 'err');
      return;
    }
    PLCard.renderNoticeCard({
      type: 'proof',
      clientName: pl.clientName,
      rawName: false,
      date: pl.date,
      rows: pl.rows,
      phone: pl.phone,
      scale: _CARD_SCALE
    }).then(function (u) {
      var blob = _dataURLtoBlob(u);
      if (typeof done === 'function') {
        try {
          return done(blob);
        } catch (e) {}
      }
      _forceDownloadDocBlob(blob, 'بروفة-' + clientName);
    }).catch(function () {
      toast('تعذّر تجهيز الكارت', 'err');
    });
  });
}

// ===== إشعار فاتورة (تصميم "الفاتورة أولاً" رأسي — الدكتور يشوف فلوسه الأول ثم شغله المتبقي) =====
// رأس كحلي متدرّج + شريط عميل/تاريخ، بطاقة الفاتورة الحالية (بارزة، فوق الكل)،
// شريط إجمالي المديونية، فاصل "حالات ما زالت نشطة"، بطاقة البروفة (أخضر، قائمة
// كاملة بدون اختصار)، بطاقة قيد التنفيذ (ذهبي)، شريط شكر، وفوتر كحلي —
// دوال مخصّصة (بادئة _invNotif_) عشان منلمسش تصميم إشعار البروفة/كشف الحساب.
function _invNotif_headerHTML(li) {
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:22px;object-fit:contain">' : '<div style="font-size:16px;line-height:1">🦷</div>';
  return '<div style="background:linear-gradient(120deg,#0B2A55 0%,#123a72 60%,#0B2A55 100%);padding:14px 16px 13px;position:relative;overflow:hidden">' + '<div style="position:absolute;top:-30px;left:-20px;width:110px;height:110px;border-radius:50%;background:rgba(225,184,90,.10)"></div>' + '<div style="display:flex;align-items:center;justify-content:space-between;position:relative;z-index:1;gap:10px;flex-wrap:wrap">' + '<div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.10);border-radius:11px;padding:6px 12px">' + '<div style="width:24px;height:24px;border-radius:7px;background:linear-gradient(135deg,#E1B85A,#C69A3A);display:flex;align-items:center;justify-content:center;font-size:12px">📄</div>' + '<span style="color:#fff;font-weight:900;font-size:14px;white-space:nowrap">إشعار فاتورة</span>' + '</div>' + '<div style="display:flex;align-items:center;gap:7px">' + logo + '<div style="font-size:17px;font-weight:900;color:#fff;white-space:nowrap">' + esc(li.name || 'Perfect Lab') + '</div>' + '</div>' + '</div>' + '</div>';
}
function _invNotif_infoBarHTML(clientName) {
  return '<div style="display:flex;gap:8px;margin:11px 14px 0;flex-wrap:wrap">' + '<div style="flex:1;min-width:0;background:#F6F2E4;border-radius:12px;padding:8px 10px;display:flex;align-items:center;gap:7px">' + '<div style="width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#E1B85A,#C69A3A);display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;flex-shrink:0">👤</div>' + '<span style="font-size:12.5px;font-weight:900;color:#0B2A55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(clientName) + '</span>' + '</div>' + '<div style="background:#EEF3FB;border-radius:12px;padding:8px 12px;display:flex;align-items:center;gap:7px;flex-shrink:0">' + '<div style="width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#3B6FD6,#0B2A55);display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;flex-shrink:0">📅</div>' + '<span style="font-size:12px;font-weight:800;color:#0B2A55;white-space:nowrap">' + dateAr() + '</span>' + '</div>' + '</div>';
}
function _invNotif_sectionHeadHTML(bg, icon, label, count) {
  return '<div style="background:' + bg + ';color:#fff;padding:9px 14px;display:flex;align-items:center;justify-content:space-between">' + '<div style="display:flex;align-items:center;gap:7px"><span style="font-size:13px">' + icon + '</span><span style="font-size:12.5px;font-weight:900">' + label + '</span></div>' + '<span style="background:rgba(255,255,255,.22);border-radius:9px;padding:2px 9px;font-size:11px;font-weight:900">' + count + '</span>' + '</div>';
}
function _invNotif_footerHTML(li) {
  const item = (icon, label, sub) => label ? '<div style="display:flex;align-items:center;gap:7px">' + '<div style="width:24px;height:24px;border-radius:50%;border:1.5px solid #E1B85A;color:#E1B85A;display:flex;align-items:center;justify-content:center;font-size:10px;flex-shrink:0">' + icon + '</div>' + '<span style="color:#fff;font-size:10.5px;font-weight:700"><bdi style="direction:ltr;unicode-bidi:isolate">' + esc(label) + '</bdi>' + (sub ? '<div style="color:#B9C6DC;font-size:9px">' + esc(sub) + '</div>' : '') + '</span></div>' : '';
  return '<div style="margin-top:14px;background:linear-gradient(120deg,#0B2A55,#123a72)">' + '<div style="height:3px;background:linear-gradient(90deg,#C69A3A,#E1B85A,#C69A3A)"></div>' + '<div style="padding:12px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' + (li.addr ? item('📍', li.addr, '') : '') + (li.wa || li.ph2 ? item('💬', li.wa || li.ph2, '') : '') + (li.ph1 ? item('📞', li.ph1, 'الحسابات') : '') + '</div></div>';
}
function _invoiceNoticeDocHTML(clientName, cl, unpaid, clientPf, invoiceTotal, grandDebt, li, c) {
  const clientDf = (DB.get('dafter') || []).filter(r => _matchClientRecord(r, cl && cl.id, clientName));
  return '<div style="width:420px;background:#fefefc;font-family:Cairo,sans-serif;overflow:hidden;border-radius:20px;box-shadow:0 14px 44px rgba(11,42,85,.18),0 2px 10px rgba(0,0,0,.06)">' + _invNotif_headerHTML(li) + _invNotif_infoBarHTML(clientName)
  // ===== 1) الفاتورة أولاً — الأبرز في الكارت =====
  + '<div style="margin:14px 14px 0;border-radius:16px;overflow:hidden;box-shadow:0 6px 18px rgba(11,42,85,.16)">' + _invNotif_sectionHeadHTML('linear-gradient(120deg,#123a72,#0B2A55)', '🧾', 'فاتورة مبيعات اليوم', unpaid.length) + '<div style="background:#fff;padding:8px 12px 6px;font-size:13.5px">' + _docGroupedListHTML(unpaid, true, c) + '</div>' + '<div style="background:linear-gradient(135deg,#123a72,#0B2A55);text-align:center;padding:12px 14px">' + '<div style="font-size:12px;font-weight:800;color:#DCE6F7">قيمة الفاتورة الحالية</div>' + '<div style="font-size:31px;font-weight:900;color:#fff;margin-top:3px;letter-spacing:.5px"><bdi style="direction:ltr;unicode-bidi:isolate">' + fmt(invoiceTotal) + '</bdi> <span style="font-size:15px;font-weight:800;color:#F0CE7E">' + c + '</span></div>' + '</div></div>'
  // إجمالي المديونية
  + '<div style="margin:8px 14px 0;background:rgba(179,38,38,.06);border:1px solid rgba(179,38,38,.22);border-radius:11px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between">' + '<span style="font-size:12.5px;font-weight:900;color:#7A1414">📈 ' + _balWord(grandDebt) + '</span>' + '<span style="font-size:16px;font-weight:900;color:' + (grandDebt < -0.005 ? '#14532D' : '#7A1414') + '"><bdi style="direction:ltr;unicode-bidi:isolate">' + fmt(Math.abs(grandDebt)) + '</bdi> ' + c + '</span>' + '</div>'
  // ===== 2) فاصل =====
  + '<div style="margin:18px 14px 10px;display:flex;align-items:center;gap:8px">' + '<span style="flex:1;height:1px;background:linear-gradient(to left,transparent,#D9DEE7)"></span>' + '<span style="font-size:13.5px;font-weight:900;color:#334155;white-space:nowrap">📋 حالات ما زالت نشطة</span>' + '<span style="flex:1;height:1px;background:linear-gradient(to right,transparent,#D9DEE7)"></span>' + '</div>'
  // البروفة — قائمة كاملة
  + '<div style="margin:0 14px 10px;border-radius:14px;overflow:hidden;box-shadow:0 4px 14px rgba(15,110,80,.10)">' + _invNotif_sectionHeadHTML('linear-gradient(120deg,#0F9C6E,#0B7A56)', '🔬', 'البروفة', clientPf.length) + '<div style="background:#F4FBF8;padding:9px 11px;font-size:13.5px">' + _docGroupedListHTML(clientPf, false, c) + '</div>' + '</div>'
  // قيد التنفيذ
  + (clientDf.length ? '<div style="margin:0 14px 14px;border-radius:14px;overflow:hidden;box-shadow:0 4px 14px rgba(156,122,46,.10)">' + _invNotif_sectionHeadHTML('linear-gradient(120deg,#E1B85A,#C69A3A)', '📂', 'قيد التنفيذ في الدفتر', clientDf.length) + '<div style="background:#FBF3E1;padding:9px 11px;display:flex;flex-direction:column;gap:5px">' + clientDf.map(r => '<div style="background:#fff;border-radius:8px;padding:7px 9px;display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;color:#0B2A55"><span>' + esc(r.product || '—') + (r.teeth && r.teeth.length ? ' <span style="font-size:10.5px;color:#7A5C12;font-weight:700">🦷 ' + esc(teethText(r.teeth, ' | ')) + '</span>' : '') + ' <bdi style="direction:ltr;unicode-bidi:isolate">× ' + (r.qty || 0) + '</bdi></span><span style="color:#9C7A2E">' + esc(r.noteName || r.caseId || '—') + '</span></div>').join('') + '</div></div>' : '')
  // شكراً
  + '<div style="margin:0 14px 0;text-align:center;padding:9px;background:linear-gradient(120deg,#FBF3E1,#F6E4B8,#FBF3E1);border-radius:11px;border:1px solid #E1B85A;font-size:13.5px;font-weight:900;color:#7A5C12">✨ شكراً لثقتكم ✨</div>' + _invNotif_footerHTML(li) + '</div>';
}

// ===== كشف حساب إجمالي (الصورة تطابق تصميم "STATEMENT OF ACCOUNT" المرجعي) =====
function _docPeriodInfoBoxHTML(clientName, cl, fromStr, toStr) {
  return '<div style="margin:16px 22px;border:1px solid #D9DEE7;border-radius:12px;overflow:hidden">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #D9DEE7">' + '<span style="font-size:11.5px;color:#999">العميل</span>' + '<div style="display:flex;align-items:center;gap:8px"><div style="text-align:left"><div style="font-size:16px;font-weight:900;color:#0B2A55">' + esc(clientName) + '</div>' + (cl && cl.phone ? '<div style="font-size:11.5px;color:#666;margin-top:2px">📞 ' + _fmtPhoneDisplay(cl.phone) + '</div>' : '') + '</div>' + '<div style="width:32px;height:32px;border-radius:50%;background:#F8FAFC;border:1px solid #D9DEE7;color:#0B2A55;display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0">👤</div></div></div>' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px">' + '<span style="font-size:11.5px;color:#999">الفترة</span>' + '<div style="display:flex;align-items:center;gap:10px"><span style="font-size:13px;font-weight:800;color:#0B2A55">' + (fromStr || 'البداية') + '  —  ' + toStr + '</span>' + _docDateBadgeHTML() + '</div></div>' + '</div>';
}
function _statementRowHTML(label, amount, c, icon, color) {
  return '<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #D9DEE7">' + '<span style="font-size:12.5px;font-weight:700;color:#0B2A55">' + label + '</span>' + '<div style="display:flex;align-items:center;gap:10px">' + '<span style="font-size:15px;font-weight:900;color:' + color + '">' + fmt(amount) + ' ' + c + '</span>' + '<span style="width:26px;height:26px;border-radius:50%;background:' + color + ';color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px;flex-shrink:0">' + icon + '</span>' + '</div></div>';
}
function _statementDocHTML(clientName, cl, summary, li, c, fromStr, toStr) {
  const debt = summary.totalDebt;
  const isDebt = debt > 0;
  return '<div style="width:620px;background:#fff;font-family:Cairo,sans-serif;overflow:hidden;border-radius:12px;box-shadow:0 2px 14px rgba(13,27,62,.10)">' + '<div style="padding:20px 22px 14px;border-bottom:1px solid #D9DEE7;display:flex;justify-content:space-between;align-items:center">' + _docLogoBlockHTML(li) + '<div style="display:flex;align-items:center;gap:12px">' + _docTitleBlockHTML('STATEMENT OF ACCOUNT', 'كشف حساب') + _docSmallIconBadgeHTML('📄') + '</div>' + '</div>' + _docPeriodInfoBoxHTML(clientName, cl, fromStr, toStr) + '<div style="margin:0 22px 16px;border:1px solid #D9DEE7;border-radius:10px;overflow:hidden">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 16px;background:#0B2A55"><span style="font-size:11px;font-weight:800;color:#E1B85A">المبلغ (' + c + ')</span><span style="font-size:11px;font-weight:800;color:#fff">البيان</span></div>' + _statementRowHTML(summary.prevDebt < -0.005 ? 'رصيد سابق (عميل دائن للمعمل)' : 'مديونية سابقة', Math.abs(summary.prevDebt), c, '💳', summary.prevDebt < -0.005 ? '#168A58' : '#B32626') + _statementRowHTML('إجمالي فواتير الفترة', summary.withdrawn, c, '📄', '#0B2A55') + _statementRowHTML('إجمالي المدفوع', summary.paid, c, '💵', '#168A58') + '</div>' + '<div style="margin:0 22px 18px;text-align:center;padding:16px;background:' + (isDebt ? 'rgba(179,38,38,.06)' : 'rgba(22,138,88,.06)') + ';border:2px solid ' + (isDebt ? '#B32626' : '#168A58') + ';border-radius:12px">' + '<div style="font-size:12px;color:#666">' + _balWord(debt) + '</div>' + '<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-top:4px">' + '<span style="font-size:15px;color:' + (isDebt ? '#B32626' : '#168A58') + ';opacity:.55">۞</span>' + '<span style="font-size:24px;font-weight:900;color:' + (isDebt ? '#8C1D1D' : '#0F6B44') + '">' + fmt(Math.abs(debt)) + ' ' + c + '</span>' + '<span style="font-size:15px;color:' + (isDebt ? '#B32626' : '#168A58') + ';opacity:.55">۞</span>' + '</div></div>' + _statementFooterHTML(li) + '<div style="background:#0B2A55;padding:14px 22px;display:flex;justify-content:space-between;align-items:center">' + '<span style="color:#fff;font-size:12.5px;font-weight:800">شكراً لتعاملكم معنا ✨ نسعد بخدمتكم دائمًا</span>' + '<span style="font-size:18px;opacity:.6">📊</span>' + '</div>' + '</div>';
}
// زر "🖼️ صورة" لكشف الحساب الإجمالي — بنفس تصميم إشعار البروفة/الفاتورة بالظبط
function shareStatementImage(clientKey, from, to) {
  const {
    id: _cid,
    name: clientName
  } = _resolveClientKey(clientKey);
  const li = DB.get('labinfo') || {};
  const c = cur();
  const cl = (DB.get('clients') || []).find(x => x.id === _cid || x.name === clientName) || {};
  const summary = _clientAccountSummary(clientKey, from, to);
  const html = _statementDocHTML(clientName, cl, summary, li, c, from || '', to || today());
  _buildDocImageBlob(html, blob => _shareOrDownloadDocBlob(blob, 'كشف-حساب-' + clientName, {
    clientName: clientName,
    phone: ''
  }));
}
// زر "📥 HD" لكشف الحساب — نفس المنطق المطبّق على إشعار الفاتورة (راجع FIX #DOC-IMAGE-HD-DOWNLOAD)
function downloadStatementImageHD(clientKey, from, to) {
  const {
    id: _cid,
    name: clientName
  } = _resolveClientKey(clientKey);
  const li = DB.get('labinfo') || {};
  const c = cur();
  const cl = (DB.get('clients') || []).find(x => x.id === _cid || x.name === clientName) || {};
  const summary = _clientAccountSummary(clientKey, from, to);
  const html = _statementDocHTML(clientName, cl, summary, li, c, from || '', to || today());
  _buildDocImageBlob(html, blob => _forceDownloadDocBlob(blob, 'كشف-حساب-' + clientName), 5);
}

// عملية مشتركة: تصيير أي HTML مستند (بعرض ثابت) لصورة PNG — نفس أسلوب _buildMsgImageBlob
// لكن بدون خلفية بابل واتساب (خلفية بيضاء عادية، مناسبة للمستندات الرسمية)
function _buildDocImageBlob(html, cb, pixelRatio) {
  const pr = pixelRatio || 3;
  toast('⏳ جارِ إنشاء الصورة...', 'ok');
  _loadHtml2Canvas(function () {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,12,16,.88);z-index:99998;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700';
    overlay.textContent = '⏳ جارِ إنشاء الصورة...';
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;top:0;left:0;z-index:99997;background:#f0f2f7;padding:14px';
    holder.innerHTML = html;
    document.body.appendChild(holder);
    document.body.appendChild(overlay);
    // FIX #DOC-IMAGE-BLUR: 60ms مش كفاية دايمًا لخط Cairo يخلص تحميل، فكانت الصورة أحيانًا
    // بترسم بخط بديل (fallback) رفيع فيبان الخط باهت/مش واضح — ننتظر fonts.ready الحقيقي
    // مع سقف زمني بسيط لو الخط اتأخر لأي سبب. وبنرفع الدقة (pixelRatio) عشان الصورة متطلعش مشوشة.
    // FIX #DOC-IMAGE-HD-DOWNLOAD: pixelRatio بقى قابل للتخصيص — زرار "تحميل HD" بيبعت رقم
    // أعلى (5) عشان يعوّض ضغط واتساب للصور المرسلة كـ"صورة" (مش مستند)، من غير ما يأثر على
    // زرار المشاركة العادي اللي فاضل زي ما هو (pixelRatio:3).
    Promise.race([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise(function (res) {
      setTimeout(res, 400);
    })]).then(function () {
      setTimeout(function () {
        // FIX #CARD-4K: العرض النهائي 3840 بكسل دايماً (بغض النظر عن عرض المستند) + JPEG بجودة عالية
        var _w = Math.max(1, holder.offsetWidth || holder.getBoundingClientRect().width || 1);
        var _pr4k = _cardPixelRatio(_w, holder.offsetHeight || 1, _CARD_TARGET_W);
        window.htmlToImage.toBlob(holder, {
          pixelRatio: _pr4k,
          backgroundColor: '#f0f2f7',
          type: 'image/jpeg',
          quality: 0.95
        }).then(function (blob) {
          holder.remove();
          overlay.remove();
          if (!blob) {
            toast('❌ تعذّر إنشاء الصورة', 'err');
            return;
          }
          // FIX #CARD-4K-JPEG: تحويل لـJPEG جودة عالية (حجم معقول للواتساب) — PNG 4K كان بيطلع ١١ ميجا
          try {
            var _iu = URL.createObjectURL(blob);
            var _img = new Image();
            _img.onload = function () {
              try {
                var _cv = document.createElement('canvas');
                _cv.width = _img.naturalWidth;
                _cv.height = _img.naturalHeight;
                var _cx = _cv.getContext('2d');
                _cx.fillStyle = '#f0f2f7';
                _cx.fillRect(0, 0, _cv.width, _cv.height);
                _cx.drawImage(_img, 0, 0);
                _cv.toBlob(function (jb) {
                  URL.revokeObjectURL(_iu);
                  _freeCanvas(_cv);
                  cb(jb || blob);
                }, 'image/jpeg', _cardJpegQ());
              } catch (e) {
                URL.revokeObjectURL(_iu);
                cb(blob);
              }
            };
            _img.onerror = function () {
              URL.revokeObjectURL(_iu);
              cb(blob);
            };
            _img.src = _iu;
          } catch (e) {
            cb(blob);
          }
        }).catch(function (e) {
          if (holder.parentNode) holder.remove();
          if (overlay.parentNode) overlay.remove();
          toast('❌ حصل خطأ في إنشاء الصورة: ' + (e && e.message || 'غير معروف'), 'err');
        });
      }, 60);
    });
  });
}
// تحميل مباشر مضمون على الجهاز — بلا محاولة navigator.share. مستخدم لزرار "HD"
// عشان الملف يتحفظ بجودته الكاملة، والمستخدم يقدر يرفقه في واتساب كـ"مستند" يدويًا
// (المستندات مالهاش ضغط في واتساب، عكس الصور اللي بتتضغط تلقائيًا).
function _forceDownloadDocBlob(blob, fileNameBase) {
  // مفيش تنزيل خالص — نفس شاشة المعاينة والإرسال
  _cardPreview(blob, _cardFileName(''), {});
}
function _shareOrDownloadDocBlob(blob, fileNameBase, opts) {
  // مفيش تنزيل خالص — معاينة على الشاشة وزرار إرسال واحد
  _cardPreview(blob, _cardFileName(opts && opts.type || ''), opts || {});
}
// ═══════════════════════════════════════════════════════════════════
// 📤 كارت الإشعار — التصميم المعتمد (PLCard) + معاينة + إرسال PDF بجودة HD
// قراءة فقط: مفيش أي كتابة في الداتابيز ولا تعديل على أي سجل، ومفيش أي تنزيل.
// ═══════════════════════════════════════════════════════════════════
var _CARD_CAP = {
  invoice: 'إشعار فاتورة',
  proof: 'إشعار بروفا',
  fin: 'إشعار حركة مالية'
};
// FIX #MOBILE-CARD-MEM: على الموبايل أقصى عرض 2160 (4K كانت بتاكل ذاكرة وتعمل crash/ريستارت للموبايل)،
// والكمبيوتر يفضل 3840 (4K) زي ما أحمد طلب. + سقف لعدد بكسل الصورة الواحدة.
var _PLP_IS_MOBILE = function () {
  try {
    var t = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    return !!t && Math.min(window.innerWidth || 9999, window.innerHeight || 9999) <= 820;
  } catch (e) {
    return false;
  }
}();
var _CARD_TARGET_W = _PLP_IS_MOBILE ? 1200 : 3840; // FIX #MOBILE-CARD-MEM2: الموبايل 1200 (كان 2160 ولسه بيعمل ريستارت)
var _CARD_MAX_PX = _PLP_IS_MOBILE ? 4000000 : 45000000; // 4 ميجابكسل سقف على الموبايل
function _cardPixelRatio(baseW, baseH, desiredW) {
  var w = Math.max(1, baseW || 1),
    h = Math.max(1, baseH || 1);
  var pr = Math.max(1, (desiredW || _CARD_TARGET_W) / w);
  if (w * pr * h * pr > _CARD_MAX_PX) {
    pr = Math.sqrt(_CARD_MAX_PX / (w * h));
  }
  return Math.max(1, pr);
}
function _cardJpegQ() {
  return _PLP_IS_MOBILE ? 0.88 : 0.92;
}
function _freeCanvas(cv) {
  try {
    if (!cv) return;
    var cx = cv.getContext && cv.getContext('2d') || null;
    if (cx) {
      cx.clearRect(0, 0, cv.width || 0, cv.height || 0);
    }
    cv.width = 0;
    cv.height = 0;
  } catch (e) {}
}
var _CARD_SCALE = _CARD_TARGET_W / 1108; // FIX #CARD-4K + #MOBILE-CARD-MEM
function _cardFileName(typeKey, ext) {
  var d = new Date(),
    p = function (n) {
      return String(n).padStart(2, '0');
    };
  var t = {
    invoice: 'invoice',
    proof: 'proof',
    fin: 'fin'
  }[typeKey] || 'card';
  return 'perfectlab-card-' + t + '-' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + (ext || '.jpg');
}
function _cardToPng(blob) {
  return new Promise(function (res) {
    try {
      if (blob && blob.type === 'image/png') {
        res(blob);
        return;
      }
      var img = new Image(),
        u = URL.createObjectURL(blob);
      img.onload = function () {
        var cv = document.createElement('canvas');
        cv.width = img.width;
        cv.height = img.height;
        cv.getContext('2d').drawImage(img, 0, 0);
        URL.revokeObjectURL(u);
        cv.toBlob(function (b) {
          res(b || blob);
        }, 'image/png');
      };
      img.onerror = function () {
        URL.revokeObjectURL(u);
        res(blob);
      };
      img.src = u;
    } catch (e) {
      res(blob);
    }
  });
}
function _cardCopyImage(blob) {
  try {
    if (!navigator.clipboard || typeof window.ClipboardItem === 'undefined') return Promise.resolve(false);
    return _cardToPng(blob).then(function (png) {
      return navigator.clipboard.write([new ClipboardItem({
        'image/png': png
      })]).then(function () {
        return true;
      }).catch(function () {
        return false;
      });
    });
  } catch (e) {
    return Promise.resolve(false);
  }
}
function _cardKey(o) {
  return (o.type || '') + '|' + (o.clientName || '') + '|' + (o.ids || []).join(',') + '|' + (o.tr && o.tr.id || o.trId || '');
}
var _cardCache = null;
// اسم المريض: noteName شكله "رقم/شهر + اسم" أو "اسم + رقم/شهر" — بنشيل الرقم من أي مكان
function _cardPatientOf(r) {
  var raw = String(r && r.noteName || '').trim();
  if (!raw) return '—';
  var t = raw.replace(/[\d\u0660-\u0669]+\s*\/\s*[\d\u0660-\u0669]+/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/^[\s*\-_\/\\]+|[\s*\-_\/\\]+$/g, '');
  return t || raw;
}
// الأسنان في السيستم ["UR1","LL3"] — الموديول عايز {UR:'1 2',UL:'',LR:'',LL:''}
function _cardTeethQuads(t) {
  var out = {
    UR: '',
    UL: '',
    LR: '',
    LL: ''
  };
  try {
    var m = {
      UR: [],
      UL: [],
      LR: [],
      LL: []
    };
    _teethNorm(t).forEach(function (k) {
      m[k.slice(0, 2)].push(+k.slice(2));
    });
    ['UR', 'UL', 'LR', 'LL'].forEach(function (q) {
      out[q] = m[q].join(' ');
    });
  } catch (e) {}
  return out;
}
function _cardPayloadFor(opts) {
  var rr = _resolveClientKey(opts.clientName),
    cid = rr.id;
  var clients = DB.get('clients') || [];
  var cl = clients.find(function (x) {
    return x.id === cid;
  }) || clients.find(function (x) {
    return x.name === opts.clientName;
  }) || {};
  var hasSel = Array.isArray(opts.ids) && opts.ids.length > 0;
  var date = typeof dateAr === 'function' ? dateAr() : new Date().toLocaleDateString('ar-EG');
  var phone = cl.phone || cl.wa || opts.phone || '';
  if (opts.type === 'proof') {
    var pf = (DB.get('proof') || []).filter(function (x) {
      return _matchClientRecord(x, cid, opts.clientName);
    });
    var ready = hasSel ? pf.filter(function (x) {
      return opts.ids.indexOf(x.id) >= 0;
    }) : pf;
    return {
      type: 'proof',
      clientName: opts.clientName,
      phone: phone,
      date: date,
      rows: ready.map(function (x) {
        return {
          caseNo: _extractCaseNo(x.noteName) || String(x.caseId || '—'),
          patient: _cardPatientOf(x),
          product: x.product || '',
          qty: +x.qty || 1,
          teeth: _cardTeethQuads(x.teeth)
        };
      })
    };
  }
  if (opts.type === 'invoice') {
    var arc = (DB.get('archive') || []).filter(function (x) {
      return _matchClientRecord(x, cid, opts.clientName);
    });
    var rowsIn = hasSel ? arc.filter(function (x) {
      return opts.ids.indexOf(x.id) >= 0;
    }) : arc;
    // إجمالي الفاتورة = مجموع الحالات المعروضة
    var inv = rowsIn.reduce(function (s2, x) {
      return s2 + (+x.total || 0);
    }, 0);
    // إجمالي المستحق = رصيد العميل الكلي دلوقتي (شامل الحالات دي)
    var due = 0;
    try {
      due = _clientAccountSummary(opts.clientName).totalDebt;
    } catch (e) {}
    // ما قبل الفاتورة = الرصيد الكلي − قيمة الحالات دي (رصيده قبل ما تتضاف)
    var before = due - inv;
    return {
      type: 'invoice',
      clientName: opts.clientName,
      phone: phone,
      date: date,
      rows: rowsIn.map(function (x) {
        return {
          caseNo: _extractCaseNo(x.noteName) || String(x.caseId || '—'),
          patient: _cardPatientOf(x),
          product: x.product || '',
          qty: +x.qty || 1,
          price: +x.price || 0,
          total: +x.total || 0
        };
      }),
      totals: {
        before: before,
        invoice: inv,
        due: due
      }
    };
  }
  // التصميم القديم PLCard "financial/account" اتشال (٢٦ ديسمبر) — كارت الحركة المالية = _finNoticeDocHTML فقط
  return null;
}
function _dataURLtoBlob(u) {
  var p = String(u).split(','),
    m = p[0].match(/:(.*?);/),
    b = atob(p[1]),
    n = b.length,
    a = new Uint8Array(n);
  while (n--) a[n] = b.charCodeAt(n);
  return new Blob([a], {
    type: m ? m[1] : 'image/jpeg'
  });
}
// موديول التصميم المعتمد بيتحمّل عند أول استخدام فقط
function _loadPLCard(cb) {
  if (window.PLCard && typeof PLCard.renderNoticeCard === 'function') {
    cb(null);
    return;
  }
  if (window._plCardCbs) {
    window._plCardCbs.push(cb);
    return;
  }
  window._plCardCbs = [cb];
  /* u20270101-148: موديول الكارت مش حرج — إعادة محاولة بصمت (٣ محاولات) بدون شريط أحمر.
     لو فشل كله: console.warn بس، والكروت بترجع لوحدها عند أول استخدام بعد ما الشبكة ترجع. */
  var _tries = 0;
  function _attempt() {
    _tries++;
    var s = document.createElement('script');
    s.src = 'perfectlab-card.js' + (_tries > 1 ? '?r=' + _tries : '');
    s.async = true;
    s.setAttribute('data-plp-quiet', '1');
    s.onload = function () {
      var c = window._plCardCbs || [];
      window._plCardCbs = null;
      c.forEach(function (f) {
        f(null);
      });
    };
    s.onerror = function () {
      try {
        s.parentNode && s.parentNode.removeChild(s);
      } catch (e) {}
      if (_tries < 3) {
        setTimeout(_attempt, _tries === 1 ? 2000 : 5000);
        return;
      }
      var c = window._plCardCbs || [];
      window._plCardCbs = null;
      c.forEach(function (f) {
        f('fail');
      });
      try {
        console.warn('perfectlab-card.js: تعذّر التحميل بعد ٣ محاولات — الكروت هتشتغل لما الشبكة ترجع');
      } catch (e) {}
    };
    document.head.appendChild(s);
  }
  _attempt();
}
// PDF صفحة واحدة فيها صورة الكارت بالدقة الكاملة — المستندات واتساب مش بيضغطها زي الصور
function _cardPdfBytes(jpegU8, w, h) {
  var enc = new TextEncoder(),
    chunks = [],
    off = 0,
    xref = [];
  var push = function (u8) {
    chunks.push(u8);
    off += u8.length;
  };
  var pushS = function (t) {
    push(enc.encode(t));
  };
  var obj = function (n, body) {
    xref[n] = off;
    pushS(n + ' 0 obj\n' + body);
  };
  var pw = (w * 0.75).toFixed(2),
    ph = (h * 0.75).toFixed(2);
  pushS('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n');
  xref[4] = off;
  pushS('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpegU8.length + ' >>\nstream\n');
  push(jpegU8);
  pushS('\nendstream\nendobj\n');
  var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q\n';
  obj(5, '<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');
  var start = off;
  var x = 'xref\n0 6\n0000000000 65535 f \n';
  for (var i = 1; i <= 5; i++) {
    x += String(xref[i]).padStart(10, '0') + ' 00000 n \n';
  }
  pushS(x);
  pushS('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n');
  var total = 0;
  chunks.forEach(function (c) {
    total += c.length;
  });
  var out = new Uint8Array(total),
    q = 0;
  chunks.forEach(function (c) {
    out.set(c, q);
    q += c.length;
  });
  return out;
}
function _cardMakePdf(jpegBlob, cb) {
  var img = new Image(),
    u = URL.createObjectURL(jpegBlob);
  img.onload = function () {
    var w = img.width,
      h = img.height;
    URL.revokeObjectURL(u);
    jpegBlob.arrayBuffer().then(function (buf) {
      cb(null, new Blob([_cardPdfBytes(new Uint8Array(buf), w, h)], {
        type: 'application/pdf'
      }), w, h);
    }).catch(function (e) {
      cb(e);
    });
  };
  img.onerror = function () {
    URL.revokeObjectURL(u);
    cb(new Error('img-fail'));
  };
  img.src = u;
}
// بيجهّز الكارت (تصميم PLCard المعتمد + PDF) ويحفظه في الكاش — بدون أي تنزيل

// تسخين الموديول والخطوط قبل أي ضغطة — أول كارت يطلع بسرعة على الموبايل
var _cardWarmDone = false;
function _cardWarm() {
  if (_cardWarmDone) return;
  _cardWarmDone = true;
  _loadPLCard(function (err) {
    if (err || !window.PLCard) return;
    try {
      if (PLCard.ready) PLCard.ready().catch(function () {});
    } catch (e) {}
  });
}
function _cardPrepare(opts, cb) {
  var key = _cardKey(opts);
  if (_cardCache && _cardCache.key === key) {
    cb(null, _cardCache);
    return;
  }
  _loadPLCard(function (err) {
    if (err || !window.PLCard) {
      cb(err || new Error('no-module'));
      return;
    }
    var payload = null;
    try {
      payload = _cardPayloadFor(opts);
    } catch (e) {
      cb(e);
      return;
    }
    if (!payload) {
      cb(new Error('no-payload'));
      return;
    }
    PLCard.renderNoticeCard({
      type: payload.type,
      clientName: String(payload.clientName || '').trim() || 'بدون اسم',
      rawName: !String(payload.clientName || '').trim(),
      date: payload.date,
      moneyLabels: ['المديونية قبل الفاتورة', 'إجمالي الفاتورة', 'الإجمالي'],
      rows: payload.rows,
      totals: payload.totals,
      phone: payload.phone,
      scale: _CARD_SCALE
    }).then(function (u) {
      var blob = _dataURLtoBlob(u);
      // FIX #CARD-IMAGE-ONLY (٢٦ ديسمبر): مفيش PDF خالص — الكارت بيتبعت صورة دايماً،
      // وكمان التجهيز بقى أسرع (مفيش توليد PDF قبل المعاينة).
      _cardCache = {
        key: key,
        blob: blob,
        pdf: null,
        pw: 0,
        ph: 0,
        fileName: _cardFileName(opts.type),
        pdfName: '',
        phone: payload.phone || opts.phone || ''
      };
      cb(null, _cardCache);
    }).catch(function (e) {
      cb(e);
    });
  });
}
function _cardLoading(on) {
  var el = document.getElementById('_card_loading');
  if (!on) {
    if (el) el.remove();
    return;
  }
  if (el) return;
  el = document.createElement('div');
  el.id = '_card_loading';
  el.style.cssText = 'position:fixed;inset:0;background:rgba(10,12,16,.88);z-index:100001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;font-family:Cairo,sans-serif';
  el.innerHTML = '<div style="width:44px;height:44px;border:4px solid rgba(255,255,255,.15);border-top-color:#c9a84c;border-radius:50%;animation:_cspin 1s linear infinite"></div>' + '<div style="font-size:13px;font-weight:700">جارِ تجهيز الكارت…</div>' + '<style>@keyframes _cspin{to{transform:rotate(360deg)}}</style>';
  document.body.appendChild(el);
}
function sendNoticeCardWA(opts) {
  opts = opts || {};
  var key = _cardKey(opts);
  if (_cardCache && _cardCache.key === key) {
    _cardPreview(_cardCache.blob, _cardCache.fileName, {
      phone: _cardCache.phone,
      clientName: opts.clientName,
      type: opts.type,
      pdf: _cardCache.pdf,
      pdfName: _cardCache.pdfName,
      pw: _cardCache.pw,
      ph: _cardCache.ph,
      ids: opts.ids
    });
    return;
  }
  _cardLoading(true);
  _cardPrepare(opts, function (err, c) {
    _cardLoading(false);
    if (err || !c) {
      toast('❌ تعذّر تجهيز الكارت — تأكد من الإنترنت وحاول تاني', 'err');
      return;
    }
    _cardPreview(c.blob, c.fileName, {
      phone: c.phone,
      clientName: opts.clientName,
      type: opts.type,
      pdf: c.pdf,
      pdfName: c.pdfName,
      pw: c.pw,
      ph: c.ph,
      ids: opts.ids
    });
  });
}

// ===== u20261227-65: كارت واحد لكل (نوع + دكتور + يوم) + سؤال تأكيد + إقفال واعي بالحالات =====
var CARD_CHAT_ROOMS = ['بسمه', 'u_admin_room'];
var CARD_DELAY_MS = 15 * 60 * 1000,
  CARD_MAX_ROWS = 25;
var _cardFlushTimer = null;
function _chatRoomRef(room, path) {
  return _fbRTDB.ref('support/threads/' + room + '/' + path);
}
function _chatPruneRoom(room) {
  try {
    _fbRTDB.ref('support/threads/' + room + '/messages').once('value', function (s) {
      var v = s.val() || {};
      var keys = Object.keys(v);
      if (keys.length <= 200) return;
      // u20261231-115: نحذف الأقدم بالميعاد — الترتيب بالمفتاح كان بيمسح أحدث رسايل hex
      keys.sort(function (a, b) {
        return ((v[a] || {}).ts || 0) - ((v[b] || {}).ts || 0);
      });
      keys.slice(0, keys.length - 200).forEach(function (k) {
        try {
          _chatRoomRef(room, 'messages/' + k).remove().catch(function () {});
        } catch (e) {}
      });
    });
  } catch (e) {}
}
function _chatPost(room, msg) {
  try {
    _chatRoomRef(room, 'messages/' + msg.id).set(msg).catch(function () {});
    _fbRTDB.ref('support/index/' + room).set({
      name: msg.by || 'النظام',
      ts: msg.ts,
      from: 'admin',
      kind: msg.type,
      text: String(msg.text || 'كارت — ' + ((msg.cardMeta || {}).client || '')).slice(0, 60)
    }).catch(function () {});
    _chatPruneRoom(room);
  } catch (e) {}
}
function _chatCardImage(blob, cb) {
  try {
    var fr = new FileReader();
    fr.onload = function () {
      var d = String(fr.result || '');
      try {
        if (typeof compressImage === 'function') {
          compressImage(d, 760, 760, 0.72, function (u) {
            cb(u || d);
          });
          return;
        }
      } catch (e) {}
      cb(d);
    };
    fr.onerror = function () {
      cb(null);
    };
    fr.readAsDataURL(blob);
  } catch (e) {
    cb(null);
  }
}
function _chatPublishNow(blob, meta) {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    _chatCardImage(blob, function (u) {
      if (!u || u.length > 680000) return;
      var ts = Date.now();
      CARD_CHAT_ROOMS.forEach(function (room) {
        _chatPost(room, {
          id: 'c_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
          from: 'admin',
          by: 'النظام — كارت',
          type: 'image',
          media: u,
          ts: ts,
          readBy: {},
          cardMeta: meta || {}
        });
      });
    });
  } catch (e) {}
}
function _chatPublishTextNow(text, meta) {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    var t = String(text || '').trim();
    if (!t) return;
    var ts = Date.now();
    CARD_CHAT_ROOMS.forEach(function (room) {
      _chatPost(room, {
        id: 'c_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
        from: 'admin',
        by: 'النظام — كارت',
        type: 'text',
        text: t,
        ts: ts,
        readBy: {},
        cardMeta: meta || {}
      });
    });
  } catch (e) {}
}
function _chatShiftNotify() {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    var d = new Date();
    var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    _fbRTDB.ref('support/shiftnotif/' + key).once('value', function (s) {
      if (s.val()) return;
      try {
        _fbRTDB.ref('support/shiftnotif/' + key).set({
          at: Date.now()
        });
      } catch (e) {}
      var ts = Date.now();
      CARD_CHAT_ROOMS.forEach(function (room) {
        _chatPost(room, {
          id: 'c_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
          from: 'admin',
          by: 'النظام',
          type: 'text',
          text: 'الكروت هتتبعت بعد ربع ساعة من دلوقتي',
          ts: ts,
          readBy: {}
        });
      });
    });
  } catch (e) {}
}
function _cardQueueKey(type, client, day) {
  return String(type) + '__' + String(client || '').replace(/[.#$\[\]\/]/g, '_') + '__' + String(day);
}
function _cardQueueAdd(rows, meta) {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    if (!rows || !rows.length) return;
    var day = _notifDayKey(Date.now());
    var key = _cardQueueKey(meta.type, meta.client, day);
    _fbRTDB.ref('support/cardq/' + key).once('value', function (s) {
      var it = s.val() || {};
      var cur = it.rows || [];
      var seen = {};
      cur.forEach(function (r) {
        seen[String(r.caseNo)] = 1;
      });
      rows.forEach(function (r) {
        var c = String(r.caseNo);
        if (!seen[c]) {
          seen[c] = 1;
          cur.push(r);
        }
      });
      var upd = {
        type: meta.type,
        client: meta.client,
        day: day,
        rows: cur,
        dueAt: Date.now() + CARD_DELAY_MS,
        askedAt: 0,
        answer: null
      };
      if (meta.phone && !it.phone) upd.phone = meta.phone;
      _fbRTDB.ref('support/cardq/' + key).update(upd).catch(function () {});
    });
  } catch (e) {}
}
function _cardAskText(it) {
  if (String(it && it.type || '') === 'batch') return 'خلصتي شغل النهارده كله؟';
  return 'خلصتي شغل ' + String(it.client || '').trim() + ' النهارده؟';
}
function _chatPostAsk(key, it) {
  var ts = Date.now();
  CARD_CHAT_ROOMS.forEach(function (room) {
    _chatPost(room, {
      id: 'q_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
      from: 'admin',
      by: 'النظام',
      type: 'text',
      text: _cardAskText(it),
      ts: ts,
      readBy: {},
      ask: {
        key: key,
        type: it.type,
        client: it.client
      }
    });
  });
}
function _cardSendNow(key, it) {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    var rows = (it.rows || []).slice(0, CARD_MAX_ROWS);
    if (!rows.length) {
      _fbRTDB.ref('support/cardq/' + key).remove();
      return;
    }
    var inv = rows.reduce(function (a, r) {
      return a + (+r.total || 0);
    }, 0);
    var due = 0;
    try {
      due = _clientAccountSummary(it.client).totalDebt;
    } catch (e) {}
    // u20261227-79: نفس المعالجة لكارت الحالات — لو الرصيد قبل سالب الخانة تقول «مدفوع زيادة»
    var _bVal = due - inv,
      _dVal = due;
    var _bNegI = _bVal < -0.005,
      _dNegI = _dVal < -0.005;
    var payload = {
      type: it.type,
      clientName: it.client,
      phone: it.phone || '',
      date: typeof dateAr === 'function' ? dateAr() : '',
      rows: rows,
      totals: {
        before: _bVal,
        invoice: inv,
        due: _dVal
      }
    };
    _loadPLCard(function (err) {
      if (err || !window.PLCard) return;
      PLCard.renderNoticeCard({
        type: payload.type,
        clientName: payload.clientName,
        rawName: false,
        date: payload.date,
        rows: payload.rows,
        totals: payload.totals,
        phone: payload.phone,
        scale: _CARD_SCALE,
        moneyLabels: [_bNegI ? 'مدفوع زيادة قبل الفاتورة' : 'المديونية قبل الفاتورة', 'إجمالي الفاتورة', _dNegI ? 'مدفوع زيادة' : 'الإجمالي']
      }).then(function (u) {
        var blob = _dataURLtoBlob(u);
        _chatCardImage(blob, function (cu) {
          if (!cu || cu.length > 680000) return;
          var ts = Date.now();
          var caseNums = rows.map(function (r) {
            return String(r.caseNo || '');
          });
          CARD_CHAT_ROOMS.forEach(function (room) {
            _chatPost(room, {
              id: 'c_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
              from: 'admin',
              by: 'النظام — كارت',
              type: 'image',
              media: cu,
              ts: ts,
              readBy: {},
              cardMeta: {
                client: it.client,
                day: it.day,
                type: it.type,
                caseNums: caseNums
              }
            });
          });
          try {
            var _ak = _ackMap()[_ackKey('doc', it.day + '|' + it.client)] || {};
            var _prev = (_ak.caseIds || []).map(String);
            caseNums.forEach(function (c) {
              if (_prev.indexOf(String(c)) < 0) _prev.push(String(c));
            });
            _ackWrite('doc', it.day + '|' + it.client, {
              client: it.client,
              day: it.day,
              caseIds: _prev
            });
          } catch (e) {}
        });
        if ((it.rows || []).length > CARD_MAX_ROWS) {
          _fbRTDB.ref('support/cardq/' + key).update({
            rows: (it.rows || []).slice(CARD_MAX_ROWS),
            dueAt: Date.now() + CARD_DELAY_MS,
            askedAt: 0,
            answer: null
          }).catch(function () {});
        } else {
          _fbRTDB.ref('support/cardq/' + key).remove().catch(function () {});
        }
      }).catch(function () {});
    });
  } catch (e) {}
}
// u20261227-94: كروت الشات — رسم بس (من غير أي إرسال) + زرار مشاركة
function _chatPostCardBlob(blob, meta) {
  try {
    if (!blob) return;
    _chatCardImage(blob, function (cu) {
      if (!cu || cu.length > 680000) return;
      var ts = Date.now();
      CARD_CHAT_ROOMS.forEach(function (room) {
        _chatPost(room, {
          id: 'k_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
          from: 'admin',
          by: 'النظام — كارت',
          type: 'image',
          media: cu,
          ts: ts,
          readBy: {},
          cardMeta: meta || {}
        });
      });
    });
  } catch (e) {}
}
function _chatCardOnce(kind, key, fn) {
  try {
    var k = 'plp_chatcard_' + kind + '_' + key;
    if (localStorage.getItem(k) === '1') return;
    localStorage.setItem(k, '1');
    fn();
  } catch (e) {}
}
// كارت حركة الخزنة — في لحظتها بعد الإدخال (عميل أو مورد)
function _chatPostTreasuryCard(trId) {
  try {
    var tr = (DB.get('treasury') || []).filter(function (t) {
      return t && String(t.id) === String(trId);
    })[0];
    if (!tr) return;
    // كروت الخزنة للعميل أو المورد بس — الحركات الداخلية/التحويلات مش بتطلع كارت
    var _at = String(tr.accType || '');
    if (_at !== 'client' && _at !== 'supplier') return;
    var li = DB.get('labinfo') || {},
      st = DB.get('trSetup') || {},
      cur = st.cur || 'ج.م';
    var clients = DB.get('clients') || [];
    var cl = clients.filter(function (x) {
      return x && x.id === tr.clientId;
    })[0] || clients.filter(function (x) {
      return x && x.name === tr.accName;
    })[0] || {};
    // u20261227-100: نفس كارت «إشعار قبض/صرف» المعتمد اللي بيتبعت للدكاترة — بنفس دالة الرسم
    var ts0 = DB.get('trSetup') || {},
      c0 = ts0.cur || 'ج.م';
    var boxLabel = {
      cash: ts0.cash || 'كاش',
      net: ts0.net || 'شبكة',
      bank: ts0.bank || 'بنكي'
    };
    var isIn = tr.type === 'in';
    var amt = +tr.amount || 0;
    var after0 = 0;
    try {
      after0 = _clientAccountSummary(cl.id || tr.accName, '', tr.date || '').totalDebt;
    } catch (e) {}
    var before0 = isIn ? after0 + amt : after0 - amt;
    var recent0 = (DB.get('treasury') || []).filter(function (t) {
      return t && !t.isTransfer && !t.isReversal && _matchClientTreasury(t, cl.id || tr.accName, tr.accName);
    }).sort(function (a, b) {
      return (b.date || '').localeCompare(a.date || '') || (+b.num || 0) - (+a.num || 0);
    }).slice(0, 5);
    var rows0 = recent0.map(function (t) {
      var box = boxLabel[t.box] || t.box || 'كاش';
      return {
        caseNo: 'T-' + String(t.num || ''),
        patient: _finRowName(t),
        product: (t.type === 'in' ? 'قبض' : 'صرف') + ' · ' + box,
        qty: 1,
        price: +t.amount || 0,
        total: +t.amount || 0
      };
    });
    var _bNeg = before0 < -0.005,
      _aNeg = after0 < -0.005;
    var tiles0 = [{
      label: 'طريقة الدفع',
      value: boxLabel[tr.box] || tr.box || 'كاش'
    }, {
      label: _bNeg ? 'مدفوع زيادة' : 'المستحق قبل',
      value: fmt(Math.abs(before0)) + ' ' + c0
    }, {
      label: 'المدفوع',
      value: fmt(amt) + ' ' + c0
    }, {
      label: _aNeg ? 'مدفوع زيادة' : 'الباقي',
      value: fmt(Math.abs(after0)) + ' ' + c0
    }];
    var payload0 = {
      type: 'invoice',
      themeKey: 'fin',
      clientName: tr.accName || cl.name || '',
      date: tr.date || today(),
      rows: rows0,
      totals: {
        before: Math.abs(before0),
        invoice: amt,
        due: Math.abs(after0)
      },
      title: 'آخر ٥ حركات مالية',
      headChip: isIn ? 'إشعار قبض' : 'إشعار صرف',
      headIcon: 'coin',
      moneyLabels: [_bNeg ? 'مدفوع زيادة' : 'المستحق قبل', 'المدفوع', _aNeg ? 'مدفوع زيادة' : 'الباقي'],
      tiles: tiles0,
      rawName: true,
      scale: _CARD_SCALE
    };
    var day = String(tr.date || '').slice(0, 10) || _notifDayKey(Date.now());
    _chatCardOnce('tr', String(tr.id), function () {
      _loadPLCard(function (err) {
        if (err || !window.PLCard) return;
        PLCard.renderNoticeCard(payload0).then(function (u) {
          try {
            _chatPostCardBlob(_dataURLtoBlob(u), {
              client: tr.accName || '',
              day: day,
              type: 'tr'
            });
          } catch (e) {}
        }).catch(function () {});
      });
    });
  } catch (e) {}
}
// كروت الفنيين — بعد «خلصت» (لكل فني في اليوم)
function _chatPostTechCards(day) {
  try {
    var list = null;
    try {
      list = _notifTechBundles();
    } catch (e) {
      list = null;
    }
    if (!list || !list.length) return;
    list.forEach(function (b) {
      try {
        var nm = b.name || '';
        if (!nm) return;
        var _e0 = _techEmp(nm) || {};
        var mode = (+_e0.salary || 0) > 0 ? 'salary' : 'pct';
        _chatCardOnce('tech', nm + '|' + b.day, function () {
          var html = _techCardRefHTML(nm, b.day, mode);
          _buildDocImageBlob(html, function (blob) {
            _chatPostCardBlob(blob, {
              client: nm,
              day: b.day,
              type: 'tech'
            });
          });
        });
      } catch (e) {}
    });
  } catch (e) {}
}
function _chatFlush() {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    _fbRTDB.ref('support/cardq').once('value', function (qs) {
      var q = qs.val() || {};
      // u20261227-91: سؤال واحد بس في آخر الدفعة — مش سؤال بعد كل كارت
      var batch = q.__ask || {};
      var due = [],
        waiting = false;
      Object.keys(q).forEach(function (key) {
        if (key === '__ask') return;
        var it = q[key] || {};
        if (!it.rows || !it.rows.length) return;
        if (Date.now() < (+it.dueAt || 0)) {
          waiting = true;
          return;
        }
        due.push(key);
      });
      var ans = batch.answer || null;
      // u20261227-92: «خلصت» = نزّل كروت الدفعة كلها في الشات فورًا (من غير انتظار وقت كل كارت)
      if (ans && ans.act === 'send') {
        Object.keys(q).forEach(function (k) {
          if (k === '__ask') return;
          var it = q[k];
          if (it && it.rows && it.rows.length) _cardSendNow(k, it);
        });
        try {
          _chatPostTechCards(_notifDayKey(Date.now()));
        } catch (e) {}
        _fbRTDB.ref('support/cardq/__ask').remove().catch(function () {});
        return;
      }
      if (!due.length) return;
      if (waiting) return; // لسه فيه كارت مستني وقته — نسأل لما يخلصوا كلهم
      if (ans && ans.act === 'wait') {
        due.forEach(function (k) {
          _fbRTDB.ref('support/cardq/' + k).update({
            dueAt: Date.now() + CARD_DELAY_MS
          }).catch(function () {});
        });
        _fbRTDB.ref('support/cardq/__ask').remove().catch(function () {});
        return;
      }
      if (!batch.askedAt) {
        _chatPostAsk('__ask', {
          type: 'batch',
          client: ''
        });
        _fbRTDB.ref('support/cardq/__ask').update({
          askedAt: Date.now(),
          ts: Date.now()
        }).catch(function () {});
      }
    });
  } catch (e) {}
}
function _cardAnswer(key, act) {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    _fbRTDB.ref('support/cardq/' + key + '/answer').set({
      act: act,
      ts: Date.now()
    }).catch(function () {});
    setTimeout(function () {
      try {
        _chatFlush();
      } catch (e) {}
    }, 300);
  } catch (e) {}
}
try {
  if (!_cardFlushTimer) {
    _cardFlushTimer = setInterval(function () {
      try {
        _chatFlush();
      } catch (e) {}
    }, 30000);
    setTimeout(function () {
      try {
        _chatFlush();
      } catch (e) {}
    }, 4000);
  }
} catch (e) {}
// u20261227-92: أول نقل للبروفة أو للأرشيف في اليوم → رسالة في الشات فيها زرار «خلصت»
function _batchEnter(kind) {
  try {
    if (typeof _fbRTDB === 'undefined' || !_fbRTDB) return;
    if (kind !== 'proof' && kind !== 'archive') return;
    var day = _notifDayKey(Date.now());
    var flag = 'plp_batchask_' + day + '_' + kind;
    try {
      if (localStorage.getItem(flag) === '1') return;
    } catch (e) {}
    var label = kind === 'archive' ? 'الأرشيف' : 'البروفة';
    var txt = 'لاحظت دخول في ' + label + ' — منتظرك لما تخلصي نقل ' + label + '، اضغطي زرار خلصت، وأنا هبعتلك كل الكروت جاهزة هنا بمشاركة رقم العميل على طول على واتساب.';
    var ts = Date.now();
    CARD_CHAT_ROOMS.forEach(function (room) {
      _chatPost(room, {
        id: 'b_' + ts.toString(36) + Math.random().toString(36).slice(2, 5),
        from: 'admin',
        by: 'النظام',
        type: 'text',
        text: txt,
        ts: ts,
        readBy: {},
        ask: {
          key: '__ask',
          type: 'batch'
        }
      });
    });
    try {
      localStorage.setItem(flag, '1');
    } catch (e) {}
  } catch (e) {}
}
try {
  var _dbs0 = DB.set.bind(DB);
  DB.set = function (k, v) {
    var out = _dbs0(k, v);
    try {
      if (k === 'proof' || k === 'archive') setTimeout(function () {
        try {
          _batchEnter(k);
        } catch (e) {}
      }, 900);
    } catch (e) {}
    try {
      if (k === 'treasury') {
        setTimeout(function () {
          try {
            var now = Date.now();
            (_plpArr(DB.get('treasury')) || []).forEach(function (t) {
              if (!t || !t.id) return;
              if (now - (+t.createdAt || 0) > 20000) return;
              try {
                _chatPostTreasuryCard(t.id);
              } catch (e) {}
            });
          } catch (e) {}
        }, 1200);
      }
    } catch (e) {}
    return out;
  };
  var _lrw92 = _listRowWrite;
  _listRowWrite = function (key, list, delIds) {
    var out = _lrw92(key, list, delIds);
    try {
      if (key === 'proof' || key === 'archive') setTimeout(function () {
        try {
          _batchEnter(key);
        } catch (e) {}
      }, 900);
    } catch (e) {}
    return out;
  };
} catch (e) {}

// معاينة الكارت كصورة على الشاشة + زرار إرسال واحد — مفيش أي تنزيل
function _cardPreview(blob, fileName, opts) {
  var _ct = String(opts && opts.type || '');
  if (_ct === 'tech') {
    if (_sendIsBlankName(opts && opts.clientName)) return _sendNoTech();
  } else if (_ct === 'invoice' || _ct === 'proof' || _ct === 'fin') {
    if (_sendIsBlankName(opts && opts.clientName)) return _sendNoClient();
    var _phR = _sendFindPhone(opts && opts.clientName, opts && opts.ids, opts && opts.phone);
    if (!_firstValidPhone(_phR)) return _sendNoPhone();
    opts.phone = _phR;
  }
  opts = opts || {};
  // u20261227-63: نشر نسخة الكارت في شات بسمة وغرفة الإدارة (كارت الفني مش بينشر)
  try {
    var _ct63 = String(opts.type || '');
    if (_ct63 === 'invoice' || _ct63 === 'proof') {
      if (_ct63 === 'proof') _chatShiftNotify();
      var _pl65 = _cardPayloadFor({
        type: _ct63,
        clientName: opts.clientName,
        ids: opts.ids
      });
      if (_pl65 && _pl65.rows && _pl65.rows.length) _cardQueueAdd(_pl65.rows, {
        type: _ct63,
        client: opts.clientName || '',
        phone: opts.phone || ''
      });
    } else if (_ct63 === 'fin') {
      _chatPublishNow(blob, {
        client: opts.clientName || '',
        type: _ct63
      });
    }
  } catch (e) {}
  // FIX #NO-MODAL-WHEN-NO-SHARE (u20261226-42): لو المتصفح مش بيدعم مشاركة الملفات، منفتحش
  // معاينة خالص. بنحفظ الصورة ونفتح واتساب ورسالة قصيرة — بدل مودال بيتحبس ورا البوابة.
  var _imgName0 = fileName || _cardFileName(opts.type);
  var _sf0 = null;
  try {
    _sf0 = new File([blob], _imgName0, {
      type: blob && blob.type || 'image/jpeg'
    });
  } catch (e) {
    _sf0 = null;
  }
  var _ok0 = false;
  try {
    _ok0 = !!(_sf0 && navigator.canShare && navigator.canShare({
      files: [_sf0]
    }));
  } catch (e) {
    _ok0 = false;
  }
  if (!_ok0) {
    var _u0 = '';
    try {
      _u0 = URL.createObjectURL(blob);
    } catch (e) {}
    var _saved0 = false;
    var _mob0 = function () {
      try {
        return ('ontouchstart' in window || navigator.maxTouchPoints > 0) && Math.min(window.innerWidth || 9999, window.innerHeight || 9999) <= 820;
      } catch (e) {
        return false;
      }
    }();
    if (_mob0) {
      try {
        window.open(_u0, '_blank', 'noopener');
        _saved0 = true;
      } catch (e) {
        _saved0 = false;
      }
    }
    if (!_saved0) {
      try {
        var _a0 = document.createElement('a');
        _a0.href = _u0;
        _a0.download = _imgName0;
        _a0.rel = 'noopener';
        document.body.appendChild(_a0);
        _a0.click();
        _a0.remove();
        _saved0 = true;
      } catch (e) {}
    }
    var _n0 = '';
    try {
      _n0 = typeof _normalizePhone === 'function' ? _normalizePhone(opts.phone || '') : '';
    } catch (e) {}
    if (_n0) {
      try {
        window.open('https://wa.me/' + _n0, '_blank', 'noopener');
      } catch (e) {}
    }
    try {
      toast(_saved0 ? '📥 الصورة اتحفظت في المعرض — ارفعيها في واتساب' : '⚠️ المتصفح مش بيدعم إرسال الكارت — جرّبي من كروم', 'err');
    } catch (e) {}
    try {
      logWaNotif({
        phone: _noticeImgPhone(opts.phone || ''),
        client: opts.clientName || '',
        type: 'wa-card',
        page: getCurrentPageName(),
        text: '📥 كارت — الصورة اتحفظت (إرفاق يدوي) — ' + (opts.clientName || ''),
        caseIds: _caseNumsByIds(opts.ids || [])
      });
    } catch (e) {}
    setTimeout(function () {
      try {
        URL.revokeObjectURL(_u0);
      } catch (e) {}
    }, 60000);
    try {
      _notifFloatRefresh();
      _notifAutoReturn();
    } catch (e) {}
    return;
  }
  var old = document.getElementById('_card_prev');
  if (old) {
    try {
      URL.revokeObjectURL(old.dataset.url);
    } catch (e) {}
    old.remove();
  }
  var url = URL.createObjectURL(blob);
  var d = document.createElement('div');
  d.id = '_card_prev';
  d.dataset.url = url;
  d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.9);z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:12px;overflow:auto';
  var b = 'display:block;width:100%;padding:13px 14px;border:none;border-radius:11px;font-family:Cairo,sans-serif;font-size:14px;font-weight:800;cursor:pointer;text-align:center;margin-top:8px';
  d.innerHTML = '<div style="max-width:520px;width:100%;display:flex;flex-direction:column">' + '<div style="color:#c9a84c;font-family:Cairo,sans-serif;font-weight:900;font-size:13px;text-align:center;margin-bottom:8px">✅ الكارت جاهز' + (opts.pw ? ' — HD ' + opts.pw + '×' + opts.ph : '') + '</div>' + '<img id="_cp_img" src="' + url + '" alt="card" style="width:100%;border-radius:12px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.5)">' + '<button id="_cp_share" style="' + b + ';background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;font-size:15px">📤 إرسال</button>' + '<button id="_cp_close" style="' + b + ';background:transparent;color:#9aa3b2">إغلاق</button>' + '</div>';
  document.body.appendChild(d);
  // الملف بيتجهّز هنا مرة واحدة (مش جوه الضغطة) — عشان الـhandler يفضل متزامن ١٠٠٪
  // FIX #CARD-IMAGE-ONLY: الملف بيتجهّز هنا قبل أي ضغطة، وصورة بس — الكارت عمره ما يتبعت PDF
  var imgName = fileName || _cardFileName(opts.type);
  var shareFile = null;
  try {
    shareFile = new File([blob], imgName, {
      type: blob && blob.type || 'image/jpeg'
    });
  } catch (e) {
    shareFile = null;
  }
  var shareOk = false;
  try {
    shareOk = !!(shareFile && navigator.canShare && navigator.canShare({
      files: [shareFile]
    }));
  } catch (e) {
    shareOk = false;
  }
  // مفيش أي كابشن: الصورة لوحدها
  var close = function () {
    try {
      URL.revokeObjectURL(url);
    } catch (e) {}
    d.remove();
    try {
      _notifFloatRefresh();
      _notifAutoReturn();
    } catch (e) {}
  };
  // FIX #NOTIFLOG-CARD: تسجيل إرسال الكارت في سجل الإشعارات — كان بيتبعت بـnoLog
  // فمكانش بيتسجل خالص. التسجيل مرة واحدة لكل كارت، بنفس حقول باقي الإشعارات + رقم الحالة.
  var _cardLogged = false;
  var _cardCaseNums = _caseNumsByIds(opts.ids || []);
  var logCardOnce = function () {
    if (_cardLogged) return;
    _cardLogged = true;
    logWaNotif({
      phone: _noticeImgPhone(opts.phone || ''),
      client: opts.clientName || '',
      type: 'wa-card',
      page: getCurrentPageName(),
      text: '📷 كارت إشعار — ' + (opts.clientName || ''),
      caseIds: _cardCaseNums
    });
  };
  // FIX #CARD-MANUAL-LOG (u20261226-39): الإرفاق اليدوي مش "اتبعت" — بيتسجل بسجل مختلف عشان ما يخدعش
  var _cardManualLogged = false;
  var logCardManual = function () {
    if (_cardManualLogged) return;
    _cardManualLogged = true;
    logWaNotif({
      phone: _noticeImgPhone(opts.phone || ''),
      client: opts.clientName || '',
      type: 'wa-card',
      page: getCurrentPageName(),
      text: '📥 كارت — الصورة اتحفظت (إرفاق يدوي) — ' + (opts.clientName || ''),
      caseIds: _cardCaseNums
    });
  };
  // FIX #CARD-DESKTOP-DOWNLOAD: لو المتصفح مش بيدعم مشاركة الملفات → تنزيل الصورة نفسها
  // (مش PDF) + فتح واتساب على رقم العميل، مع رسالة واضحة إن الصورة اتحفظت
  var downloadCardImage = function () {
    try {
      var a = document.createElement('a');
      a.href = url;
      a.download = imgName;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return true;
    } catch (e) {
      return false;
    }
  };
  // FIX #CARD-FALLBACK-SYNC: التنزيل وفتح واتساب بيحصلوا جوه الضغطة نفسها (مش في setTimeout)
  // عشان المتصفح ميمنعش النافذة الجديدة، وعشان صفحة البرنامج متتغيّرش (مفيش whatsapp:// هنا)
  var waFallback = function (reason) {
    var phone = opts.phone || '';
    // FIX #MOBILE-NO-DOWNLOAD-DIALOG: على الموبايل مفيش حوار تنزيل — بنفتح الصورة في تاب، وواتساب في تاب تاني
    var _isMob = function () {
      try {
        return ('ontouchstart' in window || navigator.maxTouchPoints > 0) && Math.min(window.innerWidth || 9999, window.innerHeight || 9999) <= 820;
      } catch (e) {
        return false;
      }
    }();
    var saved = false;
    if (_isMob) {
      try {
        window.open(url, '_blank', 'noopener');
        saved = true;
      } catch (e) {
        saved = false;
      }
    }
    if (!saved) saved = downloadCardImage();
    var n = '';
    try {
      n = typeof _normalizePhone === 'function' ? _normalizePhone(phone) : '';
    } catch (e) {
      n = '';
    }
    if (n) {
      try {
        window.open('https://wa.me/' + n, '_blank', 'noopener');
      } catch (e) {}
    }
    // FIX #CARD-MANUAL (u20261226-39): المتصفح مش بيدعم مشاركة ملفات = الكارت ما اتبعتش فعلاً.
    // زمان كنا بنقفل المعاينة ونسجله "اتبعت" ونعلّم الحالة كإنها اتبعتت — فبسمة فاكراه وصل وهو ما وصلش.
    try {
      var _mh = document.getElementById('_cp_manual');
      if (!_mh) {
        _mh = document.createElement('div');
        _mh.id = '_cp_manual';
        _mh.style.cssText = 'margin-top:8px;background:#3b2f12;border:1px solid #c9a84c;border-radius:10px;padding:10px 12px;color:#fbbf24;font-family:Cairo,sans-serif;font-size:12.5px;font-weight:800;line-height:1.7;text-align:center';
        var _box = d.querySelector('#_cp_share');
        if (_box && _box.parentNode) _box.parentNode.insertBefore(_mh, _box);else d.appendChild(_mh);
      }
      _mh.textContent = '⚠️ الكارت ما اتبعتش أوتوماتيك على المتصفح ده — الصورة اتحفظت في معرض الصور. افتحي واتساب العميل وارفعيها من المعرض.';
      _mh.style.display = 'block';
    } catch (e) {}
    toast(saved ? '📥 الصورة اتحفظت في المعرض — ارفعيها في واتساب' : '⚠️ المتصفح مش بيدعم إرسال الكارت — جرّبي من كروم', 'err');
    logCardManual();
    if (reason) console.warn('card share fallback:', reason);
  };
  d.querySelector('#_cp_close').onclick = close;
  // متزامن بالكامل: مفيش await قبل navigator.share — صورة + كابشن قصير
  d.querySelector('#_cp_share').onclick = function () {
    if (_sendDupBlock(_cardDedupeKey(opts))) {
      return;
    }
    if (!shareOk) {
      waFallback('canShare=false');
      return;
    }
    try {
      var pr = navigator.share({
        files: [shareFile]
      });
      // بعد ما المشاركة تخلص: نقفل ونلغي الـblob فورًا — مفيش أي ملف بيفضل على الجهاز
      if (pr && pr.then) pr.then(function () {
        logCardOnce();
        close();
        try {
          if (window._pendingAck) {
            _ackWrite(window._pendingAck.kind, window._pendingAck.key, window._pendingAck.meta || {});
            window._pendingAck = null;
          }
        } catch (e) {}
        try {
          _notifAutoReturn();
        } catch (e) {}
      });
      if (pr && pr.catch) pr.catch(function (e) {
        if (e && e.name === 'AbortError') return;
        waFallback('share rejected: ' + (e && e.name || e));
      });
    } catch (e) {
      waFallback('share threw: ' + (e && e.name || e));
    }
  };
}
// من شريط الأدوات: يبني الكارت للحالات المعلّمة (عميل واحد في المرة)
function _cardSelRows(tableId, storeKey) {
  var ids = getSel(tableId);
  if (!ids.length) {
    toast('اختر حالة أولاً', 'err');
    return null;
  }
  var rows = (DB.get(storeKey) || []).filter(function (r) {
    return ids.indexOf(r.id) >= 0;
  });
  if (!rows.length) {
    toast('مفيش صفوف محددة', 'err');
    return null;
  }
  var names = {};
  rows.forEach(function (r) {
    names[r.client] = 1;
  });
  var list = Object.keys(names);
  if (list.length !== 1) {
    toast('اختر حالات عميل واحد في المرة', 'err');
    return null;
  }
  var name = list[0];
  var cl = (DB.get('clients') || []).find(function (c) {
    return c.name === name;
  }) || {};
  var phone = rows[0] && rows[0].phone || cl.phone || cl.wa || '';
  return {
    ids: ids,
    clientName: name,
    phone: phone
  };
}
function _cardSelQuiet(tableId, storeKey) {
  try {
    var ids = getSel(tableId);
    if (!ids.length) return null;
    var rows = (DB.get(storeKey) || []).filter(function (r) {
      return ids.indexOf(r.id) >= 0;
    });
    if (!rows.length) return null;
    var names = {};
    rows.forEach(function (r) {
      names[r.client] = 1;
    });
    var list = Object.keys(names);
    if (list.length !== 1) return null;
    return {
      ids: ids,
      clientName: list[0]
    };
  } catch (e) {
    return null;
  }
}
// نافذة اختيار: رسالة نصية أو كارت
function _notifChoice(title, onText, onCard) {
  var old = document.getElementById('_notif_choice');
  if (old) old.remove();
  var d = document.createElement('div');
  d.id = '_notif_choice';
  d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.62);z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px';
  var b = 'display:block;width:100%;margin-bottom:8px;padding:13px 14px;border:none;border-radius:10px;font-family:Cairo,sans-serif;font-size:14px;font-weight:800;cursor:pointer;text-align:right';
  d.innerHTML = '<div style="background:var(--bg3,#171a21);border:1px solid var(--border2,#2f343f);border-radius:14px;padding:16px;max-width:330px;width:100%;box-shadow:0 18px 50px rgba(0,0,0,.5)">' + '<div style="color:#c9a84c;font-weight:900;font-size:14px;margin-bottom:12px;font-family:Cairo,sans-serif">' + title + '</div>' + '<button id="_nc_text" style="' + b + ';background:linear-gradient(135deg,#25D366,#128C7E);color:#fff">💬 رسالة نصية</button>' + '<button id="_nc_card" style="' + b + ';background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff">📤 كارت</button>' + '<button id="_nc_cancel" style="' + b + ';margin-bottom:0;background:var(--bg4,#232733);color:var(--text,#e7e9ee);border:1px solid var(--border2,#2f343f)">إلغاء</button>' + '</div>';
  document.body.appendChild(d);
  var close = function () {
    d.remove();
  };
  d.querySelector('#_nc_text').onclick = function () {
    close();
    onText();
  };
  d.querySelector('#_nc_card').onclick = function () {
    close();
    onCard();
  };
  d.querySelector('#_nc_cancel').onclick = close;
  d.onclick = function (e) {
    if (e.target === d) close();
  };
}
// يبدأ تجهيز الكارت أول ما نافذة الاختيار تفتح — عشان يبقى جاهز قبل الضغط
function _cardPrewarm(tableId, storeKey, type) {
  var s2 = _cardSelQuiet(tableId, storeKey);
  if (!s2) return;
  _cardPrepare({
    type: type,
    clientName: s2.clientName,
    ids: s2.ids
  }, function () {});
}
function sendProofNotifChoice() {
  _notifChoice('إرسال إشعار البروفة', function () {
    sendProofNotif();
  }, function () {
    sendProofCardSel();
  });
  _cardPrewarm('proof-tb', 'proof', 'proof');
}
function sendArchiveNotifChoice() {
  _notifChoice('إرسال إشعار الفاتورة', function () {
    sendArcNotifOnly();
  }, function () {
    sendArchiveCardSel();
  });
  _cardPrewarm('archive-tb', 'archive', 'invoice');
}
function sendProofCardSel() {
  var s2 = _cardSelRows('proof-tb', 'proof');
  if (!s2) return;
  sendNoticeCardWA({
    type: 'proof',
    clientName: s2.clientName,
    ids: s2.ids,
    phone: s2.phone
  });
}
function sendArchiveCardSel() {
  var s2 = _cardSelRows('archive-tb', 'archive');
  if (!s2) return;
  sendNoticeCardWA({
    type: 'invoice',
    clientName: s2.clientName,
    ids: s2.ids,
    phone: s2.phone
  });
}
// زر "🖼️ صورة" لإشعار البروفة — بنفس تصميم كشف الحساب الرسمي بالظبط
// FIX #CARD1-DESIGN2: «كارت 1» للبروفة = كارت إشعار البروفة المعتمد (PLCard proof) بنفس الـpayload
function shareProofNoticeImage(clientName, selectedIds) {
  const {
    id: _cid
  } = _resolveClientKey(clientName);
  const cl = (DB.get('clients') || []).find(x => x.id === _cid || x.name === clientName) || {};
  logNoticeImageSend(clientName, _noticeImgClientPhone(clientName), 'wa-proof', 'البروفه', 'image', selectedIds);
  sendNoticeCardWA({
    type: 'proof',
    clientName: clientName,
    ids: Array.isArray(selectedIds) ? selectedIds.slice() : [],
    phone: cl.phone || cl.wa || ''
  });
}
// زر "📥 HD" لإشعار البروفة — نفس المنطق المطبّق على إشعار الفاتورة وكشف الحساب
function downloadProofNoticeImageHD(clientName, selectedIds) {
  // u20261227-106: نفس الكارت المعتمد اللي بيتبعت من «كارت 1» — مش صفحة تانية بتصميم مختلف
  logNoticeImageSend(clientName, _noticeImgClientPhone(clientName), 'wa-proof', 'البروفه', 'hd', selectedIds);
  _proofCardHD(clientName, selectedIds);
}
// زر "🖼️ صورة" لإشعار الفاتورة — عمودين (البروفات + فاتورة مبيعات) بنفس تصميم كشف الحساب
// FIX #CARD1-DESIGN2: «كارت 1» للفاتورة = كارت إشعار الفاتورة المعتمد (PLCard invoice) بنفس الـpayload
function shareInvoiceNoticeImage(clientName, selectedIds) {
  const {
    id: _cid
  } = _resolveClientKey(clientName);
  const cl = (DB.get('clients') || []).find(x => x.id === _cid || x.name === clientName) || {};
  logNoticeImageSend(clientName, _noticeImgClientPhone(clientName), 'wa-inv', 'الأرشيف', 'image', selectedIds);
  sendNoticeCardWA({
    type: 'invoice',
    clientName: clientName,
    ids: Array.isArray(selectedIds) ? selectedIds.slice() : [],
    phone: cl.phone || cl.wa || ''
  });
}
// زر "📥 HD" لإشعار الفاتورة — نفس التصميم بالظبط لكن بدقة أعلى (pixelRatio:5) وتحميل
// مباشر مضمون (بدون شاشة مشاركة)، عشان لما واتساب يضغط الصورة وقت الإرسال يفضل
// الوضوح أعلى من النسخة العادية. راجع FIX #DOC-IMAGE-HD-DOWNLOAD فوق في _buildDocImageBlob.
function downloadInvoiceNoticeImageHD(clientName, selectedIds) {
  const {
    id: _cid
  } = _resolveClientKey(clientName);
  logNoticeImageSend(clientName, _noticeImgClientPhone(clientName), 'wa-inv', 'الأرشيف', 'hd', selectedIds);
  const li = DB.get('labinfo') || {};
  const c = cur();
  const cl = (DB.get('clients') || []).find(x => x.id === _cid || x.name === clientName) || {};
  const arc = (DB.get('archive') || []).filter(r => _matchClientRecord(r, _cid, clientName));
  const hasSel = Array.isArray(selectedIds) && selectedIds.length > 0;
  const unpaid = hasSel ? arc.filter(r => selectedIds.includes(r.id)) : arc;
  const invoiceTotal = unpaid.reduce((s, r) => s + (+r.total || 0), 0);
  const grandDebt = _clientAccountSummary(clientName).totalDebt; // موجب = مدين | سالب = دائن
  const clientPf = (DB.get('proof') || []).filter(r => _matchClientRecord(r, _cid, clientName));
  const html = _invoiceNoticeDocHTML(clientName, cl, unpaid, clientPf, invoiceTotal, grandDebt, li, c);
  _buildDocImageBlob(html, blob => _forceDownloadDocBlob(blob, 'فاتورة-' + clientName), 5);
}

// ===== #FEAT-CLIENTCARD-REAL-PDF: تحميل PDF فعلي لكارت العميل التفصيلي =====
// بدل الاعتماد على شاشة طباعة المتصفح (اللي بتختلف واجهتها بين الكمبيوتر
// والموبايل، وزرار "حفظ كـ PDF" فيها جزء من واجهة المتصفح نفسها مش من الموقع)
// بنولّد ملف PDF حقيقي وننزّله بزرار واحد يشتغل بنفس الطريقة على الاثنين.
// نفس أسلوب html-to-image المضمون المستخدم فعلاً في تحميل صورة الكارت المختصر
// (شايف FIX #ARABIC-TEXT-OVERLAP فوق)، وده بيحل مشكلة "PDF فاضي" اللي واجهناها قبل
// كده مع html2pdf.js: كل صفحة من صفحات الكارت التفصيلي (نفس صفحات
// printClientCardPaged بالظبط) بتتصوّر لوحدها وهي ظاهرة فعليًا على الشاشة، وبعدين
// تتلزّق في PDF واحد متعدد الصفحات عن طريق jsPDF.
// ===== #FEAT-CLIENT-STATEMENT-PDF: كشف حساب عميل تفصيلي (تصميم مطابق للصورة المرجعية) =====
// نفس الهوية البصرية (كحلي #0d1b3e + ذهبي #c9a84c) — لكن مُعاد بناؤها كتصميم "موبايل أولاً"
// (عرض عمود واحد بدل عرض A4 عريض) عشان لما تتبعت للعميل كملف PDF تظهر واضحة ومقروءة على
// شاشة الموبايل مباشرة من غير أي زوم، مع تكبير أحجام الخطوط شوية عن التصميم الأصلي.
// #FEAT-STATEMENT-MOBILE-FRIENDLY
var PDF_MOBILE_W = 460; // عرض بطاقة الكشف بالبكسل — نفس عرض شاشة الموبايل تقريبًا
function _pdfIconTitleHTML(icon, titleAr, titleEn) {
  return '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">' + '<div style="width:58px;height:58px;border-radius:14px;background:#0B2A55;color:#E1B85A;display:flex;align-items:center;justify-content:center;font-size:27px;flex-shrink:0;border:2px solid #C69A3A">' + icon + '</div>' + '<div>' + '<div style="font-size:22px;font-weight:900;color:#0B2A55">' + titleAr + '</div>' + '<div style="font-size:10.5px;font-weight:800;color:#9a8a5a;letter-spacing:2px;text-transform:uppercase;margin-top:3px">' + titleEn + '</div>' + '</div></div>';
}
function _pdfContactBlockHTML(li) {
  const rows = [li.ph1 ? {
    v: li.ph1,
    icon: '📞'
  } : null, li.ph2 ? {
    v: li.ph2,
    icon: '💬'
  } : null].filter(Boolean);
  return '<div style="text-align:center">' + (rows.length ? '<div style="display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap">' + rows.map(function (r) {
    return '<div style="display:flex;align-items:center;gap:6px;font-size:14.5px;font-weight:800;color:#0B2A55">' + '<span>' + r.icon + '</span><span>' + esc(r.v) + '</span></div>';
  }).join('') + '</div>' : '') + '<div style="display:inline-block;margin-top:6px">' + '<div style="font-size:11.5px;font-weight:800;color:#9C7A2E">التنسيق والاستفسار</div>' + '<div style="height:2px;width:100%;background:linear-gradient(90deg,#C69A3A,#E1B85A);border-radius:2px;margin-top:4px"></div>' + '</div></div>';
}
function _pdfMobileLogoRowHTML(li) {
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:42px;object-fit:contain">' : '<div style="font-size:28px">🦷</div>';
  return '<div style="display:flex;align-items:center;justify-content:center;gap:10px">' + logo + '<div style="font-size:20px;font-weight:900;color:#0B2A55;font-family:Georgia,\'Times New Roman\',serif">' + esc(li.name || 'Perfect Lab') + '</div>' + '</div>';
}
function _pdfCardHeaderHTML(li, titleAr, titleEn, icon) {
  return '<div style="text-align:center;padding:22px 18px 16px">' + _pdfIconTitleHTML(icon, titleAr, titleEn) + '<div style="margin-top:12px">' + _pdfMobileLogoRowHTML(li) + '</div>' + '<div style="margin-top:9px">' + _pdfContactBlockHTML(li) + '</div>' + '</div>';
}
function _pdfClientPeriodBoxHTML(clientName, cl, fromStr, toStr) {
  return '<div style="margin:0 16px 16px;border:1px solid #D9DEE7;border-radius:14px;overflow:hidden">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #D9DEE7">' + '<div style="width:38px;height:38px;border-radius:50%;background:#0B2A55;color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">👤</div>' + '<div style="text-align:left;flex:1;padding:0 12px;min-width:0"><div style="font-size:18px;font-weight:900;color:#0B2A55">' + esc(clientName) + '</div>' + (cl && cl.phone ? '<div style="font-size:13px;color:#666;margin-top:2px">📞 ' + _fmtPhoneDisplay(cl.phone) + '</div>' : '') + '</div>' + '<span style="font-size:12px;color:#999;flex-shrink:0">العميل</span>' + '</div>' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 16px">' + '<div style="width:38px;height:38px;border-radius:50%;background:#FBF3E1;color:#9C7A2E;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">📅</div>' + '<div style="flex:1;text-align:center;font-size:14px;font-weight:800;color:#0B2A55">' + (toStr || today()) + '&nbsp; ← &nbsp;' + (fromStr || 'البداية') + '</div>' + '<span style="font-size:12px;color:#999;flex-shrink:0">الفترة</span>' + '</div></div>';
}
function _pdfStatCardHTML(label, value, c, icon, color) {
  return '<div style="width:calc(50% - 6px);background:#fff;border:1px solid #D9DEE7;border-radius:12px;padding:11px 12px;display:flex;align-items:center;gap:9px;box-shadow:0 1px 4px rgba(13,27,62,.06)">' + '<div style="width:36px;height:36px;border-radius:50%;background:' + color + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">' + icon + '</div>' + '<div style="min-width:0"><div style="font-size:11px;color:#888;white-space:nowrap">' + label + '</div>' + '<div style="font-size:16px;font-weight:900;color:' + color + ';white-space:nowrap">' + fmt(value) + ' ' + c + '</div></div>' + '</div>';
}
function _pdfStatRowHTML(res, c) {
  return '<div style="display:flex;gap:12px;margin:0 16px 18px;flex-wrap:wrap">' + _pdfStatCardHTML(res.prevDebt < -0.005 ? 'عميل دائن للمعمل (سابق)' : 'مديونية سابقة', Math.abs(res.prevDebt), c, '👛', res.prevDebt < -0.005 ? '#168A58' : '#B32626') + _pdfStatCardHTML('إجمالي المصروف', res.withdrawn, c, '📈', '#0B2A55') + _pdfStatCardHTML('إجمالي المدفوع', res.paid, c, '👛', '#168A58') + _pdfStatCardHTML(_balWord(res.totalDebt), Math.abs(res.totalDebt), c, '📅', res.totalDebt > 0 ? '#B32626' : '#168A58') + '</div>';
}
// بطاقة موبايل لكل فاتورة — بديل عمود الجدول العريض (7 أعمدة) اللي كان بيتضغط ويبقى صعب القراءة على شاشة صغيرة
function _pdfMobileInvoiceCardHTML(r, c) {
  const price = r.price != null ? r.price : r.qty ? r.total / r.qty : 0;
  const dateStr = r.archivedAt ? _localDay(r.archivedAt) : r.date || '—';
  return '<div style="border:1px solid #D9DEE7;border-radius:10px;padding:11px 13px;margin-bottom:9px;background:#fff">' + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px">' + '<span style="font-size:14px;font-weight:900;color:#0B2A55">' + esc(r.invId || '#' + r.caseId || '—') + '</span>' + '<span style="font-size:16px;font-weight:900;color:#0B2A55;white-space:nowrap">' + fmt(r.total) + ' ' + c + '</span>' + '</div>' + '<div style="font-size:13.5px;color:#333;font-weight:700;margin-bottom:4px">' + esc(r.noteName || r.caseId || '—') + '</div>' + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' + '<span style="font-size:12.5px;color:#666">' + esc(r.product || '—') + ' × ' + (r.qty || 0) + ' (' + fmt(price) + ' ' + c + ')</span>' + '<span style="font-size:12px;color:#999;white-space:nowrap">' + dateStr + '</span>' + '</div></div>';
}
// بطاقة موبايل لكل دفعة — بديل جدول الدفعات
function _pdfMobilePaymentCardHTML(t, c) {
  return '<div style="border:1px solid #EADFC3;background:#FBF9F3;border-radius:10px;padding:11px 13px;margin-bottom:9px">' + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px">' + '<span style="font-size:14px;font-weight:900;color:#9C7A2E">T-' + t.num + '</span>' + '<span style="font-size:16px;font-weight:900;color:#168A58;white-space:nowrap">' + fmt(t.amount) + ' ' + c + '</span>' + '</div>' + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' + '<span style="font-size:12.5px;color:#666">' + esc(t.box || 'cash') + '</span>' + '<span style="font-size:12px;color:#999;white-space:nowrap">' + (t.date || '—') + '</span>' + '</div>' + (t.notes ? '<div style="font-size:12px;color:#999;margin-top:5px">' + esc(t.notes) + '</div>' : '') + '</div>';
}
function _pdfFooterBarHTML(li) {
  const dateStr = new Date().toLocaleDateString('en-GB').split('/').join('/');
  const phones = [li.ph1, li.ph2].filter(Boolean).join('  |  ');
  return '<div style="height:3px;background:linear-gradient(90deg,#C69A3A,#E1B85A,#C69A3A)"></div>' + '<div style="background:#0B2A55;padding:14px 18px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">' + '<div style="display:flex;align-items:center;gap:6px;color:#fff;font-size:11.5px"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">🛡️</span>مصدر إلكترونيًا — لا يحتاج توقيع أو ختم</div>' + (phones ? '<div style="display:flex;align-items:center;gap:6px;color:#fff;font-size:11.5px"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">📞</span>' + esc(phones) + '</div>' : '') + '<div style="display:flex;align-items:center;gap:6px;color:#E1B85A;font-size:11.5px;font-weight:800"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">📅</span>تاريخ الإصدار: ' + dateStr + '</div>' + '</div>';
}
// المُجمِّع الرئيسي — يبني كل صفحات الـPDF التفصيلي، بنفس تقسيم الصفحات المستخدم أصلاً
// في printClientCardPaged (periodArc/periodTrs) لكن بقالب بصري مختلف تمامًا.
function _clientStatementPdfPagesHTML(clientKey, from, to) {
  const {
    id: clientId,
    name: clientName
  } = _resolveClientKey(clientKey);
  const c = cur();
  const li = DB.get('labinfo') || {};
  const cl = (DB.get('clients') || []).find(function (x) {
    return x.id === clientId;
  }) || {};
  const res = _clientAccountSummary(clientKey, from, to);
  const pageSize = 8; // اتقللت من 10 إلى 8 عشان بطاقات الموبايل أطول من صفوف الجدول القديمة
  const rows = res.periodArc;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  let pages = '';
  for (let pg = 0; pg < totalPages; pg++) {
    const pageRows = rows.slice(pg * pageSize, (pg + 1) * pageSize);
    const isLast = pg === totalPages - 1;
    const rowsHTML = pageRows.map(function (r) {
      return _pdfMobileInvoiceCardHTML(r, c);
    }).join('');
    const cumTotal = rows.slice(0, (pg + 1) * pageSize).reduce(function (s, r) {
      return s + +r.total;
    }, 0);
    const trs = isLast ? res.periodTrs.slice().sort(function (a, b) {
      return (a.date || '').localeCompare(b.date || '');
    }) : [];
    pages += '<div class="pp" style="page-break-after:' + (isLast ? 'auto' : 'always') + '">' + '<div style="height:6px;background:linear-gradient(90deg,#0B2A55,#C69A3A 50%,#0B2A55)"></div>' + _pdfCardHeaderHTML(li, 'كشف حساب عميل', 'STATEMENT OF ACCOUNT', '📄') + _pdfClientPeriodBoxHTML(clientName, cl, from, to) + _pdfStatRowHTML(res, c) + '<div style="margin:0 16px 9px;font-size:14px;font-weight:800;color:#0B2A55;display:flex;align-items:center;gap:6px">📋 تفاصيل المصروفات (' + rows.length + ' فاتورة) — الصفحة ' + (pg + 1) + ' من ' + totalPages + '</div>' + '<div style="margin:0 16px 14px">' + (rowsHTML || '<div style="padding:16px;text-align:center;color:#999;font-size:13px;border:1px solid #D9DEE7;border-radius:10px">لا توجد مصروفات في هذه الفترة</div>') + '</div>' + '<div style="margin:0 16px 20px;background:#0B2A55;border-radius:10px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px">' + '<span style="color:#E1B85A;font-size:13px;font-weight:800">' + (isLast ? 'الإجمالي العام للمصروفات:' : 'إجمالي تراكمي حتى الصفحة ' + (pg + 1) + ':') + '</span>' + '<span style="color:#fff;font-size:16px;font-weight:900;white-space:nowrap">' + fmt(isLast ? res.withdrawn : cumTotal) + ' ' + c + '</span>' + '</div>' + (isLast && trs.length ? '<div style="margin:0 16px 9px;font-size:14px;font-weight:800;color:#0B2A55;display:flex;align-items:center;gap:6px">💰 الدفعات السابقة (' + trs.length + ')</div>' + '<div style="margin:0 16px 20px">' + trs.map(function (t) {
      return _pdfMobilePaymentCardHTML(t, c);
    }).join('') + '</div>' : '') + _pdfFooterBarHTML(li) + '</div>';
  }
  return {
    pages: pages,
    clientName: clientName
  };
}
// ===== #FEAT-STATEMENT-A4: كشف حساب عميل — عرض A4 حقيقي (210mm) مطابق للموك أب المرجعي =====
// نفس الهوية اللونية (كحلي #0B2A55 + ذهبي #C69A3A) بقالب "جدول عريض" بديل لتصميم بطاقات
// الموبايل القديم — بتحل محله في نفس زرار "📄 تحميل PDF تفصيلي" الموجود في كارت العميل.
// دوال جديدة بادئة _stmtA4_ عشان منلمسش أي تصميم تاني موجود في النظام.
const STMT_A4_ROWS_FIRST = 10;
const STMT_A4_ROWS_NEXT = 14;
function _stmtA4_statCardHTML(label, value, c, icon, color) {
  return '<div style="flex:1;min-width:130px;background:#fff;border:1px solid #D9DEE7;border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 1px 4px rgba(13,27,62,.06)">' + '<div style="width:36px;height:36px;border-radius:50%;background:' + color + ';color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">' + icon + '</div>' + '<div style="min-width:0"><div style="font-size:10.5px;color:#888;white-space:nowrap">' + label + '</div>' + '<div style="font-size:15px;font-weight:900;color:' + color + ';white-space:nowrap">' + fmt(value) + ' ' + c + '</div></div></div>';
}
function _stmtA4_headerFullHTML(li) {
  const logo = li.logo ? '<img src="' + li.logo + '" style="height:52px;object-fit:contain">' : '<div style="width:58px;height:58px;border-radius:14px;background:#0B2A55;color:#E1B85A;display:flex;align-items:center;justify-content:center;font-size:27px;flex-shrink:0;border:2px solid #C69A3A">📄</div>';
  const rows = [li.ph1 ? {
    v: li.ph1,
    icon: '📞',
    label: 'الحسابات'
  } : null, li.wa || li.ph2 ? {
    v: li.wa || li.ph2,
    icon: '💬',
    label: 'الإدارة'
  } : null].filter(Boolean);
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:22px 30px 18px">' + '<div style="display:flex;align-items:center;gap:14px;flex-shrink:0">' + logo + '<div style="text-align:right;white-space:nowrap">' + '<div style="font-size:10.5px;font-weight:800;color:#9a8a5a;letter-spacing:2.2px;text-transform:uppercase">STATEMENT OF ACCOUNT</div>' + '<div style="font-size:21px;font-weight:900;color:#0B2A55;margin-top:3px">كشف حساب عميل</div>' + '<div style="height:3px;width:58px;background:linear-gradient(90deg,#C69A3A,#E1B85A);border-radius:2px;margin-top:7px"></div>' + '</div></div>' + '<div style="text-align:center;flex:1;min-width:220px">' + '<div style="font-size:23px;font-weight:900;color:#0B2A55;font-family:Georgia,\'Times New Roman\',serif;margin-bottom:7px">' + esc(li.name || 'Perfect Lab') + '</div>' + (rows.length ? '<div style="display:flex;align-items:center;justify-content:center;gap:22px">' + rows.map(r => '<div style="display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:800;color:#0B2A55"><span>' + r.icon + '</span><span>' + esc(r.v) + ' ' + r.label + '</span></div>').join('') + '</div>' : '') + '<div style="display:inline-block;margin-top:7px"><div style="font-size:11px;font-weight:800;color:#9C7A2E">التنسيق والاستفسار</div>' + '<div style="height:2px;width:100%;background:linear-gradient(90deg,#C69A3A,#E1B85A);border-radius:2px;margin-top:4px"></div></div>' + '</div></div>';
}
function _stmtA4_headerSimpleHTML(li, clientName, pg, totalPages) {
  return '<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 30px;border-bottom:1px solid #D9DEE7">' + '<div style="display:flex;align-items:center;gap:12px">' + '<div style="width:36px;height:36px;border-radius:10px;background:#0B2A55;color:#E1B85A;display:flex;align-items:center;justify-content:center;font-size:16px;border:2px solid #C69A3A">📄</div>' + '<span style="font-size:15px;font-weight:900;color:#0B2A55">كشف حساب عميل — ' + esc(clientName) + '</span></div>' + '<span style="font-size:12.5px;font-weight:800;color:#9C7A2E">الصفحة ' + pg + ' من ' + totalPages + '</span></div>';
}
function _stmtA4_clientPeriodBoxHTML(clientName, cl, fromStr, toStr) {
  return '<div style="margin:0 30px 18px;border:1px solid #D9DEE7;border-radius:14px;overflow:hidden">' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #D9DEE7">' + '<div style="width:36px;height:36px;border-radius:50%;background:#0B2A55;color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">👤</div>' + '<div style="text-align:left;flex:1;padding:0 16px"><div style="font-size:17px;font-weight:900;color:#0B2A55">' + esc(clientName) + '</div>' + (cl && cl.phone ? '<div style="font-size:12px;color:#666;margin-top:2px">📞 ' + _fmtPhoneDisplay(cl.phone) + '</div>' : '') + '</div>' + '<span style="font-size:11.5px;color:#999">العميل</span></div>' + '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 20px">' + '<div style="width:36px;height:36px;border-radius:50%;background:#FBF3E1;color:#9C7A2E;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">📅</div>' + '<div style="flex:1;text-align:center;font-size:13.5px;font-weight:800;color:#0B2A55">' + (toStr || today()) + ' &nbsp;←&nbsp; ' + (fromStr || 'البداية') + '</div>' + '<span style="font-size:11.5px;color:#999">الفترة</span></div></div>';
}
function _stmtA4_tableHTML(rows, c) {
  const th = t => '<th style="padding:10px 12px;text-align:right;font-size:11.5px;color:#fff;font-weight:900">' + t + '</th>';
  const cols = [th('رقم الفاتورة'), th('اسم المريض'), th('النوع'), '<th style="padding:10px 12px;text-align:center;font-size:11.5px;color:#fff;font-weight:900">العدد</th>', '<th style="padding:10px 12px;text-align:center;font-size:11.5px;color:#fff;font-weight:900">السعر</th>', th('الإجمالي'), th('التاريخ')].join('');
  const body = rows.length ? rows.map((r, i) => {
    const price = r.price != null && r.price !== '' ? +r.price : r.qty ? +r.total / +r.qty : 0;
    const dateStr = r.archivedAt ? _localDay(r.archivedAt) : r.date || '—';
    const bg = i % 2 ? 'background:#f8f9fb' : '';
    return '<tr style="' + bg + '">' + '<td style="padding:9px 12px;font-size:11.5px;font-weight:800;color:#0B2A55">' + esc(r.invId || '#' + r.caseId || '—') + '</td>' + '<td style="padding:9px 12px;font-size:11.5px;color:#333">' + esc(r.noteName || '—') + '</td>' + '<td style="padding:9px 12px;font-size:11.5px;color:#333">' + esc(r.product || '—') + '</td>' + '<td style="padding:9px 12px;font-size:11.5px;text-align:center;color:#333">' + (r.qty || 0) + '</td>' + '<td style="padding:9px 12px;font-size:11.5px;text-align:center;color:#333">' + fmt(price) + ' ' + c + '</td>' + '<td style="padding:9px 12px;font-size:12px;font-weight:800;color:#0B2A55">' + fmt(r.total) + ' ' + c + '</td>' + '<td style="padding:9px 12px;font-size:11px;color:#666">' + dateStr + '</td></tr>';
  }).join('') : '<tr><td colspan="7" style="padding:16px;text-align:center;color:#999;font-size:12px">لا توجد فواتير في هذه الفترة</td></tr>';
  return '<div style="margin:0 30px 16px;border-radius:12px;overflow:hidden;border:1px solid #D9DEE7">' + '<table style="width:100%;border-collapse:collapse"><thead><tr style="background:#0B2A55">' + cols + '</tr></thead><tbody>' + body + '</tbody></table></div>';
}
function _stmtA4_totalBarHTML(label, value, c) {
  return '<div style="margin:0 30px 22px;background:#0B2A55;border-radius:10px;padding:12px 20px;display:flex;justify-content:space-between;align-items:center">' + '<span style="color:#E1B85A;font-size:13px;font-weight:800">' + label + '</span>' + '<span style="color:#fff;font-size:16px;font-weight:900">' + fmt(value) + ' ' + c + '</span></div>';
}
function _stmtA4_footerFullHTML(li) {
  const dateStr = new Date().toLocaleDateString('en-GB').split('/').join('/');
  const phones = [li.ph1, li.wa || li.ph2].filter(Boolean).join(' | ');
  return '<div style="height:3px;background:linear-gradient(90deg,#C69A3A,#E1B85A,#C69A3A)"></div>' + '<div style="background:#0B2A55;padding:13px 30px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' + (phones ? '<div style="display:flex;align-items:center;gap:6px;color:#fff;font-size:11px"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">📞</span>' + esc(phones) + '</div>' : '<span></span>') + '<div style="display:flex;align-items:center;gap:6px;color:#E1B85A;font-size:11px;font-weight:800"><span style="width:20px;height:20px;border-radius:50%;background:rgba(255,255,255,.12);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">📅</span>تاريخ الإصدار: ' + dateStr + '</div>' + '</div>';
}
function _stmtA4_footerSimpleHTML(li, pg, totalPages) {
  return '<div style="height:3px;background:linear-gradient(90deg,#C69A3A,#E1B85A,#C69A3A)"></div>' + '<div style="background:#0B2A55;padding:9px 30px;text-align:center">' + '<span style="color:#E1B85A;font-size:11px;font-weight:700">كشف حساب عميل — ' + esc(li.name || 'Perfect Lab') + ' &nbsp;|&nbsp; الصفحة ' + pg + ' من ' + totalPages + '</span></div>';
}
// المُجمِّع الرئيسي — نفس بيانات _clientAccountSummary لكن بقالب "عرض A4" بدل بطاقات الموبايل.
// كل صفحة بكلاس "pp" (زي القديم بالظبط) عشان تفضل متوافقة مع محرك تصوير الصفحات
// الموجود بالفعل في downloadClientCardDetailedPDF من غير أي تعديل في منطق الالتقاط.
function _clientStatementA4PagesHTML(clientKey, from, to) {
  const {
    id: clientId,
    name: clientName
  } = _resolveClientKey(clientKey);
  const c = cur();
  const li = DB.get('labinfo') || {};
  const cl = (DB.get('clients') || []).find(x => x.id === clientId) || {};
  const res = _clientAccountSummary(clientKey, from, to);
  const rows = res.periodArc;
  const grandTotal = res.withdrawn;
  let pages = '',
    start = 0,
    pg = 0;
  const totalPages = rows.length <= STMT_A4_ROWS_FIRST ? 1 : 1 + Math.ceil((rows.length - STMT_A4_ROWS_FIRST) / STMT_A4_ROWS_NEXT);
  while (pg < totalPages) {
    const size = pg === 0 ? STMT_A4_ROWS_FIRST : STMT_A4_ROWS_NEXT;
    const pageRows = rows.slice(start, start + size);
    start += size;
    const isFirst = pg === 0,
      isLast = pg === totalPages - 1;
    const cumTotal = rows.slice(0, start > rows.length ? rows.length : start).reduce((s, r) => s + +r.total, 0);
    pages += '<div class="pp" style="width:210mm;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 12px 40px rgba(11,42,85,.20);border:1.4px solid #C69A3A;page-break-after:' + (isLast ? 'auto' : 'always') + '">' + '<div style="height:7px;background:linear-gradient(90deg,#0B2A55,#C69A3A 50%,#0B2A55)"></div>' + (isFirst ? _stmtA4_headerFullHTML(li) : _stmtA4_headerSimpleHTML(li, clientName, pg + 1, totalPages)) + (isFirst ? _stmtA4_clientPeriodBoxHTML(clientName, cl, from, to) : '') + (isFirst ? '<div style="display:flex;gap:12px;margin:0 30px 22px;flex-wrap:wrap">' + _stmtA4_statCardHTML(res.prevDebt < -0.005 ? 'عميل دائن للمعمل (سابق)' : 'مديونية سابقة', Math.abs(res.prevDebt), c, '🧾', res.prevDebt < -0.005 ? '#168A58' : '#B32626') + _stmtA4_statCardHTML('إجمالي الفواتير', res.withdrawn, c, '📈', '#0B2A55') + _stmtA4_statCardHTML('إجمالي المدفوع', res.paid, c, '💵', '#168A58') + _stmtA4_statCardHTML(_balWord(res.totalDebt), Math.abs(res.totalDebt), c, '📅', res.totalDebt > 0 ? '#B32626' : '#168A58') + '</div>' : '<div style="margin:18px 30px 10px;font-size:13.5px;font-weight:800;color:#0B2A55;display:flex;align-items:center;gap:6px">📋 تفاصيل الفواتير — تابع</div>') + (isFirst ? '<div style="margin:0 30px 10px;font-size:13.5px;font-weight:800;color:#0B2A55;display:flex;align-items:center;gap:6px">📋 تفاصيل الفواتير (' + rows.length + ' فاتورة) — الصفحة ' + (pg + 1) + ' من ' + totalPages + '</div>' : '') + _stmtA4_tableHTML(pageRows, c) + _stmtA4_totalBarHTML(isFirst ? 'الإجمالي العام للفواتير:' : 'إجمالي تراكمي حتى هذه الصفحة:', isFirst && isLast ? grandTotal : cumTotal, c) + (isFirst ? _stmtA4_footerFullHTML(li) : _stmtA4_footerSimpleHTML(li, pg + 1, totalPages)) + '</div>';
    pg++;
  }
  return {
    pages: pages,
    clientName: clientName
  };
}
function _loadJsPDF(cb) {
  if (window.jspdf && window.jspdf.jsPDF) {
    cb();
    return;
  }
  if (window._jspdfCbs) {
    window._jspdfCbs.push(cb);
    return;
  }
  window._jspdfCbs = [cb];
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  s.onload = function () {
    const cbs = window._jspdfCbs || [];
    window._jspdfCbs = null;
    cbs.forEach(function (f) {
      f();
    });
  };
  s.onerror = function () {
    window._jspdfCbs = null;
    toast('❌ تعذّر تحميل مكتبة PDF — تأكد من الاتصال بالإنترنت', 'err');
  };
  document.head.appendChild(s);
}
function downloadClientCardDetailedPDF() {
  var _document$getElementB26, _document$getElementB27, _document$getElementB28;
  const clientKey = ((_document$getElementB26 = document.getElementById('cc-client')) === null || _document$getElementB26 === void 0 ? void 0 : _document$getElementB26.value) || '';
  if (!clientKey) {
    toast('اختر عميلاً أولاً', 'err');
    return;
  }
  const from = ((_document$getElementB27 = document.getElementById('cc-from')) === null || _document$getElementB27 === void 0 ? void 0 : _document$getElementB27.value) || '';
  const to = ((_document$getElementB28 = document.getElementById('cc-to')) === null || _document$getElementB28 === void 0 ? void 0 : _document$getElementB28.value) || today();
  const data = _clientStatementA4PagesHTML(clientKey, from, to); // {pages,clientName} — تصميم كشف الحساب A4 الجديد (بدل بطاقات الموبايل القديمة)
  if (!data || !data.pages) {
    toast('❌ تعذّر تجهيز بيانات الكارت', 'err');
    return;
  }
  const btn = document.getElementById('cc-pdf-btn');
  const btnOldTxt = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ جاري التجهيز...';
  }
  toast('⏳ جارِ إنشاء ملف PDF... (حسب عدد الصفحات)', 'ok');
  _loadHtml2Canvas(function () {
    _loadJsPDF(function () {
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(10,12,16,.88);z-index:99998;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700;text-align:center;padding:20px';
      overlay.textContent = '⏳ جارِ إنشاء ملف PDF...';
      const holder = document.createElement('div');
      holder.id = 'cc-pdf-holder'; // u20270101-140: عشان نقدر نعرف إن التصدير لسه شغال
      holder.style.cssText = 'position:fixed;top:0;left:0;z-index:99997;width:100%';
      // #FEAT-STATEMENT-A4: عرض بطاقة الكشف بقى عرض A4 حقيقي (210mm) بدل عرض الموبايل الثابت
      holder.innerHTML = '<style>.cc-pdf-wrap *{margin:0;padding:0;box-sizing:border-box;font-family:"Cairo",sans-serif}.cc-pdf-wrap .pp{margin:0 auto 24px;overflow:hidden}</style>' + '<div class="cc-pdf-wrap" style="background:#e8edf5;padding:20px">' + data.pages + '</div>';
      // FIX #STATEMENT-PDF-MOBILE-CLIP: الصفحة كلها فيها overflow-x:hidden على html/body
      // (عشان تمنع سكرول جانبي في الاستخدام العادي) — والمتصفحات بتطبّق الـ overflow ده
      // على الـ viewport نفسه، فأي عنصر position:fixed أعرض من الشاشة (زي كارت الكشف
      // بعرض A4 الحقيقي 210mm) بيتقص فعليًا على حدود الشاشة، مش بس بصريًا — وده اللي كان
      // بيطلع صورة/PDF مقصوصة على الموبايل (أعمدة الجدول ناقصة). بنشيل القص مؤقتًا وقت
      // التصوير بس ونرجّعه زي ما كان فورًا بعد كل صفحة.
      const _ovHtml = document.documentElement.style.overflowX;
      const _ovBody = document.body.style.overflowX;
      document.documentElement.style.overflowX = 'visible';
      document.body.style.overflowX = 'visible';
      // FIX #STATEMENT-PDF-MOBILE-OFFSCREEN: مش كفاية إننا نشيل الـ overflow-x:hidden —
      // عرض الصفحة الحقيقي (210mm ≈ 794px) أوسع بكتير من عرض شاشة الموبايل (اللي بيتحدد
      // من meta name="viewport"، عادة ~360-430px). لما .pp بعرض 794px بيتوسّط (margin:0
      // auto) جوه حاوية عرضها = عرض الشاشة بس، بيطلع نص الصفحة تقريبًا برّه حدود الشاشة
      // يمين وشمال — ومكتبة html-to-image بترسم بالاعتماد على الـ layout viewport الفعلي،
      // فأي جزء برّه حدوده بيطلع مقصوص/فاضي في الصورة الناتجة حتى لو مفيش overflow:hidden
      // بيقصه بصريًا. الحل: نوسّع الـ layout viewport مؤقتًا عن طريق meta[name=viewport]
      // لعرض يغطي الصفحة بالكامل، فتبقى الصفحة كلها "جوه الشاشة" فعليًا وقت الالتقاط،
      // ونرجّع الـ meta تاني زي ما كانت فور الانتهاء.
      const _metaVp = document.querySelector('meta[name="viewport"]');
      const _vpOld = _metaVp ? _metaVp.getAttribute('content') : null;
      const _STMT_A4_CAPTURE_W = 900; // 794px (210mm) + هامش أمان
      if (_metaVp) _metaVp.setAttribute('content', 'width=' + _STMT_A4_CAPTURE_W + ',initial-scale=1');
      /* u20270101-140: شبكة أمان — لو التصدير فشل (jsPDF مش محمّل مثلًا) الدالة finish مش بتتنادى،
         والـ meta بيفضل على width=900 فالصفحة كلها بتترسم مصغّرة لحد ما المستخدم يعمل refresh.
         المراقب ده بيرجّع الـ meta أول ما يختفي الهولدر (يعني التصدير خلص أو فشل). */
      try{
        if (window.__plpVpWatch) clearInterval(window.__plpVpWatch);
        window.__plpVpWatch = setInterval(function(){
          try{
            var mv = document.querySelector('meta[name="viewport"]');
            if(!mv){ clearInterval(window.__plpVpWatch); window.__plpVpWatch=null; return; }
            var c = mv.getAttribute('content')||'';
            if(c.indexOf('width=900')===-1){ clearInterval(window.__plpVpWatch); window.__plpVpWatch=null; return; }
            if(!document.getElementById('cc-pdf-holder')){
              if(_vpOld!==null) mv.setAttribute('content', _vpOld);
              clearInterval(window.__plpVpWatch); window.__plpVpWatch=null;
            }
          }catch(_){}
        }, 2000);
      }catch(_){}

      document.body.appendChild(holder);
      document.body.appendChild(overlay);
      const finish = function () {
        if (holder.parentNode) holder.remove();
        if (overlay.parentNode) overlay.remove();
        document.documentElement.style.overflowX = _ovHtml;
        document.body.style.overflowX = _ovBody;
        if (_metaVp && _vpOld !== null) _metaVp.setAttribute('content', _vpOld);
        try{ if (window.__plpVpWatch){ clearInterval(window.__plpVpWatch); window.__plpVpWatch=null; } }catch(_){}
        if (btn) {
          btn.disabled = false;
          btn.textContent = btnOldTxt || '📄 تحميل PDF تفصيلي';
        }
      };
      setTimeout(function () {
        const pageEls = holder.querySelectorAll('.pp');
        if (!pageEls.length) {
          finish();
          toast('❌ لا توجد بيانات لعرضها في PDF', 'err');
          return;
        }
        const {
          jsPDF
        } = window.jspdf;
        let pdf = null; // بيتبنى أول مرة بعد ما نعرف أبعاد أول صفحة فعليًا (بدل حجم A4 الثابت)
        let idx = 0;
        function renderNext() {
          if (idx >= pageEls.length) {
            const fileName = 'كارت-تفصيلي-' + data.clientName.replace(/[^ء-ي0-9a-zA-Z]/g, '_') + '-' + today() + '.pdf';
            pdf.save(fileName);
            finish();
            toast('✅ اتحفظ ملف PDF التفصيلي في مجلد التنزيلات بجهازك', 'ok');
            return;
          }
          overlay.textContent = '⏳ جارِ إنشاء ملف PDF... (صفحة ' + (idx + 1) + ' من ' + pageEls.length + ')';
          // width/height صريحة (مش الافتراضي) — طبقة أمان إضافية عشان نضمن إن الالتقاط
          // ياخد أبعاد الصفحة الحقيقية (scrollWidth/scrollHeight) مهما كان عرض الشاشة.
          window.htmlToImage.toCanvas(pageEls[idx], {
            pixelRatio: 2,
            backgroundColor: '#ffffff',
            width: pageEls[idx].scrollWidth,
            height: pageEls[idx].scrollHeight
          }).then(function (canvas) {
            const imgData = canvas.toDataURL('image/jpeg', _cardJpegQ());
            // كل صفحة بتاخد بالظبط مقاس بطاقة الموبايل (px) بدل ما تتحط جوه صفحة A4 عريضة
            // وتسيح فيها الخط — كده لما تتفتح على الموبايل بتملا الشاشة والخط يبان كبير وواضح.
            const pageWpx = canvas.width / 2,
              pageHpx = canvas.height / 2;
            if (!pdf) {
              pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [pageWpx, pageHpx]
              });
            } else {
              pdf.addPage([pageWpx, pageHpx], 'portrait');
            }
            pdf.addImage(imgData, 'JPEG', 0, 0, pageWpx, pageHpx);
            idx++;
            renderNext();
          }).catch(function (e) {
            finish();
            toast('❌ حصل خطأ أثناء إنشاء PDF: ' + (e && e.message || 'غير معروف'), 'err');
          });
        }
        renderNext();
      }, 160); // FIX #STATEMENT-PDF-MOBILE-OFFSCREEN: وقت إضافي بسيط عشان الـ reflow بعد توسيع الـ viewport يخلص قبل ما نبدأ الالتقاط
    });
  });
}
function sendSupCardWA() {
  var _document$getElementB29, _document$getElementB30, _document$getElementB31;
  const supId = ((_document$getElementB29 = document.getElementById('sc-sup')) === null || _document$getElementB29 === void 0 ? void 0 : _document$getElementB29.value) || '';
  if (!supId) {
    toast('اختر مورداً أولاً', 'err');
    return;
  }
  const from = ((_document$getElementB30 = document.getElementById('sc-from')) === null || _document$getElementB30 === void 0 ? void 0 : _document$getElementB30.value) || '';
  const to = ((_document$getElementB31 = document.getElementById('sc-to')) === null || _document$getElementB31 === void 0 ? void 0 : _document$getElementB31.value) || today();
  const c = cur();
  const sup = (DB.get('suppliers') || []).find(function (x) {
    return x.id === supId;
  }) || {};
  const allPurs = DB.get('purchases') || [];
  const prevPurs = from ? allPurs.filter(function (p) {
    return p.supId === supId && p.date < from;
  }) : [];
  const prevDebt = Math.max(0, prevPurs.reduce(function (s, p) {
    return s + +p.total;
  }, 0) - prevPurs.reduce(function (s, p) {
    return s + +p.paid;
  }, 0));
  const purs = allPurs.filter(function (p) {
    return p.supId === supId && (!from || p.date >= from) && (!to || p.date <= to);
  });
  const withdrawn = purs.reduce(function (s, p) {
    return s + +p.total;
  }, 0);
  const paid = purs.reduce(function (s, p) {
    return s + +p.paid;
  }, 0);
  const totalDebt = Math.max(0, prevDebt + withdrawn - paid);
  const msg = ['🦷 ' + _labLine(), _sep(), '🏢 كارت حساب المورد: ' + (sup.name || '—'), '📅 الفترة: ' + (from || 'البداية') + ' ← ' + to, '', '📊 ملخص الحساب:', '🛒 إجمالي المشتريات: ' + fmt(withdrawn) + ' ' + c, '✅ إجمالي المدفوع: ' + fmt(paid) + ' ' + c, '🔴 المتبقي: ' + fmt(totalDebt) + ' ' + c, _sep(), _labLine()].join('\n');
  waOrCopy(msg, {
    type: 'supplier',
    name: sup.name || ''
  });
}
function sendTechReportWA() {
  var _document$getElementB32, _document$getElementB33;
  const from = ((_document$getElementB32 = document.getElementById('tr-rep-from')) === null || _document$getElementB32 === void 0 ? void 0 : _document$getElementB32.value) || '';
  const to = ((_document$getElementB33 = document.getElementById('tr-rep-to')) === null || _document$getElementB33 === void 0 ? void 0 : _document$getElementB33.value) || today();
  const c = cur();
  const arc = _techReportSource();
  const filtered = arc.filter(function (r) {
    const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
    return (!from || d >= from) && (!to || d <= to);
  });
  const techMap = buildTechMap(filtered, '');
  let grandTotal = 0;
  const lines = ['🦷 ' + _labLine(), _sep(), '👨‍🔧 تقرير الفنيين', '📅 الفترة: ' + (from || 'البداية') + ' ← ' + to, ''];
  Object.keys(techMap).sort().forEach(function (name) {
    let techTotal = 0;
    const stageLines = [];
    Object.entries(techMap[name]).forEach(function ([s, cd]) {
      const amt = _techAmt(cd, s, name);
      techTotal += amt;
      stageLines.push('    • ' + s + ': ' + cd.units + ' وحدة = ' + fmt(amt) + ' ' + c);
    });
    lines.push('👤 ' + name + ' ← ' + fmt(techTotal) + ' ' + c);
    stageLines.forEach(function (l) {
      lines.push(l);
    });
    grandTotal += techTotal;
  });
  lines.push(_sep(), '💰 الإجمالي الكلي: ' + fmt(grandTotal) + ' ' + c, _sep(), _labLine());
  waOrCopy(lines.join('\n'));
}
function sendSalaryWA() {
  var _document$getElementB34, _document$getElementB35;
  const from = ((_document$getElementB34 = document.getElementById('sal-from')) === null || _document$getElementB34 === void 0 ? void 0 : _document$getElementB34.value) || '';
  const to = ((_document$getElementB35 = document.getElementById('sal-to')) === null || _document$getElementB35 === void 0 ? void 0 : _document$getElementB35.value) || today();
  const ym = from ? from.slice(0, 7) : today().slice(0, 7);
  const c = cur();
  const employees = DB.get('employees') || [];
  const arc = DB.get('archive') || [];
  let totNet = 0,
    totDue = 0;
  const lines = ['🦷 ' + _labLine(), _sep(), '💰 تقرير الرواتب', '📅 الفترة: ' + (from || 'البداية') + ' ← ' + to, ''];
  employees.forEach(function (emp) {
    const empArc = arc.filter(function (r) {
      const d = r.archivedAt ? _localDay(r.archivedAt) : r.date || '';
      return (!from || d >= from) && (!to || d <= to) && r.technicians && Object.values(r.technicians).includes(emp.name);
    });
    const prod = empArc.reduce(function (s, r) {
      const stages = r.technicians ? Object.values(r.technicians).filter(function (v) {
        return v === emp.name;
      }).length : 0;
      const totalStages = r.technicians ? Object.values(r.technicians).filter(Boolean).length : 1;
      return s + +r.total * (stages / (totalStages || 1));
    }, 0);
    const prodBonus = Math.round(prod * (emp.rate || 0) / 100);
    const att = getAttSummary(emp.id, from, to);
    // FIX #SALARY-HISTORY: نفس منطق التقرير الأساسي
    const net = Math.max(0, _empBaseForMonth(emp, ym) + prodBonus + att.bonuses + att.allowances - att.totalDeduct - getEmpAdvances(emp.id, ym)); // السلف بتتخصم زي الشاشة
    totNet += net;
    const led = _empRowLedger(emp, ym, net);
    totDue += Math.max(0, led.totalRem);
    lines.push('  • ' + emp.name + ': ' + fmt(net) + ' ' + c + (led.prevTotal >= 1 ? ' (+ متبقي سابق ' + fmt(led.prevTotal) + ' = إجمالي ' + fmt(Math.max(0, led.totalRem)) + ' ' + c + ')' : ''));
  });
  const _tl = [],
    _dl = [];
  (DB.get('technicians') || []).forEach(function (t) {
    const b = _techBalance(t.name, from, to);
    if (b.remaining > 0.005) {
      totDue += b.remaining;
      _tl.push('  • ' + t.name + ': المتبقي ' + fmt(b.remaining) + ' ' + c);
    }
  });
  (DB.get('delegates') || []).forEach(function (d) {
    const b = _dgBalance(d.name, from, to);
    if (b.remaining > 0.005) {
      totDue += b.remaining;
      _dl.push('  • ' + d.name + ': المتبقي ' + fmt(b.remaining) + ' ' + c);
    }
  });
  if (_tl.length) {
    lines.push('', '👨‍🔧 الفنيين:');
    _tl.forEach(function (x) {
      lines.push(x);
    });
  }
  if (_dl.length) {
    lines.push('', '🤝 المناديب:');
    _dl.forEach(function (x) {
      lines.push(x);
    });
  }
  lines.push(_sep(), '💰 إجمالي الرواتب (الشهر): ' + fmt(totNet) + ' ' + c, '✅ إجمالي المستحق للصرف (شامل المتبقي والفنيين والمناديب): ' + fmt(totDue) + ' ' + c, _sep(), _labLine());
  waOrCopy(lines.join('\n'));
}
function sendTreasuryWA() {
  var _document$getElementB36, _document$getElementB37, _document$getElementB38;
  const from = ((_document$getElementB36 = document.getElementById('trep-from')) === null || _document$getElementB36 === void 0 ? void 0 : _document$getElementB36.value) || '';
  const to = ((_document$getElementB37 = document.getElementById('trep-to')) === null || _document$getElementB37 === void 0 ? void 0 : _document$getElementB37.value) || today();
  const boxFilter = ((_document$getElementB38 = document.getElementById('trep-box')) === null || _document$getElementB38 === void 0 ? void 0 : _document$getElementB38.value) || '';
  const {
    totalIn,
    totalOut,
    net: netV,
    boxBalances,
    transfersList,
    c
  } = _treasuryPeriodData(from, to, boxFilter);
  const msg = ['🦷 ' + _labLine(), _sep(), '🏦 تقرير الخزنة', '📅 الفترة: ' + (from || 'البداية') + ' ← ' + to, '', ...(boxBalances.length ? ['🏦 أرصدة الخزائن:', ...boxBalances.map(function (b) {
    return '  • ' + b.label + ': ' + fmt(b.opening) + ' ← ' + fmt(b.closing) + ' ' + c + ' (قبض ' + fmt(b.pIn) + ' / صرف ' + fmt(b.pOut) + ')';
  }), ''] : []), '📊 الإجمالي التشغيلي (بدون التحويلات الداخلية):', '📥 إجمالي الوارد: ' + fmt(totalIn) + ' ' + c, '📤 إجمالي الصادر: ' + fmt(totalOut) + ' ' + c, (netV >= 0 ? '✅' : '🔴') + ' الصافي: ' + fmt(Math.abs(netV)) + ' ' + c + (netV < 0 ? ' (عجز)' : ' (فائض)'), ...(transfersList.length ? ['', '🔄 تحويلات داخلية بين الخزائن: ' + transfersList.length + ' حركة (غير محتسبة أعلاه)'] : []), _sep(), _labLine()].join('\n');
  waOrCopy(msg);
}
function sendGeneralReportWA(type) {
  const c = cur();
  const arc = DB.get('archive') || [];
  if (type === 'cl') {
    var _document$getElementB39, _document$getElementB40;
    const clFrom = ((_document$getElementB39 = document.getElementById('cl-rep-from')) === null || _document$getElementB39 === void 0 ? void 0 : _document$getElementB39.value) || '';
    const clTo = ((_document$getElementB40 = document.getElementById('cl-rep-to')) === null || _document$getElementB40 === void 0 ? void 0 : _document$getElementB40.value) || today();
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
    const lines = ['🦷 ' + _labLine(), _sep(), '👥 مديونيات العملاء', '📅 ' + (clFrom || 'كل الفترة') + ' ← ' + clTo, ''];
    debtors.forEach(function (e) {
      lines.push('  • ' + e[1].name + ': ' + fmt(e[1].rem) + ' ' + c);
    });
    lines.push(_sep(), '💰 إجمالي المديونيات: ' + fmt(totalDebt) + ' ' + c);
    if (creditList.length) {
      lines.push(_sep(), '💚 عملاء دائنين للمعمل:');
      creditList.forEach(function (e) {
        lines.push('  • ' + e[1].name + ': ' + fmt(-e[1].bal) + ' ' + c);
      });
      lines.push('إجمالي الأرصدة الدائنة: ' + fmt(totalCredit) + ' ' + c);
    }
    if (byDelegate.length) {
      lines.push(_sep(), '🤝 المديونيات حسب المندوب:', '');
      byDelegate.forEach(function (d, di) {
        lines.push('*👤 ' + d.name + ' — إجمالي: ' + fmt(d.total) + ' ' + c + (periodActive ? ' | تحصيل الفترة: ' + fmt(d.totalPaidPeriod) + ' ' + c : '') + '*');
        lines.push('------------------------------------------');
        d.clients.forEach(function (v) {
          lines.push('    • ' + v.name + ': ' + fmt(v.rem) + ' ' + c + (periodActive ? ' (تحصيل الفترة: ' + fmt(v.paidPeriod) + ' ' + c + ')' : ''));
        });
        if (di < byDelegate.length - 1) lines.push('');
      });
    }
    lines.push(_sep(), _labLine());
    waOrCopy(lines.join('\n'));
  } else if (type === 'del') {
    const degs = DB.get('delegates') || [];
    const delM = {};
    // FIX #COMM-RATE-SYNC: التجميع يحتفظ بكل حالة لحساب العمولة بدقة لكل عميل
    // بنسبته الخاصة عبر getDelegateCommRate، بدل نسبة المندوب الإجمالية المبسطة.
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
    const totComm = Object.values(commByDg).reduce(function (s, v) {
      return s + v;
    }, 0);
    const lines = ['🦷 ' + _labLine(), _sep(), '🤝 تقرير المناديب', '📅 ' + new Date().toLocaleDateString('ar-EG'), ''];
    Object.entries(delM).forEach(function (e) {
      lines.push('  • ' + e[0] + ': ' + fmt(e[1].tot) + ' ' + c + ' (عمولة: ' + fmt(commByDg[e[0]]) + ' ' + c + ')');
    });
    lines.push(_sep(), '💰 إجمالي العمولات: ' + fmt(totComm) + ' ' + c, _sep(), _labLine());
    waOrCopy(lines.join('\n'));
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
    const totRev = Object.values(prodM).reduce(function (s, v) {
      return s + v.tot;
    }, 0);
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
    const lines = ['🦷 ' + _labLine(), _sep(), '🦷 تقرير المنتجات', '📅 ' + new Date().toLocaleDateString('ar-EG'), ''];
    Object.entries(deptM).sort(function (a, b) {
      return b[1].tot - a[1].tot;
    }).forEach(function (e) {
      const dept = e[0],
        dv = e[1];
      lines.push('📂 *' + dept + '* — ' + fmt(dv.tot) + ' ' + c);
      dv.items.sort(function (a, b) {
        return b[1].tot - a[1].tot;
      }).forEach(function (e2) {
        const n = e2[0],
          v = e2[1];
        lines.push('    • ' + n + ': ' + v.cnt + ' حالة | ' + v.units + ' يونت | ' + fmt(v.tot) + ' ' + c + ' (' + (v.tot / totRev * 100).toFixed(1) + '%)');
      });
    });
    lines.push(_sep(), '💰 إجمالي المبيعات: ' + fmt(totRev) + ' ' + c, _sep(), _labLine());
    waOrCopy(lines.join('\n'));
  } else {
    const tRev = arc.reduce(function (s, r) {
      return s + +r.total;
    }, 0);
    const tCol = (DB.get('treasury') || []).filter(function (t) {
      return t.type === 'in' && !t.isTransfer && (t.accType === 'client' || t.accType === 'archive');
    }).reduce(function (s, t) {
      return s + (+t.amount || 0);
    }, 0);
    const tPen = Math.max(0, tRev - tCol);
    const msg = ['🦷 ' + _labLine(), _sep(), '📈 النظرة العامة', '📅 ' + new Date().toLocaleDateString('ar-EG'), '', '📊 إجمالي الإيرادات: ' + fmt(tRev) + ' ' + c, '✅ المحصّل: ' + fmt(tCol) + ' ' + c, '🔴 المتبقي: ' + fmt(tPen) + ' ' + c, _sep(), _labLine()].join('\n');
    waOrCopy(msg);
  }
}
// END PAGED PRINT + WA ENGINE