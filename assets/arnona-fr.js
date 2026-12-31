(function () {
  'use strict';
  var root = document.querySelector('[data-g108b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var TABLES = JSON.parse($('[data-g108b-data]').textContent);
  var URL_ = 'https://hakelim.com/kesef/hanacha-bearnona/';
  var year = '2027';
  var fmt = function (n) { return Math.round(n).toLocaleString('fr-FR'); };
  var num = function (s) {
    var raw = String($(s).value).replace(/[,\s₪]/g, '');
    var v = parseFloat(raw);
    return raw !== '' && isFinite(v) && v >= 0 ? v : NaN;
  };
  var ID = 'Carte d\'identité avec son annexe (sefah)';

  /* key: [שם, אחוז, תקרת מ"ר ('s' = 70 או 90 לפי נפשות), מסמכים] */
  var ITEMS = {
    old: ['Personnes âgées percevant une allocation', 25, 100, 'Attestation d\'allocation du Bituah Leoumi'],
    supp: ['Seniors percevant un complément de revenu', 100, 100, 'Attestation d\'allocation de soutien du revenu'],
    gen: ['Allocation d\'invalidité complète, incapacité de 75 % ou plus', 80, 0, 'Attestation d\'allocation et de pourcentage d\'invalidité au travail du Bituah Leoumi'],
    med: ['Invalidité médicale de 90 % ou plus', 40, 0, 'Procès-verbal de la commission médicale ou attestation d\'invalidité'],
    blind: ['Titulaires d\'une attestation de cécité', 90, 0, 'Certificat de cécité'],
    care: ['Bénéficiaires d\'une allocation de soins de longue durée', 70, 0, 'Attestation d\'allocation de soins de longue durée'],
    child: ['Enfant percevant une allocation pour enfant handicapé', 33, 100, 'Attestation d\'allocation pour enfant handicapé'],
    idf: ['Militaires de Tsahal, policiers ou victimes du terrorisme handicapés, ou famille endeuillée', 200 / 3, 's', 'Attestation d\'éligibilité aux versements de l\'organisme payeur'],
    shoah: ['Victimes handicapées de persécutions nazies ou prisonniers de Sion', 66, 's', 'Attestation d\'allocation'],
    righteous: ['Justes parmi les nations', 66, 0, 'Certificat de Yad Vashem'],
    pow: ['Anciens prisonniers de guerre', 20, 0, 'Attestation d\'éligibilité au titre de la loi sur les versements aux captifs rachetés'],
    soldier: ['Soldats en service obligatoire et jusqu\'à 4 mois après la libération', 100, 's', 'Attestation de service ou certificat de libération'],
    national: ['Service national (Sherut Leumi)', 100, 's', 'Attestation de l\'organisme gérant le service'],
    res: ['Réservistes actifs', 5, 0, 'Carte de réserviste actif ou attestation de Tsahal'],
    cmd: ['Commandants de réserve actifs', 25, 100, 'Carte de commandant de réserve actif ou attestation de Tsahal'],
    single: ['Famille monoparentale', 20, 0, 'Attestation de statut de parent isolé'],
    oleh: ['Nouveaux immigrants (12 des 24 premiers mois)', 90, 100, 'Certificat d\'immigrant et date d\'inscription'],
    hard: ['Difficultés financières, sur décision de la commission des remises', 70, 0, 'Reçus et justificatifs de la dépense ou de la baisse de revenus, et formulaire de demande de difficultés financières']
  };

  function on(k) { return $('[data-g108b-s="' + k + '"]').getAttribute('aria-pressed') === 'true'; }

  function incomePct(n, inc) {
    var table = TABLES[year], row = table[Math.min(n, 9) - 1], extra = Math.max(n - 9, 0);
    var pcts = [90, 70, 50, 30];
    for (var i = 0; i < 4; i++) if (inc <= row[i] + extra * TABLES.add[year][i]) return pcts[i];
    return 0;
  }

  var summary = '';

  function run() {
    var n = num('[data-g108b-n]'), inc = num('[data-g108b-inc]'), area = num('[data-g108b-area]'), bill = num('[data-g108b-bill]');
    n = n >= 1 ? Math.round(n) : NaN;
    var found = [], note = '';
    Object.keys(ITEMS).forEach(function (k) {
      if (on(k)) found.push({ name: ITEMS[k][0], pct: ITEMS[k][1], cap: ITEMS[k][2], docs: ITEMS[k][3] });
    });
    if (!isNaN(inc) && !isNaN(n)) {
      var p = incomePct(n, inc);
      if (p) found.push({ name: 'Test de revenus : ' + n + ' personnes, revenus ' + fmt(inc) + ' ₪ (tableau ' + year + ')', pct: p, cap: 0, docs: '12 fiches de paie ou un avis d\'imposition, pour tous les membres du foyer' });
      else note = 'Le revenu dépasse le seuil du test de revenus pour ' + n + ' personnes.';
      if (on('old') || on('supp')) {
        var limit = on('old2') ? 20434.5 : 13623;
        if (inc <= limit) found.push({ name: 'Personnes âgées aux revenus allant jusqu\'à ' + fmt(Math.floor(limit)) + ' ₪', pct: 30, cap: 100, docs: 'Déclaration de revenus et justificatif de revenus' });
      }
    }
    var sized = !isNaN(area) && area > 0;
    found.forEach(function (x) {
      x.sqm = x.cap === 's' ? (n > 4 ? 90 : 70) : x.cap;
      x.share = x.sqm && sized ? Math.min(area, x.sqm) / area : 1;
      x.value = x.pct * x.share;
    });
    found.sort(function (a, b) { return b.value - a.value; });

    var cap = $('[data-g108b-cap]'), res = $('[data-g108b-res]'), save = $('[data-g108b-save]'), list = $('[data-g108b-list]');
    var picked = all('[data-g108b-s][aria-pressed="true"]').length;
    list.textContent = '';
    save.textContent = '';
    var label = function (x) { return 'Avant le ' + Math.round(x.pct * 100) / 100 + '%' + (x.sqm ? ' sur ' + x.sqm + ' m²' : ''); };
    var docs = [ID, 'Avis d\'arnona (taxe municipale) et bail ou justificatif de propriété'];
    if (!found.length) {
      cap.textContent = '';
      res.textContent = !picked && isNaN(inc) ? 'Vous n\'avez encore rien coché' : (isNaN(n) && !picked ? 'Indiquez le nombre de personnes vivant dans l\'appartement' : 'Aucune remise trouvée selon ce que vous avez coché');
      save.textContent = !picked && isNaN(inc) ? 'Cochez au moins un statut, ou indiquez le nombre de personnes et le revenu.' : note + ' Vérifiez s\'il existe une voie pour difficultés financières ou une remise locale supplémentaire.';
      summary = 'Remise arnona : ' + res.textContent + '\n' + URL_;
    } else {
      var best = found[0];
      cap.textContent = 'La remise la plus élevée que vous pouvez demander (une seule est accordée)';
      res.textContent = label(best);
      if (!isNaN(bill) && bill > 0) save.textContent = 'Économie possible : jusqu\'à ' + fmt(bill * best.value / 100) + ' ₪ par an. ';
      if (note) save.textContent += note;
      found.forEach(function (x, i) {
        var li = document.createElement('li'), b = document.createElement('strong'), d = document.createElement('span');
        b.textContent = (i === 0 ? '★ ' : '') + x.name + ': ' + label(x);
        d.textContent = 'Documents : ' + x.docs;
        li.appendChild(b); li.appendChild(d); list.appendChild(li);
      });
      docs.push(best.docs);
      summary = 'Vérification de la remise arnona pour ' + year + '\n' + found.map(function (x) { return x.name + ': ' + label(x) + ' (documents : ' + x.docs + ')'; }).join('\n')
        + (save.textContent ? '\n' + save.textContent : '') + '\nDans tous les cas : ' + ID + '. Les pourcentages sont un maximum, et la collectivité locale décide.\n' + URL_;
    }
    var reason = found.length ? found[0].name + ' (' + label(found[0]) + ')' : '[Expliquez le motif de la demande]';
    $('[data-g108b-letter]').value = 'Au Service des recouvrements et de l\'arnona\nMunicipalité / Conseil de [nom de la localité]\n\nObjet : Demande de remise arnona pour ' + year + '\n\n'
      + 'Nom : [nom complet]\nNuméro d\'identité : [numéro]\nAdresse du bien : [rue, numéro, appartement]\nNuméro de compte ou de bien sur l\'avis : [numéro]\n'
      + (isNaN(n) ? '' : 'Nombre de personnes vivant dans le bien : ' + n + '\n')
      + '\nJe demande l\'accord d\'une remise arnona au motif suivant : ' + reason + ', en vertu du règlement sur les arrangements économiques de l\'État (remise arnona) et de la décision du conseil de la collectivité.\n'
      + 'Pièces jointes :\n- ' + docs.join('\n- ') + '\n\nSi un document manque, je vous serais reconnaissant de m\'en informer par écrit. Je demande à recevoir une réponse motivée.\n\nCordialement,\n[signature]\nDate : [date]\nTéléphone : [téléphone]';
  }

  function copy(text) {
    var st = $('[data-g108b-status]');
    var fail = function () { st.textContent = 'La copie n\'a pas fonctionné dans ce navigateur'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { st.textContent = 'Copié'; }, fail);
  }

  all('[data-g108b-n],[data-g108b-inc],[data-g108b-area],[data-g108b-bill]').forEach(function (el) { el.addEventListener('input', run); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108b-year')) {
      year = b.getAttribute('data-g108b-year');
      all('[data-g108b-year]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      run();
    } else if (b.hasAttribute('data-g108b-s')) {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      run();
    } else if (b.hasAttribute('data-g108b-copy')) {
      copy(b.getAttribute('data-g108b-copy') === 'letter' ? $('[data-g108b-letter]').value : summary);
    } else if (b.hasAttribute('data-g108b-print')) {
      window.print();
    }
  });
  run();
})();
