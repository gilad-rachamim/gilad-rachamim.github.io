/* דף המתנה /kelim/matanot/30-sheelot/: טופס (שם + טלפון או מייל + הסכמה), המתנה על המסך, הדפסה, שמירה כתמונה, ווטסאפ בלחיצה בלבד.
   הלידים נשמרים בצינור הלידים הקיים (tools/leads-apps-script.gs), מקור "מתנה: sheelot": מייל מיידי + 4 מיילים (4.12.2026). */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec';
  var CONSENT_VER = 'Согласие v1 02.12.2026';
  var Q = ['Что хорошего принесла вам эта неделя?', 'Как проходит ваш обычный день?', 'Что вам нравится в работе или учёбе?', 'Где вы выросли и что взяли оттуда?', 'Кто из людей повлиял на вас больше всего?', 'Что вас по-настоящему смешит?', 'Как вы восстанавливаетесь после тяжёлого дня?', 'Какая поездка вам запомнилась?', 'Что нового вы недавно узнали о себе?', 'Какую семейную традицию вам важно сохранить?', 'Как выглядит для вас хороший шаббат или выходной?', 'Какое место в вашей жизни занимает вера?', 'Что для вас важно в доме, который вы построите?', 'Где вы хотели бы жить и почему?', 'Как вы ведёте себя в споре?', 'Что помогает вам, когда вы злитесь?', 'Какие у вас отношения с семьёй?', 'Что вы думаете о детях и воспитании?', 'Как вы обращаетесь с деньгами?', 'Какой баланс между работой и домом вам подходит?', 'Какая у вас мечта на ближайшие пять лет?', 'В чём вы хотели бы получать поддержку от спутника или спутницы?', 'Как вы проявляете любовь?', 'И от чего вы чувствуете себя любимым человеком?', 'В чём вы не уступите, а где готовы к гибкости?', 'Какое хорошее качество вы ищете прежде всего?', 'Над чем вы работаете в себе?', 'Когда вы просили прощения и чему это вас научило?', 'Что, по-вашему, делает дом радостным?', 'Что мне стоило бы о вас знать, но я не спросил(а)?'];
  var q = new URLSearchParams(location.search);
  function $(id) { return document.getElementById(id); }
  function ga(n, d) { try { if (window.gtag) window.gtag('event', n, d || {}); } catch (e) {} }
  function fb(t, d) { try { if (window.fbq) window.fbq('track', t, d || {}); } catch (e) {} }
  function code() {
    var cl = function (v) { return (v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24); };
    return [cl(q.get('utm_campaign')), cl(q.get('utm_content'))].filter(Boolean).join('-');
  }
  function showGift(focus) {
    var ol = $('gift-list');
    if (!ol.children.length) Q.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ol.appendChild(li); });
    $('gift').hidden = false;
    $('form-sec').hidden = true;
    if (focus) { $('gift').scrollIntoView(); $('gift').focus({ preventScroll: true }); }
  }
  function tagWa(a) {
    var c = code();
    if (c && a) { try { var u = new URL(a.href); u.searchParams.set('text', u.searchParams.get('text') + '\n(Код: ' + c + ')'); a.href = u.toString(); } catch (e) {} }
  }
  tagWa($('m30-wa')); tagWa($('m30-wa2'));
  // 6.12.2026: נוסח שלישי – מי שכבר נרשם ל"קשר לחיים" (sh-me בדפדפן) שולח "נרשמתי", כך גילעד יודע מהמילה הראשונה
  function regWa(a) {
    if (!a) return;
    try {
      var u = new URL(a.href), c = code();
      u.searchParams.set('text', 'Здравствуйте, Гилад Рахамим, я записался(-ась) в «Кешер ле-хаим» и хочу получить свой подарок' + (c ? '\n(Код: ' + c + ')' : ''));
      a.href = u.toString();
    } catch (e) {}
  }
  function regWaAll() { regWa($('m30-wa')); regWa($('m30-wa2')); }
  try { if (localStorage.getItem('m30_done') === '1') showGift(false); } catch (e) {}
  if (location.hash === '#matana') showGift(false);   // קישור מהמייל: ישר ל-30 השאלות, בלי הטופס

  var f = $('form');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('m30-honey').value) return;
    var name = $('m30-name').value.trim(), cv = $('m30-contact').value.trim(), er = $('m30-err');
    var isMail = cv.indexOf('@') > -1, mail = isMail ? cv : '', tel = isMail ? '' : cv;
    var digits = tel.replace(/\D/g, '');
    if (name.length < 2) { er.textContent = 'Пожалуйста, укажите имя'; $('m30-name').focus(); return; }
    if (!cv) { er.textContent = 'Пожалуйста, укажите телефон или эл. почту'; $('m30-contact').focus(); return; }
    if (tel && (digits.length < 9 || digits.length > 13)) { er.textContent = 'Номер телефона выглядит неправильно'; $('m30-contact').focus(); return; }
    if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { er.textContent = 'Адрес почты выглядит неправильно'; $('m30-contact').focus(); return; }
    if (!$('m30-agree').checked) { er.textContent = 'Чтобы получить подарок, отметьте поле согласия'; $('m30-agree').focus(); return; }
    er.textContent = '';
    var b = $('m30-go'); b.disabled = true; b.textContent = 'Отправляем…';
    var fd = new FormData();
    fd.append('שם', name); fd.append('טלפון', tel); fd.append('email', mail);
    fd.append('מקור', 'מתנה: sheelot');
    fd.append('עיר', '30 שאלות · ' + CONSENT_VER);
    fd.append('הסכמה למשפחת הכלים', 'כן');
    fd.append('מאשר/ת קבלת עדכונים', 'כן');
    fd.append('_page', location.pathname);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { fd.append(k, q.get(k) || ''); });
    var done = function () {
      ga('lead', { page: 'matanot_30', campaign: q.get('utm_campaign') || '', content: q.get('utm_content') || '' });
      fb('Lead', { content_name: 'matanot_30_sheelot' });
      try { localStorage.setItem('m30_done', '1'); } catch (x) {}
      // מילוי מראש של המייל בטופס רשימת הפתיחה של קשר לחיים (נשאר במכשיר בלבד, לא בכתובת)
      try { if (mail) localStorage.setItem('sh-prefill', mail); } catch (x) {}
      lsSet('m30-name', name); if (mail) { $('m30-mail').value = mail; $('m30-mailv').textContent = mail; mailField(false); }
      showGift(true);
    };
    fetch(ENDPOINT, { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).then(done, function () {
      b.disabled = false; b.textContent = 'Получить 30 вопросов сейчас';
      er.textContent = 'Отправить не удалось. Проверьте связь и попробуйте ещё раз.';
    });
  });

  $('m30-print').addEventListener('click', function () { ga('print_click', { page: 'matanot_30' }); window.print(); });
  // 10.12.2026 (באישור גילעד): לחיצת ווטסאפ היא Contact ולא Lead, כדי שמטא תלמד ממי שממלא טופס
  [['m30-wa', 'after_form'], ['m30-wa2', 'above_fold']].forEach(function (p) {
    $(p[0]).addEventListener('click', function () {
      ga('wa_click', { page: 'matanot_30', where: p[1], campaign: q.get('utm_campaign') || '' });
      fb('Contact', { content_name: 'matanot_30_sheelot_wa' });
    });
  });
  // ---------- 5.12.2026: הצטרפות ל"קשר לחיים" בתוך הדף, והמתנה השנייה (מה כותבים אחרי הפגישה) ----------
  // שרת: tools/shiduchim-worker (כמו assets/shiduchim.js). המייל עם המתנה: צינור הלידים, מקור "קשר לחיים: הצטרפות".
  var API = 'https://shiduchim.gilad4049.workers.dev';
  var KESHER_SRC = 'קשר לחיים: הצטרפות';
  var KIT_MSGS = [["Мне понравилось, хочу продолжить", "Привет, хочу поблагодарить за вечер. Мне было очень приятно с вами общаться, и я буду рад(а) встретиться снова. Что скажете?"], ["Мне понравилось, хочу продолжить", "Мне очень понравился наш разговор, особенно когда вы рассказывали о ___. Хочется продолжить с того места, где мы остановились. Когда вам удобно на этой неделе?"], ["Мне понравилось, хочу продолжить", "Добрый вечер 🙂 Я всё ещё [[вспоминаю/вспоминаю]], как мы смеялись над ___. Буду [[рад/рада]] ещё одной встрече, если и [[вы хотите/вы хотите]]."], ["Мне понравилось, хочу продолжить", "Спасибо за встречу. Мне показалось, что с вами можно говорить просто, а это не само собой разумеется. Хочу узнать вас лучше."], ["[[Мне нужна/Мне нужна]] ещё встреча, чтобы понять", "Мне было приятно с вами. Я пока не могу точно сказать, что [[чувствую/чувствую]], и буду [[рад/рада]] ещё одной встрече, чтобы узнать друг друга по-настоящему. Вам подходит?"], ["[[Мне нужна/Мне нужна]] ещё встреча, чтобы понять", "Для меня одной встречи мало, чтобы понять. Было хорошо, и хочется попробовать ещё раз, может быть, в более спокойном месте. Что скажете?"], ["Не подходит: с уважением и теплотой", "Большое спасибо за вечер и за открытость. Я честно об этом [[подумал/подумала]] и [[чувствую/чувствую]], что это не моё направление. От всего сердца [[желаю/желаю]] вам найти [[ту, кто вам подходит/того, кто вам подходит]]."], ["Не подходит: с уважением и теплотой", "Было приятно с вами познакомиться. Я не [[чувствую/чувствую]] между нами той связи, которую [[ищу/ищу]], и [[хотел/хотела]] сказать вам это прямо и с уважением. Большой удачи."], ["Не подходит: с уважением и теплотой", "Спасибо за время и за хороший разговор. Подумав, я не [[думаю/думаю]], что нам стоит продолжать. [[Вы особенная женщина/Вы особенный человек]], и я [[уверен/уверена]], что ваша пара уже на пути."], ["Когда вам сказали «нет»", "Спасибо, что написали прямо, я это [[ценю/ценю]]. Мне было приятно с вами познакомиться, и [[желаю/желаю]] вам всего доброго и хороших вестей."]];
  var Q2 = ['Что вы хотели бы изменить в своей жизни сегодня и какой маленький шаг можно сделать уже завтра?', 'Какое важное решение вы приняли и чему оно вас научило?', 'Что вы делаете, когда у вас есть совершенно свободный час без обязанностей?', 'Как выглядит для вас идеальный вечер дома?', 'Какой вопрос вы хотели бы услышать, но его ещё никто не задавал?', 'По какому признаку вы понимаете, что вас действительно слушают?', 'Как вам нравится, когда вас поддерживают в удачное время и в трудное?', 'Какая маленькая привычка другого человека вас трогает?', 'Как проходят у вас праздники и чего вы ждёте в них больше всего?', 'Какой период жизни был для вас самым значимым и почему?', 'Когда вы в последний раз приятно удивились себе?', 'Каким вы хотели бы видеть будничное утро у вас дома?', 'Что вы думаете о гостеприимстве и людях в доме?', 'Как вы принимаете важные решения: сами, советуясь или сочетая оба способа?', 'Чему вы хотели бы научиться или что начать, будь у вас время?', 'Как вы реагируете, когда планы меняются в последний момент?', 'Какую ценность из родительского дома вы хотели бы передать дальше?', 'Что вам нужно, чтобы чувствовать себя в отношениях уверенно?', 'Каким вы видите отношения, которые развиваются в правильном темпе?', 'Что вы больше всего хотели бы сделать вместе в ближайшие полгода?'];
  var KIT_IDEAS = ["Прогулка по набережной или в парке с кофе в руке", "Завтрак в тихом месте", "Прогулка по старому кварталу или рынку", "Небольшой музей, а потом разговор о том, что понравилось каждому", "Маленький пикник с тем, что вы приготовили сами", "Смотровая площадка на закате", "Короткий мастер-класс вдвоём: керамика, готовка или выпечка", "Книжный магазин, где каждый выбирает книгу для другого", "Лёгкий маршрут на природе, с водой", "Мороженое и вечерняя прогулка", "Настольная игра в кафе", "Гастрономическая прогулка: три маленькие остановки", "Самостоятельный сбор урожая на ферме в подходящий сезон", "Ботанический сад или зоопарк", "Короткое волонтёрство вдвоём, например раздача продуктов", "Открытая лекция или урок на тему, интересную вам обоим", "Поездка на поезде в другой город на пару часов", "Катамаран или каяк", "Вечер глубоких вопросов: выберите три, до которых не дошли в прошлый раз", "Место, важное для одного из вас, и история, связанная с ним"];
  var KERR = { gender: 'Выберите: мужчина или женщина.', age: 'Вступить можно с 18 лет.', area: 'Выберите район.', email: 'Адрес почты выглядит неправильно.',
    agree: 'Чтобы вступить, отметьте поле подтверждения.', limit: 'Сегодня из этой сети зарегистрировалось слишком много людей. Попробуйте завтра.' };
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function kitG(t, g) { return t.replace(/\[\[([^\/\]]*)\/([^\]]*)\]\]/g, function (_, m, w) { return g === 'f' ? w : m; }); }
  function copyText(t, b) {
    var ok = function () { b.textContent = 'Скопировано ✓'; setTimeout(function () { b.textContent = 'Копировать'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { oldCopy(t); ok(); });
    else { oldCopy(t); ok(); }
    ga('kit_copy', { page: 'matanot_30' });
  }
  function oldCopy(t) { var x = el('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e) {} x.remove(); }
  function showKit(g, token, note, focus) {
    var box = $('m30-msgs'), grp = '';
    box.textContent = '';
    KIT_MSGS.forEach(function (m) {
      var h = kitG(m[0], g), t = kitG(m[1], g), card = el('div', 'm30-msg'), b = el('button', 'mt-btn mt-ghost', 'Копировать');
      if (h !== grp) { grp = h; box.appendChild(el('h4', '', h)); }
      b.type = 'button'; b.setAttribute('aria-label', 'Скопировать сообщение');
      b.addEventListener('click', function () { copyText(t, b); });
      card.appendChild(el('p', '', t)); card.appendChild(b); box.appendChild(card);
    });
    var ql = $('m30-q2');
    if (ql && !ql.children.length) Q2.forEach(function (t) { ql.appendChild(el('li', '', kitG(t, g))); });
    var ol = $('m30-ideas');
    if (!ol.children.length) KIT_IDEAS.forEach(function (t) { ol.appendChild(el('li', '', t)); });
    $('m30-kit-ok').textContent = note || '';
    if (token) { $('m30-me').href = '/kelim/shiduchim/#me=' + token; $('m30-melink').hidden = false; }
    $('m30-kesher-box').hidden = true;
    $('m30-kit').hidden = false;
    shareBox(token);
    regWaAll();
    if (focus) { $('m30-kit').scrollIntoView(); $('m30-kit').focus({ preventScroll: true }); }
  }
  // 7.12.2026: "העבירו לחבר/ה" עם הקוד האישי, ושותפים במיזם – במסך התודה
  function shareHref(code) {
    var u = 'https://hakelim.com/kelim/shiduchim/?h=' + code + '&utm_source=whatsapp&utm_medium=nirshamim';
    return 'https://wa.me/?text=' + encodeURIComponent('Я записался(-ась) в «Кешер ле-хаим», бесплатные шидухи для тех, кто действительно хочет создать семью. Может, и вам подойдёт? ' + u);
  }
  function shareBox(token) {
    var box = $('m30-share'), a = $('m30-share-a'); if (!box || !a) return;
    function show(c) { a.href = shareHref(c); box.hidden = false; }
    var c = lsGet('sh-code');
    if (c) return show(c);
    if (token) fetch(API + '/me', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { lsSet('sh-code', j.code); show(j.code); } }).catch(function () {});
  }
  function count(t) {
    try { fetch(API + '/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: t, src: 'matana30' }) }).catch(function () {}); } catch (e) {}
  }
  [['m30-share-a', 'sh_share', 'share_click'], ['m30-shutaf-a', 'sh_shutaf_click', 'shutaf_click'], ['m30-shutaf-wa', 'sh_shutaf_click', 'shutaf_click'], ['m30-hak-a', 'sh_hakdasha_click', 'hakdasha_click']].forEach(function (x) {
    var n = $(x[0]); if (n) n.addEventListener('click', function () { ga(x[1], { page: 'matanot_30' }); count(x[2]); });
  });
  if (q.get('utm_source') === 'mail') { ga('sh_mail_back', { page: 'matanot_30', campaign: q.get('utm_campaign') || '' }); count('mail_back'); }
  var kf = $('m30-kform');
  function kPressed(gr) { var b = kf.querySelector('[data-g="' + gr + '"] [aria-pressed="true"]'); return b ? b.value : ''; }
  kf.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g] button'); if (!b) return;
    Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  });
  function mailField(show) { $('m30-mailf').hidden = !show; $('m30-mailto').hidden = show; }
  (function () { var pm = lsGet('sh-prefill'); if (pm) { $('m30-mail').value = pm; $('m30-mailv').textContent = pm; mailField(false); } })();
  $('m30-mailch').addEventListener('click', function () { mailField(true); $('m30-mail').focus(); });
  // המייל עם המתנה (והקישור האישי) – דרך צינור הלידים. לא עוצר את המסך אם נכשל
  function kitMail(email, g, token, code) {
    var fd = new FormData();
    fd.append('email', email); fd.append('מקור', KESHER_SRC); fd.append('מגדר', g); fd.append('קוד', token || ''); fd.append('הזמנה', code || '');
    fd.append('_page', location.pathname);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { fd.append(k, q.get(k) || ''); });
    try { fetch(ENDPOINT, { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(function () {}); } catch (e) {}
  }
  kf.addEventListener('submit', function (e) {
    e.preventDefault();
    var er = $('m30-kerr'), btn = $('m30-kgo');
    var d = { email: $('m30-mail').value.trim().toLowerCase(), gender: kPressed('gender'), age: parseInt($('m30-age').value, 10), area: $('m30-area').value,
      shabbat: kPressed('shabbat'), status: 'free', agree: $('m30-kagree').checked, ref: lsGet('sh-ref'), src: (q.get('utm_campaign') === 'hirshama' ? 'wa|hirshama' : 'matana30|sheelot_inline') };
    var bad = !d.gender ? 'gender' : !(d.age >= 18 && d.age <= 99) ? 'age' : !d.area ? 'area' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) ? 'email' : !d.agree ? 'agree' : '';
    if (bad) {
      er.textContent = KERR[bad];
      if (bad === 'email') { mailField(true); $('m30-mail').focus(); }
      else if (bad === 'age') $('m30-age').focus(); else if (bad === 'area') $('m30-area').focus(); else if (bad === 'agree') $('m30-kagree').focus();
      else kf.querySelector('[data-g="gender"] button').focus();
      return;
    }
    er.textContent = ''; btn.disabled = true; btn.textContent = 'Сохраняем…';
    fetch(API + '/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        btn.disabled = false; btn.textContent = 'Вступить и загрузить анкету';
        if (!j || j.error) { er.textContent = KERR[j && j.error] || 'Сейчас не удалось сохранить. Попробуйте через несколько минут.'; return; }
        lsSet('m30-kg', d.gender); lsSet('sh-prefill', '');
        if (j.token) {
          lsSet('sh-me', j.token);
          ga('sh_join', { src: d.src });
          fb('CompleteRegistration', { content_name: 'kesher_lachaim_join' });
        } else ga('sh_join_exists', { src: d.src });
        if (j.code) lsSet('sh-code', j.code);
        if (j.token && d.ref) ga('sh_ref_join', { src: d.src });
        kitMail(d.email, d.gender, j.token, j.code);
        prefillCard(d);
        showKit(d.gender, j.token, j.token ? 'Вы вступили в «Кешер ле-хаим» 💛 База открыта: загружайте анкету и входите. Подарок здесь, а его копия уже летит на вашу почту.'
          : 'Эта почта уже зарегистрирована 💛 База открыта. Вот подарок, а его копия уже летит на вашу почту.', true);
      }, function () { btn.disabled = false; btn.textContent = 'Вступить и загрузить анкету'; er.textContent = 'Сейчас нет связи с сервером. Попробуйте через несколько минут.'; });
  });
  // 10.12.2026: פרטי ההרשמה עוברים לכרטיס, וקישור הכרטיס פותח ישר את ההעלאה. כרטיס קיים בטלפון לא נדרס
  function localCard() { try { return JSON.parse(lsGet('sh-kartis') || 'null') || {}; } catch (e) { return {}; } }
  function prefillCard(d) {
    if (Object.keys(localCard()).some(function (x) { return x !== 'theme' && localCard()[x]; })) return;
    var k = localCard(); k.gender = d.gender; k.age = String(d.age); k.area = d.area;
    lsSet('sh-kartis', JSON.stringify(k));
    $('m30-cname').value = lsGet('m30-name');
    composer(d.gender);
    $('m30-cardf').hidden = false;
  }
  // עוזר הנוסח: לחיצות על תכונות -> "קצת עליי" ו"את מי מחפש/ת". מי שהקליד בעצמו – לא דורסים
  var TRAITS = [['весёлый', 'весёлая'], ['спокойный', 'спокойная'], ['тёплый', 'тёплая'], ['семейный', 'семейная'], ['смешливый', 'смешливая'], ['серьёзный', 'серьёзная'], ['энергичный', 'энергичная'], ['целеустремлённый', 'целеустремлённая']];
  var LIKES = ['путешествия', 'музыка', 'учёба', 'люди', 'книги', 'спорт', 'готовка', 'природа'];
  var WANTS = ['доброе сердце', 'жизнерадостность', 'честность', 'стабильность', 'чувство юмора', 'богобоязненность', 'открытое общение'];
  function joinHe(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1]; }
  function composer(g) {
    var about = $('m30-cabout'), want = $('m30-cwant');
    function picked(id) { return Array.prototype.map.call($(id).querySelectorAll('[aria-pressed="true"]'), function (b) { return b.value; }); }
    function write() {
      var t = picked('m30-traits'), l = picked('m30-likes'), w = picked('m30-wants');
      if (!about.dataset.own) about.value = [t.length ? 'Я ' + joinHe(t) + '.' : '', l.length ? (g === 'f' ? 'Мне нравится: ' : 'Мне нравится: ') + joinHe(l) + '.' : ''].filter(String).join(' ');
      if (!want.dataset.own) want.value = w.length ? (g === 'f' ? 'Ищу спутника жизни, для меня важны: ' : 'Ищу спутницу жизни, для меня важны: ') + joinHe(w) + (g === 'f' ? ', а ещё желание построить дом.' : ', а ещё желание построить дом.') : '';
    }
    [['m30-traits', TRAITS.map(function (x) { return x[g === 'f' ? 1 : 0]; })], ['m30-likes', LIKES], ['m30-wants', WANTS]].forEach(function (p) {
      var box = $(p[0]); box.textContent = '';
      p[1].forEach(function (t) {
        var b = el('button', '', t); b.type = 'button'; b.value = t; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); write(); });
        box.appendChild(b);
      });
    });
    [about, want].forEach(function (x) { x.addEventListener('input', function () { x.dataset.own = x.value ? '1' : ''; }); });
  }
  $('m30-help').addEventListener('click', function () {
    ga('sh_card_help', { page: 'matanot_30' });
    this.href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Здравствуйте, Гилад Рахамим, мне нужна помощь с анкетой для шидухов 💍\nИмя: ' + ($('m30-cname').value.trim() || lsGet('m30-name')) +
      '\nВозраст: \nРайон: \nЗанятие: \n3 слова о себе: \nКого я ищу: \n(окончательный текст я одобрю перед публикацией)');
  });
  $('m30-card-a').addEventListener('click', function () {
    ga('sh_card_from_gift', { page: 'matanot_30' });
    if (!$('m30-cardf').hidden) {
      var k = localCard(), n = $('m30-cname').value.trim(), ab = $('m30-cabout').value.trim(), wt = $('m30-cwant').value.trim(), wk = $('m30-cwork').value.trim();
      if (n) k.name = n;
      if (ab) k.about = ab;
      if (wt) k.want = wt;
      if (wk) k.work = wk;
      lsSet('sh-kartis', JSON.stringify(k));
    }
    if (lsGet('sh-kartis')) this.hash = 'maagar';
  });
  // מי שכבר ברשימה (בטלפון הזה): המתנה מוכנה בלי טופס. מגדר מהמכשיר, ואם אין – מהשרת
  (function () {
    var t = lsGet('sh-me');
    if (t) {
      var g = lsGet('m30-kg');
      if (g) showKit(g, t, 'Вы уже вступили 💛 База открыта. Вот ваш второй подарок.', false);
      else fetch(API + '/me', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: t }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { lsSet('m30-kg', j.gender); showKit(j.gender, t, 'Вы уже вступили 💛 База открыта. Вот ваш второй подарок.', false); } }).catch(function () {});
      if (location.hash === '#kit') { showGift(false); $('m30-kit').scrollIntoView(); }
    } else if (location.hash === '#kit') { showGift(false); $('m30-kesher-box').scrollIntoView(); }
  })();
  // כותרת לפי המודעה: מודעות dati_* מדברות על פגישה בשידוך
  if (/^dati/.test(q.get('utm_content') || '')) {
    $('m30-h1').textContent = '30 вопросов для свидания по шидуху, чтобы было о чём говорить';
    $('m30-sub').textContent = 'От повседневной жизни до шаббата, семьи и дома, который вы построите. Заполните одну строку, и список сразу откроется на экране.';
  }
  $('m30-img').addEventListener('click', function () {
    ga('save_image', { page: 'matanot_30' });
    var W = 1080, pad = 70, lh = 58, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W; c.height = pad * 2 + 260 + Q.length * lh * 1.0 + 60;
    x.fillStyle = '#0f1d1c'; x.fillRect(0, 0, c.width, c.height);
    x.direction = 'rtl'; x.textAlign = 'right';
    x.fillStyle = '#e8b94a'; x.font = '800 54px system-ui, Arial, sans-serif';
    x.fillText('30 вопросов для первого свидания', W - pad, pad + 60);
    x.fillStyle = '#b9c9c5'; x.font = '600 30px system-ui, Arial, sans-serif';
    x.fillText('Подарок от проекта инструментов Гилада Рахамима · hakelim.com', W - pad, pad + 115);
    x.fillStyle = '#f6f2e7'; x.font = '600 36px system-ui, Arial, sans-serif';
    Q.forEach(function (t, i) { x.fillText((i + 1) + '. ' + t, W - pad, pad + 200 + i * lh); });
    var a = document.createElement('a');
    a.download = '30-sheelot-lifgisha-rishona.png';
    c.toBlob(function (bl) { a.href = URL.createObjectURL(bl); document.body.appendChild(a); a.click(); a.remove(); }, 'image/png');
  });
})();
