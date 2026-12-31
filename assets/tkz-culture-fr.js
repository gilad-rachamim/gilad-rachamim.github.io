// ניהול תקציב: מודולים לבית הישראלי. חגים לפי הלוח העברי, הכנסות עונתיות, גמ"ח והלוואות, מתנות בשמחות, החזרים, שווי נקי.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, sum = T.sum;
  function dt(d) { return '<bdi dir="ltr">' + (+d.slice(8)) + '.' + (+d.slice(5, 7)) + '.' + d.slice(0, 4) + '</bdi>'; }
  function field(label, g, k, v, type) { return '<label class="tkz-field"><span>' + label + '</span><input type="' + type + '" data-g="' + g + '" data-k="' + k + '" value="' + esc(v) + '"></label>'; }
  function sel(label, g, k, v, list) { return '<label class="tkz-field"><span>' + label + '</span><select data-g="' + g + '" data-k="' + k + '">' + list.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function del(g) { return '<button type="button" class="tkz-link" data-act="del" data-g="' + g + '">Supprimer</button>'; }
  function add(g, label) { return '<button type="button" class="btn btn-line" data-act="new" data-g="' + g + '">' + label + '</button>'; }
  function item(r, body) { return '<div class="tkz-item" data-id="' + esc(r.id) + '">' + body + '</div>'; }
  var MONTHS = T.MON.map(function (n, i) { return [i + 1, n]; });

  H.mods.push({ id: 'holidays', name: 'Fêtes et bein hazmanim', desc: 'Un budget pour chaque fête selon le calendrier hébraïque, mis de côté à l\'avance', has: function (S) { return Object.keys(S.flow).some(function (k) { return /^hol_/.test(k) && num(S.flow[k]); }); } });
  H.mods.push({ id: 'seasonal', name: 'Aides et revenus saisonniers', desc: 'Prime, indemnité de convalescence, 13e salaire : inclus dans les prévisions', has: function (S) { return S.seasonal.length > 0; } });
  H.mods.push({ id: 'loans', name: 'Gemah et prêts personnels', desc: 'À qui j\'ai prêté, qui m\'a prêté, et quand rembourser', has: function (S) { return S.loans.length > 0; } });
  H.mods.push({ id: 'gifts', name: 'Fêtes et cadeaux', desc: 'Combien nous avons donné et reçu, personne par personne', has: function (S) { return S.gifts.length > 0; } });
  H.mods.push({ id: 'refunds', name: 'Sommes que vous attendez', desc: 'Remboursements, avoirs et sommes qui nous sont dues', has: function (S) { return S.refunds.length > 0; } });
  H.mods.push({ id: 'worth', name: 'Valeur nette', desc: 'Ce que nous avons moins ce que nous devons', has: function (S) { return S.assets.length > 0; } });

  // ---------- חגים ----------
  var HOL = [['tishrei', 'Fêtes de Tichri', 'Tishri', 1], ['chanuka', 'Hanoucca', 'Kislev', 25], ['purim', 'Pourim', 'Adar', 14], ['pesach', 'Pessah', 'Nisan', 15], ['shavuot', 'Chavouot', 'Sivan', 6], ['zmanim', 'Bein hazmanim / vacances', 'Av', 10]];
  var dates = null;
  function holDates() {
    if (dates) return dates;
    dates = {};
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      var start = T.dnum(T.iso(new Date()));
      for (var n = start; n < start + 420; n++) {
        var p = {}; f.formatToParts(new Date(n * 864e5 + 432e5)).forEach(function (x) { p[x.type] = x.value; });
        HOL.forEach(function (h) {
          // בשנה מעוברת פורים באדר ב'
          var mon = p.month === 'Adar II' ? 'Adar' : p.month === 'Adar I' ? '' : p.month;
          if (!dates[h[0]] && mon === h[2] && +p.day === h[3]) dates[h[0]] = new Date(n * 864e5).toISOString().slice(0, 10);
        });
      }
    } catch (e) {}
    return dates;
  }
  function amt(id) { return num(T.S().flow['hol_' + id]); }
  H.calc.push(function (c) { if (T.on('holidays') && c.m >= T.nowM()) c.annual += sum(HOL, function (h) { return amt(h[0]) / 12; }); });
  H.charges.push(function (m, addCharge) {
    if (!T.on('holidays')) return;
    var d = holDates();
    // החג יורד בתקופה שבה הוא חל (קניות בשבועיים שלפניו)
    HOL.forEach(function (h) { var x = d[h[0]]; if (x && +x.slice(5, 7) === +m.slice(5)) addCharge(+x.slice(8), h[1], amt(h[0]), 'Fête'); });
  });
  H.views.push({
    tab: 'ahead', order: 40, mod: 'holidays', html: function () {
      var d = holDates(), S = T.S(), today = T.dnum(T.iso(new Date()));
      var list = HOL.filter(function (h) { return d[h[0]]; }).sort(function (a, b) { return d[a[0]] < d[b[0]] ? -1 : 1; });
      return T.sec('hol', '🕎 Fêtes et bein hazmanim', sum(HOL, function (h) { return amt(h[0]); }) ? ils(sum(HOL, function (h) { return amt(h[0]) / 12; })) + ' par mois' : 'Mettre de côté à l\'avance',
        list.map(function (h) {
          var left = Math.max(1, Math.ceil((T.dnum(d[h[0]]) - today) / 30));
          return '<div class="tkz-item"><label class="tkz-field"><span>' + h[1] + ' · ' + dt(d[h[0]]) + '</span><input type="text" inputmode="decimal" class="tkz-num" data-set="flow.hol_' + h[0] + '" value="' + esc(S.flow['hol_' + h[0]] || '') + '" placeholder="Budget ₪"></label>' + (amt(h[0]) ? '<p class="tkz-hint">Pour y arriver à temps : ' + ils(amt(h[0]) / left) + ' par mois, ' + left + ' mois.</p>' : '') + '</div>';
        }).join('') + '<p class="tkz-hint">Un douzième de tous les budgets de fêtes est retiré de votre argent disponible chaque mois. Ne listez pas aussi les mêmes fêtes dans « Dépenses annuelles ».</p>');
    }
  });

  // ---------- הכנסות עונתיות ----------
  H.protos.seasonal = function () { return { n: '', a: '', mo: new Date().getMonth() + 1 }; };
  H.charges.push(function (m, addCharge) { if (T.on('seasonal')) T.S().seasonal.forEach(function (r) { if (+r.mo === +m.slice(5)) addCharge(T.startDay(), r.n || 'Revenus saisonniers', -num(r.a), 'Insertion'); }); });
  H.views.push({
    tab: 'ahead', order: 42, mod: 'seasonal', html: function () {
      var S = T.S();
      return T.sec('seasonal', '🌤️ Revenus saisonniers', S.seasonal.length ? ils(sum(S.seasonal)) + ' par an' : 'Subvention, prime de convalescence, 13e salaire',
        S.seasonal.map(function (r) { return item(r, T.field('Élément', 'seasonal', 'n', r.n) + '<div class="tkz-cols">' + T.field('Montant', 'seasonal', 'a', r.a, 1) + sel('Quel mois', 'seasonal', 'mo', r.mo, MONTHS) + '</div>' + del('seasonal')); }).join('') +
        '<div class="tkz-chips">' + [['Subvention pour fournitures scolaires', 8], ['la prime de convalescence', 7], ['Vêtements', 7], ['Remboursement d\'impôt', 6]].filter(function (x) { return !S.seasonal.some(function (r) { return r.n === x[0]; }); }).map(function (x) { return '<button type="button" data-act="season" data-v="' + x[0] + '|' + x[1] + '">+ ' + x[0] + '</button>'; }).join('') + '</div>' + add('seasonal', '+ Revenu saisonnier'));
    }
  });
  H.actions.season = function (b, i, v) { if (T.demoCheck()) return; var p = v.split('|'); T.S().seasonal.push({ id: T.uid(), n: p[0], a: '', mo: +p[1] }); T.save(); T.draw(); };

  // ---------- גמ"ח והלוואות ----------
  H.protos.loans = function () { return { who: '', dir: 'lent', a: '', due: '', paid: false }; };
  H.charges.push(function (m, addCharge) { if (T.on('loans')) T.S().loans.forEach(function (l) { if (!l.paid && l.due && T.per(l.due) === m) addCharge(+l.due.slice(8), (l.dir === 'lent' ? 'Remboursement de ' : 'Rembourser ') + (l.who || ''), l.dir === 'lent' ? -num(l.a) : num(l.a), l.dir === 'lent' ? 'Insertion' : 'Prêt'); }); });
  H.views.push({
    tab: 'ahead', order: 44, mod: 'loans', html: function () {
      var S = T.S(), open = S.loans.filter(function (l) { return !l.paid; }), today = T.iso(new Date());
      return T.sec('loans', '🤲 Gemah et prêts', open.length ? 'On nous doit ' + ils(sum(open, function (l) { return l.dir === 'lent' ? l.a : 0; })) + ' · nous devons ' + ils(sum(open, function (l) { return l.dir === 'lent' ? 0 : l.a; })) : 'Entre particuliers',
        S.loans.map(function (l) {
          return item(l, '<div class="tkz-cols">' + sel('Type', 'loans', 'dir', l.dir, [['lent', 'J\'ai prêté'], ['borrowed', 'J\'ai emprunté']]) + T.field('Prénom', 'loans', 'who', l.who) + T.field('Montant', 'loans', 'a', l.a, 1) + field('Rembourser avant le', 'loans', 'due', l.due, 'date') + '</div><label class="tkz-check"><input type="checkbox" data-g="loans" data-k="paid"' + (l.paid ? ' checked' : '') + '> Remboursé</label>' + (!l.paid && l.due && l.due < today ? '<p class="tkz-hint"><b class="is-bad">En retard</b></p>' : '') + '<button type="button" class="tkz-link" data-act="loandoc">Imprimer une reconnaissance de dette</button>' + del('loans'));
        }).join('') + add('loans', '+ Prêt'));
    }
  });
  H.actions.loandoc = function (b, it) {
    var l = T.S().loans.filter(function (x) { return x.id === it.dataset.id; })[0]; if (!l) return;
    var who = esc(l.who) || '____________';
    T.printHtml('<h1>Reconnaissance de dette</h1><p>Je soussigné(e), ' + (l.dir === 'lent' ? who : '____________') + ', confirme avoir reçu en prêt de ' + (l.dir === 'lent' ? '____________' : who) + ' la somme de ' + ils(num(l.a)) + '.</p><p>Le prêt sera remboursé au plus tard le ' + (l.due ? dt(l.due) : '____________') + '.</p><p>Date : ____________</p><p>Signature de l\'emprunteur : ____________</p><p>Témoin : ____________ &nbsp; Témoin : ____________</p><p class="pr-foot">Formulation générale uniquement. Pour la validité halakhique ou juridique, demandez conseil.</p>');
  };

  // ---------- שמחות ומתנות ----------
  H.protos.gifts = function () { return { who: '', ev: '', dir: 'gave', a: '', d: T.iso(new Date()) }; };
  H.views.push({
    tab: 'ahead', order: 46, mod: 'gifts', html: function () {
      var S = T.S();
      return T.sec('gifts', '🎁 Fêtes et cadeaux', S.gifts.length ? S.gifts.length + ' saisies' : 'Combien donner cette fois',
        (S.gifts.length ? '<label class="tkz-search"><span class="tkz-sr">Rechercher par nom</span><input type="search" data-giftq placeholder="Combien avons-nous reçu de..."></label><div data-giftr role="status"></div>' : '') +
        S.gifts.map(function (g) { return item(g, '<div class="tkz-cols">' + T.field('Prénom', 'gifts', 'who', g.who) + T.field('Occasion', 'gifts', 'ev', g.ev) + sel('', 'gifts', 'dir', g.dir, [['gave', 'Donné'], ['got', 'Reçu']]).replace('<span></span>', '<span>Sens</span>') + T.field('Montant', 'gifts', 'a', g.a, 1) + '</div>' + del('gifts')); }).join('') + add('gifts', '+ Cadeau'));
    }
  });
  T.root.addEventListener('input', function (e) {
    if (!e.target.hasAttribute || !e.target.hasAttribute('data-giftq')) return;
    var q = e.target.value.trim(), list = q ? T.S().gifts.filter(function (g) { return String(g.who).indexOf(q) > -1; }) : [];
    T.view.querySelector('[data-giftr]').innerHTML = list.map(function (g) { return '<div class="tkz-kv"><span>' + esc(g.who) + ' · ' + esc(g.ev) + '</span><b>' + (g.dir === 'got' ? 'Nous avons reçu ' : 'Nous avons donné ') + ils(num(g.a)) + '</b></div>'; }).join('') || (q ? '<p class="tkz-hint">Introuvable.</p>' : '');
  });

  // ---------- כסף שמחכים לו ----------
  H.protos.refunds = function () { return { n: '', a: '', due: '' }; };
  H.views.push({
    tab: 'ahead', order: 48, mod: 'refunds', html: function () {
      var S = T.S();
      return T.sec('refunds', '⏳ Sommes que vous attendez', S.refunds.length ? ils(sum(S.refunds)) : 'Remboursement, avoir',
        S.refunds.map(function (r) { return item(r, '<div class="tkz-cols">' + T.field('De qui et pour quoi', 'refunds', 'n', r.n) + T.field('Montant', 'refunds', 'a', r.a, 1) + field('Attendu avant le', 'refunds', 'due', r.due, 'date') + '</div><button type="button" class="tkz-link" data-act="got">Reçu ✓</button>' + del('refunds')); }).join('') + add('refunds', '+ Ajouter'));
    }
  });
  H.actions.got = function (b, it) { T.undoable('Parfait, enregistré comme revenu', function (S) { var r = S.refunds.filter(function (x) { return x.id === it.dataset.id; })[0]; S.refunds.splice(S.refunds.indexOf(r), 1); if (num(r.a)) S.tx.push({ id: T.uid(), d: T.iso(new Date()), a: num(r.a), c: 'other', n: r.n, t: 'in' }); }); };

  // ---------- שווי נקי ----------
  H.protos.assets = function () { return { n: '', a: '' }; };
  H.views.push({
    tab: 'ahead', order: 50, mod: 'worth', html: function () {
      var S = T.S(), owe = sum(S.debts, function (d) { return d.bal; }) + sum(S.loans, function (l) { return !l.paid && l.dir === 'borrowed' ? l.a : 0; }), own = sum(S.assets);
      return T.sec('worth', '📊 Valeur nette', ils(own - owe),
        S.assets.map(function (r) { return item(r, '<div class="tkz-cols">' + T.field('Quoi (compte, voiture, fonds)', 'assets', 'n', r.n) + T.field('Valeur aujourd\'hui', 'assets', 'a', r.a, 1) + '</div>' + del('assets')); }).join('') + add('assets', '+ Actif') + '<div class="tkz-kv"><span>Nous avons</span><b>' + ils(own) + '</b></div><div class="tkz-kv"><span>Dettes et prêts</span><b>' + ils(owe) + '</b></div><div class="tkz-kv"><span>Reste</span><b>' + ils(own - owe) + '</b></div>');
    }
  });
})();
