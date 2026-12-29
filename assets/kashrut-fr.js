/* שער כשרות: כותבים ומופנים לכלי הנכון. ההתאמה נעשית במנוע של כל כלי עצמו. */
(function (root) {
  'use strict';
  var TOOLS = {
    basar: { u: '/kodesh/basar-vechalav/fr/', n: 'Viande et lait', d: 'Combien attendre et ce qui a touché quoi' },
    hech: { u: '/kodesh/hagalat-kelim/fr/', n: 'Comment cachériser', d: 'Micro-ondes, four, plaques et casseroles' },
    tvila: { u: '/kodesh/brachot/tvilat-kelim/fr/', n: 'Immersion des ustensiles', d: 'Faut-il immerger et faut-il bénir' },
    tolaim: { u: '/kodesh/tolaim/fr/', n: 'Insectes dans les légumes et les aliments', d: 'Faut-il vérifier et comment' },
    trumot: { u: '/kodesh/brachot/trumot-maasrot/fr/', n: 'Teroumot et maassrot', d: 'Faut-il prélever et faut-il bénir' },
    challah: { u: '/kodesh/hafrashat-challah/fr/', n: 'Prélèvement de la halla', d: 'Quantités, ordre et bénédiction' },
    bracha: { u: '/kodesh/brachot/ma-mevarchim/fr/', n: 'Quelle bénédiction', d: 'La bénédiction sur chaque aliment' }
  };
  // מילות נושא: מפנות לכלי רק כשכל המילים בחיפוש הן מהרשימה
  var TOPICS = {
    basar: 'viande lait lacte carne laitier',
    hech: 'cacheriser cacherisation hagala ustensiles cuisine casherisation four',
    tvila: 'immersion tevila ustensiles immerger verre neuf',
    tolaim: 'insectes insecte vers verification legumes',
    trumot: 'teroumot maassrot terouma maasser dime prelevement citron jardin',
    challah: 'halla prelevement farine pate',
    bracha: 'benediction benedictions benir quoi'
  };
  var SRC = { basar: 'basar-fr', hech: 'hechsher-fr', tvila: 'tvila', tolaim: 'tolaim-fr', trumot: 'trumot-azriel' };
  function words(q) { return String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[֑-ׇ]/g, '').replace(/[^א-ת0-9a-z]+/gi, ' ').trim().split(' ').filter(function (w) { return w.length > 1 && ['le','les','la','un','une','des','du','de','au','aux','en','dans','sur','pour','mon','ma','mes','et','comment','faut','il','je'].indexOf(w) < 0; }); }
  function route(q, engines) {
    var ws = words(q), out = [];
    if (!ws.length) return out;
    Object.keys(TOOLS).forEach(function (k) {
      var e = engines[k], hit = false;
      if (e && k === 'trumot') { var p = e.parse(q); hit = !!p.item && !p.unknown.length; }
      else if (e) hit = e.find(q).length > 0;
      if (!hit && TOPICS[k]) {
        var t = TOPICS[k].split(' ');
        hit = ws.every(function (x) { return t.indexOf(x) >= 0 || t.indexOf(x.replace(/^[והלב]/, '')) >= 0; }) && ws.join(' ') !== 'quoi';
      }
      if (!hit && k === 'bracha') hit = ws.indexOf('benir') >= 0;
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
      c.appendChild(link(t.u + '?q=' + encodeURIComponent(q), 'Réponse dans l’outil : ' + t.n, 'g49-b g49-main'));
      res.appendChild(c);
    });
    if (!list.length || (list.length === 1 && list[0] === 'bracha')) {
      if (!list.length) {
        res.appendChild(el('p', 'g49-out ks-q', 'Demandez à un rav'));
        res.appendChild(el('p', 'g49-note', 'Nous n’avons pas reconnu la question. Ne devinez pas : envoyez-la au rav avec tous les détails.'));
      } else res.appendChild(el('p', 'g49-note', 'L’aliment n’est pas dans l’outil ? Demandez à un rav.'));
      var p = el('p', 'g49-note'), a = link('https://wa.me/972525439581?text=' + encodeURIComponent('Bonjour Rav, ' + q), 'Posez la question au Rav sur WhatsApp', 'g49-b g49-main');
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
