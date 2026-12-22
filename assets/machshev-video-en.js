// הקטנת סרטון (/kelim/machshev/video/).
// בלי ffmpeg ובלי שרת: מנגנים את הסרטון בשקט, מציירים כל פריים על canvas קטן יותר,
// ומקליטים את ה-canvas (וגם את הקול, דרך AudioContext) עם MediaRecorder בקצב סיביות נמוך.
// לכן זה לוקח בערך כמו אורך הסרטון. WebCodecs היה מהיר יותר, אבל דורש פירוק ובנייה של קובץ MP4
// (ספריות נוספות) ולא נתמך בכל האייפונים, אז נשארנו עם הדרך שעובדת הכי רחב.
// נשמר בטלפון רק הגודל שבחרו (localStorage).
(function () {
  'use strict';
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  function T(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  var $ = function (id) { return document.getElementById(id); };
  var inp = $('vd-file');
  if (!inp) return;
  var KEY = 'kelim-machshev-video';
  var SIZES = { 480: { vb: 900000, note: T({ he: 'Lightest option. Enough for watching on a phone and for a form that limits file size.', fr: "Le plus léger. Suffit pour le téléphone et pour un formulaire qui limite la taille." }) }, 720: { vb: 1800000, note: T({ he: 'Clear on a computer too. Weighs about twice as much as "Small".', fr: "Net aussi sur ordinateur. Pèse environ le double de « Petite »." }) } };
  var AB = 96000;
  var st = { h: 480, l: 0 };
  var LIMS = [0, 10, 25, 50];
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && SIZES[sv.h]) st.h = sv.h; if (sv && LIMS.indexOf(sv.l) > -1) st.l = sv.l; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var MIMES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  var mime = null;
  var ok = !!(window.MediaRecorder && window.HTMLCanvasElement && HTMLCanvasElement.prototype.captureStream);
  if (ok) {
    for (var i = 0; i < MIMES.length; i++) { try { if (MediaRecorder.isTypeSupported(MIMES[i])) { mime = MIMES[i]; break; } } catch (e) {} }
    if (!mime) ok = false;
  }
  if (!ok) {
    $('vd-no').hidden = false;
    $('vd-no').textContent = T({ he: 'This browser cannot record video, so the tool will not work here. ', fr: "Ce navigateur ne sait pas enregistrer de vidéo, l'outil ne peut donc pas fonctionner ici. " }) +
      (/iPhone|iPad/.test(navigator.userAgent) ? T({ he: 'On iPhone this happens with older versions of iOS. You can try on a computer, in Chrome or Edge.', fr: "Sur iPhone, cela arrive avec les anciennes versions d'iOS. Essayez sur ordinateur, avec Chrome ou Edge." }) : T({ he: 'You can try an up-to-date Chrome or Edge.', fr: "Essayez avec une version récente de Chrome ou d'Edge." }));
  }

  var file = null, meta = null, job = null, url = null, result = null;
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(b >= 104857600 ? 0 : 1).replace('.', LG === 'fr' ? ',' : '.') + T({ he: ' MB', fr: "\u00a0Mo" }) : Math.max(1, Math.round(b / 1024)) + T({ he: ' KB', fr: "\u00a0Ko" }); }
  function dur(s) { s = Math.round(s); var m = Math.floor(s / 60), r = s % 60; return m ? m + ':' + (r < 10 ? '0' : '') + r + T({ he: ' min', fr: " min" }) : s + T({ he: ' seconds', fr: " s" }); }
  function msg(t, cls) { var m = $('vd-msg'); m.textContent = t; m.className = cls || ''; }
  function bar(p) { $('vd-barw').hidden = p < 0; $('vd-bar').style.width = Math.max(0, p) + '%'; }
  // תוכנית: גובה, קצב וידאו וקצב קול. עם מגבלה – מחשבים קצב שייכנס, ומורידים רזולוציה אם הקצב נמוך.
  function plan() {
    var p = { h: st.h, vb: SIZES[st.h].vb, ab: AB, tight: false, over: false };
    if (!st.l || !meta) return p;
    var total = st.l * 1048576 * 8 * 0.9 / (meta.d * 1.05);
    if (total < p.vb + p.ab) {
      p.tight = true;
      if (total < 400000) p.ab = 48000;
      p.vb = Math.round(total - p.ab);
      if (p.vb < 500000 && p.h > 480) p.h = 480;
      if (p.vb < 300000) p.h = 360;
      if (p.vb < 120000) { p.vb = 120000; p.over = true; }
    }
    return p;
  }
  function dims(w, h) {
    var short = Math.min(w, h), k = Math.min(1, plan().h / short);
    return { w: Math.round(w * k / 2) * 2, h: Math.round(h * k / 2) * 2 };
  }
  function est() { var p = plan(); return meta ? (p.vb + p.ab) * meta.d / 8 * 1.05 : 0; }
  function drawUI() {
    [].forEach.call($('vd-size').children, function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-h') === st.h)); });
    [].forEach.call($('vd-lim').children, function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-l') === st.l)); });
    var pl = plan();
    $('vd-snote').textContent = SIZES[st.h].note + (meta ? ' (' + dims(meta.w, meta.h).w + '×' + dims(meta.w, meta.h).h + ')' : '') +
      (pl.over ? T({ he: ' ⚠️ The video is too long for the limit of ', fr: " ⚠️ La vidéo est trop longue pour la limite de " }) + st.l + T({ he: ' MB. Consider choosing a larger limit, or splitting the video.', fr: " Mo. Choisissez une limite plus grande ou coupez la vidéo." }) : (pl.tight ? T({ he: ' To fit within ', fr: " Pour tenir dans " }) + st.l + T({ he: ' MB, the quality will be lower.', fr: " Mo, la qualité sera plus basse." }) : ''));
    $('vd-go').hidden = !!job; $('vd-stop').hidden = !job;
    $('vd-go').disabled = !ok || !meta;
    $('vd-go').textContent = result ? T({ he: 'Compress again', fr: "Compresser à nouveau" }) : T({ he: 'Compress', fr: "Compresser" });
    if (meta) {
      $('vd-time').textContent = dur(meta.d * 1.05 + 2);
      var e = est();
      $('vd-sz').textContent = mb(e);
    }
  }

  function probe(f) {
    return new Promise(function (res, rej) {
      var v = document.createElement('video'), u = URL.createObjectURL(f);
      v.preload = 'metadata'; v.muted = true; v.playsInline = true;
      v.onloadedmetadata = function () {
        var d = v.duration;
        var m = { w: v.videoWidth, h: v.videoHeight, d: d };
        URL.revokeObjectURL(u);
        if (!m.w || !isFinite(d) || !d) rej(new Error('meta')); else res(m);
      };
      v.onerror = function () { URL.revokeObjectURL(u); rej(new Error('decode')); };
      v.src = u;
    });
  }

  function start() {
    if (!ok || !meta || job) return;
    if (url) { URL.revokeObjectURL(url); url = null; }
    result = null; $('vd-out').hidden = true;
    var j = job = { stop: false };
    var u = URL.createObjectURL(file);
    var v = document.createElement('video');
    v.src = u; v.playsInline = true; v.preload = 'auto';
    var sz = dims(meta.w, meta.h), cv = $('vd-cv');
    cv.width = sz.w; cv.height = sz.h; cv.hidden = false;
    var cx = cv.getContext('2d');
    var stream = cv.captureStream(30);
    var ac = null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      var srcN = ac.createMediaElementSource(v), dest = ac.createMediaStreamDestination();
      srcN.connect(dest); // לא מחברים לרמקולים: הסרטון מתנגן בשקט
      dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
      if (ac.resume) ac.resume();
    } catch (e) { ac = null; }
    var rec, chunks = [];
    var pl = plan();
    try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: pl.vb, audioBitsPerSecond: pl.ab }); }
    catch (e) { rec = new MediaRecorder(stream); }
    j.rec = rec; j.v = v;
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    function paint() {
      if (j.stop) return;
      if (v.readyState >= 2) cx.drawImage(v, 0, 0, sz.w, sz.h);
      bar(Math.min(99, Math.round(v.currentTime / meta.d * 100)));
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(paint); else requestAnimationFrame(paint);
    }
    function cleanup() {
      document.removeEventListener('visibilitychange', vis);
      try { v.pause(); } catch (e) {}
      v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u);
      stream.getTracks().forEach(function (t) { t.stop(); });
      if (ac && ac.close) ac.close();
      j.stop = true; if (job === j) job = null;
    }
    function vis() {
      if (j.stop) return;
      if (document.hidden) { v.pause(); if (rec.state === 'recording') rec.pause(); msg(T({ he: 'The page is in the background, so compression paused. Go back to the page to continue.', fr: "La page est en arrière-plan : compression en pause. Revenez sur la page pour continuer." }), 'pd-err'); }
      else { if (rec.state === 'paused') rec.resume(); v.play().catch(function () {}); msg(T({ he: 'Compressing… keep the page open.', fr: "Compression… laissez la page ouverte." })); }
    }
    document.addEventListener('visibilitychange', vis);
    rec.onstop = function () {
      var canceled = j.canceled;
      cleanup(); bar(-1);
      if (canceled) { msg(T({ he: 'Stopped. The original video was not changed.', fr: "Arrêté. La vidéo d'origine n'a pas changé." })); drawUI(); return; }
      if (j.failed || !chunks.length) { if (!j.failed) msg(T({ he: 'Recording failed in this browser. Try on a computer, in Chrome or Edge.', fr: "L'enregistrement a échoué dans ce navigateur. Essayez sur ordinateur, avec Chrome ou Edge." }), 'pd-err'); drawUI(); return; }
      var type = (rec.mimeType || mime).split(';')[0];
      var ext = /mp4/.test(type) ? 'mp4' : 'webm';
      var blob = new Blob(chunks, { type: type });
      var name = (file.name || (LG === 'fr' ? 'video' : 'sirton')).replace(/\.[^.]+$/, '') + (LG === 'fr' ? '-reduite.' : '-katan.') + ext;
      result = { blob: blob, file: new File([blob], name, { type: type }) };
      url = URL.createObjectURL(blob);
      $('vd-dl').href = url; $('vd-dl').setAttribute('download', name);
      $('vd-share').hidden = !canShare([result.file]);
      $('vd-out').hidden = false;
      $('vd-now').innerHTML = '<s>' + mb(file.size) + (LG === 'fr' ? '</s> → ' : '</s> ← ') + mb(blob.size);
      var a = file.size, b = blob.size;
      if (st.l && b > st.l * 1048576) msg(T({ he: 'The video came out at ', fr: "La vidéo obtenue pèse " }) + mb(b) + T({ he: ', more than the ', fr: ", plus que " }) + st.l + T({ he: ' MB limit. Try "Small", or split the video in two.', fr: " Mo. Choisissez « Petite » ou coupez la vidéo en deux." }), 'pd-err');
      else if (b < a) msg(T({ he: 'Done. Saved ', fr: "C'est prêt. Gain de " }) + Math.round((1 - b / a) * 100) + T({ he: '%.', fr: "\u00a0%." }) + (ext === 'webm' ? T({ he: ' The file is in WebM format: it opens on computers and Android, but an older iPhone may not open it.', fr: " Fichier au format WebM : il s'ouvre sur ordinateur et Android, mais pas toujours sur un ancien iPhone." }) : ''), 'pd-ok');
      else msg(T({ he: 'The original video was already lighter. Better to send it as it is, or to try "Small".', fr: "La vidéo d'origine était déjà plus légère. Envoyez-la telle quelle ou essayez « Petite »." }), 'pd-err');
      if (window.toolUsed) window.toolUsed('machshev_video', { how: 'shrink', h: st.h, l: st.l, sec: Math.round(meta.d), ext: ext, pct: Math.round((1 - b / a) * 100) });
      drawUI();
    };
    v.onended = function () { if (rec.state !== 'inactive') { cx.drawImage(v, 0, 0, sz.w, sz.h); setTimeout(function () { try { rec.stop(); } catch (e) {} }, 250); } };
    v.onerror = function () { j.failed = true; try { rec.stop(); } catch (e) {} msg(T({ he: 'The browser could not play this video, so it cannot be compressed here.', fr: "Le navigateur ne parvient pas à lire cette vidéo, impossible de la compresser ici." }), 'pd-err'); };
    drawUI(); bar(0); msg(T({ he: 'Compressing… keep the page open and the screen on.', fr: "Compression… laissez la page ouverte et l'écran allumé." }));
    v.play().then(function () {
      if (j.stop) return;
      rec.start(1000); paint();
    }).catch(function () {
      cleanup(); bar(-1); drawUI();
      msg(T({ he: 'The browser did not allow the video to play. Tap "Compress" again.', fr: "Le navigateur a bloqué la lecture. Cliquez à nouveau sur « Compresser »." }), 'pd-err');
    });
  }
  function canShare(fl) { try { return !!(navigator.canShare && navigator.canShare({ files: fl })); } catch (e) { return false; } }

  inp.addEventListener('change', function () {
    var f = inp.files && inp.files[0];
    if (!f) return;
    if (job) { job.canceled = true; try { job.rec.stop(); } catch (e) {} }
    file = f; meta = null; result = null;
    $('vd-box').hidden = false; $('vd-out').hidden = true; $('vd-cv').hidden = true; bar(-1);
    $('vd-name').textContent = f.name; $('vd-now').textContent = mb(f.size);
    $('vd-time').textContent = '–'; $('vd-sz').textContent = '–';
    msg(T({ he: 'Checking the video…', fr: "Analyse de la vidéo…" }));
    probe(f).then(function (m) {
      if (file !== f) return;
      meta = m;
      var e = est();
      msg(dur(m.d) + ', ' + m.w + '×' + m.h + '.' + (e >= f.size * 0.9 ? T({ he: ' The video is already fairly light, so there may be no savings.', fr: " La vidéo est déjà assez légère, il n'y aura peut-être aucun gain." }) : '') + (m.d > 900 ? T({ he: ' A long video: better on a computer, and the screen must stay on the whole time.', fr: " Vidéo longue : préférez un ordinateur, et l'écran doit rester allumé." }) : ''));
      drawUI();
    }).catch(function () {
      if (file !== f) return;
      msg(T({ he: 'The browser cannot open this video. ', fr: "Le navigateur n'arrive pas à ouvrir cette vidéo. " }) + (/\.(mov|hevc)$/i.test(f.name) ? T({ he: 'An MOV video from an iPhone sometimes opens only in Safari or on a Mac.', fr: "Une vidéo MOV d'iPhone ne s'ouvre parfois que dans Safari ou sur un Mac." }) : T({ he: 'Try a different video, or a different browser.', fr: "Essayez une autre vidéo ou un autre navigateur." })), 'pd-err');
      drawUI();
    });
  });
  $('vd-go').addEventListener('click', start);
  $('vd-stop').addEventListener('click', function () { if (job) { job.canceled = true; try { job.rec.stop(); } catch (e) {} } });
  $('vd-size').addEventListener('click', function (e) { var b = e.target.closest('[data-h]'); if (!b || job) return; st.h = +b.getAttribute('data-h'); save(); drawUI(); });
  $('vd-lim').addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (!b || job) return; st.l = +b.getAttribute('data-l'); save(); drawUI(); });
  $('vd-dl').addEventListener('click', function () { if (window.toolUsed) window.toolUsed('machshev_video', { how: 'download' }); });
  $('vd-share').addEventListener('click', function () {
    if (!result) return;
    navigator.share({ files: [result.file] }).catch(function () {});
    if (window.toolUsed) window.toolUsed('machshev_video', { how: 'share' });
  });
  drawUI();
})();
