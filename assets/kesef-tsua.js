/* מחשבון תשואה - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   תשואה שנתית ממוצעת (CAGR) = (סיום / התחלה) ^ (1 / שנים) - 1.
   מס רווחי הון: ברירת מחדל 25% על הרווח הריאלי בלבד (החלק שמעל ההצמדה לאינפלציה); אפשר לשנות בשדה. */
(function (root) {
  var TAX = 25;          /* אחוז מס רווח הון, ברירת מחדל */
  function cagr(start, end, years) { return Math.pow(end / start, 1 / years) - 1; }
  function calc(o) {
    var s = o.start, e = o.end, y = o.years, inf = (o.infl || 0) / 100, tax = (o.tax == null ? TAX : o.tax) / 100;
    if (!(s > 0) || !(e >= 0) || !(y > 0)) return null;
    var nominal = cagr(s, e, y);
    var adj = s * Math.pow(1 + inf, y);              /* ההון ההתחלתי מוצמד לאינפלציה */
    var realGain = e - adj, taxAmt = realGain > 0 ? realGain * tax : 0, net = e - taxAmt;
    return {
      total: e / s - 1, nominal: nominal, real: (1 + nominal) / (1 + inf) - 1,
      gain: e - s, realGain: realGain, tax: taxAmt, net: net, netCagr: cagr(s, net, y)
    };
  }
  var api = { calc: calc, cagr: cagr, TAX: TAX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefTsua = api;
  var doc = root.document;
  if (!doc.getElementById('ts-start')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪%]/g, '')); return isFinite(v) ? v : NaN; }
  function sh(v) { return '₪' + Math.round(v).toLocaleString('he-IL'); }
  function pc(v) { return (Math.round(v * 1000) / 10).toLocaleString('he-IL') + '%'; }
  var KEY = 'kelim_tsua', sent = {}, summary = '';
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_tsua', { action: a }); }
  function run() {
    var r = calc({ start: num('ts-start'), end: num('ts-end'), years: num('ts-years'), infl: num('ts-infl') || 0, tax: isFinite(num('ts-tax')) ? num('ts-tax') : TAX });
    var out = $('ts-out'), w = $('ts-warn');
    if (!r) { out.hidden = true; w.hidden = false; w.textContent = 'כתבו סכום התחלה גדול מאפס, סכום סיום ומספר שנים גדול מאפס.'; return; }
    w.hidden = true; out.hidden = false;
    $('ts-cagr').textContent = pc(r.nominal);
    $('ts-total').textContent = pc(r.total);
    $('ts-real').textContent = pc(r.real);
    $('ts-net').textContent = pc(r.netCagr);
    $('ts-gain').textContent = sh(r.gain);
    $('ts-taxamt').textContent = sh(r.tax);
    $('ts-endnet').textContent = sh(r.net);
    summary = 'תשואה שנתית ממוצעת: ' + pc(r.nominal) + ' (ריאלית ' + pc(r.real) + ', אחרי מס ' + pc(r.netCagr) + '). מ-' + sh(num('ts-start')) + ' ל-' + sh(num('ts-end')) + ' ב-' + num('ts-years') + ' שנים.';
    try { root.localStorage.setItem(KEY, JSON.stringify({ s: $('ts-start').value, e: $('ts-end').value, y: $('ts-years').value, i: $('ts-infl').value, t: $('ts-tax').value })); } catch (x) {}
    used('calc');
  }
  try { var st = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (st) { $('ts-start').value = st.s; $('ts-end').value = st.e; $('ts-years').value = st.y; $('ts-infl').value = st.i; $('ts-tax').value = st.t; } } catch (x) {}
  ['ts-start', 'ts-end', 'ts-years', 'ts-infl', 'ts-tax'].forEach(function (i) { $(i).addEventListener('input', run); });
  var copy = $('ts-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/tsua/', done = function (m) { $('ts-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('הועתק ✓'); }, function () { done('לא הצלחנו להעתיק'); });
    else done('הדפדפן לא תומך בהעתקה');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
