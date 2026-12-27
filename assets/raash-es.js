// raash – דף "רעש לבן לשינה" (/nefesh/raash-lavan/). הרעש נוצר בדפדפן (Web Audio), בלי קובצי שמע ובלי רשת.
// שום צליל לא מתחיל בלי לחיצה. למדידה נשלח רק שם הפעולה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('rl-tool');
  if (!box) return;
  var go = $('rl-go'), say = $('rl-say'), left = $('rl-left'), vol = $('rl-vol'), dark = $('rl-dark'), night = $('rl-night');
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  function used(a) { if (window.nefeshUsed) window.nefeshUsed(a); }

  var NAMES = { white: 'Ruido blanco', pink: 'Ruido rosa', brown: 'Ruido marrón' };
  var KEY = 'raash:prefs';
  var prefs = { type: 'white', vol: 40, mins: 30 };
  try {
    var s = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (NAMES[s.type]) prefs.type = s.type;
    if (s.vol >= 0 && s.vol <= 100) prefs.vol = +s.vol;
    if ([0, 15, 30, 60, 120].indexOf(s.mins) > -1) prefs.mins = s.mins;
  } catch (e) {}
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, src = null, fade = null, level = null, buffers = {}, endAt = 0, tick = 0, lock = null;

  // לולאה של 20 שניות. הסוף נמזג לתוך ההתחלה, כדי שלא יישמע "קליק" בכל סיבוב.
  function make(type) {
    var rate = ctx.sampleRate, n = rate * 20, x = Math.floor(rate / 2), raw = new Float32Array(n + x);
    var i, w, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, br = 0;
    for (i = 0; i < raw.length; i++) {
      w = Math.random() * 2 - 1;
      if (type === 'pink') {
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        raw[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
        b6 = w * 0.115926;
      } else if (type === 'brown') {
        br = (br + 0.02 * w) / 1.02;
        raw[i] = br;
      } else raw[i] = w;
    }
    var out = raw.subarray(0, n), mean = 0, sq = 0;
    for (i = 0; i < x; i++) {
      var t = i / x * Math.PI / 2;
      out[i] = raw[i] * Math.sin(t) + raw[n + i] * Math.cos(t);
    }
    for (i = 0; i < n; i++) mean += out[i];
    mean /= n;
    for (i = 0; i < n; i++) sq += (out[i] - mean) * (out[i] - mean);
    var k = 0.2 / Math.sqrt(sq / n);   // אותה עוצמה ממוצעת לשלושת הסוגים
    var buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0);
    for (i = 0; i < n; i++) d[i] = Math.max(-1, Math.min(1, (out[i] - mean) * k));
    return buf;
  }
  function gainFor(v) { return Math.pow(v / 100, 2) * 1.2; }
  function source() {
    var old = src;
    buffers[prefs.type] = buffers[prefs.type] || make(prefs.type);
    src = ctx.createBufferSource();
    src.buffer = buffers[prefs.type];
    src.loop = true;
    src.connect(fade);
    src.start();
    if (old) { try { old.stop(); } catch (e) {} old.disconnect(); }
  }
  // עמעום: עלייה רכה בהתחלה, וירידה הדרגתית בדקה האחרונה של הטיימר (על שעון השמע עצמו)
  function schedule(rise) {
    var g = fade.gain, now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(rise ? 0 : g.value, now);
    g.linearRampToValueAtTime(1, now + rise + 0.05);
    if (!endAt) return;
    var rest = Math.max(1, (endAt - Date.now()) / 1000), down = Math.min(60, rest / 2);
    g.setValueAtTime(1, now + Math.max(rise + 0.1, rest - down));
    g.linearRampToValueAtTime(0, now + Math.max(rise + 0.2, rest));
  }
  function clock() {
    if (!ctx) return;
    if (!endAt) { left.textContent = 'Sin temporizador: el sonido suena hasta que usted toque «Detener».'; return; }
    var sec = Math.ceil((endAt - Date.now()) / 1000);
    if (sec <= 0) { used('timer_done'); return stop('Se acabó el temporizador. Buenas noches.'); }
    var m = Math.floor(sec / 60), r = sec % 60;
    left.textContent = 'Se detiene en ' + m + ':' + (r < 10 ? '0' : '') + r;
  }
  // המסך נשאר דולק רק במצב "מסך כהה", שנבחר בלחיצה
  function awake(on) {
    if (lock) { lock.release().catch(function () {}); lock = null; }
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) {
      if (night.hidden) l.release().catch(function () {}); else lock = l;
    }).catch(function () {});
  }
  function lights(off) {
    if (night.hidden === !off) return;
    night.hidden = !off;
    awake(off);
    if (off) night.focus(); else if (!dark.hidden) dark.focus({ preventScroll: true });
  }
  function start() {
    if (!AC) { say.textContent = 'Este navegador no puede crear sonido. Pruebe con un navegador actualizado.'; return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ctx = new AC();
    buffers = {};
    level = ctx.createGain();
    level.gain.value = gainFor(prefs.vol);
    level.connect(ctx.destination);
    fade = ctx.createGain();
    fade.gain.value = 0;
    fade.connect(level);
    source();
    if (ctx.state !== 'running') ctx.resume();
    endAt = prefs.mins ? Date.now() + prefs.mins * 60000 : 0;
    schedule(1.5);
    tick = setInterval(clock, 1000);
    clock();
    go.textContent = '⏸ Detener';
    dark.hidden = false;
    say.textContent = 'Sonando: ' + NAMES[prefs.type];
    used('play');
  }
  function stop(msg) {
    if (!ctx) return;
    var c = ctx, g = fade.gain, now = c.currentTime;
    ctx = null; src = null;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + 0.25);
    setTimeout(function () { c.close().catch(function () {}); }, 350);
    clearInterval(tick);
    lights(false);
    dark.hidden = true;
    left.textContent = '';
    go.textContent = '▶ Activar el ruido';
    say.textContent = msg || 'Detenido.';
  }
  function paint() {
    all('[data-type]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-type') === prefs.type)); });
    all('[data-mins]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-mins') === prefs.mins)); });
    vol.value = prefs.vol;
    $('rl-vol-n').textContent = prefs.vol + '%';
  }
  function setType(t) {
    prefs.type = t; keep(); paint();
    if (ctx) { source(); say.textContent = 'Sonando: ' + NAMES[t]; }
    used('type_' + t);
  }

  go.addEventListener('click', function () {
    if (ctx) { used('stop'); return stop(); }
    start();
  });
  vol.addEventListener('input', function () {
    prefs.vol = +vol.value; keep(); paint();
    if (ctx) level.gain.setTargetAtTime(gainFor(prefs.vol), ctx.currentTime, 0.05);
  });
  dark.addEventListener('click', function () { lights(true); used('dark'); });
  night.addEventListener('click', function () { lights(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lights(false); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-type], [data-mins], [data-try], [data-line], [data-save]');
    if (!b) return;
    if (b.hasAttribute('data-line')) return used('call_line');
    if (b.hasAttribute('data-save')) return used('to_tik');
    if (b.hasAttribute('data-type')) return setType(b.getAttribute('data-type'));
    if (b.hasAttribute('data-mins')) {
      prefs.mins = +b.getAttribute('data-mins'); keep(); paint();
      if (ctx) { endAt = prefs.mins ? Date.now() + prefs.mins * 60000 : 0; schedule(0); clock(); }
      return used('timer_set');
    }
    setType(b.getAttribute('data-try'));
    if (!ctx) start();
    box.scrollIntoView({ block: 'start' });
    go.focus({ preventScroll: true });
  });
  // חזרה לדף אחרי נעילת מסך: אם הדפדפן עצר את השמע, מנסים להמשיך, ואם הטיימר עבר, מכבים
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !ctx) return;
    clock();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(function () {});
    if (!night.hidden) awake(true);
  });
  window.addEventListener('pagehide', function () { stop(); });

  paint();
})();
