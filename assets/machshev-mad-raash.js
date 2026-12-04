// מד רעש / מד דציבל (/kelim/machshev/mad-raash/) – עוצמת הקול מהמיקרופון, בדפדפן בלבד.
// המיקרופון נפתח בלי סינון רעשים, בלי ביטול הד ובלי הגברה אוטומטית (אחרת המספרים "מתיישרים").
// החישוב: RMS של הדגימות → dBFS → הערכת dB לפי BASE + כיול ידני. ממוצע אנרגטי (Leq), שיא ומינימום.
// הקול לא מוקלט ולא נשלח; מדידות שמורות רק במכשיר (localStorage).
// מדידה: window.toolUsed – start / save / calibrate, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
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
    return d < 30 ? 'שקט מאוד – כמו לחישה' : d < 40 ? 'שקט – חדר שינה בלילה' : d < 50 ? 'ספרייה, מקרר מזמזם' :
      d < 60 ? 'משרד שקט, גשם קל' : d < 70 ? 'שיחה רגילה, טלוויזיה' : d < 80 ? 'שואב אבק, רחוב סואן' :
      d < 85 ? 'תנועה כבדה, מסעדה רועשת' : d < 100 ? '⚠️ חזק: מקדחה, אופנוע – חשיפה ארוכה מזיקה לשמיעה' : '⛔ חזק מאוד: הופעה, מסור – מזיק כבר אחרי דקות';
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
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg('הדפדפן הזה לא מאפשר גישה למיקרופון. נסו בכרום, בספארי או בפיירפוקס מעודכנים.', true); return; }
    msg('מבקשים אישור למיקרופון…');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      stream = s; var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
      var src = ctx.createMediaStreamSource(s); an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
      buf = new Float32Array(an.fftSize);
      demo = false; pts = []; sumE = 0; nE = 0; mx = -1; mn = 999; fast = null; tick = 0; t0 = performance.now();
      $('nr-go').hidden = true; $('nr-stop').hidden = false; $('nr-save').hidden = false;
      msg('🎤 מודדים. מחזיקים את הטלפון בגובה האוזן, בלי לכסות את המיקרופון. הקול לא מוקלט.');
      $('nr-tool').setAttribute('data-live', '1');
      used('start'); loop();
    }).catch(function (e) {
      msg(e && e.name === 'NotAllowedError' ? 'לא ניתן אישור למיקרופון. לוחצים על סמל המנעול ליד הכתובת, מאשרים מיקרופון ומנסים שוב.' :
        'לא נמצא מיקרופון שאפשר להשתמש בו (' + (e && e.name || 'שגיאה') + ').', true);
    });
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (ctx) ctx.close(); stream = null; ctx = null;
    $('nr-go').hidden = false; $('nr-go').textContent = '🎤 למדוד שוב'; $('nr-stop').hidden = true;
    $('nr-tool').removeAttribute('data-live');
    msg('המדידה נעצרה. אפשר לשמור אותה לרשימה עם התאריך והשעה.');
    graph();
  }
  function msg(t, warn) { var m = $('nr-msg'); m.textContent = t; m.className = 'kd-plan' + (warn ? ' warn' : ''); }
  function logRender() {
    var L = st().log || [], ul = $('nr-log'); ul.textContent = '';
    $('nr-logbox').hidden = !L.length;
    L.slice(0, 20).forEach(function (r) {
      var li = document.createElement('li');
      li.textContent = new Date(r.t).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit' }) +
        ' · ממוצע ' + r.a + ' · שיא ' + r.m + ' דציבל · ' + r.s + ' שניות' + (r.n ? ' · ' + r.n : '');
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
    msg('✅ נשמר לרשימה למטה, עם התאריך והשעה.');
  });
  $('nr-copy').addEventListener('click', function () {
    var t = Array.prototype.map.call($('nr-log').children, function (li) { return li.textContent; }).join('\n') + '\n(מדידה בטלפון – הערכה בלבד, hakelim.com)';
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✅ הועתק'; }).catch(function () { window.prompt('להעתקה:', t); });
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
