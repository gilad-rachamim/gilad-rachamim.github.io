/* משפחה מלווה לגיור – /kodesh/giur/mishpacha-melava/ (טופס + מונה לפי עיר) ו-/sheli/ (הרשימה של גילעד).
   השרת: tools/giur-mishpacha-worker. לבדיקה מקומית: localStorage['gm-api'] = 'http://127.0.0.1:8796'.
   רשימת הערים זהה ל-tools/giur-mishpacha-worker/cities.js. */
(function () {
  'use strict';
  var API = 'https://giur-mishpacha.gilad4049.workers.dev';
  try { var o = localStorage.getItem('gm-api'); if (o && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) API = o; } catch (e) {}
  var CITIES = [
    'אופקים', 'אור יהודה', 'אור עקיבא', 'אילת', 'אלעד', 'אלקנה', 'אפרת', 'אריאל', 'אשדוד', 'אשקלון',
    'באר יעקב', 'באר שבע', 'בית שאן', 'בית שמש', 'ביתר עילית', 'בני ברק', 'בת ים', 'גבעת שמואל', 'גבעתיים', 'גדרה',
    'גן יבנה', 'דימונה', 'הוד השרון', 'הרצליה', 'חדרה', 'חולון', 'חיפה', 'חריש', 'טבריה', 'טירת כרמל',
    'יבנה', 'יהוד-מונוסון', 'יקנעם', 'ירוחם', 'ירושלים', 'כפר יונה', 'כפר סבא', 'כרמיאל', 'לוד', 'מבשרת ציון',
    'מגדל העמק', 'מודיעין-מכבים-רעות', 'מודיעין עילית', 'מעלה אדומים', 'מעלות-תרשיחא', 'נהריה', 'נס ציונה', 'נצרת עילית (נוף הגליל)', 'נשר', 'נתיבות',
    'נתניה', 'עכו', 'עפולה', 'ערד', 'עתלית', 'פרדס חנה-כרכור', 'פתח תקווה', 'צפת', 'קדומים', 'קצרין',
    'קריית אונו', 'קריית ארבע', 'קריית אתא', 'קריית ביאליק', 'קריית גת', 'קריית ים', 'קריית מוצקין', 'קריית מלאכי', 'קריית שמונה', 'קרני שומרון',
    'ראש העין', 'ראשון לציון', 'רחובות', 'רמלה', 'רמת גן', 'רמת השרון', 'רעננה', 'שדרות', 'שוהם', 'תל אביב-יפו',
    'יישוב אחר בצפון', 'יישוב אחר במרכז', 'יישוב אחר בירושלים והסביבה', 'יישוב אחר ביהודה ושומרון', 'יישוב אחר בדרום'
  ];
  var CFR = {"אופקים": "Ofakim", "אור יהודה": "Or Yehouda", "אור עקיבא": "Or Akiva", "אילת": "Eilat", "אלעד": "Elad", "אלקנה": "Elkana", "אפרת": "Efrat", "אריאל": "Ariel", "אשדוד": "Ashdod", "אשקלון": "Ashkelon", "באר יעקב": "Beer Yaakov", "באר שבע": "Beer-Sheva", "בית שאן": "Beit Shéan", "בית שמש": "Beit Shemesh", "ביתר עילית": "Beitar Illit", "בני ברק": "Bnei Brak", "בת ים": "Bat Yam", "גבעת שמואל": "Givat Shmouel", "גבעתיים": "Givatayim", "גדרה": "Guedera", "גן יבנה": "Gan Yavné", "דימונה": "Dimona", "הוד השרון": "Hod Hasharon", "הרצליה": "Herzliya", "חדרה": "Hadera", "חולון": "Holon", "חיפה": "Haïfa", "חריש": "Harish", "טבריה": "Tibériade", "טירת כרמל": "Tirat Carmel", "יבנה": "Yavné", "יהוד-מונוסון": "Yehoud-Monosson", "יקנעם": "Yokneam", "ירוחם": "Yeroham", "ירושלים": "Jérusalem", "כפר יונה": "Kfar Yona", "כפר סבא": "Kfar Saba", "כרמיאל": "Karmiel", "לוד": "Lod", "מבשרת ציון": "Mevasseret Tsion", "מגדל העמק": "Migdal Haemek", "מודיעין-מכבים-רעות": "Modiin-Maccabim-Réout", "מודיעין עילית": "Modiin Illit", "מעלה אדומים": "Maalé Adoumim", "מעלות-תרשיחא": "Maalot-Tarshiha", "נהריה": "Nahariya", "נס ציונה": "Ness Tsiona", "נצרת עילית (נוף הגליל)": "Nazareth Illit (Nof HaGalil)", "נשר": "Nesher", "נתיבות": "Netivot", "נתניה": "Netanya", "עכו": "Acre (Akko)", "עפולה": "Afoula", "ערד": "Arad", "עתלית": "Atlit", "פרדס חנה-כרכור": "Pardess Hanna-Karkour", "פתח תקווה": "Petah Tikva", "צפת": "Safed", "קדומים": "Kedoumim", "קצרין": "Katzrin", "קריית אונו": "Kiryat Ono", "קריית ארבע": "Kiryat Arba", "קריית אתא": "Kiryat Ata", "קריית ביאליק": "Kiryat Bialik", "קריית גת": "Kiryat Gat", "קריית ים": "Kiryat Yam", "קריית מוצקין": "Kiryat Motzkin", "קריית מלאכי": "Kiryat Malakhi", "קריית שמונה": "Kiryat Shmona", "קרני שומרון": "Karnei Shomron", "ראש העין": "Rosh HaAyin", "ראשון לציון": "Rishon LeZion", "רחובות": "Rehovot", "רמלה": "Ramla", "רמת גן": "Ramat Gan", "רמת השרון": "Ramat Hasharon", "רעננה": "Raanana", "שדרות": "Sdérot", "שוהם": "Shoham", "תל אביב-יפו": "Tel-Aviv-Jaffa", "יישוב אחר בצפון": "Autre localité dans le Nord", "יישוב אחר במרכז": "Autre localité dans le Centre", "יישוב אחר בירושלים והסביבה": "Autre localité à Jérusalem et environs", "יישוב אחר ביהודה ושומרון": "Autre localité en Judée-Samarie", "יישוב אחר בדרום": "Autre localité dans le Sud"};
  var OFF = { shabbat: 'Repas de Chabbat', chag: 'Fêtes', limud: 'Étude ensemble', beitkneset: 'Synagogue', beitdin: 'Beth din et immersion', kehila: 'Communauté', ivrit: 'Hébreu et démarches' };
  var ST = { 'new': 'Nouvelle', contacted: 'Contactée', active: 'Accompagne actuellement', paused: 'En pause' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function used(how, extra) { if (window.toolUsed) window.toolUsed('giur_mishpacha', Object.assign({ how: how }, extra || {})); }
  function call(path, body, key) {
    var h = {}; if (body) h['Content-Type'] = 'application/json'; if (key) h['X-Admin-Key'] = key;
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }

  // ---------- הדף הציבורי ----------
  var cnt = $('[data-mm-count]');
  function loadCount() {
    if (!cnt) return;
    call('/count').then(function (j) {
      if (!j.total) { cnt.innerHTML = '<p class="gr-cnt">Aucune famille sur la liste pour le moment. La vôtre peut être la première.</p>'; return; }
      cnt.innerHTML = '<p class="mm-total"><b>' + j.total + '</b> ' + (j.total === 1 ? 'famille inscrite' : 'familles inscrites') + '</p><ul class="mm-cities">' +
        j.cities.map(function (c) { return '<li><span>' + esc(CFR[c[0]] || c[0]) + '</span><b>' + c[1] + '</b></li>'; }).join('') + '</ul>';
    }).catch(function () { cnt.innerHTML = '<p class="gr-cnt">Le compteur ne s’est pas chargé. Réessayez dans un instant.</p>'; });
  }
  loadCount();

  var form = $('[data-mm-form]'), done = $('[data-mm-done]');
  if (form) {
    var sel = $('[data-mm-cities]', form), t0 = Date.now(), res = $('[data-mm-res]', form), btn = $('.mm-send', form);
    sel.insertAdjacentHTML('beforeend', CITIES.map(function (c) { return '<option value="' + esc(c) + '">' + esc(CFR[c] || c) + '</option>'; }).join(''));
    var showDone = function (no) { form.hidden = true; done.hidden = false; $('[data-mm-no]', done).textContent = 'Famille n° ' + no; };
    var me = ls('gm-mine');
    if (me && me.no) showDone(me.no);
    var once = function () { used('start'); form.removeEventListener('focusin', once); };
    form.addEventListener('focusin', once);
    var idle = function () { btn.disabled = false; btn.textContent = 'Devenir famille accompagnatrice'; };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); res.textContent = '';
      var f = form.elements, offer = [].slice.call(form.querySelectorAll('[name=offer]:checked')).map(function (x) { return x.value; });
      if (!f.fam.value.trim()) { res.textContent = 'Indiquez le nom de famille.'; f.fam.focus(); return; }
      if (!f.city.value) { res.textContent = 'Choisissez une ville dans la liste.'; f.city.focus(); return; }
      if (!f.phone.value.trim()) { res.textContent = 'Indiquez un téléphone ou WhatsApp.'; f.phone.focus(); return; }
      if (!f.consent.checked) { res.textContent = 'Pour vous inscrire, cochez votre accord à la transmission des coordonnées aux organismes officiels de conversion.'; f.consent.focus(); return; }
      btn.disabled = true; btn.textContent = 'Envoi…';
      call('/join', { fam: f.fam.value, city: f.city.value, phone: f.phone.value, email: f.email.value, kehila: f.kehila.value,
        offer: offer, note: f.note.value, consent: true, hp: f.hp.value, ms: Date.now() - t0 }).then(function (j) {
        idle();
        if (j.error) { res.textContent = j.error; return; }
        if (!j.no) { res.textContent = 'Un problème est survenu. Réessayez.'; return; }
        ls('gm-mine', { no: j.no, tok: j.tok }); used(j.upd ? 'update' : 'join', { city: f.city.value });
        showDone(j.no); done.focus(); loadCount();
      }).catch(function () { idle(); res.textContent = 'Pas de connexion au serveur. Réessayez dans un instant.'; });
    });
    $('[data-mm-again]', done).addEventListener('click', function () { done.hidden = true; form.hidden = false; t0 = Date.now(); form.elements.fam.focus(); });
    $('[data-mm-leave]', done).addEventListener('click', function () {
      var m = ls('gm-mine'); if (!m || !confirm('Retirer votre famille de la liste ? Les coordonnées seront supprimées.')) return;
      call('/leave', { no: m.no, tok: m.tok }).then(function (j) {
        if (j.error && j._status !== 404) { alert(j.error); return; }
        ls('gm-mine', null); used('leave'); done.hidden = true; form.hidden = false; form.reset(); loadCount();
      });
    });
  }

  // ---------- הרשימה של גילעד ----------
  var adm = $('[data-mm-admin]');
  if (!adm) return;
  var key = (location.hash.match(/k=([\w-]+)/) || [])[1] || ls('gm-key') || '', items = [];
  var kf = $('[data-mm-key]', adm), tools = $('[data-mm-tools]', adm), list = $('[data-mm-alist]', adm), sum = $('[data-mm-sum]', adm), q = $('[data-mm-q]', adm);
  if (location.hash) history.replaceState(null, '', location.pathname);
  kf.addEventListener('submit', function (e) { e.preventDefault(); key = kf.elements.k.value.trim(); load(); });
  function date(t) { var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function card(f) {
    return '<div class="gr-card mm-fam" data-no="' + f.no + '"><h3>' + esc(f.fam) + (f.test ? ' <small>(test)</small>' : '') + '</h3>' +
      '<p><a href="tel:' + esc(f.phone) + '" dir="ltr">' + esc(f.phone) + '</a> · <a href="https://wa.me/972' + esc(f.phone.slice(1)) + '" rel="noopener">WhatsApp</a>' +
      (f.email ? ' · <a href="mailto:' + esc(f.email) + '" dir="ltr">' + esc(f.email) + '</a>' : '') + '</p>' +
      (f.kehila ? '<p>Communauté : ' + esc(f.kehila) + '</p>' : '') +
      (f.offer && f.offer.length ? '<p>Propose : ' + f.offer.map(function (o) { return OFF[o] || o; }).join(', ') + '</p>' : '') +
      (f.note ? '<p>' + esc(f.note) + '</p>' : '') +
      '<p class="gr-src">N° ' + f.no + ' · inscrite le ' + date(f.t) + (f.tu ? ' · mise à jour le ' + date(f.tu) : '') + ' · accord de transmission : oui</p>' +
      '<div class="mm-row"><select data-st aria-label="Statut">' + Object.keys(ST).map(function (s) { return '<option value="' + s + '"' + (f.st === s ? ' selected' : '') + '>' + ST[s] + '</option>'; }).join('') + '</select>' +
      '<input type="text" data-memo maxlength="300" placeholder="Note interne" value="' + esc(f.memo || '') + '" aria-label="Note interne">' +
      '<button type="button" class="gr-btn" data-del>Supprimer</button></div></div>';
  }
  function render() {
    var s = (q.value || '').trim(), by = {}, n = 0, all = {};
    items.forEach(function (f) {
      all[f.city] = 1;
      if (s && (f.fam + ' ' + f.city + ' ' + f.kehila + ' ' + f.note).indexOf(s) < 0) return;
      (by[f.city] = by[f.city] || []).push(f); n++;
    });
    var cities = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length || a.localeCompare(b, 'fr'); });
    sum.textContent = items.length + ' familles dans ' + Object.keys(all).length + ' villes' + (s ? ' · affichées : ' + n : '');
    list.innerHTML = cities.length ? cities.map(function (c) {
      return '<details class="mm-city" open><summary>' + esc(c) + ' <b>' + by[c].length + '</b></summary>' + by[c].sort(function (a, b) { return b.t - a.t; }).map(card).join('') + '</details>';
    }).join('') : '<p class="gr-cnt">Aucune famille sur la liste pour le moment.</p>';
  }
  function load() {
    if (!key) { kf.hidden = false; return; }
    sum.textContent = 'Chargement…';
    call('/admin/list', null, key).then(function (j) {
      if (j._status === 403) { ls('gm-key', null); key = ''; kf.hidden = false; sum.textContent = 'La clé est incorrecte.'; return; }
      ls('gm-key', key); kf.hidden = true; tools.hidden = false; items = j.items || []; render();
    }).catch(function () { sum.textContent = 'Pas de connexion au serveur.'; });
  }
  q.addEventListener('input', render);
  $('[data-mm-reload]', adm).addEventListener('click', load);
  $('[data-mm-csv]', adm).addEventListener('click', function () {
    var cols = ['no', 'city', 'fam', 'phone', 'email', 'kehila', 'offer', 'note', 'st', 'memo', 't'];
    var head = ['Numéro', 'Ville', 'Famille', 'Téléphone', 'E-mail', 'Communauté', 'Propose', 'Remarque', 'Statut', 'Note interne', 'Date'];
    var rows = items.map(function (f) { return cols.map(function (c) {
      var v = c === 'offer' ? (f.offer || []).map(function (o) { return OFF[o]; }).join(' / ') : c === 'st' ? ST[f.st] : c === 't' ? date(f.t) : f[c];
      return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + [head.join(',')].concat(rows).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'mishpachot-melavot.csv'; a.click();
  });
  list.addEventListener('change', function (e) {
    var c = e.target.closest('.mm-fam'); if (!c) return;
    var no = +c.getAttribute('data-no'), body = { no: no };
    if (e.target.matches('[data-st]')) body.st = e.target.value; else if (e.target.matches('[data-memo]')) body.memo = e.target.value; else return;
    call('/admin/set', body, key).then(function (j) { if (j.ok) items.forEach(function (f) { if (f.no === no) { f.st = j.st; f.memo = j.memo; } }); });
  });
  list.addEventListener('click', function (e) {
    if (!e.target.matches('[data-del]')) return;
    var c = e.target.closest('.mm-fam'), no = +c.getAttribute('data-no');
    if (!confirm('Supprimer la famille de la liste ? Action irréversible.')) return;
    call('/admin/del', { no: no }, key).then(function (j) { if (j.ok) { items = items.filter(function (f) { return f.no !== no; }); render(); } });
  });
  load();
})();
