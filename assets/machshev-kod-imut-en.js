/* קוד אימות – דף הכלי. המנוע: /assets/kod-imut.js (KodImut.detect).
 * פרטיות: ההודעה והקוד לא נשלחים לשום מקום ולא נשמרים. ל-GA הולך רק "השתמשו בכלי" ואיך (הדבקה/שיתוף/מיקרופון), בלי תוכן. */
(function () {
  'use strict';
  var LANG = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  var T = function (d) { return d[LANG] || d.he; };
  // צרפתית: קוד שנאמר במילים ("quatre sept un neuf") הופך לספרות לפני הזיהוי
  var FR = { 'zéro': 0, zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9 };
  var FR_W = '(?:zéro|zero|une|un|deux|trois|quatre|cinq|six|sept|huit|neuf|[0-9])';
  var FR_RUN = new RegExp('(^|[^A-Za-zÀ-ÿ0-9])(' + FR_W + '(?:[ ,.\\-]+' + FR_W + '){3,7})(?![A-Za-zÀ-ÿ0-9])', 'gi');
  function prep(s) {
    if (LANG !== 'fr') return s;
    return s.replace(FR_RUN, function (m, p, run) {
      var ws = run.split(/[ ,.\-]+/);
      if (!ws.some(function (w) { return w.length > 1; })) return m;
      return p + ws.map(function (w) { var k = w.toLowerCase(); return k in FR ? FR[k] : w; }).join('');
    });
  }
  var $ = function (id) { return document.getElementById(id); };
  var text = $('ki-text'), box = $('ki-result'), codeEl = $('ki-code'), label = $('ki-label'), from = $('ki-from');
  var copyBtn = $('ki-copy'), linkA = $('ki-link'), copied = $('ki-copied');
  var current = null, lastSent = 0;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) document.documentElement.classList.add('ios');

  function used(how) {
    var now = Date.now();
    if (now - lastSent < 20000) return; // אירוע אחד בכל 20 שניות, בלי תוכן
    lastSent = now;
    if (window.toolUsed) window.toolUsed('kod_imut', { how: how });
  }

  function copy(code, auto) {
    if (!code) return;
    var done = function (ok) {
      copied.textContent = ok ? T({ he: '✓ Code ', fr: '✓ Le code ' }) + code + T({ he: ' copied – paste it into the field', fr: ' est copié – collez-le dans le champ' }) : T({ he: 'Tap "Copy the code"', fr: 'Appuyez sur « Copier le code »' });
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () { done(true); }, function () { if (!auto) fallback(); else done(false); });
        return;
      }
    } catch (e) {}
    fallback();
    function fallback() {
      try {
        var t = document.createElement('textarea'); t.value = code; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); document.body.removeChild(t); done(ok);
      } catch (e) { done(false); }
    }
  }

  function show(src, how, autoCopy) {
    box.classList.remove('demo');
    var r = window.KodImut ? window.KodImut.detect(prep(src)) : null;
    current = r && r.code ? r.code : null;
    copied.textContent = '';
    if (r && r.code) {
      label.textContent = r.confidence === 'high' ? T({ he: 'Your code:', fr: 'Votre code :' }) : T({ he: 'This looks like the code:', fr: 'Voici sans doute le code :' });
      codeEl.textContent = r.code; codeEl.className = 'ki-code';
      from.textContent = r.sender ? T({ he: 'From ', fr: 'De ' }) + r.sender : '';
      copyBtn.hidden = false;
    } else if (r && r.link) {
      label.textContent = T({ he: 'The message has a verification link:', fr: 'Le message contient un lien de vérification :' });
      codeEl.textContent = T({ he: 'No code – there is a link', fr: 'Pas de code – un lien' }); codeEl.className = 'ki-code none';
      from.textContent = T({ he: 'Check that the link really comes from the site you requested it from, and only then open it.', fr: 'Vérifiez que le lien vient bien du site auquel vous avez fait la demande, puis ouvrez-le.' });
      copyBtn.hidden = true;
    } else {
      label.textContent = '';
      codeEl.textContent = src.trim() ? T({ he: 'I didn\'t find a code in this message', fr: 'Je n’ai pas trouvé de code dans ce message' }) : T({ he: 'Waiting for a message', fr: 'En attente du message' });
      codeEl.className = 'ki-code none';
      from.textContent = src.trim() ? T({ he: 'You can paste the whole message, or type just the code.', fr: 'Vous pouvez coller tout le message, ou taper seulement le code.' }) : '';
      copyBtn.hidden = true;
    }
    if (r && r.link) { linkA.href = r.link; linkA.hidden = false; } else { linkA.hidden = true; linkA.href = '#'; }
    if (current && how) used(how);
    if (current && autoCopy) copy(current, true);
    return r;
  }

  // הדבקה בלחיצה
  $('ki-paste').addEventListener('click', function () {
    if (!navigator.clipboard || !navigator.clipboard.readText) { text.focus(); copied.textContent = T({ he: 'Long-press in the box → "Paste"', fr: 'Appui long dans la case → « Coller »' }); return; }
    navigator.clipboard.readText().then(function (t) {
      if (!t || !t.trim()) { copied.textContent = T({ he: 'The clipboard is empty. First copy the message with the code.', fr: 'Le presse-papiers est vide. Copiez d’abord le message qui contient le code.' }); return; }
      text.value = t; show(t, 'paste', true);
    }, function () { text.focus(); copied.textContent = T({ he: 'The browser didn\'t allow reading the clipboard. Long-press in the box → "Paste".', fr: 'Le navigateur n’a pas autorisé la lecture du presse-papiers. Appui long dans la case → « Coller ».' }); });
  });

  var typing;
  text.addEventListener('input', function () {
    clearTimeout(typing);
    typing = setTimeout(function () { show(text.value, 'type', false); }, 250);
  });
  text.addEventListener('paste', function () { setTimeout(function () { show(text.value, 'paste', true); }, 0); });

  copyBtn.addEventListener('click', function () { copy(current || codeEl.textContent.trim(), false); });
  $('ki-clear').addEventListener('click', function () { text.value = ''; show('', null, false); text.focus(); });
  linkA.addEventListener('click', function () { used('link'); });

  // מיקרופון – קוד בשיחה קולית על רמקול
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var mic = $('ki-mic'), micNote = $('ki-mic-note'), rec = null, heard = '';
  if (SR) {
    mic.hidden = false;
    mic.addEventListener('click', function () {
      if (rec) { rec.stop(); return; }
      heard = '';
      rec = new SR();
      rec.lang = LANG === 'fr' ? 'fr-FR' : /^en/i.test(navigator.language || '') ? 'en-US' : 'en-US';
      rec.continuous = true; rec.interimResults = true;
      mic.classList.add('on'); mic.textContent = T({ he: '⏹ Stop listening', fr: '⏹ Arrêter l’écoute' });
      micNote.hidden = false; micNote.textContent = T({ he: 'Listening… put the call on speaker, close to the phone.', fr: 'J’écoute… Mettez l’appel sur haut-parleur, près du téléphone.' });
      rec.onresult = function (e) {
        var all = '';
        for (var i = 0; i < e.results.length; i++) all += e.results[i][0].transcript + ' ';
        heard = all;
        var r = window.KodImut.detect(prep(all));
        if (r && r.code) { text.value = all.trim(); show(all, 'mic', true); try { rec.stop(); } catch (x) {} }
      };
      rec.onerror = function (e) {
        micNote.textContent = e.error === 'not-allowed' ? T({ he: 'Allow microphone access (the lock icon next to the address).', fr: 'Autorisez l’accès au micro (icône du cadenas à côté de l’adresse).' }) : T({ he: 'I couldn\'t hear. Try again, closer to the speaker.', fr: 'Je n’ai rien entendu. Réessayez, plus près du haut-parleur.' });
      };
      rec.onend = function () {
        rec = null; mic.classList.remove('on'); mic.textContent = T({ he: '🎤 Listen for the code', fr: '🎤 Écouter le code' });
        if (!current && heard.trim()) { text.value = heard.trim(); show(heard, null, false); }
        if (current) micNote.textContent = T({ he: 'I heard the code. The sound is not saved.', fr: 'J’ai entendu le code. Le son n’est pas enregistré.' });
      };
      try { rec.start(); } catch (x) { micNote.textContent = T({ he: 'The microphone is not available right now.', fr: 'Le micro n’est pas disponible pour le moment.' }); }
    });
  } else {
    micNote.hidden = false;
    micNote.textContent = T({ he: 'Listening for a voice code works in Chrome and Safari. In this browser, type or paste the code.', fr: 'L’écoute d’un code vocal fonctionne dans Chrome et Safari. Dans ce navigateur, tapez ou collez le code.' });
  }

  // קוד לבוני אתרים
  var dev = $('ki-dev-copy');
  if (dev) dev.addEventListener('click', function () {
    var t = $('ki-dev-1').textContent;
    try { navigator.clipboard.writeText(t); dev.textContent = T({ he: '✓ Copied', fr: '✓ Copié' }); } catch (e) {}
  });

  // הגיע משיתוף: מה-service worker (POST) או מכתובת ?text= (נשמר ב-sessionStorage ונמחק מהכתובת עוד לפני המעקב)
  function fromShare(t, how) {
    if (!t || !t.trim()) return false;
    text.value = t.trim(); show(t, how, true);
    return true;
  }
  var got = false;
  try {
    var s = sessionStorage.getItem('kod-share-text');
    if (s !== null) { sessionStorage.removeItem('kod-share-text'); got = fromShare(s, 'share'); }
  } catch (e) {}
  if (!got && /[?&]share=1/.test(location.search) && 'caches' in window) {
    caches.open('kod-share').then(function (c) {
      return c.match('/kod-share/0').then(function (r) {
        return r ? r.text().then(function (t) { fromShare(t, 'share'); }) : null;
      }).then(function () { return caches.delete('kod-share'); });
    }).catch(function () {});
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }
  if (!got) box.classList.add('demo');
})();
