// חדר לרואה חשבון (/kelim/cheshbon/tik/cheder/): התקנה, לקוחות, קישור אישי לכל לקוח וטבלה שנתית.
// החיבור (כתובת הקוד + מפתח המשרד) נשמר רק בדפדפן הזה. הקבצים והטבלה – בגוגל דרייב של המשרד.
// קישורי הלקוחות לא עוברים דרך מקצר הקישורים של האתר: הם נשלחים בהעברה ישירה (location) ובהעתקה ישנה.
(function () {
  'use strict';
  var root = document.getElementById('cheder');
  if (!root || !window.TIK) return;
  var CH = window.CH, T = window.TIK, $ = CH.$, esc = CH.esc;
  var KEY = 'tik-cheder';
  var cfg = CH.load(KEY, null); // {u, key, office, sheet, folder}
  var clients = [], docs = [], year = new Date().getFullYear(), open = {};

  function msg(t) { $('cd-msg').textContent = t || ''; }
  function link(c) { return 'https://hakelim.com/kelim/cheshbon/tik/#u=' + encodeURIComponent(cfg.u) + '&t=' + c.t; }
  function copyRaw(text, el) { // בלי navigator.clipboard, כדי שהקישור לא יקוצר בשרת של האתר
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); if (el) { el.textContent = 'Lien copié ✓'; } } catch (e) {} ta.remove();
  }
  function invite(c) {
    return 'Bonjour ' + c.name + ',\nJe vous ai ouvert un dossier personnel de documents pour la déclaration annuelle. Photographiez chaque reçu et document dès qu’il arrive : il me parvient directement au cabinet :\n' + link(c) + '\n\nCe lien est personnel, merci de ne pas le transmettre.\n' + (cfg.office || '');
  }
  function remind(c) {
    var L = T.forClient(c), mine = docs.filter(function (d) { return d.t === c.t; });
    var miss = L.filter(function (d) { return !mine.some(function (x) { return x.drawer === d.t; }); });
    return 'Bonjour ' + c.name + ', petit rappel pour la déclaration ' + year + '. Il me manque encore :\n' + miss.map(function (d) { return '☐ ' + d.t; }).join('\n') + '\n\nEnvoyez-les ici : ' + link(c) + '\nMerci !\n' + (cfg.office || '');
  }
  function goWa(text) { location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }

  function show() {
    var on = !!cfg;
    $('cd-setup').hidden = on; $('cd-room').hidden = !on;
    try { document.dispatchEvent(new CustomEvent(on ? 'cheder:on' : 'cheder:off')); } catch (e) {} // מגירת דוח המע"מ (cheshbon-tik-maam.js)
    if (!on) return;
    $('cd-office').textContent = cfg.office || 'Le cabinet';
    $('cd-links').innerHTML = (cfg.sheet ? '<a class="gold" href="' + esc(cfg.sheet) + '" target="_blank" rel="noopener">Le tableau dans Google Sheets</a> · ' : '') + (cfg.folder ? '<a class="gold" href="' + esc(cfg.folder) + '" target="_blank" rel="noopener">Le dossier dans Drive</a>' : '');
    $('cd-year').innerHTML = [year + 1, year, year - 1, year - 2].filter(function (y) { return y <= new Date().getFullYear(); }).map(function (y) { return '<button type="button" data-v="' + y + '" aria-pressed="' + (y === year) + '">' + y + '</button>'; }).join('');
    refresh(); office();
  }

  function refresh() {
    msg('Chargement depuis le Drive…');
    Promise.all([T.call(cfg.u, { a: 'mClients', key: cfg.key }), T.call(cfg.u, { a: 'mDocs', key: cfg.key, year: year })]).then(function (r) {
      if (!r[0].ok) { msg(T.err(r[0].err)); return; }
      clients = r[0].clients || []; docs = (r[1] && r[1].docs) || []; msg(''); table();
    }).catch(function () { msg(T.err('net')); });
  }

  function table() {
    var act = clients.filter(function (c) { return c.on; });
    if (!act.length) { $('cd-table').innerHTML = '<p class="hint">Aucun client pour l’instant. Ajoutez un client ci-dessus et envoyez-lui le lien par WhatsApp.</p>'; return; }
    var P = isPartner();
    $('cd-table').innerHTML = act.map(function (c, i) {
      var L = T.forClient(c), mine = docs.filter(function (d) { return d.t === c.t; });
      var have = L.filter(function (d) { return mine.some(function (x) { return x.drawer === d.t; }); }).length;
      var sum = mine.reduce(function (s, d) { return s + (d.amount === '' ? 0 : +d.amount); }, 0);
      var hashes = {}; mine.forEach(function (d) { if (d.hash) hashes[d.hash] = (hashes[d.hash] || 0) + 1; });
      var s = '<div class="cd-c' + (open[c.t] ? ' is-open' : '') + '"><button type="button" class="cd-h" data-open="' + c.t + '" aria-expanded="' + !!open[c.t] + '"><b>' + esc(c.name) + (c.done ? '<span class="badge-done">✓ Envoi terminé</span>' : '') + '</b><span>' + (c.type === 'osek' ? 'Indépendant' : 'Salarié / particulier') + ' · ' + mine.length + ' fichiers · ' + have + '/' + L.length + ' rubriques</span><span class="tk-bar"><i style="width:' + Math.round(100 * have / L.length) + '%"></i></span></button>';
      if (open[c.t]) {
        s += '<div class="cd-body"><div class="btns"><button class="btn btn-gold btn-sm" type="button" data-inv="' + i + '">Envoyer le lien par WhatsApp</button><button class="btn btn-line btn-sm" type="button" data-rem="' + i + '">Rappel de ce qui manque</button><button class="btn btn-line btn-sm" type="button" data-cp="' + i + '">Copier le lien</button><button class="btn btn-line btn-sm" type="button" data-off="' + i + '">Fermer le dossier</button></div><p class="msg" id="cd-cpm-' + i + '"></p>';
        s += '<div class="tbl-wrap"><table><thead><tr><th>Rubrique</th><th>Fichiers</th><th>Montant</th></tr></thead><tbody>' + L.map(function (d) {
          var f = mine.filter(function (x) { return x.drawer === d.t; }), a = f.reduce(function (s2, x) { return s2 + (x.amount === '' ? 0 : +x.amount); }, 0);
          return '<tr class="' + (f.length ? 'is-ok' : '') + '"><td>' + esc(d.t) + '</td><td>' + (f.length ? f.map(function (x) { return '<a class="gold" href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.name) + '</a>' + (x.hash && hashes[x.hash] > 1 ? ' <span class="warn">⚠ Doublon</span>' : ''); }).join('<br>') : '<span class="hint">Manquant</span>') + '</td><td class="n">' + (a ? CH.money(a) : '') + '</td></tr>';
        }).join('') + (sum ? '<tr><td><b>Total des montants saisis par le client</b></td><td></td><td class="n"><b>' + CH.money(sum) + '</b></td></tr>' : '') + '</tbody></table></div>' + adv(c, i, P) + '</div>';
      }
      return s + '</div>';
    }).join('');
  }

  // ---- כלים מתקדמים לכל לקוח (לשותפים) ----
  function adv(c, i, P) {
    if (!P) return '<p class="hint cd-adv">🤝 Pour les partenaires du projet : e-mail au client et rappels automatiques, rubriques personnelles et demandes spéciales, dossier complet en un clic, et documents à signer. <a class="gold" href="#cd-partner-h">Détails ci-dessous</a></p>';
    var keys = String(c.drawers || '').split(',').filter(Boolean), def = T.list(c.type).map(function (d) { return d.k; });
    return '<div class="cd-adv"><h3>Réglages du client</h3>' +
      '<div class="field"><label for="cd-em-' + i + '">E-mail du client (pour les rappels)</label><input id="cd-em-' + i + '" type="email" dir="ltr" value="' + esc(c.email || '') + '" autocomplete="off"></div>' +
      '<p class="hint">Les rubriques que voit le client :</p><div class="chips" id="cd-dr-' + i + '">' + T.DRAWERS.map(function (d) { var on = keys.length ? keys.indexOf(d.k) >= 0 : def.indexOf(d.k) >= 0; return '<label><input type="checkbox" value="' + d.k + '"' + (on ? ' checked' : '') + '> ' + esc(d.t) + '</label>'; }).join('') + '</div>' +
      '<div class="field"><label for="cd-rq-' + i + '">Demandes spéciales, une par ligne (par exemple : attestation du second employeur)</label><textarea id="cd-rq-' + i + '">' + esc(c.requests || '') + '</textarea></div>' +
      '<div class="btns"><button class="btn btn-gold btn-sm" type="button" data-save="' + i + '">Enregistrer les réglages</button>' + (c.email ? '<button class="btn btn-line btn-sm" type="button" data-mail="' + i + '">Envoyer un rappel par e-mail maintenant</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" data-zip="' + i + '">📦 Dossier complet (ZIP) pour l’année ' + year + '</button>' + (c.done ? '<button class="btn btn-line btn-sm" type="button" data-undone="' + i + '">Rouvrir le dossier</button>' : '') + '</div>' +
      '<p class="hint">Document à signer (procuration, formulaire) : le client le verra sur sa page, le téléchargera, le signera et le renverra.</p><label class="btn btn-line btn-sm tk-file">📝 Envoyer un document à signer<input type="file" accept="application/pdf,image/*" data-attach="' + i + '"></label>' +
      '<p class="msg" id="cd-am-' + i + '"></p></div>';
  }
  function isPartner() { try { return /^\d{3}-?\d{5}$/.test((localStorage.getItem('kelim-partner') || '').replace(/\s/g, '')); } catch (e) { return false; } }

  root.addEventListener('change', function (e) {
    var inp = e.target.closest('[data-attach]'); if (!inp || !inp.files || !inp.files[0]) return;
    var i = +inp.getAttribute('data-attach'), c = clients.filter(function (x) { return x.on; })[i], m = $('cd-am-' + i);
    m.textContent = 'Envoi…';
    T.prep(inp.files[0]).then(function (x) {
      return T.call(cfg.u, { a: 'mAttach', key: cfg.key, t: c.t, name: x.name, mime: x.mime, data: x.data });
    }).then(function (r) { m.textContent = r.ok ? 'Ajouté ✓ Le client le verra sur sa page.' : T.err(r.err); if (r.ok) CH.used('cheshbon_tik_cheder', 'attach'); })
      .catch(function () { m.textContent = T.err('net'); });
    inp.value = '';
  });

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var act = clients.filter(function (c) { return c.on; });
    if (b.hasAttribute('data-open')) { var t = b.getAttribute('data-open'); open[t] = !open[t]; table(); }
    else if (b.hasAttribute('data-inv')) { CH.used('cheshbon_tik_cheder', 'invite'); goWa(invite(act[+b.getAttribute('data-inv')])); }
    else if (b.hasAttribute('data-rem')) { CH.used('cheshbon_tik_cheder', 'remind'); goWa(remind(act[+b.getAttribute('data-rem')])); }
    else if (b.hasAttribute('data-cp')) { var i = +b.getAttribute('data-cp'); copyRaw(link(act[i]), $('cd-cpm-' + i)); }
    else if (b.hasAttribute('data-save')) {
      var si = +b.getAttribute('data-save'), sc = act[si], sm = $('cd-am-' + si);
      var drs = [].slice.call($('cd-dr-' + si).querySelectorAll('input:checked')).map(function (x) { return x.value; });
      var def = T.list(sc.type).map(function (d) { return d.k; });
      var same = drs.length === def.length && drs.every(function (k) { return def.indexOf(k) >= 0; });
      var upd = { a: 'mClient', key: cfg.key, t: sc.t, email: $('cd-em-' + si).value.trim(), drawers: same ? '' : drs.join(','), requests: $('cd-rq-' + si).value };
      sm.textContent = 'Enregistrement…';
      T.call(cfg.u, upd).then(function (r) { if (!r.ok) { sm.textContent = T.err(r.err); return; } CH.used('cheshbon_tik_cheder', 'settings'); refresh(); }).catch(function () { sm.textContent = T.err('net'); });
    }
    else if (b.hasAttribute('data-mail')) {
      var mi = +b.getAttribute('data-mail'), mm = $('cd-am-' + mi); mm.textContent = 'Envoi…';
      T.call(cfg.u, { a: 'mRemindNow', key: cfg.key, t: act[mi].t }).then(function (r) { mm.textContent = r.ok ? (r.sent ? 'E-mail envoyé ✓' : 'Non envoyé : il manque l’e-mail, ou il n’y a rien à rappeler.') : T.err(r.err); }).catch(function () { mm.textContent = T.err('net'); });
    }
    else if (b.hasAttribute('data-zip')) {
      var zi = +b.getAttribute('data-zip'), zm = $('cd-am-' + zi); zm.textContent = 'Préparation du dossier…';
      T.call(cfg.u, { a: 'mBundle', key: cfg.key, t: act[zi].t, year: year }).then(function (r) {
        zm.innerHTML = r.ok ? 'Le dossier est prêt (' + r.files + ' fichiers) : <a class="gold" href="' + esc(r.url) + '" target="_blank" rel="noopener">ouvrir dans Drive et télécharger</a>' : esc(T.err(r.err));
        if (r.ok) CH.used('cheshbon_tik_cheder', 'zip');
      }).catch(function () { zm.textContent = T.err('net'); });
    }
    else if (b.hasAttribute('data-undone')) {
      T.call(cfg.u, { a: 'mUndone', key: cfg.key, t: act[+b.getAttribute('data-undone')].t }).then(refresh);
    }
    else if (b.hasAttribute('data-off')) {
      var c = act[+b.getAttribute('data-off')];
      if (!confirm('Fermer le dossier de ' + c.name + ' ? Son lien ne fonctionnera plus. Les fichiers restent dans Drive.')) return;
      T.call(cfg.u, { a: 'mClient', key: cfg.key, t: c.t, on: false }).then(refresh);
    }
  });

  CH.seg($('cd-year'), function (v) { year = +v; refresh(); });

  // ---- כלים למשרד כולו (לשותפים): גרסת הקוד, תזכורות חודשיות, ייבוא מאקסל ----
  function office() {
    var P = isPartner();
    $('cd-office-adv').hidden = !P;
    if (!cfg) return;
    T.call(cfg.u, { a: 'mInfo', key: cfg.key }).then(function (r) {
      if (!r.ok) return;
      var old = (r.ver || 1) < 6;
      $('cd-upgrade').hidden = !old;
      $('cd-remind').checked = !!r.remind; $('cd-remind').disabled = (r.ver || 1) < 4;
    }).catch(function () {});
  }
  $('cd-remind').addEventListener('change', function () {
    var on = this.checked, m = $('cd-om');
    m.textContent = 'Mise à jour…';
    T.call(cfg.u, { a: 'mRemind', key: cfg.key, on: on }).then(function (r) {
      m.textContent = r.ok ? (r.remind ? 'Activé ✓ Le 1er de chaque mois à 10 h, un e-mail part vers chaque client à qui il manque quelque chose (uniquement ceux qui ont un e-mail et n’ont pas encore terminé).' : 'Les rappels sont désactivés.') : T.err(r.err);
      if (r.ok) CH.used('cheshbon_tik_cheder', 'auto_remind');
    }).catch(function () { m.textContent = T.err('net'); });
  });
  $('cd-import').addEventListener('click', function () {
    var rows = CH.rows($('cd-paste').value), m = $('cd-om');
    var list = rows.map(function (r) {
      var email = (r.filter(function (x) { return /@/.test(x); })[0] || '').trim();
      var type = r.some(function (x) { return /עוסק|osek/i.test(x); }) ? 'osek' : 'sachir';
      return { name: r[0], type: type, email: email };
    }).filter(function (x) { return x.name && !/^שם/.test(x.name); });
    if (!list.length) { m.textContent = 'Aucun nom trouvé. Collez une colonne de noms depuis Excel (l’e-mail et le type peuvent figurer sur la même ligne).'; return; }
    m.textContent = 'Ouverture de ' + list.length + ' dossiers…';
    T.call(cfg.u, { a: 'mAddMany', key: cfg.key, list: list }).then(function (r) {
      if (!r.ok) { m.textContent = T.err(r.err); return; }
      m.textContent = 'Dossiers ouverts : ' + r.clients.length + ' ✓'; $('cd-paste').value = ''; CH.used('cheshbon_tik_cheder', 'import'); refresh();
    }).catch(function () { m.textContent = T.err('net'); });
  });

  $('cd-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('cd-name').value.trim(); if (!name) { msg('Écrivez le nom du client'); return; }
    msg('Ouverture du dossier…');
    T.call(cfg.u, { a: 'mAdd', key: cfg.key, name: name, type: $('cd-type').value }).then(function (r) {
      if (!r.ok) { msg(T.err(r.err)); return; }
      $('cd-name').value = ''; CH.used('cheshbon_tik_cheder', 'add');
      clients.push(r.client); open = {}; open[r.client.t] = 1; table();
      msg('Dossier ouvert pour' + r.client.name + '. Envoyez-lui maintenant le lien ↓');
    }).catch(function () { msg(T.err('net')); });
  });

  // ---- התקנה וחיבור ----
  $('cd-copy-code').addEventListener('click', function () {
    var el = $('cd-code-msg'); el.textContent = 'Chargement…';
    fetch('/assets/cheshbon-tik-script.txt').then(function (r) { return r.text(); }).then(function (t) { $('cd-code').value = t; $('cd-code').hidden = false; CH.copy(t, el); CH.used('cheshbon_tik_cheder', 'code'); })
      .catch(function () { el.textContent = 'Chargement impossible. Ouvrez le fichier avec le lien ci-dessous.'; });
  });
  $('cd-connect').addEventListener('submit', function (e) {
    e.preventDefault();
    var u = $('cd-url').value.trim().replace(/\?.*$/, ''), office = $('cd-oname').value.trim(), key = $('cd-key').value.trim();
    if (!T.okUrl(u)) { $('cd-cmsg').textContent = 'L’adresse doit commencer par https://script.google.com/ et se terminer par /exec'; return; }
    $('cd-cmsg').textContent = 'Vérification de la connexion…';
    var p = key ? T.call(u, { a: 'mInfo', key: key }).then(function (r) { if (r.ok) r.key = key; return r; }) : T.call(u, { a: 'init', office: office || 'Le cabinet' });
    p.then(function (r) {
      if (!r.ok) { $('cd-cmsg').textContent = T.err(r.err); return; }
      cfg = { u: u, key: r.key, office: r.office, sheet: r.sheet, folder: r.folder };
      CH.save(KEY, cfg); CH.used('cheshbon_tik_cheder', 'connect');
      $('cd-cmsg').textContent = ''; show();
      if (!key) $('cd-keybox').hidden = false, $('cd-keyval').textContent = r.key;
    }).catch(function () { $('cd-cmsg').textContent = 'Pas de réponse de l’adresse. Vérifiez que vous avez choisi « Tout le monde » (Anyone) au déploiement et copié l’adresse de la Web app.'; });
  });
  $('cd-showkey').addEventListener('click', function () { $('cd-keybox').hidden = false; $('cd-keyval').textContent = cfg.key; });
  $('cd-logout').addEventListener('click', function () {
    if (!confirm('Déconnecter ce navigateur de l’espace ? Les fichiers et les clients restent dans Drive. Pour vous reconnecter, il vous faudra la clé du cabinet.')) return;
    CH.save(KEY, null); cfg = null; show();
  });
  $('cd-csv').addEventListener('click', function () {
    var rows = [['Client', 'Année', 'Rubrique', 'Mois', 'Montant', 'Remarque', 'Fichier', 'Lien', 'Envoyé le']];
    docs.forEach(function (d) { rows.push([d.client, d.year, d.drawer, d.month, d.amount, d.note, d.name, d.url, d.at.slice(0, 10)]); });
    CH.csv('dossiers-documents-' + year + '.csv', rows); CH.used('cheshbon_tik_cheder', 'csv');
  });

  // ---- שותפים: קוד שותף פותח מיתוג (לוגו + צבע). אותו מפתח כמו בשאר האתר ----
  var COLORS = ['#c9a24d', '#5fbfa6', '#7aa7e0', '#e08a72', '#b48ad6', '#e0c35a'];
  var brand = { logo: '', color: '' };
  function getP() { try { return localStorage.getItem('kelim-partner') || ''; } catch (e) { return ''; } }
  function goodP(v) { return /^\d{3}-?\d{5}$/.test(String(v || '').replace(/\s/g, '')); }
  function colors() {
    $('cd-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-color="' + c + '" aria-pressed="' + (brand.color === c) + '" aria-label="Couleur ' + c + '" style="background:' + c + '"></button>'; }).join('');
    var pv = $('cd-logo-prev'); pv.hidden = !brand.logo; if (brand.logo) pv.src = brand.logo;
  }
  function brandOn() {
    var on = goodP(getP()); $('cd-brand').hidden = !on;
    if (cfg && $('cd-office-adv').hidden === on) { office(); table(); }
    if (on) { $('cd-pcode').value = getP(); colors(); if (cfg) T.call(cfg.u, { a: 'mInfo', key: cfg.key }).then(function (r) { if (r.ok && r.brand) { brand = r.brand; colors(); } if (r.ok) aiShow(!!r.ai); }).catch(function () {}); }
  }
  // קריאת סכום מהקבלה: קוד השותף מוחלף בשרת במפתח קריאה, והמפתח נשמר בקוד של המשרד בגוגל
  function aiShow(on) { $('cd-ai-on').hidden = on; $('cd-ai-off').hidden = !on; if (on) $('cd-aimsg').textContent = 'Activé ✓ Les clients devront donner leur accord pour chaque reçu.'; }
  function aiErr(r) { return r.err === 'action' ? 'Il faut mettre à jour le code Google en version 4 : recopiez le code, collez-le à la place de l’ancien, puis Déployer → Gérer les déploiements → Modifier → Nouvelle version.' : T.err(r.err); }
  $('cd-ai-on').addEventListener('click', function () {
    if (!cfg) { $('cd-aimsg').textContent = 'Ouvrez d’abord l’espace (ci-dessus), puis activez.'; return; }
    $('cd-aimsg').textContent = 'Activation…';
    fetch(T.AI + '/key', { method: 'POST', headers: { 'x-kelim-partner': getP() } }).then(function (r) { return r.json(); }).then(function (k) {
      if (!k.key) { $('cd-aimsg').textContent = k.error === 'blocked' ? 'Trop de tentatives aujourd’hui. Réessayez demain.' : 'Code de partenaire incorrect. Vérifiez les chiffres.'; return; }
      return T.call(cfg.u, { a: 'mAi', key: cfg.key, ai: k.key }).then(function (r) {
        if (!r.ok) { $('cd-aimsg').textContent = aiErr(r); return; }
        aiShow(true); CH.used('cheshbon_tik_cheder', 'ai_on');
      });
    }).catch(function () { $('cd-aimsg').textContent = T.err('net'); });
  });
  $('cd-ai-off').addEventListener('click', function () {
    T.call(cfg.u, { a: 'mAi', key: cfg.key, ai: '' }).then(function (r) {
      if (!r.ok) { $('cd-aimsg').textContent = aiErr(r); return; }
      aiShow(false); $('cd-aimsg').textContent = 'Désactivé. Les clients continueront d’envoyer normalement, sans lecture.'; CH.used('cheshbon_tik_cheder', 'ai_off');
    }).catch(function () { $('cd-aimsg').textContent = T.err('net'); });
  });
  $('cd-pcode').addEventListener('input', function () {
    var v = this.value.replace(/\s/g, '');
    if (goodP(v)) { try { localStorage.setItem('kelim-partner', v); } catch (e) {} CH.used('cheshbon_tik_cheder', 'partner'); }
    brandOn();
  });
  $('cd-colors').addEventListener('click', function (e) { var b = e.target.closest('[data-color]'); if (b) { brand.color = b.getAttribute('data-color'); colors(); } });
  $('cd-logo').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var img = new Image(), u = URL.createObjectURL(f);
    img.onload = function () {
      var s = Math.min(1, 360 / img.width, 144 / img.height), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      var d = c.toDataURL('image/png'); if (d.length > 45000) d = c.toDataURL('image/webp', 0.85); if (d.length > 45000) d = c.toDataURL('image/jpeg', 0.8);
      if (d.length > 45000) { $('cd-bmsg').textContent = 'Le logo est trop lourd. Essayez un fichier plus simple.'; return; }
      brand.logo = d; colors(); $('cd-bmsg').textContent = '';
    };
    img.onerror = function () { $('cd-bmsg').textContent = 'Impossible d’ouvrir l’image.'; };
    img.src = u;
  });
  $('cd-brand-save').addEventListener('click', function () {
    if (!cfg) { $('cd-bmsg').textContent = 'Ouvrez d’abord l’espace (ci-dessus), puis enregistrez l’identité visuelle.'; return; }
    $('cd-bmsg').textContent = 'Enregistrement…';
    T.call(cfg.u, { a: 'mBrand', key: cfg.key, logo: brand.logo, color: brand.color }).then(function (r) {
      $('cd-bmsg').textContent = r.ok ? 'Enregistré ✓ Les clients verront le logo et la couleur à leur prochaine connexion.' : (r.err === 'action' ? 'Il faut mettre à jour le code Google en version 4 : recopiez le code, collez-le, puis Déployer → Gérer les déploiements → Nouvelle version.' : T.err(r.err));
      if (r.ok) CH.used('cheshbon_tik_cheder', 'brand');
    }).catch(function () { $('cd-bmsg').textContent = T.err('net'); });
  });
  if (goodP(getP())) { $('cd-partner').open = true; }
  brandOn();

  // ---- הודעה לכל הלקוחות: להעתיק את כולם עם הקישורים (טאבים), ולהדביק ב"רשימת תפוצה" (/esek/tfutsa/) ----
  (function () {
    var tbl = $('cd-table'); if (!tbl || $('cd-all')) return;
    tbl.insertAdjacentHTML('beforebegin', '<div class="btns" id="cd-all"><button class="btn btn-line btn-sm" type="button" id="cd-all-copy">📋 Copier tous les clients avec leurs liens</button>' +
      '<a class="btn btn-line btn-sm" href="/esek/tfutsa/" target="_blank" rel="noopener">✉️ Message à tous les clients</a><span class="hint" id="cd-all-msg" role="status"></span></div>');
    $('cd-all-copy').addEventListener('click', function () {
      var act = clients.filter(function (c) { return c.on; });
      if (!act.length) { $('cd-all-msg').textContent = 'Aucun client pour l’instant.'; return; }
      var clean = function (v) { return String(v || '').replace(/[\t\r\n]+/g, ' ').trim(); };
      var rows = ['Nom\tTéléphone\tE-mail\tLien'].concat(act.map(function (c) { return [clean(c.name), clean(c.phone), clean(c.email), link(c)].join('\t'); }));
      copyRaw(rows.join('\n'), $('cd-all-msg'));
      $('cd-all-msg').textContent = act.length + ' clients copiés ✓ Collez-les dans « Envoi groupé » et envoyez à chacun son lien.';
      CH.used('cheshbon_tik_cheder', 'copy_all');
    });
  })();

  show();
})();
