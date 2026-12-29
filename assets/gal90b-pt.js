(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-gal90-' + n + ']'); };
  var on = function (n, ev, f) { var e = $(n); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('status'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { status('Não foi possível copiar. Selecione o texto e copie manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copiado.'); }, fail);
  };
  on('print', 'click', function () { window.print(); });

  if (root.getAttribute('data-gal90') === 'pan') {
    var BASE = 30 * 11 * 7, lines = [];
    var ITEMS = [[3, 'egg'], [1, 'xícara', 'xícaras', 'açúcar'], [2, 'xícara', 'xícaras', 'Farinha'], [0.5, 'xícara', 'xícaras', 'óleo'], [0.75, 'xícara', 'xícaras', 'Suco de laranja'],
      [2, 'colher de chá', 'colheres de chá', 'Fermento em pó'], [1, 'colher de chá', 'colheres de chá', 'Extrato de baunilha'], [0.25, 'colher de chá', 'colheres de chá', 'sal']];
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
        if (x[1] === 'egg') { var e = Math.max(1, Math.round(v)); return e === 1 ? '1 ovo' : e + ' ovos'; }
        return quarter(v) + ' ' + (Math.round(v * 4) / 4 > 1 ? x[2] : x[1]) + ' ' + x[3];
      });
      lines.forEach(function (t) {
        var li = document.createElement('li'), lab = document.createElement('label'), b = document.createElement('input'), s = document.createElement('span');
        b.type = 'checkbox';
        s.textContent = ' ' + t;
        lab.appendChild(b); lab.appendChild(s); li.appendChild(lab); list.appendChild(li);
      });
      var vol = Math.round(l * w * h * 0.9 / 100) / 10;
      $('info').textContent = 'Volume estimado da panela: ' + vol + ' litros. As quantidades são ' + (Math.round(k * 100) / 100) + ' vezes a receita básica.';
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
      warm: ['Mazal tov pelo nascimento de {bat}!\nQue alegria grande entrou na sua casa. Que ela cresça com saúde e felicidade, para a Torá, a chupá e as boas ações, e que vocês recebam muito nachat dela.',
        'Ficamos muito felizes com a notícia do nascimento de {bat}. Que vocês possam criá-la com amor e paciência, que a casa se encha das risadas dela, e que a mãe tenha uma recuperação tranquila.'],
      short: ['Mazal tov pelo nascimento de {bat}! Desejamos saúde, alegria e muito nachat.', 'Bem-vinda, pequena! Mazal tov pelo nascimento de {bat}, e que ela cresça para ser motivo de orgulho e honra.'],
      verse: ['Mazal tov pelo nascimento de {bat}!\n"Nossa irmã, que você se torne milhares de miríades" (Gênesis 24:60). Que ela seja fonte de bênção para a família e para todo o Israel.',
        'Mazal tov pelo nascimento de {bat}!\n"Ela abre a boca com sabedoria, e a instrução da bondade está em sua língua" (Provérbios 31:26). Que ela cresça em sabedoria e bondade.'],
      fun: ['Mazal tov! {bat} chegou, e a casa ganhou uma nova chefe. Desejamos noites tranquilas, café quente que dê para terminar e muitas risadas.',
        'Bem-vindos ao clube dos felizes exaustos! Mazal tov pelo nascimento de {bat}. Que ela durma muito e sorria ainda mais.'],
      formal: ['Calorosos votos pelo nascimento de {bat}. Desejamos boa saúde para a mãe e para a bebê, e alegria e nachat para toda a família.',
        'Ficamos muito contentes com a notícia do nascimento de {bat}. Aceitem nossos melhores votos de saúde, sucesso e muito nachat.']
    },
    grand: {
      warm: ['Mazal tov pelo nascimento da sua neta{name}!\nQue você possa vê-la crescer com saúde e felicidade, para a Torá, a chupá e as boas ações, e que receba muito nachat dela e de toda a família.',
        'Que alegria, uma nova neta{name}! Desejamos anos longos e saudáveis de abraços, histórias e nachat.'],
      short: ['Mazal tov pela sua nova neta{name}! Saúde e nachat.', 'Mazal tov pelo nascimento da sua neta{name}, e que você receba muito nachat dela.'],
      verse: ['Mazal tov pelo nascimento da sua neta{name}!\n"Muitas filhas agiram com valor, mas você as supera a todas" (Provérbios 31:29). Que você tenha muito nachat com ela.',
        'Mazal tov pelo nascimento da sua neta{name}!\n"Nossas filhas são como colunas de esquina, lavradas para adornar um palácio" (Salmos 144:12). Que ela seja o orgulho da família.'],
      fun: ['Mazal tov pela sua promoção! Uma nova neta{name} chegou, e a partir de agora os mimos são ilimitados.',
        'Vovô e vovó, preparem-se: chegou uma nova neta{name} e muitas fotos sem fim. Mazal tov!'],
      formal: ['Calorosos votos pelo nascimento da sua neta{name}. Desejamos saúde, alegria e nachat para toda a família.',
        'Por favor, aceite nossos melhores votos pelo nascimento da sua neta{name}, e que você desfrute de muitos anos de nachat.']
    }
  };
  var v = function (n) { return $(n).value.trim(); };
  var build = function () {
    var names = v('names'), baby = v('baby'), from = v('from'), to = $('to').value;
    var body = TEXTS[to][$('style').value][alt % 2]
      .split('{bat}').join(baby ? 'bebê ' + baby : 'sua filha')
      .split('{name}').join(baby ? ' ' + baby : '');
    var out = (names ? names + (to === 'grand' || / ו|,/.test(names) ? ' queridos,' : ',') + '\n' : '') + body + (from ? '\nCom carinho, ' + from : '');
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
