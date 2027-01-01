// מחשבון גימטריה (/kodesh/gimatria/) – מקלידים מילה, שם או משפט, ומקבלים את הגימטריה תוך כדי הקלדה.
// שלוש שיטות: מספר הכרחי (רגיל, סופיות כרגילות), סופיות גדולות (ך=500 … ץ=900), ומספר קטן (בלי האפסים: י=1, ק=1).
// ניקוד, טעמים, גרש, גרשיים ומרכאות נמחקים לפני החישוב; כל תו שאינו אות עברית מפריד בין מילים.
// הסריקה בתנ"ך רצה ב-Web Worker (אותו קובץ), ומתחילה רק כשהמשתמש נוגע, גולל או מתקרב לרשימה – כדי שהדף לא ייתקע בטלפון.
// הכול בטלפון, בלי שרת. נשמר רק ב-localStorage במפתח kodesh-gimatria (הכפתור data-wipe מוחק אותו).
// innerHTML נבנה רק מאותיות עבריות ומספרים שעברו סינון, אף פעם לא מטקסט גולמי של המשתמש.
// מדידה: window.toolUsed(tool, {action}) מ-kelim.js – type / method / num / pick / copy / wa / reset, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var IN_WORKER = typeof document === 'undefined';
  var SRC = IN_WORKER ? '' : (document.currentScript || {}).src;
  var root = IN_WORKER ? null : document.getElementById('gimatria');
  if (!IN_WORKER && !root) return;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'kodesh-gimatria';
  var TOOL = (!IN_WORKER && document.body.getAttribute('data-tool')) || 'gimatria';
  var LINK = 'https://hakelim.com/kodesh/gimatria/';
  var DEF = { t: 'Chalom Aleikhem', m: 'reg', n: '' };
  var MAX_ROWS = 30;

  var LET = 'אבגדהוזחטיכלמנסעפצקרשת';
  var VAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400];
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var BIG = { 'ך': 500, 'ם': 600, 'ן': 700, 'ף': 800, 'ץ': 900 };
  var NAMES = { reg: 'Mispar Hechrechi', big: 'Grandes lettres finales', small: 'Mispar Katan', ord: 'Mispar Siduri', atb: 'Atbash' };
  // הדף באנגלית (/kodesh/gimatria/en/) מגדיר window.GM_L עם הטקסטים באנגלית ושמות הספרים. בלי GM_L הכול נשאר בעברית.
  var EN = IN_WORKER ? null : window.GM_L || null;
  if (EN) { NAMES = EN.names; LINK = EN.link; KEY = EN.key; DEF = EN.def; }
  // דף בשפה נוספת (צרפתית): assets/gematria-en.js ממלא את GM_L.tx. בלי זה נשארים הטקסטים באנגלית.
  var X = (EN && EN.tx) || {}, LOC = (EN && EN.locale) || 'en-US';

  // ערך של אות בשיטה: reg / big / small
  function val(ch, m) {
    if (m === 'big' && BIG[ch]) return BIG[ch];
    var base = FIN[ch] || ch, i = LET.indexOf(base);
    if (i < 0) return 0;
    if (m === 'ord') return i + 1; // א=1 … ת=22
    if (m === 'atb') return VAL[21 - i]; // א=ת (400), ב=ש (300) …
    var v = VAL[i];
    if (m === 'small') { while (v >= 10) v = v / 10; }
    return v;
  }

  // טקסט ← רשימת מילים בעברית נקייה + כמה תווים לועזיים או ספרות דילגנו
  function parse(raw) {
    var s = String(raw || '').normalize('NFKD')
      .replace(/װ/g, 'וו').replace(/ױ/g, 'וי').replace(/ײ/g, 'יי') // ליגטורות יידיש
      .replace(/[֑-ׇֽֿׁׂׅׄ̀-ͯ‎‏‪-‮]/g, '') // ניקוד, טעמים, סימני כיוון
      .replace(/[׳״'"`׳״‘’“”]/g, ''); // גרש, גרשיים ומרכאות: ת"ו = תו
    var skipped = (s.match(/[^\sא-ת\p{P}\p{S}]/gu) || []).filter(function (c) { return /[\p{L}\p{N}]/u.test(c); });
    var words = s.split(/[^א-ת]+/).filter(Boolean);
    return { words: words, skipped: skipped };
  }
  function wordVal(w, m) { var t = 0; for (var i = 0; i < w.length; i++) t += val(w[i], m); return t; }

  // מספר ← כתיב עברי: 376 = שע״ו, 15 = ט״ו, 5787 = ה׳תשפ״ז
  function hebNum(n) {
    if (!(n > 0) || n >= 1000000) return '';
    var th = Math.floor(n / 1000), r = n % 1000, out = '';
    if (th) out = hebNum(th).replace(/[׳״]/g, '') + '׳';
    if (!r) return out;
    var s = '';
    while (r >= 400) { s += 'ת'; r -= 400; }
    if (r >= 100) { s += 'קרש'[Math.floor(r / 100) - 1]; r %= 100; }
    if (r === 15) s += 'טו';
    else if (r === 16) s += 'טז';
    else {
      if (r >= 10) { s += 'יכלמנסעפצ'[Math.floor(r / 10) - 1]; r %= 10; }
      if (r) s += 'אבגדהוזחט'[r - 1];
    }
    s = s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
    return out + s;
  }

  // רשימה מקומית של מילים ושמות מוכרים. הערכים מחושבים כאן בקוד, ולכן תמיד מדויקים.
  // מילה בודדת מופרדת ברווח; ביטוי של כמה מילים כתוב עם קו תחתון ומוצג עם רווח.
  var BANK = ('אחד אהבה חי חיים יין סוד שלום אמת חסד צדקה תורה מצוה שבת ישראל משיח נחש גאולה אמונה ברכה שמחה טוב לב מזל ' +
    'בית אור ציון ירושלים תפילה תשובה ברית מילה נשמה נפש רוח שמים ארץ אדם מים אש עולם שנה יום לילה שמש ירח ' +
    'כוכב עץ פרי לחם מלך כהן לוי נביא חכם חכמה בינה דעת ענוה יראה שמע אמן הללויה קדוש קדושה טהרה שכינה ' +
    'מלאך כבוד נס פלא מנורה חנוכה פורים פסח שבועות סוכות סוכה לולב אתרוג שופר מזוזה תפילין ציצית טלית ' +
    'כיפה ספר תהילים משנה גמרא הלכה פרשה פסוק אות שם בן בת אב אם אח אחות סבא סבתא משפחה חתן כלה חופה ' +
    'נישואין זיווג בשורה הצלחה פרנסה בריאות רפואה תודה חן שירה רינה גילה עם ' +
    'אברהם יצחק יעקב שרה רבקה רחל לאה יוסף משה אהרן מרים דוד שלמה אליהו יהושע שמואל דניאל ' +
    'נח אליעזר בנימין יהודה ראובן שמעון יששכר זבולון דן נפתלי גד אשר מנחם נחמן מאיר ' +
    'יונתן נתן אריה צבי מרדכי אסתר רות נעמי חנה נעמה דבורה יהודית תמר מיכל אביגיל אורי איתי אלון עדי ' +
    'טבע נצח הוד יסוד מלכות כתר גבורה תפארת ' +
    'גן_עדן פדיון_הבן רפואה_שלמה אהבת_ישראל עם_ישראל ארץ_ישראל שבת_שלום חג_שמח מזל_טוב בית_המקדש ספר_תורה בר_מצוה בת_מצוה').split(' ');
  var seen = {};
  BANK = BANK.filter(function (w) { if (!w || seen[w]) return false; seen[w] = 1; return true; })
    .map(function (w) { return w.replace(/_/g, ' '); });
  function bankVal(w, m) { return w.split(' ').reduce(function (t, x) { return t + wordVal(x, m); }, 0); }

  // ---------- התנ"ך: כל המילים והרצפים שיש להם אותו ערך ----------
  // assets/kodesh-tanach.txt: כל התנ"ך בלי ניקוד (ספריא, Tanach with Text Only, נחלת הכלל), נטען ברקע אחרי שהדף עולה.
  // '#ספר', '@' לפרק חדש, ושורה לכל פסוק. רצף = מילים צמודות באותו פרק (גם מעבר לסוף פסוק), 2 עד MAXW מילים.
  // שמות הקודש (יי, אלהים וכו') לא מוצגים: מילה כזו לא נכנסת לרשימה, ורצף לא עובר דרכה.
  var TANACH_URL = '/assets/kodesh-tanach.txt?v=1';
  var MAXW = 120, PAGE = 100, CAP = 8000;
  var BAN_RE = /יהוה|אלהי|אלוה/, BAN_X = { 'יה': 1, 'אדני': 1, 'שדי': 1, 'אל': 1 };
  var T = null, tState = 'idle'; // idle / loading / ready / fail
  function loadTanach(done, fail) {
    if (tState !== 'idle') return;
    tState = 'loading';
    fetch(TANACH_URL).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); }).then(function (txt) {
      var tok = [], tv = [], books = [], vb = [], vc = [], vn = [], chap = [], book = -1, ch = 0, vs = 0;
      var lines = txt.split('\n');
      for (var i = 0; i < lines.length; i++) {
        var l = lines[i];
        if (!l) continue;
        if (l.charAt(0) === '#') { books.push(l.slice(1)); book++; ch = 0; continue; }
        if (l === '@') { ch++; vs = 0; chap.push(tok.length); continue; }
        vs++; var vi = vb.length; vb.push(book); vc.push(ch); vn.push(vs);
        var ws = l.split(' ');
        for (var k = 0; k < ws.length; k++) { tok.push(ws[k]); tv.push(vi); }
      }
      chap.push(tok.length);
      var ban = new Uint8Array(tok.length), freq = new Map();
      for (var j = 0; j < tok.length; j++) {
        var w = tok[j];
        if (BAN_RE.test(w) || BAN_X[w]) { ban[j] = 1; continue; }
        freq.set(w, (freq.get(w) || 0) + 1);
      }
      var uw = Array.from(freq.keys()).sort(function (a, c) { return freq.get(c) - freq.get(a); }); // הנפוצות קודם
      T = { tok: tok, tv: tv, books: books, vb: vb, vc: vc, vn: vn, chap: chap, ban: ban, uw: uw, vals: {}, uvals: {} };
      tState = 'ready'; cache = {}; done();
    }).catch(function () { tState = 'fail'; fail(); });
  }
  function tVals(m) {
    if (!T.vals[m]) {
      var a = new Int32Array(T.tok.length);
      for (var i = 0; i < a.length; i++) a[i] = T.ban[i] ? -1 : wordVal(T.tok[i], m);
      var u = new Int32Array(T.uw.length);
      for (var j = 0; j < u.length; j++) u[j] = wordVal(T.uw[j], m);
      T.vals[m] = a; T.uvals[m] = u;
    }
    return T.vals[m];
  }
  function plain(n) { return hebNum(n).replace(/[׳״]/g, ''); }
  function ref(vi) { return [T.vb[vi], T.books[T.vb[vi]], T.vc[vi], T.vn[vi]]; }
  function refText(r) { // [מספר ספר, שם, פרק, פסוק]
    if (EN) return (EN.books[r[0]] || r[1]) + ' ' + r[2] + ':' + r[3];
    return r[1] + ' ' + plain(r[2]) + ', ' + plain(r[3]);
  }
  // כל המילים והרצפים בערך n: קודם מהרשימה המוכרת, אחר כך מילים מהתנ"ך (הנפוצות קודם), ואז רצפים (הקצרים קודם).
  // כל הערכים חיוביים, ולכן חלון זז (two pointers) מוצא בכל פרק את כל הרצפים בסכום n במעבר אחד.
  var cache = {}, cacheN = 0;
  function matches(n, m, not) {
    var key = m + ':' + n, out = cache[key];
    if (!out) {
      out = [];
      var seenT = {};
      var add = function (t, r) { if (seenT[t]) return; seenT[t] = 1; out.push({ t: t, r: r || '' }); };
      for (var i = 0; i < BANK.length; i++) if (bankVal(BANK[i], m) === n) add(BANK[i]);
      if (T) {
        var vals = tVals(m), u = T.uvals[m], ph = [];
        for (var j = 0; j < u.length; j++) if (u[j] === n) add(T.uw[j]);
        for (var c = 0; c + 1 < T.chap.length && ph.length < CAP; c++) {
          var e = T.chap[c + 1], lo = T.chap[c], s = 0;
          for (var r = lo; r < e; r++) {
            if (vals[r] < 0) { lo = r + 1; s = 0; continue; }
            s += vals[r];
            while (s > n && lo <= r) s -= vals[lo++];
            if (s === n && r > lo && r - lo < MAXW) ph.push([lo, r]);
          }
        }
        ph.sort(function (x, y) { return (x[1] - x[0]) - (y[1] - y[0]) || x[0] - y[0]; });
        for (var p = 0; p < ph.length; p++) add(T.tok.slice(ph[p][0], ph[p][1] + 1).join(' '), ref(T.tv[ph[p][0]]));
      }
      if (++cacheN > 60) { cache = {}; cacheN = 0; }
      cache[key] = out;
    }
    return not ? out.filter(function (x) { return x.t !== not; }) : out;
  }

  // בתוך ה-Worker: מקבלים {key, n, m, not, k} ומחזירים רק את k ההתאמות הראשונות (לא את כל המילון).
  if (IN_WORKER) {
    var queue = [];
    var answer = function (q) { var all = matches(q.n, q.m, q.not); self.postMessage({ key: q.key, base: q.base, cnt: all.length, items: all.slice(0, q.k) }); };
    self.onmessage = function (e) { if (tState === 'ready') answer(e.data); else queue.push(e.data); };
    loadTanach(function () { self.postMessage({ ready: true }); queue.forEach(answer); queue = []; }, function () { self.postMessage({ fail: true }); });
    return;
  }

  // הפעלת הסריקה: פעם אחת, במגע/גלילה/הקלדה ראשונה או כשהרשימה מתקרבת למסך. בלי Worker – באותו thread, כמו קודם.
  var worker = null, started = false, got = {}, last = {}, asked = {};
  function redraw() { calc(); byNum(); }
  function inPage() { worker = null; tState = 'idle'; loadTanach(redraw, redraw); }
  function start() {
    if (started) return;
    started = true;
    if (!window.Worker || !SRC) return inPage();
    try { worker = new Worker(SRC); } catch (e) { return inPage(); }
    tState = 'loading';
    worker.onerror = function () { if (worker) { worker.terminate(); inPage(); } };
    worker.onmessage = function (e) {
      var d = e.data;
      if (d.ready) tState = 'ready';
      else if (d.fail) { tState = 'fail'; worker.terminate(); worker = null; }
      else got[d.key] = last[d.base] = d;
      redraw();
    };
    redraw();
  }
  // מחזיר {cnt, items}, או null כשהתשובה מה-Worker עוד בדרך (ואז משאירים את הרשימה שעל המסך)
  function find(n, m, not, k) {
    if (worker) {
      var base = m + ':' + n + ':' + (not || ''), key = base + ':' + k;
      if (got[key]) return got[key];
      if (!asked[key]) { asked[key] = 1; worker.postMessage({ key: key, base: base, n: n, m: m, not: not, k: k }); }
      if (last[base]) return last[base];
      if (tState === 'ready') return null;
    }
    var all = matches(n, m, not);
    return { cnt: all.length, items: all.slice(0, k) };
  }

  function load() { try { var v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var sent = {};
  function used(a) { if (sent[a]) return; sent[a] = 1; if (window.toolUsed) window.toolUsed(TOOL, { action: a }); }
  function b(s) { return '<bdi>' + s + '</bdi>'; }
  function fmt(n) { return n.toLocaleString(LOC); }

  var st = Object.assign({}, DEF, load() || {});
  if (!NAMES[st.m]) st.m = 'reg';
  var text = '';
  var inT = $('gm-t'), inN = $('gm-n'), segBtns = root.querySelectorAll('#gm-m button');

  function setWa() {
    $('gm-wa').href = 'https://wa.me/?text=' + encodeURIComponent((text ? text + '\n\n' : '') + (EN ? EN.share : 'Calculatrice de gématrie gratuite, sans inscription :') + '\n' + LINK);
    $('gm-copy').disabled = !text;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chips(list) {
    return list.map(function (x) {
      return '<button type="button" data-w="' + esc(x.t) + '">' + esc(x.t).replace(/יהוה/g, 'יי') + (x.r ? '<small>' + esc(refText(x.r)) + '</small>' : '') + '</button>';
    }).join('');
  }
  // רשימת ההתאמות: 100 בכל פעם, וכפתור "עוד 100"
  var shown = { main: PAGE, num: PAGE }, lastKey = { main: '', num: '' };
  function list(where, n, m, not) {
    var key = m + ':' + n;
    if (lastKey[where] !== key) { lastKey[where] = key; shown[where] = PAGE; }
    var f = find(n, m, not, shown[where]);
    if (!f) return null;
    var cnt = f.cnt, all = f.items, k = all.length;
    if (EN) return listEn(where, n, cnt, k, all);
    var head = cnt
      ? 'Trouvé ' + b(fmt(cnt)) + ' mots et suites de mots ayant une gématrie de ' + b(fmt(n)) + (cnt > k ? '. Affichage de ' + b(fmt(k)) + ', du plus court au plus long :' : ':')
      : 'Nous n\'avons trouvé aucun mot ni suite de mots ayant une gématrie de ' + b(fmt(n)) + '.';
    var note = '';
    if (tState === 'loading' || tState === 'idle') note = '<p class="gm-load">Chargement d\'autres mots et suites de mots du Tanakh…</p>';
    else if (tState === 'fail') note = '<p class="gm-load">Impossible de charger le Tanakh (vous êtes peut-être hors connexion), seuls les mots de la courte liste sont affichés.</p>';
    else if (cnt < PAGE) note = '<p class="gm-load">Pour une petite valeur comme ' + b(fmt(n)) + ', le Tanakh contient peu de mots et de suites, la liste est donc courte.</p>';
    return '<p class="gm-sh">' + head + '</p>' + (cnt ? '<div class="gm-chips">' + chips(all.slice(0, k)) + '</div>' : '') +
      (cnt > k ? '<button type="button" class="gm-morebtn" data-more="' + where + '">Afficher plus : ' + b(fmt(Math.min(PAGE, cnt - k))) + '</button>' : '') + note;
  }

  function listEn(where, n, cnt, k, all) {
    var head = X.head ? X.head(cnt ? fmt(cnt) : '', fmt(n), cnt > k ? fmt(k) : '') : cnt
      ? 'Found ' + fmt(cnt) + ' words and phrases with the gematria ' + fmt(n) + (cnt > k ? '. Showing ' + fmt(k) + ', shortest first:' : ':')
      : 'No word or phrase found with the gematria ' + fmt(n) + '.';
    var note = '';
    if (tState === 'loading' || tState === 'idle') note = '<p class="gm-load">' + (X.loading || 'Loading more words and phrases from the whole Tanach…') + '</p>';
    else if (tState === 'fail') note = '<p class="gm-load">' + (X.fail || 'The Tanach text did not load (maybe no internet), so only the short word list is shown.') + '</p>';
    else if (cnt < PAGE) note = '<p class="gm-load">' + (X.small ? X.small(fmt(n)) : 'A small value like ' + fmt(n) + ' has few matches in the Tanach, so the list is short.') + '</p>';
    return '<p class="gm-sh">' + head + '</p>' + (cnt ? '<div class="gm-chips" lang="he" dir="rtl">' + chips(all.slice(0, k)) + '</div>' : '') +
      (cnt > k ? '<button type="button" class="gm-morebtn" data-more="' + where + '">' + (X.more ? X.more(fmt(Math.min(PAGE, cnt - k))) : 'Show ' + fmt(Math.min(PAGE, cnt - k)) + ' more') + '</button>' : '') + note;
  }

  function calc() {
    var m = st.m, p = parse(st.t), words = p.words;
    Array.prototype.forEach.call(segBtns, function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === m ? 'true' : 'false'); });
    var res = root.querySelector('.gm-res');
    var sk = !p.skipped.length ? '' : X.skipped ? X.skipped(p.skipped.length, fmt(p.skipped.length)) : EN
      ? 'Skipped ' + fmt(p.skipped.length) + ' character' + (p.skipped.length === 1 ? '' : 's') + ' that ' + (p.skipped.length === 1 ? 'is' : 'are') + ' not Hebrew letters (English letters or digits). Hebrew gematria counts Hebrew letters only – use the Hebrew keyboard below the box.'
      : 'Nous avons ignoré ' + b(fmt(p.skipped.length)) + ' ' + (p.skipped.length === 1 ? 'caractère qui n\'est pas' : 'caractères qui ne sont pas') + ' une lettre hébraïque (lettres latines ou chiffres).';
    $('gm-skip').innerHTML = sk;
    $('gm-skip').hidden = !sk;
    if (EN && EN.onText) EN.onText(st.t, p);
    if (!words.length) {
      res.classList.add('empty');
      $('gm-b').textContent = X.noHe ? (p.skipped.length ? X.noHe : X.empty) : EN ? (p.skipped.length ? 'No Hebrew letters here yet' : 'Type a Hebrew word, name or verse') : p.skipped.length ? 'Il n\'y a aucune lettre hébraïque ici' : 'Saisissez un mot, un nom ou une phrase';
      $('gm-h').textContent = '';
      $('gm-words').innerHTML = ''; $('gm-same').hidden = true;
      text = ''; setWa(); return;
    }
    res.classList.remove('empty');
    var tot = { reg: 0, big: 0, small: 0, ord: 0, atb: 0 }, letters = 0;
    words.forEach(function (w) { letters += w.length; for (var k in tot) tot[k] += wordVal(w, k); });
    var n = tot[m];
    $('gm-l').textContent = X.label ? X.label(NAMES[m]) : EN ? 'Gematria (' + NAMES[m] + ')' : 'La gématrie (' + NAMES[m] + ')';
    $('gm-b').innerHTML = b(fmt(n));
    $('gm-h').textContent = hebNum(n);
    $('gm-reg').innerHTML = b(fmt(tot.reg));
    $('gm-big').innerHTML = b(fmt(tot.big));
    $('gm-small').innerHTML = b(fmt(tot.small));
    if ($('gm-ord')) { $('gm-ord').innerHTML = b(fmt(tot.ord)); $('gm-atb').innerHTML = b(fmt(tot.atb)); }
    $('gm-cnt').innerHTML = X.count ? X.count(words.length, fmt(words.length), fmt(letters)) : EN ? fmt(words.length) + ' word' + (words.length === 1 ? '' : 's') + ' · ' + fmt(letters) + ' letters'
      : b(fmt(words.length)) + ' ' + (words.length === 1 ? 'mot' : 'mots') + ' · ' + b(fmt(letters)) + ' lettres';

    // פירוט לכל מילה ולכל אות
    var rows = words.slice(0, MAX_ROWS).map(function (w) {
      var parts = [];
      for (var i = 0; i < w.length; i++) parts.push('<span class="gm-ch"><b>' + w[i] + '</b>' + (EN ? '<i>' + EN.lname[w[i]] + '</i>' : '') + b(fmt(val(w[i], m))) + '</span>');
      return '<li><div class="gm-wt"><span class="gm-w" lang="he">' + w + '</span><span class="gm-wv">' + b(fmt(wordVal(w, m))) + '</span></div><div class="gm-chs"' + (EN ? ' dir="rtl"' : '') + '>' + parts.join('') + '</div></li>';
    });
    if (words.length > MAX_ROWS) rows.push('<li class="gm-more">' + (X.andMore ? X.andMore(fmt(words.length - MAX_ROWS)) : EN ? 'And ' + fmt(words.length - MAX_ROWS) + ' more words. The total above includes them all.' : 'Et un autre ' + b(fmt(words.length - MAX_ROWS)) + ' mots. Le total ci-dessus les inclut tous.') + '</li>');
    $('gm-words').innerHTML = rows.join('');

    // מילים ורצפים עם אותו ערך
    $('gm-same').hidden = false;
    var html = list('main', n, m, words.join(' '));
    if (html !== null) $('gm-same').innerHTML = html;

    var joined = words.join(' ');
    text = joined + (X.copyHead || (EN ? '\nGematria (' : '\nGématrie (')) + NAMES[m] + (X.colon || '): ') + fmt(n) + (hebNum(n) ? ' (' + hebNum(n) + ')' : '') +
      (m !== 'reg' ? (X.copyStd || (EN ? '\nStandard: ' : '\nValeur standard (Mispar Hechrachi) : ')) + fmt(tot.reg) : '') +
      (words.length > 1 && words.length <= 12 ? '\n' + words.map(function (w) { return w + ' = ' + fmt(wordVal(w, m)); }).join('\n') : '');
    setWa();
  }

  // מספר ← מילים מהרשימה
  function byNum() {
    var raw = String(inN.value || '').replace(/[,\s]/g, '');
    var box = $('gm-nr');
    if (raw === '') { box.innerHTML = ''; return; }
    var n = /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!(n > 0)) { box.innerHTML = '<p class="gm-none">' + (X.whole || (EN ? 'Type a whole number, for example 26.' : 'Saisissez un nombre entier, par exemple 26.')) + '</p>'; return; }
    var h = hebNum(n), found = list('num', n, st.m);
    if (found === null) return;
    box.innerHTML = (h ? '<p class="gm-none">' + b(fmt(n)) + (X.inHeb || (EN ? ' in Hebrew letters: ' : ' en lettres hébraïques : ')) + '<b class="gm-hn" lang="he">' + h + '</b></p>' : '') + found;
  }

  function fill() { inT.value = st.t; inN.value = st.n || ''; }
  fill();
  inT.addEventListener('input', function () { st.t = inT.value; store(); used('type'); calc(); });
  inN.addEventListener('input', function () { st.n = inN.value; store(); used('num'); byNum(); });
  Array.prototype.forEach.call(segBtns, function (x) {
    x.addEventListener('click', function () { st.m = x.getAttribute('data-v'); store(); used('method'); calc(); byNum(); });
  });
  // "להציג עוד": עוד 100 ברשימה
  root.addEventListener('click', function (ev) {
    var mb = ev.target.closest('button[data-more]'); if (!mb) return;
    var w = mb.getAttribute('data-more'); shown[w] += PAGE; used('more');
    if (w === 'main') calc(); else byNum();
  });
  // לחיצה על מילה או רצף ← הם נכנסים לשדה
  root.addEventListener('click', function (ev) {
    var c = ev.target.closest('button[data-w]'); if (!c) return;
    st.t = c.getAttribute('data-w'); inT.value = st.t; store(); used('pick'); calc();
    inT.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('gm-copy').addEventListener('click', function () {
    if (!text) return;
    used('copy');
    if (window.kelimCopy) window.kelimCopy(text, $('gm-copy'), X.copied || (EN ? 'Copied ✓' : 'Copié ✓'));
    else if (navigator.clipboard) navigator.clipboard.writeText(text);
  });
  $('gm-wa').addEventListener('click', function () { used('wa'); });
  $('gm-clear').addEventListener('click', function () { st.t = ''; inT.value = ''; store(); calc(); inT.focus(); });
  $('gm-reset').addEventListener('click', function () { st = Object.assign({}, DEF); store(); used('reset'); fill(); calc(); byNum(); });
  root.addEventListener('click', function (e) {
    var w = e.target.closest('[data-wipe]'); if (!w) return;
    if (!confirm(X.wipe || (EN ? 'Delete what this tool saved on your device? This cannot be undone.' : 'Supprimer de votre téléphone ce que vous avez enregistré dans cet outil ? Cette action est irréversible.'))) return;
    try { localStorage.removeItem(KEY); } catch (er) {}
    location.reload();
  });
  // לבדיקות: window.__gm.calc('שלום', 'reg')
  window.__gm = {
    calc: function (t, m) { return parse(t).words.reduce(function (s, w) { return s + wordVal(w, m || 'reg'); }, 0); }, heb: hebNum, parse: parse,
    matches: function (n, m) { return matches(n, m || 'reg'); }, start: start, state: function () { return tState; }
  };
  calc(); byNum();
  // scroll על window בלבד: גלילה של קרוסלה בתוך הדף לא מפעילה
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'].forEach(function (ev) { window.addEventListener(ev, start, { once: true, passive: true }); });
  root.addEventListener('focusin', start);
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '200px' });
    io.observe($('gm-same'));
  } else start();
})();
