// SPDX-License-Identifier: GPL-3.0-or-later
// לוח פעילות לחופשת חנוכה – /kodesh/chanuka/chufsha/
// רעיון לכל יום, בבית ובחינם, לשלוש קבוצות גיל. מסמנים "עשינו" (נשמר בטלפון).
(function () {
  'use strict';
  var TOOL = 'chanuka_chufsha', KEY = 'kodesh-chanuka-chufsha';
  function $(id) { return document.getElementById(id); }
  var AGES = ['Petits (3–6)', 'Écoliers (7–10)', 'Grands (11 ans et plus)'];
  var DAYS = [
    { t: 'On construit une hanoukia', a: [
      'Une hanoukia en pâte à modeler : huit boules alignées et une plus haute pour le chamach.',
      'Une hanoukia en bouchons, carton et papier alu. On colle, on peint, et on la pose près de la fenêtre (sans flamme).',
      'Une hanoukia en Lego ou en carton, avec un plan sur papier avant de construire. Prenez-la en photo et envoyez-la aux grands-parents.'] },
    { t: 'On colorie et on raconte', a: [
      'Coloriages de Hanouka – sur téléphone ou imprimés. <a href="/kodesh/chanuka/tzviya/">Vers les coloriages</a>',
      'Théâtre de marionnettes en chaussettes : on raconte l’histoire des Hasmonéens et chaque enfant prête sa voix à un personnage.',
      'Une BD en quatre cases sur le miracle de la fiole d’huile. Qui veut ajoute des bulles.'] },
    { t: 'Le jour de la toupie', a: [
      'Course de toupies sur la table : laquelle tourne le plus longtemps ? <a href="/kodesh/chanuka/sevivon/">Toupie sur téléphone</a>',
      'Jeu de toupie avec une cagnotte de bonbons ou de légumes secs, selon les vraies règles.',
      'On fabrique une toupie en carton et un bâton, et on teste comment la forme change la rotation.'] },
    { t: 'La cuisine de Hanouka', a: [
      'On décore des biscuits ou des tranches de pain en forme de toupie, avec de la pâte à tartiner et des bonbons.',
      'On pétrit la pâte et on forme des boules pour les soufganiot avec un adulte (seul l’adulte fait la friture).',
      'On prépare soi-même des latkes pour toute la famille, avec un adulte près de la poêle. <a href="/kodesh/chanuka/matkonim/">Vers les recettes</a>'] },
    { t: 'Une petite bonne action', a: [
      'On dessine un « Joyeux Hanouka » pour un voisin ou la grand-mère, et on le lui apporte ensemble.',
      'On prépare un petit mot de merci pour la maîtresse, le professeur ou le gardien, et on ajoute un bonbon.',
      'On téléphone à une personne âgée ou seule pour lui souhaiter un joyeux Hanouka. <a href="/kodesh/chanuka/chesed/">D’autres idées de bonnes actions</a>'] },
    { t: 'La tournée des hanoukiot', a: [
      'Après l’allumage, on fait une petite promenade dans le quartier et on compte les hanoukiot aux fenêtres.',
      'Qui trouve le plus de hanoukiot aux fenêtres ? Chacun note, puis on compare.',
      'On photographie la plus belle hanoukia du quartier (depuis la rue, sans entrer) et on crée un album de famille de la fête.'] },
    { t: 'Soirée chants', a: [
      'On chante ensemble près des bougies, avec des gestes pour chaque chanson.',
      'Chaque enfant choisit une chanson et l’apprend à toute la famille. <a href="/kodesh/chanuka/shiron/">Vers le recueil de chants</a>',
      'On enregistre la famille qui chante Maoz Tsour et on l’envoie aux grands-parents.'] },
    { t: 'Zot Hanouka', a: [
      'Chacun raconte un petit miracle qui lui est arrivé cette année, et on allume ensemble.',
      'Quiz familial en deux équipes, avec un petit prix pour les gagnants. <a href="/kodesh/chanuka/chidon/">Vers le quiz</a>',
      'On s’écrit une lettre « ce que je veux ajouter l’année prochaine » et on la garde jusqu’au prochain Hanouka.'] }
  ];
  var st = { done: {}, cur: 0 }, first = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv.done) st.done = sv.done; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ done: st.done })); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, day: st.cur + 1 }); }
  var NUM = ['1', '2', '3', '4', '5', '6', '7', '8'];

  function tabs() {
    $('cf-tabs').innerHTML = DAYS.map(function (d, i) {
      return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === st.cur) + '"' + (st.done[i] ? ' class="done"' : '') + '>Jour ' + NUM[i] + (st.done[i] ? ' ✓' : '') + '</button>';
    }).join('');
    $('cf-tabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.cur = +b.getAttribute('data-i'); show(); used('day'); }; });
  }
  function show() {
    var d = DAYS[st.cur];
    $('cf-title').textContent = 'Jour ' + NUM[st.cur] + ' de Hanouka : ' + d.t;
    $('cf-ideas').innerHTML = d.a.map(function (x, j) { return '<li><b>' + AGES[j] + '</b><span>' + x + '</span></li>'; }).join('');
    $('cf-done').textContent = st.done[st.cur] ? '✓ Fait ! (annuler)' : 'Fait aujourd’hui ✓';
    $('cf-done').className = 'btn ' + (st.done[st.cur] ? 'btn-line' : 'btn-gold');
    var plain = d.a.map(function (x, j) { return '• ' + AGES[j] + ': ' + x.replace(/<[^>]+>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').trim(); }).join('\n');
    $('cf-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Idée pour les vacances de Hanouka – jour ' + NUM[st.cur] + ': ' + d.t + '\n' + plain + '\n\nUne idée par jour, à la maison et gratuitement :\n' + location.origin + '/kodesh/chanuka/chufsha/');
    var sh = '';
    if (first) {
      var dd = new Date(first.getFullYear(), first.getMonth(), first.getDate() + st.cur);
      sh = (dd.getDay() === 6 ? '🕯️ Cette année, ce jour tombe un Chabbat : choisissez seulement ce qui est permis le Chabbat (sans pâte à modeler, collage, écriture, photo ni enregistrement). ' : '') + 'Cette année : ' + dd.getDate() + '.' + (dd.getMonth() + 1) + '.';
    }
    $('cf-shabbat').textContent = sh;
    var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
    $('cf-count').textContent = n ? 'Vous avez fait ' + n + ' jours sur 8' + (n === 8 ? ' – bravo ! 🎉' : '') : '';
    tabs();
  }
  $('cf-done').onclick = function () { st.done[st.cur] = st.done[st.cur] ? 0 : 1; save(); show(); if (st.done[st.cur]) used('done'); };
  $('cf-wa').addEventListener('click', function () { used('wa'); });
  $('cf-print').onclick = function () {
    $('cf-all').innerHTML = DAYS.map(function (d, i) {
      return '<div class="cf-p"><h3>Jour ' + NUM[i] + ': ' + d.t + '</h3><ul>' + d.a.map(function (x, j) { return '<li><b>' + AGES[j] + ':</b> ' + x.replace(/<a [^>]*>.*?<\/a>/g, '') + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    used('print'); window.print();
  };

  // היום הנוכחי של חנוכה, אם אנחנו בתוך החג
  function today() {
    var H = window.hebcal; if (!H) return;
    var now = new Date(), hy = new H.HDate(now).getFullYear();
    var f = new H.HDate(25, H.months.KISLEV, hy).greg(), d = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(f.getFullYear(), f.getMonth(), f.getDate())) / 864e5);
    first = f;
    if (d >= 0 && d < 8) st.cur = d;
    show();
    if (d >= 0 && d < 8) return;
    else if (d < 0) $('cf-when').textContent = 'Premier jour de Hanouka cette année : ' + f.getDate() + '.' + (f.getMonth() + 1) + ' (la première bougie, la veille au soir).';
  }
  show();
  (function wait(n) { if (window.hebcal) today(); else if (n < 40) setTimeout(function () { wait(n + 1); }, 120); })(0);
})();
