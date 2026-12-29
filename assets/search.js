/* חיפוש בראש כל דף באתר (גרסה 3, 16.12.2026: נרדפות, משקל נדירות, הצעות השלמה עם תווית סוג והדגשה, כלים מאותו תחום בפוקוס; גרסה 2, 24.11.2026): קטלוג אחד (assets/catalog.json) עם נושא, שם קצר ומילות הקשר לכל כלי.
   מבין ניסוחים יומיומיים ("הקובץ גדול מדי"), שגיאות כתיב קלות, כתיב מלא/חסר, ריבוי וקידומות; מקבץ תוצאות לפי נושא.
   אין תוצאה? מציעים לשלוח בקשה לכלי חדש (השרת kelim-bakasha). טקסט החיפוש לעולם לא נשלח ל-GA ולא לשרת בלי לחיצה על "שלחו". */
(function () {
  'use strict';
  var box = document.getElementById('hk-search');
  if (!box) return;
  var API = 'https://kelim-bakasha.gilad4049.workers.dev', ASK = 'https://kelim-ask.gilad4049.workers.dev/ask';
  var LANG = (document.documentElement.lang || 'he').slice(0, 2);
  if (LANG !== 'en' && LANG !== 'ru') LANG = 'he';
  var UI = {
    he: { label: 'חיפוש כלי או דף באתר', ph: 'חפשו כלי: מה אתם רוצים לעשות?', go: 'חיפוש', hint: 'כלים בעברית', none: 'לא מצאנו כלי כזה אצלנו.', hebrew: '', all: '', n: function (k) { return k + ' תוצאות'; } },
    en: { label: 'Search tools on this site', ph: 'Search a tool: what do you need to do?', go: 'Search', hint: 'Tools in English', none: 'No tool in English matches. These Hebrew pages may help:', hebrew: ' (Hebrew)', all: 'No tool in English matches your search.', n: function (k) { return k + ' results'; } },
    ru: { label: 'Поиск инструментов на сайте', ph: 'Найдите инструмент: что вам нужно сделать?', go: 'Найти', hint: 'Инструменты на русском', none: 'На русском ничего не найдено. Возможно, помогут эти страницы на иврите:', hebrew: ' (иврит)', all: 'На русском ничего не найдено.', n: function (k) { return k + ' результатов'; } }
  }[LANG];
  var SM = null, smLoading = null, cat = null, loading = null, IX = null, IXS = null, IXF = null;
  var VER = (document.currentScript && document.currentScript.src.split('v=')[1]) || '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // כתיב אחיד: בלי ניקוד/גרשיים, אותיות סופיות כרגילות (כדי ש"מחשבון" ו"מחשבונים" ייפגשו)
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/[׳'"”“״]/g, '').replace(/[^א-תa-z0-9а-яё ]+/g, ' ')
      .replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ').replace(/\s+/g, ' ').trim();
  }
  function track(name, extra) { try { if (window.toolUsed) window.toolUsed(name, extra || {}); } catch (e) {} }
  function ev(name, params) { try { if (window.kelimEv) window.kelimEv(name, params); } catch (e) {} }
  var STOP = ' מה איך אני לי של את על עם זה יש אין אפשר צריכ צריכה רוצה רוצים איפה האם כל גם או אבל לא אנחנו שלי מי מתי כמה לדעת the a an of to for in on my is how what do i and ';
  STOP = ' ' + STOP.trim().split(' ').map(norm).join(' ') + ' '; // כמו בשאילתה: אותיות סופיות רגילות ("איך" נכתב "איכ")
  var PRE = 'הבלוכמש';
  // ---------- צורות מילים ----------
  function stem(w) { return w.length > 3 && PRE.indexOf(w.charAt(0)) > -1 ? w.slice(1) : w; }
  function suf(w) { return w.length > 4 && /(ימ|ות)$/.test(w) ? w.slice(0, -2) : w; }
  function skel(w) { return w.length > 3 ? w.charAt(0) + w.slice(1).replace(/[וי]/g, '') : w; }
  function enStem(w) { // אנגלית: ריבוי וסיומות נפוצות
    if (!/^[a-z]+$/.test(w) || w.length < 4) return w;
    return w.replace(/(ies)$/, 'y').replace(/(ing|ers|er|es|s)$/, function (m, x, o) { return w.length - m.length >= 3 ? '' : m; });
  }
  function root(w) {
    var c = w, n = 0; while (n < 2 && c.length > 3 && PRE.indexOf(c.charAt(0)) > -1) { c = c.slice(1); n++; }
    c = skel(c); if (c.length > 4 && /(ימ|ות)$/.test(c)) c = c.slice(0, -2); else if (c.length > 3 && /[הת]$/.test(c)) c = c.slice(0, -1);
    if (c.length > 3 && c.charAt(0) === 'ה') c = c.slice(1); else if (c.length > 4 && w.length > 4 && /[מת]/.test(c.charAt(0))) c = c.slice(1);
    return c.length >= 3 && /^[א-ת]+$/.test(c) ? '~' + c : '';
  }
  // צורות לאינדוקס: כמו בגרסה 2 (קידומת אחת, ריבוי, כתיב חסר)
  function forms(w) {
    var o = {}, a = [w, stem(w)];
    a.concat([suf(a[0]), suf(a[1])]).forEach(function (x) { o[x] = 1; var k = skel(x); if (k.length > 3 || k === x) o[k] = 1; });
    Object.keys(o).forEach(function (f) { if (f.length >= 5 && /ימ$/.test(f)) o[f.slice(0, -1)] = 1; }); // זמנים / זמני
    var e = enStem(w); if (e !== w) o[e] = 1;
    var r = root(w); if (r) o[r] = 1;
    return Object.keys(o);
  }
  // צורות לשאילתה: מקלפים עד שלוש קידומות וסיומות שיוך, ורק מילה בת 3 אותיות ומעלה שקיימת באינדקס תתאים
  function qforms(w) {
    var base = {}, deep = {};
    forms(w).forEach(function (f) { base[f] = 1; });
    var cur = w, n = 0;
    while (n < 3 && cur.length > (n ? 4 : 3) && PRE.indexOf(cur.charAt(0)) > -1) { cur = cur.slice(1); n++; forms(cur).forEach(function (f) { if (!base[f] && f.length >= (n > 1 ? 4 : 3)) deep[f] = 1; }); }
    [w, cur].forEach(function (x) {
      if (x.length > 4 && /(נו|כמ|המ)$/.test(x)) deep[x.slice(0, -2)] = 1;
      if (x.length > 3 && /[וימנך]$/.test(x)) { var y = x.slice(0, -1); forms(y).forEach(function (f) { if (!base[f] && f.length >= 3) deep[f] = 1; }); }
      if (x.length > 5 && /^(ית|וית)/.test(x.slice(-3))) deep[x.slice(0, -2)] = 1;
    });
    return { base: Object.keys(base), deep: Object.keys(deep) };
  }
  function skelAll(t) { return t.split(' ').map(skel).join(' '); }
  function lev1(a, b) { // מרחק עריכה ≤ 1 (כולל החלפת שתי אותיות סמוכות)
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    var i = 0; while (i < la && i < lb && a.charAt(i) === b.charAt(i)) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2));
    return la > lb ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
  }

  box.innerHTML = '<form class="hk-s" role="search" autocomplete="off"><label class="hk-s-l" for="hk-q">' + UI.label + '</label>' +
    '<div class="hk-s-row"><input id="hk-q" type="search" inputmode="search" enterkeyhint="search" placeholder="' + UI.ph + '" maxlength="80" role="combobox" aria-expanded="false" aria-controls="hk-out" aria-autocomplete="list">' +
    '<button type="submit">' + UI.go + '</button></div><p class="hk-sr" id="hk-sr" role="status" aria-live="polite"></p><div class="hk-s-out" id="hk-out"></div></form>';
  var form = box.firstChild, q = form.querySelector('input'), out = form.querySelector('.hk-s-out'), sr = form.querySelector('.hk-sr');

  // ---------- טעינה ואינדוקס ----------
  // שני קבצים: search-suggest.json (קטן: כלים, נושאים, נרדפות) נטען בפוקוס הראשון; catalog.json (גדול, כולל דפי נחיתה) רק בחיפוש מלא
  var SYN = {};   // צורה → מזהי קבוצות נרדפות
  var SYNG = [];  // קבוצות: מערכי מילים מנורמלות
  function buildSyn(groups) {
    SYNG = []; SYN = {};
    (groups || []).forEach(function (g) {
      var ws = g.map(norm).filter(Boolean); SYNG.push(ws); var gi = SYNG.length - 1;
      ws.forEach(function (w) { w.split(' ').length === 1 && forms(w).forEach(function (f) { (SYN[f] || (SYN[f] = [])).indexOf(gi) < 0 && SYN[f].push(gi); }); });
    });
  }
  function mkIndex(list) {
    var ix = { items: list, post: {}, df: {}, vkeys: [], N: list.length };
    function put(f, i, w) { var a = ix.post[f] || (ix.post[f] = []); a.push(i * 8 + w); }
    function indexText(text, i, w) { norm(text).split(' ').forEach(function (t) { if (t.length > 1) forms(t).forEach(function (f) { put(f, i, w); }); }); }
    var maxp = 0; list.forEach(function (it) { if (it.p > maxp) maxp = it.p; });
    list.forEach(function (it, i) {
      it._i = i; it._nn = norm(it.n + ' ' + (it.t || '')); it._ns = norm(it.s); it._nk = norm(it.k); it._pop = maxp ? it.p / maxp : 0;
      indexText(it.n + ' ' + (it.t || ''), i, 6); indexText(it.s, i, 7); indexText(it.k, i, 5); indexText(it.d || '', i, 3); indexText(it.u.replace(/[\/-]+/g, ' '), i, 1);
    });
    ix.vkeys = Object.keys(ix.post);
    ix.vkeys.forEach(function (k) { var seen = {}, n = 0; ix.post[k].forEach(function (c) { var d = c >> 3; if (!seen[d]) { seen[d] = 1; n++; } }); ix.df[k] = n; });
    return ix;
  }
  function loadSmall() {
    if (SM) return Promise.resolve(SM);
    if (!smLoading) smLoading = fetch('/assets/search-suggest.json' + (VER ? '?v=' + VER : '')).then(function (r) { return r.json(); }).then(function (j) {
      SM = j; topicList = j.topics || []; topicList.forEach(function (t) { topicName[t.id] = t; });
      buildSyn(j.syn); IXS = mkIndex(j.items); if (!IX) IX = IXS;
      return SM;
    }).catch(function () { smLoading = null; return null; });
    return smLoading;
  }
  function load() { // הקטלוג המלא
    if (cat) return Promise.resolve(cat);
    if (!loading) loading = loadSmall().then(function () { return fetch('/assets/catalog.json'); }).then(function (r) { return r.json(); }).then(function (j) {
      cat = j; topicList = j.topics || topicList; topicList.forEach(function (t) { topicName[t.id] = t; });
      IXF = mkIndex(j.items); IX = IXF; items = j.items;
      return cat;
    }).catch(function () { loading = null; return null; });
    return loading;
  }
  var items = [], topicName = {}, topicList = [];
  function curItems() { return IX ? IX.items : []; }

  // ---------- דירוג ----------
  function tokens(text) {
    var all = norm(text).split(' ').filter(function (w) { return w.length > 1; });
    var keep = all.filter(function (w) { return STOP.indexOf(' ' + w + ' ') < 0; });
    return keep.length ? keep : all;
  }
  function idf(ix, f) { var d = ix.df[f]; if (!d) return 1; return Math.min(1.6, Math.max(0.7, Math.log((ix.N + 1) / (d + 0.5)) / 3.2)); }
  // → {docIdx: {w: משקל, nm: נמצא בשם}} ; מילה בודדת כולל נרדפות, קידומות עמוקות, השלמה (למילה האחרונה) ותיקון כתיב
  function wordHits(ix, w, isLast, pg) {
    var hits = {}, found = false;
    function add(f, mult) { (ix.post[f] || []).forEach(function (c) { var i = c >> 3, wt = (c & 7) * mult * idf(ix, f), h = hits[i]; if (!h) h = hits[i] = { w: 0, nm: 0 }; if (wt > h.w) h.w = wt; if ((c & 7) >= 6) h.nm = 1; found = true; }); }
    var qf = qforms(w);
    qf.base.forEach(function (f) { if (ix.post[f]) add(f, f.charAt(0) === '~' ? .7 : 1); });
    qf.deep.forEach(function (f) { if (ix.post[f]) add(f, f.charAt(0) === '~' ? .6 : .8); });
    var exact = qf.base.some(function (f) { return f.charAt(0) !== '~' && ix.post[f]; });
    var syn = {}; qf.base.concat(qf.deep).forEach(function (f) { (SYN[f] || []).forEach(function (g) { syn[g] = 1; }); });
    (pg && pg[w] || []).forEach(function (g) { syn[g] = 1; });
    Object.keys(syn).forEach(function (g) { SYNG[g].forEach(function (sw) { if (sw === w) return; if (sw.indexOf(' ') > -1) { sw.split(' ').forEach(function (x) { if (x.length > 2) forms(x).forEach(function (f) { if (ix.post[f]) add(f, .35); }); }); return; } forms(sw).forEach(function (f) { if (ix.post[f]) add(f, .6); }); }); });
    if (!found && isLast && w.length >= 3) ix.vkeys.forEach(function (k) { if (k.charAt(0) !== '~' && k.indexOf(w) === 0) add(k, .6); });
    if (!exact && w.length >= 4) ix.vkeys.forEach(function (k) { if (Math.abs(k.length - w.length) < 2 && k.charAt(0) !== '~' && (w.length >= 6 || k.charAt(0) === w.charAt(0)) && lev1(k, w)) add(k, .5); });
    return hits;
  }
  function search(text, lang, ixArg) {
    var ix = ixArg || IX; if (!ix) return [];
    var words = tokens(text); if (!words.length) return [];
    var nqq = ' ' + norm(text) + ' ', pg = {};
    SYNG.forEach(function (g, gi) { g.forEach(function (m) { if (m.indexOf(' ') > -1 && nqq.indexOf(' ' + m + ' ') > -1) m.split(' ').forEach(function (x) { (pg[x] || (pg[x] = [])).push(gi); }); }); });
    var per = words.map(function (w, n) { return wordHits(ix, w, n === words.length - 1, pg); });
    // מילים שלא מופיעות באף דף (גם לא בנרדפות) לא נספרות: "כתובת הדוא״ל מלאה אין מקום" לא נכשל בגלל "אין"
    var live = per.map(function (h) { for (var k in h) return true; return false; });
    if (live.some(Boolean)) { per = per.filter(function (h, i) { return live[i]; }); words = words.filter(function (w, i) { return live[i]; }); }
    var items_ = ix.items, need = words.length <= 1 ? 1 : (words.length === 2 ? 2 : Math.ceil(words.length * 0.6)), nq = norm(text), res = [];
    function collect(min) {
      var tally = {};
      per.forEach(function (h) { for (var i in h) { var t = tally[i] || (tally[i] = { s: 0, c: 0, nm: 0 }); t.s += h[i].w; t.c++; t.nm += h[i].nm; } });
      for (var i in tally) {
        var t = tally[i], it = items_[i];
        if (t.c < min || it.l !== lang) continue;
        if (it.ty === 'landing' && t.nm < min) continue;
        var s = t.s + t.c * 2 + (t.c === words.length ? 4 : 0);
        if (nq.length > 3 ? (it._nn.indexOf(nq) > -1 || it._nk.indexOf(nq) > -1) : (nq.length === 3 && (' ' + it._nk + ' ').indexOf(' ' + nq + ' ') > -1)) s += 6;
        s += t.nm * 1.5 + (t.nm === words.length ? 5 : 0);
        if (nq.length >= 4 && it._ns && it._ns !== nq && lev1(nq, it._ns)) s += 8;
        if (it._ns && (it._ns === nq || skelAll(it._ns) === skelAll(nq))) s += 8; // השם הקצר הוא בדיוק מה שחיפשו (גם בכתיב חסר/מלא)
        s += it.ty === 'tool' ? 2 : it.ty === 'hub' ? 1 : it.ty === 'landing' ? -2 : 0;
        s += it._pop * 2;
        res.push([s, it]);
      }
    }
    collect(need); if (!res.length && need > 1) collect(1);
    // מילה אחת: דף ראשי של משפחה (תרגום, הקראה) קודם לדפי המשנה שלו
    if (words.length === 1) res.forEach(function (r) {
      var u = r[1].u, kids = res.filter(function (x) { return x[1].u !== u && x[1].u.indexOf(u) === 0; }).length;
      if (kids >= 2 && skelAll(r[1]._nn).indexOf(skelAll(nq).replace(/[הת]$/, '')) > -1) r[0] += 7;
    });
    return res.sort(function (a, b) { return b[0] - a[0]; });
  }

  // ---------- הדגשה: מסמנים על הטקסט המקורי, מילה במילה ----------
  function matcherFor(text) {
    var toks = norm(text).split(' ').filter(function (w) { return w.length > 1; }), set = {}, last = toks.length ? toks[toks.length - 1] : '';
    toks.forEach(function (w) {
      var qf = qforms(w); qf.base.concat(qf.deep).forEach(function (f) { set[f] = 1; });
      qf.base.forEach(function (f) { (SYN[f] || []).forEach(function (g) { SYNG[g].forEach(function (sw) { if (sw.indexOf(' ') < 0) forms(sw).forEach(function (x) { set[x] = 1; }); }); }); });
    });
    return function (word) {
      var w = norm(word); if (w.length < 2) return false;
      var fs = forms(w), cur = w, n = 0;
      while (n < 3 && cur.length > 3 && PRE.indexOf(cur.charAt(0)) > -1) { cur = cur.slice(1); n++; fs = fs.concat(forms(cur)); }
      for (var i = 0; i < fs.length; i++) if (set[fs[i]]) return true;
      if (last.length >= 2) { if (w.indexOf(last) === 0 || (w.length > 3 && PRE.indexOf(w.charAt(0)) > -1 && w.slice(1).indexOf(last) === 0)) return true; }
      return false;
    };
  }
  function hl(text, m) {
    return String(text == null ? '' : text).split(/([א-תa-zA-Z0-9֑-ׇ"'׳״]+)/).map(function (p, i) { return i % 2 && m(p) ? '<mark>' + esc(p) + '</mark>' : esc(p); }).join('');
  }

  // ---------- הצעות השלמה (כמו בגוגל): ביטויים נפוצים וכותרות כלים, עם תווית סוג ----------
  var TYPE = { tool: 'כלי', hub: 'תחום', landing: 'דף' };
  function completions(text, lang, n) {
    var ix = IXF || IXS; if (!ix) return [];
    var nt = norm(text), tk = nt.split(' ').filter(Boolean);
    if (nt.length < 2) return [];
    var lastW = tk[tk.length - 1], headSets = tk.slice(0, -1).map(function (w) { var o = {}; qforms(w).base.concat(qforms(w).deep).forEach(function (f) { o[f] = 1; }); return o; });
    var best = {};
    function wordIsPrefix(word) { // המילה האחרונה שהוקלדה היא תחילת מילה בביטוי (גם אחרי קידומת)
      if (word.indexOf(lastW) === 0) return 1;
      for (var k = 1; k <= 2 && word.length > 3; k++) { if (PRE.indexOf(word.charAt(k - 1)) < 0) break; if (word.slice(k).indexOf(lastW) === 0) return .8; }
      return 0;
    }
    ix.items.forEach(function (it) {
      if (it.l !== lang || (it.sf && it.ty === 'landing')) return;
      var phr = [[it.s, 0], [it.n.split(/ [–—:|] /)[0], 0]].concat(String(it.k || '').split(';').slice(0, 8).map(function (x) { return [x.trim(), 1]; }));
      phr.forEach(function (pp) {
        var p = pp[0]; if (!p || p.length > 60) return;
        var np = norm(p), ws = np.split(' '), ok = true, sc = 0;
        for (var h = 0; h < headSets.length && ok; h++) { var hit = false; for (var a = 0; a < ws.length && !hit; a++) { var fs = forms(ws[a]); for (var b = 0; b < fs.length; b++) if (headSets[h][fs[b]]) { hit = true; break; } } if (!hit) ok = false; }
        if (!ok) return;
        var pm = 0; for (var c = 0; c < ws.length; c++) { var v = wordIsPrefix(ws[c]); if (v > pm) pm = v; if (pm === 1 && c === 0) break; }
        if (!pm) return;
        sc = 10 * pm + (np.indexOf(nt) === 0 ? 8 : np.indexOf(nt) > 0 ? 3 : 0) + (pp[1] ? 0 : 4) - np.length * 0.04 + it._pop * 3 + (it.ty === 'tool' ? 2 : it.ty === 'hub' ? 1 : -1);
        var cur = best[it.u]; if (!cur || sc > cur.sc) best[it.u] = { it: it, phrase: p, sc: sc, nameLike: !pp[1] };
      });
    });
    var arr = Object.keys(best).map(function (u) { return best[u]; }).sort(function (a, b) { return b.sc - a.sc; }), seen = {}, outl = [];
    arr.forEach(function (x) { var key = norm(x.phrase); if (seen[key] || outl.length >= n) return; seen[key] = 1; outl.push(x); });
    if (outl.length < n) { // משלימים מהחיפוש החכם (נרדפות, תיקוני כתיב, צורות מילים)
      var have = {}; outl.forEach(function (x) { have[x.it.u] = 1; });
      search(text, lang, ix).slice(0, n * 2).forEach(function (r) { if (outl.length < n && !have[r[1].u] && r[0] > 4) { have[r[1].u] = 1; outl.push({ it: r[1], phrase: r[1].s || r[1].n, sc: r[0], nameLike: true }); } });
    }
    return outl;
  }

  // ---------- תצוגה ----------
  var shown = [];   // הפריטים שמוצגים (לפי סדר) – למדידת מיקום
  var hm = null;    // פונקציית הדגשה לשאילתה הנוכחית
  function hlt(t) { return hm ? hl(t, hm) : esc(t); }
  function itemHtml(it, n) {
    shown.push(it);
    return '<a class="hk-opt" role="option" id="hk-o' + n + '" href="' + esc(it.u) + '" data-i="' + n + '"><b>' + hlt(it.n) + '</b>' +
      (it.nw && !it.sf ? '<i class="hk-new">חדש</i>' : '') + (it.d ? '<span>' + hlt(it.d) + '</span>' : '') + '</a>';
  }
  function chipHtml(it) { shown.push(it); return '<li role="presentation"><a class="hk-opt" role="option" id="hk-o' + (shown.length - 1) + '" href="' + esc(it.u) + '" data-i="' + (shown.length - 1) + '">' + esc(it.s || it.n) + '</a></li>'; }
  function topicTools(g, n) {
    return curItems().filter(function (it) { return it.g === g && it.ty === 'tool' && it.l === 'he'; })
      .sort(function (a, b) { return (b.p - a.p) || (a.nw ? -1 : 0) - (b.nw ? -1 : 0) || a.u.length - b.u.length; }).slice(0, n || 8);
  }
  function setOpen(o) { q.setAttribute('aria-expanded', o ? 'true' : 'false'); if (!o) q.removeAttribute('aria-activedescendant'); }
  function say(t) { sr.textContent = t; }
  var TOP = ['/kodesh/zmanim/', '/kodesh/shabat/', '/kodesh/birkat-hamazon/', '/kodesh/tefillin/', '/kodesh/tehillim/', '/kelim/tamlul/', '/kelim/android/', '/kesef/bruto-neto/', '/limudim/poter/', '/kodesh/gimatria/'];
  function byU(u) { var l = curItems(); for (var i = 0; i < l.length; i++) if (l[i].u === u) return l[i]; return null; }
  function recent() {
    try { return JSON.parse(localStorage.getItem('hk-recent') || '[]').filter(function (r) { return r && r.u && r.u !== location.pathname; }).slice(0, 3); } catch (e) { return []; }
  }
  // חיפושים קודמים: נשמרים בדפדפן בלבד, רק אחרי לחיצה על תוצאה, ולא של דפים רגישים
  function prevQ() { try { return JSON.parse(localStorage.getItem('hk-prevq') || '[]').filter(function (x) { return typeof x === 'string'; }).slice(0, 4); } catch (e) { return []; } }
  function savePrevQ(t, it) {
    try {
      t = String(t || '').trim(); if (t.length < 3 || (it && it.sf)) return;
      var a = prevQ().filter(function (x) { return norm(x) !== norm(t); }); a.unshift(t.slice(0, 40)); localStorage.setItem('hk-prevq', JSON.stringify(a.slice(0, 5)));
    } catch (e) {}
  }
  // הדף הנוכחי: מוצאים את הכלי או התחום שלו (גם דף נחיתה שלא בקובץ הקטן, דרך הכתובת ההורה)
  function curTopic() {
    var p = location.pathname;
    while (p.length > 1) { var it = byU(p); if (it) return { g: it.g, u: it.u }; p = p.replace(/[^\/]+\/?$/, ''); }
    return null;
  }
  function home() {
    shown = []; hm = null;
    loadSmall().then(function (c) {
      if (!c) { out.innerHTML = ''; return; }
      if (LANG !== 'he') {
        var mine = curItems().filter(function (it) { return it.l === LANG; }).slice(0, 14);
        out.innerHTML = '<div class="hk-home" role="group" aria-label="' + UI.hint + '"><p class="hk-h">' + UI.hint + '</p><ul class="hk-top" role="listbox" aria-label="' + UI.hint + '">' + mine.map(chipHtml).join('') + '</ul></div>';
        setOpen(true); return;
      }
      var h = '<div class="hk-home" role="group" aria-label="חיפוש: הצעות">';
      var pq = prevQ();
      if (pq.length) h += '<p class="hk-h">חיפושים קודמים <button type="button" class="hk-clr">נקה</button></p><ul class="hk-top hk-prevq">' + pq.map(function (t) { return '<li><button type="button" class="hk-prev" data-q="' + esc(t) + '">' + esc(t) + '</button></li>'; }).join('') + '</ul>';
      var ct = curTopic(), ctx = [];
      if (ct && topicName[ct.g]) ctx = topicTools(ct.g, 12).filter(function (it) { return it.u !== ct.u && it.u.indexOf(ct.u) !== 0 && ct.u.indexOf(it.u) !== 0 && !it.sf; }).slice(0, 6);
      if (ctx.length) h += '<p class="hk-h">עוד בתחום: ' + esc(topicName[ct.g].e + ' ' + topicName[ct.g].n) + '</p><ul class="hk-top hk-ctx" role="listbox" aria-label="עוד בתחום">' + ctx.map(chipHtml).join('') + '</ul>';
      var now = (window.hkNow && window.hkNow()) || [];
      if (now.length && !ctx.length) h += '<p class="hk-h">מתאים לעכשיו</p><ul class="hk-top hk-now" role="listbox" aria-label="מתאים לעכשיו">' + now.map(function (u) { var it = byU(u); return it ? chipHtml(it) : ''; }).join('') + '</ul>';
      var rc = recent();
      if (rc.length) h += '<p class="hk-h">המשכתם לאחרונה</p><ul class="hk-top" role="listbox" aria-label="המשכתם לאחרונה">' + rc.map(function (r) { var it = byU(r.u); return it ? chipHtml(it) : ''; }).join('') + '</ul>';
      var top = curItems().filter(function (it) { return it.p > 0 && it.ty === 'tool' && it.l === 'he' && !it.sf; }).sort(function (a, b) { return b.p - a.p; }).slice(0, ctx.length ? 6 : 8);
      if (!top.length) top = TOP.map(byU).filter(Boolean);
      h += '<p class="hk-h">הכי שימושיים</p><ul class="hk-top" role="listbox" aria-label="הכי שימושיים">' + top.map(chipHtml).join('') + '</ul>';
      h += '<p class="hk-h" id="hk-th">נושאים</p><ul class="hk-topics" aria-labelledby="hk-th">' + topicList.map(function (t) {
        return '<li><button type="button" class="hk-tp" data-g="' + esc(t.id) + '">' + esc(t.e) + ' ' + esc(t.n) + '</button></li>'; }).join('') + '</ul></div>';
      out.innerHTML = h; setOpen(true);
    });
  }
  function showTopic(g) {
    var t = topicName[g]; if (!t) return;
    shown = []; hm = null;
    out.innerHTML = '<div class="hk-home" role="group" aria-label="' + esc(t.n) + '"><p class="hk-h">' + esc(t.e) + ' ' + esc(t.n) + '</p><div class="hk-res" role="listbox" aria-label="' + esc(t.n) + '">' +
      topicTools(g, 8).map(function (it, n) { return itemHtml(it, n); }).join('') + '</div><button type="button" class="hk-back">← חזרה לנושאים</button></div>';
    say(t.n); track('hakelim_search', { how: 'topic', to: g });
  }
  // "תארו במילים שלכם": נשלח לשרת רק בלחיצה מפורשת. נכשל? נשארים עם החיפוש המקומי, בלי הודעת שגיאה.
  function askHtml() {
    return '<div class="hk-ask"><button type="button" class="hk-askb">לא מצאתם? תארו במילים שלכם ואמצא לכם כלי</button>' +
      '<p class="hk-askn">השאלה נשלחת לשרת כדי למצוא כלי, בלי פרטים מזהים. <a href="/kelim/pratiut/">פרטיות</a></p><div class="hk-askr" role="status"></div></div>';
  }
  function wireAsk(text) {
    var box = out.querySelector('.hk-ask'); if (!box || LANG !== 'he') return;
    var b = box.querySelector('.hk-askb'), r = box.querySelector('.hk-askr');
    b.onclick = function () {
      b.disabled = true; r.textContent = 'מחפשים…';
      var done = false, t = setTimeout(function () { if (!done) { done = true; r.textContent = ''; b.disabled = false; } }, 9000);
      fetch(ASK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: text.slice(0, 200) }) })
        .then(function (x) { return x.json(); }).then(function (j) {
          if (done) return; done = true; clearTimeout(t);
          var list = (j && j.items || []).filter(function (x) { return x && /^\/[^\/]/.test(x.u); }).slice(0, 5);
          track('hakelim_search', { how: 'ask' });
          if (!list.length) { r.textContent = 'לא מצאתי התאמה טובה. אפשר להציע כלי חדש.'; b.disabled = false; return; }
          r.innerHTML = '<ul class="hk-asl">' + list.map(function (x) {
            return '<li><a href="' + esc(x.u) + '" data-ask="1"><b>' + esc(x.n) + '</b>' + (x.why ? '<span>' + esc(x.why) + '</span>' : '') + '</a></li>';
          }).join('') + '</ul>';
          r.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { try { if (window.gtag) window.gtag('event', 'discover_click', { src: 'ask', to: a.getAttribute('href') }); } catch (e) {} }); });
          b.style.display = 'none';
        }).catch(function () { if (done) return; done = true; clearTimeout(t); r.textContent = ''; b.disabled = false; });
    };
  }
  function suggest(text) {
    shown = [];
    if (LANG !== 'he') { out.innerHTML = '<div class="hk-none"><p>' + UI.all + '</p></div>'; return; }
    out.innerHTML = '<div class="hk-none"><p>לא מצאנו כלי כזה אצלנו.</p>' + askHtml() + '<p class="no-app">רוצים לא לחכות? <a href="/kelim/claude/kurs/?utm_source=search" data-kurs="search_none">ככה בונים לבד</a>.</p>' + '<p>אפשר גם להציע אותו, וגילעד רחמים יראה את ההצעה.</p>' +
      '<div class="hk-sg"><textarea rows="2" maxlength="160" aria-label="מה הכלי שחסר">' + esc(text) + '</textarea>' +
      '<input type="email" placeholder="מייל, אם רוצים הודעה כשהכלי מוכן (לא חובה)" maxlength="120" dir="ltr">' +
      '<input class="hk-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="button">שלחו את ההצעה</button><p class="hk-msg" role="status"></p>' +
      '<p style="font-size:.85rem;margin:0">הפרטים מגיעים לגילעד רחמים אביעד כדי לטפל בהצעה ולעדכן אתכם. ההצעה עצמה מתפרסמת בלוח הבקשות, בלי שם. אין חובה למסור. אפשר לבקש לעיין, לתקן או למחוק. <a href="/kelim/pratiut/">פרטיות</a></p></div>' +
      '<p class="hk-bot">🤖 אפשר גם לכתוב לבוט הכלים בטלגרם, במילים שלכם: <a href="https://t.me/HakelimBot?start=search" target="_blank" rel="noopener">לפתוח את הבוט</a></p></div>';
    wireAsk(text);
    var d = out.querySelector('.hk-sg'), ta = d.querySelector('textarea'), em = d.querySelector('input[type=email]'), hp = d.querySelector('.hk-hp'), b = d.querySelector('button'), m = d.querySelector('.hk-msg');
    b.onclick = function () {
      var what = ta.value.trim();
      if (what.length < 4) { m.textContent = 'כתבו בכמה מילים איזה כלי חסר.'; return; }
      b.disabled = true; m.textContent = 'שולחים…';
      fetch(API + '/req', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ what: what, who: '', dom: '', email: em.value.trim(), hp: hp.value }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.error) { m.textContent = j.error; b.disabled = false; return; }
          track('hakelim_search', { how: 'suggest_sent' });
          d.innerHTML = '<p class="hk-ok">תודה! ההצעה התקבלה' + (j && j.no ? ' (בקשה ' + j.no + ')' : '') + ', וגילעד רחמים יראה אותה. <a href="/kelim/bakasha/">לוח הבקשות</a></p>';
        }).catch(function () { m.textContent = 'השליחה לא הצליחה כרגע. נסו שוב בעוד רגע.'; b.disabled = false; });
    };
  }
  // תוצאות מקובצות לפי נושא: עד 3 לנושא ו-9 בסך הכול; "כל התוצאות בנושא" פותח עד 8 בנושא
  function render(res, text, onlyG) {
    shown = []; hm = matcherFor(text);
    var html = '', n = 0, groups = [], by = {};
    res.forEach(function (x) { var g = x[1].g; if (!by[g]) { by[g] = []; groups.push(g); } by[g].push(x[1]); });
    if (LANG !== 'he') groups = ['_'], by._ = res.map(function (x) { return x[1]; }).slice(0, 9);
    var total = 0;
    groups.forEach(function (g) {
      if (onlyG && g !== onlyG) return;
      var list = by[g], cap = onlyG ? 8 : 3, take = total >= 9 ? [] : list.slice(0, Math.min(cap, 9 - total));
      if (!take.length) return;
      total += take.length;
      var t = topicName[g];
      html += '<div class="hk-grp" role="group"' + (t ? ' aria-label="' + esc(t.n) + '"' : '') + '>' + (t && LANG === 'he' ? '<p class="hk-gh">' + esc(t.e) + ' ' + esc(t.n) + '</p>' : '') +
        take.map(function (it) { return itemHtml(it, n++); }).join('') +
        (!onlyG && list.length > take.length ? '<button type="button" class="hk-more" data-g="' + esc(g) + '">כל התוצאות בנושא (' + list.length + ')</button>' : '') + '</div>';
    });
    out.innerHTML = '<div class="hk-res" role="listbox" aria-label="תוצאות חיפוש">' + html + '</div>' + (LANG === 'he' ? '<p class="hk-miss">לא זה? <a href="#" data-sg>הציעו כלי חדש</a></p>' : '') + ((LANG === 'he' && !onlyG && (tokens(text).length >= 4 || !res.length || res[0][0] < 12)) ? askHtml() : '');
    wireAsk(text);
    var sg = out.querySelector('[data-sg]'); if (sg) sg.onclick = function (e) { e.preventDefault(); suggest(text.trim()); };
    say(UI.n(shown.length));
  }
  var lastText = '', lastRes = [], seq = 0;
  // תוצאות מלאות (Enter / כפתור חיפוש / "כל התוצאות")
  function run(text, how) {
    var tk = tokens(text), my = ++seq;
    if (norm(text).length < 2 || !tk.length) { home(); return; }
    load().then(function (c) {
      if (my !== seq) return;
      if (!c && !SM) return;
      var res = search(text, LANG), note = '';
      if (!res.length && LANG !== 'he') { res = search(text, 'he'); note = res.length ? '<p class="hk-note">' + UI.none + '</p>' : ''; }
      if (!res.length) { track('hakelim_search', { how: 'no_result' }); try { document.dispatchEvent(new Event('hk-noresult')); } catch (e) {} hm = null; suggest(text.trim()); setOpen(true); return; }
      lastText = text; lastRes = res; render(res, text);
      if (note) out.insertAdjacentHTML('afterbegin', note);
      setOpen(true);
      if (how) track('hakelim_search', { how: how });
    });
  }
  // הצעות תוך כדי הקלדה: עד 7, עם תווית סוג והדגשה; בלי הצעות – תוצאות מלאות (כולל "הציעו כלי חדש")
  function typing(text) {
    var my = ++seq, nt = norm(text);
    if (nt.length < 2) { home(); return; }
    loadSmall().then(function (c) {
      if (my !== seq) return;
      load(); // הקטלוג המלא נטען ברקע אחרי ההקלדה הראשונה
      var list = c ? completions(text, LANG, 7) : [];
      if (!list.length && LANG !== 'he') list = completions(text, 'he', 7);
      if (!list.length) { run(text); return; }
      shown = []; hm = matcherFor(text);
      var h = '<div class="hk-sug" role="listbox" aria-label="הצעות חיפוש">' + list.map(function (x) {
        var n = shown.length; shown.push(x.it);
        var sub = !x.nameLike && x.it.s ? '<small class="hk-to">' + esc(x.it.s) + '</small>' : '';
        return '<a class="hk-opt hk-sg1" role="option" id="hk-o' + n + '" href="' + esc(x.it.u) + '" data-i="' + n + '"><span class="hk-ty hk-ty-' + esc(x.it.ty) + '">' + (TYPE[x.it.ty] || 'דף') + '</span><span class="hk-tx"><b>' + hl(x.phrase, hm) + '</b>' + sub + '</span></a>';
      }).join('') + '<a class="hk-opt hk-all" role="option" id="hk-oall" href="#" data-all="1">' + (LANG === 'he' ? 'כל התוצאות ל' : UI.go + ': ') + '«' + esc(text.trim()) + '»</a></div>';
      out.innerHTML = h; setOpen(true); say(list.length + (LANG === 'he' ? ' הצעות' : ' suggestions'));
    });
  }

  if (window.__hkTest) window.__hkTest({ load: load, loadSmall: loadSmall, search: search, norm: norm, completions: completions, hits: function (w) { var h = wordHits(IX, w, true, null); return Object.keys(h).map(function (i) { return [IX.items[i].s, +h[i].w.toFixed(1)]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10); }, forms: qforms, getItems: curItems, searchSmall: function (t, l) { return search(t, l, IXS); } });
  window.hkSearch = { norm: norm, matcher: matcherFor, highlight: hl, forms: qforms };

  // ---------- אירועים ----------
  var t, typed = false, composing = false;
  q.addEventListener('compositionstart', function () { composing = true; });
  q.addEventListener('compositionend', function () { composing = false; });
  q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { typing(q.value); if (!typed) track('hakelim_search', { how: 'type' }); typed = true; }, 110); });
  q.addEventListener('focus', loadSmall, { once: true });
  function showHome() { if (norm(q.value).length < 2 && !out.querySelector('.hk-home')) home(); }
  q.addEventListener('focus', showHome);
  q.addEventListener('click', showHome);
  function opts() { return [].slice.call(out.querySelectorAll('.hk-opt, .hk-more, .hk-tp, .hk-back, .hk-prev, .hk-clr')); }
  function activate(el, move) {
    var all = opts(); all.forEach(function (o) { o.classList.remove('hk-act'); o.removeAttribute('aria-selected'); });
    if (!el) { q.removeAttribute('aria-activedescendant'); return; }
    el.classList.add('hk-act'); el.setAttribute('aria-selected', 'true');
    if (!el.id) el.id = 'hk-x' + all.indexOf(el);
    q.setAttribute('aria-activedescendant', el.id);
    if (move && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }
  q.addEventListener('keydown', function (e) {
    if (e.isComposing || composing || e.keyCode === 229) return;
    var all = opts(), cur = all.indexOf(out.querySelector('.hk-act'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!all.length) return;
      e.preventDefault();
      var nx = e.key === 'ArrowDown' ? (cur + 1) % all.length : (cur <= 0 ? all.length - 1 : cur - 1);
      activate(all[nx], true);
    } else if (e.key === 'Enter' && cur > -1) {
      e.preventDefault(); all[cur].click();
    } else if (e.key === 'Escape') {
      if (out.innerHTML) { e.preventDefault(); out.innerHTML = ''; setOpen(false); say(''); seq++; }
      else if (q.value) { e.preventDefault(); q.value = ''; }
    }
  });
  out.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target : e.target.parentNode;
    var all_ = el.closest && el.closest('.hk-all'); if (all_) { e.preventDefault(); track('hakelim_search', { how: 'all_results' }); run(q.value); return; }
    var a = el.closest && el.closest('a.hk-opt');
    if (a) { var it = shown[+a.getAttribute('data-i')]; savePrevQ(q.value, it); ev('discover_click', { src: 'search', to: a.getAttribute('href'), pos: (+a.getAttribute('data-i')) + 1 }); track('hakelim_search', { how: 'result_pick', to: a.getAttribute('href') }); return; }
    var m = el.closest && el.closest('.hk-more'); if (m) { render(lastRes, lastText, m.getAttribute('data-g')); track('hakelim_search', { how: 'more_in_topic' }); return; }
    var tp = el.closest && el.closest('.hk-tp'); if (tp) { showTopic(tp.getAttribute('data-g')); return; }
    var pv = el.closest && el.closest('.hk-prev'); if (pv) { q.value = pv.getAttribute('data-q'); q.focus({ preventScroll: true }); run(q.value, 'prev'); return; }
    if (el.closest && el.closest('.hk-clr')) { try { localStorage.removeItem('hk-prevq'); } catch (x) {} home(); q.focus({ preventScroll: true }); return; }
    if (el.closest && el.closest('.hk-back')) { home(); }
  });
  // isConnected: לחיצה על כפתור נושא מחליפה את התוכן, והכפתור כבר לא בתוך התיבה – בלי הבדיקה הרשימה נסגרה מיד
  document.addEventListener('click', function (e) { if (e.target.isConnected && !box.contains(e.target) && out.innerHTML && !q.value) { out.innerHTML = ''; setOpen(false); } });
  // כפתור 🔍 בסרגל הנדבק וקיצור "/": קופצים לשורת החיפוש ושמים בה פוקוס (שורת החיפוש עצמה לא נדבקת, כדי לא לכסות כלים)
  function goSearch(e) {
    if (e) e.preventDefault();
    box.scrollIntoView({ block: 'start', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    q.focus({ preventScroll: true });
    showHome();
    track('hakelim_search', { how: 'btn_open' });
  }
  document.querySelectorAll('.hk-sbtn,[data-gosearch]').forEach(function (b) { b.addEventListener('click', goSearch); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target, tag = tg && tg.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tg && tg.isContentEditable)) return;
    goSearch(e);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(t); track('hakelim_search', { how: 'submit' }); run(q.value); });

  // "המשכתם לאחרונה": שומרים בדפדפן בלבד את הדף הנוכחי (בלי הקטלוג, בלי דפים רגישים); לא נשלח לשום שרת
  try {
    var p = location.pathname;
    if (LANG === 'he' && p.length > 1 && !/^\/(nefesh|go|k|s|horim)\/|azkara|avel|shiva|levaya|kadish|rega|tmicha/.test(p) && p.split('/').length > 3) {
      var rc = JSON.parse(localStorage.getItem('hk-recent') || '[]').filter(function (r) { return r.u !== p; });
      rc.unshift({ u: p }); localStorage.setItem('hk-recent', JSON.stringify(rc.slice(0, 6)));
    }
  } catch (e) {}
})();
