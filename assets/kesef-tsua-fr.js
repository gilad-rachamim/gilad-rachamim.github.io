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
  var LG = (doc.documentElement.lang || 'he').slice(0, 2);
  function T(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  var LOC = LG === 'fr' ? 'fr-FR' : LG === 'es' ? 'es-419' : 'fr-FR';
  function $(i) { return doc.getElementById(i); }
  function num(i) { var s = String($(i).value).replace(/\s/g, ''); if (LG === 'fr' || LG === 'es') s = s.replace(/^([^.]*),(\d{1,2})([₪%]?)$/, '$1.$2$3'); var v = parseFloat(s.replace(/[,₪%]/g, '')); return isFinite(v) ? v : NaN; }
  function sh(v) { var n = Math.round(v).toLocaleString(LOC); return LG === 'fr' ? n + '\u00a0₪' : '₪' + n; }
  function pc(v) { return (Math.round(v * 1000) / 10).toLocaleString(LOC) + (LG === 'fr' ? '\u00a0%' : '%'); }
  var KEY = 'kelim_tsua', sent = {}, summary = '';
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_tsua', { action: a }); }
  function run() {
    var r = calc({ start: num('ts-start'), end: num('ts-end'), years: num('ts-years'), infl: num('ts-infl') || 0, tax: isFinite(num('ts-tax')) ? num('ts-tax') : TAX });
    var out = $('ts-out'), w = $('ts-warn');
    if (!r) { out.hidden = true; w.hidden = false; w.textContent = T({ he: 'Saisissez un montant de départ supérieur à zéro, un montant final et un nombre d\'années supérieur à zéro.', es: 'Escriba un monto inicial mayor que cero, un monto final y una cantidad de años mayor que cero.', fr: 'Saisissez un montant de départ supérieur à zéro, un montant final et un nombre d’années supérieur à zéro.' }); return; }
    w.hidden = true; out.hidden = false;
    $('ts-cagr').textContent = pc(r.nominal);
    $('ts-total').textContent = pc(r.total);
    $('ts-real').textContent = pc(r.real);
    $('ts-net').textContent = pc(r.netCagr);
    $('ts-gain').textContent = sh(r.gain);
    $('ts-taxamt').textContent = sh(r.tax);
    $('ts-endnet').textContent = sh(r.net);
    summary = T({ he: 'Rendement annuel moyen : ', es: 'Rendimiento anual promedio: ', fr: 'Rendement annuel moyen\u00a0: ' }) + pc(r.nominal) + T({ he: ' (réel ', es: ' (real ', fr: ' (réel ' }) + pc(r.real) + T({ he: ', après impôt ', es: ', después de impuestos ', fr: ', après impôt ' }) + pc(r.netCagr) + T({ he: '). De ', es: '). De ', fr: '). De ' }) + sh(num('ts-start')) + T({ he: ' Pour ', es: ' a ', fr: ' à ' }) + sh(num('ts-end')) + T({ he: ' en ', es: ' en ', fr: ' en ' }) + num('ts-years').toLocaleString(LG === 'fr' ? 'fr-FR' : 'en-US', { useGrouping: false }) + T({ he: ' ans.', es: ' años.', fr: ' ans.' });
    try { root.localStorage.setItem(KEY, JSON.stringify({ s: $('ts-start').value, e: $('ts-end').value, y: $('ts-years').value, i: $('ts-infl').value, t: $('ts-tax').value })); } catch (x) {}
    used('calc');
  }
  try { var st = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (st) { $('ts-start').value = st.s; $('ts-end').value = st.e; $('ts-years').value = st.y; $('ts-infl').value = st.i; $('ts-tax').value = st.t; } } catch (x) {}
  ['ts-start', 'ts-end', 'ts-years', 'ts-infl', 'ts-tax'].forEach(function (i) { $(i).addEventListener('input', run); });
  var copy = $('ts-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/tsua/' + (LG === 'fr' || LG === 'es' ? LG + '/' : ''), done = function (m) { $('ts-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done(T({ he: 'Copié ✓', es: 'Copiado ✓', fr: 'Copié ✓' })); }, function () { done(T({ he: 'Impossible de copier', es: 'No se pudo copiar', fr: 'La copie a échoué' })); });
    else done(T({ he: 'Votre navigateur ne prend pas en charge la copie', es: 'Este navegador no permite copiar', fr: 'Ce navigateur ne permet pas de copier' }));
  });
  run();
})(typeof window !== 'undefined' ? window : this);
