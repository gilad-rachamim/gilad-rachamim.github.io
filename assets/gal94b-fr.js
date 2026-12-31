(function () {
  'use strict';
  var root = document.querySelector('[data-gal94b]');
  if (!root) return;
  var kind = root.getAttribute('data-gal94b');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var el = function (n) { return $('[data-gal94b-' + n + ']'); };
  var on = function (n, ev, f) { $$('[data-gal94b-' + n + ']').forEach(function (e) { e.addEventListener(ev, f); }); };
  var say = function (t) { var e = el('msg'); if (e) e.textContent = t; };
  var copy = function (text) {
    var fail = function () { say('Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('Copié.'); }, fail);
  };
  var printOnly = function (node) {
    node.classList.add('g94-printme');
    document.body.classList.add('g94-printing');
    window.print();
    document.body.classList.remove('g94-printing');
    node.classList.remove('g94-printme');
  };
  var val = function (n) { return Math.max(0, parseFloat(el(n).value) || 0); };
  var fmt = function (v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  if (kind === 'btl') {
    var LOW = 7703, TOP = 51910, text = '';
    var calc = function () {
      var g = val('gross'), a = Math.min(g, LOW), c = Math.max(0, Math.min(g, TOP) - LOW);
      var ni = a * 0.0104 + c * 0.07, health = a * 0.0323 + c * 0.0517, emp = a * 0.0451 + c * 0.076;
      var total = a * 0.0427 + c * 0.1217;
      el('out').innerHTML = '<p class="g94-big">Retenue salariale : ' + fmt(total, 2) + ' ₪ par mois</p>' +
        '<table><tr><th>Tranche</th><th>Montant</th><th>Retenue salariale</th></tr>' +
        '<tr><td>Jusqu\'à 7 703 (4,27 %)</td><td>' + fmt(a) + ' ₪</td><td>' + fmt(a * 0.0427, 2) + ' ₪</td></tr>' +
        '<tr><td>Au-delà de 7 703 (12,17 %)</td><td>' + fmt(c) + ' ₪</td><td>' + fmt(c * 0.1217, 2) + ' ₪</td></tr></table>' +
        '<p>Bitouah Leoumi : ' + fmt(ni, 2) + ' ₪. Assurance maladie : ' + fmt(health, 2) + ' ₪. Par an pour le salarié : ' + fmt(total * 12) + ' ₪.</p>' +
        '<p>Part de l\'employeur (Bitouah Leoumi) : ' + fmt(emp, 2) + ' ₪.</p>' +
        (g > TOP ? '<p>Aucune cotisation n\'est prélevée sur la fraction de ' + fmt(g - TOP) + ' ₪ au-delà du plafond, aucune cotisation n\'est prélevée.</p>' : '');
      text = 'Salaire ' + fmt(g) + ' ₪ : retenue salariale Bitouah Leoumi et assurance maladie ' + fmt(total, 2) + ' ₪ par mois (barèmes 2026).';
    };
    on('gross', 'input', calc);
    calc();
    on('copy', 'click', function () { copy(text); });
    on('print', 'click', function () { printOnly(el('out')); });
  }

  if (kind === 'tax') {
    var BR = [[84120, 10], [120720, 14], [228000, 20], [301200, 31], [560280, 35], [721560, 47], [Infinity, 50]], POINT = 242, res = '';
    var tax = function (month, pts) {
      var y = month * 12, low = 0, t = 0;
      BR.forEach(function (b) { t += Math.max(0, Math.min(y, b[0]) - low) * b[1] / 100; low = b[0]; });
      return Math.max(0, t / 12 - pts * POINT);
    };
    var verdict = function () {
      var need = $$('[data-gal94b-need]').some(function (c) { return c.checked; });
      var special = $$('[data-gal94b-special]').some(function (c) { return c.checked; });
      el('verdict').textContent = special ? 'Ne vous fiez pas au suivi en ligne : contactez le service des impôts.'
        : need ? 'Oui, vous devez probablement faire une coordination fiscale.' : 'D\'après ce que vous avez coché, il ne semble pas nécessaire. Si vous avez des revenus supplémentaires, cochez-les.';
    };
    var cmp = function () {
      var m = val('main'), s = val('second'), pts = val('points');
      var no = tax(m, pts) + s * 0.47, yes = tax(m + s, pts), d = no - yes;
      var head = d > 0.5 ? 'Trop-perçu estimé : ' + fmt(d) + ' ₪ par mois' : d < -0.5 ? 'Pas de trop-perçu : vous pourriez au contraire être en manque d\'environ ' + fmt(-d) + ' ₪ par mois' : 'Pas de différence notable';
      el('out').innerHTML = '<p class="g94-big">' + head + '</p><p>Sans coordination fiscale : ' + fmt(no) + ' ₪ d\'impôt par mois (dont 47 % sur ' + fmt(s) + ' ₪). Avec coordination : environ ' + fmt(yes) + ' ₪ par mois.</p>';
      res = 'Salaires de ' + fmt(m) + ' et ' + fmt(s) + ' ₪ : impôt sans coordination d\'environ ' + fmt(no) + ' ₪, avec coordination d\'environ ' + fmt(yes) + ' ₪ par mois (estimation).';
    };
    on('need', 'change', verdict);
    on('special', 'change', verdict);
    ['main', 'second', 'points'].forEach(function (n) { on(n, 'input', cmp); });
    verdict();
    cmp();
    on('copy', 'click', function () { copy(res); });
    on('print', 'click', function () { printOnly(root); });
  }

  if (kind === 'mamon') {
    var CL = {
      pre: 'Les biens que chaque partie possédait à la veille du mariage, y compris tout bien qui les aurait remplacés, resteront sa propriété et ne seront pas partagés.',
      gift: 'Les biens reçus par l\'une ou l\'autre partie, par donation ou succession, pendant le mariage, resteront sa propriété et ne seront pas partagés.',
      half: 'Les autres biens acquis pendant le mariage seront partagés entre les parties à parts égales.',
      debt: 'Une dette contractée seule par l\'une des parties, uniquement dans son propre intérêt, restera sa seule responsabilité.',
      biz: 'Une entreprise qu\'une partie possédait avant le mariage, y compris ses bénéfices et sa valeur, restera sa propriété et ne sera pas partagée.',
      pen: 'Les droits à retraite et à épargne acquis pendant le mariage seront partagés à parts égales.',
      chg: 'Toute modification de la convention se fera par écrit et sera approuvée selon les exigences de la loi, comme la convention elle-même.'
    };
    var lines = function (n) {
      var l = el(n).value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      return l.length ? l.map(function (s) { return '- ' + s; }).join('\n') : '- (aucun)';
    };
    var build = function () {
      var a = el('a').value.trim() || '________', b = el('bb').value.trim() || '________';
      var before = el('when').value === 'before';
      var body = [];
      body.push('Projet à titre de discussion uniquement : contrat de mariage / convention sur les biens');
      body.push('Il ne s\'agit pas d\'un conseil juridique et il n\'est pas valable comme convention sur les biens au regard de la loi sans approbation appropriée.\n');
      body.push('Établi et signé le ________ à ________');
      body.push('Entre : ' + a + ', n° d\'identité ________ (ci-après : Partie A)');
      body.push('Et : ' + b + ', n° d\'identité ________ (ci-après : Partie B)\n');
      body.push('Attendu que les parties ' + (before ? 'sont sur le point de se marier' : 'sont unies par le mariage') + ' et souhaitent régler entre elles leurs rapports patrimoniaux ;');
      body.push('Et attendu que chacune d\'elles a eu la possibilité de lire, de comprendre et de demander conseil ;\n');
      body.push('Il est donc convenu ce qui suit :');
      var n = 1;
      body.push(n++ + '. Le préambule fait partie intégrante de la convention.');
      body.push(n++ + '. Biens qui restent la propriété de la Partie A :\n' + lines('owna'));
      body.push(n++ + '. Biens qui restent la propriété de la Partie B :\n' + lines('ownb'));
      $$('[data-gal94b-clause]').forEach(function (c) { if (c.checked) body.push(n++ + '. ' + CL[c.value]); });
      body.push(n++ + '. Les parties déclarent avoir signé de leur plein gré et comprendre le sens de la convention et ses conséquences.');
      body.push(n++ + '. ' + (before ? 'La convention sera soumise à l\'authentification d\'un notaire ou de l\'officier d\'état civil, ou à l\'approbation d\'un tribunal aux affaires familiales ou d\'un beth din compétent (tribunal rabbinique).'
        : 'La convention sera soumise à l\'approbation d\'un tribunal aux affaires familiales ou d\'un tribunal religieux compétent.'));
      body.push('\nSignature de la Partie A : ____________      Signature de la Partie B : ____________');
      el('draft').value = body.join('\n');
      say('');
    };
    ['a', 'bb', 'owna', 'ownb'].forEach(function (n) { on(n, 'input', build); });
    on('when', 'change', build);
    on('clause', 'change', build);
    on('rebuild', 'click', build);
    build();
    on('copy', 'click', function () { copy(el('draft').value); });
    on('print', 'click', function () {
      var pre = document.createElement('div');
      pre.textContent = el('draft').value;
      root.appendChild(pre);
      printOnly(pre);
      pre.remove();
    });
  }

  if (kind === 'eye') {
    var LINES = [60, 36, 24, 18, 12, 9, 6], DIRS = { right: 0, down: 90, left: 180, up: 270 };
    var names = Object.keys(DIRS), line = 0, shown = 0, ok = 0, dir = 'right', passed = null, running = false;
    var cal = el('cal'), ruler = el('ruler'), svg = el('e');
    var pxmm = function () { return +cal.value / 85.6; };
    var heightMm = function (d) { return 2 * (+el('dist').value) * 1000 * Math.tan(2.5 / 60 * Math.PI / 180) * d / 6; };
    var draw = function () {
      var mm = heightMm(LINES[line]), px = mm * pxmm();
      svg.setAttribute('width', px); svg.setAttribute('height', px);
      svg.style.transform = 'rotate(' + DIRS[dir] + 'deg)';
      var warn = px / 5 * (window.devicePixelRatio || 1) < 1 ? ' L\'écran ne peut pas afficher avec précision une lettre aussi petite : éloignez-vous.' : px > svg.parentNode.clientWidth ? ' La lettre est plus large que l\'écran : rapprochez-vous et choisissez une distance plus courte.' : '';
      el('line').textContent = 'Ligne 6/' + LINES[line] + ' : hauteur de lettre ' + mm.toFixed(1) + ' mm.' + warn;
    };
    var next = function () {
      var d = dir;
      while (d === dir) d = names[Math.floor(Math.random() * names.length)];
      dir = d;
      draw();
    };
    var finish = function () {
      running = false;
      el('result').textContent = 'Œil : ' + el('eye').value + '. ' + (passed ? 'Plus petite ligne lue : 6/' + passed + '.' : 'Vous n\'avez pas lu la grande ligne (6/60). Vérifiez l\'étalonnage et la distance et, si le problème persiste, consultez un professionnel.') + ' Il s\'agit d\'un simple autotest, pas d\'un examen médical.';
    };
    var answer = function (a) {
      if (!running) { say('Appuyez d\'abord sur « Commencer le test ».'); return; }
      shown++;
      if (a === dir) ok++;
      var rest = 5 - shown;
      if (ok >= 3) {
        passed = LINES[line]; line++; shown = 0; ok = 0;
        if (line >= LINES.length) { line = LINES.length - 1; return finish(); }
      } else if (ok + rest < 3) return finish();
      next();
    };
    var size = function () { ruler.style.height = cal.value + 'px'; draw(); };
    cal.addEventListener('input', size);
    on('dist', 'change', function () { running = false; line = 0; draw(); });
    on('start', 'click', function () {
      line = 0; shown = 0; ok = 0; passed = null; running = true; el('result').textContent = ''; say('');
      next();
      svg.parentNode.scrollIntoView({ block: 'center' });
    });
    $$('[data-gal94b-dir]').forEach(function (btn) { btn.addEventListener('click', function () { answer(btn.getAttribute('data-gal94b-dir')); }); });
    document.addEventListener('keydown', function (e) {
      var k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
      if (running && k) { e.preventDefault(); answer(k); }
    });
    size();
  }

  if (kind === 'back') {
    var steps = [], at = 0, left = 0, timer = null, paused = false, audio = null;
    var chosen = function () { return $$('[data-gal94b-x]').filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-gal94b-x'); }); };
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var plan = function () {
      var lv = el('level').value.split(',').map(Number), names = chosen(), r = Math.min(4, Math.max(1, Math.round(val('rounds')) || 1));
      var out = [{ phase: 'Préparez-vous', name: names[0] || '', sec: 5 }];
      for (var i = 0; i < r; i++) names.forEach(function (n, j) {
        out.push({ phase: 'Exercice', name: n, sec: lv[0] });
        if (i < r - 1 || j < names.length - 1) out.push({ phase: 'Repos', name: 'Suivant : ' + names[(j + 1) % names.length], sec: lv[1] });
      });
      return { list: names.length ? out : [], count: names.length, rounds: r };
    };
    var beep = function () {
      if (!el('sound').checked || !audio) return;
      var o = audio.createOscillator(), g = audio.createGain();
      o.connect(g); g.connect(audio.destination); o.frequency.value = 880; g.gain.value = 0.2;
      o.start(); o.stop(audio.currentTime + 0.2);
    };
    var show = function () {
      var s = steps[at];
      if (!s) return;
      el('phase').textContent = s.phase;
      el('name').textContent = s.name;
      el('time').textContent = mmss(left);
    };
    var label = function (t) { el('start').textContent = t; };
    var stop = function () { clearInterval(timer); timer = null; };
    var reset = function () {
      stop(); paused = false;
      var p = plan(); steps = p.list; at = 0;
      var total = steps.reduce(function (a, s) { return a + s.sec; }, 0) - (steps.length ? 5 : 0);
      el('total').textContent = p.count ? p.count + ' exercices, ' + (p.rounds === 1 ? 'un tour' : p.rounds + ' tours') + ', ' + mmss(total) + ' minutes' : 'Choisissez au moins un exercice';
      el('phase').textContent = 'Prêt ?';
      el('time').textContent = mmss(steps.length > 1 ? steps[1].sec : 0);
      el('name').textContent = p.count ? steps[0].name : '';
      label('Commencer l\'entraînement');
    };
    var advance = function () {
      at++;
      if (at >= steps.length) {
        stop(); beep();
        el('phase').textContent = 'C\'est terminé !'; el('time').textContent = '0:00'; el('name').textContent = 'Bravo';
        label('Commencer l\'entraînement'); at = 0;
        return;
      }
      left = steps[at].sec; beep(); show();
    };
    var run = function () {
      var end = Date.now() + left * 1000;
      timer = setInterval(function () {
        var now = Math.ceil((end - Date.now()) / 1000);
        if (now <= 0) { advance(); if (timer) { stop(); run(); } return; }
        if (now !== left) { left = now; show(); }
      }, 200);
      label('Pause');
    };
    on('start', 'click', function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!audio && AC) audio = new AC();
      if (timer) { stop(); paused = true; label('Reprendre'); return; }
      if (!paused) { reset(); if (!steps.length) return; left = steps[0].sec; show(); }
      paused = false;
      run();
    });
    on('skip', 'click', function () {
      if (!timer && !paused) return;
      var was = !!timer;
      stop(); advance();
      if (was && at) run();
      else if (!at) paused = false;
    });
    on('reset', 'click', reset);
    on('x', 'change', reset);
    on('rounds', 'input', reset);
    on('level', 'change', reset);
    reset();
  }
})();
