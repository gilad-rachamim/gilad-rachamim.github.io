// חיתוך שיר (/kelim/shir/chituch/) – בוחרים קטע על צורת הגל, כניסה ויציאה הדרגתית, ומורידים MP3 (סטריאו).
// הכול בדפדפן: decodeAudioData מפענח את הקובץ, הקידוד ל-MP3 רץ ב-Worker (assets/shir-chituch-enc.js עם lamejs מקומי).
// בכניסה יש מנגינת דוגמה שנבנית בדפדפן (OfflineAudioContext) – בלי להוריד קובץ. השיר לא עולה לשום שרת.
// מדידה: window.toolUsed – file / play / cut / download / share, פעם אחת לכל פעולה בביקור. בלי שמות קבצים.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // "1:05.5" / "65.5" / "1:05" -> שניות; NaN אם לא תקין
  function parseT(s) {
    s = String(s || '').trim().replace(/,/g, '.');
    var m = /^(\d+):(\d{1,2}(?:\.\d*)?)$/.exec(s);
    if (m) return +m[1] * 60 + +m[2];
    return /^\d+(?:\.\d*)?$/.test(s) ? +s : NaN;
  }
  function fmtT(t) {
    t = Math.max(0, t); var m = Math.floor(t / 60), s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  }
  window.kelimChituchTime = { parse: parseT, fmt: fmtT };
  if (!$('ch-file')) return;

  var AC = window.AudioContext || window.webkitAudioContext;
  var buf = null, name = '', isSample = true, a = 0, b = 0, ctx = null, src = null, playT0 = 0, playFrom = 0, raf = 0;
  var url = null, blob = null, outName = '', busy = false, done = {}, peaks = null, drag = null, worker = null;
  var KEY = 'kelim-shir-chituch';
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'shir_chituch', { action: x }); }
  function msg(t, cls) { var m = $('ch-msg'); m.textContent = t; m.className = cls || ''; $('ch-box').hidden = !t && !url; }
  function mb(x) { return x >= 1048576 ? (x / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(x / 1024)) + ' КБ'; }
  function dur() { return buf ? buf.duration : 0; }
  function fin() { return +$('ch-fin').value || 0; }
  function fout() { return +$('ch-fout').value || 0; }

  // ---- מנגינת דוגמה: 20 שניות, אקורדים ומלודיה פשוטה, נבנית בדפדפן
  function sample() {
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('no'));
    var sr = 44100, len = 20, o = new OAC(2, sr * len, sr);
    var notes = [0, 4, 7, 12, 7, 4, 2, 5, 9, 12, 9, 5, 4, 7, 11, 14, 11, 7, 0, 4, 7, 12, 16, 12, 9, 5, 2, 7, 11, 12];
    var bass = [0, 0, -3, -3, -7, -7, -5, -5, 0, 0];
    function tone(freq, t, d, type, vol, pan) {
      var os = o.createOscillator(), g = o.createGain(), p = o.createStereoPanner ? o.createStereoPanner() : null;
      os.type = type; os.frequency.value = freq;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      os.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(o.destination); } else g.connect(o.destination);
      os.start(t); os.stop(t + d + 0.05);
    }
    var base = 261.63, step = 0.32, t = 0.3;
    for (var i = 0; t < len - 1; i++, t += step) {
      tone(base * Math.pow(2, notes[i % notes.length] / 12), t, 0.5, 'triangle', 0.32, -0.35);
      if (i % 4 === 0) tone(base / 2 * Math.pow(2, bass[(i / 4) % bass.length] / 12), t, step * 4, 'sine', 0.38, 0.35);
    }
    return o.startRendering();
  }

  function setBuf(b2, nm, smp) {
    stop(); buf = b2; name = nm; isSample = smp; reset();
    var d = dur();
    if (smp) { a = 4; b = 14; }
    else { a = 0; b = Math.min(d, 30); }
    peaks = null; draw(); sync();
    $('ch-name').textContent = (smp ? 'Пример мелодии' : nm) + ' · ' + fmtT(d) + (smp ? ' – выберите свою песню выше' : '');
    $('ch-go').disabled = false; $('ch-play').disabled = false;
  }
  function useFile(f) {
    if (!f) return;
    if (!/^audio\/|^video\//i.test(f.type) && !/\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|webm|mp4|3gp|amr|wma)$/i.test(f.name)) { msg('Выберите аудиофайл, например MP3 или M4A.', 'warn'); return; }
    msg('Читаем песню…', ''); used('file');
    isLongMp3(f).then(function (long) { if (long) toLong(f); else decode(f); });
  }
  // MP3 ארוך (שיעור שלם) לא נכנס ל-decodeAudioData – הוא מפוצץ את הזיכרון בטלפון. עוברים לחיתוך לפי פריימים.
  function isLongMp3(f) {
    if (!/\.mp3$/i.test(f.name) && f.type !== 'audio/mpeg') return Promise.resolve(false);
    if (f.size > 30 * 1048576) return Promise.resolve(true);
    return new Promise(function (ok) {
      var au = new Audio(), u = URL.createObjectURL(f), t = setTimeout(function () { end(false); }, 4000);
      function end(v) { clearTimeout(t); au.onloadedmetadata = au.onerror = null; au.removeAttribute('src'); URL.revokeObjectURL(u); ok(v); }
      au.preload = 'metadata'; au.onloadedmetadata = function () { end(au.duration > 900); }; au.onerror = function () { end(false); }; au.src = u;
    });
  }
  function toLong(f) {
    stop(); reset(); msg('Это длинная запись. Её режут в инструменте для длинных файлов, без перекодирования и без загрузки всего файла в память. ', 'warn');
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn btn-gold'; btn.textContent = '✂️ Продолжить с этим файлом';
    btn.addEventListener('click', function () {
      used('long');
      var go = function (hash) { location.href = '/kelim/shir/pitzul-mp3/' + hash; };
      try {
        var rq = indexedDB.open('kelim-handoff', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('f'); };
        rq.onerror = function () { go(''); };
        rq.onsuccess = function () {
          var db = rq.result, tx = db.transaction('f', 'readwrite');
          tx.objectStore('f').put(f, 'mp3');
          tx.oncomplete = function () { db.close(); go('#cut'); };
          tx.onerror = tx.onabort = function () { go(''); };
        };
      } catch (e) { go(''); }
    });
    $('ch-msg').appendChild(btn);
  }
  function decode(f) {
    f.arrayBuffer().then(function (ab) {
      var c = ctx || (ctx = new AC());
      return new Promise(function (ok, bad) { var p = c.decodeAudioData(ab, ok, bad); if (p && p.catch) p.catch(bad); });
    }).then(function (b2) {
      setBuf(b2, f.name, false); msg('', '');
    }).catch(function () { msg('Не удалось прочитать файл. Браузер не знает этот формат – попробуйте MP3, M4A или WAV.', 'warn'); });
  }
  $('ch-file').addEventListener('change', function () { useFile(this.files[0]); this.value = ''; });
  var drop = $('ch-drop');
  ['dragover', 'dragenter'].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (e) { drop.addEventListener(e, function () { drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (ev) { ev.preventDefault(); if (ev.dataTransfer && ev.dataTransfer.files) useFile(ev.dataTransfer.files[0]); });

  // ---- צורת גל
  var cv = $('ch-wave'), g2 = cv.getContext('2d');
  function computePeaks(w) {
    var n = buf.length, chs = buf.numberOfChannels, d0 = buf.getChannelData(0), d1 = chs > 1 ? buf.getChannelData(1) : d0;
    var per = Math.max(1, Math.floor(n / w)), out = new Float32Array(w), stride = Math.max(1, Math.floor(per / 200));
    for (var x = 0; x < w; x++) {
      var mx = 0, s = x * per, e = Math.min(n, s + per);
      for (var i = s; i < e; i += stride) { var v = Math.abs(d0[i] + d1[i]) / 2; if (v > mx) mx = v; }
      out[x] = mx;
    }
    var top = 0; for (x = 0; x < w; x++) if (out[x] > top) top = out[x];
    if (top > 0) for (x = 0; x < w; x++) out[x] /= top;
    return out;
  }
  function css(v, d) { var s = getComputedStyle(document.body).getPropertyValue(v).trim(); return s || d; }
  function draw(head) {
    var dpr = window.devicePixelRatio || 1, W = cv.clientWidth || 320, H = cv.clientHeight || 120;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); peaks = null; }
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, W, H);
    if (!buf) { g2.fillStyle = css('--muted', '#999'); g2.font = '14px sans-serif'; g2.textAlign = 'center'; g2.fillText('Готовим пример мелодии…', W / 2, H / 2); return; }
    if (!peaks || peaks.length !== Math.round(W)) peaks = computePeaks(Math.round(W));
    var d = dur(), xa = a / d * W, xb = b / d * W, gold = css('--gold', '#d8b25a');
    g2.fillStyle = 'rgba(216,178,90,.16)'; g2.fillRect(xa, 0, xb - xa, H);
    for (var x = 0; x < peaks.length; x++) {
      var h = Math.max(1, peaks[x] * (H - 16));
      g2.fillStyle = x >= xa && x <= xb ? gold : 'rgba(160,160,170,.55)';
      g2.fillRect(x, (H - h) / 2, 1, h);
    }
    [xa, xb].forEach(function (x, i) {
      g2.fillStyle = gold; g2.fillRect(x - 1.5, 0, 3, H);
      g2.beginPath(); g2.arc(x, i ? H - 9 : 9, 8, 0, 7); g2.fill();
    });
    if (head != null) { g2.fillStyle = '#fff'; g2.fillRect(head / d * W - 1, 0, 2, H); }
  }
  function tAt(ev) { var r = cv.getBoundingClientRect(); return Math.max(0, Math.min(dur(), (ev.clientX - r.left) / r.width * dur())); }
  cv.addEventListener('pointerdown', function (ev) {
    if (!buf) return;
    var t = tAt(ev), r = cv.getBoundingClientRect(), px = dur() / r.width * 24;
    drag = Math.abs(t - a) <= Math.abs(t - b) ? 'a' : 'b';
    if (Math.abs(t - (drag === 'a' ? a : b)) > px && t > a && t < b) drag = t - a < b - t ? 'a' : 'b';
    cv.setPointerCapture(ev.pointerId); move(ev); ev.preventDefault();
  });
  function move(ev) {
    if (!drag) return;
    var t = tAt(ev);
    if (drag === 'a') a = Math.min(t, b - 0.5); else b = Math.max(t, a + 0.5);
    a = Math.max(0, a); b = Math.min(dur(), b); reset(); sync(); draw();
  }
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', function () { drag = null; });
  cv.addEventListener('pointercancel', function () { drag = null; });
  window.addEventListener('resize', function () { peaks = null; draw(); });

  function sync() {
    $('ch-start').value = fmtT(a); $('ch-end').value = fmtT(b);
    $('ch-len').textContent = 'Длина фрагмента: ' + fmtT(b - a).replace(/^0:/, '') + (b - a >= 60 ? '' : ' секунд');
    $('ch-start').classList.remove('bad'); $('ch-end').classList.remove('bad');
  }
  function fromInputs() {
    var s = parseT($('ch-start').value), e = parseT($('ch-end').value), ok = true;
    if (isNaN(s) || s >= dur()) { $('ch-start').classList.add('bad'); ok = false; }
    if (isNaN(e) || e <= (isNaN(s) ? 0 : s)) { $('ch-end').classList.add('bad'); ok = false; }
    if (!ok) return;
    a = s; b = Math.min(e, dur()); reset(); draw();
    $('ch-start').classList.remove('bad'); $('ch-end').classList.remove('bad');
    $('ch-len').textContent = 'Длина фрагмента: ' + fmtT(b - a).replace(/^0:/, '') + (b - a >= 60 ? '' : ' секунд');
  }
  $('ch-start').addEventListener('change', fromInputs); $('ch-end').addEventListener('change', fromInputs);
  [].forEach.call(document.querySelectorAll('[data-ch-len]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!buf) return;
      var L = +btn.getAttribute('data-ch-len');
      b = Math.min(dur(), a + L); if (b - a < L) a = Math.max(0, b - L);
      reset(); sync(); draw();
    });
  });
  [].forEach.call(document.querySelectorAll('[data-ch-nudge]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!buf) return;
      var p = btn.getAttribute('data-ch-nudge').split(':'), d = +p[1];
      if (p[0] === 'a') a = Math.max(0, Math.min(b - 0.5, a + d)); else b = Math.min(dur(), Math.max(a + 0.5, b + d));
      reset(); sync(); draw();
    });
  });
  $('ch-fin').addEventListener('change', reset); $('ch-fout').addEventListener('change', reset);

  // ---- השמעה של הקטע, עם הכניסה והיציאה ההדרגתיות
  function stop() {
    if (src) { try { src.onended = null; src.stop(); } catch (e) {} src = null; }
    cancelAnimationFrame(raf); $('ch-play').textContent = '▶ Прослушать фрагмент'; draw();
  }
  $('ch-play').addEventListener('click', function () {
    if (!buf) return;
    if (src) { stop(); return; }
    ctx = ctx || new AC(); if (ctx.resume) ctx.resume();
    var g = ctx.createGain(), now = ctx.currentTime + 0.03, L = b - a, fi = Math.min(fin(), L / 2), fo = Math.min(fout(), L / 2);
    src = ctx.createBufferSource(); src.buffer = buf; src.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(fi ? 0 : 1, now); if (fi) g.gain.linearRampToValueAtTime(1, now + fi);
    if (fo) { g.gain.setValueAtTime(1, now + L - fo); g.gain.linearRampToValueAtTime(0, now + L); }
    src.start(now, a, L); playT0 = now; playFrom = a;
    src.onended = function () { src = null; stop(); };
    $('ch-play').textContent = '■ Стоп';
    (function tick() { if (!src) return; draw(playFrom + ctx.currentTime - playT0); raf = requestAnimationFrame(tick); })();
    used('play');
  });

  // ---- חיתוך וקידוד
  function reset() { if (url) { URL.revokeObjectURL(url); url = null; } blob = null; $('ch-dl').hidden = true; $('ch-share').hidden = true; $('ch-size').textContent = ''; $('ch-prog').hidden = true; if (!busy) msg('', ''); }
  function slice() {
    var sr = buf.sampleRate, s = Math.floor(a * sr), e = Math.min(buf.length, Math.floor(b * sr)), n = e - s;
    var fi = Math.min(Math.floor(fin() * sr), n >> 1), fo = Math.min(Math.floor(fout() * sr), n >> 1), chs = Math.min(2, buf.numberOfChannels), out = [];
    for (var c = 0; c < chs; c++) {
      var d = buf.getChannelData(c).slice(s, e), i;
      for (i = 0; i < fi; i++) d[i] *= i / fi;
      for (i = 0; i < fo; i++) d[n - 1 - i] *= i / fo;
      out.push(d);
    }
    return { l: out[0], r: out[1] || null, sr: sr };
  }
  $('ch-go').addEventListener('click', function () {
    if (!buf || busy) return;
    stop(); reset(); busy = true; $('ch-go').disabled = true; msg('Режем и готовим MP3…', '');
    var p = $('ch-prog'); p.hidden = false; p.value = 0;
    var s = slice(), kbps = +$('ch-q').value || 192;
    if (!worker) worker = new Worker('/assets/shir-chituch-enc.js');
    // 60 שניות בלי שום הודעה מהמקודד = הקובץ שלו חסום או תקוע
    var t = null;
    function lost() { clearTimeout(t); if (worker) worker.terminate(); worker = null; busy = false; $('ch-go').disabled = false; p.hidden = true; msg('Не удалось загрузить кодировщик. Проверьте подключение к интернету и попробуйте ещё раз.', 'warn'); }
    function kick() { clearTimeout(t); t = setTimeout(lost, 60000); }
    kick();
    worker.onmessage = function (e) {
      var d = e.data;
      kick();
      if (d.p != null) p.value = d.p;
      if (!d.blob && !d.error) return;
      clearTimeout(t); busy = false; $('ch-go').disabled = false; p.hidden = true;
      if (d.error) { msg('Не удалось подготовить файл. Попробуйте фрагмент покороче или обновите страницу.', 'warn'); return; }
      blob = d.blob; url = URL.createObjectURL(blob);
      var bn = (isSample ? 'Пример мелодии' : name.replace(/\.[^.]+$/, '')).replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Песня';
      outName = bn + ' - обрезано.mp3';
      var dl = $('ch-dl'); dl.href = url; dl.download = outName; dl.hidden = false;
      $('ch-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([blob], outName, { type: 'audio/mpeg' })] }));
      $('ch-size').textContent = mb(blob.size) + ' · ' + fmtT(b - a).replace(/^0:/, '') + (b - a >= 60 ? '' : ' секунд') + ' · ' + kbps + ' kbps';
      msg(isSample ? 'Готово! Это был пример – теперь выберите свою песню выше.' : 'Готово! Фрагмент обрезан прямо на вашем устройстве. Для iPhone – смотрите пояснение ниже.', 'ok');
      try { localStorage.setItem(KEY, JSON.stringify({ q: kbps, fin: fin(), fout: fout() })); } catch (er) {}
      used(isSample ? 'sample' : 'cut');
    };
    worker.onerror = lost;
    var tr = [s.l.buffer]; if (s.r) tr.push(s.r.buffer);
    worker.postMessage({ l: s.l.buffer, r: s.r ? s.r.buffer : null, sr: s.sr, kbps: kbps }, tr);
  });
  $('ch-dl').addEventListener('click', function () { used('download'); });
  $('ch-share').addEventListener('click', function () {
    if (!blob) return;
    var f = new File([blob], outName, { type: 'audio/mpeg' });
    navigator.share({ files: [f], title: f.name }).then(function () { used('share'); }).catch(function () {});
  });
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (sv) { if (sv.q) $('ch-q').value = sv.q; if (sv.fin != null) $('ch-fin').value = sv.fin; if (sv.fout != null) $('ch-fout').value = sv.fout; }
  } catch (e) {}
  draw();
  var go = function () { sample().then(function (b2) { if (!buf) setBuf(b2, '', true); }).catch(function () { $('ch-name').textContent = 'Выберите песню выше, чтобы начать'; }); };
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 300);
})();
