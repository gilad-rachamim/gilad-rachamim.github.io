// הכנה לראיון עבודה: שאלות נפוצות + התשובות שלי + מה אני רוצה לשאול → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ.
// נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('re-form'), card = $('re-card');
  if (!form || !card) return;
  var KEY = 'kelim-avoda-reayon', TOOL = 'avoda_reayon';
  var QS = [
    ['q1', 'Расскажите немного о себе'],
    ['q2', 'Почему вы хотите работать именно здесь?'],
    ['q3', 'Чем вы занимались на последней работе?'],
    ['q4', 'В чём вы сильны?'],
    ['q5', 'Что вам даётся труднее и как вы с этим справляетесь?'],
    ['q6', 'Расскажите, как вы решили проблему на работе'],
    ['q7', 'Как вы ладите на работе с коллегами и с начальником?'],
    ['q8', 'Почему вы ушли с прошлой работы?'],
    ['q9', 'Когда вы можете начать и в какие часы?'],
    ['q10', 'Почему нам выбрать именно вас?']
  ];
  var FIELDS = ['at', 'when', 'where', 'ask', 'bring'].concat(QS.map(function (q) { return q[0]; }));
  var EX = { demo: 1, theme: 'lavan', blank: 0, at: 'Логистический центр, должность кладовщика', when: 'Вторник, 10:00', where: 'Промзона, 2-й этаж. Спросить Сарит из отдела кадров.',
    q1: 'Мне 27, живу в Ашкелоне. Три года работал курьером и два года на складе. Люблю упорядоченную физическую работу.',
    q2: 'Слышал от друга, который здесь работает, что у вас порядок и хорошее отношение к работникам. Ищу стабильное место надолго.',
    q3: 'Приём товара, инвентаризация и расстановка на складе. В последний год ещё и обучал новых работников.',
    q4: 'Ответственность и точность. Если говорю, что приду, прихожу.',
    q5: 'Иногда мне трудно при сильном шуме и беспорядке. Работаю по списку и организую место так, чтобы было тихо и понятно.',
    q6: 'Однажды приехала машина с неверным заказом. Я остановил приёмку, сверил с накладной и позвонил поставщику до того, как товар занесли.',
    q7: 'Хорошо. Слушаю, спрашиваю, когда непонятно, и не обижаюсь на замечания.',
    q8: 'Склад переехал в другой город, а я хотел работать ближе к дому.',
    q9: 'Могу через две недели. Утро и день, ночные смены хуже.',
    q10: 'Потому что у меня есть опыт именно в этом, и я пришёл надолго.',
    ask: 'Как выглядит обычный рабочий день на этой должности?\nКто будет моим непосредственным начальником?\nКак проходит обучение в начале?\nКогда ждать ответа?',
    bring: 'Распечатанное резюме, удостоверение о курсе водителя погрузчика, рекомендательное письмо' };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null') || copy(EX); } catch (e) { st = copy(EX); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('re-qs').innerHTML = QS.map(function (q) {
    return '<div class="field"><label for="re-' + q[0] + '">' + q[1] + '</label><textarea id="re-' + q[0] + '" name="' + q[0] + '" maxlength="500"></textarea></div>';
  }).join('');
  var text = '';
  function draw() {
    $('re-demo').hidden = !st.demo;
    var th = st.theme || 'lavan';
    card.className = 'av-card t-' + th;
    [].forEach.call($('re-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var shown = QS.filter(function (q) { return v(q[0]) || st.blank; });
    var ask = lines('ask');
    var h = '<h3>Подготовка к собеседованию</h3><p class="s2">' + esc(v('at') || 'Где и на какую должность') + '</p>' +
      ((v('when') || v('where')) ? '<p class="ct">' + [v('when'), v('where')].filter(Boolean).map(esc).join(' · ') + '</p>' : '');
    if (shown.length) h += '<h4>Что я хочу сказать</h4>' + shown.map(function (q) {
      return '<div class="qa"><b>' + q[1] + '</b><p class="ans' + (v(q[0]) ? '' : ' blank') + '">' + esc(v(q[0])) + '</p></div>';
    }).join('');
    if (ask.length) h += '<h4>Что я хочу спросить</h4><ol>' + ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (v('bring')) h += '<h4>Что взять с собой</h4><p class="nt">' + esc(v('bring')) + '</p>';
    if (!shown.length && !ask.length) h += '<p class="s2">Заполните выше, и страница соберётся здесь.</p>';
    h += '<p class="ft">Дышать, улыбаться и говорить своими словами.</p>';
    card.innerHTML = h;
    text = '*Подготовка к собеседованию*' + (v('at') ? '\n' + v('at') : '') + (v('when') ? '\n' + v('when') : '') + (v('where') ? '\n' + v('where') : '') +
      QS.filter(function (q) { return v(q[0]); }).map(function (q) { return '\n\n*' + q[1] + '*\n' + v(q[0]); }).join('') +
      (ask.length ? '\n\n*Что я хочу спросить*\n' + ask.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : '') +
      (v('bring') ? '\n\n*Что взять с собой*\n' + v('bring') : '');
    $('re-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { FIELDS.forEach(function (k) { form.querySelector('[name=' + k + ']').value = st[k] || ''; }); $('re-blank').checked = !!st.blank; }
  form.addEventListener('input', function (e) {
    if (e.target.id === 're-blank') { st.blank = e.target.checked ? 1 : 0; save(); draw(); return; }
    FIELDS.forEach(function (k) { st[k] = form.querySelector('[name=' + k + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('re-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { st = { demo: 0, theme: st.theme, blank: 1 }; save(); fill(); draw(); }
  $('re-clear').addEventListener('click', clear);
  $('re-new').addEventListener('click', function () { if (st.demo || confirm('Очистить всю страницу?')) clear(); });
  $('re-print').addEventListener('click', function () { used('print'); window.print(); });
  $('re-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
