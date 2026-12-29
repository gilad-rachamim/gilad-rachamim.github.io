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
  var WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

  // תאריך עברי (כמו ב-taarichim.js)
  var fmt; try { fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  var MON = { tishri: 'тишрея', tishrei: 'тишрея', heshvan: 'хешвана', cheshvan: 'хешвана', kislev: 'кислева', tevet: 'тевета', shevat: 'швата', 'adar i': 'адара I', 'adar ii': 'адара II', adar: 'адара', nisan: 'нисана', iyar: 'ияра', sivan: 'сивана', tamuz: 'тамуза', av: 'ава', elul: 'элула' };
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hunds = ['', 'ק', 'ר', 'ש', 'ת'];
    var s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function heb(d) {
    if (!fmt) return '';
    var o = {}; fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    var m = (o.month || '').toLowerCase();
    return o.day + ' ' + (MON[m] || m) + ' ' + o.year;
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
  function tri(w) { return w < 13 ? 'Первый триместр' : w < 28 ? 'Второй триместр' : 'Третий триместр'; }
  function wd(w, d) { return w + (d ? '+' + d : ''); }

  // דפי השבוע: באנר קטן לפי מה שנשמר
  var mine = document.getElementById('hr-mine');
  if (mine) {
    var sv = load(), L = sv && base(sv);
    if (L) {
      var ga = diff(L, today()), w = Math.floor(ga / 7), here = +mine.getAttribute('data-week');
      if (ga >= 0 && ga <= 300) {
        mine.innerHTML = w === here ? 'По вашему калькулятору – это ваша неделя сейчас 💛'
          : 'По вашему калькулятору у вас неделя ' + w + (w >= 4 && w <= 42 ? '. <a class="gold" href="/kelim/herayon/shavua-' + w + '/">Страница недели ' + w + '</a>' : '');
        mine.hidden = false;
      }
    }
  }

  var form = document.getElementById('hr-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = 'lmp';
  var LBL = { lmp: 'Первый день последней менструации', edd: 'Предполагаемая дата родов от врача', ivf: 'Дата переноса эмбриона' };
  function setMode(m) {
    mode = m;
    [].forEach.call($('hr-mode').querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    $('hr-date-l').textContent = LBL[m];
    [].forEach.call(form.querySelectorAll('[data-for]'), function (el) { el.hidden = el.getAttribute('data-for') !== m; });
  }
  $('hr-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMode(b.getAttribute('data-m')); });

  var MILES = [
    ['Воротниковое пространство и скрининг первого триместра', 77, 97],
    ['Конец первого триместра', 91],
    ['Ранний обзорный скрининг органов', 84, 118],
    ['Тройной тест', 112, 139],
    ['Поздний обзорный скрининг органов', 140, 174],
    ['Тест на толерантность к глюкозе', 168, 202],
    ['Начало третьего триместра', 196],
    ['Посев на GBS', 252, 265],
    ['37-я неделя – с этого момента роды своевременные', 259],
    ['Предполагаемая дата родов (40-я неделя)', 280],
    ['42-я неделя – врачи обсудят с вами дальнейшие действия', 294]
  ];
  MILES.sort(function (a, b) { return a[1] - b[1]; });

  // ---- שיבוץ ביומן: בדיקה = תזכורת לקבוע תור 21 יום לפני + החלון עצמו; ועוד הכנות ללידה ----
  var BOOK = 21;
  var TESTS = [
    ['Воротниковое пространство и скрининг первого триместра', 77, 97],
    ['Ранний обзорный скрининг органов', 84, 118],
    ['Тройной тест', 112, 139],
    ['Поздний обзорный скрининг органов', 140, 174],
    ['Тест на толерантность к глюкозе', 168, 202],
    ['Посев на GBS', 252, 265]
  ];
  var PREP = [
    ['Спросить врача о пищевых добавках и постоянных лекарствах', 42, 'Министерство здравоохранения рекомендует при беременности такие добавки, как фолиевая кислота, железо, витамин D и йод, – дозу и то, что подходит вам, определяет врач. Постоянные лекарства не прекращают самостоятельно.'],
    ['Выбрать роддом', 182, 'Стоит выбрать заранее: проверить расстояние от дома и узнать на сайте больницы, как записаться на экскурсию в родильное отделение.'],
    ['Записаться на экскурсию в родильное отделение', 210, 'В некоторых больницах просят записываться за 6–8 недель до родов. Экскурсии обычно бесплатные.'],
    ['Купить автолюльку и установить в машине', 224, 'Ребёнка до года возят только в кресле, повёрнутом спинкой по направлению движения, и больница не выписывает младенца без кресла. Установите заранее по инструкции производителя.'],
    ['Собрать сумку в роддом', 238, 'Удостоверения личности вас обоих, карточка больничной кассы, карта наблюдения беременности и папка с проверками, а также одежда для ребёнка на выписку.']
  ];
  function events(L, t) {
    var out = [];
    function put(title, a, b, d) { if (diff(b || a, t) <= 0) out.push({ t: title, a: diff(a, t) > 0 ? t : a, b: b || a, d: d }); }
    TESTS.forEach(function (x) {
      var a = add(L, x[1]), b = add(L, x[2]);
      put('Взять направление и записаться: ' + x[0], add(a, -BOOK), null, 'Проверка проводится между ' + g(a) + ' и ' + g(b) + '. Возьмите у врача направление и запишитесь в удобном вам месте и в удобное время.');
      put(x[0] + ' – подходящее время', a, b, 'Точный срок проверки определяют с врачом или медсестрой.');
    });
    PREP.forEach(function (x) { put(x[0], add(L, x[1]), null, x[2]); });
    put('Предполагаемая дата родов – в добрый час!', add(L, 280), null, 'Большинство родов происходит между 37-й и 42-й неделей.');
    out.sort(function (x, y) { return x.a - y.a; });
    return out;
  }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function gcal(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t)
      + '&dates=' + ymd(e.a) + '/' + ymd(add(e.b, 1)) + '&details=' + encodeURIComponent(e.d + '\nКалькулятор беременности: https://hakelim.com/kelim/herayon/');
  }
  function esc(x) { return String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function ics(ev) {
    var now = new Date(), st = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//herayon//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    ev.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:hr-' + ymd(e.a) + '-' + i + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + st,
        'DTSTART;VALUE=DATE:' + ymd(e.a), 'DTEND;VALUE=DATE:' + ymd(add(e.b, 1)),
        'SUMMARY:' + esc(e.t), 'DESCRIPTION:' + esc(e.d + '\nКалькулятор беременности: https://hakelim.com/kelim/herayon/'), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.t), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  function render(st) {
    var L = base(st), err = $('hr-err'), res = $('hr-res');
    err.textContent = '';
    if (!L) { err.textContent = 'Выберите дату.'; res.hidden = true; return; }
    if (st.m === 'lmp' && (+st.c < 21 || +st.c > 40)) { err.textContent = 'Длина цикла – от 21 до 40 дней.'; res.hidden = true; return; }
    var t = today(), ga = diff(L, t), edd = add(L, 280);
    if (st.m !== 'edd' && parse(st.d) > t) { err.textContent = 'Выбранная дата ещё не наступила. Проверьте её.'; res.hidden = true; return; }
    if (ga > 300) { err.textContent = 'По этой дате беременность уже завершилась. Проверьте дату.'; res.hidden = true; return; }
    var w = Math.floor(ga / 7), d = ga % 7, h = [];
    h.push('<div class="hr-big"><span class="lbl">Предполагаемая дата родов</span><strong>' + g(edd) + '</strong><span class="hd">' + WD[edd.getDay()] + ' · ' + heb(edd) + '</span></div>');
    if (ga >= 0) {
      var pct = Math.min(100, Math.round(ga / 280 * 100)), r = 280 - ga;
      h.push('<p class="hr-now">Ваша неделя: <b>' + w + '</b>' + (d === 1 ? ' и 1 день' : d ? ' и <b>' + d + '</b> дн.' : '') + ' · ' + tri(w) + '</p>');
      h.push('<div class="hr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>');
      h.push('<p class="hr-left">' + (r > 0 ? 'Осталось ещё около ' + Math.floor(r / 7) + ' нед.' + (r % 7 === 1 ? ' и 1 день' : r % 7 ? ' и ' + (r % 7) + ' дн.' : '') + ' до предполагаемой даты.' : r === 0 ? 'Сегодня предполагаемая дата родов. В добрый час!' : 'Прошло ' + (-r) + ' дн. после предполагаемой даты. Врачи внимательно за вами наблюдают.') + '</p>');
    } else {
      h.push('<p class="hr-now">По расчёту беременность начнётся через ' + (-ga) + ' дн.</p>');
    }
    var wk = Math.max(4, Math.min(42, w));
    h.push('<a class="hr-week" href="/kelim/herayon/shavua-' + wk + '/"><span class="lbl">Ваша неделя</span><b>Неделя ' + wk + ' беременности</b><span>' + (w < 4 ? 'Страницы недель начинаются с 4-й – вот первая' : 'Что происходит с малышом, что вы чувствуете, совет, доброе слово и мысль из Торы') + ' ←</span></a>');
    h.push('<h3 class="hr-h3">Важные даты</h3><ul class="hr-miles">');
    MILES.forEach(function (m) {
      var a = add(L, m[1]), b = m[2] ? add(L, m[2]) : null, past = diff(b || a, t) > 0;
      var wlab = 'Неделя ' + wd(Math.floor(m[1] / 7), m[1] % 7) + (m[2] ? '–' + wd(Math.floor(m[2] / 7), m[2] % 7) : '');
      h.push('<li' + (past ? ' class="past"' : '') + '><b>' + m[0] + '</b><span>' + (b ? g(a) + ' – ' + g(b) : g(a) + ' · ' + heb(a)) + '</span><small>' + wlab + '</small></li>');
    });
    h.push('</ul><p class="note">Сроки проверок определяют с врачом или медсестрой. Интервалы – по данным Министерства здравоохранения.</p>');
    var ev = events(L, t);
    if (ev.length) {
      h.push('<div class="hr-cal"><h3 class="hr-h3">Всё в календарь – одним разом</h3>'
        + '<p>Все проверки и приготовления попадут в ваш календарь с напоминанием. За три недели до каждой проверки придёт напоминание взять направление и записаться – так будет время выбрать удобные место и час.</p>'
        + '<button type="button" class="btn btn-gold btn-block" id="hr-ics"><svg class="ic"><use href="#cal"/></svg> Добавить напоминания (' + ev.length + ') в календарь</button>'
        + '<p class="opt">Подходит для iPhone, Samsung, Outlook и Google Календаря на компьютере. Файл создаётся в вашем телефоне.</p>'
        + '<details class="hr-gl"><summary>Или добавить по одному в Google Календарь</summary><ul>');
      ev.forEach(function (e) {
        h.push('<li><span>' + e.t + '<small>' + g(e.a) + '</small></span><a target="_blank" rel="noopener" href="' + gcal(e) + '">+ в календарь</a></li>');
      });
      h.push('</ul></details></div>');
    }
    var txt = (ga >= 0 && w >= 1 ? 'У нас ' + w + '-я неделя беременности! ' : '') + 'Предполагаемая дата родов: ' + g(edd) + ' (' + heb(edd) + '). Бесплатный калькулятор беременности: https://hakelim.com/kelim/herayon/';
    h.push('<div class="share-row"><a class="btn btn-gold btn-sm" id="hr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Поделиться в WhatsApp</a></div>');
    h.push($('hr-mohel-tpl') ? $('hr-mohel-tpl').innerHTML : '');
    h.push('<p class="disclaimer">Дата – это оценка. Большинство родов происходит между 37-й и 42-й неделей, а точную дату определяет врач, обычно по УЗИ.</p>');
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
