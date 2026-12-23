/* שער כשרות: כותבים ומופנים לכלי הנכון. ההתאמה נעשית במנוע של כל כלי עצמו. */
(function (root) {
  'use strict';
  var TOOLS = {
    basar: { u: '/kodesh/basar-vechalav/', n: 'בשר וחלב', d: 'כמה לחכות, ומה נגע במה' },
    hech: { u: '/kodesh/hagalat-kelim/', n: 'איך מכשירים', d: 'מיקרוגל, תנור, כיריים וסירים' },
    tvila: { u: '/kodesh/brachot/tvilat-kelim/', n: 'טבילת כלים', d: 'האם צריך לטבול והאם מברכים' },
    tolaim: { u: '/kodesh/tolaim/', n: 'תולעים בירקות ובמזון', d: 'האם לבדוק ואיך' },
    trumot: { u: '/kodesh/brachot/trumot-maasrot/', n: 'תרומות ומעשרות', d: 'האם להפריש והאם לברך' },
    challah: { u: '/kodesh/hafrashat-challah/', n: 'הפרשת חלה', d: 'שיעורים, סדר וברכה' },
    bracha: { u: '/kodesh/brachot/ma-mevarchim/', n: 'מה מברכים', d: 'הברכה על כל מאכל' }
  };
  // מילות נושא: מפנות לכלי רק כשכל המילים בחיפוש הן מהרשימה
  var TOPICS = {
    basar: 'בשר וחלב חלבי בשרי לחלב',
    hech: 'הכשרה הכשרת הגעלה הגעלת כלים מטבח',
    tvila: 'טבילה טבילת כלים',
    tolaim: 'תולעים תולעת חרקים בדיקת ירקות',
    trumot: 'תרומות ומעשרות מעשרות תרומה מעשר הפרשת',
    challah: 'חלה הפרשת קמח בצק עיסה',
    bracha: 'ברכה ברכות מברכים מה'
  };
  var SRC = { basar: 'basar', hech: 'hechsher', tvila: 'tvila', tolaim: 'tolaim', trumot: 'trumot-azriel' };
  function words(q) { return String(q || '').replace(/[֑-ׇ]/g, '').replace(/[^א-ת0-9a-z]+/gi, ' ').trim().split(' ').filter(Boolean); }
  function route(q, engines) {
    var ws = words(q), out = [];
    if (!ws.length) return out;
    Object.keys(TOOLS).forEach(function (k) {
      var e = engines[k], hit = false;
      if (e && k === 'trumot') { var p = e.parse(q); hit = !!p.item && !p.unknown.length; }
      else if (e) hit = e.find(q).length > 0;
      if (!hit && TOPICS[k]) {
        var t = TOPICS[k].split(' ');
        hit = ws.every(function (x) { return t.indexOf(x) >= 0 || t.indexOf(x.replace(/^[והלב]/, '')) >= 0; }) && ws.join(' ') !== 'מה';
      }
      if (!hit && k === 'bracha') hit = ws.indexOf('מברכים') >= 0;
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
      c.appendChild(link(t.u + '?q=' + encodeURIComponent(q), 'לתשובה בכלי: ' + t.n, 'g49-b g49-main'));
      res.appendChild(c);
    });
    if (!list.length || (list.length === 1 && list[0] === 'bracha')) {
      if (!list.length) {
        res.appendChild(el('p', 'g49-out ks-q', 'שאלו רב'));
        res.appendChild(el('p', 'g49-note', 'לא זיהינו את השאלה. אל תנחשו: שלחו אותה לרב, עם כל הפרטים.'));
      } else res.appendChild(el('p', 'g49-note', 'המאכל לא מופיע בכלי? שאלו רב.'));
      var p = el('p', 'g49-note'), a = link('https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, ' + q), 'שאלו את הרב בוואטסאפ', 'g49-b g49-main');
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
