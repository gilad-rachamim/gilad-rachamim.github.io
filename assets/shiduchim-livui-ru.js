// מלווה הקשר (/kelim/shiduchim/livui/): סולם שלבים, יומן פגישות, נוסחים מוכנים ודיווח אנונימי.
// כל היומן נשמר רק בטלפון: 'sh-livui' = { stage, log:[{d,h,n}] }. לשרת נשלח רק סוג אירוע (meet_first / meet_continue / engaged).
(function () {
  'use strict';
  var KEY = 'sh-livui', GAP_DAYS = 5;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_livui', { how: how }); }

  var STAGES = [
    { k: 'hatzaa', n: 'Предложение', do: 'Прежде чем сказать «да»: наведите справки у двух-трёх людей, которые действительно знают человека, и спрашивайте о характере, а не только о фактах.',
      qs: ['Что для меня важно, чтобы у нас было общей основой?', 'Что я уже знаю и чего мне не хватает, чтобы согласиться на встречу?', 'Кого можно спросить о нём честно?'],
      bad: 'Решать только по фото и резюме или по числу строк, написанных о человеке.', cheer: 'Я рядом на протяжении всего пути. Хорошая проверка сейчас избавляет от многих огорчений потом.' },
    { k: 'sicha', n: 'Первый разговор', do: 'Короткий телефонный разговор или сообщения: представиться, договориться о встрече и не пытаться ничего решить.',
      qs: ['Как я хочу звучать: тепло, честно и без давления?', 'Какие два лёгких вопроса я задам?', 'Когда и где нам обоим удобно встретиться?'],
      bad: 'Очень долгие разговоры до встречи, которые создают ожидания и фантазии вместо знакомства.', cheer: 'Достаточно короткого тёплого разговора. Настоящее место – на встрече.' },
    { k: 'pgisha1', n: 'Свидание 1', do: 'Приятное тихое место, час-два, лёгкий разговор с открытыми вопросами. Слушайте больше, чем говорите.',
      qs: ['Было ли мне приятно сидеть с ним (с ней)?', 'Почувствовал(а) ли я, что могу быть собой?', 'Есть ли у меня желание узнать больше?'],
      bad: 'Устраивать расследование или принимать решение в первые пять минут. Иногда волнение смазывает впечатление.', cheer: 'Первое свидание – только начало. Достаточно, что было приятно.' },
    { k: 'pgisha23', n: 'Свидания 2–3', do: 'Переходите к вопросам поглубже: как выглядит хороший дом, что важно в повседневной жизни, как справляться с трудностями.',
      qs: ['Как выглядит у нас хороший шаббат?', 'Чем я не поступлюсь и в чём я гибок (гибка)?', 'Как он (она) ведёт себя, когда что-то идёт не так?'],
      bad: 'Замалчивать важную тему из страха, что это всё разрушит. Лучше выяснить это рано и деликатно.', cheer: 'Мягкая честность сейчас строит доверие на годы.' },
    { k: 'ramaim', n: 'Движемся всерьёз', do: 'Скажите вслух, что вы чувствуете. Посоветуйтесь с близким человеком и проверьте, что направление действительно общее.',
      qs: ['Спокойно ли мне рядом с ним (с ней)?', 'Есть ли одна большая тема, о которой мы ещё не говорили?', 'Что видит со стороны мой близкий советчик?'],
      bad: 'Продолжать по привычке или из страха обидеть, не спрашивая себя, действительно ли это то.', cheer: 'Дойти до этого этапа – это немало. Продолжайте в своём темпе.' },
    { k: 'mishpachot', n: 'Знакомство семей', do: 'Договоритесь о спокойной ознакомительной встрече, подготовьте, кто что расскажет, и следите, чтобы вы сами продолжали разговаривать друг с другом.',
      qs: ['Что мне важно, чтобы моя семья поняла о нём (о ней)?', 'Как нам сохранить нашу связь в процессе?', 'Кто из семьи может нас успокоить?'],
      bad: 'Превратить встречу в экзамен для семей вместо праздника двоих.', cheer: 'Это волнительный этап. Глубокий вдох и улыбка.' },
    { k: 'erusin', n: 'Помолвка', do: 'Начните планировать торжество, распределите задачи и берегите время вдвоём вне планирования.',
      qs: ['Что для нас обоих важно в торжестве?', 'Как распределить расходы и задачи?', 'Как сохранять спокойствие, когда давление растёт?'],
      bad: 'Позволить планированию поглотить сами отношения.', cheer: 'Мазаль тов! Мы рады, что были маленькой частью пути.' },
    { k: 'chatuna', n: 'Свадьба', do: 'Заканчивайте приготовления, рассылайте приглашения и собирайте подтверждения и не забывайте радоваться этому дню.',
      qs: ['Что одно для нас важнее всего, чтобы произошло в этот день?', 'Кто поможет нам в сам день?', 'Как выделить себе минутку тишины?'],
      bad: 'Увязнуть в мелочах и упустить радость.', cheer: 'До хупы и после неё. Я рядом на всём пути.' }
  ];

  var TPL = [
    { t: 'Продолжить – после удачного свидания', x: 'Привет, [имя], спасибо за встречу, мне было очень приятно. Буду рад(а) продолжить и познакомиться ближе. Когда тебе удобно встретиться снова?' },
    { t: 'Уважительно завершить', x: 'Привет, [имя], большое спасибо за время и приятную встречу. Подумав, я не чувствую между нами совместимости и хочу сказать это тебе честно. Желаю тебе большого успеха и встретить того, кто тебе подходит.' },
    { t: 'Попросить отзыв у друга или работодателя', x: 'Привет, [имя], сейчас я встречаюсь с [прозвище] в рамках шидуха, а ты его (её) знаешь. Буду рад(а), если расскажешь честно о характере, как он (она) ведёт себя с людьми и какое у тебя впечатление. Всё останется между нами, заранее спасибо.' },
    { t: 'Попросить информацию у шадхана', x: 'Здравствуйте, [имя шадхана], спасибо за предложение. Прежде чем принять решение, я хотел(а) бы узнать чуть больше: об образе жизни, характере и о том, кого он (она) ищет. Можно поговорить, когда вам удобно?' },
    { t: 'Поблагодарить шадхана или друга, предложивших знакомство', x: 'Привет, [имя], хочу от всего сердца поблагодарить тебя за предложение и заботу. Это многое для нас изменило. Спасибо, что подумал(а) о нас, и пусть тебе посчастливится радоваться на своих праздниках.' }
  ];

  function load() { try { var j = JSON.parse(get(KEY) || 'null'); if (j && j.log) return j; } catch (e) {} return { stage: 'hatzaa', log: [] }; }
  var st = load();
  function save() { set(KEY, JSON.stringify(st)); }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'Скопировано ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('Для копирования:', text); });
  }

  // ---------- סולם שלבים ----------
  function stageBtns() {
    var box = $('lv-stages'); box.textContent = '';
    STAGES.forEach(function (s) {
      var b = el('button', '', s.n); b.type = 'button'; b.setAttribute('aria-pressed', s.k === st.stage ? 'true' : 'false');
      b.onclick = function () { st.stage = s.k; save(); stageBtns(); card(); used('stage'); };
      box.appendChild(b);
    });
  }
  function card() {
    var s = STAGES.filter(function (x) { return x.k === st.stage; })[0], c = $('lv-card'); c.textContent = '';
    c.appendChild(el('h3', '', s.n));
    c.appendChild(el('p', '', 'Что делать сейчас: ' + s.do));
    c.appendChild(el('p', '', '3 вопроса для размышления:'));
    var ul = el('ul', 'sh-q'); s.qs.forEach(function (q) { ul.appendChild(el('li', '', q)); }); c.appendChild(ul);
    c.appendChild(el('p', '', 'Частая ошибка: ' + s.bad));
    c.appendChild(el('p', '', s.cheer));
  }

  // ---------- יומן ----------
  function dayDiff(iso) { var a = new Date(iso + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
  function nudge() {
    var n = $('lv-nudge'); n.textContent = ''; n.hidden = true;
    if (!st.log.length) return;
    var last = st.log[0];
    if (last.h === 'Не подходит' || !last.d) return;
    var gap = dayDiff(last.d);
    if (gap >= GAP_DAYS) {
      n.hidden = false;
      n.appendChild(el('b', '', 'Прошло ' + gap + ' дн. с последней встречи. Продолжить или уважительно завершить?'));
      var row = el('div', 'sh-row'); row.style.marginTop = '.6rem';
      [[0, 'Скопировать текст для продолжения'], [1, 'Скопировать текст для уважительного завершения']].forEach(function (p) {
        var b = el('button', 'btn btn-line btn-sm', p[1]); b.type = 'button'; b.onclick = function () { copy(TPL[p[0]].x, b); used('nudge_copy'); }; row.appendChild(b);
      });
      n.appendChild(row);
    }
  }
  function list() {
    var ol = $('lv-list'); ol.textContent = '';
    st.log.forEach(function (e, i) {
      var li = el('li'); li.appendChild(el('b', '', (e.d || '') + (e.h ? ' · ' + e.h : '')));
      li.appendChild(document.createTextNode(e.n || ''));
      var del = el('button', 'sh-link', 'Удалить'); del.type = 'button'; del.onclick = function () { st.log.splice(i, 1); save(); list(); nudge(); };
      li.appendChild(del); ol.appendChild(li);
    });
  }
  var form = $('lv-form');
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = form.elements.date.value, h = form.elements.how.value, n = form.elements.note.value.trim();
    if (!d || (!h && !n)) { $('lv-msg').textContent = 'Выберите дату и хотя бы «как прошло» или несколько слов.'; $('lv-msg').className = 'sh-msg err'; return; }
    st.log.unshift({ d: d, h: h, n: n }); st.log.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); save(); list(); nudge();
    form.elements.note.value = ''; form.elements.how.value = '';
    $('lv-msg').textContent = 'Сохранено в вашем телефоне.'; $('lv-msg').className = 'sh-msg'; used('log');
  });

  // ---------- נוסחים ----------
  var tpl = $('lv-tpl');
  TPL.forEach(function (t) {
    var c = el('div', 'sh-msgcard'); c.style.marginBottom = '.7rem';
    c.appendChild(el('h3', '', t.t)); c.appendChild(el('p', '', t.x));
    var b = el('button', 'btn btn-line btn-sm', 'Скопировать'); b.type = 'button'; b.onclick = function () { copy(t.x, b); used('tpl'); };
    c.appendChild(b); tpl.appendChild(c);
  });

  // ---------- דיווח אנונימי ----------
  var reps = document.querySelectorAll('[data-rep]');
  Array.prototype.forEach.call(reps, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rep');
      if (window.shEv) window.shEv(t, true);
      $('lv-rep-msg').textContent = 'Спасибо! Учтено без имени и без деталей.';
      if (t === 'engaged') { $('lv-mazal').hidden = false; set('sh-engaged', '1'); $('lv-mazal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      used('report_' + t);
    });
  });
  if (get('sh-engaged')) $('lv-mazal').hidden = false;

  // ---------- פנייה במייל: משתמשים בקישור המייל שכבר קיים בתחתית האתר ----------
  var m = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
  if (m) $('lv-mail').href = m.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Помощник в отношениях – Кешер ле-хаим');

  stageBtns(); card(); list(); nudge();
})();
