/* שער כשרות: כותבים ומופנים לכלי הנכון. ההתאמה נעשית במנוע של כל כלי עצמו. */
(function (root) {
  'use strict';
  var TOOLS = {
    basar: { u: '/kodesh/basar-vechalav/es/', n: 'Carne y leche', d: 'Cuánto esperar y qué tocó qué' },
    hech: { u: '/kodesh/hagalat-kelim/es/', n: 'Cómo kasherizar', d: 'Microondas, horno, hornillas y ollas' },
    tvila: { u: '/kodesh/brachot/tvilat-kelim/es/', n: 'Inmersión de utensilios', d: '¿Se sumerge y se bendice?' },
    tolaim: { u: '/kodesh/tolaim/es/', n: 'Insectos en verduras y alimentos', d: '¿Hay que revisar y cómo?' },
    trumot: { u: '/kodesh/brachot/trumot-maasrot/es/', n: 'Terumot y maaserot', d: '¿Hay que separar y bendecir?' },
    challah: { u: '/kodesh/hafrashat-challah/es/', n: 'Separación de jalá', d: 'Cantidades, orden y bendición' },
    bracha: { u: '/kodesh/brachot/ma-mevarchim/es/', n: 'Qué bendición', d: 'La bendición de cada alimento' }
  };
  // מילות נושא: מפנות לכלי רק כשכל המילים בחיפוש הן מהרשימה
  var TOPICS = {
    basar: 'carne leche lacteo lacteos carnico',
    hech: 'kasherizar kasherizacion kosherizar kosherizacion hagala utensilios cocina horno',
    tvila: 'inmersion tevila utensilios sumergir vaso vidrio nuevo',
    tolaim: 'insectos insecto gusanos gusano revision verduras',
    trumot: 'terumot maaserot terumah maaser diezmo separacion limon jardin',
    challah: 'jala separar separacion harina masa',
    bracha: 'bendicion bendiciones bendecir que',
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
      c.appendChild(link(t.u + '?q=' + encodeURIComponent(q), 'Respuesta en la herramienta: ' + t.n, 'g49-b g49-main'));
      res.appendChild(c);
    });
    if (!list.length || (list.length === 1 && list[0] === 'bracha')) {
      if (!list.length) {
        res.appendChild(el('p', 'g49-out ks-q', 'Consulte a un rabino'));
        res.appendChild(el('p', 'g49-note', 'No reconocimos la pregunta. No adivine: envíela al rabino con todos los detalles.'));
      } else res.appendChild(el('p', 'g49-note', '¿El alimento no está en la herramienta? Consulte a un rabino.'));
      var p = el('p', 'g49-note'), a = link('https://wa.me/972525439581?text=' + encodeURIComponent('Hola, rabino: ' + q), 'Pregunte al rabino por WhatsApp', 'g49-b g49-main');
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
