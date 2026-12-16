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
    u.lang = 'fr-FR'; if (he[0]) u.voice = he[0];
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
    bPlay.textContent = on ? '⏸ Arrêter' : '▶ Lire';
  }
  function stop() { token++; waiting = false; setPlay(false); if (synth) synth.cancel(); HKScan.awake(false); }
  function speak() {
    if (!synth) { tell('Ce téléphone n\'a pas de voix de lecture. Le texte s\'affiche ci-dessous.', true); return; }
    synth.cancel();
    var mine = ++token;
    setPlay(true); waiting = false; HKScan.awake(true);
    (function next() {
      if (mine !== token) return;
      if (at >= parts.length) {
        if (busy) { waiting = true; status.textContent = 'Un instant, lecture de la page suivante'; return; }
        at = 0; setPlay(false); HKScan.awake(false); tell('Lecture terminée. Pour la page suivante, appuyez sur le grand bouton en haut.'); return;
      }
      var u = utter(parts[at]);
      u.onend = function () { if (mine !== token) return; at++; next(); };
      u.onerror = function (e) { if (mine !== token) return; setPlay(false); if (e.error !== 'interrupted' && e.error !== 'canceled') tell('Lecture arrêtée. Appuyez sur « Lire ».', true); };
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
    tell(files.length > 1 ? 'Bien reçu. Lecture des pages en cours.' : 'Bien reçu. Lecture de la page, cela prend quelques secondes.');
    var started = false, state = {};
    try {
      var pages;
      if (HKScan.isPdf(files[0])) pages = (await HKScan.openPdf(await files[0].arrayBuffer())).pages;
      else pages = HKScan.sortImages(files.filter(HKScan.isImage)).map(HKScan.imagePage);
      for (var i = 0; i < pages.length; i++) {
        if (pages.length > 1 && !started) status.textContent = 'Lecture de la page ' + (i + 1) + ' sur ' + pages.length;
        var r = await HKScan.readPage(pages[i], state);
        if (mine !== run) return;
        if (!r.text) continue;
        parts = parts.concat(split(r.text));
        out.textContent += (out.textContent ? '\n' : '') + r.text;
        ctl.hidden = false;
        if (!started) {
          started = true; status.textContent = 'Lecture en cours'; speak();
          try { window.toolUsed && window.toolUsed('hakraa', { how: 'photo' }); } catch (e) {}
        } else if (waiting) { status.textContent = 'Lecture en cours'; speak(); }
      }
      if (!started) tell('Impossible de lire la page. Reprenez la photo : bon éclairage et page entière dans l\'image.');
    } catch (e) {
      if (mine !== run) return;
      tell(e && e.message === 'load' ? 'Pas de connexion Internet. Vérifiez la connexion et réessayez.' : 'Impossible d\'ouvrir le fichier. Réessayez.');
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
  bPlay.addEventListener('click', function () { if (playing) { stop(); status.textContent = 'Arrêté'; } else { status.textContent = 'Lecture de la page en cours'; speak(); } });
  bAgain.addEventListener('click', function () { at = 0; status.textContent = 'Lecture depuis le début'; speak(); });
  function speed(d) { rate = Math.min(1.8, Math.max(0.5, Math.round((rate + d) * 100) / 100)); if (playing) speak(); else tell(d < 0 ? 'Plus lent' : 'Plus rapide'); }
  bSlow.addEventListener('click', function () { speed(-0.15); });
  bFast.addEventListener('click', function () { speed(0.15); });
  window.addEventListener('pagehide', stop);
})();
