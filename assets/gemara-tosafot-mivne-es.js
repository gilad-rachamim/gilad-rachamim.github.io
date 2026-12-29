/* מסע הגמרא – שלבי התוספות */
(function () {
  var app = document.getElementById('gm-app'); if (!app || !window.GM) return; var S = GM.S;
  var hud = GM.el('div'), main = GM.el('div'); app.appendChild(hud); app.appendChild(main); GM.hud(hud);
  var M = [], ch = null;
  var R = { dh: 'Primeras palabras (dibur hamatjil)', shita: 'Presentación de una explicación', kushya: 'Objeción', raaya: 'Prueba', teretz: 'Respuesta', dchiya: 'Rechazo', teretz2: 'Segunda respuesta', maskana: 'Conclusión' };
  var CL = { dh: 'mishna', shita: 'amora', kushya: 'kushya', raaya: 'raya', teretz: 'teruts', dchiya: 'dchiya', teretz2: 'teruts', maskana: 'maskana' };
  function rb(r) { return '<span class="gm-role r-' + CL[r] + '">' + R[r] + '</span>'; }
  function flow(s) { return '<div class="gm-flow">' + s.units.map(function (u) { return rb(u.r); }).join(' ← ') + '</div>'; }
  function sg(id) { return M.filter(function (s) { return s.id === id; })[0]; }
  function home() {
    var ex = M[0];
    var h = '<div class="gm-card"><h2>💡 Ejemplo resuelto</h2><p class="gm-note">' + GM.esc(ex.sh) + '</p>' + ex.units.map(function (u) { return '<div class="gm-un">' + rb(u.r) + '<div class="t">' + GM.esc(u.t) + '</div></div>'; }).join('') + '<p><b>En una línea:</b> ' + GM.esc(ex.sum) + '</p></div>';
    h += '<div class="gm-card"><h2>🧩 Ahora usted</h2><p>Elija un Tosafot (del más fácil al más difícil) e identifique la naturaleza de cada segmento: objeción, respuesta, prueba u otra.</p><div class="gm-opts">';
    M.forEach(function (s) { h += '<button type="button" class="gm-opt" data-id="' + s.id + '">' + (S.units['tz_' + s.id] ? '✅ ' : '') + GM.esc(s.title) + '<br><small>' + GM.esc(s.sh) + '</small></button>'; });
    main.innerHTML = h + '</div></div>';
    Array.prototype.forEach.call(main.querySelectorAll('[data-id]'), function (b) { b.onclick = function () { stage(+b.getAttribute('data-id')); window.scrollTo(0, 0); }; });
  }
  function stage(id) {
    var s = sg(id); GM.ev('gemara_tosmivne_stage', { id: id });
    var h = '<div class="gm-card"><h2>' + GM.esc(s.title) + '</h2><p class="gm-note">' + GM.esc(s.sh) + ' · <a href="' + GM.sefaria(s.ref) + '" target="_blank" rel="noopener">abrir en Sefaria</a></p><p><b>Para cada segmento, elija su función. Busque la palabra clave al comienzo.</b></p>';
    s.units.forEach(function (u, i) {
      h += '<div class="gm-un" id="u' + i + '"><div class="t"><b>' + (i + 1) + '.</b> ' + GM.esc(u.t) + '</div><select data-i="' + i + '" aria-label="Función del segmento ' + (i + 1) + '"><option value="">Elija una función…</option>' + Object.keys(R).map(function (r) { return '<option value="' + r + '">' + R[r] + '</option>'; }).join('') + '</select><div class="gm-w2 gm-note" id="w' + i + '"></div></div>';
    });
    h += '<div class="gm-row"><button class="gm-btn g" id="gm-ck" type="button">✔️ Comprobar</button><button class="gm-btn l" id="gm-bk" type="button">← Lista</button></div><div id="gm-res" role="status" aria-live="polite"></div></div>';
    main.innerHTML = h;
    GM.$('#gm-bk', main).onclick = home;
    GM.$('#gm-ck', main).onclick = function () {
      var btn = GM.$('#gm-ck', main), good = 0, tot = s.units.length;
      s.units.forEach(function (u, i) {
        var box = GM.$('#u' + i, main), inp = box.querySelector('select'), ok = inp.value === u.r;
        if (ok) good++; box.className = 'gm-un ' + (ok ? 'ok' : 'bad'); inp.disabled = true;
        GM.$('#w' + i, main).textContent = (ok ? '✅ ' : '❌ La respuesta: ' + R[u.r] + '. ') + u.w;
      });
      btn.disabled = true;
      var pc = Math.round(good * 100 / tot), xp = Math.round(pc / 5); GM.snd(pc >= 70 ? 'win' : 'bad'); if (pc >= 70) GM.confetti(); GM.addXp(xp, 'tosmivne', btn);
      if (pc >= 60) S.units['tz_' + id] = 1; GM.save(); GM.hud();
      var r = GM.$('#gm-res', main);
      r.innerHTML = '<div class="gm-fb ' + (pc >= 70 ? 'ok' : 'bad') + '"><b>' + good + ' de ' + tot + ' (' + pc + '%)</b> · +' + xp + ' puntos</div><h3>El desarrollo</h3>' + flow(s) + '<p><b>El resumen en una línea:</b> ' + GM.esc(s.sum) + '</p><div class="gm-row" id="gm-end"></div>';
      var end = GM.$('#gm-end', r), nx = M[M.indexOf(s) + 1];
      if (nx) { var n = GM.el('button', 'gm-btn g', 'Siguiente Tosafot ←'); n.type = 'button'; n.onclick = function () { stage(nx.id); window.scrollTo(0, 0); }; end.appendChild(n); }
      GM.chEnd(end, 'tosmivne', '/limudim/gemara/tosafot-mivne/', { id: id }, pc, 'Las etapas del Tosafot');
      if (ch && ch.id === id) { GM.chScore(ch, pc, end); ch = null; }
    };
  }
  GM.load('tosafot-mivne').then(function (d) { M = d; ch = GM.chBanner(app, 'tosmivne'); if (ch && ch.id) return stage(ch.id); home(); });
})();
