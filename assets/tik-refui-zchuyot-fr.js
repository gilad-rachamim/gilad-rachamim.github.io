// התיק הרפואי: "מה לבקש מהרופא" (מסמכים שרק המטפל נותן – בלי סכומים ובלי קביעת זכאות)
// ולשונית "עוד": פרטים, כרטיס חירום, סיכום חודשי, דפוסים, מלווה, נעילה, גיבוי.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  function S() { return TR.state; }

  var LETTER = 'Une lettre médicale récente avec un diagnostic et des détails fonctionnels';
  var T_SUM = 'Résumé du traitement par votre thérapeute (psychologue, travailleur social, kinésithérapeute)';
  var T_FUNC = 'Lettre fonctionnelle de votre thérapeute';
  var TRACKS = [
    { id: 'btl', name: 'Bitouah Leoumi – invalidité générale', items: [LETTER, 'Résumé du suivi (à quelle fréquence vous êtes soigné et ce qui a été essayé)', 'Résumé des informations médicales et liste des médicaments', T_SUM, T_FUNC] },
    { id: 'btl_s', name: 'Bitouah Leoumi – services spéciaux', items: [LETTER, 'Détail de l\'aide quotidienne nécessaire (toilette, habillage, alimentation, déplacements au domicile, surveillance)', 'Recommandation d\'un accompagnant, si le médecin estime qu\'il est nécessaire'] },
    { id: 'btl_n', name: 'Bitouah Leoumi – mobilité', items: ['Lettre du spécialiste sur votre état de mobilité', 'Détail de la distance de marche et de l\'utilisation d\'aides techniques', 'Imagerie et examens récents, selon les indications du médecin'] },
    { id: 'shikum', name: 'Département de réadaptation du ministère de la Défense', items: [LETTER, 'Recommandation de traitement ou de réadaptation', 'Lettre signalant une aggravation, s\'il y en a une', 'Formulaire ou adressage requis par le Département', T_SUM, T_FUNC] },
    { id: 'tax', name: 'Impôt sur le revenu', items: [LETTER, 'Le formulaire médical prévu pour la commission médicale', 'Synthèse d\'information médicale'] },
    { id: 'kupa', name: 'Caisse maladie', items: ['Demande d\'accord pour un médicament hors liste, avec justification', 'Adressage et engagement de paiement pour un examen ou un traitement', 'Recommandation de traitement d\'un spécialiste'] },
    { id: 'tav', name: 'Carte de stationnement pour personnes handicapées', items: ['Lettre médicale concernant une limitation à la marche', 'Synthèse d\'information médicale'] },
    { id: 'work', name: 'Travail ou études – aménagements', items: ['Lettre recommandant des aménagements (lesquels exactement, et pour combien de temps)', 'Certificat d\'arrêt pour la période requise', T_SUM, T_FUNC] },
    { id: 'siud', name: 'Soins de longue durée', items: ['Une lettre médicale récente avec des détails fonctionnels et cognitifs', 'Liste des médicaments et des diagnostics'] },
    { id: 'vaada', name: 'Prochaine commission médicale', items: [LETTER, 'Résumé du suivi de chaque thérapeute', 'Liste de tous les traitements essayés (disponible ici : « Toutes les lignes de traitement que j\'ai essayées »)', 'Résultats d\'examens récents', T_SUM, T_FUNC] }
  ];
  var WORDS = [[/PTSD|פוסט.?טראומ|דחק בתר/i, ['shikum', 'btl'], 'TSPT'], [/פיברומיאלגי|fibromyalgia/i, ['btl', 'kupa'], 'Fibromyalgie'], [/ניידות|כיסא גלגלים|קביים|הליכון|מרחק הליכה/, ['btl_n', 'tav'], 'Mobilité'], [/דמנציה|אלצהיימר|השגחה/, ['siud'], 'Besoin de surveillance'], [/נכה צה|אגף השיקום|משרד הביטחון/, ['shikum'], 'Département de réadaptation du ministère de la Défense'], [/סרטן|אונקולוג|טרשת|Crohn|קרוהן|קוליטיס/i, ['btl', 'tax'], 'Maladie prolongée'], [/ADHD|הפרעת קשב|לקות למידה/i, ['work'], 'Aménagements']];

  function suggestions() {
    var text = S().docs.filter(function (d) { return !d.draft; }).map(function (d) { return d.text; }).join('\n') + '\n' + (S().profile.diagnoses || ''), have = S().profile.tracks || [], out = [];
    WORDS.forEach(function (w) { if (w[0].test(text)) w[1].forEach(function (t) { if (have.indexOf(t) < 0 && !out.some(function (o) { return o.id === t; })) out.push({ id: t, why: w[2] }); }); });
    return out.slice(0, 4);
  }
  function request(track, item) {
    if (item === T_SUM) return 'Bonjour, dans le cadre de ' + track.name + ' je vous serais reconnaissant de bien vouloir me fournir un résumé du traitement. Si possible, merci d\'indiquer : depuis combien de temps le traitement dure, à quelle fréquence, sur quoi nous travaillons en termes généraux (uniquement ce qu\'il est approprié de partager) et comment évolue la situation. Merci.';
    if (item === T_FUNC) return 'Bonjour, dans le cadre de ' + track.name + ' je vous serais reconnaissant de bien vouloir me fournir une lettre fonctionnelle. Si possible, merci d\'indiquer : comment la difficulté affecte la vie quotidienne, le travail ou les études, et les relations, avec des exemples tirés de ce que vous avez observé pendant le traitement. Merci.';
    return 'Bonjour, dans le cadre de ' + track.name + ' J\'ai besoin d\'un document que seul un médecin traitant peut délivrer : ' + item + '. Il est important qu\'il comporte : le diagnostic, depuis quand, comment cela affecte le fonctionnement quotidien, et quels traitements ont déjà été essayés. Merci.';
  }
  views.rights = function () {
    var have = S().profile.tracks || [];
    var h = '<p class="tr-soft">Rien ici ne détermine à quoi vous avez droit. Il s\'agit d\'une liste de documents qu\'il vaut la peine de demander à votre médecin, tous soumis à approbation. Adressez-vous au médecin et à la personne qui traite la demande.</p>';
    var sug = suggestions();
    if (sug.length) h += '<div class="tr-card"><h3>Peut-être pertinent pour vous (d\'après les documents)</h3><ul class="tr-list">' + sug.map(function (s) { return '<li><span>' + esc(M.byId(TRACKS, s.id).name) + ' <small>parce que ceci apparaît : ' + esc(s.why) + '</small></span>' + btn('track', 'Sélectionner', s.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-card"><h3>Quels volets sont pertinents ?</h3><div class="tr-chips">' + TRACKS.map(function (t) { return '<label class="tr-chip"><input type="checkbox" data-chg="track" data-id="' + t.id + '"' + (have.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + t.name + '</span></label>'; }).join('') + '</div></div>';
    h += TRACKS.filter(function (t) { return have.indexOf(t.id) >= 0; }).map(function (t) {
      return '<div class="tr-card"><h3>' + t.name + '</h3><ul class="tr-list">' + t.items.map(function (item, i) {
        var r = S().requests.filter(function (z) { return z.track === t.id && z.item === item; })[0];
        return '<li><span>' + item + (r ? ' <small>' + (r.got ? '✔ Reçu' : 'Sur la fiche de visite pour ' + esc(C.docName(r.doctorId))) + '</small>' : '') + '</span><span class="tr-row">' +
          btn('req_text', 'Nousah', t.id + ':' + i, 'tr-sm') + (r ? (r.got ? '' : btn('req_got', 'Reçu', r.id, 'tr-sm')) + btn('req_off', 'Retirer', r.id, 'tr-sm') : btn('req_add', 'À demander', t.id + ':' + i, 'tr-sm')) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    h += '<div class="tr-card"><h3>Ce qu\'il est important d\'inclure dans la lettre</h3><ul><li>Diagnostic et depuis quand</li><li>Comment cela affecte le fonctionnement quotidien, avec des exemples</li><li>Depuis combien de temps cela dure et l\'évolution attendue</li><li>Quels traitements et médicaments ont été essayés et ce qui en est ressorti</li></ul><div class="tr-row">' + btn('lines', 'Imprimer toutes les lignes de traitement que j\'ai essayées', '', 'tr-sm') + '</div></div>';
    h += '<p class="tr-mute">Autres outils : <a href="/kelim/shikum/tik/">Dossier pour le Département de réadaptation</a> · <a href="/kelim/shikum/vaada/">Préparer une commission médicale</a> · <a href="/kelim/shikum/yoman/">Journal de la douleur et du fonctionnement</a></p>';
    return h;
  };
  acts.track = function (id, el) {
    var t = S().profile.tracks = S().profile.tracks || [], i = t.indexOf(id), on = el.type === 'checkbox' ? el.checked : true;
    if (on && i < 0) t.push(id); if (!on && i >= 0) t.splice(i, 1);
    C.used('track'); C.save();
  };
  function parse(id) { var p = id.split(':'), t = M.byId(TRACKS, p[0]); return { t: t, item: t.items[+p[1]] }; }
  acts.req_text = function (id) {
    var p = parse(id); TR.reqText = request(p.t, p.item);
    C.sheet('Formulation d\'une demande au médecin', '<p class="tr-q">' + esc(TR.reqText) + '</p><div class="tr-row">' + btn('req_copy', 'Copier', '', 'tr-main') + btn('req_wa', 'WhatsApp') + '</div>');
  };
  acts.req_copy = function () { C.used('req_copy'); C.copy(TR.reqText); };
  acts.req_wa = function () { C.used('req_wa'); C.wa(TR.reqText); };
  acts.req_add = function (id) {
    var p = parse(id);
    if (!S().doctors.length) { C.toast('Ajoutez d\'abord un médecin dans l\'onglet « Médecins ».'); return; }
    var talk = S().doctors.filter(function (d) { return d.kind === 'talk'; })[0];
    C.form('À qui demander ?', [{ k: 'doctorId', l: 'Médecin ou thérapeute', t: 'select', o: C.docOptions(false), v: talk && (p.item === T_SUM || p.item === T_FUNC) ? talk.id : '' }], function (o) {
      S().requests.push({ id: DB.uid(), doctorId: o.doctorId, track: p.t.id, item: p.item, got: false });
      C.used('req_add'); C.save('Ajouté à la fiche de visite ✓');
    }, { ok: 'Ajouter' });
  };
  acts.req_got = function (id) { M.byId(S().requests, id).got = true; C.save('Marqué : reçu'); };
  acts.req_off = function (id) { S().requests = S().requests.filter(function (r) { return r.id !== id; }); C.save(); };

  // ========== 9. עוד ==========
  function flag(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  // שורה רגועה במסך הבית: 10 רישומים ויותר בלי שום גיבוי חדש
  TR.homeBackup = function () {
    var last = flag('tr-backup');
    if (S().demo || S().logs.filter(function (l) { return !last || l.date > last; }).length < 10) return '';
    return '<p class="tr-soft">Il vaut la peine d\'enregistrer une copie de votre dossier – cela prend une minute. ' + btn('backup', 'Enregistrer une copie', '', 'tr-sm') + '</p>';
  };
  // האם הדפדפן הבטיח לא למחוק, ומה עושים באייפון
  function storageLine() {
    if (S().demo) return '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var home = navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return (TR.persisted === undefined ? '' : '<p class="tr-mute">' + (TR.persisted ? '✔ Le stockage est protégé : le navigateur ne supprimera pas votre dossier de lui-même.' : 'Le stockage n\'est pas protégé : le navigateur peut supprimer votre dossier lorsque l\'espace manque ou si vous ne revenez pas pendant longtemps.') + '</p>') +
      (ios && !home ? '<p class="tr-mute">Sur iPhone, il est conseillé d\'« Ajouter à l\'écran d\'accueil » (depuis le bouton Partager). Enregistrez d\'abord une sauvegarde, car votre dossier pourrait s\'ouvrir vide à cet endroit, et vous le restaurez ensuite.</p>' : '');
  }
  views.more = function () {
    var p = S().profile, ms = M.monthSummary(S(), C.today()), pats = M.patterns(S(), C.today());
    var last = flag('tr-backup'), stale = !S().demo && (!last || M.num(C.today()) - M.num(last) > 30);
    var tasks = S().tasks.filter(function (k) { return !k.done && (k.type === 'test' || k.type === 'referral'); });
    return '<div class="tr-card"><h3>Votre mois en une ligne</h3><p><b>' + ms.tally + '</b></p><ul>' + ms.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="tr-row">' + btn('month_wa', 'Partager avec un accompagnant', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Schémas récurrents</h3>' + (pats.length ? '<ul>' + pats.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="tr-mute">Aucun schéma clair pour l\'instant. Plus vous enregistrez, plus il sera facile de le voir.</p>') + '</div>' +
      '<div class="tr-card"><h3>Examens et adressages</h3><p>' + (tasks.length ? tasks.length + ' en cours : ' + esc(tasks.map(function (k) { return k.text + (k.expires && M.num(k.expires) < M.num(C.today()) ? ' (expiré)' : k.waiting ? ' (en attente de réponse)' : ''); }).join(', ')) : 'Aucun examen ni adressage en cours.') + '</p></div>' +
      '<div class="tr-card"><h3>Mes coordonnées et carte d\'urgence</h3><p class="tr-mute">Médicaments, allergies, diagnostics et une personne à contacter – à imprimer pour votre portefeuille ou à enregistrer en image pour votre écran de verrouillage.</p><div class="tr-row">' + btn('profile', 'Mes coordonnées', '', 'tr-sm') + btn('card_print', 'Imprimer la carte', '', 'tr-sm') + btn('card_img', 'Enregistrer en image', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Mode accompagnant</h3><label class="tr-check"><input type="checkbox" data-chg="companion"' + (p.companion ? ' checked' : '') + '> <span>Un conjoint ou un parent enregistre maintenant « de l\'extérieur » (sera marqué comme observation d\'un accompagnant)</span></label></div>' +
      '<div class="tr-card"><h3>Verrouillage par code</h3><p class="tr-mute">Pour un téléphone partagé ou emprunté. Le verrouillage masque l\'écran ; il ne chiffre pas les données.</p><div class="tr-row">' + (flag('tr-pin') ? btn('pin_off', 'Retirer le verrouillage', '', 'tr-sm') + btn('lock_now', 'Verrouiller maintenant', '', 'tr-sm') : btn('pin_on', 'Définir un code', '', 'tr-sm')) + '</div></div>' +
      '<div class="tr-card"><h3>Sauvegarde et changement de téléphone</h3><p class="' + (stale ? 'tr-warn' : 'tr-mute') + '"><b>Vider les données du navigateur ou changer de téléphone efface le dossier.</b> ' + (last ? 'Dernière sauvegarde : ' + M.he(last) + '.' : 'Aucune sauvegarde pour l\'instant.') + ' Il est conseillé de faire une sauvegarde une fois par mois.</p>' + storageLine() + '<div class="tr-row">' + btn('backup', 'Enregistrer un fichier de sauvegarde', '', 'tr-main') + '<label class="tr-b tr-file">Restaurer depuis une sauvegarde<input type="file" accept=".tik,application/octet-stream,text/plain" data-chg="restore"></label>' + (TR.undoAt ? btn('undo_restore', 'Annuler la dernière restauration', '', 'tr-sm') : '') + btn('import_old', 'Importer depuis d\'autres outils du site', '', 'tr-sm') + btn('wipe', 'Supprimer tout le fichier', '', 'tr-sm') + '</div></div>';
  };
  acts.month_wa = function () { var ms = M.monthSummary(S(), C.today()); C.used('month'); C.wa('Mon mois : ' + ms.tally + '\n' + ms.lines.join('\n')); };
  acts.profile = function () {
    var p = S().profile;
    C.form('Mes coordonnées', [{ k: 'name', l: 'Nom', v: p.name }, { k: 'age', l: 'Âge (facultatif)', v: p.age }, { k: 'allergies', l: 'Allergies', v: p.allergies }, { k: 'diagnoses', l: 'Diagnostics', t: 'area', v: p.diagnoses }, { k: 'contactName', l: 'Contact d\'urgence', v: p.contactName }, { k: 'contactPhone', l: 'Son téléphone', t: 'tel', v: p.contactPhone }],
      function (o) { Object.assign(p, o); C.save('Enregistré'); });
  };
  function cardLines() {
    var p = S().profile;
    return [['Nom', [p.name, p.age && 'Âge ' + p.age].filter(Boolean).join(', ')], ['Allergies', p.allergies || 'Non précisé'], ['Diagnostics', p.diagnoses], ['Médicaments', S().meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : ''); }).join(', ')], ['Contact', [p.contactName, p.contactPhone].filter(Boolean).join(' ')]].filter(function (l) { return l[1]; });
  }
  acts.card_print = function () {
    TR.printable = '<div class="tr-wallet"><h2>🆘 Carte d\'urgence médicale</h2>' + cardLines().map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>';
    acts.print();
  };
  acts.card_img = function () {
    var cv = document.createElement('canvas'), W = 1080, H = 2160; cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b91c1c'; g.fillRect(0, 620, W, 150);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.fillText('Carte d\'urgence médicale', W - 60, 720);
    var y = 860;
    cardLines().forEach(function (l) {
      g.fillStyle = '#b45309'; g.font = 'bold 44px sans-serif'; g.fillText(l[0], W - 60, y); y += 60;
      g.fillStyle = '#111111'; g.font = '42px sans-serif';
      var line = '';
      String(l[1]).split(/\s+/).forEach(function (w) {
        if (g.measureText(line + ' ' + w).width > W - 120 && line) { g.fillText(line, W - 60, y); y += 54; line = w; }
        else line = line ? line + ' ' + w : w;
      });
      g.fillText(line, W - 60, y); y += 90;
    });
    cv.toBlob(function (b) { C.used('card_img'); C.download('kartis-cherum.png', b); });
  };
  acts.companion = function (_, el) { S().profile.companion = el.checked; C.used('companion'); C.save(); };

  // ---------- נעילה ----------
  function hash(pin) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('tik-refui:' + pin)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  acts.pin_on = function () {
    C.form('Code de verrouillage', [{ k: 'pin', l: 'Code d\'au moins 4 chiffres', t: 'password', req: true }, { k: 'again', l: 'Encore', t: 'password', req: true }], function (o) {
      if (!/^\d{4,10}$/.test(o.pin)) return 'Chiffres uniquement, au moins 4.';
      if (o.pin !== o.again) return 'Les deux codes ne correspondent pas.';
      hash(o.pin).then(function (h) { put('tr-pin', h); C.used('pin'); C.render(); C.toast('Verrouillage activé'); });
    }, { intro: '<p class="tr-mute">Le verrouillage masque l\'écran ; il ne chiffre pas les données. Code oublié ? Restaurez depuis un fichier de sauvegarde, ou supprimez le dossier après un délai de 24 heures.</p>' });
  };
  acts.pin_off = function () { put('tr-pin', ''); C.render(); C.toast('Verrouillage retiré'); };
  acts.lock_now = lock;
  // פעולות שמחכות עד שהתיק ייפתח (למשל סיכום שחזר מהמטפל)
  var waiting = [];
  TR.locked = function () { var a = document.getElementById('tr-app'); return a.classList.contains('locked'); };
  TR.whenUnlocked = function (fn) { if (TR.locked()) waiting.push(fn); else fn(); };
  function lock() {
    if (!flag('tr-pin') || document.querySelector('.tr-lock')) return;
    C.closeSheet();
    var app = document.getElementById('tr-app');
    app.classList.add('locked');
    var el = document.createElement('div');
    el.className = 'tr-lock tr-card';
    el.innerHTML = '<h3>🔒 Le dossier est verrouillé</h3><form data-unlock><label class="tr-f">Code <input type="password" data-pin inputmode="numeric" autocomplete="off"></label><p class="tr-err" data-pin-err aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">Ouvrir</button><button type="button" class="tr-b tr-sm" data-forgot>J\'ai oublié le code</button></div></form>' +
      '<div data-lost hidden><h4>Restaurer depuis un fichier de sauvegarde</h4><p class="tr-mute">Le dossier sera remplacé par le contenu de la sauvegarde, et le verrouillage par code sera retiré.</p><label class="tr-f">Fichier de sauvegarde <input type="file" data-bk accept=".tik,application/octet-stream,text/plain"></label><label class="tr-f">Mot de passe du fichier <input type="password" data-bk-pass autocomplete="off"></label><p class="tr-err" data-bk-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-main" data-bk-go>Restaurer</button></div>' +
      '<h4>Pas de sauvegarde ? Supprimer le dossier</h4><p class="tr-mute" data-wipe-info aria-live="polite"></p><label class="tr-f">Pour confirmer, tapez « supprimer » <input type="text" data-wipe-word autocomplete="off"></label><p class="tr-err" data-wipe-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-sm" data-wipe-go></button></div></div>';
    app.insertBefore(el, app.firstChild);
    var q = function (sel) { return el.querySelector(sel); };
    q('[data-unlock]').addEventListener('submit', function (e) {
      e.preventDefault();
      hash(q('[data-pin]').value).then(function (h) {
        if (h !== flag('tr-pin')) { q('[data-pin-err]').textContent = 'Code incorrect.'; return; }
        put('tr-wipe-at', ''); el.remove(); app.classList.remove('locked'); waiting.splice(0).forEach(function (fn) { fn(); });
      });
    });
    q('[data-forgot]').addEventListener('click', function () { q('[data-lost]').hidden = false; wipeText(); });

    // שחזור: הקוד מתבטל רק אחרי שהקובץ נפתח בסיסמה ונשמר
    q('[data-bk-go]').addEventListener('click', function () {
      var f = q('[data-bk]').files && q('[data-bk]').files[0], pass = q('[data-bk-pass]').value.trim(), err = q('[data-bk-err]');
      if (!f || !pass) { err.textContent = 'Choisissez un fichier et saisissez son mot de passe.'; return; }
      err.textContent = 'Ouverture…';
      f.text().then(function (str) { return DB.importBackup(str, pass); }).then(function (s) {
        return DB.dropPrev().then(function () { return DB.save(s); }).then(function () { put('tr-pin', ''); put('tr-wipe-at', ''); C.used('restore'); location.reload(); }, function () { err.textContent = 'Le fichier s\'est ouvert, mais je n\'ai pas pu l\'enregistrer. Actualisez la page et réessayez.'; });
      }, function (e) { err.textContent = restoreError(e); });
    });

    // מחיקה: קודם בקשה, ורק 24 שעות אחריה אפשר למחוק. פתיחה עם הקוד מבטלת
    function wipeText() {
      var at = Number(flag('tr-wipe-at')) || 0, left = at - Date.now();
      q('[data-wipe-info]').textContent = !at ? 'La suppression n\'est possible que 24 heures après la demande, et elle ne pourra plus être annulée ensuite. Ouvrir avec le code annule la demande.'
        : left > 0 ? 'Vous avez demandé la suppression. Elle sera possible dans ' + Math.ceil(left / 3600000) + ' heures. Ouvrir avec le code l\'annule.'
          : '24 heures se sont écoulées. Vous pouvez supprimer maintenant ; il n\'y aura aucun moyen de restaurer sans fichier de sauvegarde.';
      q('[data-wipe-go]').textContent = at && left <= 0 ? 'Supprimer maintenant' : 'Demander la suppression';
      q('[data-wipe-go]').disabled = left > 0;
    }
    q('[data-wipe-go]').addEventListener('click', function () {
      var at = Number(flag('tr-wipe-at')) || 0, err = q('[data-wipe-err]');
      if (at > Date.now()) return;
      if (q('[data-wipe-word]').value.trim() !== 'to delete') { err.textContent = 'Tapez le mot « supprimer ».'; return; }
      err.textContent = '';
      if (!at) { put('tr-wipe-at', String(Date.now() + 86400000)); q('[data-wipe-word]').value = ''; wipeText(); return; }
      DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); }, function () { err.textContent = 'Je n\'ai pas pu supprimer le dossier. Actualisez la page et réessayez.'; });
    });
  }

  // ---------- גיבוי ושחזור ----------
  var TOO_BIG = 'Les fichiers du dossier sont trop volumineux pour une sauvegarde chiffrée dans le navigateur. La sauvegarde n\'a pas été enregistrée. Dans l\'onglet Documents, vous pouvez « Télécharger tout le dossier » en version non chiffrée.';
  acts.backup = function () {
    if (S().demo) { C.toast('Ceci est un exemple : il n\'y a rien à sauvegarder.'); return; }
    DB.filesSize(S()).then(ask, function () { ask(0); });
  };
  function ask(size) {
    var mb = Math.round(size / 1048576);
    if (size > DB.BACKUP_MAX) { C.sheet('Sauvegarde chiffrée', '<p class="tr-warn">' + C.esc(TOO_BIG) + '</p><p class="tr-mute">Fichiers : ' + mb + 'MB.</p>'); return; }
    C.form('Sauvegarde chiffrée', [{ k: 'pass', l: 'Mot de passe du fichier (au moins 6 caractères)', t: 'password', req: true }], function (o) {
      if (o.pass.length < 6) return 'Au moins 6 caractères.';
      C.toast('Préparation du fichier…');
      DB.exportBackup(S(), o.pass).then(function (str) {
        C.download('tik-refui-' + C.today() + '.tik', new Blob([str], { type: 'application/octet-stream' }));
        put('tr-backup', C.today()); C.used('backup'); C.render();
      }).catch(function (e) {
        C.sheet('La sauvegarde n\'a pas été enregistrée', '<p class="tr-warn">' + C.esc(e && e.message === 'too-big' ? TOO_BIG : 'Je n\'ai pas pu préparer le fichier de sauvegarde, probablement parce que les fichiers sont trop volumineux pour ce téléphone. Vous pouvez essayer depuis un ordinateur, ou « Télécharger tout le dossier » dans l\'onglet Documents (non chiffré).') + '</p>');
      });
    }, { ok: 'Enregistrer le fichier', intro: '<p class="tr-mute">Sans le mot de passe, le fichier ne peut pas être ouvert. Conservez-le en lieu sûr.</p>' + (size > DB.BACKUP_BIG ? '<p class="tr-warn">Les fichiers pèsent ' + mb + ' Mo. La sauvegarde risque d\'échouer sur un téléphone. Si la page se ferme ou qu\'aucun fichier ne se télécharge, il n\'y a pas de sauvegarde : essayez depuis un ordinateur, ou « Télécharger tout le dossier » dans l\'onglet Documents (non chiffré).</p>' : '') });
  }
  function restoreError(e) { return e && e.message === 'newer' ? 'La sauvegarde a été enregistrée dans une version plus récente : actualisez la page et réessayez.' : 'Le mot de passe ne correspond pas, ou ce n\'est pas un fichier de sauvegarde du dossier.'; }
  acts.restore = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    f.text().then(function (str) {
      C.form('Restaurer depuis une sauvegarde', [{ k: 'pass', l: 'Mot de passe du fichier', t: 'password', req: true }], function (o) {
        var err = document.querySelector('.tr-sheet .tr-err');
        err.textContent = 'Ouverture…';
        DB.importBackup(str, o.pass).then(function (s) {
          DB.keepPrev().catch(function () { return 0; }).then(function (at) {
            TR.undoAt = at; C.closeSheet(); TR.setState(s); C.save('Fichier restauré ✓'); C.used('restore');
          });
        }, function (e) { err.textContent = restoreError(e); });
        return false;
      }, { ok: 'Restaurer', intro: '<p class="tr-warn">La restauration remplace le contenu actuel du dossier. Les documents en attente d\'approbation restent. Vous pouvez annuler la restauration pendant une semaine.</p>' });
    });
  };
  acts.undo_restore = function () {
    if (!window.confirm('Remettre le dossier dans l\'état d\'avant la restauration ? Tout ce qui a été enregistré depuis la restauration sera supprimé.')) return;
    DB.undoRestore().then(function (s) { TR.undoAt = 0; TR.setState(s); C.toast('Retour au fichier d\'avant la restauration ✓'); C.used('undo_restore'); },
      function () { C.toast('Je n\'ai pas pu annuler. Actualisez la page et réessayez.'); });
  };
  acts.wipe = function () {
    if (S().demo) { C.toast('Ceci est un exemple : il n\'y a rien à supprimer.'); return; }
    if (window.confirm('Supprimer tout le dossier médical de ce téléphone ? Cette action est irréversible.') && window.confirm('Êtes-vous sûr ? Il est recommandé de faire d\'abord une sauvegarde.')) DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); });
  };

  var boot = TR.afterBoot;
  TR.afterBoot = function () { lock(); if (boot) boot(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { TR.hiddenAt = Date.now(); } else if (TR.hiddenAt && Date.now() - TR.hiddenAt > 120000) lock();
  });
})();
