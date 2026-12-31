/* "מה סוכם" (בדף התמלול): שליפה של תאריכים, שעות, סכומים וטלפונים מהתמלול, "להוסיף ליומן",
   והסתרת טלפונים ותעודות זהות לפני שיתוף. הכול בדפדפן, שום דבר לא נשלח לשרת.
   קישור "יומן גוגל" נפתח בגוגל רק כשלוחצים עליו. */
(function (root) {
  'use strict';

  // ---------- מספרים במילים ----------
  var UNITS = { 'Uno': 1, 'Uno': 1, 'Dos': 2, 'dos': 2, 'Años': 2, 'dos': 2, 'Lunes': 2, 'Dos': 2, 'tres': 3, 'shalosh': 3, 'tres': 3, 'Cuatro': 4, 'cuatro': 4, 'cuatro': 4, 'cinco': 5, 'cinco': 5, 'cinco': 5, 'seis': 6, 'seis': 6, 'seis': 6, 'Siete': 7, 'siete': 7, 'siete': 7, 'Ocho': 8, 'ocho': 8, 'Nueve': 9, 'nueve': 9, 'nueve': 9 };
  var TENS = { 'diez': 10, 'Diez': 10, 'diez': 10, 'veinte': 20, 'treinta': 30, 'Cuarenta': 40, 'Cincuenta': 50, 'sesenta': 60, 'Setenta': 70, 'ochenta': 80, 'noventa': 90, 'cien': 100, 'doscientos': 200 };
  var BIG = ['cientos', 'Alef', 'miles', 'dos mil', 'millón'];
  var NW = Object.keys(UNITS).concat(Object.keys(TENS), BIG).sort(function (a, b) { return b.length - a.length; }).join('|');
  function wordsToNumber(s) {
    var total = 0, cur = 0, last = 0, ok = false;
    String(s).trim().split(/[\s-]+/).forEach(function (w, i) {
      if (!known(w) && i === 0) w = w.replace(/^[ובהמל]+/, '');
      if (!known(w)) w = w.replace(/^ו/, '');
      if (!known(w)) return;
      ok = true;
      if (UNITS[w]) { cur += UNITS[w]; last = UNITS[w]; return; }
      if (TENS[w]) cur += TENS[w];
      else if (w === 'cientos') cur += last * 100 - last;
      else if (w === 'dos mil') total += 2000;
      else if (w === 'Alef' || w === 'miles') { total += (cur || 1) * 1000; cur = 0; }
      else if (w === 'millón') { total += (cur || 1) * 1e6; cur = 0; }
      last = 0;
    });
    return ok ? total + cur : 0;
  }
  function known(w) { return !!(UNITS[w] || TENS[w] || BIG.indexOf(w) >= 0); }

  // ---------- תאריכים ----------
  function day(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function plus(d, n) { var x = day(d); x.setDate(x.getDate() + n); return x; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function make(y, m, d) { var x = new Date(y, m - 1, d, 12); return x.getMonth() === m - 1 && x.getDate() === d ? x : null; }
  // בלי שנה: הפעם הקרובה שתבוא (כולל היום)
  function nextDM(m, d, base, y) {
    if (y) return make(y < 100 ? 2000 + y : y, m, d);
    var x = make(base.getFullYear(), m, d);
    return x && iso(x) >= iso(base) ? x : make(base.getFullYear() + 1, m, d);
  }
  var GM = { 'January': 1, 'February': 2, 'March': 3, 'Marte': 3, 'April': 4, 'May': 5, 'June': 6, 'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12 };
  var ORD = { 'Domingo': 1, 'Lunes': 2, 'Martes': 3, 'Miércoles': 4, 'Jueves': 5, 'Viernes': 6, 'sexto': 6, 'Séptimo': 7, 'octavo': 8, 'noveno': 9, 'décimo': 10 };
  var WD = { 'Domingo': 0, 'Lunes': 1, 'Martes': 2, 'Miércoles': 3, 'Jueves': 4, 'Viernes': 5, 'sexto': 5, 'Shabat': 6, 'U': 0, 'En el ': 1, 'C': 2, 'D': 3, 'Un ': 4, 'y': 5 };
  var HM = [['Tishrei', 'Tishri'], ['Marcheshvan|MarCheshvan|Cheshvan|Heshvan', 'Heshvan'], ['Kislev|Kislew', 'Kislev'], ['Tevet', 'Tevet'], ['shevet (tribu)', 'Shevat'], ['Adar (?:I|1|Aleph)(?![A-Za-z0-9])', 'Adar I'], ['Adar (?:II|2|Bet)(?![A-Za-z0-9])', 'Adar II'], ['Adar', 'Adar'], ['Nisan', 'Nisan'], ['Iyar', 'Iyar'], ['Sivan|Siwan', 'Sivan'], ['Tammuz', 'Tam'], ['Menachem Av|Av', 'Av'], ['Elul', 'Elul']];
  var GEM = 'אבגדהוזחטיכל';
  function gematria(s) {
    var t = s.replace(/["״'׳]/g, '');
    if (!/^([א-ט]|י[א-ד]?|טו|טז|י[ז-ט]|כ[א-ט]?|ל)$/.test(t)) return 0;
    return t.split('').reduce(function (n, c) { var i = GEM.indexOf(c); return n + (i < 9 ? i + 1 : i === 9 ? 10 : i === 10 ? 20 : 30); }, 0);
  }
  var hebFmt;
  function hebDate(dd, month, base) {
    try { hebFmt = hebFmt || new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }); } catch (e) { return null; }
    for (var i = 0; i < 400; i++) {
      var x = plus(base, i), p = hebFmt.formatToParts(x), d = 0, m = '';
      p.forEach(function (q) { if (q.type === 'day') d = +q.value; if (q.type === 'month') m = q.value; });
      var same = month === 'Tam' ? /^Tam/.test(m) : m === month || (month === 'Adar' && m === 'Adar II') || (/^Adar /.test(month) && m === 'Adar');
      if (same && d === dd) return x;
    }
    return null;
  }

  var B = '(^|[^א-ת])', E = '(?![א-ת])', PRE = '(?:[ושהכ]?(?:ב|ל|מ)?-?)';
  function each(text, re, fn) {
    var m; re.lastIndex = 0;
    while ((m = re.exec(text))) { fn(m); if (!m[0]) re.lastIndex++; }
  }
  function findDates(s, base) {
    var out = [];
    function add(at, raw, d, weak) {
      if (!d) return;
      if (out.some(function (o) { return at < o.at + o.raw.length && o.at < at + raw.length; })) return;
      out.push({ at: at, raw: raw.trim(), date: iso(d), weak: !!weak });
    }
    each(s, /(^|[^\d.\/])(\d{1,2})([.\/-])(\d{1,2})\3(\d{4}|\d{2})(?![\d])/g, function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), nextDM(+m[4], +m[2], base, +m[5]));
    });
    each(s, /((?:^|[^א-ת])(?:ו?[בלמ]-?|עד ה?-?|בתאריך |ה?תאריך ))(\d{1,2})[.\/](\d{1,2})(?![.\/]?\d)(?!\s?(?:%|אחוז|מיליון|אלף|₪|שקל|ש["״]ח|ק["״]מ|מטר|שעות|מהאנשים|מהסכום))/g, function (m) {
      add(m.index + m[1].length, m[2] + m[0].slice(m[1].length + m[2].length), nextDM(+m[3], +m[2], base));
    });
    var ords = Object.keys(ORD).join('|');
    each(s, new RegExp(B + PRE + '(\\d{1,2}|(?:(?:' + NW + '|ו)[\\s-]?){1,3}|' + ords + ')(?:\\s+(?:ב|ל|של )|\\s*[בל]-?)(' + Object.keys(GM).join('|') + ')' + E + '(?:\\s+(20\\d\\d))?', 'g'), function (m) {
      var d = /^\d/.test(m[2]) ? +m[2] : ORD[m[2].trim()] || wordsToNumber(m[2]);
      if (d < 1 || d > 31) return;
      add(m.index + m[1].length, m[0].slice(m[1].length), nextDM(GM[m[3]], d, base, m[4] ? +m[4] : 0));
    });
    HM.forEach(function (h) {
      each(s, new RegExp(B + '[ושהכלמ]?(?:ב-?)?([א-ל]["״\'׳]?[א-ט]?["״\'׳]?)\\s+(ב)?(?:' + h[0] + ')' + E, 'g'), function (m) {
        var mark = /["״'׳]/.test(m[2]), n = gematria(m[2]);
        if (!n || (!mark && !m[3]) || (h[1] === 'Av' && !mark)) return;
        add(m.index + m[1].length, m[0].slice(m[1].length), hebDate(n, h[1], base));
      });
    });
    var nextWeek = /(?:ב|ל)?שבוע הבא/.test(s);
    each(s, new RegExp(B + '[ושהכ]?(?:ב|ל|מ)?יום\\s+(ראשון|שני|שלישי|רביעי|חמישי|שישי|ששי|שבת|[א-ו][\'׳])' + E, 'g'), function (m) {
      weekday(m.index + m[1].length, m[0].slice(m[1].length), WD[m[2].replace(/['׳]/g, '')]);
    });
    each(s, new RegExp(B + '[וש]?(?:ב|ל|עד )(שבת|מוצ["״]ש|מוצאי שבת)' + E, 'g'), function (m) {
      weekday(m.index + m[1].length, m[0].slice(m[1].length), 6);
    });
    function weekday(at, raw, w) {
      var add0 = (w - base.getDay() + 7) % 7 || 7;
      if (nextWeek) add0 = 7 - base.getDay() + w;
      add(at, raw, plus(base, add0), true);
    }
    var rel = [['מחרתיים', 2], ['Mañana', 1], ['Hoy', 0]];
    rel.forEach(function (r) {
      each(s, new RegExp(B + '[ושהכלמ]{0,2}' + r[0] + E, 'g'), function (m) {
        // "היום" לבד הוא בדרך כלל דיבור רגיל, ולכן נרשם רק כשיש במשפט שעה
        if (!r[1] && !findTimes(s).length) return;
        add(m.index + m[1].length, m[0].slice(m[1].length), plus(base, r[1]), true);
      });
    });
    each(s, new RegExp(B + '[וש]?בעוד\\s+(יומיים|שבועיים|שבוע|(?:\\d{1,3}|(?:(?:' + NW + ')\\s?){1,2})\\s*(?:ימים|יום|שבועות))' + E, 'g'), function (m) {
      var t = m[2], n;
      if (t === '2 días') n = 2; else if (t === 'שבועיים') n = 14; else if (t === 'shavua (semana)') n = 7;
      else { n = /^\d/.test(t) ? parseInt(t, 10) : wordsToNumber(t.replace(/\s*(ימים|יום|שבועות)$/, '')); if (/שבועות$/.test(t)) n *= 7; }
      if (n) add(m.index + m[1].length, m[0].slice(m[1].length), plus(base, n), true);
    });
    out.sort(function (a, b) { return a.at - b.at; });
    // "ביום שלישי, 5 בינואר": התאריך המדויק מחליף את היום בשבוע שלידו
    return out.filter(function (o) { return !o.weak || !out.some(function (x) { return !x.weak && Math.abs(x.at - o.at) < 25; }); });
  }

  // ---------- שעות ----------
  var HW = { 'אחת עשרה': 11, 'אחד עשרה': 11, 'שתים עשרה': 12, 'שתיים עשרה': 12, 'שנים עשר': 12, 'Uno': 1, 'dos': 2, 'dos': 2, 'shalosh': 3, 'cuatro': 4, 'cinco': 5, 'seis': 6, 'siete': 7, 'Ocho': 8, 'nueve': 9, 'diez': 10 };
  var HWR = Object.keys(HW).sort(function (a, b) { return b.length - a.length; }).join('|');
  var PERIOD = '(בבוקר|בצהריים|בצהרים|אחר הצהריים|אחר הצהרים|אחרי הצהריים|אחה["״]צ|בערב|בלילה)';
  var NOT_HOUR = '(?!\\s?(?:מאות|אלף|אלפים|שקל|ש["״]ח|₪|אחוז|%|ימים|שנים|שבועות|דקות|אנשים|[.\\/:]\\d))';
  function hm(h, min, per) {
    if (per) {
      if (/ערב|אחר|אחרי|אחה/.test(per)) { if (h < 12) h += 12; }
      else if (/צהר/.test(per)) { if (h <= 4) h += 12; }
      else if (/לילה/.test(per)) { if (h >= 7 && h < 12) h += 12; else if (h === 12) h = 0; }
    } else if (h >= 1 && h <= 6) h += 12;   // "בשעה 4" הוא בדרך כלל אחר הצהריים
    return ('0' + h).slice(-2) + ':' + ('0' + min).slice(-2);
  }
  function findTimes(s) {
    var out = [];
    function num(t) { return /^\d/.test(t) ? +t : HW[t]; }
    function add(at, raw, h, min, per) {
      if (h === undefined || h > 23 || min > 59) return;
      if (out.some(function (o) { return at < o.at + o.raw.length && o.at < at + raw.length; })) return;
      var t = /^0\d/.test(raw.match(/\d+/) || '') && !per ? ('0' + h).slice(-2) + ':' + ('0' + min).slice(-2) : hm(h, min, per);
      out.push({ at: at, raw: raw.trim(), time: t });
    }
    function minutes(x) { return x === 'וחצי' ? 30 : x === 'ורבע' ? 15 : 0; }
    var per = '(?:\\s+' + PERIOD + ')?', frac = '(?:\\s+(וחצי|ורבע)' + E + ')?', H = '(\\d{1,2}|' + HWR + ')(?![\\dא-ת])';
    each(s, new RegExp('(^|[^\\d:.])(\\d{1,2}):([0-5]\\d)(?![\\d:])' + per, 'g'), function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), +m[2], +m[3], m[4]);
    });
    each(s, new RegExp(B + '[ושב]?רבע ל-?' + H + per, 'g'), function (m) {
      var h = num(m[2]); if (!h) return;
      var t = hm(h, 0, m[3]).split(':'); add(m.index + m[1].length, m[0].slice(m[1].length), (+t[0] + 23) % 24, 45, 'por la mañana');
    });
    // "בשעה עשר"
    each(s, new RegExp(B + '[ושהלמב]{0,2}(?:שעה)\\s*-?\\s*' + H + NOT_HOUR + frac + per, 'g'), function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), num(m[2]), minutes(m[3]), m[4]);
    });
    // "בעשר בבוקר", "ב-8 בערב"
    each(s, new RegExp(B + '[וש]?(?:ב|ל|עד )-?\\s?' + H + frac + '\\s+' + PERIOD, 'g'), function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), num(m[2]), minutes(m[3]), m[4]);
    });
    // "בעשר וחצי"
    each(s, new RegExp(B + '[וש]?ב-?(\\d{1,2}|' + HWR + ')\\s+(וחצי|ורבע)' + E + NOT_HOUR, 'g'), function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), num(m[2]), minutes(m[3]));
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }

  // ---------- סכומים ----------
  var CUR = '(שקלים|שקל|ש["״]ח|שח(?![א-ת])|₪|דולרים|דולר|\\$|יורו|אירו|€)';
  function sign(c) { return /דולר|\$/.test(c) ? '$' : /יורו|אירו|€/.test(c) ? '€' : '₪'; }
  function findSums(s) {
    var out = [];
    function add(at, raw, v, c) {
      if (!v) return;
      if (out.some(function (o) { return at < o.at + o.raw.length && o.at < at + raw.length; })) return;
      out.push({ at: at, raw: raw.trim(), value: v, cur: sign(c), text: v.toLocaleString('en-US') + ' ' + sign(c) });
    }
    function digits(n, mul) { return +n.replace(/,/g, '') * (mul ? (/מיליון/.test(mul) ? 1e6 : 1000) : 1); }
    each(s, new RegExp('(^|[^\\d.,])(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)\\s?(אלף|אלפים|מיליון)?\\s?' + CUR, 'g'), function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), digits(m[2], m[3]), m[4]);
    });
    each(s, /([₪$€])\s?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)/g, function (m) { add(m.index, m[0], digits(m[2]), m[1]); });
    each(s, new RegExp(B + '((?:[ובהמל]{0,2}(?:' + NW + ')(?![א-ת])[\\s-]?)+)\\s*' + CUR + E, 'g'), function (m) {
      add(m.index + m[1].length, m[0].slice(m[1].length), wordsToNumber(m[2]), m[3]);
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }

  // ---------- טלפונים ותעודות זהות ----------
  function phoneRe() { return /(^|[^\d])((?:\+?972[-\s]?|0)(?:5\d|7[2-9]|[23489])(?:[-.\s]?\d){7}|1[-\s]?[78]00(?:[-\s]?\d){6}|\*\d{4})(?!\d)/g; }
  function isId(d) {
    if (d.length !== 9 || /^0+$/.test(d)) return false;
    return d.split('').reduce(function (n, c, i) { var x = +c * (i % 2 + 1); return n + (x > 9 ? x - 9 : x); }, 0) % 10 === 0;
  }
  function findPhones(s) {
    var out = [];
    each(s, phoneRe(), function (m) { out.push({ at: m.index + m[1].length, raw: m[2], text: m[2].trim() }); });
    return out;
  }
  function mask(s) {
    return String(s)
      .replace(/((?:ת\.\s?ז\.?|ת["״]ז|תעודת[ -]ה?זהות|מספר ה?זהות)[^\d\n]{0,20})(\d(?:[- ]?\d){4,8})(?!\d)/g, '$1[número de identidad oculto]')
      .replace(phoneRe(), '$1[número de teléfono oculto]')
      .replace(/(^|[^\d])(\d(?:[- ]?\d){8})(?![- ]?\d)/g, function (all, p, n) { return isId(n.replace(/\D/g, '')) ? p + '[número de identidad oculto]' : all; });
  }

  // ---------- הכול יחד ----------
  function sentences(text) {
    var out = [];
    String(text).split(/\n+/).forEach(function (line) {
      line = line.replace(/^\s*\[[\d:]+\]\s*/, '').replace(/^\s*דובר \d+:\s*/, '');
      (line.match(/[^.?!]+(?:[.?!](?![\s]|$)[^.?!]*)*[.?!]*/g) || []).forEach(function (s) { if (s.trim()) out.push(s.trim()); });
    });
    return out;
  }
  function extract(text, base) {
    base = day(base || new Date());
    var res = { events: [], sums: [], phones: [] }, seen = {};
    sentences(text).forEach(function (s) {
      var dates = findDates(s, base), times = findTimes(s), used = [];
      dates.forEach(function (d) {
        var best = -1;
        times.forEach(function (t, i) { if (used.indexOf(i) < 0 && (best < 0 || Math.abs(t.at - d.at) < Math.abs(times[best].at - d.at))) best = i; });
        if (best >= 0) used.push(best);
        push({ date: d.date, time: best >= 0 ? times[best].time : '', said: d.raw + (best >= 0 ? ', ' + times[best].raw : ''), sentence: s });
      });
      times.forEach(function (t, i) { if (used.indexOf(i) < 0) push({ date: iso(base), time: t.time, said: t.raw, sentence: s, noDate: true }); });
      findSums(s).forEach(function (x) { res.sums.push({ text: x.text, sentence: s }); });
      findPhones(s).forEach(function (p) { if (!seen[p.text]) { seen[p.text] = 1; res.phones.push({ text: p.text, sentence: s }); } });
    });
    function push(e) { if (!res.events.some(function (x) { return x.date === e.date && x.time === e.time && x.sentence === e.sentence; })) res.events.push(e); }
    return res;
  }

  // ---------- יומן ----------
  function stamps(ev) {
    var d = ev.date.replace(/-/g, '');
    if (!ev.time) { var p = ev.date.split('-'); return { a: d, b: iso(plus(new Date(+p[0], p[1] - 1, +p[2]), 1)).replace(/-/g, ''), all: true }; }
    var x = ev.date.split('-'), t = ev.time.split(':'), end = new Date(+x[0], x[1] - 1, +x[2], +t[0] + 1, +t[1]);
    return { a: d + 'T' + t[0] + t[1] + '00', b: iso(end).replace(/-/g, '') + 'T' + ('0' + end.getHours()).slice(-2) + ('0' + end.getMinutes()).slice(-2) + '00' };
  }
  function title(ev) { var s = ev.sentence.replace(/\s+/g, ' '); return s.length > 60 ? s.slice(0, 57) + '…' : s; }
  function google(ev) {
    var s = stamps(ev);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title(ev)) + '&dates=' + s.a + '/' + s.b + '&details=' + encodeURIComponent(ev.sentence) + '&ctz=Asia/Jerusalem';
  }
  function icsText(t) { return String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
  // שורות ארוכות מקופלות לפי התקן (עד 75 בתים; כאן 35 תווים, כי אות עברית היא 2 בתים)
  function fold(l) { var out = []; while (l.length > 35) { var n = 35; if (/[\uD800-\uDBFF]/.test(l.charAt(n - 1))) n--; out.push(l.slice(0, n)); l = l.slice(n); } out.push(l); return out.join('\r\n '); }
  function ics(list, now) {
    var made = (now || new Date()).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tamlul-sikum//HE', 'CALSCALE:GREGORIAN'];
    list.forEach(function (ev, i) {
      var s = stamps(ev), v = s.all ? ';VALUE=DATE' : '';
      L.push('BEGIN:VEVENT', 'UID:' + made + '-' + i + '@hakelim.com', 'DTSTAMP:' + made, 'DTSTART' + v + ':' + s.a, 'DTEND' + v + ':' + s.b, 'SUMMARY:' + icsText(title(ev)), 'DESCRIPTION:' + icsText(ev.sentence), 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }

  var API = { wordsToNumber: wordsToNumber, findDates: findDates, findTimes: findTimes, findSums: findSums, findPhones: findPhones, mask: mask, extract: extract, google: google, ics: ics };
  if (typeof module === 'object' && module.exports) { module.exports = API; return; }

  // ---------- בדף ----------
  var $ = function (id) { return document.getElementById(id); };
  var sec = $('sk'), box = $('sk-out');
  if (!sec || !box) return;
  var DEMO = 'Hola, quería avisarle que la reunión se pasó al miércoles a las diez de la mañana. Mañana a las 4 de la tarde le llamo. El depósito es de 500 shékels, y el saldo es de mil doscientos shékels. Puede comunicarse conmigo por teléfono al 050-1234567.';
  var maskBoxes = [].slice.call(document.querySelectorAll('.tl-mask'));
  function masked() { return maskBoxes.some(function (c) { return c.checked; }); }
  root.tlMask = function (t) { return masked() ? mask(t) : t; };
  var source = 'transcript';   // 'transcript' | 'paste' | 'demo'
  function ev(how) { if (root.kelimEv) root.kelimEv('tamlul_export', { how: 'sikum_' + how }); }
  function transcript() {
    var parts = [];
    var out = $('tl-out'), multi = $('tl-multi');
    if (out && !out.hidden) [].forEach.call($('tl-text').querySelectorAll('p'), function (p) { parts.push(p.textContent); });
    else if (multi && !multi.hidden) [].forEach.call(multi.querySelectorAll('.tl-rowtext'), function (d) { parts.push(d.textContent); });
    return parts.join('\n');
  }
  function baseDate() { var v = $('sk-base').value.split('-'); return v.length === 3 ? new Date(+v[0], v[1] - 1, +v[2], 12) : new Date(); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function download(list, name) {
    var a = el('a');
    a.href = URL.createObjectURL(new Blob([ics(list)], { type: 'text/calendar;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function he(d) { return d.split('-').reverse().join('.'); }
  function summary(r) {
    var L = ['Lo acordado:'];
    r.events.forEach(function (e) { L.push('• ' + he(e.date) + (e.time ? ' a las ' + e.time : '') + ' – ' + e.sentence); });
    r.sums.forEach(function (x) { L.push('• Monto ' + x.text + ' – ' + x.sentence); });
    if (!masked()) r.phones.forEach(function (p) { L.push('• Teléfono ' + p.text); });
    var t = L.join('\n');
    return masked() ? mask(t) : t;
  }
  function field(label, type, value) {
    var l = el('label'); l.appendChild(el('span', '', label));
    var i = el('input'); i.type = type; i.value = value; l.appendChild(i);
    return { box: l, input: i };
  }
  function heading(t) { box.appendChild(el('h3', '', t)); }
  var current = '';
  function draw(text) {
    current = text;
    box.textContent = '';
    if (!text.trim()) return;
    if (masked()) text = mask(text);
    var r = extract(text, baseDate());
    if (source === 'demo') box.appendChild(el('p', 'note', 'Este es un ejemplo. Después de la transcripción, aparecerá aquí lo que se dijo en su grabación.'));
    if (!r.events.length && !r.sums.length && !r.phones.length) { box.appendChild(el('p', 'sk-none', 'No se encontraron fechas, horas, montos ni números de teléfono en el texto.')); return; }
    if (r.events.length) {
      heading('Fechas y horas');
      r.events.forEach(function (e) {
        var card = el('div', 'sk-card');
        card.appendChild(el('p', 'sk-said', e.said + (e.noDate ? ' (no se mencionó ninguna fecha, por favor revise)' : '')));
        card.appendChild(el('p', 'sk-s', e.sentence));
        var row = el('div', 'sk-row'), d = field('Fecha', 'date', e.date), t = field('Hora', 'time', e.time);
        var g = el('a', 'btn btn-gold btn-sm', 'Agregar a Google Calendar'); g.target = '_blank'; g.rel = 'noopener'; g.href = google(e);
        var f = el('button', 'btn btn-line btn-sm', 'Archivo de calendario (ics)'); f.type = 'button';
        d.input.addEventListener('change', function () { if (d.input.value) e.date = d.input.value; g.href = google(e); });
        t.input.addEventListener('change', function () { e.time = t.input.value; g.href = google(e); });
        g.addEventListener('click', function () { ev('google'); });
        f.addEventListener('click', function () { download([e], 'tazkoret-' + e.date + '.ics'); ev('ics'); });
        row.appendChild(d.box); row.appendChild(t.box); row.appendChild(g); row.appendChild(f);
        card.appendChild(row); box.appendChild(card);
      });
      if (r.events.length > 1) {
        var all = el('button', 'btn btn-line btn-sm sk-all', 'Todas las fechas en un solo archivo de calendario'); all.type = 'button';
        all.addEventListener('click', function () { download(r.events, 'ma-shesukam.ics'); ev('ics_all'); });
        box.appendChild(all);
      }
    }
    [['Montos', r.sums, false], ['Llamadas telefónicas', r.phones, true]].forEach(function (g) {
      if (!g[1].length) return;
      heading(g[0]);
      var ul = el('ul', 'sk-list');
      g[1].forEach(function (x) {
        var li = el('li'), b = el(g[2] ? 'a' : 'b', '', x.text);
        b.dir = 'ltr'; if (g[2]) b.href = 'tel:' + x.text.replace(/[^\d+*]/g, '');
        li.appendChild(b); li.appendChild(el('span', 'sk-s', x.sentence)); ul.appendChild(li);
      });
      box.appendChild(ul);
    });
    var bar = el('div'); box.appendChild(bar);
    if (root.HKResult) root.HKResult.bar(bar, {
      id: 'tamlul-sikum', tool: 'tamlul', title: 'Lo acordado', sensitive: true,
      text: function () { return summary(r); },
      sheet: function () { var w = el('div'); w.appendChild(el('h1', '', 'Lo acordado')); var p = el('p', '', summary(r)); p.style.whiteSpace = 'pre-wrap'; w.appendChild(p); return w; }
    });
  }

  var timer = null, shown = '';
  function auto() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var t = transcript();
      if (!t.trim() || t === shown) return;
      shown = t; source = 'transcript'; draw(t);
      $('sk-jump').hidden = false;
      var r = extract(t, baseDate());
      if (r.events.length || r.sums.length || r.phones.length) ev('found');
    }, 250);
  }
  if (root.MutationObserver) [$('tl-text'), $('tl-rows'), $('tl-out'), $('tl-multi')].forEach(function (n) {
    if (n) new MutationObserver(auto).observe(n, n.id === 'tl-out' || n.id === 'tl-multi' ? { attributes: true, attributeFilter: ['hidden'] } : { childList: true, subtree: true, characterData: true });
  });
  $('sk-base').value = iso(new Date());
  $('sk-base').addEventListener('change', function () { draw(current); });
  $('sk-go').addEventListener('click', function () {
    var p = $('sk-paste').value;
    source = p.trim() ? 'paste' : 'transcript';
    var t = p.trim() ? p : transcript();
    if (!t.trim()) { box.textContent = ''; box.appendChild(el('p', 'sk-none', 'Todavía no hay texto. Transcriba una grabación arriba o pegue el texto aquí.')); return; }
    draw(t); ev('run');
  });
  $('sk-demo').addEventListener('click', function () { source = 'demo'; draw(DEMO); });
  maskBoxes.forEach(function (c) {
    c.addEventListener('change', function () {
      maskBoxes.forEach(function (x) { x.checked = c.checked; });
      // tamlul.js מצייר את הטקסט מחדש (ודרך window.tlMask מסתיר גם בהעתקה, בוורד, ב-PDF ובווטסאפ)
      [$('tl-stamps'), $('tl-stamps-m')].forEach(function (s) { if (s) s.dispatchEvent(new Event('change')); });
      if (current) draw(source === 'transcript' ? transcript() || current : current);
      ev(c.checked ? 'mask_on' : 'mask_off');
    });
  });
})(typeof window !== 'undefined' ? window : this);
