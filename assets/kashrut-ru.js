/* שער כשרות: כותבים ומופנים לכלי הנכון. ההתאמה נעשית במנוע של כל כלי עצמו. */
(function (root) {
  'use strict';
  var TOOLS = {
    basar: { u: '/kodesh/basar-vechalav/ru/', n: 'Мясное и молочное', d: 'Сколько ждать и что чего коснулось' },
    hech: { u: '/kodesh/hagalat-kelim/ru/', n: 'Как кошеровать', d: 'Микроволновка, духовка, плита и кастрюли' },
    tvila: { u: '/kodesh/brachot/tvilat-kelim/ru/', n: 'Окунание посуды', d: 'Нужно ли окунать и благословлять' },
    tolaim: { u: '/kodesh/tolaim/', n: 'Черви в овощах и продуктах', d: 'Нужно ли проверять и как' },
    trumot: { u: '/kodesh/brachot/trumot-maasrot/', n: 'Трумот и маасрот', d: 'Нужно ли отделять и благословлять' },
    challah: { u: '/kodesh/hafrashat-challah/ru/', n: 'Отделение халы', d: 'Меры, порядок и благословение' },
    bracha: { u: '/kodesh/brachot/ma-mevarchim/ru/', n: 'Какое благословение', d: 'Благословение на любой продукт' }
  };
  // מילות נושא: מפנות לכלי רק כשכל המילים בחיפוש הן מהרשימה
  var TOPICS = {
    basar: 'мясо мясное мясной мясная молоко молочное молочный молочная בשר וחלב',
    hech: 'кошеровать кошерование кашерование агала посуда посуду кухня кухню духовка духовку הכשרה',
    tvila: 'окунание окунать миква тевила посуда посуды טבילה',
    tolaim: 'черви червяки насекомые жуки проверка овощей овощи תולעים',
    trumot: 'трумот маасрот маасер трума десятина отделить תרומות ומעשרות',
    challah: 'хала халу халы отделение мука муку тесто חלה',
    bracha: 'благословение благословения благословить благословляют браха что какое ברכה'
  };
  var SRC = { basar: 'basar-ru', hech: 'hechsher-ru', tvila: 'tvila-ru', tolaim: 'tolaim', trumot: 'trumot-azriel' };
  function words(q) { return String(q || '').replace(/[֑-ׇ]/g, '').toLowerCase().replace(/[^א-ת0-9a-zа-яё]+/g, ' ').trim().split(' ').filter(Boolean); }
  function route(q, engines) {
    var ws = words(q), out = [];
    if (!ws.length) return out;
    Object.keys(TOOLS).forEach(function (k) {
      var e = engines[k], hit = false;
      if (e && k === 'trumot') { var p = e.parse(q); hit = !!p.item && !p.unknown.length; }
      else if (e) hit = e.find(q).length > 0;
      if (!hit && TOPICS[k]) {
        var t = TOPICS[k].split(' ');
        hit = ws.every(function (x) { return t.indexOf(x) >= 0 || t.indexOf(x.replace(/^[והלב]/, '')) >= 0; }) && ws.join(' ') !== 'что';
      }
      if (!hit && k === 'bracha') hit = ws.indexOf('благословляют') >= 0;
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
      c.appendChild(link(t.u + '?q=' + encodeURIComponent(q), 'Ответ в инструменте: ' + t.n, 'g49-b g49-main'));
      res.appendChild(c);
    });
    if (!list.length || (list.length === 1 && list[0] === 'bracha')) {
      if (!list.length) {
        res.appendChild(el('p', 'g49-out ks-q', 'Спросите раввина'));
        res.appendChild(el('p', 'g49-note', 'Мы не распознали вопрос. Не гадайте: отправьте его раввину со всеми подробностями.'));
      } else res.appendChild(el('p', 'g49-note', 'Этого продукта нет в инструменте? Спросите раввина.'));
      var p = el('p', 'g49-note'), a = link('https://wa.me/972525439581?text=' + encodeURIComponent('Здравствуйте, рав! ' + q), 'Спросить рава в WhatsApp', 'g49-b g49-main');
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
