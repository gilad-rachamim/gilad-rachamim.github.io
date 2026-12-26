(function () {
  'use strict';
  var root = document.querySelector('[data-gal94b]');
  if (!root) return;
  var kind = root.getAttribute('data-gal94b');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var el = function (n) { return $('[data-gal94b-' + n + ']'); };
  var on = function (n, ev, f) { $$('[data-gal94b-' + n + ']').forEach(function (e) { e.addEventListener(ev, f); }); };
  var say = function (t) { var e = el('msg'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { say('Не удалось скопировать. Выделите текст и скопируйте вручную.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('Скопировано.'); }, fail);
  };
  var printOnly = function (node) {
    node.classList.add('g94-printme');
    document.body.classList.add('g94-printing');
    window.print();
    document.body.classList.remove('g94-printing');
    node.classList.remove('g94-printme');
  };
  var val = function (n) { return Math.max(0, parseFloat(el(n).value) || 0); };
  var fmt = function (v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  if (kind === 'btl') {
    var LOW = 7703, TOP = 51910, text = '';
    var calc = function () {
      var g = val('gross'), a = Math.min(g, LOW), c = Math.max(0, Math.min(g, TOP) - LOW);
      var ni = a * 0.0104 + c * 0.07, health = a * 0.0323 + c * 0.0517, emp = a * 0.0451 + c * 0.076;
      var total = a * 0.0427 + c * 0.1217;
      el('out').innerHTML = '<p class="g94-big">Удержание с работника: ' + fmt(total, 2) + ' ₪ в месяц</p>' +
        '<table><tr><th>Часть</th><th>Сумма</th><th>Удержание с работника</th></tr>' +
        '<tr><td>До 7703 (4,27%)</td><td>' + fmt(a) + ' ₪</td><td>' + fmt(a * 0.0427, 2) + ' ₪</td></tr>' +
        '<tr><td>Свыше 7703 (12,17%)</td><td>' + fmt(c) + ' ₪</td><td>' + fmt(c * 0.1217, 2) + ' ₪</td></tr></table>' +
        '<p>Битуах леуми: ' + fmt(ni, 2) + ' ₪. Медицинское страхование: ' + fmt(health, 2) + ' ₪. В год с работника: ' + fmt(total * 12) + ' ₪.</p>' +
        '<p>Доля работодателя (Битуах леуми): ' + fmt(emp, 2) + ' ₪.</p>' +
        (g > TOP ? '<p>С ' + fmt(g - TOP) + ' ₪ сверх потолка страховые взносы не удерживаются.</p>' : '');
      text = 'Зарплата ' + fmt(g) + ' ₪: удержания Битуах леуми и на здоровье с работника ' + fmt(total, 2) + ' ₪ в месяц (ставки 2026 года).';
    };
    on('gross', 'input', calc);
    calc();
    on('copy', 'click', function () { copy(text); });
    on('print', 'click', function () { printOnly(el('out')); });
  }

  if (kind === 'tax') {
    var BR = [[84120, 10], [120720, 14], [228000, 20], [301200, 31], [560280, 35], [721560, 47], [Infinity, 50]], POINT = 242, res = '';
    var tax = function (month, pts) {
      var y = month * 12, low = 0, t = 0;
      BR.forEach(function (b) { t += Math.max(0, Math.min(y, b[0]) - low) * b[1] / 100; low = b[0]; });
      return Math.max(0, t / 12 - pts * POINT);
    };
    var verdict = function () {
      var need = $$('[data-gal94b-need]').some(function (c) { return c.checked; });
      var special = $$('[data-gal94b-special]').some(function (c) { return c.checked; });
      el('verdict').textContent = special ? 'Не полагайтесь на онлайн-порядок: обратитесь в офис налогового инспектора (пакид шума).'
        : need ? 'Да, вам, вероятно, нужно сделать теум мас (согласование налога).' : 'Судя по вашим отметкам, это, похоже, не нужно. Если есть дополнительный доход, отметьте его.';
    };
    var cmp = function () {
      var m = val('main'), s = val('second'), pts = val('points');
      var no = tax(m, pts) + s * 0.47, yes = tax(m + s, pts), d = no - yes;
      var head = d > 0.5 ? 'Ориентировочно переудерживают: ' + fmt(d) + ' ₪ в месяц' : d < -0.5 ? 'Переплаты нет: возможно, наоборот, не хватит около ' + fmt(-d) + ' ₪ в месяц' : 'Существенной разницы нет';
      el('out').innerHTML = '<p class="g94-big">' + head + '</p><p>Без согласования: ' + fmt(no) + ' ₪ налога в месяц (включая 47% с ' + fmt(s) + ' ₪). С согласованием: около ' + fmt(yes) + ' ₪ в месяц.</p>';
      res = 'Зарплаты ' + fmt(m) + ' и ' + fmt(s) + ' ₪: налог без согласования около ' + fmt(no) + ' ₪, с согласованием около ' + fmt(yes) + ' ₪ в месяц (оценка).';
    };
    on('need', 'change', verdict);
    on('special', 'change', verdict);
    ['main', 'second', 'points'].forEach(function (n) { on(n, 'input', cmp); });
    verdict();
    cmp();
    on('copy', 'click', function () { copy(res); });
    on('print', 'click', function () { printOnly(root); });
  }

  if (kind === 'mamon') {
    var CL = {
      pre: 'נכסים שהיו לכל אחד מהצדדים ערב הנישואין, לרבות כל מה שבא במקומם, יישארו שלו ולא יאוזנו.',
      gift: 'נכסים שקיבל אחד הצדדים במתנה או בירושה בתקופת הנישואין יישארו שלו ולא יאוזנו.',
      half: 'נכסים אחרים שנצברו במהלך הנישואין יאוזנו בין הצדדים בחלקים שווים.',
      debt: 'חוב שנטל אחד הצדדים לבדו ולטובתו בלבד יחול עליו בלבד.',
      biz: 'עסק שהיה לאחד הצדדים לפני הנישואין, על רווחיו ושווי, יישאר שלו ולא יאוזן.',
      pen: 'זכויות פנסיה וחיסכון שנצברו בתקופת הנישואין יאוזנו בחלקים שווים.',
      chg: 'כל שינוי בהסכם ייעשה בכתב ויאושר כדין, כמו ההסכם עצמו.'
    };
    var lines = function (n) {
      var l = el(n).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      return l.length ? l.map(function (s) { return '- ' + s; }).join('\n') : '- (לא נרשמו)';
    };
    var build = function () {
      var a = el('a').value.trim() || '________', b = el('bb').value.trim() || '________';
      var before = el('when').value === 'before';
      var body = [];
      body.push('טיוטה לדיון בלבד: הסכם ממון');
      body.push('אינה ייעוץ משפטי ואינה תקפה כהסכם ממון לפי החוק בלי אישור כדין.\n');
      body.push('נערך ונחתם ביום ________ ב________');
      body.push('בין: ' + a + ', ת"ז ________ (להלן: צד א\')');
      body.push('לבין: ' + b + ', ת"ז ________ (להלן: צד ב\')\n');
      body.push('הואיל והצדדים ' + (before ? 'עומדים להינשא' : 'נשואים זה לזה') + ' ומבקשים להסדיר את יחסי הממון ביניהם;');
      body.push('והואיל ולכל אחד מהם ניתנה הזדמנות לקרוא, להבין ולהתייעץ;\n');
      body.push('לכן הוסכם:');
      var n = 1;
      body.push(n++ + '. ההקדמה היא חלק מההסכם.');
      body.push(n++ + '. נכסים שנשארים של צד א\':\n' + lines('owna'));
      body.push(n++ + '. נכסים שנשארים של צד ב\':\n' + lines('ownb'));
      $$('[data-gal94b-clause]').forEach(function (c) { if (c.checked) body.push(n++ + '. ' + CL[c.value]); });
      body.push(n++ + '. הצדדים מצהירים שחתמו בהסכמה חופשית ובהבנת משמעות ההסכם ותוצאותיו.');
      body.push(n++ + '. ' + (before ? 'ההסכם יוגש לאימות נוטריון או רושם הנישואין, או לאישור בית משפט לענייני משפחה או בית דין מוסמך.'
        : 'ההסכם יוגש לאישור בית משפט לענייני משפחה או בית דין דתי מוסמך.'));
      body.push('\nחתימת צד א\': ____________      חתימת צד ב\': ____________');
      el('draft').value = body.join('\n');
      say('');
    };
    ['a', 'bb', 'owna', 'ownb'].forEach(function (n) { on(n, 'input', build); });
    on('when', 'change', build);
    on('clause', 'change', build);
    on('rebuild', 'click', build);
    build();
    on('copy', 'click', function () { copy(el('draft').value); });
    on('print', 'click', function () {
      var pre = document.createElement('div');
      pre.textContent = el('draft').value;
      root.appendChild(pre);
      printOnly(pre);
      pre.remove();
    });
  }

  if (kind === 'eye') {
    var LINES = [60, 36, 24, 18, 12, 9, 6], DIRS = { right: 0, down: 90, left: 180, up: 270 };
    var names = Object.keys(DIRS), line = 0, shown = 0, ok = 0, dir = 'right', passed = null, running = false;
    var cal = el('cal'), ruler = el('ruler'), svg = el('e');
    var pxmm = function () { return +cal.value / 85.6; };
    var heightMm = function (d) { return 2 * (+el('dist').value) * 1000 * Math.tan(2.5 / 60 * Math.PI / 180) * d / 6; };
    var draw = function () {
      var mm = heightMm(LINES[line]), px = mm * pxmm();
      svg.setAttribute('width', px); svg.setAttribute('height', px);
      svg.style.transform = 'rotate(' + DIRS[dir] + 'deg)';
      var warn = px / 5 * (window.devicePixelRatio || 1) < 1 ? ' Экран не может точно показать такую мелкую букву: отойдите дальше.' : px > svg.parentNode.clientWidth ? ' Буква шире экрана: подойдите ближе и выберите меньшее расстояние.' : '';
      el('line').textContent = 'Строка 6/' + LINES[line] + ': буква высотой ' + mm.toFixed(1) + ' мм.' + warn;
    };
    var next = function () {
      var d = dir;
      while (d === dir) d = names[Math.floor(Math.random() * names.length)];
      dir = d;
      draw();
    };
    var finish = function () {
      running = false;
      el('result').textContent = 'Глаз: ' + el('eye').value + '. ' + (passed ? 'Самая мелкая пройденная строка: 6/' + passed + '.' : 'Вы не прошли крупную строку (6/60). Проверьте калибровку и расстояние, а если так и останется, обратитесь к специалисту.') + ' Это только самопроверка, не медицинская.';
    };
    var answer = function (a) {
      if (!running) { say('Сначала нажмите «Начать проверку».'); return; }
      shown++;
      if (a === dir) ok++;
      var rest = 5 - shown;
      if (ok >= 3) {
        passed = LINES[line]; line++; shown = 0; ok = 0;
        if (line >= LINES.length) { line = LINES.length - 1; return finish(); }
      } else if (ok + rest < 3) return finish();
      next();
    };
    var size = function () { ruler.style.height = cal.value + 'px'; draw(); };
    cal.addEventListener('input', size);
    on('dist', 'change', function () { running = false; line = 0; draw(); });
    on('start', 'click', function () {
      line = 0; shown = 0; ok = 0; passed = null; running = true; el('result').textContent = ''; say('');
      next();
      svg.parentNode.scrollIntoView({ block: 'center' });
    });
    $$('[data-gal94b-dir]').forEach(function (btn) { btn.addEventListener('click', function () { answer(btn.getAttribute('data-gal94b-dir')); }); });
    document.addEventListener('keydown', function (e) {
      var k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (running && k) { e.preventDefault(); answer(k); }
    });
    size();
  }

  if (kind === 'back') {
    var steps = [], at = 0, left = 0, timer = null, paused = false, audio = null;
    var chosen = function () { return $$('[data-gal94b-x]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-gal94b-x'); }); };
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var plan = function () {
      var lv = el('level').value.split(',').map(Number), names = chosen(), r = Math.min(4, Math.max(1, Math.round(val('rounds')) || 1));
      var out = [{ phase: 'Приготовьтесь', name: names[0] || '', sec: 5 }];
      for (var i = 0; i < r; i++) names.forEach(function (n, j) {
        out.push({ phase: 'Упражнение', name: n, sec: lv[0] });
        if (i < r - 1 || j < names.length - 1) out.push({ phase: 'Отдых', name: 'Далее: ' + names[(j + 1) % names.length], sec: lv[1] });
      });
      return { list: names.length ? out : [], count: names.length, rounds: r };
    };
    var beep = function () {
      if (!el('sound').checked || !audio) return;
      var o = audio.createOscillator(), g = audio.createGain();
      o.connect(g); g.connect(audio.destination); o.frequency.value = 880; g.gain.value = 0.2;
      o.start(); o.stop(audio.currentTime + 0.2);
    };
    var show = function () {
      var s = steps[at];
      if (!s) return;
      el('phase').textContent = s.phase;
      el('name').textContent = s.name;
      el('time').textContent = mmss(left);
    };
    var label = function (t) { el('start').textContent = t; };
    var stop = function () { clearInterval(timer); timer = null; };
    var reset = function () {
      stop(); paused = false;
      var p = plan(); steps = p.list; at = 0;
      var total = steps.reduce(function (a, s) { return a + s.sec; }, 0) - (steps.length ? 5 : 0);
      el('total').textContent = p.count ? p.count + ' упр., ' + (p.rounds === 1 ? '1 круг' : p.rounds + ' кр.') + ', ' + mmss(total) + ' мин' : 'Выберите хотя бы одно упражнение';
      el('phase').textContent = 'Готовы?';
      el('time').textContent = mmss(steps.length > 1 ? steps[1].sec : 0);
      el('name').textContent = p.count ? steps[0].name : '';
      label('Начать тренировку');
    };
    var advance = function () {
      at++;
      if (at >= steps.length) {
        stop(); beep();
        el('phase').textContent = 'Вы закончили!'; el('time').textContent = '0:00'; el('name').textContent = 'Отличная работа';
        label('Начать тренировку'); at = 0;
        return;
      }
      left = steps[at].sec; beep(); show();
    };
    var run = function () {
      var end = Date.now() + left * 1000;
      timer = setInterval(function () {
        var now = Math.ceil((end - Date.now()) / 1000);
        if (now <= 0) { advance(); if (timer) { stop(); run(); } return; }
        if (now !== left) { left = now; show(); }
      }, 200);
      label('Пауза');
    };
    on('start', 'click', function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!audio && AC) audio = new AC();
      if (timer) { stop(); paused = true; label('Продолжить'); return; }
      if (!paused) { reset(); if (!steps.length) return; left = steps[0].sec; show(); }
      paused = false;
      run();
    });
    on('skip', 'click', function () {
      if (!timer && !paused) return;
      var was = !!timer;
      stop(); advance();
      if (was && at) run();
      else if (!at) paused = false;
    });
    on('reset', 'click', reset);
    on('x', 'change', reset);
    on('rounds', 'input', reset);
    on('level', 'change', reset);
    reset();
  }
})();
