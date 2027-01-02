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
  // שם קטגוריה להצגה. המפתחות השמורים נשארים בעברית.
  function catL(c) { var m = T({ he: {}, en: { 'סופר ומכולת': 'Supermarket & grocery', 'דלק ורכב': 'Fuel & car', 'תחבורה': 'Transport', 'תקשורת ומנויים': 'Telecom & subscriptions', 'ביטוח': 'Insurance', 'בריאות ופארם': 'Health & pharmacy', 'חשבונות הבית': 'Household bills', 'אוכל בחוץ': 'Eating out', 'ביגוד והנעלה': 'Clothing & shoes', 'קניות אונליין': 'Online shopping', 'בית וחשמל': 'Home & appliances', 'חינוך וילדים': 'Education & kids', 'אחר': 'Other' }, es: { 'סופר ומכולת': 'Supermercado y almacén', 'דלק ורכב': 'Combustible y auto', 'תחבורה': 'Transporte', 'תקשורת ומנויים': 'Comunicaciones y suscripciones', 'ביטוח': 'Seguros', 'בריאות ופארם': 'Salud y farmacia', 'חשבונות הבית': 'Cuentas de la casa', 'אוכל בחוץ': 'Comer fuera', 'ביגוד והנעלה': 'Ropa y calzado', 'קניות אונליין': 'Compras en línea', 'בית וחשמל': 'Hogar y electrodomésticos', 'חינוך וילדים': 'Educación e hijos', 'אחר': 'Otros' }, fr: { 'סופר ומכולת': 'Supermarché et épicerie', 'דלק ורכב': 'Carburant et voiture', 'תחבורה': 'Transports', 'תקשורת ומנויים': 'Télécom et abonnements', 'ביטוח': 'Assurances', 'בריאות ופארם': 'Santé et pharmacie', 'חשבונות הבית': 'Factures du foyer', 'אוכל בחוץ': 'Repas à l’extérieur', 'ביגוד והנעלה': 'Vêtements et chaussures', 'קניות אונליין': 'Achats en ligne', 'בית וחשמל': 'Maison et électroménager', 'חינוך וילדים': 'Éducation et enfants', 'אחר': 'Autres' }, pt: { 'סופר ומכולת': 'Supermercado e mercearia', 'דלק ורכב': 'Combustível e carro', 'תחבורה': 'Transporte', 'תקשורת ומנויים': 'Telecom e assinaturas', 'ביטוח': 'Seguros', 'בריאות ופארם': 'Saúde e farmácia', 'חשבונות הבית': 'Contas da casa', 'אוכל בחוץ': 'Comer fora', 'ביגוד והנעלה': 'Roupas e calçados', 'קניות אונליין': 'Compras online', 'בית וחשמל': 'Casa e eletrodomésticos', 'חינוך וילדים': 'Educação e filhos', 'אחר': 'Outros' } }); return m[c] || c; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // "1,250.5 ₪" → 1250.5 ; ריק או לא מספר → 0
  function num(v) { if (LG === 'fr') v = String(v == null ? '' : v).replace(/^([^.]*),(\d{1,2})(\s*₪?\s*)$/, '$1.$2$3'); var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }
  function ils(n, dec) {
    var neg = n < 0; n = Math.abs(n);
    var s = n.toLocaleString(LG === 'fr' ? 'fr-FR' : 'he-IL', { maximumFractionDigits: dec == null ? 0 : dec, minimumFractionDigits: 0 });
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
    return '<div class="lrow"><input type="text" data-k="n" maxlength="40" aria-label="' + T({ he: 'שם', en: 'Name', es: 'Nombre', fr: 'Nom', pt: 'Nome' }) + '" placeholder="' + esc(ph1) + '" value="' + esc(name) + '">' +
      '<input type="text" class="num-in" data-k="a" inputmode="decimal" aria-label="' + T({ he: 'סכום בשקלים', en: 'Amount in shekels', es: 'Monto en shekels', fr: 'Montant en shekels', pt: 'Valor em shekels' }) + '" placeholder="' + esc(ph2 || '₪') + '" value="' + esc(amt) + '">' +
      '<button class="del" type="button" data-del aria-label="' + T({ he: 'למחוק את השורה', en: 'Delete row', es: 'Eliminar la fila', fr: 'Supprimer la ligne', pt: 'Excluir a linha' }) + '">×</button></div>';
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
    var over = false, tm = setTimeout(function () { bad(); }, 20000);
    function bad() { if (over) return; over = true; clearTimeout(tm); s.remove(); if (fail) fail(); }
    s.onload = function () {
      if (over) return;
      if (!window.pdfjsLib) return bad();
      over = true; clearTimeout(tm);
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER; cb(window.pdfjsLib);
    };
    s.onerror = bad; document.head.appendChild(s);
  }
  function pdfLines(file, onDone, onFail) {
    // קריאה שנתקעת (worker שלא נטען, קובץ פגום) נסגרת בהודעת השגיאה, ורק פעם אחת
    var over = false, tm = setTimeout(function () { fail(); }, 40000);
    function done(a, b) { if (over) return; over = true; clearTimeout(tm); onDone(a, b); }
    function fail() { if (over) return; over = true; clearTimeout(tm); onFail(); }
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
    if (!confirm({ es: '¿Borrar de este dispositivo todo lo que guardó en esta herramienta? No se puede deshacer.', en: 'Delete everything you saved in this tool from this device? This can’t be undone.', fr: 'Supprimer de cet appareil tout ce que vous avez enregistré dans cet outil\u00a0? Action irréversible.', pt: 'Apagar deste aparelho tudo o que você salvou nesta ferramenta? Não dá para desfazer.', ru: 'Удалить с этого устройства всё, что вы сохранили в этом инструменте? Это нельзя отменить.' }[(document.documentElement.lang || 'he').slice(0, 2)] || 'למחוק מהטלפון את כל מה ששמרת בכלי הזה? אי אפשר להחזיר.')) return;
    wipe.getAttribute('data-wipe').split(',').forEach(drop);
    location.reload();
  });

  // =====================================================================
  // K1 תקציב משפחתי
  // =====================================================================
  (function () {
    if (!$('taktziv')) return;
    var st = load('taktziv', null) || { in: [{ n: T({ he: 'משכורת', es: 'Sueldo', fr: 'Salaire', pt: 'Salário' }), a: '' }], fix: [{ n: T({ he: 'שכירות / משכנתא', es: 'Alquiler / hipoteca', fr: 'Loyer / prêt immobilier', pt: 'Aluguel / financiamento' }), a: '' }], spent: '', save: '' };
    var lists = { in: $('t-in'), fix: $('t-fix') };
    var ph = { in: [T({ he: 'משכורת, קצבה...', es: 'Sueldo, asignación...', fr: 'Salaire, allocation...', pt: 'Salário, benefício...' }), '₪'], fix: [T({ he: 'חשמל, ביטוח...', es: 'Electricidad, seguro...', fr: 'Électricité, assurance...', pt: 'Luz, seguro...' }), '₪'] };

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
        $('t-week-lbl').textContent = T({ he: 'נשאר לנו לשבוע, עד סוף החודש', es: 'Nos queda por semana, hasta fin de mes', fr: 'Il nous reste par semaine, jusqu’à la fin du mois', pt: 'Sobra por semana, até o fim do mês' });
        sub = T({ he: 'נשארו ', es: 'Quedan ', fr: 'Il reste ', pt: 'Restam' }) + ils(left) + T({ he: ' ל-', es: ' para los ', fr: ' pour les ', pt: ' para os' }) + daysLeft + T({ he: ' הימים שנשארו בחודש', es: ' días que quedan del mes', fr: ' jours restants du mois', pt: ' dias que faltam no mês' });
      } else {
        perWeek = free / (dim / 7); perDay = free / dim;
        $('t-week-lbl').textContent = T({ he: 'נשאר לנו לשבוע', es: 'Nos queda por semana', fr: 'Il nous reste par semaine', pt: 'Sobra por semana' });
        sub = T({ he: 'מתוך ', es: 'De ', fr: 'Sur ', pt: 'De' }) + ils(free) + T({ he: ' פנויים בחודש, אחרי הקבועות', es: ' libres en el mes, después de los gastos fijos', fr: ' disponibles ce mois-ci, après les dépenses fixes', pt: ' livres no mês, depois das despesas fixas' }) + (V ? T({ he: ' והחיסכון', es: ' y el ahorro', fr: ' et l’épargne', pt: ' e a poupança' }) : '');
      }
      if (!I) sub = T({ he: 'ממלאים למעלה כמה נכנס בחודש, והחשבון יופיע כאן', es: 'Complete arriba cuánto entra al mes y el cálculo aparecerá aquí', fr: 'Indiquez ci-dessus ce qui rentre chaque mois et le calcul apparaîtra ici', pt: 'Preencha acima quanto entra por mês e o cálculo aparecerá aqui' });
      else if (left < 0) sub = T({ he: 'ההוצאות גבוהות מההכנסות ב-', es: 'Los gastos superan los ingresos en ', fr: 'Les dépenses dépassent les revenus de ', pt: 'As despesas superam a renda em' }) + ils(-left) + T({ he: ' בחודש. אולי יש הוצאה קבועה שאפשר להקטין?', es: ' al mes. ¿Tal vez haya un gasto fijo que se pueda reducir?', fr: ' par mois. Une dépense fixe peut-elle être réduite ?', pt: ' por mês. Talvez haja uma despesa fixa que dê para reduzir?' });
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
      var rows = [[T({ he: 'סוג', es: 'Tipo', fr: 'Type', pt: 'Tipo' }), T({ he: 'שם', en: 'Name', es: 'Nombre', fr: 'Nom', pt: 'Nome' }), T({ he: 'סכום בחודש (₪)', es: 'Monto mensual (₪)', fr: 'Montant mensuel (₪)', pt: 'Valor mensal (₪)' })]];
      st.in.forEach(function (r) { if (r.n || r.a) rows.push([T({ he: 'הכנסה', es: 'Ingreso', fr: 'Revenu', pt: 'Renda' }), r.n, num(r.a)]); });
      st.fix.forEach(function (r) { if (r.n || r.a) rows.push([T({ he: 'הוצאה קבועה', es: 'Gasto fijo', fr: 'Dépense fixe', pt: 'Despesa fixa' }), r.n, num(r.a)]); });
      if (num(st.save)) rows.push([T({ he: 'חיסכון', es: 'Ahorro', fr: 'Épargne', pt: 'Poupança' }), T({ he: 'שמים בצד', es: 'Apartado', fr: 'Mis de côté', pt: 'Reserva' }), num(st.save)]);
      if (num(st.spent)) rows.push([T({ he: 'הוצאות משתנות', es: 'Gastos variables', fr: 'Dépenses variables', pt: 'Despesas variáveis' }), T({ he: 'הוצאנו עד היום', es: 'Gastado hasta hoy', fr: 'Dépensé à ce jour', pt: 'Gasto até hoje' }), num(st.spent)]);
      var I = sum(st.in), F = sum(st.fix);
      rows.push([], [T({ he: 'סיכום', es: 'Resumen', fr: 'Bilan', pt: 'Resumo' }), T({ he: 'סך הכנסות', es: 'Total de ingresos', fr: 'Total des revenus', pt: 'Total de renda' }), I], [T({ he: 'סיכום', es: 'Resumen', fr: 'Bilan', pt: 'Resumo' }), T({ he: 'סך הוצאות קבועות', es: 'Total de gastos fijos', fr: 'Total des dépenses fixes', pt: 'Total de despesas fixas' }), F], [T({ he: 'סיכום', es: 'Resumen', fr: 'Bilan', pt: 'Resumo' }), T({ he: 'נשאר לחודש', es: 'Queda para el mes', fr: 'Reste pour le mois', pt: 'Sobra para o mês' }), I - F - num(st.save) - num(st.spent)], [T({ he: 'סיכום', es: 'Resumen', fr: 'Bilan', pt: 'Resumo' }), T({ he: 'לשבוע', es: 'Por semana', fr: 'Par semaine', pt: 'Por semana' }), $('t-week').textContent.replace(/[^\d.\-]/g, '')]);
      csvDownload(T({ he: 'תקציב משפחתי', es: 'Presupuesto familiar', fr: 'Budget familial', pt: 'Orçamento familiar' }), rows);
      flash($('t-saved'), T({ he: 'נשמר קובץ. אפשר לפתוח אותו באקסל או בגוגל שיטס.', es: 'Se guardó el archivo. Puede abrirlo en Excel o en Google Sheets.', fr: 'Fichier enregistré. Vous pouvez l’ouvrir dans Excel ou Google Sheets.', pt: 'O arquivo foi salvo. Você pode abri-lo no Excel ou no Google Sheets.' }));
      used('csv');
    });
    $('t-print').addEventListener('click', function () { used('print'); window.print(); });
    // תכנון מול בפועל: הקטגוריות מהחודש האחרון שנטען בכלי האשראי (kesef-ashrai), מול תכנון לכל קטגוריה (st.plan)
    var MONS = T({ he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] });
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
      $('t-plan-m').textContent = A.m ? T({ he: 'לפי האשראי של ', es: 'Según la tarjeta de crédito de ', fr: 'D’après la carte de crédit, ', pt: 'Segundo o cartão de crédito de' }) + MONS[+p[1] - 1] + ' ' + p[0] : T({ he: 'לפי האשראי', es: 'Según la tarjeta de crédito', fr: 'D’après la carte de crédit', pt: 'Segundo o cartão de crédito' });
      var pt = 0, over = 0;
      $('t-plan').innerHTML = A.cats.map(function (c) {
        var pl = num(st.plan[c[0]]), w = pl ? Math.min(100, c[1] / pl * 100) : 0, bad = pl && c[1] > pl;
        pt += pl; if (bad) over += c[1] - pl;
        return '<div class="yk"><div class="yk-top"><b>' + esc(catL(c[0])) + '</b><span class="n' + (bad ? ' neg' : '') + '">' + ils(c[1]) + '</span></div>' +
          '<label class="field" style="margin:.3rem 0 0"><span class="note">' + T({ he: 'תכנון לחודש', es: 'Plan por mes', fr: 'Prévu par mois', pt: 'Plano por mês' }) + '</span><input class="num-in" inputmode="decimal" data-cat="' + esc(c[0]) + '" value="' + esc(st.plan[c[0]] || '') + '" placeholder="₪"></label>' +
          (pl ? '<div class="bar2"><i style="width:' + w.toFixed(1) + '%;background:' + (bad ? 'var(--bad)' : 'var(--good)') + '"></i></div><span class="note">' + (bad ? T({ he: 'מעל התכנון ב-', es: 'Excede el plan en ', fr: 'Dépassement de ', pt: 'Excede o plano em' }) + ils(c[1] - pl) : T({ he: 'נשארו ', es: 'Quedan ', fr: 'Reste ', pt: 'Restam' }) + ils(pl - c[1])) + '</span>' : '') + '</div>';
      }).join('');
      $('t-plan-sum').innerHTML = T({ he: 'בפועל ', es: 'Real: ', fr: 'Réel : ', pt: 'Real:' }) + ils(A.tot) + (pt ? T({ he: ' · תכנון ', es: ' · plan: ', fr: ' · prévu : ', pt: ' · plano:' }) + ils(pt) + (over ? T({ he: ' · <b>מעל התכנון ב-', es: ' · <b>excede el plan en ', fr: ' · <b>dépassement de ', pt: ' · <b>excede o plano em' }) + ils(over) + '</b>' : T({ he: ' · בתוך התכנון ✓', es: ' · dentro del plan ✓', fr: ' · dans les limites ✓', pt: ' · dentro do plano ✓' })) : '') + '<br><small class="note">' + T({ he: 'מזה ', es: 'de esto, ', fr: 'dont ', pt: 'disso,' }) + ils(A.vary) + T({ he: ' הוצאות משתנות (בלי חיובים חוזרים, שכבר נמצאים בקבועות).', es: ' de gastos variables (sin cargos recurrentes, que ya están en los fijos).', fr: ' de dépenses variables (hors prélèvements récurrents, déjà dans les dépenses fixes).', pt: ' de despesas variáveis (sem cobranças recorrentes, que já estão nas fixas).' }) + '</small>';
    }
    $('t-plan').addEventListener('change', function (e) {
      var c = e.target.getAttribute('data-cat'); if (!c) return;
      st.plan[c] = e.target.value; store(); drawPlan(); used('plan');
    });
    $('t-plan-fill').addEventListener('click', function () {
      var A = actual(); if (!A) return;
      A.cats.forEach(function (c) { if (!num(st.plan[c[0]])) st.plan[c[0]] = String(Math.ceil(c[1] / 50) * 50); });
      store(); drawPlan(); flash($('t-plan-msg'), T({ he: 'מילאנו תכנון לפי החודש הזה, מעוגל ל-50 ₪. אפשר לשנות כל מספר.', es: 'Completamos un plan según este mes, redondeado a 50 ₪. Puede cambiar cada número.', fr: 'Prévisionnel rempli d’après ce mois, arrondi à 50 ₪. Chaque chiffre reste modifiable.', pt: 'Preenchemos um plano com base neste mês, arredondado para 50 ₪. Você pode mudar qualquer número.' })); used('plan_fill');
    });
    $('t-plan-spent').addEventListener('click', function () {
      var A = actual(); if (!A) return;
      st.spent = String(Math.round(A.vary)); $('t-spent').value = st.spent; store(); calc();
      flash($('t-plan-msg'), T({ he: 'הכנסנו ', es: 'Pusimos ', fr: 'Reporté : ', pt: 'Colocamos' }) + ils(A.vary) + T({ he: ' ב"הוצאנו עד היום".', es: ' en "Gastado hasta hoy".', fr: ' dans « Dépensé à ce jour ».', pt: ' em "Gasto até hoje".' })); used('plan_spent');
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
      if (y) s.push(T({ he: y === 1 ? 'שנה' : y === 2 ? 'שנתיים' : y + ' שנים', es: y + (y === 1 ? ' año' : ' años'), fr: y + (y === 1 ? ' an' : ' ans'), pt: y + (y === 1 ? ' ano' : ' anos') }));
      if (r) s.push(T({ he: r === 1 ? 'חודש' : r + ' חודשים', es: r + (r === 1 ? ' mes' : ' meses'), fr: r + ' mois', pt: r + (r === 1 ? ' mês' : ' meses') }));
      return s.join(T({ he: ' ו-', es: ' y ', fr: ' et ', pt: ' e ' })) || '0';
    }
    var amt = $('h-amt'), rate = $('h-rate'), years = $('h-years');
    amt.value = fv(st.amt); rate.value = fv(st.rate); years.value = fv(st.years);
    function setMethod(m) {
      st.m = m;
      $$('#h-method button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); });
      $('h-method-note').textContent = m === 'keren' ? T({ he: 'קרן שווה: מחזירים אותו חלק מהקרן כל חודש, אז ההחזר גבוה בהתחלה ויורד עם הזמן. סך הריבית נמוך יותר.', es: 'Capital constante: cada mes se devuelve la misma parte del capital, así que la cuota es alta al principio y baja con el tiempo. El interés total es menor.', fr: 'Capital constant : vous remboursez chaque mois la même part du capital, la mensualité est donc plus élevée au début puis diminue. Le total des intérêts est plus faible.', pt: 'Amortização constante: a cada mês se devolve a mesma parte do principal, então a parcela é alta no começo e diminui com o tempo. O total de juros é menor.' }) : T({ he: 'שפיצר: אותו סכום כל חודש. זו השיטה הנפוצה.', es: 'Sistema francés (Spitzer): el mismo monto cada mes. Es el método más común.', fr: 'Spitzer : le même montant chaque mois. C’est la méthode la plus courante.', pt: 'Tabela Price (Spitzer): o mesmo valor todo mês. É o método mais comum.' });
    }
    function calc() {
      st.amt = SV(amt.value); st.rate = SV(rate.value); st.years = SV(years.value); save('halvaa', st);
      var P = num(amt.value), r = Math.max(0, num(rate.value)), Y = num(years.value);
      var dr = num($('h-wrate').value), dy = num($('h-wyears').value), ex = num($('h-wextra').value);
      var r2 = Math.max(0, r + dr), Y2 = Math.max(1, Y + dy);
      $('h-wrate-v').textContent = (dr > 0 ? '+' : '') + pc(dr) + ' → ' + pc(r2.toFixed(2).replace(/\.?0+$/, ''));
      $('h-wyears-v').textContent = Y2 + T({ he: ' שנים', es: ' años', fr: Y2 > 1 ? ' ans' : ' an', pt: ' anos' });
      $('h-wextra-v').textContent = ils(ex);
      if (!P || !Y) {
        $('h-pay').textContent = ils(0); $('h-pay-sub').textContent = T({ he: 'ממלאים סכום ושנים, והחשבון יופיע כאן', es: 'Complete el monto y los años, y el cálculo aparecerá aquí', fr: 'Indiquez un montant et une durée, le calcul s’affichera ici', pt: 'Preencha o valor e os anos, e o cálculo aparecerá aqui' });
        $('h-int').textContent = $('h-total').textContent = ils(0); $('h-ratio').textContent = '0';
        $('h-table').innerHTML = ''; $('h-years-t').innerHTML = ''; $('h-bar').innerHTML = '';
        return;
      }
      var base = sched(P, r, Math.round(Y * 12), st.m, 0);
      $('h-pay-lbl').textContent = st.m === 'keren' ? T({ he: 'החזר בחודש הראשון', es: 'Cuota del primer mes', fr: 'Mensualité du premier mois', pt: 'Parcela do primeiro mês' }) : T({ he: 'החזר חודשי', es: 'Cuota mensual', fr: 'Mensualité', pt: 'Parcela mensal' });
      $('h-pay').textContent = ils(base.first);
      $('h-pay-sub').textContent = st.m === 'keren' ? T({ he: 'ויורד עד ' + ils(base.last) + ' בחודש האחרון, אחרי ' + dur(base.months), es: 'y baja hasta ' + ils(base.last) + ' en el último mes, después de ' + dur(base.months), fr: 'puis diminue jusqu’à ' + ils(base.last) + ' au dernier mois, après ' + dur(base.months), pt: 'e cai até' + ils(base.last) + ' no último mês, depois de' + dur(base.months) }) : T({ he: 'כל חודש, במשך ' + dur(base.months), es: 'cada mes, durante ' + dur(base.months), fr: 'chaque mois, pendant ' + dur(base.months), pt: 'todo mês, durante' + dur(base.months) });
      $('h-int').textContent = ils(base.totInt);
      $('h-total').textContent = ils(base.total);
      $('h-ratio').textContent = ils(base.total / P, 2);
      var ip = base.totInt / base.total * 100;
      $('h-bar').innerHTML = '<i style="width:' + (100 - ip).toFixed(1) + '%;background:var(--good)"></i><i style="width:' + ip.toFixed(1) + '%;background:var(--bad)"></i>';
      $('h-pay-sub').title = T({ he: 'ירוק: קרן. אדום: ריבית.', es: 'Verde: capital. Rojo: interés.', fr: 'Vert : capital. Rouge : intérêts.', pt: 'Verde: principal. Vermelho: juros.' });
      var rows = [
        [T({ he: 'מה שהכנסתם', es: 'Lo que usted ingresó', fr: 'Vos chiffres', pt: 'O que você informou' }), base],
        [T({ he: 'ריבית ', es: 'Interés ', fr: 'Taux ', pt: 'Juros' }) + pc(r2.toFixed(2).replace(/\.?0+$/, '')), sched(P, r2, Math.round(Y * 12), st.m, 0)],
        [Y2 + T({ he: ' שנים', es: ' años', fr: Y2 > 1 ? ' ans' : ' an', pt: ' anos' }), sched(P, r, Math.round(Y2 * 12), st.m, 0)],
        [T({ he: 'תוספת ' + ils(ex) + ' בחודש', es: 'Suplemento de ' + ils(ex) + ' por mes', fr: ils(ex) + ' de plus par mois', pt: 'Acréscimo de' + ils(ex) + ' por mês' }), sched(P, r, Math.round(Y * 12), st.m, ex)],
        [T({ he: 'הכול ביחד', es: 'Todo junto', fr: 'Tout cumulé', pt: 'Tudo junto' }), sched(P, r2, Math.round(Y2 * 12), st.m, ex)]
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
    var USE = [['a', T({ he: 'משתמש הרבה', es: 'Lo uso mucho', pt: 'Uso muito' })], ['s', T({ he: 'לפעמים', es: 'A veces', pt: 'Às vezes' })], ['n', T({ he: 'כמעט לא', es: 'Casi nunca', pt: 'Quase nunca' })]];
    function monthly(r) { var p = num(r.p); return r.per === 'y' ? p / 12 : r.per === 'w' ? p * 52 / 12 : p; }
    // ---- תזכורת לפני שמנוי או הנחה מסתיימים: תאריך סיום + אירוע ביומן (שבועיים לפני, שבוע לפני וביום עצמו) ----
    var opened = new WeakSet();
    function dayAt(iso, plus) { var p = String(iso || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2] + (plus || 0)); }
    function daysLeft(iso) { return Math.round((dayAt(iso) - dayAt(today())) / 86400000); }
    function nice(d) { return d.toLocaleDateString(LG === 'es' ? 'es' : LG === 'pt' ? 'pt-BR' : 'he-IL', { day: 'numeric', month: 'long', year: 'numeric' }); }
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
    function evTitle(r) { return T({ he: 'להחליט על המנוי: ' + (r.n || 'מנוי') + ' (מסתיים ' + nice(dayAt(r.end)) + ')', es: 'Decidir sobre la suscripción: ' + (r.n || 'suscripción') + ' (termina el ' + nice(dayAt(r.end)) + ')', pt: 'Decidir sobre a assinatura:' + (r.n || 'assinatura') + ' (termina em' + nice(dayAt(r.end)) + ')' }); }
    function evText(r) {
      var out = [];
      if (r.note) out.push(T({ he: 'פרטי התוכנית וההנחה: ', es: 'Plan y descuento: ', pt: 'Plano e desconto:' }) + r.note);
      if (num(r.p)) out.push(T({ he: 'מחיר היום: ', es: 'Precio actual: ', pt: 'Preço atual:' }) + ils(num(r.p), 2) + ' ' + (r.per === 'y' ? T({ he: 'בשנה', es: 'al año', pt: 'por ano' }) : r.per === 'w' ? T({ he: 'בשבוע', es: 'a la semana', pt: 'por semana' }) : T({ he: 'בחודש', es: 'al mes', pt: 'por mês' })));
      out.push(T({ he: 'לבטל, להתמקח או להשאיר?', es: '¿Cancelar, negociar o seguir?', pt: 'Cancelar, negociar ou manter?' }));
      out.push('https://hakelim.com/kesef/minuyim/' + (LG === 'es' ? 'es/' : LG === 'pt' ? 'pt/' : ''));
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
      // שורה בקובץ ics עד 75 בתים; עברית = 2 בתים לאות, לכן מקפלים כל 35 תווים
      var fold = function (l) { return (Array.from(l).join('').match(/.{1,35}/gu) || ['']).join('\r\n '); };
      return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//minuyim//HE', 'BEGIN:VEVENT',
        'UID:' + Date.now() + '-' + Math.random().toString(36).slice(2) + '@hakelim.com',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
        'DTSTART:' + stamp(d[0], '100000'), 'DTEND:' + stamp(d[0], '103000')]
        .concat(d.length > 1 ? [rule(r, d.length)] : [])
        .concat(['SUMMARY:' + q(evTitle(r)), 'DESCRIPTION:' + q(evText(r)),
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + q(evTitle(r)), 'TRIGGER:PT0S', 'END:VALARM',
          'END:VEVENT', 'END:VCALENDAR']).map(fold).join('\r\n') + '\r\n';
    }
    function leftText(n) {
      return n < 0 ? T({ he: 'התאריך עבר. אם המנוי התחדש, מעדכנים תאריך חדש.', es: 'La fecha ya pasó. Si se renovó, ponga una fecha nueva.', pt: 'A data já passou. Se renovou, coloque uma nova data.' })
        : n === 0 ? T({ he: 'מסתיים היום', es: 'Termina hoy', pt: 'Termina hoje' })
        : n === 1 ? T({ he: 'מסתיים מחר', es: 'Termina mañana', pt: 'Termina amanhã' })
        : T({ he: 'מסתיים בעוד ' + n + ' ימים', es: 'Termina en ' + n + ' días', pt: 'Termina em' + n + ' dias' });
    }
    function remOut(r) {
      if (!validEnd(r)) return '<p class="rem-hint">' + T({ he: 'בוחרים תאריך, ויופיעו כפתורי התזכורת.', es: 'Elija una fecha y aparecerán los botones del recordatorio.', pt: 'Escolha uma data e os botões de lembrete aparecerão.' }) + '</p>';
      var n = daysLeft(r.end);
      if (n < 0) return '<p class="rem-hint">' + leftText(n) + '</p>';
      var d = remDays(r);
      var dates = d.length > 3 ? T({ he: d.length + ' תזכורות, מ-' + nice(d[0]) + ' עד ' + nice(d[d.length - 1]) + ' (בלי שבת)', es: d.length + ' recordatorios, del ' + nice(d[0]) + ' al ' + nice(d[d.length - 1]), pt: d.length + ' lembretes, de' + nice(d[0]) + ' a' + nice(d[d.length - 1]) }) : d.map(nice).join(' · ');
      return '<p class="rem-hint"><b>' + leftText(n) + '.</b> ' + T({ he: 'תזכורות ביומן ב-10:00: ', es: 'Recordatorios a las 10:00: ', pt: 'Lembretes às 10:00:' }) + dates + '</p>' +
        '<div class="rem-acts"><a class="btn btn-gold" data-cal="g" href="' + esc(gcalUrl(r)) + '" target="_blank" rel="noopener">' + T({ he: 'להוסיף ליומן גוגל', es: 'Añadir a Google Calendar', pt: 'Adicionar ao Google Agenda' }) + '</a>' +
        '<button class="btn btn-line" type="button" data-cal="ics">' + T({ he: 'ליומן אייפון או אאוטלוק', es: 'Calendario de iPhone u Outlook', pt: 'Calendário do iPhone ou Outlook' }) + '</button></div>';
    }
    function remHtml(r) {
      var open = opened.has(r);
      var label = validEnd(r) ? '📅 ' + leftText(daysLeft(r.end)).replace(/\. .*/, '') : T({ he: '📅 להזכיר לי לפני שזה מסתיים', es: '📅 Recordarme antes de que termine', pt: '📅 Lembrar-me antes de terminar' });
      return '<div class="rem"><button type="button" class="linkish rem-tg" data-rem aria-expanded="' + open + '">' + label + '</button>' +
        '<div class="rem-box"' + (open ? '' : ' hidden') + '>' +
        '<label>' + T({ he: 'מתי המנוי או ההנחה מסתיימים?', es: '¿Cuándo termina el plan o el descuento?', pt: 'Quando termina o plano ou o desconto?' }) + '<input type="date" data-k="end" min="2000-01-01" max="2099-12-31" value="' + esc(r.end || '') + '"></label>' +
        '<label>' + T({ he: 'פרטי התוכנית וההנחה (לא חובה)', es: 'Detalles del plan y descuento (opcional)', pt: 'Detalhes do plano e desconto (opcional)' }) + '<input type="text" data-k="note" maxlength="200" placeholder="' + T({ he: 'למשל: 50% הנחה לשנה, אחר כך ₪89', es: 'Ej.: 50% por un año, luego ₪89', pt: 'Ex.: 50% por um ano, depois ₪89' }) + '" value="' + esc(r.note || '') + '"></label>' +
        '<label>' + T({ he: 'כמה להזכיר בשבועיים האחרונים?', es: '¿Con qué frecuencia en las últimas dos semanas?', pt: 'Com que frequência nas últimas duas semanas?' }) + '<select data-k="every">' +
        [['7', T({ he: 'פעם בשבוע', es: 'Cada semana', pt: 'Toda semana' })], ['2', T({ he: 'כל יומיים', es: 'Cada dos días', pt: 'Dia sim, dia não' })], ['1', T({ he: 'כל יום (נודניק)', es: 'Cada día', pt: 'Todo dia' })]].map(function (o) { return '<option value="' + o[0] + '"' + (String(stepOf(r)) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<div class="rem-out">' + remOut(r) + '</div></div></div>';
    }
    function soon() {
      var near = st.list.filter(function (r) { return validEnd(r) && daysLeft(r.end) >= 0 && daysLeft(r.end) <= 30; })
        .sort(function (a, b) { return a.end < b.end ? -1 : 1; });
      var el = $('m-soon'); if (!el) return;
      el.hidden = !near.length;
      el.innerHTML = near.length ? '<p><b>' + T({ he: 'מסתיימים בחודש הקרוב', es: 'Terminan este mes', pt: 'Terminam este mês' }) + '</b></p>' + near.map(function (r) { return '<p>' + esc(r.n || T({ he: 'מנוי', es: 'Suscripción', pt: 'Assinatura' })) + ': ' + leftText(daysLeft(r.end)) + (r.note ? ' · ' + esc(r.note) : '') + '</p>'; }).join('') : '';
    }
    function draw() {
      box.innerHTML = st.list.map(function (r) {
        return '<div class="sub-item' + (r.cut ? ' cut' : '') + '"><div class="lrow sub">' +
          '<input type="text" data-k="n" maxlength="40" aria-label="' + T({ he: 'שם המנוי', es: 'Nombre de la suscripción', pt: 'Nome da assinatura' }) + '" placeholder="' + T({ he: 'שם המנוי', es: 'Nombre de la suscripción', pt: 'Nome da assinatura' }) + '" value="' + esc(r.n) + '">' +
          '<input type="text" class="num-in" data-k="p" inputmode="decimal" aria-label="' + T({ he: 'מחיר בשקלים', es: 'Precio en shekels', pt: 'Preço em shekels' }) + '" placeholder="₪" value="' + esc(r.p) + '">' +
          '<select data-k="per" aria-label="' + T({ he: 'כל כמה זמן', es: 'Cada cuánto', pt: 'De quanto em quanto tempo' }) + '"><option value="m"' + (r.per === 'm' ? ' selected' : '') + '>' + T({ he: 'בחודש', es: 'al mes', pt: 'por mês' }) + '</option><option value="y"' + (r.per === 'y' ? ' selected' : '') + '>' + T({ he: 'בשנה', es: 'al año', pt: 'por ano' }) + '</option><option value="w"' + (r.per === 'w' ? ' selected' : '') + '>' + T({ he: 'בשבוע', es: 'a la semana', pt: 'por semana' }) + '</option></select>' +
          '<button class="del" type="button" data-del aria-label="' + T({ he: 'למחוק', es: 'Borrar', pt: 'Apagar' }) + '">×</button>' +
          '<div class="use">' + USE.map(function (u) { return '<button type="button" data-use="' + u[0] + '" aria-pressed="' + (r.use === u[0]) + '">' + u[1] + '</button>'; }).join('') +
          '<button type="button" data-cut aria-pressed="' + !!r.cut + '">' + (r.cut ? T({ he: 'לבטל ✓', es: 'Cancelar ✓', pt: 'Cancelar ✓' }) : T({ he: 'לבטל?', es: '¿Cancelar?', pt: 'Cancelar?' })) + '</button></div>' +
          '</div>' + remHtml(r) + '</div>';
      }).join('') || T({ he: '<p class="note" style="text-align:center">עוד אין מנויים ברשימה. לוחצים על שם למעלה, או על "מנוי אחר".</p>', es: '<p class="note" style="text-align:center">Todavía no hay suscripciones en la lista. Toque un nombre arriba, o “Otra suscripción”.</p>', pt: '<p class="note" style="text-align:center">Ainda não há assinaturas na lista. Toque em um nome acima ou em “Outra assinatura”.</p>' });
    }
    function calc() {
      var m = st.list.reduce(function (s, r) { return s + monthly(r); }, 0);
      $('m-year').textContent = ils(m * 12);
      $('m-month').textContent = ils(m) + T({ he: ' בחודש', es: ' al mes', pt: ' por mês' });
      $('m-count').textContent = st.list.filter(function (r) { return num(r.p); }).length;
      $('m-day').textContent = ils(m * 12 / 365, 1);
      $('m-10').textContent = ils(m * 120);
      var cut = st.list.filter(function (r) { return r.cut && num(r.p); });
      var rare = st.list.filter(function (r) { return !r.cut && r.use === 'n' && num(r.p); });
      var html = '';
      if (cut.length) {
        var cm = cut.reduce(function (s, r) { return s + monthly(r); }, 0);
        html += T({ he: '<p><b>אם מבטלים את מה שסימנתם</b> (', es: '<p><b>Si cancela lo que marcó</b> (', pt: '<p><b>Se cancelar o que marcou</b> (' }) + cut.map(function (r) { return esc(r.n || T({ he: 'מנוי', es: 'Suscripción', pt: 'Assinatura' })); }).join(', ') + '):<br>' + T({ he: 'חוסכים <b>' + ils(cm) + '</b> בחודש, <b>' + ils(cm * 12) + '</b> בשנה.</p>', es: 'ahorra <b>' + ils(cm) + '</b> al mes, <b>' + ils(cm * 12) + '</b> al año.</p>', pt: 'você economiza <b>' + ils(cm) + '</b> por mês, <b>' + ils(cm * 12) + '</b> por ano.</p>' });
      }
      if (rare.length) {
        var rm = rare.reduce(function (s, r) { return s + monthly(r); }, 0);
        html += '<p' + (cut.length ? ' style="margin-top:.6rem"' : '') + '>' + T({ he: 'במה כמעט לא משתמשים (', es: 'Lo que casi no usa (', pt: 'O que você quase não usa (' }) + rare.map(function (r) { return esc(r.n || T({ he: 'מנוי', es: 'Suscripción', pt: 'Assinatura' })); }).join(', ') + '): ' + T({ he: 'זה ' + ils(rm * 12) + ' בשנה. שווה לבדוק אם צריך.</p>', es: 'son ' + ils(rm * 12) + ' al año. Vale la pena revisar si lo necesita.</p>', pt: 'são' + ils(rm * 12) + ' por ano. Vale a pena ver se você precisa mesmo.</p>' });
      }
      if (!html && st.list.length > 1) html = T({ he: '<p>מסמנים ליד כל מנוי כמה משתמשים בו, או "לבטל?", ורואים כאן כמה חוסכים.</p>', es: '<p>Marque en cada suscripción cuánto la usa, o “¿Cancelar?”, y verá aquí cuánto ahorra.</p>', pt: '<p>Marque em cada assinatura quanto você a usa, ou “Cancelar?”, e verá aqui quanto economiza.</p>' });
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
          flash($('m-saved'), T({ he: 'נשמר קובץ יומן. פותחים אותו ומאשרים "הוספה ליומן".', es: 'Archivo de calendario guardado. Ábralo y confirme “Añadir al calendario”.', pt: 'Arquivo de calendário salvo. Abra-o e confirme “Adicionar ao calendário”.' }));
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
      flash($('m-saved'), c ? T({ he: 'נוספו ' + c + ' חיובים חוזרים מהאשראי. מסמנים ליד כל אחד כמה משתמשים בו.', es: 'Cobros recurrentes agregados desde la tarjeta: ' + c + '. Marque en cada uno cuánto lo usa.', pt: 'Cobranças recorrentes adicionadas do cartão:' + c + '. Marque em cada uma quanto você a usa.' }) : T({ he: 'כל החיובים החוזרים כבר כאן ✓', es: 'Todos los cobros recurrentes ya están aquí ✓', pt: 'Todas as cobranças recorrentes já estão aqui ✓' }));
      used('import_ashrai');
    });
    $('m-csv').addEventListener('click', function () {
      var names = { m: T({ he: 'בחודש', es: 'al mes', pt: 'por mês' }), y: T({ he: 'בשנה', es: 'al año', pt: 'por ano' }), w: T({ he: 'בשבוע', es: 'a la semana', pt: 'por semana' }) }, u = { a: T({ he: 'הרבה', es: 'mucho', pt: 'muito' }), s: T({ he: 'לפעמים', es: 'a veces', pt: 'às vezes' }), n: T({ he: 'כמעט לא', es: 'casi nunca', pt: 'quase nunca' }) };
      var rows = [T({ he: ['מנוי', 'מחיר (₪)', 'כל כמה', 'בחודש (₪)', 'בשנה (₪)', 'כמה משתמשים', 'לבטל', 'מסתיים בתאריך', 'פרטי התוכנית'], es: ['Suscripción', 'Precio (₪)', 'Frecuencia', 'Al mes (₪)', 'Al año (₪)', 'Cuánto lo usa', 'Cancelar', 'Termina el', 'Detalles'], pt: ['Assinatura', 'Preço (₪)', 'Frequência', 'Por mês (₪)', 'Por ano (₪)', 'Quanto usa', 'Cancelar', 'Termina em', 'Detalhes'] })];
      st.list.forEach(function (r) { var m = monthly(r); rows.push([r.n, num(r.p), names[r.per] || '', Math.round(m), Math.round(m * 12), u[r.use] || '', r.cut ? T({ he: 'כן', es: 'Sí', pt: 'Sim' }) : '', r.end || '', r.note || '']); });
      var tm = st.list.reduce(function (s, r) { return s + monthly(r); }, 0);
      rows.push([], [T({ he: 'סך הכול', es: 'Total', pt: 'Total' }), '', '', Math.round(tm), Math.round(tm * 12)]);
      csvDownload(T({ he: 'המנויים שלי', es: 'Mis suscripciones', pt: 'Minhas assinaturas' }), rows);
      flash($('m-saved'), T({ he: 'נשמר קובץ. אפשר לפתוח אותו באקסל או בגוגל שיטס.', es: 'Archivo guardado. Puede abrirlo en Excel o en Google Sheets.', pt: 'Arquivo salvo. Você pode abri-lo no Excel ou no Google Sheets.' }));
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
    var st = load('mivtza', null) || { goal: '', target: '', start: '', members: [{ id: 1, n: T({ he: 'אבא', en: 'Dad', es: 'Papá', fr: 'Papa', pt: 'Pai' }), w: '50' }, { id: 2, n: T({ he: 'אמא', en: 'Mom', es: 'Mamá', fr: 'Maman', pt: 'Mãe' }), w: '50' }, { id: 3, n: '', w: '10' }], log: [], next: 4 };
    var mem = $('v-members');
    function store() { save('mivtza', st); }
    function color(i) { return COLORS[i % COLORS.length]; }
    function weekStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d.getTime(); }
    function drawSetup() {
      mem.innerHTML = st.members.map(function (m) { return rowHtml(m.n, m.w, T({ he: 'שם (יוסי, נועה...)', en: 'Name (Yossi, Noa...)', es: 'Nombre (Yossi, Noa...)', fr: 'Prénom (Yossi, Noa...)', pt: 'Nome (Yossi, Noa...)' }), T({ he: '₪ בשבוע', en: '₪ per week', es: '₪ por semana', fr: '₪ par semaine', pt: '₪ por semana' })); }).join('');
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
      $('v-what').textContent = st.goal || T({ he: 'המטרה שלנו', en: 'Our goal', es: 'Nuestra meta', fr: 'Notre objectif', pt: 'Nossa meta' });
      $('v-have').textContent = ils(have); $('v-need').textContent = ils(target);
      $('v-pct').textContent = Math.floor(pct) + '%';
      var fill = $('v-fill'); fill.style.height = pct + '%';
      var segs = [[start, 'rgba(220,183,99,.45)']].concat(st.members.map(function (m, i) { return [per[i], color(i)]; }));
      fill.innerHTML = have ? segs.map(function (s) { return s[0] > 0 ? '<i style="flex:' + s[0] + ' 0 0;background:' + s[1] + '"></i>' : ''; }).join('') : '';
      var weekly = st.members.reduce(function (s, m) { return s + num(m.w); }, 0), eta;
      if (!target) eta = T({ he: 'כותבים למעלה למה חוסכים וכמה צריך', en: 'Write above what you are saving for and how much you need', es: 'Escriba arriba para qué ahorran y cuánto necesitan', fr: 'Indiquez ci-dessus pour quoi vous épargnez et combien il faut', pt: 'Escreva acima para que estão poupando e quanto precisam' });
      else if (have >= target) eta = T({ he: '🎉 הגענו למטרה! זמן לחגוג יחד', en: '🎉 We reached the goal! Time to celebrate together', es: '🎉 ¡Llegamos a la meta! A celebrar juntos', fr: '🎉 Objectif atteint ! Place à la fête ensemble', pt: '🎉 Alcançamos a meta! Hora de comemorar juntos' });
      else if (!weekly) eta = T({ he: 'חסרים ', en: 'Still needed: ', es: 'Faltan ', fr: 'Il manque ', pt: 'Faltam ' }) + ils(target - have);
      else {
        var w = Math.ceil((target - have) / weekly), d = new Date(Date.now() + w * 7 * 864e5);
        eta = T({ he: 'חסרים ', en: 'Still needed: ', es: 'Faltan ', fr: 'Il manque ', pt: 'Faltam ' }) + ils(target - have) + T({ he: ' · עוד כ-', en: ' · about ', es: ' · unas ', fr: ' · encore environ ', pt: ' · mais cerca de ' }) + (w === 1 ? T({ he: 'שבוע אחד', en: 'one more week', es: '1 semana más', fr: '1 semaine', pt: '1 semana' }) : w + T({ he: ' שבועות', en: ' more weeks', es: ' semanas más', fr: ' semaines', pt: ' semanas' })) + T({ he: ' (בערך ', en: ' (around ', es: ' (hacia el ', fr: ' (vers le ', pt: ' (por volta de ' }) + d.toLocaleDateString(T({ he: 'he-IL', en: 'en-GB', es: 'es-419', fr: 'fr-FR', pt: 'pt-BR' }), { day: 'numeric', month: 'long' }) + ')';
      }
      $('v-eta').textContent = eta;
      // כרטיס לכל אחד: כמה שם, כפתור "שמתי", ו-8 השבועות האחרונים
      var nowW = weekStart(Date.now());
      $('v-kids').innerHTML = st.members.map(function (m, i) {
        var name = m.n || T({ he: 'בלי שם', en: 'No name', es: 'Sin nombre', fr: 'Sans nom', pt: 'Sem nome' }), wks = '';
        for (var k = 7; k >= 0; k--) {
          var ws = nowW - k * 7 * 864e5, we = ws + 7 * 864e5;
          var on = st.log.some(function (l) { return l.id === m.id && l.t >= ws && l.t < we; });
          wks += '<span' + (on ? ' class="on" style="background:' + color(i) + '"' : '') + ' title="' + (k ? T({ he: 'לפני ', en: 'Weeks ago: ', es: 'Hace ', fr: 'Il y a ', pt: 'Há ' }) + k + T({ he: ' שבועות', en: '', es: ' semanas', fr: ' sem.', pt: ' sem.' }) : T({ he: 'השבוע', en: 'This week', es: 'Esta semana', fr: 'Cette semaine', pt: 'Esta semana' })) + '">' + (on ? '✓' : (k ? '' : '•')) + '</span>';
        }
        return '<div class="kid"><span class="dot" style="background:' + color(i) + '22;border:2px solid ' + color(i) + ';color:' + color(i) + '">' + esc(name.charAt(0)) + '</span>' +
          '<div><div class="nm">' + esc(name) + '</div><div class="tt">' + T({ he: 'שם עד עכשיו ', en: 'Put in so far: ', es: 'Puso hasta ahora ', fr: 'Versé jusqu’ici : ', pt: 'Colocou até agora ' }) + ils(per[i]) + '<br><button class="linkish" type="button" data-other="' + m.id + '">' + T({ he: 'סכום אחר', en: 'Other amount', es: 'Otro monto', fr: 'Autre montant', pt: 'Outro valor' }) + '</button></div></div>' +
          '<button class="coin" type="button" data-coin="' + m.id + '">' + T({ he: 'שמתי', en: 'I put in', es: 'Puse', fr: 'J’ai mis', pt: 'Coloquei' }) + '<br>' + ils(num(m.w)) + '</button>' +
          '<div class="weeks" aria-label="' + T({ he: '8 השבועות האחרונים', en: 'Last 8 weeks', es: 'Últimas 8 semanas', fr: 'Les 8 dernières semaines', pt: 'Últimas 8 semanas' }) + '">' + wks + '</div></div>';
      }).join('');
      var names = {}; st.members.forEach(function (m) { names[m.id] = m.n || T({ he: 'בלי שם', en: 'No name', es: 'Sin nombre', fr: 'Sans nom', pt: 'Sem nome' }); });
      $('v-log').innerHTML = st.log.slice().reverse().map(function (l, k) {
        return '<div><span>' + esc(names[l.id] || T({ he: 'מישהו', en: 'Someone', es: 'Alguien', fr: 'Quelqu’un', pt: 'Alguém' })) + ' · ' + new Date(l.t).toLocaleDateString(T({ he: 'he-IL', en: 'en-GB', es: 'es-419', fr: 'fr-FR', pt: 'pt-BR' }), { day: 'numeric', month: 'numeric' }) + '</span><span><b>' + ils(l.a) + '</b>' + (k === 0 ? ' · <button class="linkish" type="button" id="v-undo">' + T({ he: 'ביטול', en: 'Undo', es: 'Deshacer', fr: 'Annuler', pt: 'Desfazer' }) + '</button>' : '') + '</span></div>';
      }).join('') || '<p class="note">' + T({ he: 'עוד לא שמנו כלום. הלחיצה הראשונה היא הכי חשובה.', en: 'Nothing in yet. The first tap matters most.', es: 'Todavía no pusimos nada. El primer toque es el más importante.', fr: 'Rien pour l’instant. Le premier geste est le plus important.', pt: 'Ainda não colocamos nada. O primeiro toque é o mais importante.' }) + '</p>';
      return have;
    }
    function deposit(id, a) {
      if (!(a > 0)) return;
      var before = render();
      st.log.push({ id: id, a: a, t: Date.now() }); store();
      var after = render(), target = num(st.target);
      if (target && before < target && after >= target) { pop('🎉'); used('goal'); } else pop('🪙');
      flash($('v-saved'), T({ he: 'נכנס לצנצנת: ', en: 'Added to the jar: ', es: 'Entró al frasco: ', fr: 'Ajouté au bocal : ', pt: 'Entrou no pote: ' }) + ils(a));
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
      if (has && !confirm(T({ he: 'להסיר את ', en: 'Remove ', es: '¿Quitar ', fr: 'Retirer ', pt: 'Remover ' }) + (m.n || T({ he: 'השורה', en: 'this row', es: 'esta fila', fr: 'cette ligne', pt: 'esta linha' })) + T({ he: '? מה שהוא כבר שם יימחק מהצנצנת.', en: '? What they already put in will be removed from the jar.', es: '? Lo que ya puso se borrará del frasco.', fr: ' ? Ce qui a déjà été versé sera retiré du bocal.', pt: '? O que já colocou será apagado do pote.' }))) return;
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
      if (o) { var v = prompt(T({ he: 'כמה שמת? (₪)', en: 'How much did you put in? (₪)', es: '¿Cuánto puso? (₪)', fr: 'Combien avez-vous mis ? (₪)', pt: 'Quanto você colocou? (₪)' })); if (v != null) deposit(+o.getAttribute('data-other'), num(v)); }
    });
    $('v-log').addEventListener('click', function (e) {
      if (e.target.id !== 'v-undo') return;
      st.log.pop(); store(); render();
    });
    $('v-new').addEventListener('click', function () {
      if (!confirm(T({ he: 'להתחיל מבצע חדש? המטרה ומה ששמתם יתאפסו. האנשים והסכומים השבועיים נשארים.', en: 'Start a new round? The goal and what you put in will be reset. People and weekly amounts stay.', es: '¿Empezar una nueva ronda? La meta y lo que pusieron se reinician. Las personas y los montos semanales quedan.', fr: 'Commencer une nouvelle collecte ? L’objectif et les versements seront remis à zéro. Les personnes et les montants hebdomadaires restent.', pt: 'Começar uma nova rodada? A meta e o que foi colocado serão zerados. As pessoas e os valores semanais ficam.' }))) return;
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
      return '<div class="lrow kid4"><input type="text" data-k="n" maxlength="30" aria-label="' + T({ he: 'שם הילד', en: 'Child’s name', es: 'Nombre del niño', fr: 'Prénom de l’enfant', pt: 'Nome da criança' }) + '" placeholder="' + T({ he: 'שם', en: 'Name', es: 'Nombre', fr: 'Prénom', pt: 'Nome' }) + '" value="' + esc(k.n) + '">' +
        '<button class="del" type="button" data-del aria-label="' + T({ he: 'למחוק', en: 'Delete', es: 'Eliminar', fr: 'Supprimer', pt: 'Excluir' }) + '">×</button>' +
        '<input type="text" class="num-in" data-k="a" inputmode="decimal" aria-label="' + T({ he: 'גיל היום', en: 'Age today', es: 'Edad hoy', fr: 'Âge actuel', pt: 'Idade hoje' }) + '" placeholder="' + T({ he: 'גיל היום', en: 'Age today', es: 'Edad hoy', fr: 'Âge actuel', pt: 'Idade hoje' }) + '" value="' + esc(k.a) + '">' +
        '<input type="text" class="num-in" data-k="h" inputmode="decimal" aria-label="' + T({ he: 'כבר נחסך בשקלים', en: 'Already saved, in shekels', es: 'Ya ahorrado, en shekels', fr: 'Déjà épargné, en shekels', pt: 'Já poupado, em shekels' }) + '" placeholder="' + T({ he: 'כבר יש ₪', en: 'Saved ₪', es: 'Ya hay ₪', fr: 'Déjà ₪', pt: 'Já tem ₪' }) + '" value="' + esc(k.h) + '">' +
        '<input type="text" class="num-in" data-k="m" inputmode="decimal" aria-label="' + T({ he: 'בחודש בשקלים', en: 'Per month, in shekels', es: 'Por mes, en shekels', fr: 'Par mois, en shekels', pt: 'Por mês, em shekels' }) + '" placeholder="' + T({ he: 'בחודש ₪', en: 'Monthly ₪', es: 'Por mes ₪', fr: 'Par mois ₪', pt: 'Por mês ₪' }) + '" value="' + esc(split ? '' : k.m) + '"' + (split ? ' disabled' : '') + '></div>';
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
        var name = k.n || T({ he: 'ילד ', en: 'Child ', es: 'Niño ', fr: 'Enfant ', pt: 'Criança ' }) + (i + 1), gp = v ? Math.max(0, (v - d) / v * 100) : 0;
        html += '<div class="yk"><div class="yk-top"><b>' + esc(name) + '</b><span class="n">' + ils(v) + '</span></div>' +
          '<div class="note">' + (n ? T({ he: 'בגיל ', en: 'At age ', es: 'A los ', fr: 'À ', pt: 'Aos ' }) + age + T({ he: ', בעוד ', en: ', in ', es: ' años, en ', fr: ' ans, dans ', pt: ' anos, em ' }) + (years % 1 ? years.toFixed(1) : years) + T({ he: ' שנים · ', en: ' years · ', es: ' años · ', fr: ' ans · ', pt: ' anos · ' }) + ils(m) + T({ he: ' בחודש', en: ' per month', es: ' por mes', fr: ' par mois', pt: ' por mês' }) : T({ he: 'כבר בגיל ', en: 'Already ', es: 'Ya tiene ', fr: 'Déjà ', pt: 'Já tem ' }) + age + T({ he: ' או יותר', en: ' or older', es: ' años o más', fr: ' ans ou plus', pt: ' anos ou mais' })) + '</div>' +
          '<div class="bar2" aria-hidden="true"><i style="width:' + (100 - gp).toFixed(1) + '%;background:var(--gold)"></i><i style="width:' + gp.toFixed(1) + '%;background:var(--good)"></i></div>' +
          '<div class="note">' + T({ he: 'הפקדות ', en: 'Deposits ', es: 'Depósitos ', fr: 'Versements ', pt: 'Depósitos ' }) + ils(d) + T({ he: ' · תשואה ', en: ' · returns ', es: ' · rendimiento ', fr: ' · rendement ', pt: ' · rendimento ' }) + ils(v - d) + '</div></div>';
      });
      $('y-lbl').textContent = T({ he: 'כולם ביחד, כשיגיעו לגיל ', en: 'All together, when they reach age ', es: 'Todos juntos, cuando lleguen a la edad de ', fr: 'Tous ensemble, à l’âge de ', pt: 'Todos juntos, quando chegarem à idade de ' }) + age;
      $('y-big').textContent = ils(tot);
      $('y-sub').textContent = tot ? T({ he: 'מזה ', en: 'Of this, ', es: 'De esto, ', fr: 'Dont ', pt: 'Disso, ' }) + ils(dep) + T({ he: ' הפקדות, ו-', en: ' is deposits and ', es: ' son depósitos y ', fr: ' de versements et ', pt: ' são depósitos e ' }) + ils(tot - dep) + T({ he: ' מהתשואה (לפי ', en: ' is returns (at ', es: ' es rendimiento (al ', fr: ' de rendement (à ', pt: ' são rendimento (a ' }) + rate + T({ he: '% בשנה)', en: '% a year)', es: '% anual)', fr: ' % par an)', pt: '% ao ano)' }) : T({ he: 'ממלאים את הילדים, והחשבון יופיע כאן', en: 'Fill in the children and the calculation will appear here', es: 'Complete los datos de los niños y el cálculo aparecerá aquí', fr: 'Ajoutez les enfants et le calcul apparaîtra ici', pt: 'Preencha as crianças e o cálculo aparecerá aqui' });
      $('y-res').innerHTML = tot ? html + '<p class="note" style="margin-top:.5rem">' + T({ he: 'זהב: מה שהפקדתם. ירוק: מה שהתשואה הוסיפה.', en: 'Gold: what you deposited. Green: what returns added.', es: 'Dorado: lo que depositaron. Verde: lo que sumó el rendimiento.', fr: 'Or : vos versements. Vert : l’apport du rendement.', pt: 'Dourado: o que você depositou. Verde: o que o rendimento acrescentou.' }) + '</p>' : '';
      $('y-month-sum').textContent = monthSum ? ils(monthSum) + T({ he: ' בחודש', en: ' per month', es: ' por mes', fr: ' par mois', pt: ' por mês' }) : '';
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
    var MON = T({ he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] });
    var SH = T({ he: ['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יוני', 'יולי', 'אוג', 'ספט', 'אוק', 'נוב', 'דצמ'], es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'] });
    var FREQ = T({ he: [['m', 'כל חודש'], ['2', 'כל חודשיים'], ['q', 'כל 3 חודשים'], ['y', 'פעם בשנה'], ['o', 'פעם אחת']], es: [['m', 'Cada mes'], ['2', 'Cada 2 meses'], ['q', 'Cada 3 meses'], ['y', 'Una vez al año'], ['o', 'Una sola vez']], pt: [['m', 'Todo mês'], ['2', 'A cada 2 meses'], ['q', 'A cada 3 meses'], ['y', 'Uma vez por ano'], ['o', 'Uma única vez']] });
    var now = new Date(), cur = now.getMonth() + 1;
    var st = load('shana', null) || { list: [] };
    var box = $('s-list');
    function store() { save('shana', st); }
    function rowS(r) {
      return '<div class="sub-item"><div class="lrow yr"><input type="text" data-k="n" maxlength="40" aria-label="' + T({ he: 'שם ההוצאה', es: 'Nombre del gasto', pt: 'Nome da despesa' }) + '" placeholder="' + T({ he: 'שם ההוצאה', es: 'Nombre del gasto', pt: 'Nome da despesa' }) + '" value="' + esc(r.n) + '">' +
        '<button class="del" type="button" data-del aria-label="' + T({ he: 'למחוק', es: 'Eliminar', pt: 'Excluir' }) + '">×</button>' +
        '<input type="text" class="num-in" data-k="a" inputmode="decimal" aria-label="' + T({ he: 'סכום בשקלים', en: 'Amount in shekels', es: 'Monto en shekels', fr: 'Montant en shekels', pt: 'Valor em shekels' }) + '" placeholder="₪" value="' + esc(r.a) + '">' +
        '<select data-k="f" aria-label="' + T({ he: 'כל כמה זמן', es: 'Con qué frecuencia', pt: 'Com que frequência' }) + '">' + FREQ.map(function (f) { return '<option value="' + f[0] + '"' + (r.f === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</select>' +
        '<select data-k="mo" aria-label="' + T({ he: 'באיזה חודש', es: 'En qué mes', pt: 'Em que mês' }) + '"' + (r.f === 'm' ? ' hidden' : '') + '>' + MON.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (+r.mo === i + 1 ? ' selected' : '') + '>' + (r.f === 'm' ? T({ he: 'כל חודש', es: 'Cada mes', pt: 'Todo mês' }) : (r.f === 'y' || r.f === 'o' ? T({ he: 'ב', es: 'En ', pt: 'Em' }) : T({ he: 'החל מ', es: 'Desde ', pt: 'A partir de' })) + m) + '</option>'; }).join('') + '</select>' +
        '</div></div>';
    }
    function draw() {
      box.innerHTML = st.list.map(rowS).join('') || T({ he: '<p class="note" style="text-align:center">עוד אין הוצאות. לוחצים על שם למעלה, או על "הוצאה אחרת".</p>', es: '<p class="note" style="text-align:center">Todavía no hay gastos. Toque un nombre arriba, o «Otro gasto».</p>', pt: '<p class="note" style="text-align:center">Ainda não há despesas. Toque em um nome acima ou em «Outra despesa».</p>' });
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
      $('s-lbl').textContent = T({ he: 'ב' + MON[cur - 1] + ' יורד לך', es: 'En ' + MON[cur - 1] + ' se le cobra', pt: 'Em' + MON[cur - 1] + ' são cobrados de você' });
      $('s-sub').textContent = year ? T({ he: 'ובחודש הבא, ', es: 'Y el mes siguiente, ', pt: 'E no mês seguinte,' }) + MON[cur % 12] + ': ' + ils(ms[1]) : T({ he: 'מוסיפים הוצאות למטה, והלוח יתמלא', es: 'Agregue gastos abajo y la tabla se llenará', pt: 'Adicione despesas abaixo e a tabela será preenchida' });
      $('s-year').textContent = ils(year); $('s-avg').textContent = ils(avg);
      $('s-max').textContent = year ? MON[(cur - 1 + mk) % 12] : '-';
      $('s-chart').innerHTML = ms.map(function (v, k) {
        var h = mx ? Math.max(3, v / mx * 100) : 3, hi = year && v > avg * 1.25;
        return '<div class="mcol' + (k === 0 ? ' now' : '') + '" title="' + MON[(cur - 1 + k) % 12] + ': ' + ils(v) + '"><span class="v">' + (v ? Math.round(v / 100) / 10 + 'K' : '') + '</span><i style="height:' + h.toFixed(0) + '%"' + (hi ? ' class="hi"' : '') + '></i><span class="d">' + SH[(cur - 1 + k) % 12] + '</span></div>';
      }).join('');
      // חיובים לא חודשיים בחודשיים הקרובים
      var soon = [];
      [0, 1].forEach(function (k) {
        st.list.forEach(function (r) { if (r.f !== 'm' && charge(r, k) && num(r.a) >= 200) soon.push((k ? T({ he: 'בחודש הבא', es: 'El próximo mes', pt: 'Próximo mês' }) : T({ he: 'החודש', es: 'Este mes', pt: 'Este mês' })) + ' (' + MON[(cur - 1 + k) % 12] + '): <b>' + esc(r.n || T({ he: 'הוצאה', es: 'Gasto', pt: 'Despesa' })) + '</b> ' + ils(num(r.a))); });
      });
      var heavy = year && mx > avg * 1.25 ? '<p style="margin-top:.5rem">' + T({ he: 'החודש הכי כבד', es: 'El mes más pesado', pt: 'O mês mais pesado' }) + ': <b>' + MON[(cur - 1 + mk) % 12] + '</b>, ' + ils(mx) + T({ he: '. זה ' + ils(mx - avg) + ' מעל הממוצע. אם שמים בצד ' + ils(avg) + ' כל חודש, הוא לא יפתיע.', es: '. Son ' + ils(mx - avg) + ' más que el promedio. Si aparta ' + ils(avg) + ' cada mes, no lo tomará por sorpresa.', pt: '. São' + ils(mx - avg) + ' a mais que a média. Se você separar' + ils(avg) + ' por mês, não será pego de surpresa.' }) + '</p>' : '';
      $('s-soon').innerHTML = (soon.length ? '<p><b>⏰ ' + T({ he: 'חיובים גדולים שמגיעים', es: 'Cargos grandes que se acercan', pt: 'Cobranças grandes se aproximando' }) + ':</b></p><ul>' + soon.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' : '') + heavy;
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
      store(); draw(); calc(); flash($('s-saved'), c ? T({ he: 'נוספו ' + c + ' מנויים', es: 'Suscripciones agregadas: ' + c, pt: 'Assinaturas adicionadas:' + c }) : T({ he: 'כל המנויים כבר כאן', es: 'Todas las suscripciones ya están aquí', pt: 'Todas as assinaturas já estão aqui' })); used('import');
    });
    $('s-import2').addEventListener('click', function () {
      var as = load('ashrai', { recs: [] }), have = st.list.map(function (r) { return key(r.n); }), c = 0;
      (as.recs || []).forEach(function (x) {
        if (!(x.a > 0) || have.indexOf(key(x.n)) > -1) return;
        add(x.n, 'm', String(Math.round(x.a * 100) / 100)); have.push(key(x.n)); c++;
      });
      store(); draw(); calc(); flash($('s-saved'), c ? T({ he: 'נוספו ' + c + ' חיובים חוזרים מהאשראי', es: 'Cargos recurrentes de la tarjeta agregados: ' + c, pt: 'Cobranças recorrentes do cartão adicionadas:' + c }) : T({ he: 'כל החיובים החוזרים כבר כאן', es: 'Todos los cargos recurrentes ya están aquí', pt: 'Todas as cobranças recorrentes já estão aqui' })); used('import_ashrai');
    });
    $('s-csv').addEventListener('click', function () {
      var hdr = T({ he: ['הוצאה', 'סכום (₪)', 'כל כמה'], es: ['Gasto', 'Monto (₪)', 'Frecuencia'], pt: ['Despesa', 'Valor (₪)', 'Frequência'] }), fq = {};
      FREQ.forEach(function (f) { fq[f[0]] = f[1]; });
      for (var k = 0; k < 12; k++) hdr.push(MON[(cur - 1 + k) % 12]);
      var rows = [hdr];
      st.list.forEach(function (r) { var row = [r.n, num(r.a), fq[r.f] || '']; for (var k = 0; k < 12; k++) row.push(Math.round(charge(r, k))); rows.push(row); });
      var tot = [T({ he: 'סך הכול', es: 'Total', pt: 'Total' }), '', '']; months().forEach(function (v) { tot.push(Math.round(v)); }); rows.push([], tot);
      csvDownload(T({ he: 'הוצאות לאורך השנה', es: 'Gastos del año', pt: 'Despesas do ano' }), rows);
      flash($('s-saved'), T({ he: 'נשמר קובץ. אפשר לפתוח אותו באקסל או בגוגל שיטס.', es: 'Archivo guardado. Puede abrirlo en Excel o Google Sheets.', pt: 'Arquivo salvo. Você pode abri-lo no Excel ou no Google Sheets.' })); used('csv');
    });
    draw(); calc();
  })();

  // =====================================================================
  // K4 מסדר מסמכי הכסף
  // =====================================================================
  (function () {
    if (!$('mismachim')) return;
    var CATS = T({ he: [
      ['הכנסות ומס', '💼', [
        ['tlush', 'תלושי שכר', 'לפחות 7 שנים, ועדיף עד הפנסיה', 'אם יש טעות בפנסיה או בזכויות, התלוש הוא ההוכחה'],
        ['106', 'טופס 106 (מכל מעסיק, כל שנה)', '7 שנים', 'צריך אותו להחזר מס, ואפשר לבקש עד 6 שנים אחורה'],
        ['867', 'טופס 867 מהבנק (ריבית ורווחים)', '7 שנים', ''],
        ['truma', 'קבלות על תרומות (סעיף 46)', '7 שנים', 'מזכות בזיכוי ממס'],
        ['shuma', 'מכתבים מרשות המסים ושומות', '7 שנים', '']
      ]],
      ['בנק ואשראי', '🏦', [
        ['bank', 'דפי חשבון בנק', '7 שנים', 'רוב הבנקים שומרים גם אצלם, אבל עדיף עותק'],
        ['ashrai', 'פירוט כרטיסי אשראי', 'שנתיים, או יותר אם יש בו הוצאה מוכרת', ''],
        ['halvaa', 'הסכמי הלוואות', 'עד סוף ההחזר', ''],
        ['silluk', 'אישור סילוק הלוואה או משכנתא', 'לתמיד', 'מוכיח שהחוב נסגר']
      ]],
      ['ביטוחים', '🛡️', [
        ['polisa', 'פוליסות ביטוח (בריאות, חיים, דירה, רכב)', 'כל זמן שהן בתוקף, ועוד 3 שנים', 'אפשר לתבוע גם אחרי שהפוליסה נגמרה'],
        ['tvia', 'תביעות ותשובות מחברות ביטוח', 'עד שהעניין נסגר, ועוד 3 שנים', '']
      ]],
      ['בית', '🏠', [
        ['schirut', 'חוזה שכירות', 'כל תקופת השכירות, ועוד 7 שנים', ''],
        ['taboo', 'מסמכי קנייה של דירה (חוזה, נסח טאבו)', 'לתמיד', ''],
        ['arnona', 'ארנונה, חשמל, מים, גז', 'שנה עד שנתיים', 'הנחה בארנונה? לשמור את האישור עד שמתחדש']
      ]],
      ['רכב', '🚗', [
        ['rishayon', 'רישיון רכב וביטוח חובה', 'כל זמן שהרכב אצלך', ''],
        ['mechira', 'הסכם קנייה או מכירה של רכב', '7 שנים אחרי המכירה', 'מוכיח ממתי הרכב לא שלך (דוחות, תאונות)']
      ]],
      ['פנסיה וחיסכון', '🌱', [
        ['pensia', 'דוחות שנתיים מהפנסיה, הגמל וההשתלמות', 'עד הפרישה', 'כדי לבדוק שכל ההפקדות נכנסו'],
        ['yeladim', 'חיסכון לכל ילד ופיקדונות', 'עד שהכסף נמשך', '']
      ]],
      ['זכויות', '📜', [
        ['nechut', 'אישורי נכות (ועדות רפואיות, ביטוח לאומי, משרד הביטחון)', 'לתמיד', 'משמשים להטבות במס, בארנונה ועוד'],
        ['bituach', 'מכתבים מביטוח לאומי (קצבאות, החלטות)', 'לתמיד', ''],
        ['shichrur', 'תעודת שחרור משירות', 'לתמיד', 'נקודות זיכוי והטבות לחיילים משוחררים']
      ]],
      ['קבלות ואחריות', '🧾', [
        ['achrayut', 'תעודות אחריות וחשבוניות על מוצרים', 'כל זמן האחריות', ''],
        ['yakar', 'קבלות על דברים יקרים (מחשב, תכשיטים, ריהוט)', 'כל זמן שהם אצלך', 'לביטוח דירה, אם קורה משהו'],
        ['refui', 'קבלות רפואיות (תרופות, טיפולים, משקפיים)', '3 שנים', 'להחזרים מהביטוח המשלים או הפרטי']
      ]]
    ], es: [['Ingresos e impuestos', '💼', [['tlush', 'Recibos de sueldo', 'Al menos 7 años, mejor hasta la jubilación', 'Si hay un error en la pensión o en los derechos, el recibo es la prueba'], ['106', 'Formulario 106 (de cada empleador, cada año)', '7 años', 'Se necesita para la devolución de impuestos, que se puede pedir hasta 6 años atrás'], ['867', 'Formulario 867 del banco (intereses y ganancias)', '7 años', ''], ['truma', 'Recibos de donaciones (artículo 46)', '7 años', 'Dan un crédito fiscal'], ['shuma', 'Cartas de la Autoridad Tributaria y liquidaciones', '7 años', '']]], ['Banco y crédito', '🏦', [['bank', 'Estados de cuenta bancarios', '7 años', 'La mayoría de los bancos también los guarda, pero es mejor tener copia'], ['ashrai', 'Resúmenes de tarjetas de crédito', '2 años, o más si incluyen un gasto deducible', ''], ['halvaa', 'Contratos de préstamos', 'Hasta terminar de pagar', ''], ['silluk', 'Constancia de cancelación de un préstamo o hipoteca', 'Para siempre', 'Prueba que la deuda quedó cerrada']]], ['Seguros', '🛡️', [['polisa', 'Pólizas de seguro (salud, vida, vivienda, auto)', 'Mientras estén vigentes, y 3 años más', 'Se puede reclamar incluso después de que la póliza termine'], ['tvia', 'Reclamos y respuestas de las aseguradoras', 'Hasta que se cierre el asunto, y 3 años más', '']]], ['Vivienda', '🏠', [['schirut', 'Contrato de alquiler', 'Todo el alquiler, y 7 años más', ''], ['taboo', 'Documentos de compra de una vivienda (contrato, extracto del registro)', 'Para siempre', ''], ['arnona', 'Arnona (impuesto municipal), electricidad, agua, gas', 'De 1 a 2 años', '¿Descuento en la arnona? Guarde la constancia hasta que se renueve']]], ['Vehículo', '🚗', [['rishayon', 'Licencia del vehículo y seguro obligatorio', 'Mientras el vehículo sea suyo', ''], ['mechira', 'Contrato de compra o venta de un vehículo', '7 años después de la venta', 'Prueba desde cuándo el vehículo ya no es suyo (multas, accidentes)']]], ['Pensión y ahorro', '🌱', [['pensia', 'Informes anuales de pensión, gemel y fondo de capacitación', 'Hasta la jubilación', 'Para verificar que entraron todos los aportes'], ['yeladim', 'Ahorro para cada hijo y depósitos', 'Hasta retirar el dinero', '']]], ['Derechos', '📜', [['nechut', 'Constancias de discapacidad (comisiones médicas, Bituaj Leumí, Ministerio de Defensa)', 'Para siempre', 'Sirven para beneficios de impuestos, arnona y más'], ['bituach', 'Cartas de Bituaj Leumí (asignaciones, decisiones)', 'Para siempre', ''], ['shichrur', 'Certificado de baja del servicio', 'Para siempre', 'Puntos fiscales y beneficios para soldados dados de baja']]], ['Recibos y garantías', '🧾', [['achrayut', 'Certificados de garantía y facturas de productos', 'Mientras dure la garantía', ''], ['yakar', 'Recibos de cosas de valor (computadora, joyas, muebles)', 'Mientras las tenga', 'Para el seguro de la vivienda, si pasa algo'], ['refui', 'Recibos médicos (medicamentos, tratamientos, anteojos)', '3 años', 'Para reembolsos del seguro complementario o privado']]]], fr: [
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
    ], pt: [['Renda e impostos', '💼', [['tlush', 'Holerites', 'Pelo menos 7 anos, de preferência até a aposentadoria', 'Se houver erro na previdência ou nos direitos, o holerite é a prova'], ['106', 'Formulário 106 (de cada empregador, a cada ano)', '7 anos', 'Necessário para a restituição de impostos, que pode ser pedida até 6 anos para trás'], ['867', 'Formulário 867 do banco (juros e ganhos)', '7 anos', ''], ['truma', 'Recibos de doações (artigo 46)', '7 anos', 'Dão um crédito fiscal'], ['shuma', 'Cartas da Autoridade Tributária e avaliações', '7 anos', '']]], ['Banco e crédito', '🏦', [['bank', 'Extratos bancários', '7 anos', 'A maioria dos bancos também os guarda, mas é melhor ter uma cópia'], ['ashrai', 'Faturas de cartão de crédito', '2 anos, ou mais se incluírem uma despesa dedutível', ''], ['halvaa', 'Contratos de empréstimo', 'Até terminar de pagar', ''], ['silluk', 'Comprovante de quitação de um empréstimo ou financiamento imobiliário', 'Para sempre', 'Prova que a dívida foi encerrada']]], ['Seguros', '🛡️', [['polisa', 'Apólices de seguro (saúde, vida, residência, carro)', 'Enquanto estiverem em vigor, e mais 3 anos', 'É possível pedir indenização mesmo depois que a apólice termina'], ['tvia', 'Pedidos de indenização e respostas das seguradoras', 'Até o assunto ser encerrado, e mais 3 anos', '']]], ['Moradia', '🏠', [['schirut', 'Contrato de aluguel', 'Durante todo o aluguel, e mais 7 anos', ''], ['taboo', 'Documentos de compra de um imóvel (contrato, certidão do registro)', 'Para sempre', ''], ['arnona', 'Arnona (imposto municipal), luz, água, gás', 'De 1 a 2 anos', 'Desconto na arnona? Guarde o comprovante até a renovação']]], ['Veículo', '🚗', [['rishayon', 'Licença do veículo e seguro obrigatório', 'Enquanto o veículo for seu', ''], ['mechira', 'Contrato de compra ou venda de um veículo', '7 anos depois da venda', 'Prova desde quando o veículo não é mais seu (multas, acidentes)']]], ['Previdência e poupança', '🌱', [['pensia', 'Relatórios anuais de previdência, gemel e fundo de capacitação', 'Até a aposentadoria', 'Para conferir se todos os aportes entraram'], ['yeladim', 'Poupança para cada filho e depósitos', 'Até sacar o dinheiro', '']]], ['Direitos', '📜', [['nechut', 'Comprovantes de deficiência (juntas médicas, Bituach Leumi, Ministério da Defesa)', 'Para sempre', 'Servem para benefícios de impostos, arnona e mais'], ['bituach', 'Cartas do Bituach Leumi (benefícios, decisões)', 'Para sempre', ''], ['shichrur', 'Certificado de baixa do serviço militar', 'Para sempre', 'Pontos fiscais e benefícios para soldados que deram baixa']]], ['Recibos e garantias', '🧾', [['achrayut', 'Certificados de garantia e notas fiscais de produtos', 'Enquanto durar a garantia', ''], ['yakar', 'Recibos de coisas de valor (computador, joias, móveis)', 'Enquanto você as tiver', 'Para o seguro residencial, se acontecer algo'], ['refui', 'Recibos médicos (remédios, tratamentos, óculos)', '3 anos', 'Para reembolsos do seguro complementar ou privado']]]] });
    var st = load('mismachim', null) || { done: {} };
    var total = 0;
    CATS.forEach(function (c) { total += c[2].length; });
    $('d-list').innerHTML = CATS.map(function (c) {
      return '<section class="box"><h2>' + c[1] + ' ' + esc(c[0]) + '</h2><div class="checks">' + c[2].map(function (d) {
        return '<label class="doc"><input type="checkbox" data-id="' + d[0] + '"' + (st.done[d[0]] ? ' checked' : '') + '><span><b>' + esc(d[1]) + '</b><small>' + T({ he: 'לשמור: ', es: 'Guardar: ', fr: 'À conserver : ', pt: 'Guardar:' }) + esc(d[2]) + (d[3] ? ' · ' + esc(d[3]) : '') + '</small></span></label>';
      }).join('') + '</div></section>';
    }).join('');
    var TREE = T({ he: 'כסף\n', es: 'Dinero\n', fr: 'Argent\n', pt: 'Dinheiro\n' }) + CATS.map(function (c, i) { return (i === CATS.length - 1 ? '└── ' : '├── ') + c[0]; }).join('\n') + T({ he: '\n\nבתוך כל תיקייה: תיקייה לכל שנה (2025, 2026...)', es: '\n\nDentro de cada carpeta: una carpeta por año (2025, 2026...)', fr: '\n\nDans chaque dossier : un sous-dossier par année (2025, 2026...)', pt: '\n\nDentro de cada pasta: uma pasta por ano (2025, 2026...)' });
    $('d-tree').textContent = TREE;
    function calc() {
      var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length, p = Math.round(n / total * 100);
      $('d-pct').textContent = p + T({ he: '%', es: '%', fr: '\u00a0%', pt: '%' });
      $('d-bar').style.width = p + '%';
      $('d-sub').textContent = n === total ? T({ he: 'הכול מסודר. כל הכבוד!', es: 'Todo ordenado. ¡Muy bien!', fr: 'Tout est classé. Bravo !', pt: 'Tudo em ordem. Muito bem!' }) : T({ he: n + ' מתוך ' + total + ' סוגי מסמכים. מסמנים מה כבר שמור במקום שלו.', es: n + ' de ' + total + ' tipos de documentos. Marque lo que ya está guardado en su lugar.', fr: n + ' sur ' + total + ' types de documents. Cochez ce qui est déjà rangé à sa place.', pt: n + ' de' + total + ' tipos de documentos. Marque o que já está guardado no lugar.' });
    }
    $('d-list').addEventListener('change', function (e) {
      var id = e.target.getAttribute('data-id'); if (!id) return;
      st.done[id] = e.target.checked; save('mismachim', st); calc(); used('check');
    });
    $('d-dl').addEventListener('click', function () {
      var txt = T({ he: 'מסמכי הכסף שלי – ', es: 'Mis documentos de dinero: ', fr: 'Mes documents financiers – ', pt: 'Meus documentos financeiros:' }) + today() + '\n\n' + CATS.map(function (c) {
        return c[0] + '\n' + c[2].map(function (d) { return (st.done[d[0]] ? '[✓] ' : '[ ] ') + d[1] + T({ he: ' – לשמור: ', es: ' – guardar: ', fr: ' – à conserver : ', pt: ' – guardar:' }) + d[2]; }).join('\n');
      }).join('\n\n') + T({ he: '\n\nתבנית תיקיות:\n', es: '\n\nModelo de carpetas:\n', fr: '\n\nModèle de dossiers :\n', pt: '\n\nModelo de pastas:\n' }) + TREE + T({ he: '\n\nמתוך כלים לכסף: https://hakelim.com/kesef/mismachim/\n', es: '\n\nDe las herramientas de dinero: https://hakelim.com/kesef/mismachim/es/\n', fr: '\n\nOutils argent : https://hakelim.com/kesef/mismachim/fr/\n', pt: '\n\nDas ferramentas de dinheiro: https://hakelim.com/kesef/mismachim/pt/\n' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/plain;charset=utf-8' }));
      a.download = T({ he: 'מסמכי הכסף שלי – ', es: 'Mis documentos de dinero: ', fr: 'Mes documents financiers – ', pt: 'Meus documentos financeiros:' }) + today() + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
      flash($('d-saved'), T({ he: 'נשמר קובץ עם הרשימה והתבנית.', es: 'Se guardó un archivo con la lista y el modelo.', fr: 'Un fichier avec la liste et le modèle a été enregistré.', pt: 'Foi salvo um arquivo com a lista e o modelo.' })); used('download');
    });
    calc();
  })();

  // =====================================================================
  // K3 האם כדאי לבדוק החזר מס
  // =====================================================================
  (function () {
    if (!$('hechzer')) return;
    var BASE_DOCS = T({ he: [['106', 'טופס 106 מכל מעסיק, לכל שנה'], ['tz', 'צילום תעודת זהות עם הספח'], ['bank', 'אישור ניהול חשבון בנק (להעברת ההחזר)']], es: [['106', 'Formulario 106 de cada empleador, por cada año'], ['tz', 'Copia del documento de identidad (teudat zehut) con su anexo'], ['bank', 'Constancia de cuenta bancaria (para depositar la devolución)']], fr: [['106', 'Formulaire 106 de chaque employeur, pour chaque année'], ['tz', 'Copie de la carte d’identité (teoudat zehout) avec son annexe'], ['bank', 'Attestation de compte bancaire (pour le virement du remboursement)']], pt: [['106', 'Formulário 106 de cada empregador, de cada ano'], ['tz', 'Cópia do documento de identidade (teudat zehut) com o anexo'], ['bank', 'Comprovante de conta bancária (para depósito da restituição)']] });
    var QS = T({ he: [
      ['part', 'עבדתם רק חלק מהשנה? (התחלתם או הפסקתם לעבוד באמצע שנה, חל"ת, לימודים)', 'כשעובדים רק חלק מהשנה, המס מחושב לפעמים כאילו עבדתם כל השנה, ונוצר עודף.', []],
      ['two', 'עבדתם אצל יותר ממעסיק אחד באותה שנה, בלי תיאום מס?', 'בלי תיאום מס, מעסיק שני מנכה לפעמים מס גבוה מדי.', []],
      ['donate', 'קיבלתם קבלה לפי סעיף 46 על תרומה לעמותה?', 'על תרומות לעמותות מוכרות יש זיכוי ממס.', [['46', 'קבלות על תרומות (סעיף 46)']]],
      ['degree', 'סיימתם תואר אקדמי או לימודי מקצוע בשנים האחרונות?', 'אחרי סיום תואר או לימודי מקצוע יש נקודות זיכוי לתקופה מוגבלת.', [['toar', 'אישור זכאות לתואר או תעודת סיום לימודים']]],
      ['army', 'השתחררתם משירות צבאי או לאומי בשנים האחרונות?', 'חיילים משוחררים מקבלים נקודות זיכוי לתקופה אחרי השחרור.', [['shichrur', 'תעודת שחרור']]],
      ['nechut', 'יש לכם (או לבן או בת הזוג) נכות רפואית גבוהה, או עיוורון?', 'נכות גבוהה (לרוב 90% ומעלה) יכולה לתת פטור ממס על הכנסה מעבודה, עד תקרה. גם נכי צה"ל כדאי שיבדקו.', [['nechut', 'אישור נכות (ועדה רפואית, ביטוח לאומי או משרד הביטחון)']]],
      ['family', 'יש לכם ילד עם מוגבלות, או בן משפחה במוסד שאתם משלמים עליו?', 'יש נקודות זיכוי וזיכויים על הוצאות כאלה.', [['family', 'אישורים מביטוח לאומי או קבלות על תשלום למוסד']]],
      ['withdraw', 'משכתם כסף מקופת גמל, פיצויים או פנסיה, ונוכה לכם מס?', 'לפעמים המס שנוכה במשיכה גבוה מהנדרש.', [['161', 'אישור על המשיכה ועל המס שנוכה (למשל טופס 161)']]],
      ['private', 'אתם מפקידים לבד (לא דרך המעסיק) לביטוח חיים או לחיסכון פנסיוני?', 'על הפקדות כאלה יש זיכוי ממס, והמעסיק לא יודע עליהן.', [['45', 'אישור שנתי מחברת הביטוח או מקופת הגמל']]],
      ['yishuv', 'גרתם ביישוב שמקבל הטבות מס?', 'לתושבי יישובים מזכים יש הנחה במס. לפעמים היא לא הוחלה כל השנה.', [['toshav', 'אישור תושבות מהרשות המקומית']]],
      ['oleh', 'עליתם לארץ, או חזרתם אחרי שנים בחו"ל, בשנים האחרונות?', 'לעולים חדשים ולתושבים חוזרים יש נקודות זיכוי.', [['oleh', 'תעודת עולה או אישור תושב חוזר']]],
      ['stocks', 'היה לכם הפסד בבורסה, או ריבית בבנק שנוכה ממנה מס?', 'אפשר לקזז הפסדים, ולפעמים לקבל בחזרה מס שנוכה.', [['867', 'טופס 867 מכל בנק ובית השקעות']]]
    ], es: [['part', '¿Trabajó solo parte del año? (empezó o dejó de trabajar a mitad de año, licencia sin goce, estudios)', 'Cuando se trabaja solo parte del año, a veces el impuesto se calcula como si hubiera trabajado todo el año y queda un excedente.', []], ['two', '¿Trabajó para más de un empleador en el mismo año, sin coordinación de impuestos?', 'Sin coordinación de impuestos, el segundo empleador a veces descuenta demasiado.', []], ['donate', '¿Recibió un recibo según el artículo 46 por una donación a una organización?', 'Las donaciones a organizaciones reconocidas dan un crédito fiscal.', [['46', 'Recibos de donaciones (artículo 46)']]], ['degree', '¿Terminó un título académico o estudios profesionales en los últimos años?', 'Después de un título o estudios profesionales hay puntos fiscales por un tiempo limitado.', [['toar', 'Constancia de derecho al título o certificado de fin de estudios']]], ['army', '¿Terminó el servicio militar o nacional en los últimos años?', 'Los soldados dados de baja reciben puntos fiscales por un tiempo.', [['shichrur', 'Certificado de baja']]], ['nechut', '¿Usted (o su cónyuge) tiene una discapacidad médica alta, o ceguera?', 'Una discapacidad alta (por lo general 90% o más) puede dar exención de impuesto sobre ingresos del trabajo, hasta un tope. También conviene que lo revisen los discapacitados de las FDI.', [['nechut', 'Constancia de discapacidad (comisión médica, Bituaj Leumí o Ministerio de Defensa)']]], ['family', '¿Tiene un hijo con discapacidad, o un familiar en una institución cuyo costo usted paga?', 'Hay puntos fiscales y créditos por gastos así.', [['family', 'Constancias de Bituaj Leumí o recibos de pago a la institución']]], ['withdraw', '¿Retiró dinero de un fondo de ahorro, indemnización o pensión, y le descontaron impuesto?', 'A veces el impuesto descontado en el retiro es mayor del que corresponde.', [['161', 'Constancia del retiro y del impuesto descontado (por ejemplo, formulario 161)']]], ['private', '¿Aporta por su cuenta (no a través del empleador) a un seguro de vida o ahorro previsional?', 'Esos aportes dan un crédito fiscal y el empleador no sabe de ellos.', [['45', 'Constancia anual de la aseguradora o del fondo']]], ['yishuv', '¿Vivió en una localidad con beneficios de impuestos?', 'Los residentes de localidades beneficiadas tienen un descuento. A veces no se aplicó todo el año.', [['toshav', 'Constancia de residencia de la autoridad local']]], ['oleh', '¿Hizo aliá, o volvió después de años en el extranjero, en los últimos años?', 'Los nuevos inmigrantes y los residentes que regresan tienen puntos fiscales.', [['oleh', 'Certificado de olé o constancia de residente que regresa']]], ['stocks', '¿Tuvo pérdidas en la bolsa, o intereses en el banco con impuesto descontado?', 'Se pueden compensar pérdidas y a veces recuperar impuesto descontado.', [['867', 'Formulario 867 de cada banco y casa de inversión']]]], fr: [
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
    ], pt: [['part', 'Trabalhou apenas parte do ano? (começou ou parou de trabalhar no meio do ano, licença não remunerada, estudos)', 'Quando se trabalha só parte do ano, às vezes o imposto é calculado como se tivesse trabalhado o ano todo e sobra um excedente.', []], ['two', 'Trabalhou para mais de um empregador no mesmo ano, sem coordenação de impostos?', 'Sem coordenação de impostos, o segundo empregador às vezes desconta demais.', []], ['donate', 'Recebeu um recibo conforme o artigo 46 por uma doação a uma organização?', 'Doações a organizações reconhecidas dão um crédito fiscal.', [['46', 'Recibos de doações (artigo 46)']]], ['degree', 'Concluiu uma graduação ou um curso profissional nos últimos anos?', 'Depois de uma graduação ou curso profissional há pontos fiscais por tempo limitado.', [['toar', 'Comprovante de direito ao diploma ou certificado de conclusão']]], ['army', 'Concluiu o serviço militar ou nacional nos últimos anos?', 'Soldados que deram baixa recebem pontos fiscais por um tempo.', [['shichrur', 'Certificado de baixa']]], ['nechut', 'Você (ou seu cônjuge) tem uma deficiência médica alta, ou cegueira?', 'Uma deficiência alta (em geral 90% ou mais) pode dar isenção de imposto sobre a renda do trabalho, até um teto. Vale a pena que os deficientes das FDI também verifiquem.', [['nechut', 'Comprovante de deficiência (junta médica, Bituach Leumi ou Ministério da Defesa)']]], ['family', 'Tem um filho com deficiência, ou um familiar em uma instituição cujo custo você paga?', 'Há pontos fiscais e créditos para despesas assim.', [['family', 'Comprovantes do Bituach Leumi ou recibos de pagamento à instituição']]], ['withdraw', 'Sacou dinheiro de um fundo de poupança, indenização ou previdência e teve imposto descontado?', 'Às vezes o imposto descontado no saque é maior do que o devido.', [['161', 'Comprovante do saque e do imposto descontado (por exemplo, formulário 161)']]], ['private', 'Contribui por conta própria (não pelo empregador) para um seguro de vida ou previdência?', 'Essas contribuições dão um crédito fiscal e o empregador não sabe delas.', [['45', 'Comprovante anual da seguradora ou do fundo']]], ['yishuv', 'Morou em uma localidade com benefícios fiscais?', 'Os moradores de localidades beneficiadas têm desconto. Às vezes ele não foi aplicado o ano todo.', [['toshav', 'Comprovante de residência da prefeitura local']]], ['oleh', 'Fez aliá, ou voltou depois de anos no exterior, nos últimos anos?', 'Novos imigrantes e residentes que retornam têm pontos fiscais.', [['oleh', 'Certificado de olê ou comprovante de residente que retorna']]], ['stocks', 'Teve perdas na bolsa, ou juros no banco com imposto descontado?', 'É possível compensar perdas e às vezes recuperar imposto descontado.', [['867', 'Formulário 867 de cada banco e corretora']]]] });
    var st = load('hechzer', null) || { a: {}, docs: {} };
    var ANS = T({ he: [['y', 'כן'], ['n', 'לא'], ['u', 'לא בטוח']], es: [['y', 'Sí'], ['n', 'No'], ['u', 'No sé']], fr: [['y', 'Oui'], ['n', 'Non'], ['u', 'Pas sûr']], pt: [['y', 'Sim'], ['n', 'Não'], ['u', 'Não sei']] });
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
      if (!answered) { lbl.textContent = T({ he: 'עונים על השאלות למעלה', es: 'Responda las preguntas de arriba', fr: 'Répondez aux questions ci-dessus', pt: 'Responda às perguntas acima' }); big.textContent = T({ he: 'עוד לא ענית', es: 'Todavía no respondió', fr: 'Pas encore de réponse', pt: 'Ainda não respondeu' }); sub.textContent = ''; }
      else if (yes.length) { lbl.textContent = T({ he: 'התשובה', es: 'La respuesta', fr: 'La réponse', pt: 'A resposta' }); big.textContent = T({ he: '✅ שווה לבדוק', es: '✅ Vale la pena revisar', fr: '✅ Cela vaut la peine de vérifier', pt: '✅ Vale a pena verificar' }); sub.textContent = T({ he: 'מצאנו ' + (yes.length === 1 ? 'סיבה אחת' : yes.length + ' סיבות') + '. אפשר לבקש עד 6 שנים אחורה.', es: 'Encontramos ' + (yes.length === 1 ? 'un motivo' : yes.length + ' motivos') + '. Se puede pedir hasta 6 años atrás.', fr: 'Nous avons trouvé ' + (yes.length === 1 ? 'une raison' : yes.length + ' raisons') + '. La demande peut remonter jusqu’à 6 ans.', pt: 'Encontramos' + (yes.length === 1 ? 'um motivo' : yes.length + ' motivos') + '. É possível pedir até 6 anos para trás.' }); }
      else if (maybe.length) { lbl.textContent = T({ he: 'התשובה', es: 'La respuesta', fr: 'La réponse', pt: 'A resposta' }); big.textContent = T({ he: '🤔 אולי כדאי לבדוק', es: '🤔 Quizás convenga revisar', fr: '🤔 Peut-être à vérifier', pt: '🤔 Talvez valha a pena verificar' }); sub.textContent = T({ he: 'יש דברים שלא בטוח. שווה לבדוק אותם, ולענות שוב.', es: 'Hay cosas que no están claras. Conviene verificarlas y responder otra vez.', fr: 'Certains points sont incertains. Vérifiez-les, puis répondez à nouveau.', pt: 'Há coisas que não estão claras. Vale confirmar e responder de novo.' }); }
      else { lbl.textContent = T({ he: 'התשובה', es: 'La respuesta', fr: 'La réponse', pt: 'A resposta' }); big.textContent = T({ he: 'לא מצאנו סיבה בולטת', es: 'No encontramos un motivo destacado', fr: 'Aucune raison évidente', pt: 'Não encontramos um motivo de destaque' }); sub.textContent = answered < QS.length ? T({ he: 'ענית על ' + answered + ' מתוך ' + QS.length + '.', es: 'Usted respondió ' + answered + ' de ' + QS.length + '.', fr: 'Vous avez répondu à ' + answered + ' question(s) sur ' + QS.length + '.', pt: 'Você respondeu' + answered + ' de' + QS.length + '.' }) : T({ he: 'לפי התשובות, אין סיבה בולטת. עדיין אפשר לבדוק באתר רשות המסים.', es: 'Según las respuestas, no hay un motivo destacado. De todos modos puede consultar en el sitio de la Autoridad Tributaria.', fr: 'D’après vos réponses, aucune raison évidente. Vous pouvez tout de même vérifier sur le site de l’administration fiscale.', pt: 'Pelas respostas, não há um motivo de destaque. Mesmo assim você pode consultar o site da Autoridade Tributária.' }); }
      $('r-why').hidden = !show; $('r-docs').hidden = !show; $('r-how').hidden = !answered;
      $('r-why-list').innerHTML = yes.concat(maybe).map(function (q) { return '<li><b>' + (st.a[q[0]] === 'u' ? T({ he: 'אולי: ', es: 'Quizás: ', fr: 'Peut-être : ', pt: 'Talvez:' }) : '') + esc(q[1].replace(/\?.*$/, '?')) + '</b><br>' + esc(q[2]) + '</li>'; }).join('');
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
    function p1(n) { return n.toLocaleString(LG === 'fr' ? 'fr-FR' : 'he-IL', { maximumFractionDigits: 1 }) + (LG === 'fr' ? '\u00a0%' : '%'); }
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
      if (!g) { $('p-big').textContent = T({ he: 'ממלאים למטה', es: 'Complete abajo', en: 'Fill in below', fr: 'Remplissez ci-dessous', pt: 'Preencha abaixo' }); $('p-sub').textContent = T({ he: 'מספיק ברוטו כדי להתחיל.', es: 'Basta el salario bruto para empezar.', en: 'The gross figure is enough to start.', fr: 'Le brut suffit pour commencer.', pt: 'Basta o salário bruto para começar.' }); $('p-res').hidden = $('p-ask').hidden = true; return; }
      if (st.tag) {
        // תלוש תגמולים של אגף השיקום: זה לא שכר, אז לא בודקים מינימום ופנסיה. רק מה שולם, מה נוכה ומה נכנס לבנק.
        $('p-big').textContent = T({ he: n ? 'נכנס לבנק ' + ils(n) : 'תלוש תגמולים', es: n ? 'Depositado en el banco: ' + ils(n) : 'Comprobante de beneficios', en: n ? 'Paid into the bank: ' + ils(n) : 'Benefit slip', fr: n ? 'Versé en banque : ' + ils(n) : 'Bulletin d’allocation', pt: n ? 'Depositado no banco:' + ils(n) : 'Comprovante de benefícios' });
        $('p-sub').textContent = T({ he: 'תלוש תגמולים של אגף השיקום. שומרים כל חודש ב"תלוש מול תלוש", ורואים מה השתנה.', es: 'Comprobante de pago del Departamento de Rehabilitación. Guárdelo cada mes en "Recibo contra recibo" y vea qué cambió.', en: 'A benefit slip from the Ministry of Defense Rehabilitation Department. Save it each month under "Month by month" to see what changed.', fr: 'Un bulletin d’allocation du département de réadaptation du ministère de la Défense. Enregistrez-le chaque mois dans « D’un mois à l’autre » pour voir ce qui change.', pt: 'Comprovante de pagamento do Departamento de Reabilitação. Guarde-o todo mês em "Holerite contra holerite" e veja o que mudou.' });
        $('p-list').innerHTML = T({ he: '<li style="border-color:var(--gold-soft)"><b>ℹ️ זה תלוש תגמולים, לא תלוש משכורת</b><br>שולם ' + ils(g) + (n ? ', נוכה ' + ils(g - n) + ' (ארגון הנכים, ביטוחים, ניכויים), ונכנס לבנק ' + ils(n) : '') + '. הבדיקות של שכר מינימום ופנסיה שייכות לתלוש משכורת, ולכן לא מופיעות כאן. לשאלה על שורה בתלוש: המחוז או *8150.' +
          '<br><button class="linkish" type="button" id="p-untag">זה בעצם תלוש משכורת רגיל</button></li>', es: '<li style="border-color:var(--gold-soft)"><b>ℹ️ Este es un comprobante de beneficios, no un recibo de sueldo</b><br>Se pagó ' + ils(g) + (n ? ', se descontó ' + ils(g - n) + ' (organización de discapacitados, seguros, descuentos) y entraron al banco ' + ils(n) : '') + '. Las comprobaciones de salario mínimo y pensión son para un recibo de sueldo, por eso no aparecen aquí. Para consultar una línea del comprobante: la oficina del distrito o *8150.<br><button class="linkish" type="button" id="p-untag">En realidad es un recibo de sueldo común</button></li>', en: '<li style="border-color:var(--gold-soft)"><b>ℹ️ This is a benefit slip, not a salary payslip</b><br>Paid: ' + ils(g) + (n ? ', deducted: ' + ils(g - n) + ' (disabled veterans organization, insurance, deductions), paid into the bank: ' + ils(n) : '') + '. The minimum wage and pension checks apply to salary payslips, so they do not appear here. For a question about a line on the slip: your district office or *8150.<br><button class="linkish" type="button" id="p-untag">This is actually a regular salary payslip</button></li>', fr: '<li style="border-color:var(--gold-soft)"><b>ℹ️ C’est un bulletin d’allocation, pas une fiche de paie</b><br>Versé : ' + ils(g) + (n ? ', retenu : ' + ils(g - n) + ' (organisation des invalides, assurances, retenues), arrivé en banque : ' + ils(n) : '') + '. Les vérifications du salaire minimum et de la retraite concernent les fiches de paie et n’apparaissent donc pas ici. Pour une question sur une ligne du bulletin : le bureau de district ou *8150.<br><button class="linkish" type="button" id="p-untag">C’est en fait une fiche de paie ordinaire</button></li>', pt: '<li style="border-color:var(--gold-soft)"><b>ℹ️ Este é um comprovante de benefícios, não um holerite</b><br>Foram pagos' + ils(g) + (n ? ', foram descontados' + ils(g - n) + ' (organização de pessoas com deficiência, seguros, descontos) e entraram no banco' + ils(n) : '') + '. As verificações de salário mínimo e previdência são para um holerite, por isso não aparecem aqui. Para tirar dúvidas sobre uma linha do comprovante: o escritório regional ou *8150.<br><button class="linkish" type="button" id="p-untag">Na verdade é um holerite comum</button></li>' });
        $('p-untag').addEventListener('click', function () { st.tag = 0; calc(); });
        $('p-res').hidden = false; $('p-ask').hidden = true;
        used('check', { tagmul: 1 });
        return;
      }
      var items = [], ask = [];
      function add(ok, title, text, q) { items.push([ok, title, text]); if (!ok && q) ask.push(q); }
      // 1. שכר מינימום (על השכר בלי שעות נוספות ונסיעות)
      var min = MIN_MONTH, minTxt = T({ he: '6,443.85 ₪ למשרה מלאה', es: '6,443.85 ₪ por jornada completa', en: '₪6,443.85 for a full-time job', fr: '6 443,85 ₪ à temps plein', pt: '6,443.85 ₪ por jornada integral' });
      if (st.kind === 'part') { var pp = v('pct'); min = MIN_MONTH * (pp > 0 ? pp : 100) / 100; minTxt = T({ he: ils(min) + ' ל-' + (pp || 100) + '% משרה', es: ils(min) + ' para una jornada del ' + (pp || 100) + '%', en: ils(min) + ' for a ' + (pp || 100) + '% position', fr: ils(min) + ' pour un poste à ' + (pp || 100) + '\u00a0%', pt: ils(min) + ' para uma jornada de' + (pp || 100) + '%' }); }
      if (st.kind === 'hour') { var hh = v('hours'); min = MIN_HOUR * hh; minTxt = T({ he: '35.40 ₪ לשעה' + (hh ? ' × ' + hh + ' שעות = ' + ils(min) : ''), es: '35.40 ₪ por hora' + (hh ? ' × ' + hh + ' horas = ' + ils(min) : ''), en: '₪35.40 an hour' + (hh ? ' × ' + hh + ' hours = ' + ils(min) : ''), fr: '35,40\u00a0₪ de l’heure' + (hh ? ' × ' + hh + ' heures = ' + ils(min) : ''), pt: '35.40 ₪ por hora' + (hh ? ' × ' + hh + ' horas =' + ils(min) : '') }); }
      if (min > 0) {
        var okMin = base >= min - 0.5;
        add(okMin, T({ he: okMin ? 'מעל שכר המינימום' : 'נראה שמתחת לשכר המינימום', es: okMin ? 'Por encima del salario mínimo' : 'Parece estar por debajo del salario mínimo', en: okMin ? 'Above the minimum wage' : 'Looks below the minimum wage', fr: okMin ? 'Au-dessus du salaire minimum' : 'Semble inférieur au salaire minimum', pt: okMin ? 'Acima do salário mínimo' : 'Parece estar abaixo do salário mínimo' }),
          T({ he: 'השכר בלי שעות נוספות ונסיעות: ' + ils(base) + '. המינימום: ' + minTxt + '. (לנוער ולחניכים יש מינימום אחר.)' +
            (MIN_OLD ? ' שימו לב: המספר הזה מאפריל ' + MIN_FROM + '. שכר המינימום מתעדכן כל אפריל, וייתכן שכבר יש מספר חדש (בכל-זכות).' : ''), es: 'Salario sin horas extra ni viáticos: ' + ils(base) + '. El mínimo: ' + minTxt + '. (Para jóvenes y aprendices hay otro mínimo.)' + (MIN_OLD ? ' Atención: esta cifra rige desde abril de ' + MIN_FROM + '. El salario mínimo se actualiza cada abril y puede que ya haya una cifra nueva (ver Kol Zchut).' : ''), en: 'Pay without overtime and travel: ' + ils(base) + '. The minimum: ' + minTxt + '. (Youth and apprentices have a different minimum.)' + (MIN_OLD ? ' Note: this figure dates from April ' + MIN_FROM + '. The minimum wage is updated every April, so there may already be a new figure (see Kol Zchut).' : ''), fr: 'Salaire hors heures supplémentaires et transport : ' + ils(base) + '. Le minimum : ' + minTxt + '. (Les jeunes et les apprentis ont un autre minimum.)' + (MIN_OLD ? ' Attention : ce chiffre date d’avril ' + MIN_FROM + '. Le salaire minimum est actualisé chaque mois d’avril, il existe peut-être déjà un nouveau chiffre (voir Kol Zchut).' : ''), pt: 'Salário sem horas extras nem transporte:' + ils(base) + '. O mínimo:' + minTxt + '. (Para jovens e aprendizes há outro mínimo.)' + (MIN_OLD ? ' Atenção: este valor vale desde abril de' + MIN_FROM + '. O salário mínimo é atualizado todo abril e pode já haver um novo valor (veja Kol Zchut).' : '') }),
          T({ he: 'למה השכר הבסיסי ' + ils(base) + ', כשהמינימום הוא ' + ils(min) + '?', es: '¿Por qué mi salario base es ' + ils(base) + ', si el mínimo es ' + ils(min) + '?', en: 'Why is my base pay ' + ils(base) + ' when the minimum is ' + ils(min) + '?', fr: 'Pourquoi mon salaire de base est-il de ' + ils(base) + ' alors que le minimum est de ' + ils(min) + ' ?', pt: 'Por que meu salário base é' + ils(base) + ', se o mínimo é' + ils(min) + '?' }));
      }
      // 2. פנסיה: 6% עובד, 6.5% תגמולי מעסיק, 6% פיצויים
      var ee = v('ee'), er = v('er'), pz = v('pz');
      if (!ee && !er && !pz) {
        if (months && months < 6) add(true, T({ he: 'עוד אין הפרשה לפנסיה', es: 'Todavía no hay aportes a la pensión', en: 'No pension contribution yet', fr: 'Pas encore de versement retraite', pt: 'Ainda não há contribuições para a previdência' }), T({ he: 'אצל מעסיק חדש חובה להתחיל אחרי 6 חודשים (או מהיום הראשון, אם כבר הייתה לך קרן פנסיה). אחר כך המעסיק משלים גם אחורה.', es: 'Con un empleador nuevo es obligatorio empezar después de 6 meses (o desde el primer día, si ya tenía un fondo de pensión). Luego el empleador completa también hacia atrás.', en: 'A new employer must start after 6 months (or from the first day if you already had a pension fund). The employer then also makes up the earlier months.', fr: 'Un nouvel employeur doit commencer après 6 mois (ou dès le premier jour si vous aviez déjà une caisse de retraite). Il complète ensuite aussi rétroactivement.', pt: 'Em um novo empregador é obrigatório começar depois de 6 meses (ou desde o primeiro dia, se você já tinha um fundo de previdência). Depois o empregador completa também o retroativo.' }), null);
        else add(false, T({ he: 'לא רואים הפרשה לפנסיה', es: 'No se ven aportes a la pensión', en: 'No pension contribution found', fr: 'Aucun versement retraite visible', pt: 'Não aparecem contribuições para a previdência' }), T({ he: 'אחרי 6 חודשי עבודה המעסיק חייב להפריש לפנסיה. אם השורה קיימת בתלוש ולא מילאת אותה, אפשר להוסיף.', es: 'Después de 6 meses de trabajo el empleador debe aportar a la pensión. Si la línea está en el recibo y no la completó, puede agregarla.', en: 'After 6 months of work your employer must contribute to a pension. If the line is on your payslip and you did not fill it in, you can add it.', fr: 'Après 6 mois de travail, l’employeur doit cotiser pour la retraite. Si la ligne figure sur la fiche de paie et que vous ne l’avez pas remplie, ajoutez-la.', pt: 'Depois de 6 meses de trabalho o empregador deve contribuir para a previdência. Se a linha está no holerite e você não a preencheu, pode adicioná-la.' }), T({ he: 'האם מפרישים לי לפנסיה, לאיזו קרן, ומאיזה חודש?', es: '¿Me están aportando a la pensión, a qué fondo y desde qué mes?', en: 'Am I getting pension contributions, to which fund, and from which month?', fr: 'Cotise-t-on pour ma retraite, auprès de quelle caisse et depuis quel mois ?', pt: 'Estão contribuindo para a minha previdência, em qual fundo e desde que mês?' }));
      } else {
        var exp = { ee: base * 0.06, er: base * 0.065, pz: base * 0.06 };
        var low = [];
        if (ee < exp.ee - 1) low.push(T({ he: 'ממך ' + ils(ee) + ' (לפחות 6% = ' + ils(exp.ee) + ')', es: 'De usted ' + ils(ee) + ' (al menos 6% = ' + ils(exp.ee) + ')', en: 'from you ' + ils(ee) + ' (at least 6% = ' + ils(exp.ee) + ')', fr: 'votre part ' + ils(ee) + ' (au moins 6\u00a0% = ' + ils(exp.ee) + ')', pt: 'Sua parte' + ils(ee) + ' (pelo menos 6% =' + ils(exp.ee) + ')' }));
        if (er < exp.er - 1) low.push(T({ he: 'תגמולי מעסיק ' + ils(er) + ' (לפחות 6.5% = ' + ils(exp.er) + ')', es: 'Aportes del empleador ' + ils(er) + ' (al menos 6.5% = ' + ils(exp.er) + ')', en: 'employer pension ' + ils(er) + ' (at least 6.5% = ' + ils(exp.er) + ')', fr: 'retraite employeur ' + ils(er) + ' (au moins 6,5\u00a0% = ' + ils(exp.er) + ')', pt: 'Contribuição do empregador' + ils(er) + ' (pelo menos 6.5% =' + ils(exp.er) + ')' }));
        if (pz < exp.pz - 1) low.push(T({ he: 'פיצויים ' + ils(pz) + ' (לפחות 6% = ' + ils(exp.pz) + ')', es: 'Indemnización ' + ils(pz) + ' (al menos 6% = ' + ils(exp.pz) + ')', en: 'severance ' + ils(pz) + ' (at least 6% = ' + ils(exp.pz) + ')', fr: 'indemnité ' + ils(pz) + ' (au moins 6\u00a0% = ' + ils(exp.pz) + ')', pt: 'Indenização' + ils(pz) + ' (pelo menos 6% =' + ils(exp.pz) + ')' }));
        add(!low.length, T({ he: low.length ? 'הפנסיה נראית נמוכה מהחוק' : 'הפנסיה לפי החוק', es: low.length ? 'La pensión parece menor que la exigida por ley' : 'La pensión cumple con la ley', en: low.length ? 'Pension looks lower than the law requires' : 'Pension meets the law', fr: low.length ? 'Les cotisations retraite semblent inférieures au minimum légal' : 'Les cotisations retraite sont conformes à la loi', pt: low.length ? 'A previdência parece menor do que a exigida por lei' : 'A previdência está de acordo com a lei' }),
          low.length ? low.join(' · ') + T({ he: '. החשבון מהשכר בלי שעות נוספות ונסיעות, ולפעמים הבסיס שונה.', es: '. El cálculo usa el salario sin horas extra ni viáticos, y a veces la base es distinta.', en: '. Calculated on pay without overtime and travel; sometimes the base is different.', fr: '. Calcul sur le salaire hors heures supplémentaires et transport ; la base est parfois différente.', pt: '. O cálculo usa o salário sem horas extras nem transporte, e às vezes a base é diferente.' }) :
            T({ he: 'ממך ' + p1(pct(ee, base)) + ', תגמולי מעסיק ' + p1(pct(er, base)) + ', פיצויים ' + p1(pct(pz, base)) + ' מהשכר.', es: 'De usted ' + p1(pct(ee, base)) + ', del empleador ' + p1(pct(er, base)) + ', indemnización ' + p1(pct(pz, base)) + ' del salario.', en: 'From you ' + p1(pct(ee, base)) + ', employer pension ' + p1(pct(er, base)) + ', severance ' + p1(pct(pz, base)) + ' of pay.', fr: 'Votre part ' + p1(pct(ee, base)) + ', retraite employeur ' + p1(pct(er, base)) + ', indemnité ' + p1(pct(pz, base)) + ' du salaire.', pt: 'Sua parte' + p1(pct(ee, base)) + ', do empregador' + p1(pct(er, base)) + ', indenização' + p1(pct(pz, base)) + ' do salário.' }),
          T({ he: 'מאיזה סכום מחושבת הפנסיה, ולמה ההפרשה נמוכה מ-6% / 6.5% / 6%?', es: '¿Sobre qué monto se calcula la pensión y por qué el aporte es menor que 6% / 6.5% / 6%?', en: 'What amount is my pension calculated on, and why is the contribution below 6% / 6.5% / 6%?', fr: 'Sur quel montant la retraite est-elle calculée, et pourquoi le versement est-il inférieur à 6 % / 6,5 % / 6 % ?', pt: 'Sobre que valor a previdência é calculada e por que a contribuição é menor que 6% / 6.5% / 6%?' }));
      }
      // 3. קרן השתלמות (לא חובה בחוק לכולם)
      var he = v('he'), hr = v('hr');
      if (he || hr) items.push([true, T({ he: 'יש קרן השתלמות', es: 'Hay fondo de capacitación (keren hishtalmut)', en: 'You have a study fund', fr: 'Vous avez une keren hishtalmout', pt: 'Há fundo de capacitação (keren hishtalmut)' }), T({ he: 'ממך ' + p1(pct(he, base)) + ', מהמעסיק ' + p1(pct(hr, base)) + '. מקובל: 2.5% ממך ו-7.5% מהמעסיק. אפשר לבדוק את המסלול שלה בכלי "מעקב קרנות".', es: 'De usted ' + p1(pct(he, base)) + ', del empleador ' + p1(pct(hr, base)) + '. Lo habitual: 2.5% de usted y 7.5% del empleador.', en: 'From you ' + p1(pct(he, base)) + ', from your employer ' + p1(pct(hr, base)) + '. Common: 2.5% from you and 7.5% from the employer. You can check its track with the fund tracker tool (in Hebrew).', fr: 'Votre part ' + p1(pct(he, base)) + ', employeur ' + p1(pct(hr, base)) + '. Usuel : 2,5\u00a0% à votre charge et 7,5\u00a0% à la charge de l’employeur. Vous pouvez vérifier sa formule avec l’outil de suivi des fonds (en hébreu).', pt: 'Sua parte' + p1(pct(he, base)) + ', do empregador' + p1(pct(hr, base)) + '. O habitual: 2.5% seus e 7.5% do empregador.' })]);
      else { items.push([null, T({ he: 'אין קרן השתלמות בתלוש', es: 'No figura fondo de capacitación en el recibo', en: 'No study fund on the payslip', fr: 'Pas de keren hishtalmout sur la fiche de paie', pt: 'Não consta fundo de capacitação no holerite' }), T({ he: 'זה לא חובה לפי החוק לכל העובדים, אבל בענפים רבים יש הסכם או צו הרחבה שמחייבים. שווה לשאול.', es: 'La ley no lo exige para todos los empleados, pero en muchos sectores hay un convenio o una orden de extensión que obliga. Conviene preguntar.', en: 'The law does not require it for all employees, but in many sectors an agreement or extension order does. Worth asking.', fr: 'La loi ne l’impose pas à tous les salariés, mais dans de nombreuses branches une convention ou un arrêté d’extension l’exige. Cela vaut la peine de demander.', pt: 'A lei não o exige para todos os empregados, mas em muitos setores há um acordo ou uma portaria de extensão que obriga. Vale a pena perguntar.' })]); ask.push(T({ he: 'האם מגיעה לי קרן השתלמות לפי ההסכם או הענף?', es: '¿Me corresponde fondo de capacitación según el convenio o el sector?', en: 'Am I entitled to a study fund under the agreement or in this sector?', fr: 'Ai-je droit à une keren hishtalmout selon la convention ou la branche ?', pt: 'Tenho direito a fundo de capacitação pelo acordo ou pelo setor?' })); }
      // 4. חופש ומחלה
      if ($('p-vac').value === '' && $('p-sick').value === '') { items.push([null, T({ he: 'אין יתרת חופש ומחלה', es: 'No hay saldo de vacaciones ni de enfermedad', en: 'No vacation and sick day balance', fr: 'Pas de solde de congés ni de maladie', pt: 'Não há saldo de férias nem de licença médica' }), T({ he: 'בתלוש חייבת להופיע יתרת ימי חופש ומחלה. אם אין, שווה לבקש.', es: 'En el recibo debe figurar el saldo de días de vacaciones y de enfermedad. Si no aparece, conviene pedirlo.', en: 'A payslip must show your vacation and sick day balances. If it does not, ask for them.', fr: 'La fiche de paie doit indiquer les soldes de jours de congé et de maladie. S’ils manquent, demandez-les.', pt: 'O holerite deve mostrar o saldo de dias de férias e de licença médica. Se não aparecer, vale a pena pedir.' })]); ask.push(T({ he: 'כמה ימי חופש ומחלה צברתי?', es: '¿Cuántos días de vacaciones y de enfermedad acumulé?', en: 'How many vacation and sick days have I accrued?', fr: 'Combien de jours de congé et de maladie ai-je cumulés ?', pt: 'Quantos dias de férias e de licença médica eu acumulei?' })); }
      else items.push([true, T({ he: 'יתרת חופש ' + (v('vac') || 0) + ' ימים, מחלה ' + (v('sick') || 0) + ' ימים', es: 'Saldo de vacaciones: ' + (v('vac') || 0) + ' días, enfermedad: ' + (v('sick') || 0) + ' días', en: 'Vacation balance ' + (v('vac') || 0) + ' days, sick ' + (v('sick') || 0) + ' days', fr: 'Solde de congés ' + (v('vac') || 0) + ' jours, maladie ' + (v('sick') || 0) + ' jours', pt: 'Saldo de férias:' + (v('vac') || 0) + ' dias, licença médica:' + (v('sick') || 0) + ' dias' }), T({ he: 'מחלה: נצברים 1.5 ימים כל חודש, עד 90. חופש: לפי הוותק, ובשנים הראשונות לפחות 12 ימי עבודה בשנה (בשבוע של 5 ימים).', es: 'Enfermedad: se acumulan 1.5 días por mes, hasta 90. Vacaciones: según la antigüedad, y en los primeros años al menos 12 días hábiles al año (con semana de 5 días).', en: 'Sick days: 1.5 accrue each month, up to 90. Vacation: depends on seniority, and in the first years at least 12 working days a year (in a 5-day week).', fr: 'Maladie : 1,5 jour acquis par mois, jusqu’à 90. Congés : selon l’ancienneté, et les premières années au moins 12 jours ouvrés par an (semaine de 5 jours).', pt: 'Licença médica: acumulam-se 1.5 dias por mês, até 90. Férias: conforme o tempo de casa, e nos primeiros anos pelo menos 12 dias úteis por ano (em semana de 5 dias).' })]);
      // 5. הבראה
      if (months >= 12) items.push([null, T({ he: 'דמי הבראה', es: 'Dmei havraa (bono de recreación)', en: 'Recuperation pay (havraa)', fr: 'Prime de convalescence (havraa)', pt: 'Dmei havraa (abono de recreação)' }), T({ he: 'אחרי שנה בעבודה מגיעים דמי הבראה, פעם בשנה או כל חודש. לבדוק שמופיע בתלוש של החודש שבו משלמים.', es: 'Después de un año de trabajo corresponden dmei havraa, una vez al año o cada mes. Verifique que aparezcan en el recibo del mes en que se pagan.', en: 'After a year on the job you are due recuperation pay, once a year or monthly. Check that it appears on the payslip of the month it is paid.', fr: 'Après un an de travail, la prime de convalescence est due, une fois par an ou chaque mois. Vérifiez qu’elle figure sur la fiche du mois où elle est versée.', pt: 'Depois de um ano de trabalho há direito a dmei havraa, uma vez por ano ou todo mês. Confira se aparece no holerite do mês em que é pago.' })]);
      // 6. נטו
      if (n > 0) items.push([null, T({ he: 'מהברוטו ירד ' + ils(g - n), es: 'Del bruto se descontaron ' + ils(g - n), en: ils(g - n) + ' was deducted from gross', fr: ils(g - n) + ' retenus sur le brut', pt: 'Do bruto foram descontados' + ils(g - n) }), T({ he: 'זה ' + p1(pct(g - n, g)) + ': מס הכנסה, ביטוח לאומי ומס בריאות, פנסיה ושאר ניכויים. אם ירד הרבה יותר מבחודשים אחרים, שווה לבדוק את נקודות הזיכוי.', es: 'Es el ' + p1(pct(g - n, g)) + ': impuesto sobre la renta, Bituaj Leumí e impuesto de salud, pensión y otros descuentos. Si se descontó mucho más que otros meses, conviene revisar los puntos de crédito fiscal.', en: 'That is ' + p1(pct(g - n, g)) + ': income tax, Bituach Leumi and health tax, pension and other deductions. If much more was deducted than in other months, check your tax credit points.', fr: 'Soit ' + p1(pct(g - n, g)) + ' : impôt sur le revenu, Bitouah Leoumi et cotisation santé, retraite et autres retenues. Si la retenue est bien plus forte que les autres mois, vérifiez vos points de crédit.', pt: 'Isso é' + p1(pct(g - n, g)) + ': imposto de renda, Bituach Leumi e imposto de saúde, previdência e outros descontos. Se foi descontado muito mais do que em outros meses, vale conferir os pontos de crédito fiscal.' })]);

      var bad = items.filter(function (i) { return i[0] === false; }).length, good = items.filter(function (i) { return i[0] === true; }).length;
      $('p-big').textContent = T({ he: bad ? '⚠️ ' + (bad === 1 ? 'דבר אחד' : bad + ' דברים') + ' לבדוק' : '✅ נראה תקין', es: bad ? '⚠️ ' + (bad === 1 ? 'Un punto' : bad + ' puntos') + ' por revisar' : '✅ Parece correcto', en: bad ? '⚠️ ' + (bad === 1 ? 'One thing' : bad + ' things') + ' to check' : '✅ Looks fine', fr: bad ? '⚠️ ' + (bad === 1 ? 'Un point' : bad + ' points') + ' à vérifier' : '✅ Tout semble correct', pt: bad ? '⚠️ ' + (bad === 1 ? 'Um ponto' : bad + ' pontos') + ' para verificar' : '✅ Parece correto' });
      $('p-sub').textContent = T({ he: good + ' בדיקות עברו' + (bad ? ', ' + bad + ' לבדוק עם המעסיק.' : '. שווה לשמור את התלוש.'), es: (good === 1 ? '1 comprobación superada' : good + ' comprobaciones superadas') + (bad ? ', ' + bad + ' por revisar con el empleador.' : '. Conviene guardar el recibo.'), en: (good === 1 ? '1 check passed' : good + ' checks passed') + (bad ? ', ' + bad + ' to check with your employer.' : '. Worth saving this payslip.'), fr: (good === 1 ? '1 vérification réussie' : good + ' vérifications réussies') + (bad ? ', ' + bad + ' à revoir avec l’employeur.' : '. Pensez à enregistrer la fiche de paie.'), pt: (good === 1 ? '1 verificação aprovada' : good + ' verificações aprovadas') + (bad ? ', ' + bad + ' para verificar com o empregador.' : '. Vale a pena guardar o holerite.') });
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
      ['g', T({ he: 'ברוטו', es: 'Bruto', en: 'Gross', fr: 'Brut', pt: 'Bruto' }), [/סה"?כ\s*(ה)?תשלומים/, /סך\s*הכו?ל\s*תשלומים/, /שכר\s*ברוטו/, /ברוטו(?!\s*ל)/, /ברוטו/]],
      ['n', T({ he: 'נטו', es: 'Neto', en: 'Net', fr: 'Net', pt: 'Líquido' }), [/נטו\s*לתשלום/, /שכר\s*נטו/, /לתשלום\s*נטו/, /נטו(?!\s*ל?מס)/]],
      ['er', T({ he: 'פנסיה, מהמעסיק', es: 'Pensión, del empleador', en: 'Pension, employer', fr: 'Retraite, employeur', pt: 'Previdência, do empregador' }), [/תגמולי\s*מע[בס]ידי?/, /(פנסיה|גמל).*מע[בס]יד/, /מע[בס]יד.*(פנסיה|תגמול)/]],
      ['ee', T({ he: 'פנסיה, ממך', es: 'Pensión, de usted', en: 'Pension, you', fr: 'Retraite, votre part', pt: 'Previdência, sua parte' }), [/תגמולי\s*עובד/, /(פנסיה|גמל).*עובד/, /ניכוי.*פנסיה/, /^(קרן\s*)?פנסיה(?!.*(מע[בס]יד|פיצו))/]],
      ['pz', T({ he: 'פיצויים', es: 'Indemnización', en: 'Severance', fr: 'Indemnité (pitsouim)', pt: 'Indenização' }), [/פיצויים(?!.*עובד)/]],
      ['hr', T({ he: 'השתלמות, מהמעסיק', es: 'Capacitación, del empleador', en: 'Study fund, employer', fr: 'Hishtalmout, employeur', pt: 'Capacitação, do empregador' }), [/השתלמות.*מע[בס]יד/]],
      ['he', T({ he: 'השתלמות, ממך', es: 'Capacitación, de usted', en: 'Study fund, you', fr: 'Hishtalmout, votre part', pt: 'Capacitação, sua parte' }), [/השתלמות.*עובד/, /השתלמות(?!.*מע[בס]יד)/]],
      ['vac', T({ he: 'יתרת חופש', es: 'Saldo de vacaciones', en: 'Vacation balance', fr: 'Solde de congés', pt: 'Saldo de férias' }), [/יתרת?\s*(ימי\s*)?(חופש|חופשה)/, /חופשה.*יתרה/]],
      ['sick', T({ he: 'יתרת מחלה', es: 'Saldo de enfermedad', en: 'Sick day balance', fr: 'Solde maladie', pt: 'Saldo de licença médica' }), [/יתרת?\s*(ימי\s*)?מחלה/, /מחלה.*יתרה/]]
    ];
    // שורת שמות ("תשלומים | ניכויים | העברה לבנק") ומתחתיה שורת מספרים באותו מספר תאים – כמו בתלוש התגמולים של אגף השיקום
    var HV = [['g', T({ he: 'ברוטו', es: 'Bruto', en: 'Gross', fr: 'Brut', pt: 'Bruto' }), /^(סה"?כ\s*)?(ה)?תשלומים$|ברוטו/], ['n', T({ he: 'נטו', es: 'Neto', en: 'Net', fr: 'Net', pt: 'Líquido' }), /העברה\s*לבנק|נטו/]];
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
      var box = $('p-pdf-out'); box.hidden = false; box.innerHTML = T({ he: '<p class="note">קורא את ה-PDF…</p>', es: '<p class="note">Leyendo el PDF…</p>', en: '<p class="note">Reading the PDF…</p>', fr: '<p class="note">Lecture du PDF…</p>', pt: '<p class="note">Lendo o PDF…</p>' });
      pdfLines(f, function (lines, info) {
        if (info.chars < 30) { box.innerHTML = T({ he: '<p>⚠️ לא מצאנו טקסט בקובץ. נראה שזה PDF סרוק או צילום, ואת זה עוד אי אפשר לקרוא בטלפון. מקלידים את המספרים ידנית.</p>', es: '<p>⚠️ No encontramos texto en el archivo. Parece un PDF escaneado o una foto, y eso todavía no se puede leer en el teléfono. Escriba los números a mano.</p>', en: '<p>⚠️ We found no text in the file. It looks like a scanned PDF or a photo, which cannot be read on the phone yet. Type the numbers in by hand.</p>', fr: '<p>⚠️ Aucun texte trouvé dans le fichier. Il s’agit sans doute d’un PDF scanné ou d’une photo, qu’on ne peut pas encore lire sur le téléphone. Saisissez les chiffres à la main.</p>', pt: '<p>⚠️ Não encontramos texto no arquivo. Parece um PDF digitalizado ou uma foto, e isso ainda não dá para ler no celular. Digite os números manualmente.</p>' }); used('pdf', { ok: 0 }); return; }
        var found = slipFind(lines);
        if (!found.length) { box.innerHTML = T({ he: '<p>⚠️ קראנו את הקובץ, אבל לא זיהינו את השורות של התלוש. מקלידים את המספרים ידנית.</p>', es: '<p>⚠️ Leímos el archivo, pero no reconocimos las líneas del recibo. Escriba los números a mano.</p>', en: '<p>⚠️ We read the file but did not recognize the payslip lines. Type the numbers in by hand.</p>', fr: '<p>⚠️ Le fichier a été lu, mais les lignes de la fiche de paie n’ont pas été reconnues. Saisissez les chiffres à la main.</p>', pt: '<p>⚠️ Lemos o arquivo, mas não reconhecemos as linhas do holerite. Digite os números manualmente.</p>' }); used('pdf', { ok: 0 }); return; }
        var g = (found.filter(function (x) { return x.k === 'g'; })[0] || {}).v, n = (found.filter(function (x) { return x.k === 'n'; })[0] || {}).v;
        var odd = g && n && n >= g;
        var all = lines.map(function (L) { return L.map(function (c) { return c.t; }).join(' '); }).join('\n');
        var tag = /תלוש\s*תגמולים|אגף\s*ה?שיקום/.test(all);
        var mm = all.match(/(?:לחודש|חודש)\s*:?\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})/);
        if (tag) { found = found.filter(function (x) { return x.k === 'g' || x.k === 'n'; }); found.forEach(function (x) { x.lbl = T({ he: x.k === 'g' ? 'תשלומים (כל מה ששולם)' : 'נכנס לבנק', es: x.k === 'g' ? 'Pagos (todo lo que se pagó)' : 'Depositado en el banco', en: x.k === 'g' ? 'Payments (everything paid)' : 'Paid into the bank', fr: x.k === 'g' ? 'Versements (tout ce qui a été payé)' : 'Versé en banque', pt: x.k === 'g' ? 'Pagamentos (tudo o que foi pago)' : 'Depositado no banco' }); }); }
        box.innerHTML = (tag ? T({ he: '<p>📄 <b>זה תלוש תגמולים של אגף השיקום.</b> נמלא כמה שולם וכמה נכנס לבנק. בדיקות שכר המינימום והפנסיה לא שייכות לתלוש כזה.</p>', es: '<p>📄 <b>Este es un comprobante de pago del Departamento de Rehabilitación.</b> Completaremos cuánto se pagó y cuánto entró al banco. Las comprobaciones de salario mínimo y pensión no corresponden a este tipo de comprobante.</p>', en: '<p>📄 <b>This is a benefit slip from the Rehabilitation Department.</b> We will fill in how much was paid and how much reached the bank. The minimum wage and pension checks do not apply to this kind of slip.</p>', fr: '<p>📄 <b>C’est un bulletin d’allocation du département de réadaptation.</b> Nous remplirons le montant versé et le montant arrivé en banque. Les vérifications du salaire minimum et de la retraite ne concernent pas ce type de bulletin.</p>', pt: '<p>📄 <b>Este é um comprovante de pagamento do Departamento de Reabilitação.</b> Vamos preencher quanto foi pago e quanto entrou no banco. As verificações de salário mínimo e previdência não se aplicam a este tipo de comprovante.</p>' }) : '') +
          T({ he: '<p><b>מצאנו בתלוש ' + found.length + ' מספרים' + (mm ? ', של ' + mm[1] + '/' + mm[2] : '') + '.</b> בודקים מול התלוש, מורידים את הסימון ממה שלא נכון, ולוחצים "למלא".' + (info.flip ? ' (העברית בקובץ הייתה שמורה הפוך, והפכנו אותה.)' : '') + (odd ? '<br>⚠️ הנטו יצא גדול מהברוטו. כנראה התבלבלנו בשורה, כדאי לבדוק.' : '') + '</p>',
            es: '<p><b>Encontramos en el recibo ' + found.length + ' números' + (mm ? ', de ' + mm[1] + '/' + mm[2] : '') + '.</b> Compárelos con el recibo, quite la marca de lo que no esté bien y toque el botón para completar.' + (info.flip ? ' (El hebreo del archivo estaba guardado al revés y lo dimos vuelta.)' : '') + (odd ? '<br>⚠️ El neto salió mayor que el bruto. Probablemente confundimos una línea; conviene revisarlo.' : '') + '</p>',
            en: '<p><b>Numbers found on the payslip: ' + found.length + (mm ? ', for ' + mm[1] + '/' + mm[2] : '') + '.</b> Check them against the payslip, untick anything wrong, and tap the fill button.' + (info.flip ? ' (The Hebrew in the file was stored backwards, so we reversed it.)' : '') + (odd ? '<br>⚠️ Net came out higher than gross. We probably picked the wrong line, so please check.' : '') + '</p>',
            fr: '<p><b>Chiffres trouvés sur la fiche de paie : ' + found.length + (mm ? ', pour ' + mm[1] + '/' + mm[2] : '') + '.</b> Comparez avec la fiche, décochez ce qui est faux, puis appuyez sur le bouton de remplissage.' + (info.flip ? ' (L’hébreu du fichier était enregistré à l’envers, nous l’avons remis à l’endroit.)' : '') + (odd ? '<br>⚠️ Le net dépasse le brut. Nous nous sommes sans doute trompés de ligne, vérifiez.' : '') + '</p>', pt: '<p><b>Encontramos no holerite' + found.length + ' números' + (mm ? ', de' + mm[1] + '/' + mm[2] : '') + '.</b> Compare com o holerite, desmarque o que não estiver certo e toque no botão para preencher.' + (info.flip ? ' (O hebraico do arquivo estava salvo ao contrário e nós o invertemos.)' : '') + (odd ? '<br>⚠️ O líquido saiu maior que o bruto. Provavelmente confundimos uma linha; vale conferir.' : '') + '</p>' }) +
          '<div class="log">' + found.map(function (x, i) {
            return '<label style="display:flex;gap:.5rem;align-items:flex-start;padding:.35rem 0"><input type="checkbox" data-i="' + i + '"' + (odd && (x.k === 'g' || x.k === 'n') ? '' : ' checked') + '>' +
              '<span style="flex:1">' + esc(x.lbl) + ': <b>' + (x.k === 'vac' || x.k === 'sick' ? T({ he: x.v + ' ימים', es: x.v + ' días', en: x.v + ' days', fr: x.v + ' jours', pt: x.v + ' dias' }) : ils(x.v, 2)) + T({ he: '</b><br><small class="note">מהשורה: ', es: '</b><br><small class="note">De la línea: ', en: '</b><br><small class="note">From the line: ', fr: '</b><br><small class="note">Ligne : ', pt: '</b><br><small class="note">Da linha:' }) + esc(x.line.slice(0, 70)) + '</small></span></label>';
          }).join('') + '</div>' +
          T({ he: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">למלא את מה שסימנתי</button>', es: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Completar lo que marqué</button>', en: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Fill in the ticked items</button>', fr: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Remplir les lignes cochées</button>', pt: '<button class="big-btn" type="button" id="p-pdf-fill" style="margin-top:.6rem">Preencher o que marquei</button>' }) +
          (tag ? '' : T({ he: '<p class="note">שעות נוספות ונסיעות לא ממלאים אוטומטית. אם יש, מקלידים את הסכום ביחד.</p>', es: '<p class="note">Las horas extra y los viáticos no se completan automáticamente. Si los hay, escriba el total a mano.</p>', en: '<p class="note">Overtime and travel are not filled in automatically. If there are any, type their combined total.</p>', fr: '<p class="note">Les heures supplémentaires et le transport ne sont pas remplis automatiquement. S’il y en a, saisissez leur total.</p>', pt: '<p class="note">Horas extras e transporte não são preenchidos automaticamente. Se houver, digite o total manualmente.</p>' }));
        $('p-pdf-fill').addEventListener('click', function () {
          var c = 0;
          $$('input[data-i]', box).forEach(function (cb) { if (!cb.checked) return; var x = found[+cb.getAttribute('data-i')]; $('p-' + x.k).value = String(x.v); c++; });
          st.tag = tag ? 1 : 0;
          if (mm) $('p-month').value = mm[2] + '-' + ('0' + mm[1]).slice(-2);
          box.innerHTML = T({ he: '<p>✓ מילאנו ' + c + ' שדות' + (mm ? ', והחודש ' + mm[1] + '/' + mm[2] + ' כבר בחור ב"תלוש מול תלוש" למטה' : '') + '. אפשר לתקן כל שדה ידנית.</p>', es: '<p>✓ Completamos ' + c + ' campos' + (mm ? ', y el mes ' + mm[1] + '/' + mm[2] + ' ya está elegido en "Recibo contra recibo", más abajo' : '') + '. Puede corregir cualquier campo a mano.</p>', en: '<p>✓ Fields filled: ' + c + (mm ? ', and the month ' + mm[1] + '/' + mm[2] + ' is already selected under "Month by month" below' : '') + '. You can correct any field by hand.</p>', fr: '<p>✓ Champs remplis : ' + c + (mm ? ', et le mois ' + mm[1] + '/' + mm[2] + ' est déjà sélectionné dans « D’un mois à l’autre » ci-dessous' : '') + '. Vous pouvez corriger chaque champ à la main.</p>', pt: '<p>✓ Preenchemos' + c + ' campos' + (mm ? ', e o mês' + mm[1] + '/' + mm[2] + ' já está selecionado em "Holerite contra holerite", mais abaixo' : '') + '. Você pode corrigir qualquer campo manualmente.</p>' }); calc(); used('pdf_fill', { n: c, tagmul: tag ? 1 : 0 });
        });
        used('pdf', { ok: found.length });
      }, function () { box.innerHTML = T({ he: '<p>⚠️ לא הצלחנו לפתוח את הקובץ. בודקים אינטרנט ומנסים שוב, או מקלידים ידנית.</p>', es: '<p>⚠️ No pudimos abrir el archivo. Revise la conexión a internet e inténtelo otra vez, o escriba los datos a mano.</p>', en: '<p>⚠️ We could not open the file. Check your internet connection and try again, or type the numbers in.</p>', fr: '<p>⚠️ Impossible d’ouvrir le fichier. Vérifiez la connexion et réessayez, ou saisissez les chiffres à la main.</p>', pt: '<p>⚠️ Não conseguimos abrir o arquivo. Verifique a conexão com a internet e tente de novo, ou digite os dados manualmente.</p>' }); });
    });
    $('p-kind').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { setKind(b.getAttribute('data-v')); calc(); } });
    $('tlush').addEventListener('input', calc);
    // תלוש מול תלוש: שומרים כל חודש, ומשווים לחודש הקודם שנשמר
    var HF = [['g', T({ he: 'ברוטו', es: 'Bruto', en: 'Gross', fr: 'Brut', pt: 'Bruto' })], ['n', T({ he: 'נטו', es: 'Neto', en: 'Net', fr: 'Net', pt: 'Líquido' })], ['x', T({ he: 'שעות נוספות ונסיעות', es: 'Horas extra y viáticos', en: 'Overtime and travel', fr: 'Heures sup. et transport', pt: 'Horas extras e transporte' })], ['ee', T({ he: 'פנסיה ממך', es: 'Pensión de usted', en: 'Your pension contribution', fr: 'Votre part retraite', pt: 'Sua previdência' })], ['er', T({ he: 'פנסיה מהמעסיק', es: 'Pensión del empleador', en: 'Employer pension', fr: 'Retraite employeur', pt: 'Previdência do empregador' })], ['pz', T({ he: 'פיצויים', es: 'Indemnización', en: 'Severance', fr: 'Indemnité (pitsouim)', pt: 'Indenização' })], ['he', T({ he: 'השתלמות ממך', es: 'Capacitación de usted', en: 'Your study fund share', fr: 'Votre part hishtalmout', pt: 'Sua capacitação' })], ['hr', T({ he: 'השתלמות מהמעסיק', es: 'Capacitación del empleador', en: 'Employer study fund', fr: 'Hishtalmout employeur', pt: 'Capacitação do empregador' })]];
    var MON = T({ he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
      fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] });
    function mName(m) { var p = String(m).split('-'); return MON[+p[1] - 1] + ' ' + p[0]; }
    st.hist = st.hist || [];
    if (!$('p-month').value) { var dm = new Date(); dm.setDate(1); dm.setMonth(dm.getMonth() - 1); $('p-month').value = today(dm).slice(0, 7); }
    function drawHist() {
      var h = st.hist;
      $('p-hist-box').hidden = !h.length;
      if (!h.length) return;
      $('p-hist').innerHTML = h.slice().reverse().map(function (r, i) {
        return '<tr><td>' + mName(r.m) + '</td><td class="n">' + ils(num(r.g)) + '</td><td class="n">' + ils(num(r.n)) + '</td><td><button class="linkish" type="button" data-hdel="' + esc(r.m) + T({ he: '">מחיקה</button></td></tr>', es: '">Borrar</button></td></tr>', en: '">Delete</button></td></tr>', fr: '">Supprimer</button></td></tr>', pt: '">Apagar</button></td></tr>' });
      }).join('');
      if (h.length < 2) { $('p-diff').innerHTML = T({ he: '<p class="note">כששומרים עוד חודש, רואים כאן מה השתנה.</p>', es: '<p class="note">Cuando guarde otro mes, verá aquí qué cambió.</p>', en: '<p class="note">Save one more month to see here what changed.</p>', fr: '<p class="note">Enregistrez un mois de plus pour voir ici ce qui a changé.</p>', pt: '<p class="note">Quando você salvar outro mês, verá aqui o que mudou.</p>' }); return; }
      var a = h[h.length - 2], b = h[h.length - 1], lines = [];
      HF.forEach(function (f) {
        var d = num(b[f[0]]) - num(a[f[0]]);
        var nm = T({ he: st.tag && f[0] === 'g' ? 'מה ששולם' : st.tag && f[0] === 'n' ? 'מה שנכנס לבנק' : f[1], es: st.tag && f[0] === 'g' ? 'Monto pagado' : st.tag && f[0] === 'n' ? 'Monto depositado en el banco' : f[1], en: st.tag && f[0] === 'g' ? 'Amount paid' : st.tag && f[0] === 'n' ? 'Amount paid into the bank' : f[1], fr: st.tag && f[0] === 'g' ? 'Montant versé' : st.tag && f[0] === 'n' ? 'Montant arrivé en banque' : f[1], pt: st.tag && f[0] === 'g' ? 'Valor pago' : st.tag && f[0] === 'n' ? 'Valor depositado no banco' : f[1] });
        if (Math.abs(d) >= 1) lines.push(T({ he: '<li>' + nm + ' ' + (d > 0 ? 'עלה' : 'ירד') + ' ב-<b>' + ils(Math.abs(d)) + '</b> (מ-' + ils(num(a[f[0]])) + ' ל-' + ils(num(b[f[0]])) + ')</li>',
          es: '<li>' + nm + ': ' + (d > 0 ? 'subió' : 'bajó') + ' <b>' + ils(Math.abs(d)) + '</b> (de ' + ils(num(a[f[0]])) + ' a ' + ils(num(b[f[0]])) + ')</li>',
          en: '<li>' + nm + ': ' + (d > 0 ? 'up' : 'down') + ' by <b>' + ils(Math.abs(d)) + '</b> (from ' + ils(num(a[f[0]])) + ' to ' + ils(num(b[f[0]])) + ')</li>',
          fr: '<li>' + nm + ' : ' + (d > 0 ? 'hausse' : 'baisse') + ' de <b>' + ils(Math.abs(d)) + '</b> (de ' + ils(num(a[f[0]])) + ' à ' + ils(num(b[f[0]])) + ')</li>', pt: '<li>' + nm + ': ' + (d > 0 ? 'subiu' : 'caiu') + ' <b>' + ils(Math.abs(d)) + '</b> (de' + ils(num(a[f[0]])) + ' a ' + ils(num(b[f[0]])) + ')</li>' }));
      });
      var dg = num(b.g) - num(a.g), dn = num(b.n) - num(a.n), hint = '';
      if (dn <= -50 && Math.abs(dg) < 50) hint = '<p style="margin-top:.5rem">' + (T({ he: st.tag ? 'התשלומים כמעט לא השתנו, אבל לבנק נכנס פחות. שווה לבדוק בתלוש אילו ניכויים נוספו או גדלו.' : 'הברוטו כמעט לא השתנה, אבל הנטו ירד. שווה לבדוק בתלוש את הניכויים: מס הכנסה (ונקודות הזיכוי), ביטוח לאומי, וניכויים אחרים.', es: st.tag ? 'Los pagos casi no cambiaron, pero entró menos al banco. Revise en el comprobante qué descuentos se agregaron o aumentaron.' : 'El bruto casi no cambió, pero el neto bajó. Revise los descuentos del recibo: impuesto sobre la renta (y puntos de crédito fiscal), Bituaj Leumí y otros descuentos.', en: st.tag ? 'The payments hardly changed, but less reached the bank. Check the slip for deductions that were added or increased.' : 'Gross hardly changed, but net went down. Check the deductions on the payslip: income tax (and tax credit points), Bituach Leumi and other deductions.', fr: st.tag ? 'Les versements n’ont presque pas changé, mais moins est arrivé en banque. Vérifiez sur le bulletin quelles retenues ont été ajoutées ou ont augmenté.' : 'Le brut n’a presque pas changé, mais le net a baissé. Vérifiez les retenues sur la fiche : impôt sur le revenu (et points de crédit), Bitouah Leoumi et autres retenues.', pt: st.tag ? 'Os pagamentos quase não mudaram, mas entrou menos no banco. Veja no comprovante quais descontos foram adicionados ou aumentaram.' : 'O bruto quase não mudou, mas o líquido caiu. Verifique os descontos do holerite: imposto de renda (e pontos de crédito fiscal), Bituach Leumi e outros descontos.' })) + '</p>';
      else if (st.tag && Math.abs(dg) >= 50) hint = T({ he: '<p style="margin-top:.5rem">בתלוש תגמולים, חודש גדול בדרך כלל אומר הפרשים או החזר חד-פעמי (תרופות, טיפולים, מענק). השורות עצמן מופיעות בתלוש.</p>', es: '<p style="margin-top:.5rem">En un comprobante de beneficios, un mes grande suele significar diferencias o un reembolso único (medicamentos, tratamientos, subsidio). Las líneas figuran en el comprobante.</p>', en: '<p style="margin-top:.5rem">On a benefit slip, a large month usually means back payments or a one-off reimbursement (medicines, treatments, a grant). The lines themselves appear on the slip.</p>', fr: '<p style="margin-top:.5rem">Sur un bulletin d’allocation, un mois élevé signifie en général des rappels ou un remboursement ponctuel (médicaments, soins, subvention). Le détail figure sur le bulletin.</p>', pt: '<p style="margin-top:.5rem">Em um comprovante de benefícios, um mês alto costuma significar diferenças ou um reembolso único (remédios, tratamentos, subsídio). As linhas aparecem no comprovante.</p>' });
      $('p-diff').innerHTML = '<p><b>' + T({ he: mName(b.m) + ' מול ' + mName(a.m) + ':</b></p>', es: mName(b.m) + ' frente a ' + mName(a.m) + ':</b></p>', en: mName(b.m) + ' vs ' + mName(a.m) + ':</b></p>', fr: mName(b.m) + ' par rapport à ' + mName(a.m) + ' :</b></p>', pt: mName(b.m) + ' contra' + mName(a.m) + ':</b></p>' }) + (lines.length ? '<ul>' + lines.join('') + '</ul>' : T({ he: '<p>אין שינוי במספרים העיקריים.</p>', es: '<p>No hay cambios en los números principales.</p>', en: '<p>No change in the main numbers.</p>', fr: '<p>Aucun changement dans les principaux chiffres.</p>', pt: '<p>Não há mudanças nos números principais.</p>' })) + hint;
    }
    $('p-keep').addEventListener('click', function () {
      var m = $('p-month').value;
      if (!m) { flash($('p-kept'), T({ he: 'בוחרים חודש', es: 'Elija un mes', en: 'Choose a month', fr: 'Choisissez un mois', pt: 'Escolha um mês' })); return; }
      if (!v('g')) { flash($('p-kept'), T({ he: 'קודם ממלאים ברוטו', es: 'Primero complete el bruto', en: 'Fill in the gross figure first', fr: 'Saisissez d’abord le brut', pt: 'Primeiro preencha o bruto' })); return; }
      var r = { m: m }; HF.forEach(function (f) { r[f[0]] = SV($('p-' + f[0]).value); });
      st.hist = st.hist.filter(function (x) { return x.m !== m; }).concat([r]).sort(function (x, y) { return x.m < y.m ? -1 : 1; });
      save('tlush', st); drawHist(); flash($('p-kept'), T({ he: 'נשמר התלוש של ' + mName(m) + ' ✓', es: 'Se guardó el recibo de ' + mName(m) + ' ✓', en: 'Payslip for ' + mName(m) + ' saved ✓', fr: 'Fiche de ' + mName(m) + ' enregistrée ✓', pt: 'O holerite foi salvo:' + mName(m) + ' ✓' })); used('keep');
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
      function bad() { if (over) return; over = true; clearTimeout(tm); s.remove(); flash($('a-msg'), T({ he: 'לא הצלחנו לטעון את קורא האקסל. בודקים אינטרנט ומנסים שוב.', en: 'Could not load the Excel reader. Check your internet connection and try again.', es: 'No pudimos cargar el lector de Excel. Revise la conexión a internet e intente de nuevo.', fr: 'Impossible de charger le lecteur Excel. Vérifiez la connexion et réessayez.', pt: 'Não conseguimos carregar o leitor de Excel. Verifique a internet e tente de novo.' })); }
      s.onload = function () { if (over) return; if (!window.XLSX) return bad(); over = true; clearTimeout(tm); cb(); };
      s.onerror = bad;
      document.head.appendChild(s);
    }
    // שם הקטגוריה לתצוגה בלבד; הערך השמור נשאר בעברית
    function catOf(name, given) {
      if (given) return String(given).trim();
      for (var i = 0; i < CATS.length; i++) if (CATS[i][1].test(name)) return CATS[i][0];
      return 'אחר';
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
      if (!list.length) { flash($('a-msg'), T({ he: 'לא מצאנו חיובים בקובץ ', en: 'No charges found in the file ', es: 'No encontramos cargos en el archivo ', fr: 'Aucune dépense trouvée dans le fichier ', pt: 'Não encontramos cobranças no arquivo ' }) + label + T({ he: '. צריך קובץ פירוט עם עמודות "שם בית העסק" ו"סכום".', en: '. A statement file with the columns "שם בית העסק" (business name) and "סכום" (amount) is needed.', es: '. Se necesita un archivo de resumen con las columnas "שם בית העסק" (nombre del comercio) y "סכום" (monto).', fr: '. Il faut un relevé avec les colonnes "שם בית העסק" (nom du commerce) et "סכום" (montant).', pt: '. É preciso um arquivo de extrato com as colunas "שם בית העסק" (nome do estabelecimento) e "סכום" (valor).' })); return 0; }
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
        if (r.err) notes.push('⚠️ ' + esc(r.f) + T({ he: ': לא הצלחנו לפתוח את הקובץ.', en: ': could not open the file.', es: ': no pudimos abrir el archivo.', fr: ' : impossible d’ouvrir le fichier.', pt: ': não conseguimos abrir o arquivo.' }));
        else if (r.info.chars < 30) notes.push('⚠️ ' + esc(r.f) + T({ he: ': אין בו טקסט. נראה שזה PDF סרוק או צילום, ואת זה עוד אי אפשר לקרוא בטלפון.', en: ': it has no text. It looks like a scanned PDF or a photo, which can’t be read on the phone yet.', es: ': no tiene texto. Parece un PDF escaneado o una foto, y eso todavía no se puede leer en el teléfono.', fr: ' : il ne contient pas de texte. Il s’agit sans doute d’un PDF scanné ou d’une photo, que le téléphone ne peut pas encore lire.', pt: ': não há texto nele. Parece um PDF digitalizado ou uma foto, e isso ainda não dá para ler no celular.' }));
        else if (!r.list.length) notes.push('⚠️ ' + esc(r.f) + T({ he: ': לא מצאנו טבלת חיובים (עמודות "שם בית העסק" ו"סכום").', en: ': no charges table found (columns "שם בית העסק" and "סכום").', es: ': no encontramos una tabla de cargos (columnas "שם בית העסק" y "סכום").', fr: ' : aucun tableau de dépenses trouvé (colonnes "שם בית העסק" et "סכום").', pt: ': não encontramos uma tabela de cobranças (colunas "שם בית העסק" e "סכום").' }));
        else { notes.push('✓ ' + esc(r.f) + ': ' + r.list.length + T({ he: ' חיובים', en: ' charges', es: ' cargos', fr: ' dépenses', pt: ' cobranças' })); list = list.concat(r.list); flip = flip || r.info.flip; }
      });
      if (!list.length) { box.innerHTML = '<p>' + notes.join('<br>') + '</p>' + T({ he: '<p class="note">הכי טוב: קובץ אקסל מהאתר של חברת האשראי.</p>', en: '<p class="note">Best: an Excel file from the card company’s website.</p>', es: '<p class="note">Lo mejor: un archivo Excel del sitio de la emisora de la tarjeta.</p>', fr: '<p class="note">L’idéal : un fichier Excel du site de l’émetteur de la carte.</p>', pt: '<p class="note">O melhor: um arquivo Excel do site da operadora do cartão.</p>' }); return; }
      var tot = list.reduce(function (s, t) { return s + t.a; }, 0), noDate = list.filter(function (t) { return !t.d; }).length;
      var ms = {}; list.forEach(function (t) { if (t.d) ms[t.d] = 1; });
      var fname = res.length > 1 ? res.length + T({ he: ' קבצים', en: ' files', es: ' archivos', fr: ' fichiers', pt: ' arquivos' }) : res[0].f;
      box.innerHTML = '<p><b>' + T({ he: 'מצאנו ב-PDF ', en: 'Found in the PDF: ', es: 'Encontramos en el PDF ', fr: 'Trouvé dans le PDF : ', pt: 'Encontramos no PDF ' }) + list.length + T({ he: ' חיובים, ביחד ', en: ' charges, total ', es: ' cargos, en total ', fr: ' dépenses, au total ', pt: ' cobranças, no total ' }) + ils(tot, 2) + (Object.keys(ms).length > 1 ? T({ he: ', ב-', en: ', over ', es: ', en ', fr: ', sur ', pt: ', em ' }) + Object.keys(ms).length + T({ he: ' חודשים', en: ' months', es: ' meses', fr: ' mois', pt: ' meses' }) : '') + '.</b>' + T({ he: ' בודקים שזה נראה נכון מול הדף, ולוחצים "להוסיף".', en: ' Compare with the statement and, if it looks right, tap "Add".', es: ' Compare con el resumen y, si está bien, toque "Agregar".', fr: ' Comparez avec le relevé et, si c’est correct, touchez « Ajouter ».', pt: ' Compare com o extrato e, se estiver certo, toque em "Adicionar".' }) + (flip ? T({ he: ' (העברית בקובץ הייתה שמורה הפוך, והפכנו אותה.)', en: ' (The Hebrew in the file was stored backwards, so we reversed it.)', es: ' (El hebreo del archivo estaba guardado al revés y lo dimos vuelta.)', fr: ' (L’hébreu du fichier était enregistré à l’envers, nous l’avons remis à l’endroit.)', pt: ' (O hebraico do arquivo estava salvo ao contrário e nós o invertemos.)' }) : '') + (noDate ? '<br>⚠️ ' + T({ he: 'ל-', en: 'For ', es: 'En ', fr: 'Pour ', pt: 'Em ' }) + noDate + T({ he: ' חיובים לא מצאנו תאריך.', en: ' charges we found no date.', es: ' cargos no encontramos la fecha.', fr: ' dépenses, aucune date trouvée.', pt: ' cobranças não encontramos a data.' }) : '') + '</p>' +
        (res.length > 1 || notes.some(function (n) { return n.charAt(0) === '⚠'; }) ? '<p class="note">' + notes.join('<br>') + '</p>' : '') +
        '<div class="log">' + list.slice(0, 8).map(function (t) { return '<div><span>' + esc(t.n) + ' <small class="note">· ' + esc(t.d || T({ he: 'בלי תאריך', en: 'No date', es: 'Sin fecha', fr: 'Sans date', pt: 'sem data' })) + (t.r ? T({ he: ' · קבע', en: ' · standing order', es: ' · débito automático', fr: ' · prélèvement', pt: ' · débito automático' }) : '') + (t.p ? T({ he: ' · תשלומים', en: ' · installments', es: ' · cuotas', fr: ' · échelonné', pt: ' · parcelas' }) : '') + '</small></span><b>' + ils(t.a, 2) + '</b></div>'; }).join('') +
        (list.length > 8 ? '<div><span class="note">' + T({ he: 'ועוד ', en: 'And ', es: 'Y ', fr: 'Et ', pt: 'E mais ' }) + (list.length - 8) + '…</span></div>' : '') + '</div>' +
        '<button class="big-btn" type="button" id="a-pdf-ok" style="margin-top:.6rem">' + T({ he: 'נראה נכון – להוסיף', en: 'Looks right – add', es: 'Está bien – agregar', fr: 'C’est correct – ajouter', pt: 'Está certo – adicionar' }) + '</button>' +
        '<button class="add" type="button" id="a-pdf-no">' + T({ he: 'לא נכון – לבטל', en: 'Not right – cancel', es: 'No está bien – cancelar', fr: 'Incorrect – annuler', pt: 'Não está certo – cancelar' }) + '</button>';
      $('a-pdf-ok').addEventListener('click', function () {
        if (st.demo) { st.tx = []; st.demo = 0; }
        var got = addTx(list, fname); box.hidden = true; box.innerHTML = '';
        if (got) { flash($('a-msg'), T({ he: 'נוספו ', en: 'Added ', es: 'Agregamos ', fr: 'Ajouté : ', pt: 'Adicionadas ' }) + got + T({ he: ' חיובים מה-PDF ✓', en: ' charges from the PDF ✓', es: ' cargos del PDF ✓', fr: ' dépenses du PDF ✓', pt: ' cobranças do PDF ✓' })); used('upload', { rows: got, pdf: 1 }); }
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
          $('a-pdf-out').innerHTML = '<p class="note">' + T({ he: 'קורא את ה-PDF', en: 'Reading the PDF', es: 'Leyendo el PDF', fr: 'Lecture du PDF', pt: 'Lendo o PDF' }) + (pdfs.length > 1 ? ' (' + pi + T({ he: ' מתוך ', en: ' of ', es: ' de ', fr: ' sur ', pt: ' de ' }) + pdfs.length + ')' : '') + '…</p>';
          pdfLines(f, function (lines, info) { res.push({ f: f.name, list: pdfTx(lines), info: info }); next(); },
            function () { res.push({ f: f.name, err: 1, list: [], info: {} }); next(); });
        })();
      }
      if (!left) { this.value = ''; return; }
      flash($('a-msg'), T({ he: 'קורא…', en: 'Reading…', es: 'Leyendo…', fr: 'Lecture…', pt: 'Lendo…' }));
      files.forEach(function (f) {
        readFile(f, function (list) {
          if (st.demo && list.length) { st.tx = []; st.demo = 0; }
          got += addTx(list, f.name);
          if (--left === 0) { if (got) { flash($('a-msg'), T({ he: 'נקראו ', en: 'Read ', es: 'Leídos ', fr: 'Lu : ', pt: 'Lidas ' }) + got + T({ he: ' חיובים ✓', en: ' charges ✓', es: ' cargos ✓', fr: ' dépenses ✓', pt: ' cobranças ✓' })); used('upload', { rows: got }); } draw(); }
        });
      });
      this.value = '';
    });
    $('a-demo').addEventListener('click', function () {
      var D = [['שופרסל דיל', 612], ['רמי לוי', 845.4], ['פז ', 320], ['נטפליקס', 54.9], ['ספוטיפיי', 21.9], ['פרטנר תקשורת', 89, 1], ['הראל ביטוח', 212, 1], ['ארומה', 46], ['וולט', 118], ['סופר-פארם', 164.5], ['חברת החשמל', 410, 1], ['עלי אקספרס', 73.2], ['קסטרו', 239, 0, 1], ['רב-קו', 50], ['חדר כושר', 199, 1], ['איקאה', 129, 0, 1]];
      var list = [];
      ['2026-09', '2026-10'].forEach(function (m, mi) {
        D.forEach(function (x) { list.push({ d: m, n: T({ he: x[0], en: { 'שופרסל דיל': 'Shufersal Deal', 'רמי לוי': 'Rami Levy', 'פז ': 'Paz (fuel)', 'נטפליקס': 'Netflix', 'ספוטיפיי': 'Spotify', 'פרטנר תקשורת': 'Partner Telecom', 'הראל ביטוח': 'Harel Insurance', 'ארומה': 'Aroma Café', 'וולט': 'Wolt', 'סופר-פארם': 'Super-Pharm', 'חברת החשמל': 'Electric Company', 'עלי אקספרס': 'AliExpress', 'קסטרו': 'Castro', 'רב-קו': 'Rav-Kav', 'חדר כושר': 'Gym', 'איקאה': 'IKEA' }[x[0]] || x[0], es: { 'שופרסל דיל': 'Shufersal Deal', 'רמי לוי': 'Rami Levy', 'פז ': 'Paz (combustible)', 'נטפליקס': 'Netflix', 'ספוטיפיי': 'Spotify', 'פרטנר תקשורת': 'Partner Telecom', 'הראל ביטוח': 'Harel Seguros', 'ארומה': 'Aroma Café', 'וולט': 'Wolt', 'סופר-פארם': 'Super-Pharm', 'חברת החשמל': 'Compañía de Electricidad', 'עלי אקספרס': 'AliExpress', 'קסטרו': 'Castro', 'רב-קו': 'Rav-Kav', 'חדר כושר': 'Gimnasio', 'איקאה': 'IKEA' }[x[0]] || x[0], fr: { 'שופרסל דיל': 'Shufersal Deal', 'רמי לוי': 'Rami Levy', 'פז ': 'Paz (carburant)', 'נטפליקס': 'Netflix', 'ספוטיפיי': 'Spotify', 'פרטנר תקשורת': 'Partner Telecom', 'הראל ביטוח': 'Harel Assurances', 'ארומה': 'Aroma Café', 'וולט': 'Wolt', 'סופר-פארם': 'Super-Pharm', 'חברת החשמל': 'Compagnie d’électricité', 'עלי אקספרס': 'AliExpress', 'קסטרו': 'Castro', 'רב-קו': 'Rav-Kav', 'חדר כושר': 'Salle de sport', 'איקאה': 'IKEA' }[x[0]] || x[0], pt: { 'שופרסל דיל': 'Shufersal Deal', 'רמי לוי': 'Rami Levy', 'פז ': 'Paz (combustível)', 'נטפליקס': 'Netflix', 'ספוטיפיי': 'Spotify', 'פרטנר תקשורת': 'Partner Telecom', 'הראל ביטוח': 'Harel Seguros', 'ארומה': 'Aroma Café', 'וולט': 'Wolt', 'סופר-פארם': 'Super-Pharm', 'חברת החשמל': 'Companhia Elétrica', 'עלי אקספרס': 'AliExpress', 'קסטרו': 'Castro', 'רב-קו': 'Rav-Kav', 'חדר כושר': 'Academia', 'איקאה': 'IKEA' }[x[0]] || x[0] }).trim(), a: Math.round(x[1] * (mi || x[2] || SUBS.test(x[0]) ? 1 : 0.9) * 100) / 100, c: catOf(x[0], ''), r: x[2] || 0, p: x[3] || 0 }); });
      });
      st.tx = list; st.demo = 1; save('ashrai', st); flash($('a-msg'), T({ he: 'זו דוגמה. כשתעלו קובץ אמיתי, הוא יחליף אותה.', en: 'This is an example. When you upload a real file it will replace it.', es: 'Este es un ejemplo. Cuando suba un archivo real, lo reemplazará.', fr: 'Ceci est un exemple. Un vrai fichier le remplacera.', pt: 'Este é um exemplo. Quando você enviar um arquivo real, ele o substituirá.' })); used('demo'); draw();
    });
    function draw() {
      if (!st.tx.length) { $('a-out').hidden = true; return; }
      $('a-out').hidden = false;
      var months = []; st.tx.forEach(function (t) { if (months.indexOf(t.d) < 0) months.push(t.d); });
      months.sort();
      var last = months[months.length - 1], prevM = months.length > 1 ? months[months.length - 2] : null;
      var cur = st.tx.filter(function (t) { return t.d === last; });
      var total = cur.reduce(function (s, t) { return s + t.a; }, 0);
      var mName = function (m) { if (!m) return T({ he: 'בלי תאריך', en: 'No date', es: 'Sin fecha', fr: 'Sans date', pt: 'Sem data' }); var p = m.split('-'); return T({ he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] })[+p[1] - 1] + ' ' + p[0]; };
      $('a-lbl').textContent = T({ he: 'סך הכל ', en: 'Total of ', es: 'Total de ', fr: 'Total de ', pt: 'Total de ' }) + mName(last);
      $('a-total').textContent = ils(total);
      // לפי קטגוריה
      var cats = {}; cur.forEach(function (t) { cats[t.c] = (cats[t.c] || 0) + t.a; });
      var catArr = Object.keys(cats).map(function (k) { return [k, cats[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
      $('a-cats').innerHTML = catArr.map(function (c) {
        var w = total > 0 ? Math.max(2, c[1] / total * 100) : 0;
        return '<div class="yk"><div class="yk-top"><b>' + esc(catL(c[0])) + '</b><span class="n">' + ils(c[1]) + '</span></div><div class="bar2"><i style="width:' + w + '%;background:var(--gold)"></i></div><span class="note">' + Math.round(c[1] / total * 100) + '% ' + T({ he: 'מהחודש', en: 'of the month', es: 'del mes', fr: 'du mois', pt: 'do mês' }) + '</span></div>';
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
        var why = t.r ? T({ he: 'הוראת קבע', en: 'Standing order', es: 'Débito automático', fr: 'Prélèvement automatique', pt: 'Débito automático' }) : SUBS.test(t.n) ? T({ he: 'נראה כמו מנוי', en: 'Looks like a subscription', es: 'Parece una suscripción', fr: 'Ressemble à un abonnement', pt: 'Parece uma assinatura' }) : inMonths[t.n] ? T({ he: 'חוזר כל חודש', en: 'Repeats every month', es: 'Se repite cada mes', fr: 'Revient chaque mois', pt: 'Repete todo mês' }) : '';
        if (why && !t.p) { recSeen[t.n] = 1; recs.push([t.n, t.a, why]); }
      });
      var recSum = recs.reduce(function (s, r) { return s + r[1]; }, 0);
      st.recs = recs.map(function (r) { return { n: r[0], a: r[1] }; }); save('ashrai', st);
      $('a-send').hidden = !recs.length;
      $('a-recs').innerHTML = recs.length ? recs.map(function (r) { return '<div><span>' + esc(r[0]) + ' <small class="note">· ' + r[2] + '</small></span><b>' + ils(r[1]) + '</b></div>'; }).join('') : '<div><span>' + T({ he: 'לא זיהינו חיובים חוזרים. עם קובץ של חודש נוסף, יהיה קל יותר.', en: 'No recurring charges identified. A file from another month would make it easier.', es: 'No identificamos cargos recurrentes. Con el archivo de otro mes será más fácil.', fr: 'Aucune dépense récurrente identifiée. Avec le fichier d’un autre mois, ce sera plus facile.', pt: 'Não identificamos cobranças recorrentes. Com o arquivo de mais um mês, fica mais fácil.' }) + '</span></div>';
      var pays = cur.filter(function (t) { return t.p; });
      $('a-n').textContent = cur.length; $('a-rec').textContent = ils(recSum); $('a-pay').textContent = pays.length;
      // חודש מול חודש
      var tot = {}; st.tx.forEach(function (t) { tot[t.d] = (tot[t.d] || 0) + t.a; });
      $('a-months-box').hidden = months.length < 2;
      $('a-months').innerHTML = months.slice(-6).map(function (m) { return '<div><span>' + mName(m) + '</span><b>' + ils(tot[m]) + '</b></div>'; }).join('');
      var diff = prevM ? total - tot[prevM] : null;
      $('a-sub').textContent = st.demo ? T({ he: 'דוגמה בלבד', en: 'Example only', es: 'Solo un ejemplo', fr: 'Exemple seulement', pt: 'Apenas um exemplo' }) : (diff == null ? '' : (diff > 0 ? T({ he: 'יותר ב-', en: 'Up ', es: 'Más: ', fr: 'En plus : ', pt: 'A mais: ' }) + ils(diff) : T({ he: 'פחות ב-', en: 'Down ', es: 'Menos: ', fr: 'En moins : ', pt: 'A menos: ' }) + ils(-diff)) + T({ he: ' מ', en: ' compared with ', es: ' respecto de ', fr: ' par rapport à ', pt: ' em relação a ' }) + mName(prevM));
      // 5 שורות מסקנה
      var lines = [];
      if (catArr[0]) lines.push(T({ he: 'הכי הרבה הלך על ', en: 'Most of it went on ', es: 'Lo más gastado fue en ', fr: 'Le premier poste : ', pt: 'O maior gasto foi com ' }) + '<b>' + esc(catL(catArr[0][0])) + '</b>: ' + ils(catArr[0][1]) + ' (' + Math.round(catArr[0][1] / total * 100) + '%).');
      if (bizArr[0]) lines.push(T({ he: 'העסק הכי יקר החודש: ', en: 'Most expensive business this month: ', es: 'El comercio más caro del mes: ', fr: 'Le commerce le plus cher du mois : ', pt: 'O estabelecimento mais caro do mês: ' }) + '<b>' + esc(bizArr[0][0]) + '</b>, ' + ils(bizArr[0][1]) + '.');
      if (recs.length) lines.push('<b>' + recs.length + T({ he: ' חיובים חוזרים', en: ' recurring charges', es: ' cargos recurrentes', fr: ' dépenses récurrentes', pt: ' cobranças recorrentes' }) + '</b>' + T({ he: ' לוקחים ', en: ' take ', es: ' se llevan ', fr: ' représentent ', pt: ' levam ' }) + ils(recSum) + T({ he: ' בחודש, ', en: ' a month, ', es: ' por mes, ', fr: ' par mois, ', pt: ' por mês, ' }) + ils(recSum * 12) + T({ he: ' בשנה.', en: ' a year.', es: ' por año.', fr: ' par an.', pt: ' por ano.' }));
      if (prevM) {
        var pc = {}; st.tx.filter(function (t) { return t.d === prevM; }).forEach(function (t) { pc[t.c] = (pc[t.c] || 0) + t.a; });
        var up = catArr.map(function (c) { return [c[0], c[1] - (pc[c[0]] || 0)]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
        lines.push(T({ he: 'לעומת ', en: 'Compared with ', es: 'Comparado con ', fr: 'Par rapport à ', pt: 'Comparado com ' }) + mName(prevM) + ': ' + (diff > 0 ? T({ he: 'יותר', en: 'more', es: 'más', fr: 'plus', pt: 'mais' }) : T({ he: 'פחות', en: 'less', es: 'menos', fr: 'moins', pt: 'menos' })) + T({ he: ' ב-', en: ': ', es: ': ', fr: ' : ', pt: ': ' }) + ils(Math.abs(diff)) + '.' + (up && up[1] > 50 ? T({ he: ' הכי עלה: ', en: ' Biggest rise: ', es: ' Lo que más subió: ', fr: ' Plus forte hausse : ', pt: ' O que mais subiu: ' }) + esc(catL(up[0])) + ' (+' + ils(up[1]) + ').' : ''));
      }
      if (pays.length) lines.push('<b>' + pays.length + T({ he: ' חיובים בתשלומים', en: ' charges in installments', es: ' cargos en cuotas', fr: ' dépenses échelonnées', pt: ' cobranças parceladas' }) + '</b>' + T({ he: ' ממשיכים גם בחודשים הבאים.', en: ' continue into the coming months.', es: ' siguen en los próximos meses.', fr: ' continuent les mois suivants.', pt: ' continuam nos próximos meses.' }));
      $('a-sum5').innerHTML = '<b>' + T({ he: 'בקצרה', en: 'In short', es: 'En resumen', fr: 'En bref', pt: 'Em resumo' }) + '</b><ul>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>';
    }
    // מעבירים את החיובים החוזרים לכלי המנויים ולכלי ההוצאות לאורך השנה, בלי כפילויות (לפי שם)
    $('a-send').addEventListener('click', function () {
      if (st.demo) { flash($('a-msg2'), T({ he: 'זו דוגמה. מעבירים אחרי שמעלים קובץ אמיתי.', en: 'This is an example. Transfer works after you upload a real file.', es: 'Este es un ejemplo. La transferencia se hace después de subir un archivo real.', fr: 'Ceci est un exemple. Le transfert se fait après l’envoi d’un vrai fichier.', pt: 'Este é um exemplo. A transferência é feita depois de enviar um arquivo real.' })); return; }
      var r = recsTo(st.recs || []);
      flash($('a-msg2'), r.m + r.s ? T({ he: 'נוספו ', en: 'Added ', es: 'Agregamos ', fr: 'Ajouté : ', pt: 'Adicionadas ' }) + r.m + T({ he: ' ל"כמה זה עולה לי באמת" ו-', en: ' to the subscriptions tool and ', es: ' a la herramienta de suscripciones y ', fr: ' à l’outil des abonnements et ', pt: ' à ferramenta de assinaturas e ' }) + r.s + T({ he: ' ל"הוצאות קבועות לאורך השנה" ✓', en: ' to the yearly expenses tool ✓', es: ' a la herramienta de gastos anuales ✓', fr: ' à l’outil des dépenses annuelles ✓', pt: ' à ferramenta de gastos anuais ✓' }) : T({ he: 'הכול כבר נמצא בשני הכלים ✓', en: 'Everything is already in both tools ✓', es: 'Todo ya está en las dos herramientas ✓', fr: 'Tout figure déjà dans les deux outils ✓', pt: 'Tudo já está nas duas ferramentas ✓' }));
      used('send', { n: r.m + r.s });
    });
    $('a-csv').addEventListener('click', function () {
      var rows = [T({ he: ['חודש', 'עסק', 'סכום', 'קטגוריה', 'הוראת קבע', 'תשלומים'], en: ['Month', 'Business', 'Amount', 'Category', 'Standing order', 'Installments'], es: ['Mes', 'Comercio', 'Monto', 'Categoría', 'Débito automático', 'Cuotas'], fr: ['Mois', 'Commerce', 'Montant', 'Catégorie', 'Prélèvement', 'Paiements échelonnés'], pt: ['Mês', 'Estabelecimento', 'Valor', 'Categoria', 'Débito automático', 'Parcelas'] })];
      st.tx.forEach(function (t) { rows.push([t.d, t.n, t.a, catL(t.c), t.r ? T({ he: 'כן', en: 'Yes', es: 'Sí', fr: 'Oui', pt: 'Sim' }) : '', t.p ? T({ he: 'כן', en: 'Yes', es: 'Sí', fr: 'Oui', pt: 'Sim' }) : '']); });
      csvDownload(T({ he: 'פירוט אשראי', en: 'Card statement', es: 'Resumen de tarjeta', fr: 'Relevé de carte', pt: 'Extrato do cartão' }), rows); used('csv');
    });
    draw();
  })();

  // =====================================================================
  // K10 מעקב קרנות השתלמות וגמל – נתוני גמל נט (/kesef/kranot.json, מתעדכן פעם בחודש ב-GitHub Action)
  // =====================================================================
  (function () {
    if (!$('kranot')) return;
    var KINDS = [['קרנות השתלמות', T({ he: 'השתלמות', en: 'Study fund', es: 'Fondo de capacitación', fr: 'Fonds de formation', pt: 'Fundo de estudos' })], ['תגמולים ואישית לפיצויים', T({ he: 'קופת גמל', en: 'Provident fund', es: 'Fondo de previsión', fr: 'Caisse de prévoyance', pt: 'Fundo de previdência' })], ['קופת גמל להשקעה', T({ he: 'גמל להשקעה', en: 'Investment provident', es: 'Fondo de inversión', fr: 'Prévoyance d’investissement', pt: 'Previdência de investimento' })], ['קופת גמל להשקעה - חסכון לילד', T({ he: 'חיסכון לילד', en: 'Child savings', es: 'Ahorro por hijo', fr: 'Épargne enfant', pt: 'Poupança infantil' })],
      ['קרן פנסיה מקיפה', T({ he: 'פנסיה', en: 'Pension', es: 'Pensión', fr: 'Pension', pt: 'Pensão' })], ['קרן פנסיה כללית (משלימה)', T({ he: 'פנסיה משלימה', en: 'Supplementary pension', es: 'Pensión complementaria', fr: 'Pension complémentaire', pt: 'Pensão complementar' })]];
    var YEAR = 365 * 864e5;
    function isPen(k) { return /פנסיה/.test(k); }
    function ago(d) { var t = Date.parse(d); return isFinite(t) ? Date.now() - t : 0; }
    var st = load('kranot', null) || { kind: KINDS[0][0], fund: null, mine: [] };
    var D = null, byId = {};
    function pc(v, sign) { return v == null ? '-' : (sign && v > 0 ? '+' : '') + v.toLocaleString('he-IL', { maximumFractionDigits: 2 }) + '%'; }
    function median(a) { a = a.filter(function (x) { return x != null; }).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
    function rank(list, key, val, lowBetter) {
      var a = list.map(function (f) { return f[key]; }).filter(function (x) { return x != null; });
      if (val == null || !a.length) return '-';
      var better = a.filter(function (x) { return lowBetter ? x < val : x > val; }).length;
      return (better + 1) + T({ he: ' מתוך ', en: ' of ', es: ' de ', fr: ' sur ', pt: ' de ' }) + a.length;
    }
    function per(p) { var s = String(p); return T({ he: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'] })[+s.slice(4) - 1] + ' ' + s.slice(0, 4); }
    function drawKinds() {
      $('f-kind').innerHTML = KINDS.map(function (k) { return '<button type="button" data-k="' + esc(k[0]) + '" aria-pressed="' + (st.kind === k[0]) + '">' + k[1] + '</button>'; }).join('');
    }
    // שמות בתעתיק לטיני בדפים המתורגמים (kranot-names.json); בדף העברי NM נשאר ריק
    var NM = null, LI = ({ es: 1, fr: 2, pt: 3, ru: 4 })[document.documentElement.lang] || 0;
    function co(c) { return NM && NM.co[c] || c; }
    function sp(x) { return NM && NM.sp[x] ? NM.sp[x][LI] : x; }
    function nm(f) { return NM ? sp(f.s) + (f.ss && f.ss !== f.s ? ', ' + sp(f.ss) : '') + ' · No. ' + f.i : f.n; }
    function drawCorps() {
      var corps = {}; D.funds.forEach(function (f) { if (f.k === st.kind) corps[f.c] = (corps[f.c] || 0) + 1; });
      var names = Object.keys(corps).sort(function (a, b) { return co(a).localeCompare(co(b), NM ? 'en' : 'he'); });
      var cur = st.fund && byId[st.fund] && byId[st.fund].k === st.kind ? byId[st.fund].c : '';
      $('f-corp').innerHTML = '<option value="">' + T({ he: 'בוחרים חברה…', en: 'Choose a company…', es: 'Elija una empresa…', fr: 'Choisissez une société…', pt: 'Escolha uma empresa…' }) + '</option>' + names.map(function (n) { return '<option value="' + esc(n).replace(/"/g, '&quot;') + '"' + (n === cur ? ' selected' : '') + '>' + esc(co(n)) + '</option>'; }).join('');
      drawFunds();
    }
    function drawFunds() {
      var c = $('f-corp').value;
      var list = D.funds.filter(function (f) { return f.k === st.kind && f.c === c; });
      $('f-fund').innerHTML = '<option value="">' + (c ? T({ he: 'בוחרים מסלול…', en: 'Choose a track…', es: 'Elija una vía…', fr: 'Choisissez un plan…', pt: 'Escolha um plano…' }) : T({ he: 'קודם חברה', en: 'Company first', es: 'Primero la empresa', fr: 'D’abord la société', pt: 'Primeiro a empresa' })) + '</option>' + list.map(function (f) { return '<option value="' + f.i + '"' + (f.i === st.fund ? ' selected' : '') + '>' + esc(nm(f)) + '</option>'; }).join('');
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
      $('f-sub').textContent = (f.y1 != null ? T({ he: 'תשואה ב-12 החודשים האחרונים', en: 'Return over the last 12 months', es: 'Rendimiento de los últimos 12 meses', fr: 'Rendement sur les 12 derniers mois', pt: 'Rendimento nos últimos 12 meses' }) : T({ he: 'תשואה מתחילת השנה', en: 'Return since the start of the year', es: 'Rendimiento desde comienzos de año', fr: 'Rendement depuis le début de l’année', pt: 'Rendimento desde o início do ano' })) + T({ he: ', עד ', en: ', up to ', es: ', hasta ', fr: ', jusqu’à ', pt: ', até ' }) + per(D.period) + T({ he: '. אחרי דמי ניהול.', en: '. After management fees.', es: '. Neto de comisiones de gestión.', fr: '. Après frais de gestion.', pt: '. Já descontada a taxa de administração.' });
      $('f-y3').textContent = pc(f.y3); $('f-y5').textContent = pc(f.y5); $('f-fee').textContent = pc(f.f);
      $('f-grp').textContent = T({ he: 'השוואה ל-', en: 'Compared with ', es: 'Comparado con ', fr: 'Comparaison avec ', pt: 'Comparado com ' }) + grp.length + T({ he: ' מסלולים מאותו סוג: ', en: ' tracks of the same type: ', es: ' vías del mismo tipo: ', fr: ' plans du même type : ', pt: ' planos do mesmo tipo: ' }) + (sp(f.s) + (f.ss && f.ss !== f.s ? ', ' + sp(f.ss) : '')) + T({ he: '. מקום 1 = הכי גבוה בתשואה, או הכי נמוך בדמי ניהול.', en: '. Rank 1 = highest return, or lowest management fee.', es: '. Puesto 1 = mayor rendimiento o menor comisión.', fr: '. Rang 1 = meilleur rendement ou frais les plus bas.', pt: '. 1º lugar = maior rendimento ou menor taxa.' }) +
        (isPen(f.k) ? T({ he: ' בפנסיה ההתמחות נקבעת לפי שם המסלול. דמי הניהול כאן הם הממוצע בקרן, ולכל אחד יש דמי ניהול משלו (בדוח השנתי).', en: ' For pensions the specialization is set by the track name. Fees here are the fund average; each member has their own fee (see the annual report).', es: ' En las pensiones la especialización se determina por el nombre de la vía. La comisión aquí es el promedio del fondo; cada persona tiene la suya (ver el informe anual).', fr: ' Pour les pensions, la spécialisation dépend du nom du plan. Les frais indiqués sont la moyenne du fonds ; chacun a ses propres frais (voir le relevé annuel).', pt: ' Na pensão, a especialização é definida pelo nome do plano. A taxa aqui é a média do fundo; cada pessoa tem a sua (veja o relatório anual).' }) : '');
      var mine = st.mine.filter(function (m) { return m.i === f.i; })[0];
      $('f-old').hidden = !(mine && ago(mine.d) >= YEAR);
      var rows = [[T({ he: '12 חודשים', en: '12 months', es: '12 meses', fr: '12 mois', pt: '12 meses' }), 'y1', false], [T({ he: '3 שנים, לשנה', en: '3 years, per year', es: '3 años, por año', fr: '3 ans, par an', pt: '3 anos, por ano' }), 'y3', false], [T({ he: '5 שנים, לשנה', en: '5 years, per year', es: '5 años, por año', fr: '5 ans, par an', pt: '5 anos, por ano' }), 'y5', false], [T({ he: 'דמי ניהול מהצבירה', en: 'Fee on balance', es: 'Comisión sobre el saldo', fr: 'Frais sur l’encours', pt: 'Taxa sobre o saldo' }), 'f', true]];
      if (isPen(f.k)) rows.push([T({ he: 'דמי ניהול מההפקדה', en: 'Fee on deposits', es: 'Comisión sobre aportes', fr: 'Frais sur les versements', pt: 'Taxa sobre depósitos' }), 'fd', true]);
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
      $('f-flag').innerHTML = fl.length ? '<b>📊 ' + T({ he: 'שווה לדעת', en: 'Worth knowing', es: 'Vale la pena saber', fr: 'Bon à savoir', pt: 'Vale saber' }) + '</b><ul>' + fl.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p class="note">' + T({ he: 'זה רק נתון מהעבר, לא המלצה לעבור. שאלה טובה לחברה או ליועץ פנסיוני מורשה: למה, ומה האפשרויות.', en: 'This is past data only, not a recommendation to switch. A good question for the company or a licensed pension advisor: why, and what are the options.', es: 'Es solo un dato del pasado, no una recomendación de cambiarse. Buena pregunta para la empresa o un asesor de pensiones autorizado: por qué y qué opciones hay.', fr: 'Ce n’est qu’une donnée passée, pas un conseil de changer. Bonne question à poser à la société ou à un conseiller en retraite agréé : pourquoi, et quelles sont les options.', pt: 'É só um dado do passado, não uma recomendação para mudar. Boa pergunta para a empresa ou um consultor de previdência autorizado: por quê e quais são as opções.' }) + '</p>' : '';
      cost(); liq();
      used('view', { kind: f.k });
    }
    function cost() {
      var f = byId[st.fund]; if (!f) return;
      st.bal = $('f-bal').value; st.myfee = $('f-myfee').value; save('kranot', st);
      var bal = num(st.bal), fee = st.myfee !== '' ? num(st.myfee) : f.f;
      if (!bal) { $('f-cost').textContent = T({ he: 'מקלידים כמה יש בקרן, ורואים כמה דמי הניהול לוקחים בשנה.', en: 'Type how much is in the fund to see what the fees take each year.', es: 'Escriba cuánto hay en el fondo y verá cuánto se llevan las comisiones al año.', fr: 'Saisissez le montant du fonds pour voir ce que les frais prennent par an.', pt: 'Digite quanto há no fundo e veja quanto a taxa leva por ano.' }); return; }
      var y = bal * (fee || 0) / 100, ten = 0, b = bal;
      for (var i = 0; i < 10; i++) { ten += b * (fee || 0) / 100; b *= 1.04; }   // הנחה: 4% תשואה בשנה, בלי הפקדות
      $('f-cost').innerHTML = T({ he: 'ב-', en: 'At a ', es: 'Con ', fr: 'Avec ', pt: 'Com ' }) + pc(fee) + T({ he: ' דמי ניהול: בערך <b>', en: ' fee: about <b>', es: ' de comisión: unos <b>', fr: ' de frais : environ <b>', pt: ' de taxa: cerca de <b>' }) + ils(y) + T({ he: ' בשנה</b>. ב-10 שנים, אם הקרן גדלה 4% בשנה ובלי הפקדות נוספות: בערך ', en: ' a year</b>. Over 10 years, if the fund grows 4% a year with no further deposits: about ', es: ' al año</b>. En 10 años, si el fondo crece 4% anual y sin más aportes: unos ', fr: ' par an</b>. Sur 10 ans, si le fonds progresse de 4 % par an sans nouveaux versements : environ ', pt: ' por ano</b>. Em 10 anos, se o fundo crescer 4% ao ano e sem novos depósitos: cerca de ' }) + ils(ten) + T({ he: '. כל 0.1% פחות = בערך ', en: '. Every 0.1% less = about ', es: '. Cada 0,1% menos = unos ', fr: '. Chaque 0,1 % de moins = environ ', pt: '. Cada 0,1% a menos = cerca de ' }) + ils(bal * 0.001) + T({ he: ' בשנה.', en: ' a year.', es: ' al año.', fr: ' par an.', pt: ' por ano.' }) +
        (isPen(f.k) ? '<br>' + T({ he: 'בפנסיה יש גם דמי ניהול מכל הפקדה', en: 'Pensions also charge a fee on every deposit', es: 'En las pensiones también se cobra comisión sobre cada aporte', fr: 'Les pensions prélèvent aussi des frais sur chaque versement', pt: 'Na pensão há também taxa sobre cada depósito' }) + (f.fd != null ? T({ he: ' (הממוצע במסלול הזה: ', en: ' (average for this track: ', es: ' (promedio en esta vía: ', fr: ' (moyenne de ce plan : ', pt: ' (média neste plano: ' }) + pc(f.fd) + ')' : '') + T({ he: '. למשל, על הפקדה של 1,000 ₪ בחודש, כל 1% = 120 ₪ בשנה.', en: '. For example, on a ₪1,000 monthly deposit, every 1% = ₪120 a year.', es: '. Por ejemplo, con un aporte de 1,000 ₪ al mes, cada 1% = 120 ₪ al año.', fr: '. Par exemple, pour 1 000 ₪ versés par mois, chaque 1 % = 120 ₪ par an.', pt: '. Por exemplo, num depósito de 1.000 ₪ por mês, cada 1% = 120 ₪ por ano.' }) : '');
    }
    function liq() {
      st.open = $('f-open').value; save('kranot', st);
      var y = Math.round(num(st.open)), now = new Date().getFullYear();
      if (!y || y < 1970 || y > now) { $('f-liq').textContent = T({ he: 'קרן השתלמות נזילה בדרך כלל 6 שנים אחרי שנפתחה (3 שנים, אם המשיכה ללימודים, או בגיל פרישה).', en: 'A study fund is usually withdrawable 6 years after opening (3 years if used for studies, or at retirement age).', es: 'El fondo de capacitación suele poder retirarse 6 años después de abierto (3 años si es para estudios o en edad de jubilación).', fr: 'Un fonds de formation est généralement disponible 6 ans après son ouverture (3 ans pour des études ou à l’âge de la retraite).', pt: 'O fundo de estudos costuma ficar disponível 6 anos após a abertura (3 anos se o saque for para estudos, ou na idade de aposentadoria).' }); return; }
      $('f-liq').innerHTML = y + 6 <= now ? T({ he: '✅ הקרן כבר נזילה (נפתחה לפני יותר מ-6 שנים). אפשר למשוך, או להשאיר ולהמשיך לחסוך.', en: '✅ The fund is already withdrawable (opened more than 6 years ago). You can withdraw, or keep saving.', es: '✅ El fondo ya se puede retirar (se abrió hace más de 6 años). Puede retirarlo o seguir ahorrando.', fr: '✅ Le fonds est déjà disponible (ouvert il y a plus de 6 ans). Vous pouvez retirer ou continuer à épargner.', pt: '✅ O fundo já está disponível (aberto há mais de 6 anos). Pode sacar ou continuar poupando.' }) : T({ he: 'הקרן תהיה נזילה בערך ב-<b>', en: 'The fund should be withdrawable around <b>', es: 'El fondo se podrá retirar hacia <b>', fr: 'Le fonds sera disponible vers <b>', pt: 'O fundo ficará disponível por volta de <b>' }) + (y + 6) + '</b>, ' + (y + 6 - now === 1 ? T({ he: 'עוד שנה', en: 'in one year', es: 'dentro de 1 año', fr: 'dans 1 an', pt: 'daqui a 1 ano' }) : T({ he: 'עוד ', en: 'in ', es: 'dentro de ', fr: 'dans ', pt: 'daqui a ' }) + (y + 6 - now) + T({ he: ' שנים', en: ' years', es: ' años', fr: ' ans', pt: ' anos' })) + T({ he: '. (את התאריך המדויק רואים בדוח השנתי.)', en: '. (The exact date is in the annual report.)', es: '. (La fecha exacta figura en el informe anual.)', fr: '. (La date exacte figure sur le relevé annuel.)', pt: '. (A data exata está no relatório anual.)' });
    }
    function group(f) { return D.funds.filter(function (g) { return g.k === f.k && g.s === f.s && g.ss === f.ss && (g.p === 'כלל האוכלוסיה' || g.i === f.i); }); }
    function flags(f) {
      var grp = group(f), out = [];
      if (grp.length < 4) return out;
      var k = f.y5 != null ? 'y5' : f.y1 != null ? 'y1' : null, lbl = k === 'y5' ? T({ he: 'בתשואה הממוצעת ל-5 שנים', en: 'on the 5-year average return', es: 'en el rendimiento medio a 5 años', fr: 'pour le rendement moyen sur 5 ans', pt: 'no rendimento médio de 5 anos' }) : T({ he: 'בתשואה ל-12 חודשים', en: 'on the 12-month return', es: 'en el rendimiento a 12 meses', fr: 'pour le rendement sur 12 mois', pt: 'no rendimento de 12 meses' });
      if (k) {
        var a = grp.map(function (g) { return g[k]; }).filter(function (x) { return x != null; });
        var better = a.filter(function (x) { return x > f[k]; }).length;
        if (a.length >= 4 && better + 1 > Math.ceil(a.length / 2)) out.push(T({ he: 'המסלול ', en: 'This track is ', es: 'Esta vía está ', fr: 'Ce plan est ', pt: 'Este plano está ' }) + lbl + T({ he: ' בחצי התחתון: מקום ', en: ' in the bottom half: rank ', es: ' en la mitad inferior: puesto ', fr: ' dans la moitié basse : rang ', pt: ' na metade inferior: posição ' }) + (better + 1) + T({ he: ' מתוך ', en: ' of ', es: ' de ', fr: ' sur ', pt: ' de ' }) + a.length + T({ he: ' מסלולים דומים.', en: ' similar tracks.', es: ' vías similares.', fr: ' plans comparables.', pt: ' planos semelhantes.' }));
      }
      var md = median(grp.map(function (g) { return g.f; }));
      if (f.f != null && md != null && f.f > md + 0.01) out.push(T({ he: 'דמי הניהול הממוצעים במסלול (', en: 'The average fee for this track (', es: 'La comisión media de esta vía (', fr: 'Les frais moyens de ce plan (', pt: 'A taxa média deste plano (' }) + pc(f.f) + T({ he: ') מעל האמצע בשוק (', en: ') is above the market median (', es: ') está por encima de la mediana del mercado (', fr: ') dépassent la médiane du marché (', pt: ') está acima da mediana do mercado (' }) + pc(md) + T({ he: '). את דמי הניהול שלך רואים בדוח השנתי.', en: '). Your own fee is in the annual report.', es: '). Su comisión figura en el informe anual.', fr: '). Vos propres frais figurent sur le relevé annuel.', pt: '). A sua taxa está no relatório anual.' }));
      return out;
    }
    function drawMine() {
      $('f-mine-box').hidden = !st.mine.length;
      // בדיקה שנתית: קרן שנשמרה לפני שנה ויותר מקבלת תזכורת. שמירה מחדש מאפסת אותה.
      var old = st.mine.filter(function (m) { return ago(m.d) >= YEAR; }).length;
      $('f-mine-old').hidden = !old;
      $('f-mine-old').innerHTML = old ? '⏰ ' + T({ he: '<b>עברה שנה</b> מאז ששמרת ', en: '<b>A year has passed</b> since you saved ', es: '<b>Pasó un año</b> desde que guardó ', fr: '<b>Un an a passé</b> depuis l’enregistrement de ', pt: '<b>Passou um ano</b> desde que você salvou ' }) + (old === 1 ? T({ he: 'קרן אחת', en: 'one fund', es: 'un fondo', fr: 'un fonds', pt: 'um fundo' }) : old + T({ he: ' קרנות', en: ' funds', es: ' fondos', fr: ' fonds', pt: ' fundos' })) + T({ he: '. כדאי לבדוק שוב: לוחצים על הקרן, מסתכלים, ושומרים שוב.', en: '. Worth checking again: tap the fund, look, and save again.', es: '. Conviene revisar: toque el fondo, mire y vuelva a guardar.', fr: '. Mieux vaut vérifier : touchez le fonds, regardez, puis enregistrez à nouveau.', pt: '. Vale conferir: toque no fundo, veja e salve de novo.' }) : '';
      $('f-mine').innerHTML = st.mine.map(function (m) {
        var f = byId[m.i], late = ago(m.d) >= YEAR;
        var low = f && flags(f).length;
        return '<div><span><a href="#" class="gold" data-open="' + m.i + '">' + esc(f ? co(f.c) + ' · ' + nm(f) : T({ he: 'מסלול ', en: 'Track ', es: 'Vía ', fr: 'Plan ', pt: 'Plano ' }) + m.i) + '</a><br><small class="note">' + T({ he: 'נשמר ', en: 'Saved ', es: 'Guardado ', fr: 'Enregistré le ', pt: 'Salvo em ' }) + esc(m.d) + (late ? ' · <b style="color:var(--bad)">' + T({ he: 'עברה שנה, כדאי לבדוק שוב', en: 'A year has passed, worth checking again', es: 'Pasó un año, conviene revisar', fr: 'Un an a passé, à vérifier', pt: 'Passou um ano, vale conferir' }) + '</b>' : '') + (low ? ' · 📊 ' + T({ he: 'יש מה לדעת', en: 'Something to know', es: 'Hay algo que saber', fr: 'Une info à voir', pt: 'Há algo a saber' }) : '') + '</small></span><b>' + (f ? pc(f.y1, true) : '-') + '</b></div>';
      }).join('');
    }
    $('f-kind').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.kind = b.getAttribute('data-k'); st.fund = null; drawKinds(); drawCorps(); });
    $('f-corp').addEventListener('change', drawFunds);
    $('f-fund').addEventListener('change', show);
    $('f-bal').addEventListener('input', cost); $('f-myfee').addEventListener('input', cost); $('f-open').addEventListener('input', liq);
    $('f-keep').addEventListener('click', function () {
      if (!st.fund) return;
      st.mine = st.mine.filter(function (m) { return m.i !== st.fund; }).concat([{ i: st.fund, d: today() }]);
      save('kranot', st); drawMine(); $('f-old').hidden = true; flash($('f-saved'), T({ he: 'נשמר. בעוד שנה תופיע כאן תזכורת לבדוק שוב ✓', en: 'Saved. In a year a reminder to check again will appear here ✓', es: 'Guardado. Dentro de un año aparecerá aquí un recordatorio para revisar ✓', fr: 'Enregistré. Dans un an, un rappel apparaîtra ici pour vérifier ✓', pt: 'Salvo. Daqui a um ano aparecerá aqui um lembrete para conferir ✓' })); used('keep');
    });
    $('f-mine').addEventListener('click', function (e) {
      var a = e.target.closest('[data-open]'); if (!a) return; e.preventDefault();
      var f = byId[a.getAttribute('data-open')]; if (!f) return;
      st.kind = f.k; st.fund = f.i; drawKinds(); drawCorps(); $('f-out').scrollIntoView({ behavior: 'smooth' });
    });
    ['bal', 'myfee', 'open'].forEach(function (k) { if (st[k] != null) $('f-' + k).value = st[k]; });
    drawKinds();
    $('f-corp').disabled = true;   // נפתח כשהנתונים נטענו
    var kc = new AbortController(), kt = setTimeout(function () { kc.abort(); }, 12000);   // קובץ תקוע נסגר בהודעת השגיאה
    Promise.all((document.documentElement.lang === 'he' ? ['/kesef/kranot.json'] : ['/kesef/kranot.json', '/kesef/kranot-names.json']).map(function (u) { return fetch(u, { cache: 'no-cache', signal: kc.signal }).then(function (r) { return r.json(); }); })).then(function (x) {
      var d = x[0]; NM = x[1] || null;
      clearTimeout(kt); $('f-corp').disabled = false; D = d; d.funds.forEach(function (f) { byId[f.i] = f; });
      $('f-src').textContent = T({ he: 'נתוני ', en: 'Data: ', es: 'Datos de ', fr: 'Données : ', pt: 'Dados de ' }) + T({ he: d.source, en: 'Gemel Net and Pension Net, Ministry of Finance (data.gov.il)', es: 'Gemel Net y Pensia Net, Ministerio de Finanzas (data.gov.il)', fr: 'Gemel Net et Pension Net, ministère des Finances (data.gov.il)', pt: 'Gemel Net e Pensia Net, Ministério das Finanças (data.gov.il)' }) + T({ he: ', נכון ל', en: ', as of ', es: ', al ', fr: ', à jour : ', pt: ', referentes a ' }) + per(d.period) + '. ' + d.funds.length + T({ he: ' מסלולים.', en: ' tracks.', es: ' vías.', fr: ' plans.', pt: ' planos.' });
      drawCorps(); drawMine();
    }).catch(function () { $('f-src').textContent = T({ he: 'לא הצלחנו לטעון את הנתונים. בודקים אינטרנט ומרעננים.', en: 'We could not load the data. Check your internet connection and refresh.', es: 'No pudimos cargar los datos. Revise la conexión a internet y actualice.', fr: 'Impossible de charger les données. Vérifiez la connexion et actualisez.', pt: 'Não conseguimos carregar os dados. Verifique a internet e atualize.' }); });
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
    function cn(n) { return T({ he: n, es: { 'שופרסל': 'Shufersal', 'קרפור': 'Carrefour', 'חצי חינם': 'Hatzi Hinam' }[n] || n, fr: { 'שופרסל': 'Shufersal', 'קרפור': 'Carrefour', 'חצי חינם': 'Hatzi Hinam' }[n] || n, pt: { 'שופרסל': 'Shufersal', 'קרפור': 'Carrefour', 'חצי חינם': 'Hatzi Hinam' }[n] || n }); }
    function heDate(iso) { var p = String(iso).split('-'); return T({ he: +p[2] + '.' + +p[1] + '.' + p[0], es: p[2] + '/' + p[1] + '/' + p[0], fr: p[2] + '/' + p[1] + '/' + p[0], pt: p[2] + '/' + p[1] + '/' + p[0] }); }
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
      if (!hits.length) { box.innerHTML = T({ he: '<p class="note">לא מצאנו. אפשר לנסות מילה אחת (למשל "קוטג"), או את הברקוד שעל המוצר.</p>', es: '<p class="note">No lo encontramos. Pruebe con una sola palabra (por ejemplo "cottage") o con el código de barras del producto.</p>', fr: '<p class="note">Rien trouvé. Les noms des produits sont en hébreu : essayez un seul mot tel qu’écrit sur l’emballage, ou le code-barres.</p>', pt: '<p class="note">Não encontramos. Tente com uma só palavra (por exemplo "cottage") ou com o código de barras do produto.</p>' }); return; }
      box.innerHTML = hits.slice(0, 12).map(function (r) {
        return '<button type="button" role="option" data-c="' + r[0] + '"><span>' + esc(r[1]) + '</span><b>' + sh(r[2]) + '–' + sh(r[5]) + '</b></button>';
      }).join('') + (hits.length > 12 ? T({ he: '<p class="note">ועוד ' + (hits.length - 12) + '. כדאי להוסיף מילה (גודל, טעם).</p>', es: '<p class="note">Y ' + (hits.length - 12) + ' más. Conviene agregar una palabra (tamaño, sabor).</p>', fr: '<p class="note">Et ' + (hits.length - 12) + ' de plus. Ajoutez un mot (taille, goût).</p>', pt: '<p class="note">E ' + (hits.length - 12) + ' a mais. Vale a pena adicionar uma palavra (tamanho, sabor).</p>' }) : '');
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
        return '<tr><td>' + esc(cn(x[0])) + (x[2] && x[2] !== D.date ? ' <small class="note">(' + heDate(x[2]) + ')</small>' : '') + (i === 0 && x[1] < rows[rows.length - 1][1] ? T({ he: ' <span class="m-tag">הכי זול</span>', es: ' <span class="m-tag">El más barato</span>', fr: ' <span class="m-tag">Le moins cher</span>', pt: ' <span class="m-tag">O mais barato</span>' }) : '') + '</td><td class="n">' + sh(x[1]) + '</td></tr>';
      }).join('');
      $('m-code').textContent = T({ he: 'ברקוד ' + cur[0] + '. מחיר אמצע בין כמה סניפים בכל רשת, לפי מחירי הרשתות בתאריך ' + heDate(D.date) + '.', es: 'Código de barras ' + cur[0] + '. Precio mediano entre varias sucursales de cada cadena, según los precios de las cadenas al ' + heDate(D.date) + '.', fr: 'Code-barres ' + cur[0] + '. Prix médian de plusieurs magasins par chaîne, d’après les prix des chaînes au ' + heDate(D.date) + '.', pt: 'Código de barras' + cur[0] + '. Preço mediano entre várias lojas de cada rede, segundo os preços das redes em' + heDate(D.date) + '.' });
      verdict();
      used('view');
      $('m-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function verdict() {
      var el = $('m-verdict'), dot = $('m-dot');
      if (!cur) return;
      var p = num($('m-my').value.replace(',', '.')), lo = cur[2], mid = cur[3], hi = cur[5];
      if (!p) { el.className = 'm-verdict'; el.textContent = T({ he: 'מקלידים את המחיר שרואים, ונגיד אם הוא יקר, סביר או מציאה.', es: 'Escriba el precio que ve y le diremos si es caro, razonable o una ganga.', fr: 'Saisissez le prix affiché : nous vous dirons s’il est cher, correct ou une bonne affaire.', pt: 'Digite o preço que você vê e diremos se é caro, razoável ou uma pechincha.' }); dot.hidden = true; return; }
      var v, cls;
      if (p <= lo) { v = T({ he: 'מציאה', es: 'Ganga', fr: 'Bonne affaire', pt: 'Pechincha' }); cls = 'good'; }
      else if (p > hi * 1.02 || p > mid * 1.12) { v = T({ he: 'יקר', es: 'Caro', fr: 'Cher', pt: 'Caro' }); cls = 'bad'; }
      else { v = T({ he: 'סביר', es: 'Razonable', fr: 'Correct', pt: 'Razoável' }); cls = 'ok'; }
      var diff = p - lo;
      el.className = 'm-verdict ' + cls;
      el.innerHTML = '<b>' + v + '</b> ' + (cls === 'good' ? T({ he: 'זה המחיר הכי נמוך שראינו, או פחות.', es: 'Este es el precio más bajo que hemos visto, o menos.', fr: 'C’est le prix le plus bas que nous ayons vu, ou moins.', pt: 'Este é o preço mais baixo que já vimos, ou menos.' }) :
        T({ he: 'יקר ב-' + sh(diff) + ' מהמחיר הכי זול' + (cls === 'bad' ? ', ומעל מה שרוב הרשתות מבקשות.' : '. בטווח הרגיל.'), es: 'Más caro en ' + sh(diff) + ' que el precio más bajo' + (cls === 'bad' ? ', y por encima de lo que pide la mayoría de las cadenas.' : '. Dentro del rango normal.'), fr: sh(diff) + ' de plus que le prix le plus bas' + (cls === 'bad' ? ', et au-dessus de ce que demandent la plupart des chaînes.' : '. Dans la fourchette habituelle.'), pt: 'Mais caro em' + sh(diff) + ' que o preço mais baixo' + (cls === 'bad' ? ', e acima do que a maioria das redes cobra.' : '. Dentro da faixa normal.') }));
      var span = hi - lo, pos = span > 0 ? (p - lo) / span : (p <= lo ? 0 : 1);
      dot.hidden = false; dot.style.insetInlineStart = (Math.max(0, Math.min(1, pos)) * 100) + '%';
      used('price');
    }
    $('m-q').addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 150); });
    $('m-list').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) pick(b.getAttribute('data-c')); });
    $('m-my').addEventListener('input', verdict);
    fetch('/kesef/mechir.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      D = d; d.items.forEach(function (r) { r._n = norm(r[1]); });
      $('m-src').textContent = T({ he: 'לפי מחירי הרשתות בתאריך ', es: 'Según los precios de las cadenas al ', fr: 'D’après les prix des chaînes au ', pt: 'Segundo os preços das redes em' }) + heDate(d.date) + ': ' + d.chains.filter(function (c) { return c.date !== null; }).map(function (c) { return cn(c.name) + (c.date && c.date !== d.date ? ' (' + heDate(c.date) + ')' : ''); }).join(', ') + '. ' + d.items.length + T({ he: ' מוצרים נפוצים.', es: ' productos comunes.', fr: ' produits courants.', pt: ' produtos comuns.' });
      if ($('m-q').value) search();
    }).catch(function () { $('m-src').textContent = T({ he: 'לא הצלחנו לטעון את המחירים. בודקים אינטרנט ומרעננים.', es: 'No pudimos cargar los precios. Revise la conexión a internet y actualice la página.', fr: 'Impossible de charger les prix. Vérifiez la connexion et actualisez la page.', pt: 'Não conseguimos carregar os preços. Verifique a conexão com a internet e atualize a página.' }); });
  })();
})();
