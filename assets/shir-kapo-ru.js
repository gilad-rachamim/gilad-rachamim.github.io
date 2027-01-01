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
    function chord(c, easy) { return '<button type="button" class="ak-c' + (easy ? ' ak-ez' : '') + '" data-c="' + esc(c) + '">' + esc(c) + (easy ? ' <small>легко</small>' : '') + '</button>'; }
    function draw() {
      var toks = inp.value.replace(/[|,;]/g, ' ').split(/\s+/).filter(Boolean), names = A.uniq(toks.filter(A.isChord)), bad = toks.filter(function (t) { return !A.isChord(t); });
      if (!names.length) { out.innerHTML = '<p class="ak-empty">Введите аккорды, например: Bm G D A</p>'; return; }
      var r = A.capoTable(names), b = r.best, ez = A.easyShapes(b.chords), base = r.table[0];
      var msg = b.capo ? 'Поставьте <b>каподастр на лад ' + b.capo + '</b> и играйте ' + b.chords.map(esc).join(' ') + ' – звучит точно как оригинал; аккордов с баррэ: ' + (b.barre ? b.barre + ' вместо ' + base.barre : 'аккордов с баррэ: 0 вместо ' + base.barre) + '.'
        : base.barre ? (ez.length ? '<b>Без каподастра.</b> В песне только один сложный аккорд, ' + ez.map(esc).join(', ') + ', и его играют в упрощённой позиции без баррэ.' : '<b>Без каподастра.</b> В песне только один аккорд с баррэ, и каподастр экономит недостаточно.') : '<b>Без каподастра.</b> Все аккорды уже открытые и лёгкие.';
      if (!b.capo && base.barre > 1) msg = '<b>Без каподастра.</b> Ни один лад не убирает достаточно аккордов с баррэ в этой песне.' + (ez.length ? ' ' + ez.map(esc).join(', ') + ' – в упрощённой позиции.' : '');
      var html = '<div class="ak-res">' + msg + '</div>';
      html += '<div class="ak-used"><span class="ak-ul">Что играем:</span> ' + b.chords.map(function (c) { return chord(c, ez.indexOf(c) >= 0); }).join('') + '</div>';
      html += '<div class="ak-diag" hidden></div>';
      if (bad.length) html += '<p class="ak-note">Не распознано как аккорд: ' + bad.map(esc).join(', ') + '</p>';
      html += '<div class="ak-tbl-wrap"><table class="ak-tbl"><caption class="vh">Что играть на каждом ладу</caption><thead><tr><th scope="col">Каподастр</th><th scope="col">Что играть</th><th scope="col">Аккорды с баррэ</th></tr></thead><tbody>' +
        r.table.map(function (t) { return '<tr' + (t === b ? ' class="ak-best"' : '') + '><th scope="row">' + (t.capo ? 'Лад ' + t.capo : 'без') + (t === b ? ' ⭐' : '') + '</th><td class="ak-ch">' + t.chords.map(esc).join(' ') + '</td><td>' + t.barre + '</td></tr>'; }).join('') + '</tbody></table></div>';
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
