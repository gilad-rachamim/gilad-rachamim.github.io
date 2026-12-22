// "קשר לחיים" – דף המאגר (/kelim/shiduchim/maagar/): מצבי הכניסה, רשת הכרטיסים, גיליון כרטיס, סינון, הצעות.
// אף כרטיס לא נמצא ב-HTML: הכול מגיע מהשרת אחרי כניסה. הקוד האישי ('sh-me') נשלח רק בגוף POST.
(function () {
  'use strict';
  var api = window.shApi, app = document.getElementById('mg-app'), demo = window.shDemo; // demo: מצב הבודק
  if (!api || !app) return;
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, on) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; }
  function link(cls, text, href) { var a = el('a', cls, text); a.href = href; return a; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function ga(name) { try { if (window.gtag && !demo) gtag('event', name); } catch (e) {} }

  var OFFLINE = 'Pas de connexion au serveur pour le moment. Réessayez dans quelques minutes.';
  var ERR = {
    contact: 'Pour proposer un échange, ajoutez à votre fiche un moyen de vous contacter (téléphone, e-mail, parent ou chadkhan) et envoyez-la de nouveau.',
    'pending-limit': '10 demandes attendent déjà une réponse. Attendons les réponses, puis vous pourrez en proposer d’autres.',
    'talks-limit': 'Vous avez déjà 3 échanges ouverts. Pour en ouvrir un autre, terminez-en un avec délicatesse.',
    limit: 'Vous avez atteint le quota du jour. Ce sera de nouveau possible demain.',
    exists: 'Il existe déjà une demande entre vous. Elle figure dans « Mes propositions et échanges ».',
    incoming: 'Une demande de cette personne vous attend déjà. Répondez-y dans « Mes propositions et échanges ».',
    paused: 'Impossible de valider pour l’instant. Réessayez dans quelques jours.',
    notfound: 'Cette fiche n’est plus disponible.',
    taken: 'Vous avez indiqué être en relation. Pour proposer un échange, revenez d’abord dans la base.'
  };
  function errText(j) { return ERR[j.error] || 'L’action n’a pas abouti. Réessayez dans quelques minutes.'; }
  var REL = { sent: 'Vous avez envoyé une demande', incoming: 'Attend votre réponse', open: 'Échange ouvert', done: 'Pas de suite cette fois' };
  var SAFE = 'Premier rendez-vous : dans un lieu public, en disant à un proche où vous allez.';

  var token = demo ? 'demo' : get('sh-me');
  var msg = $('mg-msg'), box = $('mg-state'), main = $('mg-main'), grid = $('mg-grid'), moreBtn = $('mg-more'), sheet = $('mg-sheet');
  var viewerCode = '', page = 0, filters = {};

  function post(path, data) {
    data = data || {}; data.t = token;
    return api(path, data).then(function (j) {
      if (j.error === 'token') { set('sh-me', ''); token = ''; out(); throw new Error('token'); }
      return j;
    });
  }
  function fail(node) { return function (e) { if (e && e.message === 'token') return; say(node || msg, OFFLINE, true); }; }

  // ---------- בלי כניסה ----------
  function out() { app.hidden = true; $('mg-out').hidden = false; }

  // ---------- שורה אחת וכפתור אחד לכל מצב ----------
  function state(title, text, action) {
    clear(box); box.hidden = false;
    box.appendChild(el('b', '', title));
    if (text) box.appendChild(el('p', '', text));
    if (action) { var r = el('div', 'sh-row'); r.appendChild(action); box.appendChild(r); }
  }
  function card(text) { return link('sh-big', text, '/kelim/shiduchim/kartis/#maagar'); }
  function sendLogin() {
    var f = $('mg-out');
    f.hidden = false; app.hidden = false;
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var i = f.querySelector('input[type="email"]'); if (i) i.focus();
  }
  function backFree() {
    api('/status', { t: token, status: 'free' }).then(function (j) { if (j.ok) location.reload(); else say(msg, errText(j), true); }).catch(fail());
  }
  // כמה כרטיסים מהמין השני מחכים, קודם בגילאים קרובים
  function teaser(j) {
    var n = j.near || j.waiting;
    return (n === 1 ? 'Une fiche vous attend déjà ici' : n + ' fiches vous attendent déjà ici') + (j.near ? ', d’âges proches du vôtre 💛' : ' 💛');
  }
  function showState(j) {
    var s = j.state;
    if (s === 'nocard') state(j.waiting ? teaser(j) : 'Vous n’avez pas encore de fiche dans la base.', 'On ne voit les fiches des autres qu’une fois la sienne ici.', card('Créer et envoyer une fiche'));
    else if (s === 'pending') state('La fiche a été reçue et attend sa validation.', 'Vous recevrez un e-mail dès qu’elle sera validée.', card('Voir ma fiche'));
    else if (s === 'fix') state('Une petite correction est nécessaire avant validation.', j.note || '', card('Corriger la fiche'));
    else if (s === 'mail') state('La fiche est validée ✓ Il reste à vérifier votre e-mail.', 'Un lien de connexion sera envoyé par e-mail ; ouvrez-le sur ce téléphone.', btn('sh-big', 'Envoyez-moi un lien de connexion', sendLogin));
    else if (s === 'closed') state('Votre fiche est prête ✓', 'La base ouvre ! Les fiches seront affichées ce soir à partir de 20h00.', link('sh-big', 'Inviter des amis et rapprocher l’ouverture', '/kelim/shiduchim/sheli/'));
    else if (s === 'taken') state('Votre fiche est masquée car vous avez indiqué être en relation.', '', btn('sh-big', 'Revenir dans la base', backFree));
    else if (s === 'hidden') state('Votre fiche est pour l’instant masquée le temps d’une vérification.', 'Vous pouvez nous écrire pour toute question.', link('sh-big', 'Vers ma page personnelle', '/kelim/shiduchim/sheli/'));
    else box.hidden = true;
  }

  // ---------- תמונה: מצוירת על canvas עם קוד הצופה, בלי כתובת ציבורית ----------
  function drawPhoto(holder, id, size) {
    if (demo) { demo.photo(holder); return; }
    fetch(API + '/photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, id: id, size: size }) })
      .then(function (r) { if (!r.ok) throw new Error('photo'); return r.blob(); })
      .then(function (blob) {
        var url = URL.createObjectURL(blob), im = new Image();
        im.onload = function () {
          var c = el('canvas'), x = c.getContext('2d');
          c.width = im.width; c.height = im.height;
          x.drawImage(im, 0, 0);
          var fs = Math.max(11, Math.round(c.width / 18));
          x.font = fs + 'px sans-serif'; x.textBaseline = 'bottom'; x.direction = 'ltr'; x.textAlign = 'left';
          x.fillStyle = 'rgba(255,255,255,.45)';
          x.fillText(viewerCode, fs / 2, c.height - fs / 2);
          x.fillStyle = 'rgba(0,0,0,.3)';
          x.fillText(viewerCode, fs / 2, c.height / 2);
          c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Photo de profil');
          clear(holder).appendChild(c);
          URL.revokeObjectURL(url);
        };
        im.src = url;
      }).catch(function () { holder.textContent = 'La photo ne s’est pas chargée'; });
  }
  var lazy = 'IntersectionObserver' in window ? new IntersectionObserver(function (list) {
    list.forEach(function (en) {
      if (!en.isIntersecting) return;
      lazy.unobserve(en.target);
      drawPhoto(en.target, Number(en.target.dataset.id), 'thumb');
    });
  }, { rootMargin: '200px' }) : null;
  function photoBox(item, id, size) {
    var h = el('div', 'mg-ph');
    if (item.photo === 'yes') {
      h.dataset.id = id;
      if (size === 'thumb' && lazy) lazy.observe(h); else drawPhoto(h, id, size);
    } else h.textContent = item.photo === 'mutual' ? 'Photo après accord mutuel' : 'Sans photo';
    return h;
  }
  function line(c) { return [c.age, c.city || c.area].filter(Boolean).join(' · '); }

  // ---------- הרשת ----------
  function tile(it) {
    var b = btn('mg-tile', '', function () { openSheet({ id: it.id, card: it.card, photo: it.photo, rel: it.rel }); });
    var c = it.card;
    b.appendChild(photoBox(it, it.id, 'thumb'));
    var t = el('span', 'mg-tx');
    t.appendChild(el('b', '', c.name));
    t.appendChild(el('span', '', line(c)));
    t.appendChild(el('span', '', [c.life, c.status].filter(Boolean).join(' · ')));
    if (it.active) t.appendChild(el('span', 'mg-tag', 'Actif cette semaine'));
    if (it.rel) t.appendChild(el('span', 'mg-tag', REL[it.rel]));
    b.appendChild(t);
    return b;
  }
  function load(reset) {
    if (reset) { page = 0; clear(grid); }
    var q = { page: page };
    Object.keys(filters).forEach(function (k) { q[k] = filters[k]; });
    say(msg, 'Chargement…'); moreBtn.hidden = true;
    return post('/browse', q).then(function (j) {
      if (!j.ok) { say(msg, errText(j), true); return; }
      say(msg, '');
      if (j.state !== 'open') {
        showState(j);
        // תפוס/ה ועדיין חבר/ה: ההצעות והשיחות נשארות זמינות
        if (j.state === 'taken') { main.hidden = false; tab('offers'); }
        return;
      }
      viewerCode = j.viewer;
      box.hidden = true; main.hidden = false;
      if (j.noContact) state('Il manque à la fiche un moyen de vous contacter.', 'Sans cela, impossible d’envoyer ou de recevoir une demande d’échange. Ajoutez « Qui contacter » et envoyez de nouveau.', card('Ajouter maintenant'));
      var small = $('mg-small');
      small.hidden = true;
      j.cards.forEach(function (it) { grid.appendChild(tile(it)); });
      var empty = $('mg-empty');
      empty.hidden = !!grid.firstChild;
      var filtered = Object.keys(filters).length > 0;
      $('mg-empty-t').textContent = j.limit ? 'Vous avez vu tout ce qu’il est possible de voir en un jour. La suite demain.' : filtered ? 'Aucune fiche avec ces filtres pour le moment.' : 'Aucune fiche à afficher pour le moment.';
      $('mg-empty-clear').hidden = !filtered || j.limit;
      moreBtn.hidden = !j.more || j.limit;
      if (j.limit && grid.firstChild) say(msg, 'Vous avez atteint le nombre de fiches par jour. La suite demain.');
    }).catch(fail());
  }
  moreBtn.addEventListener('click', function () { page++; load(false); });

  // ---------- סינון ----------
  var ff = $('mg-filter');
  function pressed(group) {
    return Array.prototype.map.call(ff.querySelectorAll('[data-f="' + group + '"] [aria-pressed="true"]'), function (b) { return b.value; });
  }
  ff.addEventListener('click', function (e) {
    var b = e.target.closest('[data-f] button'); if (!b) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
  });
  ff.addEventListener('submit', function (e) {
    e.preventDefault();
    filters = {};
    var min = Number(ff.elements.ageMin.value), max = Number(ff.elements.ageMax.value);
    if (min) filters.ageMin = min;
    if (max) filters.ageMax = max;
    var areas = pressed('areas'), marital = [];
    pressed('marital').forEach(function (v) { marital = marital.concat(v.split(',')); });
    if (areas.length) filters.areas = areas;
    if (marital.length) filters.marital = marital;
    $('mg-filterbox').open = false;
    load(true);
  });
  function clearFilter() {
    ff.reset(); filters = {};
    Array.prototype.forEach.call(ff.querySelectorAll('[aria-pressed]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    load(true);
  }
  $('mg-clear').addEventListener('click', clearFilter);
  $('mg-empty-clear').addEventListener('click', clearFilter);

  // ---------- גיליון הכרטיס ----------
  var FIELDS = [['height', 'Taille'], ['status', 'Situation familiale'], ['life', 'Mode de vie'], ['work', 'Profession et études'], ['family', 'Famille'], ['about', 'Quelques mots sur moi'], ['want', 'Ce que je recherche'], ['ages', 'Tranche d’âge']];
  function close() { if (sheet.close) sheet.close(); else sheet.removeAttribute('open'); }
  sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
  // it: { id (של האדם), card, photo, rel, pid (מזהה ההצעה), contact, paused }
  function openSheet(it) {
    var b = clear($('mg-sheet-body')), c = it.card, note = el('p', 'sh-msg');
    note.setAttribute('role', 'status');
    var x = btn('mg-x', '✕', close); x.setAttribute('aria-label', 'Fermer'); b.appendChild(x);
    b.appendChild(photoBox(it, it.id, ''));
    var h = el('h2', '', c.name); h.id = 'mg-sheet-h'; b.appendChild(h);
    b.appendChild(el('p', 'mg-sub', [c.age, c.city, c.area].filter(Boolean).join(' · ')));
    var dl = el('dl', 'mg-dl');
    FIELDS.forEach(function (f) {
      if (!c[f[0]]) return;
      dl.appendChild(el('dt', '', f[1]));
      dl.appendChild(el('dd', '', String(c[f[0]])));
    });
    b.appendChild(dl);
    if (it.rel === 'open') {
      var n = el('div', 'sh-note');
      n.appendChild(el('b', '', 'Vous avez dit oui tous les deux. Contact :'));
      n.appendChild(el('p', 'mg-contact', it.contact || 'Figure dans « Mes propositions et échanges »'));
      n.appendChild(el('p', '', SAFE));
      n.appendChild(el('p', '', '☕ Vous vous rencontrez ? 50 ₪ pour le café du premier rendez-vous, c’est moi qui offre, plus un cadeau personnel pour chacun. Écrivez-moi.'));
      n.appendChild(link('gold', 'De l’aide pour le premier message', '/kelim/shiduchim/hodaa-rishona/'));
      n.appendChild(link('gold', 'Questions et accompagnement pour le rendez-vous', '/kelim/shiduchim/livui/'));
      b.appendChild(n);
    }
    var row = el('div', 'sh-row');
    function act(path, data, done) {
      return function () {
        Array.prototype.forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = true; });
        post(path, data).then(function (j) {
          if (!j.ok) { say(note, errText(j), true); Array.prototype.forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = false; }); return; }
          clear(row); say(note, done);
          refresh();
        }).catch(fail(note));
      };
    }
    if (it.rel === 'incoming') {
      var yes = act('/answer', { id: it.pid, yes: true }, 'Formidable ! Le contact figure maintenant dans « Mes propositions et échanges ». ' + SAFE);
      row.appendChild(btn('sh-big', 'J’aimerais échanger', function () { ga('sh_answer_yes'); yes(); }));
      row.appendChild(btn('btn btn-line', 'Pas maintenant', act('/answer', { id: it.pid, yes: false }, 'Aucun souci. Aucun message n’est envoyé.')));
      if (!it.pid) { clear(row); row.appendChild(btn('sh-big', 'Répondre à la demande', function () { close(); tab('offers'); })); }
    } else if (!it.rel) {
      var go = act('/propose', { id: it.id }, 'Demande envoyée 💚 Si la réponse est oui, vous recevrez un e-mail.');
      row.appendChild(btn('sh-big', 'J’aimerais échanger', function () { ga('sh_propose'); go(); }));
      row.appendChild(btn('btn btn-line', 'Pas maintenant', close));
    } else if (it.pid && (it.rel === 'sent' || it.rel === 'open')) {
      var text = it.rel === 'open' ? 'Terminer avec délicatesse' : 'Annuler la demande';
      var end = act('/close', { id: it.pid }, 'C’est clos.');
      row.appendChild(btn('btn btn-line', text, function () { if (window.confirm(text + '?')) end(); }));
    } else row.appendChild(el('p', 'sh-msg', REL[it.rel] || ''));
    b.appendChild(row);
    b.appendChild(note);
    b.appendChild(moreMenu(it.id, note));
    b.appendChild(btn('sh-link', 'Fermer', close));
    if (!sheet.open) { if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', ''); }
    sheet.scrollTop = 0;
  }

  // ---------- לדווח / לחסום ----------
  function moreMenu(id, note) {
    var d = el('details', 'mg-menu');
    d.appendChild(el('summary', '', '⋯ Signaler / bloquer'));
    var l = el('label', 'sh-f', 'Motif du signalement'), s = el('select');
    [['fake', 'Les informations semblent fausses'], ['photo', 'Photo inappropriée ou qui n’est pas la sienne'], ['notfree', 'N’est pas libre'], ['conduct', 'Comportement inapproprié'], ['other', 'Autre']].forEach(function (r) {
      var o = el('option', '', r[1]); o.value = r[0]; s.appendChild(o);
    });
    l.appendChild(s);
    var l2 = el('label', 'sh-f', 'Précisions (facultatif)'), t = el('textarea'); t.maxLength = 300; l2.appendChild(t);
    d.appendChild(l); d.appendChild(l2);
    var r = el('div', 'sh-row');
    r.appendChild(btn('btn btn-line', 'Envoyer le signalement', function () {
      post('/report', { id: id, reason: s.value, text: t.value }).then(function (j) {
        say(note, j.ok ? 'Signalement reçu, nous allons le vérifier. Merci.' : errText(j), !j.ok);
        d.open = false;
      }).catch(fail(note));
    }));
    r.appendChild(btn('btn btn-line', 'Bloquer', function () {
      if (!window.confirm('Bloquer ? Vous ne vous verrez plus l’un l’autre.')) return;
      post('/block', { id: id }).then(function (j) {
        if (!j.ok) { say(note, errText(j), true); return; }
        close(); if (!$('mg-p-offers').hidden) offers(); load(true).then(function () { say(msg, 'Bloqué. Vous ne vous verrez plus l’un l’autre.'); });
      }).catch(fail(note));
    }));
    d.appendChild(r);
    return d;
  }

  // ---------- ההצעות והשיחות שלי ----------
  function offers() {
    var list = clear($('mg-offers'));
    list.appendChild(el('p', 'sh-msg', 'Chargement…'));
    post('/mine').then(function (j) {
      clear(list);
      if (!j.ok) { list.appendChild(el('p', 'sh-msg err', errText(j))); return; }
      viewerCode = j.viewer || viewerCode;
      if (!j.items.length) { list.appendChild(el('p', 'sh-note', 'Pas encore de demandes. Choisissez une fiche dans la base et cliquez sur « J’aimerais échanger ».')); return; }
      var order = { incoming: 0, open: 1, sent: 2, done: 3 };
      j.items.sort(function (a, b) { return order[a.rel] - order[b.rel]; }).forEach(function (p) {
        var name = p.card ? p.card.name : p.name;
        var row = el('div', 'mg-offer');
        row.appendChild(el('b', '', name));
        row.appendChild(el('span', '', REL[p.rel] + (p.paused && p.rel !== 'done' ? ' · en relation actuellement' : '')));
        if (p.contact) row.appendChild(el('span', 'mg-contact', p.contact));
        if (p.card) row.appendChild(btn('btn btn-line', p.rel === 'incoming' ? 'Voir et répondre' : 'Voir', function () {
          openSheet({ id: p.who, card: p.card, photo: p.photo, rel: p.rel, pid: p.id, contact: p.contact });
        }));
        list.appendChild(row);
      });
    }).catch(fail());
  }

  // ---------- לשוניות ----------
  var tabs = $('mg-tabs');
  function tab(name) {
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.value === name ? 'true' : 'false'); });
    ['grid', 'offers', 'card'].forEach(function (n) { $('mg-p-' + n).hidden = n !== name; });
    if (name === 'offers') offers();
  }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) tab(b.value); });
  function refresh() { if (!$('mg-p-offers').hidden) offers(); else load(true); }
  $('mg-taken').addEventListener('click', function () {
    api('/status', { t: token, status: 'taken' }).then(function (j) { if (j.ok) location.reload(); else say(msg, errText(j), true); }).catch(fail());
  });

  // אחרי קישור כניסה חוזרים לכאן
  var lf = $('ma-login');
  if (lf) lf.addEventListener('submit', function () { set('sh-back', 'maagar'); });
  var tj = $('mg-join');
  if (tj) tj.addEventListener('click', function () { set('sh-back', 'kartis'); });

  if (demo) { demo.start = function () { app.hidden = false; load(true); }; return; }
  if (!token) { out(); return; }
  app.hidden = false;
  $('mg-out').hidden = true;
  load(true);
})();
