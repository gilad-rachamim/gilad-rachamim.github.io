// מחשבון הריון: תאריך לידה משוער, באיזה שבוע, שליש, אבני דרך ותאריך עברי.
// גם בדפי השבועות: "לפי המחשבון שלך את בשבוע X". הכול בדפדפן; התאריכים נשמרים רק ב-localStorage.
// נוסחאות: וסת אחרונה + 280 + (מחזור − 28); החזרת עובר יום 5 + 261, יום 3 + 263 (ACOG 700).
(function () {
  'use strict';
  var KEY = 'hr1', DAY = 864e5;
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / DAY); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function g(d) { return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function today() { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); }
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // תאריך עברי (כמו ב-taarichim.js)
  var fmt; try { fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  var MON = { tishri: 'Tishrei', tishrei: 'Tishrei', heshvan: 'Cheshvan', cheshvan: 'Cheshvan', kislev: 'Kislev', tevet: 'Tevet', shevat: 'Shevat', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nisan', iyar: 'Iyar', sivan: 'Sivan', tamuz: 'Tammuz', av: 'Av', elul: 'Elul' };
  function gem(n) {
    var ones = ['', '', '', '', '', '', '', '', '', ''], tens = ['', '', '', '', '', '', '', '', '', ''], hunds = ['', '', '', '', ''];
    var s = '';
    while (n >= 400) { s += ''; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += ''; else if (n === 16) s += ''; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function heb(d) {
    if (!fmt) return '';
    var o = {}; fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    var m = (o.month || '').toLowerCase();
    return o.day + ' ' + o.month + ' ' + o.year;
  }
  window.hrHeb = { heb: heb, gem: gem, fmt: fmt, MON: MON };

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // "וסת אחרונה" אפקטיבית, שממנה סופרים את השבועות. תאריך משוער = היא + 280.
  function base(st) {
    var d = parse(st.d); if (!d) return null;
    if (st.m === 'edd') return add(d, -280);
    if (st.m === 'ivf') return add(d, (+st.e === 3 ? 263 : 261) - 280);
    var c = +st.c || 28; return add(d, c - 28);
  }
  function tri(w) { return w < 13 ? 'first trimester' : w < 28 ? 'second trimester' : 'third trimester'; }
  function wd(w, d) { return w + (d ? '+' + d : ''); }

  // דפי השבוע: באנר קטן לפי מה שנשמר
  var mine = document.getElementById('hr-mine');
  if (mine) {
    var sv = load(), L = sv && base(sv);
    if (L) {
      var ga = diff(L, today()), w = Math.floor(ga / 7), here = +mine.getAttribute('data-week');
      if (ga >= 0 && ga <= 300) {
        mine.innerHTML = w === here ? 'By your calculator – this is your week right now 💛'
          : 'By your calculator you are in week ' + w + (w >= 4 && w <= 42 ? '. <a class="gold" href="/kelim/herayon/shavua-' + w + '/">Go to the page for week ' + w + '</a>' : '');
        mine.hidden = false;
      }
    }
  }

  var form = document.getElementById('hr-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = 'lmp';
  var LBL = { lmp: 'First day of your last period', edd: 'Due date from your doctor', ivf: 'Embryo transfer date' };
  function setMode(m) {
    mode = m;
    [].forEach.call($('hr-mode').querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    $('hr-date-l').textContent = LBL[m];
    [].forEach.call(form.querySelectorAll('[data-for]'), function (el) { el.hidden = el.getAttribute('data-for') !== m; });
  }
  $('hr-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMode(b.getAttribute('data-m')); });

  var MILES = [
    ['Nuchal translucency and first trimester screening', 77, 97],
    ['End of the first trimester', 91],
    ['Early anatomy scan', 84, 118],
    ['Triple screen', 112, 139],
    ['Late anatomy scan', 140, 174],
    ['Glucose tolerance test', 168, 202],
    ['Third trimester begins', 196],
    ['GBS culture', 252, 265],
    ['Week 37 – from here it is a full-term birth', 259],
    ['Due date (week 40)', 280],
    ['Week 42 – the team will discuss next steps with you', 294]
  ];
  MILES.sort(function (a, b) { return a[1] - b[1]; });

  // ---- שיבוץ ביומן: בדיקה = תזכורת לקבוע תור 21 יום לפני + החלון עצמו; ועוד הכנות ללידה ----
  var BOOK = 21;
  var TESTS = [
    ['Nuchal translucency and first trimester screening', 77, 97],
    ['Early anatomy scan', 84, 118],
    ['Triple screen', 112, 139],
    ['Late anatomy scan', 140, 174],
    ['Glucose tolerance test', 168, 202],
    ['GBS culture', 252, 265]
  ];
  var PREP = [
    ['Ask your doctor about supplements and your regular medications', 42, 'Israel\'s Ministry of Health recommends pregnancy supplements such as folic acid, iron, vitamin D and iodine – your doctor decides the dose and what suits you. Do not stop a regular medication on your own.'],
    ['Choose a hospital for the birth', 182, 'It helps to choose early: check the distance from home, and see on the hospital website how to sign up for a delivery room tour.'],
    ['Sign up for a delivery room tour', 210, 'Some hospitals ask you to sign up about 6 to 8 weeks before the birth. Tours are usually free.'],
    ['Buy an infant car seat and install it', 224, 'A baby under one year rides only in a rear-facing safety seat, and hospitals will not discharge a baby without one. Install it in advance following the manufacturer’s instructions.'],
    ['Pack your hospital bag', 238, 'ID cards for both of you, health fund card, pregnancy follow-up card and your test folder – plus clothes for the baby to go home in.']
  ];
  function events(L, t) {
    var out = [];
    function put(title, a, b, d) { if (diff(b || a, t) <= 0) out.push({ t: title, a: diff(a, t) > 0 ? t : a, b: b || a, d: d }); }
    TESTS.forEach(function (x) {
      var a = add(L, x[1]), b = add(L, x[2]);
      put('Ask for a referral and book: ' + x[0], add(a, -BOOK), null, 'This test fits between ' + g(a) + ' and ' + g(b) + '. Ask your doctor for a referral and book a place and time that suit you.');
      put(x[0] + ' – the right window', a, b, 'Your doctor or nurse sets the exact date of the test.');
    });
    PREP.forEach(function (x) { put(x[0], add(L, x[1]), null, x[2]); });
    put('Your due date – congratulations!', add(L, 280), null, 'Most births happen between week 37 and week 42.');
    out.sort(function (x, y) { return x.a - y.a; });
    return out;
  }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function gcal(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t)
      + '&dates=' + ymd(e.a) + '/' + ymd(add(e.b, 1)) + '&details=' + encodeURIComponent(e.d + '\nPregnancy calculator: https://hakelim.com/kelim/herayon/en/');
  }
  function esc(x) { return String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function ics(ev) {
    var now = new Date(), st = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//herayon//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    ev.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:hr-' + ymd(e.a) + '-' + i + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + st,
        'DTSTART;VALUE=DATE:' + ymd(e.a), 'DTEND;VALUE=DATE:' + ymd(add(e.b, 1)),
        'SUMMARY:' + esc(e.t), 'DESCRIPTION:' + esc(e.d + '\nPregnancy calculator: https://hakelim.com/kelim/herayon/en/'), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.t), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  function render(st) {
    var L = base(st), err = $('hr-err'), res = $('hr-res');
    err.textContent = '';
    if (!L) { err.textContent = 'Choose a date.'; res.hidden = true; return; }
    if (st.m === 'lmp' && (+st.c < 21 || +st.c > 40)) { err.textContent = 'Cycle length must be between 21 and 40 days.'; res.hidden = true; return; }
    var t = today(), ga = diff(L, t), edd = add(L, 280);
    if (st.m !== 'edd' && parse(st.d) > t) { err.textContent = 'The date you chose has not arrived yet. Please check it again.'; res.hidden = true; return; }
    if (ga > 300) { err.textContent = 'By this date the pregnancy would already be over. Please check the date.'; res.hidden = true; return; }
    var w = Math.floor(ga / 7), d = ga % 7, h = [];
    h.push('<div class="hr-big"><span class="lbl">Estimated due date</span><strong>' + g(edd) + '</strong><span class="hd">' + WD[edd.getDay()] + ' · ' + heb(edd) + '</span></div>');
    if (ga >= 0) {
      var pct = Math.min(100, Math.round(ga / 280 * 100)), r = 280 - ga;
      h.push('<p class="hr-now">You are in week <b>' + w + '</b>' + (d === 1 ? ' and one day' : d ? ' and <b>' + d + '</b> days' : '') + ' · ' + tri(w) + '</p>');
      h.push('<div class="hr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>');
      h.push('<p class="hr-left">' + (r > 0 ? 'About ' + Math.floor(r / 7) + ' weeks' + (r % 7 === 1 ? ' and one day' : r % 7 ? ' and ' + (r % 7) + ' days' : '') + ' to go until your due date.' : r === 0 ? 'Today is your due date. Congratulations!' : 'You are ' + (-r) + ' days past your due date. Your care team is following you closely.') + '</p>');
    } else {
      h.push('<p class="hr-now">By this calculation the pregnancy will begin in ' + (-ga) + ' days.</p>');
    }
    var wk = Math.max(4, Math.min(42, w));
    h.push('<a class="hr-week" href="/kelim/herayon/shavua-' + wk + '/"><span class="lbl">Your week</span><b>Week ' + wk + ' of pregnancy</b><span>' + (w < 4 ? 'Weekly pages start at week 4 – here is the first one' : 'What is happening with the baby, how you may feel, a tip, a kind word and a Torah thought') + ' ←</span></a>');
    h.push('<h3 class="hr-h3">Key dates</h3><ul class="hr-miles">');
    MILES.forEach(function (m) {
      var a = add(L, m[1]), b = m[2] ? add(L, m[2]) : null, past = diff(b || a, t) > 0;
      var wlab = 'Week ' + wd(Math.floor(m[1] / 7), m[1] % 7) + (m[2] ? '–' + wd(Math.floor(m[2] / 7), m[2] % 7) : '');
      h.push('<li' + (past ? ' class="past"' : '') + '><b>' + m[0] + '</b><span>' + (b ? g(a) + ' – ' + g(b) : g(a) + ' · ' + heb(a)) + '</span><small>' + wlab + '</small></li>');
    });
    h.push('</ul><p class="note">Your doctor or nurse sets the exact test dates. The ranges follow Israel’s Ministry of Health.</p>');
    var ev = events(L, t);
    if (ev.length) {
      h.push('<div class="hr-cal"><h3 class="hr-h3">Put it all in your calendar – once</h3>'
        + '<p>All tests and preparations go into your calendar with a reminder. Three weeks before each test you get a reminder to ask for a referral and book, so you have time to pick a place and time that suit you.</p>'
        + '<button type="button" class="btn btn-gold btn-block" id="hr-ics"><svg class="ic"><use href="#cal"/></svg> Add ' + ev.length + ' reminders to calendar'
        + '<p class="opt">Works with iPhone, Samsung, Outlook and Google Calendar on a computer. The file is created on your phone.</p>'
        + '<details class="hr-gl"><summary>Or add them one by one to Google Calendar</summary><ul>');
      ev.forEach(function (e) {
        h.push('<li><span>' + e.t + '<small>' + g(e.a) + '</small></span><a target="_blank" rel="noopener" href="' + gcal(e) + '">+ Add to calendar</a></li>');
      });
      h.push('</ul></details></div>');
    }
    var txt = (ga >= 0 && w >= 1 ? 'We are in week ' + w + ' of pregnancy! ' : '') + 'Due date: ' + g(edd) + ' (' + heb(edd) + '). Free pregnancy calculator: https://hakelim.com/kelim/herayon/en/';
    h.push('<div class="share-row"><a class="btn btn-gold btn-sm" id="hr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Share on WhatsApp</a></div>');
    h.push($('hr-mohel-tpl') ? $('hr-mohel-tpl').innerHTML : '');
    h.push('<p class="disclaimer">The date is an estimate. Most births happen between week 37 and week 42, and your doctor sets the exact date, usually by ultrasound.</p>');
    res.innerHTML = h.join('');
    res.hidden = false;
    var wa = $('hr-wa'); if (wa) wa.addEventListener('click', function () { if (window.toolUsed) window.toolUsed('herayon', { how: 'wa' }); });
    var ib = $('hr-ics');
    if (ib) ib.addEventListener('click', function () {
      var url = URL.createObjectURL(new Blob([ics(ev)], { type: 'text/calendar;charset=utf-8' }));
      if (/iP(hone|ad|od)/.test(navigator.userAgent)) { location.href = url; }
      else { var a = document.createElement('a'); a.href = url; a.download = 'herayon-yoman.ics'; document.body.appendChild(a); a.click(); a.remove(); }
      if (window.toolUsed) window.toolUsed('herayon', { how: 'ics', n: ev.length });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = { m: mode, d: $('hr-date').value, c: $('hr-cycle').value || 28, e: $('hr-emb').value };
    save(st); render(st);
    $('hr-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('herayon', { how: 'calc', mode: mode });
  });

  var sv0 = load();
  if (sv0 && sv0.d) {
    setMode(sv0.m || 'lmp'); $('hr-date').value = sv0.d; $('hr-cycle').value = sv0.c || 28; $('hr-emb').value = sv0.e || 5;
    render(sv0);
  } else setMode('lmp');
  window.hrCalc = { base: base, add: add, g: g, heb: heb, events: events, ics: ics };
})();
