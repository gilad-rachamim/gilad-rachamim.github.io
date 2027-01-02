// SPDX-License-Identifier: GPL-3.0-or-later
/* מחשבון אזכרה ויארצייט (/kodesh/yahrzeit/): רשימה אישית של יקירים, תאריך הפטירה העברי (או לועזי + אחרי השקיעה),
   ומתי חל יום השנה בחמש השנים הבאות. החישוב: @hebcal/core (getYahrzeit) בדפדפן. הכול נשמר בטלפון (localStorage).
   באפליקציית אנדרואיד (window.HakelimApp.setEvents) נשלחת רשימת התאריכים להתראות: שבוע לפני, ערב לפני, וביום עצמו.
   לא מכריעים מנהג: באדר, בל׳ בחודש ובשנה הראשונה מוצגת הערה "שואלים את הרב". */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('yz-form');
  if (!form) return;
  var KEY = 'kodesh-yahrzeit', TOOL = 'yahrzeit', YEARS = 5;
  var WD = ['Domingo', 'Segunda-feira', 'Terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'Shabat'];
  // סדר החודשים בתפריט: מתשרי. הערך: מספר החודש ב-hebcal; "A" = אדר של שנה רגילה.
  var MONTHS = [[7, 'Tishrei'], [8, 'Cheshvan'], [9, 'Kislev'], [10, 'Tevet'], [11, 'Shevat'], ['A', 'Adar (ano comum)'], [12, 'Adar I'], [13, 'Adar II'], [1, 'Nisan'], [2, 'Iyar'], [3, 'Sivan'], [4, 'Tamuz'], [5, 'Av'], [6, 'Elul']];
  var MN = { 1: 'Nisan', 2: 'Iyar', 3: 'Sivan', 4: 'Tamuz', 5: 'Av', 6: 'Elul', 7: 'Tishrei', 8: 'Cheshvan', 9: 'Kislev', 10: 'Tevet', 11: 'Shevat', 12: 'Adar I', 13: 'Adar II' };
  var MINHAG = { ma: 'Costume marroquino', ash: 'Costume ashkenazi' };
  var st = { items: [], rem: { on: true, h: 9, m: 0, week: true, eve: true, day: true } };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) { st.items = sv.items; if (sv.rem) st.rem = sv.rem; if (sv.mh) st.mh = sv.mh; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { try { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dmy(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }

  function start(H) {
    var HD = H.HDate, today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var hyNow = new HD(today).getFullYear();
    function gem(n) { return H.gematriya(n); }
    function monthName(m, y) { return (m === 12 && !HD.isLeapYear(y)) ? 'Adar' : MN[m]; }
    function hlabel(hd) { return gem(hd.getDate()) + ' em ' + monthName(hd.getMonth(), hd.getFullYear()) + ' ' + gem(hd.getFullYear() % 1000); }

    // ---------- טופס ----------
    var selD = $('yz-d'), selM = $('yz-m'), i;
    for (i = 1; i <= 30; i++) selD.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + gem(i) + '</option>');
    MONTHS.forEach(function (m) { selM.insertAdjacentHTML('beforeend', '<option value="' + m[0] + '">' + m[1] + '</option>'); });
    var nowHd = new HD(today); selD.value = nowHd.getDate();

    var selMh = $('yz-mh'), editId = null, submitBtn = form.querySelector('[type="submit"]'), cancelBtn = $('yz-cancel');
    selMh.value = st.mh || '';
    selMh.addEventListener('change', function () { st.mh = selMh.value; save(); });
    function clearForm() {
      editId = null; submitBtn.textContent = 'Adicionar à lista'; cancelBtn.hidden = true;
      $('yz-name').value = ''; $('yz-rel').value = ''; $('yz-greg').value = ''; $('yz-night').checked = false; $('yz-y').value = '';
    }
    function edit(r) {
      editId = r.id; $('yz-name').value = r.name; $('yz-rel').value = r.rel || '';
      selD.value = r.d; selM.value = r.ap ? 'A' : String(r.m); $('yz-y').value = r.y ? gem(r.y % 1000) : ''; selMh.value = r.mh || '';
      submitBtn.textContent = 'Salvar alteração'; cancelBtn.hidden = false;
      $('yz-msg').textContent = 'Editando ' + r.name + '. Faça suas alterações e toque em "Salvar alteração".';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    cancelBtn.addEventListener('click', function () { clearForm(); $('yz-msg').textContent = ''; });

    function parseYear(s) {
      s = String(s || '').trim(); if (!s) return 0;
      if (/^\d{4}$/.test(s)) return +s;
      try { var n = H.gematriyaStrToNum(s.replace(/^ה['׳]?(?=.{2,})/, '')); if (n > 0 && n < 1000) n += 5000; return n > 5000 && n < 6000 ? n : -1; } catch (e) { return -1; }
    }
    $('yz-conv').addEventListener('click', function () {
      var v = $('yz-greg').value, msg = $('yz-msg');
      if (!v) { msg.textContent = 'Primeiro escolha uma data gregoriana.'; return; }
      var p = v.split('-'), hd = new HD(new Date(+p[0], +p[1] - 1, +p[2]));
      if ($('yz-night').checked) hd = hd.next();
      selD.value = hd.getDate();
      var m = hd.getMonth(); selM.value = (m === 12 && !HD.isLeapYear(hd.getFullYear())) ? 'A' : String(m);
      $('yz-y').value = gem(hd.getFullYear() % 1000);
      msg.textContent = 'Data hebraica: ' + hlabel(hd) + '. Agora toque em "Adicionar à lista".';
      used('convert');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('yz-name').value.trim(), msg = $('yz-msg');
      if (!name) { msg.textContent = 'Digite o nome do falecido.'; $('yz-name').focus(); return; }
      var y = parseYear($('yz-y').value);
      if (y < 0) { msg.textContent = 'Não consegui ler o ano. Digite, por exemplo, 5775, ou deixe em branco.'; return; }
      var mv = selM.value, m = mv === 'A' ? 12 : +mv, d = +selD.value;
      if (y) {
        var leap = HD.isLeapYear(y);
        if (mv === 'A' && leap) { msg.textContent = 'O ano ' + gem(y % 1000) + ' foi um ano bissexto. Escolha Adar I ou Adar II.'; return; }
        if (m === 13 && !leap) { msg.textContent = 'No ano ' + gem(y % 1000) + ' houve apenas um Adar. Escolha "Adar (ano comum)".'; return; }
        if (m === 12 && mv !== 'A' && !leap) { msg.textContent = 'No ano ' + gem(y % 1000) + ' houve apenas um Adar. Escolha "Adar (ano comum)".'; return; }
        if (d > HD.daysInMonth(m, y)) { msg.textContent = 'No ano ' + gem(y % 1000) + ', este mês teve apenas 29 dias.'; return; }
      }
      var rec = { id: editId || 'y' + Date.now(), name: name.slice(0, 80), rel: $('yz-rel').value.trim().slice(0, 40), d: d, m: m, ap: mv === 'A', y: y, mh: selMh.value };
      var at = -1;
      st.items.forEach(function (r, k) { if (r.id === editId) at = k; });
      if (at >= 0) st.items[at] = rec; else st.items.push(rec);
      msg.textContent = at >= 0 ? 'A alteração foi salva.' : 'Adicionado à lista.';
      save(); clearForm(); draw(); used(at >= 0 ? 'edit' : 'add');
    });

    // ---------- חישוב ----------
    // יום השנה בשנה עברית hy. מחזיר { hd, g, note } או null.
    function occ(r, hy) {
      var note = '', hd = null;
      if (r.y) {
        if (hy <= r.y) return null;
        try { var g0 = H.HebrewCalendar.getYahrzeit(hy, new HD(r.d, r.m, r.y)); if (g0) hd = new HD(g0); } catch (e) {}
        if (!hd) return null;
        if (hd.getDate() !== r.d) note = 'Este ano a data muda conforme as regras do calendário';
      } else {
        var m = r.m, leap = HD.isLeapYear(hy);
        if (m === 12 || m === 13) m = leap ? (r.ap ? (r.mh === 'ash' ? 12 : 13) : r.m) : 12;
        var dim = HD.daysInMonth(m, hy), d = r.d;
        if (d > dim) { d = dim; note = 'Este ano este mês não tem 30º dia'; }
        hd = new HD(d, m, hy);
      }
      if (r.ap && r.mh && HD.isLeapYear(hy)) hd = new HD(r.d, r.mh === 'ash' ? 12 : 13, hy);
      if ((r.m === 12 || r.m === 13) && !r.mh && (HD.isLeapYear(hy) || !r.ap)) note = (note ? note + '; ' : '') + 'Os costumes diferem quanto ao Adar em um ano bissexto';
      if (r.y && hy === r.y + 1) note = (note ? note + '; ' : '') + 'Este é o primeiro ano, que tem costumes especiais';
      return { hd: hd, g: hd.greg(), note: note ? note + ' – pergunte a um rabino' : '' };
    }
    function upcoming(r) {
      var out = [];
      for (var hy = hyNow; out.length < YEARS && hy < hyNow + YEARS + 2; hy++) {
        var o = occ(r, hy);
        if (o && o.g >= today) out.push(o);
      }
      return out;
    }
    function daysLeft(g) { return Math.round((g - today) / 864e5); }
    function leftTxt(n) { return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : n === 2 ? 'Em 2 dias' : 'Em ' + n + ' dias'; }
    function when(g) { return 'Dia ' + WD[g.getDay()] + ', ' + dmy(g); }
    function deathLabel(r) { return gem(r.d) + ' em ' + (r.ap ? 'Adar' : MN[r.m]) + (r.y ? ' ' + gem(r.y % 1000) : ''); }
    function shabbatBefore(g) { var k = g.getDay() === 6 ? 7 : g.getDay() + 1; return addDays(g, -k); }
    function waText(r, o) {
      return 'Lembrete para a família: em ' + when(o.g) + ' (' + hlabel(o.hd) + ') é o azcará de ' + r.name + ' z"l.\n' +
        'O dia hebraico começa na véspera à noite, e é quando se acende a vela de memória.\n' +
        'Calculadora de azcará e ordem do serviço memorial: https://hakelim.com/kodesh/yahrzeit/?utm_source=share';
    }

    // ---------- מה עושים, לפי מנהג ----------
    function eleven(r) {
      if (r.mh !== 'ma' || !r.y) return '';
      var e = new HD(r.d, r.m, r.y).add(11, 'month'), g = e.greg();
      if (g < today) return '';
      return '<p><span class="lbl">Lembrança deste ano (11 meses):</span> ' + esc(hlabel(e)) + ' – ' + esc(when(g)) + '</p>';
    }
    function guide(r, o) {
      var day = o.g.getDay(), li = [];
      if (r.mh === 'ma') {
        li.push(day === 6 || day === 0 ? 'A refeição e o estudo: na noite de quinta-feira (não é costume fazer a lembrança no sábado à noite, após o término do Shabat).' : 'A refeição e o estudo: na véspera do dia da lembrança, à noite.');
        li.push(day === 6 ? 'Visita ao túmulo: pode ser antecipada para sexta-feira.' : 'Visita ao túmulo: na manhã do dia da lembrança. As pessoas visitam mesmo no mês de Nissan e em Chol Hamoed.');
        li.push(day === 6 ? 'Jejum pelos pais: quando o dia da lembrança cai em Shabat, não se jejua naquele ano.' : 'Jejum pelos pais: no Marrocos, na maioria dos lugares havia o cuidado de jejuar no dia do falecimento.');
        li.push('No primeiro ano, a lembrança anual é feita ao final de 11 meses, e novamente no próprio dia do falecimento. Quando não há costume familiar, siga o dia do falecimento, não o dia do sepultamento.');
        li.push('Faleceu em Adar de um ano comum: em ano bissexto, a lembrança é em Adar II. Faleceu em ano bissexto: no mês do falecimento.');
      } else if (r.mh === 'ash') {
        li.push('Kadish: em Arvit, Shacharit e Minchá do dia do azcará.');
        li.push('No Shabat anterior: é costume ser chamado para a Torá, e muitos leem a haftará. Recita-se El Malei Rachamim.');
        li.push('Vela de memória: queima desde a véspera à noite até o fim do dia.');
        li.push(day === 6 ? 'Visita ao túmulo: não em Shabat; vá mais cedo ou mais tarde, conforme o costume da família.' : 'Visita ao túmulo e estudo de Mishnayot: no dia do azcará.');
        li.push('Faleceu em Adar de um ano comum: em ano bissexto, segundo o Rema, é em Adar I, e alguns também marcam em Adar II.');
        li.push('No primeiro ano, quando o sepultamento foi adiado, alguns seguem o dia do sepultamento. Pergunte a um rabino.');
      } else return '';
      return '<details><summary>O que fazer – ' + MINHAG[r.mh] + '</summary><ul class="yz-more">' + li.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="kh-hint">Compilado por Gilad Rachamim. Para uma dúvida prática, pergunte a um rabino.</p></details>';
    }

    // ---------- תצוגה ----------
    var list = $('yz-list');
    function draw() {
      var rows = st.items.map(function (r) { return { r: r, up: upcoming(r) }; }).filter(function (x) { return x.up.length; });
      rows.sort(function (a, b) { return a.up[0].g - b.up[0].g; });
      $('yz-empty').hidden = st.items.length > 0;
      list.innerHTML = rows.map(function (x) {
        var r = x.r, o = x.up[0], n = daysLeft(o.g), sb = shabbatBefore(o.g);
        var more = x.up.slice(1).map(function (u) { return '<li>' + esc(hlabel(u.hd)) + ' – ' + esc(when(u.g)) + (u.note ? ' <span class="warn">(' + esc(u.note) + ')</span>' : '') + '</li>'; }).join('');
        return '<div class="kh-item' + (n <= 7 ? ' soon' : '') + '" data-id="' + r.id + '">' +
          '<div class="top"><b>' + esc(r.name) + ' z"l</b><span>' + esc([r.rel, MINHAG[r.mh]].filter(Boolean).join(' · ')) + '</span></div>' +
          '<p><span class="lbl">Falecido:</span> ' + esc(deathLabel(r)) + '</p>' +
          '<p><span class="lbl">Próximo azcará:</span> ' + esc(hlabel(o.hd)) + ' – ' + esc(when(o.g)) + ' (' + leftTxt(n) + ')</p>' +
          eleven(r) +
          '<p><span class="lbl">Vela de memória:</span> ' + (o.g.getDay() === 0 ? 'Acenda no sábado à noite, ' + esc(dmy(addDays(o.g, -1))) : o.g.getDay() === 6 ? 'Acenda na sexta-feira, antes de acender as velas de Shabat, ' + esc(dmy(addDays(o.g, -1))) : 'Acenda na véspera, à noite, ' + esc(when(addDays(o.g, -1)))) + '</p>' +
          '<p><span class="lbl">O Shabat anterior:</span> ' + esc(dmy(sb)) + '</p>' +
          (o.note ? '<p class="warn">' + esc(o.note) + '</p>' : '') +
          guide(r, o) +
          (more ? '<details><summary>Próximos anos</summary><ul class="yz-more">' + more + '</ul></details>' : '') +
          '<div class="acts"><a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(waText(r, o)) + '" data-act="wa"><svg class="ic"><use href="#wa"/></svg> Lembrar a família</a>' +
          '<a class="btn btn-line btn-sm" href="/kodesh/tehillim/shem/">Salmos pelas letras do nome</a>' +
          '<button class="btn btn-line btn-sm" type="button" data-act="edit">Editar</button>' +
          '<button class="btn btn-line btn-sm" type="button" data-act="del">Excluir</button></div></div>';
      }).join('');
      pushToApp();
    }
    list.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-act]'); if (!b) return;
      var id = b.closest('.kh-item').getAttribute('data-id');
      if (b.getAttribute('data-act') === 'wa') { used('whatsapp'); return; }
      if (b.getAttribute('data-act') === 'edit') { st.items.forEach(function (r) { if (r.id === id) edit(r); }); return; }
      if (b.getAttribute('data-act') === 'del') {
        // לא window.confirm: באפליקציה החלון לא נפתח והמחיקה לא קרתה. לחיצה שנייה מאשרת.
        if (!b.getAttribute('data-sure')) {
          b.setAttribute('data-sure', '1'); b.textContent = 'Toque de novo para excluir';
          setTimeout(function () { b.removeAttribute('data-sure'); b.textContent = 'Excluir'; }, 5000);
          return;
        }
        st.items = st.items.filter(function (r) { return r.id !== id; }); if (editId === id) clearForm(); save(); draw(); used('delete');
      }
    });

    // ---------- חישוב מהיר בלי לשמור (גם למי שרק רוצה תשובה) ----------
    $('yz-quick').addEventListener('click', function () {
      var y = parseYear($('yz-y').value), mv = selM.value, out = $('yz-quick-out');
      var r = { d: +selD.value, m: mv === 'A' ? 12 : +mv, ap: mv === 'A', y: y > 0 ? y : 0, mh: selMh.value };
      var up = upcoming(r);
      out.innerHTML = up.length ? '<ul class="yz-more">' + up.map(function (u) { return '<li><b>' + esc(hlabel(u.hd)) + '</b> – ' + esc(when(u.g)) + (u.note ? ' <span class="warn">(' + esc(u.note) + ')</span>' : '') + '</li>'; }).join('') + '</ul>' : '<p>Data não encontrada. Verifique o ano.</p>';
      used('quick');
    });

    // ---------- התראות (באפליקציה בלבד) ----------
    var remBox = $('yz-rem'), A = window.HakelimApp;
    function events() {
      var ev = [];
      st.items.forEach(function (r) {
        if (r.mh === 'ma' && r.y && st.rem.week) {
          var e = new HD(r.d, r.m, r.y).add(11, 'month'), eg = addDays(e.greg(), -7);
          if (eg >= today) ev.push({ date: iso(eg), title: 'Em uma semana: a lembrança do primeiro ano de ' + r.name, text: hlabel(e) + ', ao final de 11 meses.' });
        }
        upcoming(r).forEach(function (o) {
          var lbl = hlabel(o.hd), w = when(o.g);
          if (st.rem.week) ev.push({ date: iso(addDays(o.g, -7)), title: 'Em uma semana: o azcará de ' + r.name, text: lbl + ', ' + w + '. Hora de organizar um minyan e a visita ao túmulo.' });
          if (st.rem.eve) ev.push({ date: iso(addDays(o.g, -1)), title: 'Acenda uma vela de memória esta noite', text: 'Amanhã, ' + lbl + ', é o azcará de ' + r.name + ' de bendita memória.' });
          if (st.rem.day) ev.push({ date: iso(o.g), title: 'Hoje é o azcará de ' + r.name, text: lbl + '. Kadish, estudo de Torá para a elevação da alma, e visita ao túmulo.' });
        });
      });
      return ev;
    }
    function pushToApp() {
      if (!A || !A.setEvents) return;
      try { A.setEvents(JSON.stringify(events())); A.setReminder(!!st.rem.on && st.items.length > 0, st.rem.h, st.rem.m); } catch (e) {}
    }
    if (remBox && A && A.setEvents) {
      remBox.hidden = false;
      var on = $('yz-rem-on'), tm = $('yz-rem-time');
      on.checked = !!st.rem.on; tm.value = pad(st.rem.h) + ':' + pad(st.rem.m);
      ['week', 'eve', 'day'].forEach(function (k) {
        var c = $('yz-rem-' + k); c.checked = !!st.rem[k];
        c.addEventListener('change', function () { st.rem[k] = c.checked; save(); pushToApp(); });
      });
      var apply = function () {
        var p = (tm.value || '09:00').split(':');
        st.rem.on = on.checked; st.rem.h = +p[0] || 0; st.rem.m = +p[1] || 0; save(); pushToApp();
        used(on.checked ? 'reminder_on' : 'reminder_off');
      };
      on.addEventListener('change', apply); tm.addEventListener('change', apply);
    }
    draw();
    if (location.hash === '#reshima') $('reshima').scrollIntoView();
  }
  if (window.hebcal) start(window.hebcal);
  else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', function () { start(window.hebcal); }); }
})();
