/* שער כשרות: כותבים ומופנים לכלי הנכון. ההתאמה נעשית במנוע של כל כלי עצמו. */
(function (root) {
  'use strict';
  var TOOLS = {
    basar: { u: '/kodesh/basar-vechalav/pt/', n: 'Carne e leite', d: 'Quanto esperar e o que tocou o quê' },
    hech: { u: '/kodesh/hagalat-kelim/pt/', n: 'Como kasherizar', d: 'Micro-ondas, forno, fogões e panelas' },
    tvila: { u: '/kodesh/brachot/tvilat-kelim/pt/', n: 'Imersão de utensílios', d: 'Mergulha e se abençoa?' },
    tolaim: { u: '/kodesh/tolaim/pt/', n: 'Insetos em verduras e alimentos', d: 'Precisa revisar e como?' },
    trumot: { u: '/kodesh/brachot/trumot-maasrot/pt/', n: 'Terumot e maaserot', d: 'Precisa separar e abençoar?' },
    challah: { u: '/kodesh/hafrashat-challah/pt/', n: 'Separação de chalá', d: 'Quantidades, ordem e bênção' },
    bracha: { u: '/kodesh/brachot/ma-mevarchim/pt/', n: 'Qual bênção', d: 'A bênção de cada alimento' }
  };
  // מילות נושא: מפנות לכלי רק כשכל המילים בחיפוש הן מהרשימה
  var TOPICS = {
    basar: 'carne leite laticinio laticinios carnico',
    hech: 'kasherizar kasherizacao kosherizar kosherizacao hagala utensilios cozinha forno',
    tvila: 'imersao tevila utensilios mergulhar copo vidro novo',
    tolaim: 'insetos inseto vermes verme revisao verduras',
    trumot: 'terumot maaserot terumah maaser dizimo separacao limao jardim',
    challah: 'chala separar separacao farinha massa',
    bracha: 'bencao bencaos abencoar que',
  };
  var SRC = { basar: 'basar-es', hech: 'hechsher-es', tvila: 'tvila', tolaim: 'tolaim-es', trumot: 'trumot-azriel' };
  function words(q) { return String(q || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[֑-ׇ]/g, '').replace(/[^א-ת0-9a-z]+/gi, ' ').trim().split(' ').filter(function (w) { return w.length > 1 && ['el','la','los','las','un','una','unos','unas','de','del','al','en','sobre','para','por','mi','mis','y','como','se','que','yo','con','hay'].indexOf(w) < 0; }); }
  function route(q, engines) {
    var ws = words(q), out = [];
    if (!ws.length) return out;
    Object.keys(TOOLS).forEach(function (k) {
      var e = engines[k], hit = false;
      if (e && k === 'trumot') { var p = e.parse(q); hit = !!p.item && !p.unknown.length; }
      else if (e) hit = e.find(q).length > 0;
      if (!hit && TOPICS[k]) {
        var t = TOPICS[k].split(' ');
        hit = ws.every(function (x) { return t.indexOf(x) >= 0 || t.indexOf(x.replace(/^[והלב]/, '')) >= 0; }) && ws.join(' ') !== 'que';
      }
      if (!hit && k === 'bracha') hit = ws.indexOf('bendecir') >= 0;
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
      c.appendChild(link(t.u + '?q=' + encodeURIComponent(q), 'Resposta na ferramenta: ' + t.n, 'g49-b g49-main'));
      res.appendChild(c);
    });
    if (!list.length || (list.length === 1 && list[0] === 'bracha')) {
      if (!list.length) {
        res.appendChild(el('p', 'g49-out ks-q', 'Consulte um rabino'));
        res.appendChild(el('p', 'g49-note', 'Não reconhecemos a pergunta. Não adivinhe: envie-a ao rabino com todos os detalhes.'));
      } else res.appendChild(el('p', 'g49-note', 'O alimento não está na ferramenta? Consulte um rabino.'));
      var p = el('p', 'g49-note'), a = link('https://wa.me/972525439581?text=' + encodeURIComponent('Olá, rabino: ' + q), 'Pergunte ao rabino pelo WhatsApp', 'g49-b g49-main');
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
