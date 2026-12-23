/* גל 47, קבוצה d: הפכים, טיימר לביצה קשה. */
(function (root) {
  'use strict';

  /* ========== 1. הפכים: "מילה-הפך" ========== */
  var GROUPS = [
    ['size', 'Taille, mesure et quantité', 'grand-petit long-court haut-bas large-étroit épais-mince profond-superficiel lourd-léger plein-vide beaucoup-peu nombreux-rares plus-moins entier-partiel double-simple majorité-minorité ajout-retrait maximum-minimum riche-pauvre abondance-pénurie serré-espacé géant-minuscule allonger-raccourcir agrandir-réduire élargir-rétrécir charger-décharger additionner-soustraire'],
    ['place', 'Lieu et direction', 'haut-bas droite-gauche devant-derrière avancer-reculer dedans-dehors près-loin ici-là avant-après dessus-dessous nord-sud est-ouest début-fin premier-dernier tête-queue plafond-plancher sommet-base entrée-sortie intérieur-extérieur supérieur-inférieur antérieur-postérieur centre-bord montée-descente monter-descendre entrer-sortir approcher-éloigner venir-aller arriver-partir'],
    ['time', 'Temps', 'jour-nuit matin-soir hier-demain tôt-tard toujours-jamais souvent-rarement passé-futur neuf-ancien jeune-vieux enfance-vieillesse vite-lentement rapide-lent aube-crépuscule été-hiver printemps-automne temporaire-permanent momentané-prolongé antique-moderne anticiper-différer commencer-finir'],
    ['sense', 'Sens et nature', 'chaud-froid lumière-obscurité éclairé-sombre mouillé-sec mou-dur lisse-rugueux aiguisé-émoussé sucré-amer frais-avarié silencieux-bruyant faible-fort clair-foncé blanc-noir propre-sale limpide-trouble parfum-puanteur mer-terre ciel-sol feu-eau allumer-éteindre réchauffer-refroidir mouiller-sécher congeler-décongeler'],
    ['feel', 'Sentiments et qualités', 'joyeux-triste joie-tristesse amour-haine aimer-détester courageux-lâche courage-peur bon-mauvais généreux-avare humble-orgueilleux humilité-orgueil travailleur-paresseux zèle-paresse patient-impatient calme-nerveux aimable-grossier honnête-tricheur droit-tordu sage-sot sagesse-sottise timide-audacieux dépensier-économe optimiste-pessimiste espoir-désespoir délicat-brutal prudent-imprudent ordonné-désordonné discret-ostentatoire miséricordieux-cruel fidèle-traître éveillé-endormi affamé-rassasié assoiffé-désaltéré sain-malade fatigué-reposé'],
    ['act', 'Actions', 'ouvrir-fermer acheter-vendre donner-prendre questionner-répondre rire-pleurer lever-asseoir relever-tomber pousser-tirer construire-détruire retenir-oublier trouver-perdre rassembler-disperser soulever-baisser unir-séparer attacher-détacher habiller-déshabiller gagner-échouer consentir-opposer louer-blâmer bénir-maudire réussir-rater parler-taire travailler-chômer réveiller-endormir prêter-emprunter remplir-vider cacher-révéler planter-arracher creuser-combler rapprocher-écarter approuver-refuser permettre-interdire garder-abandonner sauver-exposer réparer-abîmer serrer-relâcher progresser-régresser connecter-déconnecter obliger-exempter'],
    ['idea', 'Notions', 'vérité-mensonge paix-guerre vie-mort bénédiction-malédiction succès-échec victoire-défaite profit-perte liberté-esclavage permis-défendu juste-faux justice-injustice droit-devoir avantage-inconvénient facile-compliqué simple-complexe possible-impossible certain-douteux apparent-caché ouvert-clos oui-non avec-sans existence-néant tout-rien chacun-personne semblable-différent identique-opposé ami-ennemi sacré-profane pur-impur prêt-remboursement question-réponse ordre-désordre sécurité-danger éloge-reproche mâle-femelle maître-élève vendeur-acheteur invité-hôte vainqueur-vaincu esclave-affranchi']
  ];

  function clean(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/["'.,?!׳״]/g, '').replace(/[\s\-־]+/g, ' ').trim(); }

  var PAIRS = [];
  GROUPS.forEach(function (g) {
    g[2].split(' ').forEach(function (s) {
      var w = s.split('-');
      PAIRS.push({ g: g[0], a: w[0].replace(/_/g, ' '), b: w[1].replace(/_/g, ' ') });
    });
  });

  /* כל ההפכים של מילה. אם לא נמצא, מנסים בלי ה' הידיעה. */
  function find(q) {
    var w = clean(q);
    function get(x) {
      var out = [];
      PAIRS.forEach(function (p) {
        var o = p.a === x ? p.b : p.b === x ? p.a : null;
        if (o && out.indexOf(o) < 0) out.push(o);
      });
      return out;
    }
    var r = get(w);
    if (!r.length && w.length > 2 && w.charAt(0) === 'ה') { r = get(w.slice(1)); if (r.length) w = w.slice(1); }
    return { word: w, list: r };
  }

  function near(q) {
    var w = clean(q), out = [];
    if (w.length < 2) return out;
    PAIRS.forEach(function (p) {
      [p.a, p.b].forEach(function (x) {
        if (out.length < 8 && out.indexOf(x) < 0 && (x.indexOf(w) >= 0 || w.indexOf(x) >= 0 || (w.length > 3 && x.indexOf(w.slice(0, 3)) === 0))) out.push(x);
      });
    });
    return out;
  }

  /* n זוגות בלי שום מילה שחוזרת, כדי שלכל כרטיס יהיה בן זוג אחד בלבד */
  function deal(n, group, rnd) {
    rnd = rnd || Math.random;
    var pool = PAIRS.filter(function (p) { return !group || p.g === group; }), used = {}, out = [];
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    pool.forEach(function (p) {
      if (out.length >= n) return;
      var bad = used[p.a] || used[p.b] || PAIRS.some(function (q) {
        return out.some(function (o) {
          return (q.a === p.a || q.b === p.a || q.a === p.b || q.b === p.b) &&
            (q.a === o.a || q.b === o.a || q.a === o.b || q.b === o.b);
        });
      });
      if (!bad) { used[p.a] = used[p.b] = 1; out.push(p); }
    });
    return out;
  }

  /* ========== 2. ביצה: זמן בדקות, מהרגע שהביצה במים רותחים ========== */
  var BASE = { soft: 5, medium: 7.5, hard: 12 };
  var SIZE = { s: -1, m: -0.5, l: 0, xl: 1 };
  var NAMES = { soft: 'Œuf à la coque', medium: 'Œuf mollet', hard: 'Œuf dur' };
  function eggMinutes(kind, size, fromFridge) {
    var m = BASE[kind] + SIZE[size] + (fromFridge ? 1 : 0);
    /* ביצה קשה: לא פחות מ-12 דקות (הנחיית משרד הבריאות למוסדות אשפוז) */
    if (kind === 'hard' && m < 12) m = 12;
    return m;
  }
  function mmss(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  var api = { GROUPS: GROUPS, PAIRS: PAIRS, find: find, near: near, deal: deal, eggMinutes: eggMinutes, mmss: mmss };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var doc = root.document;
  if (!doc) return;
  function $(el, sel) { return el.querySelector(sel); }
  function make(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- הפכים ---------- */
  function initOpp(box) {
    var input = $(box, '[data-g47-q]'), out = $(box, '[data-g47-res]'), sugg = $(box, '[data-g47-sugg]');
    function show() {
      var r = find(input.value);
      sugg.textContent = '';
      if (!clean(input.value)) { out.textContent = 'Écrivez un mot, par exemple : grand'; return; }
      if (r.list.length) { out.textContent = 'Le contraire de « ' + r.word + ' » est : ' + r.list.join(' / '); return; }
      out.textContent = 'Le mot « ' + r.word + ' » n’est pas encore dans la base. Essayez la forme de base (masculin singulier ou infinitif).';
      near(input.value).forEach(function (w) {
        var b = make('button', 'g47-b', w);
        b.type = 'button';
        b.addEventListener('click', function () { input.value = w; show(); });
        sugg.appendChild(b);
      });
    }
    input.addEventListener('input', show);
    $(box, '[data-g47-go]').addEventListener('click', show);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); show(); } });

    var board = $(box, '[data-g47-board]'), status = $(box, '[data-g47-status]'), level = $(box, '[data-g47-level]');
    var first = null, busy = false, found = 0, tries = 0, total = 0, timer = 0;
    function hidden() { return level.value === 'memory'; }
    function face(c, open) {
      c.textContent = open ? c.getAttribute('data-w') : '?';
      c.setAttribute('aria-label', open ? c.getAttribute('data-w') : 'Carte fermée');
    }
    function start() {
      clearTimeout(timer);
      var set = deal(6), cards = [];
      set.forEach(function (p, i) { cards.push([p.a, i], [p.b, i]); });
      for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
      first = null; busy = false; found = 0; tries = 0; total = set.length;
      board.textContent = '';
      cards.forEach(function (c) {
        var b = make('button', 'g47-b hf-card');
        b.type = 'button';
        b.setAttribute('data-w', c[0]);
        b.setAttribute('data-k', c[1]);
        face(b, !hidden());
        b.addEventListener('click', function () { pick(b); });
        board.appendChild(b);
      });
      status.textContent = 'Touchez un mot puis son contraire. 6 paires.';
    }
    function pick(c) {
      if (busy || c === first || c.classList.contains('hf-done')) return;
      face(c, true);
      c.classList.add('hf-sel');
      if (!first) { first = c; return; }
      var a = first; first = null; tries++;
      if (a.getAttribute('data-k') === c.getAttribute('data-k')) {
        [a, c].forEach(function (x) { x.classList.remove('hf-sel'); x.classList.add('hf-done'); x.disabled = true; });
        found++;
        status.textContent = found === total ? 'Bravo ! Vous avez trouvé toutes les paires en ' + tries + ' essais.' : 'Exact : ' + a.getAttribute('data-w') + ' ↔ ' + c.getAttribute('data-w') + '. Il reste ' + (total - found) + '.';
      } else {
        busy = true;
        status.textContent = 'Ce n’est pas une paire. Réessayez.';
        timer = setTimeout(function () {
          [a, c].forEach(function (x) { x.classList.remove('hf-sel'); if (hidden()) face(x, false); });
          busy = false;
        }, 1100);
      }
    }
    level.addEventListener('change', start);
    $(box, '[data-g47-new]').addEventListener('click', start);

    var cat = $(box, '[data-g47-cat]'), list = $(box, '[data-g47-list]');
    function fill() {
      list.textContent = '';
      PAIRS.filter(function (p) { return cat.value === 'all' || p.g === cat.value; }).forEach(function (p) {
        list.appendChild(make('li', '', p.a + ' ↔ ' + p.b));
      });
    }
    cat.addEventListener('change', fill);
    $(box, '[data-g47-doprint]').addEventListener('click', function () {
      doc.body.classList.add('hf-print');
      root.print();
    });
    root.addEventListener('afterprint', function () { doc.body.classList.remove('hf-print'); });

    show(); start(); fill();
  }

  /* ---------- טיימר לביצה ---------- */
  function initEgg(box) {
    var kind = $(box, '[data-g47-kind]'), size = $(box, '[data-g47-size]'), temp = $(box, '[data-g47-temp]');
    var clock = $(box, '[data-g47-clock]'), info = $(box, '[data-g47-info]'), go = $(box, '[data-g47-start]');
    var ctx = null, tick = 0, end = 0, left = 0, title = doc.title;
    function total() { return Math.round(eggMinutes(kind.value, size.value, temp.value === 'fridge') * 60); }
    function draw(s) { clock.textContent = mmss(s); }
    function reset() {
      clearInterval(tick); tick = 0; left = total(); draw(left); doc.title = title;
      go.textContent = 'Lancer le minuteur';
      info.textContent = NAMES[kind.value] + ': ' + String(eggMinutes(kind.value, size.value, temp.value === 'fridge')) + ' minutes à partir du moment où les œufs sont dans l’eau bouillante.';
    }
    function sound() {
      if (!ctx) return;
      for (var i = 0; i < 9; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.35 + Math.floor(i / 3) * 0.4;
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.3);
      }
    }
    function audio() {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!ctx && AC) ctx = new AC();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    function step() {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      draw(left);
      doc.title = mmss(left) + ' ' + NAMES[kind.value];
      if (left === 0) {
        clearInterval(tick); tick = 0;
        go.textContent = 'Recommencer';
        info.textContent = 'C’est fini ! Passez aussitôt les œufs sous l’eau froide.';
        doc.title = 'L’œuf est prêt !';
        sound();
        if (root.navigator.vibrate) root.navigator.vibrate([300, 150, 300]);
      }
    }
    go.addEventListener('click', function () {
      audio();
      if (tick) { step(); if (!tick) return; clearInterval(tick); tick = 0; go.textContent = 'Reprendre'; return; }
      if (!left) left = total();
      end = Date.now() + left * 1000;
      tick = setInterval(step, 250);
      go.textContent = 'Pause';
      info.textContent = 'Le minuteur tourne. Laissez la page ouverte et le son activé.';
    });
    $(box, '[data-g47-reset]').addEventListener('click', reset);
    $(box, '[data-g47-test]').addEventListener('click', function () { audio(); sound(); });
    [kind, size, temp].forEach(function (s) { s.addEventListener('change', reset); });
    reset();
  }

  [['opp', initOpp], ['egg', initEgg]].forEach(function (x) {
    var el = doc.querySelector('[data-g47="' + x[0] + '"]');
    if (el) x[1](el);
  });
})(typeof window !== 'undefined' ? window : this);
