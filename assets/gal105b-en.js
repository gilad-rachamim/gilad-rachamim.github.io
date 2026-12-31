(function () {
  'use strict';
  var $ = function (r, s) { return r.querySelector(s); };
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  var BN = ['Kal', 'Nif\'al', 'Pi\'el', 'Hif\'il', 'Hitpa\'el'];
  var VERBS = {
    'Kal': 'lishmor (to guard) sh-m-r,likhtov (to write) k-t-v,lilmod (to learn) l-m-d,likpotz (to jump) k-f-tz,le\'ekhol (to eat) a-kh-l,lishtot (to drink) sh-t-h,liknot (to buy) k-n-h,lakum (to get up) k-v-m,lashir (to sing) sh-y-r,lashevet (to sit) y-sh-v,lada\'at (to know) y-d-a,lakachat (to take) l-k-ch,latet (to give) n-t-n',
    'Nif\'al': 'lehikanes (to enter) k-n-s,lehishaver (to break) sh-v-r,lehizaher (to be careful) z-h-r,leheradem (to fall asleep) r-d-m,lehipagesh (to meet) p-g-sh,lehilachem (to fight) l-ch-m,lehisha\'er (to stay) sh-a-r',
    'Pi\'el': 'ledaber (to speak) d-b-r,lesaper (to tell) s-p-r,leshalem (to pay) sh-l-m,levakesh (to ask) b-k-sh,levashel (to cook) b-sh-l,lenagen (to play music) n-g-n,letayel (to hike) t-y-l',
    'Hif\'il': 'lehargish (to feel) r-g-sh,lehadlik (to light) d-l-k,lehasbir (to explain) s-b-r,lehazmin (to invite) z-m-n,lehavi (to bring) b-v-a,lehakhin (to prepare) k-v-n,lehagia (to arrive) n-g-a,lehakir (to know someone) n-k-r',
    'Hitpa\'el': 'lehitlabesh (to get dressed) l-b-sh,lehitpalel (to pray) p-l-l,lehitkasher (to call) k-sh-r,lehistakel (to look) s-k-l,lehishtamesh (to use) sh-m-sh,lehitzta\'er (to be sorry) tz-a-r,lehizdaken (to grow old) z-k-n'
  };
  var SHEM = [];
  BN.forEach(function (b) {
    VERBS[b].split(',').forEach(function (s) {
      var p = s.split(' ');
      SHEM.push({ q: p[0], a: b, o: BN, fixed: true, why: 'Binyan ' + b + ', root ' + p[1] });
    });
  });
  var Q = function (q, a, others, why) { return { q: q, a: a, o: [a].concat(others), why: why }; };
  var SMI = [
    Q('How do you make "beit sefer" (school) definite?', 'beit ha-sefer (the school)', ['ha-beit sefer', 'ha-bayit ha-sefer'], 'The definite article ha- is added only to the second noun (somekh).'),
    Q('How do you make "mekhonat kvisa" (washing machine) definite?', 'mechonat ha-kvisah (the washing machine)', ['ha-mechonat kvisah', 'ha-mekhonah kvisa'], 'The definite article ha- is added to the second noun (somekh).'),
    Q('What is the plural of "beit sefer" (school)?', 'batei sefer (schools)', ['batei sfarim', 'beit sfarim'], 'Only the first noun (nismakh) becomes plural.'),
    Q('What is the plural of "gan yeladim" (kindergarten)?', 'ganei yeladim (kindergartens)', ['ganim yeladim', 'gan yaldut'], 'The first noun, "gan," becomes "ganei."'),
    Q('What is the plural of "yom huledet" (birthday)?', 'yemei huledet (birthdays)', ['yom huladot', 'yamim huledet'], '"Yom" is the word that becomes plural.'),
    Q('What is the plural of "orekh din" (lawyer)?', 'orchei din (lawyers)', ['orekh dinim', 'orkhim din'], 'The first noun, "orekh," becomes "orkhei."'),
    Q('"Simlah" (dress) + "Shabbat" in the construct form (smikhut):', 'simlat Shabbat (Shabbat dress)', ['simlah Shabbat', 'simlah shel shabbatit'], 'A final -ah in the first noun changes to -at.'),
    Q('"Mishkafayim" (glasses) + "shemesh" (sun) in the construct form:', 'mishkefei shemesh (sunglasses)', ['mishkafayim shemesh', 'mishkafim shemesh'], 'The ending "-ayim" changes to "-ei."'),
    Q('What is the second noun (somekh) in "chadar sheinah" (bedroom)?', 'Sleep', ['cheder (room)', 'There is no somekh'], 'The somekh is the second noun.'),
    Q('What is the first noun (nismakh) in "gag ha-bayit" (the roof of the house)?', 'gag (roof)', ['Home', 'Home'], 'The nismakh is the first noun.'),
    Q('What kind of construct is "beito shel ha-nasi" (the president\'s house)?', 'Double', ['Regular', 'Split'], 'It has a possessive suffix on the first noun and also "shel."'),
    Q('What kind of construct is "ha-bayit shel ha-nasi" (the president\'s house)?', 'Split', ['Double', 'Regular'], 'Two nouns with "shel" and no possessive suffix.'),
    Q('Which phrase can\'t be broken apart with "shel"?', 'beit cholim (hospital)', ['beit ha-talmid (the student\'s house)', 'kise hamelech (the king\'s chair)'], '"Beit cholim" (hospital) is a fixed compound.'),
    Q('How do you make the chain "memale makom sgan nasi" (acting vice president) definite?', 'memale makom sgan ha-nasi', ['ha-memale makom sgan nasi', 'memale ha-makom sgan nasi'], 'Only the last word takes the definite article.')
  ];
  var FOTO = [
    Q('What goes into photosynthesis?', 'Water, carbon dioxide and light', ['Oxygen and sugar', 'Nitrogen and light'], 'The reactants are water and carbon dioxide, and the energy comes from light.'),
    Q('What comes out of it?', 'Sugar and oxygen', ['Carbon dioxide and water', 'Nitrogen'], 'The products are glucose and oxygen.'),
    Q('Where in the plant cell does it happen?', 'In the chloroplast', ['In the nucleus', 'In the cell wall'], 'That\'s where the chlorophyll is.'),
    Q('Where does the released oxygen come from?', 'From the water', ['From the carbon dioxide', 'From the soil'], 'Water is split in the light stage.'),
    Q('Which color does chlorophyll barely absorb?', 'Green', ['Red', 'Blue'], 'That\'s why leaves look green.'),
    Q('What is the Calvin cycle?', 'Fixing carbon into sugar', ['Splitting water', 'Plant respiration'], 'This is where carbon dioxide is taken in.'),
    Q('What does the light stage produce for the next stage?', 'ATP and NADPH', ['Starch', 'Nitrogen'], 'They carry energy for carbon fixation.'),
    Q('What do the stomata allow?', 'Carbon dioxide to enter', ['Only light to enter', 'Chlorophyll to exit'], 'Carbon enters the leaf through them.')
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
          fb.textContent = (right ? 'Correct! ' : 'Not quite. The answer: ' + it.a + '. ') + it.why;
          score.textContent = 'With vowel points: ' + ok + ' of ' + done;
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
    all: ['Water, carbon dioxide, light', 'Chloroplast', 'Light energy turns into chemical energy in sugar.', 'Sugar, oxygen'],
    light: ['Water, light', 'Thylakoid membrane', 'Water is split, and light energy is stored in energy-carrying molecules.', 'Oxygen, ATP, NADPH'],
    calvin: ['Carbon dioxide, ATP, NADPH', 'Calvin cycle', 'Carbon is bound with the help of the enzyme RuBisCO, and sugar is built.', 'Sugar']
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
