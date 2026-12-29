(function () {
  'use strict';
  var KEY = 'gmilaMeishun1', H = 3600000, D = 86400000;
  var $ = function (id) { return document.getElementById(id); };
  if (!$('gm-tool')) return;

  function demoState() {
    var now = Date.now();
    return {
      v: 1, demo: true, mode: 'full', type: 'cig', quit: now - 10 * D - 3 * H,
      perDay: 15, price: 40, perPack: 20, weekly: 70, msg: 'Я бросаю, чтобы бегать с детьми и не задыхаться.',
      goal: { name: 'Велосипед для дочки', sum: 900 },
      log: [
        { t: now - 8 * D + H, k: 'urge', why: 'Кофе' },
        { t: now - 6 * D, k: 'slip', n: 1, why: 'Стресс на работе' },
        { t: now - 3 * D + H, k: 'urge', why: 'Кофе' },
        { t: now - D + 2 * H, k: 'urge', why: 'После еды' }
      ],
      sh: { target: 25, step: 3, run: 0, wins: [] }
    };
  }

  function num(v, def, max) {
    var n = parseFloat(v);
    return isFinite(n) && n >= 0 ? Math.min(n, max) : def;
  }

  // גם לקובץ גיבוי: מקבלים רק שדות מוכרים, בטווחים סבירים
  function clean(o) {
    var d = demoState(), now = Date.now();
    if (!o || o.v !== 1 || !Array.isArray(o.log)) return null;
    var sh = o.sh || {}, g = o.goal || {};
    return {
      v: 1, demo: false,
      mode: o.mode === 'step' ? 'step' : 'full',
      type: ['cig', 'ecig', 'narg'].indexOf(o.type) > -1 ? o.type : 'cig',
      quit: num(o.quit, now, now + 3650 * D),
      perDay: num(o.perDay, 15, 200), price: num(o.price, 40, 1000), perPack: num(o.perPack, 20, 100) || 20,
      weekly: num(o.weekly, 70, 10000), msg: String(o.msg || '').slice(0, 300),
      goal: { name: String(g.name || '').slice(0, 60), sum: num(g.sum, 0, 1e7) },
      log: o.log.slice(-2000).filter(function (e) { return e && isFinite(e.t); }).map(function (e) {
        return { t: +e.t, k: e.k === 'slip' ? 'slip' : 'urge', n: num(e.n, 1, 200), why: String(e.why || '').slice(0, 40) };
      }),
      sh: {
        target: num(sh.target, 25, 336) || d.sh.target, step: num(sh.step, 3, 48) || 3, run: num(sh.run, 0, now),
        wins: (Array.isArray(sh.wins) ? sh.wins : []).slice(-500).map(function (w) { return { t: num(w && w.t, 0, now), h: num(w && w.h, 0, 1000) }; })
      }
    };
  }

  var S = null;
  try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  if (!S) S = demoState();

  function save() {
    if (S.demo) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { say('Браузер не даёт сохранить. Скачайте файл резервной копии, чтобы не потерять данные.'); }
  }
  function used(how) { if (window.toolUsed) window.toolUsed('gmila_meishun', { how: how }); }
  function say(t) { $('gm-msg').textContent = t; }
  function demoTail() { return S.demo ? ' (Это пример, он не сохраняется. Заполните свои данные выше.)' : ''; }

  function dailyUnits() { return S.perDay; }
  function dailyCost() { return S.type === 'cig' ? S.perDay * S.price / S.perPack : S.weekly / 7; }
  function unitCost() { return S.perDay > 0 ? dailyCost() / S.perDay : 0; }
  function unitName() { return S.type === 'cig' ? 'сигарет' : S.type === 'ecig' ? 'сеансов вейпинга' : 'чаш кальяна'; }
  function slips() { return S.log.filter(function (e) { return e.k === 'slip' && e.t >= S.quit; }); }
  function urges() { return S.log.filter(function (e) { return e.k === 'urge'; }); }

  function calc() {
    var now = Date.now(), ms, last = S.quit, sl = slips(), n = 0, best = 0, prev = S.quit;
    if (S.mode === 'step') {
      ms = S.sh.wins.reduce(function (a, w) { return a + w.h * H; }, 0) + (S.sh.run ? Math.max(0, now - S.sh.run) : 0);
      return { ms: ms, streak: S.sh.run ? now - S.sh.run : 0, best: ms, money: ms / D * dailyCost(), units: ms / D * dailyUnits() };
    }
    ms = Math.max(0, now - S.quit);
    sl.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (e) {
      n += e.n; best = Math.max(best, e.t - prev); prev = e.t; last = Math.max(last, e.t);
    });
    var streak = Math.max(0, now - last);
    return {
      ms: ms, streak: streak, best: Math.max(best, streak),
      money: Math.max(0, ms / D * dailyCost() - n * unitCost()),
      units: Math.max(0, ms / D * dailyUnits() - n)
    };
  }

  function dur(ms, secs) {
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
    var t = (d ? (d === 1 ? '1 день, ' : d + ' дн., ') : '') + h + ' ч, ' + m + ' мин';
    return secs ? t + ', ' + (s % 60) + ' с' : t;
  }
  function nis(v) { return Math.floor(v).toLocaleString('ru-RU') + ' ₪'; }
  function when(t) { return new Date(t).toLocaleString('ru-RU', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function el(tag, text, cls) { var x = document.createElement(tag); if (text != null) x.textContent = text; if (cls) x.className = cls; return x; }
  function fill(box, items) { box.textContent = ''; items.forEach(function (i) { box.appendChild(i); }); }

  function tick() {
    var c = calc(), future = S.mode === 'full' && S.quit > Date.now();
    $('gm-time-label').textContent = S.mode === 'step' ? 'Накопленное чистое время' : future ? 'До дня отказа' : 'С тех пор как вы бросили';
    $('gm-time').textContent = future ? dur(S.quit - Date.now(), true) : dur(c.ms, true);
    $('gm-money').textContent = nis(c.money);
    $('gm-units').textContent = Math.floor(c.units).toLocaleString('ru-RU');
    $('gm-units-label').textContent = unitName() + ' не выкурено';
    $('gm-streak').textContent = dur(c.streak);
    stepClock();
  }

  var HEALTH = [
    [20 * 60000, '20 минут', 'Пульс и давление снижаются'],
    [12 * H, '12 часов', 'Уровень угарного газа в крови возвращается к норме'],
    [14 * D, 'От 2 до 12 недель', 'Улучшаются кровообращение и работа лёгких'],
    [30 * D, 'От 1 до 9 месяцев', 'Меньше кашля и одышки'],
    [365 * D, '1 год', 'Риск ишемической болезни сердца примерно вдвое ниже, чем у курящего'],
    [5 * 365 * D, 'От 5 до 15 лет', 'Риск инсульта снижается до уровня некурящего'],
    [10 * 365 * D, '10 лет', 'Риск рака лёгких примерно вдвое ниже, чем у курящего, снижается и риск других видов рака'],
    [15 * 365 * D, '15 лет', 'Риск ишемической болезни сердца как у некурящего']
  ];

  function renderHealth() {
    var s = S.mode === 'step' ? (S.sh.run ? Date.now() - S.sh.run : 0) : calc().streak, next = true;
    fill($('gm-health'), HEALTH.map(function (h) {
      var done = s >= h[0], li = el('li'), mark = done ? '✅ Достигнуто' : next ? '⏳ Следующее' : '○ Впереди';
      if (!done) next = false;
      var span = el('span'); span.appendChild(el('b', h[1] + ': ')); span.appendChild(document.createTextNode(h[2]));
      li.appendChild(span); li.appendChild(el('small', mark));
      return li;
    }));
  }

  function renderAwards() {
    var c = calc(), res = urges().length;
    var list = [
      ['Первый день', c.best >= D], ['3 дня', c.best >= 3 * D], ['Неделя', c.best >= 7 * D], ['Две недели', c.best >= 14 * D],
      ['Месяц', c.best >= 30 * D], ['100 дней', c.best >= 100 * D], ['Год', c.best >= 365 * D],
      ['100 ₪ в кармане', c.money >= 100], ['1000 ₪ в кармане', c.money >= 1000], ['100 не выкурено', c.units >= 100],
      ['Первая пережитая тяга', res >= 1], ['10 пережитых приступов тяги', res >= 10], ['50 пережитых приступов тяги', res >= 50]
    ];
    fill($('gm-awards'), list.map(function (a) {
      var li = el('li'); li.appendChild(el('span', a[0])); li.appendChild(el('small', a[1] ? '🏆 Получено' : 'Ещё нет'));
      return li;
    }));
  }

  function renderGoal() {
    var c = calc(), g = S.goal, p = g.sum > 0 ? Math.min(100, c.money / g.sum * 100) : 0;
    $('gm-bar').style.width = p + '%';
    $('gm-bar-box').setAttribute('aria-valuenow', Math.floor(p));
    var left = g.sum - c.money, days = dailyCost() > 0 ? Math.ceil(left / dailyCost()) : 0;
    $('gm-goal-out').textContent = !g.sum ? 'Напишите цель и сумму и увидите, сколько уже накоплено.' :
      (g.name || 'Моя цель') + ': ' + Math.floor(p) + '% из ' + nis(g.sum) + (left > 0 ? (days ? ', ещё примерно ' + days + ' дн. без курения' : '') : ' – цель достигнута! 🎉');
  }

  function topHours() {
    var a = [], i;
    for (i = 0; i < 24; i++) a.push(0);
    S.log.forEach(function (e) { a[new Date(e.t).getHours()]++; });
    var top = a.map(function (n, h) { return [n, h]; }).filter(function (x) { return x[0]; })
      .sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).map(function (x) { return x[1]; });
    return { all: a, top: top };
  }
  function hh(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  function renderLog() {
    var t = topHours(), max = Math.max.apply(null, t.all) || 1;
    fill($('gm-hours'), t.all.map(function (n) { var i = el('i'); i.style.height = (n / max * 100) + '%'; return i; }));
    $('gm-risk').textContent = t.top.length ? 'Ваши опасные часы: ' + t.top.map(hh).join(', ') : 'Записей пока нет. После нескольких приступов тяги здесь появятся трудные часы.';
    var rows = S.log.slice().sort(function (a, b) { return b.t - a.t; }).slice(0, 15);
    fill($('gm-log'), rows.map(function (e) {
      var li = el('li'), b = el('button', '✕');
      b.type = 'button';
      b.setAttribute('aria-label', 'Удалить запись от ' + when(e.t));
      b.addEventListener('click', function () {
        if (!window.confirm('Удалить эту запись?')) return;
        S.log.splice(S.log.indexOf(e), 1); save(); render(); say('Запись удалена.');
      });
      li.appendChild(el('span', when(e.t) + ' · ' + (e.k === 'slip' ? 'Выкурено: ' + e.n : 'Пережитая тяга') + (e.why ? ' · ' + e.why : '')));
      li.appendChild(b);
      return li;
    }));
  }

  function renderSheet() {
    var c = calc(), sl = S.log.filter(function (e) { return e.k === 'slip'; }), why = {};
    S.log.forEach(function (e) { if (e.why) why[e.why] = (why[e.why] || 0) + 1; });
    var trig = Object.keys(why).sort(function (a, b) { return why[b] - why[a]; }).slice(0, 4).join(', ');
    var t = topHours();
    var lines = [
      'Тип: ' + (S.type === 'cig' ? 'Сигареты' : S.type === 'ecig' ? 'Электронная сигарета' : 'Кальян'),
      'До отказа: ' + S.perDay + ' ' + unitName() + ' в день',
      S.mode === 'step' ? 'Постепенный отказ, текущая цель: ' + S.sh.target + ' ч' : 'Дата отказа: ' + new Date(S.quit).toLocaleDateString('ru-RU'),
      'Текущая серия: ' + dur(c.streak),
      'Записано срывов: ' + sl.length,
      'Приступов тяги пережито без курения: ' + urges().length,
      'Что вызывает тягу: ' + (trig || 'не записано'),
      'Трудные часы: ' + (t.top.length ? t.top.map(hh).join(', ') : 'не записано'),
      'Прошлые попытки и вопросы для группы: ____________________'
    ];
    fill($('gm-sheet-list'), lines.map(function (x) { return el('li', x); }));
  }

  function render() {
    $('gm-demo').hidden = !S.demo;
    $('gm-step-card').hidden = S.mode !== 'step';
    tick(); renderHealth(); renderAwards(); renderGoal(); renderLog(); renderSheet();
  }

  /* טופס הפרטים */
  function toLocal(t) { var d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }
  function showFields() {
    var cig = $('gm-type').value === 'cig';
    $('gm-cig-fields').hidden = !cig; $('gm-other-fields').hidden = cig;
    $('gm-quit-box').hidden = $('gm-mode').value === 'step';
  }
  function toForm() {
    $('gm-mode').value = S.mode; $('gm-type').value = S.type; $('gm-quit').value = toLocal(S.quit);
    $('gm-perday').value = S.perDay; $('gm-price').value = S.price; $('gm-perpack').value = S.perPack;
    $('gm-weekly').value = S.weekly; $('gm-mymsg').value = S.msg;
    $('gm-goal-name').value = S.goal.name; $('gm-goal-sum').value = S.goal.sum || '';
    $('gm-step').value = S.sh.step; $('gm-target').value = S.sh.target;
    showFields();
  }
  function goReal() {
    if (!S.demo) return;
    S.demo = false; S.log = []; S.msg = ''; S.goal = { name: '', sum: 0 }; S.sh.run = 0; S.sh.wins = [];
    $('gm-mymsg').value = ''; $('gm-goal-name').value = ''; $('gm-goal-sum').value = '';
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  $('gm-type').addEventListener('change', showFields);
  $('gm-mode').addEventListener('change', showFields);
  $('gm-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = new Date($('gm-quit').value).getTime();
    var mine = $('gm-mymsg').value === demoState().msg ? '' : $('gm-mymsg').value;
    goReal();
    S.mode = $('gm-mode').value; S.type = $('gm-type').value;
    S.quit = isFinite(q) ? q : Date.now();
    S.perDay = num($('gm-perday').value, 15, 200); S.price = num($('gm-price').value, 40, 1000);
    S.perPack = num($('gm-perpack').value, 20, 100) || 20; S.weekly = num($('gm-weekly').value, 70, 10000);
    S.msg = mine.slice(0, 300); $('gm-mymsg').value = S.msg;
    save(); render(); used('save'); say('Сохранено на вашем телефоне или компьютере. Удачи!');
  });
  $('gm-goal-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    S.goal = { name: $('gm-goal-name').value.slice(0, 60), sum: num($('gm-goal-sum').value, 0, 1e7) };
    save(); renderGoal(); used('goal'); say('Цель обновлена.' + demoTail());
  });

  /* כפתור דחף */
  var timer = null, end = 0, began = 0;
  function breathe() {
    var s = Math.floor((Date.now() - began) / 1000) % 14;
    var p = s < 4 ? ['Медленно вдохните', 1] : s < 8 ? ['Задержите', 1] : ['Медленно выдохните', 0.6];
    if ($('gm-breath').textContent !== p[0]) { $('gm-breath').textContent = p[0]; $('gm-circle').style.transform = 'scale(' + p[1] + ')'; }
  }
  function urgeTick() {
    var left = Math.max(0, Math.round((end - Date.now()) / 1000));
    $('gm-count').textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    if (left) breathe();
    else { clearInterval(timer); $('gm-breath').textContent = 'Прошло 5 минут. Как вы сейчас?'; }
  }
  $('gm-urge-btn').addEventListener('click', function () {
    $('gm-urge').hidden = false; began = Date.now(); end = began + 5 * 60000;
    $('gm-mine').textContent = $('gm-mymsg').value || 'Тяга — это волна: она поднимается, достигает пика и спадает. Переждите её.';
    clearInterval(timer); urgeTick(); timer = setInterval(urgeTick, 500);
    $('gm-urge-h').focus(); used('urge_start');
  });
  function closeUrge() { clearInterval(timer); $('gm-urge').hidden = true; $('gm-urge-btn').focus(); }
  function record(k, n, why) {
    S.log.push({ t: Date.now(), k: k, n: n, why: why });
    if (k === 'slip' && S.mode === 'step') S.sh.run = 0;
    save(); render(); used(k);
  }
  $('gm-passed').addEventListener('click', function () {
    record('urge', 1, $('gm-why').value); closeUrge(); say('Отлично. Тяга прошла, и вы не закурили.' + demoTail());
  });
  $('gm-close').addEventListener('click', closeUrge);
  $('gm-slip').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var n = Math.max(1, Math.round(num($('gm-slip-n').value, 1, 200)));
    record('slip', n, $('gm-slip-why').value); $('gm-slip-box').open = false;
    say('Записано. Срыв не стирает то, что вы сэкономили, и вашу историю. Продолжаем с этого момента.' + demoTail());
  });

  /* הפסקה בהדרגה */
  function stepClock() {
    if (S.mode !== 'step') return;
    var run = S.sh.run, goal = S.sh.target * H, gone = run ? Date.now() - run : 0;
    $('gm-step-out').textContent = !run ? 'Следующая цель: ' + S.sh.target + ' ч без курения. Нажмите, когда начинаете, например при наступлении шаббата.' :
      gone < goal ? 'Ещё ' + dur(goal - gone) + ' до цели в ' + S.sh.target + ' ч.' : 'Вы достигли цели в ' + S.sh.target + ' ч! Нажмите «Получилось», чтобы увеличить.';
    $('gm-step-start').hidden = !!run;
    $('gm-step-done').hidden = !(run && gone >= goal);
    $('gm-step-stop').hidden = !run;
  }
  $('gm-step-start').addEventListener('click', function () { S.sh.run = Date.now(); save(); render(); used('step_start'); say('Таймер запущен.' + demoTail()); });
  $('gm-step-stop').addEventListener('click', function () {
    var h = (Date.now() - S.sh.run) / H;
    S.sh.wins.push({ t: Date.now(), h: h }); S.sh.run = 0; save(); render(); say('Остановили. Прошедшие часы сохранены.');
  });
  $('gm-step-done').addEventListener('click', function () {
    S.sh.wins.push({ t: Date.now(), h: (Date.now() - S.sh.run) / H }); S.sh.run = 0;
    S.sh.target = Math.min(336, S.sh.target + S.sh.step); $('gm-target').value = S.sh.target;
    save(); render(); used('step_done'); say('Отлично. Следующая цель: ' + S.sh.target + ' ч.');
  });
  $('gm-step-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    S.sh.target = num($('gm-target').value, 25, 336) || 25; S.sh.step = num($('gm-step').value, 3, 48) || 3;
    save(); render(); say('Цель обновлена.' + demoTail());
  });

  /* קבצים */
  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  $('gm-ics').addEventListener('click', function () {
    var hours = topHours().top;
    if (!hours.length) { say('В дневнике пока нет опасных часов. Запишите несколько приступов тяги и попробуйте снова.'); return; }
    function stamp(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(d.getHours()) + p(d.getMinutes()) + '00'; }
    var out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//gmila//HE'], now = new Date();
    hours.forEach(function (h) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, h - 1, 45);
      out.push('BEGIN:VEVENT', 'UID:gmila-' + h + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + stamp(now), 'DTSTART:' + stamp(d),
        'DURATION:PT15M', 'RRULE:FREQ=DAILY;COUNT=30', 'SUMMARY:Скоро трудный час – подготовьтесь',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Подготовиться к тяге', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    out.push('END:VCALENDAR');
    download('tizkorot-gmila.ics', new Blob([out.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    used('ics'); say('Файл скачан. Откройте его, чтобы добавить напоминания в календарь.');
  });
  $('gm-export').addEventListener('click', function () {
    if (S.demo) { say('Это пока пример. Заполните свои данные, и тогда можно сделать резервную копию.'); return; }
    download('gmila-meishun-backup.json', new Blob([JSON.stringify(S)], { type: 'application/json' }));
    used('export'); say('Файл резервной копии скачан. Сохраните его в надёжном месте.');
  });
  $('gm-import').addEventListener('change', function () {
    var f = this.files[0], input = this;
    if (!f || f.size > 1000000) { say('Файл не подходит.'); return; }
    var r = new FileReader();
    r.onload = function () {
      var o = null;
      try { o = clean(JSON.parse(r.result)); } catch (e) {}
      input.value = '';
      if (!o) { say('Это не файл резервной копии этого инструмента.'); return; }
      if (!S.demo && !window.confirm('Заменить здешние данные данными из файла?')) return;
      S = o; save(); toForm(); render(); used('import'); say('Данные восстановлены.');
    };
    r.readAsText(f);
  });
  $('gm-reset').addEventListener('click', function () {
    if (!window.confirm('Удалить все данные инструмента с этого устройства? Отменить будет нельзя.')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    S = demoState(); toForm(); render(); say('Данные удалены.');
  });
  $('gm-print').addEventListener('click', function () { renderSheet(); used('print'); window.print(); });

  /* כרטיס שיתוף */
  $('gm-card-btn').addEventListener('click', function () {
    var cv = $('gm-canvas'), x = cv.getContext('2d'), c = calc();
    cv.hidden = false;
    x.fillStyle = '#0b3d91'; x.fillRect(0, 0, 1080, 1350);
    x.direction = 'rtl'; x.textAlign = 'center';
    function line(t, y, size, color) { x.fillStyle = color || '#fff'; x.font = 'bold ' + size + 'px Arial'; x.fillText(t, 540, y, 1000); }
    line('Бросить курить', 190, 90, '#ffe14d');
    line(String(Math.floor(c.ms / D)), 520, 300);
    line('дней без курения', 640, 80);
    line(nis(c.money), 860, 140, '#ffe14d');
    line('осталось в кармане', 950, 64);
    line(Math.floor(c.units).toLocaleString('ru-RU') + ' ' + unitName() + ' не выкурено', 1100, 60);
    line('hakelim.com · бесплатно', 1270, 52);
    cv.setAttribute('aria-label', 'Карточка для публикации: ' + Math.floor(c.ms / D) + ' дн., ' + nis(c.money) + ' осталось в кармане');
    $('gm-share').hidden = false; used('card');
  });
  $('gm-share').addEventListener('click', function () {
    $('gm-canvas').toBlob(function (b) {
      if (!b) return;
      var f = null;
      try { f = new File([b], 'gmila.png', { type: 'image/png' }); } catch (e) {}
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], text: 'https://hakelim.com/kelim/briut/gmila-meishun/' }).then(function () { used('share'); }).catch(function () {});
      } else { download('gmila.png', b); used('download'); }
    });
  });

  toForm(); render();
  setInterval(tick, 1000);
  setInterval(function () { renderHealth(); renderAwards(); renderGoal(); }, 60000);
})();
