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
  var SIZES = { 480: { vb: 900000, note: T({ he: 'Le plus simple. Suffisant pour une lecture sur téléphone et pour un formulaire avec limite de taille.', fr: "Le plus léger. Suffit pour le téléphone et pour un formulaire qui limite la taille.", es: "El más ligero. Basta para verlo en el teléfono y para un formulario que limita el tamaño." }) }, 720: { vb: 1800000, note: T({ he: 'Net aussi sur ordinateur. Environ le double de la taille de fichier de « Petit ».', fr: "Net aussi sur ordinateur. Pèse environ le double de « Petite ».", es: "Se ve nítido también en la computadora. Pesa más o menos el doble que «Pequeño»." }) } };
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
    $('vd-no').textContent = T({ he: 'Ce navigateur ne peut pas enregistrer de vidéo, donc l\'outil ne fonctionnera pas ici. ', fr: "Ce navigateur ne sait pas enregistrer de vidéo, l'outil ne peut donc pas fonctionner ici. ", es: "Este navegador no puede grabar video, así que la herramienta no funciona aquí. " }) +
      (/iPhone|iPad/.test(navigator.userAgent) ? T({ he: 'Sur iPhone, cela arrive avec les anciennes versions d\'iOS. Vous pouvez essayer sur un ordinateur, dans Chrome ou Edge.', fr: "Sur iPhone, cela arrive avec les anciennes versions d'iOS. Essayez sur ordinateur, avec Chrome ou Edge.", es: "En iPhone esto pasa con versiones antiguas de iOS. Pruebe en una computadora, con Chrome o Edge." }) : T({ he: 'Essayez une version à jour de Chrome ou Edge.', fr: "Essayez avec une version récente de Chrome ou d'Edge.", es: "Pruebe con una versión reciente de Chrome o Edge." }));
  }

  var file = null, meta = null, job = null, url = null, result = null;
  function mb(b) { return b >= 1048576 ? (b / 1048576).toFixed(b >= 104857600 ? 0 : 1).replace('.', LG === 'fr' ? ',' : '.') + T({ he: ' Mo', fr: "\u00a0Mo", es: "\u00a0MB" }) : Math.max(1, Math.round(b / 1024)) + T({ he: ' Ko', fr: "\u00a0Ko", es: "\u00a0KB" }); }
  function dur(s) { s = Math.round(s); var m = Math.floor(s / 60), r = s % 60; return m ? m + ':' + (r < 10 ? '0' : '') + r + T({ he: ' minutes', fr: " min", es: " min" }) : s + T({ he: ' secondes', fr: " s", es: " s" }); }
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
      (pl.over ? T({ he: ' ⚠️ La vidéo est trop longue pour une limite de ', fr: " ⚠️ La vidéo est trop longue pour la limite de ", es: " ⚠️ El video es demasiado largo para el límite de " }) + st.l + T({ he: ' Mo. Choisissez une limite plus grande, ou découpez la vidéo.', fr: " Mo. Choisissez une limite plus grande ou coupez la vidéo.", es: " MB. Elija un límite mayor o divida el video." }) : (pl.tight ? T({ he: ' Pour respecter ', fr: " Pour tenir dans ", es: " Para que quepa en " }) + st.l + T({ he: ' Mo, la qualité sera moindre.', fr: " Mo, la qualité sera plus basse.", es: " MB, la calidad será más baja." }) : ''));
    $('vd-go').hidden = !!job; $('vd-stop').hidden = !job;
    $('vd-go').disabled = !ok || !meta;
    $('vd-go').textContent = result ? T({ he: 'Compresser à nouveau', fr: "Compresser à nouveau", es: "Comprimir de nuevo" }) : T({ he: 'Réduire', fr: "Compresser", es: "Comprimir" });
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
      if (document.hidden) { v.pause(); if (rec.state === 'recording') rec.pause(); msg(T({ he: 'La page est en arrière-plan, la compression s\'est arrêtée. Revenez sur la page pour continuer.', fr: "La page est en arrière-plan : compression en pause. Revenez sur la page pour continuer.", es: "La página está en segundo plano: compresión en pausa. Vuelva a la página para continuar." }), 'pd-err'); }
      else { if (rec.state === 'paused') rec.resume(); v.play().catch(function () {}); msg(T({ he: 'Compression… gardez la page ouverte.', fr: "Compression… laissez la page ouverte.", es: "Comprimiendo… deje la página abierta." })); }
    }
    document.addEventListener('visibilitychange', vis);
    rec.onstop = function () {
      var canceled = j.canceled;
      cleanup(); bar(-1);
      if (canceled) { msg(T({ he: 'Arrêté. La vidéo d\'origine n\'a pas changé.', fr: "Arrêté. La vidéo d'origine n'a pas changé.", es: "Detenido. El video original no cambió." })); drawUI(); return; }
      if (j.failed || !chunks.length) { if (!j.failed) msg(T({ he: 'L\'enregistrement a échoué dans ce navigateur. Essayez sur un ordinateur, dans Chrome ou Edge.', fr: "L'enregistrement a échoué dans ce navigateur. Essayez sur ordinateur, avec Chrome ou Edge.", es: "La grabación falló en este navegador. Pruebe en una computadora, con Chrome o Edge." }), 'pd-err'); drawUI(); return; }
      var type = (rec.mimeType || mime).split(';')[0];
      var ext = /mp4/.test(type) ? 'mp4' : 'webm';
      var blob = new Blob(chunks, { type: type });
      var name = (file.name || (LG === 'fr' || LG === 'es' ? 'video' : 'sirton')).replace(/\.[^.]+$/, '') + (LG === 'fr' ? '-reduite.' : LG === 'es' ? '-reducido.' : '-katan.') + ext;
      result = { blob: blob, file: new File([blob], name, { type: type }) };
      url = URL.createObjectURL(blob);
      $('vd-dl').href = url; $('vd-dl').setAttribute('download', name);
      $('vd-share').hidden = !canShare([result.file]);
      $('vd-out').hidden = false;
      $('vd-now').innerHTML = '<s>' + mb(file.size) + (LG === 'fr' || LG === 'es' ? '</s> → ' : '</s> ← ') + mb(blob.size);
      var a = file.size, b = blob.size;
      if (st.l && b > st.l * 1048576) msg(T({ he: 'La vidéo fait ', fr: "La vidéo obtenue pèse ", es: "El video resultante pesa " }) + mb(b) + T({ he: ', soit plus de ', fr: ", plus que ", es: ", más que " }) + st.l + T({ he: ' Mo. Choisissez « Petit », ou découpez la vidéo en deux.', fr: " Mo. Choisissez « Petite » ou coupez la vidéo en deux.", es: " MB. Elija «Pequeño» o divida el video en dos." }), 'pd-err');
      else if (b < a) msg(T({ he: 'Terminé. Vous avez économisé ', fr: "C'est prêt. Gain de ", es: "Listo. Ahorro de " }) + Math.round((1 - b / a) * 100) + T({ he: '%.', fr: "\u00a0%.", es: "\u00a0%." }) + (ext === 'webm' ? T({ he: ' Le fichier est au format WebM : il s\'ouvre sur ordinateur et Android, mais un ancien iPhone peut ne pas l\'ouvrir.', fr: " Fichier au format WebM : il s'ouvre sur ordinateur et Android, mais pas toujours sur un ancien iPhone.", es: " Archivo en formato WebM: se abre en computadora y Android, pero no siempre en un iPhone antiguo." }) : ''), 'pd-ok');
      else msg(T({ he: 'La vidéo d\'origine était déjà plus petite. Il vaut mieux l\'envoyer telle quelle, ou essayer « Petit ».', fr: "La vidéo d'origine était déjà plus légère. Envoyez-la telle quelle ou essayez « Petite ».", es: "El video original ya era más ligero. Envíelo tal cual o pruebe «Pequeño»." }), 'pd-err');
      if (window.toolUsed) window.toolUsed('machshev_video', { how: 'shrink', h: st.h, l: st.l, sec: Math.round(meta.d), ext: ext, pct: Math.round((1 - b / a) * 100) });
      drawUI();
    };
    v.onended = function () { if (rec.state !== 'inactive') { cx.drawImage(v, 0, 0, sz.w, sz.h); setTimeout(function () { try { rec.stop(); } catch (e) {} }, 250); } };
    v.onerror = function () { j.failed = true; try { rec.stop(); } catch (e) {} msg(T({ he: 'Le navigateur n\'a pas pu lire cette vidéo, elle ne peut donc pas être compressée ici.', fr: "Le navigateur ne parvient pas à lire cette vidéo, impossible de la compresser ici.", es: "El navegador no puede reproducir este video, así que no se puede comprimir aquí." }), 'pd-err'); };
    drawUI(); bar(0); msg(T({ he: 'Compression… gardez la page ouverte et l\'écran allumé.', fr: "Compression… laissez la page ouverte et l'écran allumé.", es: "Comprimiendo… deje la página abierta y la pantalla encendida." }));
    v.play().then(function () {
      if (j.stop) return;
      rec.start(1000); paint();
    }).catch(function () {
      cleanup(); bar(-1); drawUI();
      msg(T({ he: 'Le navigateur n\'a pas autorisé la lecture de la vidéo. Appuyez à nouveau sur « Compresser ».', fr: "Le navigateur a bloqué la lecture. Cliquez à nouveau sur « Compresser ».", es: "El navegador bloqueó la reproducción. Haga clic de nuevo en «Comprimir»." }), 'pd-err');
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
    msg(T({ he: 'Vérification de la vidéo…', fr: "Analyse de la vidéo…", es: "Analizando el video…" }));
    probe(f).then(function (m) {
      if (file !== f) return;
      meta = m;
      var e = est();
      msg(dur(m.d) + ', ' + m.w + '×' + m.h + '.' + (e >= f.size * 0.9 ? T({ he: ' La vidéo est déjà assez petite, vous ne gagnerez peut-être pas beaucoup de place.', fr: " La vidéo est déjà assez légère, il n'y aura peut-être aucun gain.", es: " El video ya es bastante ligero; puede que no haya ahorro." }) : '') + (m.d > 900 ? T({ he: ' Vidéo longue : mieux vaut un ordinateur, et l\'écran doit rester allumé pendant toute la durée.', fr: " Vidéo longue : préférez un ordinateur, et l'écran doit rester allumé.", es: " Video largo: es mejor usar una computadora, y la pantalla debe permanecer encendida." }) : ''));
      drawUI();
    }).catch(function () {
      if (file !== f) return;
      msg(T({ he: 'Le navigateur ne peut pas ouvrir cette vidéo. ', fr: "Le navigateur n'arrive pas à ouvrir cette vidéo. ", es: "El navegador no puede abrir este video. " }) + (/\.(mov|hevc)$/i.test(f.name) ? T({ he: 'Une vidéo MOV d\'iPhone ne s\'ouvre parfois que dans Safari ou sur un Mac.', fr: "Une vidéo MOV d'iPhone ne s'ouvre parfois que dans Safari ou sur un Mac.", es: "Un video MOV de iPhone a veces solo se abre en Safari o en una Mac." }) : T({ he: 'Essayez une autre vidéo, ou un autre navigateur.', fr: "Essayez une autre vidéo ou un autre navigateur.", es: "Pruebe con otro video u otro navegador." })), 'pd-err');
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
