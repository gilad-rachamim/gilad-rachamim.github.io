/* מחשבון עלות חשמל לפי מכשיר - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   תעריף ביתי בתוקף מ-1.7.2026: 53.83 אג' לקוט"ש ללא מע"מ, 63.52 כולל מע"מ (חברת החשמל, תעריף החשמל הביתי; התעריפים נקבעים ברשות החשמל).
   הספקי המכשירים הם ערכים טיפוסיים להערכה, לא נתון רשמי: אפשר לשנות לפי המדבקה על המכשיר. עדכון תעריף = החלפת TARIFF. */
(function (root) {
  var TARIFF = 0.6352;      /* ש"ח לקוט"ש כולל מע"מ */
  var FIXED_BI = 30.17;     /* תשלום קבוע דו חודשי, חד פאזי, כולל מע"מ: חלוקה 11.76 + אספקה 18.41 */
  /* [שם, הספק בוואט, שעות ביום, ימים בחודש] */
  var DEVICES = [
    ['Ar-condicionado (uma unidade, em funcionamento)', 1000, 6, 30], ['Geladeira com freezer (média do dia)', 100, 24, 30],
    ['Aquecedor de água elétrico', 3000, 1.5, 30], ['Forno elétrico', 2000, 1, 20], ['Micro-ondas', 1200, 0.3, 30],
    ['Chaleira elétrica', 2200, 0.4, 30], ['Lava-louças (um ciclo)', 1300, 1.5, 20], ['Máquina de lavar (um ciclo)', 500, 1.5, 12],
    ['Secadora de roupa', 2500, 1.2, 12], ['Televisor', 100, 4, 30], ['Computador de mesa', 200, 5, 30],
    ['Ventilador de teto', 60, 8, 30], ['Aspirador de pó', 1400, 0.4, 10], ['Secador de cabelo', 1800, 0.2, 30],
    ['Lâmpada LED', 10, 5, 30], ['Carregador de celular', 10, 3, 30]
  ];
  function cost(watts, hours, days, tariff) {
    var kwh = watts / 1000 * hours * days, t = tariff == null ? TARIFF : tariff;
    return { kwh: kwh, month: kwh * t, year: kwh * t * 12 };
  }
  function perUse(watts, minutes, tariff) { return watts / 1000 * minutes / 60 * (tariff == null ? TARIFF : tariff); }
  var api = { cost: cost, perUse: perUse, TARIFF: TARIFF, DEVICES: DEVICES, FIXED_BI: FIXED_BI };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefChashmal = api;
  var doc = root.document;
  if (!doc.getElementById('ch-dev')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s]/g, '')); return isFinite(v) && v >= 0 ? v : 0; }
  function sh(v) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('es-419', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var sel = $('ch-dev'), KEY = 'kelim_chashmal', sent = {}, summary = '';
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_chashmal', { action: a }); }
  DEVICES.forEach(function (d, i) { var o = doc.createElement('option'); o.value = i; o.textContent = d[0]; sel.appendChild(o); });
  function load() { var d = DEVICES[+sel.value]; $('ch-w').value = d[1]; $('ch-h').value = d[2]; $('ch-d').value = d[3]; }
  function run() {
    var w = num('ch-w'), h = num('ch-h'), d = Math.min(31, num('ch-d')), out = $('ch-out');
    if (!w || !h || !d) { out.hidden = true; return; }
    var r = cost(w, h, d);
    out.hidden = false;
    $('ch-month').textContent = sh(r.month);
    $('ch-kwh').textContent = (Math.round(r.kwh * 10) / 10).toLocaleString('es-419') + ' kWh';
    $('ch-year').textContent = sh(r.year);
    $('ch-hour').textContent = sh(perUse(w, 60));
    summary = sel.options[sel.selectedIndex].text + ': ' + sh(r.month) + ' por mês (' + w + ' W, ' + h + ' h por dia, ' + d + ' dias), com a tarifa residencial de 63,52 agorot por kWh, IVA incluído.';
    try { root.localStorage.setItem(KEY, JSON.stringify({ s: sel.value, w: $('ch-w').value, h: $('ch-h').value, d: $('ch-d').value })); } catch (x) {}
    used('calc');
  }
  try { var st = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (st) { sel.value = st.s; load(); $('ch-w').value = st.w; $('ch-h').value = st.h; $('ch-d').value = st.d; } else load(); } catch (x) { load(); }
  sel.addEventListener('change', function () { load(); run(); });
  ['ch-w', 'ch-h', 'ch-d'].forEach(function (i) { $(i).addEventListener('input', run); });
  var copy = $('ch-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/chashmal/pt/', done = function (m) { $('ch-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('Copiado ✓'); }, function () { done('Não foi possível copiar'); });
    else done('O navegador não permite copiar');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
