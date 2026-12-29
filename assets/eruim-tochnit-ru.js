// תוכנית האירוע: שלבים עם שעה ומי אחראי, אנשי צוות, דף להדפסה בשלושה סגנונות ושליחה בווטסאפ.
// הכול נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('tc-form')) return;
  var KEY = 'kelim-eruim-tochnit', TOOL = 'eruim_tochnit';
  var TPL = {
    chatuna: [['18:30', 'Приём гостей', 'Фотограф: семейные фото'], ['19:30', 'Покрытие невесты (бадекен)', 'Родители жениха и невесты'], ['19:45', 'Хупа и кидушин', 'Раввин, проводящий хупу'], ['20:30', 'Выход жениха и невесты и первый танец', 'Диджей'], ['21:15', 'Горячее блюдо', 'Зал'], ['21:45', 'Благословения и речи', 'Брат невесты ведёт'], ['22:15', 'Второй танец', 'Диджей'], ['23:15', 'Десерт и биркат а-мазон', ''], ['23:45', 'Окончание и уборка', 'Зал']],
    bar: [['19:00', 'Приём гостей', 'Фотограф'], ['19:45', 'Выход бар-мицвы', 'Диджей'], ['20:00', 'Первое блюдо', 'Зал'], ['20:20', 'Драша бар-мицвы', ''], ['20:40', 'Видео и слайд-шоу', 'Дядя включает показ'], ['21:00', 'Танцы', 'Диджей'], ['21:45', 'Слова родителей', ''], ['22:15', 'Десерт и биркат а-мазон', '']],
    brit: [['07:30', 'Молитва шахарит', 'Синагога'], ['08:30', 'Брит-мила', 'Моэль, сандак'], ['08:50', 'Наречение имени', ''], ['09:00', 'Сеудат мицва', 'Кейтеринг'], ['09:30', 'Слова Торы и благословения', 'Дедушка'], ['10:00', 'Биркат а-мазон', '']],
    erusin: [['19:30', 'Приезд семей', ''], ['20:00', 'Угощение', ''], ['20:30', 'Разбивание тарелки', 'Матери'], ['20:45', 'Поздравительные слова', 'Отцы'], ['21:15', 'Семейные фото', 'Фотограф']],
    erev: [['19:30', 'Сбор гостей', ''], ['20:00', 'Трапеза', ''], ['20:45', 'Поздравления и слайд-шоу', ''], ['21:30', 'Десерт', '']]
  };
  function rows(k) { return TPL[k].map(function (r, i) { return { id: k + i + '-' + Date.now(), t: r[0], what: r[1], who: r[2] }; }); }
  function inDays(n) { var d = new Date(Date.now() + n * 86400000); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // בכניסה הראשונה: דוגמה מלאה עם שמות בדויים.
  var st = { demo: 1, theme: 'klaf', title: 'Свадьба Ноа и Авитара', date: inDays(40), place: 'Банкетный зал «Ган», Нетивот', items: rows('chatuna'), team: [
    { id: 'm1', role: 'Распорядитель праздника', name: 'Шира (тётя)', phone: '050-1111111' },
    { id: 'm2', role: 'Фотограф', name: 'Эли', phone: '052-2222222' },
    { id: 'm3', role: 'Диджей', name: 'Рои', phone: '054-3333333' },
    { id: 'm4', role: 'Зал', name: 'Администратор смены', phone: '08-4444444' }
  ] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function heb(s) { if (!s) return ''; var p = s.split('-'); return +p[2] + '.' + +p[1] + '.' + p[0]; }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('tc-demo').hidden = true; } }
  function sort() { st.items.sort(function (a, b) { return (a.t || '99') < (b.t || '99') ? -1 : (a.t || '99') > (b.t || '99') ? 1 : 0; }); }
  function drawList() {
    sort();
    $('tc-list').innerHTML = st.items.length ? st.items.map(function (r) {
      return '<div class="er-row" data-id="' + r.id + '"><input type="time" data-f="t" value="' + esc(r.t) + '" aria-label="Время">' +
        '<input type="text" data-f="what" maxlength="70" value="' + esc(r.what) + '" placeholder="Что происходит" aria-label="Что происходит">' +
        '<span></span><input class="who" type="text" data-f="who" maxlength="60" value="' + esc(r.who) + '" placeholder="Кто отвечает (необязательно)" aria-label="Кто отвечает">' +
        '<div class="acts"><button type="button" data-del="1">Удалить</button></div></div>';
    }).join('') : '<p class="er-empty">Этапов пока нет. Выберите шаблон вверху или добавьте этап.</p>';
    $('tc-team').innerHTML = st.team.map(function (m) {
      return '<div class="er-team" data-id="' + m.id + '"><input type="text" data-f="role" maxlength="40" value="' + esc(m.role) + '" placeholder="Роль" aria-label="Роль">' +
        '<input type="text" data-f="name" maxlength="40" value="' + esc(m.name) + '" placeholder="Имя" aria-label="Имя">' +
        '<input type="tel" data-f="phone" maxlength="20" value="' + esc(m.phone) + '" placeholder="Телефон" aria-label="Телефон" dir="ltr">' +
        '<button class="er-mini" type="button" data-del="1" aria-label="Удалить">✕</button></div>';
    }).join('');
  }
  var text = '';
  function drawCard() {
    $('tc-demo').hidden = !st.demo;
    var c = $('tc-card');
    c.className = 'er-card t-' + (st.theme || 'lavan');
    [].forEach.call($('tc-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === st.theme); });
    var sub = [st.date ? heb(st.date) : '', st.place || ''].filter(Boolean).join(' · ');
    var items = st.items.filter(function (r) { return r.what; });
    var team = st.team.filter(function (m) { return m.role || m.name; });
    c.innerHTML = '<h3>' + esc(st.title || 'Программа праздника') + '</h3>' + (sub ? '<p class="s2">' + esc(sub) + '</p>' : '<p class="s2">Программа праздника</p>') +
      '<table><thead><tr><th>Время</th><th>Что происходит</th><th>Кто отвечает</th></tr></thead><tbody>' +
      (items.length ? items.map(function (r) { return '<tr><td class="rl">' + esc(r.t) + '</td><td>' + esc(r.what) + '</td><td>' + esc(r.who) + '</td></tr>'; }).join('') : '<tr><td colspan="3">Этапов пока нет</td></tr>') +
      '</tbody></table>' +
      (team.length ? '<h4>Команда</h4><table><tbody>' + team.map(function (m) { return '<tr><td class="rl">' + esc(m.role) + '</td><td>' + esc(m.name) + '</td><td dir="ltr">' + esc(m.phone) + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
      '<p class="ft">В добрый и счастливый час!</p>';
    text = '*' + (st.title || 'Программа праздника') + '*' + (sub ? '\n' + sub : '') + '\n\n' +
      items.map(function (r) { return (r.t ? r.t + ' – ' : '') + r.what + (r.who ? ' (' + r.who + ')' : ''); }).join('\n') +
      (team.length ? '\n\n*Команда*\n' + team.map(function (m) { return [m.role, m.name, m.phone].filter(Boolean).join(' – '); }).join('\n') : '') +
      '\n\nВ добрый и счастливый час!';
    $('tc-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function draw() { drawList(); drawCard(); }
  function fill() { $('tc-title').value = st.title || ''; $('tc-date').value = st.date || ''; $('tc-place').value = st.place || ''; }
  ['title', 'date', 'place'].forEach(function (k) {
    $('tc-' + k).addEventListener('input', function () { st[k] = this.value.trim(); undemo(); save(); drawCard(); });
  });
  $('tc-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('tc-tpl').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k');
    if (st.items.length && !st.demo && !confirm('Заменить этапы в списке шаблоном «' + b.textContent + '"?')) return;
    st.items = rows(k); undemo(); save(); draw();
    $('tc-msg').textContent = 'Шаблон загружен. Измените время и имена под ваш праздник.';
    used('template');
  });
  function onEdit(listId, arr) {
    var box = $(listId);
    box.addEventListener('input', function (e) {
      var inp = e.target.closest('[data-f]'), row = e.target.closest('[data-id]'); if (!inp || !row) return;
      var id = row.getAttribute('data-id');
      arr().forEach(function (r) { if (r.id === id) r[inp.getAttribute('data-f')] = inp.value; });
      undemo(); save(); drawCard();
    });
    box.addEventListener('change', function (e) { if (e.target.getAttribute('data-f') === 't') { drawList(); } });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'), row = e.target.closest('[data-id]'); if (!b || !row) return;
      var id = row.getAttribute('data-id');
      if (listId === 'tc-list') st.items = st.items.filter(function (r) { return r.id !== id; });
      else st.team = st.team.filter(function (r) { return r.id !== id; });
      undemo(); save(); draw();
    });
  }
  onEdit('tc-list', function () { return st.items; });
  onEdit('tc-team', function () { return st.team; });
  $('tc-add').addEventListener('click', function () {
    var last = st.items.length ? st.items[st.items.length - 1].t : '';
    var t = '';
    if (last) { var p = last.split(':'), m = (+p[0]) * 60 + (+p[1]) + 30; t = ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
    var id = 's' + Date.now();
    st.items.push({ id: id, t: t, what: '', who: '' }); undemo(); save(); draw();
    var el = document.querySelector('#tc-list [data-id="' + id + '"] [data-f="what"]'); if (el) el.focus();
    used('add');
  });
  $('tc-tadd').addEventListener('click', function () {
    var id = 'm' + Date.now();
    st.team.push({ id: id, role: '', name: '', phone: '' }); undemo(); save(); draw();
    var el = document.querySelector('#tc-team [data-id="' + id + '"] [data-f="role"]'); if (el) el.focus();
  });
  $('tc-demo-x').addEventListener('click', function () { st = { demo: 0, theme: st.theme, title: '', date: '', place: '', items: [], team: [] }; save(); fill(); draw(); });
  $('tc-theme').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.theme = b.getAttribute('data-t'); save(); drawCard(); });
  $('tc-print').addEventListener('click', function () { used('print'); window.print(); });
  $('tc-wa').addEventListener('click', function () { used('wa'); });
  $('tc-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Скопировано ✓'; setTimeout(function () { b.textContent = 'Скопировать'; }, 1800); }).catch(function () {});
  });
  fill(); draw();
})();
