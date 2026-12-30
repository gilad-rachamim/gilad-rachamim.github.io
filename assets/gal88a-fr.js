/* גל 88: ברכות ט"ו בשבט, קלוריות במאכלים, טיימר לקוביה הונגרית. הכול בדפדפן. */
(function () {
  'use strict';
  var root = document.querySelector('[data-gal88]');
  if (!root) return;
  var kind = root.getAttribute('data-gal88');
  function $(s) { return root.querySelector(s); }
  function $$(s) { return [].slice.call(root.querySelectorAll(s)); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function say(t) { var s = $('[data-gal88-status]'); if (s) s.textContent = t; }
  function on(sel, fn) { var b = $(sel); if (b) b.addEventListener('click', fn); }
  function copy(t) {
    var fail = function () { say('Nous n\'avons pas pu le copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(t).then(function () { say('Copié.'); }, fail);
  }

  if (kind === 'tubishvat') {
    var out = $('[data-gal88-out]'), sel = $('[data-gal88-new]');
    var START = 'ברוך אתה ה\' אלוקינו מלך העולם, ';
    var GROUPS = [
      ['m', 'בורא מיני מזונות'], ['g', 'בורא פרי הגפן'], ['e', 'בורא פרי העץ'], ['a', 'בורא פרי האדמה'], ['s', 'שהכל נהיה בדברו']
    ];
    var plain = '';
    var draw = function () {
      var chosen = $$('input[data-k]:checked').map(function (c) { return { k: c.getAttribute('data-k'), n: c.value, seven: +c.getAttribute('data-seven') || 0, drink: c.hasAttribute('data-drink') }; });
      var keep = sel.value;
      sel.textContent = '';
      sel.appendChild(new Option('Aucun nouveau fruit', ''));
      chosen.forEach(function (x) { if (x.k === 'e' || x.k === 'a') sel.appendChild(new Option(x.n, x.n)); });
      sel.value = keep;
      if (sel.selectedIndex < 0) sel.value = '';
      var fresh = sel.value, steps = [], wine = chosen.some(function (x) { return x.k === 'g'; });
      GROUPS.forEach(function (g) {
        var list = chosen.filter(function (x) { return x.k === g[0]; });
        var exempt = [];
        if (g[0] === 's' && wine) {
          exempt = list.filter(function (x) { return x.drink; });
          list = list.filter(function (x) { return !x.drink; });
        }
        if (!list.length) { if (exempt.length) steps.push({ h: 'Boissons', p: exempt.map(function (x) { return x.n; }).join(', ') + ' : la bénédiction du Hagafen sur le vin les couvre.' }); return; }
        list.sort(function (a, b) { return (a.seven || 99) - (b.seven || 99); });
        var first = list[0].n, rest = list.slice(1).map(function (x) { return x.n; });
        var text = 'Récitez la bénédiction sur ' + first + (rest.length ? ', avec l\'intention de couvrir aussi : ' + rest.join(', ') + '.' : '.');
        if (exempt.length) text += ' ' + exempt.map(function (x) { return x.n; }).join(', ') + ' : couvert par la bénédiction du Hagafen.';
        var extra = '';
        if (fresh && list.some(function (x) { return x.n === fresh; })) {
          extra = 'Lorsque vous goûterez ' + fresh + ' pour la première fois cette année, ajoutez : ' + START + 'שהחיינו וקיימנו והגיענו לזמן הזה. Certains disent Shehecheyanu avant la bénédiction sur le fruit et d\'autres après, selon la coutume familiale.';
        }
        steps.push({ h: g[1], b: START + g[1] + '.', p: text, x: extra });
      });
      var after = [], parts = [];
      if (chosen.some(function (x) { return x.k === 'm'; })) parts.push('Al Hamichya');
      if (wine) parts.push('Al Hagefen');
      if (chosen.some(function (x) { return x.k === 'e' && x.seven; })) parts.push('Al Ha\'etz');
      if (parts.length) after.push('Bracha Me\'ein Shalosh (bénédiction à trois volets), mentionnant : ' + parts.join(', ') + '.');
      if (chosen.some(function (x) { return x.k === 'a' || (x.k === 'e' && !x.seven) || (x.k === 's' && !(wine && x.drink)); })) after.push('Borei Nefashot, pour les autres fruits et aliments.');
      if (after.length) steps.push({ h: 'Après-bénédiction', p: after.join(' ') + ' Une après-bénédiction n\'est récitée que si la quantité minimale a été mangée ou bue.' });
      out.textContent = '';
      plain = '';
      if (!steps.length) { out.appendChild(el('p', null, 'Cochez au moins un aliment.')); return; }
      steps.forEach(function (s, i) {
        var box = el('div', 'g88-step');
        box.appendChild(el('h3', null, (i + 1) + '. ' + s.h));
        if (s.b) box.appendChild(el('p', 'g88-bracha', s.b));
        box.appendChild(el('p', null, s.p));
        if (s.x) box.appendChild(el('p', null, s.x));
        out.appendChild(box);
        plain += [(i + 1) + '. ' + s.h, s.b, s.p, s.x].filter(Boolean).join('\n') + '\n\n';
      });
      say('');
    };
    root.addEventListener('change', draw);
    on('[data-gal88-copy]', function () { copy(plain.trim()); });
    on('[data-gal88-print]', function () { window.print(); });
    on('[data-gal88-clear]', function () { $$('input[data-k]').forEach(function (c) { c.checked = false; }); draw(); });
    draw();
    sel.value = 'Kaki';
    draw();
    $$('[data-gal88-wish]').forEach(function (b) { b.addEventListener('click', function () { copy(b.getAttribute('data-gal88-wish')); }); });
  }

  if (kind === 'calories') {
    var data = JSON.parse($('script[data-foods]').textContent);
    var all = [];
    data.forEach(function (g) { g[1].forEach(function (r) { all.push({ cat: g[0], n: r[0], kcal: r[1], u: r[2] }); }); });
    var q = $('[data-gal88-q]'), food = $('[data-gal88-food]'), unit = $('[data-gal88-unit]'), qty = $('[data-gal88-qty]');
    var plate = [];
    var units = function () {
      var f = all[+food.value];
      unit.textContent = '';
      if (!f) return;
      f.u.forEach(function (u) { unit.appendChild(new Option(u[0] + ' (' + Math.round(u[1]) + ' g)', u[1] + '|' + u[0])); });
      unit.appendChild(new Option('Grammes', '1|gramme'));
      qty.value = f.u.length ? 1 : 100;
      preview();
    };
    var grams = function () { return (parseFloat(unit.value) || 0) * Math.max(0, +qty.value || 0); };
    var preview = function () {
      var f = all[+food.value];
      $('[data-gal88-one]').textContent = f ? 'Pour cette quantité : ' + Math.round(f.kcal * grams() / 100) + ' calories. Pour 100 g : ' + f.kcal + '.' : '';
    };
    var fill = function () {
      var t = q.value.trim();
      food.textContent = '';
      all.forEach(function (f, i) { if (!t || f.n.indexOf(t) > -1 || f.cat.indexOf(t) > -1) food.appendChild(new Option(f.n, i)); });
      if (!food.options.length) { unit.textContent = ''; $('[data-gal88-one]').textContent = 'Nous n\'avons pas trouvé cet aliment. Essayez un mot plus court.'; return; }
      units();
    };
    var drawPlate = function () {
      var ul = $('[data-gal88-plate]'), total = 0;
      ul.textContent = '';
      plate.forEach(function (p, i) {
        total += p.kcal;
        var li = el('li'), b = el('button', 'g73-b', 'Supprimer');
        li.appendChild(el('span', null, p.text + ' – ' + Math.round(p.kcal) + ' calories'));
        b.type = 'button';
        b.setAttribute('data-gal88-remove', i);
        b.addEventListener('click', function () { plate.splice(i, 1); drawPlate(); });
        li.appendChild(b);
        ul.appendChild(li);
      });
      $('[data-gal88-total]').textContent = 'Dans l\'assiette : ' + Math.round(total) + ' calories';
      say('');
    };
    var add = function (f, count, grm, uname) {
      var g = count * grm;
      plate.push({ text: f.n + ', ' + (uname === 'grammes' ? Math.round(g) + ' g' : count + ' × ' + uname + ' (' + Math.round(g) + ' g)'), kcal: f.kcal * g / 100 });
    };
    var sample = function (name, count, uname) {
      var f = all.filter(function (x) { return x.n === name; })[0];
      if (!f) return;
      var u = f.u.filter(function (x) { return x[0] === uname; })[0];
      if (u) add(f, count, u[1], uname);
    };
    q.addEventListener('input', fill);
    food.addEventListener('change', units);
    unit.addEventListener('change', function () { qty.value = unit.value.split('|')[1] === 'grammes' ? 100 : 1; preview(); });
    qty.addEventListener('input', preview);
    on('[data-gal88-add]', function () {
      var f = all[+food.value];
      if (!f || !food.options.length || !(grams() > 0)) { say('Choisissez un aliment et une quantité supérieure à zéro.'); return; }
      var u = unit.value.split('|');
      add(f, +qty.value, +u[0], u[1]);
      drawPlate();
    });
    on('[data-gal88-clear]', function () { plate = []; drawPlate(); });
    on('[data-gal88-copy]', function () { copy(plate.map(function (p) { return p.text + ' – ' + Math.round(p.kcal); }).join('\n') + '\n' + $('[data-gal88-total]').textContent); });
    sample('Pain complet', 2, 'Tranche moyenne');
    sample('Salade de houmous maison', 2, 'cuillère à soupe');
    sample('Œuf dur', 1, 'Unité');
    sample('Tomate', 1, 'Unité moyenne');
    sample('Concombre avec la peau', 1, 'Unité moyenne');
    fill();
    drawPlate();
  }

  if (kind === 'cube') {
    var face = $('[data-gal88-time]'), KEY = 'gal88-cube', times = [], started = 0, timer = 0;
    try { times = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (x) { return x > 0; }); } catch (e) {}
    var fmt = function (ms) {
      var s = ms / 1000, m = Math.floor(s / 60);
      s -= m * 60;
      return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(2);
    };
    var scramble = function () {
      var F = ['R', 'L', 'U', 'D', 'F', 'B'], seq = [], prev = -1, before = -1;
      while (seq.length < 20) {
        var i = Math.floor(Math.random() * 6);
        if (i === prev || (Math.floor(i / 2) === Math.floor(prev / 2) && i === before)) continue;
        seq.push(F[i] + ['', "'", '2'][Math.floor(Math.random() * 3)]);
        before = prev;
        prev = i;
      }
      $('[data-gal88-scramble]').textContent = seq.join(' ');
    };
    var stats = function () {
      if (!times.length) { $('[data-gal88-stats]').textContent = 'Aucun résultat pour l\'instant.'; return; }
      var t = 'Résolus : ' + times.length + ' · Dernier : ' + fmt(times[times.length - 1]) + ' · Meilleur : ' + fmt(Math.min.apply(null, times));
      if (times.length >= 5) {
        var five = times.slice(-5).sort(function (a, b) { return a - b; });
        t += ' · Moyenne de 5 : ' + fmt((five[1] + five[2] + five[3]) / 3);
      }
      $('[data-gal88-stats]').textContent = t;
    };
    var toggle = function () {
      if (!started) {
        started = performance.now();
        face.classList.add('g88-run');
        timer = setInterval(function () { face.textContent = fmt(performance.now() - started); }, 50);
        say('Le chronomètre tourne. Appuyez à nouveau pour l\'arrêter.');
        return;
      }
      var ms = Math.round(performance.now() - started);
      clearInterval(timer);
      started = 0;
      face.classList.remove('g88-run');
      face.textContent = fmt(ms);
      times.push(ms);
      times = times.slice(-100);
      try { localStorage.setItem(KEY, JSON.stringify(times)); } catch (e) {}
      stats();
      scramble();
      say('Enregistré. Un nouveau mélange est prêt ci-dessus.');
    };
    face.addEventListener('click', toggle);
    document.addEventListener('keydown', function (e) {
      if (e.code !== 'Space' || e.repeat || /^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY|A)$/.test(e.target.tagName) && e.target !== face) return;
      e.preventDefault();
      toggle();
    });
    on('[data-gal88-next]', function () { scramble(); say(''); });
    on('[data-gal88-clear]', function () {
      if (!window.confirm('Supprimer tous les résultats ?')) return;
      times = [];
      try { localStorage.removeItem(KEY); } catch (e) {}
      stats();
    });
    scramble();
    stats();
  }
})();
