// גל 34: מזלות (מזל לפי תאריך + מסר יומי לשעשוע) ומחשבון מחזור. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g34]');
  if (!box) return;
  var kind = box.getAttribute('data-g34');
  var $ = function (s) { return box.querySelector(s); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function iso(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function g(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  var WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'Chabbat'];
  var today = (function () { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); })();

  /* ---------- מזלות ---------- */
  var S = [
    ['tale', 'Bélier', 321], ['shor', 'Taureau', 420], ['teomim', 'Gémeaux', 521], ['sartan', 'Cancer', 621],
    ['aryeh', 'Lion', 723], ['betula', 'Vierge', 823], ['moznayim', 'Balance', 923], ['akrav', 'Scorpion', 1023],
    ['keshet', 'Sagittaire', 1122], ['gdi', 'Capricorne', 1222], ['dli', 'Verseau', 120], ['dagim', 'Poissons', 219]];
  function western(d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate(), best = 9;
    var order = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    order.forEach(function (i) { if (v >= S[i][2]) best = i; });
    return best;
  }
  var HM = { nisan: [0, 'Nissan'], iyar: [1, 'Iyar'], sivan: [2, 'Sivan'], tamuz: [3, 'Tamouz'], av: [4, 'Av'], elul: [5, 'Eloul'], tishri: [6, 'Tichri'], tishrei: [6, 'Tichri'], heshvan: [7, 'Hechvan'], cheshvan: [7, 'Hechvan'], kislev: [8, 'Kislev'], tevet: [9, 'Tevet'], shevat: [10, 'Chevat'], adar: [11, 'Adar'], 'adar i': [11, 'Adar I'], 'adar ii': [11, 'Adar II'] };
  function hebrew(d) {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      var m = HM[(o.month || '').toLowerCase()];
      return m ? { i: m[0], month: m[1], day: +o.day } : null;
    } catch (e) { return null; }
  }
  var MSG = {
    'Pour aujourd’hui': ['Choisissez une petite chose longtemps repoussée et terminez-la avec joie.', 'Commencez par un seul pas, pas besoin d’un plan parfait.', 'Aujourd’hui, écoutez un peu plus que vous ne parlez.', 'Arrêtez-vous un instant et remerciez pour une bonne chose.', 'Rangez un petit coin, cela mettra aussi de l’ordre dans vos idées.', 'Choisissez l’essentiel et soyez serein pour le reste.', 'Aidez quelqu’un pour une petite chose, cela illuminera aussi votre journée.', 'Quand quelque chose paraît compliqué, découpez-le en petites étapes.', 'Sortez prendre l’air, respirez à fond et contemplez la création.', 'Parlez-vous avec bienveillance, comme à un ami cher.', 'Une seule question franche peut dissiper bien des confusions.', 'Accordez du repos à votre corps ce soir : préserver sa santé est aussi une mitsva.'],
    'Dans vos relations': ['Demandez à un proche comment il va et attendez la réponse.', 'Un geste simple et sincère vaut beaucoup.', 'Consacrez du temps sans téléphone à ceux que vous aimez.', 'Dites merci pour une chose qui semble aller de soi.', 'Si quelque chose vous gêne, dites-le avec douceur et respect.', 'Commencez la matinée par un sourire, il se transmet.', 'Appelez un ami à qui vous n’avez pas parlé depuis longtemps.', 'Jugez favorablement avant de conclure.', 'Partagez un repas ensemble, même court.', 'Faites l’éloge de quelqu’un devant d’autres.', 'Faites la paix tôt : une petite concession préserve le lien.'],
    'Au travail et pour la parnassa': ['Commencez par la tâche difficile, et vous aurez le cœur léger ensuite.', 'Avant un gros achat, laissez passer une nuit.', 'Tenez brièvement au courant ceux qui vous attendent.', 'Vérifiez encore une fois avant d’envoyer.', 'Demandez de l’aide à quelqu’un qui s’y connaît, ce n’est pas une faiblesse.', 'Notez trois choses pour aujourd’hui, cela suffit.', 'Faites vos efforts avec droiture et confiez le résultat à D.ieu.', 'Apprenez aujourd’hui une chose nouvelle.', 'Mettez de côté une petite somme pour la tsedaka.', 'Accordez vos attentes avant de commencer à deux.', 'Une demi-heure de concentration fait beaucoup avancer.']
  };
  var CHIZUK = ['« Qui est riche ? Celui qui se réjouit de sa part » (Avot 4, 1)', '« Juge toute personne favorablement » (Avot 1, 6)', '« Accueille chacun avec un visage avenant » (Avot 1, 15)', '« Dis peu et fais beaucoup » (Avot 1, 15)', '« Il ne t’incombe pas d’achever l’ouvrage, mais tu n’es pas libre de t’en dispenser » (Avot 2, 16)', '« Et si ce n’est pas maintenant, quand ? » (Avot 1, 14)', '« Qui est sage ? Celui qui apprend de tout homme » (Avot 4, 1)', '« Une mitsva entraîne une mitsva » (Avot 4, 2)', '« Tu aimeras ton prochain comme toi-même » (Lévitique 19, 18)', '« Servez l’Éternel avec joie » (Psaumes 100, 2)', '« L’Éternel est bon pour tous, et sa miséricorde s’étend à toutes ses œuvres » (Psaumes 145, 9)', '« Espère en l’Éternel, sois fort et que ton cœur s’affermisse » (Psaumes 27, 14)'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function daily(i, out, offset) {
    var day = add(today, offset || 0), k = iso(day) + '|' + S[i][0];
    out.textContent = '';
    out.appendChild(el('h2', null, 'Encouragement du jour pour le signe ' + S[i][1] + ' · ' + WD[day.getDay()] + ' ' + g(day)));
    Object.keys(MSG).forEach(function (cat) {
      var p = el('p'); p.appendChild(el('b', null, cat + ': ')); p.appendChild(document.createTextNode(MSG[cat][hash(k + cat) % MSG[cat].length])); out.appendChild(p);
    });
    var q = el('p'); q.appendChild(el('b', null, 'Parole d’encouragement : ')); q.appendChild(document.createTextNode(CHIZUK[hash(k + 'chizuk') % CHIZUK.length])); out.appendChild(q);
    out.appendChild(el('p', 'g34-fun', 'Pas une prévision, mais un encouragement. Le bon choix est entre vos mains, et « Israël n’a pas de mazal ».'));
  }
  if (kind === 'sign') {
    var si = +box.getAttribute('data-sign'), off = 0, dout = $('[data-daily]');
    daily(si, dout, 0);
    $('[data-next]').addEventListener('click', function () { used('tomorrow'); off = off ? 0 : 1; daily(si, dout, off); this.textContent = off ? 'Revenir au message du jour' : 'Le message de demain'; });
  }
  if (kind === 'hub') {
    var res = $('[data-res]'), dbox = $('[data-daily]'), sel = $('[data-pick]');
    var show = function (click) {
      var d = parse($('[data-date]').value);
      res.textContent = '';
      if (!d || d.getFullYear() < 1900 || d > add(today, 1)) { res.appendChild(el('p', null, 'Choisissez une date de naissance entre 1900 et aujourd’hui.')); return; }
      var w = western(d), h = hebrew($('[data-night]').checked ? add(d, 1) : d);
      res.appendChild(el('div', 'g34-big', 'Signe selon la date civile : ' + S[w][1]));
      var a = el('a', 'gold', 'Tous les traits du signe ' + S[w][1]); a.href = '/kelim/chashiva/mazalot/' + S[w][0] + '/'; res.appendChild(a);
      if (h) {
        res.appendChild(el('div', 'g34-big', 'Signe selon la date hébraïque : ' + S[h.i][1]));
        res.appendChild(el('p', null, 'Vous êtes né(e) au mois de ' + h.month + '. ' + (h.i === w ? 'Les deux calculs concordent.' : 'Ici les deux calculs diffèrent, et c’est très fréquent.')));
        if (h.i !== w) { var b = el('a', 'gold', 'Tous les traits du signe ' + S[h.i][1]); b.href = '/kelim/chashiva/mazalot/' + S[h.i][0] + '/'; res.appendChild(b); }
      }
      var v = (d.getMonth() + 1) * 100 + d.getDate();
      if (S.some(function (s) { return Math.abs(v - s[2]) <= 1; })) res.appendChild(el('p', 'g34-fun', 'Vous êtes né(e) exactement à la limite entre deux signes. L’heure et l’année peuvent déplacer cette limite d’un jour.'));
      sel.value = String(w); daily(w, dbox, 0);
      if (click) { used('sign'); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    };
    $('[data-go]').addEventListener('click', function () { show(true); });
    sel.addEventListener('change', function () { used('pick'); daily(+sel.value, dbox, 0); });
    show(false);
  }

  /* ---------- מחשבון מחזור ---------- */
  if (kind === 'machzor') {
    var KEY = 'mz1', out = $('[data-res]');
    var calc = function (st) {
      var L = parse(st.d), c = +st.c, len = +st.len;
      if (!L || L > today) return { err: 'Choisissez le premier jour de vos dernières règles (pas une date future).' };
      if (!(c >= 21 && c <= 45)) return { err: 'La durée du cycle doit être de 21 à 45 jours.' };
      if (!(len >= 2 && len <= 10)) return { err: 'La durée des règles doit être de 2 à 10 jours.' };
      var rows = [], n = Math.max(1, Math.ceil((today - L) / 864e5 / c));
      for (var k = n; k < n + 6; k++) { var s = add(L, k * c); rows.push({ s: s, e: add(s, len - 1), ov: add(s, c - 14) }); }
      var expected = add(L, c), late = Math.round((today - expected) / 864e5);
      return { L: L, c: c, len: len, rows: rows, late: late };
    };
    var render = function (st, example) {
      var r = calc(st); out.textContent = '';
      if (r.err) { out.appendChild(el('p', null, r.err)); return; }
      if (example) out.appendChild(el('p', 'g34-fun', 'Exemple : règles il y a deux semaines, cycle de 28 jours. Saisissez votre date.'));
      var next = r.rows[0].s, left = Math.round((next - today) / 864e5);
      out.appendChild(el('div', 'g34-big', 'Prochaines règles : ' + g(next) + ' (' + WD[next.getDay()] + ')'));
      out.appendChild(el('p', null, left === 0 ? 'C’est aujourd’hui.' : left === 1 ? 'Demain.' : 'Dans ' + left + ' jours.'));
      if (r.late > 0 && r.late < r.c) out.appendChild(el('p', null, 'Attention : d’après la date saisie, des règles étaient attendues le ' + g(add(r.L, r.c)) + ', il y a ' + r.late + (r.late === 1 ? ' jour' : ' jours') + '. Si elles sont arrivées, mettez la date à jour. Sinon et si une grossesse est possible, il est conseillé de faire un test. Les dates ci-dessous ne sont exactes que si elles sont arrivées à temps.'));
      var cur = add(next, -r.c), ov = add(cur, r.c - 14);
      out.appendChild(el('p', null, 'Ovulation estimée pour le cycle en cours : ' + g(ov) + '. Jours fertiles : environ du ' + g(add(ov, -5)) + ' au ' + g(add(ov, 1)) + '.'));
      var t = el('table'), h = el('tr');
      ['Début', 'Fin', 'Ovulation estimée'].forEach(function (x) { h.appendChild(el('th', null, x)); }); t.appendChild(h);
      r.rows.forEach(function (row) { var tr = el('tr'); [row.s, row.e, row.ov].forEach(function (d) { tr.appendChild(el('td', null, g(d))); }); t.appendChild(tr); });
      out.appendChild(t);
      out.appendChild(el('p', 'g34-fun', 'Estimation uniquement : ni un moyen de contraception ni un substitut à un médecin.'));
    };
    var fld = function (n) { return $('[data-' + n + ']'); };
    $('[data-go]').addEventListener('click', function () {
      var st = { d: fld('date').value, c: fld('cycle').value, len: fld('len').value };
      if (!calc(st).err) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      render(st); used('calc'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    var sv; try { sv = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (sv && sv.d) { fld('date').value = sv.d; fld('cycle').value = sv.c; fld('len').value = sv.len; render(sv); }
    else render({ d: iso(add(today, -14)), c: 28, len: 5 }, true);
  }
})();
