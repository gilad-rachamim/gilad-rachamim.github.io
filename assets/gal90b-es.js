(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-gal90-' + n + ']'); };
  var on = function (n, ev, f) { var e = $(n); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('status'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { status('No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copiado.'); }, fail);
  };
  on('print', 'click', function () { window.print(); });

  if (root.getAttribute('data-gal90') === 'pan') {
    var BASE = 30 * 11 * 7, lines = [];
    var ITEMS = [[3, 'egg'], [1, 'taza', 'tazas', 'azúcar'], [2, 'taza', 'tazas', 'Harina'], [0.5, 'taza', 'tazas', 'aceite'], [0.75, 'taza', 'tazas', 'Jugo de naranja'],
      [2, 'cucharadita', 'cucharaditas', 'Polvo para hornear'], [1, 'cucharadita', 'cucharaditas', 'Extracto de vainilla'], [0.25, 'cucharadita', 'cucharaditas', 'sal']];
    var FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    var quarter = function (v) {
      var q = Math.max(1, Math.round(v * 4)) / 4, w = Math.floor(q);
      return (w ? String(w) : '') + (FRAC[q - w] || '');
    };
    var val = function (n, d) { var v = +$(n).value; return v > 0 ? Math.min(v, 100) : d; };
    var draw = function () {
      var l = val('len', 30), w = val('wid', 11), h = val('hei', 7), c = val('count', 1);
      var k = l * w * h / BASE * c;
      var list = $('items');
      list.textContent = '';
      lines = ITEMS.map(function (x) {
        var v = x[0] * k;
        if (x[1] === 'egg') { var e = Math.max(1, Math.round(v)); return e === 1 ? '1 huevo' : e + ' huevos'; }
        return quarter(v) + ' ' + (Math.round(v * 4) / 4 > 1 ? x[2] : x[1]) + ' ' + x[3];
      });
      lines.forEach(function (t) {
        var li = document.createElement('li'), lab = document.createElement('label'), b = document.createElement('input'), s = document.createElement('span');
        b.type = 'checkbox';
        s.textContent = ' ' + t;
        lab.appendChild(b); lab.appendChild(s); li.appendChild(lab); list.appendChild(li);
      });
      var vol = Math.round(l * w * h * 0.9 / 100) / 10;
      $('info').textContent = 'Volumen estimado del molde: ' + vol + ' litros. Las cantidades son ' + (Math.round(k * 100) / 100) + ' veces la receta básica.';
      status('');
    };
    on('preset', 'change', function () {
      var p = $('preset').value.split(',');
      if (p.length === 3) { $('len').value = p[0]; $('wid').value = p[1]; $('hei').value = p[2]; draw(); }
    });
    ['len', 'wid', 'hei'].forEach(function (n) { on(n, 'input', function () { $('preset').value = ''; draw(); }); });
    on('count', 'input', draw);
    on('copy', 'click', function () { copy(lines.join('\n')); });
    draw();
    return;
  }

  var alt = 0;
  var TEXTS = {
    parents: {
      warm: ['¡Mazal tov por el nacimiento de {bat}!\nQué gran alegría ha entrado en tu casa. Que crezca con salud y felicidad, para la Torá, la jupá y las buenas obras, y que recibas mucho najat de ella.',
        'Nos emocionó mucho saber del nacimiento de {bat}. Que tengan la bendición de criarla con amor y paciencia, que su hogar se llene de sus risas y que la nueva madre se recupere sin dificultades.'],
      short: ['¡Mazal tov por el nacimiento de {bat}! Les deseamos salud, alegría y mucho najat.', '¡Bienvenida, pequeña! Mazal tov por el nacimiento de {bat}, y que crezca para ser orgullo y honra de la familia.'],
      verse: ['¡Mazal tov por el nacimiento de {bat}!\n"Hermana nuestra, que te conviertas en miles de miríadas" (Génesis 24:60). Que sea fuente de bendición para su familia y para todo Israel.',
        '¡Mazal tov por el nacimiento de {bat}!\n"Abre su boca con sabiduría, y la enseñanza de bondad está en su lengua" (Proverbios 31:26). Que crezca en sabiduría y bondad.'],
      fun: ['¡Mazal tov! {bat} llegó, y la casa tiene una nueva jefa. Les deseamos noches tranquilas, café caliente que alcancen a terminar y muchas risas.',
        '¡Bienvenidos al club de los felizmente agotados! Mazal tov por el nacimiento de {bat}. Que duerma mucho y sonría aún más.'],
      formal: ['Cálidos saludos por el nacimiento de {bat}. Deseamos salud para la madre y la bebé, y alegría y najat para toda la familia.',
        'Nos alegró mucho recibir la noticia del nacimiento de {bat}. Reciban nuestros mejores deseos de salud, éxito y mucho najat.']
    },
    grand: {
      warm: ['¡Mazal tov por el nacimiento de su nieta{name}!\nQue vea crecer a su nieta con salud y felicidad, para la Torá, la jupá y las buenas obras, y que reciba mucho najat de ella y de toda la familia.',
        '¡Qué alegría, una nueva nieta{name}! Les deseamos muchos años de salud, abrazos, historias y najat.'],
      short: ['¡Mazal tov por su nueva nieta{name}! Salud y najat.', '¡Mazal tov por el nacimiento de su nieta{name}, y que reciba mucho najat de ella.'],
      verse: ['¡Mazal tov por el nacimiento de su nieta{name}!\n"Muchas hijas han hecho el bien, pero tú las superas a todas" (Proverbios 31:29). Que reciba mucho najat de ella.',
        '¡Mazal tov por el nacimiento de su nieta{name}!\n"Nuestras hijas son como columnas esculpidas para adornar un palacio" (Salmos 144:12). Que sea el orgullo de la familia.'],
      fun: ['¡Mazal tov por su ascenso! Ya llegó una nueva nieta{name} y, de ahora en adelante, se permite consentirla sin límite.',
        'Abuelos, ¡a prepararse! Llegó una nueva nieta{name} y vendrán fotos sin fin. ¡Mazal tov!'],
      formal: ['Un cálido saludo por el nacimiento de tu nieta{name}. Que tú y toda la familia tengan salud, alegría y najat.',
        'Te enviamos nuestros mejores deseos por el nacimiento de tu nieta{name}, y que disfrutes muchos años de najat.']
    }
  };
  var v = function (n) { return $(n).value.trim(); };
  var build = function () {
    var names = v('names'), baby = v('baby'), from = v('from'), to = $('to').value;
    var body = TEXTS[to][$('style').value][alt % 2]
      .split('{bat}').join(baby ? 'bebé ' + baby : 'tu hija')
      .split('{name}').join(baby ? ' ' + baby : '');
    var out = (names ? names + (to === 'grand' || / ו|,/.test(names) ? ' queridos míos,' : ',') + '\n' : '') + body + (from ? '\nCon cariño, ' + from : '');
    $('out').textContent = out;
    status('');
    return out;
  };
  ['names', 'baby', 'from'].forEach(function (n) { on(n, 'input', build); });
  ['to', 'style'].forEach(function (n) { on(n, 'change', build); });
  on('next', 'click', function () { alt++; build(); });
  on('copy', 'click', function () { copy($('out').textContent); });
  on('share', 'click', function () { window.open('https://wa.me/?text=' + encodeURIComponent($('out').textContent), '_blank', 'noopener'); });
})();
