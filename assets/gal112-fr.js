/* גל 112: שלד רפלקציה, מילים רנדומליות, תשובות לאות בארץ עיר */
(function () {
  function q(r, s) { return r.querySelector(s); }
  function copy(text, st) {
    var ok = function () { st.textContent = 'Copié.'; }, no = function () { st.textContent = 'La copie n\'a pas fonctionné. Sélectionnez le texte et copiez-le manuellement.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  function ref(r) {
    var ids = ['what', 'feel', 'learn', 'next'], out = q(r, '[data-out]'), st = q(r, '[data-status]');
    var EX = ['J\'ai donné un cours sur les fractions, et au bout de quinze minutes la classe a commencé à bavarder', 'Je me suis stressé et j\'ai élevé la voix', 'J\'ai parlé seul trop longtemps, et le bruit était le signe qu\'ils avaient perdu le fil', 'Je découperai l\'explication en deux parties et j\'ajouterai un exercice en binôme'];
    function end(t) { return /[.!?]$/.test(t) ? t : t + '.'; }
    function make() {
      var v = ids.map(function (i) { return q(r, '#g112-' + i).value.trim(); });
      if (!v[0]) { st.textContent = 'Écrivez au moins ce qui s\'est passé.'; return; }
      var kind = q(r, '#g112-kind').value;
      out.value = 'Réflexion : ' + kind + '\n\n' +
        'Description\nLe moment sur lequel j\'ai choisi de me concentrer : ' + end(v[0]) + '\n\n' +
        'Réaction\nÀ ce moment-là : ' + end(v[1] || '(ce que j\'ai ressenti et ce que j\'ai pensé)') + '\n\n' +
        'Analyse\nAvec le recul, je comprends' + (v[2] ? ': ' + end(v[2]) : ' que... (Pourquoi cela s\'est-il produit ? Qu\'est-ce que cela m\'apprend sur moi-même ?)') + '\n\n' +
        'Prochaines étapes\nLa prochaine fois : ' + end(v[3] || '(une décision que vous pouvez mettre en œuvre)');
      st.textContent = 'Le plan est prêt. Modifiez-le avec vos propres mots et développez l\'analyse.';
    }
    q(r, '[data-make]').addEventListener('click', make);
    q(r, '[data-example]').addEventListener('click', function () { ids.forEach(function (i, n) { q(r, '#g112-' + i).value = EX[n]; }); make(); });
    q(r, '[data-g112-copy]').addEventListener('click', function () { if (out.value) copy(out.value, st); else st.textContent = 'Commencez par établir un plan.'; });
  }

  var W = {
    chai: 'chien,chat,éléphant,girafe,lion,tigre,loup,renard,ours,singe,tortue,lapin,cheval,âne,vache,mouton,chèvre,coq,canard,hibou,perroquet,colombe,aigle,manchot,dauphin,baleine,requin,crocodile,grenouille,serpent,papillon,abeille,fourmi,hérisson,écureuil,kangourou,zèbre,chameau',
    chefetz: 'chaise,table,lit,lampe,clé,échelle,parapluie,horloge,livre,cahier,crayon,ciseaux,marteau,clou,pinceau,serviette,tasse,assiette,fourchette,cuillère,casserole,poêle,sac,chapeau,chaussure,lunettes,ballon,balle,guitare,tambour,miroir,fenêtre,porte,tapis,oreiller,couverture,seau,corde',
    ochel: 'pain,pita,riz,soupe,salade,œuf,fromage,yaourt,gâteau,biscuit,chocolat,glace,pastèque,melon,pomme,banane,orange,raisins,fraise,grenade,figue,datte,concombre,tomate,carotte,oignon,maïs,falafel,houmous,tahini,confiture,miel,pâtes,crêpe',
    makom: 'école,bibliothèque,marché,épicerie,aire de jeux,synagogue,hôpital,gare,aéroport,plage,forêt,désert,montagne,rivière,lac,grotte,musée,zoo,piscine,boulangerie,magasin de jouets,bureau de poste,banque,ferme,phare,palais,pont,parc,cuisine,grenier',
    miktzoa: 'enseignant,médecin,infirmière,menuisier,boulanger,chef cuisinier,pilote,chauffeur de bus,pompier,policier,fermier,jardinier,peintre,photographe,chanteur,ingénieur,architecte,électricien,plombier,coiffeur,couturière,pêcheur,marin,vétérinaire,bibliothécaire,facteur,constructeur,horloger,pharmacien,surveillant de baignade',
    peula: 'courir, sauter, nager, danser, chanter, dessiner, cuisiner, faire des gâteaux, dormir, se réveiller, rire, pleurer, siffler, applaudir, grimper, ramper, découper, coller, laver, balayer, lire, écrire, prendre une photo, jouer de la musique, pêcher, planter, arroser, éplucher, gonfler, s\'habiller, pousser, tirer',
    tchuna: 'patient, courageux, généreux, travailleur, honnête, modeste, heureux, calme, curieux, prudent, organisé, créatif, poli, loyal, sage, rapide, doux, responsable, bon auditeur, optimiste, timide, têtu, drôle, sérieux, audacieux, attentionné, reconnaissant, facile à vivre'
  };
  function words(r) {
    var decks = {}, last = [], list = q(r, '[data-list]'), st = q(r, '[data-status]');
    function pool(c) { return c === 'all' ? Object.keys(W).map(function (k) { return W[k]; }).join(',').split(',') : W[c].split(','); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    q(r, '[data-gen]').addEventListener('click', function () {
      var c = q(r, '#g112-cat').value, n = +q(r, '#g112-n').value;
      last = [];
      while (last.length < n) {
        if (!decks[c] || !decks[c].length) decks[c] = shuffle(pool(c).filter(function (w) { return last.indexOf(w) < 0; }));
        last.push(decks[c].pop());
      }
      list.textContent = '';
      last.forEach(function (w) { var li = document.createElement('li'); li.textContent = w; list.appendChild(li); });
      st.textContent = 'Mots tirés : ' + last.length + '. Restants dans ce tour : ' + decks[c].length + '.';
    });
    q(r, '[data-g112-copy]').addEventListener('click', function () { copy([].map.call(list.children, function (li) { return li.textContent; }).join(', '), st); });
    q(r, '[data-g112-print]').addEventListener('click', function () { window.print(); });
  }

  function eretz(r) {
    var box = q(r, '[data-ansbox]'), shown = '';
    new MutationObserver(function () { if (q(r, '[data-letter]').textContent !== shown) box.textContent = ''; }).observe(q(r, '[data-letter]'), { childList: true, characterData: true, subtree: true });
    q(r, '[data-ans]').addEventListener('click', function () {
      var l = q(r, '[data-letter]').textContent.trim();
      shown = l;
      if (l === '?') { box.textContent = 'Tirez d\'abord une lettre.'; return; }
      box.textContent = 'Chargement...';
      fetch('/kelim/chashiva/eretz-ir/tshuvot/').then(function (x) { return x.text(); }).then(function (t) {
        var row = new DOMParser().parseFromString(t, 'text/html').querySelector('[data-row="' + l + '"]');
        if (!row) throw 0;
        box.innerHTML = row.innerHTML;
      }).catch(function () { box.textContent = 'Impossible de le charger. Les réponses se trouvent sur la page des réponses du jeu Eretz Ir (catégories).'; });
    });
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-g112="ref"]'), ref);
    [].forEach.call(document.querySelectorAll('[data-g112="words"]'), words);
    [].forEach.call(document.querySelectorAll('[data-g5="eretz"]'), eretz);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
