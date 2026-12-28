/* גל 45, קבוצה c: הדלקת נרות, ארוחת בוקר, רעיונות לציור, ברכות ליום נישואין */
(function () {
  'use strict';

  function pick(n, last, rnd) {
    if (n < 2) return 0;
    var i = Math.floor((rnd || Math.random)() * n);
    return i === last ? (i + 1) % n : i;
  }
  function yearsText(y) {
    var n = parseInt(y, 10);
    if (!n || n < 1 || n > 90) return 'todos estes anos';
    return n === 1 ? '1 ano' : n === 2 ? '2 anos' : n + ' anos';
  }
  function fill(tpl, name, years, fallback, from) {
    var t = tpl.split('{שם}').join((name || '').trim() || fallback).split('{שנים}').join(yearsText(years));
    var f = (from || '').trim();
    return f ? t + '\n' + 'Com carinho, ' + f : t;
  }
  function mealOk(m, f) {
    return (!f.type || m.type === f.type) && (!f.max || m.min <= f.max) && (!f.kids || m.kids);
  }
  function ideaOk(it, topic, level) {
    return (!topic || it.topic === topic) && (!level || it.level === level);
  }
  function challenge(items, rnd) {
    var pool = items.slice(), out = [];
    while (out.length < 30 && pool.length) {
      out.push(pool.splice(Math.floor((rnd || Math.random)() * pool.length), 1)[0]);
    }
    return out;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { pick: pick, yearsText: yearsText, fill: fill, mealOk: mealOk, ideaOk: ideaOk, challenge: challenge };
    return;
  }

  var box = document.querySelector('[data-g45="nerot"],[data-g45="boker"],[data-g45="tziur"],[data-g45="nisuin"]');
  if (!box) return;
  var kind = box.getAttribute('data-g45');
  function $(s) { return box.querySelector('[data-g45-' + s + ']'); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll('[data-g45-' + s + ']')); }
  function copy(text, btn) {
    if (window.kelimCopy) window.kelimCopy(text, btn, 'Copiado ✓');
    else if (navigator.clipboard) navigator.clipboard.writeText(text);
  }
  function wa(text) {
    var a = $('wa');
    if (a) a.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function press(list, el) {
    list.forEach(function (b) { b.setAttribute('aria-pressed', b === el ? 'true' : 'false'); });
  }

  if (kind === 'nerot') {
    var out = $('text'), size = 1.35, nusach = 'ashkenaz', day = 'shabat';
    var show = function () {
      var t = box.querySelector('template[data-g45-tpl="' + nusach + '-' + day + '"]');
      if (t) out.innerHTML = t.innerHTML;
    };
    all('nusach').forEach(function (b) {
      b.addEventListener('click', function () { nusach = b.getAttribute('data-g45-nusach'); press(all('nusach'), b); show(); });
    });
    all('day').forEach(function (b) {
      b.addEventListener('click', function () { day = b.getAttribute('data-g45-day'); press(all('day'), b); show(); });
    });
    all('size').forEach(function (b) {
      b.addEventListener('click', function () {
        size = Math.min(2.6, Math.max(1.05, size + 0.2 * Number(b.getAttribute('data-g45-size'))));
        out.style.fontSize = size.toFixed(2) + 'rem';
      });
    });
    $('copy').addEventListener('click', function (e) {
      var text = Array.prototype.map.call(out.children, function (c) { return c.textContent.trim(); }).join('\n\n');
      copy(text, e.currentTarget);
    });
    $('print').addEventListener('click', function () { window.print(); });
  }

  if (kind === 'boker') {
    var meals = all('item').map(function (li) {
      return {
        name: li.querySelector('b').textContent, what: li.querySelector('span').textContent,
        type: li.getAttribute('data-g45-item'), min: Number(li.getAttribute('data-g45-min')),
        kids: li.hasAttribute('data-g45-kids'), li: li
      };
    });
    var f = { type: '', max: 0, kids: false }, last = -1, cur = '';
    var label = function (m) { return m.type + ' · ' + m.min + ' minutos' + (m.kids ? ' · para crianças' : ''); };
    var setMeal = function (m) {
      $('title').textContent = m ? m.name : 'Nenhum prato corresponde';
      $('how').textContent = m ? m.what : 'Remova um dos filtros e tente de novo.';
      $('tag').textContent = m ? label(m) : '';
      cur = m ? 'Para o café da manhã: ' + m.name + ' (' + label(m) + ')\n' + m.what : '';
      wa(cur);
    };
    var list = function () { return meals.filter(function (m) { return mealOk(m, f); }); };
    var roll = function () {
      var l = list(); last = pick(l.length, last); setMeal(l[last]);
    };
    var refresh = function () {
      meals.forEach(function (m) { m.li.hidden = !mealOk(m, f); });
      $('count').textContent = (list().length === 1 ? '1 prato corresponde ao filtro' : list().length + ' pratos correspondem ao filtro');
      last = -1; roll();
    };
    all('type').forEach(function (b) {
      b.addEventListener('click', function () { f.type = b.getAttribute('data-g45-type'); press(all('type'), b); refresh(); });
    });
    all('max').forEach(function (b) {
      b.addEventListener('click', function () { f.max = Number(b.getAttribute('data-g45-max')); press(all('max'), b); refresh(); });
    });
    $('flag').addEventListener('click', function (e) {
      f.kids = !f.kids; e.currentTarget.setAttribute('aria-pressed', String(f.kids)); refresh();
    });
    $('random').addEventListener('click', roll);
    cur = 'Para o café da manhã: ' + $('title').textContent + '\n' + $('how').textContent;
    $('copy').addEventListener('click', function (e) { if (cur) copy(cur, e.currentTarget); });
  }

  if (kind === 'tziur') {
    var ideas = all('item').map(function (li) {
      return { text: li.textContent, topic: li.getAttribute('data-g45-item'), level: li.getAttribute('data-g45-level'), li: li };
    });
    var flt = { topic: '', level: '' }, li0 = -1;
    var names = { '1': 'Fácil', '2': 'Intermediário', '3': 'Difícil' };
    var matching = function () { return ideas.filter(function (i) { return ideaOk(i, flt.topic, flt.level); }); };
    var idea = function () {
      var l = matching(); li0 = pick(l.length, li0);
      var i = l[li0];
      $('title').textContent = i ? i.text : 'Nenhuma ideia corresponde';
      $('tag').textContent = i ? i.topic + ' · ' + names[i.level] : '';
    };
    var upd = function () {
      ideas.forEach(function (i) { i.li.hidden = !ideaOk(i, flt.topic, flt.level); });
      $('count').textContent = (matching().length === 1 ? '1 ideia no filtro' : matching().length + ' ideias no filtro');
      li0 = -1; idea();
    };
    $('topic').addEventListener('change', function (e) { flt.topic = e.target.value; upd(); });
    all('levelbtn').forEach(function (b) {
      b.addEventListener('click', function () { flt.level = b.getAttribute('data-g45-levelbtn'); press(all('levelbtn'), b); upd(); });
    });
    $('random').addEventListener('click', idea);
    $('copy').addEventListener('click', function (e) { copy('Ideia para desenhar: ' + $('title').textContent, e.currentTarget); });
    var makeChallenge = function () {
      var days = challenge(matching());
      var ol = $('days');
      ol.textContent = '';
      days.forEach(function (i) {
        var el = document.createElement('li');
        el.textContent = '☐ ' + i.text;
        ol.appendChild(el);
      });
    };
    $('challenge').addEventListener('click', makeChallenge);
    $('print').addEventListener('click', function () {
      document.body.classList.add('g45-print-ch');
      window.print();
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('g45-print-ch'); });
  }

  if (kind === 'nisuin') {
    var tpls = all('item').map(function (li) { return { to: li.getAttribute('data-g45-item'), text: li.textContent, li: li }; });
    var who = 'husband', at = 0;
    var fallbacks = { husband: 'Querido', wife: 'Querida', parents: 'Mamãe e papai', friends: 'Queridos amigos' };
    var mine = function () { return tpls.filter(function (t) { return t.to === who; }); };
    var render = function () {
      var l = mine();
      at = ((at % l.length) + l.length) % l.length;
      var t = fill(l[at].text, $('name').value, $('years').value, fallbacks[who], $('from').value);
      $('text').textContent = t;
      $('count').textContent = 'Saudação ' + (at + 1) + ' de ' + l.length;
      wa(t);
    };
    all('who').forEach(function (b) {
      b.addEventListener('click', function () { who = b.getAttribute('data-g45-who'); at = 0; press(all('who'), b); render(); });
    });
    ['name', 'years', 'from'].forEach(function (k) { $(k).addEventListener('input', render); });
    $('next').addEventListener('click', function () { at++; render(); });
    $('random').addEventListener('click', function () { at = pick(mine().length, at); render(); });
    $('copy').addEventListener('click', function (e) { copy($('text').textContent, e.currentTarget); });
    render();
  }
})();
