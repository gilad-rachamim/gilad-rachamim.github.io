// SPDX-License-Identifier: GPL-3.0-or-later
// נר של חסד: מעשה טוב משפחתי קטן לכל לילה של חנוכה. בכל לילה שלוש הצעות לבחירה,
// מסמנים "עשינו" ונר נדלק בחנוכייה. הכול נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ch-app')) return;
  var KEY = 'kodesh-chanuka-chesed';
  var NUM = ['', '1', '2', '3', '4', '5', '6', '7', '8'];
  var DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
  // [נושא הלילה, [שלוש הצעות]]
  var N = [
    ['La lumière à la maison', ['Chacun dit merci à chaque membre de la maison, en une phrase.', 'On met la table ensemble et on prépare l’allumage.', 'On écrit un petit mot « je t’aime » et on le cache pour l’un des membres de la maison.']],
    ['Papi et Mamie', ['On appelle Papi et Mamie et on leur chante une chanson de Hanouka.', 'On leur envoie une photo de la ‘hanoukia allumée avec des vœux.', 'On leur fait un dessin, envoyé ou apporté à la prochaine visite.']],
    ['Les voisins', ['On apporte à un voisin un beignet ou une galette avec un mot « Joyeuse Hanouka ».', 'On demande à un voisin âgé s’il a besoin d’aide pour ses courses.', 'On prépare une carte de vœux pour l’immeuble et on l’affiche à l’entrée.']],
    ['Ceux qui sont seuls', ['On appelle quelqu’un qui vit seul pour prendre de ses nouvelles.', 'On invite une personne seule à l’allumage ou à un repas.', 'On envoie un message chaleureux à quelqu’un à qui on n’a pas parlé depuis longtemps.']],
    ['La tsedaka', ['Chacun met dans la boîte de tsedaka une pièce de son argent de Hanouka.', 'On choisit ensemble un jeu ou un vêtement inutilisé et on le donne à qui en a besoin.', 'On achète une denrée alimentaire et on l’apporte à la collecte de la communauté.']],
    ['Les soldats et leurs familles', ['On écrit une lettre de remerciement à un soldat ou une soldate.', 'On dessine pour les soldats et on envoie par l’école ou la communauté.', 'On aide une famille dont le père ou la mère est en milouïm : un gâteau, un jeu avec les enfants, un message chaleureux.']],
    ['Une parole gentille', ['Chacun écrit un compliment à l’enseignant, à la jardinière ou au moniteur.', 'Une soirée sans médire de personne – qui réussit reçoit un beignet.', 'Chacun dit quelque chose de bien sur son voisin de table.']],
    ['La lumière pour le monde', ['On sort ensemble ramasser les déchets dans le jardin ou dans la rue.', 'On partage une recette de famille avec des amis ou des voisins.', 'On s’assied ensemble et on raconte : quel acte de bonté de la semaine avons-nous préféré ?']]
  ];
  var st = { done: {}, pick: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.done = sv.done || {}; st.pick = sv.pick || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var first = null;
  function firstEvening(H, now) {
    var hy = new H.HDate(now).getFullYear();
    var f = noon(new H.HDate(24, H.months.KISLEV, hy).greg());
    if (add(f, 8) < noon(now)) f = noon(new H.HDate(24, H.months.KISLEV, hy + 1).greg());
    return f;
  }
  function tonight() {
    if (!first) return 0;
    var d = Math.round((noon(new Date()) - first) / 864e5) + 1;
    return d >= 1 && d <= 8 ? d : 0;
  }
  function menorah() {
    var h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (st.done[i] ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function count() { var c = 0; for (var i = 1; i <= 8; i++) if (st.done[i]) c++; return c; }

  function draw() {
    var t = tonight(), c = count();
    $('ch-top').innerHTML = menorah() + '<p class="ch-cnt"><b>' + c + '</b> bougies de bonté sur 8' + (c === 8 ? ' – bravo ! 🕎' : '') + '</p>' +
      (t ? '<p class="cn-sm">Ce soir : bougie n°' + NUM[t] + '</p>' : (first && noon(new Date()) < first ? '<p class="cn-sm">On commence avec la première bougie,' + DAYS[first.getDay()] + ' ' + first.getDate() + '.' + (first.getMonth() + 1) + ' au soir</p>' : ''));
    var h = '';
    for (var n = 1; n <= 8; n++) {
      var p = st.pick[n] || 0, idea = N[n - 1][1][p], dt = first ? add(first, n - 1) : null;
      h += '<article class="ch-n' + (n === t ? ' now' : '') + (st.done[n] ? ' done' : '') + '" id="n' + n + '">' +
        '<p class="ch-k">Bougie n°' + NUM[n] + (dt ? ' · ' + DAYS[dt.getDay()] + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1) : '') + (n === t ? ' · <b>Ce soir</b>' : '') + '</p>' +
        '<h3>' + esc(N[n - 1][0]) + '</h3><p class="ch-idea">' + esc(idea) + '</p>' +
        '<div class="ch-act no-print"><button type="button" class="btn btn-sm ' + (st.done[n] ? 'btn-gold' : 'btn-line') + '" data-done="' + n + '">' + (st.done[n] ? '✓ C’est fait !' : 'C’est fait') + '</button>' +
        '<button type="button" class="btn btn-sm btn-line" data-next="' + n + '">Autre idée</button>' +
        '<a class="btn btn-sm btn-line" target="_blank" rel="noopener" data-wa="' + n + '" href="https://wa.me/?text=' + encodeURIComponent('Bougie de bonté – bougie n°' + NUM[n] + ' de Hanouka 🕎\n' + idea + '\n\nUne petite bonne action pour chaque soir, en famille :\n' + location.origin + '/kodesh/chanuka/chesed/') + '"><svg class="ic"><use href="#wa"/></svg> Partager</a></div></article>';
    }
    $('ch-app').innerHTML = h;
    [].forEach.call(document.querySelectorAll('[data-done]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-done'); st.done[n] = !st.done[n]; save(); draw(); if (st.done[n] && window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'add' }); };
    });
    [].forEach.call(document.querySelectorAll('[data-next]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-next'); st.pick[n] = ((st.pick[n] || 0) + 1) % 3; save(); draw(); };
    });
    [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'wa' }); }; });
  }
  $('ch-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'print' }); window.print(); };
  $('ch-reset').onclick = function () { if (confirm('Effacer les coches et recommencer ?')) { st = { done: {}, pick: {} }; save(); draw(); } };

  draw();
  (function wait() {
    if (window.hebcal) { try { first = firstEvening(window.hebcal, new Date()); } catch (e) {} draw(); var m = /^#n(\d)$/.exec(location.hash); var t = m ? +m[1] : tonight(); if (t && $('n' + t) && location.hash) $('n' + t).scrollIntoView(); }
    else setTimeout(wait, 120);
  })();
})();
