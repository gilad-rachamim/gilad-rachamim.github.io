// ניהול תקציב: יומיומי. פיצול קנייה, כיסוי חריגה, העברת יתרה, תקציב לפי היסטוריה, ארנקים, תגיות ותקציב אירוע, מעשר.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, sum = T.sum;
  function opts(list, cur, label) { return list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === cur ? ' selected' : '') + '>' + esc(label ? label(x) : x.n) + '</option>'; }).join(''); }

  H.mods.push({ id: 'rollover', name: 'Enveloppes : le solde est reporté au mois suivant', desc: 'Ce qui n\'est pas dépensé dans une catégorie est ajouté au mois suivant', has: function (S) { return S.cats.some(function (c) { return c.roll; }); } });
  H.mods.push({ id: 'wallets', name: 'Portefeuilles et espèces', desc: 'Le montant dans chaque portefeuille, compte ou caisse', has: function (S) { return S.wallets.length > 0; } });
  H.mods.push({ id: 'tags', name: 'Étiquettes et budget d\'événement', desc: 'Voyage, travaux, mariage : un plafond de dépenses et un suivi séparé', has: function (S) { return S.events.length > 0 || S.tx.some(function (t) { return t.tag; }); } });
  H.mods.push({ id: 'maaser', name: 'Maasser ou houmach (dîme ou cinquième)', desc: 'Combien mettre de côté sur le revenu et combien a déjà été donné', has: function () { return false; } });

  // ---------- העברות בין קטגוריות ומעטפות ----------
  function moved(id, m) { return sum(T.S().moves, function (v) { return v.kind || v.m !== m ? 0 : (v.to === id ? v.a : 0) - (v.from === id ? v.a : 0); }); }
  H.bud.push(function (k, m) { return num(k.b) ? moved(k.id, m) : 0; });
  H.bud.push(function (k, m) {
    var S = T.S(); if (!num(k.b) || !k.roll || !k.rollFrom || !T.on('rollover')) return 0;
    var carry = 0, p = k.rollFrom, guard = 0;
    while (p < m && guard++ < 60) {
      var spent = 0;
      S.tx.forEach(function (t) { if (t.t !== 'in' && !t.inst && !t.fixed && !t.skip && T.per(t.d) === p) T.parts(t).forEach(function (x) { if (T.catById(x.c).id === k.id) spent += num(x.a); }); });
      carry = carry + num(k.b) + moved(k.id, p) - spent; p = T.addM(p, 1);
    }
    return T.r2(carry);
  });
  H.draw.push(function (k) {
    if (!T.on('rollover') || !num(k.b)) return '';
    return '<label class="tkz-check"><input type="checkbox" data-act="roll"' + (k.roll ? ' checked' : '') + '> Le solde est reporté au mois suivant</label>';
  });
  H.actions.roll = function (b, item) {
    var k = T.catById(item.dataset.id); k.roll = b.checked; k.rollFrom = b.checked ? T.nowM() : ''; T.save(); T.draw();
  };
  H.actions.cover = function (b, item, id) {
    var S = T.S(), m = T.month(), c = T.calc(m), k = T.catById(id), over = Math.ceil((c.cats[id] || 0) - T.bud(k, m));
    var from = S.cats.filter(function (x) { return x.id !== id && num(x.b) && T.bud(x, m) - (c.cats[x.id] || 0) >= 1; });
    if (!from.length) { T.toast('Aucune catégorie n\'a d\'argent restant. Vous pouvez augmenter le budget dans l\'onglet « Budget ».'); return; }
    var left = function (x) { return T.bud(x, m) - (c.cats[x.id] || 0); };
    from.sort(function (a, z) { return left(z) - left(a); });
    T.openDlg('<h2>Couvrir ' + ils(over) + ' sur ' + esc(k.n) + '</h2><label class="tkz-field"><span>Depuis quelle catégorie</span><select id="tkz-from">' + opts(from, from[0].id, function (x) { return x.n + ' (reste : ' + T.ilsT(left(x)) + ')'; }) + '</select></label><div class="tkz-actions"><button type="button" class="btn btn-gold" id="tkz-cv">Déplacer</button></div>', 'Couvrir le dépassement');
    document.getElementById('tkz-cv').onclick = function () {
      var f = T.catById(document.getElementById('tkz-from').value), a = Math.min(over, Math.floor(left(f)));
      T.closeDlg(); T.undoable('Déplacé ' + T.ilsT(a) + ' ✓', function (s) { s.moves.push({ id: T.uid(), m: m, from: f.id, to: id, a: a }); });
    };
  };

  // ---------- תקציב לפי שלושת החודשים האחרונים ----------
  function history() {
    var S = T.S(), ms = [1, 2, 3].map(function (i) { return T.calc(T.addM(T.nowM(), -i)); }).filter(function (c) { return c.spent > 0; });
    if (!ms.length) return null;
    return S.cats.map(function (k) {
      var v = ms.map(function (c) { return c.cats[k.id] || 0; }).sort(function (a, b) { return a - b; });
      var med = v.length === 2 ? (v[0] + v[1]) / 2 : v[Math.floor(v.length / 2)];
      return { id: k.id, n: k.n, old: num(k.b), a: Math.ceil(med / 10) * 10, months: ms.length };
    }).filter(function (x) { return x.a > 0 && x.a !== x.old; });
  }
  H.views.push({ tab: 'budget', order: 10, html: function () { var h = history(); return h && h.length && !T.isDemo() ? '<div class="tkz-card"><h2>Un budget basé sur votre historique</h2><p class="tkz-hint">Le montant médian de chaque catégorie sur les derniers ' + h[0].months + ' mois.</p><button type="button" class="btn btn-line" data-act="hist">Afficher la suggestion</button></div>' : ''; } });
  H.actions.hist = function () {
    var h = history(); if (!h) return;
    T.openDlg('<h2>La suggestion</h2>' + h.map(function (x) { return '<div class="tkz-kv"><span>' + esc(x.n) + '</span><span>' + (x.old ? ils(x.old) + ' ← ' : '') + '<b>' + ils(x.a) + '</b></span></div>'; }).join('') + '<div class="tkz-actions"><button type="button" class="btn btn-gold" id="tkz-hok">Utiliser</button></div>', 'Budget suggéré');
    document.getElementById('tkz-hok').onclick = function () { T.closeDlg(); T.undoable('Budget mis à jour ✓', function (S) { h.forEach(function (x) { S.cats.forEach(function (k) { if (k.id === x.id) k.b = String(x.a); }); }); }); };
  };

  // ---------- טופס ההוצאה: פיצול, פריסה, ארנק, תגית ----------
  H.form.push({
    html: function (t) {
      var S = T.S(), h = '';
      var extra = t && t.parts ? t.parts.slice(1) : [];
      h += '<details class="tkz-more"' + (extra.length ? ' open' : '') + '><summary class="tkz-link">Répartir entre catégories ou en mensualités</summary>';
      for (var i = 0; i < 2; i++) h += '<div class="tkz-cols"><label class="tkz-field"><span>Partie supplémentaire ' + (i + 1) + ' : catégorie</span><select name="pc' + i + '"><option value="">Aucune</option>' + opts(S.cats, extra[i] && extra[i].c) + '</select></label><label class="tkz-field"><span>Montant de la partie</span><input name="pa' + i + '" type="text" inputmode="decimal" class="tkz-num" value="' + esc(extra[i] ? extra[i].a : '') + '"></label></div>';
      if (!t) h += '<label class="tkz-field"><span>Nombre de mensualités (à répartir sur plusieurs mois)</span><input name="np" type="text" inputmode="numeric" class="tkz-num" placeholder="1"></label>';
      h += '</details>';
      if (T.on('wallets') && S.wallets.length) h += '<label class="tkz-field"><span>Payé depuis</span><select name="w"><option value="">Peu importe</option>' + opts(S.wallets, t && t.w) + '</select></label>';
      if (T.on('tags')) h += '<label class="tkz-field"><span>Étiquette ou événement (facultatif)</span><input name="tag" maxlength="30" list="tkz-tags" value="' + esc(t && t.tag || '') + '"></label><datalist id="tkz-tags">' + S.events.map(function (e) { return '<option value="' + esc(e.n) + '">'; }).join('') + '</datalist>';
      return h;
    },
    save: function (rec, f) {
      var extra = [];
      [0, 1].forEach(function (i) { var c = f['pc' + i].value, a = T.r2(num(f['pa' + i].value)); if (c && a) extra.push({ c: c, a: a }); });
      if (extra.length) {
        var rest = T.r2(rec.a - sum(extra));
        if (rest < 0) return 'Les parties dépassent le montant total.';
        rec.parts = [{ c: rec.c, a: rest }].concat(extra);
      }
      if (f.w && f.w.value) rec.w = f.w.value;
      if (f.tag && f.tag.value.trim()) rec.tag = f.tag.value.trim();
      var n = f.np ? Math.round(num(f.np.value)) : 1;
      if (n > 1 && rec.t === 'out') {
        if (extra.length) return 'Vous pouvez répartir entre catégories ou en mensualités, mais pas les deux.';
        var p = { id: T.uid(), n: rec.n || T.catById(rec.c).n, total: String(rec.a), count: String(Math.min(120, n)), first: T.per(rec.d), day: String(+rec.d.slice(8)) };
        T.S().inst.push(p); rec.inst = p.id;
      }
    }
  });

  // ---------- ארנקים ----------
  function balance(w) {
    var S = T.S();
    return num(w.start) + sum(S.tx, function (t) { return t.w !== w.id ? 0 : t.t === 'in' ? num(t.a) : -num(t.a); }) + sum(S.moves, function (v) { return v.kind !== 'w' ? 0 : (v.to === w.id ? v.a : 0) - (v.from === w.id ? v.a : 0); });
  }
  H.balance = balance;
  H.protos.wallets = function () { return { n: '', start: '' }; };
  H.views.push({
    tab: 'budget', order: 20, mod: 'wallets', html: function () {
      var S = T.S();
      return T.sec('wallets', '👛 Portefeuilles et espèces', S.wallets.length ? ils(sum(S.wallets, balance)) : 'Espèces, banque, caisse',
        S.wallets.map(function (w) { return '<div class="tkz-item" data-id="' + esc(w.id) + '"><div class="tkz-cols">' + T.field('Nom du portefeuille', 'wallets', 'n', w.n) + T.field('Montant de départ', 'wallets', 'start', w.start, 1) + '</div><div class="tkz-kv"><span>Actuel</span><b>' + ils(balance(w), true) + '</b></div><button type="button" class="tkz-link" data-act="del" data-g="wallets">Supprimer</button></div>'; }).join('') +
        '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="new" data-g="wallets">+ Portefeuille</button>' + (S.wallets.length > 1 ? '<button type="button" class="btn btn-line" data-act="transfer">Transfert entre portefeuilles (retrait d\'espèces)</button>' : '') + '</div>');
    }
  });
  H.actions.transfer = function () {
    var w = T.S().wallets;
    T.openDlg('<h2>Transfert entre portefeuilles</h2><label class="tkz-field"><span>De</span><select id="tkz-wf">' + opts(w, w[0].id) + '</select></label><label class="tkz-field"><span>Vers</span><select id="tkz-wt">' + opts(w, w[1].id) + '</select></label><label class="tkz-field"><span>Montant</span><input id="tkz-wa" inputmode="decimal" class="tkz-num"></label><div class="tkz-actions"><button type="button" class="btn btn-gold" id="tkz-wok">Transférer</button></div>', 'Transfert entre portefeuilles');
    document.getElementById('tkz-wok').onclick = function () {
      var v = function (i) { return document.getElementById(i).value; }, a = num(v('tkz-wa'));
      if (!a || v('tkz-wf') === v('tkz-wt')) return;
      T.closeDlg(); T.undoable('Transféré ✓', function (S) { S.moves.push({ id: T.uid(), kind: 'w', from: v('tkz-wf'), to: v('tkz-wt'), a: a, d: T.iso(new Date()) }); });
    };
  };

  // ---------- אירועים (תקציב לפי תגית) ----------
  H.protos.events = function () { return { n: '', cap: '' }; };
  H.views.push({
    tab: 'budget', order: 30, mod: 'tags', html: function () {
      var S = T.S();
      return T.sec('events', '🏷️ Budget d\'événement', S.events.length ? S.events.length + ' événements' : 'Voyage, fête, rénovation',
        '<p class="tkz-hint">Ajoutez une étiquette à une dépense (avec le même nom), et elle sera comptée ici.</p>' + S.events.map(function (e) {
          var spent = sum(S.tx, function (t) { return e.n && t.tag === e.n && t.t !== 'in' ? t.a : 0; }), cap = num(e.cap);
          return '<div class="tkz-item" data-id="' + esc(e.id) + '"><div class="tkz-cols">' + T.field('Nom (l\'étiquette)', 'events', 'n', e.n) + T.field('Plafond', 'events', 'cap', e.cap, 1) + '</div>' + T.bar(spent, cap || spent, cap && spent > cap ? 'var(--tkz-bad)' : '') + '<p class="tkz-hint">Dépensé ' + ils(spent) + (cap ? (spent > cap ? ', <b class="is-bad">dépassement de ' + ils(spent - cap) + '</b>' : ', reste : ' + ils(cap - spent)) : '') + '</p><button type="button" class="tkz-link" data-act="del" data-g="events">Supprimer</button></div>';
        }).join('') + '<button type="button" class="btn btn-line" data-act="new" data-g="events">+ Événement</button>');
    }
  });

  // ---------- מעשר / חומש ----------
  function ms() { var m = T.S().maaser || {}; return { pct: num(m.pct) || 10, ded: num(m.ded), from: m.from || T.nowM() }; }
  function month(m) {
    var S = T.S(), o = ms(), inc = sum(S.inc) + sum(S.tx, function (t) { return t.t === 'in' && T.per(t.d) === m ? t.a : 0; });
    var given = 0;
    S.tx.forEach(function (t) { if (t.t !== 'in' && T.per(t.d) === m) T.parts(t).forEach(function (p) { if (p.c === 'tzedaka') given += num(p.a); }); });
    return { due: Math.max(0, inc - o.ded) * o.pct / 100, given: given };
  }
  // מה שעוד לא ניתן החודש נשמר בצד; מה שניתן כבר נספר בהוצאות
  H.calc.push(function (c) { if (T.on('maaser')) { var x = month(c.m); c.maaser = T.r2(Math.max(0, x.due - x.given)); } });
  H.views.push({
    tab: 'budget', order: 40, mod: 'maaser', html: function () {
      var o = ms(), m = T.month(), x = month(m), p = o.from, owe = 0, g = 0;
      while (p <= m && g++ < 120) { var y = month(p); owe += y.due - y.given; p = T.addM(p, 1); }
      return T.sec('maaser', '🤝 ' + (o.pct === 20 ? 'Hachomesh (un cinquième)' : 'Maasser (dîme)'), owe > 0 ? 'Reste à donner ' + ils(owe) : 'À jour ✓',
        '<div class="tkz-cols"><label class="tkz-field"><span>Combien mettre de côté</span><select data-set="maaser.pct"><option value="10"' + (o.pct === 10 ? ' selected' : '') + '>Maasser (10 %)</option><option value="20"' + (o.pct === 20 ? ' selected' : '') + '>Homech (20 %)</option></select></label><label class="tkz-field"><span>Déductions mensuelles sur le revenu</span><input type="text" inputmode="decimal" class="tkz-num" data-set="maaser.ded" value="' + esc(o.ded || '') + '"></label></div>' +
        '<div class="tkz-kv"><span>À mettre de côté ce mois-ci</span><b>' + ils(x.due) + '</b></div><div class="tkz-kv"><span>Donné ce mois-ci (catégorie tzedaka)</span><b>' + ils(x.given) + '</b></div><div class="tkz-kv"><span>' + (owe >= 0 ? 'Total restant à donner' : 'Total donné au-delà de') + '</span><b>' + ils(Math.abs(owe)) + '</b></div><p class="tkz-hint">Ce qu\'il faut déduire du revenu avant de mettre de côté : demandez à un rav. Le montant non encore donné est retiré de votre argent disponible.</p>');
    }
  });
})();
