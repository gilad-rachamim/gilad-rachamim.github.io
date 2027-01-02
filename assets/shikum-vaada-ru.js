// הכנה לוועדה: טופס → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('va-form'), card = $('va-card');
  if (!form || !card) return;
  var KEY = 'kelim-shikum-vaada', TOOL = 'shikum_vaada';
  var F = [['what', ''], ['name', ''], ['sheina', 'Сон'], ['avoda', 'Работа или учёба'], ['bait', 'Дома и в семье'], ['yetzia', 'Выход из дома, вождение, людные места'],
    ['rikuz', 'Концентрация и память'], ['guf', 'Тело и боли'], ['yom', 'Мой обычный день'], ['ozer', 'Что и кто мне помогает'], ['q', 'Вопросы, которые хочу задать'], ['lehavi', 'Что я принёс']];
  var HARD = ['sheina', 'avoda', 'bait', 'yetzia', 'rikuz', 'guf'];
  // בכניסה הראשונה: דוגמה מלאה, כדי שיהיה ברור איך הדף נראה. מוחקים וכותבים במקום.
  var EX = { demo: 1, theme: 'lavan', what: 'Медкомиссия, понедельник, 9:00', name: '',
    sheina: 'Просыпаюсь три-четыре раза за ночь. Почти каждое утро встаю уставшим.',
    avoda: 'Мне трудно выдержать полный рабочий день. Через два часа нужен долгий перерыв.',
    bait: 'Громкий шум заставляет меня вздрагивать. Иногда срываюсь на детей и потом жалею.',
    yetzia: 'Избегаю торговых центров и больших мероприятий. Вожу только по знакомым дорогам.',
    rikuz: 'Забываю о встречах, если не запишу. Трудно дочитать длинное письмо до конца.',
    guf: 'Боли в спине после сидения больше часа.',
    yom: 'Встаю после тяжёлой ночи, стараюсь поработать несколько часов, возвращаюсь домой и отдыхаю. Вечером нет сил выходить.',
    ozer: 'Лечение раз в неделю. Прогулка утром. Кто-то из семьи напоминает о записях.',
    q: 'Какой следующий этап после комиссии и когда придёт ответ?\nМожно ли получить решение письменно?\nК кому обратиться с вопросом по решению?',
    lehavi: 'Приглашение на комиссию, письма от врачей, список лекарств' };
  var st = {};
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); st = sv || JSON.parse(JSON.stringify(EX)); } catch (e) { st = JSON.parse(JSON.stringify(EX)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  var text = '';
  function draw() {
    $('va-demo').hidden = !st.demo;
    card.className = 'sk-card t-' + (st.theme || 'lavan');
    [].forEach.call($('va-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === (st.theme || 'lavan')); });
    var title = 'Подготовка к комиссии' + (v('name') ? ' – ' + v('name') : '');
    var hard = HARD.filter(function (k) { return v(k); });
    var rest = F.slice(8).filter(function (f) { return v(f[0]); });
    var html = '<h3>' + esc(title) + '</h3><p class="s2">' + (v('what') ? esc(v('what')) : 'Что мне важно рассказать и спросить') + '</p>';
    if (hard.length) html += '<h4>Что мне трудно в повседневной жизни</h4><ul>' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '<li><b>' + f[1] + ':</b> ' + esc(v(k)) + '</li>'; }).join('') + '</ul>';
    html += rest.map(function (f) {
      if (f[0] === 'q') return '<h4>' + f[1] + '</h4><ol>' + lines('q').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      return '<h4>' + f[1] + '</h4><p class="nt">' + esc(v(f[0])) + '</p>';
    }).join('');
    if (!hard.length && !rest.length) html += '<p class="s2">Заполните выше, и лист соберётся здесь.</p>';
    html += '<p class="ft">Я написал это дома, чтобы не забыть на комиссии.</p>';
    card.innerHTML = html;
    text = title + (v('what') ? '\n' + v('what') : '') +
      (hard.length ? '\n\n*Что мне трудно в повседневной жизни*\n' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '▫️ ' + f[1] + ': ' + v(k); }).join('\n') : '') +
      rest.map(function (f) { return '\n\n*' + f[1] + '*\n' + (f[0] === 'q' ? lines('q').map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : v(f[0])); }).join('');
    $('va-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { F.forEach(function (f) { form.querySelector('[name=' + f[0] + ']').value = st[f[0]] || ''; }); }
  form.addEventListener('input', function () {
    F.forEach(function (f) { st[f[0]] = form.querySelector('[name=' + f[0] + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('va-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { var t = st.theme; st = { demo: 0, theme: t }; save(); fill(); draw(); }
  $('va-clear').addEventListener('click', clear);
  $('va-new').addEventListener('click', function () { if (st.demo || confirm('Очистить весь лист?')) clear(); });
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('va-print').addEventListener('click', function () { used('print'); window.print(); });
  $('va-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
