/* מחשבון ממוצע בגרות – הכלים של גילעד רחמים. הערכה בלבד */
(function () {
  var tb = document.getElementById('bg-rows'); if (!tb) return;
  var DEF = [['Mathématiques', 4, ''], ['Anglais', 4, ''], ['Hébreu (lashon)', 2, ''], ['Littérature', 2, ''], ['Histoire', 2, ''], ['Éducation civique', 2, ''], ['Tanakh', 2, ''], ['Matière renforcée', 5, '']];
  var KEY = 'bagrut-rows', firstUse = true, out = document.getElementById('bg-res');
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.length) return d; } catch (e) {} return DEF; }
  function row(r) {
    var tr = document.createElement('div'); tr.className = 'bg-row';
    tr.innerHTML = '<input class="bg-s" aria-label="Matière" value="' + String(r[0]).replace(/"/g, '&quot;') + '">' +
      '<select class="bg-u" aria-label="Unités d’étude">' + [1, 2, 3, 4, 5].map(function (u) { return '<option' + (u == r[1] ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select>' +
      '<input class="bg-g" aria-label="Note" type="number" inputmode="numeric" min="0" max="100" placeholder="Note" value="' + r[2] + '">' +
      '<button type="button" class="bg-x" aria-label="Supprimer la ligne">✕</button>';
    tb.appendChild(tr);
  }
  function rows() { return [].map.call(tb.querySelectorAll('.bg-row'), function (tr) { return [tr.querySelector('.bg-s').value, +tr.querySelector('.bg-u').value, tr.querySelector('.bg-g').value]; }); }
  function bonus(name, u, g) {
    if (g < 60) return 0;
    if (u === 5) return /מתמטיקה|math/i.test(name) ? 35 : 25;
    if (u === 4) return 12.5;
    return 0;
  }
  function calc() {
    var R = rows(), su = 0, sg = 0, sb = 0, n = 0;
    try { localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) {}
    R.forEach(function (r) { var g = parseFloat(r[2]); if (!(g >= 0 && g <= 100)) return; n++; su += r[1]; sg += g * r[1]; sb += (g + bonus(r[0], r[1], g)) * r[1]; });
    if (!n) { out.hidden = true; return; }
    var avg = sg / su, avgB = sb / su;
    out.hidden = false;
    out.innerHTML = '<h3>Votre moyenne de bagrout</h3><p class="big">' + avg.toFixed(2) + ' <span class="g">moyenne pondérée, sans bonus</span></p>' +
      '<ul><li>Avec le bonus courant dans les universités : <b>' + avgB.toFixed(2) + '</b></li><li>' + n + ' matières, ' + su + ' unités d’étude' + (su < 21 ? ' (il en faut au moins 21 pour un bagrout complet)' : '') + '.</li></ul>';
    if (firstUse) { firstUse = false; try { window.toolUsed && window.toolUsed('limudim_bagrut', { how: 'calc' }); } catch (e) {} }
  }
  load().forEach(row);
  tb.addEventListener('input', calc); tb.addEventListener('change', calc);
  tb.addEventListener('click', function (e) { if (e.target.classList.contains('bg-x')) { e.target.parentNode.remove(); calc(); } });
  document.getElementById('bg-add').addEventListener('click', function () { row(['', 2, '']); tb.lastChild.querySelector('.bg-s').focus(); });
  document.getElementById('bg-reset').addEventListener('click', function () { tb.innerHTML = ''; DEF.forEach(row); calc(); });
  calc();
})();
