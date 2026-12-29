// הודעה ראשונה (/kelim/shiduchim/hodaa-rishona/): 3 נוסחים לפי 3 דברים מהכרטיס ו-2 על עצמי, ו"איך אומרים לא בכבוד".
// תבניות בלבד, בדפדפן. שום טקסט לא נשלח לשרת.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hodaa', { how: how }); }
  var st = { to: 'f', me: 'm', variant: 0, no: 'f' };
  function v(id) { return $(id).value.trim().replace(/[.!?,]+$/, ''); }
  function g(who, m, f) { return who === 'f' ? f : m; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1]; }

  function build() {
    var name = v('sm-name'), things = [v('sm-a'), v('sm-b'), v('sm-c')].filter(Boolean), mine = [v('sm-d'), v('sm-e')].filter(Boolean), myName = v('sm-my');
    if (!things.length) return null;
    var T = st.to, M = st.me, first = things[0], all = list(things), me = list(mine), n = st.variant % 3;
    var hi = name ? 'Привет, ' + name : 'Привет', sign = myName ? '\n' + myName : '';
    var q = g(T, ['Что вас в этом привлекает больше всего?', 'С чего у вас это началось?', 'Есть какая-нибудь хорошая история об этом?'], ['Что вас в этом привлекает больше всего?', 'С чего у вас это началось?', 'Есть какая-нибудь хорошая история об этом?'])[n];
    var warm = [
      hi + ', очень приятно.\nЯ по поводу вашей анкеты: то, что там написано про «' + first + '», меня тронуло.' + (me ? '\nНемного обо мне: ' + me + '.' : '') + '\nЕсли вам тоже подходит, давайте познакомимся. ' + q + sign,
      hi + ' :)\nКое-что в вашей анкете вызвало у меня улыбку, особенно вот это: ' + first + '.' + (me ? '\nА с моей стороны: ' + me + '.' : '') + '\nХотите познакомиться? ' + q + sign,
      hi + ', хорошей недели.\nМне откликнулось то, что у вас написано, особенно вот это: ' + '"' + first + '".' + (me ? '\nКоротко обо мне: ' + me + '.' : '') + '\nЕсли и вам это кажется подходящим, ' + g(T, 'напишите, мне будет приятно', 'напишите, мне будет приятно') + '. ' + q + sign
    ][n];
    var light = [
      hi + '! Мне попалось на глаза: ' + first + ', и я просто обязан' + g(M, '', 'а') + ' спросить: ' + q + (me ? '\n(взамен расскажу о себе: ' + me + ')' : '') + sign,
      hi + ', важный вопрос для начала: ' + first + ' – старая любовь или новое открытие?' + (me ? '\nА у меня так: ' + me + '.' : '') + sign,
      hi + '! Нам есть о чём поговорить: ' + all + '.' + (me ? '\nА я ' + g(M, 'добавлю', 'добавлю') + ' в список: ' + me + '.' : '') + '\nС чего начнём?' + sign
    ][n];
    var direct = [
      hi + ', ' + (myName ? 'Меня зовут ' + myName + '. ' : '') + 'Ваша анкета мне интересна, и я ' + g(M, 'хотел бы', 'хотела бы') + ' познакомиться ради серьёзных отношений.\nЧто мне понравилось: ' + all + '.' + (me ? '\nО себе: ' + me + '.' : '') + '\nХотите пообщаться?',
      hi + '. Пишу вам, потому что вижу общее направление: ' + all + '.' + (me ? '\nКоротко обо мне: ' + me + '.' : '') + '\nЕсли подходит, можно начать с короткого разговора на этой неделе.' + sign,
      hi + ', хочу познакомиться. Мне бросилось в глаза: ' + all + '.' + (me ? '\nУ меня: ' + me + '.' : '') + '\n' + g(T, 'Напишите,', 'Напишите,') + ' подходит ли это; а если нет – всё в порядке, и удачи.' + sign
    ][n];
    return [['Тёплый', warm], ['Лёгкий', light], ['Деловой', direct]];
  }

  function card(title, text, how) {
    var d = document.createElement('div'); d.className = 'sh-msgcard';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = text;
    var row = document.createElement('div'); row.className = 'sh-row';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-line btn-sm'; c.textContent = 'Копировать';
    c.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(p.textContent) : Promise.reject()).then(function () { c.textContent = 'Скопировано ✓'; setTimeout(function () { c.textContent = 'Копировать'; }, 2000); }).catch(function () { window.prompt('Скопируйте:', p.textContent); });
      used(how);
    };
    row.appendChild(c); d.appendChild(h); d.appendChild(p); d.appendChild(row); return d;
  }
  function show() {
    var box = $('sm-out'), r = build(); box.textContent = '';
    if (!r) { var p = document.createElement('p'); p.className = 'sh-msg'; p.textContent = 'Напишите хотя бы одну вещь, которая есть в анкете.'; box.appendChild(p); return; }
    r.forEach(function (x) { box.appendChild(card('Вариант: ' + x[0], x[1], 'copy')); });
  }

  var NOS = [
    ['После разговора или переписки', function (t, m) { return 'Привет, спасибо за ' + 'разговор и за откровенность. Всё обдумав, я понял' + g(m, '', 'а') + ', что это не моё направление. ' + g(t, 'Вы хороший человек', 'Вы хороший человек') + ', и от души желаю' + g(m, '', '') + ' вам поскорее найти свою вторую половинку.'; }],
    ['После свидания', function (t, m) { return 'Привет, спасибо за встречу и за уделённое время. Было приятно познакомиться, но всё же я не почувствовал' + g(m, '', 'а') + ' той связи, которую ищу, поэтому продолжать не буду. Большой удачи и добрых вестей.'; }],
    ['Когда нет интереса с самого начала', function (t, m) { return 'Привет, спасибо, что написали, это дорогого стоит. Я не чувствую' + g(m, '', '') + ', что это мне подходит, и ' + g(m, 'предпочитаю', 'предпочитаю') + ' сказать честно, чтобы не оставлять вас ' + g(t, 'в ожидании', 'в ожидании') + '. Удачи!'; }],
    ['Завершить долгие отношения', function (t, m) { return 'Привет, мне важно быть с вами ' + g(m, 'честным', 'честной') + '. Несмотря на всё хорошее, что было, моё решение – расстаться. Мне нелегко это писать. Спасибо за всё, что вы дали, и ' + g(t, 'вы заслуживаете', 'вы заслуживаете') + ' настоящих отношений. Если захотите' + g(t, '', '') + ' поговорить один раз – ' + 'я на связи для разговора.'; }]
  ];
  function showNo() {
    var box = $('sm-no-out'); box.textContent = '';
    NOS.forEach(function (x) {
      var text = x[1](st.no, st.no === 'f' ? 'm' : 'f');
      if (st.no === 'f') text = text.replace('Если захотите поговорить', 'Если захотите поговорить');
      box.appendChild(card(x[0], text, 'copy_no'));
    });
  }

  function chips(id, key, then) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = b.value;
      if (key === 'to') st.me = b.value === 'f' ? 'm' : 'f';
      then();
    });
  }
  chips('sm-to', 'to', show); chips('sm-no', 'no', showNo);
  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); show(); used('build'); $('sm-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('sm-more').addEventListener('click', function () { st.variant++; show(); used('variant'); });
  // הדוגמה מוחלפת בלחיצה הראשונה על שדה
  var cleared = false;
  $('sm-form').addEventListener('focusin', function (e) {
    if (cleared || e.target.tagName !== 'INPUT') return; cleared = true;
    Array.prototype.forEach.call(this.querySelectorAll('input'), function (i) { i.placeholder = i.value; i.value = ''; });
  });
  show(); showNo();
})();
