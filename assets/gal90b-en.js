(function () {
  var root = document.querySelector('[data-gal90]');
  if (!root) return;
  var $ = function (n) { return root.querySelector('[data-gal90-' + n + ']'); };
  var on = function (n, ev, f) { var e = $(n); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('status'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { status('We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copied.'); }, fail);
  };
  on('print', 'click', function () { window.print(); });

  if (root.getAttribute('data-gal90') === 'pan') {
    var BASE = 30 * 11 * 7, lines = [];
    var ITEMS = [[3, 'egg'], [1, 'cup', 'cups', 'sugar'], [2, 'cup', 'cups', 'Flour'], [0.5, 'cup', 'cups', 'oil'], [0.75, 'cup', 'cups', 'Orange juice'],
      [2, 'teaspoon', 'teaspoons', 'Baking powder'], [1, 'teaspoon', 'teaspoons', 'Vanilla extract'], [0.25, 'teaspoon', 'teaspoons', 'salt']];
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
        if (x[1] === 'egg') { var e = Math.max(1, Math.round(v)); return e === 1 ? '1 egg' : e + ' eggs'; }
        return quarter(v) + ' ' + (Math.round(v * 4) / 4 > 1 ? x[2] : x[1]) + ' ' + x[3];
      });
      lines.forEach(function (t) {
        var li = document.createElement('li'), lab = document.createElement('label'), b = document.createElement('input'), s = document.createElement('span');
        b.type = 'checkbox';
        s.textContent = ' ' + t;
        lab.appendChild(b); lab.appendChild(s); li.appendChild(lab); list.appendChild(li);
      });
      var vol = Math.round(l * w * h * 0.9 / 100) / 10;
      $('info').textContent = 'Estimated pan volume: ' + vol + ' liters. The quantities are ' + (Math.round(k * 100) / 100) + ' times the basic recipe.';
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
      warm: ['Mazal tov on the birth of {bat}!\nWhat great joy has entered your home. May she grow up in health and happiness, to Torah, the chuppah and good deeds, and may you have much nachat from her.',
        'We were so excited to hear about the birth of {bat}. May you be blessed to raise her with love and patience, may your home fill with her laughter, and may the new mother have an easy recovery.'],
      short: ['Mazal tov on the birth of {bat}! Wishing you health, joy and much nachat.', 'Welcome, little one! Mazal tov on the birth of {bat}, and may she grow up to be a source of pride and honor.'],
      verse: ['Mazal tov on the birth of {bat}!\n"Our sister, may you become thousands of myriads" (Genesis 24:60). May she be a source of blessing to her family and to all of Israel.',
        'Mazal tov on the birth of {bat}!\n"She opens her mouth with wisdom, and the teaching of kindness is on her tongue" (Proverbs 31:26). May she grow in wisdom and kindness.'],
      fun: ['Mazal tov! {bat} has arrived, and the house has a new boss. Wishing you restful nights, hot coffee you actually get to finish, and lots of laughs.',
        'Welcome to the club of the happily exhausted! Mazal tov on the birth of {bat}. May she sleep a lot and smile even more.'],
      formal: ['Warm wishes on the birth of {bat}. Wishing good health to mother and baby, and joy and nachat to the whole family.',
        'We were delighted to receive the news of the birth of {bat}. Please accept our very best wishes for health, success and much nachat.']
    },
    grand: {
      warm: ['Mazal tov on the birth of your granddaughter{name}!\nMay you be blessed to see her grow up in health and happiness, to Torah, the chuppah and good deeds, and to have much nachat from her and the whole family.',
        'What joy, a new granddaughter{name}! Wishing you long, healthy years of hugs, stories and nachat.'],
      short: ['Mazal tov on your new granddaughter{name}! Health and nachat.', 'Mazal tov on the birth of your granddaughter{name}, and may you have much nachat from her.'],
      verse: ['Mazal tov on the birth of your granddaughter{name}!\n"Many daughters have done worthily, but you surpass them all" (Proverbs 31:29). May you have much nachat from her.',
        'Mazal tov on the birth of your granddaughter{name}!\n"Our daughters are like cornerstones, carved to adorn a palace" (Psalms 144:12). May she be the pride of the family.'],
      fun: ['Mazal tov on your promotion! A new granddaughter{name} has joined, and from now on unlimited spoiling is allowed.',
        'Grandpa and Grandma, get ready: a new granddaughter{name} and endless photos. Mazal tov!'],
      formal: ['Warm wishes on the birth of your granddaughter{name}. Wishing health, joy and nachat to the whole family.',
        'Please accept our very best wishes on the birth of your granddaughter{name}, and may you enjoy years of nachat.']
    }
  };
  var v = function (n) { return $(n).value.trim(); };
  var build = function () {
    var names = v('names'), baby = v('baby'), from = v('from'), to = $('to').value;
    var body = TEXTS[to][$('style').value][alt % 2]
      .split('{bat}').join(baby ? 'baby ' + baby : 'your daughter')
      .split('{name}').join(baby ? ' ' + baby : '');
    var out = (names ? names + (to === 'grand' || / ו|,/.test(names) ? ' dear ones,' : ',') + '\n' : '') + body + (from ? '\nWith love, ' + from : '');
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
