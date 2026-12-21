// חנוכייה משותפת בקישור: פותחים חנוכייה (לעילוי נשמה, לרפואה, של קהילה...), שולחים קישור,
// וכל מי שנכנס מדליק נר עם הקדשה. השרת: tools/chanuka-worker (Cloudflare, נמחק לבד אחרי 90 יום).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('chk-app')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8789' : 'https://kodesh-chanuka.gilad4049.workers.dev';
  var VER = 1;   // גרסת השרת: הבקשות מופיעות רק משרת v2 ומעלה
  // בקשות מתחת לחנוכייה: [עם שם, בלי שם]
  var KIND = {
    refua: ['Pour la guérison de', 'Pour une guérison complète'], zivug: ['Pour un bon mariage de', 'Pour un bon mariage'], parnasa: ['Pour une bonne subsistance de', 'Pour une bonne subsistance'],
    banim: ['Pour une descendance de', 'Pour une descendance'], shalom: ['Pour la paix du foyer de', 'Pour la paix du foyer'], yeshua: ['Pour la délivrance de', 'Pour la délivrance'],
    hatzlacha: ['Pour la réussite de', 'Pour la réussite'], other: ['Demande pour', 'Demande']
  };
  // שם ה' נכתב ה׳; מילים פוגעניות ופרטי קשר נחסמים (אותה רשימה כמו בשרת)
  function holyName(s) { return s.replace(/י[\s'"׳״-]*ה[\s'"׳״-]*ו[\s'"׳״-]*ה/g, 'ה׳').replace(/אלוהים/g, 'אלוקים'); }
  var BAD_SUB = ['שרמוט', 'זונה', 'כוסאמ', 'כוס אמ', 'כוסעמ', 'מניאק', 'קוקסינ', 'בןזונה', 'ימח שמ', 'מוות ל', 'שימות', 'שתמות', 'נאצי', 'fuck', 'shit', 'bitch', 'cunt', 'porn', 'dick', 'whore', 'slut', 'nigg', 'פורנו', 'סקס'];
  var BAD_WORD = /(^|[^א-ת])[והשלבכמ]?(זין|חרא|זבל|דפוק|מפגר|אידיוט|טמבל|כלב|חזיר|לעזאזל|תמות)([^א-ת]|$)/;
  function badWords(s) { var t = s.toLowerCase(); return BAD_SUB.some(function (w) { return t.indexOf(w) >= 0; }) || BAD_WORD.test(t); }
  function contactInfo(s) { return /\d[\d\s-]{6,}\d/.test(s) || /https?:|www\.|\.com|\.co\.il|@/i.test(s); }
  function reqTitle(k, who) { var a = KIND[k] || KIND.other; return who ? (/(^|\s)ל$/.test(a[0]) ? a[0] + who : a[0] + ' ' + who) : a[1]; }
  var PHR = { niftar: 'à la mémoire de', refua: 'pour la guérison de', hatzlacha: 'Pour la réussite de', zivug: 'Pour un bon mariage pour', zchut: 'Pour le mérite de' };
  var store = {
    get: function (k) { try { return localStorage.getItem('chk-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('chk-' + k, v); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() { var t = store.get('t'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('t', t); } return t; }
  function api(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Erreur'); return d; }); });
  }
  function ded(p, pt, who) {
    if (!who) return '';
    var ph = p === 'other' ? pt : PHR[p] || '';
    return ph ? (/(^|\s)ל$/.test(ph) ? ph + who : ph + ' ' + who) : who;
  }
  function title(m) {
    if (m.p === 'kehila') return m.n;
    return 'Hanoukia' + ded(m.p, m.pt, m.n + (m.par ? (m.bb === 'בת' ? ' fille de ' : ' fils de ') + m.par : ''));
  }
  function menorah(n) {
    var lit = Math.min(8, n), h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (i <= lit ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function purposeFields(pre) {
    return '<div class="field"><label for="' + pre + '-p">La dédicace</label><select id="' + pre + '-p">' +
      (pre === 'nw' ? '<option value="kehila">Hanoukia d’une communauté / famille / d’un groupe</option>' : '<option value="">Sans dédicace – juste allumer</option>') +
      '<option value="niftar">À la mémoire de</option><option value="refua">Pour la guérison de</option><option value="hatzlacha">Pour la réussite de</option><option value="zivug">Pour un bon mariage de</option><option value="zchut">Pour le mérite de</option><option value="other">Autre (à écrire)</option></select></div>' +
      '<div class="field" id="' + pre + '-pt-w" hidden><label for="' + pre + '-pt">Texte de la dédicace</label><input id="' + pre + '-pt" maxlength="30" placeholder="pour la paix des soldats et de"></div>' +
      '<div class="chk-row" id="' + pre + '-who"><div class="field"><label for="' + pre + '-n" id="' + pre + '-n-l">Nom</label><input id="' + pre + '-n" maxlength="50"></div>' +
      '<div class="field chk-bb" id="' + pre + '-bb-w"><label for="' + pre + '-bb">Fils / fille</label><select id="' + pre + '-bb"><option value="בן">fils de</option><option value="בת">fille de</option></select></div>' +
      '<div class="field" id="' + pre + '-par-w"><label for="' + pre + '-par">Nom de la mère / du père <span class="opt">(facultatif)</span></label><input id="' + pre + '-par" maxlength="40"></div></div>';
  }
  function wirePurpose(pre) {
    function upd() {
      var p = $(pre + '-p').value;
      $(pre + '-pt-w').hidden = p !== 'other';
      $(pre + '-who').hidden = pre !== 'nw' && !p;
      var kehila = p === 'kehila';
      $(pre + '-bb-w').hidden = kehila; $(pre + '-par-w').hidden = kehila;
      $(pre + '-n-l').textContent = kehila ? 'Nom de la hanoukia' : 'Le nom';
      $(pre + '-n').placeholder = kehila ? 'La hanoukia de la synagogue Ohel Moché' : '';
    }
    $(pre + '-p').onchange = upd; upd();
  }

  // ---------- פתיחת חנוכייה ----------
  function newForm() {
    var mine = []; try { mine = JSON.parse(store.get('mine') || '[]'); } catch (e) {}
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(3) + '<h2>Ouvrir une hanoukia partagée</h2><p class="cn-sm">Remplissez les informations, recevez un lien et envoyez-le à la famille et aux amis. Chaque visiteur allume une bougie.</p></div>' +
      '<form class="k-form chk-form" id="nw" novalidate>' + purposeFields('nw') +
      '<div class="field"><label for="nw-x">Un petit mot <span class="opt">(facultatif)</span></label><textarea id="nw-x" rows="2" maxlength="200" placeholder="Papa aimait Hanouka. Allumons ensemble à sa mémoire."></textarea></div>' +
      '<div class="field"><label for="nw-cr">Ouverte par <span class="opt">(facultatif)</span></label><input id="nw-cr" maxlength="40" placeholder="Famille Cohen"></div>' +
      '<button class="btn btn-gold" type="submit">Ouvrir la hanoukia</button><p class="chk-err" id="nw-err" role="alert"></p></form>' +
      '<p class="cn-note">Vous voulez juste allumer une bougie ? <a href="?h=kn7cgpdj">Allumez sur la hanoukia de Kodesh, ouverte à tous</a>.</p>' +
      (mine.length ? '<h3 class="chk-h3">Les hanoukiot ouvertes depuis ce téléphone</h3><ul class="chk-mine">' + mine.map(function (x) { return '<li><a href="?h=' + esc(x[0]) + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul>' : '');
    wirePurpose('nw');
    $('nw').onsubmit = function (e) {
      e.preventDefault();
      var m = { p: $('nw-p').value, pt: $('nw-pt').value, n: $('nw-n').value.trim(), bb: $('nw-bb').value, par: $('nw-par').value, x: $('nw-x').value, cr: $('nw-cr').value };
      if (!m.n) { $('nw-err').textContent = m.p === 'kehila' ? 'Donnez un nom à la hanoukia.' : 'Écrivez le nom.'; return; }
      $('nw-err').textContent = 'Ouverture…';
      api('/h', { m: m }).then(function (d) {
        store.set('a-' + d.id, d.a);
        mine.unshift([d.id, title(m)]); store.set('mine', JSON.stringify(mine.slice(0, 20)));
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'add' });
        location.href = '?h=' + d.id + '&new=1';
      }).catch(function (er) { $('nw-err').textContent = er.message; });
    };
  }

  // ---------- חנוכייה פתוחה ----------
  var H = null, ADMIN = null;
  function show(id) {
    // קישור ניהול (#a=...) – שומר את המפתח בטלפון הזה ומוחק אותו מהכתובת
    var ha = /#a=([a-z0-9]{14})$/.exec(location.hash);
    if (ha) { store.set('a-' + id, ha[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    ADMIN = store.get('a-' + id);
    $('chk-app').innerHTML = '<p class="cn-sm">Chargement de la hanoukia…</p>';
    api('/h/' + id).then(function (s) { H = s; draw(); }).catch(function (er) {
      $('chk-app').innerHTML = '<div class="cn-box"><p>' + esc(er.message) + '</p><a class="btn btn-gold" href="./">Ouvrir une nouvelle hanoukia</a></div>';
    });
  }
  function shareUrl() { return (LOCAL ? location.origin + location.pathname + '?h=' : API + '/j/') + H.id; }
  function draw() {
    var m = H.m, isNew = /[?&]new=1/.test(location.search);
    var f = m.bb === 'בת', TO = { niftar: f ? ' pour l’élévation de son âme' : ' pour l’élévation de son âme', refua: f ? ' pour sa guérison' : ' pour sa guérison', hatzlacha: f ? ' pour sa réussite' : ' pour sa réussite', zchut: f ? ' pour son mérite' : ' pour son mérite' };
    var wa = title(m) + ' 🕎\n' + (m.x ? m.x + '\n' : '') + 'Entrez et allumez une bougie' + (TO[m.p] || '') + ' – chaque bougie ajoute de la lumière :\n' + shareUrl();
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(H.n) +
      '<h2>' + esc(title(m)) + '</h2>' + (m.x ? '<p class="cn-sm">' + esc(m.x) + '</p>' : '') +
      '<p class="chk-cnt"><b>' + H.n + '</b> ' + (H.n === 1 ? 'bougie allumée' : 'bougies allumées') + '</p>' + (m.cr ? '<p class="cn-sm">Ouverte par :' + esc(m.cr) + '</p>' : '') + '</div>' +
      (isNew ? '<p class="cn-note">La hanoukia est ouverte ! Envoyez maintenant le lien à la famille et aux amis.' + (ADMIN ? ' La hanoukia ne peut être gérée que depuis ce téléphone.' : '') + '</p>' : '') +
      '<div class="actions"><a class="btn btn-gold" id="chk-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wa) + '"><svg class="ic"><use href="#wa"/></svg> Envoyer le lien</a>' +
      '<button class="btn btn-line" type="button" id="chk-copy">Copier le lien</button></div>' +
      '<form class="k-form chk-form" id="lt" novalidate><h3 class="chk-h3">Allumer une bougie</h3>' +
      '<div class="field"><label for="lt-w">Votre nom <span class="opt">(facultatif)</span></label><input id="lt-w" maxlength="40" value="' + esc(store.get('w') || '') + '"></div>' +
      purposeFields('lt') +
      '<div class="field"><label for="lt-x">Un court vœu <span class="opt">(facultatif)</span></label><input id="lt-x" maxlength="100" placeholder="Que la lumière soit grande"></div>' +
      '<button class="btn btn-gold" type="submit">🕯️ Allumer une bougie</button><p class="chk-err" id="lt-err" role="alert"></p></form>' +
      (VER >= 2 ? bakashot() : '') +
      '<h3 class="chk-h3">Les bougies allumées</h3><div class="chk-wall" id="chk-wall">' + wall() + '</div>' +
      (ADMIN ? '<details class="cn-d chk-adm"><summary>Gestion (sur ce téléphone uniquement)</summary><p class="cn-sm">Toucher « Masquer » à côté d’une bougie la retire de la liste. La hanoukia est supprimée automatiquement après 90 jours.</p><p class="cn-sm">Pour gérer aussi depuis un autre téléphone : <button type="button" class="chk-hide" id="chk-alink">Copier le lien de gestion</button> (ne le partagez pas !)</p><button class="btn btn-line btn-sm" type="button" id="chk-del">Supprimer la hanoukia maintenant</button></details>' : '') +
      '<p class="note"><a href="./">Ouvrir une nouvelle hanoukia</a></p>';
    wirePurpose('lt');
    $('chk-copy').onclick = function () {
      var b = this; (navigator.clipboard ? navigator.clipboard.writeText(shareUrl()) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; }).catch(function () { prompt('Le lien :', shareUrl()); });
    };
    $('chk-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'wa' }); };
    $('lt').onsubmit = function (e) {
      e.preventDefault();
      var p = $('lt-p').value, b = { t: tok(), w: $('lt-w').value, p: p, pt: $('lt-pt').value, n: p ? $('lt-n').value.trim() : '', bb: $('lt-bb').value, par: $('lt-par').value, x: $('lt-x').value };
      if (p && !b.n) { $('lt-err').textContent = 'Écrivez le nom pour la dédicace ou choisissez « Sans dédicace ».'; return; }
      store.set('w', b.w);
      $('lt-err').textContent = 'Allumage…';
      api('/h/' + H.id + '/light', b).then(function (d) {
        H = d.s; draw();
        var w = $('chk-wall'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'light' });
      }).catch(function (er) { $('lt-err').textContent = er.message; });
    };
    if (VER >= 2) wireBakashot();
    if (ADMIN) {
      [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
      });
      [].forEach.call(document.querySelectorAll('[data-hide]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hide', k: +x.getAttribute('data-hide') }).then(function (d) { H = d.s; draw(); }); };
      });
      $('chk-alink').onclick = function () {
        var u = location.origin + location.pathname + '?h=' + H.id + '#a=' + ADMIN, b = this;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; }).catch(function () { prompt('Lien de gestion :', u); });
      };
      $('chk-del').onclick = function () {
        if (!confirm('Supprimer la hanoukia et toutes les bougies ? Action irréversible.')) return;
        api('/h/' + H.id + '/admin', { a: ADMIN, op: 'delete' }).then(function () { location.href = './'; });
      };
    }
  }
  // ---------- בקשות מתחת לחנוכייה ----------
  function bakashot() {
    var r = H.r || [];
    return '<section class="chk-bq" aria-labelledby="bq-h"><h3 class="chk-h3" id="bq-h">Demandes sous la hanoukia</h3>' +
      '<p class="cn-sm">Laissez une courte demande sous la hanoukia – guérison, mariage, subsistance. Chaque visiteur peut répondre amen.</p>' +
      '<details class="cn-d" id="bq-d"' + (r.length ? '' : ' open') + '><summary>Laisser une demande</summary>' +
      '<form class="k-form" id="bq" novalidate>' +
      '<div class="field"><label for="bq-k">Objet de la demande</label><select id="bq-k">' +
      '<option value="refua">Guérison</option><option value="zivug">Un bon mariage</option><option value="parnasa">Bonne subsistance</option>' +
      '<option value="banim">Descendance</option><option value="shalom">Paix du foyer</option><option value="yeshua">Délivrance</option>' +
      '<option value="hatzlacha">Réussite</option><option value="other">Autre demande</option></select></div>' +
      '<div class="chk-row"><div class="field"><label for="bq-n">Prénom <span class="opt">(facultatif)</span></label><input id="bq-n" maxlength="30" autocomplete="off"></div>' +
      '<div class="field"><label for="bq-bb">Fils / fille</label><select id="bq-bb"><option value="בן">fils de</option><option value="בת">fille de</option></select></div>' +
      '<div class="field"><label for="bq-par">Nom de la mère <span class="opt">(facultatif)</span></label><input id="bq-par" maxlength="30" autocomplete="off"></div></div>' +
      '<div class="field"><label for="bq-x" id="bq-x-l">Avec vos mots <span class="opt">(facultatif, 80 caractères max.)</span></label><input id="bq-x" maxlength="80" placeholder="Qu’il rentre à la maison en bonne santé"></div>' +
      '<p class="cn-sm chk-priv">Sans nom de famille, téléphone ni adresse. Le prénom et celui de la mère suffisent.</p>' +
      '<button class="btn btn-gold" type="submit">Déposer la demande</button><p class="chk-err" id="bq-err" role="alert"></p></form></details>' +
      '<div class="chk-wall" id="bq-wall">' + reqWall() + '</div></section>';
  }
  function reqWall() {
    var r = H.r || [];
    if (!r.length) return '<p class="cn-sm">Pas encore de demandes. Soyez le premier.</p>';
    return (H.nr > r.length ? '<p class="cn-sm">' + H.nr + ' demandes. Les plus récentes sont affichées.</p>' : '') + r.map(function (x) {
      // [k, סוג, שם, טקסט, זמן, אמן]
      var said = store.get('am-' + H.id + '-' + x[0]);
      return '<div class="chk-c chk-r"><div><b>' + esc(reqTitle(x[1], x[2])) + '</b>' + (x[3] ? '<span class="bl">' + esc(x[3]) + '</span>' : '') + '</div>' +
        '<div class="chk-am"><button type="button" class="btn btn-line btn-sm" data-amen="' + x[0] + '"' + (said ? ' disabled' : '') + '>' + (said ? 'Amen dit ✓' : 'Amen') + '</button>' +
        (x[5] ? '<small>' + x[5] + ' ont dit amen</small>' : '') +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide-r="' + x[0] + '">Masquer</button>' : '') + '</div></div>';
    }).join('');
  }
  function wireBakashot() {
    function upd() {
      var o = $('bq-k').value === 'other';
      $('bq-x-l').innerHTML = o ? 'La demande en quelques mots <span class="opt">(80 caractères max.)</span>' : 'Avec vos mots <span class="opt">(facultatif, 80 caractères max.)</span>';
    }
    $('bq-k').onchange = upd; upd();
    $('bq').onsubmit = function (e) {
      e.preventDefault();
      var b = { t: tok(), k: $('bq-k').value, n: holyName($('bq-n').value.trim()), bb: $('bq-bb').value, par: holyName($('bq-par').value.trim()), x: holyName($('bq-x').value.trim()) };
      var all = b.n + ' ' + b.par + ' ' + b.x;
      if (b.k === 'other' && !b.x) { $('bq-err').textContent = 'Écrivez la demande en quelques mots.'; return; }
      if (badWords(all)) { $('bq-err').textContent = 'Merci d’écrire dans un langage correct. C’est une demande sous la hanoukia.'; return; }
      if (contactInfo(all)) { $('bq-err').textContent = 'Pas de téléphone ni de lien – seulement le prénom et celui de la mère.'; return; }
      $('bq-err').textContent = 'Enregistrement…';
      api('/h/' + H.id + '/ask', b).then(function (d) {
        H = d.s; draw();
        var w = $('bq-h'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'bakasha' });
      }).catch(function (er) { $('bq-err').textContent = er.message; });
    };
    wireAmen();
  }
  function wireAmen() {
    [].forEach.call(document.querySelectorAll('[data-amen]'), function (x) {
      x.onclick = function () {
        var k = +x.getAttribute('data-amen');
        x.disabled = true;
        api('/h/' + H.id + '/amen', { t: tok(), k: k }).then(function (d) {
          store.set('am-' + H.id + '-' + k, '1');
          H = d.s;
          $('bq-wall').innerHTML = reqWall(); wireAmen(); wireHideR();
          if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'amen' });
        }).catch(function (er) { x.disabled = false; x.textContent = er.message; });
      };
    });
  }
  function wireHideR() {
    if (!ADMIN) return;
    [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
      x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
    });
  }
  function wall() {
    if (!H.c.length) return '<p class="cn-sm">Aucune bougie allumée pour l’instant. Allumez la première !</p>';
    return H.c.map(function (x) {
      // [k, מי, מטרה, ניסוח, שם, ברכה, זמן]
      var d = ded(x[2], x[3], x[4]);
      return '<div class="chk-c"><span class="fl" aria-hidden="true"></span><div><b>' + esc(x[1] || 'Une bougie') + '</b>' +
        (d ? '<span>' + esc(d) + '</span>' : '') + (x[5] ? '<span class="bl">' + esc(x[5]) + '</span>' : '') + '</div>' +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide="' + x[0] + '">Masquer</button>' : '') + '</div>';
    }).join('');
  }

  // קודם בודקים שהשרת חי. אם לא – הודעה רגועה במקום שגיאה.
  var m = /[?&]h=([a-z0-9]{6,12})/.exec(location.search);
  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + '/ping', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) throw new Error('x');
    VER = +d.v || 1;
    if (m) show(m[1]); else newForm();
  }).catch(function () {
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(1) + '<h2>La hanoukia partagée ouvre bientôt</h2><p class="cn-sm">Nous la préparons pour la fête. En attendant, utilisez le tableau des huit bougies.</p></div>';
  });
})();
