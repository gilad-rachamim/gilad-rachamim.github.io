// כלים לכסף – ארבעה מחשבונים בטלפון, בלי שרת. הנתונים נשמרים רק ב-localStorage (מפתחות kesef-*).
// מדידה: window.toolUsed(tool, {action}) מ-kelim.js → אירוע GA4 tool_use{site:'kesef', tool, action}, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var TOOL = document.body.getAttribute('data-tool') || '';
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  function T(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  function SV(x) { return LG === 'fr' ? String(x).replace(/\s/g, '').replace(/^([^.]*),(\d{1,2})(₪?)$/, '$1.$2$3') : x; }

  function load(k, def) { try { var v = localStorage.getItem('kesef-' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem('kesef-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function drop(k) { try { localStorage.removeItem('kesef-' + k); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // "1,250.5 ₪" → 1250.5 ; ריק או לא מספר → 0
  function num(v) { if (LG === 'fr') v = String(v == null ? '' : v).replace(/^([^.]*),(\d{1,2})(\s*₪?\s*)$/, '$1.$2$3'); var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }
  function ils(n, dec) {
    var neg = n < 0; n = Math.abs(n);
    var s = n.toLocaleString(LG === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: dec == null ? 0 : dec, minimumFractionDigits: 0 });
    if (LG === 'fr') return (neg ? '-' : '') + s + '\u00a0₪';
    return (neg ? '-' : '') + '₪' + s;
  }
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function flash(el, t) { if (!el) return; el.textContent = t; clearTimeout(el._t); el._t = setTimeout(function () { el.textContent = ''; }, 2600); }
  var sent = {};
  function used(action, extra) {
    if (sent[action]) return; sent[action] = 1;
    if (window.toolUsed) window.toolUsed(TOOL, Object.assign({ action: action }, extra || {}));
  }
  function csvDownload(name, rows) {
    var body = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' }));
    a.download = name + ' – ' + today() + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function rowHtml(name, amt, ph1, ph2) {
    return '<div class="lrow"><input type="text" data-k="n" maxlength="40" aria-label="' + T({ he: 'Name', fr: 'Nom' }) + '" placeholder="' + esc(ph1) + '" value="' + esc(name) + '">' +
      '<input type="text" class="num-in" data-k="a" inputmode="decimal" aria-label="' + T({ he: 'Amount in shekels', fr: 'Montant en shekels' }) + '" placeholder="' + esc(ph2 || '₪') + '" value="' + esc(amt) + '">' +
      '<button class="del" type="button" data-del aria-label="' + T({ he: 'Delete the row', fr: 'Supprimer la ligne' }) + '">×</button></div>';
  }

  // שם להשוואה: בלי רווחים כפולים, אותיות קטנות, בלי מספרים בסוף ("נטפליקס 123" = "נטפליקס")
  function key(n) { return String(n || '').toLowerCase().replace(/\s+[\d*#]+\s*$/, '').replace(/[\s"'׳״.\-]+/g, ' ').trim(); }
  // חיובים חוזרים מהאשראי [{n, a}] → kesef-minuyim (מחיר בחודש) ו-kesef-shana (כל חודש). מחזיר כמה נוספו בכל אחד.
  function recsTo(recs) {
    var mi = load('minuyim', null) || { list: [] }, sh = load('shana', null) || { list: [] };
    var hm = mi.list.map(function (x) { return key(x.n); }), hs = sh.list.map(function (x) { return key(x.n); }), m = 0, s = 0;
    var cur = String(new Date().getMonth() + 1);
    recs.forEach(function (r) {
      var k = key(r.n), a = String(Math.round(r.a * 100) / 100);
      if (!k || !(r.a > 0)) return;
      if (hm.indexOf(k) < 0) { mi.list.push({ n: r.n, p: a, per: 'm', use: '', cut: false }); hm.push(k); m++; }
      if (hs.indexOf(k) < 0) { sh.list.push({ n: r.n, a: a, f: 'm', mo: cur }); hs.push(k); s++; }
    });
    if (m) save('minuyim', mi);
    if (s) save('shana', sh);
    return { m: m, s: s };
  }

  // ---------------------------------------------------------------------
  // קריאת PDF טקסטואלי בטלפון (pdf.js נטען רק כשבוחרים קובץ). PDF סרוק או צילום – עוד לא (צריך שרת).
  // מחזיר שורות: כל שורה = מערך תאים מימין לשמאל, כל תא = { t: טקסט, x: מרכז }.
  // עברית ב-PDF נשמרת לפעמים הפוכה ("וטורב" במקום "ברוטו"): בודקים מילים מוכרות בשני הכיוונים, והופכים אם צריך.
  // ---------------------------------------------------------------------
  var PDF_URL = '/assets/vendor/pdfjs/pdf.min.js';
  var PDF_WORKER = '/assets/vendor/pdfjs/pdf.worker.min.js';
  var HEB = /[֐-׿]/;
  var KNOWN = ['סכום', 'תאריך', 'שכר', 'נטו', 'ברוטו', 'תשלומים', 'חיוב', 'עסק', 'פנסיה', 'מס', 'ביטוח', 'פיצויים', 'עובד', 'חופשה', 'מחלה', 'פירוט', 'עסקה', 'כרטיס'];
  function rev(s) { return s.split('').reverse().join('').replace(/[\d.,\/:\-]{2,}/g, function (m) { return m.split('').reverse().join(''); }); }
  function loadPdf(cb, fail) {
    if (window.pdfjsLib) return cb(window.pdfjsLib);
    var s = document.createElement('script'); s.src = PDF_URL;
    s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER; cb(window.pdfjsLib); };
    s.onerror = fail; document.head.appendChild(s);
  }
  function pdfLines(file, done, fail) {
    var rd = new FileReader();
    rd.onerror = fail;
    rd.onload = function () {
      loadPdf(function (lib) {
        lib.getDocument({ data: new Uint8Array(rd.result) }).promise.then(function (doc) {
          var pages = [], n = Math.min(doc.numPages, 12);
          for (var i = 1; i <= n; i++) pages.push(doc.getPage(i).then(function (p) { return p.getTextContent(); }));
          return Promise.all(pages);
        }).then(function (contents) {
          var all = [];
          contents.forEach(function (c, pi) {
            c.items.forEach(function (it) {
              if (!it.str || !it.str.trim()) return;
              var h = Math.abs(it.transform[3]) || 10;
              all.push({ s: it.str, x0: it.transform[4], x1: it.transform[4] + (it.width || 0), y: pi * 1e4 - it.transform[5], h: h });
            });
          });
          var text = all.map(function (i) { return i.s; }).join(' ');
          var fwd = 0, back = 0;
          KNOWN.forEach(function (w) { if (text.indexOf(w) > -1) fwd++; if (text.indexOf(rev(w)) > -1) back++; });
          var flip = back > fwd;
          if (flip) all.forEach(function (i) { if (HEB.test(i.s)) i.s = rev(i.s); });
          // שורות: לפי גובה (y), בסבולת של חצי שורה
          all.sort(function (a, b) { return a.y - b.y || b.x1 - a.x1; });
          var lines = [];
          all.forEach(function (i) {
            var L = lines[lines.length - 1];
            if (L && Math.abs(L.y - i.y) <= Math.max(2, i.h * 0.45)) L.items.push(i); else lines.push({ y: i.y, items: [i] });
          });
          // תאים: פריטים צמודים (רווח קטן מגובה אות) הם תא אחד
          var out = lines.map(function (L) {
            var it = L.items.sort(function (a, b) { return b.x1 - a.x1; }), cells = [], cur = null;
            it.forEach(function (i) {
              if (cur && cur.x0 - i.x1 < i.h * 1.1) { cur.parts.push(i); cur.x0 = Math.min(cur.x0, i.x0); }
              else { cur = { x0: i.x0, x1: i.x1, parts: [i] }; cells.push(cur); }
            });
            return cells.map(function (c) {
              var heb = c.parts.some(function (p) { return HEB.test(p.s); });
              var ps = c.parts.slice().sort(function (a, b) { return heb ? b.x1 - a.x1 : a.x0 - b.x0; });
              var t = '', prev = null;
              ps.forEach(function (p) {
                var gap = prev ? (heb ? prev.x0 - p.x1 : p.x0 - prev.x1) : 0;
                t += (prev && gap > p.h * 0.18 && !/\s$/.test(t) && !/^\s/.test(p.s) ? ' ' : '') + p.s; prev = p;
              });
              return { t: t.replace(/\s+/g, ' ').trim(), x: (c.x0 + c.x1) / 2 };
            }).filter(function (c) { return c.t; });
          });
          done(out, { flip: flip, chars: text.replace(/\s/g, '').length });
        }).catch(fail);
      }, fail);
    };
    rd.readAsArrayBuffer(file);
  }
  // מספר כסף מתוך טקסט: "9,850.00" / "7952.3" / "-412.00"
  var NUM_RE = /-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/g;

  // מחיקה מהטלפון (בכל כלי)
  document.addEventListener('click', function (e) {
    var wipe = e.target.closest('[data-wipe]');
    if (!wipe) return;
    if (!confirm({ en: 'Delete everything you saved in this tool from this device? This can’t be undone.', fr: 'Supprimer de cet appareil tout ce que vous avez enregistré dans cet outil\u00a0? Action irréversible.', ru: 'Удалить с этого устройства всё, что вы сохранили в этом инструменте? Это нельзя отменить.' }[(document.documentElement.lang || 'he').slice(0, 2)] || 'Delete from this phone everything you saved in this tool? This can’t be undone.')) return;
    wipe.getAttribute('data-wipe').split(',').forEach(drop);
    location.reload();
  });

  // =====================================================================
  // K1 תקציב משפחתי
  // =====================================================================
  (function () {
    if (!$('taktziv')) return;
    var st = load('taktziv', null) || { in: [{ n: T({ he: 'Salary', fr: 'Salaire' }), a: '' }], fix: [{ n: T({ he: 'Rent / mortgage', fr: 'Loyer / prêt immobilier' }), a: '' }], spent: '', save: '' };
    var lists = { in: $('t-in'), fix: $('t-fix') };
    var ph = { in: [T({ he: 'Salary, allowance...', fr: 'Salaire, allocation...' }), '₪'], fix: [T({ he: 'Electricity, insurance...', fr: 'Électricité, assurance...' }), '₪'] };

    function draw(key) {
      lists[key].innerHTML = st[key].map(function (r) { return rowHtml(r.n, r.a, ph[key][0], ph[key][1]); }).join('');
    }
    function store() { save('taktziv', st); }
    function sum(list) { return list.reduce(function (s, r) { return s + num(r.a); }, 0); }

    function calc() {
      var I = sum(st.in), F = sum(st.fix), S = num(st.spent), V = num(st.save);
      var now = new Date(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      var daysLeft = dim - now.getDate() + 1;
      var free = I - F - V, left = free - S, perWeek, perDay, sub;
      $('t-in-sum').textContent = ils(I);
      $('t-fix-sum').textContent = ils(F);
      if (S > 0) {
        perWeek = left / (daysLeft / 7); perDay = left / daysLeft;
        $('t-week-lbl').textContent = T({ he: 'Left for this week, until the end of the month', fr: 'Il nous reste par semaine, jusqu’à la fin du mois' });
        sub = T({ he: 'Left: ', fr: 'Il reste ' }) + ils(left) + T({ he: ' for the ', fr: ' pour les ' }) + daysLeft + T({ he: ' days remaining in the month', fr: ' jours restants du mois' });
      } else {
        perWeek = free / (dim / 7); perDay = free / dim;
        $('t-week-lbl').textContent = T({ he: 'Left for this week', fr: 'Il nous reste par semaine' });
        sub = T({ he: 'Out of ', fr: 'Sur ' }) + ils(free) + T({ he: ' free per month, after fixed expenses', fr: ' disponibles ce mois-ci, après les dépenses fixes' }) + (V ? T({ he: ' and savings', fr: ' et l’épargne' }) : '');
      }
      if (!I) sub = T({ he: 'Fill in your monthly income above and the calculation will appear here', fr: 'Indiquez ci-dessus ce qui rentre chaque mois et le calcul apparaîtra ici' });
      else if (left < 0) sub = T({ he: 'Expenses exceed income by ', fr: 'Les dépenses dépassent les revenus de ' }) + ils(-left) + T({ he: ' a month. Is there a fixed expense you could lower?', fr: ' par mois. Une dépense fixe peut-elle être réduite ?' });
      $('t-week').textContent = ils(perWeek);
      $('t-week').classList.toggle('neg', perWeek < 0);
      $('t-week-sub').textContent = sub;
      $('t-left').textContent = ils(left);
      $('t-day').textContent = ils(perDay);
      $('t-fixpct').textContent = (I ? Math.round(F / I * 100) : 0) + (LG === 'fr' ? '\u00a0%' : '%');
      var parts = I ? [[F, 'var(--gold)'], [V, 'var(--good)'], [S, '#9aa69e']] : [];
      $('t-bar').innerHTML = parts.map(function (p) { var w = Math.max(0, Math.min(100, p[0] / I * 100)); return w ? '<i style="width:' + w.toFixed(1) + '%;background:' + p[1] + '"></i>' : ''; }).join('');
      if (I) used('calc');
    }

    ['in', 'fix'].forEach(function (key) {
      draw(key);
      lists[key].addEventListener('input', function (e) {
        var row = e.target.closest('.lrow'); if (!row) return;
        var i = $$('.lrow', lists[key]).indexOf(row);
        st[key][i][e.target.getAttribute('data-k')] = e.target.value;
        store(); calc();
      });
      lists[key].addEventListener('click', function (e) {
        if (!e.target.closest('[data-del]')) return;
        var i = $$('.lrow', lists[key]).indexOf(e.target.closest('.lrow'));
        st[key].splice(i, 1); draw(key); store(); calc();
      });
    });
    function addRow(key, name) {
      st[key].push({ n: name || '', a: '' }); draw(key); store();
      var rows = $$('.lrow', lists[key]), last = rows[rows.length - 1];
      last.querySelector(name ? '[data-k=a]' : '[data-k=n]').focus();
    }
    $$('[data-add]').forEach(function (b) { b.addEventListener('click', function () { addRow(b.getAttribute('data-add')); }); });
    $$('#t-fix-chips button').forEach(function (b) { b.addEventListener('click', function () { addRow('fix', b.textContent); }); });
    $('t-spent').value = st.spent || ''; $('t-save').value = st.save || '';
    $('t-spent').addEventListener('input', function () { st.spent = this.value; store(); calc(); });
    $('t-save').addEventListener('input', function () { st.save = this.value; store(); calc(); });
    $('t-csv').addEventListener('click', function () {
      var rows = [[T({ he: 'Type', fr: 'Type' }), T({ he: 'Name', fr: 'Nom' }), T({ he: 'Monthly amount (₪)', fr: 'Montant mensuel (₪)' })]];
      st.in.forEach(function (r) { if (r.n || r.a) rows.push([T({ he: 'Income', fr: 'Revenu' }), r.n, num(r.a)]); });
      st.fix.forEach(function (r) { if (r.n || r.a) rows.push([T({ he: 'Fixed expense', fr: 'Dépense fixe' }), r.n, num(r.a)]); });
      if (num(st.save)) rows.push([T({ he: 'Savings', fr: 'Épargne' }), T({ he: 'Set aside', fr: 'Mis de côté' }), num(st.save)]);
      if (num(st.spent)) rows.push([T({ he: 'Variable expenses', fr: 'Dépenses variables' }), T({ he: 'Spent so far', fr: 'Dépensé à ce jour' }), num(st.spent)]);
      var I = sum(st.in), F = sum(st.fix);
      rows.push([], [T({ he: 'Summary', fr: 'Bilan' }), T({ he: 'Total income', fr: 'Total des revenus' }), I], [T({ he: 'Summary', fr: 'Bilan' }), T({ he: 'Total fixed expenses', fr: 'Total des dépenses fixes' }), F], [T({ he: 'Summary', fr: 'Bilan' }), T({ he: 'Left per month', fr: 'Reste pour le mois' }), I - F - num(st.save) - num(st.spent)], [T({ he: 'Summary', fr: 'Bilan' }), T({ he: 'Per week', fr: 'Par semaine' }), $('t-week').textContent.replace(/[^\d.\-]/g, '')]);
      csvDownload(T({ he: 'Family budget', fr: 'Budget familial' }), rows);
      flash($('t-saved'), T({ he: 'File saved. You can open it in Excel or Google Sheets.', fr: 'Fichier enregistré. Vous pouvez l’ouvrir dans Excel ou Google Sheets.' }));
      used('csv');
    });
    $('t-print').addEventListener('click', function () { used('print'); window.print(); });
    // תכנון מול בפועל: הקטגוריות מהחודש האחרון שנטען בכלי האשראי (kesef-ashrai), מול תכנון לכל קטגוריה (st.plan)
    var MONS = T({ he: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] });
    st.plan = st.plan || {};
    function actual() {
      var a = load('ashrai', null);
      if (!a || a.demo || !a.tx || !a.tx.length) return null;
      var ms = a.tx.map(function (t) { return t.d; }).filter(Boolean).sort(), m = ms[ms.length - 1] || '';
      var rec = {}; (a.recs || []).forEach(function (r) { rec[r.n] = 1; });
      var cur = a.tx.filter(function (t) { return t.d === m; }), cats = {}, tot = 0, vary = 0;
      cur.forEach(function (t) { cats[t.c] = (cats[t.c] || 0) + t.a; tot += t.a; if (!t.r && !rec[t.n]) vary += t.a; });
      return { m: m, cats: Object.keys(cats).map(function (k) { return [k, cats[k]]; }).sort(function (x, y) { return y[1] - x[1]; }), tot: tot, vary: vary };
    }
    function drawPlan() {
      var A = actual();
      $('t-plan-box').hidden = !A;
      if (!A) return;
      var p = A.m.split('-');
      $('t-plan-m').textContent = A.m ? T({ he: 'Based on the credit card statement for ', fr: 'D’après la carte de crédit, ' }) + MONS[+p[1] - 1] + ' ' + p[0] : T({ he: 'Based on the credit card', fr: 'D’après la carte de crédit' });
      var pt = 0, over = 0;
      $('t-plan').innerHTML = A.cats.map(function (c) {
        var pl = num(st.plan[c[0]]), w = pl ? Math.min(100, c[1] / pl * 100) : 0, bad = pl && c[1] > pl;
        pt += pl; if (bad) over += c[1] - pl;
        return '<div class="yk"><div class="yk-top"><b>' + esc(c[0]) + '</b><span class="n' + (bad ? ' neg' : '') + '">' + ils(c[1]) + '</span></div>' +
          '<label class="field" style="margin:.3rem 0 0"><span class="note">' + T({ he: 'Monthly plan', fr: 'Prévu par mois' }) + '</span><input class="num-in" inputmode="decimal" data-cat="' + esc(c[0]) + '" value="' + esc(st.plan[c[0]] || '') + '" placeholder="₪"></label>' +
          (pl ? '<div class="bar2"><i style="width:' + w.toFixed(1) + '%;background:' + (bad ? 'var(--bad)' : 'var(--good)') + '"></i></div><span class="note">' + (bad ? T({ he: 'Over plan by ', fr: 'Dépassement de ' }) + ils(c[1] - pl) : T({ he: 'Left: ', fr: 'Reste ' }) + ils(pl - c[1])) + '</span>' : '') + '</div>';
      }).join('');
      $('t-plan-sum').innerHTML = T({ he: 'Actual ', fr: 'Réel : ' }) + ils(A.tot) + (pt ? T({ he: ' · Plan ', fr: ' · prévu : ' }) + ils(pt) + (over ? T({ he: ' · <b>Over plan by ', fr: ' · <b>dépassement de ' }) + ils(over) + '</b>' : T({ he: ' · Within plan ✓', fr: ' · dans les limites ✓' })) : '') + '<br><small class="note">' + T({ he: 'Of which ', fr: 'dont ' }) + ils(A.vary) + T({ he: ' variable expenses (excluding recurring charges, which are already in fixed expenses).', fr: ' de dépenses variables (hors prélèvements récurrents, déjà dans les dépenses fixes).' }) + '</small>';
    }
    $('t-plan').addEventListener('change', function (e) {
      var c = e.target.getAttribute('data-cat'); if (!c) return;
      st.plan[c] = e.target.value; store(); drawPlan(); used('plan');
    });
    $('t-plan-fill').addEventListener('click', function () {
      var A = actual(); if (!A) return;
      A.cats.forEach(function (c) { if (!num(st.plan[c[0]])) st.plan[c[0]] = String(Math.ceil(c[1] / 50) * 50); });
      store(); drawPlan(); flash($('t-plan-msg'), T({ he: 'We filled in a plan based on this month, rounded to ₪50. You can change any number.', fr: 'Prévisionnel rempli d’après ce mois, arrondi à 50 ₪. Chaque chiffre reste modifiable.' })); used('plan_fill');
    });
    $('t-plan-spent').addEventListener('click', function () {
      var A = actual(); if (!A) return;
      st.spent = String(Math.round(A.vary)); $('t-spent').value = st.spent; store(); calc();
      flash($('t-plan-msg'), T({ he: 'We entered ', fr: 'Reporté : ' }) + ils(A.vary) + T({ he: ' under “Spent so far”.', fr: ' dans « Dépensé à ce jour ».' })); used('plan_spent');
    });
    drawPlan();
    calc();
  })();

  // =====================================================================
  // K5 מחשבון הלוואה ומשכנתא
  // =====================================================================
  (function () {
    if (!$('halvaa')) return;
    var st = load('halvaa', null) || { amt: '500,000', rate: '4.5', years: '25', m: 'spitzer' };
    // fr: מציגים 500 000 ו-4,5; נשמר תמיד בפורמט הקנוני (SV)
    function fv(v) { return LG === 'fr' ? String(v).replace(/,(?=\d{3})/g, '').replace('.', ',').replace(/^(\d+)(?=,|$)/, function (n) { return n.replace(/\B(?=(\d{3})+$)/g, ' '); }) : v; }
    function pc(v) { return LG === 'fr' ? String(v).replace('.', ',') + '\u00a0%' : v + '%'; }
    // לוח סילוקין: P קרן, rate ריבית שנתית באחוזים, n חודשים, m שיטה, extra תוספת קבועה לקרן כל חודש
    function sched(P, rate, n, m, extra) {
      var i = rate / 100 / 12, bal = P, pmt = i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n;
      var base = P / n, totInt = 0, months = 0, first = 0, last = 0, years = [], y = null;
      while (bal > 0.005 && months < 1200) {
        var it = bal * i, pr = m === "keren" ? base + extra : pmt - it + extra;
        if (pr > bal) pr = bal;
        var pay = pr + it;
        bal -= pr; totInt += it; months++;
        if (months === 1) first = pay;
        last = pay;
        if ((months - 1) % 12 === 0) { y = { paid: 0, int: 0, bal: 0 }; years.push(y); }
        y.paid += pay; y.int += it; y.bal = Math.max(0, bal);
      }
      return { first: first, last: last, totInt: totInt, total: P + totInt, months: months, years: years };
    }
    function dur(m) {
      var y = Math.floor(m / 12), r = m % 12, s = [];
      if (y) s.push(T({ he: y === 1 ? '1 year' : y === 2 ? '2 years' : y + ' years', fr: y + (y === 1 ? ' an' : ' ans') }));
      if (r) s.push(T({ he: r === 1 ? '1 month' : r + ' months', fr: r + ' mois' }));
      return s.join(T({ he: ' and ', fr: ' et ' })) || '0';
    }
    var amt = $('h-amt'), rate = $('h-rate'), years = $('h-years');
    amt.value = fv(st.amt); rate.value = fv(st.rate); years.value = fv(st.years);
    function setMethod(m) {
      st.m = m;
      $$('#h-method button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); });
      $('h-method-note').textContent = m === 'keren' ? T({ he: 'Equal principal: you repay the same share of the principal every month, so the payment is higher at first and drops over time. Total interest is lower.', fr: 'Capital constant : vous remboursez chaque mois la même part du capital, la mensualité est donc plus élevée au début puis diminue. Le total des intérêts est plus faible.' }) : T({ he: 'Amortization (Spitzer): the same amount every month. This is the common method.', fr: 'Spitzer : le même montant chaque mois. C’est la méthode la plus courante.' });
    }
    function calc() {
      st.amt = SV(amt.value); st.rate = SV(rate.value); st.years = SV(years.value); save('halvaa', st);
      var P = num(amt.value), r = Math.max(0, num(rate.value)), Y = num(years.value);
      var dr = num($('h-wrate').value), dy = num($('h-wyears').value), ex = num($('h-wextra').value);
      var r2 = Math.max(0, r + dr), Y2 = Math.max(1, Y + dy);
      $('h-wrate-v').textContent = (dr > 0 ? '+' : '') + pc(dr) + ' → ' + pc(r2.toFixed(2).replace(/\.?0+$/, ''));
      $('h-wyears-v').textContent = Y2 + T({ he: ' years', fr: Y2 > 1 ? ' ans' : ' an' });
      $('h-wextra-v').textContent = ils(ex);
      if (!P || !Y) {
        $('h-pay').textContent = ils(0); $('h-pay-sub').textContent = T({ he: 'Fill in an amount and number of years and the calculation will appear here', fr: 'Indiquez un montant et une durée, le calcul s’affichera ici' });
        $('h-int').textContent = $('h-total').textContent = ils(0); $('h-ratio').textContent = '0';
        $('h-table').innerHTML = ''; $('h-years-t').innerHTML = ''; $('h-bar').innerHTML = '';
        return;
      }
      var base = sched(P, r, Math.round(Y * 12), st.m, 0);
      $('h-pay-lbl').textContent = st.m === 'keren' ? T({ he: 'First month’s payment', fr: 'Mensualité du premier mois' }) : T({ he: 'Monthly payment', fr: 'Mensualité' });
      $('h-pay').textContent = ils(base.first);
      $('h-pay-sub').textContent = st.m === 'keren' ? T({ he: 'Dropping to ' + ils(base.last) + ' in the last month, after ' + dur(base.months), fr: 'puis diminue jusqu’à ' + ils(base.last) + ' au dernier mois, après ' + dur(base.months) }) : T({ he: 'Every month, for ' + dur(base.months), fr: 'chaque mois, pendant ' + dur(base.months) });
      $('h-int').textContent = ils(base.totInt);
      $('h-total').textContent = ils(base.total);
      $('h-ratio').textContent = ils(base.total / P, 2);
      var ip = base.totInt / base.total * 100;
      $('h-bar').innerHTML = '<i style="width:' + (100 - ip).toFixed(1) + '%;background:var(--good)"></i><i style="width:' + ip.toFixed(1) + '%;background:var(--bad)"></i>';
      $('h-pay-sub').title = T({ he: 'Green: principal. Red: interest.', fr: 'Vert : capital. Rouge : intérêts.' });
      var rows = [
        [T({ he: 'What you put in', fr: 'Vos chiffres' }), base],
        [T({ he: 'Interest ', fr: 'Taux ' }) + pc(r2.toFixed(2).replace(/\.?0+$/, '')), sched(P, r2, Math.round(Y * 12), st.m, 0)],
        [Y2 + T({ he: ' years', fr: Y2 > 1 ? ' ans' : ' an' }), sched(P, r, Math.round(Y2 * 12), st.m, 0)],
        [T({ he: 'Extra ' + ils(ex) + ' per month', fr: ils(ex) + ' de plus par mois' }), sched(P, r, Math.round(Y * 12), st.m, ex)],
        [T({ he: 'All together', fr: 'Tout cumulé' }), sched(P, r2, Math.round(Y2 * 12), st.m, ex)]
      ];
      $('h-table').innerHTML = rows.map(function (row, k) {
        var s = row[1], d = s.totInt - base.totInt;
        var diff = k && Math.abs(d) >= 1 ? '<br><small class="' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '+' : '-') + ils(Math.abs(d)) + '</small>' : '';
        return '<tr><td>' + esc(row[0]) + '</td><td class="n">' + ils(s.first) + '</td><td class="n">' + ils(s.totInt) + diff + '</td><td>' + dur(s.months) + '</td></tr>';
      }).join('');
      $('h-years-t').innerHTML = base.years.map(function (y, k) {
        return '<tr><td>' + (k + 1) + '</td><td class="n">' + ils(y.paid) + '</td><td class="n">' + ils(y.int) + '</td><td class="n">' + ils(y.bal) + '</td></tr>';
      }).join('');
      used('calc');
    }
    $$('#h-method button').forEach(function (b) { b.addEventListener('click', function () { setMethod(b.getAttribute('data-m')); calc(); used('method'); }); });
    [amt, rate, years].forEach(function (el) { el.addEventListener('input', calc); });
    ['h-wrate', 'h-wyears', 'h-wextra'].forEach(function (id) { $(id).addEventListener('input', function () { calc(); used('whatif'); }); });
    setMethod(st.m); calc();
  })();

  // =====================================================================
  // K6 כמה זה עולה לי באמת (מנויים)
  // =====================================================================
  (function () {
    if (!$('minuyim')) return;
    var st = load('minuyim', null) || { list: [] };
    var box = $('m-list');
    var USE = [['a', 'Use it a lot'], ['s', 'Sometimes'], ['n', 'Hardly ever']];
    function monthly(r) { var p = num(r.p); return r.per === 'y' ? p / 12 : r.per === 'w' ? p * 52 / 12 : p; }
    // ---- תזכורת לפני שמנוי או הנחה מסתיימים: תאריך סיום + אירוע ביומן (שבועיים לפני, שבוע לפני וביום עצמו) ----
    var opened = new WeakSet();
    function dayAt(iso, plus) { var p = String(iso || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2] + (plus || 0)); }
    function daysLeft(iso) { return Math.round((dayAt(iso) - dayAt(today())) / 86400000); }
    function nice(d) { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
    function validEnd(r) { return /^20\d\d-\d\d-\d\d$/.test(r.end || ''); }
    // ימי התזכורת שעוד לא עברו. תאריך סיום בשבת → הסדרה מוקדמת ליום שישי.
    function remDays(r) {
      var sh = dayAt(r.end).getDay() === 6 ? -1 : 0;
      var step = stepOf(r), offs = [];
      for (var k = -14; k <= 0; k += step) offs.push(k);
      // בנודניק (יום או יומיים) מדלגים על שבת
      var list = offs.map(function (n) { return dayAt(r.end, n + sh); }).filter(function (d) { return d >= dayAt(today()) && (step === 7 || d.getDay() !== 6); });
      // נשארו פחות משבוע: תזכורת אחת כבר מחר (או היום, אם מחר שבת), ולא רק ביום הסיום
      if (list.length < 2 && daysLeft(r.end) > 1) { var t = dayAt(today(), 1); return [t.getDay() === 6 ? dayAt(today()) : t]; }
      return list.length ? list : [dayAt(today())];
    }
    function stepOf(r) { return r.every === '1' ? 1 : r.every === '2' ? 2 : 7; }
    function rule(r, n) { var s = stepOf(r); return 'RRULE:FREQ=' + (s === 7 ? 'WEEKLY' : 'DAILY;INTERVAL=' + s + ';BYDAY=SU,MO,TU,WE,TH,FR') + ';COUNT=' + n; }
    function stamp(d, t) { return today(d).replace(/-/g, '') + 'T' + t; }
    function evTitle(r) { return 'Decide about the subscription: ' + (r.n || 'subscription') + ' (ends ' + nice(dayAt(r.end)) + ')'; }
    function evText(r) {
      var out = [];
      if (r.note) out.push('Plan and discount details: ' + r.note);
      if (num(r.p)) out.push('Current price: ' + ils(num(r.p), 2) + ' ' + (r.per === 'y' ? 'per year' : r.per === 'w' ? 'per week' : 'per month'));
      out.push('Cancel, negotiate or keep?');
      out.push('https://hakelim.com/kesef/minuyim/en/');
      return out.join('\n');
    }
    function gcalUrl(r) {
      var d = remDays(r);
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(evTitle(r)) +
        '&dates=' + stamp(d[0], '100000') + '/' + stamp(d[0], '103000') + '&details=' + encodeURIComponent(evText(r)) +
        (d.length > 1 ? '&recur=' + encodeURIComponent(rule(r, d.length)) : '');
    }
    function icsText(r) {
      var d = remDays(r);
      var q = function (t) { return String(t).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'); };
      // שורה בקובץ ics עד 75 בתים; אות לא לטינית = 2 בתים, לכן מקפלים כל 35 תווים
      var fold = function (l) { return (Array.from(l).join('').match(/.{1,35}/gu) || ['']).join('\r\n '); };
      return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//minuyim//EN', 'BEGIN:VEVENT',
        'UID:' + Date.now() + '-' + Math.random().toString(36).slice(2) + '@hakelim.com',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
        'DTSTART:' + stamp(d[0], '100000'), 'DTEND:' + stamp(d[0], '103000')]
        .concat(d.length > 1 ? [rule(r, d.length)] : [])
        .concat(['SUMMARY:' + q(evTitle(r)), 'DESCRIPTION:' + q(evText(r)),
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + q(evTitle(r)), 'TRIGGER:PT0S', 'END:VALARM',
          'END:VEVENT', 'END:VCALENDAR']).map(fold).join('\r\n') + '\r\n';
    }
    function leftText(n) {
      return n < 0 ? 'The date has passed. If the subscription renewed, enter a new date.'
        : n === 0 ? 'Ends today'
        : n === 1 ? 'Ends tomorrow'
        : 'Ends in ' + n + ' days';
    }
    function remOut(r) {
      if (!validEnd(r)) return '<p class="rem-hint">' + 'Choose a date and the reminder buttons will appear.' + '</p>';
      var n = daysLeft(r.end);
      if (n < 0) return '<p class="rem-hint">' + leftText(n) + '</p>';
      var d = remDays(r);
      var dates = d.length > 3 ? d.length + ' reminders, from ' + nice(d[0]) + ' to ' + nice(d[d.length - 1]) + ' (not on Shabbat)' : d.map(nice).join(' · ');
      return '<p class="rem-hint"><b>' + leftText(n) + '.</b> ' + 'Calendar reminders at 10:00: ' + dates + '</p>' +
        '<div class="rem-acts"><a class="btn btn-gold" data-cal="g" href="' + esc(gcalUrl(r)) + '" target="_blank" rel="noopener">' + 'Add to Google Calendar' + '</a>' +
        '<button class="btn btn-line" type="button" data-cal="ics">' + 'iPhone or Outlook calendar' + '</button></div>';
    }
    function remHtml(r) {
      var open = opened.has(r);
      var label = validEnd(r) ? '📅 ' + leftText(daysLeft(r.end)).replace(/\. .*/, '') : '📅 Remind me before it ends';
      return '<div class="rem"><button type="button" class="linkish rem-tg" data-rem aria-expanded="' + open + '">' + label + '</button>' +
        '<div class="rem-box"' + (open ? '' : ' hidden') + '>' +
        '<label>' + 'When does the subscription or discount end?' + '<input type="date" data-k="end" min="2000-01-01" max="2099-12-31" value="' + esc(r.end || '') + '"></label>' +
        '<label>' + 'Plan and discount details (optional)' + '<input type="text" data-k="note" maxlength="200" placeholder="' + 'For example: 50% off for a year, then ₪89' + '" value="' + esc(r.note || '') + '"></label>' +
        '<label>' + 'How often to remind in the last two weeks?' + '<select data-k="every">' +
        [['7', 'Once a week'], ['2', 'Every two days'], ['1', 'Every day (nagging)']].map(function (o) { return '<option value="' + o[0] + '"' + (String(stepOf(r)) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<div class="rem-out">' + remOut(r) + '</div></div></div>';
    }
    function soon() {
      var near = st.list.filter(function (r) { return validEnd(r) && daysLeft(r.end) >= 0 && daysLeft(r.end) <= 30; })
        .sort(function (a, b) { return a.end < b.end ? -1 : 1; });
      var el = $('m-soon'); if (!el) return;
      el.hidden = !near.length;
      el.innerHTML = near.length ? '<p><b>' + 'Ending in the coming month' + '</b></p>' + near.map(function (r) { return '<p>' + esc(r.n || 'Subscription') + ': ' + leftText(daysLeft(r.end)) + (r.note ? ' · ' + esc(r.note) : '') + '</p>'; }).join('') : '';
    }
    function draw() {
      box.innerHTML = st.list.map(function (r) {
        return '<div class="sub-item' + (r.cut ? ' cut' : '') + '"><div class="lrow sub">' +
          '<input type="text" data-k="n" maxlength="40" aria-label="Subscription name" placeholder="Subscription name" value="' + esc(r.n) + '">' +
          '<input type="text" class="num-in" data-k="p" inputmode="decimal" aria-label="Price in shekels" placeholder="₪" value="' + esc(r.p) + '">' +
          '<select data-k="per" aria-label="How often"><option value="m"' + (r.per === 'm' ? ' selected' : '') + '>per month</option><option value="y"' + (r.per === 'y' ? ' selected' : '') + '>per year</option><option value="w"' + (r.per === 'w' ? ' selected' : '') + '>per week</option></select>' +
          '<button class="del" type="button" data-del aria-label="Delete">×</button>' +
          '<div class="use">' + USE.map(function (u) { return '<button type="button" data-use="' + u[0] + '" aria-pressed="' + (r.use === u[0]) + '">' + u[1] + '</button>'; }).join('') +
          '<button type="button" data-cut aria-pressed="' + !!r.cut + '">' + (r.cut ? 'Cancel ✓' : 'Cancel?') + '</button></div>' +
          '</div>' + remHtml(r) + '</div>';
      }).join('') || '<p class="note" style="text-align:center">No subscriptions in the list yet. Tap a name above, or “Other subscription”.</p>';
    }
    function calc() {
      var m = st.list.reduce(function (s, r) { return s + monthly(r); }, 0);
      $('m-year').textContent = ils(m * 12);
      $('m-month').textContent = ils(m) + ' per month';
      $('m-count').textContent = st.list.filter(function (r) { return num(r.p); }).length;
      $('m-day').textContent = ils(m * 12 / 365, 1);
      $('m-10').textContent = ils(m * 120);
      var cut = st.list.filter(function (r) { return r.cut && num(r.p); });
      var rare = st.list.filter(function (r) { return !r.cut && r.use === 'n' && num(r.p); });
      var html = '';
      if (cut.length) {
        var cm = cut.reduce(function (s, r) { return s + monthly(r); }, 0);
        html += '<p><b>If you cancel what you marked</b> (' + cut.map(function (r) { return esc(r.n || 'Subscription'); }).join(', ') + '):<br>you save <b>' + ils(cm) + '</b> a month, <b>' + ils(cm * 12) + '</b> a year.</p>';
      }
      if (rare.length) {
        var rm = rare.reduce(function (s, r) { return s + monthly(r); }, 0);
        html += '<p' + (cut.length ? ' style="margin-top:.6rem"' : '') + '>What you hardly ever use (' + rare.map(function (r) { return esc(r.n || 'Subscription'); }).join(', ') + '): that’s ' + ils(rm * 12) + ' a year. Worth checking whether you need it.</p>';
      }
      if (!html && st.list.length > 1) html = '<p>Mark how much you use each subscription, or “Cancel?”, and see here how much you save.</p>';
      $('m-cancel').innerHTML = html; $('m-cancel').hidden = !html;
      soon();
      if (m) used('calc');
    }
    function store() { save('minuyim', st); }
    function idx(el) { return $$('.sub-item', box).indexOf(el.closest('.sub-item')); }
    box.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      var r = st.list[idx(e.target)]; r[k] = e.target.value; store(); calc();
      var item = e.target.closest('.sub-item');
      item.querySelector('.rem-out').innerHTML = remOut(r);
      if (k === 'end' && validEnd(r)) { item.querySelector('.rem-tg').textContent = '📅 ' + leftText(daysLeft(r.end)).replace(/\. .*/, ''); used('end_date'); }
    });
    box.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-k') === 'per') { st.list[idx(e.target)].per = e.target.value; store(); calc(); }
    });
    box.addEventListener('click', function (e) {
      var cal = e.target.closest('[data-cal]');
      if (cal) {
        var rc = st.list[idx(cal)];
        if (cal.getAttribute('data-cal') === 'ics') {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([icsText(rc)], { type: 'text/calendar;charset=utf-8' }));
          a.download = 'tizkoret-minuy.ics';
          document.body.appendChild(a); a.click(); a.remove();
          flash($('m-saved'), 'Calendar file saved. Open it and confirm “Add to calendar”.');
        }
        used('calendar');
        return;
      }
      var b = e.target.closest('button'); if (!b) return;
      var i = idx(b), r = st.list[i];
      if (b.hasAttribute('data-rem')) {
        var rb = b.parentNode.querySelector('.rem-box'); rb.hidden = !rb.hidden;
        b.setAttribute('aria-expanded', String(!rb.hidden));
        if (rb.hidden) opened.delete(r); else opened.add(r);
        return;
      }
      if (b.hasAttribute('data-del')) st.list.splice(i, 1);
      else if (b.hasAttribute('data-use')) r.use = r.use === b.getAttribute('data-use') ? '' : b.getAttribute('data-use');
      else if (b.hasAttribute('data-cut')) { r.cut = !r.cut; used('cut'); }
      else return;
      store(); draw(); calc();
    });
    function add(name) {
      st.list.push({ n: name || '', p: '', per: 'm', use: '', cut: false }); store(); draw(); calc();
      var items = $$('.sub-item', box), last = items[items.length - 1];
      last.querySelector(name ? '[data-k=p]' : '[data-k=n]').focus();
      used('add');
    }
    $$('#m-chips button').forEach(function (b) { b.addEventListener('click', function () { add(b.textContent); }); });
    $('m-add').addEventListener('click', function () { add(''); });
    // ייבוא מהאשראי: החיובים החוזרים שזוהו בכלי "סריקת דף פירוט אשראי", בלי כפילויות לפי שם
    var asr = load('ashrai', null);
    $('m-import').hidden = !(asr && !asr.demo && asr.recs && asr.recs.length);
    $('m-import').addEventListener('click', function () {
      var have = st.list.map(function (r) { return key(r.n); }), c = 0;
      (load('ashrai', { recs: [] }).recs || []).forEach(function (x) {
        if (!(x.a > 0) || have.indexOf(key(x.n)) > -1) return;
        st.list.push({ n: x.n, p: String(Math.round(x.a * 100) / 100), per: 'm', use: '', cut: false }); have.push(key(x.n)); c++;
      });
      store(); draw(); calc();
      flash($('m-saved'), c ? 'Added ' + c + ' recurring charges from your credit card. Mark how much you use each one.' : 'All recurring charges are already here ✓');
      used('import_ashrai');
    });
    $('m-csv').addEventListener('click', function () {
      var names = { m: 'per month', y: 'per year', w: 'per week' }, u = { a: 'A lot', s: 'Sometimes', n: 'Hardly ever' };
      var rows = [['Subscription', 'Price (₪)', 'How often', 'Per month (₪)', 'Per year (₪)', 'How much you use it', 'Cancel']];
      st.list.forEach(function (r) { var m = monthly(r); rows.push([r.n, num(r.p), names[r.per] || '', Math.round(m), Math.round(m * 12), u[r.use] || '', r.cut ? 'Yes' : '']); });
      var tm = st.list.reduce(function (s, r) { return s + monthly(r); }, 0);
      rows.push([], ['Grand total', '', '', Math.round(tm), Math.round(tm * 12)]);
      csvDownload('My subscriptions', rows);
      flash($('m-saved'), 'File saved. You can open it in Excel or Google Sheets.');
      used('csv');
    });
    draw(); calc();
  })();

  // =====================================================================
  // B7 המבצע המשפחתי
  // =====================================================================
  (function () {
    if (!$('mivtza')) return;
    var COLORS = ['#ecc97f', '#7fcf9f', '#8fb8f0', '#f0a08f', '#c9a7f0', '#f5d36b', '#7fd6d6', '#f0b8d8'];
    var st = load('mivtza', null) || { goal: '', target: '', start: '', members: [{ id: 1, n: 'Dad', w: '50' }, { id: 2, n: 'Mom', w: '50' }, { id: 3, n: '', w: '10' }], log: [], next: 4 };
    var mem = $('v-members');
    function store() { save('mivtza', st); }
    function color(i) { return COLORS[i % COLORS.length]; }
    function weekStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); }
    function drawSetup() {
      mem.innerHTML = st.members.map(function (m) { return rowHtml(m.n, m.w, 'Name (Yossi, Noa...)', '₪ per week'); }).join('');
    }
    function pop(t) {
      var p = document.createElement('div'); p.className = 'pop'; p.textContent = t; document.body.appendChild(p);
      setTimeout(function () { p.remove(); }, 1300);
    }
    function render() {
      var target = num(st.target), start = num(st.start);
      var per = st.members.map(function (m) { return st.log.filter(function (l) { return l.id === m.id; }).reduce(function (s, l) { return s + l.a; }, 0); });
      var have = start + per.reduce(function (s, v) { return s + v; }, 0);
      var pct = target ? Math.min(100, have / target * 100) : 0;
      $('v-what').textContent = st.goal || 'Our goal';
      $('v-have').textContent = ils(have); $('v-need').textContent = ils(target);
      $('v-pct').textContent = Math.floor(pct) + '%';
      var fill = $('v-fill'); fill.style.height = pct + '%';
      var segs = [[start, 'rgba(220,183,99,.45)']].concat(st.members.map(function (m, i) { return [per[i], color(i)]; }));
      fill.innerHTML = have ? segs.map(function (s) { return s[0] > 0 ? '<i style="flex:' + s[0] + ' 0 0;background:' + s[1] + '"></i>' : ''; }).join('') : '';
      var weekly = st.members.reduce(function (s, m) { return s + num(m.w); }, 0), eta;
      if (!target) eta = 'Write above what you’re saving for and how much you need';
      else if (have >= target) eta = '🎉 We reached the goal! Time to celebrate together';
      else if (!weekly) eta = 'Still needed: ' + ils(target - have);
      else {
        var w = Math.ceil((target - have) / weekly), d = new Date(Date.now() + w * 7 * 864e5);
        eta = 'Still needed: ' + ils(target - have) + ' · about ' + (w === 1 ? '1 more week' : w + ' weeks') + ' (around ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ')';
      }
      $('v-eta').textContent = eta;
      // כרטיס לכל אחד: כמה שם, כפתור "שמתי", ו-8 השבועות האחרונים
      var nowW = weekStart(Date.now());
      $('v-kids').innerHTML = st.members.map(function (m, i) {
        var name = m.n || 'No name', wks = '';
        for (var k = 7; k >= 0; k--) {
          var ws = nowW - k * 7 * 864e5, we = ws + 7 * 864e5;
          var on = st.log.some(function (l) { return l.id === m.id && l.t >= ws && l.t < we; });
          wks += '<span' + (on ? ' class="on" style="background:' + color(i) + '"' : '') + ' title="' + (k ? 'Back ' + k + ' weeks' : 'This week') + '">' + (on ? '✓' : (k ? '' : '•')) + '</span>';
        }
        return '<div class="kid"><span class="dot" style="background:' + color(i) + '22;border:2px solid ' + color(i) + ';color:' + color(i) + '">' + esc(name.charAt(0)) + '</span>' +
          '<div><div class="nm">' + esc(name) + '</div><div class="tt">Put in so far ' + ils(per[i]) + '<br><button class="linkish" type="button" data-other="' + m.id + '">Other amount</button></div></div>' +
          '<button class="coin" type="button" data-coin="' + m.id + '">I put in<br>' + ils(num(m.w)) + '</button>' +
          '<div class="weeks" aria-label="Last 8 weeks">' + wks + '</div></div>';
      }).join('');
      var names = {}; st.members.forEach(function (m) { names[m.id] = m.n || 'No name'; });
      $('v-log').innerHTML = st.log.slice().reverse().map(function (l, k) {
        return '<div><span>' + esc(names[l.id] || 'Someone') + ' · ' + new Date(l.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'numeric' }) + '</span><span><b>' + ils(l.a) + '</b>' + (k === 0 ? ' · <button class="linkish" type="button" id="v-undo">Undo</button>' : '') + '</span></div>';
      }).join('') || '<p class="note">Nothing put in yet. The first tap is the most important one.</p>';
      return have;
    }
    function deposit(id, a) {
      if (!(a > 0)) return;
      var before = render();
      st.log.push({ id: id, a: a, t: Date.now() }); store();
      var after = render(), target = num(st.target);
      if (target && before < target && after >= target) { pop('🎉'); used('goal'); } else pop('🪙');
      flash($('v-saved'), 'Added to the jar: ' + ils(a));
      used('deposit');
    }
    $('v-goal').value = st.goal; $('v-target').value = st.target; $('v-start').value = st.start;
    ['goal', 'target', 'start'].forEach(function (k) { $('v-' + k).addEventListener('input', function () { st[k] = this.value; store(); render(); used('setup'); }); });
    mem.addEventListener('input', function (e) {
      var i = $$('.lrow', mem).indexOf(e.target.closest('.lrow')); if (i < 0) return;
      st.members[i][e.target.getAttribute('data-k') === 'n' ? 'n' : 'w'] = e.target.value; store(); render();
    });
    mem.addEventListener('click', function (e) {
      if (!e.target.closest('[data-del]')) return;
      var i = $$('.lrow', mem).indexOf(e.target.closest('.lrow')), m = st.members[i];
      var has = st.log.some(function (l) { return l.id === m.id; });
      if (has && !confirm('Remove ' + (m.n || 'this row') + '? What they already put in will be deleted from the jar.')) return;
      st.members.splice(i, 1); st.log = st.log.filter(function (l) { return l.id !== m.id; });
      store(); drawSetup(); render();
    });
    $('v-add').addEventListener('click', function () {
      st.members.push({ id: st.next++, n: '', w: '' }); store(); drawSetup(); render();
      var rows = $$('.lrow', mem); rows[rows.length - 1].querySelector('[data-k=n]').focus();
    });
    $('v-kids').addEventListener('click', function (e) {
      var c = e.target.closest('[data-coin]'), o = e.target.closest('[data-other]');
      if (c) { var id = +c.getAttribute('data-coin'), m = st.members.filter(function (x) { return x.id === id; })[0]; deposit(id, num(m && m.w)); }
      if (o) { var v = prompt('How much did you put in? (₪)'); if (v != null) deposit(+o.getAttribute('data-other'), num(v)); }
    });
    $('v-log').addEventListener('click', function (e) {
      if (e.target.id !== 'v-undo') return;
      st.log.pop(); store(); render();
    });
    $('v-new').addEventListener('click', function () {
      if (!confirm('Start a new campaign? The goal and what you put in will reset. The people and weekly amounts stay.')) return;
      st.goal = ''; st.target = ''; st.start = ''; st.log = []; store();
      $('v-goal').value = ''; $('v-target').value = ''; $('v-start').value = ''; render();
    });
    $('v-print').addEventListener('click', function () { used('print'); window.print(); });
    drawSetup(); render();
  })();

  // =====================================================================
  // K2 חיסכון לילדים
  // =====================================================================
  (function () {
    if (!$('yeladim')) return;
    var st = load('yeladim', null) || { mode: 'each', total: '', rate: '4', age: '18', kids: [{ n: '', a: '', h: '', m: '' }] };
    var box = $('y-kids');
    function store() { save('yeladim', st); }
    function rowK(k) {
      var split = st.mode === 'split';
      return '<div class="lrow kid4"><input type="text" data-k="n" maxlength="30" aria-label="Child’s name" placeholder="Name" value="' + esc(k.n) + '">' +
        '<button class="del" type="button" data-del aria-label="Delete">×</button>' +
        '<input type="text" class="num-in" data-k="a" inputmode="decimal" aria-label="Age today" placeholder="Age today" value="' + esc(k.a) + '">' +
        '<input type="text" class="num-in" data-k="h" inputmode="decimal" aria-label="Already saved, in shekels" placeholder="Saved ₪" value="' + esc(k.h) + '">' +
        '<input type="text" class="num-in" data-k="m" inputmode="decimal" aria-label="Per month, in shekels" placeholder="Monthly ₪" value="' + esc(split ? '' : k.m) + '"' + (split ? ' disabled' : '') + '></div>';
    }
    function draw() { box.innerHTML = st.kids.map(rowK).join(''); }
    function fv(have, m, rate, n) {
      var i = rate / 100 / 12;
      if (!i) return have + m * n;
      var g = Math.pow(1 + i, n);
      return have * g + m * (g - 1) / i;
    }
    function calc() {
      var rate = Math.max(0, num(st.rate)), age = num(st.age) || 18, split = st.mode === 'split';
      var per = split && st.kids.length ? num(st.total) / st.kids.length : 0;
      var tot = 0, dep = 0, monthSum = 0, html = '';
      st.kids.forEach(function (k, i) {
        var m = split ? per : num(k.m), have = num(k.h), years = Math.max(0, age - num(k.a)), n = Math.round(years * 12);
        var v = fv(have, m, rate, n), d = have + m * n;
        tot += v; dep += d; monthSum += m;
        var name = k.n || 'Child ' + (i + 1), gp = v ? Math.max(0, (v - d) / v * 100) : 0;
        html += '<div class="yk"><div class="yk-top"><b>' + esc(name) + '</b><span class="n">' + ils(v) + '</span></div>' +
          '<div class="note">' + (n ? 'At age ' + age + ', in ' + (years % 1 ? years.toFixed(1) : years) + ' years · ' + ils(m) + ' per month' : 'Already at age ' + age + ' or older') + '</div>' +
          '<div class="bar2" aria-hidden="true"><i style="width:' + (100 - gp).toFixed(1) + '%;background:var(--gold)"></i><i style="width:' + gp.toFixed(1) + '%;background:var(--good)"></i></div>' +
          '<div class="note">Deposits ' + ils(d) + ' · Return ' + ils(v - d) + '</div></div>';
      });
      $('y-lbl').textContent = 'All together, when they reach age ' + age;
      $('y-big').textContent = ils(tot);
      $('y-sub').textContent = tot ? 'Of which ' + ils(dep) + ' in deposits, and ' + ils(tot - dep) + ' from returns (at ' + rate + '% a year)' : 'Fill in the children and the calculation will appear here';
      $('y-res').innerHTML = tot ? html + '<p class="note" style="margin-top:.5rem">Gold: what you deposited. Green: what the returns added.</p>' : '';
      $('y-month-sum').textContent = monthSum ? ils(monthSum) + ' per month' : '';
      if (tot) used('calc');
    }
    function setMode(m) {
      st.mode = m; $('y-total-wrap').hidden = m !== 'split';
      $$('#y-mode button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    }
    box.addEventListener('input', function (e) {
      var i = $$('.lrow', box).indexOf(e.target.closest('.lrow')); if (i < 0) return;
      st.kids[i][e.target.getAttribute('data-k')] = e.target.value; store(); calc();
    });
    box.addEventListener('click', function (e) {
      if (!e.target.closest('[data-del]')) return;
      st.kids.splice($$('.lrow', box).indexOf(e.target.closest('.lrow')), 1); store(); draw(); calc();
    });
    $('y-add').addEventListener('click', function () {
      st.kids.push({ n: '', a: '', h: '', m: '' }); store(); draw(); calc();
      var r = $$('.lrow', box); r[r.length - 1].querySelector('[data-k=n]').focus();
    });
    $$('#y-mode button').forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-m')); store(); draw(); calc(); used('mode'); }); });
    $('y-total').value = st.total; $('y-rate').value = st.rate; $('y-age').value = st.age;
    $('y-total').addEventListener('input', function () { st.total = this.value; store(); calc(); });
    $('y-rate').addEventListener('input', function () { st.rate = this.value; store(); calc(); });
    $('y-age').addEventListener('change', function () { st.age = this.value; store(); calc(); });
    setMode(st.mode); draw(); calc();
  })();

  // =====================================================================
  // K6+ הוצאות קבועות לאורך השנה
  // =====================================================================
  (function () {
    if (!$('shana')) return;
    var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var SH = ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var FREQ = [['m', 'Every month'], ['2', 'Every 2 months'], ['q', 'Every 3 months'], ['y', 'Once a year'], ['o', 'One time']];
    var now = new Date(), cur = now.getMonth() + 1;
    var st = load('shana', null) || { list: [] };
    var box = $('s-list');
    function store() { save('shana', st); }
    function rowS(r) {
      return '<div class="sub-item"><div class="lrow yr"><input type="text" data-k="n" maxlength="40" aria-label="Expense name" placeholder="Expense name" value="' + esc(r.n) + '">' +
        '<button class="del" type="button" data-del aria-label="Delete">×</button>' +
        '<input type="text" class="num-in" data-k="a" inputmode="decimal" aria-label="' + T({ he: 'Amount in shekels', fr: 'Montant en shekels' }) + '" placeholder="₪" value="' + esc(r.a) + '">' +
        '<select data-k="f" aria-label="How often">' + FREQ.map(function (f) { return '<option value="' + f[0] + '"' + (r.f === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</select>' +
        '<select data-k="mo" aria-label="Which month"' + (r.f === 'm' ? ' hidden' : '') + '>' + MON.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (+r.mo === i + 1 ? ' selected' : '') + '>' + (r.f === 'm' ? 'Every month' : (r.f === 'y' || r.f === 'o' ? 'In ' : 'From ') + m) + '</option>'; }).join('') + '</select>' +
        '</div></div>';
    }
    function draw() {
      box.innerHTML = st.list.map(rowS).join('') || '<p class="note" style="text-align:center">No expenses yet. Tap a name above, or “Other expense”.</p>';
      var mi = load('minuyim', null);
      $('s-import').hidden = !(mi && mi.list && mi.list.some(function (x) { return num(x.p); }));
      var as = load('ashrai', null);
      $('s-import2').hidden = !(as && !as.demo && as.recs && as.recs.length);
    }
    // כמה יורד מהוצאה r בחודש k מהיום (0 = החודש)
    function charge(r, k) {
      var a = num(r.a), cm = (cur - 1 + k) % 12 + 1, d = ((cm - (+r.mo || 1)) % 12 + 12) % 12;
      if (r.f === 'm') return a;
      if (r.f === '2') return d % 2 === 0 ? a : 0;
      if (r.f === 'q') return d % 3 === 0 ? a : 0;
      if (r.f === 'y') return d === 0 ? a : 0;
      if (r.f === 'o') return d === 0 && k === (((+r.mo || 1) - cur) % 12 + 12) % 12 ? a : 0;
      return 0;
    }
    function months() {
      var out = [];
      for (var k = 0; k < 12; k++) out.push(st.list.reduce(function (s, r) { return s + charge(r, k); }, 0));
      return out;
    }
    function calc() {
      var ms = months(), year = ms.reduce(function (s, v) { return s + v; }, 0), avg = year / 12;
      var mx = Math.max.apply(null, ms), mk = ms.indexOf(mx);
      $('s-now').textContent = ils(ms[0]);
      $('s-lbl').textContent = 'In ' + MON[cur - 1] + ' you’ll pay';
      $('s-sub').textContent = year ? 'And next month, ' + MON[cur % 12] + ': ' + ils(ms[1]) : 'Add expenses below and the calendar will fill up';
      $('s-year').textContent = ils(year); $('s-avg').textContent = ils(avg);
      $('s-max').textContent = year ? MON[(cur - 1 + mk) % 12] : '-';
      $('s-chart').innerHTML = ms.map(function (v, k) {
        var h = mx ? Math.max(3, v / mx * 100) : 3, hi = year && v > avg * 1.25;
        return '<div class="mcol' + (k === 0 ? ' now' : '') + '" title="' + MON[(cur - 1 + k) % 12] + ': ' + ils(v) + '"><span class="v">' + (v ? Math.round(v / 100) / 10 + 'K' : '') + '</span><i style="height:' + h.toFixed(0) + '%"' + (hi ? ' class="hi"' : '') + '></i><span class="d">' + SH[(cur - 1 + k) % 12] + '</span></div>';
      }).join('');
      // חיובים לא חודשיים בחודשיים הקרובים
      var soon = [];
      [0, 1].forEach(function (k) {
        st.list.forEach(function (r) { if (r.f !== 'm' && charge(r, k) && num(r.a) >= 200) soon.push((k ? 'Next month' : 'This month') + ' (' + MON[(cur - 1 + k) % 12] + '): <b>' + esc(r.n || 'Expense') + '</b> ' + ils(num(r.a))); });
      });
      var heavy = year && mx > avg * 1.25 ? '<p style="margin-top:.5rem">Heaviest month: <b>' + MON[(cur - 1 + mk) % 12] + '</b>, ' + ils(mx) + '. That’s ' + ils(mx - avg) + ' above average. If you set aside ' + ils(avg) + ' every month, it won’t catch you by surprise.</p>' : '';
      $('s-soon').innerHTML = (soon.length ? '<p><b>⏰ Big charges coming up:</b></p><ul>' + soon.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' : '') + heavy;
      $('s-soon').hidden = !(soon.length || heavy);
      if (year) used('calc');
    }
    function add(n, f, a) { st.list.push({ n: n || '', a: a || '', f: f || 'm', mo: String(cur) }); }
    box.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k || e.target.tagName === 'SELECT') return;
      st.list[$$('.sub-item', box).indexOf(e.target.closest('.sub-item'))][k] = e.target.value; store(); calc();
    });
    box.addEventListener('change', function (e) {
      if (e.target.tagName !== 'SELECT') return;
      st.list[$$('.sub-item', box).indexOf(e.target.closest('.sub-item'))][e.target.getAttribute('data-k')] = e.target.value; store(); draw(); calc();
    });
    box.addEventListener('click', function (e) {
      if (!e.target.closest('[data-del]')) return;
      st.list.splice($$('.sub-item', box).indexOf(e.target.closest('.sub-item')), 1); store(); draw(); calc();
    });
    function focusLast(sel) { var it = $$('.sub-item', box); it[it.length - 1].querySelector(sel).focus(); }
    $$('#s-chips button').forEach(function (b) {
      b.addEventListener('click', function () { add(b.textContent, b.getAttribute('data-f')); store(); draw(); calc(); focusLast('[data-k=a]'); used('add'); });
    });
    $('s-add').addEventListener('click', function () { add(''); store(); draw(); calc(); focusLast('[data-k=n]'); used('add'); });
    $('s-import').addEventListener('click', function () {
      var mi = load('minuyim', { list: [] }), have = st.list.map(function (r) { return key(r.n); }), c = 0;
      mi.list.forEach(function (x) {
        if (!num(x.p) || have.indexOf(key(x.n)) > -1) return;
        have.push(key(x.n));
        if (x.per === 'y') add(x.n, 'y', x.p); else if (x.per === 'w') add(x.n, 'm', String(Math.round(num(x.p) * 52 / 12))); else add(x.n, 'm', x.p);
        c++;
      });
      store(); draw(); calc(); flash($('s-saved'), c ? 'Added ' + c + ' subscriptions' : 'All subscriptions are already here'); used('import');
    });
    $('s-import2').addEventListener('click', function () {
      var as = load('ashrai', { recs: [] }), have = st.list.map(function (r) { return key(r.n); }), c = 0;
      (as.recs || []).forEach(function (x) {
        if (!(x.a > 0) || have.indexOf(key(x.n)) > -1) return;
        add(x.n, 'm', String(Math.round(x.a * 100) / 100)); have.push(key(x.n)); c++;
      });
      store(); draw(); calc(); flash($('s-saved'), c ? 'Added ' + c + ' recurring charges from your credit card' : 'All recurring charges are already here'); used('import_ashrai');
    });
    $('s-csv').addEventListener('click', function () {
      var hdr = ['Expense', 'Amount (₪)', 'How often'], fq = {};
      FREQ.forEach(function (f) { fq[f[0]] = f[1]; });
      for (var k = 0; k < 12; k++) hdr.push(MON[(cur - 1 + k) % 12]);
      var rows = [hdr];
      st.list.forEach(function (r) { var row = [r.n, num(r.a), fq[r.f] || '']; for (var k = 0; k < 12; k++) row.push(Math.round(charge(r, k))); rows.push(row); });
      var tot = ['Grand total', '', '']; months().forEach(function (v) { tot.push(Math.round(v)); }); rows.push([], tot);
      csvDownload('Expenses over the year', rows);
      flash($('s-saved'), 'File saved. You can open it in Excel or Google Sheets.'); used('csv');
    });
    draw(); calc();
  })();

  // =====================================================================
  // K4 מסדר מסמכי הכסף
  // =====================================================================
  (function () {
    if (!$('mismachim')) return;
    var CATS = T({ he: [
      ['Income and tax', '💼', [
        ['tlush', 'Pay slips', 'At least 7 years, preferably until retirement', 'If there’s an error in your pension or rights, the pay slip is your proof'],
        ['106', 'Form 106 (from every employer, every year)', '7 years', 'Needed for a tax refund, which you can claim up to 6 years back'],
        ['867', 'Form 867 from the bank (interest and gains)', '7 years', ''],
        ['truma', 'Donation receipts (Section 46)', '7 years', 'They entitle you to a tax credit'],
        ['shuma', 'Letters and assessments from the Tax Authority', '7 years', '']
      ]],
      ['Bank and credit cards', '🏦', [
        ['bank', 'Bank statements', '7 years', 'Most banks keep them too, but it’s better to have a copy'],
        ['ashrai', 'Credit card statements', '2 years, or longer if they include a deductible expense', ''],
        ['halvaa', 'Loan agreements', 'Until fully repaid', ''],
        ['silluk', 'Loan or mortgage payoff confirmation', 'Forever', 'Proves the debt was closed']
      ]],
      ['Insurance', '🛡️', [
        ['polisa', 'Insurance policies (health, life, home, car)', 'As long as they’re in force, plus 3 years', 'You can file a claim even after the policy has ended'],
        ['tvia', 'Claims and replies from insurance companies', 'Until the matter is closed, plus 3 years', '']
      ]],
      ['Home', '🏠', [
        ['schirut', 'Rental contract', 'For the whole lease, plus 7 years', ''],
        ['taboo', 'Home purchase documents (contract, land registry extract)', 'Forever', ''],
        ['arnona', 'Property tax (arnona), electricity, water, gas', '1 to 2 years', 'Arnona discount? Keep the approval until it’s renewed']
      ]],
      ['Car', '🚗', [
        ['rishayon', 'Vehicle license and compulsory insurance', 'As long as you own the car', ''],
        ['mechira', 'Car purchase or sale agreement', '7 years after the sale', 'Proves since when the car isn’t yours (fines, accidents)']
      ]],
      ['Pension and savings', '🌱', [
        ['pensia', 'Annual statements from pension, provident and study funds', 'Until retirement', 'To check that all deposits arrived'],
        ['yeladim', 'Savings for Every Child and deposits', 'Until the money is withdrawn', '']
      ]],
      ['Rights', '📜', [
        ['nechut', 'Disability certificates (medical committees, National Insurance, Ministry of Defense)', 'Forever', 'Used for tax, arnona and other benefits'],
        ['bituach', 'Letters from National Insurance (allowances, decisions)', 'Forever', ''],
        ['shichrur', 'Military discharge certificate', 'Forever', 'Tax credit points and benefits for discharged soldiers']
      ]],
      ['Receipts and warranties', '🧾', [
        ['achrayut', 'Warranty certificates and invoices for products', 'For the whole warranty period', ''],
        ['yakar', 'Receipts for valuables (computer, jewelry, furniture)', 'As long as you own them', 'For home insurance, if something happens'],
        ['refui', 'Medical receipts (medication, treatments, glasses)', '3 years', 'For reimbursement from supplementary or private insurance']
      ]]
    ], fr: [
      ['Revenus et impôts', '💼', [
        ['tlush', 'Fiches de paie', 'au moins 7 ans, et de préférence jusqu’à la retraite', 'En cas d’erreur sur la retraite ou sur vos droits, la fiche de paie sert de preuve'],
        ['106', 'Formulaire 106 (de chaque employeur, chaque année)', '7 ans', 'Nécessaire pour un remboursement d’impôt, que l’on peut demander jusqu’à 6 ans en arrière'],
        ['867', 'Formulaire 867 de la banque (intérêts et gains)', '7 ans', ''],
        ['truma', 'Reçus de dons (article 46)', '7 ans', 'Donnent droit à un crédit d’impôt'],
        ['shuma', 'Courriers de l’administration fiscale et avis d’imposition', '7 ans', '']
      ]],
      ['Banque et carte de crédit', '🏦', [
        ['bank', 'Relevés de compte bancaire', '7 ans', 'La plupart des banques les conservent aussi, mais mieux vaut avoir une copie'],
        ['ashrai', 'Relevés de carte de crédit', '2 ans, ou plus s’ils contiennent une dépense déductible', ''],
        ['halvaa', 'Contrats de prêt', 'jusqu’à la fin du remboursement', ''],
        ['silluk', 'Attestation de remboursement d’un prêt ou d’un crédit immobilier', 'à vie', 'Prouve que la dette est soldée']
      ]],
      ['Assurances', '🛡️', [
        ['polisa', 'Polices d’assurance (santé, vie, logement, voiture)', 'tant qu’elles sont en vigueur, puis encore 3 ans', 'Une réclamation reste possible après la fin de la police'],
        ['tvia', 'Demandes d’indemnisation et réponses des assureurs', 'jusqu’à la clôture du dossier, puis encore 3 ans', '']
      ]],
      ['Logement', '🏠', [
        ['schirut', 'Bail de location', 'pendant toute la location, puis encore 7 ans', ''],
        ['taboo', 'Documents d’achat d’un appartement (contrat, extrait du Tabou)', 'à vie', ''],
        ['arnona', 'Arnona, électricité, eau, gaz', '1 à 2 ans', 'Réduction d’arnona ? Gardez l’attestation jusqu’à son renouvellement']
      ]],
      ['Voiture', '🚗', [
        ['rishayon', 'Carte grise et assurance obligatoire', 'tant que la voiture est à vous', ''],
        ['mechira', 'Contrat d’achat ou de vente d’une voiture', '7 ans après la vente', 'Prouve depuis quand la voiture n’est plus à vous (amendes, accidents)']
      ]],
      ['Retraite et épargne', '🌱', [
        ['pensia', 'Relevés annuels de retraite, guemel et hishtalmout', 'jusqu’à la retraite', 'Pour vérifier que tous les versements sont bien arrivés'],
        ['yeladim', 'Épargne « Hisakhon lekol yeled » et dépôts', 'jusqu’au retrait de l’argent', '']
      ]],
      ['Droits', '📜', [
        ['nechut', 'Attestations d’invalidité (commissions médicales, Bitouah Leumi, ministère de la Défense)', 'à vie', 'Servent pour des avantages fiscaux, sur l’arnona et autres'],
        ['bituach', 'Courriers du Bitouah Leumi (allocations, décisions)', 'à vie', ''],
        ['shichrur', 'Certificat de fin de service', 'à vie', 'Points de crédit d’impôt et avantages pour les soldats libérés']
      ]],
      ['Reçus et garanties', '🧾', [
        ['achrayut', 'Certificats de garantie et factures de produits', 'pendant toute la garantie', ''],
        ['yakar', 'Reçus d’objets de valeur (ordinateur, bijoux, meubles)', 'tant que vous les possédez', 'Pour l’assurance habitation, s’il arrive quelque chose'],
        ['refui', 'Reçus médicaux (médicaments, soins, lunettes)', '3 ans', 'Pour les remboursements de la mutuelle ou de l’assurance privée']
      ]]
    ] });
    var st = load('mismachim', null) || { done: {} };
    var total = 0;
    CATS.forEach(function (c) { total += c[2].length; });
    $('d-list').innerHTML = CATS.map(function (c) {
      return '<section class="box"><h2>' + c[1] + ' ' + esc(c[0]) + '</h2><div class="checks">' + c[2].map(function (d) {
        return '<label class="doc"><input type="checkbox" data-id="' + d[0] + '"' + (st.done[d[0]] ? ' checked' : '') + '><span><b>' + esc(d[1]) + '</b><small>' + T({ he: 'Keep for: ', fr: 'À conserver : ' }) + esc(d[2]) + (d[3] ? ' · ' + esc(d[3]) : '') + '</small></span></label>';
      }).join('') + '</div></section>';
    }).join('');
    var TREE = T({ he: 'Money\n', fr: 'Argent\n' }) + CATS.map(function (c, i) { return (i === CATS.length - 1 ? '└── ' : '├── ') + c[0]; }).join('\n') + T({ he: '\n\nInside each folder: a folder for every year (2025, 2026...)', fr: '\n\nDans chaque dossier : un sous-dossier par année (2025, 2026...)' });
    $('d-tree').textContent = TREE;
    function calc() {
      var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length, p = Math.round(n / total * 100);
      $('d-pct').textContent = p + T({ he: '%', fr: '\u00a0%' });
      $('d-bar').style.width = p + '%';
      $('d-sub').textContent = n === total ? T({ he: 'Everything is in order. Well done!', fr: 'Tout est classé. Bravo !' }) : T({ he: n + ' of ' + total + ' document types. Check off what’s already filed where it belongs.', fr: n + ' sur ' + total + ' types de documents. Cochez ce qui est déjà rangé à sa place.' });
    }
    $('d-list').addEventListener('change', function (e) {
      var id = e.target.getAttribute('data-id'); if (!id) return;
      st.done[id] = e.target.checked; save('mismachim', st); calc(); used('check');
    });
    $('d-dl').addEventListener('click', function () {
      var txt = T({ he: 'My money documents – ', fr: 'Mes documents financiers – ' }) + today() + '\n\n' + CATS.map(function (c) {
        return c[0] + '\n' + c[2].map(function (d) { return (st.done[d[0]] ? '[✓] ' : '[ ] ') + d[1] + T({ he: ' – keep for: ', fr: ' – à conserver : ' }) + d[2]; }).join('\n');
      }).join('\n\n') + T({ he: '\n\nFolder template:\n', fr: '\n\nModèle de dossiers :\n' }) + TREE + T({ he: '\n\nFrom the money tools: https://hakelim.com/kesef/mismachim/\n', fr: '\n\nOutils argent : https://hakelim.com/kesef/mismachim/fr/\n' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/plain;charset=utf-8' }));
      a.download = T({ he: 'My money documents – ', fr: 'Mes documents financiers – ' }) + today() + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
      flash($('d-saved'), T({ he: 'File saved with the list and the template.', fr: 'Un fichier avec la liste et le modèle a été enregistré.' })); used('download');
    });
    calc();
  })();

  // =====================================================================
  // K3 האם כדאי לבדוק החזר מס
  // =====================================================================
  (function () {
    if (!$('hechzer')) return;
    var BASE_DOCS = T({ he: [['106', 'Form 106 from every employer, for each year'], ['tz', 'Copy of ID card with the appendix'], ['bank', 'Bank account confirmation (to receive the refund)']], fr: [['106', 'Formulaire 106 de chaque employeur, pour chaque année'], ['tz', 'Copie de la carte d’identité (teoudat zehout) avec son annexe'], ['bank', 'Attestation de compte bancaire (pour le virement du remboursement)']] });
    var QS = T({ he: [
      ['part', 'Did you work only part of the year? (started or stopped working mid-year, unpaid leave, studies)', 'When you work only part of the year, tax is sometimes calculated as if you worked all year, so you overpay.', []],
      ['two', 'Did you work for more than one employer in the same year, without tax coordination?', 'Without tax coordination, a second employer sometimes deducts too much tax.', []],
      ['donate', 'Did you get a Section 46 receipt for a donation to a nonprofit?', 'Donations to approved nonprofits earn a tax credit.', [['46', 'Donation receipts (Section 46)']]],
      ['degree', 'Did you finish an academic degree or professional studies in recent years?', 'After finishing a degree or professional studies you get tax credit points for a limited period.', [['toar', 'Proof of degree eligibility or certificate of completion']]],
      ['army', 'Were you discharged from military or national service in recent years?', 'Discharged soldiers receive tax credit points for a period after discharge.', [['shichrur', 'Discharge certificate']]],
      ['nechut', 'Do you (or your spouse) have a high medical disability, or blindness?', 'A high disability (usually 90% or more) can exempt work income from tax, up to a ceiling. IDF disabled veterans should check too.', [['nechut', 'Disability certificate (medical committee, National Insurance or Ministry of Defense)']]],
      ['family', 'Do you have a child with a disability, or a relative in an institution that you pay for?', 'There are tax credit points and credits for expenses like these.', [['family', 'Approvals from National Insurance or receipts for payments to the institution']]],
      ['withdraw', 'Did you withdraw money from a provident fund, severance or pension, and have tax deducted?', 'Sometimes the tax deducted on a withdrawal is higher than required.', [['161', 'Confirmation of the withdrawal and the tax deducted (e.g. Form 161)']]],
      ['private', 'Do you deposit on your own (not through your employer) into life insurance or pension savings?', 'Such deposits earn a tax credit, and your employer doesn’t know about them.', [['45', 'Annual statement from the insurance company or provident fund']]],
      ['yishuv', 'Did you live in a locality that gets tax benefits?', 'Residents of eligible localities get a tax discount. Sometimes it isn’t applied for the whole year.', [['toshav', 'Proof of residency from the local authority']]],
      ['oleh', 'Did you immigrate to Israel, or return after years abroad, in recent years?', 'New immigrants and returning residents get tax credit points.', [['oleh', 'Immigrant certificate or returning resident confirmation']]],
      ['stocks', 'Did you have a stock market loss, or bank interest that had tax deducted?', 'You can offset losses, and sometimes get deducted tax back.', [['867', 'Form 867 from every bank and investment house']]]
    ], fr: [
      ['part', 'Avez-vous travaillé une partie de l’année seulement ? (début ou arrêt du travail en cours d’année, congé sans solde, études)', 'Quand on ne travaille qu’une partie de l’année, l’impôt est parfois calculé comme si l’on avait travaillé toute l’année, ce qui crée un trop-perçu.', []],
      ['two', 'Avez-vous eu plus d’un employeur la même année, sans coordination fiscale (tioum mas) ?', 'Sans coordination fiscale, un second employeur prélève parfois trop d’impôt.', []],
      ['donate', 'Avez-vous reçu un reçu « article 46 » pour un don à une association ?', 'Les dons aux associations reconnues ouvrent droit à un crédit d’impôt.', [['46', 'Reçus de dons (article 46)']]],
      ['degree', 'Avez-vous terminé un diplôme universitaire ou une formation professionnelle ces dernières années ?', 'Après un diplôme ou une formation professionnelle, des points de crédit sont accordés pour une durée limitée.', [['toar', 'Attestation d’éligibilité au diplôme ou certificat de fin d’études']]],
      ['army', 'Avez-vous terminé un service militaire ou civil ces dernières années ?', 'Les soldats libérés reçoivent des points de crédit pendant une période après leur libération.', [['shichrur', 'Certificat de fin de service']]],
      ['nechut', 'Avez-vous (vous ou votre conjoint) une invalidité médicale élevée, ou une cécité ?', 'Une invalidité élevée (en général 90 % et plus) peut exonérer d’impôt les revenus du travail, jusqu’à un plafond. Les invalides de Tsahal ont aussi intérêt à vérifier.', [['nechut', 'Attestation d’invalidité (commission médicale, Bitouah Leumi ou ministère de la Défense)']]],
      ['family', 'Avez-vous un enfant en situation de handicap, ou un proche placé en institution à vos frais ?', 'Ces situations donnent des points de crédit et des crédits sur les dépenses.', [['family', 'Attestations du Bitouah Leumi ou reçus des paiements à l’institution']]],
      ['withdraw', 'Avez-vous retiré de l’argent d’un fonds (kupat gemel), d’indemnités de licenciement ou d’une retraite, avec un impôt prélevé ?', 'L’impôt prélevé lors d’un retrait est parfois plus élevé que nécessaire.', [['161', 'Attestation du retrait et de l’impôt prélevé (par exemple le formulaire 161)']]],
      ['private', 'Cotisez-vous vous-même (sans passer par l’employeur) à une assurance-vie ou à une épargne retraite ?', 'Ces cotisations donnent un crédit d’impôt, et l’employeur n’en a pas connaissance.', [['45', 'Attestation annuelle de l’assureur ou du fonds']]],
      ['yishuv', 'Avez-vous habité dans une localité bénéficiant d’avantages fiscaux ?', 'Les habitants des localités éligibles ont une réduction d’impôt. Elle n’a parfois pas été appliquée toute l’année.', [['toshav', 'Attestation de résidence de la municipalité']]],
      ['oleh', 'Avez-vous fait votre alyah, ou êtes-vous revenu après des années à l’étranger, ces dernières années ?', 'Les nouveaux immigrants et les résidents de retour ont des points de crédit.', [['oleh', 'Teoudat olé ou attestation de résident de retour']]],
      ['stocks', 'Avez-vous eu une perte en Bourse, ou des intérêts bancaires soumis à l’impôt ?', 'On peut compenser des pertes, et parfois récupérer l’impôt prélevé.', [['867', 'Formulaire 867 de chaque banque et société d’investissement']]]
    ] });
    var st = load('hechzer', null) || { a: {}, docs: {} };
    var ANS = T({ he: [['y', 'Yes'], ['n', 'No'], ['u', 'Not sure']], fr: [['y', 'Oui'], ['n', 'Non'], ['u', 'Pas sûr']] });
    function drawQs() {
      $('r-qs').innerHTML = QS.map(function (q, i) {
        return '<div class="q' + (st.a[q[0]] ? ' done' : '') + '"><p><span class="qn">' + (i + 1) + '</span>' + esc(q[1]) + '</p><div class="seg">' +
          ANS.map(function (a) { return '<button type="button" data-q="' + q[0] + '" data-a="' + a[0] + '" aria-pressed="' + (st.a[q[0]] === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div></div>';
      }).join('');
    }
    function calc() {
      var yes = QS.filter(function (q) { return st.a[q[0]] === 'y'; }), maybe = QS.filter(function (q) { return st.a[q[0]] === 'u'; });
      var answered = QS.filter(function (q) { return st.a[q[0]]; }).length, show = yes.length || maybe.length;
      var big = $('r-big'), lbl = $('r-lbl'), sub = $('r-sub');
      if (!answered) { lbl.textContent = T({ he: 'Answer the questions above', fr: 'Répondez aux questions ci-dessus' }); big.textContent = T({ he: 'You haven’t answered yet', fr: 'Pas encore de réponse' }); sub.textContent = ''; }
      else if (yes.length) { lbl.textContent = T({ he: 'The answer', fr: 'La réponse' }); big.textContent = T({ he: '✅ Worth checking', fr: '✅ Cela vaut la peine de vérifier' }); sub.textContent = T({ he: 'We found ' + (yes.length === 1 ? 'one reason' : yes.length + ' reasons') + '. You can claim up to 6 years back.', fr: 'Nous avons trouvé ' + (yes.length === 1 ? 'une raison' : yes.length + ' raisons') + '. La demande peut remonter jusqu’à 6 ans.' }); }
      else if (maybe.length) { lbl.textContent = T({ he: 'The answer', fr: 'La réponse' }); big.textContent = T({ he: '🤔 Might be worth checking', fr: '🤔 Peut-être à vérifier' }); sub.textContent = T({ he: 'Some things aren’t certain. Check them, then answer again.', fr: 'Certains points sont incertains. Vérifiez-les, puis répondez à nouveau.' }); }
      else { lbl.textContent = T({ he: 'The answer', fr: 'La réponse' }); big.textContent = T({ he: 'We didn’t find a clear reason', fr: 'Aucune raison évidente' }); sub.textContent = answered < QS.length ? T({ he: 'You answered ' + answered + ' of ' + QS.length + '.', fr: 'Vous avez répondu à ' + answered + ' question(s) sur ' + QS.length + '.' }) : T({ he: 'Based on your answers, there’s no clear reason. You can still check on the Tax Authority website.', fr: 'D’après vos réponses, aucune raison évidente. Vous pouvez tout de même vérifier sur le site de l’administration fiscale.' }); }
      $('r-why').hidden = !show; $('r-docs').hidden = !show; $('r-how').hidden = !answered;
      $('r-why-list').innerHTML = yes.concat(maybe).map(function (q) { return '<li><b>' + (st.a[q[0]] === 'u' ? T({ he: 'Maybe: ', fr: 'Peut-être : ' }) : '') + esc(q[1].replace(/\?.*$/, '?')) + '</b><br>' + esc(q[2]) + '</li>'; }).join('');
      var docs = BASE_DOCS.slice(), seen = {};
      docs.forEach(function (d) { seen[d[0]] = 1; });
      yes.concat(maybe).forEach(function (q) { q[3].forEach(function (d) { if (!seen[d[0]]) { seen[d[0]] = 1; docs.push(d); } }); });
      $('r-docs-list').innerHTML = docs.map(function (d) { return '<label class="doc"><input type="checkbox" data-doc="' + d[0] + '"' + (st.docs[d[0]] ? ' checked' : '') + '><span><b>' + esc(d[1]) + '</b></span></label>'; }).join('');
      if (answered === QS.length) used('done', { yes: yes.length });
    }
    $('r-qs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'); if (!b) return;
      st.a[b.getAttribute('data-q')] = b.getAttribute('data-a'); save('hechzer', st); drawQs(); calc(); used('answer');
    });
    $('r-docs-list').addEventListener('change', function (e) {
      var id = e.target.getAttribute('data-doc'); if (!id) return;
      st.docs[id] = e.target.checked; save('hechzer', st);
    });
    $('r-go').addEventListener('click', function () { used('gov'); });
    drawQs(); calc();
  })();
  // =====================================================================
  // K9 בודק תלוש משכורת – הכול בטלפון, לפי חוק שכר מינימום וצו ההרחבה לפנסיה
  // =====================================================================
  (function () {
    if (!$('tlush')) return;
    var MIN_MONTH = 6443.85, MIN_HOUR = 35.40, FULL_HOURS = 182;   // מאפריל 2026
    // שכר המינימום מתעדכן כל שנה ב-1 באפריל. כשמעדכנים את המספרים למעלה, מעדכנים גם את MIN_FROM (השנה שממנה הם בתוקף).
    var MIN_FROM = 2026, NOW = new Date();
    var MIN_OLD = NOW.getFullYear() > MIN_FROM && NOW.getMonth() >= 3;   // מאפריל של השנה הבאה, המספר כאן אולי לא עדכני
    var IDS = ['pct', 'hours', 'months', 'g', 'n', 'x', 'ee', 'er', 'pz', 'he', 'hr', 'vac', 'sick'];
    var st = load('tlush', null) || { kind: 'full' };
    IDS.forEach(function (k) { if (st[k] != null) $('p-' + k).value = st[k]; });
    function v(k) { return num($('p-' + k).value); }
    function pct(a, b) { return b > 0 ? (a / b * 100) : 0; }
    function p1(n) { return n.toLocaleString(LG === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1 }) + (LG === 'fr' ? '\u00a0%' : '%'); }
    function setKind(k) {
      st.kind = k;
      $$('#p-kind button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === k); });
      $('p-pct-w').hidden = k !== 'part'; $('p-hours-w').hidden = k !== 'hour';
    }
    function calc() {
      IDS.forEach(function (k) { st[k] = SV($('p-' + k).value); });
      save('tlush', st);
      var g = v('g'), n = v('n'), x = v('x'), base = Math.max(0, g - x), months = v('months');
      $('p-gross').textContent = ils(g); $('p-net').textContent = ils(n);
      $('p-cut').textContent = g > 0 && n > 0 ? p1(pct(g - n, g)) : '-';
      if (!g) { $('p-big').textContent = T({ he: 'Fill in below', en: 'Fill in below', fr: 'Remplissez ci-dessous' }); $('p-sub').textContent = T({ he: 'Gross pay is enough to get started.', en: 'The gross figure is enough to start.', fr: 'Le brut suffit pour commencer.' }); $('p-res').hidden = $('p-ask').hidden = true; return; }
      if (st.tag) {
        // תלוש תגמולים של אגף השיקום: זה לא שכר, אז לא בודקים מינימום ופנסיה. רק מה שולם, מה נוכה ומה נכנס לבנק.
        $('p-big').textContent = T({ he: n ? 'Into your bank: ' + ils(n) : 'Benefits slip', en: n ? 'Paid into the bank: ' + ils(n) : 'Benefit slip', fr: n ? 'Versé en banque : ' + ils(n) : 'Bulletin d’allocation' });
        $('p-sub').textContent = T({ he: 'A benefits slip from the Rehabilitation Department. Save it every month in “Slip vs. slip” and see what changed.', en: 'A benefit slip from the Ministry of Defense Rehabilitation Department. Save it each month under "Month by month" to see what changed.', fr: 'Un bulletin d’allocation du département de réadaptation du ministère de la Défense. Enregistrez-le chaque mois dans « D’un mois à l’autre » pour voir ce qui change.' });
        $('p-list').innerHTML = T({ he: '<li style="border-color:var(--gold-soft)"><b>ℹ️ This is a benefits slip, not a salary slip</b><br>Paid ' + ils(g) + (n ? ', deducted ' + ils(g - n) + ' (disabled veterans’ organization, insurance, deductions), and into your bank ' + ils(n) : '') + '. Minimum wage and pension checks apply to salary slips, so they aren’t shown here. For a question about a line on the slip: the district office or *8150.' +
          '<br><button class="linkish" type="button" id="p-untag">This is actually a regular salary slip</button></li>', en: '<li style="border-color:var(--gold-soft)"><b>ℹ️ This is a benefit slip, not a salary payslip</b><br>Paid: ' + ils(g) + (n ? ', deducted: ' + ils(g - n) + ' (disabled veterans organization, insurance, deductions), paid into the bank: ' + ils(n) : '') + '. The minimum wage and pension checks apply to salary payslips, so they do not appear here. For a question about a line on the slip: your district office or *8150.<br><button class="linkish" type="button" id="p-untag">This is actually a regular salary payslip</button></li>', fr: '<li style="border-color:var(--gold-soft)"><b>ℹ️ C’est un bulletin d’allocation, pas une fiche de paie</b><br>Versé : ' + ils(g) + (n ? ', retenu : ' + ils(g - n) + ' (organisation des invalides, assurances, retenues), arrivé en banque : ' + ils(n) : '') + '. Les vérifications du salaire minimum et de la retraite concernent les fiches de paie et n’apparaissent donc pas ici. Pour une question sur une ligne du bulletin : le bureau de district ou *8150.<br><button class="linkish" type="button" id="p-untag">C’est en fait une fiche de paie ordinaire</button></li>' });
        $('p-untag').addEventListener('click', function () { st.tag = 0; calc(); });
        $('p-res').hidden = false; $('p-ask').hidden = true;
        used('check', { tagmul: 1 });
        return;
      }
      var items = [], ask = [];
      function add(ok, title, text, q) { items.push([ok, title, text]); if (!ok && q) ask.push(q); }
      // 1. שכר מינימום (על השכר בלי שעות נוספות ונסיעות)
      var min = MIN_MONTH, minTxt = T({ he: '₪6,443.85 for a full-time position', en: '₪6,443.85 for a full-time job', fr: '6 443,85 ₪ à temps plein' });
      if (st.kind === 'part') { var pp = v('pct'); min = MIN_MONTH * (pp > 0 ? pp : 100) / 100; minTxt = T({ he: ils(min) + ' for the ' + (pp || 100) + '% position', en: ils(min) + ' for a ' + (pp || 100) + '% position', fr: ils(min) + ' pour un poste à ' + (pp || 100) + '\u00a0%' }); }
      if (st.kind === 'hour') { var hh = v('hours'); min = MIN_HOUR * hh; minTxt = T({ he: '₪35.40 an hour' + (hh ? ' × ' + hh + ' hours = ' + ils(min) : ''), en: '₪35.40 an hour' + (hh ? ' × ' + hh + ' hours = ' + ils(min) : ''), fr: '35,40\u00a0₪ de l’heure' + (hh ? ' × ' + hh + ' heures = ' + ils(min) : '') }); }
      if (min > 0) {
        var okMin = base >= min - 0.5;
        add(okMin, T({ he: okMin ? 'Above minimum wage' : 'Looks below minimum wage', en: okMin ? 'Above the minimum wage' : 'Looks below the minimum wage', fr: okMin ? 'Au-dessus du salaire minimum' : 'Semble inférieur au salaire minimum' }),
          T({ he: 'Pay without overtime and travel: ' + ils(base) + '. Minimum: ' + minTxt + '. (Youth and apprentices have a different minimum.)' +
            (MIN_OLD ? ' Note: this figure is from April ' + MIN_FROM + '. The minimum wage is updated every April, and there may already be a new figure (see Kol-Zchut).' : ''), en: 'Pay without overtime and travel: ' + ils(base) + '. The minimum: ' + minTxt + '. (Youth and apprentices have a different minimum.)' + (MIN_OLD ? ' Note: this figure dates from April ' + MIN_FROM + '. The minimum wage is updated every April, so there may already be a new figure (see Kol Zchut).' : ''), fr: 'Salaire hors heures supplémentaires et transport : ' + ils(base) + '. Le minimum : ' + minTxt + '. (Les jeunes et les apprentis ont un autre minimum.)' + (MIN_OLD ? ' Attention : ce chiffre date d’avril ' + MIN_FROM + '. Le salaire minimum est actualisé chaque mois d’avril, il existe peut-être déjà un nouveau chiffre (voir Kol Zchut).' : '') }),
          T({ he: 'Why is the base salary ' + ils(base) + ', when the minimum is ' + ils(min) + '?', en: 'Why is my base pay ' + ils(base) + ' when the minimum is ' + ils(min) + '?', fr: 'Pourquoi mon salaire de base est-il de ' + ils(base) + ' alors que le minimum est de ' + ils(min) + ' ?' }));
      }
      // 2. פנסיה: 6% עובד, 6.5% תגמולי מעסיק, 6% פיצויים
      var ee = v('ee'), er = v('er'), pz = v('pz');
      if (!ee && !er && !pz) {
        if (months && months < 6) add(true, T({ he: 'No pension contribution yet', en: 'No pension contribution yet', fr: 'Pas encore de versement retraite' }), T({ he: 'A new employer must start after 6 months (or from day one, if you already had a pension fund). The employer then also pays retroactively.', en: 'A new employer must start after 6 months (or from the first day if you already had a pension fund). The employer then also makes up the earlier months.', fr: 'Un nouvel employeur doit commencer après 6 mois (ou dès le premier jour si vous aviez déjà une caisse de retraite). Il complète ensuite aussi rétroactivement.' }), null);
        else add(false, T({ he: 'No pension contribution visible', en: 'No pension contribution found', fr: 'Aucun versement retraite visible' }), T({ he: 'After 6 months of work the employer must contribute to a pension. If the line is on the slip and you didn’t fill it in, you can add it.', en: 'After 6 months of work your employer must contribute to a pension. If the line is on your payslip and you did not fill it in, you can add it.', fr: 'Après 6 mois de travail, l’employeur doit cotiser pour la retraite. Si la ligne figure sur la fiche de paie et que vous ne l’avez pas remplie, ajoutez-la.' }), T({ he: 'Is a pension being contributed for me, to which fund, and since which month?', en: 'Am I getting pension contributions, to which fund, and from which month?', fr: 'Cotise-t-on pour ma retraite, auprès de quelle caisse et depuis quel mois ?' }));
      } else {
        var exp = { ee: base * 0.06, er: base * 0.065, pz: base * 0.06 };
        var low = [];
        if (ee < exp.ee - 1) low.push(T({ he: 'You ' + ils(ee) + ' (at least 6% = ' + ils(exp.ee) + ')', en: 'from you ' + ils(ee) + ' (at least 6% = ' + ils(exp.ee) + ')', fr: 'votre part ' + ils(ee) + ' (au moins 6\u00a0% = ' + ils(exp.ee) + ')' }));
        if (er < exp.er - 1) low.push(T({ he: 'Employer pension ' + ils(er) + ' (at least 6.5% = ' + ils(exp.er) + ')', en: 'employer pension ' + ils(er) + ' (at least 6.5% = ' + ils(exp.er) + ')', fr: 'retraite employeur ' + ils(er) + ' (au moins 6,5\u00a0% = ' + ils(exp.er) + ')' }));
        if (pz < exp.pz - 1) low.push(T({ he: 'Severance ' + ils(pz) + ' (at least 6% = ' + ils(exp.pz) + ')', en: 'severance ' + ils(pz) + ' (at least 6% = ' + ils(exp.pz) + ')', fr: 'indemnité ' + ils(pz) + ' (au moins 6\u00a0% = ' + ils(exp.pz) + ')' }));
        add(!low.length, T({ he: low.length ? 'The pension looks lower than the law requires' : 'Pension meets the legal minimum', en: low.length ? 'Pension looks lower than the law requires' : 'Pension meets the law', fr: low.length ? 'Les cotisations retraite semblent inférieures au minimum légal' : 'Les cotisations retraite sont conformes à la loi' }),
          low.length ? low.join(' · ') + T({ he: '. Calculated from pay without overtime and travel; sometimes the base is different.', en: '. Calculated on pay without overtime and travel; sometimes the base is different.', fr: '. Calcul sur le salaire hors heures supplémentaires et transport ; la base est parfois différente.' }) :
            T({ he: 'You ' + p1(pct(ee, base)) + ', employer pension ' + p1(pct(er, base)) + ', severance ' + p1(pct(pz, base)) + ' of salary.', en: 'From you ' + p1(pct(ee, base)) + ', employer pension ' + p1(pct(er, base)) + ', severance ' + p1(pct(pz, base)) + ' of pay.', fr: 'Votre part ' + p1(pct(ee, base)) + ', retraite employeur ' + p1(pct(er, base)) + ', indemnité ' + p1(pct(pz, base)) + ' du salaire.' }),
          T({ he: 'On what amount is the pension calculated, and why is the contribution below 6% / 6.5% / 6%?', en: 'What amount is my pension calculated on, and why is the contribution below 6% / 6.5% / 6%?', fr: 'Sur quel montant la retraite est-elle calculée, et pourquoi le versement est-il inférieur à 6 % / 6,5 % / 6 % ?' }));
      }
      // 3. קרן השתלמות (לא חובה בחוק לכולם)
      var he = v('he'), hr = v('hr');
      if (he || hr) items.push([true, T({ he: 'You have a study fund', en: 'You have a study fund', fr: 'Vous avez une keren hishtalmout' }), T({ he: 'You ' + p1(pct(he, base)) + ', employer ' + p1(pct(hr, base)) + '. Common: 2.5% from you and 7.5% from the employer. You can check its track in the “Fund tracker” tool.', en: 'From you ' + p1(pct(he, base)) + ', from your employer ' + p1(pct(hr, base)) + '. Common: 2.5% from you and 7.5% from the employer. You can check its track with the fund tracker tool (in Hebrew).', fr: 'Votre part ' + p1(pct(he, base)) + ', employeur ' + p1(pct(hr, base)) + '. Usuel : 2,5\u00a0% à votre charge et 7,5\u00a0% à la charge de l’employeur. Vous pouvez vérifier sa formule avec l’outil de suivi des fonds (en hébreu).' })]);
      else { items.push([null, T({ he: 'No study fund on the slip', en: 'No study fund on the payslip', fr: 'Pas de keren hishtalmout sur la fiche de paie' }), T({ he: 'The law doesn’t require it for all employees, but in many industries an agreement or extension order does. Worth asking.', en: 'The law does not require it for all employees, but in many sectors an agreement or extension order does. Worth asking.', fr: 'La loi ne l’impose pas à tous les salariés, mais dans de nombreuses branches une convention ou un arrêté d’extension l’exige. Cela vaut la peine de demander.' })]); ask.push(T({ he: 'Am I entitled to a study fund under the agreement or industry?', en: 'Am I entitled to a study fund under the agreement or in this sector?', fr: 'Ai-je droit à une keren hishtalmout selon la convention ou la branche ?' })); }
      // 4. חופש ומחלה
      if ($('p-vac').value === '' && $('p-sick').value === '') { items.push([null, T({ he: 'No vacation or sick day balance', en: 'No vacation and sick day balance', fr: 'Pas de solde de congés ni de maladie' }), T({ he: 'The pay slip must show your vacation and sick day balances. If it doesn’t, ask for them.', en: 'A payslip must show your vacation and sick day balances. If it does not, ask for them.', fr: 'La fiche de paie doit indiquer les soldes de jours de congé et de maladie. S’ils manquent, demandez-les.' })]); ask.push(T({ he: 'How many vacation and sick days have I accrued?', en: 'How many vacation and sick days have I accrued?', fr: 'Combien de jours de congé et de maladie ai-je cumulés ?' })); }
      else items.push([true, T({ he: 'Vacation balance ' + (v('vac') || 0) + ' days, sick ' + (v('sick') || 0) + ' days', en: 'Vacation balance ' + (v('vac') || 0) + ' days, sick ' + (v('sick') || 0) + ' days', fr: 'Solde de congés ' + (v('vac') || 0) + ' jours, maladie ' + (v('sick') || 0) + ' jours' }), T({ he: 'Sick days: 1.5 days accrue each month, up to 90. Vacation: by seniority, and in the first years at least 12 workdays a year (for a 5-day week).', en: 'Sick days: 1.5 accrue each month, up to 90. Vacation: depends on seniority, and in the first years at least 12 working days a year (in a 5-day week).', fr: 'Maladie : 1,5 jour acquis par mois, jusqu’à 90. Congés : selon l’ancienneté, et les premières années au moins 12 jours ouvrés par an (semaine de 5 jours).' })]);
      // 5. הבראה
      if (months >= 12) items.push([null, T({ he: 'Recuperation pay', en: 'Recuperation pay (havraa)', fr: 'Prime de convalescence (havraa)' }), T({ he: 'After a year on the job you’re entitled to recuperation pay, once a year or monthly. Check that it appears on the slip for the month it’s paid.', en: 'After a year on the job you are due recuperation pay, once a year or monthly. Check that it appears on the payslip of the month it is paid.', fr: 'Après un an de travail, la prime de convalescence est due, une fois par an ou chaque mois. Vérifiez qu’elle figure sur la fiche du mois où elle est versée.' })]);
      // 6. נטו
      if (n > 0) items.push([null, T({ he: 'Deducted from gross: ' + ils(g - n), en: ils(g - n) + ' was deducted from gross', fr: ils(g - n) + ' retenus sur le brut' }), T({ he: 'That’s ' + p1(pct(g - n, g)) + ': income tax, National Insurance and health tax, pension and other deductions. If much more was deducted than in other months, check your tax credit points.', en: 'That is ' + p1(pct(g - n, g)) + ': income tax, Bituach Leumi and health tax, pension and other deductions. If much more was deducted than in other months, check your tax credit points.', fr: 'Soit ' + p1(pct(g - n, g)) + ' : impôt sur le revenu, Bitouah Leoumi et cotisation santé, retraite et autres retenues. Si la retenue est bien plus forte que les autres mois, vérifiez vos points de crédit.' })]);

      var bad = items.filter(function (i) { return i[0] === false; }).length, good = items.filter(function (i) { return i[0] === true; }).length;
      $('p-big').textContent = T({ he: bad ? '⚠️ ' + (bad === 1 ? '1 thing' : bad + ' things') + ' to check' : '✅ Looks fine', en: bad ? '⚠️ ' + (bad === 1 ? 'One thing' : bad + ' things') + ' to check' : '✅ Looks fine', fr: bad ? '⚠️ ' + (bad === 1 ? 'Un point' : bad + ' points') + ' à vérifier' : '✅ Tout semble correct' });
      $('p-sub').textContent = T({ he: good + ' checks passed' + (bad ? ', ' + bad + ' to check with your employer.' : '. Worth keeping the slip.'), en: (good === 1 ? '1 check passed' : good + ' checks passed') + (bad ? ', ' + bad + ' to check with your employer.' : '. Worth saving this payslip.'), fr: (good === 1 ? '1 vérification réussie' : good + ' vérifications réussies') + (bad ? ', ' + bad + ' à revoir avec l’employeur.' : '. Pensez à enregistrer la fiche de paie.') });
      $('p-list').innerHTML = items.map(function (i) {
        var ic = i[0] === true ? '✅' : i[0] === false ? '⚠️' : 'ℹ️';
        return '<li style="border-color:' + (i[0] === false ? 'var(--bad)' : i[0] === true ? 'var(--good)' : 'var(--gold-soft)') + '"><b>' + ic + ' ' + esc(i[1]) + '</b><br>' + esc(i[2]) + '</li>';
      }).join('');
      $('p-ask-list').innerHTML = ask.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('');
      $('p-res').hidden = false; $('p-ask').hidden = !ask.length;
      used('check', { issues: bad });
    }
    // מילוי מ-PDF: מוצאים שורה לפי השם שלה בתלוש, ולוקחים את המספר האחרון בשורה (עמודת הסכום, הכי שמאלית).
    // לא ממלאים בשקט: מציגים מה נמצא, וממלאים רק מה שמסמנים.
    var PDF_F = [
      ['g', T({ he: 'ברוטו', en: 'Gross', fr: 'Brut' }), [/סה"?כ\s*(ה)?תשלומים/, /סך\s*הכו?ל\s*תשלומים/, /שכר\s*ברוטו/, /ברוטו(?!\s*ל)/, /ברוטו/]],
      ['n', T({ he: 'נטו', en: 'Net', fr: 'Net' }), [/נטו\s*לתשלום/, /שכר\s*נטו/, /לתשלום\s*נטו/, /נטו(?!\s*ל?מס)/]],
      ['er', T({ he: 'Pension, employer', en: 'Pension, employer', fr: 'Retraite, employeur' }), [/תגמולי\s*מע[בס]ידי?/, /(פנסיה|גמל).*מע[בס]יד/, /מע[בס]יד.*(פנסיה|תגמול)/]],
      ['ee', T({ he: 'Pension, you', en: 'Pension, you', fr: 'Retraite, votre part' }), [/תגמולי\s*עובד/, /(פנסיה|גמל).*עובד/, /ניכוי.*פנסיה/, /^(קרן\s*)?פנסיה(?!.*(מע[בס]יד|פיצו))/]],
      ['pz', T({ he: 'פיצויים', en: 'Severance', fr: 'Indemnité (pitsouim)' }), [/פיצויים(?!.*עובד)/]],
      ['hr', T({ he: 'Study fund, employer', en: 'Study fund, employer', fr: 'Hishtalmout, employeur' }), [/השתלמות.*מע[בס]יד/]],
      ['he', T({ he: 'Study fund, you', en: 'Study fund, you', fr: 'Hishtalmout, votre part' }), [/השתלמות.*עובד/, /השתלמות(?!.*מע[בס]יד)/]],
      ['vac', T({ he: 'Vacation balance', en: 'Vacation balance', fr: 'Solde de congés' }), [/יתרת?\s*(ימי\s*)?(חופש|חופשה)/, /חופשה.*יתרה/]],
      ['sick', T({ he: 'Sick day balance', en: 'Sick day balance', fr: 'Solde maladie' }), [/יתרת?\s*(ימי\s*)?מחלה/, /מחלה.*יתרה/]]
    ];
    // שורת שמות ("תשלומים | ניכויים | העברה לבנק") ומתחתיה שורת מספרים באותו מספר תאים – כמו בתלוש התגמולים של אגף השיקום
    var HV = [['g', T({ he: 'ברוטו', en: 'Gross', fr: 'Brut' }), /^(סה"?כ\s*)?(ה)?תשלומים$|ברוטו/], ['n', T({ he: 'נטו', en: 'Net', fr: 'Net' }), /העברה\s*לבנק|נטו/]];
    function slipFind(lines) {
      var texts = lines.map(function (L) { return L.map(function (c) { return c.t; }); }), taken = {}, found = [], have = {};
      var isNum = function (c) { return /^-?[\d,]+(\.\d+)?$/.test(c.replace(/[₪\s]/g, '')); };
      for (var i = 0; i + 1 < texts.length; i++) {
        var hd = texts[i], vl = texts[i + 1];
        if (hd.length < 2 || hd.length !== vl.length || !hd.every(function (c) { return !/\d/.test(c); }) || !vl.every(isNum)) continue;
        hd.forEach(function (c, k) {
          HV.forEach(function (h) {
            if (have[h[0]] || !h[2].test(c.trim())) return;
            var val = num(vl[k]); if (!val) return;
            have[h[0]] = 1; found.push({ k: h[0], lbl: h[1], v: val, line: c + ': ' + vl[k] });
          });
        });
        if (hd.some(function (c) { return HV.some(function (h) { return h[2].test(c.trim()); }); })) { taken[i] = taken[i + 1] = 1; }
      }
      PDF_F.forEach(function (f) {
        if (have[f[0]]) return;
        for (var r = 0; r < f[2].length; r++) {
          for (var i = 0; i < texts.length; i++) {
            if (taken[i]) continue;
            var cells = texts[i], li = cells.findIndex(function (c) { return f[2][r].test(c.replace(/[\d.,\-]/g, ' ').replace(/\s+/g, ' ').trim()); });
            if (li < 0) continue;
            var nums = [];
            cells.forEach(function (c, k) { if (k === li) return; var m = c.replace(/[^\d.,\-\s]/g, ' ').match(NUM_RE); if (m) nums = nums.concat(m); });
            if (!nums.length) { var m2 = cells[li].match(NUM_RE); if (m2) nums = m2; }
            var val = nums.length ? num(nums[nums.length - 1]) : 0;
            if (!val) continue;
            taken[i] = 1; found.push({ k: f[0], lbl: f[1], v: val, line: cells.join(' · ') }); return;
          }
        }
      });
      return found;
    }
    $('p-pdf').addEventListener('change', function () {
      var f = this.files && this.files[0]; this.value = '';
      if (!f) return;
      var box = $('p-pdf-out'); box.hidden = false; box.innerHTML = T({ he: '<p class="note">Reading the PDF…</p>', en: '<p class="note">Reading the PDF…</p>', fr: '<p class="note">Lecture du PDF…</p>' });
      pdfLines(f, function (lines, info) {
        if (info.chars < 30) { box.innerHTML = T({ he: '<p>⚠️ We found no text in the file. It looks like a scanned PDF or a photo, which can’t be read on the phone yet. Type the numbers in by hand.</p>', en: '<p>⚠️ We found no text in the file. It looks like a scanned PDF or a photo, which cannot be read on the phone yet. Type the numbers in by hand.</p>', fr: '<p>⚠️ Aucun texte trouvé dans le fichier. Il s’agit sans doute d’un PDF scanné ou d’une photo, qu’on ne peut pas encore lire sur le téléphone. Saisissez les chiffres à la main.</p>' }); used('pdf', { ok: 0 }); return; }
        var found = slipFind(lines);
        if (!found.length) { box.innerHTML = T({ he: '<p>⚠️ We read the file but didn’t recognize the pay slip lines. Type the numbers in by hand.</p>', en: '<p>⚠️ We read the file but did not recognize the payslip lines. Type the numbers in by hand.</p>', fr: '<p>⚠️ Le fichier a été lu, mais les lignes de la fiche de paie n’ont pas été reconnues. Saisissez les chiffres à la main.</p>' }); used('pdf', { ok: 0 }); return; }
        var g = (found.filter(function (x) { return x.k === 'g'; })[0] || {}).v, n = (found.filter(function (x) { return x.k === 'n'; })[0] || {}).v;
        var odd = g && n && n >= g;
        var all = lines.map(function (L) { return L.map(function (c) { return c.t; }).join(' '); }).join('\n');
        var tag = /תלוש\s*תגמולים|אגף\s*ה?שיקום/.test(all);
        var mm = all.match(/(?:לחודש|חודש)\s*:?\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})/);
        if (tag) { found = found.filter(function (x) { return x.k === 'g' || x.k === 'n'; }); found.forEach(function (x) { x.lbl = T({ he: x.k === 'g' ? 'Payments (everything paid)' : 'Into the bank', en: x.k === 'g' ? 'Payments (everything paid)' : 'Paid into the bank', fr: x.k === 'g' ? 'Versements (tout ce qui a été payé)' : 'Versé en banque' }); }); }
        box.innerHTML = (tag ? T({ he: '<p>📄 <b>This is a benefits slip from the Rehabilitation Department.</b> We’ll fill in how much was paid and how much went into the bank. Minimum wage and pension checks don’t apply to this kind of slip.</p>', en: '<p>📄 <b>This is a benefit slip from the Rehabilitation Department.</b> We will fill in how much was paid and how much reached the bank. The minimum wage and pension checks do not apply to this kind of slip.</p>', fr: '<p>📄 <b>C’est un bulletin d’allocation du département de réadaptation.</b> Nous remplirons le montant versé et le montant arrivé en banque. Les vérifications du salaire minimum et de la retraite ne concernent pas ce type de bulletin.</p>' }) : '') +
          T({ he: '<p><b>We found in the slip ' + found.length + ' numbers' + (mm ? ', from ' + mm[1] + '/' + mm[2] : '') + '.</b> Check them against the slip, uncheck whatever is wrong, and tap “Fill”.' + (info.flip ? ' (The Hebrew in the file was stored backwards, so we flipped it.)' : '') + (odd ? '<br>⚠️ Net came out higher than gross. We probably mixed up a line, please check.' : '') + '</p>',
            en: '<p><b>Numbers found on the payslip: ' + found.length + (mm ? ', for ' + mm[1] + '/' + mm[2] : '') + '.</b> Check them against the payslip, untick anything wrong, and tap the fill button.' + (info.flip ? ' (The Hebrew in the file was stored backwards, so we reversed it.)' : '') + (odd ? '<br>⚠️ Net came out higher than gross. We probably picked the wrong line, so please check.' : '') + '</p>',
            fr: '<p><b>Chiffres trouvés sur la fiche de paie : ' + found.length + (mm ? ', pour ' + mm[1] + '/' + mm[2] : '') + '.</b> Comparez avec la fiche, décochez ce qui est faux, puis appuyez sur le bouton de remplissage.' + (info.flip ? ' (L’hébreu du fichier était enregistré à l’envers, nous l’avons remis à l’endroit.)' : '') + (odd ? '<br>⚠️ Le net dépasse le brut. Nous nous sommes sans doute trompés de ligne, vérifiez.' : '') + '</p>' }) +
          '<div class="log">' + found.map(function (x, i) {
            return '<label style="display:flex;gap:.5rem;align-items:flex-start;padding:.35rem 0"><input type="checkbox" data-i="' + i + '"' + (odd && (x.k === 'g' || x.k === 'n') ? '' : ' checked') + '>' +
              '<span style="flex:1">' + esc(x.lbl) + ': <b>' + (x.k === 'vac' || x.k === 'sick' ? T({ he: x.v + ' days', en: x.v + ' days', fr: x.v + ' jours' }) : ils(x.v, 2)) + T({ he: '</b><br><small class="note">From the line: ', en: '</b><br><small class="note">From the line: ', fr: '</b><br><small class="note">Ligne : ' }) + esc(x.line.slice(0, 70)) + '</small></span></label>';
          }).join('') + '</div>' +
          T({ he: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Fill in what I checked</button>', en: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Fill in the ticked items</button>', fr: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Remplir les lignes cochées</button>' }) +
          (tag ? '' : T({ he: '<p class="note">Overtime and travel aren’t filled in automatically. If you have them, type the combined amount.</p>', en: '<p class="note">Overtime and travel are not filled in automatically. If there are any, type their combined total.</p>', fr: '<p class="note">Les heures supplémentaires et le transport ne sont pas remplis automatiquement. S’il y en a, saisissez leur total.</p>' }));
        $('p-pdf-fill').addEventListener('click', function () {
          var c = 0;
          $$('input[data-i]', box).forEach(function (cb) { if (!cb.checked) return; var x = found[+cb.getAttribute('data-i')]; $('p-' + x.k).value = String(x.v); c++; });
          st.tag = tag ? 1 : 0;
          if (mm) $('p-month').value = mm[2] + '-' + ('0' + mm[1]).slice(-2);
          box.innerHTML = T({ he: '<p>✓ We filled ' + c + ' fields' + (mm ? ', and the month ' + mm[1] + '/' + mm[2] + ' is already selected in “Slip vs. slip” below' : '') + '. You can correct any field by hand.</p>', en: '<p>✓ Fields filled: ' + c + (mm ? ', and the month ' + mm[1] + '/' + mm[2] + ' is already selected under "Month by month" below' : '') + '. You can correct any field by hand.</p>', fr: '<p>✓ Champs remplis : ' + c + (mm ? ', et le mois ' + mm[1] + '/' + mm[2] + ' est déjà sélectionné dans « D’un mois à l’autre » ci-dessous' : '') + '. Vous pouvez corriger chaque champ à la main.</p>' }); calc(); used('pdf_fill', { n: c, tagmul: tag ? 1 : 0 });
        });
        used('pdf', { ok: found.length });
      }, function () { box.innerHTML = T({ he: '<p>⚠️ We couldn’t open the file. Check your internet and try again, or type it in by hand.</p>', en: '<p>⚠️ We could not open the file. Check your internet connection and try again, or type the numbers in.</p>', fr: '<p>⚠️ Impossible d’ouvrir le fichier. Vérifiez la connexion et réessayez, ou saisissez les chiffres à la main.</p>' }); });
    });
    $('p-kind').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { setKind(b.getAttribute('data-v')); calc(); } });
    $('tlush').addEventListener('input', calc);
    // תלוש מול תלוש: שומרים כל חודש, ומשווים לחודש הקודם שנשמר
    var HF = [['g', T({ he: 'ברוטו', en: 'Gross', fr: 'Brut' })], ['n', T({ he: 'נטו', en: 'Net', fr: 'Net' })], ['x', T({ he: 'Overtime and travel', en: 'Overtime and travel', fr: 'Heures sup. et transport' })], ['ee', T({ he: 'Your pension', en: 'Your pension contribution', fr: 'Votre part retraite' })], ['er', T({ he: 'Employer pension', en: 'Employer pension', fr: 'Retraite employeur' })], ['pz', T({ he: 'פיצויים', en: 'Severance', fr: 'Indemnité (pitsouim)' })], ['he', T({ he: 'Your study fund', en: 'Your study fund share', fr: 'Votre part hishtalmout' })], ['hr', T({ he: 'Employer study fund', en: 'Employer study fund', fr: 'Hishtalmout employeur' })]];
    var MON = T({ he: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] });
    function mName(m) { var p = String(m).split('-'); return MON[+p[1] - 1] + ' ' + p[0]; }
    st.hist = st.hist || [];
    if (!$('p-month').value) { var dm = new Date(); dm.setDate(1); dm.setMonth(dm.getMonth() - 1); $('p-month').value = today(dm).slice(0, 7); }
    function drawHist() {
      var h = st.hist;
      $('p-hist-box').hidden = !h.length;
      if (!h.length) return;
      $('p-hist').innerHTML = h.slice().reverse().map(function (r, i) {
        return '<tr><td>' + mName(r.m) + '</td><td class="n">' + ils(num(r.g)) + '</td><td class="n">' + ils(num(r.n)) + '</td><td><button class="linkish" type="button" data-hdel="' + esc(r.m) + T({ he: '">Delete</button></td></tr>', en: '">Delete</button></td></tr>', fr: '">Supprimer</button></td></tr>' });
      }).join('');
      if (h.length < 2) { $('p-diff').innerHTML = T({ he: '<p class="note">Once you save another month, you’ll see here what changed.</p>', en: '<p class="note">Save one more month to see here what changed.</p>', fr: '<p class="note">Enregistrez un mois de plus pour voir ici ce qui a changé.</p>' }); return; }
      var a = h[h.length - 2], b = h[h.length - 1], lines = [];
      HF.forEach(function (f) {
        var d = num(b[f[0]]) - num(a[f[0]]);
        var nm = T({ he: st.tag && f[0] === 'g' ? 'Amount paid' : st.tag && f[0] === 'n' ? 'Amount into the bank' : f[1], en: st.tag && f[0] === 'g' ? 'Amount paid' : st.tag && f[0] === 'n' ? 'Amount paid into the bank' : f[1], fr: st.tag && f[0] === 'g' ? 'Montant versé' : st.tag && f[0] === 'n' ? 'Montant arrivé en banque' : f[1] });
        if (Math.abs(d) >= 1) lines.push(T({ he: '<li>' + nm + ' ' + (d > 0 ? 'went up' : 'went down') + ' by <b>' + ils(Math.abs(d)) + '</b> (from ' + ils(num(a[f[0]])) + ' for the ' + ils(num(b[f[0]])) + ')</li>',
          en: '<li>' + nm + ': ' + (d > 0 ? 'up' : 'down') + ' by <b>' + ils(Math.abs(d)) + '</b> (from ' + ils(num(a[f[0]])) + ' to ' + ils(num(b[f[0]])) + ')</li>',
          fr: '<li>' + nm + ' : ' + (d > 0 ? 'hausse' : 'baisse') + ' de <b>' + ils(Math.abs(d)) + '</b> (de ' + ils(num(a[f[0]])) + ' à ' + ils(num(b[f[0]])) + ')</li>' }));
      });
      var dg = num(b.g) - num(a.g), dn = num(b.n) - num(a.n), hint = '';
      if (dn <= -50 && Math.abs(dg) < 50) hint = '<p style="margin-top:.5rem">' + (T({ he: st.tag ? 'Payments barely changed, but less went into the bank. Check the slip for deductions that were added or grew.' : 'Gross barely changed, but net went down. Check the deductions on the slip: income tax (and credit points), National Insurance, and other deductions.', en: st.tag ? 'The payments hardly changed, but less reached the bank. Check the slip for deductions that were added or increased.' : 'Gross hardly changed, but net went down. Check the deductions on the payslip: income tax (and tax credit points), Bituach Leumi and other deductions.', fr: st.tag ? 'Les versements n’ont presque pas changé, mais moins est arrivé en banque. Vérifiez sur le bulletin quelles retenues ont été ajoutées ou ont augmenté.' : 'Le brut n’a presque pas changé, mais le net a baissé. Vérifiez les retenues sur la fiche : impôt sur le revenu (et points de crédit), Bitouah Leoumi et autres retenues.' })) + '</p>';
      else if (st.tag && Math.abs(dg) >= 50) hint = T({ he: '<p style="margin-top:.5rem">On a benefits slip, a big month usually means back payments or a one-off refund (medication, treatments, grant). The lines themselves appear on the slip.</p>', en: '<p style="margin-top:.5rem">On a benefit slip, a large month usually means back payments or a one-off reimbursement (medicines, treatments, a grant). The lines themselves appear on the slip.</p>', fr: '<p style="margin-top:.5rem">Sur un bulletin d’allocation, un mois élevé signifie en général des rappels ou un remboursement ponctuel (médicaments, soins, subvention). Le détail figure sur le bulletin.</p>' });
      $('p-diff').innerHTML = '<p><b>' + T({ he: mName(b.m) + ' vs. ' + mName(a.m) + ':</b></p>', en: mName(b.m) + ' vs ' + mName(a.m) + ':</b></p>', fr: mName(b.m) + ' par rapport à ' + mName(a.m) + ' :</b></p>' }) + (lines.length ? '<ul>' + lines.join('') + '</ul>' : T({ he: '<p>No change in the main numbers.</p>', en: '<p>No change in the main numbers.</p>', fr: '<p>Aucun changement dans les principaux chiffres.</p>' })) + hint;
    }
    $('p-keep').addEventListener('click', function () {
      var m = $('p-month').value;
      if (!m) { flash($('p-kept'), T({ he: 'Choose a month', en: 'Choose a month', fr: 'Choisissez un mois' })); return; }
      if (!v('g')) { flash($('p-kept'), T({ he: 'Fill in gross pay first', en: 'Fill in the gross figure first', fr: 'Saisissez d’abord le brut' })); return; }
      var r = { m: m }; HF.forEach(function (f) { r[f[0]] = SV($('p-' + f[0]).value); });
      st.hist = st.hist.filter(function (x) { return x.m !== m; }).concat([r]).sort(function (x, y) { return x.m < y.m ? -1 : 1; });
      save('tlush', st); drawHist(); flash($('p-kept'), T({ he: 'Saved the slip for ' + mName(m) + ' ✓', en: 'Payslip for ' + mName(m) + ' saved ✓', fr: 'Fiche de ' + mName(m) + ' enregistrée ✓' })); used('keep');
    });
    $('p-hist').addEventListener('click', function (e) {
      var b = e.target.closest('[data-hdel]'); if (!b) return;
      st.hist = st.hist.filter(function (x) { return x.m !== b.getAttribute('data-hdel'); }); save('tlush', st); drawHist();
    });
    drawHist();
    $('p-print').addEventListener('click', function () { used('print'); window.print(); });
    setKind(st.kind || 'full'); calc();
  })();

  // =====================================================================
  // K8 סריקת דף פירוט אשראי – קורא אקסל/CSV בדפדפן (SheetJS נטען רק כשבוחרים קובץ)
  // =====================================================================
  (function () {
    if (!$('ashrai')) return;
    var XLSX_URL = '/assets/vendor/xlsx/xlsx-0.18.5.full.min.js';
    var CATS = [
      ['סופר ומכולת', /שופרסל|רמי לוי|ויקטורי|יוחננוף|אושר עד|מגה|טיב טעם|יינות ביתן|חצי חינם|קרפור|סופר|מכולת|מינימרקט|AM:PM|פרש מרקט|קשת טעמים|נתיב החסד|ירקות|פירות|מאפ|קצב/i],
      ['דלק ורכב', /פז|דלק|סונול|דור אלון|אלון|\bטן\b|ten|yellow|ילו|מוסך|חניון|פנגו|סלופארק|cellopark|pango|כביש 6|נתיבי איילון/i],
      ['תחבורה', /רב.?קו|רכבת|אגד|דן |מטרופולין|אפיקים|גט|gett|יאנגו|yango|מונית|קווים|אקסטרה/i],
      ['תקשורת ומנויים', /פרטנר|סלקום|הוט|hot|בזק|גולן|012|019|yes|נטפליקס|netflix|spotify|ספוטיפיי|apple|google|youtube|disney|amazon prime|icloud|סלקום tv|wix|microsoft|openai|claude|anthropic|chatgpt/i],
      ['ביטוח', /ביטוח|הראל|מגדל|הפניקס|מנורה|איילון|aig|ישיר|שלמה|ליברה|ווישור|wesure/i],
      ['בריאות ופארם', /מכבי|כללית|מאוחדת|לאומית|סופר.?פארם|ניו.?פארם|\bבי\b|be |בית מרקחת|אופטיק|רופא|מרפא|שיניים/i],
      ['חשבונות הבית', /חברת החשמל|חשמל|תאגיד|מי |מים|ארנונה|עיריי|מועצה|גז|אמישראגז|סופרגז|פזגז|ועד בית/i],
      ['אוכל בחוץ', /מסעד|קפה|ארומה|קפה קפה|גרג|פיצ|בורגר|מקדונלד|שווארמה|פלאפל|סושי|wolt|וולט|תן ביס|10bis|סיבוס|cibus|מאפה|גלידה/i],
      ['ביגוד והנעלה', /קסטרו|פוקס|fox|h&m|zara|זארה|טרמינל|terminal|גולף|רנואר|אמריקן איגל|נעלי|shoes|הודיס|גלי|מנגו|קרביץ|נקסט|next/i],
      ['קניות אונליין', /aliexpress|עלי אקספרס|amazon|אמזון|ebay|shein|temu|טמו|iherb|asos|paypal|פייפאל/i],
      ['בית וחשמל', /איקאה|ikea|ace|אייס|הום סנטר|ks?p|באג|מחסני חשמל|שקם|ביתילי|טמבור|ריהוט|כלי בית|מקס סטוק|מקס סטוק|max stock/i],
      ['חינוך וילדים', /גן |צהרון|בית ספר|ביה"ס|חוג|קייטנ|צעצוע|טויס|toys|ספרים|סטימצקי|צומת ספרים|מכללה|אוניברסיט/i]
    ];
    var SUBS = /netflix|נטפליקס|spotify|ספוטיפיי|apple\.com|icloud|google|youtube|disney|amazon prime|yes|hot|פרטנר|סלקום|בזק|גולן|012|019|ביטוח|הוראת קבע|מנוי|חדר כושר|הולמס פלייס|openai|claude|chatgpt|microsoft|wix|dropbox|canva/i;
    var st = load('ashrai', null) || { tx: [] };   // tx: [{d:'2026-10', n, a, c, r(קבע), p(תשלומים)}]

    function loadXlsx(cb) {
      if (window.XLSX) return cb();
      var s = document.createElement('script'); s.src = XLSX_URL;
      var over = false, tm = setTimeout(function () { bad(); }, 20000);   // תקוע או דף חסימה: הודעה, לא המתנה בלי סוף
      function bad() { if (over) return; over = true; clearTimeout(tm); s.remove(); flash($('a-msg'), 'We couldn’t load the Excel reader. Check your internet and try again.'); }
      s.onload = function () { if (over) return; if (!window.XLSX) return bad(); over = true; clearTimeout(tm); cb(); };
      s.onerror = bad;
      document.head.appendChild(s);
    }
    function catOf(name, given) {
      if (given) return String(given).trim();
      for (var i = 0; i < CATS.length; i++) if (CATS[i][1].test(name)) return CATS[i][0];
      return 'Other';
    }
    function monthOf(v) {
      if (typeof v === 'number' && v > 30000 && v < 80000) { var d = new Date(Math.round((v - 25569) * 864e5)); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2); }
      if (v instanceof Date) return v.getFullYear() + '-' + ('0' + (v.getMonth() + 1)).slice(-2);
      var m = String(v || '').match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
      if (m) { var y = +m[3]; if (y < 100) y += 2000; return y + '-' + ('0' + m[2]).slice(-2); }
      m = String(v || '').match(/(\d{4})-(\d{2})/);
      return m ? m[1] + '-' + m[2] : '';
    }
    // מוצאים שורת כותרת (שם עסק + סכום), ואז עמודות: תאריך, שם, סכום חיוב, קטגוריה, סוג עסקה
    function parseRows(rows) {
      var out = [], h = null;
      rows.forEach(function (r) {
        r = r || [];
        var cells = r.map(function (c) { return String(c == null ? '' : c).trim(); });
        var name = cells.findIndex(function (c) { return /בית.?ה?עסק|שם ה?עסק|תיאור|פירוט|merchant|description/i.test(c); });
        var amtI = cells.findIndex(function (c) { return /סכום/.test(c); });
        if (name > -1 && amtI > -1) {
          var charge = cells.findIndex(function (c) { return /סכום.*חיוב|סכום לחיוב|חיוב בש/.test(c); });
          h = { n: name, a: charge > -1 ? charge : amtI, d: cells.findIndex(function (c) { return /תאריך/.test(c); }),
            c: cells.findIndex(function (c) { return /^(ענף|קטגוריה)/.test(c); }), t: cells.findIndex(function (c) { return /סוג/.test(c); }),
            x: cells.findIndex(function (c) { return /הערות|פירוט נוסף/.test(c); }) };
          return;
        }
        if (!h) return;
        var n = cells[h.n], a = num(r[h.a]);
        if (!n || !a || /סה"?כ|סך הכל|total/i.test(n)) return;
        var extra = (h.t > -1 ? cells[h.t] : '') + ' ' + (h.x > -1 ? cells[h.x] : '');
        out.push({ d: h.d > -1 ? monthOf(r[h.d]) : '', n: n.replace(/\s+/g, ' ').slice(0, 60), a: Math.round(a * 100) / 100,
          c: catOf(n, h.c > -1 ? cells[h.c] : ''), r: /קבע/.test(extra) ? 1 : 0, p: /תשלום|תשלומים/.test(extra) ? 1 : 0 });
      });
      return out;
    }
    function addTx(list, label) {
      if (!list.length) { flash($('a-msg'), 'No charges found in file ' + label + '. You need a statement file with “שם בית העסק” (business name) and “סכום” (amount) columns.'); return 0; }
      var months = {}; list.forEach(function (t) { months[t.d] = 1; });
      st.tx = st.tx.filter(function (t) { return !months[t.d]; }).concat(list);   // חודש שנטען שוב מחליף את הקודם
      st.tx.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      save('ashrai', st); return list.length;
    }
    function readFile(f, done) {
      var rd = new FileReader();
      if (/\.csv$/i.test(f.name)) {
        rd.onload = function () {
          var rows = String(rd.result).split(/\r?\n/).map(function (line) {
            var res = [], cur = '', q = false;
            for (var i = 0; i < line.length; i++) { var ch = line[i]; if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (ch === ',' && !q) { res.push(cur); cur = ''; } else cur += ch; }
            res.push(cur); return res;
          });
          done(parseRows(rows));
        };
        rd.readAsText(f, 'utf-8');
      } else {
        rd.onload = function () {
          loadXlsx(function () {
            try {
              var wb = window.XLSX.read(new Uint8Array(rd.result), { type: 'array', cellDates: false });
              var all = [];
              wb.SheetNames.forEach(function (sn) { all = all.concat(parseRows(window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }))); });
              done(all);
            } catch (e) { done([]); }
          });
        };
        rd.readAsArrayBuffer(f);
      }
    }
    // PDF: לא סומכים על מיקום העמודות (כותרת ממורכזת, סכום צמוד לימין). מפרקים כל שורה לפי תוכן:
    // תאריך, סכומים (מספר עם נקודה עשרונית, או תא שכולו מספר), וטקסט. הטקסט הראשון = שם העסק, השאר = הערות.
    // אם יש כמה סכומים, לוקחים את זה שבמקום של "סכום חיוב" בכותרת.
    var MONEY = /^-?(\d{1,3}(,\d{3})+|\d+)\.\d{1,2}$/, INT = /^-?(\d{1,3}(,\d{3})+|\d+)$/, DATE = /\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}/;
    function pdfTx(lines) {
      var out = [], ci = -1;
      lines.forEach(function (L) {
        var t = L.map(function (c) { return c.t; }), all = t.join(' | ');
        if (/בית.?ה?עסק|שם ה?עסק|תיאור|merchant|description/i.test(all) && /סכום/.test(all) && !DATE.test(all)) {
          var am = all.match(/סכום\s*[^\s|]*/g) || [];
          ci = am.findIndex(function (x) { return /חיוב/.test(x); }); if (ci < 0) ci = am.length - 1;
          return;
        }
        if (ci < 0) return;
        var d = '', money = [], texts = [];
        t.forEach(function (cell) {
          var tok = cell.split(' '), rest = [];
          var pureNum = tok.every(function (w) { return MONEY.test(w) || INT.test(w) || w === '₪'; });
          tok.forEach(function (w) {
            if (!d && DATE.test(w)) { d = monthOf(w); return; }
            if (MONEY.test(w) || (pureNum && INT.test(w))) { money.push(num(w)); return; }
            if (w === '₪') return;
            rest.push(w);
          });
          if (rest.join('').trim()) texts.push(rest.join(' ').trim());
        });
        if (!money.length || !texts.length) return;
        var n = texts[0], extra = texts.slice(1).join(' ');
        if (/סה"?כ|סך הכל|total|יתרה/i.test(n)) return;
        var a = money[Math.min(ci, money.length - 1)];
        if (!a) return;
        out.push({ d: d, n: n.slice(0, 60), a: Math.round(a * 100) / 100, c: catOf(n, ''), r: /קבע/.test(extra) ? 1 : 0, p: /תשלום|תשלומים/.test(extra) ? 1 : 0 });
      });
      return out;
    }
    // res: [{f: שם הקובץ, list, info}] – כמה קבצים ביחד, אישור אחד לכולם
    function pdfPreview(res) {
      var box = $('a-pdf-out'); box.hidden = false;
      var list = [], notes = [], flip = false;
      res.forEach(function (r) {
        if (r.err) notes.push('⚠️ ' + esc(r.f) + ': we couldn’t open the file.');
        else if (r.info.chars < 30) notes.push('⚠️ ' + esc(r.f) + ': it has no text. It looks like a scanned PDF or a photo, which can’t be read on the phone yet.');
        else if (!r.list.length) notes.push('⚠️ ' + esc(r.f) + ': no charges table found (“שם בית העסק” and “סכום” columns).');
        else { notes.push('✓ ' + esc(r.f) + ': ' + r.list.length + ' charges'); list = list.concat(r.list); flip = flip || r.info.flip; }
      });
      if (!list.length) { box.innerHTML = '<p>' + notes.join('<br>') + '</p><p class="note">Best option: an Excel file from the credit card company’s website.</p>'; return; }
      var tot = list.reduce(function (s, t) { return s + t.a; }, 0), noDate = list.filter(function (t) { return !t.d; }).length;
      var ms = {}; list.forEach(function (t) { if (t.d) ms[t.d] = 1; });
      var fname = res.length > 1 ? res.length + ' files' : res[0].f;
      box.innerHTML = '<p><b>We found in the PDF ' + list.length + ' charges, totaling ' + ils(tot, 2) + (Object.keys(ms).length > 1 ? ', across ' + Object.keys(ms).length + ' months' : '') + '.</b> Check that it looks right against the statement, then tap “Add”.' + (flip ? ' (The Hebrew in the file was stored backwards, so we flipped it.)' : '') + (noDate ? '<br>⚠️ For ' + noDate + ' charges we found no date.' : '') + '</p>' +
        (res.length > 1 || notes.some(function (n) { return n.charAt(0) === '⚠'; }) ? '<p class="note">' + notes.join('<br>') + '</p>' : '') +
        '<div class="log">' + list.slice(0, 8).map(function (t) { return '<div><span>' + esc(t.n) + ' <small class="note">· ' + esc(t.d || 'No date') + (t.r ? ' · Standing order' : '') + (t.p ? ' · Installments' : '') + '</small></span><b>' + ils(t.a, 2) + '</b></div>'; }).join('') +
        (list.length > 8 ? '<div><span class="note">And ' + (list.length - 8) + '…</span></div>' : '') + '</div>' +
        '<button class="big-btn" type="button" id="a-pdf-ok" style="margin-top:.6rem">Looks right – add</button>' +
        '<button class="add" type="button" id="a-pdf-no">Wrong – cancel</button>';
      $('a-pdf-ok').addEventListener('click', function () {
        if (st.demo) { st.tx = []; st.demo = 0; }
        var got = addTx(list, fname); box.hidden = true; box.innerHTML = '';
        if (got) { flash($('a-msg'), 'Added ' + got + ' charges from the PDF ✓'); used('upload', { rows: got, pdf: 1 }); }
        draw();
      });
      $('a-pdf-no').addEventListener('click', function () { box.hidden = true; box.innerHTML = ''; used('pdf_no'); });
    }
    $('a-file').addEventListener('change', function () {
      var files = Array.prototype.slice.call(this.files || []), got = 0;
      var pdfs = files.filter(function (f) { return /\.pdf$/i.test(f.name) || f.type === 'application/pdf'; });
      files = files.filter(function (f) { return pdfs.indexOf(f) < 0; });
      var left = files.length;
      // כמה PDF: קוראים אחד אחרי השני (חוסך זיכרון בטלפון), ואז תצוגה אחת לאישור
      if (pdfs.length) {
        var res = [], pi = 0;
        $('a-pdf-out').hidden = false;
        (function next() {
          if (pi >= pdfs.length) { pdfPreview(res); used('pdf', { files: pdfs.length }); return; }
          var f = pdfs[pi++];
          $('a-pdf-out').innerHTML = '<p class="note">Reading the PDF' + (pdfs.length > 1 ? ' (' + pi + ' of ' + pdfs.length + ')' : '') + '…</p>';
          pdfLines(f, function (lines, info) { res.push({ f: f.name, list: pdfTx(lines), info: info }); next(); },
            function () { res.push({ f: f.name, err: 1, list: [], info: {} }); next(); });
        })();
      }
      if (!left) { this.value = ''; return; }
      flash($('a-msg'), 'Reading…');
      files.forEach(function (f) {
        readFile(f, function (list) {
          if (st.demo && list.length) { st.tx = []; st.demo = 0; }
          got += addTx(list, f.name);
          if (--left === 0) { if (got) { flash($('a-msg'), 'Read ' + got + ' charges ✓'); used('upload', { rows: got }); } draw(); }
        });
      });
      this.value = '';
    });
    $('a-demo').addEventListener('click', function () {
      var D = [['שופרסל דיל', 612], ['רמי לוי', 845.4], ['פז ', 320], ['נטפליקס', 54.9], ['ספוטיפיי', 21.9], ['פרטנר תקשורת', 89, 1], ['הראל ביטוח', 212, 1], ['ארומה', 46], ['וולט', 118], ['סופר-פארם', 164.5], ['חברת החשמל', 410, 1], ['עלי אקספרס', 73.2], ['קסטרו', 239, 0, 1], ['רב-קו', 50], ['חדר כושר', 199, 1], ['איקאה', 129, 0, 1]];
      var list = [];
      ['2026-09', '2026-10'].forEach(function (m, mi) {
        D.forEach(function (x) { list.push({ d: m, n: x[0].trim(), a: Math.round(x[1] * (mi || x[2] || SUBS.test(x[0]) ? 1 : 0.9) * 100) / 100, c: catOf(x[0], ''), r: x[2] || 0, p: x[3] || 0 }); });
      });
      st.tx = list; st.demo = 1; save('ashrai', st); flash($('a-msg'), 'This is an example. When you upload a real file, it will replace it.'); used('demo'); draw();
    });
    function draw() {
      if (!st.tx.length) { $('a-out').hidden = true; return; }
      $('a-out').hidden = false;
      var months = []; st.tx.forEach(function (t) { if (months.indexOf(t.d) < 0) months.push(t.d); });
      months.sort();
      var last = months[months.length - 1], prevM = months.length > 1 ? months[months.length - 2] : null;
      var cur = st.tx.filter(function (t) { return t.d === last; });
      var total = cur.reduce(function (s, t) { return s + t.a; }, 0);
      var mName = function (m) { if (!m) return 'No date'; var p = m.split('-'); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+p[1] - 1] + ' ' + p[0]; };
      $('a-lbl').textContent = 'Total ' + mName(last);
      $('a-total').textContent = ils(total);
      // לפי קטגוריה
      var cats = {}; cur.forEach(function (t) { cats[t.c] = (cats[t.c] || 0) + t.a; });
      var catArr = Object.keys(cats).map(function (k) { return [k, cats[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
      $('a-cats').innerHTML = catArr.map(function (c) {
        var w = total > 0 ? Math.max(2, c[1] / total * 100) : 0;
        return '<div class="yk"><div class="yk-top"><b>' + esc(c[0]) + '</b><span class="n">' + ils(c[1]) + '</span></div><div class="bar2"><i style="width:' + w + '%;background:var(--gold)"></i></div><span class="note">' + Math.round(c[1] / total * 100) + '% of the month</span></div>';
      }).join('');
      // לפי עסק
      var biz = {}; cur.forEach(function (t) { biz[t.n] = (biz[t.n] || 0) + t.a; });
      var bizArr = Object.keys(biz).map(function (k) { return [k, biz[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
      $('a-top').innerHTML = bizArr.slice(0, 10).map(function (b) { return '<div><span>' + esc(b[0]) + '</span><b>' + ils(b[1]) + '</b></div>'; }).join('');
      // חוזרים: הוראת קבע / מנוי מוכר / אותו עסק ביותר מחודש
      // אותו עסק בחודש אחר, בסכום כמעט זהה (עד 5% הבדל) = חוזר. סופר ודלק לא נחשבים חוזרים גם אם חוזרים.
      var inMonths = {};
      st.tx.forEach(function (t) {
        if (t.d === last || /סופר|דלק|אוכל/.test(t.c)) return;
        cur.forEach(function (c) { if (c.n === t.n && Math.abs(c.a - t.a) <= Math.max(1, c.a * 0.05)) inMonths[t.n] = 1; });
      });
      var recSeen = {}, recs = [];
      cur.forEach(function (t) {
        if (recSeen[t.n]) return;
        var why = t.r ? 'Standing order' : SUBS.test(t.n) ? 'Looks like a subscription' : inMonths[t.n] ? 'Repeats every month' : '';
        if (why && !t.p) { recSeen[t.n] = 1; recs.push([t.n, t.a, why]); }
      });
      var recSum = recs.reduce(function (s, r) { return s + r[1]; }, 0);
      st.recs = recs.map(function (r) { return { n: r[0], a: r[1] }; }); save('ashrai', st);
      $('a-send').hidden = !recs.length;
      $('a-recs').innerHTML = recs.length ? recs.map(function (r) { return '<div><span>' + esc(r[0]) + ' <small class="note">· ' + r[2] + '</small></span><b>' + ils(r[1]) + '</b></div>'; }).join('') : '<div><span>No recurring charges found. With a file for another month it will be easier.</span></div>';
      var pays = cur.filter(function (t) { return t.p; });
      $('a-n').textContent = cur.length; $('a-rec').textContent = ils(recSum); $('a-pay').textContent = pays.length;
      // חודש מול חודש
      var tot = {}; st.tx.forEach(function (t) { tot[t.d] = (tot[t.d] || 0) + t.a; });
      $('a-months-box').hidden = months.length < 2;
      $('a-months').innerHTML = months.slice(-6).map(function (m) { return '<div><span>' + mName(m) + '</span><b>' + ils(tot[m]) + '</b></div>'; }).join('');
      var diff = prevM ? total - tot[prevM] : null;
      $('a-sub').textContent = st.demo ? 'Example only' : (diff == null ? '' : (diff > 0 ? 'Up by ' + ils(diff) : 'Down by ' + ils(-diff)) + ' from ' + mName(prevM));
      // 5 שורות מסקנה
      var lines = [];
      if (catArr[0]) lines.push('Most of it went on <b>' + esc(catArr[0][0]) + '</b>: ' + ils(catArr[0][1]) + ' (' + Math.round(catArr[0][1] / total * 100) + '%).');
      if (bizArr[0]) lines.push('The priciest business this month: <b>' + esc(bizArr[0][0]) + '</b>, ' + ils(bizArr[0][1]) + '.');
      if (recs.length) lines.push('<b>' + recs.length + ' recurring charges</b> take ' + ils(recSum) + ' a month, ' + ils(recSum * 12) + ' a year.');
      if (prevM) {
        var pc = {}; st.tx.filter(function (t) { return t.d === prevM; }).forEach(function (t) { pc[t.c] = (pc[t.c] || 0) + t.a; });
        var up = catArr.map(function (c) { return [c[0], c[1] - (pc[c[0]] || 0)]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
        lines.push('Compared with ' + mName(prevM) + ': ' + (diff > 0 ? 'up' : 'down') + ' by ' + ils(Math.abs(diff)) + '.' + (up && up[1] > 50 ? ' Biggest increase: ' + esc(up[0]) + ' (+' + ils(up[1]) + ').' : ''));
      }
      if (pays.length) lines.push('<b>' + pays.length + ' installment charges</b> continue into the coming months.');
      $('a-sum5').innerHTML = '<b>In short</b><ul>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>';
    }
    // מעבירים את החיובים החוזרים לכלי המנויים ולכלי ההוצאות לאורך השנה, בלי כפילויות (לפי שם)
    $('a-send').addEventListener('click', function () {
      if (st.demo) { flash($('a-msg2'), 'This is an example. Transfer after you upload a real file.'); return; }
      var r = recsTo(st.recs || []);
      flash($('a-msg2'), r.m + r.s ? 'Added ' + r.m + ' to “What it really costs me” and ' + r.s + ' to “Fixed expenses over the year” ✓' : 'Everything is already in both tools ✓');
      used('send', { n: r.m + r.s });
    });
    $('a-csv').addEventListener('click', function () {
      var rows = [['1 month', 'עסק', 'סכום', 'Category', 'Standing order', 'תשלומים']];
      st.tx.forEach(function (t) { rows.push([t.d, t.n, t.a, t.c, t.r ? 'Yes' : '', t.p ? 'Yes' : '']); });
      csvDownload('Credit card details', rows); used('csv');
    });
    draw();
  })();

  // =====================================================================
  // K10 מעקב קרנות השתלמות וגמל – נתוני גמל נט (/kesef/kranot.json, מתעדכן פעם בחודש ב-GitHub Action)
  // =====================================================================
  (function () {
    if (!$('kranot')) return;
    var KINDS = [['קרנות השתלמות', 'Study funds'], ['תגמולים ואישית לפיצויים', 'Provident fund'], ['קופת גמל להשקעה', 'Investment provident fund'], ['קופת גמל להשקעה - חסכון לילד', 'Child savings'],
      ['קרן פנסיה מקיפה', 'פנסיה'], ['קרן פנסיה כללית (משלימה)', 'Supplementary pension']];
    var YEAR = 365 * 864e5;
    function isPen(k) { return /פנסיה/.test(k); }
    function ago(d) { var t = Date.parse(d); return isFinite(t) ? Date.now() - t : 0; }
    var st = load('kranot', null) || { kind: KINDS[0][0], fund: null, mine: [] };
    var D = null, byId = {};
    function pc(v, sign) { return v == null ? '-' : (sign && v > 0 ? '+' : '') + v.toLocaleString('en-GB', { maximumFractionDigits: 2 }) + '%'; }
    function median(a) { a = a.filter(function (x) { return x != null; }).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
    function rank(list, key, val, lowBetter) {
      var a = list.map(function (f) { return f[key]; }).filter(function (x) { return x != null; });
      if (val == null || !a.length) return '-';
      var better = a.filter(function (x) { return lowBetter ? x < val : x > val; }).length;
      return (better + 1) + ' of ' + a.length;
    }
    function per(p) { var s = String(p); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+s.slice(4) - 1] + ' ' + s.slice(0, 4); }
    function drawKinds() {
      $('f-kind').innerHTML = KINDS.map(function (k) { return '<button type="button" data-k="' + esc(k[0]) + '" aria-pressed="' + (st.kind === k[0]) + '">' + k[1] + '</button>'; }).join('');
    }
    // שמות בתעתיק לטיני בדפים המתורגמים (kranot-names.json); בדף העברי NM נשאר ריק
    var NM = null, LI = 0;
    function co(c) { return NM && NM.co[c] || c; }
    function sp(x) { return NM && NM.sp[x] ? NM.sp[x][LI] : x; }
    function nm(f) { return NM ? sp(f.s) + (f.ss && f.ss !== f.s ? ', ' + sp(f.ss) : '') + ' · No. ' + f.i : f.n; }
    function drawCorps() {
      var corps = {}; D.funds.forEach(function (f) { if (f.k === st.kind) corps[f.c] = (corps[f.c] || 0) + 1; });
      var names = Object.keys(corps).sort(function (a, b) { return co(a).localeCompare(co(b), NM ? 'en' : 'he'); });
      var cur = st.fund && byId[st.fund] && byId[st.fund].k === st.kind ? byId[st.fund].c : '';
      $('f-corp').innerHTML = '<option value="">Choose a company…</option>' + names.map(function (n) { return '<option value="' + esc(n).replace(/"/g, '&quot;') + '"' + (n === cur ? ' selected' : '') + '>' + esc(co(n)) + '</option>'; }).join('');
      drawFunds();
    }
    function drawFunds() {
      var c = $('f-corp').value;
      var list = D.funds.filter(function (f) { return f.k === st.kind && f.c === c; });
      $('f-fund').innerHTML = '<option value="">' + (c ? 'Choose a track…' : 'Company first') + '</option>' + list.map(function (f) { return '<option value="' + f.i + '"' + (f.i === st.fund ? ' selected' : '') + '>' + esc(nm(f)) + '</option>'; }).join('');
      show();
    }
    function show() {
      var f = byId[$('f-fund').value];
      $('f-out').hidden = !f;
      if (!f) return;
      st.fund = f.i; save('kranot', st);
      // דומים: אותו סוג, אותה התמחות ותת-התמחות, פתוח לכלל האוכלוסייה (ותמיד כולל את שלך)
      var grp = D.funds.filter(function (g) { return g.k === f.k && g.s === f.s && g.ss === f.ss && (g.p === 'כלל האוכלוסיה' || g.i === f.i); });
      $('f-name').textContent = co(f.c) + ' · ' + nm(f);
      $('f-y1').textContent = pc(f.y1 != null ? f.y1 : f.ytd, true);
      $('f-sub').textContent = (f.y1 != null ? 'Return over the last 12 months' : 'Year-to-date return') + ', through ' + per(D.period) + '. After management fees.';
      $('f-y3').textContent = pc(f.y3); $('f-y5').textContent = pc(f.y5); $('f-fee').textContent = pc(f.f);
      $('f-grp').textContent = 'Comparison with ' + grp.length + ' tracks of the same type: ' + (sp(f.s) + (f.ss && f.ss !== f.s ? ', ' + sp(f.ss) : '')) + '. Rank 1 = highest return, or lowest management fee.' +
        (isPen(f.k) ? ' In pensions the specialization is set by the track name. The fees here are the fund average; each member has their own fee (see the annual statement).' : '');
      var mine = st.mine.filter(function (m) { return m.i === f.i; })[0];
      $('f-old').hidden = !(mine && ago(mine.d) >= YEAR);
      var rows = [['12 months', 'y1', false], ['3 years, per year', 'y3', false], ['5 years, per year', 'y5', false], ['Fee on balance', 'f', true]];
      if (isPen(f.k)) rows.push(['Fee on deposits', 'fd', true]);
      $('f-cmp').innerHTML = rows.map(function (r) {
        var me = f[r[1]], md = median(grp.map(function (g) { return g[r[1]]; }));
        var cls = me == null || md == null ? '' : ((r[2] ? me < md : me > md) ? 'down' : (me === md ? '' : 'up'));
        return '<tr><td>' + r[0] + '</td><td class="n ' + cls + '">' + pc(me) + '</td><td class="n">' + pc(md) + '</td><td>' + rank(grp, r[1], me, r[2]) + '</td></tr>';
      }).join('');
      $('f-all').innerHTML = grp.slice().sort(function (a, b) { return (b.y5 == null ? -99 : b.y5) - (a.y5 == null ? -99 : a.y5); }).map(function (g) {
        return '<tr' + (g.i === f.i ? ' style="background:rgba(220,183,99,.15)"' : '') + '><td>' + esc(co(g.c)) + '<br><small class="note">' + esc(nm(g)) + '</small></td><td class="n">' + pc(g.y5) + '</td><td class="n">' + pc(g.y1) + '</td><td class="n">' + pc(g.f) + '</td></tr>';
      }).join('');
      $('f-liq-box').hidden = f.k !== 'קרנות השתלמות';
      $('f-myfee').placeholder = f.f != null ? String(f.f) : '';
      // סימון: המסלול בחצי התחתון (תשואה ל-5 שנים, או 12 חודשים אם אין) או דמי ניהול מעל האמצע. רק נתון, לא המלצה.
      var fl = flags(f);
      $('f-flag').hidden = !fl.length;
      $('f-flag').innerHTML = fl.length ? '<b>📊 Worth knowing</b><ul>' + fl.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p class="note">This is only past data, not a recommendation to switch. A good question for the company or a licensed pension advisor: why, and what are the options.</p>' : '';
      cost(); liq();
      used('view', { kind: f.k });
    }
    function cost() {
      var f = byId[st.fund]; if (!f) return;
      st.bal = $('f-bal').value; st.myfee = $('f-myfee').value; save('kranot', st);
      var bal = num(st.bal), fee = st.myfee !== '' ? num(st.myfee) : f.f;
      if (!bal) { $('f-cost').textContent = 'Type how much is in the fund to see how much the management fees take each year.'; return; }
      var y = bal * (fee || 0) / 100, ten = 0, b = bal;
      for (var i = 0; i < 10; i++) { ten += b * (fee || 0) / 100; b *= 1.04; }   // הנחה: 4% תשואה בשנה, בלי הפקדות
      $('f-cost').innerHTML = 'At ' + pc(fee) + ' management fee: about <b>' + ils(y) + ' a year</b>. Over 10 years, if the fund grows 4% a year with no further deposits: about ' + ils(ten) + '. Every 0.1% less = about ' + ils(bal * 0.001) + ' a year.' +
        (isPen(f.k) ? '<br>Pensions also charge a fee on every deposit' + (f.fd != null ? ' (average for this track: ' + pc(f.fd) + ')' : '') + '. For example, on a ₪1,000 monthly deposit, every 1% = ₪120 a year.' : '');
    }
    function liq() {
      st.open = $('f-open').value; save('kranot', st);
      var y = Math.round(num(st.open)), now = new Date().getFullYear();
      if (!y || y < 1970 || y > now) { $('f-liq').textContent = 'A study fund is usually liquid 6 years after it was opened (3 years if withdrawn for studies, or at retirement age).'; return; }
      $('f-liq').innerHTML = y + 6 <= now ? '✅ The fund is already liquid (opened more than 6 years ago). You can withdraw, or leave it and keep saving.' : 'The fund will be liquid around <b>' + (y + 6) + '</b>, ' + (y + 6 - now === 1 ? '1 more year' : 'in ' + (y + 6 - now) + ' years') + '. (The exact date appears in the annual statement.)';
    }
    function group(f) { return D.funds.filter(function (g) { return g.k === f.k && g.s === f.s && g.ss === f.ss && (g.p === 'כלל האוכלוסיה' || g.i === f.i); }); }
    function flags(f) {
      var grp = group(f), out = [];
      if (grp.length < 4) return out;
      var k = f.y5 != null ? 'y5' : f.y1 != null ? 'y1' : null, lbl = k === 'y5' ? 'in average 5-year return' : 'in 12-month return';
      if (k) {
        var a = grp.map(function (g) { return g[k]; }).filter(function (x) { return x != null; });
        var better = a.filter(function (x) { return x > f[k]; }).length;
        if (a.length >= 4 && better + 1 > Math.ceil(a.length / 2)) out.push('The track is ' + lbl + ' in the bottom half: rank ' + (better + 1) + ' of ' + a.length + ' similar tracks.');
      }
      var md = median(grp.map(function (g) { return g.f; }));
      if (f.f != null && md != null && f.f > md + 0.01) out.push('The average management fee in this track (' + pc(f.f) + ') is above the market median (' + pc(md) + '). Your own fee appears in the annual statement.');
      return out;
    }
    function drawMine() {
      $('f-mine-box').hidden = !st.mine.length;
      // בדיקה שנתית: קרן שנשמרה לפני שנה ויותר מקבלת תזכורת. שמירה מחדש מאפסת אותה.
      var old = st.mine.filter(function (m) { return ago(m.d) >= YEAR; }).length;
      $('f-mine-old').hidden = !old;
      $('f-mine-old').innerHTML = old ? '⏰ <b>A year has passed</b> since you saved ' + (old === 1 ? 'one fund' : old + ' funds') + '. Worth checking again: tap the fund, take a look, and save again.' : '';
      $('f-mine').innerHTML = st.mine.map(function (m) {
        var f = byId[m.i], late = ago(m.d) >= YEAR;
        var low = f && flags(f).length;
        return '<div><span><a href="#" class="gold" data-open="' + m.i + '">' + esc(f ? co(f.c) + ' · ' + nm(f) : 'Track ' + m.i) + '</a><br><small class="note">Saved ' + esc(m.d) + (late ? ' · <b style="color:var(--bad)">A year has passed, worth checking again</b>' : '') + (low ? ' · 📊 Something to know' : '') + '</small></span><b>' + (f ? pc(f.y1, true) : '-') + '</b></div>';
      }).join('');
    }
    $('f-kind').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.kind = b.getAttribute('data-k'); st.fund = null; drawKinds(); drawCorps(); });
    $('f-corp').addEventListener('change', drawFunds);
    $('f-fund').addEventListener('change', show);
    $('f-bal').addEventListener('input', cost); $('f-myfee').addEventListener('input', cost); $('f-open').addEventListener('input', liq);
    $('f-keep').addEventListener('click', function () {
      if (!st.fund) return;
      st.mine = st.mine.filter(function (m) { return m.i !== st.fund; }).concat([{ i: st.fund, d: today() }]);
      save('kranot', st); drawMine(); $('f-old').hidden = true; flash($('f-saved'), 'Saved. In a year a reminder to check again will appear here ✓'); used('keep');
    });
    $('f-mine').addEventListener('click', function (e) {
      var a = e.target.closest('[data-open]'); if (!a) return; e.preventDefault();
      var f = byId[a.getAttribute('data-open')]; if (!f) return;
      st.kind = f.k; st.fund = f.i; drawKinds(); drawCorps(); $('f-out').scrollIntoView({ behavior: 'smooth' });
    });
    ['bal', 'myfee', 'open'].forEach(function (k) { if (st[k] != null) $('f-' + k).value = st[k]; });
    drawKinds();
    Promise.all(['/kesef/kranot.json', '/kesef/kranot-names.json'].map(function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.json(); }); })).then(function (x) {
      var d = x[0]; NM = x[1]; D = d; d.funds.forEach(function (f) { byId[f.i] = f; });
      $('f-src').textContent = 'Data: Gemel Net, Pension Net (data.gov.il)' + ', as of ' + per(d.period) + '. ' + d.funds.length + ' tracks.';
      drawCorps(); drawMine();
    }).catch(function () { $('f-src').textContent = 'We couldn’t load the data. Check your internet and refresh.'; });
  })();

  // =====================================================================
  // K7 כמה הגיוני לשלם על זה? – מחירי סופר מקבצי שקיפות המחירים (/kesef/mechir.json, מתעדכן פעם בשבוע ב-GitHub Action)
  // =====================================================================
  (function () {
    if (!$('mechir')) return;
    var D = null, cur = null, timer = null;
    // שורה: [ברקוד, שם, הכי זול, אמצע, [מחיר לכל רשת], הכי יקר]
    function norm(s) { return String(s || '').replace(/["'״׳`.,\-]/g, '').replace(/\s+/g, ' ').trim(); }
    function sh(n) { var v = n.toFixed(2).replace(/\.00$/, ''); return LG === 'fr' ? v.replace('.', ',') + '\u00a0₪' : '₪' + v; }
    function cn(n) { return T({ he: n, fr: { 'שופרסל': 'Shufersal', 'קרפור': 'Carrefour', 'חצי חינם': 'Hatzi Hinam' }[n] || n }); }
    function heDate(iso) { var p = String(iso).split('-'); return T({ he: +p[2] + '.' + +p[1] + '.' + p[0], fr: p[2] + '/' + p[1] + '/' + p[0] }); }
    function search() {
      var q = norm($('m-q').value), box = $('m-list');
      if (!D || q.length < 2) { box.innerHTML = ''; return; }
      var hits;
      if (/^\d{4,}$/.test(q)) {
        hits = D.items.filter(function (r) { return r[0].indexOf(q.replace(/^0+/, '')) === 0; });
      } else {
        var words = q.split(' ');
        hits = D.items.filter(function (r) { var n = r._n; return words.every(function (w) { return n.indexOf(w) >= 0; }); });
        hits.sort(function (a, b) { return (a._n.indexOf(words[0]) === 0 ? 0 : 1) - (b._n.indexOf(words[0]) === 0 ? 0 : 1) || a[1].length - b[1].length; });
      }
      used('search');
      if (!hits.length) { box.innerHTML = T({ he: '<p class="note">Nothing found. Product names are in Hebrew: try one word (e.g. “קוטג”), or the barcode on the product.</p>', fr: '<p class="note">Rien trouvé. Les noms des produits sont en hébreu : essayez un seul mot tel qu’écrit sur l’emballage, ou le code-barres.</p>' }); return; }
      box.innerHTML = hits.slice(0, 12).map(function (r) {
        return '<button type="button" role="option" data-c="' + r[0] + '"><span>' + esc(r[1]) + '</span><b>' + sh(r[2]) + '–' + sh(r[5]) + '</b></button>';
      }).join('') + (hits.length > 12 ? T({ he: '<p class="note">And ' + (hits.length - 12) + '. Add a word (size, flavor).</p>', fr: '<p class="note">Et ' + (hits.length - 12) + ' de plus. Ajoutez un mot (taille, goût).</p>' }) : '');
    }
    function pick(code) {
      cur = null;
      D.items.some(function (r) { if (r[0] === code) { cur = r; return true; } return false; });
      if (!cur) return;
      $('m-list').innerHTML = '';
      $('m-out').hidden = false;
      $('m-name').textContent = cur[1];
      $('m-mid').textContent = sh(cur[3]); $('m-mid2').textContent = sh(cur[3]);
      $('m-lo').textContent = sh(cur[2]); $('m-hi').textContent = sh(cur[5]);
      var rows = D.chains.map(function (c, i) { return [c.name, cur[4][i], c.date]; }).filter(function (x) { return x[1] != null; });
      rows.sort(function (a, b) { return a[1] - b[1]; });
      $('m-chains').innerHTML = rows.map(function (x, i) {
        return '<tr><td>' + esc(cn(x[0])) + (x[2] && x[2] !== D.date ? ' <small class="note">(' + heDate(x[2]) + ')</small>' : '') + (i === 0 && x[1] < rows[rows.length - 1][1] ? T({ he: ' <span class="m-tag">Cheapest</span>', fr: ' <span class="m-tag">Le moins cher</span>' }) : '') + '</td><td class="n">' + sh(x[1]) + '</td></tr>';
      }).join('');
      $('m-code').textContent = T({ he: 'Barcode ' + cur[0] + '. Median price across several branches in each chain, based on chain prices as of ' + heDate(D.date) + '.', fr: 'Code-barres ' + cur[0] + '. Prix médian de plusieurs magasins par chaîne, d’après les prix des chaînes au ' + heDate(D.date) + '.' });
      verdict();
      used('view');
      $('m-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function verdict() {
      var el = $('m-verdict'), dot = $('m-dot');
      if (!cur) return;
      var p = num($('m-my').value.replace(',', '.')), lo = cur[2], mid = cur[3], hi = cur[5];
      if (!p) { el.className = 'm-verdict'; el.textContent = T({ he: 'Type the price you see and we’ll tell you if it’s expensive, fair or a bargain.', fr: 'Saisissez le prix affiché : nous vous dirons s’il est cher, correct ou une bonne affaire.' }); dot.hidden = true; return; }
      var v, cls;
      if (p <= lo) { v = T({ he: 'Bargain', fr: 'Bonne affaire' }); cls = 'good'; }
      else if (p > hi * 1.02 || p > mid * 1.12) { v = T({ he: 'Expensive', fr: 'Cher' }); cls = 'bad'; }
      else { v = T({ he: 'Fair', fr: 'Correct' }); cls = 'ok'; }
      var diff = p - lo;
      el.className = 'm-verdict ' + cls;
      el.innerHTML = '<b>' + v + '</b> ' + (cls === 'good' ? T({ he: 'This is the lowest price we’ve seen, or lower.', fr: 'C’est le prix le plus bas que nous ayons vu, ou moins.' }) :
        T({ he: 'More expensive by ' + sh(diff) + ' than the cheapest price' + (cls === 'bad' ? ', and above what most chains charge.' : '. Within the normal range.'), fr: sh(diff) + ' de plus que le prix le plus bas' + (cls === 'bad' ? ', et au-dessus de ce que demandent la plupart des chaînes.' : '. Dans la fourchette habituelle.') }));
      var span = hi - lo, pos = span > 0 ? (p - lo) / span : (p <= lo ? 0 : 1);
      dot.hidden = false; dot.style.insetInlineStart = (Math.max(0, Math.min(1, pos)) * 100) + '%';
      used('price');
    }
    $('m-q').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 150); });
    $('m-list').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) pick(b.getAttribute('data-c')); });
    $('m-my').addEventListener('input', verdict);
    fetch('/kesef/mechir.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      D = d; d.items.forEach(function (r) { r._n = norm(r[1]); });
      $('m-src').textContent = T({ he: 'Based on chain prices as of ', fr: 'D’après les prix des chaînes au ' }) + heDate(d.date) + ': ' + d.chains.filter(function (c) { return c.date !== null; }).map(function (c) { return cn(c.name) + (c.date && c.date !== d.date ? ' (' + heDate(c.date) + ')' : ''); }).join(', ') + '. ' + d.items.length + T({ he: ' popular products.', fr: ' produits courants.' });
      if ($('m-q').value) search();
    }).catch(function () { $('m-src').textContent = T({ he: 'We couldn’t load the prices. Check your internet and refresh.', fr: 'Impossible de charger les prix. Vérifiez la connexion et actualisez la page.' }); });
  })();
})();
