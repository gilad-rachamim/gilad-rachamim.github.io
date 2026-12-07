// "לצלם דף ולשמוע": צילום של דף מספר -> זיהוי הטקסט בטלפון (tesseract.js) -> הקראה בקול של המכשיר.
// הכול בחינם ובמכשיר: שום תמונה לא עולה לשרת. נבנה לאנשים שמתקשים לראות: כפתורים ענקיים והודעות בקול.
(function () {
  'use strict';
  var box = document.getElementById('tz');
  if (!box) return;
  if (/[?&]tzilum=1/.test(location.search)) document.documentElement.classList.add('tz-only');
  var $ = function (id) { return document.getElementById(id); };
  var V = location.origin + '/assets/vendor/tesseract/';
  var file = $('tz-file'), pick = $('tz-pick'), status = $('tz-status'), ctl = $('tz-ctl'), bPlay = $('tz-play'),
      bAgain = $('tz-again'), bSlow = $('tz-slow'), bFast = $('tz-fast'), out = $('tz-text');
  var synth = window.speechSynthesis || null;
  var parts = [], at = 0, token = 0, playing = false, rate = 0.9, worker = null, busy = false;

  function utter(text) {
    var u = new SpeechSynthesisUtterance(text);
    var he = synth.getVoices().filter(function (v) { return /^(he|iw)/i.test(v.lang); });
    u.lang = 'he-IL'; if (he[0]) u.voice = he[0];
    u.rate = rate;
    return u;
  }
  // הודעה שגם נכתבת בגדול וגם נאמרת בקול
  function tell(text, silent) {
    status.textContent = text;
    if (!silent && synth) { synth.cancel(); synth.speak(utter(text)); }
  }
  function setPlay(on) {
    playing = on;
    bPlay.textContent = on ? '⏸ לעצור' : '▶ להקריא';
  }
  function stop() { token++; setPlay(false); if (synth) synth.cancel(); }
  function speak() {
    if (!synth) { tell('בטלפון הזה אין קול הקראה. הטקסט מופיע כאן למטה.', true); return; }
    synth.cancel();
    var mine = ++token;
    setPlay(true);
    (function next() {
      if (mine !== token) return;
      if (at >= parts.length) { at = 0; setPlay(false); tell('הדף נגמר. לדף הבא לוחצים על הכפתור הגדול למעלה.'); return; }
      var u = utter(parts[at]);
      u.onend = function () { if (mine !== token) return; at++; next(); };
      u.onerror = function (e) { if (mine !== token) return; setPlay(false); if (e.error !== 'interrupted' && e.error !== 'canceled') tell('ההקראה נעצרה. לוחצים על להקריא.', true); };
      synth.speak(u);
    })();
  }
  // משפטים קצרים: קול המכשיר נקטע בטקסט ארוך
  function split(text) {
    var res = [];
    (text.match(/[^.!?:;]+[.!?:;]*/g) || []).forEach(function (s) {
      s = s.trim();
      while (s.length > 170) { var i = s.lastIndexOf(' ', 170); if (i < 60) i = 170; res.push(s.slice(0, i)); s = s.slice(i).trim(); }
      if (/[א-תA-Za-z0-9]/.test(s)) res.push(s);
    });
    return res;
  }
  // מחבר שורות לטקסט רציף, ומשמיט שברי זיהוי (שוליים, כתמים)
  function tidy(data) {
    var lines = (data.lines && data.lines.length) ? data.lines.filter(function (l) { return l.confidence >= 40; }).map(function (l) { return l.text; }) : String(data.text || '').split('\n');
    return lines.map(function (l) { return l.replace(/[|_~^<>{}\[\]\\]+/g, ' ').replace(/\s+/g, ' ').trim(); })
      .filter(function (l) { return (l.match(/[א-תA-Za-z]/g) || []).length >= 2; })
      .join('\n').replace(/([א-ת])-\n/g, '$1').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function script(src) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error('load')); }; document.head.appendChild(s); });
  }
  function getWorker(onp) {
    if (worker) return Promise.resolve(worker);
    return (window.Tesseract ? Promise.resolve() : script(V + 'tesseract.min.js')).then(function () {
      return window.Tesseract.createWorker('heb', 1, { workerPath: V + 'worker.min.js', corePath: V + 'core/', langPath: V + 'lang', gzip: true,
        logger: function (m) { if (m && m.status === 'recognizing text') onp(m.progress); } });
    }).then(function (w) { worker = w; return w; });
  }
  function prep(f) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var L = Math.max(im.naturalWidth, im.naturalHeight), k = L > 2600 ? 2600 / L : Math.min(3, Math.max(1, 2000 / L));
        var c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.filter = 'grayscale(1) contrast(1.25)'; g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c);
      };
      im.onerror = function () { URL.revokeObjectURL(u); bad(new Error('img')); };
      im.src = u;
    });
  }
  function read(f) {
    if (!f || busy) return;
    busy = true; stop(); ctl.hidden = true; out.textContent = ''; pick.disabled = true;
    tell('קיבלתי את התמונה. קורא את הדף, זה לוקח כמה שניות.');
    var last = -1;
    prep(f).then(function (c) {
      return getWorker(function (p) { var n = Math.floor(p * 4) * 25; if (n !== last && n > 0 && n < 100) { last = n; tell('קורא את הדף: ' + n + ' אחוז', true); } })
        .then(function (w) { return w.recognize(c); });
    }).then(function (r) {
      var text = tidy(r.data);
      if (text.length < 15 || r.data.confidence < 40) { tell('לא הצלחתי לקרוא את הדף. מצלמים שוב: באור טוב, הדף ישר, וכל הדף בתוך התמונה.'); return; }
      parts = split(text); at = 0; out.textContent = text; ctl.hidden = false;
      status.textContent = 'מקריא את הדף';
      speak();
      try { window.toolUsed && window.toolUsed('hakraa', { how: 'photo' }); } catch (e) {}
    }).catch(function (e) {
      tell(e && e.message === 'load' ? 'אין חיבור לאינטרנט. בודקים את החיבור ומנסים שוב.' : 'לא הצלחתי לפתוח את התמונה. מצלמים שוב.');
    }).then(function () { busy = false; pick.disabled = false; });
  }
  // דפדפנים בטלפון מתירים קול רק אחרי לחיצה: "מעירים" את הקול בלחיצה עצמה
  function wake() { if (synth) { synth.cancel(); synth.speak(utter(' ')); } }
  pick.addEventListener('click', function () { stop(); wake(); file.click(); });
  file.addEventListener('change', function () { read(file.files[0]); file.value = ''; });
  bPlay.addEventListener('click', function () { if (playing) { stop(); status.textContent = 'נעצר'; } else { status.textContent = 'מקריא את הדף'; speak(); } });
  bAgain.addEventListener('click', function () { at = 0; status.textContent = 'מקריא מההתחלה'; speak(); });
  function speed(d) { rate = Math.min(1.8, Math.max(0.5, Math.round((rate + d) * 100) / 100)); if (playing) speak(); else tell(d < 0 ? 'לאט יותר' : 'מהר יותר'); }
  bSlow.addEventListener('click', function () { speed(-0.15); });
  bFast.addEventListener('click', function () { speed(0.15); });
  window.addEventListener('pagehide', stop);
})();
