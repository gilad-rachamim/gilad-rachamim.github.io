/* מילון אקורדים לגיטרה, יוקללה ופסנתר – /kelim/shir/akordim/milon/ . משתמש במנוע /assets/shir-akordim.js */
(function () {
  'use strict';
  function go() {
    var A = window.Akordim, box = document.getElementById('milon');
    if (!A || !box || !A.diagram) return;
    var ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    var QS = ['', 'm', '7', 'm7', 'maj7', 'sus4', 'sus2', '6', 'add9', 'dim', 'aug', '9'];
    var INST = [['guitar', 'Guitarra'], ['uke', 'Ukelele'], ['piano', 'Piano']];
    var S = { root: 'F', q: '', inst: 'guitar' };
    function rootOf(pc) { for (var i = 0; i < ROOTS.length; i++) if (A.parse(ROOTS[i]).root === pc) return ROOTS[i]; return 'C'; }
    try { var hs = decodeURIComponent(location.hash.slice(1)), hc = hs && A.parse(hs); if (hc && QS.indexOf(hc.q) >= 0) { S.root = rootOf(hc.root); S.q = hc.q; } } catch (e) {}
    try { var ins = localStorage.getItem('ak-inst'); if (ins && /^"(guitar|uke|piano)"$/.test(ins)) S.inst = JSON.parse(ins); } catch (e) {}
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function chips(name, list, cur, label) {
      return '<fieldset><legend>' + label + '</legend><div class="ak-chips">' + list.map(function (x) {
        var v = x[0], t = x[1];
        return '<button type="button" data-' + name + '="' + esc(v) + '" aria-pressed="' + (v === cur) + '">' + esc(t) + '</button>';
      }).join('') + '</div></fieldset>';
    }
    var used = {};
    function track(how) { if (used[how]) return; used[how] = 1; try { if (window.toolUsed) window.toolUsed(undefined, { how: how }); } catch (e) {} try { if (window.kelimEv) window.kelimEv('milon_' + how); } catch (e) {} }
    function draw() {
      var name = S.root + S.q, g = A.guitar(name), ez = A.guitar(name, true), hasEasy = S.inst === 'guitar' && ez && ez.easy;
      var nn = A.noteNames(name);
      var html = '<div class="ak-pick">' +
        chips('root', ROOTS.map(function (r) { return [r, r]; }), S.root, 'Nota fundamental del acorde') +
        chips('q', QS.map(function (q) { return [q, q === '' ? 'mayor' : q === 'm' ? 'menor (m)' : q]; }), S.q, 'Tipo de acorde') +
        chips('inst', INST, S.inst, 'Instrument') + '</div>';
      html += '<h2 class="ak-now-t" id="milon-now">Acorde ' + esc(name) + ' ' + (S.inst === 'guitar' ? 'en la guitarra' : S.inst === 'uke' ? 'en el ukelele' : 'en el piano') + '</h2>';
      html += '<div class="ak-big">';
      html += '<div class="ak-card"><h3>' + (hasEasy ? 'La posición completa' : 'La posición') + '</h3>' + A.diagram(name, S.inst) + '</div>';
      if (hasEasy) html += '<div class="ak-card"><h3>Versión fácil, sin cejilla completa</h3>' + A.diagram(name, 'guitar', true) + '</div>';
      html += '</div>';
      html += '<p class="ak-dn">' + esc(name) + ' = ' + nn.map(esc).join(' · ') + ' (' + esc(A.QNAME[S.q] || S.q) + ')</p>';
      if (S.inst === 'guitar' && g && g.barre) html += '<p class="ak-tip">' + (hasEasy ? '¿Le cuesta la cejilla? Pruebe la versión fácil: se toca solo una parte de las cuerdas y es el mismo acorde.' : 'Es un acorde con cejilla: el índice presiona varias cuerdas a la vez en el traste ' + g.barre + '.') + '</p>';
      html += '<div class="ak-row"><button type="button" class="btn btn-gold btn-sm" data-a="hear">🔊 Escuchar ' + esc(name) + '</button><a class="btn btn-line btn-sm" href="/kelim/shir/akordim/">Tocar una canción con este acorde</a></div>';
      box.innerHTML = html;
      try { history.replaceState(null, '', '#' + encodeURIComponent(name)); } catch (e) {}
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-root')) { S.root = b.getAttribute('data-root'); track('pick'); }
      else if (b.hasAttribute('data-q')) { S.q = b.getAttribute('data-q'); track('pick'); }
      else if (b.hasAttribute('data-inst')) { S.inst = b.getAttribute('data-inst'); try { localStorage.setItem('ak-inst', JSON.stringify(S.inst)); } catch (x) {} track('inst'); }
      else if (b.getAttribute('data-a') === 'hear') { try { A.strum(S.root + S.q, 0, S.inst); } catch (x) {} track('play'); return; }
      else return;
      var focusSel = b.hasAttribute('data-root') ? '[data-root="' + b.getAttribute('data-root') + '"]' : b.hasAttribute('data-q') ? '[data-q="' + b.getAttribute('data-q') + '"]' : '[data-inst="' + b.getAttribute('data-inst') + '"]';
      draw();
      var f = box.querySelector(focusSel); if (f) f.focus();
    });
    // רשת האקורדים למתחילים
    var grid = document.getElementById('milon-base');
    if (grid) grid.innerHTML = ['C', 'G', 'D', 'A', 'E', 'Am', 'Em', 'Dm'].map(function (c) { return '<a class="ak-card" href="#' + c + '" data-go="' + c + '">' + A.diagram(c, 'guitar') + '</a>'; }).join('');
    if (grid) grid.addEventListener('click', function (e) { var a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); var c = A.parse(a.getAttribute('data-go')); S.root = rootOf(c.root); S.q = c.q; S.inst = 'guitar'; draw(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); track('pick'); });
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
