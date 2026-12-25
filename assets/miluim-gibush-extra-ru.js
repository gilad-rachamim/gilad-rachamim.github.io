// הכנה לגיבוש – שלושה כלים קטנים שמשלימים את התוכנית היומית (miluim-gibush.js):
// 1. בדיקת מוכנות מנטלית (#gx-check): 10 משפטים על חמשת הדברים שמפילים בגיבוש, ציון לכל תחום והמלצה לימים בתוכנית.
// 2. נשימה להרגעה (#gx-breath): נשימת קופסה 4-4-4-4 או נשיפה ארוכה 4-6, עם עיגול, טיימר ורטט.
// 3. מה לקחת לגיבוש (#gx-pack): רשימה לסמן בטלפון, פריטים משלכם, הדפסה ושליחה.
// כל כלי נדלק רק אם יש לו מקום בדף. הכול נשמר רק בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var used = {};
  function track(tool, how, extra) { var k = tool + how; if (used[k]) return; used[k] = 1; if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {})); }
  var PLAN = '/kelim/miluim/gibush/';
  function wa(text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); }

  // ================= 1. בדיקת מוכנות מנטלית =================
  var AREAS = [
    { id: 'lama', n: 'Моё «зачем»', days: [2, 32], f: 1, tip: 'Построить личное «зачем»: пять раз спросить «зачем?», пока не дойдёте до скалы, записать одной фразой и повесить у кровати.' },
    { id: 'yeda', n: 'Знать, что ждёт', days: [8, 9], f: 2, tip: 'Изучить гибуш: по сайту ЦАХАЛа «Митгайсим», из разговора с тем, кто его прошёл, у серьёзного тренера. Что не удивляет, то не ломает.' },
    { id: 'hergel', n: 'Ежедневная привычка', days: [1, 10, 14], f: 3, tip: 'Выбрать только одну привычку и каждый день ставить галочку. Не добавлять вторую, пока первая не закрепилась.' },
    { id: 'nefila', n: 'Подъём после падения', days: [22, 24, 12], f: 4, tip: 'Решить заранее: никогда два дня подряд. А на гибуше – только следующее задание, а не весь гибуш.' },
    { id: 'zrizut', n: 'Расторопность и сон', days: [4, 15, 18], f: 5, tip: 'Вставать без переговоров с матрасом, двигаться первыми и спать 7–8 часов. Тело тянет за собой голову.' }
  ];
  var QS = [
    ['lama', 'Я могу одной фразой сказать, зачем мне этот гибуш – ради себя, а не чтобы произвести на кого-то впечатление.'],
    ['lama', 'Моё «зачем» записано и висит там, где я вижу его каждый день.'],
    ['yeda', 'Я знаю, сколько длится мой гибуш, сколько примерно на нём спят и что проверяют.'],
    ['yeda', 'Я поговорил с тем, кто прошёл этот гибуш, и спросил, что было для него самым трудным.'],
    ['hergel', 'У меня есть одна привычка, которую я выполняю каждый день уже минимум две недели.'],
    ['hergel', 'Даже в загруженную неделю (экзамены, торжество, зима) я не пропускаю больше одного дня.'],
    ['nefila', 'Когда я не справляюсь на тренировке или пропускаю день, я возвращаюсь назавтра и не бросаю всю программу.'],
    ['nefila', 'У меня есть готовая фраза, которую я говорю себе, когда хочется всё бросить.'],
    ['zrizut', 'Я встаю утром, не откладывая будильник.'],
    ['zrizut', 'Я сплю 7–8 часов большинство ночей.']
  ];
  var ANS = [['Нет', 0], ['Отчасти', 1], ['Да', 2]];
  function check() {
    var box = $('gx-check'); if (!box) return;
    var KEY = 'kelim-gibush-check', a = {};
    try { a = JSON.parse(get(KEY) || '{}') || {}; } catch (e) {}
    box.innerHTML = '<ol class="gx-qs">' + QS.map(function (q, i) {
      return '<li><p id="gx-q' + i + '">' + esc(q[1]) + '</p><div class="gx-opts" role="radiogroup" aria-labelledby="gx-q' + i + '">' +
        ANS.map(function (o) { return '<label><input type="radio" name="gx' + i + '" value="' + o[1] + '"' + (a[i] === o[1] ? ' checked' : '') + '><span>' + o[0] + '</span></label>'; }).join('') + '</div></li>';
    }).join('') + '</ol><p class="gx-left" id="gx-left" aria-live="polite"></p><div class="gx-res" id="gx-res" aria-live="polite" hidden></div>';
    box.addEventListener('change', function (e) {
      if (!e.target.name) return;
      a[+e.target.name.slice(2)] = +e.target.value; set(KEY, JSON.stringify(a));
      show(true);
    });
    function show(fresh) {
      var n = Object.keys(a).length, res = $('gx-res');
      $('gx-left').textContent = n < QS.length ? 'Вы ответили на ' + n + ' из ' + QS.length + '. Результат появится, когда закончите.' : '';
      if (n < QS.length) { res.hidden = true; return; }
      var sc = {}, tot = 0;
      AREAS.forEach(function (ar) { sc[ar.id] = 0; });
      QS.forEach(function (q, i) { sc[q[0]] += a[i]; tot += a[i]; });
      var pct = Math.round(100 * tot / (QS.length * 2));
      var sorted = AREAS.slice().sort(function (x, y) { return sc[x.id] - sc[y.id]; });
      var weak = sorted[0], strong = sorted[sorted.length - 1];
      var level = pct >= 80 ? 'Высокая готовность. Теперь главное – сохранить построенное до гибуша.' : pct >= 55 ? 'Хорошая база. Есть одна-две области, которые стоит усилить в ближайшие недели.' : 'Есть над чем работать – и сейчас самое время. Подготовка головы строится день за днём, и начать можно сегодня.';
      res.hidden = false;
      res.innerHTML = '<div class="gx-score"><b>' + pct + '%</b><span>ментальная готовность</span></div><p class="gx-level">' + level + '</p>' +
        '<ul class="gx-bars">' + AREAS.map(function (ar) {
          var p = Math.round(100 * sc[ar.id] / 4);
          return '<li' + (ar === weak && sc[weak.id] < 4 ? ' class="weak"' : '') + '><span>' + ar.n + '</span><i aria-hidden="true"><em style="width:' + p + '%"></em></i><b>' + p + '%</b></li>';
        }).join('') + '</ul>' +
        (sc[weak.id] < 4 ? '<div class="gx-focus"><p><b>Сначала усилить: ' + weak.n + '.</b> ' + weak.tip + '</p><p>В ежедневной программе это ' + weak.days.map(function (d) { return 'день ' + d; }).join(', ') + ' · <a class="gold" href="' + PLAN + '#gb-f' + weak.f + '">В руководстве: как здесь не упасть</a></p></div>' : '') +
        (sc[strong.id] >= 3 && strong !== weak ? '<p class="gx-strong">Ваша сильная сторона: ' + strong.n + '. Опирайтесь на неё в трудный день.</p>' : '') +
        '<div class="actions"><a class="btn btn-gold btn-sm" href="' + PLAN + '#gb-form">Составить ежедневный план до гибуша</a>' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="' + wa('Я прошёл проверку ментальной готовности к гибушу: ' + pct + '%. Сильнее всего у меня: ' + strong.n + '. Усилить: ' + weak.n + '. Попробуйте и вы:\n' + location.origin + PLAN + '#gx-check') + '"><svg class="ic"><use href="#wa"/></svg> Отправить результат</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-again">Ответить ещё раз</button></div>' +
        '<p class="note">Проверка помогает увидеть, что усилить. Это не психологический тест, и она не предсказывает, пройдёте ли вы.</p>';
      $('gx-again').addEventListener('click', function () { a = {}; set(KEY, null); check(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (fresh) { track('miluim_gibush', 'check', { pct: pct, weak: weak.id }); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    show(false);
  }

  // ================= 2. נשימה להרגעה =================
  var MODES = {
    box: { n: 'Квадратное дыхание 4-4-4-4', ph: [['Вдох через нос', 4, 1], ['Задержка', 4, 1], ['Медленный выдох ртом', 4, 0], ['Задержка', 4, 0]] },
    long: { n: 'Длинный выдох 4-6', ph: [['Вдох через нос', 4, 1], ['Выдох медленный, длинный', 6, 0]] }
  };
  function breath() {
    var box = $('gx-breath'); if (!box) return;
    var mode = 'box', mins = 2, timer = null, endAt = 0, pi = 0, left = 0;
    box.innerHTML = '<div class="gx-bmode" role="radiogroup" aria-label="Тип дыхания">' +
      Object.keys(MODES).map(function (k) { return '<label><input type="radio" name="gxm" value="' + k + '"' + (k === mode ? ' checked' : '') + '><span>' + MODES[k].n + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-bmode" role="radiogroup" aria-label="Длительность">' + [1, 2, 4].map(function (m) { return '<label><input type="radio" name="gxt" value="' + m + '"' + (m === mins ? ' checked' : '') + '><span>' + m + (m === 1 ? ' минута' : ' мин.') + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-orb-wrap"><div class="gx-orb" id="gx-orb"><b id="gx-ph">Готовы?</b><span id="gx-cnt"></span></div></div>' +
      '<p class="gx-btime" id="gx-btime" aria-live="off"></p>' +
      '<button class="btn btn-gold btn-block" type="button" id="gx-bgo">Начать дышать</button>' +
      '<p class="gx-sr" id="gx-blive" aria-live="assertive"></p>';
    var orb = $('gx-orb');
    box.addEventListener('change', function (e) {
      if (e.target.name === 'gxm') mode = e.target.value;
      if (e.target.name === 'gxt') mins = +e.target.value;
      if (timer) stop();
    });
    function stop(done) {
      clearInterval(timer); timer = null;
      orb.className = 'gx-orb'; orb.style.transitionDuration = '';
      $('gx-ph').textContent = done ? 'Молодцы ❤' : 'Готовы?'; $('gx-cnt').textContent = '';
      $('gx-btime').textContent = done ? 'Теперь только следующее задание.' : '';
      $('gx-bgo').textContent = done ? 'Ещё круг' : 'Начать дышать';
    }
    function phase() {
      var ph = MODES[mode].ph[pi % MODES[mode].ph.length];
      left = ph[1];
      $('gx-ph').textContent = ph[0]; $('gx-cnt').textContent = left;
      $('gx-blive').textContent = ph[0];
      orb.style.transitionDuration = ph[1] + 's';
      orb.className = 'gx-orb on ' + (ph[2] ? 'big' : 'small');
      if (navigator.vibrate) try { navigator.vibrate(ph[2] ? 40 : [20, 60, 20]); } catch (e) {}
    }
    $('gx-bgo').addEventListener('click', function () {
      if (timer) { stop(); return; }
      endAt = Date.now() + mins * 60000; pi = 0; phase();
      $('gx-bgo').textContent = 'Остановить';
      track(box.getAttribute('data-tool') || 'miluim_gibush', 'breath', { mode: mode, mins: mins });
      timer = setInterval(function () {
        var rest = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        $('gx-btime').textContent = 'Осталось ' + Math.floor(rest / 60) + ':' + ('0' + rest % 60).slice(-2);
        left--;
        if (left > 0) { $('gx-cnt').textContent = left; return; }
        pi++;
        if (Date.now() >= endAt && pi % MODES[mode].ph.length === 0) { stop(true); return; }
        phase();
      }, 1000);
    });
    // המשפט לרגע הקשה
    var m = $('gx-mishpat');
    if (m) {
      m.value = get('kelim-gibush-mishpat');
      m.addEventListener('input', function () { set('kelim-gibush-mishpat', m.value); });
      var big = $('gx-big');
      $('gx-show').addEventListener('click', function () {
        if (!m.value.trim()) { m.focus(); return; }
        big.querySelector('p').textContent = m.value.trim(); big.hidden = false; big.focus();
        track('miluim_gibush_pachad', 'mishpat');
      });
      big.addEventListener('click', function () { big.hidden = true; });
      big.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') big.hidden = true; });
    }
  }

  // ================= 3. מה לקחת לגיבוש =================
  var PACK = [
    ['Документы', ['Удостоверение личности (теудат зеут)', 'Вызов на гибуш (распечатанный или в телефоне)', 'Медицинские справки, если их просили в вызове', 'Список постоянных лекарств, если есть']],
    ['Обувь и одежда', ['Кроссовки, в которых вы уже бегали (не новые!)', 'Ещё одна пара обуви на смену', 'Много пар носков', 'Спортивная одежда на смену', 'Тёплая одежда на ночь', 'Головной убор']],
    ['Для тела', ['Большая бутылка воды', 'Солнцезащитный крем', 'Постоянные лекарства, если есть', 'Пластыри от натёртостей', 'Что-нибудь небольшое перекусить в дороге']],
    ['Ночлег и душ', ['Туалетные принадлежности и полотенце', 'Пакеты для мокрой и грязной одежды', 'Зарядка для телефона']],
    ['Для головы', ['Мой лист «зачем», сложенный в сумке', 'Моя фраза для трудной минуты', 'Телефон родителей, записанный на листке']]
  ];
  function pack() {
    var box = $('gx-pack'); if (!box) return;
    var KEY = 'kelim-gibush-pack', s = { c: {}, mine: [] };
    try { s = JSON.parse(get(KEY) || 'null') || s; } catch (e) {}
    s.c = s.c || {}; s.mine = s.mine || [];
    function save() { set(KEY, JSON.stringify(s)); }
    function all() { return PACK.concat(s.mine.length ? [['Добавленное мной', s.mine]] : []); }
    function draw() {
      var tot = 0, got = 0;
      box.innerHTML = '<div class="gx-pprog"><b id="gx-pn"></b><i aria-hidden="true"><em id="gx-pbar"></em></i></div>' +
        all().map(function (g, gi) {
          return '<fieldset class="gx-pg"><legend>' + esc(g[0]) + '</legend>' + g[1].map(function (it) {
            var k = it, on = !!s.c[k]; tot++; if (on) got++;
            return '<label class="gx-pi' + (on ? ' on' : '') + '"><input type="checkbox" data-k="' + esc(k) + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span>' +
              (g[0] === 'Добавленное мной' ? '<button type="button" class="gx-del" data-del="' + esc(k) + '" aria-label="Удалить ' + esc(it) + '">✕</button>' : '') + '</label>';
          }).join('') + '</fieldset>';
        }).join('') +
        '<form class="gx-add" id="gx-add"><label for="gx-new" class="gx-sr">Добавить вещь</label><input id="gx-new" type="text" maxlength="60" placeholder="Добавить свою вещь (например: очки)"><button class="btn btn-line btn-sm" type="submit">Добавить</button></form>' +
        '<div class="actions"><button class="btn btn-gold btn-sm" type="button" id="gx-pprint">🖨 Распечатать список</button>' +
        '<a class="btn btn-line btn-sm" id="gx-pwa" target="_blank" rel="noopener" href="#"><svg class="ic"><use href="#wa"/></svg> Отправить список</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-pclear">Снять отметки</button></div>';
      $('gx-pn').textContent = got === tot ? '✓ Всё в сумке. Удачи ❤' : 'Собрано: ' + got + ' из ' + tot;
      $('gx-pbar').style.width = Math.round(100 * got / tot) + '%';
      var txt = 'Что взять на гибуш – мой список:\n' + all().map(function (g) { return '\n' + g[0] + ':\n' + g[1].map(function (it) { return (s.c[it] ? '✅ ' : '⬜ ') + it; }).join('\n'); }).join('\n') + '\n\nГлавное – то, что написано в вызове. Список из: ' + location.origin + '/kelim/miluim/gibush/ma-lakachat/';
      $('gx-pwa').href = wa(txt);
      $('gx-add').addEventListener('submit', function (e) {
        e.preventDefault(); var v = $('gx-new').value.trim(); if (!v) return;
        if (s.mine.indexOf(v) < 0) s.mine.push(v); save(); draw(); $('gx-new').focus(); track('miluim_gibush_pack', 'add_item');
      });
      $('gx-pprint').addEventListener('click', function () { track('miluim_gibush_pack', 'print'); window.print(); });
      $('gx-pclear').addEventListener('click', function () { s.c = {}; save(); draw(); });
      $('gx-pwa').addEventListener('click', function () { track('miluim_gibush_pack', 'share'); });
    }
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (k == null) return;
      if (e.target.checked) s.c[k] = 1; else delete s.c[k];
      save(); track('miluim_gibush_pack', 'check');
      var y = window.scrollY; draw(); window.scrollTo(0, y);
      var el = box.querySelector('input[data-k="' + k.replace(/"/g, '\\"') + '"]'); if (el) el.focus();
    });
    box.addEventListener('click', function (e) {
      var d = e.target.getAttribute('data-del'); if (d == null) return;
      e.preventDefault(); s.mine = s.mine.filter(function (x) { return x !== d; }); delete s.c[d]; save(); draw();
    });
    draw();
  }

  check(); breath(); pack();
})();
