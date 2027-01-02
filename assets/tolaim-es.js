/* תולעים בחסה ובירקות. נוצר ע"י tools/gen_tolaim.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"v": "Revisar y limpiar", "h": "Muy difícil de limpiar. Es preferible sin insectos o congelado", "s": "Basta un buen enjuague", "l": "Se mira. No requiere tratamiento especial", "q": "Pregunte a un rav"};
  var ITEMS = [["Lechuga","lechuga lechugas ensalada alface salanova","v","Separe todas las hojas y enjuáguelas una por una bajo el chorro de agua. Algunos permiten remojarlas en agua con jabón y enjuagarlas de nuevo. Revise cada hoja con suficiente luz. Una mirada rápida sin limpiar no alcanza. La lechuga común está permitida, pero es preferible una verdura con supervisión.","https://ravazriel.co.il/shela-16681.html","L"],["Verduras controladas contra insectos (Jaslat, Gush Katif)","controlada controladas controlado jaslat hassalat katif","s","Enjuague bien con agua, porque incluso en una verdura sin insectos pueden entrar mosquitas durante el empaque. No es obligatorio comprar verdura con supervisión; solo ahorra trabajo.","https://ravazriel.co.il/shela-13918.html",""],["Repollo","repollos col","v","Corte y enjuague las hojas una por una. Si le resulta difícil, corte las hojas, remójelas en agua con jabón y escúrralas.","https://ravazriel.co.il/shela-29346.html","L"],["Coliflor","coliflores","h","Es preferible comprar coliflor sin insectos, o congelada con la indicación de que fue revisada. Para una coliflor común: ralle buena parte de la capa superior, sobre todo las zonas negras, córtela en trozos pequeños, remójela unos minutos en agua con jabón, escúrrala y repita hasta que el agua salga limpia. Lleva mucho tiempo.","https://ravazriel.co.il/shela-39570.html","L"],["Brócoli","brocolis brecol","h","Es preferible comprar brócoli sin insectos, o congelado con la indicación de que fue revisado. Brócoli común: enjuague, ralle buena parte de la capa superior de los ramitos, córtelo en trozos pequeños, remójelo unos minutos en agua con jabón y escúrralo, hasta que el agua salga limpia.","https://ravazriel.co.il/shela-31472.html","L"],["Coliflor y brócoli congelados","coliflor brocoli brocolis sunfrost","s","Puede comprar coliflor y brócoli congelados de Sunfrost, incluso los comunes. Si es de otra marca, verifique que diga que el producto es sin insectos o que fue controlado.","https://ravazriel.co.il/t-04.07.07.html#q32968","F"],["Fresas","fresa frutilla frutillas","v","Quite el cabito, enjuague bajo el chorro de agua y frote bien la fruta con la mano o el dedo. Bien limpias, las fresas se comen sin problema.","https://ravazriel.co.il/t-04.07.09.html#q32047",""],["Fresas en licuado o trituradas","licuado batido smoothie fresa fresas frutilla frutillas licuadas trituradas","v","Revíselas y límpielas antes de licuarlas, exactamente como antes de comerlas.","https://ravazriel.co.il/t-04.07.09.html#q17271",""],["Alcachofa","alcachofas alcaucil alcauciles","v","Corazones en cuartos: separe las hojas. Alcachofa entera: elíjala bien cerrada, remójela en agua con vinagre o jabón y apriétela, una y otra vez, hasta que no salga nada más. Al comer, revise la punta de las hojas.","https://ravazriel.co.il/shela-60.html",""],["Acelga y hojas de remolacha","acelga acelgas remolacha betabel","v","Separe las hojas, enjuáguelas una por una bajo el chorro de agua, revise cada una a la luz, córtelas y remójelas unos cinco minutos en agua con jabón. Se puede comer incluso sin supervisión; solo hay que dedicarle más esfuerzo.","https://ravazriel.co.il/t-04.07.04.html#q13915","L"],["Espinaca","espinacas","v","No es obligatorio según la kashrut mehadrín. Límpiela a fondo. Si le resulta difícil, compre una buena marca.","https://ravazriel.co.il/shela-15293.html","L"],["Cilantro","culantro","v","Enjuague con cuidado, hoja por hoja, bajo el chorro de agua. El cultivo común también sirve; solo hay que dedicarle más esfuerzo.","https://ravazriel.co.il/t-04.07.04.html#q44742","L"],["Perejil y eneldo","perejil eneldo","v","Revise hoja por hoja, incluso las pequeñas, y limpie bien. Una mirada rápida no alcanza.","https://ravazriel.co.il/shela-21082.html","L"],["Apio","apios","v","Abra la rama central y busque en el interior, porque pueden esconderse insectos en el fondo que no salen al enjuagar.","https://ravazriel.co.il/t-04.07.01.html#q38896","L"],["Menta, hierbaluisa y salvia para infusión","menta hierbabuena cedron hierbaluisa salvia te infusion hojas","v","Enjuague y revise hoja por hoja. También puede filtrar la infusión con un colador fino (como la malla de un saquito).","https://ravazriel.co.il/t-04.07.01.html#q42373",""],["Té en saquito","saquito saquitos sobre bolsita te","l","El saquito y la malla fina no dejan pasar insectos, por lo que no hace falta revisar.","https://ravazriel.co.il/shela-9650.html",""],["Puerro","puerros poro","v","Separe las hojas y enjuague bien.","https://ravazriel.co.il/t-04.07.04.html#q45669",""],["Colirrábano","colinabo","l","El Rav no oyó que el colirrábano esté entre las verduras infestadas de insectos.","https://ravazriel.co.il/t-04.07.08.html#q7957",""],["Maíz (mazorca)","maiz choclo elote mazorca mazorcas","v","Corte los extremos (o la mazorca en dos). Si los granos tienen buen aspecto, sin partes opacas ni agujeros, enjuague y coma.","https://ravazriel.co.il/t-04.07.08.html#q37133",""],["Arroz","","v","Extiéndalo sobre una superficie blanca y busque insectos y gusanos. Hilos blancos que pegan los granos indican una infestación. Los puntos negros no son insectos.","https://ravazriel.co.il/t-01.08.08.html#q28954",""],["Lentejas","lenteja","v","Las lentejas exigen una revisión verdadera, y mirar el envase no alcanza. Cómo revisarlas: pregunte a un rav.","https://ravazriel.co.il/shela-43148.html",""],["Frijoles blancos y legumbres","frijol frijoles porotos poroto alubias judias habas legumbres","l","En muchas legumbres basta con ver que el envase no esté infestado. No hace falta comprar «sin insectos». Las lentejas sí se revisan de verdad.","https://ravazriel.co.il/t-04.07.04.html#q31957",""],["Harina","harinas trigo","l","Hoy en día la harina comercial se considera limpia y tamizarla no es obligatorio. Si se ven insectos, se tamiza y se puede usar.","https://ravazriel.co.il/t-04.07.10.html#q44193",""],["Sémola","semola semolina","l","Verifique que la bolsa esté intacta y que no haya hilos en su interior.","https://ravazriel.co.il/shela-38808.html",""],["Copos de avena","avena quaker","l","Verifique que el envase esté intacto y sin insectos. No hace falta tamizar.","https://ravazriel.co.il/t-05.09.03.08.html#q35791",""],["Granola","","v","Revise a simple vista la mezcla y también los granos.","https://ravazriel.co.il/t-04.07.03.html#q6288",""],["Semillas de girasol","girasol pipas semillas","v","Muy infestadas, incluso sin señales externas. Abra cada semilla y revise.","https://ravazriel.co.il/shela-871.html",""],["Castañas de cajú y semillas de calabaza","caju anacardo anacardos calabaza zapallo semilla semillas pepitas","l","No hace falta revisarlas, salvo que haya señales externas sospechosas.","https://ravazriel.co.il/shela-871.html",""],["Ajo","ajos","l","Los insectos en las cáscaras son muy raros y no hay motivo para preocuparse.","https://ravazriel.co.il/t-04.10.03.03.html#q31751",""],["Pasas de uva","pasa pasas uva uvas","l","En buenas condiciones de conservación no debería haber insectos. Puede extender un puñado sobre una superficie clara y mirar.","https://ravazriel.co.il/t-04.07.10.html#q39505",""],["Frutas secas","fruta frutas seca secas orejones albaricoque damasco ciruela ciruelas","v","Enjuague con agua caliente y mire a simple vista. Si no ve insectos, no hay nada que temer.","https://ravazriel.co.il/shela-3912.html",""],["Higos secos","higo higos secos","v","Se pueden comer, y se revisan bien a simple vista.","https://ravazriel.co.il/t-04.07.10.html#q17172",""],["Dátiles","datil medjool mejool","v","Parece que los dátiles deben revisarse.","https://ravazriel.co.il/shela-16606.html",""],["Champiñones","champinon champinones hongo hongos setas","q","Algunos hongos están muy infestados y deben revisarse. Cuáles y cómo: pregunte a un rav.","https://ravazriel.co.il/t-04.07.08.html#q38131",""],["Aceitunas","aceituna olivas","q","El Rav no conoce el nivel de infestación de las aceitunas. Si es alto, ciertamente hay que revisarlas.","https://ravazriel.co.il/shela-38722.html",""],["Hojas de parra","parra vid","q","El Rav dijo que no conoce bien la infestación de las hojas de parra.","https://ravazriel.co.il/t-04.07.04.html#q8425",""],["Espárragos","esparrago","q","El Rav dijo que no conoce suficientemente este producto.","https://ravazriel.co.il/t-04.07.08.html#q27671",""],["Pescado (gusano anisakis)","pescado pescados pez anisakis","q","El Rav no conoce este tema.","https://ravazriel.co.il/t-04.07.11.html#q30640",""]];
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0591-\u05C7'’«»"“”׳״¿?¡!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var FILLER = ['como', 'que', 'es', 'son', 'hay', 'se', 'la', 'el', 'los', 'las', 'lo', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'en', 'con', 'sin', 'o', 'y', 'antes', 'comer', 'comen', 'como', 'puede', 'puedo', 'ley', 'limpiar', 'limpia', 'limpio', 'limpieza', 'lavar', 'lava', 'lavo', 'lavado', 'revisar', 'revisa', 'revision', 'controlar', 'control', 'enjuagar', 'enjuague', 'kasherizar', 'casherizar', 'insectos', 'insecto', 'gusanos', 'gusano', 'bichos', 'bicho', 'parasitos', 'verdura', 'verduras', 'vegetal', 'vegetales', 'fruta', 'frutas', 'fresco', 'fresca', 'frescos', 'frescas', 'comun', 'comunes', 'normal', 'mercado', 'tienda', 'hoja', 'hojas', 'compre', 'comprado', 'comprada', 'shabat', 'pesaj', 'cabeza', 'blanco', 'blanca', 'rojo', 'roja', 'morado', 'morada'];
  var NEED = { 'Castañas de cajú y semillas de calabaza': ['caju', 'anacardo', 'anacardos', 'semilla', 'semillas', 'pepitas'], 'Frutas secas': ['seca', 'secas', 'orejones', 'ciruela', 'ciruelas'] };
  var FROZEN = ['congelado', 'congelada', 'congelados', 'congeladas'];
  var SUPER = ['jaslat', 'hassalat', 'controlada', 'controlado', 'controladas', 'controlados', 'katif', 'gush', 'mehadrin', 'supervision', 'limpio', 'limpia', 'limpios', 'limpias'];
  function forms(w) {
    var f = [w];
    if (w.length > 3 && ''.indexOf(w.charAt(0)) >= 0) f.push(w.slice(1));
    if (w.length > 4 && w.charAt(0) === 'מ' && w.charAt(1) === 'ה') f.push(w.slice(2));
    return f;
  }
  function inList(w, list) { return forms(w).some(function (x) { return list.indexOf(x) >= 0; }); }
  function keysOf(it) { return norm(it[0] + ' ' + it[1]).split(' '); }
  function match(ws, it) {
    var keys = keysOf(it), need = NEED[it[0]];
    if (need && !ws.some(function (w) { return inList(w, need); })) return false;
    return ws.every(function (w) { return inList(w, keys); });
  }
  function score(q, ws, it) {
    var name = norm(it[0]), first = name.split(' ')[0], s = 0;
    if (name === norm(q)) s += 100;
    ws.forEach(function (w) { if (inList(w, name.split(' '))) s += 10; if (inList(w, [first])) s += 5; });
    return s - name.split(' ').length;
  }
  function find(q) {
    var all = norm(q).split(' ').filter(function (w) { return w.length > 1 && ['el','la','los','las','lo','un','una','unos','unas','de','del','al','en','por','para','mi','mis','su','sus','con','es','son','que','como','hay','se','yo','no','este','esta','me','le','a'].indexOf(w) < 0; });
    var frozen = all.some(function (w) { return inList(w, FROZEN); });
    var sup = all.some(function (w) { return inList(w, SUPER); });
    var ws = all.filter(function (w) {
      return !inList(w, FILLER) && !inList(w, FROZEN) && !inList(w, SUPER) && w !== 'sin';
    });
    var supItem = ITEMS.filter(function (it) { return it[5] === '' && it[0].indexOf('controladas') >= 0; })[0];
    if (sup && !frozen) {
      var ok = !ws.length || ITEMS.some(function (it) { return it[5] === 'L' && match(ws, it); });
      return ok ? [supItem] : [];
    }
    if (!ws.length) return [];
    var out = ITEMS.filter(function (it) { return it !== supItem && (it[5] === 'F') === frozen && match(ws, it); });
    out.sort(function (a, b) { return score(q, ws, b) - score(q, ws, a); });
    return out.slice(0, 3);
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-tolaim]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-to="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function card(it) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'tv-name', it[0]));
    c.appendChild(el('p', 'g49-out tv-' + it[2], CODES[it[2]]));
    c.appendChild(el('p', 'g49-note', it[3]));
    var p = el('p', 'g49-note');
    p.appendChild(el('strong', '', 'Según el Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'Su respuesta sobre esto (en hebreo)', 'gold'));
    c.appendChild(p);
    return c;
  }
  function ask(q) {
    var c = el('div', 'tv-item');
    c.appendChild(el('p', 'g49-out tv-q', 'Pregunte a un rav'));
    c.appendChild(el('p', 'g49-note', 'No encontramos una respuesta clara del Rav sobre «' + q + '». Pruebe un nombre más corto (por ejemplo: lechuga, fresas, harina) o pregunte a un rav.'));
    var p = el('p', 'g49-note');
    p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hola Rav, ¿cómo se revisan los insectos en ' + q + '?'), 'Pregunte al Rav por WhatsApp', 'g49-b g49-main'));
    c.appendChild(p);
    return c;
  }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) res.appendChild(ask(input.value.trim()));
    list.forEach(function (it) { res.appendChild(card(it)); });
    if (list[0]) text = list[0][0] + ': ' + CODES[list[0][2]] + '. ' + list[0][3] + '\n(según el Rav Shaul Azriel) https://hakelim.com/kodesh/tolaim/es/';
    $('btns').hidden = !list[0];
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-to-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-to-pick'); draw(); });
  });
  $('copy').addEventListener('click', function () {
    root.navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copiado'; }, function () { msg.textContent = 'No se pudo copiar. Seleccione el texto y cópielo a mano.'; });
  });
  $('share').addEventListener('click', function () {
    if (root.navigator.share) root.navigator.share({ text: text }).catch(function () {});
    else root.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  draw();
})(typeof window !== 'undefined' ? window : {});
