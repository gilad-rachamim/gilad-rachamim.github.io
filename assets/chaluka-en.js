// חלוקת לימוד משותפת – /limudim/chaluka/. השרת: tools/chaluka-worker (Cloudflare Worker + Durable Object).
// בלי ?b= : פתיחת לוח חדש.  ?b=<קוד> : הלוח.  #a=<מפתח> ו-ref נשמרים ונמחקים מהכתובת בראש הדף (לפני המדידה).
(function () {
  'use strict';
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8789' : 'https://kelim-chaluka.gilad4049.workers.dev';
  var PAGE = 'https://hakelim.com/limudim/chaluka/';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var used = function (x) { if (window.toolUsed) window.toolUsed('chaluka', x); };
  function ls(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
  }
  var TOK = ls('chaluka-tok');
  if (!TOK) { TOK = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); ls('chaluka-tok', TOK); }

  var B = window.LIMUD_BOOKS, EN = window.LIMUD_EN;
  var H = ['', 'U', 'In the ', 'C', 'D', 'A ', 'and', 'Z', 'C', 'Tet'], T = ['', 'Y', 'Kaf', 'L', 'M', 'N', 'Samekh', 'A', 'Pe', 'N'], C = ['', 'K', 'Resh', 'S', 'T'];
  function gem(n) {
    var q = Math.floor(n / 100), h = '', r = n % 100;
    while (q > 4) { h += 'T'; q -= 4; }
    h += C[q];
    return h + (r === 15 ? '15' : r === 16 ? '16' : T[Math.floor(r / 10)] + H[r % 10]);
  }
  var SEF = 'https://www.sefaria.org/';
  var us = function (t) { return t.replace(/ /g, '_'); };
  // סוג לימוד שמחולק לספרים / מסכתות: כל חלק הוא [ספר, מספר בתוך הספר]. נבנה רק כשצריך אותו.
  function booked(name, books, o) {
    var n = books.reduce(function (a, x) { return a + x[1]; }, 0), at = null;
    function pos(i) {
      if (!at) { at = []; books.forEach(function (x, b) { for (var p = 0; p < x[1]; p++) at.push([b, p]); }); }
      return at[i];
    }
    return { name: name, n: n, books: books, full: o.full, chunk: o.chunk,
      unit: function (i) { var x = pos(i); return gem(x[1] + (books[x[0]][2] || 1)); },
      label: function (i) { var x = pos(i), k = x[1] + (books[x[0]][2] || 1); return o.label(books[x[0]][0], gem(k)); },
      url: function (i) { var x = pos(i), bk = books[x[0]]; return SEF + o.ref(bk[3], x[1] + (bk[2] || 1)); } };
  }
  function flat(name, n, label, ref) { return { name: name, n: n, label: function (i) { return label + ' ' + gem(i + 1); }, url: function (i) { return SEF + ref + '.' + (i + 1); } }; }
  // ספר = [שם, כמות חלקים, מספר ראשון, שם בספריא]
  function fromData(key, part) {
    return B[key].map(function (x, i) { return [x[0], x[1], key === 'bavli' ? x[3] : 1, us(EN[key][i]), x[2]]; }).filter(function (x) { return !part || x[4] === part; });
  }
  var chapter = function (b, g) { return b + ' chapter ' + g; };
  var dot = function (en, k) { return en + '.' + k; };
  var MISHNAH = fromData('mishnah');
  function tanakh(name, part) { return booked(name, fromData('tanakh', part), { full: 'Book of ', label: chapter, ref: dot }); }
  // שולחן ערוך: סימנים בקבוצות של 50, כדי שלא יוצגו מאות כפתורים בבת אחת
  function sa(name, en, n) {
    var books = [];
    for (var f = 1; f <= n; f += 50) books.push(['Simanim ' + gem(f) + '–' + gem(Math.min(f + 49, n)), Math.min(50, n - f + 1), f, 'Shulchan_Arukh,_' + en]);
    return booked('Shulchan Aruch, ' + name, books, { chunk: true, label: function (b, g) { return name + ' siman ' + g; }, ref: dot });
  }
  var SETS = {
    avot: flat('Pirkei Avot', 6, 'Avot chapter', 'Pirkei_Avot'),
    tehillim: flat('Psalms (Tehillim)', 150, 'Psalms chapter', 'Psalms'),
    mishnah: booked('Mishnah', MISHNAH, { full: 'Tractate ', label: function (b, g) { return 'Mishnah ' + b + ' chapter ' + g; }, ref: dot }),
    teshuva: flat('Hilchot Teshuvah (Rambam)', 10, 'Hilchot Teshuvah chapter', 'Mishneh_Torah,_Repentance'),
    deot: flat('Hilchot De\'ot (Rambam)', 7, 'Hilchot De\'ot chapter', 'Mishneh_Torah,_Human_Dispositions'),
    peirush: booked('Rambam\'s Commentary on the Mishnah', MISHNAH, { full: 'Rambam\'s commentary on ', label: function (b, g) { return 'Rambam on ' + b + ' chapter ' + g; },
      ref: function (en, k) { return 'Rambam_on_' + (/Avot/.test(en) ? 'Pirkei_Avot' : en.replace("Ta'anit", 'Taanit')) + '.' + k; } }),
    torah: tanakh('Torah', 'torah'),
    neviim: tanakh('Prophets', 'neviim'),
    ketuvim: tanakh('Ketuvim (Writings)', 'ketuvim'),
    // מסכת תמיד מתחילה בדף כ״ה עמוד ב׳
    bavli: booked('Gemara (Babylonian Talmud)', fromData('bavli'), { full: 'Tractate ', label: function (b, g) { return b + ' daf ' + g; }, ref: function (en, k) { return en + '.' + k + (en === 'Tamid' && k === 25 ? 'b' : 'a'); } }),
    rambam: booked('Rambam\'s Mishneh Torah', fromData('rambam'), { full: '', label: chapter, ref: dot }),
    orach: sa('Religious lifestyle', 'Orach_Chayim', 697),
    yoreh: sa('Yoreh De\'ah', "Yoreh_De'ah", 403),
    ezer: sa('Even HaEzer', 'Even_HaEzer', 178),
    choshen: sa('Choshen Mishpat', 'Choshen_Mishpat', 427)
  };
  var GROUPS = [['Tanakh', ['tehillim', 'torah', 'neviim', 'ketuvim']], ['Shas (Babylonian Talmud)', ['bavli']], ['Mishnah', ['mishnah', 'avot', 'peirush']], ['Halacha and Rambam', ['rambam', 'teshuva', 'deot', 'orach', 'yoreh', 'ezer', 'choshen']]];
  // סימן קס״ט ביורה דעה חסר בספריא, ולכן הוא נפתח בוויקיטקסט
  var yd = SETS.yoreh.url;
  SETS.yoreh.url = function (i) { return i === 168 ? 'https://he.wikisource.org/wiki/' + encodeURIComponent('Shulchan_Arukh,_Yoreh_De\'ah_169') : yd(i); };
  window.CHALUKA_SETS = SETS;

  var app = $('ch-app');
  if (!app) return;
  var qs = new URLSearchParams(location.search), ID = /^[a-z0-9]{8}$/.test(qs.get('b') || '') ? qs.get('b') : '';
  var S = null, busy = false, WIN = null, openGrp = {};
  var NEXT = (function () { var a = String(qs.get('next') || '').split('.'), i = +a[1]; return SETS[a[0]] && /^\d+$/.test(a[1] || '') && i < SETS[a[0]].n ? { set: a[0], i: i } : null; })();
  var MINS = { avot: 5, tehillim: 2, mishnah: 4, teshuva: 8, deot: 8, peirush: 10, torah: 8, neviim: 6, ketuvim: 5, bavli: 45, rambam: 8, orach: 5, yoreh: 8, ezer: 10, choshen: 8 };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REF = null; try { REF = sessionStorage.getItem('chaluka-ref'); } catch (e) {}


  // ---------- קריאה בתוך הכלי (טקסט מספריא, בלי לצאת מהדף) ----------
  var TXT = {};
  function clean(h) {
    var t = document.createElement('template'); t.innerHTML = String(h == null ? '' : h);
    Array.prototype.forEach.call(t.content.querySelectorAll('sup,i.footnote,.footnote,.footnote-marker,script,style'), function (e) { e.remove(); });
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 8) { c.remove(); return; }
        if (c.nodeType !== 1) return;
        walk(c);
        var tag = c.tagName.toLowerCase();
        if (/^(b|big|small|strong|i)$/.test(tag)) { while (c.attributes.length) c.removeAttribute(c.attributes[0].name); }
        else if (tag === 'br') { /* ok */ } else { while (c.firstChild) n.insertBefore(c.firstChild, c); c.remove(); }
      });
    })(t.content);
    return t.innerHTML.replace(/&thinsp;/g, ' ');
  }
  function flatTxt(a) { return Array.isArray(a) ? a.map(flatTxt).filter(Boolean).join(' ') : String(a == null ? '' : a); }
  // משנה: נוסח מנוקד ברישיון פתוח; אם פרק חסר בו – נוסח רום (דומיין ציבורי). פירוש כהתי מוגן ולכן לא מוצג.
  var VERS = function (ref) { return /^Mishnah_/.test(ref) ? ['hebrew|Torat Emet 357', 'hebrew|Mishnah, ed. Romm, Vilna 1913'] : ['hebrew']; };
  function getText(ref) {
    if (TXT[ref]) return TXT[ref];
    function one(vs) {
      return fetch('https://www.sefaria.org/api/v3/texts/' + ref + '?version=' + encodeURIComponent(vs[0])).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        var v = d.versions && d.versions[0];
        if (!v || /copyright/i.test(v.license || '') || !v.text || (Array.isArray(v.text) && !v.text.length)) throw 0;
        return { text: Array.isArray(v.text) ? v.text : [v.text], title: v.versionTitle, lic: v.license, src: v.versionSource };
      }).catch(function (e) { if (vs.length > 1) return one(vs.slice(1)); throw e; });
    }
    TXT[ref] = one(VERS(ref));
    TXT[ref].catch(function () { delete TXT[ref]; });
    return TXT[ref];
  }
  // דף גמרא הוא שני עמודים: מביאים גם את עמוד ב׳ ומצרפים (ref של דף מסתיים ב-a; תמיד כ״ה מתחיל ב-b)
  function getDaf(ref) {
    if (!/\.\d+a$/.test(ref)) return getText(ref);
    return Promise.all([getText(ref), getText(ref.replace(/a$/, 'b')).catch(function () { return null; })]).then(function (p) {
      var a = p[0], b = p[1];
      return b ? { text: a.text.concat([null], b.text), split: a.text.length, title: a.title, lic: a.lic, src: a.src } : a;
    });
  }
  var RD = null, rdSize = +(ls('chaluka-fs') || 0) || 1.35;
  function openReader(key) {
    var x = parse(key), set = SETS[x.set], url = set.url(x.i), ref = url.slice(SEF.length);
    if (!RD) {
      RD = document.createElement('dialog'); RD.className = 'ch-rd'; RD.setAttribute('aria-label', 'Read inside the tool');
      RD.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-rd]'); if (!b) { if (ev.target === RD) RD.close(); return; }
        var a = b.getAttribute('data-rd');
        if (a === 'close') RD.close();
        else if (a === 'big' || a === 'small') { rdSize = Math.max(1, Math.min(2.4, rdSize + (a === 'big' ? .2 : -.2))); ls('chaluka-fs', rdSize); RD.querySelector('.ch-rd-t').style.fontSize = rdSize + 'rem'; }
        else if (a === 'rashi') { RD._rashi = !RD._rashi; b.setAttribute('aria-pressed', RD._rashi); b.classList.toggle('on', RD._rashi); paint(); }
        else if (a === 'done') { RD.close(); var d = app.querySelector('[data-done="' + RD._key + '"]'); if (d) d.click(); }
      });
      document.body.appendChild(RD);
    }
    RD._key = key; RD._rashi = false; RD._data = null; RD._r = null;
    var isG = x.set === 'bavli', isDone = !app.querySelector('[data-done="' + key + '"]');
    RD.innerHTML = '<div class="ch-rd-h"><b>' + esc(set.label(x.i)) + '</b><span><button data-rd="small" aria-label="Decrease font size">A-</button><button data-rd="big" aria-label="Increase font size">A+</button>' +
      (isG ? '<button data-rd="rashi" aria-pressed="false">With Rashi</button>' : '') + '<button data-rd="close" aria-label="Close">✕</button></span></div>' +
      '<div class="ch-rd-t" style="font-size:' + rdSize + 'rem" lang="he" dir="rtl"><p class="ch-rd-w">Loading the text…</p></div>' +
      '<div class="ch-rd-f">' + (isDone ? '' : '<button class="ch-btn go" data-rd="done">I finished – I learned it</button>') + '<a class="ch-btn line" href="' + url + '" target="_blank" rel="noopener">Open on Sefaria</a><p class="ch-rd-src"></p></div>';
    if (!RD.open) RD.showModal();
    used('read');
    (isG ? getDaf(ref) : getText(ref)).then(function (d) { RD._data = d; paint(); if (isG) getDaf('Rashi_on_' + ref).then(function (r) { RD._r = r; paint(); }, function () { var b = RD.querySelector('[data-rd=rashi]'); if (b) b.hidden = true; }); },
      function () { RD.querySelector('.ch-rd-t').innerHTML = '<p class="ch-rd-w">No text is available here for this portion (or the connection failed). You can check on Sefaria with the button below.</p>'; });
    function paint() {
      if (!RD._data) return;
      var d = RD._data, r = RD._rashi && RD._r ? RD._r : null, h = '';
      d.text.forEach(function (seg, i) {
        if (seg === null && i === d.split) { h += '<h3>Side b</h3>'; return; }
        var t = clean(flatTxt(seg)); if (!t) return;
        h += '<p class="ch-rd-p">' + (isG ? '' : '<span class="ch-rd-n">' + gem(i + 1) + '</span> ') + t + '</p>';
        // רש״י מיושר לפי עמוד: בעמוד ב׳ סופרים מתחילת העמוד
        var sr = null;
        if (r) {
          if (d.split == null) sr = r.text[i];
          else if (i < d.split) sr = i < (r.split == null ? r.text.length : r.split) ? r.text[i] : null;
          else if (r.split != null) sr = r.text[r.split + (i - d.split)];
        }
        if (sr) { var rt = clean(flatTxt(sr)); if (rt) h += '<p class="ch-rd-r"><span>Rashi</span> ' + rt + '</p>'; }
      });
      RD.querySelector('.ch-rd-t').innerHTML = h || '<p class="ch-rd-w">No text to display.</p>';
      var src = RD.querySelector('.ch-rd-src'), parts = ['Text source: Sefaria – ' + d.title + (d.lic ? ' (' + d.lic + ')' : '')];
      if (r && RD._r) parts.push('Rashi: ' + RD._r.title);
      src.textContent = parts.join(' · ');
    }
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-read]'); if (b) { ev.preventDefault(); openReader(b.getAttribute('data-read')); } });

  function call(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Something went wrong, try again'); return d; }); }, function () { throw new Error('No connection. Check your internet and try again.'); });
  }
  function say(msg) { var m = $('ch-msg'); if (m) { m.textContent = msg || ''; m.hidden = !msg; } }

  // ---------- לוח חדש ----------
  var form = $('ch-new');
  function showHome() {
    var all = $('ch-all');
    if (all) all.addEventListener('change', function () { Array.prototype.forEach.call(form.querySelectorAll('input[name=set]'), function (c) { c.checked = all.checked; }); });
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (busy) return;
      var sets = Array.prototype.filter.call(form.querySelectorAll('input[name=set]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      var err = $('ch-newmsg');
      if (!sets.length) { err.textContent = 'Choose at least one type of learning.'; return; }
      busy = true; err.textContent = 'Opening the board…';
      call('/b', { m: { title: form.title_.value, sub: form.sub.value, by: form.by.value, sets: sets } }).then(function (d) {
        var keys = ls('chaluka-admin') || {}; keys[d.id] = d.a; ls('chaluka-admin', keys);
        used('create');
        location.href = location.pathname + '?b=' + d.id;
      }).catch(function (e) { busy = false; err.textContent = e.message; });
    });
    var mine = ls('chaluka-boards') || [];
    if (mine.length) $('ch-mine').innerHTML = '<h2>My boards</h2><ul>' + mine.map(function (b) { return '<li><a href="?b=' + esc(b[0]) + '">' + esc(b[1]) + '</a></li>'; }).join('') + '</ul>';
    // לוח לדוגמה: מה שרואים אחרי פתיחה, בלי לשלוח כלום לשרת
    var demo = $('ch-demo');
    if (demo) demo.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-demo]');
      if (btn) { $('ch-demomsg').innerHTML = 'You got: <a href="' + SETS.avot.url(2) + '" target="_blank" rel="noopener">Avot chapter 3</a>. This is a sample board; on a real board the portion is saved under your name.'; used('demo'); }
    });
  }

  // ---------- לוח ----------
  // סוג לימוד שהדף הזה עוד לא מכיר (גרסה ישנה במטמון) לא שובר את הלוח
  function take(s) {
    s.m.sets = s.m.sets.filter(function (k) { return SETS[k]; });
    s.mine = s.mine.filter(function (m) { return SETS[parse(m[0]).set]; });
    if (s.last && !SETS[parse(s.last[0]).set]) s.last = null;
    S = s;
  }
  function load() {
    return call('/b/' + ID + '?t=' + TOK).then(function (d) { take(d.s); draw(); });
  }
  function act(op, body, after) {
    if (busy) return;
    busy = true; say('');
    body.t = TOK;
    call('/b/' + ID + '/' + op, body).then(function (d) { busy = false; if (d.s) take(d.s); draw(); if (after) after(d); })
      .catch(function (e) { busy = false; say(e.message); });
  }
  function left() {
    // עד מוצ״ש 24:00 שעון ישראל
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    var min = (7 - dow) * 1440 - (+p.hour) * 60 - (+p.minute);
    var d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60);
    return d ? (d === 1 ? 'Day' : d + ' days') + ' and ' + h + ' hours' : h + ' hours and ' + (min % 60) + ' minutes';
  }
  // לוחות עם כתובת קצרה משלהם: התצוגה המקדימה בווטסאפ מציגה את שם הלוח, ומסך הפעילים פתוח
  var SHORT = { h6rsbwr2: { url: 'https://hakelim.com/tzav/', text: '🔥 The call of the hour! Learning until it falls\nTake a small portion: Tanach, Mishnah, a daf of Gemara, halacha or Rambam. Learn it, mark "I learned it", and together we complete whole books.\nA few minutes, each at your own pace.\nFree, no sign-up, no ads.\nChoose a portion and join:\n' } };
  var actOpen = !!SHORT[ID];
  function link() {
    if (SHORT[ID]) return SHORT[ID].url + (S && S.me ? '?ref=' + S.me : '');
    return PAGE + '?b=' + ID + (S && S.me ? '&ref=' + S.me : '');
  }
  function shareText() {
    if (SHORT[ID]) return SHORT[ID].text + link();
    return S.m.title + '\n' + (S.m.sub ? S.m.sub + '\n' : '') + 'Already taken: ' + S.taken + ' portions this week. Take a portion too:\n' + link();
  }
  function parse(k) { var a = k.split('.'); return { set: a[0], i: +a[2] }; }

  var twos = function (str) { return str.split('2').length - 1; };
  // כל ספר / מסכת בסוג לימוד, עם מה שנלמד בו בסבב הנוכחי
  function eachBook(k, str, fn) {
    var at = 0;
    SETS[k].books.forEach(function (bk, b) { fn(bk, b, str.substr(at, bk[1]), at); at += bk[1]; });
  }

  // מה שהושלם יחד בשלמותו: מסכת / ספר, או אוסף שלם
  function completed(st) {
    var out = [];
    st.m.sets.forEach(function (k) {
      var d = st.sets[k], s = SETS[k];
      if (s.books && !s.chunk) eachBook(k, d.taken, function (bk, b, part) { if (twos(part) === bk[1]) out.push(s.full + bk[0]); });
      if (d.rounds) out.push(s.name + (d.rounds > 1 ? ' (' + d.rounds + ' times)' : ''));
    });
    return out;
  }

  function activists(st, admin) {
    var a = st.act;
    if (!a) return '';
    var me = a.me;
    var h = '<details class="ch-act" data-act' + (actOpen ? ' open' : '') + '><summary>Active members: share and move up a level</summary>' +
      '<p class="ch-pts"><b>' + me.pts + '</b> points' + (me.rank ? ' · Level: <strong>' + me.rank + '</strong>' : '') + (me.name ? ' · ' + esc(me.name) : '') + '</p>' +
      '<p>' + (st.brought ? st.brought + ' joined through you, ' + me.q + ' of them have already learned. ' : '') +
      (me.next ? 'Another ' + me.next[0] + ' learners through you to reach the level of ' + me.next[1] + '.' : 'You\'ve reached the highest level.') +
      (me.streak > 1 ? ' Streak: ' + me.streak + ' weeks.' : '') + '</p>' +
      '<a class="ch-btn go" data-wa href="https://wa.me/?text=' + encodeURIComponent(shareText()) + '" target="_blank" rel="noopener">Share my personal link</a>' +
      (SHORT[ID] ? '<a class="ch-btn line" href="/tzav/hafatza/' + (st.me ? '?ref=' + st.me : '') + '">Materials to share</a>' : '') +
      (me.rank ? '<button class="ch-btn line" data-cert>Certificate: ' + me.rank + '</button>' : '') +
      '<ul class="ch-rules"><li>20 points for every friend who joined through you and marked "I learned it" (up to 10 a week).</li><li>5 points for every consecutive week of learning.</li><li>Partner: 3 learners · Leader: 10 · Group head: 25.</li><li>Points are given only for learning, not for taking a portion. No money involved.</li></ul>';
    if (a.hidden) h += '<p>The table is currently hidden.</p>';
    else if (a.top.length) h += '<h3>This month\'s leaders</h3><ol class="ch-top">' + a.top.map(function (r) {
      return '<li' + (r.k === st.me ? ' class="me"' : '') + '><span>' + esc(r.n) + (r.r ? ' <small>' + r.r + '</small>' : '') + '</span><b>' + r.p + '</b>' +
        (admin ? '<button class="ch-x" data-hide="' + r.k + '">Hide nickname</button>' : '') + '</li>';
    }).join('') + '</ol>';
    else h += '<p>No leaders yet this month. You could be the first.</p>';
    if (admin) h += '<button class="ch-x" data-board="' + (a.hidden ? 1 : 0) + '">' + (a.hidden ? 'Show the table' : 'Hide the table') + '</button>';
    return h + '</details>';
  }

  // הפרק הפנוי הבא באותו סוג
  function nextFree(k) { var i = S.sets[k] ? S.sets[k].taken.indexOf('0') : -1; return i < 0 ? null : i; }

  // קונפטי קצר ברגע ה"למדתי"
  function party() {
    if (navigator.vibrate) navigator.vibrate(60);
    if (calm) return;
    var c = document.createElement('canvas'); c.className = 'ch-fx'; c.setAttribute('aria-hidden', 'true');
    var W = c.width = window.innerWidth, H = c.height = window.innerHeight;
    document.body.appendChild(c);
    var x = c.getContext('2d'), col = ['#ffe14d', '#3ddc84', '#fff', '#ff7ac6'], bits = [], t0 = Date.now();
    for (var i = 0; i < 140; i++) bits.push({ x: W / 2, y: H * 0.45, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 17 - 3, r: 4 + Math.random() * 7, c: col[i % 4] });
    (function frame() {
      x.clearRect(0, 0, W, H);
      bits.forEach(function (b) { b.vy += 0.55; b.x += b.vx; b.y += b.vy; x.fillStyle = b.c; x.fillRect(b.x, b.y, b.r, b.r * 0.6); });
      if (Date.now() - t0 < 1700) requestAnimationFrame(frame); else c.remove();
    })();
  }

  function winCard(st) {
    if (!WIN) return '';
    var x = parse(WIN), s = SETS[x.set], nx = nextFree(x.set);
    var url = link(), msg = 'I took ' + s.label(x.i) + ' and learned it ✅ in "' + st.m.title + '".\n';
    if (nx !== null) { url += (url.indexOf('?') < 0 ? '?' : '&') + 'next=' + x.set + '.' + nx; msg += s.label(nx) + ' is waiting for you, just a few minutes:\n'; }
    else msg += 'Take a portion too:\n';
    return '<section class="ch-win" role="status"><h2>Yasher koach! 🎉</h2><p>That\'s portion number <b>' + st.done + '</b> learned this week.' + (st.act && st.act.me.streak > 1 ? ' You\'re on ' + st.act.me.streak + ' weeks in a row.' : '') + '</p>' +
      '<a class="ch-btn go" data-wa href="https://wa.me/?text=' + encodeURIComponent(msg + url) + '" target="_blank" rel="noopener">Send a friend the next chapter</a>' +
      (nx !== null ? '<button class="ch-btn" data-take="' + x.set + '">One more small one</button>' : '') +
      '<button class="ch-btn line" data-story>Image for your status</button><button class="ch-x" data-ics>Remind me next week</button></section>';
  }

  // היעד הקרוב: הספר או המסכת שהכי קרובים לסיום
  function goal(st) {
    var best = null;
    st.m.sets.forEach(function (k) {
      var d = st.sets[k], s = SETS[k];
      function see(name, str, n) {
        var got = twos(str), rem = n - got;
        if (got && rem > 0 && (!best || rem < best.rem)) best = { name: name, n: n, rem: rem, got: got, round: d.rounds };
      }
      if (s.books && !s.chunk) eachBook(k, d.taken, function (bk, b, part) { see(s.full + bk[0], part, bk[1]); });
      else see(s.name, d.taken, s.n);
    });
    if (!best) return '';
    return '<div class="ch-goal"><p>' + (best.rem <= 5 ? '<strong>Who will complete the siyum?</strong> ' : '') + 'Still needed: <b>' + best.rem + '</b> to finish ' + best.name + (best.round ? ' for time number ' + (best.round + 1) : '') + '</p>' +
      '<div class="ch-bar" role="img" aria-label="' + best.got + ' of ' + best.n + '"><i style="width:' + Math.round(best.got / best.n * 100) + '%"></i></div></div>';
  }

  function pulse(st) {
    if (!st.last) return '';
    var x = parse(st.last[0]);
    return '<p class="ch-pulse"><i aria-hidden="true"></i>' + (st.last[1] === 1 ? '1 minute' : st.last[1] + ' minutes') + ' ago, learned: ' + SETS[x.set].label(x.i) + '</p>';
  }

  // קובץ יומן לשבוע הבא, בלי התראות ובלי איסוף פרטים
  function ics() {
    var d = new Date(Date.now() + 7 * 864e5); d.setHours(20, 0, 0, 0);
    var f = function (x) { return x.toISOString().replace(/[-:]|\.\d+/g, ''); };
    var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//chaluka//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DURATION:PT15M',
      'SUMMARY:' + S.m.title.replace(/[,;\\]/g, ' ') + ' - This week\'s portion', 'DESCRIPTION:' + link(), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'limud.ics'; a.click();
  }

  function draw() {
    var st = S, open = st.mine.filter(function (m) { return !m[1]; }), mineDone = st.mine.length - open.length;
    var pct = st.taken ? Math.round(st.done / st.taken * 100) : 0;
    var keys = ls('chaluka-admin') || {};
    var boards = (ls('chaluka-boards') || []).filter(function (b) { return b[0] !== st.id; });
    boards.unshift([st.id, st.m.title]); ls('chaluka-boards', boards.slice(0, 10));
    document.title = st.m.title + ' | Learning division';
    var h = '<header class="ch-hero"><h1>' + esc(st.m.title) + '</h1>' + (st.m.sub ? '<p class="ch-sub">' + esc(st.m.sub) + '</p>' : '') + (st.m.by ? '<p class="ch-by">Board opened by: ' + esc(st.m.by) + '</p>' : '') +
      pulse(st) +
      '<p class="ch-count"><b>' + st.taken + '</b><span>portions taken this week</span></p>' +
      '<div class="ch-bar" role="img" aria-label="' + st.done + ' of ' + st.taken + ' already learned"><i style="width:' + pct + '%"></i></div>' +
      '<p class="ch-stats">' + st.done + ' learned · ' + st.people + ' learners' + (st.total > st.done ? ' · ' + st.total + ' since opening' : '') + '</p>' +
      '<p class="ch-clock">' + (st.keep ? 'What has been learned stays marked until the siyum. Psalms starts over in ' + left() : 'Time left: ' + left() + ' until Motzaei Shabbat') + '</p>' +
      '<p class="ch-joint">Everyone who takes a portion shares in a joint siyum: each learns their own portion, and together we complete a whole book.</p>' +
      goal(st) +
      (st.circle ? '<p class="ch-circle">Your group: <b>' + st.circle.done + '</b> portions learned this week, ' + st.circle.people + ' learners' : '') +
      (completed(st).length ? '<p class="ch-full">Together we completed' + (st.keep ? '' : ' this week') + ': ' + completed(st).join(' · ') + ' ✓</p>' : '') + '</header>' +
      '<p id="ch-msg" class="ch-msg" role="alert" hidden></p>' + winCard(st);
    // כפתור אחד גדול, או הפרק שחבר שלח
    if (!WIN && !open.length) {
      var quick = st.m.sets.indexOf('tehillim') > -1 ? 'tehillim' : st.m.sets[0];
      if (NEXT && st.sets[NEXT.set] && st.sets[NEXT.set].taken.charAt(NEXT.i) === '0')
        h += '<section class="ch-go"><p>' + SETS[NEXT.set].label(NEXT.i) + ' is waiting for you</p><button class="ch-btn huge" data-next>I\'ll take it</button></section>';
      else h += '<section class="ch-go"><button class="ch-btn huge" data-take="' + quick + '">Give me a portion of ' + MINS[quick] + ' minutes</button><p>' + SETS[quick].name + ' · No sign-up</p></section>';
    }

    if (st.mine.length) {
      h += '<section class="ch-mine"><h2>My portions</h2>' + st.mine.map(function (m) {
        var x = parse(m[0]), s = SETS[x.set];
        return '<div class="ch-item' + (m[1] ? ' ok' : '') + '"><b>' + s.label(x.i) + '</b>' + (s.url(x.i).indexOf(SEF) === 0 && !/wikisource/.test(s.url(x.i)) ? '<button class="ch-btn read" data-read="' + m[0] + '">📖 Read here, without leaving the page</button>' : '') + '<a class="ch-btn line" href="' + s.url(x.i) + '" target="_blank" rel="noopener">' + (s.url(x.i).indexOf(SEF) === 0 ? 'Open on Sefaria' : 'Learn now') + '</a>' +
          (m[1] ? '<span class="ch-ok">✓ Learned</span>' : '<button class="ch-btn go" data-done="' + m[0] + '">I learned it</button><button class="ch-x" data-free="' + m[0] + '">Return it</button>') + '</div>';
      }).join('') + '</section>';
    }

    h += '<section class="ch-take"><h2>' + (mineDone ? 'Take another portion' : 'Take a portion') + '</h2>' +
      (st.urgent ? '<p class="ch-urgent">' + st.urgent + ' portions are back in the pool and waiting. Urgent!</p>' : '') +
      '<label class="ch-field">Nickname (optional, not your full name)<input id="ch-nick" maxlength="30" autocomplete="nickname" value="' + esc(ls('chaluka-name') || '') + '"></label>' +
      takeList(st) +
      '<p class="ch-rep">Already taken and you want to learn it too? Choose a taken portion from the list: it counts as additional learning' + (st.rep ? ' (this week: ' + st.rep + ')' : '') + '.</p></section>';

    h += '<section class="ch-share"><h2>Bring in friends</h2>' + (st.brought ? '<p class="ch-brought">' + st.brought + ' joined through your link!</p>' : '') +
      '<a class="ch-btn go" data-wa href="https://wa.me/?text=' + encodeURIComponent(shareText()) + '" target="_blank" rel="noopener">Send on WhatsApp</a>' +
      '<button class="ch-btn line" data-story>Image for your status</button><button class="ch-btn line" data-copy>Copy link</button></section>' +
      activists(st, !!keys[ID]) +
      '<p class="ch-own"><a href="' + PAGE + '">Open your own board</a></p>' +
      '<p class="ch-fine"><button class="ch-x" data-forget>Delete my data from the board</button>' + (keys[ID] && !st.keep ? ' <button class="ch-x" data-keep>Switch to cumulative learning (no weekly reset)</button>' : '') + (keys[ID] ? ' <button class="ch-x" data-delboard>Delete the board</button>' : '') + '</p>' +
      '<p class="ch-fine">Built with the free tool from <a href="https://hakelim.com/kelim/">hakelim.com</a></p>';
    app.innerHTML = h;
  }

  function freeIn(str) { return str.split('0').length - 1; }
  // לוח מצטבר: כמה נשאר לסיום הסבב הנוכחי
  function left4(s, d) {
    var got = twos(d.taken), pct = Math.round(got / s.n * 100);
    return '<div class="ch-left"><p>Learned: ' + got + ' of ' + s.n + ' · <b>' + (s.n - got) + '</b> left to finish</p>' +
      '<div class="ch-bar" role="img" aria-label="' + s.name + ': ' + got + ' of ' + s.n + ' learned"><i style="width:' + pct + '%"></i></div></div>';
  }
  function takeSet(st, k) {
    var s = SETS[k], d = st.sets[k];
    return '<div class="ch-set"><button class="ch-btn big" data-take="' + k + '">Give me ' + s.name + '</button>' +
      '<p>About ' + MINS[k] + ' minutes · ' + freeIn(d.taken) + ' available out of ' + s.n + (d.rounds ? ' · completed ' + d.rounds + ' rounds' : '') + (d.round ? ' · round ' + (d.round + 1) : '') + '</p>' + (d.keep ? left4(s, d) : '') +
      '<details data-pick="' + k + '"><summary>Choose a portion myself</summary><div class="ch-grid"></div></details></div>';
  }
  // בלוח עם הרבה סוגי לימוד הם מקובצים תחת כותרות סגורות
  function takeList(st) {
    if (st.m.sets.length <= 4) return st.m.sets.map(function (k) { return takeSet(st, k); }).join('');
    return GROUPS.map(function (g) {
      var has = g[1].filter(function (k) { return st.m.sets.indexOf(k) > -1; });
      return has.length ? '<details class="ch-grp" data-grp="' + g[0] + '"' + (openGrp[g[0]] ? ' open' : '') + '><summary>' + g[0] + '</summary>' + has.map(function (k) { return takeSet(st, k); }).join('') + '</details>' : '';
    }).join('');
  }

  function cell(k, i, str, text) {
    var c = str.charAt(i);
    return '<button class="ch-c s' + c + '" data-cell="' + k + '" data-i="' + i + '" aria-label="' + SETS[k].label(i) + (c === '0' ? ' available' : c === '2' ? ' learned' : ' taken') + '">' + text + '</button>';
  }
  // בסוגים הגדולים בוחרים בשני שלבים: קודם ספר או מסכת, ואז את החלק
  function fillGrid(det, book) {
    var k = det.getAttribute('data-pick'), s = SETS[k], str = S.sets[k].taken, box = det.querySelector('.ch-grid'), out = [];
    if (!s.books) for (var i = 0; i < s.n; i++) out.push(cell(k, i, str, gem(i + 1)));
    else eachBook(k, str, function (bk, b, part, at) {
      if (book === undefined) out.push('<button class="ch-bk' + (twos(part) === bk[1] ? ' s2' : freeIn(part) ? '' : ' s1') + '" data-bk="' + b + '">' + bk[0] + ' <small>' + freeIn(part) + ' available</small></button>');
      else if (b === book) {
        out.push('<button class="ch-x ch-back" data-bk="-1">← Back to the list</button><strong>' + bk[0] + '</strong>');
        for (var p = 0; p < bk[1]; p++) out.push(cell(k, at + p, str, s.unit(at + p)));
      }
    });
    box.innerHTML = out.join('');
    box.scrollTop = 0;
  }

  // תמונה לסטטוס (1080x1920)
  function story() {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#1533d6'); g.addColorStop(1, '#0a1560');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    x.textAlign = 'center'; x.direction = 'rtl';
    function wrap(text, y, size, color) {
      x.fillStyle = color; x.font = '800 ' + size + 'px Assistant, Arial, sans-serif';
      var line = '';
      text.split(' ').forEach(function (w) {
        if (line && x.measureText(line + ' ' + w).width > 960) { x.fillText(line, 540, y); y += size * 1.15; line = w; } else line = line ? line + ' ' + w : w;
      });
      x.fillText(line, 540, y); return y + size * 1.15;
    }
    var y = wrap(S.m.title, 330, 120, '#ffe14d');
    if (S.m.sub) y = wrap(S.m.sub, y + 30, 60, '#fff');
    y = wrap(String(S.taken), y + 320, 320, '#fff') - 120;
    y = wrap('parts taken this week', y + 40, 70, '#fff');
    var me = S.act ? S.act.me : null;
    if (WIN) y = wrap('I learned: ' + SETS[parse(WIN).set].label(parse(WIN).i), y + 60, 58, '#3ddc84') - 60;
    else if (me && me.rank) y = wrap(me.name + ' · ' + me.rank, y + 60, 58, '#3ddc84') - 60;
    wrap('Take a portion too', y + 140, 90, '#ffe14d');
    wrap(SHORT[ID] ? 'hakelim.com/tzav' : 'hakelim.com/limudim/chaluka', 1800, 44, '#c9d2ff');
    share(c, 'chaluka.png');
  }

  // תעודת דרגה כתמונה (1080x1350)
  function cert() {
    var me = S.act.me;
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d');
    x.fillStyle = '#1533d6'; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = '#ffe14d'; x.lineWidth = 24; x.strokeRect(40, 40, 1000, 1270);
    x.textAlign = 'center'; x.direction = 'rtl';
    function line(text, y, size, color) {
      x.fillStyle = color;
      do { x.font = '800 ' + size + 'px Assistant, Arial, sans-serif'; size -= 4; } while (x.measureText(text).width > 920 && size > 30);
      x.fillText(text, 540, y);
    }
    line('Level certificate', 210, 80, '#fff');
    line(me.rank, 450, 190, '#ffe14d');
    line(me.name, 640, 110, '#fff');
    line(me.q + ' learners joined thanks to me', 820, 64, '#fff');
    line(S.m.title, 1000, 72, '#ffe14d');
    line('Take a portion too', 1120, 56, '#fff');
    line(link().replace('https://', '').split('?')[0], 1240, 40, '#c9d2ff');
    share(c, 'darga.png');
  }
  function share(c, name) {
    c.toBlob(function (blob) {
      var file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: shareText() }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); }
    }, 'image/png');
  }
  function admin(body) {
    body.a = (ls('chaluka-admin') || {})[ID];
    call('/b/' + ID + '/admin', body).then(load).catch(function (e) { say(e.message); });
  }

  function onClick(ev) {
    var el = ev.target.closest('button,a');
    if (!el) return;
    var d = el.dataset, nick = function () { var n = $('ch-nick') ? $('ch-nick').value.trim() : ''; ls('chaluka-name', n); return n; };
    var mineNow = function () { var m = app.querySelector('.ch-mine'); if (m) m.scrollIntoView({ block: 'start' }); };
    if (d.bk !== undefined) fillGrid(el.closest('details[data-pick]'), +d.bk < 0 ? undefined : +d.bk);
    else if (d.take) { WIN = null; act('take', { set: d.take, w: nick(), ref: REF }, function () { used('take'); mineNow(); }); }
    else if (el.hasAttribute('data-next')) { var nx = NEXT; NEXT = null; act('take', { set: nx.set, i: nx.i, w: nick(), ref: REF }, function () { used('next'); mineNow(); }); }
    else if (el.hasAttribute('data-ics')) { used('ics'); ics(); }
    else if (d.cell) {
      var i = +d.i, rep = !el.classList.contains('s0');
      act('take', { set: d.cell, i: i, w: nick(), ref: REF, rep: rep ? 1 : 0 }, function () {
        used(rep ? 'repeat' : 'take');
        if (rep) { say(''); var m = $('ch-msg'); m.hidden = false; m.innerHTML = 'Counted! <a href="' + SETS[d.cell].url(i) + '" target="_blank" rel="noopener">Learn ' + SETS[d.cell].label(i) + '</a>'; m.scrollIntoView({ block: 'center' }); }
        else { var mine = app.querySelector('.ch-mine'); if (mine) mine.scrollIntoView({ block: 'start' }); }
      });
    }
    else if (d.done) act('done', { k: [d.done] }, function (r) { used('done'); if (!r.n) return; WIN = d.done; draw(); party(); var w = app.querySelector('.ch-win'); if (w) w.scrollIntoView({ block: 'center' }); });
    else if (d.free) act('free', { k: [d.free] });
    else if (el.hasAttribute('data-wa')) used('share');
    else if (el.hasAttribute('data-story')) { used('story'); story(); }
    else if (el.hasAttribute('data-cert')) { used('cert'); cert(); }
    else if (d.hide) admin({ op: 'hide', k: d.hide });
    else if (d.board !== undefined) admin({ op: 'board', on: +d.board });
    else if (el.hasAttribute('data-copy')) navigator.clipboard.writeText(link()).then(function () { el.textContent = 'Link copied ✓'; });
    else if (el.hasAttribute('data-forget')) { if (confirm('Delete your nickname and open portions from this board?')) act('forget', {}, function () { ls('chaluka-name', ''); load(); }); }
    else if (el.hasAttribute('data-keep')) { if (confirm('What has been learned will stay marked until the siyum, and only Psalms will start over each week. Turn this on?')) admin({ op: 'keep', on: 1 }); }
    else if (el.hasAttribute('data-delboard')) {
      if (confirm('Delete the entire board? This can\'t be undone.')) call('/b/' + ID + '/admin', { a: (ls('chaluka-admin') || {})[ID], op: 'delete' }).then(function () {
        ls('chaluka-boards', (ls('chaluka-boards') || []).filter(function (b) { return b[0] !== ID; })); location.href = location.pathname;
      }).catch(function (e) { say(e.message); });
    }
  }

  var home = $('ch-home');
  if (ID) {
    if (home) home.hidden = true;
    app.hidden = false;
    app.innerHTML = '<p class="ch-load">Loading the board…</p>';
    app.addEventListener('click', onClick);
    app.addEventListener('toggle', function (ev) { var d = ev.target; if (d.open && d.hasAttribute('data-pick')) fillGrid(d); if (d.hasAttribute('data-act')) actOpen = d.open; if (d.hasAttribute('data-grp')) openGrp[d.getAttribute('data-grp')] = d.open; }, true);
    load().catch(function (e) { app.innerHTML = '<p class="ch-msg">' + esc(e.message) + '</p><p class="ch-own"><a href="' + PAGE + '">Open a new board</a></p>'; });
    // רענון שקט, רק כשלא באמצע בחירה
    setInterval(function () { if (!document.hidden && !busy && S && !app.querySelector('details[data-pick][open],.ch-grp[open]') && document.activeElement !== $('ch-nick')) load().catch(function () {}); }, 60000);
  } else showHome();
})();

/* מועדפים בדף הניטרלי: הוא לא טוען את kelim.js, אז הכפתור מטופל כאן (אותה רשימה, hk-fav). */
(function () {
  if (document.querySelector('script[src*="/assets/kelim"]')) return;
  var b = document.querySelector('.k-favtop[data-fav]'), P = location.pathname;
  if (!b) return;
  function list() { try { return JSON.parse(localStorage.getItem('hk-fav') || '[]'); } catch (e) { return []; } }
  function paint() {
    var on = list().some(function (r) { return r.u === P; });
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '★ Saved to favorites' : '☆ Save to favorites';
  }
  b.addEventListener('click', function () {
    var l = list(), rest = l.filter(function (r) { return r.u !== P; });
    if (rest.length === l.length) rest.unshift({ u: P });
    try { localStorage.setItem('hk-fav', JSON.stringify(rest.slice(0, 30))); } catch (e) {}
    paint();
  });
  paint();
})();
