// Calcul d'ovulation (version francaise de biyutz.js).
(function () {
  'use strict';
  var form = document.getElementById('bz-form'); if (!form) return;
  var KEY = 'bz1', DAY = 864e5;
  var $ = function (id) { return document.getElementById(id); };
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function key(d) { return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function g(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var GM = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  var fmt; try { fmt = new Intl.DateTimeFormat('fr-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  function hp(d) { var o = {}; if (fmt) fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return { day: o.day || '', mon: o.month || '', year: o.year || '' }; }
  function heb(d) { return fmt ? fmt.format(d).replace(/^1 /, '1er ').replace(/\s*A\.\s*M\.$/, '') : ''; }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  $('bz-irr').addEventListener('change', function () { $('bz-reg').hidden = this.checked; $('bz-irrf').hidden = !this.checked; });

  function calc(st) {
    var L = parse(st.d); if (!L) return { err: 'Choisissez le premier jour de vos dernières règles.' };
    var s = st.irr ? +st.s : +st.c, l = st.irr ? +st.l : +st.c;
    if (!(s >= 21 && s <= 40 && l >= 21 && l <= 40)) return { err: 'La durée du cycle doit être comprise entre 21 et 40 jours.' };
    if (s > l) return { err: 'Le cycle le plus court doit être inférieur ou égal au plus long.' };
    return { L: L, s: s, l: l, irr: !!st.irr,
      ov1: add(L, s - 14), ov2: add(L, l - 14),
      f1: add(L, s - 19), f2: add(L, l - 13),
      test: add(L, s - 18), next: add(L, s), next2: add(L, l) };
  }

  var R = null, view = null;
  function marks() {
    var m = {}, cycles = R.irr ? 1 : 6;
    function put(d, c) { var k = key(d); m[k] = m[k] ? m[k] + ' ' + c : c; }
    for (var k = 0; k < cycles; k++) {
      var o = k * R.s;
      put(add(R.L, o), 'p1');
      for (var i = R.s - 18; i < R.s - 14 + (R.l - R.s); i++) put(add(R.L, o + i), 'tst');
      for (i = R.s - 19; i <= R.l - 13; i++) put(add(R.L, o + i), 'fert');
      for (i = R.s - 14; i <= R.l - 14; i++) put(add(R.L, o + i), 'ov');
    }
    return m;
  }
  function cal() {
    var y = view.getFullYear(), mo = view.getMonth(), first = D(y, mo, 1), last = D(y, mo + 1, 0), mk = marks();
    var t = new Date(), tk = key(D(t.getFullYear(), t.getMonth(), t.getDate()));
    var h1 = hp(first), h2 = hp(last);
    var hm = h1.mon === h2.mon ? h1.mon : h1.mon + '–' + h2.mon;
    var h = ['<div class="bz-cal-h"><button type="button" class="btn btn-line btn-sm" data-nav="-1" aria-label="Mois précédent">←</button><b>' + GM[mo] + ' ' + y + '<small>' + hm + ' ' + h2.year + '</small></b><button type="button" class="btn btn-line btn-sm" data-nav="1" aria-label="Mois suivant">→</button></div><div class="bz-grid">'];
    ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'].forEach(function (x) { h.push('<span class="dn">' + x + '</span>'); });
    for (var i = 0; i < first.getDay(); i++) h.push('<span></span>');
    for (var d = 1; d <= last.getDate(); d++) {
      var dt = D(y, mo, d), k = key(dt), c = mk[k] || '';
      if (/\bov\b/.test(c)) c = c.replace(/\b(tst|fert)\b/g, '');
      else if (/\bfert\b/.test(c)) c = c.replace(/\btst\b/g, '') + ' fert';
      h.push('<span class="d ' + c + (k === tk ? ' today' : '') + '"><b>' + d + '</b><small>' + hp(dt).day + '</small></span>');
    }
    h.push('</div>');
    $('bz-cal').innerHTML = h.join('');
  }

  function render(st) {
    var r = calc(st), res = $('bz-res');
    $('bz-err').textContent = r.err || '';
    if (r.err) { res.hidden = true; return; }
    R = r; view = D(r.L.getFullYear(), r.L.getMonth(), 1);
    function day(d) { return '<b>' + g(d) + '</b> <span class="hd">' + WD[d.getDay()] + ' · ' + heb(d) + '</span>'; }
    var h = [];
    h.push('<div class="bz-row bz-ov"><span class="lbl">' + (r.irr ? 'Ovulation estimée : entre' : 'Ovulation estimée') + '</span>' + (r.irr && r.s !== r.l ? day(r.ov1) + '<span class="to">au</span>' + day(r.ov2) : day(r.ov1)) + '</div>');
    h.push('<div class="bz-row bz-fert"><span class="lbl">Jours fertiles</span>' + day(r.f1) + '<span class="to">au</span>' + day(r.f2) + '</div>');
    h.push('<div class="bz-row bz-tst"><span class="lbl">Commencer les tests d\'ovulation</span>' + day(r.test) + '<span class="sub">Jour ' + (r.s - 17) + ' du cycle. Testez chaque jour à la même heure jusqu\'à un résultat positif, selon la notice du kit.</span></div>');
    h.push('<div class="bz-row"><span class="lbl">Prochaines règles prévues</span>' + (r.irr && r.s !== r.l ? day(r.next) + '<span class="to">au</span>' + day(r.next2) : day(r.next)) + '</div>');
    res.querySelector('.bz-out').innerHTML = h.join('');
    res.hidden = false;
    cal();
  }
  $('bz-cal').addEventListener('click', function (e) {
    var b = e.target.closest('[data-nav]'); if (!b || !view) return;
    view = D(view.getFullYear(), view.getMonth() + +b.getAttribute('data-nav'), 1); cal();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = { d: $('bz-date').value, irr: $('bz-irr').checked, c: $('bz-cycle').value, s: $('bz-short').value, l: $('bz-long').value };
    save(st); render(st);
    if (!$('bz-res').hidden) $('bz-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('biyutz_fr', { how: 'calc', irr: st.irr ? 1 : 0 });
  });

  var sv = load();
  if (sv && sv.d) {
    $('bz-date').value = sv.d; $('bz-irr').checked = !!sv.irr; $('bz-cycle').value = sv.c || 28; $('bz-short').value = sv.s || 26; $('bz-long').value = sv.l || 32;
    $('bz-reg').hidden = !!sv.irr; $('bz-irrf').hidden = !sv.irr;
    render(sv);
  }
  window.bzCalc = calc;
})();
