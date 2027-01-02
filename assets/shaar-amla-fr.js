/* "כמה עמלה גבו ממני": דולרים, מה שירד בשקלים ותאריך – מול השער היציג של אותו יום.
   אותו מקור שער כמו cheshbon-shaar.js (ה-Worker kelim-shaar, בנק ישראל). הסכומים לא נשלחים. */
(function (root) {
  'use strict';
  function num(v) { var s = String(v).replace(/[^\d.\-]/g, ''); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? parseFloat(s) : NaN; }
  function fee(usd, ils, rate) {
    if (!(usd > 0 && ils > 0 && rate > 0)) return null;
    var base = usd * rate;
    return { base: base, paid: ils / usd, margin: ils / usd - rate, extra: ils - base, pct: (ils / base - 1) * 100 };
  }
  if (typeof module === 'object' && module.exports) { module.exports = { fee: fee, num: num }; return; }

  var LANG = (document.documentElement.lang || 'he').slice(0, 2);
  var I18N = {
    he: { loc: 'fr-FR', over: function (p) { return 'Vous avez payé ' + p + ' au-dessus du taux représentatif'; }, under: function (p) { return 'Vous avez payé ' + p + ' de moins que le taux représentatif'; }, same: 'Vous avez payé exactement le taux représentatif',
      rate: 'השער היציג', per: ' ₪ pour un dollar', paid: 'Votre taux réel : ', margin: 'Surcoût par dollar : ', would: 'Au taux représentatif, le montant débité aurait été de ', diff: ' ₪ ; différence : ',
      low: 'Le montant est inférieur au taux représentatif, la conversion a donc probablement été faite à une autre date. Vérifiez la date de conversion sur votre relevé.', high: 'L\'écart est très important. Vérifiez les montants et la date, ainsi que la présence éventuelle de frais fixes ou de frais de port dans le montant en shekels.',
      example: 'דוגמה: 100 דולר עם תוספת של 3%.', noRate: function (d) { return 'ב-' + d + ' לא פורסם שער, ולכן נלקח האחרון שפורסם לפניו.'; },
      note: 'תאריך ההמרה בפועל יכול להיות שונה מתאריך הקנייה או החיוב, ואז גם השער אחר. המרווח כולל את העמלה ואת הפרש השער יחד.',
      title: 'Quels frais m\'ont été facturés', sum: function (u, i, d) { return 'Quels frais m\'ont été facturés : ' + u + ' dollars, débités ' + i + ' ₪ (' + d + ')'; }, tail: 'תאריך ההמרה בפועל יכול להיות שונה.',
      url: '', fail: 'לא הצלחתי להביא את השער מבנק ישראל כרגע. נסו שוב בעוד רגע.', loading: 'טוען את השער…' },
    en: { loc: 'en-GB', over: function (p) { return 'You paid ' + p + ' above the representative rate'; }, under: function (p) { return 'You paid ' + p + ' less than the representative rate'; }, same: 'You paid exactly the representative rate',
      rate: 'Representative rate', per: ' ₪ per dollar', paid: 'What you actually got: ', margin: 'Margin per dollar: ', would: 'At the representative rate it would have been ', diff: ' ₪; the difference: ',
      low: 'This came out lower than the representative rate – the conversion was probably made on another date. Check the conversion date on your statement.', high: 'The difference is very large. Check the amounts and the date, and whether the shekel amount includes a fixed fee or shipping.',
      example: 'Example: 100 dollars with 3% added.', noRate: function (d) { return 'No rate was published on ' + d + ', so the last one published before it was used.'; },
      note: 'The actual conversion date may differ from the purchase or charge date, and then the rate is different too. The margin includes both the commission and the rate difference.',
      title: 'How much commission did they charge me', sum: function (u, i, d) { return 'How much commission did they charge me: ' + u + ' dollars, ' + i + ' ₪ charged (' + d + ')'; }, tail: 'The actual conversion date may be different.',
      url: 'en/', fail: 'Could not get the rate from the Bank of Israel right now. Please try again in a moment.', loading: 'Loading the rate…' },
    fr: { loc: 'fr-FR', over: function (p) { return 'Vous avez payé ' + p + ' au-dessus du taux représentatif'; }, under: function (p) { return 'Vous avez payé ' + p + ' de moins que le taux représentatif'; }, same: 'Vous avez payé exactement le taux représentatif',
      rate: 'Taux représentatif', per: ' ₪ par dollar', paid: 'En pratique, vous avez eu : ', margin: 'Marge par dollar : ', would: 'Au taux représentatif, le débit aurait été de ', diff: ' ₪ ; l’écart : ',
      low: 'C’est moins que le taux représentatif : le change a sans doute été fait à une autre date. Vérifiez la date du change sur votre relevé.', high: 'L’écart est très grand. Vérifiez les montants et la date, et si le montant en shekels comprend des frais fixes ou la livraison.',
      example: 'Exemple : 100 dollars avec 3 % de plus.', noRate: function (d) { return 'Aucun taux n’a été publié le ' + d + ' : on a pris le dernier publié avant cette date.'; },
      note: 'La date réelle du change peut différer de la date de l’achat ou du débit, et le taux aussi. La marge comprend à la fois la commission et l’écart de taux.',
      title: 'Quelle commission m’a-t-on prise', sum: function (u, i, d) { return 'Quelle commission m’a-t-on prise : ' + u + ' dollars, ' + i + ' ₪ débités (' + d + ')'; }, tail: 'La date réelle du change peut être différente.',
      url: 'fr/', fail: 'Impossible de récupérer le taux de la Banque d’Israël pour le moment. Réessayez dans un instant.', loading: 'Chargement du taux…' },
    ru: { loc: 'ru-RU', over: function (p) { return 'Вы заплатили на ' + p + ' выше официального курса'; }, under: function (p) { return 'Вы заплатили на ' + p + ' меньше официального курса'; }, same: 'Вы заплатили ровно по официальному курсу',
      rate: 'Официальный курс', per: ' ₪ за доллар', paid: 'Фактически у вас вышло: ', margin: 'Наценка на каждый доллар: ', would: 'По официальному курсу списали бы ', diff: ' ₪; разница: ',
      low: 'Вышло меньше официального курса — вероятно, конвертация была в другой день. Проверьте дату конвертации в выписке.', high: 'Разница очень большая. Проверьте суммы и дату, а также не входит ли в сумму в шекелях фиксированная комиссия или доставка.',
      example: 'Пример: 100 долларов с надбавкой 3%.', noRate: function (d) { return 'На ' + d + ' курс не публиковался, поэтому взят последний опубликованный до этой даты.'; },
      note: 'Фактическая дата конвертации может отличаться от даты покупки или списания, и тогда курс тоже другой. Наценка включает и комиссию, и разницу курса.',
      title: 'Сколько комиссии с меня взяли', sum: function (u, i, d) { return 'Сколько комиссии с меня взяли: ' + u + ' долларов, списали ' + i + ' ₪ (' + d + ')'; }, tail: 'Фактическая дата конвертации может быть другой.',
      url: 'ru/', fail: 'Сейчас не удалось получить курс Банка Израиля. Попробуйте ещё раз чуть позже.', loading: 'Загружаем курс…' }
  };
  var T = I18N[LANG] || I18N.he;
  var $ = function (id) { return document.getElementById(id); };
  var form = $('am-form'), out = $('am-res'), H = root.HKResult;
  if (!form || !out) return;
  var API = 'https://kelim-shaar.gilad4049.workers.dev/';
  try { var o = localStorage.getItem('kelim-shaar-api'); if (o && /^http:\/\/(127\.0\.0\.1|localhost):\d+\/$/.test(o)) API = o; } catch (e) {}
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dTxt(s) { var p = s.split('-'); return +p[2] + '.' + +p[1] + '.' + p[0]; }
  function n(x, d) { return x.toLocaleString(T.loc, { minimumFractionDigits: d, maximumFractionDigits: d }); }
  var cache = {};
  function usdRate(d) {
    if (!cache[d]) cache[d] = fetch(API + '?date=' + d).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { var x = (j.rates || []).filter(function (r) { return r.c === 'USD'; })[0]; if (!x) throw new Error('no usd'); return { r: x.v / x.u, d: x.d }; })
      .catch(function (e) { delete cache[d]; throw e; });
    return cache[d];
  }
  $('am-date').value = $('am-date').max = iso(new Date());

  var seq = 0, example = false, counted = false, timer;
  function calc() {
    var usd = num($('am-usd').value), ils = num($('am-ils').value), d = $('am-date').value || iso(new Date()), my = ++seq;
    $('am-bar').textContent = '';
    if (!(usd > 0 && ils > 0)) { out.innerHTML = ''; return; }
    usdRate(d).then(function (x) {
      if (my !== seq) return;
      var f = fee(usd, ils, x.r), pct = n(Math.abs(f.pct), 2) + '%';
      var head = f.pct > 0.005 ? T.over(pct) : f.pct < -0.005 ? T.under(pct) : T.same;
      var lines = [T.rate + ' (' + dTxt(x.d) + '): ' + n(x.r, 4) + T.per,
        T.paid + n(f.paid, 4) + T.per,
        T.margin + n(f.margin, 4) + ' ₪',
        T.would + n(f.base, 2) + T.diff + n(f.extra, 2) + ' ₪'];
      var warn = f.pct < 0 ? T.low : f.pct > 10 ? T.high : '';
      out.innerHTML = '<div style="border:1px solid var(--line);background:var(--bg-2);border-radius:14px;padding:.9rem 1rem;color:var(--body)">' +
        (example ? '<p style="margin:0 0 .4rem;color:var(--muted)">' + T.example + '</p>' : '') +
        '<p style="margin:0 0 .5rem;font-size:1.35rem;color:var(--parchment)"><strong>' + head + '</strong></p>' +
        lines.map(function (l) { return '<p style="margin:.2rem 0">' + l + '</p>'; }).join('') +
        (x.d !== d ? '<p style="margin:.4rem 0 0;color:var(--muted)">' + T.noRate(dTxt(d)) + '</p>' : '') +
        (warn ? '<p style="margin:.4rem 0 0"><strong>' + warn + '</strong></p>' : '') +
        '<p style="margin:.5rem 0 0;color:var(--muted)">' + T.note + '</p></div>';
      if (H) {
        var text = function () { return T.sum(n(usd, 2), n(ils, 2), dTxt(d)) + '\n' + head + '\n' + lines.join('\n') + '\n' + T.tail + '\nhttps://hakelim.com/kelim/cheshbon/shaar/dolar-leshekel/' + T.url; };
        H.bar($('am-bar'), { id: 'shaar-amla', tool: 'cheshbon_shaar_usd' + (T.url ? '_' + LANG : ''), title: T.title, text: text,
          sheet: function () { var p = document.createElement('div'); p.style.whiteSpace = 'pre-line'; p.textContent = text(); return p; } });
      }
      if (!counted && !example) { counted = true; if (root.toolUsed) root.toolUsed('cheshbon_shaar' + (T.url ? '_' + LANG : ''), { how: 'amla' }); }
    }, function () { if (my === seq) out.innerHTML = '<p class="hint">' + T.fail + '</p>'; });
  }
  form.addEventListener('input', function () { example = false; clearTimeout(timer); timer = setTimeout(calc, 350); });
  form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  $('am-ex').addEventListener('click', function () {
    var d = iso(new Date());
    out.innerHTML = '<p class="hint">' + T.loading + '</p>';
    usdRate(d).then(function (x) {
      example = true; $('am-date').value = d; $('am-usd').value = '100'; $('am-ils').value = (100 * x.r * 1.03).toFixed(2); calc();
    }, function () { out.innerHTML = '<p class="hint">' + T.fail + '</p>'; });
  });
})(typeof window !== 'undefined' ? window : this);
