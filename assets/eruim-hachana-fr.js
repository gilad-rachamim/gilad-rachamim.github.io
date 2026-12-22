// תקציב ומשימות לאירוע: הוצאות וספקים (עולה / שולם / נשאר), ומשימות לפי חודש, שבוע, יום לפני וביום עצמו,
// עם התאריכים לפי יום השמחה. הסכומים רק מה שהמשתמש כותב, בלי ייעוץ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('hc-form')) return;
  var KEY = 'kelim-eruim-hachana', TOOL = 'eruim_hachana', DAY = 86400000;
  var PH = [['m', 'Un mois avant', 30], ['w', 'Une semaine avant', 7], ['d', 'La veille', 1], ['h', 'Le jour J', 0]];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function heb(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) : ''; }
  function t(id, ph, what, done) { return { id: id, ph: ph, what: what, done: !!done }; }
  // בכניסה הראשונה: דוגמה מלאה עם שמות וסכומים בדויים.
  var st = { demo: 1, title: 'Le mariage de Noa et Evyatar', date: iso(new Date(Date.now() + 40 * DAY)), budget: 60000, items: [
    { id: 'e1', what: 'Salle et traiteur', who: 'Salle Les Jardins', cost: 32000, paid: 10000 },
    { id: 'e2', what: 'Photographe', who: 'Studio Lumière', cost: 6500, paid: 2000 },
    { id: 'e3', what: 'DJ et musique', who: 'Roy', cost: 4800, paid: 1000 },
    { id: 'e4', what: 'Invitations', who: 'Imprimerie du quartier', cost: 900, paid: 900 },
    { id: 'e5', what: 'Robe et costume', who: '', cost: 5200, paid: 0 },
    { id: 'e6', what: 'Fleurs et décoration', who: 'Fleuriste du Sharon', cost: 3000, paid: 0 }
  ], tasks: [
    t('k1', 'm', 'Envoyer les invitations et ouvrir la liste des réponses', 1), t('k2', 'm', 'Réserver le photographe et le DJ', 1), t('k3', 'm', 'Choisir les alliances'),
    t('k4', 'w', 'Envoyer à la salle le nombre final d’invités'), t('k5', 'w', 'Finaliser le plan de table et imprimer la liste d’accueil'), t('k6', 'w', 'Envoyer le programme de la journée à l’équipe'),
    t('k7', 'd', 'Préparer les enveloppes pour payer les prestataires'), t('k8', 'd', 'Charger les téléphones et les chargeurs'), t('k9', 'd', 'Préparer un sac pour la salle : vêtements de rechange, médicaments, eau'),
    t('k10', 'h', 'Prendre un petit-déjeuner'), t('k11', 'h', 'Confier à une personne responsable les numéros de téléphone des prestataires')
  ] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nis(n) { return '₪' + Math.round(+n || 0).toLocaleString('fr-FR'); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('hc-demo').hidden = true; } }
  function left(r) { return Math.max(0, (+r.cost || 0) - (+r.paid || 0)); }
  function daysTo() { var d = parse(st.date); if (!d) return null; var n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((d - n) / DAY); }
  function nowPh() { var n = daysTo(); if (n == null || n < 0) return ''; return n > 7 ? 'm' : n > 1 ? 'w' : n === 1 ? 'd' : 'h'; }
  var text = '';
  function draw() {
    $('hc-demo').hidden = !st.demo;
    var C = 0, P = 0;
    st.items.forEach(function (r) { C += +r.cost || 0; P += Math.min(+r.paid || 0, +r.cost || 0); });
    var B = +st.budget || 0;
    $('hc-sum').innerHTML = (B ? '<span>Budget fixé <b>' + nis(B) + '</b></span>' : '') + '<span>Total des dépenses <b>' + nis(C) + '</b></span><span>Payé <b>' + nis(P) + '</b></span><span>Reste à payer <b>' + nis(C - P) + '</b></span>' +
      (B ? (C > B ? '<span>Dépassement du budget <b>' + nis(C - B) + '</b></span>' : '<span>Encore disponible dans le budget <b>' + nis(B - C) + '</b></span>') : '');
    $('hc-list').innerHTML = st.items.length ? st.items.map(function (r) {
      var l = left(r), pc = +r.cost ? Math.round(Math.min(+r.paid || 0, +r.cost) / +r.cost * 100) : 100;
      return '<div class="er-item' + (l ? '' : ' done') + '"><div class="top"><b>' + esc(r.what) + (r.who ? ' · ' + esc(r.who) : '') + '</b><span>' + (l ? 'Reste ' + nis(l) + ' sur ' + nis(r.cost) : 'Tout est payé ✓ ' + nis(r.cost)) + '</span></div>' +
        '<div class="er-bar"><i style="width:' + pc + '%"></i></div>' +
        '<div class="acts">' + (l ? '<input type="number" min="0" step="1" inputmode="numeric" placeholder="Montant payé" aria-label="Montant payé" data-in="' + r.id + '"><button type="button" data-pay="' + r.id + '">Enregistrer un paiement</button><button type="button" data-full="' + r.id + '">Tout payé</button>' : '') +
        '<button type="button" data-del="' + r.id + '">Supprimer</button></div></div>';
    }).join('') : '<p class="er-empty">Aucune dépense pour l’instant. Ajoutez la première ci-dessus.</p>';
    var d = parse(st.date), n = daysTo(), np = nowPh();
    $('hc-when').textContent = d ? (n > 0 ? 'Jours restants avant la fête : ' + n + '. Les dates affichées ici sont calculées à partir du jour de la fête.' : n === 0 ? 'C’est aujourd’hui la fête – mazal tov !' : 'La fête est passée – mazal tov ! Vous pouvez tout effacer et commencer un nouvel événement.') : 'Indiquez ci-dessus la date de la fête : les dates apparaîtront ici.';
    $('hc-phases').innerHTML = PH.map(function (p) {
      var ts = st.tasks.filter(function (x) { return x.ph === p[0]; }), dn = ts.filter(function (x) { return x.done; }).length;
      var when = d ? (p[2] ? 'Avant le ' + heb(new Date(d - p[2] * DAY)) : heb(d)) : '';
      return '<div class="er-phase' + (np === p[0] ? ' now' : '') + '"><h3>' + p[1] + (np === p[0] ? ' – maintenant' : '') + '<span>' + [when, ts.length ? dn + '/' + ts.length + ' faites' : ''].filter(Boolean).join(' · ') + '</span></h3>' +
        (ts.length ? ts.map(function (x) {
          return '<label class="er-task' + (x.done ? ' done' : '') + '"><input type="checkbox" data-tk="' + x.id + '"' + (x.done ? ' checked' : '') + '><span class="tx">' + esc(x.what) + '</span><button type="button" data-tdel="' + x.id + '" aria-label="Supprimer">✕</button></label>';
        }).join('') : '<p class="er-hint">Aucune tâche ici pour l’instant.</p>') + '</div>';
    }).join('');
    var openT = st.tasks.filter(function (x) { return !x.done; });
    $('hc-card').innerHTML = '<h3>' + esc(st.title || 'Préparatifs de la fête') + '</h3><p class="s2">' + (d ? 'Fête le ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + ' · ' : '') + 'État au ' + heb(new Date()) + '</p>' +
      '<table><thead><tr><th>Poste</th><th>Prestataire</th><th>Coût</th><th>Payé</th><th>Reste</th></tr></thead><tbody>' +
      st.items.map(function (r) { return '<tr><td class="rl">' + esc(r.what) + '</td><td>' + esc(r.who) + '</td><td>' + nis(r.cost) + '</td><td>' + nis(Math.min(+r.paid || 0, +r.cost || 0)) + '</td><td>' + nis(left(r)) + '</td></tr>'; }).join('') +
      '<tr><th>Total</th><th></th><th>' + nis(C) + '</th><th>' + nis(P) + '</th><th>' + nis(C - P) + '</th></tr></tbody></table>' +
      '<h4>Ce qu’il reste à faire</h4><table><tbody>' + PH.map(function (p) {
        var ts = openT.filter(function (x) { return x.ph === p[0]; }); if (!ts.length) return '';
        return '<tr><td class="rl">' + p[1] + '</td><td style="text-align:start">' + ts.map(function (x) { return '☐ ' + esc(x.what); }).join('<br>') + '</td></tr>';
      }).join('') + '</tbody></table><p class="ft">Mazal tov, et que tout se passe pour le mieux !</p>';
    text = '*' + (st.title || 'Préparatifs de la fête') + '*' + (d && n >= 0 ? '\nPlus que ' + n + ' jour(s)' : '') + '\n\n*Argent*\nTotal ' + nis(C) + ', payé ' + nis(P) + ', reste ' + nis(C - P) +
      st.items.filter(function (r) { return left(r); }).map(function (r) { return '\n• ' + r.what + (r.who ? ' (' + r.who + ')' : '') + ' : reste ' + nis(left(r)); }).join('') +
      (openT.length ? '\n\n*Ce qu’il reste à faire*' + PH.map(function (p) {
        var ts = openT.filter(function (x) { return x.ph === p[0]; }); return ts.length ? '\n_' + p[1] + '_\n' + ts.map(function (x) { return '☐ ' + x.what; }).join('\n') : '';
      }).join('') : '\n\nToutes les tâches sont faites ✓');
    $('hc-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { $('hc-title').value = st.title || ''; $('hc-date').value = st.date || ''; $('hc-budget').value = st.budget || ''; }
  ['title', 'date', 'budget'].forEach(function (k) {
    $('hc-' + k).addEventListener('input', function () { st[k] = k === 'budget' ? (+this.value || 0) : this.value.trim(); undemo(); save(); draw(); });
  });
  $('hc-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var what = $('hc-what').value.trim(), cost = +$('hc-cost').value, paid = +$('hc-paid').value || 0, msg = $('hc-msg');
    if (!what) { msg.textContent = 'Il manque le poste (par exemple : photographe).'; $('hc-what').focus(); return; }
    if (!(cost >= 0) || $('hc-cost').value === '') { msg.textContent = 'Il manque le coût.'; $('hc-cost').focus(); return; }
    if (st.demo) { st.items = []; st.demo = 0; }
    st.items.push({ id: 'e' + Date.now(), what: what, who: $('hc-who').value.trim(), cost: cost, paid: Math.min(paid, cost) });
    ['hc-what', 'hc-who', 'hc-cost', 'hc-paid'].forEach(function (id) { $(id).value = ''; });
    save(); draw(); msg.textContent = 'Ajouté ✓'; used('add');
  });
  $('hc-tform').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = $('hc-task').value.trim(); if (!w) { $('hc-task').focus(); return; }
    st.tasks.push(t('k' + Date.now(), $('hc-phase').value, w)); $('hc-task').value = ''; undemo(); save(); draw(); used('task');
  });
  $('hc-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pay],[data-full],[data-del]'); if (!b) return;
    var id = b.getAttribute('data-pay') || b.getAttribute('data-full') || b.getAttribute('data-del'), r = null;
    st.items.forEach(function (x) { if (x.id === id) r = x; }); if (!r) return;
    if (b.hasAttribute('data-del')) { if (!confirm('Supprimer "' + r.what + '"?')) return; st.items = st.items.filter(function (x) { return x !== r; }); }
    else if (b.hasAttribute('data-full')) { r.paid = +r.cost; used('pay'); }
    else { var inp = document.querySelector('[data-in="' + id + '"]'), v = +(inp && inp.value); if (!(v > 0)) { if (inp) inp.focus(); return; } r.paid = Math.min(+r.cost, (+r.paid || 0) + v); used('pay'); }
    undemo(); save(); draw();
  });
  $('hc-phases').addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-tk'); if (!id) return;
    st.tasks.forEach(function (x) { if (x.id === id) x.done = e.target.checked; }); undemo(); save(); draw(); used('done');
  });
  $('hc-phases').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tdel]'); if (!b) return; e.preventDefault();
    var id = b.getAttribute('data-tdel'); st.tasks = st.tasks.filter(function (x) { return x.id !== id; }); undemo(); save(); draw();
  });
  $('hc-demo-x').addEventListener('click', function () {
    st = { demo: 0, title: '', date: '', budget: 0, items: [], tasks: st.tasks.map(function (x) { return t(x.id, x.ph, x.what); }) };
    save(); fill(); draw();
  });
  $('hc-print').addEventListener('click', function () { used('print'); window.print(); });
  $('hc-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
