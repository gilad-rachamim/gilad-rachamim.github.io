// מבחן עיוורון צבעים (/kelim/briut/ivaron-tzvaim/) – לוחות נקודות בסגנון אישיהרה, נוצרים בקנבס בכל כניסה.
// איך זה עובד: הצבעים מחושבים במרחב LMS (תגובת שלושת סוגי הקולטנים בעין, מטריצת Viénot 1999).
// בלוח "פרוטן" המספר שונה מהרקע רק בערוץ L (הקולטן האדום) – מי שחסר לו L (פרוטנופיה) רואה אותם זהים.
// בלוח "דויטרן" ההבדל רק בערוץ M (הקולטן הירוק). רעש בהירות זהה במספר וברקע, כדי שהבהירות לא תסגיר את הספרה.
// חמישה לוחות לכל סוג, מהקל לקשה, ועוד לוח ביקורת שכולם רואים. לא אבחון – רק סינון ראשוני; אבחון אצל אופטומטריסט.
// מדידה: window.toolUsed – answer / finish / restart / share, פעם אחת לכל פעולה בביקור. בלי התשובות עצמן.
(function () {
  'use strict';
  var FR = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2) === 'fr';
  function t(o) { return FR ? o.fr : o.he; }
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('it-plate'); if (!cv) return;
  var done = {};
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'briut_ivaron_tzvaim', { action: x }); }
  // ---------- צבע ----------
  var M = [[17.8824, 43.5161, 4.11935], [3.45565, 27.1554, 3.86714], [0.0299566, 0.184309, 1.46709]];
  var MI = [[0.0809444479, -0.130504409, 0.116721066], [-0.0102485335, 0.0540193266, -0.113614708], [-0.000365296938, -0.00412161469, 0.693511405]];
  function mul(A, v) { return [A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2], A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2], A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2]]; }
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function gam(c) { c = Math.max(0, Math.min(1, c)); return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); }
  function toRGB(lms) { var r = mul(MI, lms); return [gam(r[0]), gam(r[1]), gam(r[2])]; }
  function toLMS(rgb) { return mul(M, [lin(rgb[0]), lin(rgb[1]), lin(rgb[2])]); }
  function sim(rgb, type) {
    var q = toLMS(rgb);
    if (type === 'p') q[0] = 2.02344 * q[1] - 2.52581 * q[2];
    else if (type === 'd') q[1] = 0.494207 * q[0] + 1.24827 * q[2];
    return toRGB(q);
  }
  // ---------- אקראיות עם זרע ----------
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // ---------- הלוחות ----------
  var BASES = [[178, 150, 96], [186, 158, 120], [170, 156, 104], [190, 150, 110]];
  var NUMS = [2, 3, 5, 6, 7, 8, 9, 12, 15, 16, 26, 29, 35, 42, 45, 57, 73, 74, 96, 97];
  var LEVELS = [0.19, 0.14, 0.105, 0.08, 0.062];
  var plates = [], cur = 0, answers = [], seed0 = 0, cache = {};
  function setup() {
    seed0 = (Date.now() & 0xffff) + 1;
    var r = rng(seed0), pool = NUMS.slice(), pick = function () { return pool.splice(Math.floor(r() * pool.length), 1)[0]; };
    plates = [{ t: 'c', n: 12, d: 0 }];
    LEVELS.forEach(function (d, i) { plates.push({ t: 'd', n: pick(), d: d, lv: i }); plates.push({ t: 'p', n: pick(), d: d, lv: i }); });
    answers = []; cur = 0; cache = {};
  }
  function data(i) {
    if (cache[i]) return cache[i];
    var P = plates[i], W = 400, R = 192, r = rng(seed0 * 31 + i * 7919);
    // מסכת הספרה
    var mc = document.createElement('canvas'); mc.width = mc.height = W;
    var mx = mc.getContext('2d'); mx.fillStyle = '#000'; mx.textAlign = 'center'; mx.textBaseline = 'middle';
    mx.font = '900 ' + (String(P.n).length > 1 ? 210 : 250) + 'px Arial, Helvetica, sans-serif'; mx.fillText(String(P.n), W / 2, W / 2 + 8);
    var mask = mx.getImageData(0, 0, W, W).data;
    function inside(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < W && mask[(y * W + x) * 4 + 3] > 128; }
    // אריזת עיגולים
    var dots = [], grid = {}, G = 24, fails = 0;
    function near(x, y, rad) {
      var gx = Math.floor(x / G), gy = Math.floor(y / G);
      for (var a = gx - 1; a <= gx + 1; a++) for (var b = gy - 1; b <= gy + 1; b++) {
        var cell = grid[a + ',' + b]; if (!cell) continue;
        for (var k = 0; k < cell.length; k++) { var o = cell[k], dx = o.x - x, dy = o.y - y, m = o.r + rad + 1.6; if (dx * dx + dy * dy < m * m) return true; }
      }
      return false;
    }
    while (fails < 9000) {
      var rad = 3.2 + Math.pow(r(), 1.6) * 8.3, ang = r() * 6.2832, dist = Math.sqrt(r()) * (R - rad), x = W / 2 + Math.cos(ang) * dist, y = W / 2 + Math.sin(ang) * dist;
      if (near(x, y, rad)) { fails++; continue; }
      var d = { x: x, y: y, r: rad }; dots.push(d);
      var key = Math.floor(x / G) + ',' + Math.floor(y / G); (grid[key] = grid[key] || []).push(d);
    }
    var base = toLMS(BASES[i % BASES.length]);
    dots.forEach(function (o) {
      var hits = [[0, 0], [.55, 0], [-.55, 0], [0, .55], [0, -.55]].filter(function (q) { return inside(o.x + q[0] * o.r, o.y + q[1] * o.r); }).length;
      o.fig = hits >= 3;
      var q = base.slice();
      if (P.t === 'c') { if (o.fig) { q = toLMS([196, 74, 40]); } else { q = toLMS([150, 172, 128]); } }
      else { var ch = P.t === 'p' ? 0 : 1; q[ch] *= 1 + (o.fig ? 1 : -1) * P.d / 2; }
      var f = [0.8, 0.87, 0.93, 1, 1.06][Math.floor(r() * 5)], s = 1 + (r() - 0.5) * 0.5;
      q = [q[0] * f, q[1] * f, q[2] * f * s];
      o.c = toRGB(q);
    });
    return (cache[i] = { dots: dots, n: P.n, t: P.t, d: P.d });
  }
  function draw(canvas, i, type) {
    var D = data(i), x = canvas.getContext('2d');
    x.clearRect(0, 0, 400, 400);
    x.fillStyle = '#f4efe6'; x.beginPath(); x.arc(200, 200, 198, 0, 6.2832); x.fill();
    D.dots.forEach(function (o) {
      var c = type ? sim(o.c, type) : o.c;
      x.fillStyle = 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 6.2832); x.fill();
    });
  }
  // ---------- מהלך המבחן ----------
  function show() {
    draw(cv, cur);
    $('it-step').textContent = t({ he: 'Planche ', fr: 'Planche ' }) + (cur + 1) + t({ he: ' sur ', fr: ' sur ' }) + plates.length;
    $('it-bar').value = cur; $('it-bar').max = plates.length;
    cv.setAttribute('aria-label', t({ he: 'Planche ', fr: 'Planche ' }) + (cur + 1) + t({ he: ' : un cercle de points colorés, avec éventuellement un chiffre à l\'intérieur', fr: ' : un cercle de points colorés, avec peut-être un nombre à l’intérieur' }));
    $('it-ans').value = '';
  }
  function answer(v) {
    v = String(v).replace(/\D/g, '');
    used('answer');
    answers[cur] = v;
    cur++;
    if (cur < plates.length) { show(); if (!matchMedia('(pointer:coarse)').matches) $('it-ans').focus(); }
    else finish();
  }
  function finish() {
    used('finish');
    var nd = 0, np = 0, ctl = answers[0] === '12';
    plates.forEach(function (P, i) { if (P.t !== 'c' && answers[i] !== String(P.n)) { if (P.t === 'd') nd++; else np++; } });
    var tot = nd + np, big, msg, cls;
    if (!ctl) { big = t({ he: 'Vous devriez refaire le test', fr: 'Mieux vaut refaire le test' }); msg = t({ he: 'Vous n\'avez pas non plus identifié la planche de contrôle (12), que presque tout le monde voit. L\'écran est peut-être sombre, un filtre de lumière bleue ou le mode nuit est peut-être activé, ou la réponse a peut-être été mal saisie. Augmentez la luminosité, désactivez le filtre de lumière bleue et réessayez.', fr: 'Vous n’avez pas non plus reconnu la planche de contrôle (12), que presque tout le monde voit. L’écran est peut-être sombre, un filtre de lumière bleue ou le mode nuit est actif, ou la réponse a été mal saisie. Augmentez la luminosité, désactivez le filtre de lumière bleue et réessayez.' }); cls = 'warn'; }
    else if (tot <= 1) { big = t({ he: '✅ Vision des couleurs rouge-vert normale', fr: '✅ Vision rouge-vert normale' }); msg = t({ he: 'Vous avez identifié ', fr: 'Vous avez reconnu ' }) + (10 - tot) + t({ he: ' planches sur 10. Selon ce test, il n\'y a aucun signe de daltonisme rouge-vert. Une erreur sur la planche la plus difficile est courante, même chez les personnes ayant une excellente vision des couleurs.', fr: ' planches sur 10. Selon ce test, rien n’indique un daltonisme rouge-vert. Une erreur sur la planche la plus difficile est courante, même avec une très bonne vision des couleurs.' }); cls = 'ok'; }
    else {
      var type = nd >= np + 2 ? t({ he: 'Deutan – difficulté à identifier le vert (le type le plus courant)', fr: 'deutan : difficulté à repérer le vert (le type le plus fréquent)' }) : np >= nd + 2 ? t({ he: 'Protan – difficulté à identifier le rouge', fr: 'protan : difficulté à repérer le rouge' }) : t({ he: 'Rouge-vert (le type exact n\'est pas clair d\'après le test)', fr: 'rouge-vert (le type exact n’est pas clair d’après le test)' });
      var sev = Math.max(nd, np) >= 4 ? t({ he: 'à un niveau marqué', fr: 'de niveau marqué' }) : t({ he: 'à un niveau léger à modéré', fr: 'de niveau léger à modéré' });
      big = t({ he: '⚠️ Daltonisme rouge-vert possible', fr: '⚠️ Daltonisme rouge-vert possible' }); msg = t({ he: 'Vous avez manqué ', fr: 'Vous avez raté ' }) + tot + t({ he: ' planches sur 10. Le profil correspond à ', fr: ' planches sur 10. Le profil correspond à un ' }) + type + ', ' + sev + t({ he: '. Il ne s\'agit pas d\'un diagnostic : il est utile de passer un examen complet chez un optométriste ou un ophtalmologue (test d\'Ishihara imprimé).', fr: '. Ce n’est pas un diagnostic : mieux vaut un examen en règle chez un optométriste ou un ophtalmologue (test d’Ishihara imprimé).' }); cls = 'warn';
    }
    $('it-big').textContent = big; $('it-big').className = 'kd-big ' + cls; $('it-msg').textContent = msg;
    var ul = $('it-list'); ul.textContent = '';
    plates.forEach(function (P, i) {
      var li = document.createElement('li'), okk = answers[i] === String(P.n);
      li.textContent = (okk ? '✅ ' : '❌ ') + t({ he: 'Planche ', fr: 'Planche ' }) + (i + 1) + (P.t === 'c' ? t({ he: ' (contrôle)', fr: ' (contrôle)' }) : P.t === 'd' ? t({ he: ' (vert, niveau ', fr: ' (vert, niveau ' }) + (P.lv + 1) + ')' : t({ he: ' (rouge, niveau ', fr: ' (rouge, niveau ' }) + (P.lv + 1) + ')') +
        t({ he: ' : le chiffre ', fr: ' : le nombre ' }) + P.n + t({ he: ' · vous avez répondu ', fr: ' · votre réponse : ' }) + (answers[i] ? answers[i] : t({ he: '« Je ne vois pas »', fr: '« je ne vois rien »' }));
      ul.appendChild(li);
    });
    $('it-q').hidden = true; $('it-box').hidden = false;
    simShow();
    $('it-box').scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.IT_LAST = { nd: nd, np: np, ctl: ctl };
  }
  function simShow() { var i = +$('it-sim-plate').value || 1; draw($('it-sim-n'), i); draw($('it-sim-p'), i, 'p'); draw($('it-sim-d'), i, 'd'); }
  $('it-form').addEventListener('submit', function (e) { e.preventDefault(); var v = $('it-ans').value.trim(); if (!v) { $('it-ans').focus(); return; } answer(v); });
  $('it-none').addEventListener('click', function () { answer(''); });
  [].forEach.call(document.querySelectorAll('.it-key'), function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-k'), a = $('it-ans'); if (k === 'del') a.value = a.value.slice(0, -1); else if (a.value.length < 2) a.value += k; });
  });
  $('it-again').addEventListener('click', function () { used('restart'); setup(); $('it-box').hidden = true; $('it-q').hidden = false; show(); cv.scrollIntoView({ block: 'center' }); });
  $('it-sim-plate').addEventListener('change', simShow);
  $('it-share').addEventListener('click', function () {
    used('share');
    var shareText = FR ? 'J’ai fait un test de daltonisme gratuit, 11 planches en une minute. Essayez aussi : https://hakelim.com/kelim/briut/ivaron-tzvaim/fr/' : 'J\'ai fait un test gratuit de daltonisme, 11 planches en une minute. Essayez aussi : https://hakelim.com/kelim/briut/ivaron-tzvaim/';
    if (navigator.share) navigator.share({ text: shareText }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(shareText), '_blank', 'noopener');
  });
  window.IT_API = { data: function (i) { return data(i); }, sim: sim, plates: function () { return plates; }, toLMS: toLMS };
  setup(); show();
})();
