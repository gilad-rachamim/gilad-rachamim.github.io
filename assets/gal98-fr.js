/* גל 98: הכל נשאר בדפדפן, בלי שמירה */
(function () {
  var box = document.querySelector('[data-gal98]');
  if (!box) return;
  var q = function (n) { return box.querySelector('[data-gal98-' + n + ']'); };
  var val = function (n) { return q(n).value.trim(); };
  var out = q('out'), status = q('status');
  var say = function (t) { status.textContent = t; };
  var kind = box.getAttribute('data-gal98');
  var example = { since: 'Il y a environ deux semaines', what: 'Décrivez ici, avec vos propres mots, ce que vous avez remarqué, quand cela se produit et ce qui l\'influence', meds: 'Nom du médicament ou du complément et moment de la prise', own: 'Ai-je besoin d\'examens ?' };

  function visit() {
    var lines = ['Fiche pour une consultation chez un professionnel – ' + box.getAttribute('data-topic'), ''];
    lines.push('Depuis quand : ' + (val('since') || '—'));
    lines.push('Ce que j\'ai remarqué : ' + (val('what') || '—'));
    lines.push('Médicaments et compléments : ' + (val('meds') || '—'));
    lines.push('', 'Questions que je souhaite poser :');
    var n = 0;
    box.querySelectorAll('[data-gal98-q]').forEach(function (c) { if (c.checked) lines.push(++n + '. ' + c.value); });
    if (val('own')) lines.push(++n + '. ' + val('own'));
    if (!n) lines.push('—');
    return lines.join('\n');
  }

  function cost() {
    var v = {}, bad = false;
    ['people', 'nights', 'bed', 'days', 'food', 'guide', 'extra'].forEach(function (k) {
      v[k] = Number(q(k).value || 0);
      if (!isFinite(v[k]) || v[k] < 0) bad = true;
    });
    if (bad || v.people < 1) return 'Saisissez le nombre de participants (au moins 1) et des montants non négatifs.';
    var bed = v.people * v.nights * v.bed, food = v.people * v.days * v.food, total = bed + food + v.guide + v.extra;
    var f = function (x) { return Math.round(x).toLocaleString('fr-FR') + ' ₪'; };
    return ['Hébergement : ' + f(bed), 'Nourriture : ' + f(food), 'Animation : ' + f(v.guide), 'Autres dépenses : ' + f(v.extra), '',
      'Total : ' + f(total), 'Par participant (' + v.people + '): ' + f(total / v.people)].join('\n');
  }

  var make = kind === 'cost' ? cost : visit;
  q('make').addEventListener('click', function () { out.textContent = make(); say('La fiche est mise à jour.'); });
  q('copy').addEventListener('click', function () {
    var t = out.textContent;
    if (!navigator.clipboard) { say('Vous pouvez sélectionner le texte et le copier manuellement.'); return; }
    navigator.clipboard.writeText(t).then(function () { say('Copié.'); }, function () { say('Vous pouvez sélectionner le texte et le copier manuellement.'); });
  });
  q('print').addEventListener('click', function () {
    document.body.classList.add('g98-print');
    window.print();
    document.body.classList.remove('g98-print');
  });
  q('clear').addEventListener('click', function () {
    box.querySelectorAll('input, textarea').forEach(function (e) { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    out.textContent = '';
    say('Effacé.');
  });
  var ex = q('example');
  ex.addEventListener('click', function () {
    if (kind === 'cost') {
      var d = { people: 20, nights: 2, bed: 250, days: 3, food: 120, guide: 4000, extra: 1000 };
      Object.keys(d).forEach(function (k) { q(k).value = d[k]; });
    } else {
      Object.keys(example).forEach(function (k) { q(k).value = example[k]; });
      box.querySelectorAll('[data-gal98-q]').forEach(function (c, i) { c.checked = i < 3; });
    }
    out.textContent = make();
    say('Ceci est un exemple. Remplacez-le par vos propres informations.');
  });
  ex.click();
})();
