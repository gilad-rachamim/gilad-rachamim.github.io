/* Hebrew search over window.QA (hand-picked answers), shared by hipus.html and shaal.html.
   Match levels: same word 3, same start (suffixes) 2, spelling variant (without vav/yod) 1. */
(function () {
  var FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var STOP = 'מרוקו במרוקו האם מה של על את אם זה זו יש איך אני לי הוא היא גם או כי עם כבוד הרב שלום'.split(' ');
  var SYN = [['כיפור', 'כיפורים'], ['חנוכה', 'חנוכיה'], ['אזכרה', 'הזכרה', 'יארצייט'], ['אבלות', 'אבל', 'אבלים'],
    ['חתונה', 'נישואין', 'חופה'], ['תולעים', 'חרקים'], ['פלטה', 'פלאטה'], ['מעשר', 'מעשרות'], ['קטניות', 'קטנית'],
    ['סגולה', 'סגולות'], ['ברכה', 'ברכות', 'מברכים', 'לברך'], ['טבילה', 'טבילת', 'להטביל', 'מקוה'], ['מילה', 'ברית'],
    ['ספר', 'ספרים'], ['אורז', 'קטניות'], ['חלבי', 'חלב'], ['בשרי', 'בשר']];
  var WORD = /[א-ת֑-ׇ"'׳״]+|[0-9]+/g;

  function norm(w) {
    return w.replace(/[֑-ׇ"'׳״]/g, '').replace(/[ךםןףץ]/g, function (c) { return FINAL[c]; })
      .replace(/וו/g, 'ו').replace(/יי/g, 'י');
  }
  function skel(w) { return w.charAt(0) + w.slice(1).replace(/[וי]/g, ''); }
  /* the word itself and up to two prefix letters removed */
  function forms(w) {
    var f = [w], x = w;
    for (var i = 0; i < 2 && x.length > 3 && 'והבלמשכד'.indexOf(x.charAt(0)) > -1; i++) f.push(x = x.slice(1));
    return f;
  }
  /* in the typed word strip fewer letters: kaf and mem are usually part of the word itself */
  function qforms(w) {
    var f = [w], x = w;
    for (var i = 0; i < 2 && x.length > 3 && 'והבלש'.indexOf(x.charAt(0)) > -1 && 'וי'.indexOf(x.charAt(1)) < 0; i++) f.push(x = x.slice(1));
    return f;
  }
  function tokens(text) {
    return (String(text).replace(/[-־]/g, ' ').match(WORD) || []).map(norm).filter(Boolean);
  }
  var cache = {};
  function info(word) { return cache[word] || (cache[word] = forms(word).map(function (f) { return [f, skel(f)]; })); }

  function terms(query) {
    var all = tokens(query);
    var kept = all.filter(function (w) { return STOP.map(norm).indexOf(w) < 0; });
    return (kept.length ? kept : all).map(function (w) {
      var alts = qforms(w);
      SYN.forEach(function (g) {
        var n = g.map(norm);
        if (alts.some(function (a) { return n.indexOf(a) > -1; })) alts = alts.concat(n);
      });
      return { word: w, alts: alts.filter(function (a, i) { return alts.indexOf(a) === i; }) };
    });
  }
  function level(term, word) {
    var best = 0, fs = info(word);
    for (var i = 0; i < term.alts.length && best < 3; i++) {
      var a = term.alts[i], own = i === 0, sa = skel(a);
      for (var j = 0; j < fs.length; j++) {
        var f = fs[j][0], s = fs[j][1], v = 0;
        if (f === a) v = own || j === 0 ? 3 : 2.5;
        else if (a.length >= 3 && f.indexOf(a) === 0) v = 2;
        else if (sa.length >= 3 && s === sa) v = 1.2;
        else if (sa.length >= 4 && s.indexOf(sa) === 0) v = 0.8;
        if (v > best) best = v;
      }
    }
    return best;
  }

  /* docs: [{fields: [[text, weight]], item}] -> ranked hits; full=false means only some words were found */
  function search(docs, query) {
    var ts = terms(query);
    if (!ts.length) return { hits: [], full: true, terms: ts };
    var rows = docs.map(function (d) {
      if (!d.tok) d.tok = d.fields.map(function (f) { return [tokens(f[0]), f[1]]; });
      var per = ts.map(function (t) {
        var score = 0;
        d.tok.forEach(function (f) {
          var best = 0, n = 0;
          f[0].forEach(function (w) { var v = level(t, w); if (v) { n++; if (v > best) best = v; } });
          if (best) score += f[1] * best * (1 + Math.min(n - 1, 4) * 0.15);
        });
        return score;
      });
      var phrase = 0;
      if (ts.length > 1) d.tok.forEach(function (f) {
        for (var i = 0; i + 1 < f[0].length; i++)
          for (var k = 0; k + 1 < ts.length; k++)
            if (level(ts[k], f[0][i]) >= 2 && level(ts[k + 1], f[0][i + 1]) >= 2) phrase += 2 * f[1];
      });
      return { d: d, per: per, phrase: Math.min(phrase, 30) };
    });
    /* rare words count more */
    var idf = ts.map(function (t, i) {
      var n = rows.filter(function (r) { return r.per[i]; }).length;
      return Math.log(1 + rows.length / (1 + n));
    });
    rows.forEach(function (r) {
      r.found = r.per.filter(Boolean).length;
      r.score = r.per.reduce(function (s, v, i) { return s + v * idf[i]; }, r.phrase);
    });
    var full = rows.filter(function (r) { return r.found === ts.length; });
    var list = full.length ? full : rows.filter(function (r) { return r.found && r.found >= Math.ceil(ts.length / 2); });
    list.sort(function (a, b) { return b.found - a.found || b.score - a.score; });
    return { hits: list.map(function (r) { return r.d.item; }), full: full.length > 0, terms: ts };
  }

  function el(t, c, x) { var d = document.createElement(t); if (c) d.className = c; if (x) d.textContent = x; return d; }
  /* element with the matched words wrapped in <mark> (text nodes only, never innerHTML) */
  function marked(tag, cls, text, ts) {
    var node = el(tag, cls), last = 0, m, re = new RegExp(WORD.source, 'g');
    while ((m = re.exec(text))) {
      var w = norm(m[0]);
      if (!w || !ts.some(function (t) { return level(t, w) >= 1; })) continue;
      node.appendChild(document.createTextNode(text.slice(last, m.index)));
      node.appendChild(el('mark', '', m[0]));
      last = m.index + m[0].length;
    }
    node.appendChild(document.createTextNode(text.slice(last)));
    return node;
  }

  window.siteSearch = function (opts) {
    var input = document.getElementById('s'), res = document.getElementById('res'), count = document.getElementById('count'),
      sec = document.getElementById('sec'), shown = 20, timer;
    var qa = QA.map(function (x) { return { item: x, fields: [[x.t, 4], [x.q, 3], [x.a, 1]] }; });
    var pages = (opts.pages || []).map(function (x) { return { item: x, fields: [[x.t, 4], [x.k || '', 2]] }; });

    function card(x, ts) {
      var c = el('article', 'qa');
      c.appendChild(marked('h2', 'q', x.q, ts));
      var d = el('div', 'a');
      d.appendChild(el('span', 'who', 'תשובת הרב'));
      d.appendChild(marked('p', '', x.a, ts));
      c.appendChild(d);
      var l = el('a', '', x.t + ' · ' + x.d);
      l.href = x.u;
      c.appendChild(l);
      return c;
    }
    function run() {
      var q = input.value.trim();
      if (q.length >= 2) { try { sessionStorage.setItem('azq', JSON.stringify({ q: q, t: Date.now() })); } catch (e) {} }
      res.textContent = ''; count.textContent = ''; if (sec) sec.textContent = '';
      if (!q) return;
      var a = sec ? search(pages, q) : { hits: [], full: true }, b = search(qa, q);
      var ph = a.full ? a.hits.slice(0, 12) : [];
      if (!ph.length && !b.hits.length) { count.textContent = 'לא נמצא. נסו מילה אחרת או מילה קצרה יותר.'; return; }
      count.textContent = (b.full ? 'נמצאו ' : 'לא נמצאה תשובה עם כל המילים. הקרובות ביותר: ')
        + (ph.length ? ph.length + ' עמודים ו-' : '') + b.hits.length + ' תשובות';
      ph.forEach(function (x) {
        var li = el('li'), l = el('a');
        l.href = x.u;
        if (x.u.indexOf('http') === 0) { l.target = '_blank'; l.rel = 'noopener'; }
        l.appendChild(el('b', '', x.t));
        li.appendChild(l); sec.appendChild(li);
      });
      b.hits.slice(0, shown).forEach(function (x) { res.appendChild(card(x, b.terms)); });
      if (b.hits.length > shown) {
        var more = el('button', 'btn more-btn', 'עוד תשובות');
        more.type = 'button';
        more.onclick = function () { shown += 20; run(); };
        res.appendChild(more);
      }
    }
    input.addEventListener('input', function () { shown = 20; clearTimeout(timer); timer = setTimeout(run, 150); });
    input.value = new URLSearchParams(location.search).get('s') || '';
    run();
  };
  window.siteSearch.find = search;
})();
