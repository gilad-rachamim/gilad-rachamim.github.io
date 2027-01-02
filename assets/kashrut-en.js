/* שער כשרות: כותבים ומופנים לכלי הנכון. ההתאמה נעשית במנוע של כל כלי עצמו. */
(function (root) {
  'use strict';
  var TOOLS = {
    basar: { u: '/kodesh/basar-vechalav/en/', n: 'Meat and dairy', d: 'How long to wait, and what touched what' },
    hech: { u: '/kodesh/hagalat-kelim/en/', n: 'How to kasher', d: 'Microwave, oven, stovetop and pots' },
    tvila: { u: '/kodesh/brachot/tvilat-kelim/en/', n: 'Immersing utensils', d: 'Whether to immerse and whether to bless' },
    tolaim: { u: '/kodesh/tolaim/en/', n: 'Bugs in vegetables and food', d: 'Whether to check and how' },
    trumot: { u: '/kodesh/brachot/trumot-maasrot/en/', n: 'Terumot and maasrot', d: 'Whether to tithe and whether to bless' },
    challah: { u: '/kodesh/hafrashat-challah/en/', n: 'Separating challah', d: 'Amounts, order and blessing' },
    bracha: { u: '/kodesh/brachot/ma-mevarchim/en/', n: 'Which blessing', d: 'The blessing on every food' }
  };
  // מילות נושא: מפנות לכלי רק כשכל המילים בחיפוש הן מהרשימה
  var TOPICS = {
    basar: 'meat milk dairy meaty fleishig milchig',
    hech: 'kasher kashering hagalah hagalat kelim utensils kitchen',
    tvila: 'immersion immerse tevilah tevilat toveling utensils new glass cup',
    tolaim: 'bugs bug insects insect worms vegetable vegetables checking check',
    trumot: 'terumot maasrot terumah maaser tithe tithes tithing',
    challah: 'challah separating flour dough',
    bracha: 'blessing blessings bless what'
  };
  var SRC = { basar: 'basar-en', hech: 'hechsher-en', tvila: 'tvila', tolaim: 'tolaim-en', trumot: 'trumot-azriel' };
  function words(q) { return String(q || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/[^א-ת0-9a-z]+/gi, ' ').trim().split(' ').filter(function (w) { return w && ['how','to','do','a','an','the','in','on','of','for','my','is','are','it','and','or','with','from','does','i'].indexOf(w) < 0; }); }
  function route(q, engines) {
    var ws = words(q), out = [];
    if (!ws.length) return out;
    Object.keys(TOOLS).forEach(function (k) {
      var e = engines[k], hit = false;
      if (e && k === 'trumot') { var p = e.parse(q); hit = !!p.item && !p.unknown.length; }
      else if (e) hit = e.find(q).length > 0;
      if (!hit && TOPICS[k]) {
        var t = TOPICS[k].split(' ');
        hit = ws.every(function (x) { return t.indexOf(x) >= 0 || t.indexOf(x.replace(/^[והלב]/, '')) >= 0; }) && ws.join(' ') !== 'what';
      }
      if (!hit && k === 'bracha') hit = ws.indexOf('bless') >= 0;
      if (hit) out.push(k);
    });
    return out;
  }
  if (typeof module !== 'undefined' && module.exports && !module.kashrutLoader) module.exports = { route: route, TOOLS: TOOLS, SRC: SRC };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-kashrut]');
  if (!box) return;
  var input = box.querySelector('[data-ks="q"]'), res = box.querySelector('[data-ks="res"]'), engines = {}, sent = false;
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(href, text, cls) { var a = el('a', cls, text); a.href = href; return a; }
  function draw() {
    var q = input.value.trim(), list = route(q, engines);
    res.textContent = '';
    if (words(q).join('').length < 2) return;
    list.forEach(function (k) {
      var t = TOOLS[k], c = el('p', 'g49-note');
      c.appendChild(link(t.u + '?q=' + encodeURIComponent(q), 'For the answer in the tool: ' + t.n, 'g49-b g49-main'));
      res.appendChild(c);
    });
    if (!list.length || (list.length === 1 && list[0] === 'bracha')) {
      if (!list.length) {
        res.appendChild(el('p', 'g49-out ks-q', 'Ask a rabbi'));
        res.appendChild(el('p', 'g49-note', 'We did not recognize the question. Do not guess: send it to a rabbi with all the details.'));
      } else res.appendChild(el('p', 'g49-note', 'This food is not in the tool? Ask a rabbi.'));
      var p = el('p', 'g49-note'), a = link('https://wa.me/972525439581?text=' + encodeURIComponent('Hello Rabbi, ' + q), 'Ask the rabbi on WhatsApp', 'g49-b g49-main');
      a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); res.appendChild(p);
    }
    if (!sent && root.gtag) { sent = true; root.gtag('event', 'kashrut_search', { tool: 'shaar_kashrut' }); }
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-ks-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-ks-pick'); draw(); });
  });
  // טוענים את מנועי הכלים עצמם, בלי להעתיק את הנתונים
  Object.keys(SRC).forEach(function (k) {
    root.fetch('/assets/' + SRC[k] + '.js').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (code) {
      var m = { kashrutLoader: true, exports: {} };
      new Function('module', code)(m);
      engines[k] = m.exports; draw();
    }).catch(function () {});
  });
})(typeof window !== 'undefined' ? window : {});
