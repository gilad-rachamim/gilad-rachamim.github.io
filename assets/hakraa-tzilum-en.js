// "לצלם דף ולשמוע": צילום, תמונות או קובץ -> זיהוי הטקסט בטלפון (hakraa-ocr.js) -> הקראה בקול של המכשיר.
// הכול בחינם ובמכשיר: שום תמונה לא עולה לשרת. נבנה לאנשים שמתקשים לראות: כפתורים ענקיים והודעות בקול.
(function () {
  'use strict';
  var box = document.getElementById('tz');
  if (!box) return;
  if (/[?&]tzilum=1/.test(location.search)) document.documentElement.classList.add('tz-only');
  var $ = function (id) { return document.getElementById(id); };
  var file = $('tz-file'), pick = $('tz-pick'), status = $('tz-status'), ctl = $('tz-ctl'), bPlay = $('tz-play'),
      bAgain = $('tz-again'), bSlow = $('tz-slow'), bFast = $('tz-fast'), out = $('tz-text');
  var synth = window.speechSynthesis || null;
  var parts = [], at = 0, token = 0, playing = false, rate = 0.9, busy = false, waiting = false, gal = $('tz-gal'), galFile = $('tz-galfile');

  function utter(text) {
    var u = new SpeechSynthesisUtterance(text);
    var he = synth.getVoices().filter(function (v) { return /^(he|iw)/i.test(v.lang); });
    u.lang = 'en-US'; if (he[0]) u.voice = he[0];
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
    bPlay.textContent = on ? '⏸ Stop' : '▶ Read aloud';
  }
  function stop() { token++; waiting = false; setPlay(false); if (synth) synth.cancel(); HKScan.awake(false); }
  function speak() {
    if (!synth) { tell('This phone has no reading voice. The text appears here below.', true); return; }
    synth.cancel();
    var mine = ++token;
    setPlay(true); waiting = false; HKScan.awake(true);
    (function next() {
      if (mine !== token) return;
      if (at >= parts.length) {
        if (busy) { waiting = true; status.textContent = 'One moment, reading the next page'; return; }
        at = 0; setPlay(false); HKScan.awake(false); tell('The reading is finished. For the next page, press the big button at the top.'); return;
      }
      var u = utter(parts[at]);
      u.onend = function () { if (mine !== token) return; at++; next(); };
      u.onerror = function (e) { if (mine !== token) return; setPlay(false); if (e.error !== 'interrupted' && e.error !== 'canceled') tell('The reading stopped. Press Read aloud.', true); };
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
  var run = 0;
  async function read(list) {
    var files = [].slice.call(list || []);
    if (!files.length) return;
    var mine = ++run;
    stop(); ctl.hidden = true; out.textContent = ''; parts = []; at = 0; busy = true;
    tell(files.length > 1 ? 'Got it. Reading the pages.' : 'Got it. Reading the page, this takes a few seconds.');
    var started = false, state = {};
    try {
      var pages;
      if (HKScan.isPdf(files[0])) pages = (await HKScan.openPdf(await files[0].arrayBuffer())).pages;
      else pages = HKScan.sortImages(files.filter(HKScan.isImage)).map(HKScan.imagePage);
      for (var i = 0; i < pages.length; i++) {
        if (pages.length > 1 && !started) status.textContent = 'Reading page ' + (i + 1) + ' of ' + pages.length;
        var r = await HKScan.readPage(pages[i], state);
        if (mine !== run) return;
        if (!r.text) continue;
        parts = parts.concat(split(r.text));
        out.textContent += (out.textContent ? '\n' : '') + r.text;
        ctl.hidden = false;
        if (!started) {
          started = true; status.textContent = 'Reading aloud'; speak();
          try { window.toolUsed && window.toolUsed('hakraa', { how: 'photo' }); } catch (e) {}
        } else if (waiting) { status.textContent = 'Reading aloud'; speak(); }
      }
      if (!started) tell('I could not read the page. Take the photo again: in good light, with the whole page in the picture.');
    } catch (e) {
      if (mine !== run) return;
      tell(e && e.message === 'load' ? 'No internet connection. Check the connection and try again.' : 'I could not open the file. Try again.');
    }
    busy = false;
    if (waiting) { waiting = false; setPlay(false); at = 0; HKScan.awake(false); }
  }
  // דפדפנים בטלפון מתירים קול רק אחרי לחיצה: "מעירים" את הקול בלחיצה עצמה
  function wake() { if (synth) { synth.cancel(); synth.speak(utter(' ')); } }
  pick.addEventListener('click', function () { stop(); wake(); file.click(); });
  file.addEventListener('change', function () { var f = [].slice.call(file.files); file.value = ''; read(f); });
  if (gal) {
    gal.addEventListener('click', function () { stop(); wake(); galFile.click(); });
    galFile.addEventListener('change', function () { var f = [].slice.call(galFile.files); galFile.value = ''; read(f); });
  }
  bPlay.addEventListener('click', function () { if (playing) { stop(); status.textContent = 'Stopped'; } else { status.textContent = 'Reading the page aloud'; speak(); } });
  bAgain.addEventListener('click', function () { at = 0; status.textContent = 'Reading from the start'; speak(); });
  function speed(d) { rate = Math.min(1.8, Math.max(0.5, Math.round((rate + d) * 100) / 100)); if (playing) speak(); else tell(d < 0 ? 'Slower' : 'Faster'); }
  bSlow.addEventListener('click', function () { speed(-0.15); });
  bFast.addEventListener('click', function () { speed(0.15); });
  window.addEventListener('pagehide', stop);
})();
