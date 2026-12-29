/* גל 49, קבוצה c: מזוזה, טבילת כלים, ברקים ורעמים. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם ';
  var B = {
    mezuza: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה',
    kli: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כְּלִי',
    kelim: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים',
    barak: OPEN + 'עוֹשֶׂה מַעֲשֵׂה בְרֵאשִׁית',
    raam: OPEN + 'שֶׁכֹּחוֹ וּגְבוּרָתוֹ מָלֵא עוֹלָם'
  };
  /* [מפתח, שם, פסק, הסבר] */
  var ROOMS = [
    ['salon', 'Sala, dormitorio, cuarto de los niños', 'Obligatorio, con brajá', 'Las habitaciones de uso residencial están obligadas, incluidas aquellas donde se duerme (Shulján Aruj, Yoré Deá 286, 2, glosa).'],
    ['machsan', 'Depósito dentro de la casa', 'Obligatorio', 'El pajar y el leñero están sujetos a la obligación (ibid. 286, 2). Si es muy pequeño, consulte a un rabino.'],
    ['sherutim', 'Inodoro o cuarto de baño', 'Exento', 'No están hechos para una residencia digna (ibid. 286, 4).'],
    ['nodelet', 'Abertura sin puerta', 'Obligatorio, según algunos exento', 'Cuando hay dos jambas y un dintel. Debido a esta divergencia, consulte a un rabino si se debe recitar la brajá (ibid. 286, 15).'],
    ['nomashkof', 'Abertura sin dintel o con un solo lado', 'Exento', 'No hay obligación sin dos jambas y un dintel (ibid. 287, 1). Los arcos y las columnas requieren revisión.'],
    ['schirut', 'Departamento alquilado en Israel', 'Obligatorio de inmediato', 'El inquilino en Israel está obligado enseguida, por el poblamiento de la Tierra de Israel (ibid. 286, 22).'],
    ['mirpeset', 'Balcón, patio, escaleras, estacionamiento', 'Consulte a un rabino', 'Depende de la estructura, del techo y del uso.']
  ];
  var KELIM = [
    ['metal', 'Utensilios de metal (acero inoxidable, aluminio, plata)', 'bless', 'Los utensilios de comida de metal deben sumergirse (Shulján Aruj, Yoré Deá 120, 1).'],
    ['glass', 'Utensilios de vidrio', 'bless', 'El vidrio se menciona en el Shulján Aruj junto con el metal (120, 1).'],
    ['pirex', 'Vidrio resistente al calor', 'bless', 'Su ley es la del vidrio.'],
    ['glazed', 'Barro esmaltado, cerámica o porcelana', 'nobless', 'Muchos sumergen sin brajá a causa del esmalte. Algunos son más indulgentes y otros más estrictos.'],
    ['lead', 'Utensilio revestido de plomo por dentro', 'nobless', 'Glosa: se sumerge sin brajá, y así es la costumbre (120, 1).'],
    ['wood', 'Madera', 'none', 'Un utensilio de madera no requiere inmersión (Rambam, Maajalot Asurot 17, 6).'],
    ['stone', 'Piedra o mármol', 'none', 'Los utensilios de piedra no requieren inmersión (ibid.).'],
    ['clay', 'Barro sin esmaltar', 'none', 'Los utensilios de barro no requieren inmersión (ibid.).'],
    ['plastic', 'Plástico, silicona, melamina', 'none', 'No están entre los materiales mencionados, y la costumbre es eximirlos. Algunos sumergen sin brajá.'],
    ['disposable', 'Molde desechable de aluminio', 'ask', 'Algunos eximen para un solo uso, otros exigen la inmersión. Consulte a un rabino.'],
    ['electric', 'Aparato eléctrico con superficie de metal o vidrio', 'ask', 'La inmersión puede dañar el aparato, y los poskim proponen varias soluciones. Consulte a un rabino antes de sumergirlo.'],
    ['tripod', 'Trébede o soporte de olla sin contacto con los alimentos', 'none', 'No requiere inmersión (120, 4).'],
    ['knife', 'Cuchillo de shejitá', 'nobless', 'Hay divergencia, y es bueno sumergirlo sin brajá (120, 5, glosa).'],
    ['borrow', 'Utensilio prestado o alquilado a un no judío', 'none', 'No requiere inmersión (120, 8). Si un judío lo compró y luego lo prestó, hay que sumergirlo.'],
    ['jew', 'Utensilio fabricado por un judío para sí mismo con materiales judíos', 'none', 'La obligación recae sobre un utensilio que proviene de un no judío (120, 10).']
  ];
  var VERDICT = { bless: 'Inmersión con brajá', nobless: 'Inmersión sin brajá', none: 'No necesita inmersión', ask: 'Pregunta para un rabino' };

  function find(list, k) { return list.filter(function (x) { return x[0] === k; })[0] || list[0]; }
  function room(k) { var r = find(ROOMS, k); return { verdict: r[2], why: r[3] }; }
  /* גובה המשקוף ואורך בית המזוזה בסנטימטרים; טפח בערך 8 ס"מ */
  function height(door, len) {
    door = Number(door); len = Number(len);
    if (!(door >= 100 && door <= 600) || !(len > 0 && len <= 60)) return { ok: false, text: 'Escriba una altura de abertura entre 100 y 600 cm y un largo de estuche de hasta 60 cm.' };
    var low = Math.ceil(door * 2 / 3), high = Math.floor(door - 8), last = high - len;
    if (last < low) return { ok: false, low: low, high: high, text: 'El estuche es demasiado largo para el tercio superior de una abertura así. Elija un estuche más corto o consulte a un rabino.' };
    return { ok: true, low: low, high: high, text: 'Parte inferior del estuche: a una altura de ' + low + ' cm del suelo o un poco más. Parte superior: no más allá de ' + high + ' cm.' };
  }
  function kli(k, count) {
    var r = find(KELIM, k), n = Number(count) || 1;
    var out = { code: r[2], verdict: VERDICT[r[2]], why: r[3], blessing: r[2] === 'bless' ? (n > 1 ? B.kelim : B.kli) : '' };
    return out;
  }
  /* what: barak | raam | both ; late: עבר יותר מכדי דיבור ; again: כבר ברכתם ; cleared: השמים התבהרו מאז */
  function storm(what, late, again, cleared) {
    if (late) return { blessing: '', text: 'Pasó más tiempo que el «kedé dibur»: no recite la brajá ahora. Espere el próximo relámpago o trueno.' };
    if (again && !cleared) return { blessing: '', text: 'Usted ya recitó la brajá y las nubes no se disiparon: la primera brajá vale; no se recita de nuevo.' };
    if (what === 'raam') return { blessing: B.raam, text: 'Por el trueno se acostumbra decir «shekojó ugvurató malé olam».' };
    if (what === 'both') return { blessing: B.barak, text: 'Relámpago y trueno juntos: una sola brajá, «osé maasé bereshit», por los dos.' };
    return { blessing: B.barak, text: 'Por el relámpago se acostumbra decir «osé maasé bereshit».' };
  }
  function distance(sec) {
    sec = Number(sec);
    if (!(sec >= 0 && sec <= 120)) return 'Escriba una cantidad de segundos entre 0 y 120.';
    var km = sec * 343 / 1000;
    return 'El relámpago estaba a unos ' + km.toFixed(1) + ' km.' + (sec <= 30 ? ' Está cerca: refúgiese dentro de un edificio.' : '');
  }

  var api = { B: B, ROOMS: ROOMS, KELIM: KELIM, VERDICT: VERDICT, room: room, height: height, kli: kli, storm: storm, distance: distance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g49-' + s + ']'); }
  function copy(text, note) {
    function done() { note.textContent = 'Se copió el texto.'; }
    function fail() { note.textContent = 'Seleccione el texto y cópielo a mano.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }
  function share(text, note) {
    if (navigator.share) navigator.share({ text: text, url: location.href }).catch(function () {});
    else copy(text + '\n' + location.href, note);
  }
  function actions(el, get) {
    var note = $(el, 'msg');
    $(el, 'copy').addEventListener('click', function () { copy(get(), note); });
    $(el, 'share').addEventListener('click', function () { share(get(), note); });
  }
  function on(input, fn) { input.addEventListener('input', fn); input.addEventListener('change', fn); }

  function mezuza(el) {
    var sel = $(el, 'room'), door = $(el, 'door'), len = $(el, 'len');
    function draw() {
      var r = room(sel.value);
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'height').textContent = height(door.value, len.value).text;
    }
    [sel, door, len].forEach(function (x) { on(x, draw); });
    actions(el, function () { return B.mezuza; });
    draw();
  }
  function tvila(el) {
    var sel = $(el, 'kli'), count = $(el, 'count'), cur = '';
    function draw() {
      var r = kli(sel.value, count.value);
      cur = r.blessing;
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'bless').textContent = cur || (r.code === 'nobless' ? 'Se sumerge sin brajá.' : r.code === 'none' ? 'No se recita brajá.' : 'Primero consulte y luego recite según la respuesta recibida.');
    }
    [sel, count].forEach(function (x) { on(x, draw); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  function storms(el) {
    var what = 'barak', nusach = 'with', late = $(el, 'late'), again = $(el, 'again'), cleared = $(el, 'cleared'), cur = '';
    var btns = el.querySelectorAll('[data-g49-what]');
    function draw() {
      var r = storm(what, late.checked, again.checked, cleared.checked);
      cur = nusach === 'marokko' ? r.blessing.replace(OPEN, 'בָּרוּךְ ') : r.blessing;
      $(el, 'verdict').textContent = r.text;
      $(el, 'bless').textContent = cur || 'Por ahora no se recita brajá.';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        what = b.getAttribute('data-g49-what');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    var nb = el.querySelectorAll('[data-g49-nusach]');
    nb.forEach(function (b) {
      b.addEventListener('click', function () {
        nusach = b.getAttribute('data-g49-nusach');
        nb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    [late, again, cleared].forEach(function (x) { on(x, draw); });
    var sec = $(el, 'sec');
    on(sec, function () { $(el, 'dist').textContent = distance(sec.value); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  root.document.querySelectorAll('[data-g49="mezuza"]').forEach(mezuza);
  root.document.querySelectorAll('[data-g49="tvila"]').forEach(tvila);
  root.document.querySelectorAll('[data-g49="reamim"]').forEach(storms);
})(typeof window !== 'undefined' ? window : {});
