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
    if (!t) { status('Créez d\'abord un texte.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copié.'); }, function () { status('La copie a été bloquée. Sélectionnez le texte et copiez-le manuellement.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('Créez d\'abord un texte.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'Vous avez parcouru toutes les étapes. Si les symptômes persistent, contactez le fabricant ou la ligne 119.' : 'Terminé ' + n + ' sur ' + boxes.length + ' étapes.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Répondez aux trois questions.'); return; }
      var r;
      if (age === 'no') r = 'Selon vos réponses : probablement pas. L\'allocation est destinée aux personnes ayant atteint l\'âge de la retraite.';
      else if (benefit === 'none') r = 'Selon vos réponses : incertain. Il existe d\'autres groupes (par exemple, les bénéficiaires du soutien au revenu à partir de l\'âge de la retraite). Vérifiez par téléphone au *9696 ou au *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Selon vos réponses : vous semblez faire partie du groupe éligible. L\'allocation est versée automatiquement avec la prestation d\'octobre. Si elle n\'est pas arrivée, contactez le *6050.';
      else if (supp === 'unsure') r = 'Il vaut la peine de vérifier votre fiche de paie ou votre espace personnel en ligne pour voir si vous avez reçu un complément de revenu en octobre, novembre ou décembre.';
      else r = 'Selon vos réponses : sans complément de revenu et sans majoration pour handicap, vous n\'êtes probablement pas éligible. Si votre revenu est faible, vérifiez si vous avez droit au complément de revenu.';
      out(r + '\n\nIl ne s\'agit que d\'une vérification générale. La décision est prise par le Bituach Leumi (Sécurité sociale israélienne).');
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
      if (born || place) intro += ' ' + (first ? 'Je suis né(e)' : 'Année et lieu de naissance :') + (born ? ' à ' + born : '') + (place ? ' sur ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Ma famille : ' : 'Famille : ') + family + '.');
      if (study) p.push((first ? 'J\'ai étudié ' : 'Études : ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'Dans mon temps libre et dans mes études, je m\'intéresse à ' : 'Aujourd\'hui je travaille dans ') : 'Domaine de travail : ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'J\'adore ' : 'Loisirs : ') + hobby + '.');
      if (dream) p.push((first ? 'Mon rêve : ' : 'Objectifs pour l\'avenir : ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Relisez-le, corrigez-le et ajoutez une courte anecdote.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['Joyeux anniversaire, {n} ! Entre les réunions et les e-mails, tu rends la journée plus agréable. Je te souhaite une belle année, en bonne santé et sereine.',
        '{n}, mazal tov ! C\'est un plaisir de travailler à tes côtés. Puisses-tu trouver de nombreuses raisons de sourire cette année, aussi en dehors du bureau.',
        'Cher {n}, mazal tov pour ton anniversaire. Merci pour ton aide, ta patience et ta gentillesse. Puisse tout ce que tu donnes te revenir.'],
      short: ['Mazal tov, {n} ! Je te souhaite une année de santé, de joie et de réussite.', 'Joyeux anniversaire, {n} ! C\'est un vrai plaisir de t\'avoir dans l\'équipe.', '{n}, puisses-tu vivre jusqu\'à 120 ans, et que ton café soit toujours chaud.'],
      funny: ['Mazal tov, {n} ! Nous avons décidé qu\'aujourd\'hui tu es dispensée de répondre aux e-mails. La décision n\'a pas été approuvée, mais nous allons essayer.',
        '{n}, joyeux anniversaire ! Je te souhaite une année où chaque réunion se termine plus tôt.',
        'Mazal tov, {n} ! Que l\'imprimante fonctionne toujours, qu\'une place de parking t\'attende toujours, et que le gâteau de la cuisine ne soit jamais épuisé avant ton arrivée.'],
      formal: ['Bonjour {n}, chaleureux vœux pour ton anniversaire. Je te souhaite une année de santé, d\'épanouissement et de réussite dans tout ce que tu entreprends.',
        'À {n}, mazal tov pour ton anniversaire. Nous apprécions beaucoup ta contribution et espérons continuer à travailler ensemble.',
        '{n}, meilleurs vœux pour ton anniversaire. Puisse-t-il être une année de travail enrichissant et de bons moments en famille.'],
      team: ['{n}, de la part de toute l\'équipe : mazal tov ! Tu fais partie de nous, et nous sommes heureux que tu sois là. Passe une excellente année !',
        'Nous tous ensemble : joyeux anniversaire, {n} ! Puisse ton année être pleine de réussites, et puissions-nous continuer à les célébrer ensemble.',
        'Mazal tov à {n} de la part de tous vos amis du travail. Merci d\'être toujours prête à aider. Jusqu\'à 120 ans !']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Cher ami');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nBien à vous, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Vous avez signalé un symptôme qui ne peut pas attendre. Douleur thoracique, essoufflement ou évanouissement : appelez immédiatement le Magen David Adom au 101. Pensées de vous faire du mal : appelez ERAN au 1201, ou le 101, ou rendez-vous aux urgences, et ne restez pas seul.';
      else if (n >= 5) r = 'Vous avez marqué ' + n + ' symptômes. C\'est beaucoup à porter seul. Il vaut la peine de consulter votre médecin de famille ou un psychologue, surtout si cela se prolonge ou affecte votre quotidien.';
      else if (n) r = 'Vous avez marqué ' + n + ' symptômes. Ce type de réactions est fréquent après une rupture. Si elles ne s\'atténuent pas avec le temps ou perturbent votre vie quotidienne, consultez un professionnel.';
      else r = 'Vous n\'avez coché aucun symptôme. Vous avez le droit d\'être triste.';
      out(r + '\n\nCeci n\'est pas un diagnostic.');
      status('');
    });
  }
})();
