/* מחשבון מס רכישה - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקור: מדריך לרוכש זכות במקרקעין 2026 של רשות המסים (מהדורה 18, מעודכן ל-16.1.2026), עמ' 50-52 ו-61-62.
   עדכון = החלפת הטבלאות הבאות. הסכומים מוקפאים עד 15.1.2028. דירה נוספת 8%/10% - הוראת שעה בתוקף עד 10.2.2027, לבדוק לפני התאריך. */
(function (root) {
  var TOP = 6055070, MID = 20183565;
  var T = {
    single: [[1978745, 0], [2347040, .035], [TOP, .05], [MID, .08], [Infinity, .10]],
    additional: [[TOP, .08], [Infinity, .10]],
    oleh: [[1978745, 0], [TOP, .005], [MID, .08]],
    other: [[Infinity, .06]]
  };
  var LABEL = { single: 'Vivienda única', additional: 'Vivienda adicional', oleh: 'Olé: vivienda única o de reemplazo', other: 'Terreno, oficina, local comercial o suelo' };

  /* מחזיר את המס לפי המדרגות, ופירוט לכל מדרגה. עולה מעל התקרה: ההקלה לא חלה (relief=false). */
  function calc(value, type) {
    var br = T[type];
    if (!br || !isFinite(value) || value <= 0) return null;
    var tax = 0, prev = 0, rows = [], i, part, t;
    if (type === 'oleh' && value > MID) return { type: type, value: value, tax: 0, rate: 0, rows: [], relief: false };
    for (i = 0; i < br.length; i++) {
      if (value > prev) {
        part = Math.min(value, br[i][0]) - prev; t = part * br[i][1];
        tax += t; rows.push({ from: prev, to: Math.min(value, br[i][0]), rate: br[i][1], part: part, tax: t });
      }
      prev = br[i][0];
    }
    return { type: type, value: value, tax: tax, rate: tax / value, rows: rows, relief: true };
  }

  var api = { calc: calc, T: T, TOP: TOP, MID: MID, LABEL: LABEL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefMasRechisha = api;

  var doc = root.document, elValue = doc.getElementById('mr-value');
  if (!elValue) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function sh(v, d) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('es-419', { minimumFractionDigits: d ? 2 : 0, maximumFractionDigits: 2 }); }
  function pct(v) { return (Math.round(v * 10000) / 100).toLocaleString('es-419') + '%'; }
  var EXPIRED = Date.now() >= new Date(2027, 1, 11).getTime();
  if (EXPIRED) $('mr-add').textContent = 'Atención: las tasas indicadas aquí para una vivienda adicional estaban vigentes hasta el 10.2.2027. Antes de confiar en el resultado, verifique en el sitio de la Autoridad de Impuestos de Israel qué se aplica hoy.';
  var KEY = 'kelim_mas_rechisha', type = 'single', summary = '', sent = {};
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_mas_rechisha', { action: a }); }
  function pressed(attr, v) {
    [].forEach.call(doc.querySelectorAll('#mr-type button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === v ? 'true' : 'false'); });
  }

  function run() {
    var v = num('mr-value'), out = $('mr-out'), r = calc(v, type), body = $('mr-rows');
    $('mr-add').hidden = type !== 'additional'; $('mr-ol').hidden = type !== 'oleh';
    if (!r) { out.hidden = true; return; }
    out.hidden = false;
    if (!r.relief) {
      $('mr-res').textContent = '—';
      $('mr-sub').textContent = 'El beneficio para olim no se aplica a un valor superior a ' + sh(MID) + '. Verifique con la Autoridad de Impuestos.';
      $('mr-eff').textContent = '—'; $('mr-net').textContent = '—'; body.textContent = ''; summary = '';
      return;
    }
    $('mr-res').textContent = sh(r.tax, r.tax % 1 !== 0);
    $('mr-sub').textContent = r.tax === 0 ? 'Según la escala, no se paga impuesto de compra sobre este valor.' : 'Tasa global de ' + pct(r.rate) + ' del valor del inmueble.';
    $('mr-eff').textContent = pct(r.rate);
    $('mr-net').textContent = sh(r.value + r.tax);
    body.textContent = '';
    r.rows.forEach(function (x) {
      var tr = doc.createElement('tr'), c = [sh(x.from) + ' a ' + sh(x.to), pct(x.rate), sh(x.tax, x.tax % 1 !== 0)];
      c.forEach(function (s, n) { var el = doc.createElement(n ? 'td' : 'th'); if (!n) el.setAttribute('scope', 'row'); el.textContent = s; tr.appendChild(el); });
      body.appendChild(tr);
    });
    summary = 'Impuesto de compra en Israel (' + LABEL[type] + ', estimación): valor ' + sh(v) + ', impuesto ' + sh(r.tax, r.tax % 1 !== 0) + ' (' + pct(r.rate) + ').' + (type === 'additional' ? ' Tasa para vivienda adicional vigente hasta el 10.2.2027.' : '');
    try { root.localStorage.setItem(KEY, JSON.stringify({ v: $('mr-value').value, t: type })); } catch (e) {}
    used('calc');
  }

  try {
    var st = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (st && T[st.t]) { type = st.t; if (st.v) $('mr-value').value = st.v; }
  } catch (e) {}
  pressed('data-t', type);
  $('mr-value').addEventListener('input', run);
  [].forEach.call(doc.querySelectorAll('#mr-type button'), function (b) {
    b.addEventListener('click', function () { type = b.getAttribute('data-t'); pressed('data-t', type); run(); });
  });
  [].forEach.call(doc.querySelectorAll('#mr-quick button'), function (b) {
    b.addEventListener('click', function () { $('mr-value').value = b.getAttribute('data-v'); run(); });
  });
  var copy = $('mr-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/mas-rechisha/';
    var done = function (m) { $('mr-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('Copiado ✓'); }, function () { done('No se pudo copiar'); });
    else done('Su navegador no permite copiar');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
