// מעקב משרות: כל משרה (איפה, תפקיד, מתי, סטטוס, הצעד הבא) נשמרת בטלפון (localStorage).
// צעדים פתוחים עולים ל"מחכה לי", עם תזכורת ביומן גוגל ושליחה בווטסאפ.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('mi-form');
  if (!form) return;
  var KEY = 'kelim-avoda-misrot', TOOL = 'avoda_misrot', DAY = 86400000;
  var STS = ['Envoyée', 'On m’a recontacté', 'Entretien fixé', 'Entretien passé', 'En attente de réponse', 'Embauché', 'Pas cette fois'];
  var WIN = 'Embauché', NO = 'Pas cette fois';
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ago(n) { return iso(new Date(Date.now() - n * DAY)); }
  // בכניסה הראשונה: דוגמה (מקומות בדויים). נמחקת במשרה הראשונה שנשמרת.
  var st = { demo: 1, items: [
    { id: 'd1', at: 'Centre logistique dans le Sud', role: 'Magasinier', date: ago(9), st: 'Entretien fixé', src: 'Recommandation d’un ami', who: 'Sarit, ressources humaines', note: 'On m’a demandé d’apporter un CV imprimé.', next: 'Entretien mardi à 10 h 00', due: ago(-2) },
    { id: 'd2', at: 'Chaîne de supermarchés', role: 'Manutentionnaire en rayon', date: ago(14), st: 'Envoyée', src: 'Site d’offres d’emploi', who: '', note: '', next: 'Appeler pour demander s’ils l’ont reçu', due: ago(1) },
    { id: 'd3', at: 'Société de transport', role: 'Chauffeur-livreur', date: ago(25), st: 'Pas cette fois', src: 'Groupe WhatsApp', who: '', note: 'Ils ont dit qu’ils gardaient le CV.', next: '', due: '' }
  ] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function heb(s) { if (!s) return ''; var p = s.split('-'); return +p[2] + '.' + +p[1] + '.' + p[0]; }
  function today() { return iso(new Date()); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function closed(r) { return r.st === WIN || r.st === NO; }
  function open(r) { return r.next && !closed(r); }
  function title(r) { return (r.role ? r.role + ' – ' : '') + r.at; }
  function one(r) {
    return title(r) + '\nEnvoyée le ' + heb(r.date) + ' · ' + r.st + (r.src ? ' · ' + r.src : '') + (r.who ? '\nContact : ' + r.who : '') +
      (r.note ? '\n' + r.note : '') + (r.next ? '\nProchaine étape : ' + r.next + (r.due ? ' (avant le ' + heb(r.due) + ')' : '') : '');
  }
  function gcal(r) {
    var a = r.due.replace(/-/g, ''), d = new Date(r.due + 'T12:00:00'); d.setDate(d.getDate() + 1);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(r.next + ' – ' + r.at) +
      '&dates=' + a + '/' + iso(d).replace(/-/g, '') + '&details=' + encodeURIComponent(one(r) + '\n\n' + location.origin + location.pathname);
  }
  function opts(sel) { return STS.map(function (s) { return '<option' + (s === sel ? ' selected' : '') + '>' + s + '</option>'; }).join(''); }
  function card(r) {
    var late = open(r) && r.due && r.due < today();
    var cls = r.st === WIN ? ' win' : r.st === NO ? ' no' : '';
    return '<div class="av-item' + (late ? ' late' : '') + (closed(r) ? ' closed' : '') + '"><div class="top"><b>' + esc(title(r)) + '</b><span>Envoyée le ' + heb(r.date) + (r.src ? ' · ' + esc(r.src) : '') + '</span></div>' +
      '<span class="st' + cls + '">' + esc(r.st) + '</span>' +
      (r.who ? '<p><span class="lbl">Contact :</span> ' + esc(r.who) + '</p>' : '') + (r.note ? '<p>' + esc(r.note) + '</p>' : '') +
      (r.next && !closed(r) ? '<p class="next"><span class="lbl">Prochaine étape :</span> ' + esc(r.next) + (r.due ? ' <span class="' + (late ? 'due' : 'lbl') + '">(avant le ' + heb(r.due) + (late ? ', date dépassée' : '') + ')</span>' : '') + '</p>' : '') +
      '<div class="acts"><select data-st="' + r.id + '" aria-label="Changer le statut">' + opts(r.st) + '</select>' +
      (open(r) && r.due ? '<a href="' + gcal(r) + '" target="_blank" rel="noopener" data-cal="1">Rappel dans l’agenda</a>' : '') +
      '<a href="https://api.whatsapp.com/send?text=' + encodeURIComponent(one(r)) + '" target="_blank" rel="noopener" data-wa1="1">WhatsApp</a>' +
      '<button type="button" data-del="' + r.id + '">Supprimer</button></div></div>';
  }
  var text = '';
  function draw() {
    st.items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    $('mi-demo').hidden = !st.demo;
    var cnt = {}; st.items.forEach(function (r) { cnt[r.st] = (cnt[r.st] || 0) + 1; });
    $('mi-sum').innerHTML = st.items.length ? '<span>Total <b>' + st.items.length + '</b></span>' + STS.filter(function (s) { return cnt[s]; }).map(function (s) { return '<span>' + s + ' <b>' + cnt[s] + '</b></span>'; }).join('') : '';
    var wait = st.items.filter(open).sort(function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : 1; });
    $('mi-wait-s').hidden = !wait.length;
    $('mi-wait').innerHTML = wait.map(card).join('');
    $('mi-list').innerHTML = st.items.length ? st.items.map(card).join('') : '<p class="av-empty">Aucun poste pour l’instant. Ajoutez le premier ci-dessus.</p>';
    text = 'Les postes où j’ai postulé\n\n' + st.items.map(one).join('\n\n');
    $('mi-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function find(id) { for (var i = 0; i < st.items.length; i++) if (st.items[i].id === id) return i; return -1; }
  $('mi-st').innerHTML = opts('Envoyée');
  $('mi-date').value = today();
  $('mi-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $('mi-src').value = b.textContent;
    [].forEach.call(this.children, function (c) { c.classList.toggle('on', c === b); });
  });
  $('mi-src').addEventListener('input', function () { [].forEach.call($('mi-chips').children, function (c) { c.classList.remove('on'); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var at = $('mi-at').value.trim(), msg = $('mi-msg');
    if (!at) { msg.textContent = 'Indiquez où (le nom de l’entreprise).'; $('mi-at').focus(); return; }
    if (st.demo) { st.items = []; st.demo = 0; }
    var nx = $('mi-next').value.trim();
    st.items.push({ id: 'm' + Date.now(), at: at, role: $('mi-role').value.trim(), date: $('mi-date').value || today(), st: $('mi-st').value,
      src: $('mi-src').value.trim(), who: $('mi-who').value.trim(), note: $('mi-note').value.trim(), next: nx, due: nx ? $('mi-due').value : '' });
    save(); draw();
    msg.textContent = 'Ajouté à la liste ✓';
    ['mi-at', 'mi-role', 'mi-src', 'mi-who', 'mi-note', 'mi-next', 'mi-due'].forEach(function (id) { $(id).value = ''; });
    $('mi-st').value = 'Envoyée';
    [].forEach.call($('mi-chips').children, function (c) { c.classList.remove('on'); });
    used('add');
  });
  $('mi-demo-x').addEventListener('click', function () { st = { demo: 0, items: [] }; save(); draw(); });
  var tool = document.querySelector('.tool');
  tool.addEventListener('change', function (e) {
    var s = e.target.closest('[data-st]'); if (!s) return;
    var i = find(s.getAttribute('data-st')); if (i < 0) return;
    st.items[i].st = s.value; save(); draw(); used('status');
  });
  tool.addEventListener('click', function (e) {
    var t = e.target.closest('[data-del],[data-cal],[data-wa1]'); if (!t) return;
    if (t.hasAttribute('data-cal')) { used('calendar'); return; }
    if (t.hasAttribute('data-wa1')) { used('wa'); return; }
    var i = find(t.getAttribute('data-del')); if (i < 0) return;
    if (!confirm('Supprimer ce poste de la liste ?')) return;
    st.items.splice(i, 1); save(); draw();
  });
  $('mi-wa').addEventListener('click', function () { used('wa'); });
  $('mi-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier'; }, 1800); }).catch(function () {});
  });
  draw();
})();
