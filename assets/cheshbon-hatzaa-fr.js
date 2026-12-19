// הצעת מחיר ללקוח של רואה חשבון (/kelim/cheshbon/hatzaa/ + הבונה בחדר של רואה החשבון).
// ההצעה מגיעה ללקוח בקישור: עם קוד המשרד בגוגל (גרסה 5) היא נשמרת בגיליון של המשרד, והאישור נרשם שם ונשלח במייל.
// בלי חיבור – כל ההצעה בתוך הקישור עצמו (אחרי #, לא נשלח לשום שרת), והאישור נשלח בווטסאפ למשרד.
(function () {
  'use strict';
  var CH = window.CH; if (!CH) return;
  var $ = CH.$, esc = CH.esc;
  var HZ = window.HZ = {};
  var VAT = 0.18;
  var U = { m: 'par mois', y: 'par an', '1': 'ponctuel', h: 'par heure' };
  var COLORS = ['#c9a24d', '#5fbfa6', '#7aa7e0', '#e08a72', '#b48ad6', '#e0c35a'];

  HZ.nis = function (n) { return Math.round(n).toLocaleString('fr-FR') + ' ₪'; };
  function lines(s) { return String(s || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function dPlus(iso, days) { var d = CH.date(iso) || new Date(); d.setDate(d.getDate() + (+days || 0)); return d; }
  function phoneWa(p) { p = String(p || '').replace(/\D/g, ''); if (/^0\d{8,9}$/.test(p)) p = '972' + p.slice(1); return /^\d{10,15}$/.test(p) ? p : ''; }
  function initials(o) { var w = String(o || '').replace(/["'״׳]/g, '').split(/[\s·\-–,]+/).filter(Boolean); return (w[0] ? w[0][0] : '') + (w[1] ? '·' + w[1][0] : ''); }

  // ---- סכומים ----
  HZ.totals = function (q) {
    var m = 0, y = 0, one = 0, h = 0;
    (q.it || []).forEach(function (i) { var p = +i.p || 0; if (i.u === 'm') m += p; else if (i.u === 'y') y += p; else if (i.u === '1') one += p; else if (i.u === 'h' && p) h++; });
    return { m: m, year: m * 12 + y, y: y, one: one, h: h };
  };
  HZ.summary = function (q) {
    var t = HZ.totals(q), s = [];
    if (t.m) s.push(HZ.nis(t.m) + ' par mois (' + HZ.nis(t.year) + ' par an)');
    else if (t.year) s.push(HZ.nis(t.year) + ' par an');
    if (t.one) s.push((s.length ? 'et ' : '') + HZ.nis(t.one) + ' en une fois');
    return s.join(', ') + (s.length && q.vat === 'plus' ? ' + TVA' : '');
  };

  // ---- ההצעה עצמה: אותו עיצוב בתצוגה המקדימה, בדף הלקוח וב-PDF ----
  HZ.render = function (q, brand) {
    brand = brand || {};
    var color = COLORS.indexOf(brand.color || q.c) >= 0 ? (brand.color || q.c) : COLORS[0];
    var t = HZ.totals(q), office = q.o || 'Le cabinet';
    var logo = brand.logo ? '<img class="hz-logo" src="' + esc(brand.logo) + '" alt="' + esc(office) + '">' : '<span class="hz-mono" aria-hidden="true">' + esc(initials(office)) + '</span>';
    var contact = [q.ph ? '<span dir="ltr">' + esc(q.ph) + '</span>' : '', q.em ? '<span dir="ltr">' + esc(q.em) + '</span>' : ''].filter(Boolean).join(' · ');
    var dt = CH.date(q.dt) || new Date();
    var s = '<article class="hz-doc" style="--hz:' + color + '">';
    s += '<header class="hz-top"><div class="hz-brand">' + logo + '<div class="hz-o">' + (brand.logo ? '' : '<b>' + esc(office) + '</b>') + (contact ? '<span>' + contact + '</span>' : '') + '</div></div>' +
      '<div class="hz-meta"><h2>Devis</h2>' + (q.no ? '<span>N° ' + esc(q.no) + '</span>' : '') + '<span>' + CH.heDate(dt) + (q.vd ? ' · valable jusqu’au ' + CH.heDate(dPlus(q.dt, q.vd)) : '') + '</span></div></header>';
    if (q.cl) s += '<p class="hz-to">À l’attention de : <b>' + esc(q.cl) + '</b></p>';
    if (q.intro) s += '<p class="hz-intro">' + esc(q.intro).replace(/\n/g, '<br>') + '</p>';
    s += '<h3 class="hz-h">Ce que vous recevez</h3><ul class="hz-items">' + (q.it || []).map(function (i) {
      var p = +i.p || 0, price = p ? HZ.nis(p) + ' <small>' + (U[i.u] || '') + '</small>' : '<span class="hz-inc">Inclus</span>';
      var d = lines(i.d);
      return '<li><div class="hz-ih"><b>' + esc(i.n) + '</b><span class="hz-p">' + price + '</span></div>' + (d.length ? '<ul class="hz-d">' + d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('') + '</ul>';
    if (q.portal) {
      s += '<section class="hz-portal"><h3>Portail personnel de documents, inclus dans le suivi</h3><p class="hz-pl">Au lieu de chercher des reçus en fin d’année et d’envoyer des photos par WhatsApp, vous recevez du cabinet un lien personnel qui fonctionne depuis le téléphone :</p><ul>' +
        '<li><b>Photographiez et envoyez dès que le document arrive.</b> Reçu, formulaire 106, attestation annuelle ou facture entrent directement dans votre dossier au cabinet.</li>' +
        '<li><b>Rien ne se perd.</b> Chaque document est rangé dans un dossier classé par année et type, et vous voyez à tout moment ce qui a été envoyé et ce qui manque.</li>' +
        '<li><b>Tout est remis à temps.</b> Le cabinet suit votre dossier et envoie un rappel quand il manque quelque chose, afin que chaque déclaration soit déposée dans les délais.</li>' +
        '<li><b>Sans application ni mot de passe.</b> Sans passer au cabinet et sans courir après la paperasse.</li></ul></section>';
    }
    s += '<div class="hz-total">';
    if (t.m) s += '<div class="hz-big">' + HZ.nis(t.m) + ' <small>par mois</small></div><div class="hz-sub">Total ' + HZ.nis(t.year) + ' par an</div>';
    else if (t.year) s += '<div class="hz-big">' + HZ.nis(t.year) + ' <small>par an</small></div>';
    if (t.one) s += '<div class="hz-sub">' + (t.year ? 'En plus, ' : '') + 'Paiement unique : ' + HZ.nis(t.one) + '</div>';
    if (!t.m && !t.year && !t.one) s += '<div class="hz-sub">Prix selon les heures de travail, comme détaillé ci-dessus</div>';
    if (q.vat === 'inc') s += '<div class="hz-vat">Les prix incluent la TVA</div>';
    else if (q.vat === 'plus') s += '<div class="hz-vat">Les prix sont hors TVA (' + Math.round(VAT * 100) + '%)' + (t.m ? '. Par mois TTC : ' + HZ.nis(t.m * (1 + VAT)) : t.year ? '. Par an TTC : ' + HZ.nis(t.year * (1 + VAT)) : '') + '</div>';
    s += '</div>';
    var tr = lines(q.terms);
    if (tr.length) s += '<h3 class="hz-h">Conditions</h3><ul class="hz-terms">' + tr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    s += '<footer class="hz-sign"><div>Cordialement,<br><b>' + esc(q.sig || office) + '</b></div><div class="hz-ok-line" id="hz-ok-line"><span>Accord du client</span><i></i><span>Date</span><i></i></div></footer>';
    return s + '</article>';
  };

  // ---- קידוד ההצעה לקישור (UTF-8 → base64url) ----
  HZ.pack = function (q) {
    var b = new TextEncoder().encode(JSON.stringify(q)), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  HZ.unpack = function (s) {
    try {
      s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
      var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
      var q = JSON.parse(new TextDecoder().decode(b)); return q && q.it ? q : null;
    } catch (e) { return null; }
  };
  HZ.PAGE = 'https://hakelim.com/kelim/cheshbon/hatzaa/';

  // ---- דוגמה כללית (#demo) ----
  HZ.DEMO = {
    v: 1, no: '2026-001', dt: CH.iso(new Date()), vd: 30, o: 'Cabinet exemple · conseil fiscal', sig: 'Cabinet exemple · conseil fiscal', ph: '', em: '', c: '#c9a24d', cl: 'Israël Israëli', vat: 'inc', portal: 1,
    intro: 'Heureux de vous proposer un accompagnement professionnel et serein tout au long de l’année. Voici précisément ce qui est inclus et ce que cela coûte.',
    it: [
      { n: 'Suivi courant toute l’année', p: 150, u: 'm', d: 'Comptabilité courante\nDéclarations de TVA et acomptes d’impôt sur le revenu\nDéclarations au Bitouah Leoumi\nRéponse à toutes vos questions pendant l’année, par téléphone et WhatsApp' },
      { n: 'Déclaration annuelle de revenus', p: 0, u: 'y', d: 'Préparation et dépôt de la déclaration annuelle\nVérification de tous les crédits et déductions auxquels vous avez droit' }
    ],
    terms: 'Paiement en début de mois, par virement ou prélèvement permanent\nEngagement d’un an, résiliable avec un préavis de 30 jours\nNon inclus : représentation lors d’un contrôle ou d’une audience, déclarations d’années antérieures et paie des salariés. Sur rendez-vous préalable'
  };

  // =================== דף הלקוח ===================
  var page = $('hz-page');
  if (page) (function () {
    var h = window.__hzH || location.hash || '';
    try { if (h) sessionStorage.setItem('hz-h', h); else h = sessionStorage.getItem('hz-h') || ''; } catch (e) {}
    var p = new URLSearchParams(h.replace(/^#/, '')), T = window.TIK;
    var q = null, brand = {}, conn = null;
    var box = $('hz-view'), msg = $('hz-msg');

    function draw(approved, by) {
      box.innerHTML = HZ.render(q, brand); $('hz-act').hidden = false;
      var ph = phoneWa(q.ph);
      $('hz-ask').hidden = !ph;
      if (ph) $('hz-ask').href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent('Bonjour, j’ai une question sur le devis' + (q.no ? ' n° ' + q.no : '') + ':\n');
      if (approved) done(approved, by);
      if (p.get('p') === '1') setTimeout(function () { window.print(); }, 400);
    }
    function done(at, by) {
      $('hz-form').hidden = true;
      var d = CH.date(String(at).slice(0, 10)) || new Date();
      $('hz-done').hidden = false;
      $('hz-done').innerHTML = '✓ Devis accepté' + (by ? ' par <b>' + esc(by) + '</b>' : '') + ' le' + CH.heDate(d) + '. ' + (conn ? 'L’accord est enregistré au cabinet.' : '');
      var ol = $('hz-ok-line'); if (ol) ol.innerHTML = '<span>Accepté par ' + esc(by || '') + ', ' + CH.heDate(d) + '</span>';
    }

    if (p.get('d')) q = HZ.unpack(p.get('d'));
    else if (/^#?demo/.test(h)) q = JSON.parse(JSON.stringify(HZ.DEMO));
    if (q) { draw(); CH.used('cheshbon_hatzaa', 'view'); }
    else if (T && p.get('u') && p.get('q') && T.okUrl(p.get('u'))) {
      conn = { u: p.get('u'), q: p.get('q') };
      msg.textContent = 'Chargement du devis…';
      T.call(conn.u, { a: 'qGet', q: conn.q }).then(function (r) {
        if (!r.ok) { msg.textContent = r.err === 'quote' ? 'Devis introuvable. Demandez au cabinet un nouveau lien.' : T.err(r.err); return; }
        q = JSON.parse(r.data); brand = r.brand || {}; msg.textContent = ''; draw(r.approved, r.by); CH.used('cheshbon_hatzaa', 'view');
      }).catch(function () { msg.textContent = 'Pas de connexion au cabinet pour le moment. Réessayez dans une minute.'; });
    } else { msg.textContent = 'C’est ici que s’ouvre un devis reçu de votre expert-comptable. Le lien reçu est incomplet : rouvrez-le depuis le message.'; $('hz-empty').hidden = false; }

    $('hz-print').addEventListener('click', function () { CH.used('cheshbon_hatzaa', 'print'); window.print(); });
    $('hz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('hz-name').value.trim(), m = $('hz-fmsg');
      if (!name) { m.textContent = 'Écrivez votre nom complet, pour que le cabinet sache qui a accepté.'; $('hz-name').focus(); return; }
      var text = 'Bonjour, je suis ' + name + ' et j’accepte le devis' + (q.no ? ' n° ' + q.no : '') + (q.cl && q.cl !== name ? ' (' + q.cl + ')' : '') + ': ' + HZ.summary(q) + '.';
      if (conn) {
        m.textContent = 'Envoi de l’accord…';
        T.call(conn.u, { a: 'qOk', q: conn.q, name: name }).then(function (r) {
          if (!r.ok) { m.textContent = T.err(r.err); return; }
          m.textContent = ''; done(r.approved, r.by); CH.used('cheshbon_hatzaa', 'approve');
        }).catch(function () { m.textContent = 'L’accord n’a pas été envoyé. Réessayez dans une minute.'; });
        return;
      }
      if (/^#?demo/.test(h)) { done(new Date().toISOString(), name); m.textContent = 'Ceci est un exemple, rien n’a donc été envoyé.'; return; }
      var ph = phoneWa(q.ph); CH.used('cheshbon_hatzaa', 'approve_wa');
      done(new Date().toISOString(), name);
      if (ph) location.href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text);
      else { CH.copy(text, m); m.textContent = 'L’accord a été copié. Envoyez-le au cabinet par message.'; }
    });
  })();

  // =================== הבונה, בחדר של רואה החשבון ===================
  var bld = $('hz-build');
  if (!bld) return;
  var SKEY = 'hatzaa-set';
  var CAT = [
    { k: 'livui', n: 'Suivi courant d’un osek mourshé', u: 'm', d: 'Comptabilité courante\nDéclarations de TVA et acomptes d’impôt sur le revenu\nDéclarations au Bitouah Leoumi\nRéponse aux questions pendant l’année' },
    { k: 'patur', n: 'Suivi courant d’un osek patour', u: 'm', d: 'Acomptes d’impôt sur le revenu et Bitouah Leoumi\nDéclaration annuelle de chiffre d’affaires à la TVA\nRéponse aux questions pendant l’année' },
    { k: 'doch', n: 'Déclaration annuelle de revenus (indépendant)', u: 'y', d: 'Préparation et dépôt de la déclaration annuelle\nCompte de résultat\nVérification de tous les crédits et déductions' },
    { k: 'sachir', n: 'Déclaration annuelle ou remboursement d’impôt pour salarié', u: 'y', d: 'Vérification du droit à un remboursement d’impôt\nPréparation et dépôt de la déclaration\nSuivi jusqu’à réception du remboursement' },
    { k: 'hon', n: 'Déclaration de patrimoine', u: '1', d: 'Préparation et dépôt de la déclaration de patrimoine\nAccompagnement face à l’inspecteur des impôts' },
    { k: 'ptiha', n: 'Ouverture d’un dossier d’indépendant', u: '1', d: 'Inscription à la TVA, à l’impôt sur le revenu et au Bitouah Leoumi\nCourte formation à l’émission de factures' },
    { k: 'sachar', n: 'Fiches de paie des salariés', u: 'm', d: 'Établissement de la fiche de paie mensuelle\nDéclaration 102 au Bitouah Leoumi et à l’impôt sur le revenu\nFormulaire 106 en fin d’année' },
    { k: 'sgira', n: 'Clôture de dossier', u: '1', d: 'Clôture du dossier à la TVA, à l’impôt sur le revenu et au Bitouah Leoumi\nRapport de clôture' },
    { k: 'shaa', n: 'Conseil ou représentation auprès des autorités', u: 'h', d: 'Réunion, appel ou représentation auprès de l’inspecteur des impôts' }
  ];
  var DEF = { o: '', sig: '', ph: '', em: '', c: '', vat: 'inc', vd: 30, n: 0, intro: HZ.DEMO.intro, terms: HZ.DEMO.terms, portal: 1, cat: CAT.map(function (c) { return { k: c.k, n: c.n, u: c.u, d: c.d, p: '', on: 0 }; }) };
  var st = CH.load(SKEY, null) || JSON.parse(JSON.stringify(DEF));
  var room = CH.load('tik-cheder', null), ver = 0, brand = {}, last = { h: '', link: '' };
  if (!st.o && room && room.office) st.o = room.office;
  if (!st.sig) st.sig = st.o;

  function isPartner() { try { return /^\d{3}-?\d{5}$/.test((localStorage.getItem('kelim-partner') || '').replace(/\s/g, '')); } catch (e) { return false; } }
  function save() { CH.save(SKEY, st); }
  function no() { return new Date().getFullYear() + '-' + ('00' + ((st.n || 0) + 1)).slice(-3); }
  function quote() {
    return { v: 1, no: $('hz-no').value.trim() || no(), dt: CH.iso(new Date()), vd: +st.vd || 0, o: st.o, sig: st.sig, ph: st.ph, em: st.em, c: brand.color || st.c || '', cl: $('hz-cl').value.trim(), vat: st.vat, portal: st.portal ? 1 : 0, intro: st.intro, terms: st.terms,
      it: st.cat.filter(function (c) { return c.on && c.n; }).map(function (c) { return { n: c.n, p: +String(c.p).replace(/[^\d.]/g, '') || 0, u: c.u, d: c.d }; }) };
  }

  function rows() {
    $('hz-cat').innerHTML = st.cat.map(function (c, i) {
      return '<div class="hz-row' + (c.on ? ' is-on' : '') + '"><label class="hz-on"><input type="checkbox" data-i="' + i + '" data-f="on"' + (c.on ? ' checked' : '') + '><span class="sr">Inclure</span></label>' +
        '<input class="hz-n" type="text" maxlength="70" data-i="' + i + '" data-f="n" value="' + esc(c.n) + '" aria-label="Nom du service">' +
        '<input class="hz-pr" type="text" inputmode="decimal" dir="ltr" maxlength="8" data-i="' + i + '" data-f="p" value="' + esc(c.p) + '" placeholder="0 = inclus" aria-label="Prix en shekels">' +
        '<select data-i="' + i + '" data-f="u" aria-label="Par">' + Object.keys(U).map(function (k) { return '<option value="' + k + '"' + (c.u === k ? ' selected' : '') + '>' + U[k] + '</option>'; }).join('') + '</select>' +
        '<details class="hz-more"' + (c.on ? '' : '') + '><summary>Ce qui est inclus</summary><textarea data-i="' + i + '" data-f="d" rows="4" aria-label="Ce qui est inclus, une ligne par élément">' + esc(c.d) + '</textarea>' +
        '<button class="btn btn-line btn-sm" type="button" data-del="' + i + '">Supprimer le service</button></details></div>';
    }).join('');
  }
  function preview() { $('hz-prev').innerHTML = HZ.render(quote(), brand); $('hz-sum').textContent = HZ.summary(quote()) || 'Choisissez au moins un service'; }
  function fill() {
    ['o', 'sig', 'ph', 'em', 'intro', 'terms', 'vd'].forEach(function (k) { $('hz-' + k).value = st[k] == null ? '' : st[k]; });
    $('hz-vat').value = st.vat; $('hz-portal').checked = !!st.portal; $('hz-no').placeholder = no();
    rows(); preview();
  }

  bld.addEventListener('input', function (e) {
    var el = e.target, i = el.getAttribute('data-i');
    if (i != null) { var c = st.cat[+i], f = el.getAttribute('data-f'); c[f] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; if (f === 'on') el.closest('.hz-row').classList.toggle('is-on', !!c.on); }
    else if (el.id && /^hz-(o|sig|ph|em|intro|terms|vd)$/.test(el.id)) st[el.id.slice(3)] = el.value;
    else if (el.id === 'hz-vat') st.vat = el.value;
    else if (el.id === 'hz-portal') st.portal = el.checked ? 1 : 0;
    save(); preview();
  });
  bld.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { st.cat.splice(+b.getAttribute('data-del'), 1); save(); rows(); preview(); }
    else if (b.id === 'hz-addrow') { st.cat.push({ k: 'x' + Date.now(), n: '', u: 'm', d: '', p: '', on: 1 }); save(); rows(); var ins = $('hz-cat').querySelectorAll('.hz-n'); ins[ins.length - 1].focus(); }
    else if (b.id === 'hz-reset') { if (confirm('Rétablir la liste des services par défaut ? Les prix saisis seront effacés.')) { st.cat = JSON.parse(JSON.stringify(DEF.cat)); save(); rows(); preview(); } }
    else if (b.id === 'hz-wa') send('wa');
    else if (b.id === 'hz-copy') send('copy');
    else if (b.id === 'hz-pdf') send('pdf');
    else if (b.id === 'hz-list-r') list();
  });

  // יצירת הקישור: בגיליון של המשרד (גרסה 5) או כולו בתוך הקישור
  function link(q) {
    var h = JSON.stringify(q);
    if (last.h === h) return Promise.resolve(last.link);
    if (room && ver >= 5 && window.TIK) {
      return window.TIK.call(room.u, { a: 'mQuote', key: room.key, data: h, no: q.no, client: q.cl, month: HZ.totals(q).m, year: HZ.totals(q).year }).then(function (r) {
        if (!r.ok) throw new Error(r.err);
        last = { h: h, link: HZ.PAGE + '#u=' + encodeURIComponent(room.u) + '&q=' + r.q }; return last.link;
      });
    }
    last = { h: h, link: HZ.PAGE + '#d=' + HZ.pack(q) }; return Promise.resolve(last.link);
  }
  function copyRaw(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function send(how) {
    var q = quote(), m = $('hz-smsg');
    if (!q.it.length) { m.textContent = 'Choisissez au moins un service.'; return; }
    if (!q.cl) { m.textContent = 'Écrivez le nom du client.'; $('hz-cl').focus(); return; }
    m.textContent = 'Préparation du lien…';
    link(q).then(function (L) {
      if (!$('hz-no').value.trim()) { st.n = (st.n || 0) + 1; save(); $('hz-no').value = q.no; }
      CH.used('cheshbon_hatzaa', 'send_' + how);
      if (how === 'pdf') { m.textContent = ''; window.open(L.replace('#', '#p=1&'), '_blank', 'noopener'); return; }
      var text = 'Bonjour ' + q.cl + ',\nVoici le devis' + (q.no ? ' n° ' + q.no : '') + ' de' + (q.o || 'le cabinet') + ': ' + HZ.summary(q) + '.\n\nTous les détails, et accord d’un clic :\n' + L + '\n\n' + (q.sig || q.o || '');
      if (how === 'wa') { m.textContent = ''; location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }
      else { copyRaw(text); m.textContent = 'Message avec le lien copié ✓ Vous pouvez le coller dans un e-mail ou WhatsApp.'; }
      setTimeout(list, 1500);
    }).catch(function () { m.textContent = 'Impossible d’enregistrer le devis dans la feuille. Réessayez dans une minute.'; });
  }

  function list() {
    var box = $('hz-list');
    if (!room || ver < 5) { box.innerHTML = ''; return; }
    window.TIK.call(room.u, { a: 'mQuotes', key: room.key }).then(function (r) {
      if (!r.ok || !r.quotes.length) { box.innerHTML = ''; return; }
      box.innerHTML = '<h3>Vos devis envoyés</h3><div class="tbl-wrap"><table><thead><tr><th>Client</th><th>Numéro</th><th>Par mois</th><th>Par an</th><th>État</th></tr></thead><tbody>' + r.quotes.slice(0, 50).map(function (x) {
        var stt = x.approved ? '<b class="hz-yes">✓ Accepté' + (x.by ? ' (' + esc(x.by) + ')' : '') + '</b>' : x.seen ? 'Vu le ' + CH.heDate(new Date(x.seen)) : 'Envoyé';
        return '<tr><td>' + esc(x.client) + '</td><td>' + esc(x.no) + '</td><td class="n">' + (x.month ? HZ.nis(x.month) : '') + '</td><td class="n">' + (x.year ? HZ.nis(x.year) : '') + '</td><td>' + stt + '</td></tr>';
      }).join('') + '</tbody></table></div><button class="btn btn-line btn-sm" type="button" id="hz-list-r">Actualiser</button>';
    }).catch(function () {});
  }

  function gate() {
    var on = isPartner();
    $('hz-tool').hidden = !on; $('hz-teaser').hidden = on;
    if (!on) return;
    room = CH.load('tik-cheder', null);
    $('hz-mode').textContent = room ? 'Connecté à l’espace : quand vous préparez un lien, le devis est enregistré dans la feuille du cabinet, l’accord du client y est consigné et vous arrive par e-mail.' : 'Sans espace connecté, tout le devis se trouve dans le lien, et le client l’accepte par WhatsApp sur le téléphone du cabinet.';
    if (room && window.TIK) window.TIK.call(room.u, { a: 'mInfo', key: room.key }).then(function (r) {
      if (!r.ok) return;
      ver = r.ver || 1; brand = r.brand || {};
      if (!st.o && r.office) { st.o = st.sig = r.office; save(); fill(); } else preview();
      $('hz-mode').textContent = ver >= 5 ? 'Connecté à l’espace ✓ Chaque devis est enregistré dans la feuille « הצעות מחיר » (devis) du Drive du cabinet. Vous voyez ici quand le client l’a ouvert et accepté, et recevez un e-mail à l’acceptation.' : 'Pour que les accords soient enregistrés dans la feuille, mettez le code Google à jour en version 5 (instructions dans l’espace ci-dessus). En attendant, le client accepte par WhatsApp.';
      list();
    }).catch(function () {});
  }
  var pc = $('cd-pcode'); if (pc) pc.addEventListener('input', function () { setTimeout(gate, 50); });
  fill(); gate();
})();
