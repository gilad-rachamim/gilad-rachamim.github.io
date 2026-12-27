// התיק הרפואי: מלווה ומשפחה, וחיבור הכול למקום אחד (ייבוא מכלים באתר, דף עובדות לוועדה, קישורים).
// הכול במכשיר. מכלים אחרים רק קוראים ומעתיקים, אחרי אישור. למלווה יוצא רק מה שסומן במפורש.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = node ? require('./tik-refui-megamot.js') : root.TR && root.TR.m;
  var Z = node ? require('./tik-refui-merkaz.js') : root.TR && root.TR.merkaz;
  var D = node ? require('./tik-refui-db.js') : root.TR && root.TR.db;
  if (!M || !Z || !D) return;

  var KOACH = 'imp-koach';
  var DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^\d{2}:\d{2}$/;
  function r1(v) { return Math.round(v * 10) / 10; }
  function mean(a) { return r1(a.reduce(function (x, y) { return x + y; }, 0) / a.length); }

  // ---------- ייבוא ----------
  // get(key) מחזיר את הערך המפוענח מהאחסון המקומי, או null
  function reminders(raw, today) {
    var items = raw && Array.isArray(raw.items) ? raw.items : [], out = [];
    var freq = { d: 'day', n: 'day', w: 'week', m: 'month', y: 'year', o: 'once' };
    items.forEach(function (it) {
      if (!it || it.ex || !it.n || !freq[it.r] || !DATE.test(it.s || '')) return;
      if ((it.e && it.e < today) || (it.r === 'o' && it.s < today)) return;
      var times = (Array.isArray(it.times) ? it.times : []).filter(function (t) { return TIME.test(t); });
      (times.length ? times : ['']).forEach(function (time) {
        var x = {
          id: 'tz-' + it.id + (time ? '-' + time.replace(':', '') : ''), kind: 'free', date: it.s, time: time,
          text: it.n + (it.w ? ' – ' + it.w : '') + (it.o ? ' · ' + it.o : ''),
          freq: freq[it.r], every: it.r === 'n' ? Math.max(1, +it.every || 1) : 1, days: it.r === 'w' ? (it.days || []).map(Number) : []
        };
        if (it.e) x.till = it.e;
        out.push(x);
      });
    });
    return out;
  }
  function koachDays(raw) {
    return Object.keys(raw && typeof raw === 'object' ? raw : {}).filter(function (d) { return DATE.test(d) && raw[d] && raw[d].v >= 1 && raw[d].v <= 5; })
      .sort().map(function (d) { return [d, +raw[d].v]; });
  }
  function oldFrom(get) {
    var t = get('kelim-trufot'), m = get('kelim-madadim'), r = get('kelim-rofe');
    return {
      meds: t && Array.isArray(t.meds) ? t.meds.filter(Boolean) : [], allerg: (t && t.allerg) || '',
      madadim: m && Array.isArray(m.list) ? m.list.filter(Boolean) : [],
      rofe: r && Object.keys(r).some(function (k) { return typeof r[k] === 'string' && r[k].trim(); }) ? r : null
    };
  }
  var SOURCES = [
    { id: 'trufot', name: 'Мои лекарства', url: '/kelim/briut/trufot/', unit: 'лекарства' },
    { id: 'madadim', name: 'Дневник показателей', url: '/kelim/briut/madadim/', unit: 'измерения' },
    { id: 'rofe', name: 'Подготовка к врачу', url: '/kelim/briut/rofe/', unit: 'лист' },
    { id: 'tizkorot', name: 'Напоминания', url: '/kelim/briut/tizkorot/', unit: 'напоминания' },
    { id: 'koach', name: 'Сколько у меня сил сегодня', url: '/nefesh/koach/', unit: 'дни' }
  ];
  // מעתיק מקור אחד אל התיק. מוסיף רק מה שחסר, ולא דורס. מחזיר כמה נוספו
  function bring(s, id, get, today) {
    var old = oldFrom(get), n;
    var none = { meds: [], allerg: '', madadim: [], rofe: null };
    if (id === 'trufot') { n = D.importOld(s, Object.assign(none, { meds: old.meds, allerg: old.allerg }), today); return n.meds; }
    if (id === 'madadim') return D.importOld(s, Object.assign(none, { madadim: old.madadim }), today).events;
    if (id === 'rofe') return D.importOld(s, Object.assign(none, { rofe: old.rofe }), today).events;
    var p = s.profile = s.profile || {};
    n = 0;
    if (id === 'tizkorot') {
      var add = reminders(get('kelim-tizkorot'), today);
      if (!add.length) return 0;
      var rem = p.rem && typeof p.rem === 'object' ? p.rem : (p.rem = {});
      rem.own = rem.own || [];
      add.forEach(function (x) { if (!M.byId(rem.own, x.id)) { rem.own.push(x); n++; } });
    }
    if (id === 'koach') {
      var days = koachDays(get('nefesh-koach'));
      if (!days.length) return 0;
      if (!M.byId(M.custom(s), KOACH)) (p.custom = p.custom || []).push({ id: KOACH, name: 'Силы', type: 'number', unit: 'из 5', good: 'up', freq: 'day' });
      days.forEach(function (d) {
        var lid = 'koach-' + d[0];
        if (M.byId(s.logs, lid)) return;
        var values = {}; values[KOACH] = d[1];
        s.logs.push({ id: lid, date: d[0], values: values, by: 'me' }); n++;
      });
    }
    return n;
  }
  // אילו מקורות מחזיקים משהו שעוד לא בתיק. עובד על עותק, לא נוגע בתיק
  function found(s, get, today) {
    return SOURCES.map(function (src) {
      var copy = D.normalize(JSON.parse(JSON.stringify(s)));
      return Object.assign({ n: bring(copy, src.id, get, today) }, src);
    }).filter(function (x) { return x.n > 0; });
  }

  // ---------- מה מחכה ----------
  function week(s, today) {
    var t = M.num(today), end = M.fromNum(t + 6), out = [];
    (s.doctors || []).forEach(function (d) {
      var day = String(d.next || '').slice(0, 10);
      if (day >= today && day <= end) out.push({ date: day, time: String(d.next).slice(11, 16), text: 'Приём: ' + d.name });
    });
    ((s.profile && s.profile.rem && s.profile.rem.own) || []).forEach(function (r) {
      if (!r || !DATE.test(r.date || '') || !r.text) return;
      var day = Z.nextOn(r, today);
      if (day && day <= end) out.push({ date: day, time: r.time || '', text: (r.kind === 'vaada' ? 'Комиссия: ' : '') + r.text });
    });
    return out.sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
  }
  function weekLine(x) { return M.he(x.date) + (x.time ? ' ' + x.time : '') + ' · ' + x.text; }

  // ---------- עובדות מהיומן ----------
  // a,b: מספרי ימים (M.num). שורה לכל מדד שיש בו רישום
  function facts(s, a, b) {
    var out = [];
    var ids = M.shown(s);
    M.METRICS.concat(M.custom(s).filter(M.isScale)).forEach(function (m) {
      if (ids.indexOf(m.id) < 0) return;
      var vals = M.series(s.logs, m.id).filter(function (p) { return p[0] >= a && p[0] <= b; }).map(function (p) { return p[1]; });
      if (vals.length) out.push([m.name, 'в среднем ' + mean(vals) + ' из 10 · ' + (vals.length === 1 ? '1 день' : vals.length + ' дн.') + ' с записями']);
    });
    M.custom(s).filter(function (c) { return !M.isScale(c); }).forEach(function (c) {
      var f = M.trackFact(s, c, a, b);
      if (f) out.push([c.name, f]);
    });
    return out;
  }
  function weekEvents(s, today) {
    var t = M.num(today);
    return (s.events || []).filter(function (e) { return M.num(e.date) >= t - 6 && M.num(e.date) <= t; })
      .sort(function (a, b) { return M.num(b.date) - M.num(a.date); }).slice(0, 15);
  }
  // הסיכום למלווה: רק מה שסומן. בלי סימון – כלום
  function digest(s, today, pick) {
    var t = M.num(today), parts = [];
    var put = function (title, lines) { if (lines.length) parts.push([title, lines]); };
    if (pick.week) put('Что ждёт на этой неделе', week(s, today).map(weekLine));
    if (pick.logs) put('Как прошла последняя неделя', facts(s, t - 6, t).map(function (f) { return f[0] + ': ' + f[1]; }));
    var ids = pick.events || [];
    put('Что произошло', weekEvents(s, today).filter(function (e) { return ids.indexOf(e.id) >= 0; }).map(function (e) { return M.he(e.date) + ' · ' + e.text; }));
    if (pick.meds) put('Лекарства', (s.meds || []).filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : '') + (m.when ? ' · ' + m.when : ''); }));
    var note = String(pick.note || '').trim();
    return { k: 'm', at: today, name: pick.name ? (s.profile && s.profile.name) || '' : '', note: note, parts: parts };
  }

  var api = { SOURCES: SOURCES, reminders: reminders, bring: bring, found: found, week: week, facts: facts, digest: digest, weekEvents: weekEvents };
  if (node) { module.exports = api; return; }

  // ========== המסך ==========
  var TR = root.TR, C = TR.core, acts = TR.acts, views = TR.views;
  if (!C) return;
  TR.melave = api;
  var esc = C.esc, btn = C.btn, doc = root.document;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  function S() { return TR.state; }
  function get(k) { try { return JSON.parse(root.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function back() { return btn('tab', '← Назад', 'home', 'tr-quiet'); }
  function screen(title, body) { return '<div class="tr-bayit"><h3 tabindex="-1">' + title + '</h3>' + body + '</div>'; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function check(id, label, on, attr) { return '<label class="tr-check"><input type="checkbox" ' + (attr || 'data-pick') + '="' + esc(id) + '"' + (on ? ' checked' : '') + '> <span>' + label + '</span></label>'; }
  function picked(attr) { return [].map.call(doc.querySelectorAll('#tr-app [' + attr + ']:checked, .tr-sheet [' + attr + ']:checked'), function (el) { return el.getAttribute(attr); }); }
  function link(href, text, note) { return '<li><a href="' + href + '">' + text + '</a>' + (note ? ' <small>' + note + '</small>' : '') + '</li>'; }

  // ---------- בית המלווה ----------
  function lines() {
    var all = root.Rega && root.Rega.LINES;
    return all ? '<nav class="tr-lines" aria-label="Линии поддержки">' + all.map(function (l) { return '<a href="' + esc(l.href) + '"><b dir="ltr">' + esc(l.num) + '</b> <span>' + esc(l.name) + '</span></a>'; }).join('') + '</nav>' : '';
  }
  function companionHome() {
    var w = week(S(), C.today()).map(weekLine);
    var seen = (S().events || []).filter(function (e) { return e.by === 'companion'; }).slice(-3).reverse();
    return screen('Я сопровождающий',
      '<div class="tr-card"><div class="tr-f"><label for="tr-seen">Что я вижу со стороны</label><textarea id="tr-seen" rows="3" maxlength="500" placeholder="Коротко, что я видел"></textarea></div>' +
      check('show', 'Включить и в лист для врача', false, 'data-seen') + '<div class="tr-row">' + btn('seen_save', 'Сохранить', '', 'tr-main') + '</div>' +
      '<p class="tr-mute">Будет отмечено «наблюдение сопровождающего».</p>' + (seen.length ? ul(seen.map(function (e) { return M.he(e.date) + ' · ' + e.text; })) : '') + '</div>' +
      '<div class="tr-card"><h3>Что ждёт на этой неделе</h3>' + (w.length ? ul(w) : '<p class="tr-mute">На ближайшую неделю не записано ни приёмов, ни напоминаний.</p>') + '</div>' +
      '<div class="tr-card"><h3>Тоже для вас</h3><ul>' + link('/nefesh/mishpacha/', 'Объяснение для семьи (иврит)') + link('/kelim/shikum/shaot/', 'Учёт часов сопровождающего') + link('/nefesh/rega/', 'Трудный момент: дыхание и заземление') + '</ul></div>' +
      lines() + '<div class="tr-row">' + btn('who_me', 'Вернуться к «Я»', '', 'tr-sm') + btn('tab', 'Вся карта', 'all', 'tr-sm') + '</div>');
  }
  var oldHome = views.home;
  views.home = function () { return S().profile.companion ? companionHome() : oldHome(); };
  acts.seen_save = function () {
    var el = doc.getElementById('tr-seen'), text = el && el.value.trim();
    if (!text) { C.toast('Сначала напишите, что вы видели.'); return; }
    S().events.push({ id: D.uid(), date: C.today(), text: text, show: picked('data-seen').length > 0, doctorIds: [], by: 'companion' });
    C.used('seen'); C.save('Сохранено ✓');
  };
  function who(on) { S().profile.companion = on; C.used(on ? 'who_companion' : 'who_me'); C.save(); C.go('home'); }
  acts.who_me = function () { who(false); };
  acts.who_companion = function () { who(true); };

  var oldSettings = views.settings;
  if (oldSettings) views.settings = function () {
    var on = !!S().profile.companion;
    var b = function (act, label, sel) { return '<button type="button" class="tr-b' + (sel ? ' tr-on' : '') + '" data-act="' + act + '" aria-pressed="' + sel + '">' + (sel ? '✔ ' : '') + label + '</button>'; };
    return oldSettings() + '<div class="tr-bayit tr-settings"><div class="tr-set" role="group" aria-label="Кто сейчас пользуется"><h4>Кто сейчас пользуется</h4><div class="tr-grid">' + b('who_me', 'Я', !on) + b('who_companion', 'Сопровождающий', on) + '</div><p class="tr-mute">У сопровождающего свой главный экран, и его записи помечаются.</p></div></div>';
  };

  // ---------- הסיכום השבועי למלווה ----------
  acts.digest = function () {
    var ev = weekEvents(S(), C.today());
    C.sheet('Недельная сводка для сопровождающего', '<p>Отметьте, что включить. Неотмеченное не покидает телефон.</p>' +
      check('week', 'Что ждёт на этой неделе (приёмы и напоминания)') + check('logs', 'Как прошла неделя (средние по записям)') + check('meds', 'Мои лекарства') + check('name', 'Моё имя') +
      (ev.length ? '<h4>Что произошло: каждое по отдельности</h4>' + ev.map(function (e) { return check(e.id, esc(M.he(e.date) + ' · ' + e.text), false, 'data-ev'); }).join('') : '') +
      '<div class="tr-f"><label for="tr-help">Как мне можно помочь (необязательно)</label><textarea id="tr-help" rows="3" maxlength="500"></textarea></div>' +
      '<div class="tr-row">' + btn('digest_make', '🔒 Создать зашифрованную ссылку', '', 'tr-main') + '</div>');
  };
  acts.digest_make = function () {
    var pick = { events: picked('data-ev'), note: (doc.getElementById('tr-help') || {}).value };
    picked('data-pick').forEach(function (k) { pick[k] = true; });
    var x = digest(S(), C.today(), pick), code = D.linkCode();
    if (!x.parts.length && !x.note) { C.toast('Отметьте или напишите хотя бы что-то одно.'); return; }
    D.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#m=' + blob; TR.code = D.showCode(code);
      C.used('digest');
      C.sheet('Ссылка для сопровождающего готова', digestHtml(x) + '<p>Код для открытия: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Код передавайте отдельно от ссылки.</p><div class="tr-row">' +
        btn('digest_wa', 'Отправить в WhatsApp', '', 'tr-main') + btn('link_copy', 'Скопировать ссылку') + btn('code_copy', 'Скопировать код') + '</div>');
    }, function () { C.toast('Этот браузер не поддерживает шифрование.'); });
  };
  acts.digest_wa = function () { C.wa('Моя недельная сводка (открывается кодом, который я передам отдельно):\n' + TR.link); };
  function digestHtml(x) {
    var parts = Array.isArray(x.parts) ? x.parts : [];
    return '<div class="tr-card"><p class="tr-mute">' + (x.name ? esc(x.name) + ' · ' : '') + 'По состоянию на ' + M.he(x.at || '') + '</p>' + (x.note ? '<h4>Как можно помочь</h4><p>' + esc(x.note) + '</p>' : '') +
      parts.filter(Array.isArray).map(function (p) { return '<h4>' + esc(p[0]) + '</h4>' + ul(Array.isArray(p[1]) ? p[1] : []); }).join('') + '</div>';
  }
  // הצד של מי שקיבל את הקישור: רק קריאה, שום דבר לא נשמר
  TR.showDigest = function (x) {
    C.used('open_digest');
    C.sheet('Недельная сводка, которой с вами поделились', digestHtml(x) + '<p><a href="/nefesh/mishpacha/">Объяснение для семьи</a> (иврит)</p>' + lines(), 'tr-full');
  };
  var oldMore = views.more;
  if (oldMore) views.more = function () {
    return '<div class="tr-card"><h3>Недельная сводка для сопровождающего</h3><p class="tr-mute">Зашифрованная ссылка. Вы выбираете, что включить.</p><div class="tr-row">' + btn('digest', 'Выбрать и подготовить', '', 'tr-sm') + btn('tab', 'Перенести то, что я уже записал', 'import', 'tr-sm') + btn('tab', 'Ещё инструменты на сайте', 'links', 'tr-sm') + '</div></div>' + oldMore();
  };

  // ---------- להביא את מה שכבר רשמתי ----------
  var real = null;
  views.import = function () {
    if (S().demo) return screen('Перенести то, что я уже записал', '<p>Это пример. Сначала откройте свою карту, а потом переносите в неё.</p><div class="tr-row">' + btn('import_open', 'Открыть мою карту', '', 'tr-main') + '</div>' + back());
    var list = found(S(), get, C.today());
    return screen('Перенести то, что я уже записал', (list.length ?
      '<p>Найдено в этом телефоне, в других инструментах сайта. Копируется в карту; исходный инструмент остаётся как есть.</p>' + list.map(function (x) { return check(x.id, '<b>' + x.name + '</b> – ' + (x.id === 'rofe' ? 'Что я написал' : x.n + ' ' + x.unit), true, 'data-src'); }).join('') +
      '<div class="tr-row">' + btn('bring', 'Перенести отмеченное', '', 'tr-main') + '</div>' :
      '<p>Сейчас в других инструментах на этом телефоне нет ничего нового для переноса.</p>') +
      '<p class="tr-mute">Из дневника записей голосом ничего не переносится: <a href="/nefesh/yoman/">там запись отправляется на расшифровку</a> (иврит).</p>' + back());
  };
  acts.import_open = function () {
    D.load().then(function (mine) { TR.setState(mine || D.empty()); C.go('import'); }, function () { C.toast('Браузер не позволяет сохранять (возможно, приватный режим).'); });
  };
  acts.bring = function () {
    var ids = picked('data-src'), n = 0;
    if (!ids.length) { C.toast('Ничего не отмечено.'); return; }
    ids.forEach(function (id) { n += bring(S(), id, get, C.today()); });
    C.used('import'); C.save('Перенесено записей: ' + n + '. Исходные инструменты остались как были.');
  };
  acts.import_old = function () {
    if (S().demo) { acts.import_open(); return; }
    C.go('import');
  };

  // ---------- עוד כלים ----------
  views.links = function () {
    var g = function (title, items) { return '<h4>' + title + '</h4><ul>' + items.join('') + '</ul>'; };
    return screen('Ещё инструменты на сайте',
      g('Душевное состояние', [link('/nefesh/hayom/', 'Мой день'), link('/nefesh/michtav/', 'Письмо себе на следующий раз'), link('/nefesh/tmicha/', 'Поддержка'), link('/nefesh/koach/', 'Сколько у меня сил'), link('/nefesh/yoman/', 'Дневник голосом', '(запись отправляется на расшифровку)'), link('/kelim/tipul-post-trauma/', 'Терапевты, которых рекомендуют бойцы с ПТСР', '(отдельная страница, обращается к серверу)')]) +
      g('Комиссия и реабилитация', [link('/kelim/shikum/vaada/', 'Подготовка к медицинской комиссии'), link('/kelim/shikum/tik/', 'Досье для отдела реабилитации'), link('/kelim/shikum/yoman/', 'Дневник боли и функций'), link('/kelim/shikum/shaot/', 'Часы сопровождающего')]) +
      g('Напоминания и семья', [link('/kelim/briut/tizkorot/', 'Напоминания о лекарствах'), link('/kelim/machshev/tizkoret/', 'Напоминание о чём угодно'), link('/nefesh/mishpacha/', 'Объяснение для семьи (иврит)')]) + back());
  };

  // ---------- דף עובדות לוועדה ----------
  var oldRights = views.rights;
  if (oldRights) views.rights = function () {
    return oldRights() + '<div class="tr-card"><h3>Лист фактов для комиссии, из дневника</h3><p class="tr-mute">Что случилось, что записано и что пробовали. Только факты. Просмотрите его перед передачей.</p><div class="tr-row">' +
      [3, 6, 12].map(function (n) { return btn('facts', n + ' мес.', String(n), 'tr-sm'); }).join('') + '</div></div>';
  };
  acts.facts = function (months) {
    var s = S(), t = M.num(C.today()), a = t - Math.round((+months || 3) * 30.4);
    var inside = function (d) { return M.num(d) >= a && M.num(d) <= t; };
    var ev = (s.events || []).filter(function (e) { return inside(e.date); }).sort(function (x, y) { return M.num(x.date) - M.num(y.date); });
    var f = facts(s, a, t), recent = facts(s, t - 29, t), treat = TR.linesText ? TR.linesText().split('\n').filter(Boolean) : [];
    var visits = (s.visits || []).filter(function (v) { return inside(v.date); }).length;
    var part = function (title, rows) { return rows.length ? '<h3>' + title + '</h3>' + ul(rows) : ''; };
    var row = function (x) { return x[0] + ': ' + x[1]; };
    TR.printable = '<h2>Факты из дневника' + (s.profile.name ? ' – ' + esc(s.profile.name) : '') + '</h2><p>' + M.he(M.fromNum(a)) + ' до ' + M.he(C.today()) + (visits ? ' · Записанные визиты: ' + visits : '') + '</p>' +
      part('Что случилось', ev.map(function (e) { return M.he(e.date) + ' · ' + e.text + (e.by === 'companion' ? ' (наблюдение сопровождающего)' : ''); })) +
      part('Записи за весь период', f.map(row)) + part('Записи за последние 30 дней', recent.map(row)) + part('Опробованные виды лечения и лекарства', treat) +
      '<p class="tr-mute">Самоотчёт. Это не медицинская карта и не определение права на льготы.</p>';
    C.used('facts');
    C.sheet('Лист фактов для комиссии', TR.printable + '<div class="tr-row">' + btn('print', 'Распечатать / PDF', '', 'tr-main') + '</div><p><a href="/kelim/shikum/vaada/ru/">Подготовка к медицинской комиссии</a></p>', 'tr-wide');
  };
})(typeof window !== 'undefined' ? window : this);
