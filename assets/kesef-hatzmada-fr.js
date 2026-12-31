/* מחשבון הצמדה למדד המחירים לצרכן - הערכה בלבד. הכול מחושב בדפדפן; נתוני המדד נמצאים בקובץ kesef-hatzmada-data.js. */
(function (root) {
  var D = root.KESEF_CPI || (typeof require === 'function' ? require('./kesef-hatzmada-data.js') : null);
  var S = D ? D.series : {};

  function key(y, m) { return y + '-' + (m < 10 ? '0' : '') + m; }
  function lastKey() { return D.last; }
  function has(y, m) { return Object.prototype.hasOwnProperty.call(S, key(y, m)); }

  /* הצמדה: סכום * (מדד סוף / מדד התחלה). floor = בלי ירידה מתחת לקרן (כמו ברוב החוזים). */
  function link(amount, from, to, floor) {
    var a = S[key(from.y, from.m)], b = S[key(to.y, to.m)];
    if (!isFinite(amount) || amount <= 0 || !a || !b) return null;
    var ratio = b / a, applied = floor && ratio < 1 ? 1 : ratio;
    var res = amount * applied;
    return { start: a, end: b, ratio: ratio, applied: applied, pct: (applied - 1) * 100, result: res, diff: res - amount, floored: !!(floor && ratio < 1) };
  }

  var api = { link: link, has: has, series: S, last: D ? D.last : null, first: D ? D.first : null, key: key };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefHatzmada = api;

  var doc = root.document, elAmount = doc.getElementById('hz-amount');
  if (!elAmount || !D) return;
  var LG = (doc.documentElement.lang || 'he').slice(0, 2);
  function T(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  var LOC = LG === 'fr' ? 'fr-FR' : LG === 'es' ? 'es-419' : 'fr-FR';
  function $(i) { return doc.getElementById(i); }
  function num(i) { var s = String($(i).value).replace(/\s/g, ''); if (LG === 'fr' || LG === 'es') s = s.replace(/^([^.]*),(\d{1,2})([₪%]?)$/, '$1.$2$3'); var v = parseFloat(s.replace(/[,₪]/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function sh(v) { var n = (Math.round(v * 100) / 100).toLocaleString(LOC, { minimumFractionDigits: 0, maximumFractionDigits: 2 }); return LG === 'fr' ? n + '\u00a0₪' : '₪' + n; }
  function pct(v) { return LG === 'fr' ? v.toLocaleString('fr-FR') + '\u00a0%' : v + '%'; }
  function idx(v) { return LG === 'fr' ? v.toFixed(1).replace('.', ',') : v.toFixed(1); }
  var MONTHS = T({ he: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] });
  var KEY = 'kelim_hatzmada', sent = {};
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_hatzmada', { action: a }); }

  var fy = D.first.split('-'), ly = D.last.split('-');
  var y0 = +fy[0], y1 = +ly[0], m1 = +ly[1];
  function fill(selY, selM, defY, defM) {
    var i, o;
    for (i = y1; i >= y0; i--) { o = doc.createElement('option'); o.value = i; o.textContent = i; selY.appendChild(o); }
    for (i = 1; i <= 12; i++) { o = doc.createElement('option'); o.value = i; o.textContent = MONTHS[i - 1]; selM.appendChild(o); }
    selY.value = defY; selM.value = defM;
  }
  fill($('hz-fy'), $('hz-fm'), y1 - 1, m1);
  fill($('hz-ty'), $('hz-tm'), y1, m1);

  function run() {
    var amount = num('hz-amount'), from = { y: +$('hz-fy').value, m: +$('hz-fm').value }, to = { y: +$('hz-ty').value, m: +$('hz-tm').value };
    var floor = $('hz-floor').checked, err = $('hz-err'), out = $('hz-out');
    err.textContent = '';
    if (!amount) { out.hidden = true; return; }
    if (!has(from.y, from.m) || !has(to.y, to.m)) {
      out.hidden = true;
      err.textContent = T({ he: 'Il n\'existe pas encore d\'indice pour ce mois. Le dernier indice du site est celui de ', es: 'Todavía no hay índice para ese mes. El último índice disponible en el sitio es el de ', fr: 'Il n’y a pas encore d’indice pour ce mois. Dernier indice disponible sur le site\u00a0: ' }) + MONTHS[m1 - 1] + ' ' + y1 + '.';
      return;
    }
    var r = link(amount, from, to, floor);
    if (!r) { out.hidden = true; return; }
    out.hidden = false;
    $('hz-res').textContent = sh(r.result);
    $('hz-sub').textContent = (r.diff >= 0 ? T({ he: 'Une hausse de ', es: 'Aumento de ', fr: 'Hausse de ' }) : T({ he: 'Une baisse de ', es: 'Reducción de ', fr: 'Baisse de ' })) + sh(Math.abs(r.diff)) + ' (' + pct(Math.round(r.pct * 100) / 100) + ')';
    $('hz-s').textContent = idx(r.start); $('hz-e').textContent = idx(r.end);
    $('hz-r').textContent = pct(Math.round((r.ratio - 1) * 10000) / 100);
    $('hz-note').textContent = r.floored ? T({ he: 'L\'indice a baissé, et vous avez choisi que le montant ne descende pas sous le capital ; le montant reste donc à ', es: 'El índice bajó y usted eligió que el monto no quede por debajo del capital, así que el monto se mantiene en ', fr: 'L’indice a baissé et vous avez choisi que le montant ne descende pas sous le principal\u00a0: il reste donc de ' }) + sh(amount) + '.' : '';
    try { root.localStorage.setItem(KEY, JSON.stringify({ a: $('hz-amount').value, fy: $('hz-fy').value, fm: $('hz-fm').value, ty: $('hz-ty').value, tm: $('hz-tm').value, f: floor })); } catch (e) {}
    used('calc');
  }

  try {
    var st = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (st) { $('hz-amount').value = st.a; $('hz-fy').value = st.fy; $('hz-fm').value = st.fm; $('hz-ty').value = st.ty; $('hz-tm').value = st.tm; $('hz-floor').checked = !!st.f; }
  } catch (e) {}
  ['hz-amount', 'hz-fy', 'hz-fm', 'hz-ty', 'hz-tm', 'hz-floor'].forEach(function (i) { $(i).addEventListener('input', run); $(i).addEventListener('change', run); });
  [].forEach.call(doc.querySelectorAll('#hz-quick button'), function (b) {
    b.addEventListener('click', function () { $('hz-amount').value = b.getAttribute('data-v'); run(); });
  });
  var copy = $('hz-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = T({ he: 'Indexation : ', es: 'Ajuste por el índice de precios de Israel: ', fr: 'Indexation sur l’indice des prix\u00a0: ' }) + $('hz-amount').value + T({ he: ' ₪ depuis ', es: ' ₪, de ', fr: ' ₪, de ' }) + MONTHS[$('hz-fm').value - 1] + ' ' + $('hz-fy').value + T({ he: ' à ', es: ' a ', fr: ' à ' }) + MONTHS[$('hz-tm').value - 1] + ' ' + $('hz-ty').value + ' = ' + $('hz-res').textContent + ' https://hakelim.com/kesef/hatzmada/' + (LG === 'fr' || LG === 'es' ? LG + '/' : '');
    var done = function (m) { $('hz-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done(T({ he: 'Copié ✓', es: 'Copiado ✓', fr: 'Copié ✓' })); }, function () { done(T({ he: 'Impossible de copier', es: 'No se pudo copiar', fr: 'La copie a échoué' })); });
    else done(T({ he: 'Votre navigateur ne prend pas en charge la copie', es: 'Este navegador no permite copiar', fr: 'Ce navigateur ne permet pas de copier' }));
  });
  run();
})(typeof window !== 'undefined' ? window : this);
