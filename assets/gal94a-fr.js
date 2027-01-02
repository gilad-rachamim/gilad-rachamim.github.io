(function () {
  'use strict';
  var root = document.querySelector('[data-gal94a]');
  if (!root) return;
  var kind = root.getAttribute('data-gal94a');
  var el = function (name) { return root.querySelector('[data-gal94a-' + name + ']'); };
  var on = function (name, ev, f) { var e = el(name); if (e) e.addEventListener(ev, f); };
  var say = function (t, name) { var e = el(name || 'msg'); if (e) e.textContent = t; };
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var link = function (url, text) { var a = make('a', 'gold', text); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var json = root.querySelector('script[data-json]');
  var data = json ? JSON.parse(json.textContent) : null;
  var printDoc = function (nodes) {
    var box = make('div', 'g94a-printroot');
    box.dir = 'rtl';
    nodes.forEach(function (n) { box.appendChild(n); });
    document.body.appendChild(box);
    document.body.classList.add('g94a-printing');
    window.print();
    document.body.classList.remove('g94a-printing');
    box.remove();
  };
  var sheet = function (title, brk) {
    var d = make('section', brk ? 'g94a-break' : '');
    d.appendChild(make('h2', '', title));
    return d;
  };

  if (kind === 'chidot') {
    var list = data.slice(), i = 0;
    var ans = el('a');
    var draw = function () {
      var r = list[i];
      say('Problème ' + (i + 1) + ' sur ' + list.length, 'count');
      say(r.q, 'q');
      ans.textContent = '';
      ans.appendChild(make('strong', '', 'La réponse : '));
      ans.appendChild(document.createTextNode(r.a + ' '));
      ans.appendChild(link(r.u, r.s));
      ans.hidden = true;
    };
    on('topic', 'change', function (e) {
      var v = e.target.value;
      list = data.filter(function (r) { return v === 'all' || r.t === v; });
      i = 0;
      draw();
    });
    on('reveal', 'click', function () { ans.hidden = false; });
    on('next', 'click', function () { i = (i + 1) % list.length; draw(); });
    on('prev', 'click', function () { i = (i + list.length - 1) % list.length; draw(); });
    var print = function (withA) {
      var d = sheet('Devinettes pour Souccot'), ol = make('ol');
      list.forEach(function (r) {
        var li = make('li', '', r.q);
        li.appendChild(make('p', 'g94a-line', withA ? 'Réponse : ' + r.a + ' (' + r.s + ')' : 'Réponse : ______________________'));
        ol.appendChild(li);
      });
      d.appendChild(ol);
      d.appendChild(make('p', '', 'hakelim.com/kodesh/sukkot/chidot/'));
      printDoc([d]);
    };
    on('print', 'click', function () { print(false); });
    on('printa', 'click', function () { print(true); });
  }

  if (kind === 'quiz') {
    var queue = [], n = 0, right = 0, box = el('answers'), msg = el('msg');
    var count = function () { return Math.min(+el('len').value, data.length); };
    var finish = function () {
      say('Terminé !', 'count');
      say('Score : ' + right + ' sur ' + queue.length, 'q');
      box.textContent = '';
      msg.textContent = right === queue.length ? 'Toutes les réponses sont correctes !' : 'Appuyez sur « Commencer le quiz » et réessayez dans un ordre différent.';
      el('next').hidden = true;
    };
    var ask = function () {
      if (n >= queue.length) return finish();
      var q = queue[n];
      say('Question ' + (n + 1) + ' sur ' + queue.length + ' · Score ' + right, 'count');
      say(q.q, 'q');
      msg.textContent = '';
      box.textContent = '';
      el('next').hidden = true;
      shuffle(q.w.concat([q.a])).forEach(function (o) {
        var btn = make('button', 'g73-b', o);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          [].forEach.call(box.children, function (c) {
            c.disabled = true;
            if (c.textContent === q.a) { c.classList.add('g94a-ok'); c.textContent += ' ✓'; }
          });
          var ok = o === q.a;
          if (ok) right++;
          else btn.classList.add('g94a-no');
          msg.textContent = (ok ? 'Bravo ! ' : 'Incorrect. La réponse : ' + q.a + '. ');
          msg.appendChild(link(q.u, q.s));
          say('Question ' + (n + 1) + ' sur ' + queue.length + ' · Score ' + right, 'count');
          el('next').hidden = false;
        });
        box.appendChild(btn);
      });
    };
    var start = function () { queue = shuffle(data).slice(0, count()); n = 0; right = 0; ask(); };
    on('start', 'click', start);
    on('next', 'click', function () {
      if (!queue.length) return start();
      n++;
      ask();
    });
    on('print', 'click', function () {
      var qs = data.slice(0, count()), heb = ['A', 'Bet', 'Guimel', 'Dalet'];
      var d = sheet('Quiz de Pourim'), key = sheet('Feuille de réponses', true), ol = make('ol'), kl = make('ol');
      d.appendChild(make('p', '', 'Nom : ________________'));
      qs.forEach(function (q) {
        var li = make('li', '', q.q), opts = shuffle(q.w.concat([q.a]));
        li.appendChild(make('p', 'g94a-line', opts.map(function (o, k) { return heb[k] + '. ' + o; }).join('     ')));
        ol.appendChild(li);
        kl.appendChild(make('li', '', q.a + ' (' + q.s + ')'));
      });
      d.appendChild(ol);
      key.appendChild(kl);
      printDoc([d, key]);
    });
  }

  if (kind === 'miani') {
    var card = el('card'), pile = [], timer = null, left = 0, playing = false, got = [], passed = [], score = [0, 0];
    var words = function () {
      var v = el('cat').value;
      if (v === 'own') return el('own').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      return data[+v];
    };
    var showScore = function () { say('Équipe A : ' + score[0] + ' · Équipe B : ' + score[1], 'score'); };
    var buttons = function () { el('ok').disabled = el('skip').disabled = el('stop').disabled = !playing; el('start').disabled = !!timer; };
    var draw = function () {
      if (!pile.length) pile = shuffle(words());
      card.textContent = pile.pop();
    };
    var end = function () {
      clearInterval(timer);
      timer = null;
      if (playing) {
        card.textContent = 'Temps écoulé ! ' + got.length + ' propositions';
        say('Vous avez proposé : ' + (got.join(', ') || 'Aucune') + (passed.length ? '. Vous avez passé : ' + passed.join(', ') : ''), 'summary');
      }
      playing = false;
      buttons();
    };
    var tick = function () {
      left--;
      say(String(left), 'clock');
      if (left <= 0) end();
    };
    on('cat', 'change', function () { el('ownbox').hidden = el('cat').value !== 'own'; pile = []; });
    on('own', 'input', function () { pile = []; });
    on('time', 'change', function () { if (!timer) say(el('time').value, 'clock'); });
    on('start', 'click', function () {
      if (!words().length) { card.textContent = 'Saisissez d\'abord quelques mots'; return; }
      var c = 3;
      got = []; passed = []; say('', 'summary'); say('', 'hint');
      left = +el('time').value;
      say(String(left), 'clock');
      card.textContent = 'Sur le front ! ' + c;
      card.scrollIntoView({ block: 'center' });
      timer = setInterval(function () {
        if (playing) return tick();
        c--;
        if (c > 0) { card.textContent = 'Sur le front ! ' + c; return; }
        playing = true;
        draw();
        buttons();
      }, 1000);
      buttons();
    });
    on('ok', 'click', function () {
      if (!playing) return;
      got.push(card.textContent);
      score[+el('team').value]++;
      showScore();
      draw();
    });
    on('skip', 'click', function () { if (playing) { passed.push(card.textContent); draw(); } });
    on('stop', 'click', end);
    on('reset', 'click', function () { score = [0, 0]; showScore(); });
    buttons();
  }

  if (kind === 'daf') {
    var KEY = 'gal94a-daf', fields = ['Nom de l\'enfant', 'Parent', 'téléphone', 'Second parent', 'Téléphone supplémentaire', 'Allergies / remarques'];
    var rowsBox = el('rows'), title = el('title'), hide = el('hide');
    var st = null;
    try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { st = null; }
    if (!st || !st.rows) st = { title: title.value, rows: data.map(function (r) { return r.slice(); }) };
    title.value = st.title;
    var save = function () { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { say('Votre navigateur ne permet pas l\'enregistrement. Imprimez ou copiez avant de fermer.'); } };
    var empty = function () { return ['', '', '', '', '', '']; };
    var draw = function () {
      rowsBox.textContent = '';
      st.rows.forEach(function (r, k) {
        var li = make('li', 'g94a-row');
        fields.forEach(function (f, j) {
          var lab = make('label', '', f), inp = make('input', 'g73-in');
          inp.value = r[j];
          inp.autocomplete = 'off';
          if (j === 2 || j === 4) { inp.type = 'tel'; inp.dir = 'ltr'; }
          inp.addEventListener('input', function () { r[j] = inp.value; say(''); save(); });
          lab.appendChild(inp);
          li.appendChild(lab);
        });
        var del = make('button', 'g73-b', 'Supprimer la ligne');
        del.type = 'button';
        del.addEventListener('click', function () { st.rows.splice(k, 1); save(); draw(); });
        li.appendChild(del);
        rowsBox.appendChild(li);
      });
    };
    var table = function () {
      var cols = hide.checked ? 5 : 6;
      var filled = st.rows.filter(function (r) { return r.some(function (v) { return v.trim(); }); });
      return [fields.slice(0, cols)].concat(filled.map(function (r) { return r.slice(0, cols); }));
    };
    title.addEventListener('input', function () { st.title = title.value; save(); });
    on('add', 'click', function () {
      st.rows.push(empty()); save(); draw();
      rowsBox.lastChild.querySelector('input').focus();
    });
    on('sort', 'click', function () { st.rows.sort(function (a, b) { return a[0].localeCompare(b[0], 'he'); }); save(); draw(); say('Trié par nom.'); });
    on('clear', 'click', function () {
      if (!window.confirm('Supprimer toute la liste du navigateur ?')) return;
      st = { title: '', rows: [empty()] };
      title.value = '';
      try { localStorage.removeItem(KEY); } catch (e) {}
      draw();
      say('La liste a été supprimée.');
    });
    on('print', 'click', function () {
      var d = sheet(st.title || 'Fiche de contacts'), t = make('table', 'g94a-table');
      table().forEach(function (r, k) {
        var tr = make('tr');
        r.forEach(function (v, j) { var c = make(k ? 'td' : 'th', '', v); if (k && (j === 2 || j === 4)) c.dir = 'ltr'; tr.appendChild(c); });
        t.appendChild(tr);
      });
      d.appendChild(t);
      printDoc([d]);
    });
    on('copy', 'click', function () {
      var text = (st.title ? st.title + '\n' : '') + table().map(function (r) { return r.join('\t'); }).join('\n');
      var fail = function () { say('Impossible de copier. Vous pouvez imprimer ou enregistrer en PDF.'); };
      if (!navigator.clipboard) return fail();
      navigator.clipboard.writeText(text).then(function () { say('Copié. Collez dans un tableur.'); }, fail);
    });
    draw();
  }

  if (kind === 'alef') {
    var listBox = el('list'), shown = false, items = [];
    var parse = function () {
      items = [].map.call(listBox.querySelectorAll('.g94a-eq'), function (s) {
        var m = s.textContent.match(/(\d+) \+ (\d+)/);
        return { q: s.textContent, a: +m[1] + +m[2] };
      });
    };
    var between = function (a, b) { return a + rnd(b - a + 1); };
    var one = function (op, max) {
      if (op === 'tens') {
        var x = between(1, 9), y;
        if (Math.random() < 0.5) { y = between(0, 10 - x); return { q: x * 10 + ' + ' + y * 10 + ' = ___', a: (x + y) * 10 }; }
        y = between(0, x);
        return { q: x * 10 + ' - ' + y * 10 + ' = ___', a: (x - y) * 10 };
      }
      var c = between(max === 20 ? 6 : 2, max), a = between(Math.random() < 0.1 ? 0 : 1, c - 1), b = c - a;
      var plus = op === 'add' || (op !== 'sub' && Math.random() < 0.5);
      if (op === 'miss') {
        if (plus) return Math.random() < 0.5 ? { q: a + ' + ___ = ' + c, a: b } : { q: '___ + ' + b + ' = ' + c, a: a };
        return Math.random() < 0.5 ? { q: c + ' - ___ = ' + a, a: b } : { q: '___ - ' + b + ' = ' + a, a: c };
      }
      return plus ? { q: a + ' + ' + b + ' = ___', a: c } : { q: c + ' - ' + b + ' = ___', a: a };
    };
    var name = function () {
      var op = el('op');
      var t = op.options[op.selectedIndex].text;
      return op.value === 'tens' ? t : t + ' à ' + el('max').value;
    };
    var head = name();
    var render = function () {
      listBox.textContent = '';
      items.forEach(function (it) {
        var li = make('li'), s = make('span', 'g94a-eq', shown ? it.q.replace('___', it.a) : it.q);
        s.dir = 'ltr';
        li.appendChild(s);
        listBox.appendChild(li);
      });
      say(head, 'head');
      el('answers').textContent = shown ? 'Masquer les réponses' : 'Afficher les réponses';
    };
    var build = function () {
      var op = el('op').value, max = +el('max').value, n = +el('n').value, seen = {}, tries = 0;
      items = [];
      while (items.length < n && tries < 3000) {
        var it = one(op, max);
        tries++;
        if (seen[it.q] && tries < 2000) continue;
        seen[it.q] = 1;
        items.push(it);
      }
      head = name();
      shown = false;
      render();
    };
    parse();
    on('op', 'change', function () { el('max').disabled = el('op').value === 'tens'; build(); });
    on('max', 'change', build);
    on('n', 'change', build);
    on('make', 'click', build);
    on('answers', 'click', function () { shown = !shown; render(); });
    var print = function (withA) {
      var page = function (title, solved, brk) {
        var d = sheet(title, brk), ol = make('ol', 'g94a-ex');
        if (!solved) d.appendChild(make('p', '', 'Nom : ______________    Date : __________'));
        items.forEach(function (it) {
          var li = make('li'), s = make('span', 'g94a-eq', solved ? it.q.replace('___', it.a) : it.q);
          s.dir = 'ltr';
          li.appendChild(s);
          ol.appendChild(li);
        });
        d.appendChild(ol);
        d.appendChild(make('p', '', 'hakelim.com/limudim/dapim/kita-alef/'));
        return d;
      };
      var pages = [page('Fiche d\'exercices de maths CP : ' + head, false, false)];
      if (withA) pages.push(page('Feuille de réponses : ' + head, true, true));
      printDoc(pages);
    };
    on('print', 'click', function () { print(false); });
    on('printa', 'click', function () { print(true); });
  }
})();
