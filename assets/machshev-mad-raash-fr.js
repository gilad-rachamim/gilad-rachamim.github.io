// מד רעש / מד דציבל (/kelim/machshev/mad-raash/) – עוצמת הקול מהמיקרופון, בדפדפן בלבד.
// המיקרופון נפתח בלי סינון רעשים, בלי ביטול הד ובלי הגברה אוטומטית (אחרת המספרים "מתיישרים").
// החישוב: RMS של הדגימות → dBFS → הערכת dB לפי BASE + כיול ידני. ממוצע אנרגטי (Leq), שיא ומינימום.
// הקול לא מוקלט ולא נשלח; מדידות שמורות רק במכשיר (localStorage).
// מדידה: window.toolUsed – start / save / calibrate, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  var $ = function (id) { return document.getElementById(id); };
  if (!$('nr-go')) return;
  var KEY = 'kelim-machshev-mad-raash', BASE = 97;
  var done = {}, ctx = null, stream = null, an = null, buf = null, raf = 0, tick = 0;
  var pts = [], sumE = 0, nE = 0, mx = -1, mn = 999, t0 = 0, fast = null, demo = true;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_mad_raash', { action: x }); }
  function st() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var S = st(); var off = typeof S.off === 'number' ? S.off : 0;
  function desc(d) {
    return d < 30 ? L10N({ he: 'Très calme – comme un murmure', es: 'Muy silencioso: como un susurro', fr: 'Très calme : comme un murmure' }) : d < 40 ? L10N({ he: 'Calme – une chambre la nuit', es: 'Silencioso: un dormitorio de noche', fr: 'Calme : chambre la nuit' }) : d < 50 ? L10N({ he: 'Une bibliothèque, un frigo qui bourdonne', es: 'Biblioteca, zumbido de un refrigerador', fr: 'Bibliothèque, réfrigérateur qui ronronne' }) :
      d < 60 ? L10N({ he: 'Un bureau calme, pluie légère', es: 'Oficina tranquila, lluvia ligera', fr: 'Bureau calme, pluie légère' }) : d < 70 ? L10N({ he: 'Conversation normale, télévision', es: 'Conversación normal, televisión', fr: 'Conversation normale, télévision' }) : d < 80 ? L10N({ he: 'Un aspirateur, une rue animée', es: 'Aspiradora, calle concurrida', fr: 'Aspirateur, rue animée' }) :
      d < 85 ? L10N({ he: 'Trafic dense, restaurant bruyant', es: 'Tráfico pesado, restaurante ruidoso', fr: 'Circulation dense, restaurant bruyant' }) : d < 100 ? L10N({ he: '⚠️ Fort : une perceuse, une moto – une exposition prolongée abîme l\'ouïe', es: '⚠️ Fuerte: taladro, motocicleta. Una exposición prolongada daña la audición', fr: '⚠️ Fort : perceuse, moto – une exposition prolongée abîme l’audition' }) : L10N({ he: '⛔ Très fort : un concert, une scie – nocif en quelques minutes seulement', es: '⛔ Muy fuerte: concierto, sierra. Hace daño en pocos minutos', fr: '⛔ Très fort : concert, scie – nocif dès quelques minutes' });
  }
  function cls(d) { return d < 60 ? 'q' : d < 85 ? 'm' : 'h'; }
  function show(now) {
    $('nr-now').textContent = Math.round(now);
    $('nr-desc').textContent = desc(now);
    $('nr-gauge').className = 'nr-gauge ' + cls(now);
    $('nr-bar').style.width = Math.max(0, Math.min(100, (now - 20) / 100 * 100)) + '%';
    $('nr-avg').textContent = nE ? Math.round(10 * Math.log10(sumE / nE)) : '–';
    $('nr-max').textContent = mx >= 0 ? Math.round(mx) : '–';
    $('nr-min').textContent = mn < 999 ? Math.round(mn) : '–';
    var s = Math.round((performance.now() - t0) / 1000);
    $('nr-time').textContent = demo ? '1:00' : Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
  }
  function graph() {
    var cv = $('nr-cv'), w = cv.clientWidth || 320, h = 130, dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    function y(d) { return h - (Math.max(20, Math.min(120, d)) - 20) / 100 * h; }
    c.font = '11px system-ui, sans-serif'; c.fillStyle = '#9a8c70';
    [40, 60, 85, 100].forEach(function (d) {
      c.strokeStyle = d === 85 ? 'rgba(240,120,80,.7)' : 'rgba(154,140,112,.35)'; c.setLineDash(d === 85 ? [5, 4] : [2, 4]);
      c.beginPath(); c.moveTo(0, y(d)); c.lineTo(w, y(d)); c.stroke(); c.fillText(d + ' dB', 4, y(d) - 3);
    });
    c.setLineDash([]);
    if (pts.length < 2) return;
    var N = 240, dx = w / (N - 1), start = Math.max(0, pts.length - N);
    c.strokeStyle = '#d8b25a'; c.lineWidth = 2; c.beginPath();
    for (var i = start; i < pts.length; i++) { var x = (i - start) * dx; if (i === start) c.moveTo(x, y(pts[i])); else c.lineTo(x, y(pts[i])); }
    c.stroke();
  }
  // דוגמה בכניסה: דקה של שיחה בחדר (נתונים קבועים, לא מדידה)
  function sample() {
    pts = []; sumE = 0; nE = 0; mx = -1; mn = 999;
    for (var i = 0; i < 240; i++) {
      var d = 44 + 4 * Math.sin(i / 7) + (i > 60 && i < 150 ? 17 + 5 * Math.sin(i / 2.3) : 0) + (i === 175 ? 20 : 0);
      pts.push(d); sumE += Math.pow(10, d / 10); nE++; mx = Math.max(mx, d); mn = Math.min(mn, d);
    }
    t0 = performance.now(); show(pts[pts.length - 1]); graph();
  }
  function loop() {
    an.getFloatTimeDomainData(buf);
    var s = 0; for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    var rms = Math.sqrt(s / buf.length), d = 20 * Math.log10(Math.max(rms, 1e-7)) + BASE + off;
    d = Math.max(15, d);
    var e = Math.pow(10, d / 10);
    fast = fast == null ? e : fast + (e - fast) * 0.3;           // החלקה "מהירה" (~125 מ"ש)
    sumE += e; nE++; if (d > mx) mx = d;
    if (++tick % 6 === 0) {                                       // ~10 פעמים בשנייה
      var now = 10 * Math.log10(fast);
      if (performance.now() - t0 > 600 && now < mn) mn = now;
      pts.push(now); if (pts.length > 2400) pts.shift();
      show(now); if (tick % 12 === 0) graph();
    }
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg(L10N({ he: 'Ce navigateur n\'autorise pas l\'accès au microphone. Essayez une version récente de Chrome, Safari ou Firefox.', es: 'Este navegador no permite acceder al micrófono. Pruebe con Chrome, Safari o Firefox actualizados.', fr: 'Ce navigateur n’autorise pas l’accès au microphone. Essayez avec Chrome, Safari ou Firefox à jour.' }), true); return; }
    msg(L10N({ he: 'Demande d\'autorisation du microphone…', es: 'Solicitando permiso para el micrófono…', fr: 'Demande d’autorisation du microphone…' }));
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      stream = s; var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
      var src = ctx.createMediaStreamSource(s); an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
      buf = new Float32Array(an.fftSize);
      demo = false; pts = []; sumE = 0; nE = 0; mx = -1; mn = 999; fast = null; tick = 0; t0 = performance.now();
      $('nr-go').hidden = true; $('nr-stop').hidden = false; $('nr-save').hidden = false;
      msg(L10N({ he: '🎤 Mesure en cours. Tenez le téléphone à hauteur d\'oreille sans couvrir le micro. Aucun son n\'est enregistré.', es: '🎤 Midiendo. Sostenga el teléfono a la altura del oído, sin tapar el micrófono. El sonido no se graba.', fr: '🎤 Mesure en cours. Tenez le téléphone à hauteur d’oreille, sans couvrir le microphone. Le son n’est pas enregistré.' }));
      $('nr-tool').setAttribute('data-live', '1');
      used('start'); loop();
    }).catch(function (e) {
      msg(e && e.name === 'NotAllowedError' ? L10N({ he: 'L\'autorisation du microphone n\'a pas été accordée. Touchez l\'icône de cadenas à côté de l\'adresse, autorisez le microphone et réessayez.', es: 'No se permitió usar el micrófono. Toque el candado junto a la dirección, permita el micrófono e inténtelo de nuevo.', fr: 'Microphone non autorisé. Cliquez sur le cadenas à côté de l’adresse, autorisez le microphone et réessayez.' }) :
        L10N({ he: 'Aucun microphone utilisable n\'a été trouvé (', es: 'No se encontró un micrófono que se pueda usar (', fr: 'Aucun microphone utilisable n’a été trouvé (' }) + (e && e.name || L10N({ he: 'erreur', es: 'error', fr: 'erreur' })) + ').', true);
    });
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (ctx) ctx.close(); stream = null; ctx = null;
    $('nr-go').hidden = false; $('nr-go').textContent = L10N({ he: '🎤 Mesurer à nouveau', es: '🎤 Medir otra vez', fr: '🎤 Mesurer à nouveau' }); $('nr-stop').hidden = true;
    $('nr-tool').removeAttribute('data-live');
    msg(L10N({ he: 'Mesure arrêtée. Vous pouvez l\'enregistrer dans la liste avec la date et l\'heure.', es: 'La medición se detuvo. Puede guardarla en la lista con la fecha y la hora.', fr: 'Mesure arrêtée. Vous pouvez l’enregistrer dans la liste avec la date et l’heure.' }));
    graph();
  }
  function msg(t, warn) { var m = $('nr-msg'); m.textContent = t; m.className = 'kd-plan' + (warn ? ' warn' : ''); }
  function logRender() {
    var L = st().log || [], ul = $('nr-log'); ul.textContent = '';
    $('nr-logbox').hidden = !L.length;
    L.slice(0, 20).forEach(function (r) {
      var li = document.createElement('li');
      li.textContent = new Date(r.t).toLocaleString('fr-FR', { day: 'numeric', month: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit' }) +
        L10N({ he: ' · moyenne ', es: ' · promedio ', fr: ' · moyenne ' }) + r.a + L10N({ he: ' · crête ', es: ' · máximo ', fr: ' · pic ' }) + r.m + L10N({ he: ' décibels · ', es: ' decibeles · ', fr: ' dB · ' }) + r.s + L10N({ he: ' secondes', es: ' segundos', fr: ' secondes' }) + (r.n ? ' · ' + r.n : '');
      ul.appendChild(li);
    });
  }
  $('nr-go').addEventListener('click', start);
  $('nr-stop').addEventListener('click', stop);
  $('nr-save').addEventListener('click', function () {
    if (!nE || demo) return;
    var o = st(); o.log = o.log || [];
    o.log.unshift({ t: Date.now(), a: Math.round(10 * Math.log10(sumE / nE)), m: Math.round(mx), s: Math.round((performance.now() - t0) / 1000), n: ($('nr-note').value || '').slice(0, 40) });
    o.log = o.log.slice(0, 50); put(o); logRender(); used('save');
    msg(L10N({ he: '✅ Enregistré dans la liste ci-dessous, avec la date et l\'heure.', es: '✅ Se guardó en la lista de abajo, con la fecha y la hora.', fr: '✅ Enregistré dans la liste ci-dessous, avec la date et l’heure.' }));
  });
  $('nr-copy').addEventListener('click', function () {
    var t = Array.prototype.map.call($('nr-log').children, function (li) { return li.textContent; }).join('\n') + L10N({ he: '\n(Mesuré sur téléphone – estimation seulement, hakelim.com)', es: '\n(Medición con el teléfono: solo una estimación, hakelim.com)', fr: '\\n(mesure au téléphone : estimation uniquement, hakelim.com)' });
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = L10N({ he: '✅ Copié', es: '✅ Copiado', fr: '✅ Copié' }); }).catch(function () { window.prompt(L10N({ he: 'Pour copier :', es: 'Para copiar:', fr: 'À copier :' }), t); });
  });
  $('nr-clear').addEventListener('click', function () { var o = st(); delete o.log; put(o); logRender(); });
  var R = $('nr-off');
  function offShow() { $('nr-offv').textContent = (off > 0 ? '+' : '') + off; }
  R.value = off; offShow();
  R.addEventListener('input', function () { off = parseInt(R.value, 10) || 0; offShow(); var o = st(); o.off = off; put(o); used('calibrate'); });
  window.addEventListener('resize', graph);
  document.addEventListener('visibilitychange', function () { if (document.hidden && raf) stop(); });
  sample(); logRender();
})();
