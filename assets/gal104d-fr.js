/* גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה, ברכה לחברה מהעבודה, פרידה. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g104]');
  if (!box) return;
  var kind = box.getAttribute('data-g104');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function val(k) { var e = $('[data-f="' + k + '"]'); return e ? e.value.trim() : ''; }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function out(t) { var d = $('[data-doc]'); if (d) d.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Rédigez d\'abord un texte.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copié.'); }, function () { status('La copie a été bloquée. Sélectionnez le texte et copiez-le manuellement.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('Rédigez d\'abord un texte.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'Vous avez parcouru toutes les étapes. Si les signes persistent, contactez le fabricant ou la ligne 119.' : 'Terminé : ' + n + ' sur ' + boxes.length + ' étapes.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Répondez aux trois questions.'); return; }
      var r;
      if (age === 'no') r = 'D\'après vos réponses : probablement pas. L\'allocation est destinée aux personnes ayant atteint l\'âge de la retraite.';
      else if (benefit === 'none') r = 'D\'après vos réponses : pas certain. D\'autres groupes sont éligibles (par exemple les personnes percevant un complément de revenu à partir de l\'âge de la retraite). Vérifiez par téléphone au *9696 ou au *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'D\'après vos réponses : vous semblez faire partie du groupe éligible. L\'allocation est versée automatiquement avec la pension d\'octobre. Si elle n\'est pas arrivée, contactez le *6050.';
      else if (supp === 'unsure') r = 'Vérifiez votre fiche de paie ou votre espace personnel pour voir si vous avez reçu un complément de revenu en octobre, novembre ou décembre.';
      else r = 'D\'après vos réponses : sans complément de revenu ni complément d\'invalidité, vous n\'êtes probablement pas éligible. Si vos revenus sont faibles, vérifiez si vous pouvez prétendre à un complément de revenu.';
      out(r + '\n\nIl ne s\'agit que d\'une vérification générale. La décision revient au Bitouah Leoumi (Institut national d\'assurance).');
      status('');
    });
  }

  if (kind === 'bio') {
    on('[data-make]', function () {
      var name = val('name');
      if (!name) { status('Saisissez un nom.'); return; }
      var st = val('style'), first = st === 'personal' || st === 'school';
      var born = val('born'), place = val('place'), family = val('family'), study = val('study'), work = val('work'), hobby = val('hobby'), dream = val('dream');
      var p = [];
      var intro = first ? 'Je m\'appelle ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'Je suis né(e)' : 'Année et lieu de naissance :') + (born ? ' à ' + born : '') + (place ? ' à ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Ma famille : ' : 'Famille : ') + family + '.');
      if (study) p.push((first ? 'J\'ai étudié ' : 'Formation : ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'Dans mon temps libre et mes études, je m\'implique dans ' : 'Aujourd\'hui, je m\'implique dans ') : 'Domaine d\'activité : ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'J\'aime ' : 'Loisirs : ') + hobby + '.');
      if (dream) p.push((first ? 'Mon rêve : ' : 'Objectifs pour l\'avenir : ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Le lire, le corriger et ajouter une courte nouvelle.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['Joyeux anniversaire, {n} ! Entre les réunions et les e-mails, c\'est toi qui rends la journée plus agréable. Je te souhaite une année bonne, en bonne santé et sereine.',
        '{n}, joyeux anniversaire ! C\'est un plaisir de travailler à côté de toi. Puisses-tu trouver beaucoup de raisons de sourire cette année, en dehors du bureau aussi.',
        'Cher/Chère {n}, joyeux anniversaire. Merci pour ton aide, ta patience et ta gentillesse. Puisse tout ce que tu donnes te revenir.'],
      short: ['Joyeux anniversaire, {n} ! À une année de santé, de joie et de réussite.', 'Joyeux anniversaire, {n} ! C\'est un plaisir de t\'avoir dans l\'équipe.', '{n}, puisses-tu vivre jusqu\'à 120 ans, et que ton café soit toujours chaud.'],
      funny: ['Joyeux anniversaire, {n} ! Nous avons décidé que tu es dispensée de répondre aux e-mails aujourd\'hui. La décision n\'a pas été approuvée, mais nous allons essayer.',
        '{n}, joyeux anniversaire ! Nous te souhaitons une année où chaque réunion se termine plus tôt.',
        'Joyeux anniversaire, {n} ! Puisse l\'imprimante toujours fonctionner, ta place de parking t\'attendre, et le gâteau de la cuisine ne jamais finir avant que tu n\'arrives.'],
      formal: ['Cher/Chère {n}, chaleureux vœux à l\'occasion de ton anniversaire. Nous te souhaitons une année de santé, d\'épanouissement et de réussite dans tout ce que tu entreprends.',
        'À {n}, joyeux anniversaire. Nous apprécions beaucoup ta contribution et espérons continuer à travailler ensemble.',
        '{n}, meilleurs vœux à l\'occasion de ton anniversaire. Puisse-t-elle être une année de travail gratifiant et de moments de qualité en famille.'],
      team: ['{n}, de la part de toute l\'équipe : joyeux anniversaire ! Tu fais partie intégrante de nous, et nous sommes heureux de t\'avoir parmi nous. Excellente année !',
        'Nous tous ensemble : joyeux anniversaire, {n} ! Puisse ton année être pleine de réussites, et puissions-nous continuer à les célébrer ensemble.',
        'Joyeux anniversaire à {n} de la part de tous tes collègues. Merci d\'être toujours prête à aider. Jusqu\'à 120 ans !']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Cher ami');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nMeilleurs vœux, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Vous avez coché quelque chose qui ne peut pas attendre. Douleur thoracique, essoufflement ou évanouissement : appelez immédiatement le Magen David Adom (MDA) au 101. Pensées de vous faire du mal : appelez ERAN au 1201 ou au 101, ou rendez-vous aux urgences, et ne restez pas seul(e).';
      else if (n >= 5) r = 'Vous avez vérifié ' + n + ' symptômes. C\'est beaucoup à porter seul(e). Il est conseillé de consulter votre médecin de famille ou un thérapeute, surtout si cela persiste ou affecte votre quotidien.';
      else if (n) r = 'Vous avez vérifié ' + n + ' symptômes. Des réactions de ce type sont courantes après une rupture. Si elles ne s\'atténuent pas avec le temps ou perturbent votre quotidien, consultez un professionnel.';
      else r = 'Vous n\'avez coché aucun symptôme. Il est tout de même normal d\'être triste.';
      out(r + '\n\nCeci n\'est pas un diagnostic.');
      status('');
    });
  }
})();
