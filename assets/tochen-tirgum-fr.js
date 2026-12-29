/* מתרגם – /kelim/tochen/tirgum/
   מנוע: Translator + LanguageDetector המובנים בכרום (בתוך המחשב, בלי שרת).
   גיבוי לדפדפנים בלי המנוע: MyMemory החינמי (נשלח לשרת שלהם, עם מכסה יומית). */
(function () {
  'use strict';
  var app = document.getElementById('tg-app');
  if (!app) return;
  function $(id) { return document.getElementById(id); }

  // קוד, שם, קוד דיבור
  var LANGS = [
    ['he', 'hébreu', 'fr-FR'], ['en', 'anglais', 'en-US'], ['ar', 'arabe', 'ar-IL'], ['ru', 'russe', 'ru-RU'],
    ['fr', 'français', 'fr-FR'], ['es', 'espagnol', 'es-ES'], ['am', 'amharique', 'am-ET'], ['uk', 'ukrainien', 'uk-UA'],
    ['de', 'allemand', 'de-DE'], ['it', 'italien', 'it-IT'], ['pt', 'portugais', 'pt-BR'], ['tr', 'turc', 'tr-TR'],
    ['ro', 'roumain', 'ro-RO'], ['pl', 'polonais', 'pl-PL'], ['nl', 'néerlandais', 'nl-NL'], ['hu', 'hongrois', 'hu-HU'],
    ['fa', 'persan', 'fa-IR'], ['el', 'grec', 'el-GR'], ['hi', 'hindi', 'hi-IN'], ['th', 'thaï', 'th-TH'],
    ['zh', 'chinois', 'zh-CN'], ['ja', 'japonais', 'ja-JP'], ['ko', 'coréen', 'ko-KR']
  ];
  var NAME = {}, SPEECH = {}, NATIVE = { he: 'עברית', en: 'English', ar: 'العربية', ru: 'Русский', fr: 'Français', es: 'Español', am: 'አማርኛ', uk: 'Українська', de: 'Deutsch', it: 'Italiano', pt: 'Português', tr: 'Türkçe', ro: 'Română', pl: 'Polski', nl: 'Nederlands', hu: 'Magyar', fa: 'فارسی', el: 'Ελληνικά', hi: 'हिन्दी', th: 'ไทย', zh: '中文', ja: '日本語', ko: '한국어' };
  LANGS.forEach(function (l) { NAME[l[0]] = l[1]; SPEECH[l[0]] = l[2]; });

  var EX_SRC = 'Thank you for your help yesterday. I will send you the documents by Sunday, and we can meet next week if that works for you.';
  var EX_OUT = 'תודה על העזרה שלך אתמול. אשלח לך את המסמכים עד יום ראשון, ונוכל להיפגש בשבוע הבא אם זה מתאים לך.';

  // ---------- שמירה ----------
  var KEY = 'hk_tirgum_v1';
  var st = { from: 'auto', to: 'he', src: '', gl: [], hist: [], big: false, rate: '1', seen: false };
  try { var s0 = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s0) for (var k in s0) st[k] = s0[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var used = {};
  function track(how) {
    var now = Date.now();
    if (used[how] && now - used[how] < 30000) return;
    used[how] = now;
    try { window.toolUsed && window.toolUsed('tirgum', { how: how }); } catch (e) {}
  }

  // ---------- רכיבים ----------
  var selFrom = $('tg-from'), selTo = $('tg-to'), src = $('tg-src'), out = $('tg-out'), status = $('tg-status'),
      engineEl = $('tg-engine'), dlBox = $('tg-dl'), prog = $('tg-prog'), goBtn = $('tg-go');

  function opt(v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; return o; }
  selFrom.appendChild(opt('auto', '🔎 Détection automatique de la langue'));
  LANGS.forEach(function (l) { selFrom.appendChild(opt(l[0], l[1])); selTo.appendChild(opt(l[0], l[1])); });
  selFrom.value = NAME[st.from] || st.from === 'auto' ? st.from : 'auto';
  selTo.value = NAME[st.to] ? st.to : 'he';

  function setStatus(t, err) { status.textContent = t || ''; status.className = 'tg-status' + (err ? ' err' : ''); }
  function dirOf(code) { return /^(he|ar|fa)$/.test(code) ? 'rtl' : 'ltr'; }

  // ---------- זיהוי שפה ----------
  var HAS_T = typeof self !== 'undefined' && 'Translator' in self;
  var HAS_D = typeof self !== 'undefined' && 'LanguageDetector' in self;
  var detector = null, detectorTried = false, lastForeign = 'en';

  // כרום לפעמים לא מחזיר שום תשובה (דפדפן מוטמע, מודל שלא ירד) – לכל קריאה למנוע המובנה יש זמן קצוב
  var engineStuck = false;
  function limit(p, ms) {
    var t;
    return Promise.race([p, new Promise(function (_, bad) { t = setTimeout(function () { bad(new Error('stuck')); }, ms); })])
      .finally(function () { clearTimeout(t); });
  }

  function scriptGuess(t) {
    var c = function (re) { var m = t.match(re); return m ? m.length : 0; };
    var counts = {
      he: c(/[א-ת]/g), ar: c(/[؀-ۿ]/g), ru: c(/[Ѐ-ӿ]/g), el: c(/[Ͱ-Ͽ]/g),
      am: c(/[ሀ-፿]/g), th: c(/[฀-๿]/g), hi: c(/[ऀ-ॿ]/g), ko: c(/[가-힯]/g),
      ja: c(/[぀-ヿ]/g), zh: c(/[一-鿿]/g), en: c(/[A-Za-z]/g)
    };
    var best = 'en', n = 0;
    for (var k in counts) if (counts[k] > n) { n = counts[k]; best = k; }
    if (best === 'zh' && counts.ja) best = 'ja';
    if (best === 'ru' && /[іїєґ]/i.test(t)) best = 'uk';
    if (best === 'ar' && /[پچژگ]/.test(t)) best = 'fa';
    return n ? best : null;
  }

  async function detect(t) {
    var guess = scriptGuess(t);
    // אותיות לטיניות: אנגלית, צרפתית, ספרדית... – רק המזהה של כרום יודע להבדיל
    if (guess === 'en' && HAS_D) {
      try {
        if (!detector && !detectorTried) {
          detectorTried = true;
          var av = await limit(LanguageDetector.availability(), 4000);
          if (av === 'available') detector = await limit(LanguageDetector.create(), 8000);
        }
        if (detector) {
          var r = await limit(detector.detect(t.slice(0, 600)), 5000);
          if (r && r[0] && r[0].confidence > 0.5) {
            var code = String(r[0].detectedLanguage).split('-')[0];
            if (code === 'iw') code = 'he';
            if (NAME[code]) return code;
          }
        }
      } catch (e) {}
    }
    return guess || 'en';
  }

  // ---------- מנוע כרום ----------
  var translators = {}, pairState = {};
  function pk(a, b) { return a + '>' + b; }

  async function chromeAvail(a, b) {
    if (!HAS_T) return 'no';
    var k = pk(a, b);
    if (pairState[k] === 'available') return 'available';
    if (engineStuck) return 'no';
    try { pairState[k] = await limit(Translator.availability({ sourceLanguage: a, targetLanguage: b }), 5000); }
    catch (e) { if (e && e.message === 'stuck') engineStuck = true; pairState[k] = 'no'; }
    return pairState[k];
  }

  // נקרא מתוך לחיצה (כרום דורש לחיצה כדי להוריד מודל)
  async function chromeCreate(a, b) {
    var k = pk(a, b);
    if (translators[k]) return translators[k];
    dlBox.hidden = false; prog.style.width = '3%';
    $('tg-dl-t').textContent = 'Chrome télécharge une seule fois le modèle de traduction : ' + NAME[a] + ' ↔ ' + NAME[b] + '. Ensuite, c’est rapide et cela fonctionne même sans connexion.';
    try {
      var timer, arm;
      var stall = new Promise(function (_, bad) { arm = function (ms) { clearTimeout(timer); timer = setTimeout(function () { bad(new Error('stuck')); }, ms); }; });
      arm(20000);
      var making = Translator.create({
        sourceLanguage: a, targetLanguage: b,
        monitor: function (m) { m.addEventListener('downloadprogress', function (e) { arm(e.loaded >= 1 ? 90000 : 30000); prog.style.width = Math.max(3, Math.round(e.loaded * 100)) + '%'; setStatus('Téléchargement du modèle de traduction… ' + Math.round(e.loaded * 100) + '%'); }); }
      });
      var tr;
      try { tr = await Promise.race([making, stall]); } finally { clearTimeout(timer); }
      translators[k] = tr; pairState[k] = 'available';
      track('download');
      return tr;
    } finally { dlBox.hidden = true; }
  }

  // ---------- מנוע גיבוי ----------
  function chunks(text, max) {
    var parts = text.split(/(?<=[.!?。؟!?])\s+/), outp = [], cur = '';
    parts.forEach(function (p) {
      while (p.length > max) { if (cur) { outp.push(cur); cur = ''; } outp.push(p.slice(0, max)); p = p.slice(max); }
      if ((cur + ' ' + p).trim().length > max) { if (cur) outp.push(cur); cur = p; }
      else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) outp.push(cur);
    return outp;
  }
  async function mmOne(q, a, b) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 20000);
    try {
      var r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(q) + '&langpair=' + a + '|' + b, { signal: ctl.signal });
      var d = await r.json();
      if (d.quotaFinished || d.responseStatus === 429) throw new Error('quota');
      if (d.responseStatus !== 200 && d.responseStatus !== '200') throw new Error('mm ' + d.responseStatus);
      var t = d.responseData && d.responseData.translatedText || '';
      if (/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) throw new Error('quota');
      var tmp = document.createElement('textarea'); tmp.innerHTML = t; return tmp.value;
    } finally { clearTimeout(timer); }
  }
  async function fallbackTranslate(line, a, b) {
    var res = [];
    var cs = chunks(line, 450);
    for (var i = 0; i < cs.length; i++) res.push(await mmOne(cs[i], a, b));
    return res.join(' ');
  }

  // ---------- מילון אישי ----------
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function applyGlossary(text) {
    var map = {}, n = 71;
    var list = st.gl.slice().sort(function (x, y) { return y.a.length - x.a.length; });
    list.forEach(function (g) {
      if (!g.a) return;
      var latin = /^[\x00-\x7F]+$/.test(g.a);
      var re = new RegExp((latin ? '\\b' : '') + esc(g.a) + (latin ? '\\b' : ''), latin ? 'gi' : 'g');
      if (re.test(text)) {
        var tok = '[' + n + ']'; map[n] = g.b; n++;
        text = text.replace(re, tok);
      }
    });
    return { text: text, map: map };
  }
  function restoreGlossary(text, map) {
    return text.replace(/\[\s*(\d{2})\s*\]/g, function (m, d) { return map[d] != null ? map[d] : m; });
  }
  // ניקוד שהמודל מוסיף לפעמים למילה בודדת (משאירים מקף עברי)
  function stripNiqqud(t) { return t.replace(/[֑-ׇֽֿׁׂׅׄ]/g, ''); }

  // ---------- תרגום ----------
  var busy = false, again = false, lastKey = '', usedEngine = '';

  async function translateText(text, a, b, fromClick) {
    if (a === b) return text;
    var av = await chromeAvail(a, b);
    var tr = null;
    if (av === 'available' || ((av === 'downloadable' || av === 'downloading') && fromClick)) {
      try { tr = await chromeCreate(a, b); }
      catch (err) {
        if (err && err.name === 'NotAllowedError') { err.needClick = true; throw err; }
        if (err && err.message === 'stuck') engineStuck = true;
      }
    }
    else if (av === 'downloadable' || av === 'downloading') {
      var e = new Error('need-click'); e.needClick = true; throw e;
    }
    var g = applyGlossary(text);
    var joined = null;
    async function byLines(one) {
      var lines = g.text.split('\n'), res = [];
      for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        if (!ln.trim()) { res.push(ln); continue; }
        if (lines.length > 40 && i % 15 === 0) setStatus('Traduction en cours… ' + Math.round(i * 100 / lines.length) + '%');
        res.push(await one(ln));
      }
      return res.join('\n');
    }
    if (tr) {
      try { joined = await byLines(function (ln) { return limit(tr.translate(ln), 30000); }); usedEngine = 'chrome'; }
      catch (err) { engineStuck = true; delete translators[pk(a, b)]; delete pairState[pk(a, b)]; }
    }
    if (joined == null) {
      if (engineStuck) setStatus('Le traducteur intégré au navigateur ne répond pas, passage au serveur de traduction…');
      // השרת של מיזם הכלים (Gemini / Llama), ואם הוא עמוס או שנגמרה המכסה – MyMemory
      try { joined = await serverTranslate(g.text, a, b); usedEngine = 'server'; }
      catch (e) { if (e && e.message === 'too_long') throw e; joined = null; }
    }
    if (joined == null) {
      joined = await byLines(function (ln) { return fallbackTranslate(ln, a, b); });
      usedEngine = 'mm';
    }
    var outT = restoreGlossary(joined, g.map);
    if (b === 'he') outT = stripNiqqud(outT);
    return outT;
  }

  // ---------- שרת התרגום של מיזם הכלים ----------
  var API = 'https://kelim-tirgum.gilad4049.workers.dev';
  var serverDown = 0;
  async function post(path, body, ms) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, ms || 30000);
    try {
      var r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  async function serverTranslate(text, a, b) {
    if (serverDown && Date.now() - serverDown < 10 * 60e3) throw new Error('down');
    // קטעים של עד 4,500 תווים, לפי פסקאות
    var paras = text.split(/(\n\s*\n)/), parts = [], cur = '';
    paras.forEach(function (p) { if ((cur + p).length > 4500 && cur) { parts.push(cur); cur = p; } else cur += p; });
    if (cur) parts.push(cur);
    var outp = [];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].length > 5000) throw new Error('too_long_part');
      if (!parts[i].trim()) { outp.push(parts[i]); continue; }
      var lead = parts[i].match(/^\s*/)[0], trail = parts[i].match(/\s*$/)[0];
      // השרת עונה תוך 1–4 שנ' (מירוץ Gemini/Llama); חיבור שנתקע – ניסיון חוזר אחד, ואז MyMemory
      var d, body = { q: parts[i].trim(), from: a, to: b };
      try { d = await post('/t', body, 15000); }
      catch (e1) { setStatus('Nouvelle tentative…'); d = await post('/t', body, 15000); }
      if (!d || d.error || typeof d.t !== 'string') { if (d && (d.error === 'quota' || d.error === 'busy')) serverDown = Date.now(); throw new Error(d && d.error || 'server'); }
      outp.push(lead + d.t + trail);
    }
    return outp.join('');
  }

  function showEngine() {
    if (engineStuck && (usedEngine === 'server' || usedEngine === 'mm')) { engineEl.textContent = 'Le traducteur intégré au navigateur n’a pas répondu, la traduction a donc été faite par un serveur. Le texte a été envoyé uniquement pour être traduit (notre serveur ou, s’il est occupé, MyMemory).'; return; }
    if (usedEngine === 'chrome') engineEl.textContent = '🔒 Traduit dans votre ordinateur, avec la traduction intégrée du navigateur. Le texte n’est envoyé nulle part.';
    else if (usedEngine === 'server') engineEl.textContent = 'Traduit sur le serveur de traduction du projet d’outils. Le texte est envoyé uniquement pour être traduit et n’est pas conservé chez nous. Dans Chrome sur ordinateur, la traduction se fait dans l’ordinateur.';
    else if (usedEngine === 'image') engineEl.textContent = 'Le texte a été lu à partir de l’image et traduit sur un serveur du projet d’outils. L’image n’est pas conservée.';
    else if (usedEngine === 'voice') engineEl.textContent = 'L’enregistrement a été transcrit et traduit sur un serveur du projet d’outils. L’enregistrement n’est pas conservé.';
    else if (usedEngine === 'mm') engineEl.textContent = HAS_T
      ? 'Chrome ne traduit pas encore cette langue dans l’ordinateur ; elle a donc été traduite par le service de traduction gratuit MyMemory (le texte lui est envoyé pour être traduit).'
      : 'Traduit par le service de traduction gratuit MyMemory (le texte lui est envoyé pour être traduit). Dans Chrome sur ordinateur, la traduction se fait dans l’ordinateur, en privé et sans limite.';
  }

  async function run(fromClick) {
    var text = src.value.trim();
    if (!text) { out.textContent = ''; setStatus(''); return; }
    if (busy) { again = true; return; }
    var a = selFrom.value, b = selTo.value;
    if (a === 'auto') {
      a = await detect(text);
      if (a === b) { b = a === 'he' ? (lastForeign || 'en') : 'he'; selTo.value = b; }
    }
    if (a !== 'he') lastForeign = a;
    var key = a + '|' + b + '|' + text + '|' + JSON.stringify(st.gl);
    if (key === lastKey && !fromClick) return;
    busy = true; goBtn.disabled = true;
    setStatus(selFrom.value === 'auto' ? 'Traduction depuis : ' + NAME[a] + '…' : 'Traduction…');
    try {
      var res = await translateText(src.value, a, b, fromClick);
      lastKey = key;
      out.textContent = res;
      out.dir = dirOf(b); out.lang = b;
      setStatus(selFrom.value === 'auto' ? 'Langue détectée : ' + NAME[a] + ' ← ' + NAME[b] : '');
      showEngine();
      track('translate');
      remember(text, res, a, b);
    } catch (e) {
      if (e && e.needClick) setStatus('Appuyez sur « Traduire » : la première fois, Chrome télécharge le modèle de traduction (une seule fois).');
      else if (e && e.message === 'quota') setStatus('Le quota quotidien du service de traduction gratuit est épuisé. Il se renouvelle demain, et dans Chrome sur ordinateur il n’y a aucune limite.', true);
      else setStatus('La traduction a échoué (peut-être faute de connexion). Réessayez dans un instant.', true);
    } finally {
      busy = false; goBtn.disabled = false;
      if (again) { again = false; run(false); }
    }
  }

  var tmr = null;
  function schedule() {
    clearTimeout(tmr);
    st.src = src.value; save();
    updCount();
    if (!src.value.trim()) { out.textContent = ''; setStatus(''); return; }
    // בתרגום בתוך המחשב – תוך כדי הקלדה. בשירות החיצוני – מחכים יותר, כדי לא לבזבז מכסה.
    var fast = HAS_T;
    tmr = setTimeout(function () { run(false); }, fast ? 450 : 1300);
  }
  function updCount() { var n = src.value.length; $('tg-count').textContent = n ? n.toLocaleString('fr-FR') + ' caractères' : ''; }

  src.addEventListener('input', schedule);
  goBtn.addEventListener('click', function () { clearTimeout(tmr); lastKey = ''; run(true); });
  src.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); goBtn.click(); } });
  selFrom.addEventListener('change', function () { st.from = selFrom.value; save(); lastKey = ''; schedule(); setConvLabels(); });
  selTo.addEventListener('change', function () { st.to = selTo.value; save(); lastKey = ''; schedule(); setConvLabels(); });
  $('tg-swap').addEventListener('click', function () {
    var a = selFrom.value, b = selTo.value;
    if (a === 'auto') a = src.value.trim() ? scriptGuess(src.value) || lastForeign : (b === 'he' ? 'en' : 'he');
    selFrom.value = b; selTo.value = a;
    if (out.textContent && !out.querySelector('.tg-ex')) src.value = out.textContent;
    st.from = selFrom.value; st.to = selTo.value; save();
    lastKey = ''; schedule(); setConvLabels(); track('swap');
  });
  $('tg-clear').addEventListener('click', function () { src.value = ''; out.textContent = ''; schedule(); src.focus(); });

  // ---------- הקראה ----------
  var voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices() || []; } catch (e) {} }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function pickVoice(code) {
    var c = code === 'he' ? /^(he|iw)/i : new RegExp('^' + code, 'i');
    var vs = voices.filter(function (v) { return c.test(v.lang); });
    vs.sort(function (x, y) { return score(y) - score(x); });
    function score(v) { return (/natural|online|google|neural/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1); }
    return vs[0] || null;
  }
  function speak(text, code, rate) {
    if (!('speechSynthesis' in window)) { setStatus('Ce navigateur ne sait pas lire à voix haute. Essayez Chrome ou Edge.', true); return; }
    text = (text || '').trim(); if (!text) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH[code] || code;
    var v = pickVoice(code);
    if (v) u.voice = v;
    else if (voices.length) setStatus('Aucune voix disponible sur cet appareil pour : ' + (NAME[code] || code) + '. Vous pouvez ajouter une voix dans les paramètres de langue de l’appareil.', true);
    u.rate = parseFloat(rate || st.rate || '1');
    speechSynthesis.speak(u);
  }
  $('tg-say').addEventListener('click', function () {
    var t = out.querySelector('.tg-ex') ? EX_OUT : out.textContent;
    speak(t, out.lang || selTo.value); track('speak');
  });
  $('tg-say-src').addEventListener('click', function () {
    var a = selFrom.value === 'auto' ? (scriptGuess(src.value) || 'en') : selFrom.value;
    speak(src.value, a); track('speak');
  });
  var rateSel = $('tg-rate'); rateSel.value = st.rate || '1';
  rateSel.addEventListener('change', function () { st.rate = rateSel.value; save(); });

  // ---------- העתקה ושליחה ----------
  function resultText() { return out.querySelector('.tg-ex') ? EX_OUT : out.textContent; }
  $('tg-copy').addEventListener('click', function () {
    var t = resultText(); if (!t) return;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { setStatus('✓ Traduction copiée'); }, function () {
      var r = document.createRange(); r.selectNodeContents(out); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); setStatus('✓ Traduction copiée');
    });
    track('copy');
  });
  var wa = $('tg-wa');
  wa.addEventListener('click', function () {
    var t = resultText();
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(t || '');
    track('wa');
  });

  // ---------- דיבור במקום הקלדה ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var micBtn = $('tg-mic'), rec = null, recOn = false;
  function micLang() {
    var a = selFrom.value;
    if (a === 'auto') a = src.value.trim() ? (scriptGuess(src.value) || 'he') : (selTo.value === 'he' ? lastForeign : 'he');
    return a;
  }
  function listen(code, onFinal, onInterim, onEnd) {
    var r = new SR();
    r.lang = SPEECH[code] || code; r.interimResults = true; r.continuous = !!onInterim;
    r.onresult = function (ev) {
      var fin = '', tmp = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) fin += ev.results[i][0].transcript; else tmp += ev.results[i][0].transcript;
      }
      if (fin) onFinal(fin.trim());
      if (onInterim) onInterim(tmp);
    };
    r.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setStatus('Il faut autoriser le navigateur à utiliser le micro (icône de cadenas près de l’adresse).', true);
      else if (e.error === 'no-speech') setStatus('Aucune voix détectée. Réessayez, plus près du micro.', true);
      else if (e.error === 'language-not-supported') setStatus('Le navigateur ne reconnaît pas la parole pour : ' + (NAME[code] || code) + '.', true);
      else if (e.error !== 'aborted') setStatus('Le micro s’est arrêté (' + e.error + ').', true);
    };
    r.onend = onEnd;
    r.start();
    return r;
  }
  var base = '';
  micBtn.addEventListener('click', function () {
    if (!SR) { setStatus('La reconnaissance vocale n’est pas disponible dans ce navigateur. Sur téléphone, vous pouvez appuyer sur le micro du clavier ; sur ordinateur, ouvrez la page dans Chrome.', true); return; }
    if (recOn && rec) { rec.stop(); return; }
    var code = micLang();
    base = src.value ? src.value.replace(/\s*$/, ' ') : '';
    recOn = true; micBtn.setAttribute('aria-pressed', 'true');
    setStatus('Écoute en : ' + NAME[code] + '… appuyez de nouveau pour arrêter');
    track('mic');
    try {
      rec = listen(code, function (fin) { base += fin + ' '; src.value = base; schedule(); },
        function (tmp) { src.value = base + tmp; updCount(); },
        function () { recOn = false; micBtn.setAttribute('aria-pressed', 'false'); src.value = base.trim(); schedule(); if (/^מקשיב/.test(status.textContent)) setStatus(''); });
    } catch (e) { recOn = false; micBtn.setAttribute('aria-pressed', 'false'); }
  });

  // ---------- לשוניות ----------
  [].forEach.call(document.querySelectorAll('.tg-tab[data-tab]'), function (b) {
    b.addEventListener('click', function () {
      var box = $('tg-' + b.getAttribute('data-tab')), open = box.hidden;
      box.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) track(b.getAttribute('data-tab'));
    });
  });
  var bigBtn = $('tg-big');
  function setBig() { app.classList.toggle('tg-big', !!st.big); bigBtn.setAttribute('aria-pressed', st.big ? 'true' : 'false'); }
  bigBtn.addEventListener('click', function () { st.big = !st.big; save(); setBig(); });
  setBig();

  // ---------- מילון אישי ----------
  function li(main, sub, onPick, onDel) {
    var el = document.createElement('li');
    var t = document.createElement('button'); t.type = 'button'; t.className = 'tg-li-t';
    t.textContent = main;
    if (sub) { var sm = document.createElement('small'); sm.textContent = sub; t.appendChild(sm); }
    if (onPick) t.addEventListener('click', onPick); else t.disabled = true;
    var d = document.createElement('button'); d.type = 'button'; d.className = 'tg-del'; d.textContent = '✕'; d.setAttribute('aria-label', 'Supprimer');
    d.addEventListener('click', onDel);
    el.appendChild(t); el.appendChild(d);
    return el;
  }
  function drawGl() {
    var ul = $('tg-gl-list'); ul.textContent = '';
    st.gl.forEach(function (g, i) {
      ul.appendChild(li(g.a + '  ←  ' + g.b, '', null, function () { st.gl.splice(i, 1); save(); drawGl(); lastKey = ''; schedule(); }));
    });
  }
  $('tg-gl-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = $('tg-gl-a').value.trim(), b = $('tg-gl-b').value.trim();
    if (!a || !b) return;
    st.gl = st.gl.filter(function (g) { return g.a.toLowerCase() !== a.toLowerCase(); });
    st.gl.push({ a: a, b: b }); save(); drawGl();
    $('tg-gl-a').value = ''; $('tg-gl-b').value = ''; $('tg-gl-a').focus();
    lastKey = ''; schedule(); track('glossary');
  });
  drawGl();

  // ---------- היסטוריה ----------
  var histT = null;
  function remember(s, t, a, b) {
    clearTimeout(histT);
    histT = setTimeout(function () {
      if (st.hist[0] && st.hist[0].s === s && st.hist[0].b === b) return;
      // הקלדה נמשכת: מחליפים את הרשומה האחרונה אם היא תחילת אותו טקסט
      if (st.hist[0] && s.indexOf(st.hist[0].s) === 0 && Date.now() - st.hist[0].at < 120000) st.hist.shift();
      st.hist.unshift({ s: s.slice(0, 2000), t: t.slice(0, 3000), a: a, b: b, at: Date.now() });
      st.hist = st.hist.slice(0, 40); save(); drawHist();
    }, 2500);
  }
  function drawHist() {
    var ul = $('tg-hist-list'); ul.textContent = '';
    st.hist.forEach(function (h, i) {
      var cut = function (x) { return x.length > 90 ? x.slice(0, 90) + '…' : x; };
      ul.appendChild(li(cut(h.s), (NAME[h.a] || h.a) + ' ← ' + (NAME[h.b] || h.b) + ': ' + cut(h.t), function () {
        selFrom.value = h.a; selTo.value = h.b; st.from = h.a; st.to = h.b;
        src.value = h.s; out.textContent = h.t; out.dir = dirOf(h.b); out.lang = h.b;
        lastKey = h.a + '|' + h.b + '|' + h.s.trim() + '|' + JSON.stringify(st.gl);
        st.src = h.s; save(); updCount(); window.scrollTo({ top: app.offsetTop - 70, behavior: 'smooth' });
      }, function () { st.hist.splice(i, 1); save(); drawHist(); }));
    });
  }
  $('tg-hist-clear').addEventListener('click', function () { st.hist = []; save(); drawHist(); });
  drawHist();

  // ---------- מצב שיחה ----------
  var convA = 'he', convB = 'en', convRec = null;
  function setConvLabels() {
    var f = selFrom.value, t = selTo.value;
    var other = f !== 'he' && f !== 'auto' ? f : (t !== 'he' ? t : lastForeign || 'en');
    convA = 'he'; convB = other === 'he' ? 'en' : other;
    $('tg-conv-a-l').textContent = 'Hébreu';
    $('tg-conv-b-l').textContent = NATIVE[convB] || NAME[convB];
  }
  setConvLabels();
  function convTurn(btn, from, to, side) {
    if (!SR) { setStatus('La reconnaissance vocale n’est pas disponible dans ce navigateur. Le mode conversation fonctionne dans Chrome et Edge.', true); return; }
    if (convRec) { convRec.stop(); return; }
    btn.classList.add('on');
    track('conv');
    var got = '';
    try {
      convRec = listen(from, function (fin) { got += fin + ' '; }, null, async function () {
        convRec = null; btn.classList.remove('on');
        got = got.trim(); if (!got) return;
        var item = document.createElement('li'); item.className = side; item.textContent = got;
        var sm = document.createElement('small'); sm.textContent = '…'; item.appendChild(sm);
        var log = $('tg-conv-log'); log.insertBefore(item, log.firstChild);
        try {
          var res = await translateText(got, from, to, true);
          sm.textContent = res; speak(res, to);
        } catch (e) { sm.textContent = e && e.needClick ? 'Appuyez de nouveau : Chrome télécharge le modèle de traduction' : 'La traduction a échoué'; }
      });
    } catch (e) { convRec = null; btn.classList.remove('on'); }
  }
  $('tg-conv-a').addEventListener('click', function () { convTurn(this, convA, convB, 'a'); });
  $('tg-conv-b').addEventListener('click', function () { convTurn(this, convB, convA, 'b'); });

  // ---------- תרגום מתמונה (מצלמה, קובץ, הדבקה, גרירה) ----------
  var fileIn = $('tg-file'), camBtn = $('tg-cam'), imgBusy = false;
  function shrink(file) {
    return new Promise(function (ok, bad) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var max = 1800, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', 0.85).split(',')[1]);
      };
      im.onerror = function () { URL.revokeObjectURL(url); bad(new Error('img')); };
      im.src = url;
    });
  }
  async function fromImage(file) {
    if (!file || !/^image\//.test(file.type)) { setStatus('Seule une image peut être traduite (photo, capture d’écran ou fichier image).', true); return; }
    if (imgBusy) return;
    imgBusy = true; camBtn.disabled = true;
    var to = selTo.value;
    setStatus('Lecture du texte de l’image et traduction vers : ' + NAME[to] + '…');
    track('image');
    try {
      var data = await shrink(file);
      var d = await post('/img', { to: to, image: { mime: 'image/jpeg', data: data } }, 90000);
      if (d && d.error === 'quota') { setStatus('Vous avez atteint le quota quotidien de traduction d’images (15 par jour). Il se renouvelle demain.', true); return; }
      if (!d || d.error) { setStatus('Le serveur est occupé pour le moment. Réessayez dans une minute.', true); return; }
      if (!d.found) { setStatus('Aucun texte trouvé dans l’image. Essayez une photo plus proche et plus nette, avec une bonne lumière.', true); return; }
      if (selFrom.value !== 'auto' && d.from && NAME[d.from]) selFrom.value = d.from;
      src.value = d.src; updCount(); st.src = d.src; save();
      out.textContent = d.t; out.dir = dirOf(to); out.lang = to;
      lastKey = (d.from || selFrom.value) + '|' + to + '|' + d.src.trim() + '|' + JSON.stringify(st.gl);
      usedEngine = 'image'; showEngine();
      setStatus('✓ Traduit à partir de l’image' + (d.from && NAME[d.from] ? ' (' + NAME[d.from] + ' ← ' + NAME[to] + ')' : ''));
      remember(d.src, d.t, d.from || 'auto', to);
    } catch (e) { setStatus('Impossible de lire l’image. Réessayez.', true); }
    finally { imgBusy = false; camBtn.disabled = false; fileIn.value = ''; }
  }
  camBtn.addEventListener('click', function () { fileIn.click(); });
  fileIn.addEventListener('change', function () { if (fileIn.files && fileIn.files[0]) fromImage(fileIn.files[0]); });
  src.addEventListener('paste', function (e) {
    var it = e.clipboardData && [].slice.call(e.clipboardData.items || []).filter(function (i) { return /^image\//.test(i.type); })[0];
    if (it) { e.preventDefault(); fromImage(it.getAsFile()); }
  });
  ['dragover', 'drop'].forEach(function (ev) {
    src.addEventListener(ev, function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (ev === 'dragover') { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) e.preventDefault(); return; }
      if (f && /^image\//.test(f.type)) { e.preventDefault(); fromImage(f); }
    });
  });

  // ---------- תרגום מסמכים: PDF, Word, TXT (נקרא בדפדפן, בלי להעלות את הקובץ) ----------
  var MAX_DOC = 60000;
  // קובץ שלא מגיע (חיבור תקוע או סינון אינטרנט) לא משאיר את הדף ממתין לנצח
  function limit(p, ms) {
    var t;
    return Promise.race([p, new Promise(function (ok, bad) { t = setTimeout(function () { bad(new Error('load')); }, ms); })])
      .finally(function () { clearTimeout(t); });
  }
  function loadScript(u) {
    var s = document.createElement('script');
    return limit(new Promise(function (ok, bad) { s.src = u; s.onload = ok; s.onerror = function () { bad(new Error('load')); }; document.head.appendChild(s); }), 45000)
      .catch(function (e) { s.remove(); throw e; });
  }
  // ב-PDF כל שורה מודפסת נשברת באמצע משפט; מחברים שורות של אותה פסקה כדי שהתרגום יקבל משפט שלם
  function reflow(t) {
    var outp = [], cur = '';
    t.split('\n').forEach(function (ln) {
      ln = ln.trim();
      if (!ln) { if (cur) outp.push(cur); cur = ''; outp.push(''); return; }
      if (!cur) { cur = ln; return; }
      if (/[.!?:;׃"”)\]]$/.test(cur) || cur.length < 45 || /^[-•●▪*\d]+[.)]?\s/.test(ln)) { outp.push(cur); cur = ln; }
      else cur += ' ' + ln;
    });
    if (cur) outp.push(cur);
    return outp.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  async function pdfText(buf) {
    if (!window.pdfjsLib) await loadScript('/assets/vendor/pdfjs/pdf.min.js');
    if (!window.pdfjsLib) throw new Error('load'); // חזר דף חסימה במקום הקובץ
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.js';
    var task = window.pdfjsLib.getDocument({ data: buf }), pages = [], doc;
    try { doc = await limit(task.promise, 60000); }
    catch (e) { if (e.message === 'load' || /worker/i.test(e.message)) { task.destroy().catch(function () {}); throw new Error('load'); } throw e; }
    for (var i = 1; i <= doc.numPages; i++) {
      var tc = await (await doc.getPage(i)).getTextContent();
      pages.push(reflow(tc.items.map(function (it) { return (it.str || '') + (it.hasEOL ? '\n' : ''); }).join('').replace(/[ \t]+\n/g, '\n').trim()));
      setStatus('Lecture du document… page ' + i + ' sur ' + doc.numPages);
    }
    return pages.join('\n\n');
  }
  // קורא קובץ אחד מתוך ZIP (קובץ Word הוא ZIP), בלי ספרייה: DecompressionStream של הדפדפן
  async function zipEntry(buf, name) {
    var dv = new DataView(buf), e = buf.byteLength - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('zip');
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), dec = new TextDecoder();
    for (var i = 0; i < n; i++) {
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true),
          xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      var fname = dec.decode(new Uint8Array(buf, p + 46, nl));
      if (fname === name) {
        var start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
        var data = new Uint8Array(buf, start, csize);
        if (method === 0) return data;
        var ds = new DecompressionStream('deflate-raw');
        return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer());
      }
      p += 46 + nl + xl + cl;
    }
    throw new Error('no ' + name);
  }
  async function docxText(buf) {
    var xml = new TextDecoder().decode(await zipEntry(buf, 'word/document.xml'));
    var d = new DOMParser().parseFromString(xml, 'application/xml'), out2 = [];
    [].forEach.call(d.getElementsByTagNameNS('*', 'p'), function (p) {
      var t = '';
      [].forEach.call(p.getElementsByTagNameNS('*', '*'), function (el) {
        if (el.localName === 't') t += el.textContent;
        else if (el.localName === 'tab') t += '\t';
        else if (el.localName === 'br') t += '\n';
      });
      out2.push(t);
    });
    return out2.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  var docName = '';
  async function fromDoc(file) {
    if (!file) return;
    var name = file.name || '', low = name.toLowerCase(), text = '';
    setStatus('Lecture du document…');
    track('doc');
    try {
      var buf = await file.arrayBuffer();
      if (/\.pdf$/.test(low) || file.type === 'application/pdf') text = await pdfText(buf);
      else if (/\.docx$/.test(low)) text = await docxText(buf);
      else if (/\.txt$/.test(low) || /^text\//.test(file.type)) text = new TextDecoder().decode(buf);
      else if (/\.doc$/.test(low)) { setStatus('Les anciens fichiers Word (.doc) ne sont pas pris en charge. Enregistrez-le au format docx dans Word et réessayez.', true); return; }
      else { setStatus('Vous pouvez traduire un fichier PDF, Word (docx) ou TXT.', true); return; }
    } catch (e) {
      setStatus(e && e.message === 'load' ? 'Nous n’avons pas pu charger le lecteur PDF. Vérifiez la connexion Internet (votre filtre le bloque peut-être) et réessayez.'
        : 'Impossible de lire le fichier. S’il est protégé par un mot de passe, ouvrez-le et enregistrez-en une copie sans mot de passe.', true); return;
    }
    finally { $('tg-docfile').value = ''; }
    text = text.replace(/\r/g, '').trim();
    if (text.replace(/\s/g, '').length < 15) { setStatus('Aucun texte trouvé dans le document – il s’agit probablement d’un scan. Photographiez la page et traduisez-la avec 📷 Photo.', true); return; }
    var cut = text.length > MAX_DOC;
    if (cut) text = text.slice(0, MAX_DOC);
    docName = name.replace(/\.[^.]+$/, '');
    src.value = text; updCount(); st.src = text.slice(0, 20000); save();
    setStatus((cut ? 'Document long : traduction des 60 000 premiers caractères. ' : '') + 'Document lu, traduction en cours…');
    clearTimeout(tmr); lastKey = ''; run(true);
  }
  $('tg-doc').addEventListener('click', function () { $('tg-docfile').click(); });
  $('tg-docfile').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) fromDoc(f); });

  // ---------- הורדת התרגום כקובץ Word ----------
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files) {   // ZIP בלי דחיסה – מספיק לקובץ Word
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
      parts.push(h.buffer, nm, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cd.push(c.buffer, nm);
      off += 30 + nm.length + data.length;
    });
    var cdLen = cd.reduce(function (s, b) { return s + (b.byteLength || b.length); }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdLen, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [e.buffer]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function xmlEsc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function makeDocx(text, lang) {
    var rtl = dirOf(lang) === 'rtl';
    var paras = text.split('\n').map(function (ln) {
      return '<w:p><w:pPr>' + (rtl ? '<w:bidi/><w:jc w:val="right"/>' : '') + '</w:pPr><w:r><w:rPr>' + (rtl ? '<w:rtl/>' : '') +
        '<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">' + xmlEsc(ln) + '</w:t></w:r></w:p>';
    }).join('');
    return zipStore([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + paras +
        '<w:sectPr>' + (rtl ? '<w:bidi/>' : '') + '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>']
    ]);
  }
  $('tg-word').addEventListener('click', function () {
    var t = resultText(); if (!t) { setStatus('Aucune traduction à télécharger pour le moment.', true); return; }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(makeDocx(t, out.lang || selTo.value));
    a.download = (docName ? docName + ' - ' : '') + 'Traduction – ' + (NAME[out.lang || selTo.value] || '') + '.docx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    track('word');
  });

  // ---------- תרגום הודעה קולית / הקלטה: תמלול בענן של כלי התמלול, ואז תרגום ----------
  var TAMLUL = 'https://gilad-hub.gilad4049.workers.dev/tamlul';
  function blob64(blob) {
    return new Promise(function (ok, bad) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = bad; r.readAsDataURL(blob); });
  }
  // בקשה לשרת התמלול עם זמן קצוב (גם לקריאת התשובה)
  async function askTamlul(path, opts, ms) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, ms);
    try {
      var r = await fetch(TAMLUL + path, Object.assign({ signal: ctl.signal }, opts));
      if (r.status === 429) throw new Error('limit');
      return await r.json();
    } catch (e) { throw e.message === 'limit' ? e : new Error('net'); }
    finally { clearTimeout(timer); }
  }
  async function fromVoice(file) {
    if (!file) return;
    clearTimeout(tmr); // תרגום מושהה של התיבה לא ידרוס את הודעות ההקלטה
    if (file.size > 5e6) { setStatus('L’enregistrement est trop long pour cet outil (environ 5 minutes maximum). Pour un long enregistrement en hébreu, utilisez l’outil de transcription (/kelim/tamlul/), puis collez le texte.', true); return; }
    $('tg-voice').disabled = true;
    track('voice');
    try {
      var data = await blob64(file), to = selTo.value;
      if (selFrom.value === 'he') {
        // עברית: התמלול של כלי התמלול (מודל ivrit.ai), ואז תרגום
        setStatus('Envoi de l’enregistrement pour transcription…');
        fetch(TAMLUL + '/warm', { method: 'POST' }).catch(function () {});
        var j = await askTamlul('/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ b64: data, lang: 'he' }) }, 90000);
        if (!j.token) throw new Error(j.error || 'run');
        var t0 = Date.now(), segs = null;
        while (!segs) {
          await new Promise(function (ok) { setTimeout(ok, Date.now() - t0 < 120e3 ? 1500 : 3000); });
          var s2 = await askTamlul('/status/' + j.token, {}, 30000);
          if (s2.status === 'COMPLETED') segs = s2.segments || [];
          else if (s2.status === 'FAILED' || s2.status === 'CANCELLED' || s2.error) throw new Error('failed');
          else setStatus(s2.status === 'IN_QUEUE' ? 'En file d’attente pour la transcription. La première fois, cela peut prendre une minute…' : 'Transcription de l’enregistrement…');
          if (Date.now() - t0 > 10 * 60e3) throw new Error('timeout');
        }
        var text = segs.map(function (x) { return x.text; }).join(' ').replace(/\s+/g, ' ').trim();
        if (!text) { setStatus('Aucune voix détectée dans l’enregistrement.', true); return; }
        src.value = text; updCount(); st.src = text; save();
        setStatus('Enregistrement transcrit, traduction en cours…');
        clearTimeout(tmr); lastKey = ''; run(true);
        return;
      }
      // כל שפה אחרת: שרת המתרגם שומע, מתמלל ומתרגם בבת אחת
      setStatus('Écoute de l’enregistrement et traduction vers : ' + NAME[to] + '…');
      var d = await post('/voice', { to: to, mime: file.type || 'audio/ogg', data: data }, 120000);
      if (d && d.error === 'quota') { setStatus('Vous avez atteint le quota quotidien de traduction d’enregistrements (15 par jour). Il se renouvelle demain.', true); return; }
      if (!d || d.error) { setStatus('Le serveur est occupé pour le moment. Réessayez dans une minute.', true); return; }
      if (!d.found) { setStatus('Aucune voix détectée dans l’enregistrement.', true); return; }
      if (selFrom.value !== 'auto' && d.from && NAME[d.from]) selFrom.value = d.from;
      src.value = d.src; updCount(); st.src = d.src; save();
      out.textContent = d.t; out.dir = dirOf(to); out.lang = to;
      lastKey = (d.from || selFrom.value) + '|' + to + '|' + d.src.trim() + '|' + JSON.stringify(st.gl);
      usedEngine = 'voice'; showEngine();
      setStatus('✓ Enregistrement traduit' + (d.from && NAME[d.from] ? ' (' + NAME[d.from] + ' ← ' + NAME[to] + ')' : ''));
      remember(d.src, d.t, d.from || 'auto', to);
    } catch (e) {
      setStatus(e && e.message === 'limit' ? 'Vous avez atteint le nombre de transcriptions pour aujourd’hui. Vous pourrez réessayer demain.' : e && e.message === 'net' ? 'Le serveur de transcription ne répond pas. Vérifiez la connexion Internet (votre filtre le bloque peut-être) et réessayez.' : 'Impossible de traduire l’enregistrement. Réessayez, ou essayez un autre fichier audio (ogg, mp3, m4a).', true);
    } finally { $('tg-voice').disabled = false; $('tg-voicefile').value = ''; }
  }
  $('tg-voice').addEventListener('click', function () { $('tg-voicefile').click(); });
  $('tg-voicefile').addEventListener('change', function () { var f = this.files && this.files[0]; if (f) fromVoice(f); });
  // גרירה של מסמך או של הקלטה לתיבת הטקסט
  src.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f) return;
    if (/\.(pdf|docx|txt)$/i.test(f.name)) { e.preventDefault(); fromDoc(f); }
    else if (/^(audio|video)\//.test(f.type) || /\.(opus|ogg|m4a|mp3|wav|aac|amr)$/i.test(f.name)) { e.preventDefault(); fromVoice(f); }
  });

  // ---------- פתיחה ----------
  // דף נחיתה לזוג שפות (data-from / data-to) – הכיוון של הדף גובר על מה שנשמר
  if (app.dataset.from && (NAME[app.dataset.from] || app.dataset.from === 'auto')) selFrom.value = app.dataset.from;
  if (app.dataset.to && NAME[app.dataset.to]) selTo.value = app.dataset.to;
  setConvLabels();
  var q = null;
  try { q = new URLSearchParams(location.search).get('q'); } catch (e) {}
  // טקסט שמגיע אחרי # (מקיצור מקשים או מקישור): לא נשלח לשרת ולא נרשם בסטטיסטיקה.
  // #q=טקסט&to=he – ואחרי הקריאה מנקים אותו מהכתובת.
  try {
    var hp = new URLSearchParams(location.hash.replace(/^#/, ''));
    if (hp.get('q')) {
      q = hp.get('q');
      selFrom.value = 'auto';
      if (hp.get('to') && NAME[hp.get('to')]) selTo.value = hp.get('to');
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (e) {}
  var landing = !!app.dataset.exSrc;
  if (landing) { EX_SRC = app.dataset.exSrc; EX_OUT = app.dataset.exOut || ''; }
  if (q) { src.value = q.slice(0, 20000); schedule(); }
  else if (st.src && !landing) { src.value = st.src; updCount(); schedule(); }
  else if (!st.seen || landing) {
    // דוגמה מלאה בכניסה הראשונה (ובדף של זוג שפות – הדוגמה של הדף)
    var exFrom = landing ? (app.dataset.from === 'auto' ? (scriptGuess(EX_SRC) || 'en') : app.dataset.from) : 'en';
    var exTo = landing ? selTo.value : 'he';
    src.value = EX_SRC; updCount();
    out.textContent = EX_OUT;
    var ex = document.createElement('span'); ex.className = 'tg-ex'; ex.textContent = 'Ceci est un exemple. Écrivez, collez ou enregistrez votre propre texte.'; ex.dir = 'rtl';
    out.appendChild(ex); out.dir = dirOf(exTo); out.lang = exTo;
    st.seen = true; save();
    lastKey = exFrom + '|' + exTo + '|' + EX_SRC + '|' + JSON.stringify(st.gl);
    src.addEventListener('focus', function once() { src.removeEventListener('focus', once); if (src.value === EX_SRC) src.select(); });
  }
  if (!HAS_T) engineEl.textContent = 'Dans ce navigateur, la traduction se fait sur le serveur de traduction du projet d’outils (le texte n’est pas conservé). Dans Chrome sur ordinateur, la traduction se fait dans l’ordinateur : en privé, rapide et sans limite.';
  else engineEl.textContent = '🔒 Dans ce navigateur, la traduction se fait dans l’ordinateur. Le texte n’est envoyé nulle part.';
})();
