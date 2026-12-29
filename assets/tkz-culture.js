// ניהול תקציב: מודולים לבית הישראלי. חגים לפי הלוח העברי, הכנסות עונתיות, גמ"ח והלוואות, מתנות בשמחות, החזרים, שווי נקי.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, sum = T.sum;
  function dt(d) { return '<bdi dir="ltr">' + (+d.slice(8)) + '.' + (+d.slice(5, 7)) + '.' + d.slice(0, 4) + '</bdi>'; }
  function field(label, g, k, v, type) { return '<label class="tkz-field"><span>' + label + '</span><input type="' + type + '" data-g="' + g + '" data-k="' + k + '" value="' + esc(v) + '"></label>'; }
  function sel(label, g, k, v, list) { return '<label class="tkz-field"><span>' + label + '</span><select data-g="' + g + '" data-k="' + k + '">' + list.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function del(g) { return '<button type="button" class="tkz-link" data-act="del" data-g="' + g + '">למחוק</button>'; }
  function add(g, label) { return '<button type="button" class="btn btn-line" data-act="new" data-g="' + g + '">' + label + '</button>'; }
  function item(r, body) { return '<div class="tkz-item" data-id="' + esc(r.id) + '">' + body + '</div>'; }
  var MONTHS = T.MON.map(function (n, i) { return [i + 1, n]; });

  H.mods.push({ id: 'holidays', name: 'חגים ובין הזמנים', desc: 'תקציב לכל חג לפי הלוח העברי, והפרשה מראש', has: function (S) { return Object.keys(S.flow).some(function (k) { return /^hol_/.test(k) && num(S.flow[k]); }); } });
  H.mods.push({ id: 'seasonal', name: 'קצבאות והכנסות עונתיות', desc: 'מענק, הבראה, משכורת 13: נכנסים לתחזית', has: function (S) { return S.seasonal.length > 0; } });
  H.mods.push({ id: 'loans', name: 'גמ"ח והלוואות בין אנשים', desc: 'למי הלוויתי, ממי לוויתי, ומתי להחזיר', has: function (S) { return S.loans.length > 0; } });
  H.mods.push({ id: 'gifts', name: 'שמחות ומתנות', desc: 'כמה נתנו וכמה קיבלנו, מאיש לאיש', has: function (S) { return S.gifts.length > 0; } });
  H.mods.push({ id: 'refunds', name: 'כסף שמחכים לו', desc: 'החזרים, זיכויים וחובות שמגיעים לנו', has: function (S) { return S.refunds.length > 0; } });
  H.mods.push({ id: 'worth', name: 'שווי נקי', desc: 'כמה יש לנו פחות כמה אנחנו חייבים', has: function (S) { return S.assets.length > 0; } });

  // ---------- חגים ----------
  var HOL = [['tishrei', 'חגי תשרי', 'Tishri', 1], ['chanuka', 'חנוכה', 'Kislev', 25], ['purim', 'פורים', 'Adar', 14], ['pesach', 'פסח', 'Nisan', 15], ['shavuot', 'שבועות', 'Sivan', 6], ['zmanim', 'בין הזמנים / חופש', 'Av', 10]];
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
    HOL.forEach(function (h) { var x = d[h[0]]; if (x && +x.slice(5, 7) === +m.slice(5)) addCharge(+x.slice(8), h[1], amt(h[0]), 'חג'); });
  });
  H.views.push({
    tab: 'ahead', order: 40, mod: 'holidays', html: function () {
      var d = holDates(), S = T.S(), today = T.dnum(T.iso(new Date()));
      var list = HOL.filter(function (h) { return d[h[0]]; }).sort(function (a, b) { return d[a[0]] < d[b[0]] ? -1 : 1; });
      return T.sec('hol', '🕎 חגים ובין הזמנים', sum(HOL, function (h) { return amt(h[0]); }) ? ils(sum(HOL, function (h) { return amt(h[0]) / 12; })) + ' בחודש' : 'להפריש מראש',
        list.map(function (h) {
          var left = Math.max(1, Math.ceil((T.dnum(d[h[0]]) - today) / 30));
          return '<div class="tkz-item"><label class="tkz-field"><span>' + h[1] + ' · ' + dt(d[h[0]]) + '</span><input type="text" inputmode="decimal" class="tkz-num" data-set="flow.hol_' + h[0] + '" value="' + esc(S.flow['hol_' + h[0]] || '') + '" placeholder="תקציב ₪"></label>' + (amt(h[0]) ? '<p class="tkz-hint">כדי להגיע בזמן: ' + ils(amt(h[0]) / left) + ' בחודש, ' + left + ' חודשים.</p>' : '') + '</div>';
        }).join('') + '<p class="tkz-hint">חלק אחד מ-12 מכל תקציבי החגים יורד מהפנוי בכל חודש. אל תרשמו את אותם חגים גם ב"הוצאות שנתיות".</p>');
    }
  });

  // ---------- הכנסות עונתיות ----------
  H.protos.seasonal = function () { return { n: '', a: '', mo: new Date().getMonth() + 1 }; };
  H.charges.push(function (m, addCharge) { if (T.on('seasonal')) T.S().seasonal.forEach(function (r) { if (+r.mo === +m.slice(5)) addCharge(T.startDay(), r.n || 'הכנסה עונתית', -num(r.a), 'הכנסה'); }); });
  H.views.push({
    tab: 'ahead', order: 42, mod: 'seasonal', html: function () {
      var S = T.S();
      return T.sec('seasonal', '🌤️ הכנסות עונתיות', S.seasonal.length ? ils(sum(S.seasonal)) + ' בשנה' : 'מענק, הבראה, משכורת 13',
        S.seasonal.map(function (r) { return item(r, T.field('מה', 'seasonal', 'n', r.n) + '<div class="tkz-cols">' + T.field('סכום', 'seasonal', 'a', r.a, 1) + sel('באיזה חודש', 'seasonal', 'mo', r.mo, MONTHS) + '</div>' + del('seasonal')); }).join('') +
        '<div class="tkz-chips">' + [['מענק לימודים', 8], ['דמי הבראה', 7], ['ביגוד', 7], ['החזר מס', 6]].filter(function (x) { return !S.seasonal.some(function (r) { return r.n === x[0]; }); }).map(function (x) { return '<button type="button" data-act="season" data-v="' + x[0] + '|' + x[1] + '">+ ' + x[0] + '</button>'; }).join('') + '</div>' + add('seasonal', '+ הכנסה עונתית'));
    }
  });
  H.actions.season = function (b, i, v) { if (T.demoCheck()) return; var p = v.split('|'); T.S().seasonal.push({ id: T.uid(), n: p[0], a: '', mo: +p[1] }); T.save(); T.draw(); };

  // ---------- גמ"ח והלוואות ----------
  H.protos.loans = function () { return { who: '', dir: 'lent', a: '', due: '', paid: false }; };
  H.charges.push(function (m, addCharge) { if (T.on('loans')) T.S().loans.forEach(function (l) { if (!l.paid && l.due && T.per(l.due) === m) addCharge(+l.due.slice(8), (l.dir === 'lent' ? 'החזר מ' : 'להחזיר ל') + (l.who || ''), l.dir === 'lent' ? -num(l.a) : num(l.a), l.dir === 'lent' ? 'הכנסה' : 'הלוואה'); }); });
  H.views.push({
    tab: 'ahead', order: 44, mod: 'loans', html: function () {
      var S = T.S(), open = S.loans.filter(function (l) { return !l.paid; }), today = T.iso(new Date());
      return T.sec('loans', '🤲 גמ"ח והלוואות', open.length ? 'חייבים לנו ' + ils(sum(open, function (l) { return l.dir === 'lent' ? l.a : 0; })) + ' · אנחנו ' + ils(sum(open, function (l) { return l.dir === 'lent' ? 0 : l.a; })) : 'בין אנשים',
        S.loans.map(function (l) {
          return item(l, '<div class="tkz-cols">' + sel('סוג', 'loans', 'dir', l.dir, [['lent', 'הלוויתי'], ['borrowed', 'לוויתי']]) + T.field('שם', 'loans', 'who', l.who) + T.field('סכום', 'loans', 'a', l.a, 1) + field('להחזיר עד', 'loans', 'due', l.due, 'date') + '</div><label class="tkz-check"><input type="checkbox" data-g="loans" data-k="paid"' + (l.paid ? ' checked' : '') + '> הוחזר</label>' + (!l.paid && l.due && l.due < today ? '<p class="tkz-hint"><b class="is-bad">המועד עבר</b></p>' : '') + '<button type="button" class="tkz-link" data-act="loandoc">להדפיס אישור הלוואה</button>' + del('loans'));
        }).join('') + add('loans', '+ הלוואה'));
    }
  });
  H.actions.loandoc = function (b, it) {
    var l = T.S().loans.filter(function (x) { return x.id === it.dataset.id; })[0]; if (!l) return;
    var who = esc(l.who) || '____________';
    T.printHtml('<h1>אישור הלוואה</h1><p>אני הח"מ, ' + (l.dir === 'lent' ? who : '____________') + ', מאשר שקיבלתי כהלוואה מאת ' + (l.dir === 'lent' ? '____________' : who) + ' סך ' + ils(num(l.a)) + '.</p><p>ההלוואה תוחזר עד ' + (l.due ? dt(l.due) : '____________') + '.</p><p>תאריך: ____________</p><p>חתימת הלווה: ____________</p><p>עד: ____________ &nbsp; עד: ____________</p><p class="pr-foot">נוסח כללי בלבד. לתוקף הלכתי או משפטי יש להתייעץ.</p>');
  };

  // ---------- שמחות ומתנות ----------
  H.protos.gifts = function () { return { who: '', ev: '', dir: 'gave', a: '', d: T.iso(new Date()) }; };
  H.views.push({
    tab: 'ahead', order: 46, mod: 'gifts', html: function () {
      var S = T.S();
      return T.sec('gifts', '🎁 שמחות ומתנות', S.gifts.length ? S.gifts.length + ' רשומות' : 'כמה לתת הפעם',
        (S.gifts.length ? '<label class="tkz-search"><span class="tkz-sr">חיפוש לפי שם</span><input type="search" data-giftq placeholder="כמה קיבלנו מ..."></label><div data-giftr role="status"></div>' : '') +
        S.gifts.map(function (g) { return item(g, '<div class="tkz-cols">' + T.field('שם', 'gifts', 'who', g.who) + T.field('אירוע', 'gifts', 'ev', g.ev) + sel('', 'gifts', 'dir', g.dir, [['gave', 'נתנו'], ['got', 'קיבלנו']]).replace('<span></span>', '<span>כיוון</span>') + T.field('סכום', 'gifts', 'a', g.a, 1) + '</div>' + del('gifts')); }).join('') + add('gifts', '+ מתנה'));
    }
  });
  T.root.addEventListener('input', function (e) {
    if (!e.target.hasAttribute || !e.target.hasAttribute('data-giftq')) return;
    var q = e.target.value.trim(), list = q ? T.S().gifts.filter(function (g) { return String(g.who).indexOf(q) > -1; }) : [];
    T.view.querySelector('[data-giftr]').innerHTML = list.map(function (g) { return '<div class="tkz-kv"><span>' + esc(g.who) + ' · ' + esc(g.ev) + '</span><b>' + (g.dir === 'got' ? 'קיבלנו ' : 'נתנו ') + ils(num(g.a)) + '</b></div>'; }).join('') || (q ? '<p class="tkz-hint">לא נמצא.</p>' : '');
  });

  // ---------- כסף שמחכים לו ----------
  H.protos.refunds = function () { return { n: '', a: '', due: '' }; };
  H.views.push({
    tab: 'ahead', order: 48, mod: 'refunds', html: function () {
      var S = T.S();
      return T.sec('refunds', '⏳ כסף שמחכים לו', S.refunds.length ? ils(sum(S.refunds)) : 'החזר, זיכוי',
        S.refunds.map(function (r) { return item(r, '<div class="tkz-cols">' + T.field('ממי ועל מה', 'refunds', 'n', r.n) + T.field('סכום', 'refunds', 'a', r.a, 1) + field('צפוי עד', 'refunds', 'due', r.due, 'date') + '</div><button type="button" class="tkz-link" data-act="got">הגיע ✓</button>' + del('refunds')); }).join('') + add('refunds', '+ להוסיף'));
    }
  });
  H.actions.got = function (b, it) { T.undoable('מעולה, נרשם כהכנסה', function (S) { var r = S.refunds.filter(function (x) { return x.id === it.dataset.id; })[0]; S.refunds.splice(S.refunds.indexOf(r), 1); if (num(r.a)) S.tx.push({ id: T.uid(), d: T.iso(new Date()), a: num(r.a), c: 'other', n: r.n, t: 'in' }); }); };

  // ---------- שווי נקי ----------
  H.protos.assets = function () { return { n: '', a: '' }; };
  H.views.push({
    tab: 'ahead', order: 50, mod: 'worth', html: function () {
      var S = T.S(), owe = sum(S.debts, function (d) { return d.bal; }) + sum(S.loans, function (l) { return !l.paid && l.dir === 'borrowed' ? l.a : 0; }), own = sum(S.assets);
      return T.sec('worth', '📊 שווי נקי', ils(own - owe),
        S.assets.map(function (r) { return item(r, '<div class="tkz-cols">' + T.field('מה (חשבון, רכב, קרן)', 'assets', 'n', r.n) + T.field('שווי היום', 'assets', 'a', r.a, 1) + '</div>' + del('assets')); }).join('') + add('assets', '+ נכס') + '<div class="tkz-kv"><span>יש לנו</span><b>' + ils(own) + '</b></div><div class="tkz-kv"><span>חובות והלוואות</span><b>' + ils(owe) + '</b></div><div class="tkz-kv"><span>נשאר</span><b>' + ils(own - owe) + '</b></div>');
    }
  });
})();
