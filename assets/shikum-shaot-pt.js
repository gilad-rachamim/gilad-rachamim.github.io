// דוח שעות חודשי למטפל / מלווה: פרטים + סידור קבוע + שעות לפי ימים נשמרים בטלפון (localStorage).
// שני סוגי דוח: "ליווי" (זכאי ומלווה, עד 3 כניסות/יציאות ביום ונסיעות – כמו טופס חברת הליווי)
// ו"עובד סיעודי" (מעסיק ועובד). חתימות באצבע או בהקלדה (לא נשמרות), ומהדף נוצר PDF
// (html-to-image + jsPDF מקומיים) לשליחה במייל / ווטסאפ / פקס.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sh-days')) return;
  var KEY = 'kelim-shikum-shaot', TOOL = 'shikum_shaot';
  var DN = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Shabat'], DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var NOTES = ['chofesh (liberdade)', 'Doença', 'Feriado', 'Não funcionou'], ROM = ['', 'I', 'II', 'III'];
  var KIND = {
    liva: { r1: 'Pessoa assistida', r2: 'Acompanhante', r1s: 'Pessoa assistida', r2s: 'Acompanhante', title: 'Relatório de horas do acompanhante referente ao mês de', id2: 'Documento de identidade / passaporte do acompanhante' },
    siud: { r1: 'O empregador', r2: 'Trabalhador(a)', r1s: 'Empregador(a)', r2s: 'Trabalhador(a)', title: 'Relatório mensal de horas – cuidador(a) domiciliar', id2: 'Número do documento de identidade / passaporte do trabalhador' }
  };
  function K() { return KIND[st.kind] || KIND.siud; }
  function pad(n) { return ('0' + n).slice(-2); }
  function defMonth() { var d = new Date(); if (d.getDate() <= 7) d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function blankWeek() { var w = []; for (var i = 0; i < 7; i++) w.push({ on: 0, a: '08:00', b: '14:00' }); return w; }
  function demoState() {
    var w = blankWeek(); for (var i = 0; i < 5; i++) w[i].on = 1; w[5] = { on: 1, a: '08:00', b: '12:00' };
    var s = { demo: 1, kind: 'liva', d: { emp: 'Moshe Cohen', empId: '', empAddr: 'Rua Herzl, 12, Rehovot', empTel: '050-0000000', wrk: 'Maria Santos', wrkId: '', wrkAddr: 'Rua Herzl, 12, Rehovot', wrkTel: '052-0000000', to: 'Empresa de acompanhamento', mail: '' }, week: w, month: defMonth(), m: {} };
    var c = s.m[s.month] = fillFrom(w, s.month), k = Object.keys(c);
    if (k[3]) c[k[3]] = { a: '', b: '', n: 'chofesh (liberdade)' };
    var wk = k.filter(function (d) { return +d > 6 && c[d].a; });
    if (wk[0]) { c[wk[0]].b = '11:00'; c[wk[0]].a2 = '16:00'; c[wk[0]].b2 = '19:00'; } // יום מפוצל: בוקר וערב
    if (wk[2]) { c[wk[2]].tf = '09:30'; c[wk[2]].tt = '11:30'; c[wk[2]].tg = 'Hospital Kaplan, consulta de rotina'; c[wk[2]].trip = 1; } // נסיעה לטיפול
    return s;
  }
  function used(how, x) { if (window.toolUsed) window.toolUsed(TOOL, Object.assign({ how: how, kind: st.kind }, x || {})); }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function days(mo) { var p = mo.split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  function wd(mo, d) { var p = mo.split('-'); return new Date(+p[0], +p[1] - 1, d).getDay(); }
  function monthName(mo) { var p = mo.split('-'); try { return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); } catch (e) { return p[1] + '/' + p[0]; } }
  function fillFrom(w, mo) { var r = {}; for (var d = 1; d <= days(mo); d++) { var x = w[wd(mo, d)]; r[d] = x.on ? { a: x.a, b: x.b, n: '' } : { a: '', b: '', n: '' }; } return r; }
  function mins(t) { if (!t) return null; var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function span(a, b) { a = mins(a); b = mins(b); if (a === null || b === null) return 0; var m = b - a; if (m <= 0) m += 1440; return m; }
  function pairs(r) { return [[r.a, r.b], [r.a2, r.b2], [r.a3, r.b3]]; }
  function npairs(r) { return r.a3 || r.b3 || r.x >= 3 ? 3 : r.a2 || r.b2 || r.x >= 2 ? 2 : 1; }
  function hasTrip(r) { return !!(r.trip || r.tf || r.tt || r.tg); }
  function dur(r) { return pairs(r).reduce(function (s, p) { return s + span(p[0], p[1]); }, 0); }
  function hm(m) { return Math.floor(m / 60) + ':' + pad(m % 60); }
  function hdec(m) { var h = Math.round(m / 6) / 10; return String(h).replace(/\.0$/, ''); }

  var st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (!st || !st.week) st = demoState();
  if (!st.m) st.m = {};
  if (!st.kind) st.kind = 'siud'; // מי שהתחיל לפני שהיה בחירה – נשאר עם מה שהכיר
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function cur() { if (!st.m[st.month]) st.m[st.month] = fillFrom(st.week, st.month); return st.m[st.month]; }

  // ---------- סוג הדוח ושמות התפקידים ----------
  function roles() {
    var k = K();
    document.querySelectorAll('[data-role]').forEach(function (el) { el.textContent = k[el.dataset.role]; });
    $('sh-wrk-id-l').firstChild.nodeValue = k.id2 + ' ';
    $('sh-wrk-id-o').textContent = st.kind === 'liva' ? '(obrigatório no formulário do acompanhante)' : '(se o formulário exigir)';
    document.querySelectorAll('input[name="sh-kind"]').forEach(function (x) { x.checked = x.value === st.kind; });
    $('sh-liva-tips').hidden = st.kind !== 'liva';
  }
  document.querySelectorAll('input[name="sh-kind"]').forEach(function (x) {
    x.addEventListener('change', function () { if (!this.checked) return; st.kind = this.value; save(); roles(); names(); renderPaper(); used('kind'); });
  });

  // ---------- פרטים ----------
  var F = { emp: 'sh-emp', empId: 'sh-emp-id', empAddr: 'sh-emp-addr', empTel: 'sh-emp-tel', wrk: 'sh-wrk', wrkId: 'sh-wrk-id', wrkAddr: 'sh-wrk-addr', wrkTel: 'sh-wrk-tel', to: 'sh-to', mail: 'sh-mail' };
  function showDemo() { $('sh-demo').hidden = !st.demo; }
  function fillFields() { Object.keys(F).forEach(function (k) { $(F[k]).value = st.d[k] || ''; }); $('sh-month').value = st.month; }
  function endDemo(keep) {
    if (!st.demo) return;
    st.demo = 0;
    Object.keys(F).forEach(function (k) { if (k !== keep) { st.d[k] = ''; $(F[k]).value = ''; } });
    st.m = {}; st.month = defMonth(); $('sh-month').value = st.month;
    showDemo(); renderDays();
  }
  Object.keys(F).forEach(function (k) {
    $(F[k]).addEventListener('input', function () {
      if (st.demo && (k === 'emp' || k === 'wrk')) endDemo(k);
      st.d[k] = this.value.trim(); save(); renderPaper(); names();
    });
  });
  $('sh-demo-x').addEventListener('click', function () { endDemo(''); st.week = blankWeek(); renderWeek(); renderDays(); save(); used('clear_demo'); });
  $('sh-month').addEventListener('change', function () { if (!this.value) return; st.month = this.value; save(); renderDays(); remind(); used('month'); });
  function names() { $('sh-emp-n').textContent = st.d.emp ? '(' + st.d.emp + ')' : ''; $('sh-wrk-n').textContent = st.d.wrk ? '(' + st.d.wrk + ')' : ''; }

  // ---------- סידור קבוע ----------
  function renderWeek() {
    $('sh-week').innerHTML = st.week.map(function (x, i) {
      return '<div class="ts-wd' + (x.on ? '' : ' off') + '" data-i="' + i + '" role="group" aria-label="Dia ' + DN[i] + '"><label><input type="checkbox"' + (x.on ? ' checked' : '') + ' aria-label="Trabalhado no dia ' + DN[i] + '"> ' + DN[i] + '</label>' +
        '<input type="time" value="' + x.a + '" aria-label="' + DN[i] + ' de" data-k="a"><input type="time" value="' + x.b + '" aria-label="' + DN[i] + ' até" data-k="b"></div>';
    }).join('');
  }
  $('sh-week').addEventListener('change', function (e) {
    var row = e.target.closest('.ts-wd'); if (!row) return; var x = st.week[+row.dataset.i];
    if (e.target.type === 'checkbox') { x.on = e.target.checked ? 1 : 0; row.classList.toggle('off', !x.on); }
    else x[e.target.dataset.k] = e.target.value;
    save();
  });
  $('sh-fill').addEventListener('click', function () {
    var c = st.m[st.month], any = c && Object.keys(c).some(function (k) { return c[k].a || c[k].n || c[k].a2 || hasTrip(c[k]); });
    if (any && !confirm('Preencher novamente todo o mês de ' + monthName(st.month) + ' conforme a escala? As alterações feitas neste mês serão apagadas.')) return;
    st.m[st.month] = fillFrom(st.week, st.month); save(); renderDays(); used('fill');
  });

  // ---------- ימים ----------
  function dayLabel(d) { return 'Dia ' + DN[wd(st.month, d)] + ' ' + d + '.' + +st.month.split('-')[1]; }
  function dayHtml(d) {
    var r = cur()[d], w = wd(st.month, d), m = dur(r), dl = dayLabel(d), np = npairs(r), h = '', sfx = ['', '2', '3'];
    h += '<div class="ts-day' + (m ? ' work' : '') + (w === 6 ? ' sat' : '') + '" data-d="' + d + '" role="group" aria-label="' + dl + '"><div class="d" aria-hidden="true"><b>' + d + '.' + +st.month.split('-')[1] + '</b><small>' + DS[w] + '</small></div>' +
      '<input type="time" value="' + (r.a || '') + '" data-k="a" aria-label="' + dl + ', entrada' + (np > 1 ? ' primeira' : '') + '"><input type="time" value="' + (r.b || '') + '" data-k="b" aria-label="' + dl + ', saída' + (np > 1 ? ' primeira' : '') + '">' +
      '<span class="h"><span class="vh">Horas: </span>' + (m ? hm(m) : '–') + '</span>';
    for (var p = 2; p <= np; p++) {
      var s = sfx[p - 1], nm = p === 2 ? '1 segundo' : 'terceira';
      h += '<div class="ts-x"><span class="xl">' + ROM[p] + '</span><input type="time" value="' + (r['a' + s] || '') + '" data-k="a' + s + '" aria-label="' + dl + ', entrada ' + nm + '"><input type="time" value="' + (r['b' + s] || '') + '" data-k="b' + s + '" aria-label="' + dl + ', saída ' + nm + '">' +
        (p === np ? '<button type="button" class="rm" data-rm="pair" aria-label="Remover entrada ' + nm + ' de ' + dl + '">✕</button>' : '<span></span>') + '</div>';
    }
    if (hasTrip(r)) {
      h += '<div class="ts-trip"><span class="xl" aria-hidden="true">🚗</span><input type="time" value="' + (r.tf || '') + '" data-k="tf" aria-label="' + dl + ', trajeto de"><input type="time" value="' + (r.tt || '') + '" data-k="tt" aria-label="' + dl + ', trajeto até">' +
        '<button type="button" class="rm" data-rm="trip" aria-label="Remover o trajeto do dia ' + dl + '">✕</button>' +
        '<input type="text" class="tg" maxlength="60" value="' + esc(r.tg || '') + '" data-k="tg" placeholder="Para onde? (ex.: hospital, tratamento)" aria-label="' + dl + ', destino do trajeto"></div>';
    }
    h += '<div class="nt">' + NOTES.map(function (t) { return '<button type="button" data-n="' + t + '" aria-pressed="' + (r.n === t) + '" aria-label="' + t + ' de ' + dl + '"' + (r.n === t ? ' class="on"' : '') + '>' + t + '</button>'; }).join('') +
      (np < 3 ? '<button type="button" class="add" data-add="pair" aria-label="Outra entrada e saída no dia ' + dl + '">+ Entrada</button>' : '') +
      (hasTrip(r) ? '' : '<button type="button" class="add" data-add="trip" aria-label="Adicionar um trajeto no dia ' + dl + '">+ Trajeto</button>') + '</div></div>';
    return h;
  }
  function renderDays() {
    var c = cur(), n = days(st.month), h = '';
    for (var d = 1; d <= n; d++) { if (!c[d]) c[d] = { a: '', b: '', n: '' }; h += dayHtml(d); }
    $('sh-days').innerHTML = h; summary(); renderPaper();
  }
  function redrawDay(d, focusSel) {
    var old = document.querySelector('.ts-day[data-d="' + d + '"]'), tmp = document.createElement('div'); tmp.innerHTML = dayHtml(d);
    old.parentNode.replaceChild(tmp.firstChild, old);
    if (focusSel) { var f = document.querySelector('.ts-day[data-d="' + d + '"] ' + focusSel); if (f) f.focus(); } // הפוקוס נשאר במקום אחרי בנייה מחדש
    summary(); renderPaper();
  }
  $('sh-days').addEventListener('change', function (e) {
    var row = e.target.closest('.ts-day'), k = e.target.dataset.k; if (!row || !k) return;
    var r = cur()[+row.dataset.d]; r[k] = e.target.type === 'text' ? e.target.value.trim() : e.target.value; if (dur(r)) r.n = '';
    var m = dur(r); row.querySelector('.h').innerHTML = '<span class="vh">Horas: </span>' + (m ? hm(m) : '–'); row.classList.toggle('work', !!m);
    row.querySelectorAll('.nt button[data-n]').forEach(function (b) { b.classList.toggle('on', b.dataset.n === r.n); b.setAttribute('aria-pressed', String(b.dataset.n === r.n)); });
    save(); summary(); renderPaper();
  });
  $('sh-days').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var row = b.closest('.ts-day'); if (!row) return;
    var d = +row.dataset.d, r = cur()[d];
    if (b.dataset.n) {
      var n = b.dataset.n;
      if (r.n === n) r.n = ''; else { r.n = n; ['a', 'b', 'a2', 'b2', 'a3', 'b3', 'tf', 'tt', 'tg'].forEach(function (k) { r[k] = ''; }); r.x = 0; r.trip = 0; }
      save(); redrawDay(d, '.nt button[data-n="' + n + '"]'); return;
    }
    if (b.dataset.add === 'pair') { var np = npairs(r) + 1; r.x = np; save(); redrawDay(d, 'input[data-k="a' + np + '"]'); used('pair'); return; }
    if (b.dataset.add === 'trip') { r.trip = 1; save(); redrawDay(d, 'input[data-k="tf"]'); used('trip'); return; }
    if (b.dataset.rm === 'pair') { var p = npairs(r); r['a' + p] = ''; r['b' + p] = ''; r.x = p - 1; save(); redrawDay(d, '.nt .add[data-add="pair"]'); return; }
    if (b.dataset.rm === 'trip') { r.tf = ''; r.tt = ''; r.tg = ''; r.trip = 0; save(); redrawDay(d, '.nt .add[data-add="trip"]'); return; }
  });
  function totals() { var c = cur(), t = 0, dd = 0, tr = 0; Object.keys(c).forEach(function (k) { var m = dur(c[k]); if (m) { t += m; dd++; } if (hasTrip(c[k])) tr++; }); return { m: t, d: dd, tr: tr }; }
  function summary() { var t = totals(); $('sh-sum').innerHTML = '<div><b>' + hm(t.m) + '</b><span>Horas neste mês</span></div><div><b>' + t.d + '</b><span>Dias trabalhados</span></div>' + (t.tr ? '<div><b>' + t.tr + '</b><span>Trajetos</span></div>' : ''); }

  // ---------- חתימות ----------
  var sig = {};
  ['sh-sig1', 'sh-sig2'].forEach(function (id) {
    var cv = $(id), g = cv.getContext('2d'), down = false, last = null;
    sig[id] = false;
    g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0b2a6b';
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
    cv.addEventListener('pointerdown', function (e) { down = true; last = pt(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} g.beginPath(); g.arc(last.x, last.y, 1.5, 0, 7); g.fillStyle = g.strokeStyle; g.fill(); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pt(e); g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke(); last = p; e.preventDefault(); });
    function up() { if (!down) return; down = false; if (!sig[id]) used('sign'); sig[id] = true; cv.classList.add('signed'); sigState(id, 'Assinado.'); renderPaper(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', up);
  });
  function sigState(id, t) { $(id + '-st').textContent = t; }
  document.querySelectorAll('[data-clear]').forEach(function (b) {
    b.addEventListener('click', function () { var cv = $(b.dataset.clear); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); sig[cv.id] = false; cv.classList.remove('signed'); sigState(cv.id, 'Assinatura apagada.'); renderPaper(); });
  });
  // חלופה לציור (WCAG 2.5.7): מקלידים את השם, והוא נכתב על משטח החתימה
  document.querySelectorAll('[data-type]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.type, cv = $(id), inp = $(id + '-t'), t = inp.value.trim();
      if (!t) { sigState(id, 'Primeiro digite o nome no campo.'); inp.focus(); return; }
      var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
      var fs = 78; g.font = 'italic ' + fs + 'px Arial'; while (g.measureText(t).width > cv.width - 50 && fs > 30) { fs -= 4; g.font = 'italic ' + fs + 'px Arial'; }
      g.fillStyle = '#0b2a6b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(t, cv.width / 2, cv.height / 2);
      g.strokeStyle = '#0b2a6b'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, cv.height / 2 + fs * 0.62); g.lineTo(cv.width - 40, cv.height / 2 + fs * 0.62); g.stroke(); g.lineWidth = 4;
      if (!sig[id]) used('sign_typed'); sig[id] = true; cv.classList.add('signed'); sigState(id, 'Assinado digitando: ' + t); renderPaper();
    });
  });
  function sigImg(id, who) { return sig[id] ? '<img alt="' + who + '" src="' + $(id).toDataURL('image/png') + '">' : '<div class="empty"></div>'; }

  // ---------- הדף ----------
  function today() { var d = new Date(); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function renderPaper() {
    var c = cur(), n = days(st.month), t = totals(), mo = +st.month.split('-')[1], k = K(), liva = st.kind === 'liva';
    var P = 1, T = liva; // כמה זוגות כניסה/יציאה ועמודת נסיעות. בטופס הליווי: תמיד 3 ונסיעות, כמו בטופס של החברה
    Object.keys(c).forEach(function (x) { P = Math.max(P, npairs(c[x])); if (hasTrip(c[x])) T = true; });
    if (liva) P = 3;
    var head = '<th scope="col">Data</th><th scope="col">Dia da semana</th>';
    for (var p = 1; p <= P; p++) head += P > 1 ? '<th scope="col">Entrada ' + ROM[p] + '</th><th scope="col">Saída ' + ROM[p] + '</th>' : '<th scope="col">De</th><th scope="col">Até</th>';
    head += '<th scope="col">Total de horas</th>' + (T ? '<th scope="col">Trajetos (de–até, destino)</th>' : '') + '<th scope="col">Observações</th>';
    var rows = '';
    for (var d = 1; d <= n; d++) {
      var r = c[d] || {}, w = wd(st.month, d), m = dur(r), pr = pairs(r), cells = '';
      for (var q = 0; q < P; q++) { var ok = span(pr[q][0], pr[q][1]); cells += '<td>' + (ok ? pr[q][0] : '') + '</td><td>' + (ok ? pr[q][1] : '') + '</td>'; }
      var trip = hasTrip(r) ? (r.tf || r.tt ? '<span dir="ltr">' + esc(r.tf || '') + '–' + esc(r.tt || '') + '</span> ' : '') + esc(r.tg || '') : '';
      rows += '<tr' + (w === 6 ? ' class="sat"' : '') + '><td>' + d + '</td><td>' + DN[w] + '</td>' + cells + '<td><b>' + (m ? hm(m) : '') + '</b></td>' + (T ? '<td class="nt">' + trip + '</td>' : '') + '<td class="nt">' + esc(r.n || '') + '</td></tr>';
    }
    var D = st.d, span0 = 2 + P * 2;
    function who(title, nm, id, addr, tel, idl) {
      return '<div class="pp"><h4>' + title + '</h4><div><b>Nome (nome + sobrenome):</b> ' + esc(nm) + '</div>' + (id ? '<div><b>' + idl + ':</b> ' + esc(id) + '</div>' : '') +
        '<div><b>Endereço:</b> ' + esc(addr) + '</div><div><b>Telefone:</b> <span dir="ltr">' + esc(tel) + '</span></div></div>';
    }
    var s1 = liva ? 'Confirmo que ' + (D.wrk ? esc(D.wrk) : 'Acompanhante') + ' trabalhou conforme detalhado acima' : 'Confirmo que o trabalhador trabalhou conforme detalhado acima';
    var s2 = 'Confirmo que realizei o trabalho conforme detalhado';
    $('sh-paper').className = 'ts-paper' + (P > 1 || T ? ' wide' : '');
    $('sh-paper').innerHTML = '<h3>' + k.title + (liva ? ': ' + esc(monthName(st.month)) : '') + '</h3>' + (liva ? '' : '<p class="mon">Mês do relatório: ' + esc(monthName(st.month)) + '</p>') + (D.to ? '<p class="sub">' + (liva ? 'Empresa / área: ' : 'Para: ') + esc(D.to) + '</p>' : '') +
      '<div class="info">' + who('Detalhes: ' + k.r1, D.emp, D.empId, D.empAddr, D.empTel, 'Número de identidade') + who('Detalhes: ' + k.r2, D.wrk, D.wrkId, D.wrkAddr, D.wrkTel, liva ? 'Nº do documento de identidade / passaporte' : 'Documento de identidade / passaporte') +
      '<div class="tot"><b>Dias trabalhados:</b> ' + t.d + ' &nbsp;·&nbsp; <b>Total de horas:</b> ' + hm(t.m) + ' (' + hdec(t.m) + ')' + (t.tr ? ' &nbsp;·&nbsp; <b>Trajetos:</b> ' + t.tr : '') + '</div></div>' +
      '<table><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody>' +
      '<tfoot><tr><td colspan="' + span0 + '">Total de horas neste mês · ' + t.d + ' dias trabalhados</td><td>' + hm(t.m) + '</td>' + (T ? '<td></td>' : '') + '<td></td></tr></tfoot></table>' +
      '<div class="sigs"><div><p class="sl">' + s1 + '</p>' + sigImg('sh-sig1', 'Assinatura de ' + k.r1) + '<div class="ln">Assinatura de ' + k.r1 + (D.emp ? ': ' + esc(D.emp) : '') + ' &nbsp; Data: ' + today() + '</div></div>' +
      '<div><p class="sl">' + s2 + '</p>' + sigImg('sh-sig2', 'Assinatura de ' + k.r2) + '<div class="ln">Assinatura de ' + k.r2 + (D.wrk ? ': ' + esc(D.wrk) : '') + ' &nbsp; Data: ' + today() + '</div></div></div>' +
      '<p class="ft">Criado com a ferramenta "Relatório mensal de horas do cuidador" · hakelim.com</p>';
    fitPaper(); pdfReset();
  }

  // ---------- תזכורת חודשית (בטופס הליווי: שולחים עד ה-25) ----------
  function remind() {
    var p = st.month.split('-'), y = +p[0], m = +p[1], dt = y + pad(m) + '23', nx = y + pad(m) + '24';
    $('sh-cal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Envie o relatório de horas do acompanhante (até o dia 25)') +
      '&dates=' + dt + '/' + nx + '&recur=' + encodeURIComponent('RRULE:FREQ=MONTHLY') + '&details=' + encodeURIComponent('Preencha, assine e envie:\n' + location.origin + location.pathname);
  }
  $('sh-cal').addEventListener('click', function () { used('calendar'); });

  // ---------- PDF ושליחה ----------
  var pdfFile = null, pdfUrl = '';
  function pdfReset() { pdfFile = null; if (pdfUrl) { URL.revokeObjectURL(pdfUrl); pdfUrl = ''; } $('sh-out').hidden = true; var b = $('sh-pdf'); b.disabled = false; b.textContent = '📄 Criar PDF'; }
  function fname() { return ((st.kind === 'liva' ? 'Relatório de horas do acompanhante - ' : 'Relatório de horas - ') + (st.d.wrk || 'Cuidador(a)') + ' - ' + monthName(st.month)).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim() + '.pdf'; }
  function mailText() { var t = totals(), k = K(); return 'Olá,\nSegue em anexo o relatório de horas' + (st.d.wrk ? ' de ' + st.d.wrk : '') + ' referente ao mês de ' + monthName(st.month) + ', assinado por ' + k.r1 + ' e ' + k.r2 + '.\nTotal de ' + hm(t.m) + ' horas em ' + t.d + ' dias trabalhados.\nPor favor, confirme o recebimento do relatório.\n\nAtenciosamente,\n' + (st.d.emp || ''); }
  function loadJs(src) { return new Promise(function (ok, no) { var x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x); }); }
  function makePdf() {
    var host = document.createElement('div'); host.className = 'ts-pdfhost'; host.setAttribute('aria-hidden', 'true');
    var pap = $('sh-paper').cloneNode(true); pap.removeAttribute('id'); pap.style.zoom = ''; host.appendChild(pap); document.body.appendChild(host);
    var libs = [window.htmlToImage ? 0 : loadJs('/assets/vendor/html-to-image/html-to-image-1.11.11.js'), window.jspdf ? 0 : loadJs('/assets/vendor/jspdf/jspdf-2.5.1.umd.min.js')];
    return Promise.all(libs).then(function () { return document.fonts ? document.fonts.ready : 0; }).then(function () {
      var W = 711, H = Math.ceil(pap.scrollHeight), r = Math.min(2, Math.sqrt(16e6 / (W * H)));
      return window.htmlToImage.toCanvas(pap, { width: W, height: H, pixelRatio: r, backgroundColor: '#ffffff', cacheBust: false }).then(function (cv) {
        var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
        var w = 188, h = H * 188 / W; if (h > 275) { w = w * 275 / h; h = 275; } // עמוד אחד תמיד
        doc.addImage(cv.toDataURL('image/jpeg', 0.85), 'JPEG', 11 + (188 - w) / 2, 11, w, h);
        return doc.output('blob');
      });
    }).then(function (b) { host.parentNode.removeChild(host); return b; }, function (e) { if (host.parentNode) host.parentNode.removeChild(host); throw e; });
  }
  $('sh-pdf').addEventListener('click', function () {
    var b = this; if (b.disabled) return;
    var miss = [], k = K();
    if (!st.d.emp) miss.push('Nome de ' + k.r1); if (!st.d.wrk) miss.push('Nome de ' + k.r2);
    if (!st.d.empAddr || !st.d.empTel) miss.push('Endereço e telefone de ' + k.r1); if (!st.d.wrkAddr || !st.d.wrkTel) miss.push('Endereço e telefone de ' + k.r2);
    if (st.kind === 'liva' && !st.d.wrkId) miss.push('Documento de identidade / passaporte do acompanhante (obrigatório no formulário do acompanhante)');
    if (!totals().m) miss.push('Horas');
    if (!sig['sh-sig1'] || !sig['sh-sig2']) miss.push('Ambas as assinaturas');
    if (st.demo) miss.unshift('O exemplo ainda está aqui: digite seus próprios nomes');
    if (miss.length && !confirm('Faltando: ' + miss.join(', ') + '.\nCriar o PDF mesmo assim?')) return;
    b.disabled = true; b.textContent = 'Preparando o PDF…';
    makePdf().then(function (blob) {
      var name = fname(); pdfFile = new File([blob], name, { type: 'application/pdf' }); pdfUrl = URL.createObjectURL(blob);
      var dl = $('sh-dl'); dl.href = pdfUrl; dl.setAttribute('download', name); dl.hidden = false;
      var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [pdfFile] })); } catch (e) {}
      $('sh-share').hidden = !can;
      var ml = $('sh-mailto'); ml.href = 'mailto:' + encodeURIComponent(st.d.mail || '') + '?subject=' + encodeURIComponent(name.replace(/\.pdf$/, '')) + '&body=' + encodeURIComponent(mailText()); ml.hidden = false;
      $('sh-msg').textContent = '✓ O PDF está pronto (' + Math.max(1, Math.round(blob.size / 1024)) + ' KB). ' + (can ? 'Toque em "Enviar" e escolha e-mail ou WhatsApp – o arquivo já está anexado.' : 'Baixe o arquivo, depois abra um e-mail com o texto e anexe-o (📎).') + ' Guarde uma cópia para você.';
      $('sh-out').hidden = false; b.textContent = '✓ O PDF está pronto';
      used('pdf', { kb: Math.round(blob.size / 1024), hours: hdec(totals().m) });
    }).catch(function () {
      b.disabled = false; b.textContent = '📄 Criar PDF';
      $('sh-msg').textContent = 'Não foi possível criar um PDF neste navegador. Você pode tocar em "Imprimir" e escolher "Salvar como PDF".';
      $('sh-share').hidden = true; $('sh-dl').hidden = true; $('sh-mailto').hidden = true; $('sh-out').hidden = false;
    });
  });
  $('sh-share').addEventListener('click', function () {
    if (!pdfFile) return; used('share');
    navigator.share({ files: [pdfFile], title: pdfFile.name.replace(/\.pdf$/, ''), text: mailText() }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      navigator.share({ files: [pdfFile] }).catch(function () {}); // יש אפליקציות שלא מקבלות טקסט יחד עם קובץ
    });
  });
  $('sh-dl').addEventListener('click', function () { used('download'); });
  $('sh-mailto').addEventListener('click', function () { used('mailto'); });
  $('sh-print').addEventListener('click', function () { used('print'); window.print(); });

  // בטלפון הדף (ברוחב A4) מוקטן כדי שייראה כולו
  function fitPaper() { var p = $('sh-paper'), w = p.parentNode.clientWidth - 4; p.style.zoom = w > 0 && w < 711 ? (w / 711).toFixed(3) : ''; }
  window.addEventListener('resize', fitPaper);
  // גודל הטקסט (בקשת יובל וגנר, 15.11.2026): רגיל / גדול (ברירת מחדל) / גדול מאוד, נשמר בטלפון
  var SZ = KEY + '-size';
  function setSize(n, track) {
    document.documentElement.setAttribute('data-ts-size', n);
    document.querySelectorAll('.ts-size [data-size]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-size') === n ? 'true' : 'false'); });
    try { localStorage.setItem(SZ, n); } catch (e) {}
    fitPaper();
    if (track) used('size-' + n);
  }
  document.querySelectorAll('.ts-size [data-size]').forEach(function (b) { b.addEventListener('click', function () { setSize(b.getAttribute('data-size'), true); }); });
  try { var s0 = localStorage.getItem(SZ); if (s0 === '1' || s0 === '3') setSize(s0, false); } catch (e) {}
  fillFields(); showDemo(); roles(); names(); renderWeek(); renderDays(); remind();
})();
