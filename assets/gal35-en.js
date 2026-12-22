// גל 35: פסנתר, מקלדות (עברית, רוסית, ערבית), היפוך טקסט ושעון חול. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g35]');
  if (!box) return;
  var kind = box.getAttribute('data-g35');
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function copy(text, btn) {
    var ok = function () { var old = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = old; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () {});
    used('copy');
  }
  function download(name, text) {
    var a = el('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/plain;charset=utf-8' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); used('download');
  }
  var audio;
  function ctx() {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!audio && C) audio = new C();
    if (audio && audio.state === 'suspended') audio.resume();
    return audio;
  }

  /* ---------- מקלדות ---------- */
  var CODES = [
    ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
    ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'],
    ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Backslash'],
    ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash']];
  function rows() { return [].slice.call(arguments).map(function (r) { return r.split(' '); }); }
  var LAT = rows('` 1 2 3 4 5 6 7 8 9 0 - =', 'q w e r t y u i o p [ ]', "a s d f g h j k l ; ' \\", 'z x c v b n m , . /');
  var HEB = rows('; 1 2 3 4 5 6 7 8 9 0 - =', "/ ' ק ר א ט ו ן ם פ ] [", 'ש ד ג כ ע י ח ל ך ף , \\', 'ז ס ב ה נ מ צ ת ץ .');
  var LAYOUTS = {
    he: {
      std: [HEB, rows('~ ! @ # $ % ^ & * ) ( _ +', 'Q W E R T Y U I O P } {', 'A S D F G H J K L : " |', 'Z X C V B N M > < ?')]
    },
    ru: {
      std: [rows('ё 1 2 3 4 5 6 7 8 9 0 - =', 'й ц у к е н г ш щ з х ъ', 'ф ы в а п р о л д ж э \\', 'я ч с м и т ь б ю .'),
        rows('Ё ! " № ; % : ? * ( ) _ +', 'Й Ц У К Е Н Г Ш Щ З Х Ъ', 'Ф Ы В А П Р О Л Д Ж Э /', 'Я Ч С М И Т Ь Б Ю ,')],
      alt: [rows('ё 1 2 3 4 5 6 7 8 9 0 - ъ', 'я щ е р т ы у и о п ш э', 'а с д ф г х й к л ч ю ж', 'з ь ц в б н м , . /'),
        rows('Ё ! @ # $ % ^ & * ( ) _ Ъ', 'Я Щ Е Р Т Ы У И О П Ш Э', 'А С Д Ф Г Х Й К Л Ч Ю Ж', 'З Ь Ц В Б Н М < > ?')]
    },
    ar: {
      std: [rows('ذ 1 2 3 4 5 6 7 8 9 0 - =', 'ض ص ث ق ف غ ع ه خ ح ج د', 'ش س ي ب ل ا ت ن م ك ط \\', 'ئ ء ؤ ر لا ى ة و ز ظ'),
        rows('ّ ! @ # $ % ^ & * ) ( _ +', 'َ ً ُ ٌ لإ إ ‘ ÷ × ؛ < >', 'ِ ٍ ] [ لأ أ ـ ، / : " |', '~ ْ } { لآ آ ’ , . ؟')],
      // לפי תעתיק: מקש של אות עברית מקליד את האות הערבית המקבילה בצליל
      alt: [rows('; 1 2 3 4 5 6 7 8 9 0 - =', "/ ' ق ر ا ط و ن م ف ] [", 'ش د ج ك ع ي ح ل ك ف ، \\', 'ز س ب ه ن م ص ت ص .'),
        rows('~ ! @ # $ % ^ & * ) ( _ +', 'َ ُ ِ ّ أ ظ ؤ إ آ لا } {', 'ّ ذ ً ٌ غ ى خ ٍ ْ ة ؟ |', 'ـ ء لأ ة ئ لإ ض ث ٍ ؟')]
    }
  };
  if (kind === 'keys') {
    var lang = box.getAttribute('data-lang'), mode = 'std', shift = false;
    var area = $('[data-text]'), pad = $('[data-pad]'), sample = area.value, untouched = true, phys = $('[data-phys]');
    var count = function () { var t = area.value.trim(); $('[data-count]').textContent = (t ? t.split(/\s+/).length : 0) + ' words · ' + area.value.length + ' characters'; };
    var insert = function (ch) {
      if (untouched) { area.value = ''; untouched = false; }
      var s = area.selectionStart, e = area.selectionEnd;
      area.value = area.value.slice(0, s) + ch + area.value.slice(e);
      area.selectionStart = area.selectionEnd = s + ch.length;
      count(); used('type');
    };
    var back = function () {
      untouched = false;
      var s = area.selectionStart, e = area.selectionEnd;
      if (s === e && s > 0) s--;
      area.value = area.value.slice(0, s) + area.value.slice(e);
      area.selectionStart = area.selectionEnd = s; count();
    };
    var layer = function () { var l = LAYOUTS[lang][mode]; return l[shift ? 1 : 0]; };
    var key = function (label, cls, fn, aria) {
      var b = el('button', 'g35-key' + (cls ? ' ' + cls : ''), label); b.type = 'button';
      if (aria) b.setAttribute('aria-label', aria);
      b.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
      b.addEventListener('click', fn); return b;
    };
    var draw = function () {
      var L = layer(); pad.textContent = '';
      L.forEach(function (row, r) {
        var line = el('div', 'g35-row');
        row.forEach(function (ch, i) {
          var mark = /^[\u0591-\u05c7\u064b-\u0652]$/.test(ch);
          var b = key(mark ? '◌' + ch : ch, '', function () { insert(ch); if (shift) { shift = false; draw(); } });
          b.setAttribute('data-code', CODES[r][i] || '');
          line.appendChild(b);
        });
        if (r === 3) line.appendChild(key('⌫', 'g35-wide', back, 'Delete'));
        pad.appendChild(line);
      });
      var last = el('div', 'g35-row');
      var sh = key('⇧ Shift', 'g35-wide' + (shift ? ' on' : ''), function () { shift = !shift; draw(); });
      sh.setAttribute('aria-pressed', shift ? 'true' : 'false');
      last.appendChild(sh);
      last.appendChild(key('Space', 'g35-space', function () { insert(' '); }));
      last.appendChild(key('⏎ Line', 'g35-wide', function () { insert('\n'); }));
      pad.appendChild(last);
    };
    $$('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode'); shift = false; draw(); used('mode_' + mode);
        $$('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    $$('[data-ins]').forEach(function (b) { b.addEventListener('click', function () { insert(b.getAttribute('data-ins')); }); });
    document.addEventListener('keydown', function (ev) {
      if (!phys.checked || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target;
      if (t !== area && t !== document.body && !pad.contains(t)) return;
      var r, i = -1;
      for (r = 0; r < 4; r++) { i = CODES[r].indexOf(ev.code); if (i > -1) break; }
      if (i < 0) return;
      var L = LAYOUTS[lang][mode][ev.shiftKey || shift ? 1 : 0], ch = L[r][i];
      if (ch == null) return;
      ev.preventDefault(); insert(ch);
      var hit = pad.querySelector('[data-code="' + ev.code + '"]');
      if (hit) { hit.classList.add('on'); setTimeout(function () { hit.classList.remove('on'); }, 120); }
    });
    area.addEventListener('input', function () { untouched = false; count(); });
    $('[data-copy]').addEventListener('click', function () { copy(area.value, this); });
    $('[data-clear]').addEventListener('click', function () { area.value = ''; untouched = false; count(); });
    $('[data-save]').addEventListener('click', function () { download('text.txt', area.value); });
    var tr = $('[data-translate]');
    if (tr) tr.addEventListener('click', function () {
      used('translate');
      window.open('https://translate.google.com/?sl=' + lang + '&tl=iw&op=translate&text=' + encodeURIComponent(area.value), '_blank', 'noopener');
    });
    var say = $('[data-say]');
    if (say) say.addEventListener('click', function () {
      used('speak');
      var msg = $('[data-msg]');
      if (!window.speechSynthesis) { msg.textContent = 'This browser does not support read-aloud.'; return; }
      var code = say.getAttribute('data-say'), u = new SpeechSynthesisUtterance(area.value);
      u.lang = code;
      var v = speechSynthesis.getVoices().filter(function (x) { return x.lang.slice(0, 2) === code.slice(0, 2); })[0];
      if (v) u.voice = v; else if (speechSynthesis.getVoices().length) msg.textContent = 'Your device has no voice for this language, so you may not hear anything.';
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    });
    var fix = $('[data-fix]');
    if (fix) fix.addEventListener('click', function () {
      // טקסט שהוקלד בפריסה הלא נכונה: אם יש יותר אותיות לועזיות ממירים לעברית, אחרת לאנגלית
      var t = area.value, toHe = (t.match(/[a-z]/gi) || []).length >= (t.match(/[\u05d0-\u05ea]/g) || []).length;
      var from = toHe ? LAT : HEB, to = toHe ? HEB : LAT, map = {};
      from.forEach(function (row, r) { row.forEach(function (c, i) { if (r > 0 || i === 0) map[c] = to[r][i]; }); });
      area.value = t.split('').map(function (c) { var k = toHe ? c.toLowerCase() : c; return map.hasOwnProperty(k) ? map[k] : c; }).join('');
      untouched = false; count(); used('fix_layout');
    });
    draw(); count();
    area.addEventListener('focus', function () { if (untouched && area.value === sample) area.select(); });
  }

  /* ---------- היפוך טקסט ---------- */
  if (kind === 'flip') {
    var src = $('[data-text]'), out = $('[data-out]'), fmode = 'chars';
    var seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('he', { granularity: 'grapheme' }) : null;
    var chars = function (s) { return seg ? Array.from(seg.segment(s), function (x) { return x.segment; }) : Array.from(s); };
    var SWAP = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<' };
    var rev = function (s) { return chars(s).reverse().map(function (c) { return SWAP[c] || c; }).join(''); };
    var F = {
      chars: function (t) { return t.split('\n').map(rev).join('\n'); },
      upside: function (t) { var f = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890.,?!\'"_&;()[]{}<>', g = 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ᗺƆᗡƎℲ⅁HIſʞ˥WNOԀῸᴚS⊥∩ΛMX⅄ZƖᄅƐㄣϛ9ㄥ860˙\'¿¡,„‾⅋؛)(][}{><'; return t.split('\n').reverse().map(function (l) { return chars(l).reverse().map(function (c) { var i = f.indexOf(c); return i < 0 ? c : g.charAt(i); }).join(''); }).join('\n'); },
      words: function (t) { return t.split('\n').map(function (l) { return l.split(' ').reverse().join(' '); }).join('\n'); },
      each: function (t) { return t.split(/(\s+)/).map(function (w) { return /\s/.test(w) ? w : rev(w); }).join(''); },
      lines: function (t) { return t.split('\n').reverse().join('\n'); },
      // עברית הפוכה: הופכים את השורה ומחזירים מספרים ומילים באנגלית לסדר הנכון
      visual: function (t) {
        return t.split('\n').map(function (l) { return rev(l).replace(/[A-Za-z0-9](?:[A-Za-z0-9 .,:\/%@_\-]*[A-Za-z0-9%])?/g, rev); }).join('\n');
      }
    };
    var run = function () {
      var mirror = fmode === 'mirror';
      out.textContent = mirror ? src.value : F[fmode](src.value);
      out.classList.toggle('g35-mirror', mirror); out.dir = 'auto';
      $('[data-copy]').hidden = mirror;
      $('[data-png]').hidden = !mirror;
    };
    $$('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        fmode = b.getAttribute('data-mode'); run(); used('mode_' + fmode);
        $$('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    src.addEventListener('input', function () { run(); used('type'); });
    $('[data-copy]').addEventListener('click', function () { copy(out.textContent, this); });
    $('[data-png]').addEventListener('click', function () {
      var lines = src.value.split('\n'), c = document.createElement('canvas'), x = c.getContext('2d'), font = 'bold 48px Arial, sans-serif';
      x.font = font;
      var w = Math.ceil(Math.max.apply(null, lines.map(function (l) { return x.measureText(l).width; }).concat([200]))) + 80;
      c.width = w; c.height = lines.length * 68 + 60;
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.translate(w, 0); x.scale(-1, 1);
      x.font = font; x.fillStyle = '#0b1330'; x.direction = /[\u0590-\u05FF]/.test(src.value) ? 'rtl' : 'ltr'; x.textAlign = 'right';
      lines.forEach(function (l, i) { x.fillText(l, w - 40, 80 + i * 68); });
      var a = el('a'); a.href = c.toDataURL('image/png'); a.download = 'ktav-rei.png'; document.body.appendChild(a); a.click(); a.remove(); used('png');
    });
    run();
  }

  /* ---------- שעון חול ---------- */
  if (kind === 'sand') {
    var total = 180, left = 180, running = false, endAt = 0, raf = 0, timer = 0;
    var top = $('[data-top]'), bot = $('[data-bot]'), stream = $('[data-stream]'), num = $('[data-time]'), go = $('[data-go]'), glass = $('[data-glass]'), msg = $('[data-msg]');
    var pageTitle = document.title;
    var fmt = function (s) { s = Math.ceil(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (ss < 10 ? '0' : '') + ss; };
    var paint = function () {
      var p = total ? left / total : 0; // חלק החול שעוד למעלה
      // שטח משולש ביחס לריבוע הגובה: החלק העליון מתרוקן כלפי הצוואר, התחתון נערם
      var th = 86 * Math.sqrt(p), bh = 86 * (1 - Math.sqrt(p));
      top.setAttribute('y', (104 - th).toFixed(2)); top.setAttribute('height', th.toFixed(2));
      bot.setAttribute('y', (196 - bh).toFixed(2)); bot.setAttribute('height', bh.toFixed(2));
      stream.style.display = running && left > 0 ? '' : 'none';
      num.textContent = fmt(left);
    };
    var beep = function () {
      var c = ctx(); if (!c) return;
      [0, 0.35, 0.7].forEach(function (d) {
        var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + d;
        o.frequency.value = 880; o.connect(g); g.connect(c.destination);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.start(t); o.stop(t + 0.3);
      });
    };
    var stop = function () { running = false; clearInterval(timer); cancelAnimationFrame(raf); go.textContent = left > 0 && left < total ? 'Resume' : 'Start'; document.title = pageTitle; };
    var tick = function () {
      left = Math.max(0, (endAt - Date.now()) / 1000);
      paint(); document.title = fmt(left) + ' · Hourglass';
      if (left <= 0) { stop(); paint(); msg.textContent = 'Time\'s up!'; glass.classList.add('g35-done'); if ($('[data-sound]').checked) beep(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
    };
    var set = function (sec) {
      stop(); total = left = sec; msg.textContent = ''; glass.classList.remove('g35-done'); go.textContent = 'Start'; paint();
      $$('[data-sec]').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-sec') === sec ? 'true' : 'false'); });
    };
    go.addEventListener('click', function () {
      if (running) { tick(); stop(); paint(); return; }
      if (left <= 0) set(total);
      ctx(); running = true; endAt = Date.now() + left * 1000; go.textContent = 'Pause';
      timer = setInterval(tick, 200); tick(); used('start');
    });
    $('[data-reset]').addEventListener('click', function () { set(total); });
    $('[data-flip]').addEventListener('click', function () {
      var was = running, newLeft = total - left;
      stop(); left = newLeft > 0 ? newLeft : total; msg.textContent = ''; glass.classList.remove('g35-done');
      glass.classList.add('g35-turn'); setTimeout(function () { glass.classList.remove('g35-turn'); }, 500);
      paint(); used('flip'); if (was || newLeft > 0) go.click();
    });
    $$('[data-sec]').forEach(function (b) { b.addEventListener('click', function () { set(+b.getAttribute('data-sec')); used('preset'); }); });
    $('[data-min]').addEventListener('change', function () { var v = Math.round(+this.value * 60); if (v >= 5 && v <= 36000) set(v); });
    $('[data-full]').addEventListener('click', function () {
      var s = $('[data-stage]');
      if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen(); used('full');
    });
    $('[data-hide]').addEventListener('change', function () { num.style.visibility = this.checked ? 'hidden' : ''; });
    set(180);
  }

  /* ---------- פסנתר ---------- */
  if (kind === 'piano') {
    var NAMES = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
    var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    var parseN = function (n) { var m = /^([A-G])(#?)(\d)$/.exec(n); return { l: m[1], sharp: !!m[2], o: +m[3] }; };
    var freq = function (n) { var p = parseN(n); return 440 * Math.pow(2, ((p.o - 4) * 12 + SEMI[p.l] + (p.sharp ? 1 : 0) - 9) / 12); };
    var heb = function (n) { var p = parseN(n); return NAMES[p.l] + (p.sharp ? ' sharp' : ''); };
    var WHITE = ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'];
    var KEYS = { G3: 'KeyZ', A3: 'KeyX', B3: 'KeyC', C4: 'KeyA', D4: 'KeyS', E4: 'KeyD', F4: 'KeyF', G4: 'KeyG', A4: 'KeyH', B4: 'KeyJ', C5: 'KeyK', D5: 'KeyL', E5: 'Semicolon', F5: 'Quote', G5: 'Backslash',
      'G#3': 'Digit1', 'A#3': 'Digit2', 'C#4': 'KeyW', 'D#4': 'KeyE', 'F#4': 'KeyT', 'G#4': 'KeyY', 'A#4': 'KeyU', 'C#5': 'KeyO', 'D#5': 'KeyP', 'F#5': 'BracketRight' };
    var cap = function (code) { return { Semicolon: ';', Quote: "'", Backslash: '\\', BracketRight: ']' }[code] || code.replace(/^(Key|Digit)/, ''); };
    var play = function (n, dur) {
      var c = ctx(); if (!c) return;
      var t = c.currentTime, f = freq(n), g = c.createGain(), end = t + (dur || 1.4);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, end);
      g.connect(c.destination);
      [[1, 'triangle', 1], [2, 'sine', 0.28], [3, 'sine', 0.1]].forEach(function (h) {
        var o = c.createOscillator(), a = c.createGain(); o.type = h[1]; o.frequency.value = f * h[0]; a.gain.value = h[2];
        o.connect(a); a.connect(g); o.start(t); o.stop(end + 0.05);
      });
    };
    var kb = $('[data-keys]'), byNote = {}, noteNow = $('[data-now]');
    var mk = function (n, black) {
      var b = el('button', black ? 'g35-bk' : 'g35-wk'); b.type = 'button'; b.setAttribute('data-n', n);
      b.setAttribute('aria-label', heb(n) + ' ' + parseN(n).o);
      b.appendChild(el('span', 'g35-nm', heb(n).replace(' sharp', '♯')));
      if (KEYS[n]) b.appendChild(el('small', null, cap(KEYS[n])));
      byNote[n] = b; return b;
    };
    WHITE.forEach(function (n) {
      var w = el('div', 'g35-slot'); w.appendChild(mk(n, false));
      var p = parseN(n);
      if ('CDFGA'.indexOf(p.l) > -1 && n !== 'G5') w.appendChild(mk(p.l + '#' + p.o, true));
      kb.appendChild(w);
    });
    var showNames = $('[data-names]');
    showNames.addEventListener('change', function () { kb.classList.toggle('g35-nonames', !this.checked); });
    var press = function (n, user) {
      var b = byNote[n]; if (!b) return;
      play(n); b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 180);
      noteNow.textContent = heb(n) + ' (' + n + ')';
      if (user) { used('play'); learn(n); }
    };
    var down = {};
    kb.addEventListener('pointerdown', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      ev.preventDefault(); down[ev.pointerId] = b;
      if (b.releasePointerCapture && b.hasPointerCapture && b.hasPointerCapture(ev.pointerId)) b.releasePointerCapture(ev.pointerId);
      press(b.getAttribute('data-n'), true);
    });
    kb.addEventListener('pointerover', function (ev) {  // גלישה עם עכבר לחוץ
      var b = ev.target.closest('button');
      if (b && ev.pointerType === 'mouse' && down[ev.pointerId] && down[ev.pointerId] !== b) { down[ev.pointerId] = b; press(b.getAttribute('data-n'), true); }
    });
    ['pointerup', 'pointercancel'].forEach(function (e) { window.addEventListener(e, function (ev) { delete down[ev.pointerId]; }); });
    kb.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b && ev.detail === 0) press(b.getAttribute('data-n'), true); }); // Enter/רווח
    var byCode = {};
    Object.keys(KEYS).forEach(function (n) { byCode[KEYS[n]] = n; });
    document.addEventListener('keydown', function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName) && ev.target.type !== 'checkbox') return;
      var n = byCode[ev.code]; if (!n) return;
      ev.preventDefault(); press(n, true);
    });

    var SONGS = {
      yonatan: 'G4 E4 E4:2 F4 D4 D4:2 C4 D4 E4 F4 G4 G4 G4:2 G4 E4 E4:2 F4 D4 D4:2 C4 E4 G4 G4 C4:4 D4 D4 D4 D4 D4 E4 F4:2 E4 E4 E4 E4 E4 F4 G4:2 G4 E4 E4:2 F4 D4 D4:2 C4 E4 G4 G4 C4:4',
      kochav: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
      simcha: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2',
      achinu: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2',
      huledet: 'G4:0.75 G4:0.25 A4 G4 C5 B4:2 G4:0.75 G4:0.25 A4 G4 D5 C5:2 G4:0.75 G4:0.25 G5 E5 C5 B4 A4:2 F5:0.75 F5:0.25 E5 C5 D5 C5:2',
      tikva: 'D4:0.5 E4:0.5 F4:0.5 G4:0.5 A4 A4:2 A#4 A4 A#4 D5 A4:2 G4 G4:0.5 G4:0.5 F4 F4:2 E4:0.5 D4:0.5 E4:0.5 F4:0.5 D4:2',
      maoz: 'G4 C4 G4 C5 B4 A4 G4:2 A4 B4 C5 F4 E4 D4 C4:2 G4 C4 G4 C5 B4 A4 G4:2 A4 B4 C5 F4 E4 D4 C4:2'
    };
    var song = [], pos = 0, auto = 0;
    var sel = $('[data-song]'), staff = $('[data-staff]'), status = $('[data-status]');
    var NS = 'http://www.w3.org/2000/svg';
    var sv = function (tag, attrs, txt) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (txt != null) e.textContent = txt; return e; };
    var drawStaff = function () {
      var per = 8, W = 360, H = 118, rowsN = Math.ceil(song.length / per);
      staff.textContent = '';
      var s = sv('svg', { viewBox: '0 0 ' + W + ' ' + rowsN * H, role: 'img', 'aria-label': 'Notes of the song: ' + song.map(function (x) { return heb(x.n); }).join(', '), direction: 'ltr' });
      for (var r = 0; r < rowsN; r++) {
        var base = r * H + 70;
        for (var l = 0; l < 5; l++) s.appendChild(sv('line', { x1: 4, x2: W - 4, y1: base - l * 10, y2: base - l * 10, stroke: '#64748b', 'stroke-width': 1 }));
        s.appendChild(sv('text', { x: 6, y: base - 2, 'font-size': 46, fill: '#0b1330' }, '𝄞'));
      }
      song.forEach(function (x, i) {
        var p = parseN(x.n), idx = p.o * 7 + 'CDEFGAB'.indexOf(p.l), row = Math.floor(i / per), b = row * H + 70;
        var cx = 52 + (i % per) * 39, cy = b - (idx - 30) * 5;
        var g = sv('g', { 'data-i': i, 'class': 'g35-note' });
        for (var y = b + 10; y <= cy; y += 10) g.appendChild(sv('line', { x1: cx - 10, x2: cx + 10, y1: y, y2: y, stroke: '#64748b' }));
        g.appendChild(sv('ellipse', { cx: cx, cy: cy, rx: 6, ry: 4.6, 'class': 'g35-head', fill: x.d >= 2 ? '#fff' : '#0b1330', stroke: '#0b1330', 'stroke-width': 1.6 }));
        if (x.d < 4) { var up = idx < 34; g.appendChild(sv('line', { x1: cx + (up ? 5.6 : -5.6), x2: cx + (up ? 5.6 : -5.6), y1: cy, y2: cy + (up ? -30 : 30), stroke: '#0b1330', 'stroke-width': 1.4 }));
          if (x.d <= 0.5) g.appendChild(sv('path', { d: 'M' + (cx + (up ? 5.6 : -5.6)) + ' ' + (cy + (up ? -30 : 30)) + 'q9 ' + (up ? 6 : -6) + ' 5 ' + (up ? 15 : -15), fill: 'none', stroke: '#0b1330', 'stroke-width': 1.6 })); }
        if (x.d === 1.5 || x.d === 0.75) g.appendChild(sv('circle', { cx: cx + 11, cy: cy - 2, r: 1.8, fill: '#0b1330' }));
        if (p.sharp) g.appendChild(sv('text', { x: cx - 16, y: cy + 5, 'font-size': 15, fill: '#0b1330' }, '♯'));
        g.appendChild(sv('text', { x: cx, y: row * H + 112, 'font-size': 12, 'text-anchor': 'middle', 'class': 'g35-lbl', direction: 'rtl' }, heb(x.n).replace(' sharp', '♯')));
        s.appendChild(g);
      });
      staff.appendChild(s);
    };
    var mark = function () {
      $$('.g35-note').forEach(function (g, i) { g.classList.toggle('cur', i === pos); g.classList.toggle('past', i < pos); });
      Object.keys(byNote).forEach(function (n) { byNote[n].classList.remove('next'); });
      var x = song[pos];
      if (x) {
        var k = byNote[x.n]; k.classList.add('next');
        var sc = $('[data-scroll]'), kr = k.getBoundingClientRect(), sr = sc.getBoundingClientRect();
        if (kr.left < sr.left || kr.right > sr.right) sc.scrollLeft += kr.left - sr.left - sr.width / 2;
        status.textContent = 'Note ' + (pos + 1) + ' of ' + song.length + ': ' + heb(x.n);
        var cur = staff.querySelector('.g35-note.cur');
        if (cur) { var cr = cur.getBoundingClientRect(), st = staff.getBoundingClientRect(); if (cr.bottom > st.bottom || cr.top < st.top) staff.scrollTop += cr.top - st.top - 60; }
      } else status.textContent = 'Well done! You finished the song.';
    };
    function learn(n) { if (!auto && song[pos] && song[pos].n === n) { pos++; used('learn'); mark(); } }
    var halt = function () { clearTimeout(auto); auto = 0; $('[data-listen]').textContent = 'Play me the song'; };
    var load = function () {
      halt();
      song = SONGS[sel.value].split(' ').map(function (t) { var a = t.split(':'); return { n: a[0], d: a[1] ? +a[1] : 1 }; });
      pos = 0; drawStaff(); mark();
    };
    sel.addEventListener('change', function () { load(); used('song'); });
    $('[data-restart]').addEventListener('click', function () { halt(); pos = 0; mark(); });
    $('[data-listen]').addEventListener('click', function () {
      if (auto) { halt(); return; }
      this.textContent = 'Stop'; pos = 0; used('listen');
      var step = function () {
        if (pos >= song.length) { halt(); pos = 0; mark(); return; }
        mark(); var x = song[pos]; press(x.n, false);
        auto = setTimeout(function () { pos++; step(); }, x.d * 420);
      };
      step();
    });
    $('[data-print]').addEventListener('click', function () { used('print'); window.print(); });
    load();
    var sc0 = $('[data-scroll]'); sc0.scrollLeft = byNote.C4.getBoundingClientRect().left - sc0.getBoundingClientRect().left - 4;
  }
})();
