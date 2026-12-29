(function () {
  var $ = function (r, s) { return r.querySelector(s); };
  var $$ = function (r, s) { return [].slice.call(r.querySelectorAll(s)); };
  var rnd = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function press(r, sel, b) { $$(r, sel).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
  function wa(text) { window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + location.href.split('?')[0]), '_blank', 'noopener'); }
  function on(r, fn) { r.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && r.contains(b)) fn(b); }); }

  /* מצפן ופלס: חיישני הטלפון */
  function sensor(cb, msg) {
    var got = false;
    function go() {
      var name = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
      window.addEventListener(name, function (e) { if (e.beta === null && e.alpha === null) return; got = true; cb(e); });
      setTimeout(function () { if (!got) msg('Aucune donnée reçue du capteur. Un ordinateur n’en a pas : ouvrez la page sur votre téléphone.'); }, 2500);
    }
    var D = window.DeviceOrientationEvent;
    if (D && D.requestPermission) D.requestPermission().then(function (s) { if (s === 'granted') go(); else msg('L’accès au capteur a été refusé. Actualisez la page et autorisez-le.'); }).catch(function () { msg('Impossible de demander l’autorisation. Actualisez la page et autorisez l’accès.'); });
    else if (D) go(); else msg('Ce navigateur ne prend pas en charge les capteurs de mouvement.');
  }

  var DIRS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'];
  var dirName = function (d) { return DIRS[Math.round(d / 45) % 8]; };

  function sunAzimuth(date, lat, lon) {
    var rad = Math.PI / 180, d = date.getTime() / 86400000 - 10957.5;
    var g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
    var L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = 23.439 * rad;
    var ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
    var st = (18.697374558 + 24.06570982441908 * d) % 24, H = (st * 15 + lon) * rad - ra, p = lat * rad;
    var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(p) - Math.tan(dec) * Math.cos(p)) / rad + 180;
    var alt = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H)) / rad;
    return { az: (az + 360) % 360, alt: alt };
  }

  function compass(r) {
    var out = $(r, '[data-out]'), dial = $(r, '[data-dial]'), say = function (t) { $(r, '[data-msg]').textContent = t; };
    function sun(lat, lon, where) {
      var s = sunAzimuth(new Date(), lat, lon);
      $(r, '[data-sun]').textContent = s.alt < 0 ? 'Le soleil est actuellement sous l’horizon ' + where + ', on ne peut donc pas s’orienter avec lui.' :
        'En ce moment ' + where + ', le soleil est en direction de ' + Math.round(s.az) + '° (' + dirName(s.az) + '). Face au soleil, le nord se trouve à ' + Math.round((360 - s.az) % 360) + '° sur votre droite.';
    }
    sun(31.778, 35.235, 'à Jérusalem');
    on(r, function (b) {
      if (b.hasAttribute('data-start')) sensor(function (e) {
        var h = typeof e.webkitCompassHeading === 'number' ? e.webkitCompassHeading : (360 - e.alpha) % 360;
        out.textContent = Math.round(h) + '° ' + dirName(h);
        dial.style.transform = 'rotate(' + (-h) + 'deg)';
        say('Tenez le téléphone à plat, loin du métal et des aimants.');
      }, say);
      else if (b.hasAttribute('data-here') && navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { sun(p.coords.latitude, p.coords.longitude, 'chez vous'); }, function () { say('Localisation refusée : on reste sur Jérusalem.'); });
    });
  }

  function level(r) {
    var zero = { b: 0, g: 0 }, last = { b: 0, g: 0 }, say = function (t) { $(r, '[data-msg]').textContent = t; };
    function paint() {
      var b = last.b - zero.b, g = last.g - zero.g;
      $(r, '[data-bub]').style.transform = 'translate(' + Math.max(-45, Math.min(45, -g)) * 2.4 + 'px,' + Math.max(-45, Math.min(45, -b)) * 2.4 + 'px)';
      $(r, '[data-out]').textContent = 'En largeur ' + g.toFixed(1) + '° · en longueur ' + b.toFixed(1) + '°';
      var m = Math.max(Math.abs(g), Math.abs(b));
      $(r, '[data-slope]').textContent = m < 0.6 ? '✅ Droit' : 'Pente de ' + (Math.tan(m * Math.PI / 180) * 100).toFixed(1) + '% sur l’axe le plus incliné';
    }
    on(r, function (x) {
      if (x.hasAttribute('data-start')) sensor(function (e) { last = { b: e.beta || 0, g: e.gamma || 0 }; paint(); say('Posez le téléphone sur la surface, sans coque épaisse.'); }, say);
      else if (x.hasAttribute('data-zero')) { zero = { b: last.b, g: last.g }; paint(); say('Étalonnage fait sur la position actuelle.'); }
      else if (x.hasAttribute('data-reset')) { zero = { b: 0, g: 0 }; paint(); say('Étalonnage réinitialisé.'); }
    });
  }

  function memory(r) {
    var sets = JSON.parse(r.dataset.sets), size = 8, set = Object.keys(sets)[0], two = false, open = [], found, moves, turn, score, start, lock;
    var board = $(r, '[data-board]'), msg = $(r, '[data-msg]');
    function status() { msg.textContent = two ? 'Tour du joueur ' + (turn + 1) + ' · Joueur 1 : ' + score[0] + ' · Joueur 2 : ' + score[1] : 'Coups : ' + moves + ' · Paires : ' + found + ' sur ' + size; }
    function deal() {
      var p = shuffle(sets[set].slice()).slice(0, size), cards = shuffle(p.concat(p));
      board.innerHTML = cards.map(function (c, i) { return '<button type="button" data-card="' + esc(c) + '" aria-label="Carte ' + (i + 1) + '">?</button>'; }).join('');
      open = []; found = 0; moves = 0; turn = 0; score = [0, 0]; start = 0; lock = false; status();
    }
    on(r, function (b) {
      if (b.hasAttribute('data-size')) { size = +b.dataset.size; press(r, '[data-size]', b); deal(); }
      else if (b.hasAttribute('data-set')) { set = b.dataset.set; press(r, '[data-set]', b); deal(); }
      else if (b.hasAttribute('data-two')) { two = b.dataset.two === '1'; press(r, '[data-two]', b); deal(); }
      else if (b.hasAttribute('data-again')) deal();
      else if (b.hasAttribute('data-card')) {
        if (lock || b.classList.contains('up')) return;
        start = start || Date.now(); b.classList.add('up'); b.textContent = b.dataset.card; open.push(b);
        if (open.length < 2) return;
        moves++;
        if (open[0].dataset.card === open[1].dataset.card) {
          found++; score[turn]++; open = []; status();
          if (found === size) msg.textContent = two ? (score[0] === score[1] ? 'Égalité !' : 'Victoire du joueur ' + (score[0] > score[1] ? 1 : 2) + '!') : 'Bravo ! ' + moves + ' coups en ' + Math.round((Date.now() - start) / 1000) + ' secondes.';
        } else {
          lock = true; setTimeout(function () { open.forEach(function (x) { x.classList.remove('up'); x.textContent = '?'; }); open = []; lock = false; if (two) turn = 1 - turn; status(); }, 900);
        }
      }
    });
    deal();
  }

  function eretz(r) {
    var letters = 'ABCDEFGHIJLMNOPRSTV'.split(''), used = [], letter = '', left = 0, timer;
    var say = function (t) { $(r, '[data-msg]').textContent = t; };
    function total() { $(r, '[data-total]').textContent = $$(r, 'td select').reduce(function (s, x) { return s + +x.value; }, 0); }
    function tick() { $(r, '[data-time]').textContent = left; if (left <= 0) { clearInterval(timer); say('Temps écoulé ! Comparez vos réponses et comptez les points.'); } left--; }
    r.addEventListener('change', total);
    on(r, function (b) {
      if (b.hasAttribute('data-go')) {
        var free = letters.filter(function (l) { return used.indexOf(l) < 0; });
        if (!free.length) { used = []; free = letters; }
        letter = rnd(free); used.push(letter);
        $(r, '[data-letter]').textContent = letter;
        $$(r, 'input[type=text]').forEach(function (i) { i.value = ''; });
        $$(r, 'td select').forEach(function (s) { s.value = '0'; }); total();
        clearInterval(timer); left = +$(r, '[data-secs]').value; tick(); timer = setInterval(tick, 1000);
        say('Écrivez un mot commençant par la lettre ' + letter + ' dans chaque catégorie.');
      } else if (b.hasAttribute('data-stop')) { clearInterval(timer); say('Stop ! Comparez vos réponses et comptez les points.'); }
      else if (b.hasAttribute('data-share')) wa('On joue au petit bac ? Ma lettre : ' + (letter || '?'));
      else if (b.hasAttribute('data-print')) window.print();
    });
  }

  function letterList(r) {
    on(r, function (b) {
      if (b.hasAttribute('data-l')) { press(r, '[data-l]', b); $$(r, '[data-row]').forEach(function (x) { x.hidden = !!b.dataset.l && x.dataset.row !== b.dataset.l; }); }
      else if (b.hasAttribute('data-print')) window.print();
    });
  }

  function truth(r) {
    var data = JSON.parse(r.dataset.q), group = Object.keys(data)[0], used = {}, turn = -1, text = '';
    var box = $(r, '[data-pick]');
    function pick(kind) {
      var k = group + kind, list = data[group][kind];
      used[k] = used[k] && used[k].length < list.length ? used[k] : [];
      var i; do { i = Math.floor(Math.random() * list.length); } while (used[k].indexOf(i) > -1);
      used[k].push(i);
      var names = $(r, '[data-names]').value.split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
      var who = names.length ? names[turn = (turn + 1) % names.length] + ', ' : '';
      text = (kind === 't' ? 'Vérité : ' : 'Action : ') + list[i];
      box.textContent = who + text; box.hidden = false;
    }
    on(r, function (b) {
      if (b.hasAttribute('data-group')) { group = b.dataset.group; press(r, '[data-group]', b); box.hidden = true; }
      else if (b.hasAttribute('data-kind')) pick(b.dataset.kind === 'r' ? rnd(['t', 'd']) : b.dataset.kind);
      else if (b.hasAttribute('data-share')) wa(text || 'Action ou vérité');
    });
  }

  function love(r) {
    var text = '';
    on(r, function (b) {
      if (b.hasAttribute('data-share')) return wa(text || 'Calculateur d’amour');
      var a = $(r, '#g5-a').value.trim(), c = $(r, '#g5-b').value.trim(), box = $(r, '[data-pick]');
      box.hidden = false;
      if (!a || !c) { box.textContent = 'Écrivez deux prénoms.'; return; }
      var s = [a, c].sort().join('+'), h = 7, i;
      for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003;
      var p = 40 + h % 61;
      var t = p > 90 ? 'Un couple de légende' : p > 75 ? 'Il y a là quelque chose de beau' : p > 60 ? 'Avec un peu d’efforts, ça va s’épanouir' : 'Les contraires s’attirent, et il faudra beaucoup se parler';
      text = a + ' et ' + c + ': ' + p + '% – ' + t;
      box.innerHTML = '<b style="font-size:2.4rem">' + p + '%</b><br>' + esc(a) + ' et ' + esc(c) + ' – ' + t + '<br><small>Juste pour s’amuser.</small>';
    });
  }

  function dinner(r) {
    var items = $$(r, '.g4-list li'), kind = '', tag = '', box = $(r, '[data-pick]'), text = '';
    function vis() { return items.filter(function (l) { return !l.hidden; }); }
    function paint() {
      items.forEach(function (l) { l.hidden = !((!kind || l.dataset.cat === kind) && (!tag || l.dataset.tags.indexOf(tag) > -1)); });
      $(r, '[data-count]').textContent = vis().length + ' idées';
    }
    var nm = function (l) { return $(l, '.t').textContent; }, need = function (l) { return $(l, 'span').textContent; };
    on(r, function (b) {
      if (b.hasAttribute('data-kind')) { kind = b.dataset.kind; press(r, '[data-kind]', b); paint(); }
      else if (b.hasAttribute('data-tag')) { tag = tag === b.dataset.tag ? '' : b.dataset.tag; press(r, '[data-tag]', tag ? b : null); paint(); }
      else if (b.hasAttribute('data-rand') || b.hasAttribute('data-week')) {
        var pool = shuffle(vis()); if (!pool.length) return;
        var days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi'];
        var list = b.hasAttribute('data-rand') ? [['', pool[0]]] : pool.slice(0, 5).map(function (l, i) { return [days[i], l]; });
        text = list.map(function (x) { return (x[0] ? 'Le ' + x[0] + ': ' : '') + nm(x[1]) + ' (' + need(x[1]) + ')'; }).join('\n');
        box.textContent = text; box.style.whiteSpace = 'pre-line'; box.hidden = false;
      } else if (b.hasAttribute('data-share')) wa(text || 'Idées de repas du soir');
    });
    paint();
  }

  function days(r) {
    var a = $(r, '#g5-from'), b2 = $(r, '#g5-to'), text = '';
    var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    var heb = function (d) { try { return new Intl.DateTimeFormat('fr-FR-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d); } catch (e) { return ''; } };
    function calc() {
      if (!a.value || !b2.value) return;
      var x = new Date(a.value + 'T00:00:00Z'), y = new Date(b2.value + 'T00:00:00Z');
      if (x > y) { var t = x; x = y; y = t; }
      var inc = $(r, '#g5-inc').checked ? 1 : 0, n = Math.round((y - x) / 86400000) + inc;
      var work = 0, sat = 0, i, d = new Date(x);
      for (i = 0; i < n && i < 80000; i++) { var w = d.getUTCDay(); if (w < 5) work++; if (w === 6) sat++; d.setUTCDate(d.getUTCDate() + 1); }
      var m = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth() - (y.getUTCDate() < x.getUTCDate() ? 1 : 0);
      text = n + ' jours entre les deux dates';
      $(r, '[data-pick]').innerHTML = '<b style="font-size:2.2rem">' + n + ' jours</b><br>' + Math.floor(n / 7) + ' semaines et ' + (n % 7) + ' jours · ' + m + ' mois complets<br>' + work + ' jours ouvrés (du dimanche au jeudi, hors fêtes) · ' + sat + ' Chabbats<br><small>' + heb(x) + ' ← ' + heb(y) + '</small>';
    }
    var now = new Date(); a.value = iso(now); var next = new Date(now); next.setDate(next.getDate() + 30); b2.value = iso(next);
    r.addEventListener('input', calc);
    on(r, function (btn) {
      if (btn.hasAttribute('data-add')) { var d = new Date(a.value + 'T00:00:00'); d.setDate(d.getDate() + +btn.dataset.add); b2.value = iso(d); calc(); }
      else if (btn.hasAttribute('data-share')) wa(text);
    });
    calc();
  }

  var M = { compass: compass, level: level, memory: memory, eretz: eretz, letters: letterList, truth: truth, love: love, dinner: dinner, days: days };
  $$(document, '[data-g5]').forEach(function (r) { M[r.dataset.g5](r); });
})();
