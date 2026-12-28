// תזכורות לתרופות ולכל מה שאסור לשכוח.
// הדרך העיקרית: קובץ יומן (.ics) עם חזרה (RRULE) והתראה בזמן (VALARM), או קישור ליומן גוגל – כך ההתראה מגיעה גם כשהדף סגור.
// בדף עצמו: תצוגת "היום" עם סימון, והתראה בדפדפן כל עוד הדף פתוח. הכול נשמר רק בטלפון (localStorage).
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var $ = function (id) { return document.getElementById(id); };
  var form = $('tz-form');
  if (!form) return;
  // שני דפים, מנוע אחד ורשימה אחת: תזכורת לתרופות (בריאות) ותזכורת כללית (מחשב וטלפון)
  var GEN = (form.closest('[data-tz-mode]') || form).getAttribute('data-tz-mode') === 'klali';
  var KEY = 'kelim-tizkorot', TOOL = GEN ? 'tizkoret' : 'tizkorot', PAGE = GEN ? 'hakelim.com/kelim/machshev/tizkoret/' : 'hakelim.com/kelim/briut/tizkorot/';
  var KINDS = GEN ? [['📋', L10N({ he: 'Tarefa', es: 'Tarefa' })], ['📞', L10N({ he: 'Ligar', es: 'Ligar' })], ['🎂', L10N({ he: 'Aniversário ou evento', es: 'Aniversário ou evento' })], ['💳', L10N({ he: 'Pagamento', es: 'Pagamento' })], ['💧', L10N({ he: 'Beber', es: 'Beber' })], ['💊', L10N({ he: 'Medicamento', es: 'Medicamento' })], ['⭐', L10N({ he: 'Outro', es: 'Outro' })]]
    : [['💊', L10N({ he: 'Medicamento', es: 'Medicamento' })], ['💧', L10N({ he: 'Beber', es: 'Beber' })], ['🩺', L10N({ he: 'Exame ou consulta', es: 'Exame ou consulta' })], ['📋', L10N({ he: 'Tarefa', es: 'Tarefa' })], ['⭐', L10N({ he: 'Outro', es: 'Outro' })]];
  var KIND0 = KINDS[0][0];
  var PRESETS = [['08:00', L10N({ he: 'Amanhã', es: 'Amanhã' })], ['13:00', L10N({ he: 'Meio-dia', es: 'Meio-dia' })], ['19:00', L10N({ he: 'Tarde', es: 'Tarde' })], ['22:00', L10N({ he: 'Ao deitar', es: 'Ao deitar' })]];
  var DAYS = [L10N({ he: 'Dom', es: 'Dom' }), L10N({ he: 'Lun', es: 'Lun' }), L10N({ he: 'Mar', es: 'Mar' }), L10N({ he: 'Qua', es: 'Qua' }), L10N({ he: 'Qui', es: 'Qui' }), L10N({ he: 'Sex', es: 'Sex' }), L10N({ he: 'Sáb', es: 'Sáb' })], BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var TZ = 'Asia/Jerusalem';
  try { TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || TZ; } catch (e) {}

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function dnum(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }
  function fromNum(n) { var d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function heDate(s) { var p = s.split('-'); return +p[2] + '.' + +p[1] + '.' + p[0]; }

  // ---------- מצב ושמירה ----------
  var st = { items: [], day: '', took: {}, sent: {}, notif: false, started: false, hist: {}, big: false, voice: false };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  if (!st.hist || typeof st.hist !== 'object') st.hist = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function fresh() {
    if (st.day === today()) return;
    if (st.day) st.hist[st.day] = st.took; // היסטוריה: מה סומן בכל יום
    var keep = dnum(today()) - 30; Object.keys(st.hist).forEach(function (d) { if (dnum(d) < keep) delete st.hist[d]; });
    st.day = today(); st.took = {}; st.sent = {}; save();
  }
  if (!st.started) { // דוגמה מלאה בכניסה הראשונה
    var t0 = today(), nx = function (dow) { var n = dnum(t0); while (new Date(n * 864e5).getUTCDay() !== dow) n++; return fromNum(n); };
    st.items = GEN ? [
      { id: 'ex1', k: '📋', n: L10N({ he: 'Tirar o lixo', es: 'Tirar o lixo' }), w: '', times: ['20:00'], r: 'w', days: [0, 3], every: 2, s: t0, e: '', o: '', ex: 1 },
      { id: 'ex2', k: '📞', n: L10N({ he: 'Ligar para a mãe', es: 'Ligar para a mãe' }), w: '', times: ['12:00'], r: 'w', days: [5], every: 2, s: nx(5), e: '', o: L10N({ he: 'antes de Shabat', es: 'antes de Shabat' }), ex: 1 },
      { id: 'ex3', k: '💳', n: L10N({ he: 'Pagar o condomínio do prédio', es: 'Pagar o condomínio do prédio' }), w: '', times: ['09:00'], r: 'm', days: [], every: 2, s: t0.slice(0, 8) + '10', e: '', o: '', pre: 'P1D', ex: 1 },
      { id: 'ex4', k: '💧', n: L10N({ he: 'Tomar um copo de água', es: 'Tomar um copo de água' }), w: '', times: ['10:00', '13:00', '16:00'], r: 'd', days: [], every: 2, s: t0, e: '', o: '', ex: 1 }
    ] : [
      { id: 'ex1', k: '💊', n: L10N({ he: 'Omeprazol 20 mg', es: 'Omeprazol 20 mg' }), w: '', times: ['08:00'], r: 'd', days: [], every: 2, s: t0, e: '', o: L10N({ he: 'meia hora antes do café da manhã', es: 'meia hora antes do café da manhã' }), stock: 9, again: 1, ex: 1 },
      { id: 'ex2', k: '💧', n: L10N({ he: 'Tomar um copo de água', es: 'Tomar um copo de água' }), w: L10N({ he: 'Pai', es: 'Pai' }), times: ['10:00', '13:00', '16:00'], r: 'd', days: [], every: 2, s: t0, e: '', o: '', ex: 1 },
      { id: 'ex3', k: '💊', n: L10N({ he: 'Vitamina D', es: 'Vitamina D' }), w: '', times: ['20:00'], r: 'w', days: [0, 3], every: 2, s: t0, e: '', o: L10N({ he: 'com a refeição', es: 'com a refeição' }), ex: 1 }
    ];
    st.started = true; save();
  }

  // ---------- חישוב: מתי כל תזכורת פעילה ----------
  function activeOn(it, ds) {
    var n = dnum(ds), s = dnum(it.s);
    if (n < s) return false;
    if (it.e && n > dnum(it.e)) return false;
    if (it.r === 'w') return it.days.indexOf(new Date(n * 864e5).getUTCDay()) >= 0;
    if (it.r === 'n') return (n - s) % Math.max(1, it.every) === 0;
    if (it.r === 'o') return n === s;
    if (it.r === 'm' || it.r === 'y') {
      var a = new Date(n * 864e5), b = new Date(s * 864e5);
      return a.getUTCDate() === b.getUTCDate() && (it.r === 'm' || a.getUTCMonth() === b.getUTCMonth());
    }
    return true;
  }
  function firstDay(it) { // יום ההתחלה האמיתי (בימים מסוימים: היום הראשון שמתאים)
    var s = dnum(it.s);
    if (it.r === 'w' && it.days.length) { for (var i = 0; i < 7; i++) if (it.days.indexOf(new Date((s + i) * 864e5).getUTCDay()) >= 0) return fromNum(s + i); }
    return it.s;
  }
  function whenText(it) {
    var t = L10N({ he: 'às ', es: 'às ' }) + it.times.map(function (x) { return '<bdi dir="ltr">' + x + '</bdi>'; }).join(', ');
    var r = it.r === 'w' ? L10N({ he: 'os ', es: 'os ' }) + it.days.slice().sort().map(function (d) { return DAYS[d]; }).join(' ') :
      it.r === 'n' ? L10N({ he: 'a cada ', es: 'a cada ' }) + it.every + L10N({ he: ' dias', es: ' dias' }) : it.r === 'o' ? L10N({ he: 'uma vez, no dia ', es: 'uma vez, no dia ' }) + heDate(it.s) :
      it.r === 'm' ? L10N({ he: 'todo mês, no dia ', es: 'todo mês, no dia ' }) + +it.s.split('-')[2] + L10N({ he: ' do mês', es: ' do mês' }) : it.r === 'y' ? L10N({ he: 'todo ano, no dia ', es: 'todo ano, no dia ' }) + +it.s.split('-')[2] + '.' + +it.s.split('-')[1] : L10N({ he: 'todos os dias', es: 'todos os dias' });
    var PRE = { PT15M: L10N({ he: 'um quarto de hora', es: 'um quarto de hora' }), PT1H: L10N({ he: 'uma hora', es: 'uma hora' }), P1D: L10N({ he: 'um dia', es: 'um dia' }), P7D: L10N({ he: 'uma semana', es: 'uma semana' }) };
    if (it.pre && PRE[it.pre]) t += L10N({ he: ' · e também ', es: ' · e também ' }) + PRE[it.pre] + L10N({ he: ' antes', es: ' antes' });
    var range = it.r === 'o' ? '' : (dnum(it.s) > dnum(today()) ? L10N({ he: ' · começa no dia ', es: ' · começa no dia ' }) + heDate(it.s) : '') + (it.e ? L10N({ he: ' · até ', es: ' · até ' }) + heDate(it.e) : '');
    return r + ' ' + t + range;
  }
  function title(it) { return it.k + ' ' + it.n + (it.w ? ' – ' + it.w : ''); }
  function doneWord(it) { return it.k === '💊' ? L10N({ he: 'Tomado', es: 'Tomado' }) : L10N({ he: 'Feito', es: 'Feito' }); }

  // ---------- קובץ יומן (ics) ----------
  var VTZ_IL = ['BEGIN:VTIMEZONE', 'TZID:Asia/Jerusalem',
    'BEGIN:STANDARD', 'DTSTART:19701025T020000', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0200', 'TZNAME:IST', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
    'BEGIN:DAYLIGHT', 'DTSTART:19700327T020000', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0300', 'TZNAME:IDT', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYMONTHDAY=23,24,25,26,27,28,29;BYDAY=FR', 'END:DAYLIGHT',
    'END:VTIMEZONE'];
  var IL = TZ === 'Asia/Jerusalem';
  function icsText(t) { return String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function fold(line) { // שורה בקובץ יומן: עד 75 בתים, המשך מתחיל ברווח
    var out = [], cur = '', bytes = 0;
    for (var ch of line) {
      var c = ch.codePointAt(0), b = c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
      if (bytes + b > (out.length ? 73 : 74)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join('\r\n ');
  }
  function stamp(ds, hm) { return ds.replace(/-/g, '') + 'T' + hm.replace(':', '') + '00'; }
  function plusMin(ds, hm, m) { var p = ds.split('-'), q = hm.split(':'); var d = new Date(+p[0], p[1] - 1, +p[2], +q[0], +q[1] + m); return ymd(d).replace(/-/g, '') + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
  function until(it) { // RFC 5545: כשיש אזור זמן – UNTIL ב-UTC
    var p = it.e.split('-'), d = new Date(+p[0], p[1] - 1, +p[2], 23, 59, 59);
    return IL ? d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '') : it.e.replace(/-/g, '') + 'T235959';
  }
  function rrule(it) {
    if (it.r === 'o') return '';
    var r = it.r === 'w' ? 'FREQ=WEEKLY;BYDAY=' + it.days.slice().sort().map(function (d) { return BYDAY[d]; }).join(',') :
      it.r === 'n' ? 'FREQ=DAILY;INTERVAL=' + Math.max(1, it.every) :
      it.r === 'm' ? 'FREQ=MONTHLY;BYMONTHDAY=' + +it.s.split('-')[2] : it.r === 'y' ? 'FREQ=YEARLY' : 'FREQ=DAILY';
    return 'RRULE:' + r + (it.e ? ';UNTIL=' + until(it) : '');
  }
  function dt(prop, val) { return IL ? prop + ';TZID=Asia/Jerusalem:' + val : prop + ':' + val; }
  function events(it) {
    var fd = firstDay(it), now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var desc = (it.o ? it.o + '\n' : '') + L10N({ he: 'Lembrete de ', es: 'Lembrete de ' }) + PAGE;
    return it.times.map(function (hm) {
      var L = ['BEGIN:VEVENT', 'UID:' + it.id + '-' + hm.replace(':', '') + '@hakelim.com', 'DTSTAMP:' + now,
        dt('DTSTART', stamp(fd, hm)), dt('DTEND', plusMin(fd, hm, 5))];
      var rr = rrule(it); if (rr) L.push(rr);
      L.push('SUMMARY:' + icsText(title(it)), 'DESCRIPTION:' + icsText(desc), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(title(it)), 'TRIGGER:-PT0M', 'END:VALARM');
      if (it.pre && /^P(T\d+[MH]|\d+D)$/.test(it.pre)) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(L10N({ he: 'Em breve: ', es: 'Em breve: ' }) + title(it)), 'TRIGGER:-' + it.pre, 'END:VALARM'); // תזכורת מראש
      if (it.again) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(L10N({ he: 'Lembrete: ', es: 'Lembrete: ' }) + title(it)), 'TRIGGER:PT10M', 'END:VALARM'); // תזכורת שנייה אחרי 10 דקות
      L.push('END:VEVENT');
      return L;
    }).reduce(function (a, b) { return a.concat(b); }, []).concat(it.refill ? [ // אירוע חד-פעמי: לחדש מרשם
      'BEGIN:VEVENT', 'UID:' + it.id + '-refill@hakelim.com', 'DTSTAMP:' + now, dt('DTSTART', stamp(it.refill, '10:00')), dt('DTEND', plusMin(it.refill, '10:00', 15)),
      'SUMMARY:' + icsText(L10N({ he: '🧾 Renovar a receita: ', es: '🧾 Renovar a receita: ' }) + it.n + (it.w ? ' – ' + it.w : '')), 'DESCRIPTION:' + icsText(L10N({ he: 'Pedir uma nova receita ao médico ou ao plano de saúde. Lembrete de ', es: 'Pedir uma nova receita ao médico ou ao plano de saúde. Lembrete de ' }) + PAGE), 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(L10N({ he: 'Renovar a receita: ', es: 'Renovar a receita: ' }) + it.n), 'TRIGGER:-PT0M', 'END:VALARM', 'END:VEVENT'] : []);
  }
  function ics(items) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tizkorot//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    if (IL) L = L.concat(VTZ_IL);
    items.forEach(function (it) { L = L.concat(events(it)); });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  window.tzIcs = function () { return ics(st.items); }; // לבדיקה
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function download(items, name) {
    var body = ics(items);
    if (IOS) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body); return; } // באייפון נפתח ישר "להוסיף ליומן"
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    a.download = name + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function gcal(it, hm) {
    var fd = firstDay(it), rr = rrule(it);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title(it)) +
      '&dates=' + stamp(fd, hm) + '/' + plusMin(fd, hm, 5) + '&ctz=' + encodeURIComponent(TZ) +
      '&details=' + encodeURIComponent((it.o ? it.o + '\n' : '') + L10N({ he: 'Lembrete de ', es: 'Lembrete de ' }) + PAGE) + (rr ? '&recur=' + encodeURIComponent(rr) : '');
  }

  // ---------- הטופס ----------
  var kind = KIND0, times = [], editId = null;
  $('tz-kinds').innerHTML = KINDS.map(function (k) { return '<button type="button" data-kind="' + k[0] + '" aria-pressed="false">' + k[0] + ' ' + k[1] + '</button>'; }).join('');
  $('tz-presets').innerHTML = PRESETS.map(function (p) { return '<button type="button" data-hm="' + p[0] + '" aria-pressed="false">' + p[1] + ' <bdi dir="ltr">' + p[0] + '</bdi></button>'; }).join('');
  $('tz-days').innerHTML = DAYS.map(function (d, i) { return '<button type="button" data-day="' + i + L10N({ he: '" aria-pressed="false" aria-label="Dia: ', es: '" aria-pressed="false" aria-label="Dia: ' }) + d + '">' + d + '</button>'; }).join('');
  function paintForm() {
    form.querySelectorAll('[data-kind]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-kind') === kind ? 'true' : 'false'); });
    form.querySelectorAll('[data-hm]').forEach(function (b) { b.setAttribute('aria-pressed', times.indexOf(b.getAttribute('data-hm')) >= 0 ? 'true' : 'false'); });
    times.sort();
    $('tz-picked').innerHTML = times.length ? times.map(function (t) { return '<span><bdi dir="ltr">' + t + '</bdi><button type="button" data-unhm="' + t + L10N({ he: '" aria-label="Remover o horário ', es: '" aria-label="Remover o horário ' }) + t + '">×</button></span>'; }).join('') : L10N({ he: '<small class="note">Ainda não escolheu nenhum horário</small>', es: '<small class="note">Ainda não escolheu nenhum horário</small>' });
    var r = $('tz-rep').value;
    $('tz-days-f').classList.toggle('tz-hide', r !== 'w');
    $('tz-every-f').classList.toggle('tz-hide', r !== 'n');
    $('tz-end-f').classList.toggle('tz-hide', r === 'o');
    $('tz-start-l').textContent = r === 'o' ? L10N({ he: 'Em que data?', es: 'Em que data?' }) : r === 'm' ? L10N({ he: 'Data de início (define o dia do mês)', es: 'Data de início (define o dia do mês)' }) : r === 'y' ? L10N({ he: 'Qual data do ano?', es: 'Qual data do ano?' }) : L10N({ he: 'Data de início', es: 'Data de início' });
  }
  function resetForm() {
    editId = null; kind = KIND0; times = []; $('tz-pre').value = '';
    ['tz-name', 'tz-who', 'tz-note', 'tz-end', 'tz-time', 'tz-stock', 'tz-refill'].forEach(function (id) { $(id).value = ''; });
    $('tz-again').checked = false;
    $('tz-rep').value = 'd'; $('tz-every').value = '2'; $('tz-start').value = today();
    form.querySelectorAll('[data-day]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    $('tz-save').textContent = L10N({ he: 'Salvar o lembrete', es: 'Salvar o lembrete' }); $('tz-cancel').classList.add('tz-hide');
    paintForm();
  }
  form.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-kind')) { kind = b.getAttribute('data-kind'); paintForm(); }
    else if (b.hasAttribute('data-hm')) { var h = b.getAttribute('data-hm'), i = times.indexOf(h); if (i >= 0) times.splice(i, 1); else times.push(h); paintForm(); }
    else if (b.hasAttribute('data-unhm')) { times.splice(times.indexOf(b.getAttribute('data-unhm')), 1); paintForm(); }
    else if (b.hasAttribute('data-day')) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }
    else if (b.id === 'tz-addtime') { var v = $('tz-time').value; if (/^\d\d:\d\d$/.test(v) && times.indexOf(v) < 0) times.push(v); $('tz-time').value = ''; paintForm(); }
    else if (b.id === 'tz-cancel') { resetForm(); }
  });
  $('tz-rep').addEventListener('change', paintForm);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('tz-fmsg'), n = $('tz-name').value.trim(), r = $('tz-rep').value;
    var tv = $('tz-time').value; if (/^\d\d:\d\d$/.test(tv) && times.indexOf(tv) < 0) { times.push(tv); $('tz-time').value = ''; }
    var days = []; form.querySelectorAll('[data-day]').forEach(function (b) { if (b.getAttribute('aria-pressed') === 'true') days.push(+b.getAttribute('data-day')); });
    var s = $('tz-start').value || today(), en = r === 'o' ? '' : $('tz-end').value;
    if (!n) { msg.textContent = L10N({ he: 'Falta: o que você quer lembrar?', es: 'Falta: o que você quer lembrar?' }); $('tz-name').focus(); return; }
    if (!times.length) { msg.textContent = L10N({ he: 'Falta um horário. Escolha manhã / meio-dia / tarde, ou outro horário.', es: 'Falta um horário. Escolha manhã / meio-dia / tarde, ou outro horário.' }); return; }
    if (r === 'w' && !days.length) { msg.textContent = L10N({ he: 'Falta: quais dias da semana?', es: 'Falta: quais dias da semana?' }); return; }
    if (en && dnum(en) < dnum(s)) { msg.textContent = L10N({ he: 'A data final é anterior à data inicial.', es: 'A data final é anterior à data inicial.' }); return; }
    var it = { id: editId || 't' + Date.now().toString(36), k: kind, n: n, w: $('tz-who').value.trim(), times: times.slice().sort(), r: r, days: days,
      every: Math.min(60, Math.max(2, +$('tz-every').value || 2)), s: s, e: en, o: $('tz-note').value.trim(),
      again: $('tz-again').checked ? 1 : 0, refill: $('tz-refill').value || '', pre: $('tz-pre').value || '' };
    var sk = $('tz-stock').value.trim(); if (sk !== '' && +sk >= 0) it.stock = Math.min(9999, Math.round(+sk));
    var hadEx = st.items.some(function (x) { return x.ex; });
    st.items = st.items.filter(function (x) { return !x.ex && x.id !== it.id; }); // הדוגמה יורדת כשמוסיפים תזכורת אמיתית
    st.items.push(it);
    save(); draw();
    msg.textContent = (editId ? L10N({ he: 'Atualizado ✓ ', es: 'Atualizado ✓ ' }) : L10N({ he: 'Salvo ✓ ', es: 'Salvo ✓ ' })) + n + (hadEx ? L10N({ he: ' (o exemplo foi removido)', es: ' (o exemplo foi removido)' }) : '') + L10N({ he: '. Adicione-o agora ao calendário: os botões estão embaixo do lembrete, logo abaixo.', es: '. Adicione-o agora ao calendário: os botões estão embaixo do lembrete, logo abaixo.' });
    if (!editId) use('add');
    resetForm();
    var li = document.querySelector('[data-item="' + it.id + '"]'); if (li) li.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  // ---------- תצוגה ----------
  function nowHm() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function occToday() {
    var ds = today(), out = [];
    st.items.forEach(function (it) { if (activeOn(it, ds)) it.times.forEach(function (hm) { out.push({ it: it, hm: hm, key: it.id + '@' + hm }); }); });
    return out.sort(function (a, b) { return a.hm < b.hm ? -1 : a.hm > b.hm ? 1 : 0; });
  }
  var waText = '';
  function draw() {
    fresh();
    var occ = occToday(), now = nowHm(), done = 0, next = null;
    var rows = occ.map(function (o) {
      var ok = !!st.took[o.key], due = !ok && o.hm <= now;
      if (ok) done++; else if (!due && !next) next = o;
      var stt = ok ? '✓ ' + doneWord(o.it) : due ? L10N({ he: '⏰ Está na hora', es: '⏰ Está na hora' }) : '';
      return '<li class="' + (ok ? 'done' : due ? 'due' : '') + '"><label><input type="checkbox" data-took="' + esc(o.key) + '"' + (ok ? ' checked' : '') + ' aria-label="' + esc(doneWord(o.it) + ': ' + o.it.n + L10N({ he: ' às ', es: ' às ' }) + o.hm) + '"><span class="tm">' + o.hm + '</span><span><b>' + esc(title(o.it)) + '</b>' + (stt || o.it.o ? '<small>' + esc([stt, o.it.o].filter(Boolean).join(' · ')) + '</small>' : '') + '</span></label></li>';
    }).join('');
    var ex = st.items.some(function (x) { return x.ex; });
    $('tz-today').innerHTML = L10N({ he: '<h3>Hoje, ', es: '<h3>Hoje, ' }) + new Date().toLocaleDateString(L10N({ he: 'es-MX', es: 'es-MX' }), { weekday: 'long', day: 'numeric', month: 'numeric' }) + (occ.length ? ' · ' + done + L10N({ he: ' de ', es: ' de ' }) + occ.length + (done === occ.length ? ' ✓' : '') : '') + '</h3>' +
      (ex ? L10N({ he: '<p class="tz-banner">Este é um exemplo, para você ver como fica. <button type="button" id="tz-clear-ex">Excluir o exemplo e começar</button></p>', es: '<p class="tz-banner">Este é um exemplo, para você ver como fica. <button type="button" id="tz-clear-ex">Excluir o exemplo e começar</button></p>' }) : '') +
      (rows ? '<ul>' + rows + '</ul>' : L10N({ he: '<p class="note">Não há lembretes hoje. Adicione algum abaixo.</p>', es: '<p class="note">Não há lembretes hoje. Adicione algum abaixo.</p>' })) +
      (next ? L10N({ he: '<p class="note">Próximo: <bdi dir="ltr">', es: '<p class="note">Próximo: <bdi dir="ltr">' }) + next.hm + '</bdi> – ' + esc(title(next.it)) + '</p>' : '');
    // הרשימה
    $('tz-items').innerHTML = st.items.length ? st.items.map(function (it) {
      var g = it.times.map(function (hm) { return '<a class="btn btn-line btn-sm" href="' + esc(gcal(it, hm)) + L10N({ he: '" target="_blank" rel="noopener" data-gcal="1">📅 Adicionar ao Google Agenda', es: '" target="_blank" rel="noopener" data-gcal="1">📅 Adicionar ao Google Agenda' }) + (it.times.length > 1 ? ' <bdi dir="ltr">' + hm + '</bdi>' : '') + '</a>'; }).join('');
      var left = daysLeft(it);
      var stock = it.stock == null ? '' : '<div class="o' + (left != null && left <= 7 ? ' low' : '') + '">' + (it.stock === 0 ? L10N({ he: '⚠️ A caixa está vazia', es: '⚠️ A caixa está vazia' }) : L10N({ he: '📦 Restam ', es: '📦 Restam ' }) + it.stock + (left != null ? L10N({ he: ' · dá para cerca de ', es: ' · dá para cerca de ' }) + left + L10N({ he: ' dias', es: ' dias' }) : '')) + (left != null && left <= 7 ? L10N({ he: ' – está na hora de comprar ou renovar a receita', es: ' – está na hora de comprar ou renovar a receita' }) : '') + '</div>';
      var refill = it.refill ? L10N({ he: '<div class="o">🧾 Renovar a receita: ', es: '<div class="o">🧾 Renovar a receita: ' }) + heDate(it.refill) + L10N({ he: ' (adicionado ao calendário junto com o lembrete)</div>', es: ' (adicionado ao calendário junto com o lembrete)</div>' }) : '';
      return '<li data-item="' + it.id + '"><div class="t">' + esc(title(it)) + '</div><div class="w">' + whenText(it) + (it.again ? L10N({ he: ' · e de novo 10 minutos depois', es: ' · e de novo 10 minutos depois' }) : '') + '</div>' + (it.o ? '<div class="o">' + esc(it.o) + '</div>' : '') + stock + refill +
        '<div class="tz-acts"><button type="button" class="btn btn-gold btn-sm" data-ics="' + it.id + L10N({ he: '">📲 Adicionar ao calendário do celular</button>', es: '">📲 Adicionar ao calendário do celular</button>' }) + g +
        '<button type="button" class="lnk" data-edit="' + it.id + L10N({ he: '">Editar</button><button type="button" class="lnk" data-del="', es: '">Editar</button><button type="button" class="lnk" data-del="' }) + it.id + L10N({ he: '">Excluir</button></div></li>', es: '">Excluir</button></div></li>' });
    }).join('') : L10N({ he: '<li><p class="note">Ainda não há lembretes.</p></li>', es: '<li><p class="note">Ainda não há lembretes.</p></li>' });
    $('tz-all').classList.toggle('tz-hide', st.items.length < 2);
    var who = st.items.length && st.items.every(function (x) { return x.w && x.w === st.items[0].w; }) ? st.items[0].w : '';
    waText = L10N({ he: '⏰ Os lembretes', es: '⏰ Os lembretes' }) + (who ? L10N({ he: ' de ', es: ' de ' }) + who : '') + '\n\n' + st.items.map(function (it) {
      return '▫️ ' + title(it) + ' – ' + whenText(it).replace(/<[^>]+>/g, '') + (it.o ? ' (' + it.o + ')' : '');
    }).join('\n') + L10N({ he: '\n\nAdicionar ao calendário com aviso: https://', es: '\n\nAdicionar ao calendário com aviso: https://' }) + PAGE;
    $('tz-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(waText);
    // עדכון למשפחה: מה כבר נלקח היום ומה עוד לא
    var fam = L10N({ he: '✅ Balanço do dia', es: '✅ Balanço do dia' }) + (who ? ' (' + who + ')' : '') + '\n\n' + (occ.length ? occ.map(function (o) {
      return (st.took[o.key] ? '✓ ' : '⏳ ') + o.hm + ' ' + o.it.n + (st.took[o.key] ? ' – ' + doneWord(o.it) : L10N({ he: ' – ainda não', es: ' – ainda não' }));
    }).join('\n') : L10N({ he: 'Não há lembretes hoje.', es: 'Não há lembretes hoje.' })) + '\n\n' + done + L10N({ he: ' de ', es: ' de ' }) + occ.length;
    $('tz-fam').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(fam);
    $('tz-fam').classList.toggle('tz-hide', !occ.length);
    drawHist(); drawSheet();
    paintNotif(); paintPrefs();
  }
  function perDay(it) { // כמה מנות ביום, בממוצע
    var n = it.times.length;
    return it.r === 'w' ? n * it.days.length / 7 : it.r === 'n' ? n / Math.max(1, it.every) : it.r === 'o' ? 0 : it.r === 'm' ? n / 30 : it.r === 'y' ? n / 365 : n;
  }
  function daysLeft(it) { var p = perDay(it); return it.stock == null || !p ? null : Math.floor(it.stock / p); }
  function dayStat(ds) { // כמה היו וכמה סומנו ביום מסוים
    var marks = ds === today() ? st.took : (st.hist[ds] || {}), tot = 0, ok = 0;
    st.items.forEach(function (it) { if (!it.ex && activeOn(it, ds)) it.times.forEach(function (hm) { tot++; if (marks[it.id + '@' + hm]) ok++; }); });
    return [ok, tot];
  }
  function drawHist() {
    var first = Object.keys(st.hist).concat([today()]).reduce(function (a, b) { return dnum(a) < dnum(b) ? a : b; });
    var t = dnum(today()), rows = [], sOk = 0, sTot = 0;
    for (var n = t; n > t - 14 && n >= dnum(first); n--) {
      var ds = fromNum(n), r = dayStat(ds); if (!r[1]) continue;
      if (n < t) { sOk += r[0]; sTot += r[1]; }
      var full = r[0] === r[1];
      rows.push('<li class="' + (full ? 'full' : r[0] ? 'part' : 'none') + '"><span>' + (n === t ? L10N({ he: 'hoy', es: 'hoy' }) : new Date(n * 864e5).toLocaleDateString(L10N({ he: 'es-MX', es: 'es-MX' }), { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' })) + '</span><b>' + r[0] + '/' + r[1] + (full ? ' ✓' : '') + '</b></li>');
    }
    $('tz-hist').innerHTML = rows.length > 1 ? '<p class="note">' + (sTot ? L10N({ he: 'Dias anteriores, marcados: ', es: 'Dias anteriores, marcados: ' }) + sOk + L10N({ he: ' de ', es: ' de ' }) + sTot + ' (' + Math.round(100 * sOk / sTot) + L10N({ he: '%). Cada dia é um novo começo.', es: '%). Cada dia é um novo começo.' }) : '') + '</p><ul class="tz-hist">' + rows.join('') + '</ul>'
      : L10N({ he: '<p class="note">Aqui aparecerá o que foi marcado a cada dia, nos últimos 14 dias. O histórico fica salvo só neste celular.</p>', es: '<p class="note">Aqui aparecerá o que foi marcado a cada dia, nos últimos 14 dias. O histórico fica salvo só neste celular.</p>' });
  }
  function drawSheet() { // לוח שבועי להדפסה למקרר
    var t = dnum(today()), ds = []; for (var i = 0; i < 7; i++) ds.push(fromNum(t + i));
    var rows = [];
    st.items.forEach(function (it) { it.times.forEach(function (hm) {
      if (!ds.some(function (d) { return activeOn(it, d); })) return;
      rows.push([hm, '<tr><th><b>' + hm + '</b> ' + esc(title(it)) + (it.o ? '<small>' + esc(it.o) + '</small>' : '') + '</th>' + ds.map(function (d) { return '<td>' + (activeOn(it, d) ? '☐' : '–') + '</td>'; }).join('') + '</tr>']);
    }); });
    rows.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    $('tz-sheet').innerHTML = L10N({ he: '<h2>⏰ Os lembretes da semana', es: '<h2>⏰ Os lembretes da semana' }) + (who0() ? ' – ' + esc(who0()) : '') + L10N({ he: '</h2><p>Marque ✓ em cada caixinha. ', es: '</h2><p>Marque ✓ em cada caixinha. ' }) + heDate(ds[0]) + L10N({ he: ' a ', es: ' a ' }) + heDate(ds[6]) + '</p>' +
      '<table><tr><th></th>' + ds.map(function (d) { return '<th>' + DAYS[new Date(dnum(d) * 864e5).getUTCDay()] + '<br><small>' + +d.split('-')[2] + '.' + +d.split('-')[1] + '</small></th>'; }).join('') + '</tr>' + rows.map(function (r) { return r[1]; }).join('') + '</table>' +
      L10N({ he: '<p class="ft">hakelim.com/kelim/briut/tizkorot · a ferramenta ajuda a lembrar e não oferece orientação médica</p>', es: '<p class="ft">hakelim.com/kelim/briut/tizkorot · a ferramenta ajuda a lembrar e não oferece orientação médica</p>' });
  }
  function who0() { return st.items.length && st.items.every(function (x) { return x.w && x.w === st.items[0].w; }) ? st.items[0].w : ''; }
  function use(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }

  $('tz-today').addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-took'); if (!k) return;
    var it = st.items.filter(function (x) { return x.id === k.split('@')[0]; })[0];
    if (e.target.checked) { st.took[k] = 1; if (it && it.stock != null && it.stock > 0) it.stock--; }
    else { delete st.took[k]; if (it && it.stock != null) it.stock++; }
    save(); draw();
    if (e.target.checked) { var f = document.querySelector('[data-took="' + k.replace(/"/g, '') + '"]'); if (f) f.focus(); }
  });
  $('tz-today').addEventListener('click', function (e) {
    if (e.target.id !== 'tz-clear-ex') return;
    st.items = st.items.filter(function (x) { return !x.ex; }); save(); draw(); $('tz-name').focus();
  });
  $('tz-items').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ics],[data-edit],[data-del],[data-gcal]'); if (!b) return;
    var id = b.getAttribute('data-ics') || b.getAttribute('data-edit') || b.getAttribute('data-del');
    var it = st.items.filter(function (x) { return x.id === id; })[0];
    if (b.hasAttribute('data-gcal')) { use('gcal'); return; }
    if (!it) return;
    if (b.hasAttribute('data-ics')) { download([it], 'tizkoret'); use('ics'); $('tz-after').classList.remove('tz-hide'); }
    else if (b.hasAttribute('data-del')) { if (confirm(L10N({ he: 'Excluir o lembrete «', es: 'Excluir o lembrete «' }) + it.n + L10N({ he: '»?\nSe você o adicionou ao calendário, exclua-o também lá.', es: '»?\nSe você o adicionou ao calendário, exclua-o também lá.' }))) { st.items = st.items.filter(function (x) { return x.id !== id; }); save(); draw(); } }
    else if (b.hasAttribute('data-edit')) {
      editId = it.id; kind = it.k; times = it.times.slice();
      $('tz-name').value = it.n; $('tz-who').value = it.w; $('tz-note').value = it.o; $('tz-rep').value = it.r;
      $('tz-every').value = it.every; $('tz-start').value = it.s; $('tz-end').value = it.e;
      $('tz-stock').value = it.stock == null ? '' : it.stock; $('tz-refill').value = it.refill || ''; $('tz-again').checked = !!it.again; $('tz-pre').value = it.pre || '';
      if (it.stock != null || it.refill || it.again || it.pre) $('tz-more').open = true;
      form.querySelectorAll('[data-day]').forEach(function (x) { x.setAttribute('aria-pressed', it.days.indexOf(+x.getAttribute('data-day')) >= 0 ? 'true' : 'false'); });
      $('tz-save').textContent = L10N({ he: 'Salvar a alteração', es: 'Salvar a alteração' }); $('tz-cancel').classList.remove('tz-hide');
      paintForm(); form.scrollIntoView({ behavior: 'smooth' }); $('tz-name').focus();
    }
  });
  $('tz-all').addEventListener('click', function () { download(st.items, 'tizkorot'); use('ics_all'); $('tz-after').classList.remove('tz-hide'); });
  $('tz-wa').addEventListener('click', function () { use('wa'); });

  // ---------- ייבוא מ"התרופות שלי" ----------
  (function () {
    var tf = null; try { tf = JSON.parse(localStorage.getItem('kelim-trufot') || 'null'); } catch (e) {}
    if (!tf || !tf.meds || !tf.meds.length || !$('tz-import')) return;
    var MAP = { b: '08:00', c: '13:00', e: '19:00', l: '22:00' };
    $('tz-import').classList.remove('tz-hide');
    $('tz-import-n').textContent = tf.meds.length;
    $('tz-import-b').addEventListener('click', function () {
      var have = {}; st.items.forEach(function (x) { have[x.n] = 1; });
      var add = tf.meds.filter(function (m) { return m.t && !have[m.n + (m.d ? ' ' + m.d : '')]; }).map(function (m, i) {
        return { id: 'f' + Date.now().toString(36) + i, k: '💊', n: m.n + (m.d ? ' ' + m.d : ''), w: '', times: m.t.split('').map(function (c) { return MAP[c]; }).filter(Boolean),
          r: 'd', days: [], every: 2, s: today(), e: '', o: m.o || '' };
      });
      if (add.length) st.items = st.items.filter(function (x) { return !x.ex; }).concat(add);
      save(); draw(); use('import');
      $('tz-import-msg').textContent = add.length ? (add.length === 1 ? L10N({ he: '1 medicamento adicionado', es: '1 medicamento adicionado' }) : L10N({ he: 'Medicamentos adicionados: ', es: 'Medicamentos adicionados: ' }) + add.length + L10N({ he: ' ', es: ' ' })) + L10N({ he: ' ✓ Horários: manhã 08:00, meio-dia 13:00, tarde 19:00, noite 22:00 (podem ser alterados).', es: ' ✓ Horários: manhã 08:00, meio-dia 13:00, tarde 19:00, noite 22:00 (podem ser alterados).' }) : L10N({ he: 'Todos os medicamentos já estão.', es: 'Todos os medicamentos já estão.' });
    });
  })();

  // ---------- התראה בדפדפן כשהדף פתוח ----------
  var hasN = 'Notification' in window;
  function paintNotif() {
    var b = $('tz-notif'), m = $('tz-nmsg');
    if (!hasN) { b.classList.add('tz-hide'); m.textContent = L10N({ he: 'Este navegador não aceita notificações. O aviso chegará pelo calendário.', es: 'Este navegador não aceita notificações. O aviso chegará pelo calendário.' }); return; }
    var on = st.notif && Notification.permission === 'granted';
    b.textContent = on ? L10N({ he: '🔔 Notificações da página ativadas', es: '🔔 Notificações da página ativadas' }) : L10N({ he: '🔔 Ativar notificações com a página aberta', es: '🔔 Ativar notificações com a página aberta' });
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    m.textContent = Notification.permission === 'denied' ? L10N({ he: 'As notificações estão bloqueadas no navegador. Permita-as nas configurações do site (o cadeado ao lado do endereço).', es: 'As notificações estão bloqueadas no navegador. Permita-as nas configurações do site (o cadeado ao lado do endereço).' }) : on ? L10N({ he: 'Enquanto a página estiver aberta, aparece uma notificação na hora. Quando ela estiver fechada, o aviso chega pelo calendário.', es: 'Enquanto a página estiver aberta, aparece uma notificação na hora. Quando ela estiver fechada, o aviso chega pelo calendário.' }) : '';
  }
  $('tz-notif').addEventListener('click', function () {
    if (!hasN) return;
    if (st.notif && Notification.permission === 'granted') { st.notif = false; save(); paintNotif(); return; }
    Notification.requestPermission().then(function (p) {
      st.notif = p === 'granted'; save(); paintNotif();
      if (st.notif) { use('notif'); show(L10N({ he: '🔔 As notificações estão ativadas', es: '🔔 As notificações estão ativadas' }), L10N({ he: 'Assim aparecerá um lembrete. Quando a página está fechada, o aviso chega pelo calendário.', es: 'Assim aparecerá um lembrete. Quando a página está fechada, o aviso chega pelo calendário.' }), 'tz-test'); }
    });
  });
  function show(t, body, tag) {
    var opt = { body: body, tag: tag, icon: '/assets/icon-kelim-192.png', badge: '/assets/icon-kelim-192.png', requireInteraction: true };
    if (navigator.vibrate) try { navigator.vibrate([300, 150, 300]); } catch (e) {}
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(function (r) { return r.showNotification(t, opt); }).catch(function () { try { new Notification(t, opt); } catch (e) {} });
    } else { try { new Notification(t, opt); } catch (e) {} }
  }
  function tick() {
    fresh();
    var now = nowHm(), d = new Date(), mins = d.getHours() * 60 + d.getMinutes(), changed = false;
    occToday().forEach(function (o) {
      var q = o.hm.split(':'), m = +q[0] * 60 + +q[1];
      if (m <= mins && mins - m <= 15 && !st.took[o.key] && !st.sent[o.key]) { // בשעה, ועד רבע שעה אחריה
        st.sent[o.key] = 1; changed = true;
        if (st.voice) speak(L10N({ he: 'Está na hora: ', es: 'Está na hora: ' }) + o.it.n + (o.it.w ? L10N({ he: ', para ', es: ', para ' }) + o.it.w : ''));
        if (st.notif && hasN && Notification.permission === 'granted') show('⏰ ' + title(o.it), L10N({ he: 'São as ', es: 'São as ' }) + o.hm + (o.it.o ? ' · ' + o.it.o : '') + L10N({ he: '. Marque na página: ', es: '. Marque na página: ' }) + doneWord(o.it) + '.', o.key);
      }
    });
    if (changed) save();
    draw();
  }
  // ---------- הקראה בקול, כתב גדול, הדפסה ----------
  var hasV = 'speechSynthesis' in window;
  function heVoice() { try { return speechSynthesis.getVoices().filter(function (v) { return L10N({ he: /^(he|iw)/i, es: /^es/i }).test(v.lang); })[0] || null; } catch (e) { return null; } }
  function speak(text) {
    if (!hasV) return;
    try { var u = new SpeechSynthesisUtterance(text), v = heVoice(); u.lang = L10N({ he: 'es-MX', es: 'es-MX' }); if (v) u.voice = v; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  function paintPrefs() {
    document.documentElement.classList.toggle('tz-big', !!st.big);
    $('tz-big').setAttribute('aria-pressed', st.big ? 'true' : 'false');
    $('tz-big').textContent = st.big ? L10N({ he: '🔠 Letra grande: ativada', es: '🔠 Letra grande: ativada' }) : L10N({ he: '🔠 Letra grande', es: '🔠 Letra grande' });
    var vb = $('tz-voice');
    if (!hasV) { vb.classList.add('tz-hide'); return; }
    vb.setAttribute('aria-pressed', st.voice ? 'true' : 'false');
    vb.textContent = st.voice ? L10N({ he: '🔊 Leitura em voz alta: ativada', es: '🔊 Leitura em voz alta: ativada' }) : L10N({ he: '🔊 Ler em voz alta', es: '🔊 Ler em voz alta' });
  }
  $('tz-big').addEventListener('click', function () { st.big = !st.big; save(); paintPrefs(); if (st.big) use('big'); });
  $('tz-voice').addEventListener('click', function () {
    st.voice = !st.voice; save(); paintPrefs();
    var m = $('tz-vmsg'); m.textContent = '';
    if (st.voice) {
      use('voice'); speak(L10N({ he: 'Bom dia. Assim soará o lembrete: está na hora de tomar o comprimido.', es: 'Bom dia. Assim soará o lembrete: está na hora de tomar o comprimido.' }));
      m.textContent = (heVoice() ? '' : L10N({ he: 'Este dispositivo não tem uma voz em português: a leitura pode soar mal pronunciada. ', es: 'Este dispositivo não tem uma voz em português: a leitura pode soar mal pronunciada. ' })) + L10N({ he: 'A leitura funciona enquanto a página estiver aberta. Quando ela estiver fechada, o aviso chega pelo calendário.', es: 'A leitura funciona enquanto a página estiver aberta. Quando ela estiver fechada, o aviso chega pelo calendário.' });
    }
  });
  $('tz-print').addEventListener('click', function () { drawSheet(); use('print'); window.print(); });
  $('tz-fam').addEventListener('click', function () { use('family'); });
  try { if (hasV) speechSynthesis.onvoiceschanged = function () {}; } catch (e) {}

  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

  resetForm();
  draw();
  // התראות של הדוגמה לא קופצות
  occToday().forEach(function (o) { if (o.it.ex) st.sent[o.key] = 1; });
})();
