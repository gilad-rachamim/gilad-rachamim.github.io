// ניהול תקציב משפחתי (/kesef/taktziv/). הכול במכשיר: localStorage, מפתח kesef-tkz. שום מספר לא נשלח לשום מקום.
// הגרסה הקודמת (kesef-taktziv) מועתקת פעם אחת ונשארת כמו שהיא. הדפים בשפות אחרות עדיין משתמשים ב-kesef.js.
(function () {
  'use strict';
  var root = document.getElementById('tkz');
  if (!root) return;

  var KEY = 'kesef-tkz';
  var XLSX_URL = '/assets/vendor/xlsx/xlsx-0.18.5.full.min.js';
  var MON = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  // מזהה, שם, סמל, אחוז מוצע, מילים לזיהוי בייבוא
  var DEF = [
    ['food', 'Épicerie et alimentation', '🛒', 34, /שופרסל|רמי לוי|ויקטורי|יוחננוף|אושר עד|מגה|טיב טעם|יינות ביתן|חצי חינם|קרפור|סופר(?!.?פארם)|מכולת|מינימרקט|AM:PM|פרש מרקט|קשת טעמים|נתיב החסד|ירקות|פירות|מאפי|קצביי?ה|אטליז|מזון/i],
    ['car', 'Voiture et transports', '🚗', 14, /(?:^|[^א-ת])(?:פז|אלון|אגד|ten(?![a-z]))|דלק|סונול|yellow|מוסך|חניון|פנגו|סלופארק|cellopark|pango|כביש 6|רב.?קו|רכבת|מטרופולין|אפיקים|gett|yango|מונית|קווים|תחבורה/i],
    ['kids', 'Enfants et études', '🧒', 12, /צהרון|בית ספר|ביה"ס|חוג|קייטנ|צעצוע|טויס|toys|ספרים|סטימצקי|מכללה|אוניברסיט|מעון|חינוך|ילדים/i],
    ['home', 'Logement et factures', '🏠', 10, /חשמל|תאגיד|(?:^|[^א-ת])(?:מים|מי [א-ת]|גז(?![א-ת]))|ארנונה|עיריי|מועצה|ועד בית|איקאה|ikea|\bace\b|הום סנטר|באג|טמבור|ריהוט|max stock|מקס סטוק/i],
    ['health', 'Santé et pharmacie', '💊', 7, /מכבי|כללית|מאוחדת|לאומית|פארם|בית מרקחת|אופטיק|רופא|מרפא|שיניים|בריאות/i],
    ['subs', 'Téléphone, internet et abonnements', '📱', 6, /פרטנר|סלקום|(?:^|[^א-ת])הוט|\bhot\b|בזק|גולן|\byes\b|נטפליקס|netflix|spotify|ספוטיפיי|apple|google|youtube|disney|icloud|microsoft|openai|claude|chatgpt|מנוי|כושר/i],
    ['fun', 'Loisirs et restaurants', '🍕', 8, /מסעד|קפה|ארומה|גרג|פיצ|בורגר|מקדונלד|שווארמה|פלאפל|סושי|wolt|וולט|תן ביס|10bis|cibus|סינמה|קולנוע|מלון|booking|airbnb|בילוי/i],
    ['clothes', 'Vêtements et chaussures', '👕', 5, /קסטרו|פוקס|fox|h&m|zara|זארה|טרמינל|גולף|רנואר|נעלי|shoes|הודיס|מנגו|next|ביגוד/i],
    ['gifts', 'Cadeaux et événements', '🎁', 2, /מתנה|פרחים|אולם|קייטרינג/i],
    ['tzedaka', 'Tsedaka et maasser', '🤝', 0, /צדקה|תרומה|עמותת|מעשר|בית כנסת|ישיבה|כולל/i],
    ['other', 'Divers', '📦', 2, /aliexpress|עלי אקספרס|amazon|אמזון|ebay|shein|temu|paypal/i]
  ];
  var FIXED_IDEAS = ['Loyer / prêt immobilier', 'Arnona (taxe foncière)', 'Électricité', 'Eau et gaz', 'Téléphone et internet', 'Assurances', 'Crèche / garderie périscolaire', 'Cotisation du syndic', 'Remboursement de prêt', 'Activités périscolaires'];

  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
  var view = $('#tkz-view'), dlg = document.getElementById('tkz-dlg'), toastEl = document.getElementById('tkz-toast');
  var sent = {};
  function used(a) { if (sent[a]) return; sent[a] = 1; if (window.toolUsed) window.toolUsed('taktziv', { action: a }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { if (typeof v === 'number') return isFinite(v) ? v : 0; var s = String(v == null ? '' : v).replace(/\u2212/g, '-').replace(/[^\d.\-]/g, ''); if (/\d-$/.test(s)) s = '-' + s.slice(0, -1); var n = parseFloat(s); return isFinite(n) ? n : 0; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function ils(n, dec) { var neg = n < -0.004, a = Math.abs(n); return '<bdi dir="ltr">' + (neg ? '-' : '') + '₪' + a.toLocaleString('fr-FR', { maximumFractionDigits: dec ? 2 : 0 }) + '</bdi>'; }
  function ilsT(n) { return (n < 0 ? '-' : '') + '₪' + Math.abs(Math.round(n)).toLocaleString('fr-FR'); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  // ---------- מנוע תקופה: "חודש" יכול להתחיל ביום המשכורת ----------
  function startDay() { var d = S && +S.startDay; return d >= 2 && d <= 28 ? d : 1; }
  function per(d) { var m = d.slice(0, 7); return +d.slice(8, 10) < startDay() ? addM(m, -1) : m; }
  function nowM() { return per(iso(new Date())); }
  function dayIn(m, day) { var sd = startDay(), mm = day < sd ? addM(m, 1) : m; return mm + '-' + pad(Math.min(Math.max(1, day), dim(mm))); }
  function range(m) { var a = m + '-' + pad(startDay()), e = new Date(+addM(m, 1).slice(0, 4), +addM(m, 1).slice(5) - 1, startDay() - 1); return [a, iso(e)]; }
  function dnum(d) { return Math.round(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)) / 864e5); }
  function dShort(d) { return (+d.slice(8)) + '.' + (+d.slice(5, 7)); }
  function pTitle(m) { if (startDay() === 1) return mName(m); var r = range(m); return mName(m) + ' <small><bdi dir="ltr">' + dShort(r[0]) + '–' + dShort(r[1]) + '</bdi></small>'; }
  function addM(m, k) { var p = m.split('-'); var d = new Date(+p[0], +p[1] - 1 + k, 1); return iso(d).slice(0, 7); }
  function mName(m) { var p = m.split('-'); return MON[+p[1] - 1] + ' ' + p[0]; }
  function dim(m) { var p = m.split('-'); return new Date(+p[0], +p[1], 0).getDate(); }
  function sum(list, f) { return (list || []).reduce(function (s, x) { return s + num(f ? f(x) : x.a); }, 0); }
  function nameKey(n) { return String(n || '').toLowerCase().replace(/\s+[\d*#]+\s*$/, '').replace(/[\s"'׳״.\-]+/g, ' ').trim(); }
  function store(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }

  // ---------- מצב ----------
  function defCats() { return DEF.map(function (d) { return { id: d[0], n: d[1], i: d[2], b: '' }; }); }
  var LISTS = ['inc', 'fix', 'cats', 'tx', 'goals', 'debts', 'annual', 'seasonal', 'inst', 'rules', 'moves', 'wallets', 'events', 'loans', 'gifts', 'refunds', 'assets'];
  function empty() { var e = { v: 2, maaser: {}, cats: defCats(), save: '', snap: {}, map: {}, since: 0, startDay: 1, mods: {}, del: {}, seen: {}, flow: {}, su: 0 }; LISTS.forEach(function (k) { if (!e[k]) e[k] = []; }); return e; }
  function normalize(s) {
    var e = empty();
    Object.keys(e).forEach(function (k) { if (s[k] === undefined || s[k] === null || (Array.isArray(e[k]) && !Array.isArray(s[k]))) s[k] = e[k]; });
    if (!s.cats.length) s.cats = defCats();
    ['mods', 'del', 'seen', 'flow', 'snap', 'map', 'maaser'].forEach(function (k) { if (typeof s[k] !== 'object') s[k] = {}; });
    s.v = 2;
    return s;
  }
  // התקציב מהגרסה הקודמת של הדף: הכנסות, קבועות, "הוצאנו עד היום", חיסכון ותכנון לפי קטגוריות האשראי
  function migrate() {
    var o = store('kesef-taktziv');
    if (!o) return null;
    var filled = function (l) { return (l || []).filter(function (r) { return num(r.a); }); };
    var inc = filled(o.in), fix = filled(o.fix);
    var planned = Object.keys(o.plan || {}).some(function (n) { return num(o.plan[n]); });
    if (!inc.length && !fix.length && !num(o.spent) && !num(o.save) && !planned) return null;
    var s = empty();
    s.inc = inc.map(function (r) { return { id: uid(), n: r.n || 'Insertion', a: String(r.a) }; });
    s.fix = fix.map(function (r) { return { id: uid(), n: r.n || 'Charge fixe', a: String(r.a) }; });
    s.save = o.save || '';
    if (num(o.spent)) s.tx.push({ id: uid(), d: iso(new Date()), a: r2(num(o.spent)), c: 'other', n: 'Dépenses saisies dans la version précédente', t: 'out' });
    Object.keys(o.plan || {}).forEach(function (name) {
      if (!num(o.plan[name])) return;
      var id = catOf(name), c = s.cats.filter(function (x) { return x.id === id; })[0];
      if (c && id !== 'other') c.b = String(num(c.b) + num(o.plan[name]));
      else s.cats.push({ id: uid(), n: name, i: '🏷️', b: String(num(o.plan[name])) });
    });
    s.migrated = 1;
    return s;
  }
  function demo() {
    var s = empty(), m = nowM(), today = new Date().getDate();
    s.inc = [{ id: 'i1', n: 'Salaire', a: '11500' }, { id: 'i2', n: 'Salaire du conjoint', a: '8200' }, { id: 'i3', n: 'Allocations familiales', a: '460' }];
    s.fix = [{ id: 'f1', n: 'Loyer', a: '5200' }, { id: 'f2', n: 'Arnona (taxe foncière), électricité et eau', a: '980' }, { id: 'f3', n: 'Assurances', a: '420' }, { id: 'f4', n: 'Maternelle et garderie du soir', a: '2300' }, { id: 'f5', n: 'Téléphone et internet', a: '190' }];
    s.save = '800';
    var bud = { food: 2700, car: 900, kids: 500, home: 300, health: 250, subs: 100, fun: 350, clothes: 300, gifts: 400, tzedaka: 500, other: 100 };
    s.cats.forEach(function (c) { c.b = String(bud[c.id] || ''); });
    var list = [['food', 'Shufersal', 640], ['car', 'delek (carburant)', 320], ['food', 'yarkan (marchand de légumes)', 145], ['fun', 'pitzah (pizza)', 118], ['health', 'Pharmacie', 86], ['food', 'Rami Levy', 872], ['kids', 'Fournitures d\'activités', 160], ['subs', 'Netflix', 55], ['fun', 'Aroma', 46], ['car', 'Parking', 32], ['gifts', 'Cadeau de mariage', 360], ['food', 'Épicerie du coin', 74], ['tzedaka', 'Tsedaka (charité)', 180], ['clothes', 'Chaussures des enfants', 229]];
    [-3, -2, -1, 0].forEach(function (k) {
      var mm = addM(m, k), last = k ? dim(mm) : today;
      list.forEach(function (x, i) {
        var day = 1 + Math.floor(i * (last - 1) / Math.max(1, list.length - 1));
        s.tx.push({ id: 'd' + k + i, d: mm + '-' + pad(day), a: Math.round(x[2] * (1 + ((i + k + 4) % 5 - 2) * 0.07) * (k ? 1.15 : Math.min(1, 0.25 + today / dim(m)))), c: x[0], n: x[1], t: 'out' });
      });
    });
    s.goals = [{ id: 'g1', n: 'Vacances en famille', target: '9000', have: '3400', monthly: '500' }, { id: 'g2', n: 'Fonds d\'urgence', target: '30000', have: '12500', monthly: '300' }];
    s.debts = [{ id: 'h1', n: 'Prêt auto', bal: '22000', rate: '6.5', pay: '850' }];
    s.annual = [{ id: 'a1', n: 'Assurance auto et contrôle annuel', a: '2200', mo: 3 }, { id: 'a2', n: 'Fêtes', a: '2200', mo: 9 }, { id: 'a3', n: 'Colonie de vacances', a: '1800', mo: 7 }];
    return s;
  }

  var S, isDemo = false;
  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        // לפני הגירה מגרסה 1 שומרים עותק כמו שהיה
        if (!(parsed.v >= 2) && !localStorage.getItem(KEY + '-v1')) { try { localStorage.setItem(KEY + '-v1', raw); } catch (e3) {} }
        S = normalize(parsed); isDemo = false; remember(); return;
      }
      catch (e) { try { localStorage.setItem(KEY + '-bad', raw); } catch (e2) {} }
    }
    var old = migrate();
    if (old) { S = old; isDemo = false; persist(); } else { prevRec = {}; S = demo(); isDemo = true; }
  }
  var persisted = false, prevRec = {}, prevSet = '';
  // חותמת זמן לכל רשומה ורישום מחיקות, כדי שאפשר יהיה למזג בין שני טלפונים
  function sigOf(r) { var u = r.u; delete r.u; var j = JSON.stringify(r); if (u) r.u = u; return j; }
  function setSig() { return JSON.stringify([S.save, S.startDay, S.flow, S.maaser]); }
  function remember() { prevRec = {}; LISTS.forEach(function (k) { S[k].forEach(function (r) { prevRec[k + ':' + r.id] = sigOf(r); }); }); prevSet = setSig(); }
  function stamp() {
    var now = Date.now(), alive = {};
    LISTS.forEach(function (k) {
      S[k].forEach(function (r) { var key = k + ':' + r.id; alive[key] = 1; if (prevRec[key] !== sigOf(r)) r.u = now; delete S.del[key]; });
    });
    Object.keys(prevRec).forEach(function (key) { if (!alive[key]) S.del[key] = now; });
    if (prevSet && prevSet !== setSig()) S.su = now;
    remember();
  }
  function persist() {
    if (isDemo) return;
    stamp();
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('Nous n\'avons pas pu enregistrer sur cet appareil. Nous vous recommandons de télécharger une sauvegarde.'); }
    if (!persisted && navigator.storage && navigator.storage.persist) { persisted = true; navigator.storage.persist().catch(function () {}); }
  }
  function catById(id) { return S.cats.filter(function (c) { return c.id === id; })[0] || S.cats.filter(function (c) { return c.id === 'other'; })[0] || S.cats[S.cats.length - 1]; }
  function catOf(name, given) {
    if (S && S.rules && name) { var low = String(name).toLowerCase(); for (var r = 0; r < S.rules.length; r++) { var ru = S.rules[r]; if (ru.q && low.indexOf(String(ru.q).toLowerCase()) > -1) return ru.c; } }
    if (S && S.map && Object.prototype.hasOwnProperty.call(S.map, nameKey(name))) return S.map[nameKey(name)];
    if (given && S) { var hit = S.cats.filter(function (c) { return c.n === String(given).trim(); })[0]; if (hit) return hit.id; }
    var text = [given || '', name || ''];
    for (var t = 0; t < text.length; t++) {
      if (!text[t]) continue;
      for (var i = 0; i < DEF.length; i++) if (DEF[i][4].test(text[t])) return DEF[i][0];
    }
    return 'other';
  }
  function hue(id) { var i = S.cats.map(function (c) { return c.id; }).indexOf(id); return ((i < 0 ? 0 : i) * 47 + 24) % 360; }
  function color(id) { return 'hsl(' + hue(id) + ' 62% 46%)'; }

  // ---------- חשבון ----------
  function annualMonthly() { return sum(S.annual) / 12; }
  function debtMonthly() { return sum(S.debts, function (d) { return num(d.bal) > 0 ? d.pay : 0; }); }
  function goalsMonthly() { return sum(S.goals, function (g) { return num(g.have) < num(g.target) ? g.monthly : 0; }); }
  // תשלומים בפריסה: כמה יורד בתקופה m
  function instAt(m) { return sum(S.inst, function (p) { var n = Math.round(num(p.count)), k = p.first ? monthsBetween(p.first, m) : -1; return n > 0 && k >= 0 && k < n ? num(p.total) / n : 0; }); }
  function monthsBetween(a, b) { return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5) - +a.slice(5)); }
  function bud(k, m) { return H.bud.reduce(function (s, f) { return s + f(k, m); }, num(k.b)); }
  function parts(t) { return t.parts && t.parts.length ? t.parts : [{ c: t.c, a: t.a }]; }
  function calc(m) {
    var snap = m < nowM() ? S.snap[m] : null;
    var tx = S.tx.filter(function (t) { return per(t.d) === m; });
    // inst / fixed: כבר נספרו בהתחייבויות, ו-skip: חיוב האשראי בעו"ש. לא נספרים פעמיים.
    var out = tx.filter(function (t) { return t.t !== 'in' && !t.inst && !t.fixed && !t.skip; }), extra = sum(tx.filter(function (t) { return t.t === 'in'; }));
    var cats = {};
    out.forEach(function (t) { parts(t).forEach(function (p) { var id = catById(p.c).id; cats[id] = (cats[id] || 0) + num(p.a); }); });
    var c = {
      m: m, tx: tx, cats: cats,
      inc: (snap ? snap.inc : sum(S.inc)) + extra,
      fix: snap ? snap.fix : sum(S.fix),
      annual: snap ? snap.annual : annualMonthly(),
      debt: snap ? snap.debt : debtMonthly(),
      inst: instAt(m),
      maaser: 0,
      save: snap ? snap.save : num(S.save) + goalsMonthly(),
      spent: sum(out)
    };
    H.calc.forEach(function (f) { f(c); });
    c.free = c.inc - c.fix - c.annual - c.debt - c.inst - c.maaser - c.save;
    c.left = c.free - c.spent;
    return c;
  }
  function snapshot() {
    if (isDemo) return;
    S.snap[nowM()] = { inc: sum(S.inc), fix: sum(S.fix), annual: annualMonthly(), debt: debtMonthly(), save: num(S.save) + goalsMonthly() };
  }

  // ---------- ציור ----------
  var tab = 'home', month = '', q = '', openSec = {}, allTx = false;
  // ---------- מודולים: כל קובץ tkz-*.js נרשם כאן ----------
  var H = { calc: [], bud: [], charges: [], after: [], views: [], actions: {}, view: {}, protos: {}, form: [], rows: [], draw: [], mods: [], alerts: [] };
  function on(id) { if (S.mods[id] !== undefined) return !!S.mods[id]; var d = H.mods.filter(function (x) { return x.id === id; })[0]; return !!(d && d.has && d.has(S)); }
  function views(tabName, c, from, to) { return H.views.filter(function (v) { return v.tab === tabName && v.order >= from && v.order < to && (!v.mod || on(v.mod)); }).sort(function (a, b) { return a.order - b.order; }).map(function (v) { return v.html(c) || ''; }).join(''); }
  function bar(v, max, col, label) {
    var p = max > 0 ? Math.min(100, v / max * 100) : (v > 0 ? 100 : 0);
    return '<div class="tkz-bar" role="img" aria-label="' + esc(label || Math.round(p) + '%') + '"><i style="width:' + p.toFixed(1) + '%;' + (col ? 'background:' + col : '') + '"></i></div>';
  }
  function donut(cats, total) {
    var R = 54, C = 2 * Math.PI * R, off = 0, segs = '';
    var keys = Object.keys(cats).filter(function (k) { return cats[k] > 0; }).sort(function (a, b) { return cats[b] - cats[a]; });
    keys.forEach(function (k) {
      var len = cats[k] / total * C;
      segs += '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + color(k) + '" stroke-width="24" stroke-dasharray="' + Math.max(0, len - 1.5).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
      off += len;
    });
    var legend = keys.slice(0, 6).map(function (k) { var c = catById(k); return '<li><i style="background:' + color(k) + '"></i><span>' + esc(c.n) + '</span><b>' + Math.round(cats[k] / total * 100) + '%</b></li>'; }).join('');
    return '<div class="tkz-donut"><svg viewBox="0 0 140 140" role="img" aria-label="Dépenses par catégorie">' + segs + '<text x="70" y="66" text-anchor="middle" class="tkz-d1">' + ilsT(total) + '</text><text x="70" y="86" text-anchor="middle" class="tkz-d2">dépensé</text></svg><ul>' + legend + (keys.length > 6 ? '<li><i></i><span>Plus ' + (keys.length - 6) + ' autres catégories</span></li>' : '') + '</ul></div>';
  }
  function tile(label, v, cls) { return '<div class="tkz-tile' + (cls ? ' ' + cls : '') + '"><span>' + label + '</span><b>' + ils(v) + '</b></div>'; }

  function vHome() {
    var c = calc(month), cur = month === nowM(), rg = range(month), len = dnum(rg[1]) - dnum(rg[0]) + 1, today = dnum(iso(new Date())) - dnum(rg[0]) + 1, days = len - (cur ? today - 1 : 0);
    if (!c.inc && !c.fix && !c.tx.length) return '<div class="tkz-card tkz-center"><p class="tkz-emo" aria-hidden="true">🧭</p><h2>Aucun chiffre pour le moment</h2><p>Une minute, trois étapes, et vous avez un budget.</p><button type="button" class="btn btn-gold" data-act="wizard">Créer un budget</button></div>';
    var sub;
    if (c.left < 0) sub = 'Dépassement de ' + ils(-c.left) + ' au-delà de ce qui est disponible';
    else if (cur) sub = '<b>Aujourd\'hui : ' + ils(c.left / days) + '</b> · Cette semaine : ' + ils(c.left / days * Math.min(7, days)) + ' · Encore ' + days + ' jours';
    else sub = month > nowM() ? 'Prévision basée sur le budget fixe' : 'Ce qui reste à la fin de ' + mName(month);
    if (!c.inc) {
      var none = '<h2 class="tkz-sr">Situation de ce mois-ci</h2><div class="tkz-card tkz-center"><p>Nous avons dépensé en ' + mName(month) + '</p><strong class="tkz-big tkz-big-plain">' + ils(c.spent) + '</strong><p>Pour voir ce qui reste, ajoutez vos revenus.</p><button type="button" class="btn btn-gold" data-act="wizard">Ajouter des revenus</button></div>';
      return none + (c.spent > 0 ? '<div class="tkz-card"><h2>Où est passé l\'argent</h2>' + donut(c.cats, c.spent) + '</div>' : '') + sixMonths();
    }
    if (on('maaser') && c.maaser) c.maaserLine = 1;
    var h = '<h2 class="tkz-sr">Situation de ce mois-ci</h2><div class="tkz-hero' + (c.left < 0 ? ' is-over' : '') + '"><span class="tkz-lbl">' + (cur ? 'Reste à dépenser ce mois-ci' : 'Reste en ' + mName(month)) + '</span><strong class="tkz-big">' + ils(c.left) + '</strong><span class="tkz-sub">' + sub + '</span>' +
      bar(c.spent, c.free, '', 'Nous avons dépensé ' + ilsT(c.spent) + ' sur ' + ilsT(c.free)) + '<span class="tkz-barlbl">Nous avons dépensé ' + ils(c.spent) + ' sur ' + ils(Math.max(0, c.free)) + ' disponible</span></div>';
    h += views('home', c, 0, 10);
    h += '<div class="tkz-tiles">' + tile('Revenus', c.inc) + tile('Fixes', c.fix) + tile('Épargne et objectifs', c.save) + tile(c.inst || c.maaser ? 'Annuels, dettes et plus' : 'Annuels et dettes', c.annual + c.debt + c.inst + c.maaser) + '</div>';
    if (cur && today >= 5 && today < len && c.spent > 0 && c.free > 0) {
      var pace = c.spent / today * len;
      h += '<p class="tkz-note ' + (pace > c.free ? 'is-bad' : 'is-good') + '">' + (pace > c.free ? '⚠️ À ce rythme, à la fin du mois vous dépenserez environ ' + ils(pace) + ', soit plus que ce qui est disponible.' : '✅ À ce rythme, vous terminerez le mois avec un excédent d\'environ ' + ils(c.free - pace) + '.') + '</p>';
    }
    var alerts = S.cats.filter(function (k) { return num(k.b) && (c.cats[k.id] || 0) >= bud(k, month) * 0.85; })
      .sort(function (a, b) { return (c.cats[b.id] - bud(b, month)) - (c.cats[a.id] - bud(a, month)); }).slice(0, 3);
    if (alerts.length) h += '<div class="tkz-card"><h2>Attention</h2>' + alerts.map(function (k) {
      var v = c.cats[k.id], b = bud(k, month), over = v - b;
      return '<button type="button" class="tkz-alert" data-act="tab" data-v="budget"><span>' + k.i + ' ' + esc(k.n) + '</span><b class="' + (over > 0 ? 'is-bad' : '') + '">' + (over > 0 ? 'Budget dépassé de ' + ils(over) : 'Temps restant : ' + ils(-over)) + '</b>' + bar(v, b, over > 0 ? 'var(--tkz-bad)' : 'var(--tkz-warn)') + '</button>' + (over > 0 && cur ? '<button type="button" class="tkz-link" data-act="cover" data-v="' + esc(k.id) + '">Couvrir le dépassement en ' + esc(k.n) + ' depuis une autre catégorie</button>' : '');
    }).join('') + '</div>';
    if (c.spent > 0) h += '<div class="tkz-card"><h2>Où est passé l\'argent</h2>' + donut(c.cats, c.spent) + '</div>';
    h += views('home', c, 10, 50) + vTx() + sixMonths();
    var g = S.goals.filter(function (x) { return num(x.target) > 0; }).slice(0, 2);
    if (g.length) h += '<div class="tkz-card"><h2>Nos objectifs</h2>' + g.map(function (x) { return '<div class="tkz-line"><span>' + esc(x.n) + '</span><b>' + Math.min(100, Math.round(num(x.have) / num(x.target) * 100)) + '%</b></div>' + bar(num(x.have), num(x.target), 'var(--tkz-good)'); }).join('') + '<button type="button" class="tkz-link" data-act="sec" data-v="goals">Tous les objectifs</button></div>';
    h += '<div class="tkz-actions"><button type="button" class="btn btn-line" data-act="wa">Envoyer le résumé sur WhatsApp</button><button type="button" class="btn btn-line" data-act="report">Rapport PDF / Imprimer</button></div>';
    return h;
  }
  function sixMonths() {
    var list = [];
    for (var i = 5; i >= 0; i--) { var m = addM(month, -i); var c = calc(m); if (c.spent > 0) list.push(c); }
    if (list.length < 2) return '';
    var max = Math.max.apply(null, list.map(function (c) { return Math.max(c.spent, c.free); })) || 1;
    var last = list[list.length - 1], prev = list[list.length - 2];
    var diff = Object.keys(last.cats).concat(Object.keys(prev.cats)).filter(function (k, i2, a) { return a.indexOf(k) === i2; })
      .map(function (k) { return [k, (last.cats[k] || 0) - (prev.cats[k] || 0)]; }).filter(function (x) { return Math.abs(x[1]) >= 30; })
      .sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).slice(0, 3);
    return '<div class="tkz-card"><h2>Mois par mois</h2><div class="tkz-months">' + list.map(function (c) {
      return '<button type="button" data-act="month" data-v="' + c.m + '"' + (c.m === month ? ' aria-current="true"' : '') + ' aria-label="' + mName(c.m) + ': ' + ilsT(c.spent) + ' dépenses' + (c.spent > c.free ? ', au-dessus de ce qui est disponible' : '') + '"><em>' + ils(c.spent) + '</em><i class="' + (c.spent > c.free ? 'is-over' : '') + '" style="height:' + Math.max(4, c.spent / max * 100).toFixed(0) + 'px"></i><span>' + MON[+c.m.slice(5) - 1] + '</span></button>';
    }).join('') + '</div>' + (diff.length ? '<ul class="tkz-diff">' + diff.map(function (x) {
      var k = catById(x[0]);
      return '<li>' + k.i + ' ' + esc(k.n) + ': <b class="' + (x[1] > 0 ? 'is-bad' : 'is-good') + '">' + (x[1] > 0 ? 'En hausse de ' : 'En baisse de ') + ils(Math.abs(x[1])) + '</b> par rapport à ' + MON[+prev.m.slice(5) - 1] + '</li>';
    }).join('') + '</ul>' + (last.m === nowM() ? '<p class="tkz-hint">Le mois en cours n\'est pas encore terminé.</p>' : '') : '') + '</div>';
  }

  function txRows() {
    var c = calc(month), list = c.tx.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    if (q) list = list.filter(function (t) { return (t.n + ' ' + catById(t.c).n + ' ' + t.a + ' ' + (t.tag || '')).toLowerCase().indexOf(q.toLowerCase()) > -1; });
    if (!list.length) return q ? '<p class="tkz-empty">Aucune dépense correspondante trouvée.</p>' : '';
    var day = '', h = '';
    list.slice(0, q || allTx ? 500 : 8).forEach(function (t) {
      if (t.d !== day) { day = t.d; h += '<h3 class="tkz-day"><bdi dir="ltr">' + (+t.d.slice(8)) + '.' + (+t.d.slice(5, 7)) + '</bdi></h3>'; }
      var k = catById(t.c);
      h += '<button type="button" class="tkz-tx" data-act="edit" data-v="' + esc(t.id) + '"><span class="tkz-ic" style="--c:' + color(k.id) + '" aria-hidden="true">' + (t.t === 'in' ? '💰' : k.i) + '</span><span class="tkz-tn"><b>' + esc(t.n || k.n) + '</b><small>' + (t.t === 'in' ? 'Insertion' : esc(k.n)) + (t.parts ? ' · Partagée' : '') + (t.inst ? ' · En plusieurs fois' : '') + (t.fixed ? ' · Fixe' : '') + (t.skip ? ' · Non comptée' : '') + (t.tag ? ' · #' + esc(t.tag) : '') + '</small></span><b class="tkz-amt' + (t.t === 'in' ? ' is-good' : '') + '">' + (t.t === 'in' ? '+' : '') + ils(num(t.a), true) + '</b></button>';
    });
    return h;
  }
  function vTx() {
    var c = calc(month), n = c.tx.length, h = '<div class="tkz-card" id="tkz-txcard"><h2>Dépenses de ' + mName(month) + '</h2><div class="tkz-actions"><button type="button" class="btn btn-gold" data-act="add">+ Dépense</button><button type="button" class="btn btn-line" data-act="import">Importer depuis la banque ou la carte de crédit</button></div>';
    var asr = store('kesef-ashrai');
    if (asr && !asr.demo && asr.tx && asr.tx.length) h += '<button type="button" class="tkz-link" data-act="from-ashrai">Ajouter ' + asr.tx.length + ' prélèvements depuis l\'outil « Détails de carte de crédit »</button>';
    if (n > 5) h += '<label class="tkz-search"><span class="tkz-sr">Rechercher des dépenses</span><input type="search" id="tkz-q" placeholder="Rechercher : Shufersal, essence..." value="' + esc(q) + '"></label>';
    h += '<p class="tkz-sumline">' + (n ? '<b>' + ils(c.spent) + '</b> dépenses, ' + n + ' saisies' : 'Rien n\'a encore été enregistré.') + '</p><div id="tkz-list">' + txRows() + '</div>';
    if (n > 8 && !q) h += '<button type="button" class="tkz-link" data-act="alltx" aria-expanded="' + allTx + '">' + (allTx ? 'Afficher moins' : 'Afficher tout ' + n + ' saisies') + '</button>';
    return h + '</div>';
  }

  function rows(list, group, ph) {
    return list.map(function (r) {
      var what = (group === 'inc' ? 'Insertion' : 'Charge fixe') + ' ' + (r.n || '');
      return '<div class="tkz-row" data-id="' + esc(r.id) + '"><input type="text" maxlength="40" data-g="' + group + '" data-k="n" aria-label="Nom : ' + esc(what) + '" placeholder="' + ph + '" value="' + esc(r.n) + '"><input type="text" inputmode="decimal" class="tkz-num" data-g="' + group + '" data-k="a" aria-label="Montant mensuel : ' + esc(what) + '" placeholder="₪" value="' + esc(r.a) + '"><button type="button" class="tkz-x" data-act="del" data-g="' + group + '" aria-label="Supprimer ' + esc(r.n || 'cette ligne') + '">×</button></div>';
    }).join('');
  }
  function vBudget() {
    var c = calc(month), budgeted = sum(S.cats, function (k) { return k.b; });
    var h = '<div class="tkz-card"><h2>Revenus mensuels <small data-live="inc">' + ils(sum(S.inc)) + '</small></h2><p class="tkz-hint">Net, ce qui arrive réellement sur votre compte.</p>' + rows(S.inc, 'inc', 'Salaire, allocation...') + '<button type="button" class="tkz-link" data-act="new" data-g="inc">+ Autre revenu</button></div>';
    var ideas = FIXED_IDEAS.filter(function (n) { return !S.fix.some(function (f) { return f.n === n; }); });
    var mi = store('kesef-minuyim'), miN = mi && mi.list ? mi.list.filter(function (x) { return num(x.p) && !x.cut; }).length : 0;
    h += '<div class="tkz-card"><h2>Charges fixes mensuelles <small data-live="fix">' + ils(sum(S.fix)) + '</small></h2>' + rows(S.fix, 'fix', 'Loyer, assurances...') + '<div class="tkz-chips">' + ideas.map(function (n) { return '<button type="button" data-act="idea" data-v="' + esc(n) + '">+ ' + esc(n) + '</button>'; }).join('') + '</div><button type="button" class="tkz-link" data-act="new" data-g="fix">+ Autre charge fixe</button>' +
      (miN ? '<button type="button" class="tkz-link" data-act="from-minuyim">Ajouter ' + miN + ' abonnements depuis l\'outil « Abonnements »</button>' : '') +
      '<p class="tkz-hint">Les dettes, les paiements échelonnés et les dépenses annuelles sont comptés séparément (dans l\'onglet « À venir »), donc ne les saisissez pas à nouveau ici.</p></div>';
    h += '<div class="tkz-card"><h2>Épargne mensuelle fixe</h2><label class="tkz-field"><span>Le montant que vous mettez de côté avant tout le reste</span><input type="text" inputmode="decimal" class="tkz-num" data-g="save" value="' + esc(S.save) + '" placeholder="₪"></label></div>';
    h += '<div class="tkz-card"><h2>Budget par catégorie</h2><p class="tkz-hint" data-live="budsum">' + budLine(c, budgeted) + '</p><button type="button" class="btn btn-line" data-act="split">Répartir automatiquement le montant disponible</button>' + S.cats.map(function (k) {
      var v = c.cats[k.id] || 0, b = num(k.b) ? bud(k, month) : 0, extra = b - num(k.b);
      return '<div class="tkz-cat" data-id="' + esc(k.id) + '"><span class="tkz-ic" style="--c:' + color(k.id) + '" aria-hidden="true">' + k.i + '</span><input type="text" class="tkz-cname" maxlength="30" data-g="cat" data-k="n" aria-label="Nom de la catégorie" value="' + esc(k.n) + '"><input type="text" inputmode="decimal" class="tkz-num" data-g="cat" data-k="b" aria-label="Budget mensuel pour ' + esc(k.n) + '" placeholder="Budget" value="' + esc(k.b) + '">' +
        bar(v, b || v, b && v > b ? 'var(--tkz-bad)' : color(k.id)) + '<small>' + (b ? (v > b ? '<b class="is-bad">Dépassement de ' + ils(v - b) + '</b>' : 'Temps restant : ' + ils(b - v)) + ' · Nous avons dépensé ' + ils(v) + (Math.round(extra) ? ' · Comprend ' + ils(extra) + ' issus de virements' : '') : 'Nous avons dépensé ' + ils(v)) + '</small>' +
        H.draw.map(function (f) { return f(k, c) || ''; }).join('') + (k.id === 'other' ? '' : '<button type="button" class="tkz-x" data-act="delcat" aria-label="Supprimer la catégorie ' + esc(k.n) + '">×</button>') + '</div>';
    }).join('') + '<button type="button" class="tkz-link" data-act="newcat">+ Nouvelle catégorie</button></div>';
    return h + views('budget', c, 0, 100);
  }
  function budLine(c, budgeted) {
    var free = c.free, diff = free - budgeted;
    return 'Disponible pour les dépenses variables : <b>' + ils(free) + '</b> · Vous avez réparti : <b>' + ils(budgeted) + '</b>' + (budgeted ? (diff >= 0 ? ' · Reste à répartir ' + ils(diff) : ' · <b class="is-bad">Vous avez réparti ' + ils(-diff) + ' de plus que le montant disponible</b>') : '');
  }

  function payoff(bal, rate, pay) {
    var r = rate / 1200, m = 0, int = 0;
    while (bal > 0.5 && m < 600) { var i = bal * r; if (pay <= i) return null; int += i; bal += i - pay; m++; }
    return { m: m, int: int };
  }
  function durText(m) { if (m < 12) return m + ' mois plus tôt'; var y = Math.floor(m / 12), r = m % 12; return (y === 1 ? 'Un an' : y === 2 ? '2 ans' : y + ' ans') + (r ? ' et ' + r + ' mois plus tôt' : ''); }
  function field(label, g, k, v, mode) { return '<label class="tkz-field"><span>' + label + '</span><input type="text"' + (mode ? ' inputmode="decimal" class="tkz-num"' : ' maxlength="40"') + ' data-g="' + g + '" data-k="' + k + '" value="' + esc(v) + '"></label>'; }
  function goalInfo(g) {
    var left = num(g.target) - num(g.have), m = num(g.monthly);
    if (!num(g.target)) return 'Quel montant faut-il atteindre ?';
    if (left <= 0) return '🎉 Vous avez atteint votre objectif !';
    if (!m) return 'Il reste à épargner : ' + ils(left) + '. Combien mettrez-vous chaque mois ?';
    var n = Math.ceil(left / m);
    if (n > 600) return 'Il reste à épargner : ' + ils(left) + '. À ce montant, il faudra plus de 50 ans : pensez à l\'augmenter.';
    return 'Il reste à épargner : ' + ils(left) + ', et à ce rythme vous y arriverez en ' + mName(addM(nowM(), n)) + ' (' + durText(n) + ')';
  }
  function debtInfo(d) {
    if (!num(d.bal)) return 'Combien reste-t-il à rembourser ?';
    if (!num(d.pay)) return 'Combien remboursez-vous chaque mois ?';
    var p = payoff(num(d.bal), num(d.rate), num(d.pay));
    if (!p || p.m >= 600) return '<b class="is-bad">La mensualité ne couvre pas les intérêts. Vous devez l\'augmenter.</b>';
    return 'Remboursé en ' + mName(addM(nowM(), p.m)) + ' (' + durText(p.m) + '), intérêts totaux d\'environ ' + ils(p.int);
  }
  function sec(id, title, badge, body) {
    return '<details class="tkz-card tkz-sec" data-sec="' + id + '"' + (openSec[id] ? ' open' : '') + '><summary><span>' + title + '</span><small>' + badge + '</small></summary>' + body + '</details>';
  }
  function vAhead() {
    var c = calc(month), h = '<h2 class="tkz-sr">Ce qui nous attend</h2>' + views('ahead', c, 0, 30);
    h += sec('goals', '🎯 Objectifs d\'épargne', S.goals.length ? S.goals.length + ' objectifs' : 'Vacances, voiture, fonds d\'urgence',
      S.goals.map(function (g) {
        return '<div class="tkz-item" data-id="' + esc(g.id) + '">' + field('Nom de l\'objectif', 'goals', 'n', g.n) + '<div class="tkz-cols">' + field('Montant nécessaire', 'goals', 'target', g.target, 1) + field('Déjà épargné', 'goals', 'have', g.have, 1) + field('Par mois', 'goals', 'monthly', g.monthly, 1) + '</div>' + bar(num(g.have), num(g.target), 'var(--tkz-good)') + '<p class="tkz-hint" data-info>' + goalInfo(g) + '</p><button type="button" class="tkz-link" data-act="del" data-g="goals">Supprimer l\'objectif</button></div>';
      }).join('') + '<button type="button" class="btn btn-line" data-act="new" data-g="goals">+ Nouvel objectif</button><p class="tkz-hint">Les versements vers les objectifs sont prélevés sur le montant disponible avant de répartir le budget.</p>');
    var order = S.debts.filter(function (d) { return num(d.bal) > 0; }).sort(function (a, b) { return num(b.rate) - num(a.rate); });
    h += sec('debts', '💳 Dettes et prêts', order.length ? ils(sum(order, function (d) { return d.bal; })) : 'Date de fin',
      S.debts.map(function (d) {
        return '<div class="tkz-item" data-id="' + esc(d.id) + '">' + field('Nom de la dette', 'debts', 'n', d.n) + '<div class="tkz-cols">' + field('Solde', 'debts', 'bal', d.bal, 1) + field('Intérêt annuel %', 'debts', 'rate', d.rate, 1) + field('Mensualité', 'debts', 'pay', d.pay, 1) + '</div><p class="tkz-hint" data-info>' + debtInfo(d) + '</p><button type="button" class="tkz-link" data-act="del" data-g="debts">Supprimer la dette</button></div>';
      }).join('') + '<button type="button" class="btn btn-line" data-act="new" data-g="debts">+ Dette ou prêt</button>' +
      (order.length > 1 ? '<p class="tkz-note is-good">💡 Affectez d\'abord tout argent supplémentaire à <b>' + esc(order[0].n || 'la dette avec le taux d\'intérêt le plus élevé') + '</b> (le taux le plus haut). Une fois remboursée, reportez sa mensualité sur la suivante.</p>' : ''));
    h += views('ahead', c, 30, 40);
    var cm = new Date().getMonth() + 1;
    var soon = S.annual.filter(function (a) { return num(a.a) && (num(a.mo) - cm + 12) % 12 <= 2; });
    h += sec('annual', '📅 Dépenses annuelles', S.annual.length ? ils(annualMonthly()) + ' par mois' : 'Fêtes, contrôle auto, colonie d\'été',
      '<p class="tkz-hint">Toute dépense annuelle est divisée par 12, pour ne pas vous prendre au dépourvu.</p>' + S.annual.map(function (a) {
        return '<div class="tkz-item" data-id="' + esc(a.id) + '">' + field('Élément', 'annual', 'n', a.n) + '<div class="tkz-cols">' + field('Montant annuel', 'annual', 'a', a.a, 1) + '<label class="tkz-field"><span>Quel mois</span><select data-g="annual" data-k="mo">' + MON.map(function (n, i) { return '<option value="' + (i + 1) + '"' + (num(a.mo) === i + 1 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div><button type="button" class="tkz-link" data-act="del" data-g="annual">Supprimer</button></div>';
      }).join('') + '<button type="button" class="btn btn-line" data-act="new" data-g="annual">+ Dépense annuelle</button>' +
      (soon.length ? '<p class="tkz-note">⏰ Dans les prochains mois : ' + soon.map(function (a) { return esc(a.n) + ' (' + ils(num(a.a)) + ')'; }).join(', ') + '</p>' : ''));
    return h + views('ahead', c, 40, 100);
  }
  function vMore() {
    var c = calc(month), h = '<h2 class="tkz-sr">Outils, sauvegarde et paramètres</h2>' + views('more', c, 0, 50);
    h += sec('data', '💾 Import, export et sauvegarde', 'Excel, PDF, fichier de sauvegarde',
      '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="import">Importer depuis Excel / CSV (banque, carte de crédit, application)</button><button type="button" class="btn btn-line" data-act="csv">Enregistrer dans Excel</button><button type="button" class="btn btn-line" data-act="report">Rapport PDF / Imprimer</button><button type="button" class="btn btn-line" data-act="blank">Imprimer une feuille vierge de revenus et dépenses</button><button type="button" class="btn btn-line" data-act="backup">Télécharger le fichier de sauvegarde</button><button type="button" class="btn btn-line" data-act="restore">Restaurer depuis un fichier de sauvegarde</button></div>' +
      '<p class="tkz-hint">Vos données sont stockées uniquement sur cet appareil. Pour éviter de les perdre, ou pour les transférer sur un autre téléphone, téléchargez un fichier de sauvegarde.</p>');
    h += views('more', c, 50, 100);
    h += sec('app', '📲 Installer et organiser', 'Icône sur l\'écran d\'accueil',
      '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="install">Installer comme application</button><button type="button" class="btn btn-line" data-act="wizard">Refaire le budget avec l\'assistant</button><button type="button" class="btn btn-line" data-act="wipe">Supprimer tout de cet appareil</button></div><p class="tkz-hint">Sur iPhone : dans Safari, appuyez sur « Partager », puis sur « Sur l\'écran d\'accueil ».</p>');
    return h + '<p class="tkz-hint">' + (lastBackup() ? 'Dernière sauvegarde : ' + lastBackup() : 'Vous n\'avez pas encore téléchargé de sauvegarde.') + '</p>';
  }
  function lastBackup() { var t = S.seen.backup; return t ? dShort(iso(new Date(t))) : ''; }

  // אחרי ציור מחדש המקלדת וקורא המסך נשארים באותו מקום
  function keyOf(el) {
    if (!el || el === document.body || !root.contains(el)) return null;
    if (el.id) return { sel: '#' + el.id };
    if (el.tagName === 'SUMMARY') return { sel: '[data-sec="' + el.parentNode.getAttribute('data-sec') + '"] > summary' };
    var sel = el.tagName.toLowerCase(), it = el.closest('[data-id]');
    ['act', 'v', 'g', 'k'].forEach(function (k) { var v = el.getAttribute('data-' + k); if (v !== null) sel += '[data-' + k + '="' + String(v).replace(/["\\]/g, '\\$&') + '"]'; });
    return { sel: (it ? '[data-id="' + it.getAttribute('data-id') + '"] ' : '') + sel };
  }
  function refocus(k) {
    if (!k) return;
    var el = $(k.sel);
    if (!el || !el.getClientRects().length) el = $('#tkz-t-' + tab);
    if (el) el.focus({ preventScroll: true });
  }
  function draw() {
    var keep = view.contains(document.activeElement) ? keyOf(document.activeElement) : null;
    root.classList.toggle('is-demo', isDemo);
    $('#tkz-demo').hidden = !isDemo;
    $('#tkz-mname').innerHTML = pTitle(month);
    $('#tkz-next').disabled = month >= addM(nowM(), 1);
    $$('[role=tab]').forEach(function (b) { var on = b.dataset.v === tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    view.setAttribute('aria-labelledby', 'tkz-t-' + tab);
    view.innerHTML = { home: vHome, budget: vBudget, ahead: vAhead, more: vMore }[tab]();
    H.after.forEach(function (f) { f(); });
    refocus(keep);
  }
  function save() { snapshot(); persist(); }

  // ---------- הודעות, חלון ----------
  var toastT;
  function toast(msg, undo) {
    toastEl.innerHTML = '<span>' + msg + '</span>' + (undo ? '<button type="button">Annuler</button>' : '');
    toastEl.classList.add('on');
    if (undo) toastEl.querySelector('button').onclick = function () { undo(); toastEl.classList.remove('on'); };
    clearTimeout(toastT);
    var hide = function () {
      if (toastEl.contains(document.activeElement) || toastEl.matches(':hover')) { toastT = setTimeout(hide, 3000); return; }
      toastEl.classList.remove('on');
    };
    toastT = setTimeout(hide, undo ? 10000 : 3500);
  }
  var opener = null, downOnBack = false;
  function openDlg(html, label) {
    if (!dlg.open) opener = keyOf(document.activeElement);
    dlg.innerHTML = '<div class="tkz-dlg-in"><button type="button" class="tkz-close" data-d="close" aria-label="Fermer">×</button>' + html + '</div>';
    dlg.setAttribute('aria-label', label);
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('mousedown', function (e) { downOnBack = e.target === dlg; });
  dlg.addEventListener('click', function (e) { if ((e.target === dlg && downOnBack && !dlg.onclick) || e.target.closest('[data-d=close]')) closeDlg(); });
  dlg.addEventListener('close', function () { if (!dlg.open && (document.activeElement === document.body || !document.activeElement)) refocus(opener || { sel: '#tkz-t-' + tab }); });

  // ---------- הוספה ועריכה ----------
  // הפריסה שנוצרה מהרכישה עצמה (הסכום הוא כל העסקה). בייבוא כל רשומה היא תשלום אחד, ואז לא נוגעים בפריסה.
  function planOf(t) { return t.inst ? S.inst.filter(function (p) { return p.id === t.inst && Math.abs(num(p.total) - num(t.a)) < 0.01; })[0] : null; }
  function lastCat() { var t = S.tx[S.tx.length - 1]; return t ? t.c : 'food'; }
  function addForm(id) {
    var t = id ? S.tx.filter(function (x) { return x.id === id; })[0] : null;
    var today = iso(new Date()), d = t ? t.d : (month === nowM() ? today : range(month)[0]), cur = t ? catById(t.c).id : catById(lastCat()).id;
    var names = []; for (var i = S.tx.length - 1; i >= 0 && names.length < 40; i--) if (S.tx[i].n && names.indexOf(S.tx[i].n) < 0) names.push(S.tx[i].n);
    openDlg('<form id="tkz-f" novalidate><h2>' + (t ? 'Modifier' : 'Nouvelle dépense') + '</h2>' +
      '<div class="tkz-seg" role="group" aria-label="Type"><label><input type="radio" name="t" value="out"' + (!t || t.t !== 'in' ? ' checked' : '') + '><span>Dépense</span></label><label><input type="radio" name="t" value="in"' + (t && t.t === 'in' ? ' checked' : '') + '><span>Revenu ponctuel</span></label></div>' +
      '<label class="tkz-amount"><span class="tkz-sr">Montant</span><i aria-hidden="true">₪</i><input name="a" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="' + (t ? esc(t.a) : '') + '"></label>' +
      '<fieldset class="tkz-pick"><legend>Catégorie</legend>' + S.cats.map(function (k) { return '<label><input type="radio" name="c" value="' + esc(k.id) + '"' + (k.id === cur ? ' checked' : '') + '><span>' + k.i + ' ' + esc(k.n) + '</span></label>'; }).join('') + '</fieldset>' +
      '<div class="tkz-cols"><label class="tkz-field"><span>Pour quoi (facultatif)</span><input name="n" type="text" maxlength="60" list="tkz-names" autocomplete="off" value="' + (t ? esc(t.n) : '') + '"></label><label class="tkz-field"><span>Date</span><input name="d" type="date" value="' + d + '"></label></div><datalist id="tkz-names">' + names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
      H.form.map(function (x) { return x.html(t) || ''; }).join('') +
      '<p class="tkz-err" role="alert"></p><div class="tkz-actions"><button type="submit" class="btn btn-gold">Enregistrer</button>' + (t ? '<button type="button" class="btn btn-line" data-d="deltx">Supprimer</button>' : '<button type="button" class="btn btn-line" data-d="more">Enregistrer et en ajouter une autre</button>') + '</div></form>', t ? 'Modifier la dépense' : 'Ajouter une dépense');
    var f = dlg.querySelector('form'), picked = !!t;
    f.a.focus();
    f.addEventListener('change', function (e) { if (e.target.name === 'c') picked = true; });
    f.n.addEventListener('input', function () {
      if (picked || !f.n.value) return;
      var c = catOf(f.n.value); if (c === 'other') return;
      $$('input[name=c]', f).forEach(function (r) { r.checked = r.value === c; });
    });
    function submit(more) {
      var a = r2(num(f.a.value));
      if (!a) { f.querySelector('.tkz-err').textContent = 'Combien ? Saisissez un montant.'; f.a.focus(); return; }
      var rec = { id: t ? t.id : uid(), d: f.d.value || today, a: a, c: f.querySelector('input[name=c]:checked').value, n: f.n.value.trim(), t: f.querySelector('input[name=t]:checked').value };
      if (t) ['inst', 'fixed', 'skip', 'u'].forEach(function (k) { if (t[k]) rec[k] = t[k]; });
      for (var x = 0; x < H.form.length; x++) { var bad = H.form[x].save && H.form[x].save(rec, f, t); if (bad) { f.querySelector('.tkz-err').textContent = bad; return; } }
      var plan = t ? planOf(t) : null;
      if (plan && (rec.a !== num(t.a) || rec.d !== t.d || rec.n !== t.n)) {
        if (rec.a !== num(t.a)) plan.total = String(rec.a);
        if (rec.d !== t.d) { plan.first = per(rec.d); plan.day = String(+rec.d.slice(8)); }
        if (rec.n !== t.n && rec.n) plan.n = rec.n;
      }
      if (t) { S.tx[S.tx.indexOf(t)] = rec; } else { S.tx.push(rec); S.since++; }
      if (rec.n && picked) S.map[nameKey(rec.n)] = rec.c;
      month = per(rec.d); save(); used('add'); draw();
      var k = catById(rec.c), spent = calc(month).cats[k.id] || 0;
      var kb = bud(k, month), msg = t ? 'Mis à jour ✓' : num(k.b) && rec.t === 'out' ? 'Enregistré ✓ dans ' + esc(k.n) + (spent > kb ? ' dépassé de ' + ils(spent - kb) : ' restant ' + ils(kb - spent)) : 'Enregistré ✓';
      if (more) { f.a.value = ''; f.n.value = ''; picked = false; f.querySelector('.tkz-err').innerHTML = msg; f.a.focus(); }
      else { closeDlg(); toast(msg); backupNudge(); }
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); submit(false); });
    var m = f.querySelector('[data-d=more]'); if (m) m.addEventListener('click', function () { submit(true); });
    var del = f.querySelector('[data-d=deltx]');
    if (del) del.addEventListener('click', function () {
      var i = S.tx.indexOf(t), plan = planOf(t), j = S.inst.indexOf(plan);
      // רכישה בתשלומים שנרשמה כאן: גם הפריסה נמחקת, אחרת היא ממשיכה לרדת כל חודש
      S.tx.splice(i, 1); if (plan) S.inst.splice(j, 1); save(); closeDlg(); draw();
      toast(plan ? 'Supprimé, y compris les échéances' : 'Supprimé', function () { S.tx.splice(i, 0, t); if (plan) S.inst.splice(j, 0, plan); save(); draw(); });
    });
  }
  function backupNudge() {
    if (S.since < 25) return;
    S.since = 0; persist();
    setTimeout(function () { openDlg('<h2>Il est temps de sauvegarder</h2><p>Vous avez enregistré beaucoup de dépenses, et elles ne sont sauvegardées que sur cet appareil. Un fichier de sauvegarde ne prend qu\'une seconde.</p><div class="tkz-actions"><button type="button" class="btn btn-gold" id="tkz-bk">Télécharger la sauvegarde</button></div>', 'Sauvegarde'); document.getElementById('tkz-bk').onclick = function () { backup(); closeDlg(); }; }, 900);
  }

  // ---------- אשף ----------
  function wizard() {
    var w = { inc: ['', ''], fix: {}, save: '' }, step = 1;
    if (!isDemo) {
      w.inc = [S.inc[0] ? S.inc[0].a : '', S.inc.slice(1).length ? String(sum(S.inc.slice(1))) : ''];
      S.fix.forEach(function (f) { if (num(f.a)) w.fix[f.n] = w.fix[f.n] === undefined ? f.a : String(r2(num(w.fix[f.n]) + num(f.a))); }); w.save = S.save;
    }
    var was = { inc: w.inc.slice(), fix: Object.assign({}, w.fix) };
    var names = FIXED_IDEAS.concat(Object.keys(w.fix).filter(function (n) { return FIXED_IDEAS.indexOf(n) < 0; }));
    function money(label, id, v) { return '<label class="tkz-field"><span>' + esc(label) + '</span><input type="text" inputmode="decimal" class="tkz-num" data-w="' + esc(id) + '" value="' + esc(v) + '" placeholder="₪"></label>'; }
    function show() {
      var h = '<div class="tkz-steps" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= step ? 'on' : '') + '"></i>'; }).join('') + '</div>';
      if (step === 1) h += '<h2>Combien rentre chaque mois ?</h2><p class="tkz-hint">Net, environ. Vous pourrez le modifier plus tard.</p>' + money('Mes revenus', 'i0', w.inc[0]) + money('Conjoint, allocations et autres (facultatif)', 'i1', w.inc[1]);
      if (step === 2) h += '<h2>Quelles sont vos charges fixes ?</h2><p class="tkz-hint">Renseignez uniquement ce que vous avez.</p><div class="tkz-cols">' + names.map(function (n) { return money(n, 'f:' + n, w.fix[n] || ''); }).join('') + '</div>';
      if (step === 3) {
        var inc = num(w.inc[0]) + num(w.inc[1]), fix = sum(Object.keys(w.fix).map(function (k) { return { a: w.fix[k] }; }));
        h += '<h2>Combien voulez-vous épargner ?</h2>' + money('Épargne mensuelle (facultatif)', 's', w.save) + '<div class="tkz-chips">' + [5, 10, 15].map(function (p) { return '<button type="button" data-w-pct="' + p + '">' + p + '% = ' + ils(Math.round(inc * p / 100)) + '</button>'; }).join('') + '</div><p class="tkz-note" id="tkz-wsum">' + wsum(inc, fix) + '</p>';
      }
      h += '<div class="tkz-actions">' + (step > 1 ? '<button type="button" class="btn btn-line" data-w-act="back">Retour</button>' : '<button type="button" class="btn btn-line" data-w-act="empty">' + (isDemo ? 'Commencer vide' : 'Annuler') + '</button>') + '<button type="button" class="btn btn-gold" data-w-act="next">' + (step < 3 ? 'Suivant' : 'Créer mon budget') + '</button></div>';
      openDlg(h, 'Assistant budget, étape ' + step + ' sur 3');
      var first = dlg.querySelector('input'); if (first) first.focus();
    }
    function wsum(inc, fix) { var free = inc - fix - num(w.save); return free >= 0 ? 'Reste pour les dépenses courantes : <b>' + ils(free) + '</b>. Nous le répartirons en catégories, que vous pourrez modifier.' : '<b class="is-bad">Vos dépenses dépassent vos revenus de ' + ils(-free) + '.</b> Nous construirons quand même le budget et verrons où vous pouvez faire des économies.'; }
    function input(e) {
      var id = e.target.getAttribute && e.target.getAttribute('data-w'); if (!id) return;
      if (id[0] === 'i') w.inc[+id[1]] = e.target.value; else if (id === 's') w.save = e.target.value; else w.fix[id.slice(2)] = e.target.value;
      var el = dlg.querySelector('#tkz-wsum');
      if (el) el.innerHTML = wsum(num(w.inc[0]) + num(w.inc[1]), sum(Object.keys(w.fix).map(function (k) { return { a: w.fix[k] }; })));
    }
    function click(e) {
      var p = e.target.closest('[data-w-pct]');
      if (p) { var i = dlg.querySelector('[data-w=s]'); i.value = String(Math.round((num(w.inc[0]) + num(w.inc[1])) * p.getAttribute('data-w-pct') / 100)); input({ target: i }); return; }
      var b = e.target.closest('[data-w-act]'); if (!b) return;
      var a = b.getAttribute('data-w-act');
      if (a === 'back') { step--; show(); return; }
      if (a === 'next' && step < 3) { step++; show(); return; }
      if (a === 'empty' && !isDemo) { closeDlg(); return; }
      var fresh = isDemo;
      if (isDemo) { S = empty(); isDemo = false; }
      if (a === 'next') {
        if (fresh || w.inc[0] !== was.inc[0] || w.inc[1] !== was.inc[1]) S.inc = [[(S.inc[0] && S.inc[0].n) || 'Mes revenus', w.inc[0]], [(S.inc.length === 2 && S.inc[1].n) || 'Revenus supplémentaires', w.inc[1]]].filter(function (x) { return num(x[1]); }).map(function (x) { return { id: uid(), n: x[0], a: x[1] }; });
        var fix = [];
        names.forEach(function (n) {
          var old = fresh ? [] : S.fix.filter(function (f) { return f.n === n; });
          if (old.length && w.fix[n] === was.fix[n]) fix = fix.concat(old);
          else if (num(w.fix[n])) fix.push({ id: uid(), n: n, a: w.fix[n] });
        });
        S.fix = fix;
        S.save = w.save;
        split(true);
      }
      month = nowM(); tab = a === 'next' ? 'home' : 'budget'; save(); used('wizard'); closeDlg(); draw();
      toast('Votre budget est prêt ✓ et enregistré sur cet appareil');
      root.scrollIntoView({ block: 'start' });
      setTimeout(function () { $('#tkz-t-' + tab).focus({ preventScroll: true }); }, 60);
    }
    dlg.oninput = input; dlg.onclick = click;
    dlg.onkeydown = function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); dlg.querySelector('[data-w-act=next]').click(); } };
    dlg.addEventListener('close', function () { dlg.oninput = null; dlg.onclick = null; dlg.onkeydown = null; }, { once: true });
    show();
  }
  function split(onlyEmpty) {
    var free = calc(nowM()).free;
    var share = function (c) { var d = DEF.filter(function (x) { return x[0] === c.id; })[0]; return d && !(onlyEmpty && num(c.b)) ? d[3] : 0; };
    S.cats.forEach(function (c) { if (!share(c)) free -= num(c.b); }); // צדקה, קטגוריות אישיות ומה שכבר מולא
    if (free <= 0) return false;
    var total = S.cats.reduce(function (s, c) { return s + share(c); }, 0);
    if (!total) return false;
    S.cats.forEach(function (c) { if (share(c)) c.b = String(Math.floor(free * share(c) / total / 10) * 10); });
    return true;
  }

  // ---------- קבצים ----------
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  // כל הרשימות שאינן הוצאות או תקציב חודשי: לאקסל ולדוח. כל שורה: שם, סכום, פרטים.
  function lists() {
    var dmy = function (d) { return d ? d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : ''; };
    var join = function () { return Array.prototype.filter.call(arguments, Boolean).join(', '); };
    var defs = [
      ['Paiements échelonnés', 'inst', function (p) { var n = Math.round(num(p.count)); return [p.n, n > 0 ? r2(num(p.total) / n) : 0, join('Total ' + ilsT(num(p.total)) + ' en ' + n + ' paiements', p.first ? 'M' + mName(p.first) + (n > 0 ? ' à ' + mName(addM(p.first, n - 1)) : '') : '')]; }],
      ['Guemah et prêts', 'loans', function (l) { return [l.who, num(l.a), join(l.dir === 'lent' ? 'J\'ai prêté' : 'J\'ai emprunté', l.due ? 'À rembourser avant le ' + dmy(l.due) : '', l.paid ? 'Remboursé' : 'Ouvrir')]; }],
      ['Dettes et prêts', 'debts', function (d) { return [d.n, num(d.bal), join('Remboursement mensuel ' + ilsT(num(d.pay)), num(d.rate) ? 'Intérêts ' + num(d.rate) + '%' : '')]; }],
      ['Dépenses annuelles', 'annual', function (a) { return [a.n, num(a.a), 'Dans le ' + (MON[num(a.mo) - 1] || '')]; }],
      ['Objectifs d\'épargne', 'goals', function (g) { return [g.n, num(g.target), join('Déjà épargné ' + ilsT(num(g.have)), 'Par mois ' + ilsT(num(g.monthly)))]; }],
      ['Revenus saisonniers', 'seasonal', function (r) { return [r.n, num(r.a), 'Dans le ' + (MON[num(r.mo) - 1] || '')]; }],
      ['Fêtes et cadeaux', 'gifts', function (g) { return [g.who, num(g.a), join(g.dir === 'got' ? 'Reçu' : 'Donné', g.ev, dmy(g.d))]; }],
      ['Sommes que vous attendez', 'refunds', function (r) { return [r.n, num(r.a), r.due ? 'Attendu le ' + dmy(r.due) : '']; }],
      ['Portefeuilles', 'wallets', function (w) { return [w.n, r2(H.balance ? H.balance(w) : num(w.start)), 'Solde actuel']; }],
      ['Budget d\'événement', 'events', function (e) { return [e.n, num(e.cap), 'Nous avons dépensé ' + ilsT(sum(S.tx, function (t) { return e.n && t.tag === e.n && t.t !== 'in' ? t.a : 0; }))]; }],
      ['Actifs', 'assets', function (a) { return [a.n, num(a.a), '']; }]
    ];
    return defs.map(function (d) { return { title: d[0], rows: S[d[1]].map(d[2]).filter(function (r) { return r[0] || r[1]; }) }; }).filter(function (l) { return l.rows.length; });
  }
  function csv() {
    var rowsOut = [['Date', 'Type', 'Catégorie', 'Description', 'Montant']];
    S.tx.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (t) { rowsOut.push([t.d.slice(8) + '/' + t.d.slice(5, 7) + '/' + t.d.slice(0, 4), t.t === 'in' ? 'Insertion' : 'Dépense', catById(t.c).n, t.n, num(t.a)]); });
    rowsOut.push([], ['', 'budget mensuel', 'Type', 'Prénom', 'Montant']);
    S.inc.forEach(function (r) { rowsOut.push(['', 'budget mensuel', 'Revenu fixe', r.n, num(r.a)]); });
    S.fix.forEach(function (r) { rowsOut.push(['', 'budget mensuel', 'Charge fixe', r.n, num(r.a)]); });
    S.cats.forEach(function (k) { if (num(k.b)) rowsOut.push(['', 'budget mensuel', 'Catégorie', k.n, num(k.b)]); });
    // הסימון "תקציב חודשי" בכל שורה: כך ייבוא של הקובץ לא קורא אותן כהוצאות
    lists().forEach(function (l) { l.rows.forEach(function (r) { rowsOut.push(['', 'budget mensuel', l.title, r[0], r[1], r[2]]); }); });
    var body = rowsOut.map(function (r) {
      return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+@]/.test(c) || /^-\D/.test(c)) c = "'" + c; return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(',');
    }).join('\r\n');
    download('Budget familial – ' + iso(new Date()) + '.csv', '﻿' + body, 'text/csv;charset=utf-8');
    used('csv'); toast('Fichier enregistré. Il s\'ouvre dans Excel et Google Sheets.');
  }
  function backup() {
    download('Sauvegarde du budget – ' + iso(new Date()) + '.json', JSON.stringify(S), 'application/json');
    S.since = 0; S.seen.backup = Date.now(); persist(); draw(); used('backup'); toast('Fichier de sauvegarde téléchargé ✓');
  }
  function pickFile(accept, cb) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.hidden = true; document.body.appendChild(i);
    i.onchange = function () { if (i.files[0]) cb(i.files[0]); i.remove(); };
    i.click();
  }
  function restore() {
    pickFile('.json,application/json', function (f) {
      var rd = new FileReader();
      rd.onload = function () {
        var d = null;
        try { d = JSON.parse(rd.result); } catch (e) {}
        if (!d || !Array.isArray(d.tx) || !Array.isArray(d.cats)) { toast('Ce n\'est pas un fichier de sauvegarde de cet outil'); return; }
        var prev = S, wasDemo = isDemo;
        S = normalize(clean(d)); isDemo = false; save(); draw(); used('restore');
        toast('Budget restauré ✓ (' + S.tx.length + ' enregistrements)', function () { S = prev; isDemo = wasDemo; if (wasDemo) { try { localStorage.removeItem(KEY); } catch (e) {} } else persist(); draw(); });
      };
      rd.readAsText(f);
    });
  }
  // קובץ גיבוי שהגיע מבחוץ: מזהים, סמלים ומפתחות רק מתווים בטוחים (הם נכנסים ל-HTML)
  function clean(d) {
    var safeId = function (x) { return /^[\w-]{1,30}$/.test(x) ? x : uid(); };
    LISTS.forEach(function (k) {
      d[k] = (Array.isArray(d[k]) ? d[k] : []).filter(function (r) { return r && typeof r === 'object'; });
      d[k].forEach(function (r) { r.id = safeId(r.id); if (k === 'tx') { r.c = safeId(r.c); r.d = /^\d{4}-\d{2}-\d{2}$/.test(r.d) ? r.d : iso(new Date()); r.a = num(r.a); r.n = String(r.n || ''); if (r.parts) r.parts = (Array.isArray(r.parts) ? r.parts : []).map(function (p) { return { c: safeId(p.c), a: num(p.a) }; }); ['inst', 'w', 'w2'].forEach(function (f) { if (r[f]) r[f] = safeId(r[f]); }); } if (k === 'rules' || k === 'moves') { ['c', 'from', 'to'].forEach(function (f) { if (r[f]) r[f] = safeId(r[f]); }); } if (k === 'cats') r.i = String(r.i || '📦').replace(/[<>&"]/g, '').slice(0, 4); });
    });
    var snap = {};
    Object.keys(d.snap || {}).forEach(function (m) { var s = d.snap[m]; if (s) snap[m] = { inc: num(s.inc), fix: num(s.fix), annual: num(s.annual), debt: num(s.debt), save: num(s.save) }; });
    d.snap = snap;
    d.map = d.map && typeof d.map === 'object' ? d.map : {};
    d.since = 0;
    ['mods', 'del', 'seen', 'flow', 'maaser'].forEach(function (f) { d[f] = d[f] && typeof d[f] === 'object' ? d[f] : {}; });
    d.startDay = num(d.startDay) || 1;
    return d;
  }

  // ---------- ייבוא ----------
  function loadXlsx(cb) {
    if (window.XLSX) return cb();
    var s = document.createElement('script'); s.src = XLSX_URL; s.onload = cb;
    s.onerror = function () { toast('Le lecteur Excel ne s\'est pas chargé. Vérifiez votre connexion internet et réessayez.'); };
    document.head.appendChild(s);
  }
  function parseCsv(text) {
    var head = text.slice(0, 2000), sep = [',', ';', '\t'].sort(function (a, b) { return head.split(b).length - head.split(a).length; })[0];
    var out = [], row = [], cur = '', quote = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (quote) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else quote = false; } else cur += ch; }
      else if (ch === '"' && !cur) quote = true;
      else if (ch === sep) { row.push(cur); cur = ''; }
      else if (ch === '\n') { row.push(cur.replace(/\r$/, '')); out.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); out.push(row); }
    return out;
  }
  function dateOf(v) {
    if (typeof v === 'number' && v > 30000 && v < 80000) { var d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); }
    var s = String(v == null ? '' : v).trim(), m = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})/);
    if (m) return m[1] + '-' + pad(+m[2]) + '-' + pad(+m[3]);
    m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
    if (!m) return '';
    var y = +m[3]; if (y < 100) y += 2000;
    if (+m[2] > 12 || +m[2] < 1 || +m[1] > 31 || +m[1] < 1) return '';
    return y + '-' + pad(+m[2]) + '-' + pad(+m[1]);
  }
  // מוצאים את שורת הכותרות (תאריך/תיאור + סכום או חובה/זכות) ואז קוראים. מתאים לקובצי בנק, אשראי, אפליקציית התקציב והייצוא של הכלי.
  function parseRows(data) {
    var out = [], h = null, single = false;
    data.forEach(function (r) {
      r = r || [];
      var cells = Array.prototype.map.call(r, function (c) { return String(c == null ? '' : c).replace(/\s+/g, ' ').trim(); });
      var find = function (re) { for (var i = 0; i < cells.length; i++) if (re.test(cells[i].replace(/₪/g, '').trim())) return i; return -1; };
      if (cells.indexOf('budget mensuel') > -1) { h = null; return; } // חלק התקציב בייצוא של הכלי: אלה לא הוצאות
      var first = function (l) { for (var j = 0; j < l.length; j++) { var k = find(l[j]); if (k > -1) return k; } return -1; };
      var name = first([/בית.?ה?עסק|שם ה?עסק/, /^ה?פעולה$|^תיא?ו?ר|^תאור|^סוג ה?תנועה/, /^פרטים|^פירוט$|^שם$|^הערה$|description|merchant/i]);
      var date = find(/תאריך|^date$/i);
      var amt = find(/סכום.*חיוב|סכום לחיוב|חיוב בש/); if (amt < 0) amt = first([/^סכום/, /סכום|amount|^(זכות|חובה)\s*\/\s*(זכות|חובה)/i]);
      var deb = find(/^(בחובה|חובה|debit)(?!\s*\/)/i), cred = find(/^(בזכות|זכות|credit)(?!\s*\/)/i);
      var isData = cells.some(function (x) { return dateOf(x); });
      if (!isData && (name > -1 || date > -1) && (amt > -1 || deb > -1) && cells.filter(Boolean).length >= 2) {
        h = { n: name, d: date, a: amt, deb: deb, cred: cred, c: find(/^(ענף|קטגוריה)/), t: find(/^סוג$/) };
        if (deb < 0) single = true;
        return;
      }
      if (!h) return;
      var d = h.d > -1 ? dateOf(r[h.d]) : '', n = (cells[h.n] || '').replace(/^'(?=[=+@\-])/, ''), cat = cells[h.c] || '', type = cells[h.t] || '';
      var a = 0, kind = 'out';
      if (h.deb > -1) { a = num(r[h.deb]); if (!a && h.cred > -1) { a = num(r[h.cred]); if (a) kind = 'in'; } a = Math.abs(a); }
      else a = num(r[h.a]);
      if (type === 'Insertion') kind = 'in';
      if (!a || (!n && !cat) || /סה["״]?כ|סך הכל|יתרה|^total/i.test(n)) return;
      if (h.d > -1 && !d) return;
      var ours = !n && S && S.cats.some(function (c) { return c.n === cat; }); // תיאור ריק נשאר ריק, כדי שלא ייווצר כפול
      out.push({ d: d || iso(new Date()), n: (n || (ours ? '' : cat)).slice(0, 60), a: r2(a), cat: cat, t: kind, note: cells.filter(function (x) { return /תשלו/.test(x); }).join(' ') });
    });
    // קובץ בנק עם עמודה אחת מסומנת: רוב השורות במינוס = מינוס הוא הוצאה
    if (single) {
      var neg = out.filter(function (x) { return x.a < 0; }).length;
      if (neg > out.length / 2) out.forEach(function (x) { if (x.a < 0) x.a = -x.a; else x.t = 'in'; });
    }
    return out;
  }
  function importFile() {
    pickFile('.csv,.xlsx,.xls,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel', function (f) {
      var rd = new FileReader();
      openDlg('<h2>Lecture du fichier…</h2><p class="tkz-hint">Le fichier est lu ici, sur votre appareil, et n\'est envoyé nulle part.</p>', 'L\'importation');
      var fail = function () { openDlg('<h2>Nous n\'avons trouvé aucune opération ici</h2><p>Il vous faut un fichier avec une ligne d\'en-tête : date, description (ou nom du commerçant) et montant (ou débit / crédit). Le mieux est de télécharger un fichier « Excel » depuis le site de votre banque ou de votre société de carte de crédit.</p><p class="tkz-hint">Vous n\'avez qu\'un PDF ? Lisez-le avec l\'outil <a href="/kesef/ashrai/">relevé de carte de crédit</a>, puis ajoutez-le depuis là en un clic.</p>', 'Échec de l\'importation'); };
      rd.onerror = fail;
      rd.onload = function () {
        var buf = new Uint8Array(rd.result);
        if (/\.(csv|txt)$/i.test(f.name)) {
          var utf16 = buf[0] === 0xFF && buf[1] === 0xFE;
          var text = new TextDecoder(utf16 ? 'utf-16le' : 'utf-8').decode(buf);
          if (!utf16 && text.indexOf('\uFFFD') > -1) text = new TextDecoder('windows-1255').decode(buf);
          var rows = [];
          try { rows = parseRows(parseCsv(text.replace(/^﻿/, ''))); } catch (e) {}
          preview(rows, fail);
        } else loadXlsx(function () {
          var list = [];
          try {
            var wb = window.XLSX.read(buf, { type: 'array', cellDates: false });
            wb.SheetNames.forEach(function (sn) { list = list.concat(parseRows(window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }))); });
          } catch (e) {}
          preview(list, fail);
        });
      };
      rd.readAsArrayBuffer(f);
    });
  }
  function preview(list, fail) {
    if (!list.length) { fail(); return; }
    var seen = {};
    if (!isDemo) S.tx.forEach(function (t) { var k = t.d + '|' + num(t.a) + '|' + nameKey(t.n); seen[k] = (seen[k] || 0) + 1; });
    var fixed = isDemo ? [] : S.fix.map(function (x) { return nameKey(x.n); }).filter(function (x) { return x.length > 2; });
    H.rows.forEach(function (x) { if (x.prep) x.prep(list); });
    list.forEach(function (x) {
      var k = x.d + '|' + x.a + '|' + nameKey(x.n);
      x.dup = seen[k] > 0; if (x.dup) seen[k]--;
      x.fixed = x.t === 'out' && fixed.some(function (n) { return nameKey(x.n).indexOf(n) > -1; });
      x.c = catOf(x.n, x.cat);
    });
    var dups = list.filter(function (x) { return x.dup; }).length, ins = list.filter(function (x) { return x.t === 'in' && !x.dup; }).length, fx = list.filter(function (x) { return x.fixed && !x.dup; }).length;
    var opt = { ins: false, fx: false };
    var chosen = function () { return list.filter(function (x) { return !x.dup && (x.t !== 'in' || opt.ins) && (!x.fixed || opt.fx); }); };
    function body() {
      var got = chosen(), ms = {}; got.forEach(function (x) { ms[per(x.d)] = 1; });
      return '<p class="tkz-note is-good">' + got.length + ' enregistrements, ' + ils(sum(got.filter(function (x) { return x.t === 'out'; }))) + ' dépenses' + (Object.keys(ms).length > 1 ? ', en ' + Object.keys(ms).length + ' mois plus tôt' : '') + '</p><div class="tkz-prev">' + got.slice(0, 6).map(function (x) { return '<div><span>' + catById(x.c).i + ' ' + esc(x.n || catById(x.c).n) + ' <small><bdi dir="ltr">' + x.d.slice(8) + '.' + x.d.slice(5, 7) + '</bdi></small></span><b>' + ils(x.a, true) + '</b></div>'; }).join('') + (got.length > 6 ? '<div><small>Plus ' + (got.length - 6) + '…</small></div>' : '') + '</div>';
    }
    openDlg('<h2>Vérifier et ajouter</h2><div id="tkz-pv">' + body() + '</div>' +
      (dups ? '<p class="tkz-hint">' + dups + ' enregistrements existent déjà et ne seront pas ajoutés à nouveau.</p>' : '') +
      (ins ? '<label class="tkz-check"><input type="checkbox" data-o="ins"> Ajouter aussi ' + ins + ' entrées de revenus (si votre salaire figure déjà dans le budget, laissez décoché)</label>' : '') +
      (fx ? '<label class="tkz-check"><input type="checkbox" data-o="fx"> Ajouter aussi ' + fx + ' opérations qui ressemblent à des charges fixes déjà enregistrées</label>' : '') +
      H.rows.map(function (x) { return x.html ? x.html(list) : ''; }).join('') +
      '<p class="tkz-hint">Les catégories ont été détectées d\'après le nom du commerçant. Touchez une dépense pour la changer, l\'outil s\'en souviendra.</p><div class="tkz-actions"><button type="button" class="btn btn-gold" id="tkz-ok">Ajouter</button><button type="button" class="btn btn-line" data-d="close">Annuler</button></div>', 'Aperçu avant importation');
    dlg.querySelectorAll('[data-o]').forEach(function (c) { c.addEventListener('change', function () { opt[c.getAttribute('data-o')] = c.checked; dlg.querySelector('#tkz-pv').innerHTML = body(); }); });
    document.getElementById('tkz-ok').addEventListener('click', function () {
      var got = chosen();
      if (!got.length) { closeDlg(); return; }
      if (isDemo) {
        S = empty(); isDemo = false;
        got.forEach(function (x) { x.c = catOf(x.n, x.cat); });
      }
      var ids = {};
      var undo = [];
      got.forEach(function (x) { var id = uid(); ids[id] = 1; x.rec = { id: id, d: x.d, a: x.a, c: x.c, n: x.n, t: x.t }; S.tx.push(x.rec); });
      H.rows.forEach(function (h) { if (h.apply) { var u = h.apply(got, dlg); if (u) undo.push(u); } });
      month = got.map(function (x) { return per(x.d); }).sort().pop();
      if (month > nowM()) month = nowM();
      tab = 'home'; save(); closeDlg(); draw(); used('import');
      toast('Ajouté ' + got.length + ' enregistrements ✓', function () { S.tx = S.tx.filter(function (t) { return !ids[t.id]; }); undo.forEach(function (f) { f(); }); save(); draw(); });
    });
  }
  function fromAshrai() {
    var a = store('kesef-ashrai'); if (!a || !a.tx) return;
    preview(a.tx.filter(function (t) { return t.d && num(t.a); }).map(function (t) { return { d: dayIn(t.d, startDay()), n: t.n, a: num(t.a), cat: t.c, t: 'out' }; }), function () { toast('Aucune opération datée pour cette période'); });
  }

  // ---------- הדפסה ושיתוף ----------
  function printHtml(html) {
    var box = document.getElementById('tkz-print');
    if (!box) { box = document.createElement('div'); box.id = 'tkz-print'; document.body.appendChild(box); }
    box.innerHTML = html;
    document.body.classList.add('tkz-printing');
    var done = function () { document.body.classList.remove('tkz-printing'); document.removeEventListener('pointerdown', done, true); document.removeEventListener('keydown', done, true); };
    window.print();
    setTimeout(function () { document.addEventListener('pointerdown', done, true); document.addEventListener('keydown', done, true); }, 500);
  }
  function table(head, body) { return '<table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + body.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
  function report() {
    var c = calc(month);
    var h = '<h1>Budget familial · ' + mName(month) + '</h1><div class="pr-top"><div><span>Revenus</span><b>' + ils(c.inc) + '</b></div><div><span>Fixes, annuelles et dettes</span><b>' + ils(c.fix + c.annual + c.debt + c.inst + c.maaser) + '</b></div><div><span>Épargne</span><b>' + ils(c.save) + '</b></div><div><span>Dépenses</span><b>' + ils(c.spent) + '</b></div><div class="pr-main"><span>Reste</span><b>' + ils(c.left) + '</b></div></div>';
    if (c.spent > 0) h += donut(c.cats, c.spent);
    h += '<h2>Budget et réel</h2>' + table(['Catégorie', 'Budget', 'Réel', 'Écart'], S.cats.filter(function (k) { return num(k.b) || c.cats[k.id]; }).map(function (k) { var v = c.cats[k.id] || 0; return [esc(k.n), num(k.b) ? ils(num(k.b)) : '', ils(v), num(k.b) ? ils(num(k.b) - v) : '']; }));
    if (S.fix.length) h += '<h2>Charges fixes</h2>' + table(['Prénom', 'Par mois'], S.fix.map(function (r) { return [esc(r.n), ils(num(r.a))]; }));
    lists().forEach(function (l) { h += '<h2>' + esc(l.title) + '</h2>' + table(['Prénom', 'Montant', 'Détails'], l.rows.map(function (r) { return [esc(r[0]), ils(r[1], true), esc(r[2])]; })); });
    if (c.tx.length) h += '<h2>Détails</h2>' + table(['Date', 'Description', 'Catégorie', 'Montant'], c.tx.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (t) { return ['<bdi dir="ltr">' + t.d.slice(8) + '.' + t.d.slice(5, 7) + '</bdi>', esc(t.n), esc(catById(t.c).n), (t.t === 'in' ? '+' : '') + ils(num(t.a), true)]; }));
    h += '<p class="pr-foot">Créé gratuitement sur hakelim.com/kesef/taktziv · projet d\'outils de Gilad Rachamim</p>';
    used('print'); printHtml(h);
  }
  function blank() {
    var line = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(['', '', '', '']); return a; };
    used('print_blank');
    printHtml('<h1>Feuille de revenus et dépenses · Mois ________</h1><h2>Revenus</h2>' + table(['Origine', 'Date', 'Montant', 'Note'], line(4)) + '<h2>Charges fixes</h2>' + table(['Pour quoi', 'Date de l\'opération', 'Montant', 'Note'], line(8)) + '<h2>Dépenses variables</h2>' + table(['Pour quoi', 'Date', 'Montant', 'Catégorie'], line(18)) + '<p class="pr-sum">Total des revenus : ________ · Total des dépenses : ________ · Reste : ________</p><p class="pr-foot">Imprimez-en d\'autres gratuitement : hakelim.com/kesef/taktziv</p>');
  }
  function wa() {
    var c = calc(month);
    var top = Object.keys(c.cats).sort(function (a, b) { return c.cats[b] - c.cats[a]; }).slice(0, 4).map(function (k) { return '• ' + catById(k).n + ': ' + ilsT(c.cats[k]); });
    var text = '*Notre budget, ' + mName(month) + '*\nRevenus : ' + ilsT(c.inc) + '\nFixes, annuelles et dettes : ' + ilsT(c.fix + c.annual + c.debt + c.inst + c.maaser) + '\nDépensé : ' + ilsT(c.spent) + '\n*Reste : ' + ilsT(c.left) + '*' + (top.length ? '\n\n' + top.join('\n') : '') + '\n\nL\'outil (gratuit) : https://hakelim.com/kesef/taktziv/';
    used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
  var installEvent = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvent = e; });
  function install() {
    if (installEvent) { installEvent.prompt(); installEvent = null; used('install'); return; }
    openDlg('<h2>Installer sur l\'écran d\'accueil</h2><p><b>Sur iPhone :</b> ouvrez dans Safari, touchez le bouton Partager, puis « Sur l\'écran d\'accueil ».</p><p><b>Sur Android et ordinateurs :</b> dans le menu du navigateur, choisissez « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».</p><p class="tkz-hint">Une fois installé, l\'outil s\'ouvre comme une application, même sans internet.</p>', 'Installer');
  }

  // ---------- אירועים ----------
  var armed = null;
  function twice(btn, text) {
    if (armed === btn) { armed = null; return true; }
    armed = btn; var was = btn.innerHTML; btn.textContent = text; btn.classList.add('is-armed');
    setTimeout(function () { if (armed === btn) armed = null; btn.innerHTML = was; btn.classList.remove('is-armed'); }, 3500);
    return false;
  }
  function focusLast(group) { var all = $$('[data-g="' + group + '"][data-k=n]'); if (all.length) all[all.length - 1].focus(); }
  var VIEW_ONLY = { alltx: 1, hide: 1, receive: 1, envelopes: 1, tab: 1, month: 1, prev: 1, next: 1, sec: 1, wizard: 1, install: 1, blank: 1, import: 1, restore: 1 };

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    var a = b.dataset.act, g = b.dataset.g, v = b.dataset.v, item = b.closest('[data-id]');
    if (isDemo && !VIEW_ONLY[a]) { wizard(); return; }
    if (H.actions[a]) { H.actions[a](b, item, v); return; }
    if (a === 'tab') { tab = v; draw(); }
    else if (a === 'alltx') { allTx = !allTx; draw(); }
    else if (a === 'prev') { month = addM(month, -1); draw(); }
    else if (a === 'next') { month = addM(month, 1); draw(); }
    else if (a === 'month') { month = v; draw(); }
    else if (a === 'sec') { tab = v === 'data' || v === 'app' || v === 'mods' ? 'more' : 'ahead'; openSec[v] = 1; draw(); var sm = $('[data-sec="' + v + '"] > summary'); if (sm) { sm.focus(); sm.scrollIntoView({ block: 'center' }); } }
    else if (a === 'add') addForm();
    else if (a === 'edit') addForm(v);
    else if (a === 'wizard') wizard();
    else if (a === 'new') {
      var proto = { inc: { n: '', a: '' }, fix: { n: '', a: '' }, goals: { n: '', target: '', have: '', monthly: '' }, debts: { n: '', bal: '', rate: '', pay: '' }, annual: { n: '', a: '', mo: new Date().getMonth() + 1 } }[g] || H.protos[g]();
      S[g].push(Object.assign({ id: uid() }, proto)); save(); draw(); focusLast(g);
    }
    else if (a === 'idea') { S.fix.push({ id: uid(), n: v, a: '' }); save(); draw(); var all = $$('[data-g=fix][data-k=a]'); all[all.length - 1].focus(); }
    else if (a === 'del') {
      var list = S[g], i = list.map(function (x) { return x.id; }).indexOf(item.dataset.id), old = list[i];
      list.splice(i, 1); save(); draw(); toast('Supprimé', function () { list.splice(i, 0, old); save(); draw(); });
    }
    else if (a === 'newcat') { S.cats.push({ id: uid(), n: 'Nouvelle catégorie', i: '🏷️', b: '' }); save(); draw(); var c = $$('.tkz-cname'); c[c.length - 1].select(); }
    else if (a === 'delcat') {
      var ci = S.cats.map(function (x) { return x.id; }).indexOf(item.dataset.id), cat = S.cats[ci];
      S.cats.splice(ci, 1); save(); draw(); toast('Catégorie supprimée. Ses dépenses passent dans « Divers ».', function () { S.cats.splice(ci, 0, cat); save(); draw(); });
    }
    else if (a === 'split') {
      var before = S.cats.map(function (x) { return x.b; });
      if (!split(false)) { toast('Renseignez d\'abord les revenus et les charges fixes'); return; }
      save(); draw(); toast('Nous avons réparti l\'argent disponible. Vous pouvez modifier n\'importe quel montant.', function () { S.cats.forEach(function (x, j) { x.b = before[j]; }); save(); draw(); });
    }
    else if (a === 'from-minuyim') {
      var mi = store('kesef-minuyim'), n = 0;
      (mi && mi.list || []).forEach(function (x) {
        if (!num(x.p) || x.cut || S.fix.some(function (f) { return nameKey(f.n) === nameKey(x.n); })) return;
        S.fix.push({ id: uid(), n: x.n, a: String(x.per === 'y' ? Math.round(num(x.p) / 12) : num(x.p)) }); n++;
      });
      save(); draw(); toast(n ? 'Ajouté ' + n + ' abonnements ajoutés aux charges fixes' : 'Tous les abonnements figurent déjà dans la liste');
    }
    else if (a === 'import') importFile();
    else if (a === 'from-ashrai') fromAshrai();
    else if (a === 'csv') csv();
    else if (a === 'backup') backup();
    else if (a === 'restore') restore();
    else if (a === 'report') report();
    else if (a === 'blank') blank();
    else if (a === 'wa') wa();
    else if (a === 'install') install();
    else if (a === 'wipe') {
      if (!twice(b, 'Touchez à nouveau pour supprimer tout le budget')) return;
      try { localStorage.removeItem(KEY); localStorage.removeItem('kesef-taktziv'); } catch (er) {}
      load(); month = nowM(); tab = 'home'; draw(); toast('Tout a été supprimé de cet appareil');
    }
  });

  root.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'tkz-q') { q = t.value; $('#tkz-list').innerHTML = txRows(); return; }
    if (t.dataset.set) return;
    var g = t.dataset.g; if (!g) return;
    if (isDemo) { wizard(); return; }
    var k = t.dataset.k, item = t.closest('[data-id]');
    if (g === 'save') S.save = t.value;
    else {
      var list = g === 'cat' ? S.cats : S[g], rec = list.filter(function (x) { return x.id === item.dataset.id; })[0];
      if (!rec) return;
      rec[k] = t.type === 'checkbox' ? t.checked : t.value;
      var info = item.querySelector('[data-info]');
      if (info && (g === 'goals' || g === 'debts')) info.innerHTML = g === 'goals' ? goalInfo(rec) : debtInfo(rec);
    }
    save();
    var live = function (name, html) { var el = $('[data-live=' + name + ']'); if (el) el.innerHTML = html; };
    live('inc', ils(sum(S.inc))); live('fix', ils(sum(S.fix))); live('budsum', budLine(calc(month), sum(S.cats, function (c) { return c.b; })));
  });
  // אחרי שעוזבים שדה: לרענן את הפסים והסיכומים בלי לקפוץ באמצע הקלדה
  root.addEventListener('change', function (e) {
    var t = e.target, key = t.dataset.set;
    if (key) {
      if (isDemo) { wizard(); return; }
      var val = t.type === 'checkbox' ? t.checked : t.value, p = key.split('.');
      if (p.length > 1) (S[p[0]] = S[p[0]] || {})[p[1]] = val; else S[key] = val;
      if (key === 'startDay') month = nowM();
      save(); draw(); return;
    }
    if (!t.dataset.g || isDemo) return;
    used('plan');
    if (['inc', 'fix', 'save'].indexOf(t.dataset.g) < 0) {
      setTimeout(function () { var a = document.activeElement; if (!view.contains(a) || !/INPUT|SELECT/.test(a.tagName) || a === t && t.tagName === 'SELECT' || a.type === 'checkbox') draw(); }, 120);
    }
  });
  root.addEventListener('toggle', function (e) { var id = e.target.dataset && e.target.dataset.sec; if (id) openSec[id] = e.target.open ? 1 : 0; }, true);
  $('.tkz-tabs').addEventListener('keydown', function (e) {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
    var tabs = $$('[role=tab]'), i = tabs.indexOf(e.target), n = tabs[e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowLeft' ? 1 : -1) + tabs.length) % tabs.length];
    e.preventDefault(); n.click(); n.focus();
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); draw(); } });
  // הכפתור הצף מופיע רק כשהכלי על המסך
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { root.classList.toggle('in-view', es[0].isIntersecting); }, { rootMargin: '0px 0px -30% 0px' }).observe(root);
  else root.classList.add('in-view');

  function stickTop() {
    var hd = document.querySelector('header.topbar'), top = 0;
    if (hd) { var cs = getComputedStyle(hd); if (cs.position === 'sticky' || cs.position === 'fixed') top = Math.max(0, hd.offsetHeight + (parseFloat(cs.top) || 0)); }
    root.style.setProperty('--tkz-top', Math.round(top) + 'px');
  }
  window.addEventListener('resize', stickTop);
  window.addEventListener('load', stickTop);
  stickTop();

  function boot() {
    load(); month = nowM();
  if (!isDemo) used('calc');
  draw();
  if (S.migrated && !S.migratedSeen) { S.migratedSeen = 1; persist(); toast('Le budget enregistré a été transféré vers le nouvel outil ✓'); }
  if (/[?&]add\b/.test(location.search) && !isDemo) addForm();
    var cm = location.search.match(/[?&]add=([\w-]+)/); if (cm && dlg.open) $$('input[name=c]', dlg).forEach(function (r) { r.checked = r.value === cm[1]; });
    offline();
  }
  // בלי אינטרנט: ה-service worker של /kesef/ (נרשם כאן), ועותק של הדף והקבצים כבר בביקור הראשון.
  // הדף מתרענן בכל ביקור, וקבצים ישנים נמחקים, כדי שקוד ישן לא ירוץ על נתונים חדשים.
  function offline() {
    if (!window.isSecureContext) return;
    if (navigator.serviceWorker) navigator.serviceWorker.register('/kesef/sw.js', { scope: '/kesef/' }).catch(function () {});
    if (!window.caches) return;
    var urls = Array.prototype.map.call(document.querySelectorAll('script[src^="/assets/"],link[rel=stylesheet][href^="/assets/"]'), function (e) { return e.getAttribute('src') || e.getAttribute('href'); });
    var page = location.pathname;
    caches.open('tkz-offline').then(function (c) {
      return Promise.all(urls.map(function (u) { return c.match(u).then(function (hit) { return hit || c.add(u); }); }))
        .then(function () { return c.add(page); })
        .then(function () { return c.keys(); })
        .then(function (keys) { keys.forEach(function (k) { var u = new URL(k.url); if (u.pathname !== page && urls.indexOf(u.pathname + u.search) < 0 && u.pathname.indexOf('/assets/') === 0) c.delete(k); }); });
    }).catch(function () {});
  }
  window.TKZ = {
    H: H, on: on, sec: sec, field: field, bar: bar, ils: ils, ilsT: ilsT, esc: esc, num: num, r2: r2, uid: uid, pad: pad, iso: iso, sum: sum, nameKey: nameKey, store: store, used: used,
    MON: MON, addM: addM, mName: mName, dim: dim, per: per, range: range, dayIn: dayIn, dnum: dnum, dShort: dShort, monthsBetween: monthsBetween, nowM: nowM, startDay: startDay,
    bud: bud, demoCheck: function () { if (isDemo) { wizard(); return true; } return false; }, calc: calc, catById: catById, catOf: catOf, color: color, payoff: payoff, durText: durText, parts: parts, table: table, printHtml: printHtml, download: download, pickFile: pickFile, clean: clean, normalize: normalize, LISTS: LISTS,
    toast: toast, openDlg: openDlg, closeDlg: closeDlg, dlg: dlg, view: view, root: root,
    S: function () { return S; }, isDemo: function () { return isDemo; }, month: function () { return month; }, draw: draw, save: save, wizard: wizard,
    setState: function (n) { S = n; isDemo = false; save(); draw(); }, openSec: openSec,
    goto: function (t, m) { tab = t; if (m) month = m; draw(); }, addForm: addForm
  };
  // הקבצים tkz-*.js (defer) נרשמים לפני DOMContentLoaded
  if (document.readyState === 'complete') setTimeout(boot, 0); else document.addEventListener('DOMContentLoaded', boot);
})();
