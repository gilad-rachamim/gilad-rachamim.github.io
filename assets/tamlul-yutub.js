/* תמלול מיוטיוב + תמלול שיעורי כולל נחלת אבות (22.11.2026).
   הדף שולח קישור ל-Worker kelim-yutub, שואל כל כמה שניות מה המצב, ובסוף מציג PDF, Word וטקסט.
   מספר המשימה נשמר בכתובת (#t=...) כדי שאפשר יהיה לסגור את הדף ולחזור, או לשלוח את הקישור הלאה. */
(function () {
  'use strict';
  // שתי כתובות לאותו שרת: סינון אינטרנט שחוסם אחת מהן לא עוצר את הכלי (23.11.2026)
  var APIS = ['https://yt.hakelim.com', 'https://kelim-yutub.gilad4049.workers.dev'];
  var API = APIS[0];
  // fetch עם מגבלת זמן (27.12.2026): שרת שלא עונה נחשב כישלון, ולא ממתינים לו לנצח
  function req(url, opts, ms, as) {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, ms);
    return fetch(url, ac ? Object.assign({}, opts, { signal: ac.signal }) : opts).then(function (r) { return r[as || 'json'](); })
      .then(function (x) { clearTimeout(t); return x; }, function (e) { clearTimeout(t); throw e; });
  }
  function call(path, opts, n, ms) {
    n = n || 0; ms = ms || 20000;
    return req(API + path, opts, ms).catch(function (e) {
      if (n >= APIS.length * 2 - 1) throw e;
      API = APIS[(APIS.indexOf(API) + 1) % APIS.length];
      return new Promise(function (ok) { setTimeout(ok, n < APIS.length - 1 ? 0 : 1500); }).then(function () { return call(path, opts, n + 1, ms); });
    });
  }
  // שפה (18.12.2026): עברית כברירת מחדל, צרפתית לפי <html lang>. הודעות שהשרת מחזיר בעברית לא מוצגות בשפה אחרת
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  var T = function (d) { return d[L] || d.he; };
  var HE = /[\u0590-\u05FF]/;
  var M = function (s, fb) { return (s && (L === 'he' || !HE.test(s))) ? s : fb; };
  var E_GEN = T({ he: 'משהו השתבש. אפשר לנסות שוב.', fr: 'Un problème est survenu. Vous pouvez réessayer.' });
  var root = document.getElementById('yt-tool');
  if (!root) return;
  var NA = root.getAttribute('data-mode') === 'na';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('yt-form'), inp = $('yt-url'), by = $('yt-by'), times = $('yt-times'), go = $('yt-go');
  var box = $('yt-status'), msg = $('yt-msg'), bar = $('yt-bar'), res = $('yt-result'), err = $('yt-err');
  var timer = null, started = 0, lastStatus = '', heard = 0, misses = 0;

  function ev(name, extra) { try { if (window.kelimEv) window.kelimEv(name, extra || {}); } catch (e) { /* בלי מדידה */ } }
  function show(el, on) { if (el) el.hidden = !on; }
  // בזמן עבודה הטופס והכפתור נעלמים, כדי שיהיה ברור שלא צריך ללחוץ על שום דבר (23.11.2026)
  function showForm(on) { form.style.display = on ? '' : 'none'; }
  function fail(text, upload) {
    err.textContent = text;
    if (upload) {                       // השרת לא נגיש: מציעים העלאת קובץ, מסלול אחר שלא עובר ביוטיוב
      var a = document.createElement('a'); a.href = T({ he: '/kelim/tamlul/shiur/', fr: '/kelim/tamlul/fr/' }); a.textContent = T({ he: 'להעלות קובץ הקלטה', fr: 'envoyer le fichier d’enregistrement' });
      err.appendChild(document.createTextNode(T({ he: ' יש לכם את ההקלטה כקובץ? אפשר ', fr: ' Vous avez l’enregistrement sous forme de fichier ? Vous pouvez ' }))); err.appendChild(a); err.appendChild(document.createTextNode('.'));
    }
    show(err, true); show(box, false); go.disabled = false; showForm(true);
  }
  function fmtDur(s) { s = s | 0; var h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? h + T({ he: ' שעות ו-', fr: ' h ' }) + m + T({ he: ' דקות', fr: ' min' }) : m + T({ he: ' דקות', fr: ' min' }); }

  function normalize(v) {
    v = (v || '').trim();
    if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }
  function looksOk(v) {
    if (/^https?:\/\/(www\.)?nahalat-avot\.com\/lesson\/[\w%-]+\/?$/i.test(v)) return true;
    if (NA) return false;
    return /^https?:\/\/((www|m|music)\.)?(youtube\.com\/(watch\?|shorts\/|live\/|embed\/)|youtu\.be\/)/i.test(v);
  }

  function setProgress(j) {
    show(box, true); show(err, false); showForm(false);
    var text = M(j.msg, T({ he: 'מעבד את השיעור', fr: 'Traitement du cours en cours' })), note = T({ he: 'לא צריך ללחוץ על שום דבר. אפשר להשאיר את הדף פתוח או לסגור ולחזור אחר כך, התוצאה תחכה כאן.', fr: 'Inutile de cliquer sur quoi que ce soit. Vous pouvez laisser la page ouverte, ou la fermer et revenir plus tard : le résultat vous attendra ici.' });
    if (j.status === 'queued') {
      text = j.pos > 1 ? T({ he: 'הבקשה התקבלה. ממתין בתור, מקום ', fr: 'Demande reçue. En file d’attente, position ' }) + j.pos : T({ he: 'הבקשה התקבלה. השרת מתעורר והתמלול מתחיל לבד', fr: 'Demande reçue. Le serveur se réveille et la transcription démarre toute seule' });
      note = T({ he: 'לא צריך ללחוץ על שום דבר. ההתעוררות לוקחת בדרך כלל דקה או שתיים, לפעמים עד רבע שעה, ואחריה עוד כמה דקות של תמלול. אפשר לסגור את הדף ולחזור אחר כך.', fr: 'Inutile de cliquer sur quoi que ce soit. Le réveil prend en général une à deux minutes, parfois jusqu’à un quart d’heure, puis quelques minutes de transcription. Vous pouvez fermer la page et revenir plus tard.' });
      if (j.shabbat) { text = T({ he: 'בשבת הכלי נח. הקישור נשמר בתור, והתמלול יהיה מוכן במוצאי שבת', fr: 'Le Chabbat, l’outil se repose. Le lien est gardé en file d’attente et la transcription sera prête à la sortie du Chabbat' }); note = ''; }
    }
    msg.textContent = text;
    var nt = $('yt-note');
    if (!nt) { nt = document.createElement('p'); nt.id = 'yt-note'; nt.style.cssText = 'margin:.5rem 0 0;text-align:center'; box.appendChild(nt); }
    nt.textContent = note;
    var pct = j.status === 'queued' ? 3 : Math.max(5, j.pct || 5);
    bar.style.width = pct + '%';
    bar.parentNode.setAttribute('aria-valuenow', String(pct));
  }

  function render(j) {
    show(box, false); show(err, false); go.disabled = false; showForm(true);
    $('yt-r-title').textContent = j.title || T({ he: 'השיעור', fr: 'Le cours' });
    var meta = [j.channel, j.date, j.dur ? fmtDur(j.dur) : '', j.words ? Number(j.words).toLocaleString(T({ he: 'he-IL', fr: 'fr-FR' })) + T({ he: ' מילים', fr: ' mots' }) : ''].filter(Boolean).join(' · ');
    $('yt-r-meta').textContent = meta;
    $('yt-pdf').href = API + j.pdf; $('yt-docx').href = API + j.docx; $('yt-txt').href = API + j.txt;
    $('yt-view').href = API + j.pdf + '?view=1';
    show($('yt-sumrow'), !!j.sum);
    if (j.sum && $('yt-sum')) { $('yt-sum').href = API + j.sum + '?view=1'; $('yt-sumpdf').href = API + j.sum; $('yt-sumdocx').href = API + j.sumdocx;
      if ($('yt-sumbw')) { $('yt-sumbw').hidden = !j.sumbw; if (j.sumbw) $('yt-sumbw').href = API + j.sumbw + '?view=1'; } }
    var share = $('yt-share');
    if (share) share.href = 'https://wa.me/?text=' + encodeURIComponent((j.title || T({ he: 'שיעור', fr: 'Cours' })) + T({ he: ' – השיעור כתוב, להורדה כ-PDF או כוורד:\n', fr: ' – le cours par écrit, à télécharger en PDF ou en Word :\n' }) + location.href.split('#')[0] + '#t=' + j.id);
    show(res, true);
    var pre = $('yt-text');
    pre.textContent = T({ he: 'טוען את הטקסט…', fr: 'Chargement du texte…' });
    req(API + j.txt, {}, 30000, 'text').then(function (t) {
      pre.textContent = '';
      t.split('\n').forEach(function (line) {            // כותרות מודגשות, השאר טקסט רגיל
        var m = /^(#{1,2}) (.*)$/.exec(line), el;
        if (m) { el = document.createElement('strong'); el.className = m[1].length === 1 ? 'yt-t1' : 'yt-t2'; el.textContent = m[2]; }
        else el = document.createTextNode(line);
        pre.appendChild(el); pre.appendChild(document.createTextNode('\n'));
      });
      pre.setAttribute('data-full', '1');
    }).catch(function () { pre.textContent = T({ he: 'הטקסט המלא נמצא בקבצים להורדה.', fr: 'Le texte complet se trouve dans les fichiers à télécharger.' }); });
    try { res.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* דפדפן ישן */ }
  }

  function poll(id) {
    clearTimeout(timer);
    call('/status/' + id, {}, 0, 12000).then(function (j) {
      heard = Date.now(); misses = 0;
      if (!j.ok) { fail(M(j.msg, T({ he: 'התמלול הזה כבר לא נמצא. אפשר להדביק את הקישור שוב.', fr: 'Cette transcription est introuvable. Vous pouvez coller le lien à nouveau.' }))); return; }
      if (j.status === 'done') {
        if (lastStatus && lastStatus !== 'done' && window.toolUsed) window.toolUsed(null, { kind: j.kind, dur_min: Math.round((j.dur || 0) / 60) });
        lastStatus = 'done'; render(j); return;
      }
      if (j.status === 'failed') { ev('yutub_fail', { kind: j.kind }); fail(M(j.msg, E_GEN)); return; }
      lastStatus = j.status; setProgress(j);
      timer = setTimeout(function () { poll(id); }, document.hidden ? 15000 : 5000);
    }).catch(function () {   // דקה וחצי בלי תשובה: מציגים הודעה ומחזירים את הטופס. מספר המשימה נשאר בכתובת
      if (++misses >= 2 && Date.now() - heard > 90000) {
        fail(T({ he: 'לא מצליחים לקבל תשובה משרת התמלול. אם התמלול כבר התחיל הוא ממשיך שם, ואפשר לרענן את הדף בעוד כמה דקות. אם זה חוזר, כנראה שסינון האינטרנט אצלכם חוסם את התמלול.', fr: 'Le serveur de transcription ne répond pas. Si la transcription a déjà commencé, elle continue : actualisez la page dans quelques minutes. Si cela se répète, c’est sans doute que le filtre internet de votre connexion la bloque.' }));
        return;
      }
      timer = setTimeout(function () { poll(id); }, 10000);
    });
  }

  function submit(url) {
    show(err, false); show(res, false);
    if (!looksOk(url)) {
      fail(NA ? T({ he: 'מדביקים כאן קישור לדף שיעור מהאתר של נחלת אבות, למשל https://nahalat-avot.com/lesson/...', fr: 'Collez ici le lien d’une page de cours du site de Nahalat Avot, par exemple https://nahalat-avot.com/lesson/...' }) : T({ he: 'זה לא נראה כמו קישור לסרטון ביוטיוב. מדביקים את הקישור המלא, למשל https://www.youtube.com/watch?v=...', fr: 'Ce lien ne ressemble pas à une vidéo YouTube. Collez le lien complet, par exemple https://www.youtube.com/watch?v=...' }));
      return;
    }
    go.disabled = true; started = Date.now(); lastStatus = 'new';
    setProgress({ status: 'queued', pos: 1 });
    call('/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url, by: by ? by.value : '', times: !!(times && times.checked) }) })
      .then(function (j) {
        if (!j.ok) { fail(M(j.msg, E_GEN)); return; }
        ev('yutub_submit', { kind: j.kind, cached: j.status === 'done' ? 1 : 0 });
        try { history.replaceState(null, '', location.pathname + location.search + '#t=' + j.id); } catch (e) { location.hash = 't=' + j.id; }
        heard = Date.now(); misses = 0; poll(j.id);
      })
      .catch(function () { fail(T({ he: 'לא הצלחנו להגיע לשרת התמלול. אפשר לנסות שוב בעוד רגע. אם זה חוזר, כנראה שסינון האינטרנט אצלכם חוסם את ', fr: 'Nous n’avons pas pu joindre le serveur de transcription. Vous pouvez réessayer dans un instant. Si cela se répète, c’est sans doute que le filtre internet de votre connexion bloque ' }) + (NA ? T({ he: 'הכלי.', fr: 'cet outil.' }) : T({ he: 'התמלול מיוטיוב.', fr: 'la transcription YouTube.' })), true); });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); submit(normalize(inp.value)); });

  var copy = $('yt-copy');
  if (copy) copy.addEventListener('click', function () {
    var t = $('yt-text').textContent;
    var done = function () { copy.textContent = T({ he: 'הועתק ✓', fr: 'Copié ✓' }); setTimeout(function () { copy.textContent = T({ he: 'להעתיק את הטקסט', fr: 'Copier le texte' }); }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
  });

  // חזרה לדף עם #t=<משימה>, או כניסה מהאתר של הכולל עם ?s=<שם השיעור בכתובת>
  var m = location.hash.match(/t=([a-f0-9]{16})/);
  var q = new URLSearchParams(location.search);
  if (m) { started = heard = Date.now(); setProgress({ status: 'queued', pos: 1 }); poll(m[1]); }
  else if (NA && /^[\w-]{3,120}$/.test(q.get('s') || '')) { inp.value = 'https://nahalat-avot.com/lesson/' + q.get('s'); submit(inp.value); }
  else if (!NA && q.get('u')) { inp.value = normalize(q.get('u')); }
})();
