// הכנה לגיבוש – שלושה כלים קטנים שמשלימים את התוכנית היומית (miluim-gibush.js):
// 1. בדיקת מוכנות מנטלית (#gx-check): 10 משפטים על חמשת הדברים שמפילים בגיבוש, ציון לכל תחום והמלצה לימים בתוכנית.
// 2. נשימה להרגעה (#gx-breath): נשימת קופסה 4-4-4-4 או נשיפה ארוכה 4-6, עם עיגול, טיימר ורטט.
// 3. מה לקחת לגיבוש (#gx-pack): רשימה לסמן בטלפון, פריטים משלכם, הדפסה ושליחה.
// כל כלי נדלק רק אם יש לו מקום בדף. הכול נשמר רק בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var used = {};
  function track(tool, how, extra) { var k = tool + how; if (used[k]) return; used[k] = 1; if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {})); }
  var PLAN = '/kelim/miluim/gibush/';
  function wa(text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); }

  // ================= 1. בדיקת מוכנות מנטלית =================
  var AREAS = [
    { id: 'lama', n: 'Mon « pourquoi »', days: [2, 32], f: 1, tip: 'Construisez un « pourquoi » personnel : demandez cinq fois « pourquoi ? » jusqu’au roc, écrivez-le en une phrase et accrochez-le près du lit.' },
    { id: 'yeda', n: 'Savoir ce qui attend', days: [8, 9], f: 2, tip: 'Se renseigner sur le gibouch : sur le site « Mitgaïssim » de Tsahal (en hébreu), auprès de quelqu’un qui l’a passé, auprès d’un coach sérieux. Ce qui ne surprend pas ne brise pas.' },
    { id: 'hergel', n: 'Habitude quotidienne', days: [1, 10, 14], f: 3, tip: 'Choisissez une seule habitude et cochez chaque jour. N’en ajoutez pas une deuxième avant que la première soit acquise.' },
    { id: 'nefila', n: 'Se relever après une chute', days: [22, 24, 12], f: 4, tip: 'Décidez d’avance : jamais deux jours de suite. Et au gibouch : seulement la mission suivante, pas tout le gibouch.' },
    { id: 'zrizut', n: 'Vivacité et sommeil', days: [4, 15, 18], f: 5, tip: 'Se lever sans négocier avec le matelas, bouger les premiers et dormir 7 à 8 heures. Le corps entraîne la tête.' }
  ];
  var QS = [
    ['lama', 'Je peux dire en une phrase pourquoi je veux ce gibouch : pour moi, pas pour impressionner quelqu’un.'],
    ['lama', 'Mon « pourquoi » est écrit et accroché à un endroit que je vois chaque jour.'],
    ['yeda', 'Je sais combien de temps dure mon gibouch, à peu près combien on y dort et ce qu’on y évalue.'],
    ['yeda', 'J’ai parlé à quelqu’un qui a passé ce gibouch et je lui ai demandé ce qui avait été le plus dur.'],
    ['hergel', 'J’ai une habitude que je tiens chaque jour depuis au moins deux semaines.'],
    ['hergel', 'Même dans une semaine chargée (examens, événement, hiver), je ne manque pas plus d’un jour.'],
    ['nefila', 'Quand je rate un entraînement ou un jour, je reprends le lendemain sans abandonner tout le plan.'],
    ['nefila', 'J’ai une phrase prête à me dire quand l’envie d’abandonner arrive.'],
    ['zrizut', 'Je me lève le matin sans repousser le réveil.'],
    ['zrizut', 'Je dors 7 à 8 heures la plupart des nuits.']
  ];
  var ANS = [['Non', 0], ['En partie', 1], ['Oui', 2]];
  function check() {
    var box = $('gx-check'); if (!box) return;
    var KEY = 'kelim-gibush-check', a = {};
    try { a = JSON.parse(get(KEY) || '{}') || {}; } catch (e) {}
    box.innerHTML = '<ol class="gx-qs">' + QS.map(function (q, i) {
      return '<li><p id="gx-q' + i + '">' + esc(q[1]) + '</p><div class="gx-opts" role="radiogroup" aria-labelledby="gx-q' + i + '">' +
        ANS.map(function (o) { return '<label><input type="radio" name="gx' + i + '" value="' + o[1] + '"' + (a[i] === o[1] ? ' checked' : '') + '><span>' + o[0] + '</span></label>'; }).join('') + '</div></li>';
    }).join('') + '</ol><p class="gx-left" id="gx-left" aria-live="polite"></p><div class="gx-res" id="gx-res" aria-live="polite" hidden></div>';
    box.addEventListener('change', function (e) {
      if (!e.target.name) return;
      a[+e.target.name.slice(2)] = +e.target.value; set(KEY, JSON.stringify(a));
      show(true);
    });
    function show(fresh) {
      var n = Object.keys(a).length, res = $('gx-res');
      $('gx-left').textContent = n < QS.length ? 'Vous avez répondu à  ' + n + ' sur ' + QS.length + '. Le résultat apparaîtra quand vous aurez terminé.' : '';
      if (n < QS.length) { res.hidden = true; return; }
      var sc = {}, tot = 0;
      AREAS.forEach(function (ar) { sc[ar.id] = 0; });
      QS.forEach(function (q, i) { sc[q[0]] += a[i]; tot += a[i]; });
      var pct = Math.round(100 * tot / (QS.length * 2));
      var sorted = AREAS.slice().sort(function (x, y) { return sc[x.id] - sc[y.id]; });
      var weak = sorted[0], strong = sorted[sorted.length - 1];
      var level = pct >= 80 ? 'Niveau de préparation élevé. Il reste à préserver ce que vous avez construit jusqu’au gibouch.' : pct >= 55 ? 'Bonne base. Un ou deux domaines sont à renforcer dans les semaines qui viennent.' : 'Il y a du travail, et c’est justement le moment. La préparation mentale se construit jour après jour, et on peut commencer aujourd’hui.';
      res.hidden = false;
      res.innerHTML = '<div class="gx-score"><b>' + pct + '%</b><span>préparation mentale</span></div><p class="gx-level">' + level + '</p>' +
        '<ul class="gx-bars">' + AREAS.map(function (ar) {
          var p = Math.round(100 * sc[ar.id] / 4);
          return '<li' + (ar === weak && sc[weak.id] < 4 ? ' class="weak"' : '') + '><span>' + ar.n + '</span><i aria-hidden="true"><em style="width:' + p + '%"></em></i><b>' + p + '%</b></li>';
        }).join('') + '</ul>' +
        (sc[weak.id] < 4 ? '<div class="gx-focus"><p><b>À renforcer en premier : ' + weak.n + '.</b> ' + weak.tip + '</p><p>Dans le plan quotidien, voir :  ' + weak.days.map(function (d) { return 'jour  ' + d; }).join(', ') + ' · <a class="gold" href="' + PLAN + '#gb-f' + weak.f + '">Dans le guide : comment ne pas tomber là-dessus</a></p></div>' : '') +
        (sc[strong.id] >= 3 && strong !== weak ? '<p class="gx-strong">Votre point fort : ' + strong.n + '. Appuyez-vous dessus le jour difficile.</p>' : '') +
        '<div class="actions"><a class="btn btn-gold btn-sm" href="' + PLAN + '#gb-form">Créer un plan quotidien jusqu’au gibouch</a>' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="' + wa('J’ai fait le test de préparation mentale au gibouch :  ' + pct + '%. Mon point le plus fort :  ' + strong.n + '. À renforcer :  ' + weak.n + '. Essayez aussi :\n' + location.origin + PLAN + '#gx-check') + '"><svg class="ic"><use href="#wa"/></svg> Envoyer le résultat</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-again">Recommencer le test</button></div>' +
        '<p class="note">Le test aide à voir où se renforcer. Ce n’est pas un test psychologique et il ne prédit pas votre réussite.</p>';
      $('gx-again').addEventListener('click', function () { a = {}; set(KEY, null); check(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (fresh) { track('miluim_gibush', 'check', { pct: pct, weak: weak.id }); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    show(false);
  }

  // ================= 2. נשימה להרגעה =================
  var MODES = {
    box: { n: 'Respiration carrée 4-4-4-4', ph: [['Inspirez par le nez', 4, 1], ['Retenez', 4, 1], ['Expirez lentement par la bouche', 4, 0], ['Retenez', 4, 0]] },
    long: { n: 'Longue expiration 4-6', ph: [['Inspirez par le nez', 4, 1], ['Expirez lentement, longuement', 6, 0]] }
  };
  function breath() {
    var box = $('gx-breath'); if (!box) return;
    var mode = 'box', mins = 2, timer = null, endAt = 0, pi = 0, left = 0;
    box.innerHTML = '<div class="gx-bmode" role="radiogroup" aria-label="Type de respiration">' +
      Object.keys(MODES).map(function (k) { return '<label><input type="radio" name="gxm" value="' + k + '"' + (k === mode ? ' checked' : '') + '><span>' + MODES[k].n + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-bmode" role="radiogroup" aria-label="Durée">' + [1, 2, 4].map(function (m) { return '<label><input type="radio" name="gxt" value="' + m + '"' + (m === mins ? ' checked' : '') + '><span>' + m + (m === 1 ? ' minute' : ' minutes') + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-orb-wrap"><div class="gx-orb" id="gx-orb"><b id="gx-ph">Prêt ?</b><span id="gx-cnt"></span></div></div>' +
      '<p class="gx-btime" id="gx-btime" aria-live="off"></p>' +
      '<button class="btn btn-gold btn-block" type="button" id="gx-bgo">Commencer à respirer</button>' +
      '<p class="gx-sr" id="gx-blive" aria-live="assertive"></p>';
    var orb = $('gx-orb');
    box.addEventListener('change', function (e) {
      if (e.target.name === 'gxm') mode = e.target.value;
      if (e.target.name === 'gxt') mins = +e.target.value;
      if (timer) stop();
    });
    function stop(done) {
      clearInterval(timer); timer = null;
      orb.className = 'gx-orb'; orb.style.transitionDuration = '';
      $('gx-ph').textContent = done ? 'Bravo ❤' : 'Prêt ?'; $('gx-cnt').textContent = '';
      $('gx-btime').textContent = done ? 'Maintenant, seulement la mission suivante.' : '';
      $('gx-bgo').textContent = done ? 'Encore une série' : 'Commencer à respirer';
    }
    function phase() {
      var ph = MODES[mode].ph[pi % MODES[mode].ph.length];
      left = ph[1];
      $('gx-ph').textContent = ph[0]; $('gx-cnt').textContent = left;
      $('gx-blive').textContent = ph[0];
      orb.style.transitionDuration = ph[1] + 's';
      orb.className = 'gx-orb on ' + (ph[2] ? 'big' : 'small');
      if (navigator.vibrate) try { navigator.vibrate(ph[2] ? 40 : [20, 60, 20]); } catch (e) {}
    }
    $('gx-bgo').addEventListener('click', function () {
      if (timer) { stop(); return; }
      endAt = Date.now() + mins * 60000; pi = 0; phase();
      $('gx-bgo').textContent = 'Arrêter';
      track(box.getAttribute('data-tool') || 'miluim_gibush', 'breath', { mode: mode, mins: mins });
      timer = setInterval(function () {
        var rest = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        $('gx-btime').textContent = 'Temps restant :  ' + Math.floor(rest / 60) + ':' + ('0' + rest % 60).slice(-2);
        left--;
        if (left > 0) { $('gx-cnt').textContent = left; return; }
        pi++;
        if (Date.now() >= endAt && pi % MODES[mode].ph.length === 0) { stop(true); return; }
        phase();
      }, 1000);
    });
    // המשפט לרגע הקשה
    var m = $('gx-mishpat');
    if (m) {
      m.value = get('kelim-gibush-mishpat');
      m.addEventListener('input', function () { set('kelim-gibush-mishpat', m.value); });
      var big = $('gx-big');
      $('gx-show').addEventListener('click', function () {
        if (!m.value.trim()) { m.focus(); return; }
        big.querySelector('p').textContent = m.value.trim(); big.hidden = false; big.focus();
        track('miluim_gibush_pachad', 'mishpat');
      });
      big.addEventListener('click', function () { big.hidden = true; });
      big.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') big.hidden = true; });
    }
  }

  // ================= 3. מה לקחת לגיבוש =================
  var PACK = [
    ['Documents', ['Carte d’identité', 'Convocation au gibouch (imprimée ou sur le téléphone)', 'Certificats médicaux, si la convocation en demande', 'Liste des médicaments réguliers, s’il y en a']],
    ['Chaussures et tenue', ['Chaussures de course déjà portées (pas neuves !)', 'Une deuxième paire de chaussures de rechange', 'Beaucoup de paires de chaussettes', 'Vêtements de sport de rechange', 'Vêtement chaud pour la nuit', 'Chapeau']],
    ['Pour le corps', ['Grande bouteille d’eau', 'Crème solaire', 'Médicaments réguliers, s’il y en a', 'Pansements contre les ampoules', 'De quoi grignoter en route']],
    ['Nuit et toilette', ['Affaires de toilette et serviette', 'Sacs plastique pour le linge mouillé et sale', 'Chargeur de téléphone']],
    ['Pour la tête', ['Ma fiche « pourquoi », pliée dans le sac', 'Ma phrase pour le moment difficile', 'Le numéro de téléphone des parents noté sur un papier']]
  ];
  function pack() {
    var box = $('gx-pack'); if (!box) return;
    var KEY = 'kelim-gibush-pack', s = { c: {}, mine: [] };
    try { s = JSON.parse(get(KEY) || 'null') || s; } catch (e) {}
    s.c = s.c || {}; s.mine = s.mine || [];
    function save() { set(KEY, JSON.stringify(s)); }
    function all() { return PACK.concat(s.mine.length ? [['Ajoutés par moi', s.mine]] : []); }
    function draw() {
      var tot = 0, got = 0;
      box.innerHTML = '<div class="gx-pprog"><b id="gx-pn"></b><i aria-hidden="true"><em id="gx-pbar"></em></i></div>' +
        all().map(function (g, gi) {
          return '<fieldset class="gx-pg"><legend>' + esc(g[0]) + '</legend>' + g[1].map(function (it) {
            var k = it, on = !!s.c[k]; tot++; if (on) got++;
            return '<label class="gx-pi' + (on ? ' on' : '') + '"><input type="checkbox" data-k="' + esc(k) + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span>' +
              (g[0] === 'Ajoutés par moi' ? '<button type="button" class="gx-del" data-del="' + esc(k) + '" aria-label="Supprimer ' + esc(it) + '">✕</button>' : '') + '</label>';
          }).join('') + '</fieldset>';
        }).join('') +
        '<form class="gx-add" id="gx-add"><label for="gx-new" class="gx-sr">Ajouter un objet</label><input id="gx-new" type="text" maxlength="60" placeholder="Ajouter un objet (ex. : lunettes)"><button class="btn btn-line btn-sm" type="submit">Ajouter</button></form>' +
        '<div class="actions"><button class="btn btn-gold btn-sm" type="button" id="gx-pprint">🖨 Imprimer la liste</button>' +
        '<a class="btn btn-line btn-sm" id="gx-pwa" target="_blank" rel="noopener" href="#"><svg class="ic"><use href="#wa"/></svg> Envoyer la liste</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-pclear">Effacer les coches</button></div>';
      $('gx-pn').textContent = got === tot ? '✓ Tout est dans le sac. Bonne chance ❤' : 'Dans le sac :  ' + got + ' sur ' + tot;
      $('gx-pbar').style.width = Math.round(100 * got / tot) + '%';
      var txt = 'Que prendre au gibouch – ma liste :\n' + all().map(function (g) { return '\n' + g[0] + ':\n' + g[1].map(function (it) { return (s.c[it] ? '✅ ' : '⬜ ') + it; }).join('\n'); }).join('\n') + '\n\nCe qui est écrit sur la convocation fait foi. La liste vient de :  ' + location.origin + '/kelim/miluim/gibush/ma-lakachat/';
      $('gx-pwa').href = wa(txt);
      $('gx-add').addEventListener('submit', function (e) {
        e.preventDefault(); var v = $('gx-new').value.trim(); if (!v) return;
        if (s.mine.indexOf(v) < 0) s.mine.push(v); save(); draw(); $('gx-new').focus(); track('miluim_gibush_pack', 'add_item');
      });
      $('gx-pprint').addEventListener('click', function () { track('miluim_gibush_pack', 'print'); window.print(); });
      $('gx-pclear').addEventListener('click', function () { s.c = {}; save(); draw(); });
      $('gx-pwa').addEventListener('click', function () { track('miluim_gibush_pack', 'share'); });
    }
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (k == null) return;
      if (e.target.checked) s.c[k] = 1; else delete s.c[k];
      save(); track('miluim_gibush_pack', 'check');
      var y = window.scrollY; draw(); window.scrollTo(0, y);
      var el = box.querySelector('input[data-k="' + k.replace(/"/g, '\\"') + '"]'); if (el) el.focus();
    });
    box.addEventListener('click', function (e) {
      var d = e.target.getAttribute('data-del'); if (d == null) return;
      e.preventDefault(); s.mine = s.mine.filter(function (x) { return x !== d; }); delete s.c[d]; save(); draw();
    });
    draw();
  }

  check(); breath(); pack();
})();
