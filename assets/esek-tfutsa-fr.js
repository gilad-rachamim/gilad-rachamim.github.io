// רשימת תפוצה בוואטסאפ ובמייל (כלים לעסק קטן, /esek/tfutsa/).
// הרשימה וההודעה נשמרות רק ב-localStorage. אין שרת.
// וואטסאפ: צ'אט אישי לכל אדם (wa.me/972…?text=), האדם לוחץ שליחה בעצמו. אין שליחה אוטומטית.
// הקישורים האישיים של הלקוחות (למשל תיק המסמכים) לא עוברים דרך מקצר הקישורים של האתר (kishur.js):
// פותחים חלון ריק ומעבירים אותו ב-location, ומעתיקים ב-execCommand.
// שותפים במיזם: שליחה מהחשבון של העסק דרך Apps Script שהם מתקינים (assets/esek-tfutsa-script.txt).
(function () {
  'use strict';
  var KEY = 'esek-tfutsa', CKEY = 'esek-tfutsa-conn', TOOL = 'esek_tfutsa';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('tp-list')) return;

  // ---------- תבניות ----------
  var RM_DEF = 'Vous ne souhaitez plus recevoir nos messages ? Répondez « STOP » et nous vous retirons de la liste.';
  var TPLS = [
    { id: 'upgrade', name: 'Du nouveau', ad: false, subj: 'Du nouveau : désormais, tout depuis le téléphone',
      body: 'Bonjour {prénom} 👋\n*Du nouveau !* ✨\n\nVous pouvez désormais nous envoyer vos documents *directement depuis votre téléphone*, sans scanner ni vous déplacer.\n\nVoici votre lien personnel :\n{lien}\n\nOuvrez-le, choisissez ce que vous envoyez et photographiez : tout arrive directement dans votre dossier chez nous.\nDes questions ? Nous sommes là.\n\n{entreprise}' },
    { id: 'sale', name: 'Promo', ad: true, subj: 'Promo pour nos clients : 20 % de remise jusqu’à jeudi',
      body: 'Bonjour {prénom},\nRéservé à nos clients : *20 % de remise* sur tous les services, jusqu’à jeudi.\n\nPour commander ou poser une question, répondez simplement à ce message.\n\n{entreprise}' },
    { id: 'remind', name: 'Rappel', ad: false, subj: 'Petit rappel',
      body: 'Bonjour {prénom},\nPetit rappel : {note}\n\nS’il faut changer quelque chose, répondez à ce message et nous nous en occupons.\nMerci,\n{entreprise}' },
    { id: 'invite', name: 'Invitation', ad: true, subj: 'Invitation : soirée portes ouvertes chez nous',
      body: 'Bonjour {prénom},\nNous serions ravis de vous voir à notre soirée portes ouvertes, mardi à 19 h 00.\n\nPour confirmer votre présence :\n{lien}\n\nÀ bientôt,\n{entreprise}' },
    { id: 'prices', name: 'Nouveaux tarifs', ad: false, subj: 'Nouveaux tarifs à partir du 1er du mois',
      body: 'Bonjour {prénom},\nNous tenions à vous prévenir : à partir du 1er du mois, nos tarifs changent.\nLes commandes passées d’ici là restent au tarif actuel.\n\nMerci de votre fidélité,\n{entreprise}' },
    { id: 'vacation', name: 'Fermeture pour congés', ad: false, subj: 'L’entreprise ferme pour de courts congés',
      body: 'Bonjour {prénom},\nNous vous informons que l’entreprise est fermée pour congés de dimanche à mercredi.\nNous reprenons jeudi et répondrons à tous les messages dans l’ordre.\n\n{entreprise}' },
    { id: 'chag', name: 'Vœux de fête', ad: false, subj: 'Joyeuse fête !',
      body: 'Bonjour {prénom},\nÀ l’approche de la fête, merci de votre fidélité 🙏\nJoyeuse et lumineuse fête à vous et à toute la famille !\n\n{entreprise}' }
  ];
  var EXAMPLE = [
    { name: 'Moché Cohen', phone: '972500000001', email: 'moshe@example.com', link: 'https://example.com/tik/moshe', note: 'Rendez-vous lundi à 10 h 00' },
    { name: 'Rahel Lévy', phone: '972520000002', email: 'rachel@example.com', link: 'https://example.com/tik/rachel', note: 'Formulaire 106 manquant' },
    { name: 'Yossi Abraham', phone: '972540000003', email: '', link: 'https://example.com/tik/yossi', note: '' }
  ];

  // ---------- מצב ----------
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var st = load(KEY, null), first = !st;
  if (!st) st = { list: EXAMPLE.map(mk), demo: true, biz: 'Cabinet Yaakov Zaoui · conseil fiscal', tpl: 'upgrade', subj: TPLS[0].subj, body: TPLS[0].body, ad: false, rm: RM_DEF, me: '', grp: 100, from: '', pv: 0, mode: 'wa', bccDone: {} };
  st.list = st.list || []; st.bccDone = st.bccDone || {};
  var seq = Date.now();
  function mk(p) { return { id: 'p' + (seq++).toString(36) + Math.random().toString(36).slice(2, 5), name: p.name || '', phone: p.phone || '', email: p.email || '', link: p.link || '', note: p.note || '', wa: 0, em: 0, off: false }; }
  function persist() { save(KEY, st); }
  var usedOnce = {};
  function used(how) { if (usedOnce[how] && Date.now() - usedOnce[how] < 30000) return; usedOnce[how] = Date.now(); if (window.toolUsed) window.toolUsed(TOOL, { how: how, n: st.list.length }); }

  // ---------- טלפון, מייל, קישור ----------
  var EMAIL_RE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;
  var URL_RE = /^(https?:\/\/|www\.)\S+$/i;
  function normPhone(v) {
    var s = String(v || '').trim(); if (!s) return '';
    var plus = /^\s*(\+|00)/.test(s), d = s.replace(/\D/g, '');
    if (!d) return '';
    if (/^00/.test(d)) d = d.slice(2);
    if (!plus && /^0\d{8,9}$/.test(d)) d = '972' + d.slice(1);
    else if (!plus && /^5\d{8}$/.test(d)) d = '972' + d;
    if (/^9720/.test(d)) d = '972' + d.slice(4);
    return d.length >= 8 && d.length <= 15 ? d : '';
  }
  function isPhone(v) { var s = String(v || '').trim(); return /^[\d\s()+\-.]{7,22}$/.test(s) && s.replace(/\D/g, '').length >= 9 && !!normPhone(s); }
  function showPhone(d) { if (!d) return ''; if (/^972\d{8,9}$/.test(d)) { var l = '0' + d.slice(3); return l.length === 10 ? l.slice(0, 3) + '-' + l.slice(3) : l.slice(0, 2) + '-' + l.slice(2); } return '+' + d; }
  function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }

  // ---------- פענוח הדבקה ו-CSV ----------
  function parseRows(text) {
    text = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    var firstLine = text.split('\n')[0] || '', delim = /\t/.test(text) ? '\t' : (firstLine.split(';').length > firstLine.split(',').length ? ';' : ',');
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
      if (c === '"' && cell === '') { q = true; continue; }
      if (c === delim) { row.push(cell); cell = ''; continue; }
      if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; continue; }
      cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.map(function (r) { return r.map(function (x) { return String(x).trim(); }); }).filter(function (r) { return r.some(function (x) { return x; }); });
  }
  var HEAD = [
    ['first', /^(first name|given name|שם פרטי|prénom)$/i],
    ['last', /^(last name|family name|שם משפחה|nom de famille)$/i],
    ['name', /^(name|full name|display name|שם|שם מלא|שם הלקוח|לקוח|איש קשר|שם הליד|nom|nom complet|client|contact)$/i],
    ['phone', /(phone|mobile|tel|טלפון|נייד|פלאפון|סלולרי|מספר|téléphone|numéro|portable)/i],
    ['email', /(e-?mail|מייל|דוא"?ל|אימייל|דואר אלקטרוני|courriel)/i],
    ['link', /(link|url|קישור|לינק|lien)/i],
    ['note', /(note|remarque|הערה|הערות)/i]
  ];
  function headerMap(r) {
    var m = {}, hits = 0;
    r.forEach(function (h, i) {
      if (/(label|type|תווית|סוג)/i.test(h)) return;
      for (var k = 0; k < HEAD.length; k++) { if (HEAD[k][1].test(h) && m[HEAD[k][0]] == null) { m[HEAD[k][0]] = i; hits++; return; } }
    });
    var looksData = r.some(function (x) { return EMAIL_RE.test(x) || isPhone(x); });
    return hits && !looksData ? m : null;
  }
  function fromCells(r) {
    var p = { name: '', phone: '', email: '', link: '', note: '' }, rest = [];
    r.forEach(function (x) {
      var v = x.split(':::')[0].trim(); if (!v) return;
      if (!p.email && EMAIL_RE.test(v)) p.email = v.toLowerCase();
      else if (!p.phone && isPhone(v)) p.phone = normPhone(v);
      else if (!p.link && URL_RE.test(v)) p.link = /^www\./i.test(v) ? 'https://' + v : v;
      else rest.push(v);
    });
    p.name = rest.shift() || ''; p.note = rest.join(' · ');
    return p;
  }
  function fromMap(r, m) {
    function g(k) { return m[k] == null ? '' : String(r[m[k]] || '').split(':::')[0].trim(); }
    var name = g('name') || [g('first'), g('last')].filter(Boolean).join(' ');
    var em = g('email'), ph = g('phone'), ln = g('link');
    return { name: name, phone: normPhone(ph), email: EMAIL_RE.test(em) ? em.toLowerCase() : '', link: ln && URL_RE.test(ln) ? (/^www\./i.test(ln) ? 'https://' + ln : ln) : '', note: g('note') };
  }
  function addPeople(arr, src) {
    if (st.demo) { st.list = []; st.demo = false; }
    var seen = {}, added = 0, dup = 0, bad = 0, nocon = 0;
    function nk(p) { return 'n' + String(p.name || '').trim() + '|' + (p.link || ''); }
    st.list.forEach(function (p) { if (p.phone) seen['t' + p.phone] = 1; if (p.email) seen['e' + p.email] = 1; if (!p.phone && !p.email) seen[nk(p)] = 1; });
    arr.forEach(function (p) {
      // בלי טלפון ובלי מייל: נכנס רק אם יש שם (למשל לקוח מהחדר עם קישור), ומוסיפים לו טלפון ברשימה
      if (!p.phone && !p.email) { if (!String(p.name || '').trim()) { bad++; return; } if (seen[nk(p)]) { dup++; return; } seen[nk(p)] = 1; st.list.push(mk(p)); added++; nocon++; return; }
      if ((p.phone && seen['t' + p.phone]) || (p.email && seen['e' + p.email])) { dup++; return; }
      if (p.phone) seen['t' + p.phone] = 1; if (p.email) seen['e' + p.email] = 1;
      st.list.push(mk(p)); added++;
    });
    persist(); renderAll(); used(src);
    var t = 'Ajoutés : ' + added + '.';
    if (dup) t += ' ' + dup + ' étaient déjà dans la liste.';
    if (nocon) t += ' Pour ' + nocon + ' : ni téléphone ni e-mail. Ajoutez-les dans la liste avec « + téléphone ».';
    if (bad) t += ' ' + bad + ' lignes vides ont été ignorées.';
    $('tp-add-msg').textContent = t;
    return added;
  }
  function importText(text, src) {
    var rows = parseRows(text); if (!rows.length) { $('tp-add-msg').textContent = 'Aucune ligne trouvée. Collez une ligne par personne.'; return; }
    var m = headerMap(rows[0]), out = [];
    (m ? rows.slice(1) : rows).forEach(function (r) { out.push(m ? fromMap(r, m) : fromCells(r)); });
    addPeople(out, src);
  }
  $('tp-add-paste').addEventListener('click', function () { var t = $('tp-paste').value; if (!t.trim()) { $('tp-add-msg').textContent = 'Collez d’abord la liste dans la zone.'; $('tp-paste').focus(); return; } importText(t, 'paste'); if ($('tp-add-msg').textContent.indexOf('Ajoutés : 0') !== 0) $('tp-paste').value = ''; });
  $('tp-csv').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var t = String(r.result || '');
      if (/�/.test(t)) { var r2 = new FileReader(); r2.onload = function () { importText(String(r2.result || ''), 'csv'); }; r2.readAsText(f, 'windows-1255'); return; }
      importText(t, 'csv');
    };
    r.readAsText(f, 'utf-8'); this.value = '';
  });
  $('tp-one-open').addEventListener('click', function () { var o = $('tp-one'); o.hidden = !o.hidden; this.setAttribute('aria-expanded', String(!o.hidden)); if (!o.hidden) $('tp-o-name').focus(); });
  $('tp-one').addEventListener('submit', function (e) {
    e.preventDefault();
    var em = $('tp-o-email').value.trim(), ph = $('tp-o-phone').value.trim(), ln = $('tp-o-link').value.trim();
    if (em && !EMAIL_RE.test(em)) { $('tp-add-msg').textContent = 'L’e-mail ne semble pas valide.'; return; }
    if (ph && !normPhone(ph)) { $('tp-add-msg').textContent = 'Le téléphone ne semble pas valide.'; return; }
    if (addPeople([{ name: $('tp-o-name').value.trim(), phone: normPhone(ph), email: em.toLowerCase(), link: ln, note: '' }], 'one')) { this.reset(); $('tp-o-name').focus(); }
  });

  // ---------- הרשימה ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function renderList() {
    var f = $('tp-find').value.trim().toLowerCase(), on = st.list.filter(function (p) { return !p.off; }).length;
    $('tp-count').innerHTML = '<b>' + st.list.length + '</b> dans la liste' + (on !== st.list.length ? ' · ' + (st.list.length - on) + ' désinscrits' : '') + ' · ' + st.list.filter(function (p) { return p.phone && !p.off; }).length + ' avec téléphone · ' + st.list.filter(function (p) { return p.email && !p.off; }).length + ' avec e-mail';
    $('tp-demo').hidden = !st.demo;
    var html = '';
    st.list.forEach(function (p, i) {
      if (f && (p.name + ' ' + p.phone + ' ' + showPhone(p.phone) + ' ' + p.email + ' ' + p.note).toLowerCase().indexOf(f) < 0) return;
      html += '<li class="' + (p.off ? 'is-off' : '') + '"><div class="tp-who"><b>' + esc(p.name || 'Sans nom') + '</b>' +
        '<span dir="ltr">' + esc(showPhone(p.phone)) + (p.phone && p.email ? ' · ' : '') + esc(p.email) + '</span>' +
        (p.link ? '<span class="tp-lnk" dir="ltr">' + esc(p.link) + '</span>' : '') + (p.note ? '<span>' + esc(p.note) + '</span>' : '') + '</div>' +
        '<div class="tp-st">' + (p.wa > 0 ? '<span class="tp-badge">✓ WhatsApp</span>' : '') + (p.em > 0 ? '<span class="tp-badge">✓ E-mail</span>' : '') +
        (!p.phone ? '<button type="button" class="tp-off" data-addph="' + i + '">+ téléphone</button>' : '') + (!p.email ? '<button type="button" class="tp-off" data-addem="' + i + '">+ e-mail</button>' : '') +
        '<button type="button" class="tp-off" data-off="' + i + '" aria-pressed="' + (p.off ? 'true' : 'false') + '">Désinscrire</button>' +
        '<button type="button" class="tp-del" data-del="' + i + '" aria-label="Supprimer ' + esc(p.name || 'la ligne') + '">✖</button></div></li>';
    });
    $('tp-list').innerHTML = html || '<li class="tp-empty">' + (st.list.length ? 'Aucun résultat.' : 'La liste est vide. Collez-la ci-dessus.') + '</li>';
  }
  $('tp-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { st.list.splice(+b.getAttribute('data-del'), 1); }
    else if (b.hasAttribute('data-off')) { var p = st.list[+b.getAttribute('data-off')]; p.off = !p.off; }
    else if (b.hasAttribute('data-addph')) {
      var q = st.list[+b.getAttribute('data-addph')], v = prompt('Téléphone de ' + (q.name || 'ce client') + ':', ''); if (v == null) return;
      if (!normPhone(v)) { alert('Le téléphone ne semble pas valide.'); return; } q.phone = normPhone(v);
    } else if (b.hasAttribute('data-addem')) {
      var q2 = st.list[+b.getAttribute('data-addem')], v2 = prompt('E-mail de ' + (q2.name || 'ce client') + ':', ''); if (v2 == null) return;
      v2 = v2.trim().toLowerCase(); if (!EMAIL_RE.test(v2)) { alert('L’e-mail ne semble pas valide.'); return; } q2.email = v2;
    }
    persist(); renderAll();
  });
  $('tp-find').addEventListener('input', renderList);
  $('tp-clear').addEventListener('click', function () {
    if (!st.list.length) return;
    if (!confirm('Supprimer les ' + st.list.length + ' personnes de la liste ? Vous pouvez d’abord l’enregistrer en CSV.')) return;
    st.list = []; st.demo = false; st.bccDone = {}; persist(); renderAll();
  });
  $('tp-export').addEventListener('click', function () {
    var rows = [['Nom', 'téléphone', 'e-mail', 'lien', 'note', 'désinscription']];
    st.list.forEach(function (p) { rows.push([p.name, showPhone(p.phone), p.email, p.link, p.note, p.off ? 'oui' : '']); });
    var csv = '﻿' + rows.map(function (r) { return r.map(function (x) { x = String(x || ''); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'liste-diffusion.csv';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); used('export');
  });

  // ---------- ההודעה ----------
  function fill(t, p, generic) {
    var biz = st.biz.trim();
    var v = { 'nom': generic ? '' : (p.name || ''), 'prénom': generic ? '' : firstName(p.name), 'lien': generic ? '' : (p.link || ''), 'note': generic ? '' : (p.note || ''),
      'entreprise': biz, 'téléphone': generic ? '' : showPhone(p.phone), 'e-mail': generic ? '' : (p.email || '') };
    var s = String(t || '').replace(/\{(prénom|nom|lien|note|entreprise|téléphone|e-mail)\}/g, function (m, k) { return v[k]; });
    return s.replace(/[ \t]+([,.!?])/g, '$1').replace(/^(Bonjour|Salut|שלום|היי|הי)\s*,?\s*(👋)?\s*$/gm, function (m, a, w) { return a + (w ? ' ' + w : ','); })
      .replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  function msgBody(p, generic, forEmail) {
    var b = fill(st.body, p, generic);
    if (forEmail) b = b.replace(/\*([^*\n]+)\*/g, '$1');
    if (st.ad) { b = (forEmail ? '' : 'Publicité\n') + b + '\n\n' + (st.rm || RM_DEF).trim(); }
    return b;
  }
  function msgSubj(p, generic) { var s = fill(st.subj, p, generic) || st.biz || 'Message'; if (st.ad && !/^Publicité/.test(s)) s = 'Publicité : ' + s; return s; }
  function renderTpls() {
    $('tp-tpls').innerHTML = TPLS.map(function (t) { return '<button type="button" data-t="' + t.id + '" aria-pressed="' + (st.tpl === t.id) + '">' + t.name + '</button>'; }).join('');
  }
  $('tp-tpls').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]'); if (!b) return;
    var t = TPLS.filter(function (x) { return x.id === b.getAttribute('data-t'); })[0];
    var custom = st.body && TPLS.every(function (x) { return x.body !== st.body; });
    if (custom && !confirm('Remplacer votre message par le modèle « ' + t.name + '"?')) return;
    st.tpl = t.id; st.subj = t.subj; st.body = t.body; st.ad = t.ad; persist(); syncForm(); renderAll(); used('template');
  });
  function syncForm() { $('tp-biz').value = st.biz; $('tp-subj').value = st.subj; $('tp-body').value = st.body; $('tp-ad').checked = !!st.ad; $('tp-rm').value = st.rm || RM_DEF; $('tp-rm-wrap').hidden = !st.ad; $('tp-me').value = st.me || ''; $('tp-grp').value = String(st.grp || 100); $('tp-from').value = st.from || st.biz; }
  [['tp-biz', 'biz'], ['tp-subj', 'subj'], ['tp-body', 'body'], ['tp-rm', 'rm'], ['tp-me', 'me'], ['tp-from', 'from']].forEach(function (x) {
    $(x[0]).addEventListener('input', function () { st[x[1]] = this.value; if (x[1] === 'body') st.tpl = (TPLS.filter(function (t) { return t.body === st.body; })[0] || {}).id || ''; persist(); renderMsg(); if (x[1] !== 'from') renderSend(); if (x[1] === 'body') renderTpls(); });
  });
  $('tp-ad').addEventListener('change', function () { st.ad = this.checked; $('tp-rm-wrap').hidden = !st.ad; persist(); renderMsg(); renderSend(); });
  $('tp-grp').addEventListener('change', function () { st.grp = +this.value || 100; st.bccDone = {}; persist(); renderSend(); });
  $('tp-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-v]'); if (!b) return;
    var ta = $('tp-body'), v = b.getAttribute('data-v'), s = ta.selectionStart == null ? ta.value.length : ta.selectionStart, en = ta.selectionEnd == null ? s : ta.selectionEnd;
    ta.value = ta.value.slice(0, s) + v + ta.value.slice(en); ta.focus(); ta.selectionStart = ta.selectionEnd = s + v.length;
    ta.dispatchEvent(new Event('input'));
  });
  function active() { return st.list.filter(function (p) { return !p.off; }); }
  function renderMsg() {
    var L = active(); if (st.pv >= L.length) st.pv = 0;
    var p = L[st.pv] || { name: 'Moché Cohen', phone: '', email: '', link: 'https://…', note: '' };
    $('tp-pv-who').textContent = L.length ? (p.name || 'Sans nom') + ' (' + (st.pv + 1) + ' sur ' + L.length + ')' : 'Exemple';
    $('tp-pv-subj').innerHTML = '<span>Objet de l’e-mail :</span> ' + esc(msgSubj(p));
    $('tp-pv-body').innerHTML = esc(msgBody(p)).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    var w = [];
    if (/\{lien\}/.test(st.body + st.subj) && L.some(function (x) { return !x.link; })) w.push(L.filter(function (x) { return !x.link; }).length + ' personnes sans lien : pour elles, {lien} restera vide.');
    if (/\{note\}/.test(st.body + st.subj) && L.some(function (x) { return !x.note; })) w.push(L.filter(function (x) { return !x.note; }).length + ' personnes sans note : pour elles, {note} restera vide.');
    if (/\{entreprise\}/.test(st.body + st.subj) && !st.biz.trim()) w.push('Écrivez ci-dessus le nom de l’entreprise pour que la signature ne soit pas vide.');
    if (/\{[^}]{1,12}\}/.test(st.body.replace(/\{(prénom|nom|lien|note|entreprise|téléphone|e-mail)\}/g, ''))) w.push('Le message contient une variable inconnue de l’outil (entre accolades). Les variables : {nom}, {prénom}, {lien}, {note}, {entreprise}, {téléphone}, {e-mail}.');
    $('tp-pv-warn').hidden = !w.length; $('tp-pv-warn').textContent = w.join(' ');
  }
  $('tp-pv-prev').addEventListener('click', function () { var n = active().length; if (n) { st.pv = (st.pv - 1 + n) % n; renderMsg(); } });
  $('tp-pv-next').addEventListener('click', function () { var n = active().length; if (n) { st.pv = (st.pv + 1) % n; renderMsg(); } });

  // ---------- פתיחה בלי מקצר הקישורים ----------
  function openRaw(url, sameTab) {
    if (!sameTab) { var w = null; try { w = window.open('', '_blank'); } catch (e) {} if (w) { try { w.opener = null; w.location.href = url; return; } catch (e) {} } }
    location.href = url;
  }
  function copyRaw(text, el, okText) {
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove();
    if (el) el.textContent = ok ? (okText || 'Copié ✓') : 'Impossible de copier. Sélectionnez et copiez à la main.';
    return ok;
  }
  var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  function waUrl(p) { return 'https://wa.me/' + p.phone + '?text=' + encodeURIComponent(msgBody(p)); }
  function gmailUrl(o) {
    var q = 'view=cm&fs=1&tf=1' + (o.to ? '&to=' + encodeURIComponent(o.to) : '') + (o.bcc ? '&bcc=' + encodeURIComponent(o.bcc) : '') + '&su=' + encodeURIComponent(o.su) + '&body=' + encodeURIComponent(o.body);
    return 'https://mail.google.com/mail/?' + q;
  }
  function mailto(o) { return 'mailto:' + encodeURIComponent(o.to || '').replace(/%40/g, '@').replace(/%2C/g, ',') + '?' + (o.bcc ? 'bcc=' + encodeURIComponent(o.bcc).replace(/%40/g, '@').replace(/%2C/g, ',') + '&' : '') + 'subject=' + encodeURIComponent(o.su) + '&body=' + encodeURIComponent(o.body); }

  // ---------- שליחה ----------
  function setMode(m) {
    st.mode = m; persist();
    [].forEach.call(document.querySelectorAll('#tp-modes button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === m)); });
    [].forEach.call(document.querySelectorAll('.tp-mode'), function (d) { d.hidden = d.getAttribute('data-mode') !== m; });
    if (m === 'acc') accShow();
  }
  $('tp-modes').addEventListener('click', function (e) { var b = e.target.closest('button[data-m]'); if (b) setMode(b.getAttribute('data-m')); });

  function queue(kind) { return st.list.filter(function (p) { return !p.off && (kind === 'wa' ? p.phone : p.email); }); }
  function nextCard(kind) {
    var Q = queue(kind), done = Q.filter(function (p) { return p[kind] > 0; }).length, skip = Q.filter(function (p) { return p[kind] < 0; }).length, nx = Q.filter(function (p) { return !p[kind]; })[0];
    $('tp-' + kind + '-prog').innerHTML = Q.length ? 'Envoyés : <b>' + done + '</b> sur <b>' + Q.length + '</b>' + (skip ? ' · passés : ' + skip : '') + (Q.length - done - skip ? ' · restants : ' + (Q.length - done - skip) : ' · <b>Vous avez tout terminé ✓</b>') : (kind === 'wa' ? 'Personne dans la liste n’a de téléphone.' : 'Personne dans la liste n’a d’e-mail.');
    var bar = Q.length ? '<div class="tp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + Q.length + '" aria-valuenow="' + done + '" aria-label="Progression"><i style="width:' + Math.round(done * 100 / Q.length) + '%"></i></div>' : '';
    if (!nx) { $('tp-' + kind + '-next').innerHTML = bar + (Q.length ? '<p class="tp-ok">Tous les messages ont été ouverts. Bravo ! 🎉</p>' : ''); return; }
    var btns = kind === 'wa'
      ? '<button class="btn btn-gold tp-go" type="button" data-go="wa" data-id="' + nx.id + '">Ouvrir la discussion avec ' + esc(firstName(nx.name) || showPhone(nx.phone)) + ' →</button>'
      : '<button class="btn btn-gold tp-go" type="button" data-go="gm" data-id="' + nx.id + '">Gmail →</button><button class="btn btn-line" type="button" data-go="mt" data-id="' + nx.id + '">Application e-mail</button>';
    $('tp-' + kind + '-next').innerHTML = bar + '<div class="tp-card"><p class="tp-nx">Suivant : <b>' + esc(nx.name || 'Sans nom') + '</b> <span dir="ltr">' + esc(kind === 'wa' ? showPhone(nx.phone) : nx.email) + '</span></p>' +
      '<div class="tp-row">' + btns + '<button class="btn btn-line btn-sm" type="button" data-skip="' + kind + '" data-id="' + nx.id + '">Passer</button></div></div>';
  }
  function allList(kind) {
    $('tp-' + kind + '-all').innerHTML = queue(kind).map(function (p) {
      return '<li class="' + (p[kind] > 0 ? 'is-done' : '') + '"><span><b>' + esc(p.name || 'Sans nom') + '</b> <span dir="ltr">' + esc(kind === 'wa' ? showPhone(p.phone) : p.email) + '</span></span>' +
        (kind === 'wa' ? '<button class="btn btn-line btn-sm" type="button" data-go="wa" data-id="' + p.id + '">' + (p.wa > 0 ? '✓ Encore' : 'WhatsApp') + '</button>'
          : '<button class="btn btn-line btn-sm" type="button" data-go="gm" data-id="' + p.id + '">' + (p.em > 0 ? '✓ ' : '') + 'Gmail</button><button class="btn btn-line btn-sm" type="button" data-go="mt" data-id="' + p.id + '">Application</button>') + '</li>';
    }).join('') || '<li>Personne pour l’instant.</li>';
  }
  function byId(id) { return st.list.filter(function (p) { return p.id === id; })[0]; }
  document.querySelector('.tp').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-go],button[data-skip],button[data-reset]'); if (!b) return;
    if (b.hasAttribute('data-reset')) {
      var k = b.getAttribute('data-reset');
      if (!confirm('Effacer les marques « envoyé » : ' + (k === 'wa' ? 'WhatsApp' : 'e-mail') + ' et recommencer un tour ?')) return;
      st.list.forEach(function (p) { p[k] = 0; }); persist(); renderAll(); return;
    }
    var p = byId(b.getAttribute('data-id')); if (!p) return;
    if (b.hasAttribute('data-skip')) { p[b.getAttribute('data-skip')] = -1; persist(); renderAll(); return; }
    var go = b.getAttribute('data-go');
    if (go === 'wa') { p.wa = Date.now(); persist(); used('wa'); openRaw(waUrl(p), mobile); }
    else {
      var o = { to: p.email, su: msgSubj(p), body: msgBody(p, false, true) };
      p.em = Date.now(); persist(); used(go === 'gm' ? 'gmail' : 'mailto');
      if (go === 'gm') openRaw(gmailUrl(o)); else openRaw(mailto(o), true);
    }
    setTimeout(renderAll, 50);
  });

  function renderBcc() {
    var Q = queue('em'), n = +st.grp || 100, groups = [];
    for (var i = 0; i < Q.length; i += n) groups.push(Q.slice(i, i + n));
    var generic = /\{(nom|prénom|lien|note|téléphone|e-mail)\}/.test(st.body + st.subj);
    $('tp-groups').innerHTML = (generic ? '<p class="tp-warn">Le message contient des variables personnelles. Dans un e-mail pour tous, elles restent vides, et « Bonjour {prénom} » devient « Bonjour, ».</p>' : '') +
      (groups.length ? groups.map(function (g, gi) {
        var done = st.bccDone[gi];
        return '<div class="tp-grp' + (done ? ' is-done' : '') + '"><p><b>Groupe ' + (gi + 1) + '</b> · ' + g.length + ' destinataires' + (done ? ' · ✓ ouvert' : '') + '</p><div class="tp-row">' +
          '<button class="btn ' + (done ? 'btn-line' : 'btn-gold') + ' btn-sm" type="button" data-bcc="gm" data-g="' + gi + '">Gmail</button>' +
          '<button class="btn btn-line btn-sm" type="button" data-bcc="mt" data-g="' + gi + '">Application e-mail</button>' +
          '<button class="btn btn-line btn-sm" type="button" data-bcc="cp" data-g="' + gi + '">Copier les adresses</button><span class="tp-msg" id="tp-bcc-m' + gi + '"></span></div></div>';
      }).join('') : '<p class="es-hint">Personne dans la liste n’a d’e-mail.</p>');
    $('tp-groups').__g = groups;
  }
  $('tp-groups').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-bcc]'); if (!b) return;
    var gi = +b.getAttribute('data-g'), g = $('tp-groups').__g[gi]; if (!g) return;
    var bcc = g.map(function (p) { return p.email; }).join(','), k = b.getAttribute('data-bcc');
    if (k === 'cp') { copyRaw(g.map(function (p) { return p.email; }).join(', '), $('tp-bcc-m' + gi), 'Adresses copiées ✓ Collez-les dans le champ « Cci ».'); used('bcc_copy'); return; }
    var me = (st.me || '').trim();
    if (me && !EMAIL_RE.test(me)) { alert('Votre e-mail (champ « À ») ne semble pas valide.'); return; }
    var o = { to: me, bcc: bcc, su: msgSubj({}, true), body: msgBody({}, true, true) };
    st.bccDone[gi] = Date.now(); persist(); used(k === 'gm' ? 'bcc_gmail' : 'bcc_mailto');
    if (k === 'gm') openRaw(gmailUrl(o)); else openRaw(mailto(o), true);
    setTimeout(renderBcc, 50);
  });

  // ---------- שותפים במיזם: שליחה מהחשבון של העסק ----------
  var conn = load(CKEY, null);
  function getP() { try { return localStorage.getItem('kelim-partner') || ''; } catch (e) { return ''; } }
  function goodP(v) { return /^\d{3}-?\d{5}$/.test(String(v || '').replace(/\s/g, '')); }
  function okUrl(u) { return /^https:\/\/script\.google(usercontent)?\.com\/[\w\/.\-]+\/exec$/.test(u) || /^http:\/\/127\.0\.0\.1:\d+\/[\w\/.\-]*exec$/.test(u); }
  function call(u, body) { return fetch(u, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' }).then(function (r) { return r.json(); }); }
  function errText(e) { return ({ key: 'La clé ne correspond pas. Déconnectez puis reconnectez.', already: 'Ce code est déjà connecté à un autre navigateur. Pour le connecter ici aussi, exécutez dans l’éditeur la fonction resetKey puis reconnectez.', quota: 'Le quota quotidien de Google de ce compte est épuisé. Reprenez demain au même endroit.', bad: 'La demande n’a pas été lue.' })[e] || 'Une erreur s’est produite (' + (e || 'erreur') + ').'; }
  function accShow() {
    var p = getP(), isP = goodP(p);
    $('tp-acc-out').hidden = isP; $('tp-acc-in').hidden = !isP;
    if (!isP) { if (p) $('tp-pc').value = p; return; }
    $('tp-acc-setup').hidden = !!conn; $('tp-acc-ready').hidden = !conn;
    if (conn) { accProg(); call(conn.u, { a: 'ping', key: conn.key }).then(function (r) { $('tp-quota').textContent = r.ok ? 'Vous pouvez encore envoyer aujourd’hui ' + r.quota + ' e-mails depuis le compte.' : errText(r.err); if (r.ok) conn.quota = r.quota; accProg(); }).catch(function () { $('tp-quota').textContent = 'Pas de réponse du compte pour le moment.'; }); }
  }
  function accProg() {
    var Q = queue('em'), left = Q.filter(function (p) { return !(p.em > 0); }).length;
    $('tp-acc-prog').innerHTML = Q.length ? 'Prêts à l’envoi : <b>' + left + '</b> sur' + Q.length + ' avec e-mail' + (conn && conn.quota != null && left > conn.quota ? ' · envoyés aujourd’hui :' + conn.quota + ', le reste demain' : '') : 'Personne dans la liste n’a d’e-mail.';
    $('tp-acc-send').disabled = !left || busy;
  }
  $('tp-pcode').addEventListener('submit', function (e) {
    e.preventDefault(); var v = $('tp-pc').value.trim();
    if (!goodP(v)) { $('tp-pc-msg').textContent = 'Le code compte huit chiffres, comme 123-45678. Pas de code ? Choisissez un niveau ci-dessous et je vous l’enverrai.'; return; }
    try { localStorage.setItem('kelim-partner', v); localStorage.setItem('chaye-code', v); } catch (x) {}
    $('tp-pc-msg').textContent = ''; used('partner_code'); accShow();
  });
  $('tp-copy-code').addEventListener('click', function () {
    var el = $('tp-code-msg'); el.textContent = 'Chargement…';
    fetch('/assets/esek-tfutsa-script.txt').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { $('tp-code').value = t; $('tp-code').hidden = false; copyRaw(t, el, 'Code copié ✓'); used('code'); })
      .catch(function () { el.textContent = 'Chargement impossible. Réessayez.'; });
  });
  $('tp-conn').addEventListener('submit', function (e) {
    e.preventDefault();
    var u = $('tp-url').value.trim().replace(/\?.*$/, '');
    if (!okUrl(u)) { $('tp-conn-msg').textContent = 'L’adresse doit commencer par https://script.google.com/ et se terminer par /exec'; return; }
    $('tp-conn-msg').textContent = 'Vérification de la connexion…';
    call(u, { a: 'init' }).then(function (r) {
      if (!r.ok) { $('tp-conn-msg').textContent = errText(r.err); return; }
      conn = { u: u, key: r.key, quota: r.quota }; save(CKEY, conn); used('connect');
      $('tp-conn-msg').textContent = ''; accShow();
    }).catch(function () { $('tp-conn-msg').textContent = 'Aucune réponse de l’adresse. Vérifiez qu’au déploiement vous avez choisi « Tout le monde » et copié l’adresse de l’application Web.'; });
  });
  $('tp-acc-off').addEventListener('click', function () { if (!confirm('Déconnecter ce navigateur du compte ? Le code reste sur votre compte Google.')) return; conn = null; save(CKEY, null); accShow(); });
  var busy = false;
  $('tp-acc-send').addEventListener('click', function () {
    if (busy || !conn) return;
    var todo = queue('em').filter(function (p) { return !(p.em > 0); });
    if (!todo.length) return;
    var p0 = todo[0];
    if (!confirm('Envoyer maintenant' + todo.length + ' e-mails personnels depuis le compte de l’entreprise ?\n\nPar exemple à ' + (p0.name || p0.email) + ':\n' + msgSubj(p0) + '\n\n' + msgBody(p0, false, true).slice(0, 300))) return;
    busy = true; $('tp-acc-send').disabled = true; used('acc_send');
    var sent = 0, failed = 0, i = 0, B = 10, from = (st.from || st.biz || '').trim();
    function step() {
      var batch = todo.slice(i, i + B); if (!batch.length) return finish('');
      $('tp-acc-msg').textContent = 'Envoi… ' + sent + ' sur ' + todo.length;
      call(conn.u, { a: 'send', key: conn.key, name: from, items: batch.map(function (p) { return { id: p.id, to: p.email, subject: msgSubj(p), body: msgBody(p, false, true) }; }) }).then(function (r) {
        if (!r.ok && r.err !== 'quota') return finish(errText(r.err));
        (r.sent || []).forEach(function (id) { var p = byId(id); if (p) { p.em = Date.now(); sent++; } });
        failed += (r.failed || []).length; conn.quota = r.quota; save(CKEY, conn); persist();
        if (r.err === 'quota' || r.quota === 0) return finish(errText('quota'));
        i += B; step();
      }).catch(function () { finish('La connexion a été interrompue. Appuyez de nouveau : l’envoi reprend à partir de ceux qui n’ont pas encore reçu.'); });
    }
    function finish(note) {
      busy = false; persist(); renderAll();
      if (conn && conn.quota != null) $('tp-quota').textContent = 'Vous pouvez encore envoyer aujourd’hui ' + conn.quota + ' e-mails depuis le compte.';
      $('tp-acc-msg').textContent = 'Envoyés : ' + sent + ' e-mails ✓' + (failed ? ' · ' + failed + ' non envoyés (adresse non valide)' : '') + (note ? ' · ' + note : '');
    }
    step();
  });

  function renderSend() { nextCard('wa'); nextCard('em'); allList('wa'); allList('em'); renderBcc(); if (st.mode === 'acc') accProg(); }
  function renderAll() { renderList(); renderMsg(); renderSend(); }

  renderTpls(); syncForm(); renderAll(); setMode(st.mode || 'wa');
  if (first) persist();
})();
