// "הטון שלי" (/kelim/shir/ulpan/): שרים כ-10 שניות, מודדים את טווח הקול (אוטוקורלציה, בדפדפן בלבד)
// ומציעים בכמה חצאי טונים להזיז את המוזיקה. בשיר מהאתר המוזיקה נבנית מחדש מהתווים בגובה החדש
// (אותו קצב, בלי שום פגיעה בצליל). בקובץ או בקריוקי לא משנים את הצליל, רק ממליצים.
(function () {
  'use strict';
  var NAMES = ['Do', 'Do dièse', 'Ré', 'Mi bémol', 'Public', 'Bouche', 'Fa dièse', 'Sol', 'La bémol', 'lah', 'Si bémol', 'Si'];
  var TYPICAL = { man: [48, 64], woman: [57, 72] }; // טווח מקובל של זמר / זמרת (MIDI) – להערכה בקובץ

  // גובה של קטע קצר: אוטוקורלציה מנורמלת (McLeod). מחזיר Hz, או 0 כשאין תו ברור.
  function pitchOf(x, sr) {
    var n = x.length, i, t, e = 0;
    for (i = 0; i < n; i++) e += x[i] * x[i];
    if (Math.sqrt(e / n) < 0.008) return 0;
    var min = Math.floor(sr / 1000), max = Math.min(n >> 1, Math.ceil(sr / 65)), d = new Float32Array(max + 2);
    for (t = 0; t <= max + 1; t++) {
      var a = 0, m = 0;
      for (i = 0; i < n - t; i++) { a += x[i] * x[i + t]; m += x[i] * x[i] + x[i + t] * x[i + t]; }
      d[t] = m ? 2 * a / m : 0;
    }
    // הפסגה הראשונה שקרובה לגבוהה ביותר (כדי לא ליפול אוקטבה למטה)
    var peaks = [], top = 0;
    for (t = 1; t <= max && d[t] > 0; t++); // מדלגים על הפסגה של היסט אפס
    for (; t <= max; t++) if (t >= min && d[t] > 0 && d[t] >= d[t - 1] && d[t] > d[t + 1]) { peaks.push(t); if (d[t] > top) top = d[t]; }
    if (top < 0.8) return 0;
    for (i = 0; i < peaks.length; i++) if (d[peaks[i]] >= top * 0.9) {
      t = peaks[i];
      var y0 = d[t - 1], y1 = d[t], y2 = d[t + 1], den = y0 + y2 - 2 * y1, f = sr / (t + (den ? 0.5 * (y0 - y2) / den : 0));
      return f >= 65 && f <= 1000 ? f : 0;
    }
    return 0;
  }
  function midiOf(f) { return 69 + 12 * Math.log(f / 440) / Math.LN2; }
  // טווח הקול מתוך רצף מדידות (Hz): רק תווים שהוחזקו 3 מדידות ברצף, בלי 5% הקיצוניים. null = לא שמענו מספיק
  function rangeOf(freqs) {
    var m = freqs.map(function (f) { return f ? midiOf(f) : null; }), ok = [], i;
    for (i = 1; i + 1 < m.length; i++) if (m[i] != null && m[i - 1] != null && m[i + 1] != null && Math.abs(m[i] - m[i - 1]) < 1 && Math.abs(m[i] - m[i + 1]) < 1) ok.push(m[i]);
    if (ok.length < 15) return null;
    ok.sort(function (a, b) { return a - b; });
    return [ok[Math.floor((ok.length - 1) * 0.05)], ok[Math.ceil((ok.length - 1) * 0.95)]];
  }
  // בכמה חצאי טונים להזיז (6- עד 6) כדי שאמצע המנגינה ישב באמצע הקול. אוקטבה לא משנה: כל אחד שר באוקטבה שלו.
  function recommend(user, mel) {
    for (var k = -3; k <= 3; k++) if (mel[0] + 12 * k >= user[0] - 0.5 && mel[1] + 12 * k <= user[1] + 0.5) return 0; // כבר מתאים
    var d = (user[0] + user[1]) / 2 - (mel[0] + mel[1]) / 2;
    d -= 12 * Math.round(d / 12);
    return Math.round(d) || 0;
  }
  function noteName(m) { m = Math.round(m); return NAMES[((m % 12) + 12) % 12] + ' (octave ' + (Math.floor(m / 12) - 1) + ')'; }
  function steps(n) { n = Math.abs(n); return n === 1 ? 'un demi-ton' : n + ' demi-tons'; }
  function move(n) { return n ? (n > 0 ? 'Monter' : 'Baisser') + ' la musique de ' + (Math.abs(n) === 1 ? '' : '-') + steps(n) : 'Garder la musique telle quelle'; }

  if (typeof module !== 'undefined') { module.exports = { pitchOf: pitchOf, rangeOf: rangeOf, recommend: recommend, midiOf: midiOf, move: move }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var box = $('ul-ton'); if (!box) return;
  var user = null, running = null;
  function api() { return window.__ulpan; }
  function say(t) { $('ul-ton-msg').textContent = t; }
  function used(how) { try { if (window.Shir && window.Shir.used) window.Shir.used('shir_ulpan', how); } catch (e) {} }

  function advise() {
    var out = $('ul-ton-out'), u = api(), mu = u && u.music();
    out.innerHTML = ''; if (!user) return;
    function p(text, cls) { var el = document.createElement('p'); el.className = cls || 'hint'; el.textContent = text; out.appendChild(el); return el; }
    function btn(text, gold, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (gold ? 'btn-gold' : 'btn-line'); b.style.cssText = 'min-height:44px;margin:.2rem 0 .2rem .4rem;max-width:100%;white-space:normal'; b.textContent = text; b.onclick = fn; out.appendChild(b); return b; }
    p('Votre voix actuellement : de ' + noteName(user[0]) + ' à ' + noteName(user[1]) + '.');
    if (user[1] - user[0] < 5) p('J’ai entendu une tessiture étroite. Pour une meilleure recommandation, chantez à nouveau, de la note la plus basse à la plus haute qui vous est confortable.');
    if (!mu || mu.kind === 'none') { p('Choisissez d’abord la musique, et la recommandation apparaîtra ici.'); return; }
    var song = mu.kind === 'song' && mu.range, mel;
    if (song) mel = mu.range;
    else {
      var who = box.querySelector('input[name="ul-who"]:checked');
      mel = TYPICAL[who ? who.value : 'man'];
    }
    var n = recommend(user, mel), now = song ? mu.trans || 0 : 0;
    function apply(v) {
      var r = u.transpose(v);
      if (!r) return;
      say('Préparation de la musique à la nouvelle tonalité…');
      r.then(function () { used('ton_apply'); say(v ? 'La musique est prête à la nouvelle tonalité, à la même vitesse. Appuyez sur ⏺ et chantez.' : 'Retour à la tonalité d’origine.'); advise(); });
    }
    if (song) {
      p('Recommandation : ' + move(n) + '.', 'ul-offer-t');
      if (n !== now) btn(n ? 'Appliquer à la chanson' : 'Revenir à la tonalité d’origine', true, function () { apply(n); });
      else p(n ? '✓ La musique est déjà à cette tonalité.' : '✓ La chanson convient à votre voix.');
      if (now && n) btn('Revenir à la tonalité d’origine', false, function () { apply(0); });
      if (now > -6) btn('Demi-ton plus bas', false, function () { apply(now - 1); });
      if (now < 6) btn('Demi-ton plus haut', false, function () { apply(now + 1); });
    } else {
      p('Estimation : ' + move(n) + '.', 'ul-offer-t');
      p('Pour les fichiers et les karaokés, le studio ne modifie pas la tonalité, car ce type de changement altère le son.' + (n ? ' Cherchez une version de la chanson transposée de ' + (Math.abs(n) === 1 ? '' : '-') + steps(n) + ' (' + (n > 0 ? 'plus haut' : 'plus bas') + ' que celle-ci), ou changez la tonalité dans votre lecteur et enregistrez un nouveau fichier.' : ''));
    }
  }

  function stopMeasure() {
    var r = running; if (!r) return; running = null;
    clearInterval(r.timer); try { r.src.disconnect(); } catch (e) {}
    r.stream.getTracks().forEach(function (t) { t.stop(); });
    $('ul-ton-go').textContent = '🎤 Mesurer ma voix';
    var got = rangeOf(r.freqs);
    if (!got) { say('Je n’ai pas entendu assez de chant. Chantez une note tenue, près du téléphone, et réessayez.'); return; }
    user = got; say(''); used('ton_measure'); advise();
  }
  $('ul-ton-go').onclick = function () {
    if (running) { stopMeasure(); return; }
    var u = api(); if (!u || u.busy() || document.body.classList.contains('ul-recording')) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say('Ce navigateur ne permet pas l’enregistrement. Essayez Chrome.'); return; }
    u.stop();
    var c = u.ctx(); if (c.state === 'suspended') c.resume();
    var b = this; b.disabled = true; say('Demande d\'accès au microphone…');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      b.disabled = false;
      var src = c.createMediaStreamSource(stream), an = c.createAnalyser(); an.fftSize = 2048; src.connect(an);
      var buf = new Float32Array(an.fftSize), t0 = Date.now(), r = running = { stream: stream, src: src, freqs: [] };
      b.textContent = '■ Terminer';
      r.timer = setInterval(function () {
        an.getFloatTimeDomainData(buf); r.freqs.push(pitchOf(buf, c.sampleRate));
        var left = 10 - Math.floor((Date.now() - t0) / 1000);
        if (left <= 0) stopMeasure(); else say('Chantez maintenant, du grave à l’aigu… temps restant : ' + left + ' secondes');
      }, 60);
    }, function () { b.disabled = false; say('Pas d’accès au micro. Autorisez-le dans les paramètres de votre navigateur et réessayez.'); });
  };
  $('ul-ton-demo').onclick = function () { user = [50, 65]; say('Exemple : une voix qui va du ré grave au fa. Voici à quoi ressemblera la recommandation.'); advise(); };
  box.addEventListener('change', function (e) { if (e.target.name === 'ul-who') advise(); });
  // כשמחליפים מוזיקה, ההמלצה מתעדכנת
  if (window.MutationObserver && $('ul-mname')) new MutationObserver(function () {
    var mu = api() && api().music();
    $('ul-ton-who').hidden = !mu || mu.kind === 'song';
    if (user) advise();
  }).observe($('ul-mname'), { childList: true, characterData: true, subtree: true });
})();
