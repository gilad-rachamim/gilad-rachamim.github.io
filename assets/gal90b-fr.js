(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-gal90-' + n + ']'); };
  var on = function (n, ev, f) { var e = $(n); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('status'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { status('Nous n\'avons pas pu le copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copié.'); }, fail);
  };
  on('print', 'click', function () { window.print(); });

  if (root.getAttribute('data-gal90') === 'pan') {
    var BASE = 30 * 11 * 7, lines = [];
    var ITEMS = [[3, 'egg'], [1, 'tasse', 'tasses', 'sucre'], [2, 'tasse', 'tasses', 'Farine'], [0.5, 'tasse', 'tasses', 'huile'], [0.75, 'tasse', 'tasses', 'Jus d\'orange'],
      [2, 'cuillère à café', 'cuillères à café', 'Levure chimique'], [1, 'cuillère à café', 'cuillères à café', 'Extrait de vanille'], [0.25, 'cuillère à café', 'cuillères à café', 'sel']];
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
        if (x[1] === 'egg') { var e = Math.max(1, Math.round(v)); return e === 1 ? '1 œuf' : e + ' œufs'; }
        return quarter(v) + ' ' + (Math.round(v * 4) / 4 > 1 ? x[2] : x[1]) + ' ' + x[3];
      });
      lines.forEach(function (t) {
        var li = document.createElement('li'), lab = document.createElement('label'), b = document.createElement('input'), s = document.createElement('span');
        b.type = 'checkbox';
        s.textContent = ' ' + t;
        lab.appendChild(b); lab.appendChild(s); li.appendChild(lab); list.appendChild(li);
      });
      var vol = Math.round(l * w * h * 0.9 / 100) / 10;
      $('info').textContent = 'Volume estimé de la casserole : ' + vol + ' litres. Les quantités sont ' + (Math.round(k * 100) / 100) + ' fois la recette de base.';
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
      warm: ['Mazal tov pour la naissance de {bat} !\nQuelle grande joie est entrée dans votre foyer. Puisse-t-elle grandir en bonne santé et dans le bonheur, pour la Torah, la houppa et les bonnes actions, et puissiez-vous avoir beaucoup de nachat grâce à elle.',
        'Nous avons été ravis d\'apprendre la naissance de {bat}. Puissiez-vous avoir la bénédiction de l\'élever avec amour et patience, que votre maison se remplisse de ses rires, et que la jeune maman se rétablisse facilement.'],
      short: ['Mazal tov pour la naissance de {bat} ! Nous vous souhaitons santé, joie et beaucoup de nachat.', 'Bienvenue, petite ! Mazal tov pour la naissance de {bat}, puisse-t-elle grandir et être une source de fierté et d\'honneur.'],
      verse: ['Mazal tov pour la naissance de {bat} !\n« Notre sœur, puisses-tu devenir des milliers de myriades » (Genèse 24:60). Puisse-t-elle être une source de bénédiction pour sa famille et pour tout Israël.',
        'Mazal tov pour la naissance de {bat} !\n« Elle ouvre la bouche avec sagesse, et la loi de bonté est sur sa langue » (Proverbes 31:26). Puisse-t-elle grandir en sagesse et en bonté.'],
      fun: ['Mazal tov ! {bat} est arrivée, et la maison a une nouvelle patronne. Nous vous souhaitons des nuits paisibles, un café chaud que vous pourrez enfin finir et beaucoup de rires.',
        'Bienvenue dans le club des épuisés heureux ! Mazal tov pour la naissance de {bat}. Puisse-t-elle beaucoup dormir et sourire encore plus.'],
      formal: ['Toutes nos chaleureuses pensées pour la naissance de {bat}. Nous souhaitons bonne santé à la maman et au bébé, et joie et nachat à toute la famille.',
        'Nous avons été ravis d\'apprendre la naissance de {bat}. Veuillez accepter nos meilleurs vœux de santé, de réussite et de beaucoup de nachat.']
    },
    grand: {
      warm: ['Mazal tov pour la naissance de votre petite-fille{name} !\nPuissiez-vous avoir la bénédiction de la voir grandir en bonne santé et dans le bonheur, pour la Torah, la houppa et les bonnes actions, et avoir beaucoup de nachat grâce à elle et à toute la famille.',
        'Quelle joie, une nouvelle petite-fille{name} ! Nous vous souhaitons de longues années en bonne santé, pleines de câlins, d\'histoires et de nachat.'],
      short: ['Mazal tov pour votre nouvelle petite-fille{name} ! Santé et nachat.', 'Mazal tov pour la naissance de votre petite-fille{name}, et puissiez-vous avoir beaucoup de nachat grâce à elle.'],
      verse: ['Mazal tov pour la naissance de votre petite-fille{name} !\n« Beaucoup de filles ont accompli des exploits, mais toi, tu les surpasses toutes » (Proverbes 31:29). Puissiez-vous avoir beaucoup de nachat grâce à elle.',
        'Mazal tov pour la naissance de votre petite-fille{name} !\n« Nos filles sont comme des colonnes taillées, sculptées pour orner un palais » (Psaumes 144:12). Puisse-t-elle être la fierté de la famille.'],
      fun: ['Mazal tov pour votre promotion ! Une nouvelle petite-fille{name} est arrivée, et désormais, les gâteries sans limite sont autorisées.',
        'Papy et mamie, préparez-vous : une nouvelle petite-fille{name} et des photos à l\'infini. Mazal tov !'],
      formal: ['Toutes nos chaleureuses pensées pour la naissance de votre petite-fille{name}. Nous vous souhaitons santé, joie et nachat pour toute la famille.',
        'Veuillez accepter nos meilleurs vœux à l\'occasion de la naissance de votre petite-fille{name}, et puissiez-vous profiter de nombreuses années de nachat.']
    }
  };
  var v = function (n) { return $(n).value.trim(); };
  var build = function () {
    var names = v('names'), baby = v('baby'), from = v('from'), to = $('to').value;
    var body = TEXTS[to][$('style').value][alt % 2]
      .split('{bat}').join(baby ? 'bébé ' + baby : 'votre fille')
      .split('{name}').join(baby ? ' ' + baby : '');
    var out = (names ? names + (to === 'grand' || / ו|,/.test(names) ? ' chers amis,' : ',') + '\n' : '') + body + (from ? '\nAvec tout notre amour, ' + from : '');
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
