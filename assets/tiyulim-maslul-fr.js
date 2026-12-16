(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ms-form')) return;
  var KEY = 'kelim-tiyulim-maslul-fr', TOOL = 'tiyulim_maslul';
  function inDays(n) { var d = new Date(Date.now() + n * 86400000); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var uid = 0; function nid(p) { uid++; return p + Date.now().toString(36) + uid; }
  function stops(a) { return a.map(function (r) { return { id: nid('s'), t: r[0], what: r[1], note: r[2] || '' }; }); }
  var st = { demo: 1, theme: 'zayit', title: 'Voyage en famille en Galilée', days: [
    { id: 'd1', title: 'Premier jour : Nahal Amoud', date: inDays(21), driver: 'Moché (voiture 7 places), Dana', bring: 'Eau, chapeau, maillot de bain, déjeuner', items: stops([
      ['07:00', 'Départ de la maison', 'Parking du centre communautaire'], ['09:30', 'Pause café et prière du voyageur', 'Station-service du carrefour'], ['10:30', 'Randonnée du Nahal Amoud inférieur', 'Environ 3 h, adapté aux enfants'],
      ['13:30', 'Déjeuner au bord de l’eau', ''], ['16:00', 'Arrivée au gîte', 'Téléphone du lieu dans le groupe'], ['19:30', 'Barbecue et soirée de chants', 'Recueil de chants imprimé']]) },
    { id: 'd2', title: 'Deuxième jour : Safed et retour', date: inDays(22), driver: 'Dana, Avi', bring: 'Vêtements pudiques pour la vieille ville, petite monnaie', items: stops([
      ['08:30', 'Petit-déjeuner et départ du gîte', ''], ['10:00', 'Vieille ville de Safed', 'Ruelle des galeries et synagogues'], ['13:00', 'Déjeuner en ville', ''],
      ['15:00', 'Départ pour la maison', ''], ['18:00', 'Arrivée à la maison, avec l’aide de D.ieu', '']]) }
  ] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.days) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function heb(s) { if (!s) return ''; var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  var DOW = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
  function dow(s) { if (!s) return ''; var p = s.split('-'); return DOW[new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('ms-demo').hidden = true; } }
  function sortDay(d) { d.items.sort(function (a, b) { return (a.t || '99') < (b.t || '99') ? -1 : (a.t || '99') > (b.t || '99') ? 1 : 0; }); }
  function day(id) { for (var i = 0; i < st.days.length; i++) if (st.days[i].id === id) return st.days[i]; }
  function drawList() {
    $('ms-days').innerHTML = st.days.length ? st.days.map(function (d, i) {
      sortDay(d);
      return '<div class="ty-day" data-day="' + d.id + '"><div class="hd"><input type="text" data-f="title" maxlength="60" value="' + esc(d.title) + '" placeholder="Jour ' + (i + 1) + ' du voyage" aria-label="Nom du jour">' +
        '<input type="date" data-f="date" value="' + esc(d.date) + '" aria-label="Date"><button class="ty-mini" type="button" data-dday="1" aria-label="Supprimer le jour">✕</button></div>' +
        '<div class="meta"><input type="text" data-f="driver" maxlength="80" value="' + esc(d.driver) + '" placeholder="Qui conduit" aria-label="Qui conduit"><input type="text" data-f="bring" maxlength="120" value="' + esc(d.bring) + '" placeholder="Ce qu’on emporte" aria-label="Ce qu’on emporte"></div>' +
        d.items.map(function (r) {
          return '<div class="ty-row" data-id="' + r.id + '"><input type="time" data-s="t" value="' + esc(r.t) + '" aria-label="Heure">' +
            '<input type="text" data-s="what" maxlength="70" value="' + esc(r.what) + '" placeholder="Étape : où et quoi faire" aria-label="Étape">' +
            '<span></span><input class="who" type="text" data-s="note" maxlength="70" value="' + esc(r.note) + '" placeholder="Remarque (facultatif)" aria-label="Remarque">' +
            '<div class="acts"><button type="button" data-del="1">Supprimer</button></div></div>';
        }).join('') +
        '<div class="ty-tools" style="margin-top:.3rem"><button class="btn btn-line btn-sm" type="button" data-addstop="1">+ Étape</button></div></div>';
    }).join('') : '<p class="ty-empty">Pas encore de jours. Ajoutez le premier.</p>';
  }
  var text = '';
  function drawCard() {
    $('ms-demo').hidden = !st.demo;
    var c = $('ms-card');
    c.className = 'ty-card t-' + (st.theme || 'lavan');
    [].forEach.call($('ms-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === st.theme); });
    var days = st.days.filter(function (d) { return d.title || d.items.some(function (r) { return r.what; }); });
    c.innerHTML = '<h3>' + esc(st.title || 'Notre itinéraire') + '</h3><p class="s2">' + (days.length ? days.length + (days.length > 1 ? ' jours' : ' jour') : 'Itinéraire') + (days[0] && days[0].date ? ' · ' + heb(days[0].date) + (days.length > 1 && days[days.length - 1].date ? '–' + heb(days[days.length - 1].date) : '') : '') + '</p>' +
      (days.length ? days.map(function (d, i) {
        var items = d.items.filter(function (r) { return r.what; });
        var mt = [d.driver ? '🚗 Conducteurs : ' + d.driver : '', d.bring ? '🎒 À emporter : ' + d.bring : ''].filter(Boolean);
        return '<div class="day"><h4>' + esc(d.title || 'Jour ' + (i + 1) + ' du voyage') + (d.date ? ' <small>(' + esc(dow(d.date)) + ', ' + heb(d.date) + ')</small>' : '') + '</h4>' +
          (mt.length ? '<p class="mt">' + mt.map(esc).join(' · ') + '</p>' : '') +
          '<table><tbody>' + (items.length ? items.map(function (r) { return '<tr><td class="rl">' + esc(r.t) + '</td><td>' + esc(r.what) + '</td><td class="nt">' + esc(r.note) + '</td></tr>'; }).join('') : '<tr><td colspan="3">Pas encore d’étapes</td></tr>') + '</tbody></table></div>';
      }).join('') : '<p class="s2">Pas encore de jours</p>') +
      '<p class="ft">Bon voyage et bonne route, avec l’aide de D.ieu</p>';
    text = '*' + (st.title || 'Notre itinéraire') + '*\n' +
      days.map(function (d, i) {
        var items = d.items.filter(function (r) { return r.what; });
        return '\n*' + (d.title || 'Jour ' + (i + 1) + ' du voyage') + '*' + (d.date ? ' (' + dow(d.date) + ', ' + heb(d.date) + ')' : '') +
          (d.driver ? '\n🚗 Conducteurs : ' + d.driver : '') + (d.bring ? '\n🎒 À emporter : ' + d.bring : '') + '\n' +
          items.map(function (r) { return (r.t ? r.t + ' – ' : '') + r.what + (r.note ? ' (' + r.note + ')' : ''); }).join('\n');
      }).join('\n') + '\n\nBon voyage et bonne route, avec l’aide de D.ieu';
    $('ms-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function draw() { drawList(); drawCard(); }
  $('ms-title').value = st.title || '';
  $('ms-title').addEventListener('input', function () { st.title = this.value.trim(); undemo(); save(); drawCard(); });
  $('ms-form').addEventListener('submit', function (e) { e.preventDefault(); });
  var box = $('ms-days');
  box.addEventListener('input', function (e) {
    var dEl = e.target.closest('[data-day]'); if (!dEl) return;
    var d = day(dEl.getAttribute('data-day')); if (!d) return;
    var f = e.target.getAttribute('data-f'), s = e.target.getAttribute('data-s');
    if (f) d[f] = e.target.value;
    else if (s) { var row = e.target.closest('[data-id]'), id = row && row.getAttribute('data-id'); d.items.forEach(function (r) { if (r.id === id) r[s] = e.target.value; }); }
    else return;
    undemo(); save(); drawCard();
  });
  box.addEventListener('change', function (e) { if (e.target.getAttribute('data-s') === 't') drawList(); });
  box.addEventListener('click', function (e) {
    var dEl = e.target.closest('[data-day]'); if (!dEl) return;
    var d = day(dEl.getAttribute('data-day')); if (!d) return;
    if (e.target.closest('[data-dday]')) {
      if (d.items.some(function (r) { return r.what; }) && !confirm('Supprimer « ' + (d.title || 'ce jour') + ' » avec toutes ses étapes ?')) return;
      st.days = st.days.filter(function (x) { return x !== d; });
    } else if (e.target.closest('[data-addstop]')) {
      var last = d.items.length ? d.items[d.items.length - 1].t : '', t = '';
      if (last) { var p = last.split(':'), m = (+p[0]) * 60 + (+p[1]) + 60; t = ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
      var id = nid('s'); d.items.push({ id: id, t: t, what: '', note: '' }); undemo(); save(); draw();
      var el = document.querySelector('#ms-days [data-id="' + id + '"] [data-s="what"]'); if (el) el.focus();
      used('add'); return;
    } else if (e.target.closest('[data-del]')) {
      var row = e.target.closest('[data-id]'), sid = row && row.getAttribute('data-id');
      d.items = d.items.filter(function (r) { return r.id !== sid; });
    } else return;
    undemo(); save(); draw();
  });
  $('ms-dadd').addEventListener('click', function () {
    var prev = st.days[st.days.length - 1], date = '';
    if (prev && prev.date) { var p = prev.date.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2] + 1); date = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); }
    var id = nid('d');
    st.days.push({ id: id, title: '', date: date, driver: '', bring: '', items: [{ id: nid('s'), t: '08:00', what: '', note: '' }] }); undemo(); save(); draw();
    var el = document.querySelector('#ms-days [data-day="' + id + '"] [data-f="title"]'); if (el) el.focus();
    used('add_day');
  });
  $('ms-demo-x').addEventListener('click', function () { st = { demo: 0, theme: st.theme, title: '', days: [{ id: nid('d'), title: '', date: '', driver: '', bring: '', items: [{ id: nid('s'), t: '08:00', what: '', note: '' }] }] }; $('ms-title').value = ''; save(); draw(); });
  $('ms-theme').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.theme = b.getAttribute('data-t'); save(); drawCard(); });
  $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
  $('ms-wa').addEventListener('click', function () { used('wa'); });
  $('ms-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 1800); }).catch(function () {});
  });
  draw();
})();
