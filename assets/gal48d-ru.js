/* גל 48, קבוצה d: גלגל הצבעים */
(function () {
  'use strict';

  var PAINT = [
    ['Жёлтый', '#ffe100'], ['Жёлто-оранжевый', '#ffb000'], ['Оранжевый', '#ff7f00'], ['Красно-оранжевый', '#ff4d0a'],
    ['Красный', '#e01b24'], ['Красно-фиолетовый', '#b4146e'], ['Фиолетовый', '#6a1b9a'], ['Сине-фиолетовый', '#3f32a8'],
    ['Синий', '#1c55c8'], ['Сине-зелёный', '#008c8c'], ['Зелёный', '#1e9e3e'], ['Жёлто-зелёный', '#9bcb1c']
  ];
  var SCREEN = [
    ['Красный', '#ff0000'], ['Оранжевый', '#ff8000'], ['Жёлтый', '#ffff00'], ['Лайм', '#80ff00'],
    ['Зелёный', '#00ff00'], ['Цвет морской волны', '#00ff80'], ['Циан', '#00ffff'], ['Голубой', '#0080ff'],
    ['Синий', '#0000ff'], ['Фиолетовый', '#8000ff'], ['Пурпурный', '#ff00ff'], ['Ярко-розовый', '#ff0080']
  ];
  var SCHEMES = {
    comp: ['Дополнительные цвета', [0, 6]],
    analog: ['Соседние цвета (аналоговые)', [0, -1, 1]],
    triad: ['Триада', [0, 4, 8]],
    split: ['Расщеплённая дополнительная схема', [0, 5, 7]],
    square: ['Квадрат', [0, 3, 6, 9]],
    mono: ['Один оттенок', [0]]
  };
  var MIX = {
    'Красный+Жёлтый': ['Оранжевый', '#ff7f00'], 'Жёлтый+Синий': ['Зелёный', '#1e9e3e'], 'Красный+Синий': ['Фиолетовый', '#6a1b9a'],
    'Красный+Белый': ['Розовый', '#f59ab5'], 'Жёлтый+Белый': ['Светло-жёлтый', '#fff3a6'], 'Синий+Белый': ['Голубой', '#8fc3f0'],
    'Красный+Чёрный': ['Бордовый', '#6e1018'], 'Жёлтый+Чёрный': ['Оливковый', '#6b6b1f'], 'Синий+Чёрный': ['Тёмно-синий', '#0f2a66'],
    'Белый+Чёрный': ['Серый', '#8c8c8c']
  };

  function mod(n) { return ((n % 12) + 12) % 12; }

  function hexToRgb(h) {
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(c) {
    return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('');
  }
  function rgbToHsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, h = 0, l = (max + min) / 2;
    var s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
    }
    return [h, s, l];
  }
  function hslToRgb(h, s, l) {
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
    var t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor((((h % 360) + 360) % 360) / 60)];
    return [(t[0] + m) * 255, (t[1] + m) * 255, (t[2] + m) * 255];
  }
  function rotate(hex, deg) {
    var v = rgbToHsl(hexToRgb(hex));
    return rgbToHex(hslToRgb(v[0] + deg, v[1], v[2]));
  }
  function lighten(hex, amount) {
    var c = hexToRgb(hex), target = amount > 0 ? 255 : 0, k = Math.abs(amount);
    return rgbToHex(c.map(function (v) { return v + (target - v) * k; }));
  }
  /* יחס ניגודיות לפי WCAG */
  function lum(hex) {
    var c = hexToRgb(hex).map(function (v) {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function textOn(hex) { return contrast(hex, '#000000') >= contrast(hex, '#ffffff') ? '#000000' : '#ffffff'; }

  /* רשימת [שם, קוד] לפי מצב, צבע נבחר ושילוב. custom = צבע חופשי (במצב מסך) */
  function palette(mode, index, scheme, custom) {
    var wheel = mode === 'screen' ? SCREEN : PAINT;
    var base = custom ? ['Ваш цвет', custom] : wheel[index];
    if (scheme === 'mono') {
      return [[base[0] + ' (тёмный)', lighten(base[1], -0.4)], base, [base[0] + ' (светлый)', lighten(base[1], 0.5)], [base[0] + ' (очень светлый)', lighten(base[1], 0.8)]];
    }
    return SCHEMES[scheme][1].map(function (step) {
      if (step === 0) return base;
      if (custom) return ['Поворот ' + mod(step) * 30 + '°', rotate(custom, step * 30)];
      return wheel[mod(index + step)];
    });
  }
  function mix(a, b) {
    if (a === b) return [a, null];
    return MIX[a + '+' + b] || MIX[b + '+' + a] || null;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PAINT: PAINT, SCREEN: SCREEN, palette: palette, mix: mix, contrast: contrast, rotate: rotate, textOn: textOn };
  }
  if (typeof document === 'undefined') return;

  var root = document.querySelector('[data-g48="galgal-tzvaim"]');
  if (!root) return;
  function $(n) { return root.querySelector('[data-g48-' + n + ']'); }
  function $$(n) { return Array.prototype.slice.call(root.querySelectorAll('[data-g48-' + n + ']')); }
  var NS = 'http://www.w3.org/2000/svg';
  var st = { mode: 'paint', index: 8, scheme: 'comp', custom: null };

  function point(angle, r) {
    var a = (angle - 90) * Math.PI / 180;
    return (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2);
  }
  function drawWheel() {
    var svg = $('wheel'), wheel = st.mode === 'screen' ? SCREEN : PAINT;
    var focused = document.activeElement && document.activeElement.parentNode === svg ? document.activeElement.getAttribute('data-i') : null;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var marked = st.custom || st.scheme === 'mono' ? (st.custom ? [] : [st.index]) : SCHEMES[st.scheme][1].map(function (s) { return mod(st.index + s); });
    wheel.forEach(function (c, i) {
      var path = document.createElementNS(NS, 'path'), from = i * 30 - 15, to = i * 30 + 15, on = marked.indexOf(i) > -1;
      var out = on ? 140 : 128;
      path.setAttribute('d', 'M' + point(from, out) + 'A' + out + ' ' + out + ' 0 0 1 ' + point(to, out) + 'L' + point(to, 62) + 'A62 62 0 0 0 ' + point(from, 62) + 'Z');
      path.setAttribute('fill', c[1]);
      path.setAttribute('stroke', on ? '#0b1330' : '#ffffff');
      path.setAttribute('stroke-width', on ? '5' : '2');
      path.setAttribute('role', 'button');
      path.setAttribute('tabindex', '0');
      path.setAttribute('aria-label', c[0]);
      path.setAttribute('aria-pressed', i === st.index && !st.custom ? 'true' : 'false');
      path.setAttribute('data-i', i);
      path.style.cursor = 'pointer';
      svg.appendChild(path);
    });
    var label = document.createElementNS(NS, 'text');
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('y', '6');
    label.setAttribute('font-size', '18');
    label.setAttribute('font-weight', '800');
    label.setAttribute('fill', '#0b1330');
    label.textContent = st.custom ? 'Ваш цвет' : wheel[st.index][0];
    svg.appendChild(label);
    if (focused !== null) svg.querySelector('[data-i="' + focused + '"]').focus();
  }

  var current = [];
  function render() {
    current = palette(st.mode, st.index, st.scheme, st.custom);
    drawWheel();
    var box = $('swatches');
    box.textContent = '';
    current.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'g48-sw';
      b.style.background = c[1];
      b.style.color = textOn(c[1]);
      b.setAttribute('data-g48-hex', c[1]);
      var name = document.createElement('b'), code = document.createElement('span');
      name.textContent = c[0];
      code.textContent = c[1].toUpperCase();
      code.className = 'g48-ltr';
      name.style.color = code.style.color = 'inherit';
      b.appendChild(name);
      b.appendChild(code);
      box.appendChild(b);
    });
    var second = current[1][1], first = current[st.scheme === 'mono' ? 3 : 0][1];
    if (st.scheme === 'mono') second = current[0][1];
    var sample = $('sample');
    sample.style.background = first;
    sample.style.color = second;
    var ratio = contrast(first, second);
    $('ratio').textContent = 'Контраст между двумя цветами: ' + ratio.toFixed(1) + ' к 1. ' +
      (ratio >= 4.5 ? 'Достаточно для обычного текста.' : ratio >= 3 ? 'Достаточно только для крупных букв.' : 'Недостаточно для текста, пишите чёрным или белым.');
    $('title').textContent = SCHEMES[st.scheme][0];
    $$('scheme').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g48-scheme') === st.scheme); });
    $$('mode').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g48-mode') === st.mode); });
    $('custom-wrap').hidden = st.mode !== 'screen';
  }

  function summary() {
    return 'Цветовой круг, ' + SCHEMES[st.scheme][0] + ': ' + current.map(function (c) { return c[0] + ' ' + c[1].toUpperCase(); }).join(', ');
  }
  function say(t) { $('msg').textContent = t; }
  function copy(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { say('Скопировано: ' + text); }, function () { say('Не удалось скопировать. Выделите и скопируйте: ' + text); });
    } else say('Выделите и скопируйте: ' + text);
  }

  var quiz = { answer: '', right: 0, total: 0, done: false, last: -1 };
  function ask() {
    var i;
    do { i = Math.floor(Math.random() * 12); } while (i === quiz.last);
    quiz.last = i;
    quiz.done = false;
    quiz.answer = PAINT[mod(i + 6)][0];
    $('q').textContent = 'Какой цвет дополняет цвет «' + PAINT[i][0] + '» в круге художников?';
    var options = [quiz.answer];
    while (options.length < 4) {
      var o = PAINT[Math.floor(Math.random() * 12)][0];
      if (options.indexOf(o) < 0 && o !== PAINT[i][0]) options.push(o);
    }
    options.sort(function () { return Math.random() - 0.5; });
    var box = $('answers');
    box.textContent = '';
    options.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'g48-b';
      b.textContent = o;
      b.setAttribute('data-g48-answer', o);
      box.appendChild(b);
    });
  }
  function answer(value) {
    if (quiz.done) return;
    quiz.done = true;
    quiz.total++;
    var ok = value === quiz.answer;
    if (ok) quiz.right++;
    $('score').textContent = (ok ? 'Верно! ' : 'Не совсем, правильный ответ: ' + quiz.answer + '. ') + 'Правильных ответов: ' + quiz.right + ' из ' + quiz.total + '.';
  }

  function showMix() {
    var a = $('mix-a').value, b = $('mix-b').value, r = mix(a, b), out = $('mix-out');
    if (!r || !r[1]) {
      out.style.background = '#eef3ff';
      out.style.color = '#0b1330';
      out.textContent = 'Выберите два разных цвета';
      return;
    }
    out.style.background = r[1];
    out.style.setProperty('color', textOn(r[1]), 'important');
    out.textContent = a + ' + ' + b + ' = ' + r[0];
  }

  function pick(el) {
    st.index = Number(el.getAttribute('data-i'));
    st.custom = null;
    render();
  }
  $('wheel').addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-i')) pick(e.target);
  });
  $('wheel').addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.hasAttribute('data-i')) { e.preventDefault(); pick(e.target); }
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g48-mode')) { st.mode = b.getAttribute('data-g48-mode'); st.custom = null; render(); }
    else if (b.hasAttribute('data-g48-scheme')) { st.scheme = b.getAttribute('data-g48-scheme'); render(); }
    else if (b.hasAttribute('data-g48-hex')) copy(b.getAttribute('data-g48-hex').toUpperCase());
    else if (b.hasAttribute('data-g48-cp')) copy(summary());
    else if (b.hasAttribute('data-g48-sh')) {
      var url = location.origin + location.pathname, text = summary();
      if (navigator.share) navigator.share({ text: text, url: url }).catch(function () {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
    } else if (b.hasAttribute('data-g48-pr')) window.print();
    else if (b.hasAttribute('data-g48-answer')) answer(b.getAttribute('data-g48-answer'));
    else if (b.hasAttribute('data-g48-next')) ask();
  });
  $('custom').addEventListener('input', function () { st.custom = this.value; render(); });
  $('mix-a').addEventListener('change', showMix);
  $('mix-b').addEventListener('change', showMix);

  render();
  showMix();
  ask();
})();
