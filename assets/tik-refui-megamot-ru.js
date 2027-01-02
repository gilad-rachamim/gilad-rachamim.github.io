// התיק הרפואי: חישובים טהורים (מגמות, לפני ואחרי, מלאי, דפוסים, תקציר למטפל, קריאת סיכום רפואי).
// בלי DOM ובלי רשת. נטען גם ב-node לבדיקות. לא מפרש ולא ממליץ – רק סופר ומנסח שאלות לרופא.
(function (root) {
  'use strict';
  var DAY = 864e5;
  var METRICS = [
    { id: 'mood', name: 'Настроение', good: 'up' }, { id: 'sleep', name: 'Сон', good: 'up' },
    { id: 'pain', name: 'Боль', good: 'down' }, { id: 'anxiety', name: 'Тревога', good: 'down' },
    { id: 'func', name: 'Повседневная активность', good: 'up' }, { id: 'energy', name: 'Энергия', good: 'up' }
  ];
  var HELP = { yes: 'Помогает', some: 'Немного помогает', no: 'Не помогает', harm: 'Вредит' };
  var CHANGE = { start: 'Начало', up: 'Повышение дозы', down: 'Снижение дозы', stop: 'Отмена' };

  function iso(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function num(s) { var p = String(s || '').slice(0, 10).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function fromNum(n) { return new Date(n * DAY).toISOString().slice(0, 10); }
  function he(s) { if (!s) return ''; var p = String(s).slice(0, 10).split('-'); return +p[2] + '.' + +p[1] + '.' + p[0].slice(2); }
  function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function r1(x) { return x === null ? null : Math.round(x * 10) / 10; }
  // מעקבים אישיים (profile.custom). בלי type = סולם 0–10, כמו המדדים הישנים
  function custom(state) { return (state.profile && state.profile.custom) || []; }
  function isScale(t) { return !t.type || t.type === 'scale'; }
  function metrics(state) { return METRICS.concat(custom(state).filter(isScale)); }
  function metric(state, id) { return metrics(state).filter(function (m) { return m.id === id; })[0]; }

  // ערך יומי: ממוצע כל הרישומים של אותו יום
  function series(logs, id) {
    var by = {};
    (logs || []).forEach(function (l) { var v = l.values && l.values[id]; if (typeof v === 'number') (by[num(l.date)] = by[num(l.date)] || []).push(v); });
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (d) { return [d, r1(avg(by[d]))]; });
  }
  function between(s, a, b) { return s.filter(function (p) { return p[0] >= a && p[0] <= b; }).map(function (p) { return p[1]; }); }

  // dir: 'better' | 'worse' | 'same' | 'few'. na / nb = כמה רישומים (ימים) בכל צד
  var MIN_SIDE = 3, MIN_MED = 4;
  function few(prev, cur) { return { dir: 'few', a: r1(avg(prev)), b: r1(avg(cur)), na: prev.length, nb: cur.length }; }
  function compare(prev, cur, good) {
    var a = r1(avg(prev)), b = r1(avg(cur));
    if (a === null || b === null) return few(prev, cur);
    var d = b - a;
    // בלי כיוון ('none'): רק עלה / ירד, בלי "הוטב" או "הוחמר"
    var dir = Math.abs(d) < 0.8 ? 'same' : good === 'none' ? (d > 0 ? 'up' : 'down') : ((d > 0) === (good !== 'down') ? 'better' : 'worse');
    return { dir: dir, a: a, b: b, na: prev.length, nb: cur.length };
  }
  function enough(prev, cur, min) { return prev.length >= min && cur.length >= min; }
  // 14 הימים האחרונים מול 14 שלפניהם; פחות מ-3 רישומים באחד הצדדים = אין מספיק נתונים
  function trend(logs, m, today) {
    var t = num(today || iso()), s = series(logs, m.id);
    var cur = between(s, t - 13, t), prev = between(s, t - 27, t - 14);
    return enough(prev, cur, MIN_SIDE) ? compare(prev, cur, m.good) : few(prev, cur);
  }
  // מילים בלי חצים: הכיוון של המספר (עלייה / ירידה) נפרד מהמשמעות (הוטב / הוחמר)
  var ARROW = { better: 'Лучше', worse: 'Хуже', same: 'Стабильно', few: 'Недостаточно данных', up: 'Выше', down: 'Ниже' };
  function has(v) { return v !== null && v !== undefined && v !== ''; }
  function moveText(r) {
    if (r.dir === 'few' || !has(r.a) || !has(r.b)) return '';
    return +r.b === +r.a ? 'без изменений: ' + r.a : (+r.b > +r.a ? 'Рост' : 'Снижение') + ' с ' + r.a + ' до ' + r.b;
  }
  // medChange: ההשוואה היא סביב שינוי בתרופה ("לפני" / "מאז")
  function countText(r, medChange) {
    if (!has(r.na) || !has(r.nb)) return '';
    return medChange ? '(' + r.na + ' зап. до, ' + r.nb + ' после)' : '(записей: ' + r.na + ' раньше, ' + r.nb + ' недавно)';
  }
  function changeText(r) {
    var dir = ARROW[r.dir] ? r.dir : 'few', move = moveText(r);
    return [move ? (dir === 'up' || dir === 'down' ? move : move + ' · ' + ARROW[dir]) : ARROW[dir], countText(r)].filter(Boolean).join(' ');
  }
  // ספירה במקום פסק דין אחד
  function tallyText(list) {
    var n = { better: 0, worse: 0, same: 0, few: 0 }, total = 0;
    var judged = (list || []).filter(function (t) { return t.dir !== 'up' && t.dir !== 'down'; });
    if (!judged.length && (list || []).length) return 'Показаны только цифры';
    judged.forEach(function (t) {
      var dir = n[t.dir] === undefined ? 'few' : t.dir;
      n[dir]++;
      if (dir !== 'few') total = Math.max(total, (+t.na || 0) + (+t.nb || 0));
    });
    if (!n.better && !n.worse && !n.same) return ARROW.few;
    var out = [
      n.better === 1 ? '1 показатель улучшился' : n.better + ' пок. улучшились',
      n.worse === 1 ? '1 ухудшился' : n.worse + ' ухудшились',
      n.same === 1 ? '1 без изменений' : n.same + ' без изменений'
    ];
    if (n.few) out.push((n.few === 1 ? 'по одному' : 'по ' + n.few) + ' мало данных');
    return out.join(', ') + (total ? ' (не более ' + total + ' записей на показатель)' : '');
  }
  function overall(list) {
    var b = 0, w = 0, s = 0;
    list.forEach(function (t) { if (t.dir === 'better') b++; else if (t.dir === 'worse') w++; else if (t.dir === 'same') s++; });
    if (!b && !w && !s) return 'few';
    return b > w ? 'better' : w > b ? 'worse' : 'same';
  }

  function relMetrics(state, med) {
    var ids = med.metrics && med.metrics.length ? med.metrics : null;
    if (!ids) { var d = byId(state.doctors, med.doctorId); ids = d && d.metrics && d.metrics.length ? d.metrics : shown(state); }
    return ids.map(function (i) { return metric(state, i); }).filter(Boolean);
  }
  function shown(state) { var s = state.profile && state.profile.metrics; return s && s.length ? s : METRICS.map(function (m) { return m.id; }); }
  function byId(a, id) { return (a || []).filter(function (x) { return x.id === id; })[0]; }
  function changesOf(state, medId) { return (state.changes || []).filter(function (c) { return c.medId === medId; }).sort(function (a, b) { return num(a.date) - num(b.date); }); }
  function sideEffects(state, medId, since) {
    var set = {};
    (state.medlog || []).forEach(function (l) { if (l.medId === medId && (!since || num(l.date) >= num(since))) (l.side || []).forEach(function (x) { set[x] = 1; }); });
    return Object.keys(set);
  }
  function lastHelp(state, medId) {
    var l = (state.medlog || []).filter(function (x) { return x.medId === medId && x.help; }).sort(function (a, b) { return num(b.date) - num(a.date); })[0];
    return l ? l.help : '';
  }
  function weeksText(days) { if (days < 14) return days + ' дн.'; return Math.round(days / 7) + ' нед.'; }

  var BA_NOTE = 'Это ваши цифры, а не вывод. Не меняйте и не отменяйте лекарство без врача.';
  // תרופות אחרות שהתחילו, הופסקו או שונו באותו חלון
  function otherChanged(state, med, from, to) {
    var inside = function (d) { return !!d && num(d) >= from && num(d) <= to; };
    return (state.meds || []).filter(function (m) {
      if (m.id === med.id || m.kind === 'treatment') return false;
      return inside(m.start) || inside(m.stop) || changesOf(state, m.id).some(function (c) { return inside(c.date); });
    }).map(function (m) { return m.name; });
  }

  // לפני ואחרי: 3 שבועות לפני השינוי האחרון מול מאז
  function beforeAfter(state, med, today) {
    var ch = changesOf(state, med.id), last = ch[ch.length - 1];
    var date = last ? last.date : med.start;
    if (!date) return null;
    var c = num(date), t = num(today || iso());
    var rows = relMetrics(state, med).map(function (m) {
      var s = series(state.logs, m.id), before = between(s, c - 21, c - 1), after = between(s, c, t);
      var r = enough(before, after, MIN_MED) ? compare(before, after, m.good) : few(before, after);
      r.name = m.name; r.id = m.id; return r;
    });
    var type = last ? last.type : 'start';
    var what = type === 'start' ? 'начат препарат ' + med.name : type === 'up' ? 'доза препарата ' + med.name + ' увеличена' : type === 'down' ? 'доза препарата ' + med.name + ' уменьшена' : 'отменён препарат ' + med.name;
    var moved = rows.filter(function (r) { return r.dir === 'worse'; }).concat(rows.filter(function (r) { return r.dir === 'better'; })).slice(0, 2);
    var facts = moved.map(function (r) { return r.name + ': ' + moveText(r) + ' ' + countText(r, true); }).join(', ');
    var side = sideEffects(state, med.id, date);
    var also = otherChanged(state, med, c - 21, t);
    var q = 'С тех пор как ' + what + ' (срок: ' + weeksText(Math.max(0, t - c)) + ')' +
      (facts ? ' – ' + facts : rows.some(function (r) { return r.dir === 'same'; }) ? ' – без явных изменений в показателях' : '') +
      (also.length ? '. За это же время изменилось также: ' + also.join(', ') : '') +
      (side.length ? '. Побочные эффекты, которые были записаны: ' + side.join(', ') : '') +
      (type === 'stop' ? '. Как вы считаете: продолжать без него, вернуться к нему или попробовать другое?' : '. Как вы считаете: оставить, изменить дозу или заменить?');
    return { date: date, type: type, rows: rows, side: side, also: also, question: q };
  }

  function stock(med, today) {
    var per = +med.perDay, have = med.pillsLeft;
    if (!per || have === undefined || have === null || have === '' || !med.leftDate || med.stop) return null;
    var left = Math.max(0, +have - per * Math.max(0, num(today || iso()) - num(med.leftDate)));
    var days = Math.floor(left / per);
    return { days: days, askBy: fromNum(num(today || iso()) + Math.max(0, days - 3)), low: days <= 7 };
  }

  // ---------- תזכורות לתרופות: שעות, ימים וקובץ יומן. הכול נוצר בטלפון, שום דבר לא נשלח ----------
  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  var BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var QUICK = [['Утро', ['08:00']], ['Полдень', ['13:00']], ['Вечер', ['20:00']], ['Ночь', ['22:00']], ['Два раза в день', ['08:00', '20:00']]];
  function cleanTimes(a) { return (Array.isArray(a) ? a : []).filter(function (t, i, all) { return typeof t === 'string' && TIME_RE.test(t) && all.indexOf(t) === i; }).sort(); }
  function cleanDays(a) { return (Array.isArray(a) ? a : []).map(Number).filter(function (d, i, all) { return d >= 0 && d <= 6 && d === Math.floor(d) && all.indexOf(d) === i; }).sort(); }
  // ניחוש שעות מתוך מה שנכתב ב"מתי לוקחים". כשלא ברור (לפי הצורך, פעם בשבוע) לא מנחשים
  function timesFromWhen(text) {
    var s = String(text || '');
    if (/לפי הצורך|בעת הצורך|בשעת הצורך|במקרה|בשבוע|בחודש|SOS/i.test(s)) return [];
    var out = (s.match(/\d{1,2}:\d{2}/g) || []).map(function (t) { return t.length === 4 ? '0' + t : t; });
    if (out.length) return cleanTimes(out);
    if (/בוקר/.test(s)) out.push('08:00');
    if (/צהר/.test(s)) out.push('13:00');
    if (/ערב/.test(s)) out.push('20:00');
    if (/לילה|שינה/.test(s)) out.push('22:00');
    if (/פעמיים ביום|פעמיים/.test(s) && out.length < 2) out = ['08:00', '20:00'];
    return cleanTimes(out);
  }
  // רשומה ישנה בלי שעות: לפי הטקסט. רשימה ריקה שנשמרה = המשתמש ביטל
  function medTimes(med) { return Array.isArray(med.times) ? cleanTimes(med.times) : timesFromWhen(med.when); }
  function remindTimes(med) { return med.stop || med.remind === false ? [] : medTimes(med); }
  function weekdayOf(date) { return new Date(num(date) * DAY).getUTCDay(); }
  function onDay(med, date) { var d = cleanDays(med.days); return !d.length || d.indexOf(weekdayOf(date)) >= 0; }
  function dueToday(state, today) {
    var out = [];
    (state.meds || []).forEach(function (m) {
      if ((m.start && num(m.start) > num(today)) || !onDay(m, today)) return;
      remindTimes(m).forEach(function (t) { out.push({ med: m, time: t, key: cleanId(m.id) + '-' + t.replace(':', '') }); });
    });
    return out.sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
  }
  function renewal(med, today) {
    var s = med.kind === 'treatment' ? null : stock(med, today);
    return s ? { days: s.days, low: s.low, askBy: s.askBy, out: fromNum(num(today) + s.days) } : null;
  }
  function firstDay(med, today) {
    var n = med.start && num(med.start) > num(today) ? num(med.start) : num(today);
    for (var i = 0; i < 7; i++) if (onDay(med, fromNum(n + i))) return fromNum(n + i);
    return fromNum(n);
  }
  function rrule(med) {
    var d = cleanDays(med.days);
    return d.length && d.length < 7 ? 'FREQ=WEEKLY;BYDAY=' + d.map(function (x) { return BYDAY[x]; }).join(',') : 'FREQ=DAILY';
  }
  function compact(date) { return date.replace(/-/g, ''); }
  function floating(date, time) { return compact(date) + 'T' + time.replace(':', '') + '00'; }
  var QUIET = 'Личное напоминание';
  function medLabel(med, noName) { return noName ? QUIET : String(med.name || 'Лекарство') + (med.dose ? ' ' + med.dose : ''); }
  function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n|\r/g, '\\n'); }
  // שורה בקובץ יומן עד 75 בתים; אות עברית היא 2 בתים ולא חותכים באמצע אות
  function fold(line) {
    var out = '', size = 0;
    Array.from(line).forEach(function (ch) {
      var c = ch.codePointAt(0), n = c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
      if (size + n > 75) { out += '\r\n '; size = 1; }
      out += ch; size += n;
    });
    return out;
  }
  // opts: {today, now (Date), noName, only (מזהה תרופה אחת), url}
  function medsIcs(meds, opts) {
    opts = opts || {};
    var today = opts.today || iso(), now = opts.now || new Date();
    var dtstamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    var seq = Math.max(0, Math.floor((now.getTime() - Date.UTC(2026, 0, 1)) / 60000));
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//tik-refui//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    var res = { take: 0, renew: 0, cancelled: 0, stopped: [], meds: [] };
    function event(uid, when, title, extra, alarm) {
      lines.push('BEGIN:VEVENT', 'UID:' + uid + '@hakelim.com', 'DTSTAMP:' + dtstamp, 'SEQUENCE:' + seq);
      lines = lines.concat(when);
      if (opts.noName) title = QUIET;
      lines.push('SUMMARY:' + icsText(title));
      if (opts.url && !opts.noName) lines.push('DESCRIPTION:' + icsText('Создано в личной медицинской карте: ' + opts.url));
      lines = lines.concat(extra || []);
      if (alarm) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(title), 'TRIGGER:' + alarm, 'END:VALARM');
      lines.push('END:VEVENT');
    }
    function allDay(date) { return ['DTSTART;VALUE=DATE:' + compact(date), 'DTEND;VALUE=DATE:' + compact(fromNum(num(date) + 1)), 'TRANSP:TRANSPARENT']; }
    (meds || []).forEach(function (m) {
      var id = cleanId(m.id);
      if (!id || (opts.only && id !== opts.only)) return;
      var label = medLabel(m, opts.noName), times = remindTimes(m), r = renewal(m, today), start = firstDay(m, today), cancelled = 0;
      times.forEach(function (t) {
        event('trm-' + id + '-' + t.replace(':', ''), ['DTSTART:' + floating(start, t), 'DURATION:PT10M', 'RRULE:' + rrule(m)], 'Принять: ' + label, null, 'PT0M');
        res.take++;
      });
      cleanTimes(m.calTimes).filter(function (t) { return times.indexOf(t) < 0; }).forEach(function (t) {
        event('trm-' + id + '-' + t.replace(':', ''), ['DTSTART:' + floating(today, t), 'DURATION:PT10M'], 'Отменено: ' + label, ['STATUS:CANCELLED']);
        cancelled++;
      });
      if (r) {
        event('trm-' + id + '-rx', allDay(r.askBy), 'Обновить рецепт: ' + label, null, 'PT9H');
        event('trm-' + id + '-out', allDay(r.out), 'Сегодня заканчивается: ' + label, null, 'PT9H');
        res.renew += 2;
      } else if (m.calRx) {
        event('trm-' + id + '-rx', allDay(today), 'Отменено: обновление рецепта ' + label, ['STATUS:CANCELLED']);
        event('trm-' + id + '-out', allDay(today), 'Отменено: ' + label, ['STATUS:CANCELLED']);
        cancelled += 2;
      }
      res.cancelled += cancelled;
      if (cancelled) res.stopped.push(String(m.name || 'Лекарство'));
      if (times.length || r || cancelled) res.meds.push({ id: m.id, times: times, rx: !!r });
    });
    lines.push('END:VCALENDAR');
    res.text = lines.map(fold).join('\r\n') + '\r\n';
    return res;
  }
  // קישור ליומן גוגל: שעה אחת של תרופה, או (בלי שעה) יום חידוש המרשם
  function gcalUrl(med, time, opts) {
    opts = opts || {};
    var today = opts.today || iso(), label = medLabel(med, opts.noName), q = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    if (!time) {
      var r = renewal(med, today);
      return r ? q + '&text=' + encodeURIComponent(opts.noName ? QUIET : 'Обновить рецепт: ' + label) + '&dates=' + compact(r.askBy) + '/' + compact(fromNum(num(r.askBy) + 1)) : '';
    }
    if (!TIME_RE.test(time)) return '';
    var start = firstDay(med, today), mins = +time.slice(0, 2) * 60 + +time.slice(3) + 10;
    var end = floating(fromNum(num(start) + Math.floor(mins / 1440)), ('0' + Math.floor(mins / 60) % 24).slice(-2) + ':' + ('0' + mins % 60).slice(-2));
    return q + '&text=' + encodeURIComponent(opts.noName ? QUIET : 'Принять: ' + label) + '&dates=' + floating(start, time) + '/' + end + '&recur=' + encodeURIComponent('RRULE:' + rrule(med));
  }

  function lowMood(logs, today) {
    var s = series(logs, 'mood'), n = s.length;
    if (n < 2) return false;
    var a = s[n - 1], b = s[n - 2];
    return a[1] <= 2 && b[1] <= 2 && a[0] - b[0] === 1 && num(today || iso()) - a[0] <= 1;
  }

  // דפוסים: בימים שבהם מדד א' היה קשה – בכמה מהם גם מדד ב' היה קשה. ספירה בלבד.
  function patterns(state, today) {
    var t = num(today || iso()), ms = shown(state).map(function (i) { return metric(state, i); }).filter(function (m) { return m && m.good !== 'none'; }), days = {};
    ms.forEach(function (m) { series(state.logs, m.id).forEach(function (p) { if (p[0] >= t - 89) (days[p[0]] = days[p[0]] || {})[m.id] = p[1]; }); });
    var hard = function (m, v) { return m.good === 'down' ? v >= 7 : v <= 4; };
    var word = function (m) { return m.good === 'down' ? m.name + ' 7 и выше' : m.name + ' 4 и ниже'; };
    var out = [];
    ms.forEach(function (a, i) {
      ms.slice(i + 1).forEach(function (b) {
        var n = 0, both = 0, all = 0, bh = 0;
        Object.keys(days).forEach(function (d) {
          var v = days[d]; if (v[a.id] === undefined || v[b.id] === undefined) return;
          all++; if (hard(b, v[b.id])) bh++;
          if (hard(a, v[a.id])) { n++; if (hard(b, v[b.id])) both++; }
        });
        if (n >= 4 && both / n >= 0.75 && all > n && both / n > bh / all + 0.15) out.push({ score: both / n, text: 'В ' + both + ' из ' + n + ' дн., когда было: ' + word(a) + ' — также ' + word(b) + '. Стоит спросить врача, есть ли связь.' });
      });
    });
    return out.sort(function (x, y) { return y.score - x.score; }).slice(0, 3).map(function (x) { return x.text; });
  }

  function monthSummary(state, today) {
    var t = num(today || iso()), from = t - 29;
    var lines = [];
    var ms = shown(state).map(function (i) { return metric(state, i); }).filter(Boolean);
    var tr = ms.map(function (m) {
      var s = series(state.logs, m.id), cur = between(s, from, t), prev = between(s, from - 30, from - 1);
      var h = Math.floor(cur.length / 2);
      var r = enough(prev, cur, MIN_SIDE) ? compare(prev, cur, m.good) : cur.length >= 2 * MIN_SIDE ? compare(cur.slice(0, h), cur.slice(h), m.good) : few(prev, cur);
      r.name = m.name; return r;
    });
    tr.forEach(function (r) { if (r.dir !== 'few') lines.push(r.name + ': ' + changeText(r)); });
    (state.changes || []).forEach(function (c) { var m = byId(state.meds, c.medId); if (m && num(c.date) >= from) lines.push(he(c.date) + ' · ' + m.name + ': ' + CHANGE[c.type]); });
    var v = (state.visits || []).filter(function (x) { return num(x.date) >= from && num(x.date) <= t; }).length;
    lines.push('Визиты в этом месяце: ' + v);
    return { overall: overall(tr), tally: tallyText(tr), lines: lines };
  }

  function visitsOf(state, doctorId) { return (state.visits || []).filter(function (v) { return !doctorId || v.doctorId === doctorId; }).sort(function (a, b) { return num(b.date) - num(a.date); }); }

  // ---------- ניקוי מידע שמגיע מבחוץ (קישור מוצפן או קובץ גיבוי) לפני שהוא נכנס למסך ----------
  var DIRS = ['better', 'worse', 'same', 'few', 'up', 'down'];
  var DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?)?$/;
  var SWAP = { '<': '‹', '>': '›', '"': '״', "'": '׳', '`': '׳' };
  var keepQuotes = false;
  function cleanStr(s) { return String(s).replace(keepQuotes ? /[<>]/g : /[<>"'`]/g, function (c) { return SWAP[c]; }); }
  // גיבוי של המשתמש עצמו: מירכאות נשארות כמו שנכתבו (מ"ג), הממשק ממילא מנטרל אותן בהצגה
  function cleanBackup(v) { keepQuotes = true; try { return clean(v); } finally { keepQuotes = false; } }
  function cleanId(s) { return String(s === undefined || s === null ? '' : s).replace(/[^A-Za-z0-9_-]/g, ''); }
  function cleanDate(s) { return typeof s === 'string' && DATE_RE.test(s) ? s : ''; }
  function cleanNum(v, bad) { if (v === null || v === undefined || v === '') return v; var n = Number(v); return isFinite(n) ? n : bad; }
  function clean(v, k) {
    k = k || '';
    if (k === 'overall' || k === 'dir') return DIRS.indexOf(v) >= 0 ? v : 'few';
    if (typeof v === 'boolean') return v;
    if (/^(id|[a-z]+Id|track)$/.test(k)) return cleanId(v);
    if (/^(date|start|stop|due|expires|doneAt|leftDate|since|next)$/.test(k)) return cleanDate(v);
    if (/^(a|b|na|nb|left)$/.test(k)) return cleanNum(v, null);
    if (/^(from|span|perDay|pillsLeft|pack|up|down|same|count)$/.test(k)) return cleanNum(v, 0);
    if (k === 'good') return v === 'down' || v === 'none' ? v : 'up';
    if (k === 'times' || k === 'calTimes') return cleanTimes(v);
    if (k === 'days') return cleanDays(v);
    if (Array.isArray(v)) {
      if (k === 'doctorIds' || k === 'tracks') return v.map(cleanId).filter(Boolean);
      if (k === 'dates') return v.map(cleanDate).filter(Boolean);
      if (k === 's') return v.map(function (p) { p = p || []; return [Number(p[0]) || 0, Number(p[1]) || 0]; });
      if (k === 'marks') return v.map(function (p) {
        p = p || [];
        if (typeof p[0] === 'string' && DATE_RE.test(p[0])) return [p[0], DIRS.indexOf(p[1]) >= 0 ? p[1] : 'same'];
        return [Number(p[0]) || 0, cleanStr(p[1] || '')];
      });
      return v.map(function (x) { return k === 'metrics' && typeof x === 'string' ? cleanId(x) : clean(x); });
    }
    if (v && typeof v === 'object') {
      var out = {};
      Object.keys(v).forEach(function (key) {
        if (!/^[A-Za-z0-9_-]+$/.test(key) || key === '__proto__' || key === 'constructor' || key === 'prototype') return;
        if (k === 'values') {
          // מספרים נשארים מספרים; טקסט ושעה של מעקב אישי נשמרים כטקסט נקי
          var w = v[key];
          if (typeof w === 'string' && (!w.trim() || !isFinite(Number(w)))) { if (w.trim() && !byId(METRICS, key)) out[key] = cleanStr(w); }
          else if (isFinite(Number(w))) out[key] = Number(w);
        }
        else out[key] = clean(v[key], key);
      });
      return out;
    }
    if (typeof v === 'string') return cleanStr(v);
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    return v === null ? null : '';
  }

  // ---------- מעקבים אישיים: מה נכנס לדף של איזה מטפל, ושורת עובדות (ספירה בלבד, בלי פרשנות) ----------
  function fits(t, doctorId) { return t.share !== false && (!t.doctorId || t.doctorId === doctorId); }
  // המדדים לדף: מעקב שסומן "לא להציג" יוצא; של מטפל אחר יוצא (אלא אם נבחר לו במפורש); של המטפל הזה נוסף
  function sheetIds(state, doc, base, picked) {
    var all = custom(state).filter(isScale), out = base.filter(function (id) {
      var t = byId(all, id);
      return !t || (t.share !== false && (fits(t, doc.id) || (picked || []).indexOf(id) >= 0));
    });
    all.forEach(function (t) { if (t.share !== false && t.doctorId && t.doctorId === doc.id && out.indexOf(t.id) < 0) out.push(t.id); });
    return out;
  }
  function entries(state, id, a, b) {
    return (state.logs || []).filter(function (l) { var v = l.values && l.values[id], n = num(l.date); return v !== undefined && v !== '' && n >= a && n <= b; })
      .sort(function (x, y) { var p = x.date + (x.time || ''), q = y.date + (y.time || ''); return p < q ? 1 : p > q ? -1 : 0; });
  }
  function night(time) { return !!time && (time >= '21:00' || time < '06:00'); }
  function trackFact(state, t, a, b) {
    var list = entries(state, t.id, a, b), unit = t.unit ? ' ' + t.unit : '';
    var nums = function (l) { return l.map(function (x) { return x.values[t.id]; }).filter(function (v) { return typeof v === 'number'; }); };
    if (!list.length) return '';
    if (t.type === 'count') {
      var n = 0, dark = 0, levels = [];
      list.forEach(function (l) { var v = +l.values[t.id] || 0; n += v; if (night(l.time)) dark += v; if (typeof l.level === 'number') levels.push(l.level); });
      return (n === 1 ? '1 событие' : n + ' соб.') + (dark ? (n === 1 ? ', ночью' : ', ' + dark + ' из них ночью') : '') +
        (levels.length ? ' · средняя сила ' + r1(avg(levels)) + ' из 10' : '');
    }
    if (t.type === 'yesno') {
      var days = {};
      list.slice().reverse().forEach(function (l) { days[l.date] = +l.values[t.id]; });
      var keys = Object.keys(days);
      return 'Да — в ' + keys.filter(function (d) { return days[d] === 1; }).length + ' из ' + keys.length + ' дней с записями';
    }
    if (t.type === 'text') return list.slice(0, 3).map(function (l) { return he(l.date) + ': ' + l.values[t.id]; }).join(' · ');
    var vals = nums(list);
    if (!vals.length) return '';
    var out = 'Последнее ' + vals[0] + unit + (vals.length > 1 ? ' · среднее ' + r1(avg(vals)) + ', от ' + Math.min.apply(null, vals) + ' до ' + Math.max.apply(null, vals) + ' (' + vals.length + ' зап.)' : '');
    var prev = nums(entries(state, t.id, a - (b - a + 1), a - 1));
    if (enough(prev, vals, MIN_SIDE)) {
      var p = r1(avg(prev)), c = r1(avg(vals));
      if (Math.abs(c - p) > Math.abs(p) * 0.02) out += ' · прошлое среднее ' + p + (t.good === 'up' || t.good === 'down' ? ' (' + ((c > p) === (t.good === 'up') ? ARROW.better : ARROW.worse) + ')' : '');
    }
    return out;
  }
  function trackLines(state, doctorId, a, b) {
    return custom(state).filter(function (t) { return !isScale(t) && fits(t, doctorId); })
      .map(function (t) { return [t.name, trackFact(state, t, a, b)]; }).filter(function (x) { return x[1]; });
  }

  // ---------- קו טיפול בשיחה / בתנועה: בלי תרופות, רק שורה אחת אם היה שינוי ----------
  var GOAL = { up: 'Прогресс', same: 'Без изменений', down: 'Откат' };
  var TALK_METRICS = ['mood', 'sleep', 'anxiety', 'func'];
  function medNote(state, since) {
    var s0 = num(since), changed = false, by = [];
    (state.changes || []).forEach(function (c) {
      var m = byId(state.meds, c.medId);
      if (!m || m.kind === 'treatment' || !(num(c.date) >= s0)) return;
      changed = true;
      var d = byId(state.doctors, m.doctorId), n = d && d.kind !== 'talk' ? d.name : 'Не указано';
      if (by.indexOf(n) < 0) by.push(n);
    });
    return { changed: changed, by: by };
  }
  function medNoteText(n) { return 'Изменения в лекарствах с прошлого приёма: ' + (n && n.changed ? 'Да, у: ' + (n.by || []).join(', ') : 'Нет'); }
  function talkSummary(state, doc, lastV, today) {
    var t = num(today), since = lastV ? lastV.date : fromNum(t - 28), s0 = num(since);
    var from = Math.max(Math.min(s0, t - 41), t - 120);
    var mine = custom(state).filter(function (m) { return isScale(m) && fits(m, doc.id) && (m.doctorId || shown(state).indexOf(m.id) >= 0); }).map(function (m) { return m.id; });
    var ms = TALK_METRICS.concat(mine).map(function (i) { return metric(state, i); }).map(function (m) {
      var s = series(state.logs, m.id), cur = between(s, s0, t), prev = between(s, s0 - 21, s0 - 1);
      var r = lastV && enough(prev, cur, MIN_SIDE) ? compare(prev, cur, m.good) : trend(state.logs, m, today);
      return { n: m.name, dir: r.dir, a: r.a, b: r.b, na: r.na, nb: r.nb, s: s.filter(function (p) { return p[0] >= from && p[0] <= t; }).map(function (p) { return [p[0] - from, p[1]]; }) };
    });
    var goals = (doc.goals || []).map(function (g) {
      var marks = (g.marks || []).slice().sort(function (a, b) { return num(a[0]) - num(b[0]); });
      var n = { n: g.text, dir: marks.length ? marks[marks.length - 1][1] : '', up: 0, same: 0, down: 0 };
      marks.forEach(function (k) { if (num(k[0]) >= from && GOAL[k[1]]) n[k[1]]++; });
      return n;
    });
    var tasks = (state.tasks || []).filter(function (k) { return k.doctorId === doc.id; });
    var practice = tasks.filter(function (k) { return k.type === 'practice' && !k.done; }).map(function (k) { return { n: k.text, count: (k.dates || []).filter(function (d) { return num(d) >= s0 && num(d) <= t; }).length }; });
    var events = (state.events || []).filter(function (e) { return e.show && num(e.date) >= t - 6 && num(e.date) <= t && (!e.doctorIds || !e.doctorIds.length || e.doctorIds.indexOf(doc.id) >= 0); })
      .sort(function (a, b) { return num(b.date) - num(a.date); }).map(function (e) { return [he(e.date), e.text + (e.by === 'companion' ? ' (наблюдение сопровождающего)' : '')]; });
    var p = state.profile || {};
    return {
      k: 'd', kind: 'talk', name: p.name || '', age: p.age || '', allergies: '',
      doctorId: doc.id, doctor: doc.name, date: today, since: lastV ? lastV.date : '', from: from, span: t - from,
      overall: overall(ms), metrics: ms, marks: [], meds: [], medNote: medNote(state, since),
      maakav: trackLines(state, doc.id, s0, t), goals: goals, practice: practice, top: (doc.top || []).filter(Boolean).slice(0, 3), events: events.slice(0, 7),
      requests: (state.requests || []).filter(function (r) { return !r.got && r.doctorId === doc.id; }).map(function (r) { return r.item; }),
      questions: (state.questions || []).filter(function (q) { return !q.done && q.doctorId === doc.id; }).map(function (q) { return q.text; }),
      companion: (state.logs || []).some(function (l) { return l.by === 'companion' && num(l.date) >= s0; }),
      last: { date: lastV ? lastV.date : '', decided: lastV ? lastV.decided || '' : '', came: lastV ? lastV.came || '' : '', took: lastV ? lastV.took || '' : '', tasks: [] }
    };
  }

  // כל מה שצריך לדף לפגישה ולדף למטפל, אצל רופא אחד
  function summary(state, doctorId, today) {
    today = today || iso();
    var t = num(today), doc = byId(state.doctors, doctorId) || { id: '', name: '', metrics: [] };
    var past = visitsOf(state, doc.id).filter(function (v) { return num(v.date) <= t; }), lastV = past[0];
    if (doc.kind === 'talk') return talkSummary(state, doc, lastV, today);
    var since = lastV ? lastV.date : fromNum(t - 28), s0 = num(since);
    var ids = sheetIds(state, doc, doc.metrics && doc.metrics.length ? doc.metrics : shown(state), doc.metrics);
    var from = Math.min(s0, t - 41); from = Math.max(from, t - 120);
    var marks = [];
    (state.changes || []).forEach(function (c) { var m = byId(state.meds, c.medId); if (m && num(c.date) >= from && num(c.date) <= t) marks.push([num(c.date) - from, m.name + ' – ' + CHANGE[c.type]]); });
    var ms = ids.map(function (i) { return metric(state, i); }).filter(Boolean).map(function (m) {
      var s = series(state.logs, m.id);
      var cur = between(s, s0, t), prev = between(s, s0 - 21, s0 - 1);
      var r = lastV && enough(prev, cur, MIN_SIDE) ? compare(prev, cur, m.good) : trend(state.logs, m, today);
      return { n: m.name, dir: r.dir, a: r.a, b: r.b, na: r.na, nb: r.nb, s: s.filter(function (p) { return p[0] >= from && p[0] <= t; }).map(function (p) { return [p[0] - from, p[1]]; }) };
    });
    var taken = (state.meds || []).filter(function (m) { return m.kind !== 'treatment'; });
    var meds = taken.filter(function (m) { return !m.stop || num(m.stop) >= s0; }).map(function (m) {
      var st = stock(m, today), d = byId(state.doctors, m.doctorId);
      return {
        n: m.name, d: m.dose || '', w: m.when || '', mine: m.doctorId === doc.id, by: d && d.kind !== 'talk' ? d.name : '', stop: !!m.stop,
        help: HELP[lastHelp(state, m.id)] || '', side: sideEffects(state, m.id, since), left: st ? st.days : null,
        ch: changesOf(state, m.id).filter(function (c) { return num(c.date) >= s0; }).map(function (c) { return he(c.date) + ' ' + CHANGE[c.type] + (c.dose ? ' ' + c.dose : '') + (c.reason ? ' (' + c.reason + ')' : ''); }),
        taken: m.adherence || ''
      };
    }).sort(function (a, b) { return (b.mine ? 1 : 0) - (a.mine ? 1 : 0); });
    var events = (state.events || []).filter(function (e) { return e.show && !e.told && num(e.date) >= s0 - 1 && (!e.doctorIds || !e.doctorIds.length || e.doctorIds.indexOf(doc.id) >= 0); })
      .sort(function (a, b) { return num(b.date) - num(a.date); }).map(function (e) { return [he(e.date), e.text + (e.by === 'companion' ? ' (наблюдение сопровождающего)' : '')]; });
    var requests = [];
    taken.forEach(function (m) { if (m.doctorId !== doc.id || m.stop) return; var st = stock(m, today); if (m.rx === 'need' || (st && st.low && m.rx !== 'asked' && m.rx !== 'got')) requests.push('Рецепт на ' + m.name + (m.dose ? ' ' + m.dose : '')); });
    (state.requests || []).forEach(function (r) { if (!r.got && r.doctorId === doc.id) requests.push(r.item); });
    var tasks = (state.tasks || []).filter(function (k) { return k.doctorId === doc.id; });
    var questions = (state.questions || []).filter(function (q) { return !q.done && q.doctorId === doc.id; }).map(function (q) { return q.text; });
    var top = (doc.top || []).filter(Boolean).slice(0, 3);
    var companion = (state.logs || []).some(function (l) { return l.by === 'companion' && num(l.date) >= s0; });
    return {
      k: 'd', name: (state.profile && state.profile.name) || '', age: (state.profile && state.profile.age) || '',
      allergies: (state.profile && state.profile.allergies) || '',
      doctorId: doc.id, doctor: doc.name, date: today, since: lastV ? lastV.date : '', from: from, span: t - from,
      overall: overall(ms), metrics: ms, marks: marks.sort(function (a, b) { return a[0] - b[0]; }), meds: meds, top: top, events: events.slice(0, 12),
      requests: requests, questions: questions, companion: companion, maakav: trackLines(state, doc.id, s0, t),
      last: lastV ? { date: lastV.date, decided: lastV.decided || '', tasks: tasks.filter(function (k) { return !k.done || (k.doneAt && num(k.doneAt) >= s0); }).map(function (k) { return [k.text, !!k.done]; }) } : { date: '', decided: '', tasks: tasks.filter(function (k) { return !k.done; }).map(function (k) { return [k.text, false]; }) }
    };
  }

  // ---------- קריאת סיכום רפואי לפי כללים (בלי בינה מלאכותית). הכול הצעות שהמשתמש מאשר ----------
  var DRUGS = ('אקמול,Acamol,Paracetamol,דקסמול,אופטלגין,Optalgin,Dipyrone,נורופן,Nurofen,אדוויל,Advil,Ibuprofen,איבופרופן,נקסין,Naxyn,Naproxen,ארקוקסיה,Arcoxia,Etoricoxib,צלברה,Celebra,Celecoxib,וולטרן,Voltaren,Diclofenac,טרמדקס,Tramadex,Tramadol,טרמדול,זלדיאר,Zaldiar,רוקסט,Rokacet,אוקסיקוד,Oxycod,Oxycontin,אוקסיקונטין,Oxycodone,פרקוסט,Percocet,Targin,טרגין,פנטניל,Fentanyl,Buprenorphine,בוטרנס,Butrans,Morphine,MCR,Methadone,אדולן,' +
    'ליריקה,Lyrica,Pregabalin,פרגבלין,ניורונטין,Neurontin,Gabapentin,גבפנטין,אלטרול,Elatrol,Amitriptyline,אלטרולט,Elatrolet,דפלפט,Depalept,Valproate,טגרטול,Tegretol,Carbamazepine,למיקטל,Lamictal,Lamotrigine,למוטריג\'ין,קפרה,Keppra,Levetiracetam,טופמקס,Topamax,Topiramate,Trileptal,טרילפטין,' +
    'ציפרלקס,Cipralex,Escitalopram,אסטו,Esto,ציפרמיל,Cipramil,Citalopram,רסיטל,Recital,פרוזק,Prozac,Fluoxetine,פריזמה,Prizma,לוסטרל,Lustral,Sertraline,סרטרלין,סרוקסט,Seroxat,Paroxetine,פאקסט,Paxxet,פבוקסיל,Favoxil,Fluvoxamine,ויאפקס,Viepax,Venlafaxine,Efexor,אפקסור,סימבלטה,Cymbalta,Duloxetine,דולוקסטין,וולבוטרין,Wellbutrin,Bupropion,Remeron,רמרון,Miro,מירו,Mirtazapine,טרזודיל,Trazodil,Trazodone,ולדוקסן,Valdoxan,Agomelatine,ברינטליקס,Brintellix,Vortioxetine,Anafranil,אנפרניל,Clomipramine,ליתיום,Lithium,ליקרביום,Licarbium,' +
    'סרוקוול,Seroquel,Quetiapine,קווטיאפין,זיפרקסה,Zyprexa,Olanzapine,ריספרדל,Risperdal,Risperidone,אביליפיי,Abilify,Aripiprazole,גאודון,Geodon,Ziprasidone,Lurasidone,Latuda,Reagila,Cariprazine,הלידול,Haldol,Perphenan,פרפנאן,Clozapine,לפונקס,Leponex,Solian,סוליאן,Amisulpride,Invega,אינווגה,' +
    'קלונקס,Clonex,Clonazepam,לוריבן,Lorivan,Lorazepam,וואבן,Vaben,Oxazepam,אסיוול,Assival,Diazepam,ואליום,קסנקס,Xanax,Xanagis,קסנאגיס,Alprazolam,בונדורמין,Bondormin,Brotizolam,נוקטורנו,Nocturno,Zopiclone,אמביאן,Ambien,Zolpidem,סטילנוקס,Stilnox,מלטונין,Melatonin,סירקדין,Circadin,Prazosin,פרזוסין,Deralin,דרלין,Propranolol,' +
    'ריטלין,Ritalin,Methylphenidate,קונצרטה,Concerta,ויואנס,Vyvanse,Lisdexamfetamine,אטנט,Attent,סטרטרה,Strattera,Atomoxetine,קנאביס,Cannabis,' +
    'אומפרדקס,Omepradex,Omeprazole,לוסק,Losec,נקסיום,Nexium,Esomeprazole,Lansoprazole,Controloc,קונטרולוק,Pantoprazole,Famotidine,פמו,גסטרו,Pramin,פרמין,Zofran,זופרן,Ondansetron,Laxadin,לקסדין,Avilac,אבילק,' +
    'גלוקופאז,Glucophage,Glucomin,גלוקומין,Metformin,מטפורמין,Jardiance,ג\'ארדיאנס,Empagliflozin,Forxiga,פורסיגה,Ozempic,אוזמפיק,Semaglutide,Mounjaro,מונג\'ארו,Januvia,ג\'נוביה,Insulin,אינסולין,Lantus,לנטוס,' +
    'ליפיטור,Lipitor,Atorvastatin,סימוביל,Simovil,Simvastatin,קרסטור,Crestor,Rosuvastatin,Cardiloc,קרדילוק,Bisoprolol,Normiten,נורמיטן,Atenolol,Metoprolol,Tritace,טריטייס,Ramipril,Enaladex,אנלדקס,Enalapril,Ocsaar,אוקסאר,Losartan,Vasodip,וזודיפ,Norvasc,נורווסק,Amlodipine,Disothiazide,דיזותיאזיד,Fusid,פוסיד,Furosemide,אספירין,Aspirin,Micropirin,מיקרופירין,Plavix,פלוויקס,Clopidogrel,Eliquis,אליקוויס,Apixaban,Xarelto,קסרלטו,Coumadin,קומדין,Warfarin,' +
    'אלטרוקסין,Eltroxin,Euthyrox,אותירוקס,Levothyroxine,ונטולין,Ventolin,Salbutamol,Symbicort,סימביקורט,Seretide,סרטייד,Singulair,סינגולייר,Montelukast,Telfast,טלפסט,Fexofenadine,Loratadine,לורטדין,Zyrtec,זירטק,Cetirizine,Aerius,אריוס,' +
    'אוגמנטין,Augmentin,Moxypen,מוקסיפן,Amoxicillin,Azenil,אזניל,Azithromycin,Cipro,ציפרו,Ciprofloxacin,Prednisone,פרדניזון,Methotrexate,מתוטרקסט,Humira,הומירה,Sumatriptan,אימיטרקס,Imitrex,Rizalt,ריזאלט,Relpax,רלפקס,Ajovy,אג\'ובי,Emgality,אמגליטי,Muscol,מוסקול,Baclofen,בקלופן,Sirdalud,סירדלוד,Tizanidine,Versatis,ורסטיס,Fosalan,פוסלן,' +
    'ויטמין D,Vitamin D,B12,ברזל,Ferrifol,פריפול,חומצה פולית,Folic,מגנזיום,Magnesium,Finasteride,Omnic,אומניק,Tamsulosin,Viagra,ויאגרה,Cialis,סיאליס').split(',');
  var HEADS = ['אבחנות', 'אבחנה', 'המלצות', 'תרופות', 'טיפול תרופתי', 'סיכום', 'תלונה עיקרית', 'המשך טיפול', 'המשך מעקב', 'מהלך', 'אנמנזה', 'ממצאים', 'בדיקה', 'דיון', 'תוכנית טיפול', 'תכנית טיפול', 'הנחיות'];

  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function findDrugs(text) {
    var out = [], seen = {};
    DRUGS.forEach(function (name) {
      var latin = /^[A-Za-z]/.test(name);
      var re = latin ? new RegExp('(^|[^A-Za-z])(' + reEsc(name) + ')(?![A-Za-z])', 'i') : new RegExp('(^|[^א-ת])[ובלמה]?(' + reEsc(name) + ')(?![א-ת])');
      var m = re.exec(text);
      if (!m || seen[name.toLowerCase()]) return;
      var after = text.slice(m.index + m[0].length, m.index + m[0].length + 40);
      var d = /^[^\n\d]{0,14}?(\d+(?:\.\d+)?)\s?(mg|mcg|מ["״'׳]{0,2}ג|מיליגרם|מקג|יח)/i.exec(after);
      seen[name.toLowerCase()] = 1;
      out.push({ name: name, dose: d ? d[1] + (/mcg|מקג/i.test(d[2]) ? ' мкг' : /יח/.test(d[2]) ? ' ед.' : ' мг') : '', at: m.index });
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  function findDate(text) {
    var re = /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2}|\d{2})(?!\d)/g, m, first = '';
    while ((m = re.exec(text))) {
      var y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
      if (+m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12 || y < 2000 || y > 2100) continue;
      var d = y + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
      var before = text.slice(Math.max(0, m.index - 20), m.index);
      if (/לידה|ליד[הת]|birth/i.test(before)) continue;
      if (/תאריך (ה)?(ביקור|בדיקה|מסמך|הדפסה|שחרור)|ביקור/.test(before)) return d;
      if (!first) first = d;
    }
    return first;
  }
  function findDoctor(text) {
    var m = /(?:ד["״'׳]{1,2}ר|דוקטור|פרופ['׳]|Dr\.?|Prof\.?)\s+([A-Za-zא-ת'׳\-]{2,15}(?:[ \t]+[A-Za-zא-ת'׳\-]{2,15})?)/.exec(text);
    return m ? m[0].replace(/\s+/g, ' ').trim() : '';
  }
  function findSections(text) {
    var lines = String(text).split(/\n/), out = [], cur = null;
    lines.forEach(function (l) {
      var s = l.trim(), h = HEADS.filter(function (x) { return s === x || s.indexOf(x + ':') === 0 || s.indexOf(x + ' :') === 0 || s === ':' + x; })[0];
      if (h) { cur = { head: h, text: s.slice(h.length).replace(/^\s*:?\s*/, '').replace(/^:/, '') }; out.push(cur); }
      else if (cur && s && cur.text.length < 600) cur.text += (cur.text ? '\n' : '') + s;
    });
    return out.filter(function (x) { return x.text; });
  }
  function extract(text) {
    text = String(text || '').replace(/[‎‏‪-‮]/g, '');
    return { date: findDate(text), doctor: findDoctor(text), drugs: findDrugs(text), sections: findSections(text) };
  }
  // pdf לעברית שיוצא "הפוך" (סדר חזותי): אם מילים נפוצות מופיעות רק מהסוף להתחלה – הופכים שורה-שורה
  function fixRtl(text) {
    var rev = (text.match(/תופורת|םוכיס|תוצלמה|ךיראת|לופיט|הנחבא/g) || []).length;
    var ok = (text.match(/תרופות|סיכום|המלצות|תאריך|טיפול|אבחנה/g) || []).length;
    if (rev <= ok) return text;
    return text.split('\n').map(function (l) { return l.split('').reverse().join('').replace(/[0-9A-Za-z][0-9A-Za-z.\/:\-]*/g, function (w) { return w.split('').reverse().join(''); }); }).join('\n');
  }

  var api = { custom: custom, isScale: isScale, fits: fits, entries: entries, trackFact: trackFact, trackLines: trackLines, icsText: icsText, icsFold: fold, METRICS: METRICS, HELP: HELP, CHANGE: CHANGE, ARROW: ARROW, DRUGS: DRUGS, iso: iso, num: num, fromNum: fromNum, he: he, avg: avg, metrics: metrics, metric: metric, shown: shown, byId: byId, series: series, trend: trend, overall: overall, moveText: moveText, countText: countText, changeText: changeText, tallyText: tallyText, BA_NOTE: BA_NOTE, beforeAfter: beforeAfter, changesOf: changesOf, sideEffects: sideEffects, lastHelp: lastHelp, stock: stock, lowMood: lowMood, patterns: patterns, monthSummary: monthSummary, visitsOf: visitsOf, summary: summary, clean: clean, cleanBackup: cleanBackup, cleanId: cleanId, GOAL: GOAL, medNote: medNote, medNoteText: medNoteText, extract: extract, fixRtl: fixRtl, QUICK: QUICK, cleanTimes: cleanTimes, timesFromWhen: timesFromWhen, medTimes: medTimes, remindTimes: remindTimes, dueToday: dueToday, renewal: renewal, medsIcs: medsIcs, gcalUrl: gcalUrl, fold: fold };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else (root.TR = root.TR || {}).m = api;
})(typeof window !== 'undefined' ? window : this);
