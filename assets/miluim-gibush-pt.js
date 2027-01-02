// הכנה לגיבוש – תוכנית יומית עד הגיבוש, מתוך "40 הודעות ל-40 יום" שבספר "המסע לסופר-על – מהדורת הגיבוש".
// התוכנית נשמרת בטלפון (localStorage). 40 יום ומעלה עד הגיבוש = כל 40 הימים, כשיום 40 הוא הערב שלפני.
// פחות מ-40 יום = המסלול מתכווץ לפי סדר חשיבות (GIBUSH.priority): ההתחלה, הערב שלפני וה"למה" נשארים,
// ימי מנוחה וימי ספירת הווים יוצאים ראשונים. 7 הימים הראשונים בחינם; השאר, הספר וההקלטה – לשותפים
// (קוד שותף אישי של כל הכלים, נבדק בשרת kelim-gibush).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('gb-form'), G = window.GIBUSH;
  if (!form || !G) return;
  var KEY = 'kelim-gibush', DAYS_KEY = 'kelim-gibush-days', FREE = 7, DAY = 86400000;
  var API = window.GIBUSH_API || 'https://kelim-gibush.gilad4049.workers.dev'; // GIBUSH_API = לבדיקה מקומית
  var st = null, full = null, used = {};
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  try { st = JSON.parse(get(KEY) || 'null'); } catch (e) {}
  try { full = JSON.parse(get(DAYS_KEY) || 'null'); } catch (e) {}
  function save() { set(KEY, JSON.stringify(st)); }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function track(how, extra) { if (used[how] && how !== 'done') return; used[how] = 1; if (window.toolUsed) window.toolUsed('miluim_gibush', Object.assign({ how: how }, extra || {})); }

  // ---------- תאריכים (בלי שעות: מספר ימים מ-1970 לפי השעון המקומי) ----------
  function dnum(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function today() { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
  function iso(n) { return new Date(n * DAY).toISOString().slice(0, 10); }
  function heb(n) { var d = new Date(n * DAY); return d.getUTCDate() + '.' + (d.getUTCMonth() + 1); }
  var WD = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'Shabat'];
  function wday(n) { return WD[new Date(n * DAY).getUTCDay()]; }

  // ---------- המסלול ----------
  function plan(n) { return G.priority.slice(0, Math.max(1, Math.min(40, n))).sort(function (a, b) { return a - b; }); }
  function partner() { return get('kelim-partner') || get('chaye-code'); }
  function unlocked() { return !!(full && full.length === 40 && partner()); }
  function dayData(bn) {
    if (unlocked()) return full[bn - 1];
    return G.days[bn - 1];
  }
  function fill(s, left) { return String(s || '').replace('{left}', left); }

  // ---------- טופס ----------
  var gIn = $('gb-date'), hIn = $('gb-habit');
  gIn.min = iso(today() + 1);
  if (st) { gIn.value = iso(st.g); hIn.value = st.habit || ''; }
  else { gIn.value = iso(today() + 40); }  // דוגמה מלאה בכניסה הראשונה
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('gb-msg');
    if (!gIn.value) { msg.textContent = 'Escolha a data do guibush.'; gIn.focus(); return; }
    var g = dnum(gIn.value), t = today(), left = g - t;
    if (left < 1) { msg.textContent = 'A data já passou ou é hoje. Boa sorte! ❤'; return; }
    var n = Math.min(40, left), start = g - n;
    var keep = st && st.g === g;
    st = { g: g, start: start, n: n, habit: hIn.value.trim(), done: keep ? st.done : {}, ans: keep ? st.ans : {}, made: t };
    save(); msg.textContent = '';
    track('add', { days: n });
    draw(true);
  });
  hIn.addEventListener('change', function () { if (st) { st.habit = hIn.value.trim(); save(); draw(); } });

  var view = null; // יום במסלול שמוצג (1..n)
  function draw(scroll) {
    var box = $('gb-out');
    if (!st) { box.hidden = true; demo(); return; }
    box.hidden = false; $('gb-demo').hidden = true;
    var t = today(), days = plan(st.n), i = t - st.start + 1; // היום הנוכחי במסלול
    var cur = Math.max(1, Math.min(st.n, i));
    if (!view) view = cur;
    var doneN = days.filter(function (b) { return st.done[b]; }).length;
    var left = st.g - t;
    $('gb-left').textContent = left > 0 ? left : 0;
    $('gb-left-l').textContent = left === 1 ? 'O guibush é amanhã' : left > 0 ? 'dias para o guibush' : 'O guibush é hoje';
    $('gb-donen').textContent = doneN + '/' + st.n;
    $('gb-bar').style.width = Math.round(100 * doneN / st.n) + '%';
    $('gb-habit-show').innerHTML = st.habit ? 'Meu hábito: <b>' + esc(st.habit) + '</b>' : 'Você ainda não escreveu o hábito escolhido. No dia 1 se escolhe apenas um.';
    var head = '';
    if (i < 1) head = 'O percurso começa ' + wday(st.start) + ', ' + heb(st.start) + '. Enquanto isso, você pode ler o dia 1 e o guia abaixo.';
    else if (i > st.n) head = left > 0 ? '' : 'Hoje é o guibush. Você deu tudo na preparação. Agora, só a próxima missão. Boa sorte ❤';
    else if (st.n < 40) head = 'Faltavam menos de 40 dias, então o percurso foi reduzido para ' + st.n + ' dias: os dias importantes foram mantidos, e foram retirados os dias de balanço e de descanso.';
    $('gb-head').textContent = head; $('gb-head').hidden = !head;
    card(days, Math.max(1, Math.min(st.n, view)), i);
    // רשימת הימים
    $('gb-grid').innerHTML = days.map(function (b, k) {
      var d = k + 1, lock = d > FREE && !unlocked(), date = st.start + d - 1;
      var cls = (st.done[b] ? ' ok' : '') + (d === i ? ' now' : '') + (d === view ? ' sel' : '') + (lock ? ' lock' : '') + (G.days[b - 1].r ? ' rest' : '');
      return '<button type="button" class="gb-d' + cls + '" data-d="' + d + '" aria-label="Dia ' + d + ' – ' + esc(G.days[b - 1].t) + (st.done[b] ? ', feito' : '') + (lock ? ', para os sócios' : '') + '">' +
        '<b>' + d + '</b><small>' + heb(date) + '</small>' + (st.done[b] ? '<i aria-hidden="true">✓</i>' : lock ? '<i aria-hidden="true">🔒</i>' : '') + '</button>';
    }).join('');
    printBoard(days);
    $('gb-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(
      'Estou me preparando para o guibush de ' + heb(st.g) + '. Tenho um plano diário: uma missão, uma frase e uma pergunta para cada dia até o guibush.' + (st.habit ? ' O hábito que escolhi: ' + st.habit + '.' : '') + ' Já tenho feitos ' + doneN + ' dias de ' + st.n + '.\n' + location.origin + location.pathname);
    partnerUi();
    if (scroll) $('gb-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function card(days, d, i) {
    var b = days[d - 1], x = dayData(b), lock = d > FREE && !unlocked(), date = st.start + d - 1;
    var left = st.g - date - 1; // כמה ימים נשארים אחרי היום הזה עד הערב שלפני (כמו בספר: ביום 8 "עוד 32")
    var c = $('gb-card');
    var label = d === i ? 'Hoje' : d === i + 1 ? 'Amanhã' : d < i ? 'Dia passado' : wday(date) + ' ' + heb(date);
    var top = '<p class="gb-k">Dia ' + d + ' de ' + st.n + ' · ' + label + (st.n < 40 ? ' <span>(dia ' + b + ' do livro)</span>' : '') + '</p><h3>' + esc(x.t) + '</h3>';
    if (lock || !x.k) {
      c.innerHTML = top + '<div class="gb-lockbox"><p>🔒 Este dia está reservado para os sócios do projeto. Os primeiros 7 dias são grátis para todos.</p><a class="btn btn-gold btn-sm" href="#gb-partner">Continuar todo o percurso – sócios por 18 ₪</a></div>' + nav(d);
      return;
    }
    var ans = st.ans[b] || '', done = !!st.done[b];
    c.innerHTML = top + (x.r ? '<p class="gb-rest">Dia de descanso</p>' : '') +
      '<blockquote>' + esc(x.q) + '</blockquote>' +
      '<p class="gb-task"><b>A missão de hoje:</b> ' + esc(fill(x.k, left)) + '</p>' +
      '<label class="gb-q" for="gb-ans">Pergunta do dia: <b>' + esc(x.a) + '</b></label>' +
      '<textarea id="gb-ans" rows="2" maxlength="400" placeholder="Minha resposta (fica salva só no celular)">' + esc(ans) + '</textarea>' +
      (b === 40 ? '<div class="gb-erev" id="gb-erev-slot"></div>' : '') +
      '<button class="btn ' + (done ? 'btn-line' : 'btn-gold') + ' btn-block" type="button" id="gb-done" aria-pressed="' + done + '">' + (done ? '✓ Feito (toque para desfazer)' : 'Feito ✓') + '</button>' + nav(d);
    $('gb-ans').addEventListener('input', function () { st.ans[b] = this.value; save(); });
    $('gb-done').addEventListener('click', function () {
      if (st.done[b]) delete st.done[b]; else { st.done[b] = 1; track('done', { day: d }); }
      save(); draw();
    });
    if (b === 40) erevSlot();
  }
  function nav(d) {
    return '<div class="gb-nav"><button type="button" class="btn btn-line btn-sm" data-go="' + (d - 1) + '"' + (d <= 1 ? ' disabled' : '') + '>← Dia anterior</button>' +
      '<button type="button" class="btn btn-line btn-sm" data-go="' + (d + 1) + '"' + (d >= st.n ? ' disabled' : '') + '>Próximo dia →</button></div>';
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go],[data-d]');
    if (!g || !st) return;
    view = +(g.getAttribute('data-go') || g.getAttribute('data-d'));
    draw(); if (g.hasAttribute('data-d')) $('gb-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // דוגמה לפני שבונים תוכנית: יום 1 מהספר
  function demo() {
    var x = G.days[0];
    $('gb-demo').hidden = false;
    $('gb-demo').innerHTML = '<p class="gb-k">Assim é um dia do plano · dia 1</p><h3>' + esc(x.t) + '</h3><blockquote>' + esc(x.q) + '</blockquote><p class="gb-task"><b>A missão de hoje:</b> ' + esc(x.k) + '</p><p class="gb-q">Pergunta do dia: <b>' + esc(x.a) + '</b></p>';
  }

  // ---------- לוח להדפסה (כמו לוח 40 הימים שבסוף הספר) ----------
  function printBoard(days) {
    $('gb-print').innerHTML = '<h2>Minha tabela de preparação para o guibush</h2><p>' + (st.habit ? 'Meu hábito: <b>' + esc(st.habit) + '</b> · ' : '') + 'Guibush: ' + heb(st.g) + '</p><ol>' +
      days.map(function (b, k) { return '<li><span class="bx">' + (st.done[b] ? '✓' : '') + '</span><b>' + (k + 1) + '</b> ' + heb(st.start + k) + ' · ' + esc(G.days[b - 1].t) + '</li>'; }).join('') + '</ol><p class="ft">Preparação para o guibush · hakelim.com · segundo «HaMasa LeSuper-Al – edição guibush»</p>';
  }
  $('gb-printbtn').addEventListener('click', function () { track('print'); window.print(); });

  // ---------- תזכורת יומית ביומן (קובץ ics) ----------
  $('gb-ics').addEventListener('click', function () {
    if (!st) return;
    var s = st.start, stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', url = location.origin + location.pathname;
    var d8 = function (n) { return iso(n).replace(/-/g, ''); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//gibush//HE', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT', 'UID:gibush-day-' + st.g + '@hakelim.com', 'DTSTAMP:' + stamp, 'DTSTART:' + d8(s) + 'T070000', 'DURATION:PT10M',
      'RRULE:FREQ=DAILY;COUNT=' + st.n, 'SUMMARY:Preparação para o guibush – a missão do dia', 'DESCRIPTION:Missão\\, frase e pergunta do dia: ' + url, 'URL:' + url,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:A missão do dia', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:gibush-erev-' + st.g + '@hakelim.com', 'DTSTAMP:' + stamp, 'DTSTART:' + d8(st.g - 1) + 'T210000', 'DURATION:PT10M',
      'SUMMARY:A véspera do guibush – a gravação e dormir cedo', 'DESCRIPTION:' + url, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'preparacion-guibush.ics'; document.body.appendChild(a); a.click(); a.remove();
    track('ics');
  });
  $('gb-reset').addEventListener('click', function () {
    if (!confirm('Apagar o plano e as marcas e começar de novo?')) return;
    st = null; view = null; set(KEY, null); gIn.value = iso(today() + 40); hIn.value = ''; draw();
  });

  // ---------- שותפים ----------
  function partnerUi() {
    var on = unlocked();
    $('gb-p-off').hidden = on; $('gb-p-on').hidden = !on;
    var c = partner(); if (c && !$('gb-code').value) $('gb-code').value = c;
  }
  function openCode(code, quiet) {
    var msg = $('gb-pmsg');
    if (!/^\d{3}-?\d{5}$/.test(code)) { if (!quiet) msg.textContent = 'O código tem três dígitos, um traço e cinco dígitos.'; return; }
    msg.textContent = 'Verificando o código…';
    fetch(API + '/open', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: code }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.ok && j.days) {
          full = j.days; set(DAYS_KEY, JSON.stringify(full)); set('kelim-partner', code); set('chaye-code', code);
          msg.textContent = '✓ Liberado. Obrigado por ser sócio ❤ Todo o percurso, o livro e a gravação estão liberados, e sem limite em todas as ferramentas.';
          track('partner_open'); if (window.gtag) gtag('event', 'partner_code_saved', { tool: 'miluim_gibush' });
          draw();
        } else msg.textContent = j.badCode ? 'Código não encontrado. Verifique se você o copiou exatamente como recebeu.' : (j.error || 'Ocorreu um erro. Tente novamente.');
      })
      .catch(function () { msg.textContent = 'No momento não há conexão com o servidor. Tente novamente em instantes.'; });
  }
  $('gb-open').addEventListener('click', function () { openCode($('gb-code').value.replace(/\s/g, '')); });
  // קוד שנשמר בפס "יש לי קוד שותף" למעלה (kelim.js) – פותח גם כאן
  if (partner() && !unlocked()) openCode(partner(), true);

  function file(kind, then) {
    var code = partner(), msg = $('gb-pmsg');
    msg.textContent = 'Carregando…';
    return fetch(API + '/file/' + kind, { method: 'POST', headers: { 'x-kelim-partner': code } })
      .then(function (r) { if (!r.ok) throw new Error(); return r.blob(); })
      .then(function (b) { msg.textContent = ''; then(URL.createObjectURL(b)); })
      .catch(function () { msg.textContent = 'Não foi possível carregar o arquivo. Tente novamente em instantes.'; });
  }
  function dl(kind, name) {
    file(kind, function (u) { var a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); });
    track('dl_' + kind);
  }
  $('gb-book').addEventListener('click', function () { dl('book', 'HaMasa LeSuper-Al - edição guibush.pdf'); });
  $('gb-40').addEventListener('click', function () { dl('days', '40 mensagens para 40 dias.pdf'); });
  function play(where) {
    file('erev', function (u) {
      where.innerHTML = '<audio controls preload="auto" src="' + u + '"></audio>';
      var au = where.querySelector('audio'); au.play().catch(function () {});
    });
    track('erev');
  }
  $('gb-erev').addEventListener('click', function () { play($('gb-erev-box')); });
  function erevSlot() {
    var s = $('gb-erev-slot'); if (!s) return;
    if (unlocked()) { s.innerHTML = '<button class="btn btn-line btn-sm" type="button">▶ Ouvir a gravação para a véspera (3 minutos, em hebraico)</button>'; s.firstChild.addEventListener('click', function () { play(s); }); }
    else s.innerHTML = '<p class="note">A gravação para a véspera (3 minutos, com a minha voz, em hebraico) está liberada para os sócios. <a class="gold" href="#gb-partner">Como ser sócio?</a></p>';
  }

  draw();
})();
