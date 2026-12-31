// ניהול תקציב: שיתוף בני זוג בקובץ מוצפן, קוד נעילה והסתרת סכומים, השוואת חודשים, מעטפות להדפסה, תזכורת גיבוי, מודולים.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, sum = T.sum;
  var LOCK = 'kesef-tkz-lock', HIDE = 'kesef-tkz-hide';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function el(i) { return document.getElementById(i); }

  // ---------- מיזוג: לכל רשומה מזהה וזמן עדכון; מחיקה מאוחרת מנצחת ----------
  function merge(mine, other) {
    var out = JSON.parse(JSON.stringify(mine)), del = {}, added = 0;
    [mine.del || {}, other.del || {}].forEach(function (d) { Object.keys(d).forEach(function (k) { del[k] = Math.max(del[k] || 0, num(d[k])); }); });
    T.LISTS.forEach(function (k) {
      var map = {}, order = [];
      (mine[k] || []).forEach(function (r) { map[r.id] = r; order.push(r.id); });
      (other[k] || []).forEach(function (r) {
        if (!map[r.id]) { map[r.id] = r; order.push(r.id); if (k === 'tx' && !(del[k + ':' + r.id] >= (r.u || 0))) added++; }
        else if ((r.u || 0) > (map[r.id].u || 0)) map[r.id] = r;
      });
      out[k] = order.map(function (id) { return map[id]; }).filter(function (r) { return !(del[k + ':' + r.id] >= (r.u || 0)); });
      // שני בני זוג שהקלידו את אותה משכורת או שכירות כל אחד בנפרד
      if (k === 'inc' || k === 'fix') { var seen = {}; out[k] = out[k].filter(function (r) { var s = T.nameKey(r.n) + '|' + num(r.a); if (seen[s]) { del[k + ':' + r.id] = Date.now(); return false; } seen[s] = 1; return true; }); }
    });
    if ((other.su || 0) > (mine.su || 0)) ['save', 'startDay', 'flow', 'maaser', 'su'].forEach(function (k) { out[k] = other[k]; });
    ['map', 'seen', 'mods'].forEach(function (k) { out[k] = Object.assign({}, other[k], mine[k]); });
    out.del = del;
    return { s: out, added: added };
  }
  var enc = new TextEncoder();
  function b64(u) { var s = ''; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function keyFrom(pass, salt) {
    return crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 250000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function seal(obj, pass) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    return keyFrom(pass, salt).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, enc.encode(JSON.stringify(obj))); })
      .then(function (c) { return JSON.stringify({ app: 'tkz-share', v: 1, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(c)) }); });
  }
  function unseal(text, pass) {
    var o = JSON.parse(text);
    if (o.app !== 'tkz-share') return Promise.reject(new Error('type'));
    return keyFrom(pass, unb64(o.salt)).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, k, unb64(o.data)); })
      .then(function (p) { return JSON.parse(new TextDecoder().decode(p)); });
  }
  function askPass(title, text, ok, cb) {
    T.openDlg('<h2>' + title + '</h2><p class="tkz-hint">' + text + '</p><form id="tkz-pf"><label class="tkz-field"><span>Mot de passe partagé</span><input type="password" id="tkz-pw" autocomplete="off" minlength="4"></label><p class="tkz-err" role="alert"></p><div class="tkz-actions"><button type="submit" class="btn btn-gold">' + ok + '</button></div></form>', title);
    el('tkz-pf').onsubmit = function (e) { e.preventDefault(); var p = el('tkz-pw').value; if (p.length < 4) { T.dlg.querySelector('.tkz-err').textContent = 'Au moins 4 caractères.'; return; } cb(p); };
    el('tkz-pw').focus();
  }
  H.actions.send = function () {
    if (T.demoCheck()) return;
    askPass('Envoyer à votre conjoint ou partenaire', 'Le fichier est chiffré. Donnez le mot de passe de vive voix ou par téléphone, pas dans le même message.', 'Créer le fichier', function (p) {
      seal(T.S(), p).then(function (txt) {
        T.closeDlg(); T.used('share');
        var name = 'Budget partagé ' + T.iso(new Date()) + '.json', file = window.File && new File([txt], name, { type: 'application/json' });
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) navigator.share({ files: [file] }).catch(function () { T.download(name, txt, 'application/json'); });
        else T.download(name, txt, 'application/json');
        T.toast('Le fichier est prêt. Envoyez-le sur WhatsApp.');
      });
    });
  };
  H.actions.receive = function () {
    T.pickFile('.json,application/json', function (f) {
      var rd = new FileReader();
      rd.onload = function () {
        askPass('Fusionner un fichier reçu', 'Le mot de passe que vous avez défini ensemble.', 'Fusionner', function (p) {
          unseal(rd.result, p).then(function (d) {
            var prev = JSON.stringify(T.S()), wasDemo = T.isDemo(), other = T.normalize(T.clean(d)), r = wasDemo ? { s: other, added: other.tx.length } : merge(T.S(), other);
            T.closeDlg(); T.setState(T.normalize(r.s)); T.used('merge');
            T.toast('Fusionné ✓ (' + r.added + ' nouvelles dépenses)', wasDemo ? null : function () { T.setState(T.normalize(JSON.parse(prev))); });
          }).catch(function () { var er = T.dlg.querySelector('.tkz-err'); if (er) er.textContent = 'Le mot de passe ne correspond pas, ou ce n\'est pas un fichier de partage.'; });
        });
      };
      rd.readAsText(f);
    });
  };
  H.views.push({ tab: 'more', order: 5, html: function () { return T.sec('share', '💑 Budget partagé pour couples', 'Fichier chiffré via WhatsApp', '<p class="tkz-hint">Chacun enregistre sur son propre téléphone. De temps en temps, l\'un envoie un fichier et l\'autre le fusionne : pas de doublons, et les suppressions sont aussi reportées.</p><div class="tkz-stack"><button type="button" class="btn btn-line" data-act="send">Envoyer mon budget</button><button type="button" class="btn btn-line" data-act="receive">Fusionner un fichier reçu</button></div>'); } });

  // ---------- השוואת חודשים ----------
  var cmp = {};
  H.views.push({
    tab: 'more', order: 15, html: function () {
      var S = T.S(), ms = {}; S.tx.forEach(function (t) { ms[T.per(t.d)] = 1; });
      var l = Object.keys(ms).sort().reverse();
      if (l.length < 2) return '';
      var a = ms[cmp.a] ? cmp.a : l[0], b = ms[cmp.b] ? cmp.b : l[1], ca = T.calc(a), cb = T.calc(b);
      var sel = function (name, v) { return '<label class="tkz-field"><span>' + (name === 'a' ? 'Mois' : 'Comparer avec') + '</span><select data-cmp="' + name + '">' + l.map(function (m) { return '<option value="' + m + '"' + (m === v ? ' selected' : '') + '>' + T.mName(m) + '</option>'; }).join('') + '</select></label>'; };
      return T.sec('cmp', '⚖️ Comparer les mois', T.mName(a) + ' contre ' + T.mName(b), '<div class="tkz-cols">' + sel('a', a) + sel('b', b) + '</div>' + S.cats.filter(function (k) { return ca.cats[k.id] || cb.cats[k.id]; }).map(function (k) {
        var d = (ca.cats[k.id] || 0) - (cb.cats[k.id] || 0);
        return '<div class="tkz-kv"><span>' + esc(k.n) + '</span><span>' + ils(ca.cats[k.id] || 0) + ' contre ' + ils(cb.cats[k.id] || 0) + ' <b class="' + (d > 0 ? 'is-bad' : 'is-good') + '">' + (d > 0 ? 'Hausse ' : 'Baisse ') + ils(Math.abs(d)) + '</b></span></div>';
      }).join('') + '<div class="tkz-kv"><span><b>Ensemble</b></span><b>' + ils(ca.spent) + ' contre ' + ils(cb.spent) + '</b></div>');
    }
  });
  T.root.addEventListener('change', function (e) { var n = e.target.getAttribute && e.target.getAttribute('data-cmp'); if (n) { cmp[n] = e.target.value; T.draw(); var s = T.view.querySelector('[data-cmp="' + n + '"]'); if (s) s.focus(); } });

  // ---------- מעטפות להדפסה עם QR ----------
  H.views.push({ tab: 'more', order: 20, html: function () { return T.sec('env', '✉️ Enveloppes à imprimer', 'Pour ceux qui gèrent leur budget en espèces', '<p class="tkz-hint">Une enveloppe pour chaque catégorie dotée d\'un budget. Scannez le carré et l\'outil ouvre une nouvelle dépense dans cette catégorie (sur le téléphone où le budget est enregistré).</p><button type="button" class="btn btn-line" data-act="envelopes">Imprimer les enveloppes</button>'); } });
  H.actions.envelopes = function () {
    var go = function () {
      var cats = T.S().cats.filter(function (k) { return num(k.b); });
      if (!cats.length) { T.toast('Définissez d\'abord des budgets pour vos catégories'); return; }
      var box = document.createElement('div');
      var h = cats.map(function (k) {
        box.innerHTML = ''; new window.QRCode(box, { text: 'https://hakelim.com/kesef/taktziv/?add=' + k.id, width: 200, height: 200 });
        var c = box.querySelector('canvas'), img = c ? '<img alt="QR pour une dépense dans ' + esc(k.n) + '" style="width:90pt;height:90pt" src="' + c.toDataURL() + '">' : box.innerHTML;
        return '<div><h2>' + k.i + ' ' + esc(k.n) + '</h2><p>Budget : ' + ils(num(k.b)) + '</p>' + img + '<p>Reste : ________</p></div>';
      }).join('');
      T.printHtml('<div class="tkz-env">' + h + '</div>');
    };
    if (window.QRCode) return go();
    var s = document.createElement('script'); s.src = '/assets/vendor/qrcodejs/qrcode-1.0.0.min.js'; s.onload = go; s.onerror = function () { T.toast('Échec du chargement. Vérifiez votre connexion internet et réessayez.'); }; document.head.appendChild(s);
  };

  // ---------- נעילה והסתרה ----------
  function hidden() { return ls(HIDE) === '1'; }
  function applyHide() { T.root.classList.toggle('hide-money', hidden()); }
  function hash(pin) { return crypto.subtle.digest('SHA-256', enc.encode('tkz|' + pin)).then(function (b) { return b64(new Uint8Array(b)); }); }
  H.actions.hide = function () { ls(HIDE, hidden() ? null : '1'); applyHide(); T.draw(); };
  H.actions.pin = function () {
    if (ls(LOCK)) { ls(LOCK, null); T.draw(); T.toast('Verrou retiré'); return; }
    T.openDlg('<h2>Code d\'accès à l\'outil</h2><p class="tkz-hint">Cela masque l\'écran à quiconque tient le téléphone. Ce n\'est pas un chiffrement : une personne qui s\'y connaît peut contourner ce verrou. Code oublié ? Vous pouvez le réinitialiser, vos données restent.</p><form id="tkz-pin"><label class="tkz-field"><span>Code d\'au moins 4 chiffres</span><input type="password" inputmode="numeric" autocomplete="off" id="tkz-p1"></label><p class="tkz-err" role="alert"></p><div class="tkz-actions"><button type="submit" class="btn btn-gold">Verrouiller</button></div></form>', 'Code de verrouillage');
    el('tkz-pin').onsubmit = function (e) { e.preventDefault(); var p = el('tkz-p1').value; if (!/^\d{4,8}$/.test(p)) { T.dlg.querySelector('.tkz-err').textContent = '4 à 8 chiffres.'; return; } hash(p).then(function (h) { ls(LOCK, h); T.closeDlg(); T.draw(); T.toast('Code enregistré. Il vous sera demandé à la prochaine ouverture de l\'outil.'); }); };
    el('tkz-p1').focus();
  };
  function lockScreen() {
    var saved = ls(LOCK); if (!saved) return;
    var d = document.createElement('dialog'); d.id = 'tkz-lock'; d.setAttribute('aria-label', 'L\'outil est verrouillé');
    d.innerHTML = '<form class="tkz-dlg-in"><h2>🔒 Verrouillé</h2><label class="tkz-field"><span>Code</span><input type="password" inputmode="numeric" autocomplete="off"></label><p class="tkz-err" role="alert"></p><div class="tkz-actions"><button type="submit" class="btn btn-gold">Déverrouiller</button></div><button type="button" class="tkz-link">J\'ai oublié : retirer le verrou</button></form>';
    document.body.appendChild(d);
    var open = function () { d.close(); d.remove(); T.root.hidden = false; };
    T.root.hidden = true;
    d.addEventListener('cancel', function (e) { e.preventDefault(); });
    d.querySelector('form').onsubmit = function (e) { e.preventDefault(); hash(d.querySelector('input').value).then(function (h) { if (h === saved) open(); else d.querySelector('.tkz-err').textContent = 'Mauvais code.'; }); };
    var forgot = d.querySelector('.tkz-link'), armed = false;
    forgot.onclick = function () { if (!armed) { armed = true; forgot.textContent = 'Appuyez à nouveau : le verrou sera retiré, vos données restent'; return; } ls(LOCK, null); open(); };
    d.showModal();
  }

  // ---------- תזכורת גיבוי ----------
  H.views.push({
    tab: 'home', order: 30, html: function () {
      var S = T.S(); if (T.isDemo() || S.tx.length < 5) return '';
      var t = S.seen.backup || S.seen.later || S.tx.reduce(function (m, x) { return Math.min(m, x.u || Date.now()); }, Date.now());
      return Date.now() - t > 30 * 864e5 ? '<div class="tkz-note">💾 Plus d\'un mois sans sauvegarde. <button type="button" class="tkz-link" data-act="backup">Télécharger maintenant</button><button type="button" class="tkz-link" data-act="later">Me rappeler dans un mois</button></div>' : '';
    }
  });
  H.actions.later = function () { T.S().seen.later = Date.now(); delete T.S().seen.backup; T.save(); T.draw(); };

  // ---------- מודולים והגדרות ----------
  H.views.push({
    tab: 'more', order: 60, html: function () {
      var S = T.S(), sd = T.startDay(), days = ''; for (var i = 1; i <= 28; i++) days += '<option value="' + i + '"' + (i === sd ? ' selected' : '') + '>' + (i === 1 ? '1er du mois (standard)' : i + ' par mois') + '</option>';
      return T.sec('mods', '🧩 Affichage et réglages', 'Ajoutez seulement ce dont vous avez besoin',
        '<label class="tkz-field"><span>Notre mois commence le (jour de paie ou jour de facturation de la carte de crédit)</span><select data-set="startDay">' + days + '</select></label>' +
        H.mods.map(function (m) { return '<label class="tkz-check"><input type="checkbox" data-set="mods.' + m.id + '"' + (T.on(m.id) ? ' checked' : '') + '><span>' + m.name + '<small class="tkz-hint" style="display:block;font-weight:400">' + m.desc + '</small></span></label>'; }).join('') +
        '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="hide" aria-pressed="' + hidden() + '">' + (hidden() ? 'Afficher les montants' : 'Masquer les montants') + '</button><button type="button" class="btn btn-line" data-act="pin">' + (ls(LOCK) ? 'Retirer le code de verrouillage' : 'Verrouiller avec un code') + '</button></div>');
    }
  });
  // בסוף "היום" ו"תקציב": דרך קצרה למצוא עוד יכולות
  ['budget', 'ahead'].forEach(function (tab) { H.views.push({ tab: tab, order: 90, html: function () { return '<button type="button" class="tkz-link" data-act="sec" data-v="mods">+ Plus de fonctions : portefeuilles, fêtes, maasser, gemah et plus</button>'; } }); });
  applyHide(); lockScreen();
})();
