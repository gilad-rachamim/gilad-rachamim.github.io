// shena – מסך הלילה של /nefesh/shena/ ושל /nefesh/meditatzia-leshena/. הנוסחים והקריינות: tools/shena_audio.py.
// שום צליל לא מתחיל בלי לחיצה. למדידה נשלח רק שם הפעולה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('sh-tool'), D = window.SHENA;
  if (!box) return;
  var go = $('sh-go'), night = $('sh-night'), line = $('sh-line'), orb = $('sh-orb'), stageEl = $('sh-stage'), sr = $('sh-say');
  var all = function (sel, root) { return Array.prototype.slice.call((root || box).querySelectorAll(sel)); };
  function used(a) { if (window.nefeshUsed) window.nefeshUsed(a); }
  if (!D) { $('sh-info').textContent = 'L’outil ne s’est pas chargé complètement. Actualisez la page.'; return; }

  var KEY = 'shena:prefs', AUDIO = 'shena-audio';
  var METHODS = { all: 'Tout à la suite', breath: 'Respiration 4-7-8', body: 'Détente du corps', dimyon: 'Visualisation guidée', mix: 'Brouiller les pensées', count: 'Compter', read: 'Lecture apaisante' };
  var SOUNDS = { brown: 1, rain: 1, waves: 1, none: 1 };
  var prefs = { method: 'all', voice: false, sound: 'brown', mins: 30, image: 'yam', count: 'down' };
  try {
    var s = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (METHODS[s.method]) prefs.method = s.method;
    if (typeof s.voice === 'boolean') prefs.voice = s.voice;
    if (SOUNDS[s.sound]) prefs.sound = s.sound;
    if ([10, 20, 30, 45, 60].indexOf(s.mins) > -1) prefs.mins = s.mins;
    if (D.dimyon[s.image]) prefs.image = s.image;
    if (s.count === 'cat' || s.count === 'down') prefs.count = s.count;
  } catch (e) {}
  // דף שנועד לדרך אחת (מדיטציה) נפתח עליה, גם אם בחרו אחרת בדף הראשי
  var forced = box.getAttribute('data-method');
  if (METHODS[forced]) prefs.method = forced;
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  function paint() {
    all('[data-k]').forEach(function (b) {
      var k = b.getAttribute('data-k');
      b.setAttribute('aria-pressed', String(String(prefs[k]) === b.getAttribute('data-v')));
    });
    $('sh-image-row').hidden = !(prefs.method === 'dimyon' || prefs.method === 'all');
    $('sh-count-row').hidden = prefs.method !== 'count';
    $('sh-info').textContent = METHODS[prefs.method] + ', ' + (prefs.voice ? 'voix douce en hébreu' : 'sans voix, texte à l’écran') + '. Tout s’éteint après ' + prefs.mins + ' minutes.';
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]');
    if (!b) return;
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
    prefs[k] = k === 'mins' ? +v : k === 'voice' ? v === 'true' : v;
    keep(); paint();
  });

  // ---------- שמע ----------
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, voiceGain = null, noise = null, buffers = {};

  function url(id) { return '/assets/shena/' + id + '.mp3?v=' + D.v; }
  // ההקלטות נשמרות בטלפון, כדי שבלילה הבא הן יישמעו גם בלי אינטרנט
  function bytes(id) {
    var u = url(id);
    if (!window.caches) return fetch(u).then(ok);
    return caches.open(AUDIO).then(function (c) {
      return c.match(u).then(function (hit) {
        if (hit) return hit.arrayBuffer();
        return fetch(u).then(function (r) {
          if (!r.ok) throw new Error('audio');
          c.put(u, r.clone()).catch(function () {});
          return r.arrayBuffer();
        });
      });
    }).catch(function () { return fetch(u).then(ok); });
  }
  function ok(r) { if (!r.ok) throw new Error('audio'); return r.arrayBuffer(); }
  function buffer(id) {
    if (!buffers[id]) {
      buffers[id] = bytes(id).then(function (b) {
        return new Promise(function (res, rej) { ctx.decodeAudioData(b, res, rej); });
      });
      buffers[id].catch(function () { delete buffers[id]; });
    }
    return buffers[id];
  }

  // צליל רקע שנוצר בטלפון: לולאה של 20 שניות, הסוף נמזג בהתחלה כדי שלא יהיה "קליק"
  function ambient(type) {
    if (type === 'none') return null;
    var rate = ctx.sampleRate, n = rate * 20, x = Math.floor(rate / 2), raw = new Float32Array(n + x), i, w, br = 0, lp = 0;
    for (i = 0; i < raw.length; i++) {
      w = Math.random() * 2 - 1;
      br = (br + 0.02 * w) / 1.02;
      if (type === 'rain') {
        lp += 0.35 * (w - lp);
        raw[i] = lp * 0.28 + br * 1.1 + (Math.random() < 0.0006 ? w * 0.5 : 0);
      } else raw[i] = br * 3.2;
    }
    var buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0);
    for (i = 0; i < n; i++) d[i] = i < x ? raw[i] * (i / x) + raw[n + i] * (1 - i / x) : raw[i];
    var src = ctx.createBufferSource(), g = ctx.createGain(), out = src;
    src.buffer = buf; src.loop = true;
    g.gain.value = 0;
    g.gain.setTargetAtTime(type === 'waves' ? 0.22 : 0.3, ctx.currentTime, 2);
    if (type === 'waves') {
      // גל כל 10 שניות בערך
      var swell = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      swell.gain.value = 0.65; lfo.frequency.value = 0.1; depth.gain.value = 0.35;
      lfo.connect(depth).connect(swell.gain); lfo.start();
      out.connect(swell); out = swell;
    }
    out.connect(g); g.connect(master); src.start();
    return src;
  }
  function tone(from, to, sec) {
    if (!ctx || !master) return;
    var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.frequency.setValueAtTime(from, t); o.frequency.linearRampToValueAtTime(to, t + sec);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.6); g.gain.linearRampToValueAtTime(0, t + sec);
    o.connect(g).connect(master); o.start(t); o.stop(t + sec + 0.05);
  }

  // ---------- הרצף ----------
  var run = 0, stages = [], timers = [], lock = null, endT = 0, fadeT = 0, skip = null, phaseEnd = null;

  function STOP() {}
  function alive(my) { if (my !== run) throw STOP; }
  // המתנה שאפשר לקטוע: "לשלב הבא" ו"לעצור"
  function wait(sec, my) {
    alive(my);
    return new Promise(function (res, rej) {
      var t = setTimeout(done, sec * 1000);
      function done() { clearTimeout(t); skip = null; if (my !== run) rej(STOP); else res(); }
      skip = done;
    });
  }
  var playing = null, jump = false;
  function show(text) { line.textContent = text; line.classList.add('on'); }
  function speak(clip, my) {
    var id = clip[0], text = clip[1];
    alive(my);
    show(text);
    var read = 1.5 + text.length * 0.08;
    if (!prefs.voice) return wait(read, my);
    return Promise.race([buffer(id), new Promise(function (r, j) { setTimeout(function () { j(new Error('slow')); }, 6000); })]).then(function (b) {
      alive(my);
      if (jump) return;
      return new Promise(function (res, rej) {
        var src = ctx.createBufferSource();
        src.buffer = b; src.connect(voiceGain);
        function done() { if (playing !== src) return; playing = null; skip = null; src.onended = null; try { src.stop(); } catch (e) {} if (my !== run) rej(STOP); else res(); }
        playing = src; src.onended = done; skip = done; src.start();
      });
    }, function () { alive(my); return wait(read, my); });  // אין רשת ואין עותק שמור: נשארות המילים על המסך
  }
  function say(clip, pause, my) {
    return speak(clip, my).then(function () {
      if (jump) return;
      return wait(pause * 0.55, my).then(function () { line.classList.remove('on'); return wait(pause * 0.45, my); });
    });
  }
  function lines(list, my) {
    return list.reduce(function (p, l) { return p.then(function () { if (!jump) return say([l[0], l[1]], l[2], my); }); }, Promise.resolve());
  }
  function loop(n, fn, my) {
    var i = 0;
    function step() {
      alive(my);
      if (jump || i >= n) return Promise.resolve();
      return fn(i++).then(step);
    }
    return Promise.resolve().then(step);
  }

  function breathPhase(clip, scale, sec, my) {
    if (jump) return Promise.resolve();
    orb.style.transitionDuration = sec + 's';
    orb.style.transform = 'scale(' + scale + ')';
    var t0 = Date.now();
    if (prefs.voice) { speak(clip, my).catch(function () {}); }
    else {
      show(clip[1]);
      if (scale > 1.2 && clip === D.breath['in']) tone(180, 270, sec); else if (clip === D.breath.out) tone(270, 160, sec);
    }
    // כל שלב נמשך בדיוק sec שניות, לא משנה כמה ארוכה ההקלטה
    return new Promise(function (res, rej) {
      var t = setTimeout(done, sec * 1000 - (Date.now() - t0));
      function done() { clearTimeout(t); phaseEnd = null; if (my !== run) rej(STOP); else res(); }
      // נשמר בנפרד מ-skip, כי ההקלטה דורסת את skip והמעבר לשלב הבא היה מחכה לסוף הנשימה
      phaseEnd = done;
    });
  }
  var STAGE = {
    breath: function (my) {
      return lines(D.breathIntro, my).then(function () {
        orb.hidden = false;
        return loop(prefs.method === 'breath' ? 8 : 4, function () {
          return breathPhase(D.breath['in'], 1.6, 4, my)
            .then(function () { return breathPhase(D.breath.hold, 1.6, 7, my); })
            .then(function () { return breathPhase(D.breath.out, 0.8, 8, my); });
        }, my);
      }).then(function () { orb.hidden = true; });
    },
    body: function (my) { return lines(D.body, my); },
    dimyon: function (my) { return lines(D.dimyon[prefs.image].lines, my); },
    read: function (my) { return lines(D.read, my); },
    mix: function (my) {
      var w = D.words.slice(), i = w.length, j, t;
      while (i) { j = Math.floor(Math.random() * i--); t = w[i]; w[i] = w[j]; w[j] = t; }
      return say(D.intro.mix, 6, my).then(function () {
        return loop(prefs.method === 'mix' ? 100000 : 40, function (k) {
          if (prefs.voice && w[(k + 1) % w.length]) buffer(w[(k + 1) % w.length][0]).catch(function () {});
          return say(w[k % w.length], 6 + Math.random() * 3, my);
        }, my);
      });
    },
    count: function (my) {
      var num = function (n) { return ['n' + n, String(n)]; };
      if (prefs.method === 'count' && prefs.count === 'cat') {
        return say(D.intro.cat, 5, my).then(function () {
          return loop(D.cats.length, function (c) {
            return say(D.cats[c], 5, my).then(function () { return loop(10, function (k) { return say(num(k + 1), 7, my); }, my); });
          }, my);
        });
      }
      return say(D.intro.down, 5, my).then(function () {
        return loop(60, function (k) { return say(num(60 - k), 6, my); }, my);
      });
    }
  };
  var SEQUENCE = ['breath', 'body', 'dimyon', 'mix', 'count'];

  // מוריד ברקע את מה שעוד יידרש, קובץ אחר קובץ
  function prefetch(my) {
    if (!prefs.voice) return;
    var ids = [], add = function (l) { l.forEach(function (x) { ids.push(x[0]); }); };
    stages.forEach(function (s) {
      if (s === 'breath') { add(D.breathIntro); add([D.breath['in'], D.breath.hold, D.breath.out]); }
      if (s === 'body') add(D.body);
      if (s === 'read') add(D.read);
      if (s === 'dimyon') add(D.dimyon[prefs.image].lines);
      if (s === 'mix') { add([D.intro.mix]); add(D.words); }
      if (s === 'count') { add([D.intro.down, D.intro.cat]); add(D.cats); for (var n = 1; n <= 60; n++) ids.push('n' + n); }
    });
    ids.reduce(function (p, id) {
      return p.then(function () { if (my === run) return bytes(id).then(function () {}, function () {}); });
    }, Promise.resolve());
  }

  function awake(on) {
    if (lock) { lock.release().catch(function () {}); lock = null; }
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (night.hidden) l.release(); else lock = l; }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && !night.hidden && !night.classList.contains('done')) { awake(true); if (ctx) ctx.resume(); }
  });

  function halt() {
    run++;
    clearTimeout(endT); clearTimeout(fadeT);
    if (skip) skip();
    if (phaseEnd) phaseEnd();
    if (playing) { try { playing.stop(); } catch (e) {} playing = null; }
    if (noise) { try { noise.stop(); } catch (e) {} noise = null; }
    if (ctx) { ctx.close().catch(function () {}); ctx = null; }
    buffers = {};
    orb.hidden = true;
  }
  function close() {
    halt(); awake(false);
    night.hidden = true; night.classList.remove('done', 'blank');
    document.documentElement.style.overflow = '';
    go.focus();
  }
  function finish() {
    halt(); awake(false);
    night.classList.add('done');
    show('Bonne nuit.');
    stageEl.textContent = '';
    sr.textContent = 'Le temps est écoulé et tout s’éteint. Bonne nuit.';
    used('done');
    var my = run;
    setTimeout(function () { if (my === run) line.classList.remove('on'); }, 8000);
  }

  function start(demo) {
    halt();
    jump = false;
    var my = run;
    if (AC) {
      ctx = new AC();
      ctx.resume().catch(function () {});
      master = ctx.createGain(); master.connect(ctx.destination);
      voiceGain = ctx.createGain(); voiceGain.gain.value = 0.85; voiceGain.connect(master);
    } else prefs.voice = false;
    night.hidden = false; night.classList.remove('done', 'blank');
    document.documentElement.style.overflow = 'hidden';
    orb.hidden = true; line.textContent = '';
    $('sh-stop').focus();
    if (demo) {
      stageEl.textContent = 'Court extrait';
      $('sh-next').hidden = true;
      lines([D.dimyon.yam.lines[0], D.dimyon.yam.lines[2]].map(function (l) { return [l[0], l[1], 2]; }), my)
        .then(function () { if (my === run) close(); }).catch(function (e) { if (e !== STOP) throw e; });
      used('demo');
      return;
    }
    $('sh-next').hidden = prefs.method !== 'all';
    awake(true);
    noise = ctx ? ambient(prefs.sound) : null;
    stages = prefs.method === 'all' ? SEQUENCE : [prefs.method];
    var total = prefs.mins * 60;
    fadeT = setTimeout(function () {
      if (my !== run || !ctx) return;
      master.gain.setValueAtTime(1, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 60);
    }, (total - 60) * 1000);
    endT = setTimeout(function () { if (my === run) finish(); }, total * 1000);
    prefetch(my);
    stages.reduce(function (p, name, i) {
      return p.then(function () {
        alive(my);
        jump = false; orb.hidden = true;
        stageEl.textContent = METHODS[name] + (stages.length > 1 ? ' · ' + (i + 1) + ' sur ' + stages.length : '');
        return STAGE[name](my);
      });
    }, wait(1.5, my)).then(function () {
      // הנוסחים נגמרו: נשארים רק צליל הרקע והחושך, עד הטיימר
      alive(my);
      line.classList.remove('on'); stageEl.textContent = ''; $('sh-next').hidden = true;
      night.classList.add('blank');
    }).catch(function (e) { if (e !== STOP) { show('Quelque chose s’est bloqué. Touchez « Arrêter » et réessayez.'); throw e; } });
    sr.textContent = 'A commencé : ' + METHODS[prefs.method];
    used('start_' + prefs.method);
  }

  go.addEventListener('click', function () { start(false); });
  $('sh-demo').addEventListener('click', function () { start(true); });
  $('sh-stop').addEventListener('click', close);
  $('sh-next').addEventListener('click', function () { jump = true; if (skip) skip(); if (phaseEnd) phaseEnd(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !night.hidden) close(); });

  paint();
})();
