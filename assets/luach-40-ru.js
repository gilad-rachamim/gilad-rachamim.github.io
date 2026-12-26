// לוח 40 יום – מעקב הרגל אחד. הכול נשמר רק במכשיר (localStorage), בלי שרת.
// הימים ממוספרים לפי תאריך ההתחלה. יום שלא סומן נשאר ריק, והלוח לא נמחק.
(function () {
  'use strict';
  var KEY = 'luach40-v1-ru', TOOL = 'kelim_maakav_hergelim', PAGE = 'https://hakelim.com/kelim/maakav-hergelim/ru/';
  var root = document.getElementById('lh-app');
  if (!root) return;
  var mem = null;
  var SEFER = /[?&]utm_source=sefer(&|$)/.test(location.search);
  var AREAS = ['Здоровье тела', 'Душевное здоровье', 'Отношения и семья', 'Заработок', 'Учёба и дух', 'Призвание и служение'];
  var EXAMPLES = ['10 минут ходьбы', 'Выключить телефон в 23:00', '10 минут учёбы', 'Четверть часа с близким человеком без телефона', 'Стакан воды после пробуждения'];
  var Q = [['good', 'Что получилось на этой неделе?'], ['stop', 'Что меня остановило?'], ['fix', 'Что в моих силах исправить?'], ['help', 'Кого я попрошу помочь?']];

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && valid(s)) return s; } catch (e) {} return mem; }
  function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function valid(s) { return !!(s && typeof s.task === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.start || '') && s.days && typeof s.days === 'object'); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(x) { var p = x.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function dayDate(s, n) { var d = parse(s.start); d.setDate(d.getDate() + n - 1); return d; }
  function short(d) { return d.getDate() + '.' + pad(d.getMonth() + 1); }
  function today(s) { return Math.round((parse(iso(new Date())) - parse(s.start)) / 864e5) + 1; }
  function count(s) { var full = 0, small = 0; for (var n = 1; n <= 40; n++) { if (s.days[n] === 1) full++; else if (s.days[n] === 2) small++; } return { full: full, small: small, all: full + small }; }
  function stage(n) { return n <= 7 ? 'a' : n <= 19 ? 'b' : n === 20 ? 'm' : n < 40 ? 'c' : 'z'; }

  // ---------- גיבוי בקישור: כל הלוח אחרי ה-# (לא נשלח לשרת) ----------
  function pack(s) { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(t) { try { var s = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))))); return valid(s) ? s : null; } catch (e) { return null; } }
  function backupLink(s) { var c = JSON.parse(JSON.stringify(s)); delete c.past; return PAGE + '#b=' + pack(c); }

  // ---------- ציור ----------
  function grid(s, t, demo) {
    var h = '<ol class="lh-grid" aria-label="Таблица на сорок дней">';
    for (var n = 1; n <= 40; n++) {
      var v = s.days[n] || 0, cls = 'lh-c s-' + stage(n) + (v === 1 ? ' on' : v === 2 ? ' small' : '') + (n === t ? ' now' : '') + (n > t ? ' later' : '');
      var label = 'День ' + n + ', ' + short(dayDate(s, n)) + (v === 1 ? ', сделано' : v === 2 ? ', сделана маленькая версия' : ', не отмечено');
      h += '<li><button type="button" class="' + cls + '"' + (demo ? ' tabindex="-1"' : ' data-day="' + n + '"') + ' aria-label="' + label + '"><b>' + n + '</b><span>' + (v === 1 ? '✓' : v === 2 ? '½✓' : short(dayDate(s, n))) + '</span></button></li>';
    }
    return h + '</ol><p class="lh-key"><span class="k-a">1–7 Начинаем с малого</span><span class="k-b">8–19 Преодоление</span><span class="k-m">20 Остановиться и подумать</span><span class="k-c">21–39 Привычка несёт вас</span><span class="k-z">40 Итог и благодарность</span></p>';
  }

  function demo() {
    var d = new Date(); d.setDate(d.getDate() - 12);
    var s = { task: '10 минут ходьбы после ужина', start: iso(d), days: {} };
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].forEach(function (n) { s.days[n] = n === 9 ? 2 : 1; });
    root.innerHTML = '<div class="lh-box"><p class="lh-tag">Пример</p><p class="lh-task">' + esc(s.task) + '</p>' +
      '<p class="lh-sub">День 13 из 40 · сделано 11. День 6 остался пустым, и мы продолжаем.</p>' + grid(s, 13, true) +
      '<button type="button" class="btn btn-gold lh-big" data-act="new">Начать мои 40 дней</button></div>';
  }

  function form(s, note) {
    var x = s || { area: '', task: '', time: '', place: '', why: '', small: '' };
    var tm = new Date(); tm.setDate(tm.getDate() + 1);
    var opts = '<option value="">Выбрать (необязательно)</option>' + AREAS.map(function (a) { return '<option' + (x.area === a ? ' selected' : '') + '>' + a + '</option>'; }).join('');
    root.innerHTML = '<form class="lh-box lh-form" novalidate><h2>Карточка задачи</h2>' + (note ? '<p class="lh-sub">' + note + '</p>' : '') +
      '<label>Сфера<select name="area">' + opts + '</select></label>' +
      '<label>Моя задача одним предложением<input name="task" maxlength="90" required value="' + esc(x.task) + '" placeholder="То, на что в конце дня можно ответить: сделал или нет"></label>' +
      '<div class="lh-chips">' + EXAMPLES.map(function (e) { return '<button type="button" data-ex="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<label>Маленькая версия на трудный день<input name="small" maxlength="90" value="' + esc(x.small) + '" placeholder="Например: 2 минуты вместо 10"></label>' +
      '<div class="lh-two"><label>В какое время<input type="time" name="time" value="' + esc(x.time) + '"></label><label>Где<input name="place" maxlength="40" value="' + esc(x.place) + '"></label></div>' +
      '<label>Моё «зачем»<textarea name="why" rows="3" maxlength="400" placeholder="Почему это важно для меня? Кто выиграет, когда у меня получится?">' + esc(x.why) + '</textarea></label>' +
      (x.start ? '' : '<label>Когда начинаем<select name="from"><option value="0">Сегодня</option><option value="1">Завтра (' + short(tm) + ')</option></select></label>') +
      '<p class="lh-err" role="alert"></p><button type="submit" class="btn btn-gold lh-big">' + (x.start ? 'Сохранить' : 'Создать мою таблицу') + '</button>' +
      '<p class="lh-sub">Сохраняется только в вашем телефоне. Без регистрации.</p></form>';
    var f = root.querySelector('form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var task = f.task.value.trim();
      if (!task) { f.querySelector('.lh-err').textContent = 'Напишите одну задачу коротким предложением.'; f.task.focus(); return; }
      var n = x.start ? JSON.parse(JSON.stringify(x)) : { days: {}, refl: {}, past: (load() || {}).past || [] };
      ['area', 'task', 'small', 'time', 'place', 'why'].forEach(function (k) { n[k] = f[k].value.trim(); });
      if (!x.start) { var d = new Date(); d.setDate(d.getDate() + +f.from.value); n.start = iso(d); }
      var ok = save(n);
      used('add');
      board(x.start ? 'Сохранено.' : 'Ваша таблица готова. Отправьте себе ссылку-копию (внизу).' + (ok ? '' : ' Внимание: этот браузер не сохраняет данные.'));
      root.scrollIntoView({ block: 'start' });
    });
  }

  function message(s, t) {
    if (t < 1) return 'Начинаем ' + short(parse(s.start)) + '. Уже можно повесить своё «зачем» перед глазами.';
    if (t > 40) return 'Сорок дней позади. Пора подвести итог.';
    if (t > 1 && !s.days[t - 1] && !s.days[t]) return (t > 2 && !s.days[t - 2]) ? 'Хорошо, что вы вернулись. Таблица не стирается. Продолжайте с сегодняшнего дня, пусть даже с маленькой версии.' : 'Вчерашняя клетка осталась пустой, и это нормально. Сегодня следующий день: продолжаем.';
    if (s.days[t]) return 'Сегодняшний день отмечен. Молодец!';
    return t <= 7 ? 'Начинаем с малого.' : t <= 19 ? 'Дни преодоления. В трудный день – маленькая версия.' : t === 20 ? 'Полпути. Остановитесь и подумайте.' : t < 40 ? 'Привычка начинает нести вас.' : 'Сороковой день!';
  }

  function refl(s, key, title, open) {
    var v = (s.refl || {})[key] || {};
    return '<details class="lh-box lh-refl"' + (open ? ' open' : '') + '><summary>' + title + '</summary>' + Q.map(function (q) {
      return '<label>' + q[1] + '<textarea rows="2" maxlength="300" data-refl="' + key + '" data-q="' + q[0] + '">' + esc(v[q[0]]) + '</textarea></label>';
    }).join('') + '<p class="lh-sub">Сохраняется по мере ввода.</p></details>';
  }

  function board(note) {
    var s = load();
    if (!s) return SEFER ? form(null, 'Пришли из книги? Заполните карточку задачи, и таблица откроется.') : demo();
    var t = today(s), c = count(s), live = t >= 1 && t <= 40, over = t > 40;
    var h = '<div class="lh-box">' + (note ? '<p class="lh-note" role="status">' + esc(note) + '</p>' : '') +
      '<p class="lh-task">' + esc(s.task) + '</p><p class="lh-sub">' + (live ? 'День ' + t + ' из 40 · ' : '') + 'Сделано: ' + c.all + (c.small ? ' (из них в маленькой версии: ' + c.small + ')' : '') + ' · День 40: ' + short(dayDate(s, 40)) + '</p>' +
      '<p class="lh-msg">' + message(s, t) + '</p>';
    if (live) h += '<div class="lh-today"><button type="button" class="btn btn-gold lh-big" data-mark="1" aria-pressed="' + (s.days[t] === 1) + '">' + (s.days[t] === 1 ? '✓ Сегодня сделано' : 'Сегодня сделано') + '</button>' +
      '<button type="button" class="btn btn-line" data-mark="2" aria-pressed="' + (s.days[t] === 2) + '">' + (s.days[t] === 2 ? '✓ ' : '') + 'Сделана маленькая версия' + (s.small ? ': ' + esc(s.small) : '') + '</button></div>';
    h += grid(s, t) + '<p class="lh-sub">Забыли отметить? Нажмите на клетку этого дня.</p>';
    if (s.why) h += '<p class="lh-why"><b>Моё «зачем»:</b> ' + esc(s.why) + '</p>';
    h += '</div>';
    if (over || t === 40 && s.days[40]) h += '<div class="lh-box lh-end"><h2>День 40: подводим итог и благодарим</h2><p>Ваш результат: ' + c.all + ' из 40. Каждый из этих дней – ваш. Что дальше?</p>' +
      '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="again">Продолжить: ещё 40</button><button type="button" class="btn btn-line" data-act="grow">Увеличить задачу</button><button type="button" class="btn btn-line" data-act="other">Другая задача</button></div></div>';
    if (t >= 20) h += refl(s, 'd20', 'День 20: что работает и что исправить?', t < 27 && !(s.refl || {}).d20);
    var w = Math.min(5, Math.max(1, Math.floor((Math.max(t, 1) - 1) / 7)));
    h += refl(s, 'w' + w, 'Еженедельное размышление – неделя ' + w, false);
    h += '<div class="lh-box lh-tools"><h2>Сохранить и не потерять</h2><p class="lh-sub">Таблица хранится только в этом браузере. Отправьте себе ссылку-копию: открыв её, вы восстановите таблицу на любом устройстве. В ссылке есть всё, что вы написали, поэтому отправляйте её только себе.</p>' +
      '<div class="lh-row"><a class="btn btn-gold" data-act="bwa" href="https://wa.me/?text=' + encodeURIComponent('Ссылка-копия моей таблицы на 40 дней (сохранить у себя):\n' + backupLink(s)) + '" target="_blank" rel="noopener">Резервная копия в WhatsApp</a>' +
      '<button type="button" class="btn btn-line" data-act="copy">Скопировать ссылку-копию</button>' +
      '<button type="button" class="btn btn-line" data-act="ics">Ежедневное напоминание в календаре</button>' +
      '<button type="button" class="btn btn-line" data-act="print">Распечатать и повесить</button>' +
      '<a class="btn btn-line" data-act="swa" href="https://wa.me/?text=' + encodeURIComponent('У меня день ' + Math.min(40, Math.max(1, t)) + ' из 40 по одной привычке. Присоединишься? ' + PAGE) + '" target="_blank" rel="noopener">Поделиться с другом и попросить поддержки</a></div>' +
      '<div class="lh-row lh-quiet"><button type="button" data-act="edit">Изменить карточку</button><button type="button" data-act="other">Начать новую таблицу</button></div><p class="lh-copied" role="status"></p></div>';
    root.innerHTML = h;
  }

  function archive(s) { var p = (s.past || []).slice(-9), c = JSON.parse(JSON.stringify(s)); delete c.past; p.push(c); return p; }

  function newRound(s, mode) {
    var keep = { area: '', task: '', time: '', place: '', why: '', small: '' };
    if (mode !== 'other') ['area', 'task', 'time', 'place', 'why', 'small'].forEach(function (k) { keep[k] = s[k] || ''; });
    var past = archive(s);
    if (mode === 'again') {
      var n = keep; n.start = iso(new Date()); n.days = {}; n.refl = {}; n.past = past; save(n); used('add'); return board('Новый круг начинается сегодня.');
    }
    form(keep, 'Прежняя таблица сохранена и не стёрта; она заменится, только когда вы создадите новую.');
  }

  function ics(s) {
    var tm = (s.time || '20:00').split(':'), d = dayDate(s, 1);
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(+tm[0]) + pad(+tm[1]) + '00';
    var txt = function (v) { return String(v).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g, '\\n'); };
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//luach40//RU', 'BEGIN:VEVENT', 'UID:luach40-' + s.start + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp, 'DURATION:PT10M', 'RRULE:FREQ=DAILY;COUNT=40',
      'SUMMARY:' + txt(s.task), 'DESCRIPTION:' + txt('Отметить в таблице: ' + PAGE), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(s.task), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'luach-40.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  function printSheet() {
    var s = load(), box = document.getElementById('lh-print'), rows = '';
    for (var r = 0; r < 5; r++) {
      rows += '<tr>';
      for (var i = 1; i <= 8; i++) { var n = r * 8 + i; rows += '<td><b>' + n + '</b><small>' + short(dayDate(s, n)) + '</small><i>' + (s.days[n] ? '✓' : '') + '</i></td>'; }
      rows += '</tr>';
    }
    box.innerHTML = '<h2>Моя таблица на 40 дней</h2><p><b>Задача:</b> ' + esc(s.task) + '</p><p><b>Маленькая версия:</b> ' + esc(s.small) + '</p><p><b>Когда и где:</b> ' + esc([s.time, s.place].join(' ')) + '</p><p><b>Моё «зачем»:</b> ' + esc(s.why) + '</p>' +
      '<p>Начало: ' + short(dayDate(s, 1)) + ' · День 40: ' + short(dayDate(s, 40)) + '</p><table>' + rows + '</table><p>Сорвались? Таблица не стирается. Продолжайте со следующей клетки.</p><p>hakelim.com/kelim/maakav-hergelim/ru</p>';
    window.print();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-day],[data-mark],[data-act],[data-ex]');
    if (!b) return;
    var s = load();
    if (b.hasAttribute('data-ex')) { var f = root.querySelector('form'); f.task.value = b.getAttribute('data-ex'); f.task.focus(); return; }
    if (b.hasAttribute('data-mark') || b.hasAttribute('data-day')) {
      var t = today(s), n = b.hasAttribute('data-day') ? +b.getAttribute('data-day') : t;
      if (n > t) { var m = root.querySelector('.lh-msg'); if (m) m.textContent = 'Этот день ещё не наступил.'; return; }
      var cur = s.days[n] || 0, to = b.hasAttribute('data-mark') ? (cur === +b.getAttribute('data-mark') ? 0 : +b.getAttribute('data-mark')) : (cur + 1) % 3;
      if (to) s.days[n] = to; else delete s.days[n];
      var sel = b.hasAttribute('data-day') ? '[data-day="' + n + '"]' : '[data-mark="' + b.getAttribute('data-mark') + '"]';
      save(s); if (to) used('mark'); board();
      var again = root.querySelector(sel); if (again) again.focus({ preventScroll: true });
      return;
    }
    var act = b.getAttribute('data-act');
    if (act === 'new') { form(); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'edit') { form(s); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'again' || act === 'grow' || act === 'other') { newRound(s, act === 'grow' ? 'grow' : act); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'bwa' || act === 'swa') used('wa');
    else if (act === 'ics') { ics(s); used('ics'); }
    else if (act === 'print') { used('print'); printSheet(); }
    else if (act === 'copy') {
      var out = root.querySelector('.lh-copied'), link = backupLink(s);
      var fail = function () { out.innerHTML = 'Скопируйте отсюда:<textarea rows="3" readonly></textarea>'; out.querySelector('textarea').value = link; out.querySelector('textarea').select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { out.textContent = 'Ссылка скопирована. Сохраните её у себя.'; }, fail); else fail();
      used('copy');
    }
    else if (act === 'take' || act === 'keep') {
      if (act === 'take') { var inc = incoming; if (s) inc.past = archive(s); save(inc); used('restore'); }
      incoming = null; board(act === 'take' ? 'Таблица из ссылки загружена.' : 'Оставляем таблицу на этом устройстве.');
    }
  });
  root.addEventListener('input', function (e) {
    var a = e.target.closest('[data-refl]'); if (!a) return;
    var s = load(); s.refl = s.refl || {}; var k = a.getAttribute('data-refl');
    s.refl[k] = s.refl[k] || {}; s.refl[k][a.getAttribute('data-q')] = a.value; save(s);
  });

  // דפדפן פנימי (וואטסאפ, פייסבוק, אינסטגרם): השמירה שם לא אמינה
  if (/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent) && !window.HakelimApp) document.getElementById('lh-inapp').hidden = false;

  if (!window.lhBackup && location.hash.indexOf('#b=') === 0) { window.lhBackup = location.hash.slice(3); history.replaceState(null, '', location.pathname + location.search); }
  var incoming = window.lhBackup ? unpack(window.lhBackup) : null;
  function start() {
    var s = load();
    if (incoming) {
      if (!s) { save(incoming); incoming = null; used('restore'); return board('Таблица восстановлена по ссылке.'); }
      var a = count(s), b = count(incoming);
      root.innerHTML = '<div class="lh-box"><h2>На этом устройстве уже есть таблица</h2><p>На устройстве: ' + esc(s.task) + ' (дней: ' + a.all + ')</p><p>В ссылке: ' + esc(incoming.task) + ' (дней: ' + b.all + ')</p>' +
        '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="take">Загрузить из ссылки</button><button type="button" class="btn btn-line" data-act="keep">Оставить на устройстве</button></div></div>';
      return;
    }
    board();
  }
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('#b=') === 0) { incoming = unpack(location.hash.slice(3)); history.replaceState(null, '', location.pathname + location.search); start(); } });
  if (navigator.storage && navigator.storage.persist && load()) navigator.storage.persist().catch(function () {});
  start();
})();
