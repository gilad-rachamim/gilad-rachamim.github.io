/* לימוד אנגלית – משחק למתחילים. המילים נקראות מהטבלאות שבדף. שמירה רק במכשיר (anglit_state). */
(function () {
  'use strict';
  var app = document.getElementById('an-app'); if (!app) return;
  var KEY = app.getAttribute('data-key') || 'anglit_state', U = app.getAttribute('data-unit') || 'Shiour', US = app.getAttribute('data-units') || 'Cours';
  var L = Array.prototype.map.call(document.querySelectorAll('.an-list details'), function (d) {
    return { t: d.getAttribute('data-t'), e: d.getAttribute('data-e'), tip: d.querySelector('.an-tip').textContent,
      w: Array.prototype.map.call(d.querySelectorAll('tr'), function (r) { var c = r.cells; return { en: c[0].textContent, he: c[1].textContent, pr: c[2].textContent }; }) };
  });
  var ALL = [].concat.apply([], L.map(function (l) { return l.w; }));
  var S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.done = S.done || {}; S.box = S.box || {}; S.xp = S.xp || 0; S.streak = S.streak || 0;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function ev(n, p) { try { if (window.toolUsed) window.toolUsed(n, p || {}); else if (window.gtag) window.gtag('event', n, p || {}); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var canSay = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function say(t) { if (!canSay) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} }
  function $(s) { return app.querySelector(s); }
  function all(s, fn) { Array.prototype.forEach.call(app.querySelectorAll(s), fn); }
  var moved = false;
  function screen(h) { app.innerHTML = h; if (moved && app.getBoundingClientRect().top < 0) app.scrollIntoView(); moved = true; all('[data-say]', function (b) { b.onclick = function () { say(b.getAttribute('data-say')); }; }); }
  function spk(t) { return canSay ? '<button type="button" data-say="' + esc(t) + '" aria-label="Lecture : ' + esc(t) + '">🔊</button>' : ''; }
  function due() { var t = day(); return ALL.filter(function (w) { var b = S.box[w.en]; return b && b.d <= t; }); }
  function mark(w, ok) { var b = S.box[w.en], n = ok ? Math.min(5, (b ? b.n : 0) + 1) : 1; S.box[w.en] = { n: n, d: day(ok ? [1, 2, 4, 8, 16][n - 1] : 0) }; }
  function home() {
    var next = 0; while (next < L.length && S.done[next]) next++; var d = due().length, st = S.last === day() || S.last === day(-1) ? S.streak : 0;
    var h = '<div class="an-hud"><span>🔥 Série de jours : ' + st + '</span><span>⭐ ' + S.xp + ' points</span><span>✅ ' + Object.keys(S.done).length + '/' + L.length + ' ' + US + '</span></div>';
    if (next < L.length) h += '<p><button type="button" class="an-go" data-l="' + next + '">▶ ' + (next ? 'Continuer vers ' : 'Commencer ') + U + ' ' + (next + 1) + '</button></p>';
    else h += '<p class="an-fb">🏆 Vous avez tout terminé ! Revenez vous entraîner pour ne pas oublier.</p>';
    if (d) h += '<p><button type="button" id="an-rev">🔁 Réviser ' + d + ' mots</button></p>';
    h += '<div class="an-map">' + L.map(function (l, i) { return '<button type="button" class="an-lv' + (S.done[i] ? ' done' : i === next ? ' next' : '') + '" data-l="' + i + '"><i aria-hidden="true">' + l.e + '</i><b>' + (i + 1) + '. ' + esc(l.t) + '</b></button>'; }).join('') + '</div>';
    screen(h); all('[data-l]', function (b) { b.onclick = function () { learn(+b.getAttribute('data-l')); }; });
    if (d) $('#an-rev').onclick = function () { quiz(mix(due()).slice(0, 10), -1); };
  }
  function learn(i) {
    var l = L[i];
    screen('<h2>' + l.e + ' ' + U + ' ' + (i + 1) + ': ' + esc(l.t) + '</h2><p>💡 ' + esc(l.tip) + '</p><p>D\'abord, faites connaissance : touchez 🔊, écoutez et prononcez à voix haute.</p><ul class="an-words">' +
      l.w.map(function (w) { return '<li><span><b dir="ltr">' + esc(w.en) + '</b><br><span class="an-pr">' + esc(w.pr) + '</span><br>' + esc(w.he) + '</span>' + spk(w.en) + '</li>'; }).join('') +
      '</ul><p><button type="button" class="an-go" id="an-st">Au jeu ▶</button></p><p><button type="button" id="an-bk">← Retour à tous les ' + US + '</button></p>');
    $('#an-bk').onclick = home; $('#an-st').onclick = function () { ev('anglit_lesson', { n: i + 1 }); quiz(l.w, i); };
  }
  function quiz(words, li) {
    var w = mix(words), Q = [], multi = w.filter(function (x) { var n = x.en.split(' ').length; return n > 2 && n < 7; });
    w.slice(0, 6).forEach(function (x) { Q.push({ k: 'en', w: x }); });
    if (w.length >= 4) Q.push({ k: 'pairs', set: mix(w).slice(0, 4) });
    w.slice(6, 10).forEach(function (x) { Q.push({ k: 'he', w: x }); });
    if (canSay) mix(w).slice(0, 2).forEach(function (x) { Q.push({ k: 'ear', w: x }); });
    mix(multi).slice(0, 3).forEach(function (x) { Q.push({ k: 'build', w: x }); });
    if (li >= 0) mix(due().filter(function (x) { return words.indexOf(x) < 0; })).slice(0, 2).forEach(function (x) { Q.push({ k: 'he', w: x }); });
    var i = 0, hearts = 5, right = 0, wrong = 0, total = Q.length, seen = {};
    function top() { return '<div class="an-bar" role="progressbar" aria-label="Progression" aria-valuenow="' + Math.round(i * 100 / Q.length) + '"><b style="width:' + Math.round(i * 100 / Q.length) + '%"></b></div><div class="an-hud"><span aria-label="Restants : ' + hearts + ' cœurs">' + '❤️'.repeat(hearts) + '</span><button type="button" id="an-x" aria-label="Quitter la leçon">✖</button></div>'; }
    function opts(x, f) {
      var seenT = {}; seenT[x[f]] = 1;
      var o = mix(words).concat(mix(ALL)).filter(function (y) { if (seenT[y[f]]) return false; seenT[y[f]] = 1; return true; }).slice(0, 2);
      return mix(o.concat([x]));
    }
    function result(q, ok, el) {
      if (q.w) { if (!seen[q.w.en]) { seen[q.w.en] = 1; mark(q.w, ok); } else if (!ok) mark(q.w, false); }
      if (ok) { right++; S.xp += 10; } else { wrong++; hearts--; Q.push(q); }
      save();
      el.innerHTML = '<p class="an-fb">' + (ok ? '✅ Bonne réponse ! Excellent.' : '❌ Pas de souci. ' + (q.w ? 'La réponse : <b dir="ltr">' + esc(q.w.en) + '</b> = ' + esc(q.w.he) : '')) + '</p><button type="button" class="an-go" id="an-nx">Continuer</button>';
      if (q.w && q.k !== 'ear') say(q.w.en);
      var nx = $('#an-nx'); nx.onclick = function () { i++; if (hearts <= 0) end(false); else show(); }; nx.focus({ preventScroll: true });
    }
    function show() {
      if (i >= Q.length) return end(true);
      var q = Q[i], x = q.w;
      if (q.k === 'pairs') return pairs(q);
      if (q.k === 'build') return build(q);
      var f = q.k === 'he' ? 'en' : 'he', o = opts(x, f);
      var head = q.k === 'en' ? '<p class="an-q">Que signifie-t-il ?</p><p class="an-big" dir="ltr">' + esc(x.en) + '</p><p class="an-pr">' + esc(x.pr) + '</p>' + spk(x.en)
        : q.k === 'he' ? '<p class="an-q">Comment dit-on en anglais ?</p><p class="an-big">' + esc(x.he) + '</p>'
          : '<p class="an-q">Écoutez. Qu\'avez-vous entendu ?</p><button type="button" data-say="' + esc(x.en) + '" class="an-go">🔊 Encore</button>';
      screen(top() + head + '<div class="an-opts">' + o.map(function (y, k) { return '<button type="button" data-k="' + k + '"' + (f === 'en' ? ' dir="ltr"' : '') + '>' + esc(y[f]) + '</button>'; }).join('') + '</div><div id="an-r" aria-live="polite"></div>');
      $('#an-x').onclick = home; if (q.k !== 'he') say(x.en);
      all('[data-k]', function (b) { b.onclick = function () { var ok = o[+b.getAttribute('data-k')] === x; all('[data-k]', function (c) { c.disabled = true; if (o[+c.getAttribute('data-k')] === x) c.className = 'ok'; }); if (!ok) b.className = 'bad'; result(q, ok, $('#an-r')); }; });
    }
    function build(q) {
      var x = q.w, toks = x.en.split(' '), pool = [];
      mix(words).forEach(function (y) { y.en.split(' ').forEach(function (t) { if (toks.indexOf(t) < 0 && pool.indexOf(t) < 0 && pool.length < 2) pool.push(t); }); });
      var bank = mix(toks.concat(pool)), put = [], done = false;
      screen(top() + '<p class="an-q">Composez la phrase en anglais :</p><p class="an-big">' + esc(x.he) + '</p><div class="an-ans" id="an-a"></div><div class="an-bank" id="an-b"></div><div id="an-r" aria-live="polite"><button type="button" class="an-go" id="an-ck">Vérifier</button></div>');
      $('#an-x').onclick = home;
      function chip(t, used, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.disabled = used || done; b.onclick = fn; return b; }
      function draw() {
        var a = $('#an-a'), bk = $('#an-b'); a.innerHTML = ''; bk.innerHTML = '';
        put.forEach(function (k, j) { a.appendChild(chip(bank[k], false, function () { put.splice(j, 1); draw(); })); });
        bank.forEach(function (t, k) { bk.appendChild(chip(t, put.indexOf(k) >= 0, function () { put.push(k); draw(); })); });
      }
      draw();
      $('#an-ck').onclick = function () { if (!put.length) return; done = true; draw(); result(q, put.map(function (k) { return bank[k]; }).join(' ') === x.en, $('#an-r')); };
    }
    function pairs(q) {
      var left = mix(q.set), rightc = mix(q.set), sel = null, n = 0;
      screen(top() + '<p class="an-q">Associez chaque mot à sa signification</p><div class="an-pairs">' + left.map(function (w, k) { return '<button type="button" data-h="' + k + '">' + esc(rightc[k].he) + '</button><button type="button" dir="ltr" data-en="' + k + '">' + esc(w.en) + '</button>'; }).join('') + '</div><div id="an-r" aria-live="polite"></div>');
      $('#an-x').onclick = home;
      function pick(b, w, side) {
        if (side === 'en') say(w.en);
        if (!sel || sel.side === side) { if (sel) sel.b.classList.remove('sel'); sel = { b: b, w: w, side: side }; b.classList.add('sel'); return; }
        sel.b.classList.remove('sel');
        if (sel.w === w) { b.className = sel.b.className = 'ok'; b.disabled = sel.b.disabled = true; n++; if (n === q.set.length) result(q, true, $('#an-r')); }
        else { [b, sel.b].forEach(function (c) { c.classList.add('bad'); setTimeout(function () { c.classList.remove('bad'); }, 600); }); }
        sel = null;
      }
      all('[data-h]', function (b) { b.onclick = function () { pick(b, rightc[+b.getAttribute('data-h')], 'he'); }; });
      all('[data-en]', function (b) { b.onclick = function () { pick(b, left[+b.getAttribute('data-en')], 'en'); }; });
    }
    function end(win) {
      if (win) {
        if (S.last !== day()) { S.streak = S.last === day(-1) ? S.streak + 1 : 1; S.last = day(); }
        if (li >= 0) S.done[li] = 1; save(); ev('anglit_done', { n: li + 1 });
      }
      var pc = Math.round(right * 100 / (right + wrong || 1));
      screen('<p class="an-big">' + (win ? '🎉 Bravo !' : '💔 Plus de cœurs') + '</p><p>' + (win ? 'Vous avez terminé ' + (li >= 0 ? 'la leçon ' + U + ' ' + (li + 1) : 'la révision') + ' avec ' + pc + '% de bonnes réponses.' : 'Les erreurs font partie de l\'apprentissage. Les mots qui vous ont posé problème reviendront en révision.') + '</p><p><button type="button" class="an-go" id="an-go">' + (win ? 'Suivant ▶' : 'Réessayer') + '</button></p><p><button type="button" id="an-bk">← Retour à tous les ' + US + '</button></p>');
      $('#an-bk').onclick = home;
      $('#an-go').onclick = function () { if (!win) quiz(words, li); else if (li >= 0 && li + 1 < L.length) learn(li + 1); else home(); };
    }
    show();
  }
  home();
})();
