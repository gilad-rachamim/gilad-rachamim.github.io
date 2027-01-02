// הכנה לוועדה: טופס → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('va-form'), card = $('va-card');
  if (!form || !card) return;
  var KEY = 'kelim-shikum-vaada', TOOL = 'shikum_vaada';
  var F = [['what', ''], ['name', ''], ['sheina', 'Sommeil'], ['avoda', 'Travail ou études'], ['bait', 'À la maison et en famille'], ['yetzia', 'Sortir, conduire, lieux bondés'],
    ['rikuz', 'Concentration et mémoire'], ['guf', 'Corps et douleurs'], ['yom', 'Une journée ordinaire pour moi'], ['ozer', 'Ce qui et ceux qui m’aident'], ['q', 'Questions que je veux poser'], ['lehavi', 'Ce que j’ai apporté']];
  var HARD = ['sheina', 'avoda', 'bait', 'yetzia', 'rikuz', 'guf'];
  // בכניסה הראשונה: דוגמה מלאה, כדי שיהיה ברור איך הדף נראה. מוחקים וכותבים במקום.
  var EX = { demo: 1, theme: 'lavan', what: 'Commission médicale, lundi 9 h 00', name: '',
    sheina: 'Je me réveille trois ou quatre fois par nuit. Fatigué presque chaque matin.',
    avoda: 'J’ai du mal à tenir une journée de travail complète. Au bout de deux heures, il me faut une longue pause.',
    bait: 'Un bruit fort me fait sursauter. Parfois je m’emporte contre les enfants et je le regrette ensuite.',
    yetzia: 'J’évite les centres commerciaux et les grands événements. Je ne conduis que sur des routes que je connais.',
    rikuz: 'J’oublie les rendez-vous si je ne les note pas. J’ai du mal à lire une longue lettre jusqu’au bout.',
    guf: 'Mal de dos après plus d’une heure assis.',
    yom: 'Je me lève après une nuit difficile, j’essaie de travailler quelques heures, je rentre me reposer. Le soir, je n’ai pas la force de sortir.',
    ozer: 'Un traitement une fois par semaine. Une marche le matin. Un proche me rappelle les rendez-vous.',
    q: 'Quelle est l’étape après la commission, et quand viendra la réponse ?\nPeut-on recevoir la décision par écrit ?\nÀ qui s’adresser en cas de question sur la décision ?',
    lehavi: 'La convocation, les lettres des médecins, la liste des médicaments' };
  var st = {};
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); st = sv || JSON.parse(JSON.stringify(EX)); } catch (e) { st = JSON.parse(JSON.stringify(EX)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  var text = '';
  function draw() {
    $('va-demo').hidden = !st.demo;
    card.className = 'sk-card t-' + (st.theme || 'lavan');
    [].forEach.call($('va-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === (st.theme || 'lavan')); });
    var title = 'Préparation à la commission' + (v('name') ? ' – ' + v('name') : '');
    var hard = HARD.filter(function (k) { return v(k); });
    var rest = F.slice(8).filter(function (f) { return v(f[0]); });
    var html = '<h3>' + esc(title) + '</h3><p class="s2">' + (v('what') ? esc(v('what')) : 'Ce qu’il est important pour moi de raconter et de demander') + '</p>';
    if (hard.length) html += '<h4>Ce qui m’est difficile au quotidien</h4><ul>' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '<li><b>' + f[1] + ':</b> ' + esc(v(k)) + '</li>'; }).join('') + '</ul>';
    html += rest.map(function (f) {
      if (f[0] === 'q') return '<h4>' + f[1] + '</h4><ol>' + lines('q').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      return '<h4>' + f[1] + '</h4><p class="nt">' + esc(v(f[0])) + '</p>';
    }).join('');
    if (!hard.length && !rest.length) html += '<p class="s2">Remplissez ci-dessus, et la page se construit ici.</p>';
    html += '<p class="ft">J’ai écrit ceci chez moi, pour ne rien oublier en commission.</p>';
    card.innerHTML = html;
    text = title + (v('what') ? '\n' + v('what') : '') +
      (hard.length ? '\n\n*Ce qui m’est difficile au quotidien*\n' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '▫️ ' + f[1] + ': ' + v(k); }).join('\n') : '') +
      rest.map(function (f) { return '\n\n*' + f[1] + '*\n' + (f[0] === 'q' ? lines('q').map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : v(f[0])); }).join('');
    $('va-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { F.forEach(function (f) { form.querySelector('[name=' + f[0] + ']').value = st[f[0]] || ''; }); }
  form.addEventListener('input', function () {
    F.forEach(function (f) { st[f[0]] = form.querySelector('[name=' + f[0] + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('va-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { var t = st.theme; st = { demo: 0, theme: t }; save(); fill(); draw(); }
  $('va-clear').addEventListener('click', clear);
  $('va-new').addEventListener('click', function () { if (st.demo || confirm('Effacer toute la page ?')) clear(); });
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('va-print').addEventListener('click', function () { used('print'); window.print(); });
  $('va-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
