/* Call recording page: method picker + on-device summary and calendar reminders from a transcript.
   The transcript itself comes from the shared tamlul engine (/assets/tamlul.js). Summary and dates
   are computed here, in the browser; nothing from this file is sent to any server. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; try { if (window.toolUsed) window.toolUsed('iphone_hakltat_sichot', { how: a }); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. method picker ---------- */
  var M = {
    ios18: '<h3>📱 iPhone avec iOS 18.1 ou plus récent : enregistrement intégré</h3><ol class="ip-steps">' +
      '<li>Pendant l’appel, touchez <b>Plus</b>, puis <b>Enregistrer l’appel</b>.</li>' +
      '<li>Les deux interlocuteurs entendent une annonce vocale indiquant que l’appel est enregistré. Apple l’a conçu ainsi et l’annonce ne peut pas être désactivée.</li>' +
      '<li>Pour arrêter : <b>Arrêter</b>, ou terminez simplement l’appel. L’enregistrement est conservé dans <b>Notes</b>, dans le dossier <b>Enregistrements d’appels</b>.</li>' +
      '<li>Pour la transcription en hébreu : ouvrez la note, touchez l’enregistrement et, dans son menu, enregistrez l’audio dans <b>Fichiers</b>. Ensuite, ici en bas : <b>choisir un fichier</b>.</li></ol>' +
      '<p class="ip-why">La transcription et le résumé d’Apple ne fonctionnent que dans certaines langues, et l’hébreu n’en fait pas partie. Importez donc le fichier ici. Les noms des menus peuvent varier légèrement selon les versions.</p>',
    iosold: '<h3>📱 iPhone avec une version d’iOS antérieure à 18.1 : pas de bouton d’enregistrement</h3><ol class="ip-steps">' +
      '<li>Si possible, mettez à jour : <b>Réglages</b> ← <b>Général</b> ← <b>Mise à jour logicielle</b>. L’enregistrement est intégré à partir d’iOS 18.1.</li>' +
      '<li>Mise à jour impossible ? Enregistrez avec un second appareil, avec la méthode « Je n’ai pas d’enregistreur » (bouton ci-dessus).</li>' +
      '<li>Les applications « enregistreur d’appels » du store passent généralement par une conférence téléphonique avec leur serveur, et la plupart sont payantes. Ici, c’est gratuit.</li></ol>',
    samsung: '<h3>🤖 Samsung Galaxy : enregistrement dans l’application Téléphone</h3><ol class="ip-steps">' +
      '<li>Pendant l’appel, touchez <b>⋮</b> (trois points) et choisissez <b>Enregistrer l’appel</b>.</li>' +
      '<li>Pour enregistrer automatiquement chaque appel : application <b>Téléphone</b> ← <b>⋮</b> ← <b>Paramètres</b> ← <b>Enregistrement des appels</b>.</li>' +
      '<li>Les enregistrements se trouvent dans l’application <b>Mes fichiers</b>, dans le dossier des enregistrements. Choisissez le fichier ci-dessous.</li></ol>' +
      '<p class="ip-why">Les noms peuvent varier légèrement selon le modèle et la version.</p>',
    android: '<h3>🤖 Autre Android (Xiaomi, Pixel, Huawei, etc.)</h3><ol class="ip-steps">' +
      '<li>Pendant un appel, cherchez un bouton <b>Enregistrer</b>, ou, dans les paramètres de l’application Téléphone, <b>Enregistrement des appels</b>.</li>' +
      '<li>Dans l’application Téléphone de Google, l’enregistrement n’existe que dans certains pays, et l’interlocuteur entend une annonce.</li>' +
      '<li>Pas de bouton ? Enregistrez avec un second appareil, avec la méthode « Je n’ai pas d’enregistreur ».</li></ol>',
    none: '<h3>🎙 Je n’ai pas d’enregistreur d’appels : enregistrez ici, avec un second appareil</h3><ol class="ip-steps">' +
      '<li>Ouvrez cette page sur un <b>autre</b> appareil : ordinateur, tablette ou téléphone d’un proche.</li>' +
      '<li>Sur le téléphone avec lequel vous parlez, activez le <b>haut-parleur</b> et posez-le près du second appareil.</li>' +
      '<li>Sur le second appareil, touchez ci-dessous <b>Enregistrer maintenant</b>. À la fin de l’appel, arrêtez : la transcription démarre toute seule.</li></ol>' +
      '<p class="ip-why">Pourquoi un second appareil ? Pendant un appel téléphonique, ni l’iPhone ni Android ne laissent un site ou une autre application utiliser le micro. C’est une protection du système. Et bien sûr : prévenez votre interlocuteur que vous enregistrez.</p>'
  };
  var pick = $('ip-pick'), out = $('ip-how');
  if (pick && out) {
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      pick.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = M[b.getAttribute('data-k')]; out.hidden = false; used('pick_' + b.getAttribute('data-k'));
    });
    var guess = IOS ? (/OS (1[89]|[2-9]\d)_/.test(navigator.userAgent) ? 'ios18' : 'iosold') : /SM-|Samsung/i.test(navigator.userAgent) ? 'samsung' : /android/i.test(navigator.userAgent) ? 'android' : '';
    if (guess) { var g = pick.querySelector('[data-k="' + guess + '"]'); if (g) { g.setAttribute('aria-pressed', 'true'); out.innerHTML = M[guess]; out.hidden = false; } }
  }

  /* ---------- 2–4. summary, dates, calendar: shared in /assets/sicha-core.js ---------- */
  var C = window.SichaCore;
  if (!C) return;
  var summarize = C.summarize, findDates = C.findDates, gcal = C.gcal;
  var CAL = { prodid: 'iphone-sicha', desc: 'Extrait d’un appel enregistré. hakelim.com/kelim/iphone/hakltat-sichot/' };
  function ics(items) { return C.ics(items, CAL); }
  function download(items) { C.download(items, CAL); }
  var ymd = C.ymd;

  /* ---------- 5. wiring ---------- */
  var box = $('ip-sum'), src = $('ip-paste'), reminders = [];
  if (!box) return;
  function rowHtml(it, i) {
    return '<li data-i="' + i + '"><div style="flex:1"><div class="ip-field"><label for="ipr-t' + i + '">À ne pas oublier</label><input id="ipr-t' + i + '" data-f="title" value="' + esc(it.title) + '"></div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><div class="ip-field"><label for="ipr-d' + i + '">Date</label><input type="date" id="ipr-d' + i + '" data-f="date" value="' + it.date + '"></div>' +
      '<div class="ip-field"><label for="ipr-h' + i + '">Heure</label><input type="time" id="ipr-h' + i + '" data-f="time" value="' + it.time + '"></div></div>' +
      '<div class="actions" style="margin-top:.3rem"><button class="btn btn-line btn-sm" type="button" data-one>📅 Agenda du téléphone</button><a class="btn btn-line btn-sm" data-g href="#" target="_blank" rel="noopener">Google Agenda</a><button class="btn btn-line btn-sm" type="button" data-del aria-label="Supprimer le rappel">🗑</button></div></div></li>';
  }
  function drawRem() {
    var ul = $('ip-rem'); ul.innerHTML = reminders.map(rowHtml).join('');
    $('ip-rem-none').hidden = reminders.length > 0; $('ip-rem-all').hidden = reminders.length < 2;
  }
  function analyze(t) {
    t = (t || '').trim(); if (t.length < 40) return;
    var sum = summarize(t);
    $('ip-sum-list').innerHTML = sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') || '<li>L’enregistrement est trop court pour être résumé.</li>';
    reminders = findDates(t); drawRem(); box.hidden = false; used('summary');
  }
  var tx = $('tl-text');
  if (tx && window.MutationObserver) {
    var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { analyze(tx.innerText); }, 400); }).observe(tx, { childList: true, subtree: true, characterData: true });
  }
  $('ip-paste-go').addEventListener('click', function () { analyze(src.value); if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); used('paste'); });
  $('ip-rem').addEventListener('input', function (e) {
    var li = e.target.closest('li[data-i]'), f = e.target.getAttribute('data-f'); if (li && f) reminders[+li.getAttribute('data-i')][f] = e.target.value;
  });
  $('ip-rem').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]'); if (!li) return; var i = +li.getAttribute('data-i');
    if (e.target.closest('[data-one]')) { download([reminders[i]]); used('ics'); }
    else if (e.target.closest('[data-g]')) { e.target.closest('[data-g]').href = gcal(reminders[i]); used('gcal'); }
    else if (e.target.closest('[data-del]')) { reminders.splice(i, 1); drawRem(); }
  });
  $('ip-rem-add').addEventListener('click', function () {
    var d = new Date(); d.setDate(d.getDate() + 1); reminders.push({ title: '', date: ymd(d), time: '09:00' }); drawRem();
    var last = $('ipr-t' + (reminders.length - 1)); if (last) last.focus();
  });
  $('ip-rem-all').addEventListener('click', function () { download(reminders); used('ics_all'); });
  function sumText() { return 'Résumé de la conversation :\n' + Array.prototype.map.call($('ip-sum-list').querySelectorAll('li'), function (li) { return '• ' + li.textContent; }).join('\n'); }
  $('ip-sum-copy').addEventListener('click', function () {
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(sumText()) : Promise.reject()).then(function () { b.textContent = '✓ Copié'; setTimeout(function () { b.textContent = 'Copier le résumé'; }, 1800); }).catch(function () {});
    used('copy');
  });
  $('ip-sum-wa').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(sumText()); used('wa'); });
  window.__ipSicha = { summarize: summarize, findDates: findDates, ics: ics };
})();
