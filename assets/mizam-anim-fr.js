/* מחולל סרטוני אנימציה: קטגוריה + מסר + סגנון → סרטון (canvas + MediaRecorder), בלי שרת. */
(function () {
  'use strict';
  var M = window.Mizam, $ = function (id) { return document.getElementById(id); };
  var cv = $('an-canvas'); if (!cv) return;
  var x = cv.getContext('2d');
  var SIZES = { story: [720, 1280], feed: [864, 1080], square: [960, 960], wide: [1280, 720] };

  // כל קטגוריה: סגנון וצבע מומלצים, סמל, ושלושה מסרים מוכנים (כותרת פתיחה, מסר, קריאה לפעולה)
  var CATS = [
    { id: 'mizam', n: 'Nouveau projet ou commerce', style: 'rays', pal: 'blue', icon: 'bulb', msgs: [
      ['Nouveau !', 'Un outil qui vous fait gagner des heures\nSans inscription', 'Essayez'], ['Bonne nouvelle', 'On ouvre\net vous êtes invités', 'Venez voir'], ['Marre de chercher ?', 'Tout au même endroit\nSimple et rapide', 'Entrez']] },
    { id: 'event', n: 'Événement et invitation', style: 'confetti', pal: 'purple', icon: 'star', msgs: [
      ['Vous êtes invités !', 'Soirée de quartier\nJeudi à 20 h 00', 'Confirmez'], ['Réservez la date', 'On fête ensemble\nToute la famille est invitée', 'Au plaisir de vous voir'], ['C’est ce soir', 'Musique, repas et bonne compagnie', 'Venez']] },
    { id: 'chesed', n: 'Hessed et dons', style: 'hearts', pal: 'red', icon: 'heart', msgs: [
      ['Aidons ensemble', 'Une famille du quartier a besoin de nous\nChaque shekel compte', 'Je participe'], ['Un coup de main ?', 'Bénévoles recherchés\nune heure par semaine', 'Écrivez-nous'], ['Merci du fond du cœur', 'Grâce à vous\nle projet continue', 'Faites suivre']] },
    { id: 'group', n: 'Groupe WhatsApp', style: 'confetti', pal: 'green', icon: 'chat', msgs: [
      ['Bienvenue !', 'Ravis de vous accueillir\nIci on s’entraide', 'Présentez-vous'], ['Rappel', 'Demain à 19 h 00\nréunion de parents', 'Confirmez la lecture'], ['Règles du groupe', 'Ni pub ni chaînes\nOn se parle avec respect', 'Merci à tous']] },
    { id: 'biz', n: 'Commerce : service, horaires', style: 'rays', pal: 'orange', icon: 'check', msgs: [
      ['Une réparation ?', 'On vient chez vous\nDevis gratuit', 'Appelez'], ['Frais chaque matin', 'Halot et pâtisseries\nCommandes jusqu’à jeudi', 'Commandez par WhatsApp'], ['Nouveaux horaires', 'Ouvert aussi samedi soir\nAu plaisir de vous voir', 'Passez nous voir']] },
    { id: 'torah', n: 'Cours et étude de Torah', style: 'letters', pal: 'night', icon: 'book', msgs: [
      ['Venez étudier', 'Cours hebdomadaire\nà la synagogue', 'Je viens'], ['Étudions ensemble', 'Chacun prend un chapitre\net on finit le livre', 'Choisir un chapitre'], ['Siyoum d’un traité !', 'Venez vous réjouir', 'Avec joie']] },
    { id: 'sale', n: 'Promo et vente', style: 'burst', pal: 'sun', icon: 'bolt', msgs: [
      ['Promo !', '1+1 sur tout\njusqu’à jeudi seulement', 'Commander'], ['50 % de remise', 'Sur toute la collection\njusqu’à épuisement', 'Vite !'], ['Livraison gratuite', 'Sur toute commande cette semaine', 'Commandez']] },
    { id: 'call', n: 'Appel à l’action', style: 'letters', pal: 'red', icon: 'flame', msgs: [
      ['C’est le moment !', 'Chacun peut agir\nmême en cinq minutes', 'J’en suis'], ['On a besoin de vous', 'Ensemble, on est forts\nSoyons plus nombreux', 'Rejoindre'], ['Arrêtez-vous un instant', 'Signez et partagez\nChaque voix compte', 'Signer']] },
    { id: 'greet', n: 'Vœux et fêtes', style: 'stars', pal: 'teal', icon: 'spark', msgs: [
      ['Mazal tov !', 'Beaucoup de joie\net de nahat', 'Avec amour'], ['Joyeuses fêtes', 'Une année de lumière\net de santé pour tous', 'De tout cœur'], ['Chabbat chalom', 'Bonne semaine bénie', 'Partagez le vœu']] }
  ];
  var STYLES = { rays: 'Rayons de lumière', confetti: 'Confettis', hearts: 'Cœurs', letters: 'Lettres montantes', burst: 'Explosion promo', stars: 'Ciel étoilé' };

  var b = M.load();
  var st = { cat: 'mizam', style: 'rays', pal: b.pal || 'blue', icon: 'bulb', size: 'story', music: true,
    head: '', msg: '', cta: '', name: b.name || '', contact: b.contact || '' };

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, z) { return clamp((t - a) / (z - a)); }
  function back(p) { var s = 1.9; p -= 1; return p * p * ((s + 1) * p + s) + 1; }
  function rnd(n) { var v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }
  var LEN = 10;

  // ---------- רקעים מונפשים ----------
  var BG = {
    rays: function (W, H, t, p) {
      x.save(); x.translate(W / 2, H * 0.42); x.rotate(t * 0.12); x.globalAlpha = 0.11; x.fillStyle = p.acc;
      var R = Math.max(W, H);
      for (var i = 0; i < 14; i++) { x.rotate(Math.PI / 7); x.beginPath(); x.moveTo(0, 0); x.lineTo(R, -R * 0.07); x.lineTo(R, R * 0.07); x.fill(); }
      x.restore();
    },
    confetti: function (W, H, t, p) {
      var cols = [p.acc, '#ffffff', '#3ee6ff', '#ff5fa2', '#7dff7a'], u = Math.min(W, H) / 100;
      for (var i = 0; i < 90; i++) {
        var y = ((rnd(i) + t * (0.12 + rnd(i + 1) * 0.2)) % 1.1 - 0.05) * H, xx = rnd(i + 2) * W + Math.sin(t * 2 + i) * u * 3;
        x.save(); x.translate(xx, y); x.rotate(t * 3 * (rnd(i + 3) - 0.5) + i); x.fillStyle = cols[i % 5]; x.globalAlpha = 0.85;
        x.fillRect(-u, -u * 0.55, u * 2, u * 1.1 * Math.abs(Math.cos(t * 4 + i))); x.restore();
      }
    },
    hearts: function (W, H, t, p) {
      var u = Math.min(W, H) / 100;
      for (var i = 0; i < 28; i++) {
        var q = (rnd(i) + t * (0.07 + rnd(i + 1) * 0.1)) % 1;
        x.globalAlpha = 0.45 * Math.sin(q * Math.PI);
        M.icon(x, 'heart', rnd(i + 2) * W + Math.sin(t * 1.5 + i) * u * 4, H * (1.08 - q * 1.16), u * (2 + rnd(i + 3) * 5), i % 3 ? '#ffffff' : p.acc);
      }
      x.globalAlpha = 1;
    },
    letters: function (W, H, t, p) {
      var abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', u = Math.min(W, H) / 100;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      for (var i = 0; i < 60; i++) {
        var q = (t * (0.08 + rnd(i) * 0.12) + rnd(i + 9)) % 1;
        x.globalAlpha = 0.55 * Math.sin(q * Math.PI); x.font = '800 ' + u * (3 + rnd(i + 7) * 5) + 'px ' + M.F; x.fillStyle = i % 3 ? p.acc : '#fff';
        x.fillText(abc[i % abc.length], rnd(i + 3) * W, H * (1.05 - q * 1.1));
      }
      x.globalAlpha = 1;
    },
    burst: function (W, H, t, p) {
      var R = Math.max(W, H);
      x.save(); x.translate(W / 2, H * 0.42);
      for (var i = 0; i < 5; i++) {
        var q = (t * 0.55 + i / 5) % 1;
        x.globalAlpha = (1 - q) * 0.45; x.strokeStyle = i % 2 ? '#ffffff' : p.acc; x.lineWidth = R * 0.02 * (1 - q) + 2;
        x.beginPath(); x.arc(0, 0, q * R * 0.75, 0, 7); x.stroke();
      }
      x.globalAlpha = 1; x.restore();
      for (var j = 0; j < 16; j++) {
        var k = (t * 0.4 + rnd(j)) % 1; x.globalAlpha = Math.sin(k * Math.PI) * 0.8;
        M.icon(x, j % 2 ? 'bolt' : 'star', rnd(j + 2) * W, rnd(j + 4) * H, Math.min(W, H) * 0.03, p.acc);
      }
      x.globalAlpha = 1;
    },
    stars: function (W, H, t, p) {
      var u = Math.min(W, H) / 100;
      for (var i = 0; i < 70; i++) {
        x.globalAlpha = 0.2 + 0.7 * Math.abs(Math.sin(t * (1 + rnd(i)) + i));
        M.icon(x, 'spark', rnd(i + 2) * W, rnd(i + 4) * H, u * (0.6 + rnd(i + 5) * 2), i % 4 ? '#ffffff' : p.acc);
      }
      x.globalAlpha = 1;
      var q = (t * 0.35) % 1; x.strokeStyle = 'rgba(255,255,255,' + (1 - q) * 0.8 + ')'; x.lineWidth = u * 0.5;
      x.beginPath(); x.moveTo(W * (1.1 - q * 1.4), H * (0.05 + q * 0.3)); x.lineTo(W * (1.22 - q * 1.4), H * (0.025 + q * 0.3)); x.stroke();
    }
  };

  // ---------- שלוש סצנות: כותרת, מסר, קריאה לפעולה ----------
  function frame(t) {
    var W = cv.width, H = cv.height, p = M.pal(st.pal), u = Math.min(W, H) / 100, wide = W > H;
    var stroke = p.ink === '#ffffff' ? p.b : '#ffffff';
    M.bg(x, W, H, p);
    BG[st.style](W, H, t, p);
    var TW = W * (wide ? 0.8 : 0.86);

    // סצנה 1 (0–3): סמל קופץ וכותרת ענקית
    if (t < 3.2) {
      var out = seg(t, 2.8, 3.2);
      x.save(); x.globalAlpha = 1 - out; x.translate(0, -out * H * 0.1);
      var k = back(seg(t, 0, 0.6));
      M.mark(x, st.icon, W / 2, H * (wide ? 0.24 : 0.28), u * 13 * k * (1 + 0.05 * Math.sin(t * 5)), p.acc);
      var z = back(seg(t, 0.25, 0.85));
      if (z > 0.01) {
        x.translate(W / 2, H * (wide ? 0.62 : 0.53)); x.scale(z, z);
        M.text(x, st.head, 0, 0, { size: u * 19, w: TW, lines: 3, h: H * 0.34, color: p.ink, stroke: stroke });
      }
      x.restore();
    }
    // סצנה 2 (3–6.8): המסר, שורה אחרי שורה
    if (t >= 3 && t < 7) {
      var o2 = seg(t, 6.6, 7);
      x.save(); x.globalAlpha = 1 - o2;
      var f = M.fit(x, st.msg, { size: u * 11, w: TW - u * 4, lines: 6, h: H * 0.55 });
      var y = H * 0.48 - f.height / 2 + f.lh / 2;
      f.lines.forEach(function (line, i) {
        var a = seg(t, 3.1 + i * 0.4, 3.6 + i * 0.4); if (!a) return;
        var dx = (1 - back(a)) * W * (i % 2 ? -1 : 1);
        x.font = '800 ' + f.size + 'px ' + M.F;
        var bw = x.measureText(line).width + u * 8, cy = y + i * f.lh;
        x.fillStyle = i % 2 ? p.acc : '#ffffff';
        M.roundRect(x, W / 2 - bw / 2 + dx, cy - f.lh * 0.46, bw, f.lh * 0.92, u * 2.5); x.fill();
        x.fillStyle = i % 2 && p.id === 'sun' ? '#ffffff' : '#14141c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillText(line, W / 2 + dx, cy);
      });
      x.restore();
    }
    // סצנה 3 (6.8–10): שם, כפתור פועם ופרטי קשר
    if (t >= 6.8) {
      var a3 = back(seg(t, 6.8, 7.4));
      M.mark(x, st.icon, W / 2, H * (wide ? 0.17 : 0.22), u * 9 * a3, p.acc);
      x.save(); x.translate(W / 2, H * (wide ? 0.4 : 0.39)); x.scale(a3, a3);
      M.text(x, st.name || st.head, 0, 0, { size: u * 13, w: TW, lines: 2, h: H * 0.2, color: p.ink, stroke: stroke });
      x.restore();
      var bt = back(seg(t, 7.3, 7.9));
      if (bt > 0.01) {
        var pulse = 1 + 0.045 * Math.sin(Math.max(0, t - 7.9) * 7);
        x.save(); x.translate(W / 2, H * (wide ? 0.66 : 0.6)); x.scale(bt * pulse, bt * pulse);
        var cf = M.fit(x, st.cta, { size: u * 9, w: TW - u * 12, lines: 1 });
        x.font = '800 ' + cf.size + 'px ' + M.F;
        var w = x.measureText(st.cta).width + u * 14, h = cf.size * 1.9;
        x.fillStyle = p.acc; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = u * 3; x.shadowOffsetY = u;
        M.roundRect(x, -w / 2, -h / 2, w, h, h / 2); x.fill(); x.shadowColor = 'transparent';
        M.text(x, st.cta, 0, 0, { size: cf.size, w: w, lines: 1, color: p.id === 'sun' || p.id === 'clean' ? '#ffffff' : '#14141c' });
        x.restore();
      }
      x.globalAlpha = seg(t, 8, 8.5);
      M.text(x, st.contact, W / 2, H * (wide ? 0.86 : 0.76), { size: u * 5.5, w: TW, lines: 2, color: p.ink });
      x.globalAlpha = 1;
    }
    // פס התקדמות
    x.fillStyle = p.acc; x.fillRect(W * (1 - t / LEN), H - u, W * t / LEN, u);
  }

  // ---------- מוזיקה: מקצב קצר שנוצר כאן ב-WebAudio ----------
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function music(ac, dest, t0) {
    var master = ac.createGain(); master.gain.setValueAtTime(0.7, t0); master.gain.setValueAtTime(0.7, t0 + LEN - 1.2); master.gain.linearRampToValueAtTime(0, t0 + LEN); master.connect(dest);
    var nodes = [];
    function note(m, at, len, vol, type) {
      var o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.02); g.gain.exponentialRampToValueAtTime(0.001, at + len);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + len + 0.05); nodes.push(o);
    }
    var slow = st.cat === 'torah' || st.cat === 'greet' || st.cat === 'chesed', beat = slow ? 0.6 : 0.42;
    var CH = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]];
    for (var i = 0, at = t0; at < t0 + LEN - 0.3; i++, at += beat) {
      var c = CH[Math.floor(i / 4) % 4];
      note(c[0] - 24, at, beat * 0.9, 0.22, 'sine');
      note(c[i % 3] + 12, at, beat * 0.8, 0.09, 'triangle');
      note(c[(i + 1) % 3] + 12, at + beat / 2, beat * 0.5, 0.06, 'triangle');
      if (i % 4 === 0) c.forEach(function (m) { note(m, at, beat * 3.8, 0.045, 'sine'); });
    }
    return function () { nodes.forEach(function (o) { try { o.stop(); } catch (e) {} }); try { master.disconnect(); } catch (e) {} };
  }
  function audioCtx() { var A = window.AudioContext || window.webkitAudioContext; return A ? new A() : null; }

  // ---------- תצוגה מקדימה ----------
  var raf = 0, busy = false, start = 0, sound = null;
  function loop(now) {
    if (busy) return;
    var t = ((now - start) / 1000) % (LEN + 1);
    frame(Math.min(t, LEN - 0.001));
    raf = requestAnimationFrame(loop);
  }
  function stopSound() { if (sound) { sound.stop(); sound.ac.close(); sound = null; } }
  function restart() {
    if (busy) return;
    cancelAnimationFrame(raf); stopSound();
    var s = SIZES[st.size]; if (cv.width !== s[0] || cv.height !== s[1]) { cv.width = s[0]; cv.height = s[1]; }
    start = performance.now(); raf = requestAnimationFrame(loop);
  }

  // ---------- הקלטה ----------
  function mime() {
    if (!window.MediaRecorder || !cv.captureStream) return null;
    var list = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (var i = 0; i < list.length; i++) if (MediaRecorder.isTypeSupported(list[i])) return list[i];
    return '';
  }
  // שעון בתוך Worker: ממשיך לתקתק גם כשהדפדפן מאט טיימרים, כך שההקלטה לא נתקעת
  function ticker(fn) {
    try {
      var url = URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},33)'], { type: 'text/javascript' }));
      var w = new Worker(url); w.onmessage = fn; return function () { w.terminate(); URL.revokeObjectURL(url); };
    } catch (e) { var iv = setInterval(fn, 33); return function () { clearInterval(iv); }; }
  }
  function record(onProgress) {
    var m = mime(); if (m === null) return Promise.resolve(null);
    return new Promise(function (res) {
      busy = true; cancelAnimationFrame(raf); stopSound(); frame(0);
      var probe = cv.captureStream(0), vt = probe.getVideoTracks()[0], manual = !!(vt && vt.requestFrame);
      var stream = manual ? probe : cv.captureStream(30), a = null, dest = null, snd = null;
      var grab = manual ? function () { vt.requestFrame(); } : function () {};
      if (st.music && (a = audioCtx())) {
        a.resume && a.resume();
        dest = a.createMediaStreamDestination();
        try { var keep = a.createConstantSource(); keep.offset.value = 0; keep.connect(dest); keep.start(); } catch (e) {}
        dest.stream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
      }
      var rec = new MediaRecorder(stream, m ? { mimeType: m, videoBitsPerSecond: 4000000 } : { videoBitsPerSecond: 4000000 }), parts = [];
      var t0 = 0, stopT, hidden = false;
      rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
      rec.onstop = function () {
        var type = (rec.mimeType || m || 'video/webm').split(';')[0];
        snd && snd(); a && a.close(); stream.getTracks().forEach(function (tr) { tr.stop(); });
        document.removeEventListener('visibilitychange', vis); busy = false;
        res(hidden ? { hidden: true } : { blob: new Blob(parts, { type: type }), ext: type.indexOf('mp4') > -1 ? 'mp4' : 'webm' });
      };
      // אם עוברים לאפליקציה אחרת באמצע, הדפדפן מפסיק לצלם – עוצרים ומבקשים ליצור שוב
      function vis() { if (document.visibilityState === 'hidden' && rec.state !== 'inactive') { hidden = true; stopT(); rec.stop(); } }
      document.addEventListener('visibilitychange', vis);
      // ההקלטה מתחילה מושהית מבחינת התוכן: ממשיכים לאנימציה מיד, בלי לחכות לחלק הראשון (זה הוסיף שניות של מסך ריק)
      rec.start(200);
      if (dest) snd = music(a, dest, a.currentTime + 0.05);
      t0 = performance.now(); frame(0.6); grab();
      stopT = ticker(function () {
        if (rec.state === 'inactive') return;
        var t = (performance.now() - t0) / 1000;
        frame(Math.min(t + 0.6, LEN - 0.001)); grab(); onProgress(Math.min(1, t / LEN));
        if (t >= LEN - 0.4) { stopT(); rec.stop(); }
      });
    });
  }

  // ---------- טופס ----------
  function cat() { return CATS.filter(function (c) { return c.id === st.cat; })[0]; }
  function setMsg(i) {
    var m = cat().msgs[i];
    st.head = $('an-head').value = m[0]; st.msg = $('an-msg').value = m[1]; st.cta = $('an-cta').value = m[2];
    [].forEach.call($('an-msgs').children, function (b2, k) { b2.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    restart();
  }
  function setCat(id, keepLook) {
    st.cat = id; var c = cat();
    if (!keepLook) { st.style = c.style; st.pal = c.pal; st.icon = c.icon; pickers(); }
    M.picker($('an-msgs'), c.msgs.map(function (m, i) { return { id: i, label: m[0] + ' – ' + m[1].split('\n')[0] }; }), 0, setMsg);
    setMsg(0);
  }
  function pickers() {
    M.picker($('an-styles'), Object.keys(STYLES).map(function (k) { return { id: k, label: STYLES[k] }; }), st.style, function (v) { st.style = v; restart(); });
    M.palettePicker($('an-pals'), st.pal, function (v) { st.pal = v; M.save({ pal: v }); restart(); });
    M.iconPicker($('an-icons'), st.icon, function (v) { st.icon = v; M.save({ icon: v }); restart(); });
  }
  M.picker($('an-cats'), CATS.map(function (c) { return { id: c.id, label: c.n }; }), st.cat, function (v) { setCat(v); });
  ['head', 'msg', 'cta', 'name', 'contact'].forEach(function (k) {
    var el = $('an-' + k); if (k === 'name' || k === 'contact') el.value = st[k];
    el.addEventListener('input', function () { st[k] = el.value; if (k === 'name' || k === 'contact') { var o = {}; o[k] = el.value; M.save(o); } });
  });
  M.logoInput($('an-logo'), $('an-logo-x'), function () { restart(); });
  $('an-size').addEventListener('change', function () { st.size = this.value; restart(); });
  $('an-music').addEventListener('change', function () { st.music = this.checked; });
  $('an-again').addEventListener('click', function () {
    restart(); var a = st.music && audioCtx();
    if (a) { var stop = music(a, a.destination, a.currentTime + 0.05); sound = { ac: a, stop: stop }; }
  });

  var last = null;
  $('an-make').addEventListener('click', function () {
    if (busy) return;
    var btn = this, status = $('an-status'), done = $('an-done');
    btn.disabled = true; done.hidden = true; status.textContent = 'Création de la vidéo… laissez l’écran allumé';
    record(function (q) { status.textContent = 'Création de la vidéo… ' + Math.round(q * 100) + '% (laissez l’écran allumé)'; }).then(function (r) {
      btn.disabled = false; restart();
      if (!r) { status.textContent = 'Ce navigateur ne sait pas enregistrer de vidéo. Ouvrez la page dans Chrome ou Safari à jour.'; return; }
      if (r.hidden) { status.textContent = 'La préparation s’est arrêtée car vous avez quitté la page. Recliquez et laissez l’écran allumé.'; return; }
      last = { blob: r.blob, name: 'animation-hakelim.' + r.ext };
      var v = $('an-video'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(r.blob);
      status.textContent = 'La vidéo est prête (' + (r.blob.size / 1048576).toFixed(1) + ' MB, ' + r.ext + ').';
      done.hidden = false; M.event('video_made', { cat: st.cat });
    });
  });
  $('an-dl').addEventListener('click', function () { if (last) { M.saveBlob(last.blob, last.name); M.event('file_download', { file: last.name }); } });
  $('an-share').addEventListener('click', function () { if (last) M.shareBlob(last.blob, last.name); });
  $('an-png').addEventListener('click', function () {
    cancelAnimationFrame(raf); frame(9.2); M.png(cv, 'animation-hakelim.png'); setTimeout(restart, 1500);
  });

  M.fontsReady().then(function () { setCat('mizam'); });
  window.MizamAnim = { frame: frame, record: record, state: st };
})();
