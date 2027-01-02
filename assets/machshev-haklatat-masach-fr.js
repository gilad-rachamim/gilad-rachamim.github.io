// הקלטת מסך (/kelim/machshev/haklatat-masach/) – מקליטים את המסך, חלון או כרטיסייה, עם קול המחשב ו/או מיקרופון, ישר בדפדפן.
// getDisplayMedia + MediaRecorder: הסרטון נשמר בזיכרון של הדפדפן ויורד כקובץ (MP4 בכרום ובאדג׳ החדשים, אחרת WEBM). שום דבר לא עולה לשרת.
// בכניסה יש "מסך לדוגמה" מצויר ב-canvas וכפתור הקלטה לדוגמה של 5 שניות – אותו מסלול בדיוק, בלי לבקש הרשאות.
// בטלפון הדפדפן לא יכול להקליט את המסך, ולכן מוצג הסבר על המקליט המובנה (אנדרואיד/סמסונג/אייפון).
// מדידה: window.toolUsed – sample / record / stop / download / share, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var TYPES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  function pickType() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
    for (var i = 0; i < TYPES.length; i++) if (MediaRecorder.isTypeSupported(TYPES[i])) return TYPES[i];
    return '';
  }
  function clock(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  window.kelimHaklata = { pickType: pickType, clock: clock };
  if (!$('rm-demo')) return;

  var md = navigator.mediaDevices, touch = window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  var canScreen = !!(md && md.getDisplayMedia) && !touch && !!window.MediaRecorder;
  var rec = null, chunks = [], streams = [], actx = null, t0 = 0, paused = 0, pauseAt = 0, tick = 0, blob = null, url = null, outName = '', mime = '', done = {}, isSample = false, anim = 0;
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_haklatat_masach', { action: a }); }
  function msg(t, c) { var m = $('rm-msg'); m.textContent = t; m.className = c || ''; }
  function mb(b) { return b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' Go' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(b / 1024)) + ' Ko'; }

  // ---- מסך לדוגמה: חלון דפדפן עם טופס ועכבר שזז (מונפש רק בזמן הקלטת הדוגמה)
  var dc = $('rm-demo'), dg = dc.getContext('2d');
  function demo(t) {
    var W = dc.width, H = dc.height;
    dg.fillStyle = '#e9edf2'; dg.fillRect(0, 0, W, H);
    dg.fillStyle = '#fff'; dg.fillRect(40, 40, W - 80, H - 80);
    dg.fillStyle = '#dfe3ea'; dg.fillRect(40, 40, W - 80, 44);
    ['#ff5f57', '#febc2e', '#28c840'].forEach(function (c, i) { dg.fillStyle = c; dg.beginPath(); dg.arc(W - 70 - i * 24, 62, 7, 0, 7); dg.fill(); });
    dg.fillStyle = '#fff'; dg.fillRect(120, 52, W - 300, 22);
    dg.direction = 'rtl'; dg.textAlign = 'right'; dg.textBaseline = 'middle';
    dg.fillStyle = '#555'; dg.font = '14px sans-serif'; dg.fillText('hakelim.com/kelim', W - 190, 63);
    dg.fillStyle = '#1d3557'; dg.font = '700 34px sans-serif'; dg.fillText('Tutoriel : comment remplir le formulaire', W - 90, 140);
    var full = 'Jean Dupont', typed = full.slice(0, Math.max(0, Math.min(full.length, Math.floor((t - 0.6) * 6))));
    var rows = [['Nom complet', typed], ['Téléphone', t > 2.6 ? '050-1234567'.slice(0, Math.floor((t - 2.6) * 8)) : ''], ['Ville', t > 4 ? 'Jérusalem' : '']];
    rows.forEach(function (r, i) {
      var y = 200 + i * 80;
      dg.fillStyle = '#333'; dg.font = '20px sans-serif'; dg.fillText(r[0], W - 90, y);
      dg.strokeStyle = '#9aa5b4'; dg.lineWidth = 2; dg.strokeRect(W - 560, y + 16, 470, 40);
      dg.fillStyle = '#111'; dg.font = '20px sans-serif'; dg.fillText(r[1], W - 104, y + 36);
    });
    dg.fillStyle = t > 4.4 ? '#2a9d8f' : '#e76f51'; dg.fillRect(W - 300, 440, 210, 50);
    dg.fillStyle = '#fff'; dg.textAlign = 'center'; dg.font = '700 20px sans-serif'; dg.fillText(t > 4.4 ? 'Envoyé ✓' : 'Envoyer', W - 195, 466);
    // עכבר
    var path = [[W - 300, 230], [W - 300, 310], [W - 300, 390], [W - 195, 466]], seg = Math.min(2.999, t / 1.6), k = Math.floor(seg), f = seg - k;
    var a = path[k], b = path[k + 1], cx = a[0] + (b[0] - a[0]) * f, cy = a[1] + (b[1] - a[1]) * f;
    if (t > 4.4 && t < 4.9) { dg.strokeStyle = 'rgba(231,111,81,.6)'; dg.lineWidth = 4; dg.beginPath(); dg.arc(cx, cy, 22, 0, 7); dg.stroke(); }
    dg.fillStyle = '#111'; dg.strokeStyle = '#fff'; dg.lineWidth = 2;
    dg.beginPath(); dg.moveTo(cx, cy); dg.lineTo(cx, cy + 26); dg.lineTo(cx + 7, cy + 20); dg.lineTo(cx + 12, cy + 31); dg.lineTo(cx + 17, cy + 29); dg.lineTo(cx + 12, cy + 18); dg.lineTo(cx + 21, cy + 18); dg.closePath(); dg.fill(); dg.stroke();
    if (t > 0) { dg.fillStyle = '#e63946'; dg.beginPath(); dg.arc(70, 120, 9, 0, 7); dg.fill(); dg.textAlign = 'left'; dg.direction = 'ltr'; dg.font = '700 16px sans-serif'; dg.fillText('REC ' + clock(t), 86, 121); }
  }
  demo(0);

  function stopAll() {
    streams.forEach(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); }); streams = [];
    if (actx) { try { actx.close(); } catch (e) {} actx = null; }
    cancelAnimationFrame(anim); anim = 0; clearInterval(tick); tick = 0;
  }
  function elapsed() { return ((rec && rec.state === 'paused' ? pauseAt : performance.now()) - t0 - paused) / 1000; }
  function ui(state) {
    $('rm-idle').hidden = state !== 'idle';
    $('rm-live').hidden = state !== 'live';
    $('rm-pause').textContent = rec && rec.state === 'paused' ? '▶ Reprendre' : '⏸ Pause';
    $('rm-dot').className = 'rm-dot' + (rec && rec.state === 'paused' ? ' off' : '');
  }
  function clearOut() {
    if (url) { URL.revokeObjectURL(url); url = null; } blob = null;
    $('rm-dl').hidden = true; $('rm-share').hidden = true; $('rm-size').textContent = '';
    var v = $('rm-video'); v.hidden = true; v.removeAttribute('src'); try { v.load(); } catch (e) {}
  }

  function record(stream, sample) {
    mime = pickType(); chunks = []; isSample = sample; clearOut();
    var hq = $('rm-q').value === 'high';
    var opts = { videoBitsPerSecond: sample ? 1500000 : hq ? 8000000 : 3000000, audioBitsPerSecond: 128000 };
    if (mime) opts.mimeType = mime;
    try { rec = new MediaRecorder(stream, opts); } catch (e) { rec = new MediaRecorder(stream); }
    mime = rec.mimeType || mime || 'video/webm';
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      stopAll(); window.removeEventListener('beforeunload', guard);
      var sec = elapsed(), type = mime.split(';')[0], ext = /mp4/.test(type) ? '.mp4' : '.webm';
      blob = new Blob(chunks, { type: type }); chunks = []; rec = null; ui('idle');
      if (!blob.size) { msg('L’enregistrement est vide. Réessayez et choisissez quoi enregistrer dans la fenêtre qui s’ouvre.', 'warn'); $('rm-box').hidden = false; return; }
      url = URL.createObjectURL(blob);
      var d = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      outName = (sample ? 'Enregistrement d’écran d’exemple' : 'Enregistrement d’écran ' + d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + '-' + p2(d.getMinutes())) + ext;
      var v = $('rm-video'); v.src = url; v.hidden = false;
      var a = $('rm-dl'); a.href = url; a.download = outName; a.hidden = false; a.textContent = '⬇️ Télécharger l’enregistrement (' + ext.slice(1).toUpperCase() + ')';
      $('rm-share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([blob], outName, { type: type })] }));
      $('rm-size').textContent = clock(sec) + ' · ' + mb(blob.size) + ' · ' + ext.slice(1).toUpperCase();
      $('rm-box').hidden = false;
      msg(sample ? 'C’était un enregistrement d’exemple de l’écran dessiné. Cliquez maintenant sur « Démarrer l’enregistrement » pour enregistrer votre écran.' :
        'L’enregistrement est prêt ! Il n’est sauvegardé que sur votre appareil – téléchargez-le avant de fermer la page.' + (ext === '.webm' ? ' Le fichier WEBM s’ouvre dans Chrome, dans VLC et sur WhatsApp Web ; vous pouvez le mettre tel quel sur YouTube.' : ''), 'ok');
      used(sample ? 'sample' : 'stop');
      try { a.focus(); } catch (e) {}
    };
    stream.getVideoTracks().forEach(function (t) { t.addEventListener('ended', function () { if (rec && rec.state !== 'inactive') rec.stop(); }); });
    rec.start(1000); t0 = performance.now(); paused = 0;
    tick = setInterval(function () { $('rm-time').textContent = clock(elapsed()); }, 250);
    $('rm-time').textContent = '0:00'; ui('live');
    $('rm-pause').hidden = sample;
    window.addEventListener('beforeunload', guard);
  }
  function guard(e) { if (rec && rec.state !== 'inactive') { e.preventDefault(); e.returnValue = ''; } }

  // ---- הקלטה לדוגמה: 5 שניות של המסך המצויר
  $('rm-sample').addEventListener('click', function () {
    if (rec || !dc.captureStream || !window.MediaRecorder) { msg('Ce navigateur ne prend pas en charge l’enregistrement. Essayez Chrome ou Edge sur ordinateur.', 'warn'); $('rm-box').hidden = false; return; }
    $('rm-box').hidden = false; msg('Enregistrement de l’écran d’exemple… 5 secondes', '');
    var s = dc.captureStream(30); streams = [s];
    var start = performance.now();
    (function loop() {
      var t = (performance.now() - start) / 1000; demo(t);
      if (t >= 5.2) { if (rec && rec.state !== 'inactive') rec.stop(); demo(0); return; }
      anim = requestAnimationFrame(loop);
    })();
    record(s, true);
  });

  // ---- הקלטה אמיתית
  function countdown(n) {
    return new Promise(function (ok) {
      if (!n) return ok();
      var el = $('rm-count'); el.hidden = false;
      (function step(k) { if (!k) { el.hidden = true; return ok(); } el.textContent = k; setTimeout(function () { step(k - 1); }, 1000); })(n);
    });
  }
  $('rm-start').addEventListener('click', function () {
    if (rec) return;
    var sys = $('rm-sys').checked, mic = $('rm-mic').checked, hq = $('rm-q').value === 'high';
    $('rm-box').hidden = false; msg('Dans la fenêtre qui s’ouvre, choisissez quoi enregistrer : tout l’écran, une fenêtre ou un onglet. Pour enregistrer aussi le son, cochez « Partager l’audio » dans la même fenêtre.', '');
    var vOpt = { frameRate: { ideal: 30, max: 30 } };
    if (hq) { vOpt.width = { ideal: 1920 }; vOpt.height = { ideal: 1080 }; }
    var dOpt = { video: vOpt, audio: sys };
    if (sys) dOpt.systemAudio = 'include';
    dOpt.selfBrowserSurface = 'exclude'; dOpt.surfaceSwitching = 'include';
    var scr = null;
    md.getDisplayMedia(dOpt).then(function (s) {
      scr = s; streams = [s];
      return mic ? md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (m) { streams.push(m); return m; }, function () { msg('Nous n’avons pas eu accès au microphone, l’enregistrement se fait donc sans votre voix.', 'warn'); return null; }) : null;
    }).then(function (m) {
      var tracks = scr.getVideoTracks().slice(), sa = scr.getAudioTracks(), ma = m ? m.getAudioTracks() : [];
      if (sa.length && ma.length) {
        var AC = window.AudioContext || window.webkitAudioContext; actx = new AC();
        var dst = actx.createMediaStreamDestination();
        actx.createMediaStreamSource(new MediaStream(sa)).connect(dst);
        actx.createMediaStreamSource(new MediaStream(ma)).connect(dst);
        tracks = tracks.concat(dst.stream.getAudioTracks());
      } else tracks = tracks.concat(sa, ma);
      var noSys = sys && !sa.length;
      return countdown(+$('rm-cd').value).then(function () {
        record(new MediaStream(tracks), false); used('record');
        msg('Enregistrement en cours ! ' + (noSys ? 'Attention : le son de l’ordinateur n’est pas partagé, il ne sera donc pas enregistré (sous Windows, cochez « Partager l’audio du système » ; sur Mac, seul le son d’un onglet est possible). ' : '') + 'Pour terminer, cliquez ici sur « Arrêter et enregistrer », ou sur « Arrêter le partage » dans la barre du navigateur.', noSys ? 'warn' : '');
      });
    }).catch(function (e) {
      stopAll();
      msg(e && e.name === 'NotAllowedError' ? 'L’enregistrement a été annulé ou l’autorisation n’a pas été accordée. Cliquez à nouveau et choisissez quoi enregistrer. Sur Mac : Réglages Système → Confidentialité et sécurité → Enregistrement de l’écran, puis autorisez le navigateur.' :
        'Le navigateur n’a pas permis l’enregistrement. Essayez une version récente de Chrome ou d’Edge sur ordinateur.', 'warn');
    });
  });
  $('rm-stop').addEventListener('click', function () { if (rec && rec.state !== 'inactive') { if (rec.state === 'paused') { paused += performance.now() - pauseAt; } rec.stop(); } });
  $('rm-pause').addEventListener('click', function () {
    if (!rec) return;
    if (rec.state === 'recording') { rec.pause(); pauseAt = performance.now(); }
    else if (rec.state === 'paused') { paused += performance.now() - pauseAt; rec.resume(); }
    ui('live');
  });
  $('rm-dl').addEventListener('click', function () { used('download'); });
  $('rm-share').addEventListener('click', function () {
    if (!blob) return;
    navigator.share({ files: [new File([blob], outName, { type: blob.type })], title: outName }).then(function () { used('share'); }).catch(function () {});
  });

  // ---- מה מציגים: במחשב כפתור הקלטה, בטלפון הסבר
  // ברירת המחדל נקבעת ב-CSS (מסך מגע = הסבר), כדי שלא תהיה קפיצה בטעינה; כאן רק מחשב בלי תמיכה בהקלטה
  if (!canScreen && !touch) { $('rm-pc').hidden = true; $('rm-phone').style.display = 'block'; }
  var t = pickType(); $('rm-fmt').textContent = /mp4/.test(t) ? 'Le fichier sera enregistré en MP4.' : t ? 'Dans ce navigateur, le fichier sera enregistré en WEBM.' : '';
  try {
    var sv = JSON.parse(localStorage.getItem('kelim-machshev-haklatat-masach') || 'null');
    if (sv) { $('rm-sys').checked = !!sv.sys; $('rm-mic').checked = !!sv.mic; if (sv.q) $('rm-q').value = sv.q; if (sv.cd != null) $('rm-cd').value = sv.cd; }
  } catch (e) {}
  ['rm-sys', 'rm-mic', 'rm-q', 'rm-cd'].forEach(function (id) {
    $(id).addEventListener('change', function () { try { localStorage.setItem('kelim-machshev-haklatat-masach', JSON.stringify({ sys: $('rm-sys').checked, mic: $('rm-mic').checked, q: $('rm-q').value, cd: $('rm-cd').value })); } catch (e) {} });
  });
  ui('idle');
})();
