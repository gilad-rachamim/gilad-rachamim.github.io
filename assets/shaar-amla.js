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

  var $ = function (id) { return document.getElementById(id); };
  var form = $('am-form'), out = $('am-res'), H = root.HKResult;
  if (!form || !out) return;
  var API = 'https://kelim-shaar.gilad4049.workers.dev/';
  try { var o = localStorage.getItem('kelim-shaar-api'); if (o && /^http:\/\/(127\.0\.0\.1|localhost):\d+\/$/.test(o)) API = o; } catch (e) {}
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dTxt(s) { var p = s.split('-'); return +p[2] + '.' + +p[1] + '.' + p[0]; }
  function n(x, d) { return x.toLocaleString('he-IL', { minimumFractionDigits: d, maximumFractionDigits: d }); }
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
      var head = f.pct > 0.005 ? 'שילמתם ' + pct + ' מעל השער היציג' : f.pct < -0.005 ? 'שילמתם ' + pct + ' פחות מהשער היציג' : 'שילמתם בדיוק לפי השער היציג';
      var lines = ['השער היציג (' + dTxt(x.d) + '): ' + n(x.r, 4) + ' ₪ לדולר',
        'בפועל יצא לכם: ' + n(f.paid, 4) + ' ₪ לדולר',
        'מרווח לכל דולר: ' + n(f.margin, 4) + ' ₪',
        'לפי היציג היה יורד ' + n(f.base, 2) + ' ₪; ההפרש: ' + n(f.extra, 2) + ' ₪'];
      var warn = f.pct < 0 ? 'יצא פחות מהיציג – כנראה ההמרה נעשתה בתאריך אחר. בדקו בפירוט את תאריך ההמרה.' :
        f.pct > 10 ? 'ההפרש גדול מאוד. בדקו את הסכומים והתאריך, ואם בסכום בשקלים כלולה עמלה קבועה או משלוח.' : '';
      out.innerHTML = '<div style="border:1px solid var(--line);background:var(--bg-2);border-radius:14px;padding:.9rem 1rem;color:var(--body)">' +
        (example ? '<p style="margin:0 0 .4rem;color:var(--muted)">דוגמה: 100 דולר עם תוספת של 3%.</p>' : '') +
        '<p style="margin:0 0 .5rem;font-size:1.35rem;color:var(--parchment)"><strong>' + head + '</strong></p>' +
        lines.map(function (l) { return '<p style="margin:.2rem 0">' + l + '</p>'; }).join('') +
        (x.d !== d ? '<p style="margin:.4rem 0 0;color:var(--muted)">ב-' + dTxt(d) + ' לא פורסם שער, ולכן נלקח האחרון שפורסם לפניו.</p>' : '') +
        (warn ? '<p style="margin:.4rem 0 0"><strong>' + warn + '</strong></p>' : '') +
        '<p style="margin:.5rem 0 0;color:var(--muted)">תאריך ההמרה בפועל יכול להיות שונה מתאריך הקנייה או החיוב, ואז גם השער אחר. המרווח כולל את העמלה ואת הפרש השער יחד.</p></div>';
      if (H) {
        var text = function () { return 'כמה עמלה גבו ממני: ' + n(usd, 2) + ' דולר, ירדו ' + n(ils, 2) + ' ₪ (' + dTxt(d) + ')\n' + head + '\n' + lines.join('\n') + '\nתאריך ההמרה בפועל יכול להיות שונה.\nhttps://hakelim.com/kelim/cheshbon/shaar/dolar-leshekel/'; };
        H.bar($('am-bar'), { id: 'shaar-amla', tool: 'cheshbon_shaar_usd', title: 'כמה עמלה גבו ממני', text: text,
          sheet: function () { var p = document.createElement('div'); p.style.whiteSpace = 'pre-line'; p.textContent = text(); return p; } });
      }
      if (!counted && !example) { counted = true; if (root.toolUsed) root.toolUsed('cheshbon_shaar', { how: 'amla' }); }
    }, function () { if (my === seq) out.innerHTML = '<p class="hint">לא הצלחתי להביא את השער מבנק ישראל כרגע. נסו שוב בעוד רגע.</p>'; });
  }
  form.addEventListener('input', function () { example = false; clearTimeout(timer); timer = setTimeout(calc, 350); });
  form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  $('am-ex').addEventListener('click', function () {
    var d = iso(new Date());
    out.innerHTML = '<p class="hint">טוען את השער…</p>';
    usdRate(d).then(function (x) {
      example = true; $('am-date').value = d; $('am-usd').value = '100'; $('am-ils').value = (100 * x.r * 1.03).toFixed(2); calc();
    }, function () { out.innerHTML = '<p class="hint">לא הצלחתי להביא את השער מבנק ישראל כרגע. נסו שוב בעוד רגע.</p>'; });
  });
})(typeof window !== 'undefined' ? window : this);
