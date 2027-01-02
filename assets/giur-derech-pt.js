/* מפת דרך לגיור: סימון שלבים שנשמר בטלפון */
(function () {
  'use strict';
  var G = window.GIUR, box = G.$('gr-steps'); if (!box) return;
  var names = { s1: 'Consulta inicial', s2: 'Abrindo um pedido e encontrando uma aula ou um rabino orientador', s3: 'Estudo, prática e comunidade', s4: 'Reuniões com o beit din', s5: 'Aceitação das mitzvot perante o beit din', s6: 'Brit milá (para homens) e imersão', s7: 'Certificado, vida comunitária e alegria' };
  var T = G.t({ he: { a: 'Olá, este é o meu progresso no caminho da conversão (', b: ' etapas):', f: 'Roteiro gratuito: ', r: 'Redefinir todas as marcações do mapa?' },
    en: { a: 'Hello, this is my progress on the way to conversion (', b: ' steps):', f: 'Free roadmap: ', r: 'Reset all the marks on the map?' },
    ru: { a: 'Здравствуйте, вот мой прогресс на пути гиюра (', b: ' этапов):', f: 'Бесплатная карта пути: ', r: 'Сбросить все отметки на карте?' },
    es: { a: 'Shalom, este es mi avance en el camino de la conversión (', b: ' etapas):', f: 'Hoja de ruta gratis: ', r: '¿Borrar todas las marcas de la hoja de ruta?' } });
  var done = 0, total = 0;
  G.checklist(box, 'derech', function (boxes) {
    total = boxes.length; done = boxes.filter(function (c) { return c.checked; }).length;
    boxes.forEach(function (c) { c.closest('.gr-step').classList.toggle('done', c.checked); });
    G.bar(G.$('gr-pf'), G.$('gr-pc'), done, total);
    G.$('gr-pb').setAttribute('aria-valuenow', Math.round(done * 100 / total));
  });
  G.$('gr-share').addEventListener('click', function () {
    var l = [T.a + done + G.of() + total + T.b];
    [].forEach.call(box.querySelectorAll('input[data-k]'), function (c) { l.push((c.checked ? '✅ ' : '⬜ ') + (G.lang === 'he' ? names[c.getAttribute('data-k')] : c.parentNode.textContent.trim())); });
    l.push('', T.f + G.url());
    G.wa(l.join('\n'));
  });
  G.$('gr-reset').addEventListener('click', function () {
    if (!confirm(T.r)) return;
    G.set('derech', {}); [].forEach.call(box.querySelectorAll('input[data-k]'), function (c) { c.checked = false; c.dispatchEvent(new Event('change')); });
  });
})();
