/* איך מכשירים: כותבים שם של מכשיר. נוצר ע"י tools/gen_hechsher.py - לא לערוך ביד. */
(function (root) {
  'use strict';
  var CODES = {"clean": "Basta una buena limpieza", "heat": "Es posible: se limpia y se calienta fuerte", "boil": "Es posible: se limpia y se hierve agua", "hag": "Necesita hagalá", "flame": "Libún a la llama", "no": "No se puede kasherizar", "dep": "Depende. Lea el detalle"};
  var ITEMS = [["Horno no kasher o de segunda mano","horno taref usado coccion","heat","Limpie con cuidado, incluidas las bandejas, y luego hágalo funcionar a temperatura alta alrededor de una hora con las bandejas.","https://ravazriel.co.il/t-04.04.03.html#q27176"],["Horno entre carne y lácteos","horno carne carnico lacteo lacteos bsari jalavi leche","heat","No hace falta esperar 24 horas. Limpie el interior, cambie las bandejas y hágalo funcionar vacío aproximadamente media hora.","https://ravazriel.co.il/shela-39808.html"],["Horno pirolítico","horno pirolitico autolimpiante autolimpieza","heat","La autolimpieza es una buena kasherización. Después de una buena limpieza, el programa corto también puede bastar.","https://ravazriel.co.il/shela-45378.html"],["Bandejas y rejilla de horno","bandeja bandejas rejilla horno coccion charola charolas asadera taref","heat","Limpie con cuidado y póngalas en el horno limpio a temperatura alta. No hace falta libún.","https://ravazriel.co.il/t-04.02.01.01.html#q44935"],["Bandeja esmaltada","esmalte esmaltada esmaltado bandeja asadera revestida","dep","Un utensilio de metal esmaltado se puede kasherizar. De barro esmaltado: no.","https://ravazriel.co.il/t-04.05.03.html#q43699"],["Microondas","micro ondas microondas taref carne lacteo bsari jalavi","clean","Limpie con cuidado el interior y el plato, y con eso basta. También se puede hervir allí un vaso de agua con un poco de jabón.","https://ravazriel.co.il/t-04.02.01.06.html#q44552"],["Microondas con grill","micro ondas microondas grill gratinador","heat","Limpie con cuidado y hágalo funcionar vacío en modo grill.","https://ravazriel.co.il/t-04.02.01.07.html#q43647"],["Plato de microondas","plato micro ondas microondas giratorio vidrio","clean","El plato es de vidrio: basta con enjuagarlo.","https://ravazriel.co.il/t-04.02.01.05.html#q43815"],["Tostador y horno eléctrico pequeño","tostador tostadora pan horno electrico hornito","dep","Solo si se puede limpiar por completo, incluidos todos los orificios, y luego se hace funcionar vacío. En general es imposible. Para Pésaj: el tostador no se kasheriza; se limpia y se guarda.","https://ravazriel.co.il/shela-43558.html"],["Cocina de gas y soportes","cocina estufa gas hornallas hornillas soporte soportes quemador quemadores","clean","Basta una buena limpieza. Quien quiera ser estricto verterá agua caliente sobre los soportes. Sin libún.","https://ravazriel.co.il/shela-43758.html"],["Cocina de inducción y eléctrica","cocina estufa placa placas induccion electrica electrico vitroceramica","clean","Limpie con cuidado con agua y jabón; con eso basta.","https://ravazriel.co.il/t-05.09.02.03.html#q43687"],["Fregadero","lavaplatos pileta bacha lavadero inoxidable loza","clean","Basta una buena limpieza. Quien quiera ser estricto verterá agua hirviendo sobre el fondo.","https://ravazriel.co.il/shela-43621.html"],["Mesada de cocina","mesada encimera barra granito marmol superficie cocina","clean","Límpiela. Si puede verter agua hirviendo, muy bien; si no, no es un impedimento. No hace falta esperar 24 horas.","https://ravazriel.co.il/t-05.09.02.06.html#q44471"],["Mesa","mesa madera comida","clean","Limpie con cuidado. Si puede verter agua hirviendo, muy bien.","https://ravazriel.co.il/t-05.09.02.03.html#q43826"],["Refrigerador y congelador","refrigerador nevera heladera frigorifico congelador freezer","clean","Una limpieza a fondo, para que no quede jametz, ni siquiera pegado. Eso es todo.","https://ravazriel.co.il/t-04.10.01.01.html#q40160"],["Lavavajillas","lavavajillas lavaplatos","heat","Limpie con cuidado, incluido el filtro, y hágalo funcionar vacío a la temperatura más alta. El lavavajillas no reemplaza la hagalá de los utensilios.","https://ravazriel.co.il/t-05.09.02.09.html#q43909"],["Plata de Shabat","plata placa calentadora chapa shabat sabado","clean","Limpie con cuidado y cubra con papel de aluminio.","https://ravazriel.co.il/shela-43748.html"],["Termo eléctrico de Shabat (meijam)","termo mijam meijam samovar dispensador shabat","clean","Basta con limpiarlo. Si se apoya pan o jametz directamente sobre él, pregunte a su rav: la tapa se rige por otra regla.","https://ravazriel.co.il/t-05.09.02.03.html#q43814"],["Hervidor eléctrico","hervidor pava tetera jarra agua electrico electrica","boil","Limpie el exterior, llénelo de agua un poco por encima de la línea habitual y hágala hervir.","https://ravazriel.co.il/shela-9728.html"],["Cafetera de cápsulas","maquina cafe cafetera capsulas capsula expreso espresso nespresso","clean","Límpiela y hágala funcionar sin cápsula.","https://ravazriel.co.il/t-04.04.09.html#q44066"],["Cafetera con molinillo","maquina cafe cafetera molinillo granos molino","clean","Si solo se usó café negro y leche común, basta una buena limpieza.","https://ravazriel.co.il/t-04.04.09.html#q43911"],["Licuadora y procesadora de alimentos","licuadora procesadora batidora mano minipimer ninja cuchillas cuchillos","dep","Las cuchillas exigen hagalá; para las demás piezas basta la limpieza. Después de bebidas lácteas frías, para un batido parve, basta con limpiar.","https://ravazriel.co.il/shela-43836.html"],["Batidora y bol de amasado","batidora amasadora bol tazon masa leudado","dep","El aparato: buena limpieza, incluidas las ranuras. Un bol donde se deja leudar la masa: hagalá.","https://ravazriel.co.il/t-04.04.09.html#q36410"],["Grill Ninja","grill parrilla ninja","heat","Limpie con cuidado y hágalo funcionar a temperatura alta.","https://ravazriel.co.il/t-04.04.09.html#q32579"],["Parrilla a gas","parrilla asador barbacoa gas grill","heat","Limpie con cuidado la rejilla y la tapa y hágala funcionar con la tapa cerrada a temperatura alta.","https://ravazriel.co.il/t-05.09.02.08.html#q46449"],["Rejilla de parrilla a carbón","rejilla parrilla asador barbacoa carbon asado","flame","Quite la suciedad gruesa y ponga la rejilla entre las llamas hasta que esté realmente al rojo.","https://ravazriel.co.il/shela-41750.html"],["Olla (hagalá)","olla ollas cacerola marmita hagala metal acero inoxidable aluminio","hag","Sumérjala en una olla con agua hirviendo a borbotones sobre el fuego. Llenar la olla con agua hirviendo no sirve.","https://ravazriel.co.il/shela-12195.html"],["Olla a presión","olla presion expres","hag","La misma regla que cualquier olla común: hagalá.","https://ravazriel.co.il/t-04.04.10.html#q40165"],["Cubiertos","cubiertos cubierto tenedor cuchara cucharon cuchillo","hag","Hagalá. Incluso los cubiertos que son en parte de plástico.","https://ravazriel.co.il/t-04.04.12.html#q43822"],["Sartén de teflón","sarten teflon antiadherente revestimiento","hag","Hagalá. No hace falta libún.","https://ravazriel.co.il/shela-44060.html"],["Sartén de hierro fundido","sarten hierro fundido fierro","hag","Limpie con cuidado, incluido el hollín, y luego haga hagalá en un recipiente.","https://ravazriel.co.il/t-04.04.01.html#q35551"],["Utensilios de vidrio","vidrio cristal vaso vasos plato platos bol corelle","clean","No hace falta kasherizar; basta con limpiar. Los platos con decoraciones en relieve, según el Rav, exigen hagalá.","https://ravazriel.co.il/t-04.04.11.html#q39780"],["Pyrex","pyrex fuente vidrio","clean","El Pyrex es vidrio: un buen lavado.","https://ravazriel.co.il/shela-4996.html"],["Utensilios de plástico y silicona","plastico silicona caja cajas recipiente tupper bol molde","hag","Se pueden kasherizar con hagalá, siempre que no tengan ranuras profundas. Para un recipiente grande, el irui no sirve.","https://ravazriel.co.il/t-05.09.02.11.html#q12900"],["Tabla de cortar","tabla cortar picar madera plastico","clean","Limpie con cuidado. Si tiene ranuras imposibles de limpiar, no se usa.","https://ravazriel.co.il/t-04.02.04.03.html#q43965"],["Cuchara de madera","cuchara madera espatula","hag","Hagalá. Si tiene grietas imposibles de limpiar, no se puede kasherizar.","https://ravazriel.co.il/shela-39241.html"],["Utensilio de barro","barro arcilla cocida esmaltada","no","Los Sabios decretaron que un utensilio de barro no se puede kasherizar, ni siquiera en el horno del alfarero.","https://ravazriel.co.il/t-04.05.05.html#q44897"],["Cerámica","ceramica plato taza mug","no","No se puede kasherizar. Se pueden comer en él alimentos que no estén calientes.","https://ravazriel.co.il/t-04.04.11.html#q41702"],["Porcelana y loza","porcelana loza plato vidriado","no","El mismo estatus que el barro. La loza en la que se calienta comida no se puede kasherizar.","https://ravazriel.co.il/t-04.05.03.html#q46145"]];
  function norm(s) {
    return String(s || '').replace(/[\u0591-\u05C7'"«»“”׳״¿?¡!.,()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var GENERIC = ['vidrio', 'plato', 'bandeja', 'caja', 'rejilla', 'bol', 'taza', 'maquina', 'utensilio'];
  var FILLER = ['como', 'aparatos', 'electrodomestico', 'electrodomesticos', 'kasherizar', 'casherizar', 'kasherizo', 'caserizar', 'kasheriza', 'se', 'puede', 'puedo', 'posible', 'para', 'pesaj', 'nuevo', 'nueva', 'pequeno', 'grande', 'cocina', 'yo', 'que', 'regla', 'no', 'kasher', 'casher', 'mi'];
  var HARD = ['madera', 'plastico', 'silicona', 'ceramica', 'barro', 'loza', 'porcelana', 'esmalte', 'vidrio', 'cristal'];
  var STOP = ['de', 'del', 'con', 'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'en', 'al', 'utensilios', 'es', 'hay', 'se', 'mi', 'su', 'por', 'que'];
  function fold(s) { return norm(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function words(s) {
    return fold(s).split(' ').filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; });
  }
  function hit(w, k) {
    if (w === k) return 3;
    if (w.length > 2 && 'הולמב'.indexOf(w.charAt(0)) >= 0 && w.slice(1) === k) return 3;
    return w.length > 2 && k.indexOf(w) === 0 ? 1 : 0;
  }
  function find(q) {
    var ws = words(q), out = [];
    ITEMS.forEach(function (it) {
      var keys = words(it[0] + ' ' + it[1]), score = 0, got = 0;
      var has = function (w) { return keys.some(function (k) { return hit(w, k); }); };
      ws.forEach(function (w) {
        var best = 0;
        keys.forEach(function (k) { best = Math.max(best, hit(w, k)); });
        if (best) { got++; score += best * (GENERIC.indexOf(w) < 0 ? 10 : 5); }
      });
      if (!got) return;
      /* חומר שהפריט לא עוסק בו, או מילה לא מוכרת: לא מנחשים */
      if (ws.some(function (w) { return !has(w) && (HARD.indexOf(w) >= 0 || (FILLER.indexOf(w) < 0 && GENERIC.indexOf(w) < 0)); })) return;
      if (fold(it[0]) === fold(q)) score += 100;
      if (got === ws.length) score += 15;
      if (words(it[0]).some(function (k) { return ws.some(function (w) { return hit(w, k) === 3; }); })) score += 4;
      out.push([score, it]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; });
    var top = out.length ? out[0][0] : 0;
    return out.filter(function (x) { return x[0] >= top - 10; }).slice(0, 4).map(function (x) { return x[1]; });
  }
  if (typeof module !== 'undefined') module.exports = { find: find, ITEMS: ITEMS, CODES: CODES };
  if (!root.document) return;
  var doc = root.document, box = doc.querySelector('[data-hechsher]');
  if (!box) return;
  function $(n) { return box.querySelector('[data-hk="' + n + '"]'); }
  var input = $('q'), res = $('res'), msg = $('msg'), text = '';
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }
  function link(href, t, cls) { var a = el('a', cls, t); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function draw() {
    var q = norm(input.value), list = q ? find(q) : [];
    res.textContent = ''; msg.textContent = ''; text = '';
    if (q && !list.length) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'g49-out hk-q', 'Pregunte a su rav'));
      c.appendChild(el('p', 'g49-note', 'No encontramos una respuesta clara del Rav sobre «' + q + '». Pruebe un nombre más corto o pregunte al Rav.'));
      var p = el('p', 'g49-note');
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hola Rav, ¿cómo se kasheriza ' + q + '?'), 'Pregunte al Rav por WhatsApp', 'g49-b g49-main'));
      c.appendChild(p);
      res.appendChild(c);
    }
    list.forEach(function (it) {
      var c = el('div', 'hk-item');
      c.appendChild(el('p', 'hk-name', it[0]));
      c.appendChild(el('p', 'g49-out hk-' + it[2], CODES[it[2]]));
      c.appendChild(el('p', 'g49-note', it[3]));
      var p = el('p', 'g49-note');
      p.appendChild(el('strong', '', 'Según el Rav Shaul Azriel')); p.appendChild(doc.createTextNode(' · ')); p.appendChild(link(it[4], 'Su respuesta sobre esto (en hebreo)', 'gold'));
      p.appendChild(link('https://wa.me/972525439581?text=' + encodeURIComponent('Hola Rav, una pregunta sobre la kasherización de ' + it[0] + ': '), 'Pregunte al Rav', 'gold'));
      c.appendChild(p);
      res.appendChild(c);
    });
    var first = list[0];
    if (first) text = first[0] + ': ' + CODES[first[2]] + '. ' + first[3] + '\n(según el Rav Shaul Azriel) https://hakelim.com/kodesh/hagalat-kelim/es/';
    $('btns').hidden = !first;
  }
  input.addEventListener('input', draw);
  box.querySelectorAll('[data-hk-pick]').forEach(function (b) {
    b.addEventListener('click', function () { input.value = b.getAttribute('data-hk-pick'); draw(); });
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
