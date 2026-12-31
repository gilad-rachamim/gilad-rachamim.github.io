(function () {
  'use strict';
  var $ = function (r, s) { return r.querySelector(s); };
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var BN = ['Kal', 'Nif\'al', 'Pi\'el', 'Hif\'il', 'Hitpa\'el'];
  var VERBS = {
    'Kal': 'lishmor (garder) sh-m-r,likhtov (écrire) k-t-v,lilmod (apprendre) l-m-d,likpotz (sauter) k-f-tz,le\'ekhol (manger) a-kh-l,lishtot (boire) sh-t-h,liknot (acheter) k-n-h,lakum (se lever) k-v-m,lashir (chanter) sh-y-r,lashevet (s\'asseoir) y-sh-v,lada\'at (savoir) y-d-a,lakachat (prendre) l-k-ch,latet (donner) n-t-n',
    'Nif\'al': 'lehikanes (entrer) k-n-s,lehishaver (se casser) sh-v-r,lehizaher (faire attention) z-h-r,leheradem (s\'endormir) r-d-m,lehipagesh (se rencontrer) p-g-sh,lehilachem (se battre) l-ch-m,lehisha\'er (rester) sh-a-r',
    'Pi\'el': 'ledaber (parler) d-b-r,lesaper (raconter) s-p-r,leshalem (payer) sh-l-m,levakesh (demander) b-k-sh,levashel (cuire) b-sh-l,lenagen (jouer de la musique) n-g-n,letayel (randonner) t-y-l',
    'Hif\'il': 'lehargish (ressentir) r-g-sh,lehadlik (allumer) d-l-k,lehasbir (expliquer) s-b-r,lehazmin (inviter) z-m-n,lehavi (apporter) b-v-a,lehakhin (préparer) k-v-n,lehagia (arriver) n-g-a,lehakir (connaître quelqu\'un) n-k-r',
    'Hitpa\'el': 'lehitlabesh (s\'habiller) l-b-sh,lehitpalel (prier) p-l-l,lehitkasher (appeler) k-sh-r,lehistakel (regarder) s-k-l,lehishtamesh (utiliser) sh-m-sh,lehitzta\'er (être désolé) tz-a-r,lehizdaken (vieillir) z-k-n'
  };
  var SHEM = [];
  BN.forEach(function (b) {
    VERBS[b].split(',').forEach(function (s) {
      var p = s.split(' ');
      SHEM.push({ q: p[0], a: b, o: BN, fixed: true, why: 'Binyan ' + b + ', racine ' + p[1] });
    });
  });
  var Q = function (q, a, others, why) { return { q: q, a: a, o: [a].concat(others), why: why }; };
  var SMI = [
    Q('Comment rendre « beit sefer » (école) défini ?', 'beit ha-sefer (l\'école)', ['ha-beit sefer', 'ha-bayit ha-sefer'], 'L\'article défini ha- n\'est ajouté qu\'au second nom (somekh).'),
    Q('Comment rendre « mekhonat kvisa » (machine à laver) défini ?', 'mechonat ha-kvisah (la machine à laver)', ['ha-mechonat kvisah', 'ha-mekhonah kvisa'], 'L\'article défini ha- est ajouté au second nom (somekh).'),
    Q('Quel est le pluriel de « beit sefer » (école) ?', 'batei sefer (écoles)', ['batei sfarim', 'beit sfarim'], 'Seul le premier nom (nismakh) passe au pluriel.'),
    Q('Quel est le pluriel de « gan yeladim » (jardin d\'enfants) ?', 'ganei yeladim (maternelles)', ['ganim yeladim', 'gan yaldut'], 'Le premier nom, « gan », devient « ganei ».'),
    Q('Quel est le pluriel de « yom huledet » (anniversaire) ?', 'yemei huledet (anniversaires)', ['yom huladot', 'yamim huledet'], '« Yom » est le mot qui se met au pluriel.'),
    Q('Quel est le pluriel de « orekh din » (avocat) ?', 'orchei din (avocats)', ['orekh dinim', 'orkhim din'], 'Le premier nom, « orekh », devient « orkhei ».'),
    Q('« Simlah » (robe) + « Chabbat » à l\'état construit (smikhout) :', 'simlat Shabbat (robe de Chabbat)', ['simlah Chabbat', 'simlah shel shabbatit'], 'Un -ah final du premier nom devient -at.'),
    Q('« Mishkafayim » (lunettes) + « shemesh » (soleil) à l\'état construit :', 'mishkefei shemesh (lunettes de soleil)', ['mishkafayim shemesh', 'mishkafim shemesh'], 'La terminaison « -ayim » devient « -ei ».'),
    Q('Quel est le second nom (somekh) dans « chadar sheinah » (chambre à coucher) ?', 'Sommeil', ['cheder (pièce)', 'Il n\'y a pas de somekh'], 'Le somekh est le second nom.'),
    Q('Quel est le premier nom (nismakh) dans « gag ha-bayit » (le toit de la maison) ?', 'gag (toit)', ['Maison', 'Accueil'], 'Le nismakh est le premier nom.'),
    Q('Quel type de smikhout est « beito shel ha-nasi » (la maison du président) ?', 'Double', ['Moyen', 'Séparé'], 'Il porte un suffixe possessif sur le premier nom et aussi « shel ».'),
    Q('Quel type de smikhout est « ha-bayit shel ha-nasi » (la maison du président) ?', 'Séparé', ['Double', 'Moyen'], 'Deux noms avec « shel » et sans suffixe possessif.'),
    Q('Quelle expression ne peut pas être séparée par « shel » ?', 'beit cholim (hôpital)', ['beit ha-talmid (la maison de l\'élève)', 'kise hamelech (le siège du roi)'], '« Beit cholim » (hôpital) est un composé figé.'),
    Q('Comment rendre définie la chaîne « memale makom sgan nasi » (vice-président par intérim) ?', 'memale makom sgan ha-nasi', ['ha-memale makom sgan nasi', 'memale ha-makom sgan nasi'], 'Seul le dernier mot prend l\'article défini.')
  ];
  var FOTO = [
    Q('Qu\'est-ce qui entre dans la photosynthèse ?', 'Eau, dioxyde de carbone et lumière', ['Oxygène et sucre', 'Azote et lumière'], 'Les réactifs sont l\'eau et le dioxyde de carbone, et l\'énergie provient de la lumière.'),
    Q('Qu\'en sort-il ?', 'Sucre et oxygène', ['Dioxyde de carbone et eau', 'Azote'], 'Les produits sont le glucose et l\'oxygène.'),
    Q('Où, dans la cellule végétale, cela se produit-il ?', 'Dans le chloroplaste', ['Dans le noyau', 'Dans la paroi cellulaire'], 'C\'est là que se trouve la chlorophylle.'),
    Q('D\'où vient l\'oxygène libéré ?', 'De l\'eau', ['Du dioxyde de carbone', 'Du sol'], 'L\'eau est scindée lors de la phase lumineuse.'),
    Q('Quelle couleur la chlorophylle absorbe-t-elle à peine ?', 'Vert', ['Rouge', 'Bleu'], 'C\'est pourquoi les feuilles paraissent vertes.'),
    Q('Qu\'est-ce que le cycle de Calvin ?', 'La fixation du carbone en sucre', ['La scission de l\'eau', 'La respiration de la plante'], 'C\'est là que le dioxyde de carbone est capté.'),
    Q('Que produit la phase lumineuse pour l\'étape suivante ?', 'ATP et NADPH', ['Amidon', 'Azote'], 'Ils transportent l\'énergie nécessaire à la fixation du carbone.'),
    Q('Que permettent les stomates ?', 'L\'entrée du dioxyde de carbone', ['Seule l\'entrée de la lumière', 'La sortie de la chlorophylle'], 'Le carbone pénètre dans la feuille par eux.')
  ];
  var BANK = { shem: SHEM, smichut: SMI, foto: FOTO };

  function quiz(root) {
    var bank = BANK[root.getAttribute('data-g105q')], order, i, ok, done, answered;
    var q = $(root, '[data-q]'), opts = $(root, '[data-opts]'), fb = $(root, '[data-msg]'), score = $(root, '[data-score]');
    function show() {
      if (i >= order.length) { order = shuffle(bank); i = 0; }
      var it = order[i];
      answered = false;
      q.textContent = it.q;
      fb.textContent = '';
      opts.textContent = '';
      (it.fixed ? it.o : shuffle(it.o)).forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = o;
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true; done++;
          var right = o === it.a;
          if (right) ok++;
          all(opts, 'button').forEach(function (x) { if (x.textContent === it.a) x.setAttribute('data-right', ''); });
          fb.textContent = (right ? 'Correct ! ' : 'Pas tout à fait. La réponse : ' + it.a + '. ') + it.why;
          score.textContent = 'Avec les points voyelles : ' + ok + ' sur ' + done;
        });
        opts.appendChild(b);
      });
    }
    function reset() { order = shuffle(bank); i = 0; ok = 0; done = 0; score.textContent = ''; show(); }
    $(root, '[data-next]').addEventListener('click', function () { i++; show(); });
    $(root, '[data-reset]').addEventListener('click', reset);
    reset();
  }

  var STAGE = {
    all: ['Eau, dioxyde de carbone, lumière', 'Chloroplaste', 'L\'énergie lumineuse se transforme en énergie chimique dans le sucre.', 'Sucre, oxygène'],
    light: ['Eau, lumière', 'Membrane des thylakoïdes', 'L\'eau est scindée, et l\'énergie lumineuse est stockée dans des molécules porteuses d\'énergie.', 'Oxygène, ATP, NADPH'],
    calvin: ['Dioxyde de carbone, ATP, NADPH', 'Cycle de Calvin', 'Le carbone est fixé avec l\'aide de l\'enzyme RuBisCO, et le sucre est formé.', 'Sucre']
  };
  function foto(root) {
    var f = ['[data-in]', '[data-where]', '[data-what]', '[data-out]'];
    all(root, '[data-stage]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = STAGE[b.getAttribute('data-stage')];
        all(root, '[data-stage]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        f.forEach(function (sel, n) { $(root, sel).textContent = s[n]; });
      });
    });
    $(root, '[data-print]').addEventListener('click', function () { window.print(); });
  }

  all(document, '[data-g105q]').forEach(quiz);
  all(document, '[data-g105f]').forEach(foto);
})();
