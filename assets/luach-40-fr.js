// לוח 40 יום – מעקב הרגל אחד. הכול נשמר רק במכשיר (localStorage), בלי שרת.
// הימים ממוספרים לפי תאריך ההתחלה. יום שלא סומן נשאר ריק, והלוח לא נמחק.
(function () {
  'use strict';
  var KEY = 'luach40-v1-fr', TOOL = 'kelim_maakav_hergelim', PAGE = 'https://hakelim.com/kelim/maakav-hergelim/fr/';
  var root = document.getElementById('lh-app');
  if (!root) return;
  var mem = null;
  var SEFER = /[?&]utm_source=sefer(&|$)/.test(location.search);
  var AREAS = ['Santé du corps', 'Santé de l’âme', 'Couple et famille', 'Gagne-pain', 'Étude et esprit', 'Mission et service'];
  var EXAMPLES = ['10 minutes de marche', 'Éteindre le téléphone à 23h00', '10 minutes d’étude', 'Un quart d’heure sans téléphone avec mes proches', 'Un verre d’eau au réveil'];
  var Q = [['good', 'Qu’est-ce qui a réussi cette semaine ?'], ['stop', 'Qu’est-ce qui m’a arrêté ?'], ['fix', 'Qu’est-ce que je peux corriger moi-même ?'], ['help', 'À qui vais-je demander de l’aide ?']];

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && valid(s)) return s; } catch (e) {} return mem; }
  function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function valid(s) { return !!(s && typeof s.task === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.start || '') && s.days && typeof s.days === 'object'); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(x) { var p = x.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function dayDate(s, n) { var d = parse(s.start); d.setDate(d.getDate() + n - 1); return d; }
  function short(d) { return d.getDate() + '.' + (d.getMonth() + 1); }
  function today(s) { return Math.round((parse(iso(new Date())) - parse(s.start)) / 864e5) + 1; }
  function count(s) { var full = 0, small = 0; for (var n = 1; n <= 40; n++) { if (s.days[n] === 1) full++; else if (s.days[n] === 2) small++; } return { full: full, small: small, all: full + small }; }
  function stage(n) { return n <= 7 ? 'a' : n <= 19 ? 'b' : n === 20 ? 'm' : n < 40 ? 'c' : 'z'; }

  // ---------- גיבוי בקישור: כל הלוח אחרי ה-# (לא נשלח לשרת) ----------
  function pack(s) { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(t) { try { var s = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))))); return valid(s) ? s : null; } catch (e) { return null; } }
  function backupLink(s) { var c = JSON.parse(JSON.stringify(s)); delete c.past; return PAGE + '#b=' + pack(c); }

  // ---------- ציור ----------
  function grid(s, t, demo) {
    var h = '<ol class="lh-grid" aria-label="Tableau des quarante jours">';
    for (var n = 1; n <= 40; n++) {
      var v = s.days[n] || 0, cls = 'lh-c s-' + stage(n) + (v === 1 ? ' on' : v === 2 ? ' small' : '') + (n === t ? ' now' : '') + (n > t ? ' later' : '');
      var label = 'Jour ' + n + ', ' + short(dayDate(s, n)) + (v === 1 ? ', fait' : v === 2 ? ', petite version faite' : ', non coché');
      h += '<li><button type="button" class="' + cls + '"' + (demo ? ' tabindex="-1"' : ' data-day="' + n + '"') + ' aria-label="' + label + '"><b>' + n + '</b><span>' + (v === 1 ? '✓' : v === 2 ? '½✓' : short(dayDate(s, n))) + '</span></button></li>';
    }
    return h + '</ol><p class="lh-key"><span class="k-a">1–7 commencer petit</span><span class="k-b">8–19 la conquête</span><span class="k-m">20 on s’arrête pour observer</span><span class="k-c">21–39 l’habitude vous porte</span><span class="k-z">40 bilan et merci</span></p>';
  }

  function demo() {
    var d = new Date(); d.setDate(d.getDate() - 12);
    var s = { task: '10 minutes de marche après le dîner', start: iso(d), days: {} };
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].forEach(function (n) { s.days[n] = n === 9 ? 2 : 1; });
    root.innerHTML = '<div class="lh-box"><p class="lh-tag">Exemple</p><p class="lh-task">' + esc(s.task) + '</p>' +
      '<p class="lh-sub">Jour 13 sur 40 · 11 faits. Le jour 6 est resté vide, et on continue.</p>' + grid(s, 13, true) +
      '<button type="button" class="btn btn-gold lh-big" data-act="new">Je commence mes 40 jours</button></div>';
  }

  function form(s, note) {
    var x = s || { area: '', task: '', time: '', place: '', why: '', small: '' };
    var tm = new Date(); tm.setDate(tm.getDate() + 1);
    var opts = '<option value="">Choisir (facultatif)</option>' + AREAS.map(function (a) { return '<option' + (x.area === a ? ' selected' : '') + '>' + a + '</option>'; }).join('');
    root.innerHTML = '<form class="lh-box lh-form" novalidate><h2>La fiche de la tâche</h2>' + (note ? '<p class="lh-sub">' + note + '</p>' : '') +
      '<label>Le domaine<select name="area">' + opts + '</select></label>' +
      '<label>Ma tâche, en une phrase<input name="task" maxlength="90" required value="' + esc(x.task) + '" placeholder="Quelque chose à quoi on répond le soir : fait ou pas fait"></label>' +
      '<div class="lh-chips">' + EXAMPLES.map(function (e) { return '<button type="button" data-ex="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<label>La petite version pour un jour difficile<input name="small" maxlength="90" value="' + esc(x.small) + '" placeholder="Par exemple : 2 minutes au lieu de 10"></label>' +
      '<div class="lh-two"><label>À quelle heure<input type="time" name="time" value="' + esc(x.time) + '"></label><label>Où<input name="place" maxlength="40" value="' + esc(x.place) + '"></label></div>' +
      '<label>Mon pourquoi<textarea name="why" rows="3" maxlength="400" placeholder="Pourquoi est-ce important pour moi ? Qui y gagnera si je réussis ?">' + esc(x.why) + '</textarea></label>' +
      (x.start ? '' : '<label>Quand commencer<select name="from"><option value="0">Aujourd’hui</option><option value="1">Demain (' + short(tm) + ')</option></select></label>') +
      '<p class="lh-err" role="alert"></p><button type="submit" class="btn btn-gold lh-big">' + (x.start ? 'Enregistrer' : 'Créer mon tableau') + '</button>' +
      '<p class="lh-sub">Enregistré uniquement sur votre téléphone. Sans inscription.</p></form>';
    var f = root.querySelector('form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var task = f.task.value.trim();
      if (!task) { f.querySelector('.lh-err').textContent = 'Écrivez une tâche en une courte phrase.'; f.task.focus(); return; }
      var n = x.start ? JSON.parse(JSON.stringify(x)) : { days: {}, refl: {}, past: (load() || {}).past || [] };
      ['area', 'task', 'small', 'time', 'place', 'why'].forEach(function (k) { n[k] = f[k].value.trim(); });
      if (!x.start) { var d = new Date(); d.setDate(d.getDate() + +f.from.value); n.start = iso(d); }
      var ok = save(n);
      used('add');
      board(x.start ? 'Enregistré.' : 'Votre tableau est prêt. Envoyez-vous un lien de sauvegarde (plus bas).' + (ok ? '' : ' Attention : ce navigateur n’enregistre pas les données.'));
      root.scrollIntoView({ block: 'start' });
    });
  }

  function message(s, t) {
    if (t < 1) return 'Début le ' + short(parse(s.start)) + '. Vous pouvez déjà afficher votre pourquoi devant vos yeux.';
    if (t > 40) return 'Les quarante jours sont passés. C’est le moment de faire le bilan.';
    if (t > 1 && !s.days[t - 1] && !s.days[t]) return (t > 2 && !s.days[t - 2]) ? 'Content de vous revoir. Le tableau n’est pas effacé. On continue dès aujourd’hui, même avec la petite version.' : 'Hier est resté vide, et ce n’est pas grave. Aujourd’hui, c’est le jour d’après : on continue.';
    if (s.days[t]) return 'Vous avez coché la journée. Bravo.';
    return t <= 7 ? 'On commence petit.' : t <= 19 ? 'Les jours de conquête. Un jour difficile : la petite version.' : t === 20 ? 'La moitié du chemin. On s’arrête pour observer.' : t < 40 ? 'L’habitude commence à vous porter.' : 'Le quarantième jour !';
  }

  function refl(s, key, title, open) {
    var v = (s.refl || {})[key] || {};
    return '<details class="lh-box lh-refl"' + (open ? ' open' : '') + '><summary>' + title + '</summary>' + Q.map(function (q) {
      return '<label>' + q[1] + '<textarea rows="2" maxlength="300" data-refl="' + key + '" data-q="' + q[0] + '">' + esc(v[q[0]]) + '</textarea></label>';
    }).join('') + '<p class="lh-sub">Enregistré au fil de la saisie.</p></details>';
  }

  function board(note) {
    var s = load();
    if (!s) return SEFER ? form(null, 'Vous venez du livre ? Remplissez la fiche de la tâche et le tableau s’ouvre.') : demo();
    var t = today(s), c = count(s), live = t >= 1 && t <= 40, over = t > 40;
    var h = '<div class="lh-box">' + (note ? '<p class="lh-note" role="status">' + esc(note) + '</p>' : '') +
      '<p class="lh-task">' + esc(s.task) + '</p><p class="lh-sub">' + (live ? 'Jour ' + t + ' sur 40 · ' : '') + 'Faits : ' + c.all + (c.small ? ' (dont ' + c.small + ' en petite version)' : '') + ' · Jour 40 : ' + short(dayDate(s, 40)) + '</p>' +
      '<p class="lh-msg">' + message(s, t) + '</p>';
    if (live) h += '<div class="lh-today"><button type="button" class="btn btn-gold lh-big" data-mark="1" aria-pressed="' + (s.days[t] === 1) + '">' + (s.days[t] === 1 ? '✓ Fait aujourd’hui' : 'C’est fait aujourd’hui') + '</button>' +
      '<button type="button" class="btn btn-line" data-mark="2" aria-pressed="' + (s.days[t] === 2) + '">' + (s.days[t] === 2 ? '✓ ' : '') + 'J’ai fait la petite version' + (s.small ? ': ' + esc(s.small) : '') + '</button></div>';
    h += grid(s, t) + '<p class="lh-sub">Vous avez oublié de cocher ? Touchez la case de ce jour-là.</p>';
    if (s.why) h += '<p class="lh-why"><b>Mon pourquoi :</b> ' + esc(s.why) + '</p>';
    h += '</div>';
    if (over || t === 40 && s.days[40]) h += '<div class="lh-box lh-end"><h2>Jour 40 : on fait le bilan et on dit merci</h2><p>Vous avez fait ' + c.all + ' sur 40. Chacun de ces jours est à vous. Et maintenant ?</p>' +
      '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="again">Continuer : 40 de plus</button><button type="button" class="btn btn-line" data-act="grow">Agrandir la tâche</button><button type="button" class="btn btn-line" data-act="other">Une autre tâche</button></div></div>';
    if (t >= 20) h += refl(s, 'd20', 'Jour 20 : qu’est-ce qui marche et que faut-il corriger ?', t < 27 && !(s.refl || {}).d20);
    var w = Math.min(5, Math.max(1, Math.floor((Math.max(t, 1) - 1) / 7)));
    h += refl(s, 'w' + w, 'Bilan de la semaine – semaine ' + w, false);
    h += '<div class="lh-box lh-tools"><h2>Garder sans rien perdre</h2><p class="lh-sub">Le tableau n’est enregistré que dans ce navigateur. Envoyez-vous un lien de sauvegarde : l’ouvrir restaure le tableau sur n’importe quel appareil. Le lien contient ce que vous avez écrit, envoyez-le donc seulement à vous-même.</p>' +
      '<div class="lh-row"><a class="btn btn-gold" data-act="bwa" href="https://wa.me/?text=' + encodeURIComponent('Lien de sauvegarde de mon tableau de 40 jours (à garder chez moi) :\n' + backupLink(s)) + '" target="_blank" rel="noopener">Sauvegarde sur WhatsApp</a>' +
      '<button type="button" class="btn btn-line" data-act="copy">Copier le lien de sauvegarde</button>' +
      '<button type="button" class="btn btn-line" data-act="ics">Rappel quotidien dans l’agenda</button>' +
      '<button type="button" class="btn btn-line" data-act="print">Imprimer et afficher</button>' +
      '<a class="btn btn-line" data-act="swa" href="https://wa.me/?text=' + encodeURIComponent('J’en suis au jour ' + Math.min(40, Math.max(1, t)) + ' sur 40 d’une habitude. Envie de me rejoindre ? ' + PAGE) + '" target="_blank" rel="noopener">Partager avec un ami et demander du soutien</a></div>' +
      '<div class="lh-row lh-quiet"><button type="button" data-act="edit">Modifier la fiche</button><button type="button" data-act="other">Commencer un nouveau tableau</button></div><p class="lh-copied" role="status"></p></div>';
    root.innerHTML = h;
  }

  function archive(s) { var p = (s.past || []).slice(-9), c = JSON.parse(JSON.stringify(s)); delete c.past; p.push(c); return p; }

  function newRound(s, mode) {
    var keep = { area: '', task: '', time: '', place: '', why: '', small: '' };
    if (mode !== 'other') ['area', 'task', 'time', 'place', 'why', 'small'].forEach(function (k) { keep[k] = s[k] || ''; });
    var past = archive(s);
    if (mode === 'again') {
      var n = keep; n.start = iso(new Date()); n.days = {}; n.refl = {}; n.past = past; save(n); used('add'); return board('Un nouveau cycle commence aujourd’hui.');
    }
    form(keep, 'Le tableau précédent est conservé de côté et ne sera remplacé qu’à la création du nouveau.');
  }

  function ics(s) {
    var tm = (s.time || '20:00').split(':'), d = dayDate(s, 1);
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(+tm[0]) + pad(+tm[1]) + '00';
    var txt = function (v) { return String(v).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g, '\\n'); };
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//luach40//HE', 'BEGIN:VEVENT', 'UID:luach40-' + s.start + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp, 'DURATION:PT10M', 'RRULE:FREQ=DAILY;COUNT=40',
      'SUMMARY:' + txt(s.task), 'DESCRIPTION:' + txt('À cocher dans le tableau : ' + PAGE), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(s.task), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'luach-40.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  function printSheet() {
    var s = load(), box = document.getElementById('lh-print'), rows = '';
    for (var r = 0; r < 5; r++) {
      rows += '<tr>';
      for (var i = 1; i <= 8; i++) { var n = r * 8 + i; rows += '<td><b>' + n + '</b><small>' + short(dayDate(s, n)) + '</small><i>' + (s.days[n] ? '✓' : '') + '</i></td>'; }
      rows += '</tr>';
    }
    box.innerHTML = '<h2>Mon tableau de 40 jours</h2><p><b>La tâche :</b> ' + esc(s.task) + '</p><p><b>La petite version :</b> ' + esc(s.small) + '</p><p><b>Quand et où :</b> ' + esc([s.time, s.place].join(' ')) + '</p><p><b>Mon pourquoi :</b> ' + esc(s.why) + '</p>' +
      '<p>Début : ' + short(dayDate(s, 1)) + ' · Jour 40 : ' + short(dayDate(s, 40)) + '</p><table>' + rows + '</table><p>Vous êtes tombé ? Le tableau n’est pas effacé. On continue à partir de la case suivante.</p><p>hakelim.com/kelim/maakav-hergelim/fr/</p>';
    window.print();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-day],[data-mark],[data-act],[data-ex]');
    if (!b) return;
    var s = load();
    if (b.hasAttribute('data-ex')) { var f = root.querySelector('form'); f.task.value = b.getAttribute('data-ex'); f.task.focus(); return; }
    if (b.hasAttribute('data-mark') || b.hasAttribute('data-day')) {
      var t = today(s), n = b.hasAttribute('data-day') ? +b.getAttribute('data-day') : t;
      if (n > t) { var m = root.querySelector('.lh-msg'); if (m) m.textContent = 'Ce jour n’est pas encore arrivé.'; return; }
      var cur = s.days[n] || 0, to = b.hasAttribute('data-mark') ? (cur === +b.getAttribute('data-mark') ? 0 : +b.getAttribute('data-mark')) : (cur + 1) % 3;
      if (to) s.days[n] = to; else delete s.days[n];
      var sel = b.hasAttribute('data-day') ? '[data-day="' + n + '"]' : '[data-mark="' + b.getAttribute('data-mark') + '"]';
      save(s); if (to) used('mark'); board();
      var again = root.querySelector(sel); if (again) again.focus({ preventScroll: true });
      return;
    }
    var act = b.getAttribute('data-act');
    if (act === 'new') { form(); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'edit') { form(s); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'again' || act === 'grow' || act === 'other') { newRound(s, act === 'grow' ? 'grow' : act); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'bwa' || act === 'swa') used('wa');
    else if (act === 'ics') { ics(s); used('ics'); }
    else if (act === 'print') { used('print'); printSheet(); }
    else if (act === 'copy') {
      var out = root.querySelector('.lh-copied'), link = backupLink(s);
      var fail = function () { out.innerHTML = 'Copiez d’ici :<textarea rows="3" readonly></textarea>'; out.querySelector('textarea').value = link; out.querySelector('textarea').select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { out.textContent = 'Lien copié. Gardez-le chez vous.'; }, fail); else fail();
      used('copy');
    }
    else if (act === 'take' || act === 'keep') {
      if (act === 'take') { var inc = incoming; if (s) inc.past = archive(s); save(inc); used('restore'); }
      incoming = null; board(act === 'take' ? 'Le tableau du lien a été chargé.' : 'On garde le tableau de cet appareil.');
    }
  });
  root.addEventListener('input', function (e) {
    var a = e.target.closest('[data-refl]'); if (!a) return;
    var s = load(); s.refl = s.refl || {}; var k = a.getAttribute('data-refl');
    s.refl[k] = s.refl[k] || {}; s.refl[k][a.getAttribute('data-q')] = a.value; save(s);
  });

  // דפדפן פנימי (וואטסאפ, פייסבוק, אינסטגרם): השמירה שם לא אמינה
  if (/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent) && !window.HakelimApp) document.getElementById('lh-inapp').hidden = false;

  var incoming = window.lhBackup ? unpack(window.lhBackup) : null;
  function start() {
    var s = load();
    if (incoming) {
      if (!s) { save(incoming); incoming = null; used('restore'); return board('Le tableau a été restauré depuis le lien.'); }
      var a = count(s), b = count(incoming);
      root.innerHTML = '<div class="lh-box"><h2>Il y a déjà un tableau sur cet appareil</h2><p>Sur l’appareil : ' + esc(s.task) + ' (' + a.all + ' jours)</p><p>Dans le lien : ' + esc(incoming.task) + ' (' + b.all + ' jours)</p>' +
        '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="take">Charger celui du lien</button><button type="button" class="btn btn-line" data-act="keep">Garder celui de l’appareil</button></div></div>';
      return;
    }
    board();
  }
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('#b=') === 0) { incoming = unpack(location.hash.slice(3)); history.replaceState(null, '', location.pathname + location.search); start(); } });
  if (navigator.storage && navigator.storage.persist && load()) navigator.storage.persist().catch(function () {});
  start();
})();
