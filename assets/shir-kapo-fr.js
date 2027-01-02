/* מחשבון קאפו לגיטרה – /kelim/shir/kapo/ . משתמש במנוע /assets/shir-akordim.js (capoTable) */
(function () {
  'use strict';
  function go() {
    var A = window.Akordim, inp = document.getElementById('kapo-in'), out = document.getElementById('kapo-out');
    if (!A || !inp || !out || !A.capoTable) return;
    var LSK = 'kapo-last', used = {};
    try { var last = localStorage.getItem(LSK); if (last) inp.value = last; } catch (e) {}
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function track(how) { if (used[how]) return; used[how] = 1; try { if (window.toolUsed) window.toolUsed(undefined, { how: how }); } catch (e) {} try { if (window.kelimEv) window.kelimEv('kapo_' + how); } catch (e) {} }
    function chord(c, easy) { return '<button type="button" class="ak-c' + (easy ? ' ak-ez' : '') + '" data-c="' + esc(c) + '">' + esc(c) + (easy ? ' <small>Facile</small>' : '') + '</button>'; }
    function draw() {
      var toks = inp.value.replace(/[|,;]/g, ' ').split(/\s+/).filter(Boolean), names = A.uniq(toks.filter(A.isChord)), bad = toks.filter(function (t) { return !A.isChord(t); });
      if (!names.length) { out.innerHTML = '<p class="ak-empty">Saisissez des accords, par exemple : Bm G D A</p>'; return; }
      var r = A.capoTable(names), b = r.best, ez = A.easyShapes(b.chords), base = r.table[0];
      var msg = b.capo ? 'Mettez un <b>capo à la case ' + b.capo + '</b> et jouez ' + b.chords.map(esc).join(' ') + ' – le son est exactement celui de l\'original, avec ' + (b.barre ? b.barre + ' accord en barré au lieu de ' + base.barre : 'aucun accord en barré au lieu de ' + base.barre) + '.'
        : base.barre ? (ez.length ? '<b>Pas de capo.</b> La chanson ne contient qu\'un accord difficile, ' + ez.map(esc).join(', ') + ', et vous pouvez le jouer dans une position facile sans barré.' : '<b>Pas de capo.</b> La chanson ne contient qu\'un accord en barré, et le capo n\'en économise pas assez.') : '<b>Pas de capo.</b> Tous les accords sont déjà ouverts et faciles.';
      if (!b.capo && base.barre > 1) msg = '<b>Pas de capo.</b> Aucune case n\'économise assez d\'accords en barré dans cette chanson.' + (ez.length ? ' ' + ez.map(esc).join(', ') + ' – dans une position facile.' : '');
      var html = '<div class="ak-res">' + msg + '</div>';
      html += '<div class="ak-used"><span class="ak-ul">Quoi jouer :</span> ' + b.chords.map(function (c) { return chord(c, ez.indexOf(c) >= 0); }).join('') + '</div>';
      html += '<div class="ak-diag" hidden></div>';
      if (bad.length) html += '<p class="ak-note">Non reconnu comme accord : ' + bad.map(esc).join(', ') + '</p>';
      html += '<div class="ak-tbl-wrap"><table class="ak-tbl"><caption class="vh">Quoi jouer à chaque case</caption><thead><tr><th scope="col">Capo</th><th scope="col">Quoi jouer</th><th scope="col">Accords en barré</th></tr></thead><tbody>' +
        r.table.map(function (t) { return '<tr' + (t === b ? ' class="ak-best"' : '') + '><th scope="row">' + (t.capo ? 'Case ' + t.capo : 'Aucun') + (t === b ? ' ⭐' : '') + '</th><td class="ak-ch">' + t.chords.map(esc).join(' ') + '</td><td>' + t.barre + '</td></tr>'; }).join('') + '</tbody></table></div>';
      out.innerHTML = html;
    }
    var tmr = 0;
    inp.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { try { localStorage.setItem(LSK, inp.value); } catch (e) {} draw(); track('capo'); }, 250); });
    out.addEventListener('click', function (e) {
      var b = e.target.closest('.ak-c'), d = out.querySelector('.ak-diag'); if (!b || !d) return;
      var c = b.getAttribute('data-c'), ez = b.classList.contains('ak-ez');
      d.innerHTML = '<div class="ak-dg">' + A.diagram(c, 'guitar', ez) + '</div><p class="ak-dn">' + esc(c) + ': ' + A.noteNames(c).map(esc).join(' · ') + '</p>';
      d.hidden = false;
      try { A.strum(c, 0, 'guitar'); } catch (x) {}
      track('play');
    });
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
