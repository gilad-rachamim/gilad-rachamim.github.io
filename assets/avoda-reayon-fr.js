// הכנה לראיון עבודה: שאלות נפוצות + התשובות שלי + מה אני רוצה לשאול → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ.
// נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('re-form'), card = $('re-card');
  if (!form || !card) return;
  var KEY = 'kelim-avoda-reayon', TOOL = 'avoda_reayon';
  var QS = [
    ['q1', 'Parlez-moi un peu de vous'],
    ['q2', 'Pourquoi voulez-vous travailler précisément ici ?'],
    ['q3', 'Qu’avez-vous fait dans votre dernier emploi ?'],
    ['q4', 'Quels sont vos points forts ?'],
    ['q5', 'Qu’est-ce qui vous est moins facile, et comment le gérez-vous ?'],
    ['q6', 'Racontez une fois où vous avez résolu un problème au travail'],
    ['q7', 'Comment travaillez-vous avec les autres et avec un responsable ?'],
    ['q8', 'Pourquoi avez-vous quitté votre emploi précédent ?'],
    ['q9', 'Quand pouvez-vous commencer, et à quels horaires ?'],
    ['q10', 'Pourquoi vous choisir, vous ?']
  ];
  var FIELDS = ['at', 'when', 'where', 'ask', 'bring'].concat(QS.map(function (q) { return q[0]; }));
  var EX = { demo: 1, theme: 'lavan', blank: 0, at: 'Centre logistique, poste de magasinier', when: 'Mardi, 10:00', where: 'Zone industrielle, 2e étage. Demander Sarit, des ressources humaines.',
    q1: 'J’ai 27 ans et j’habite à Ashkelon. J’ai travaillé trois ans comme livreur et deux ans en entrepôt. J’aime le travail ordonné et physique.',
    q2: 'Un ami qui travaille ici m’a dit qu’il y a de l’organisation et un bon traitement des employés. Je cherche un poste stable, sur la durée.',
    q3: 'Réception de marchandises, inventaire et rangement de l’entrepôt. Cette dernière année, j’ai aussi formé les nouveaux employés.',
    q4: 'Le sens des responsabilités et la précision. Quand je dis que je viens, je viens.',
    q5: 'Parfois, beaucoup de bruit et de désordre me pèsent. Je travaille avec une liste et je range les lieux pour que tout soit calme et clair.',
    q6: 'Une fois, un camion est arrivé avec une mauvaise commande. J’ai tout arrêté, vérifié avec la facture et appelé le fournisseur avant que la marchandise n’entre.',
    q7: 'Bien. J’écoute, je pose des questions quand ce n’est pas clair et je ne me vexe pas d’une remarque.',
    q8: 'L’entrepôt a déménagé dans une autre ville, et je voulais travailler près de chez moi.',
    q9: 'Je peux dans deux semaines. Matin et après-midi, moins les nuits.',
    q10: 'Parce que j’ai exactement cette expérience, et que je viens pour travailler sur la durée.',
    ask: 'À quoi ressemble une journée normale à ce poste ?\nQui sera mon responsable direct ?\nComment se passe la formation au début ?\nQuand puis-je espérer une réponse ?',
    bring: 'CV imprimé, certificat de cariste, lettre de recommandation' };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null') || copy(EX); } catch (e) { st = copy(EX); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('re-qs').innerHTML = QS.map(function (q) {
    return '<div class="field"><label for="re-' + q[0] + '">' + q[1] + '</label><textarea id="re-' + q[0] + '" name="' + q[0] + '" maxlength="500"></textarea></div>';
  }).join('');
  var text = '';
  function draw() {
    $('re-demo').hidden = !st.demo;
    var th = st.theme || 'lavan';
    card.className = 'av-card t-' + th;
    [].forEach.call($('re-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var shown = QS.filter(function (q) { return v(q[0]) || st.blank; });
    var ask = lines('ask');
    var h = '<h3>Préparation à l’entretien</h3><p class="s2">' + esc(v('at') || 'Où et pour quel poste') + '</p>' +
      ((v('when') || v('where')) ? '<p class="ct">' + [v('when'), v('where')].filter(Boolean).map(esc).join(' · ') + '</p>' : '');
    if (shown.length) h += '<h4>Ce que je veux dire</h4>' + shown.map(function (q) {
      return '<div class="qa"><b>' + q[1] + '</b><p class="ans' + (v(q[0]) ? '' : ' blank') + '">' + esc(v(q[0])) + '</p></div>';
    }).join('');
    if (ask.length) h += '<h4>Ce que je veux demander</h4><ol>' + ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (v('bring')) h += '<h4>À apporter</h4><p class="nt">' + esc(v('bring')) + '</p>';
    if (!shown.length && !ask.length) h += '<p class="s2">Remplissez ci-dessus, et la page se construit ici.</p>';
    h += '<p class="ft">Respirer, sourire et parler avec mes mots.</p>';
    card.innerHTML = h;
    text = '*Préparation à l’entretien*' + (v('at') ? '\n' + v('at') : '') + (v('when') ? '\n' + v('when') : '') + (v('where') ? '\n' + v('where') : '') +
      QS.filter(function (q) { return v(q[0]); }).map(function (q) { return '\n\n*' + q[1] + '*\n' + v(q[0]); }).join('') +
      (ask.length ? '\n\n*Ce que je veux demander*\n' + ask.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : '') +
      (v('bring') ? '\n\n*À apporter*\n' + v('bring') : '');
    $('re-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { FIELDS.forEach(function (k) { form.querySelector('[name=' + k + ']').value = st[k] || ''; }); $('re-blank').checked = !!st.blank; }
  form.addEventListener('input', function (e) {
    if (e.target.id === 're-blank') { st.blank = e.target.checked ? 1 : 0; save(); draw(); return; }
    FIELDS.forEach(function (k) { st[k] = form.querySelector('[name=' + k + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('re-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { st = { demo: 0, theme: st.theme, blank: 1 }; save(); fill(); draw(); }
  $('re-clear').addEventListener('click', clear);
  $('re-new').addEventListener('click', function () { if (st.demo || confirm('Effacer toute la page ?')) clear(); });
  $('re-print').addEventListener('click', function () { used('print'); window.print(); });
  $('re-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
