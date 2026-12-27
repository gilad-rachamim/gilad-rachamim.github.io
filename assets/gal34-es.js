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
  var WD = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'Shabat'];
  var today = (function () { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); })();

  /* ---------- מזלות ---------- */
  var S = [
    ['tale', 'Aries', 321], ['shor', 'Tauro', 420], ['teomim', 'Géminis', 521], ['sartan', 'Cáncer', 621],
    ['aryeh', 'Leo', 723], ['betula', 'Virgo', 823], ['moznayim', 'Libra', 923], ['akrav', 'Escorpio', 1023],
    ['keshet', 'Sagitario', 1122], ['gdi', 'Capricornio', 1222], ['dli', 'Acuario', 120], ['dagim', 'Piscis', 219]];
  function western(d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate(), best = 9;
    var order = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    order.forEach(function (i) { if (v >= S[i][2]) best = i; });
    return best;
  }
  var HM = { nisan: [0, 'Nisán'], iyar: [1, 'Iyar'], sivan: [2, 'Siván'], tamuz: [3, 'Tamuz'], av: [4, 'Av'], elul: [5, 'Elul'], tishri: [6, 'Tishrei'], tishrei: [6, 'Tishrei'], heshvan: [7, 'Jeshván'], cheshvan: [7, 'Jeshván'], kislev: [8, 'Kislev'], tevet: [9, 'Tevet'], shevat: [10, 'Shevat'], adar: [11, 'Adar'], 'adar i': [11, 'Adar I'], 'adar ii': [11, 'Adar II'] };
  function hebrew(d) {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      var m = HM[(o.month || '').toLowerCase()];
      return m ? { i: m[0], month: m[1], day: +o.day } : null;
    } catch (e) { return null; }
  }
  var MSG = {
    'Para hoy': ['Elija una cosa pequeña que haya postergado mucho tiempo y termínela con alegría.', 'Comience con un solo paso, no necesita un plan perfecto.', 'Hoy escuche un poco más de lo que habla.', 'Deténgase un instante y agradezca por una cosa buena.', 'Ordene un rinconcito, eso también ordenará sus ideas.', 'Elija lo esencial y tenga calma con lo demás.', 'Ayude a alguien en algo pequeño, eso también iluminará su día.', 'Cuando algo parezca complicado, divídalo en pasos pequeños.', 'Salga a tomar aire, respire hondo y contemple la creación.', 'Háblese con amabilidad, como a un amigo querido.', 'Una sola pregunta sincera puede aclarar muchas confusiones.', 'Dele descanso a su cuerpo esta noche: cuidar la salud también es una mitzvá.'],
    'En sus relaciones': ['Pregúntele a alguien cercano cómo está y espere la respuesta.', 'Un gesto sencillo y sincero vale mucho.', 'Dedique tiempo sin celular a sus seres queridos.', 'Dé las gracias por algo que parece darse por sentado.', 'Si algo le molesta, dígalo con suavidad y respeto.', 'Comience la mañana con una sonrisa, se contagia.', 'Llame a un amigo con quien no habla hace mucho.', 'Juzgue favorablemente antes de sacar conclusiones.', 'Compartan una comida juntos, aunque sea breve.', 'Elogie a alguien delante de otros.', 'Haga las paces pronto: una pequeña concesión cuida el vínculo.'],
    'En el trabajo y la parnasá': ['Comience por la tarea difícil y después tendrá el corazón liviano.', 'Antes de una compra grande, deje pasar una noche.', 'Informe brevemente a quienes esperan por usted.', 'Revise una vez más antes de enviar.', 'Pida ayuda a alguien que sepa del tema, no es una debilidad.', 'Anote tres cosas para hoy, con eso basta.', 'Haga su esfuerzo con rectitud y confíe el resultado a D-os.', 'Aprenda hoy algo nuevo.', 'Aparte una pequeña suma para tzedaká.', 'Acuerden las expectativas antes de comenzar juntos.', 'Media hora de concentración permite avanzar mucho.']
  };
  var CHIZUK = ['«¿Quién es rico? El que se alegra con su porción» (Avot 4:1)', '«Juzga a toda persona favorablemente» (Avot 1:6)', '«Recibe a toda persona con rostro amable» (Avot 1:15)', '«Di poco y haz mucho» (Avot 1:15)', '«No te corresponde terminar la obra, pero tampoco eres libre de desentenderte de ella» (Avot 2:16)', '«Y si no es ahora, ¿cuándo?» (Avot 1:14)', '«¿Quién es sabio? El que aprende de toda persona» (Avot 4:1)', '«Una mitzvá trae otra mitzvá» (Avot 4:2)', '«Amarás a tu prójimo como a ti mismo» (Levítico 19:18)', '«Sirvan al Eterno con alegría» (Salmos 100:2)', '«El Eterno es bueno con todos, y su misericordia está sobre todas sus obras» (Salmos 145:9)', '«Espera en el Eterno, sé fuerte y que se afirme tu corazón» (Salmos 27:14)'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function daily(i, out, offset) {
    var day = add(today, offset || 0), k = iso(day) + '|' + S[i][0];
    out.textContent = '';
    out.appendChild(el('h2', null, 'Mensaje de ánimo de hoy para el signo ' + S[i][1] + ' · ' + WD[day.getDay()] + ' ' + g(day)));
    Object.keys(MSG).forEach(function (cat) {
      var p = el('p'); p.appendChild(el('b', null, cat + ': ')); p.appendChild(document.createTextNode(MSG[cat][hash(k + cat) % MSG[cat].length])); out.appendChild(p);
    });
    var q = el('p'); q.appendChild(el('b', null, 'Palabra de aliento: ')); q.appendChild(document.createTextNode(CHIZUK[hash(k + 'chizuk') % CHIZUK.length])); out.appendChild(q);
    out.appendChild(el('p', 'g34-fun', 'No es un pronóstico, sino un mensaje de ánimo. La buena elección está en sus manos, y «Israel no tiene mazal».'));
  }
  if (kind === 'sign') {
    var si = +box.getAttribute('data-sign'), off = 0, dout = $('[data-daily]');
    daily(si, dout, 0);
    $('[data-next]').addEventListener('click', function () { used('tomorrow'); off = off ? 0 : 1; daily(si, dout, off); this.textContent = off ? 'Volver al mensaje de hoy' : 'El mensaje de mañana'; });
  }
  if (kind === 'hub') {
    var res = $('[data-res]'), dbox = $('[data-daily]'), sel = $('[data-pick]');
    var show = function (click) {
      var d = parse($('[data-date]').value);
      res.textContent = '';
      if (!d || d.getFullYear() < 1900 || d > add(today, 1)) { res.appendChild(el('p', null, 'Elija una fecha de nacimiento entre 1900 y hoy.')); return; }
      var w = western(d), h = hebrew($('[data-night]').checked ? add(d, 1) : d);
      res.appendChild(el('div', 'g34-big', 'Signo según la fecha gregoriana: ' + S[w][1]));
      var a = el('a', 'gold', 'Todos los rasgos del signo ' + S[w][1]); a.href = '/kelim/chashiva/mazalot/' + S[w][0] + '/'; res.appendChild(a);
      if (h) {
        res.appendChild(el('div', 'g34-big', 'Signo según la fecha hebrea: ' + S[h.i][1]));
        res.appendChild(el('p', null, 'Usted nació en el mes de ' + h.month + '. ' + (h.i === w ? 'Los dos cálculos coinciden.' : 'Aquí los dos cálculos difieren, y es muy frecuente.')));
        if (h.i !== w) { var b = el('a', 'gold', 'Todos los rasgos del signo ' + S[h.i][1]); b.href = '/kelim/chashiva/mazalot/' + S[h.i][0] + '/'; res.appendChild(b); }
      }
      var v = (d.getMonth() + 1) * 100 + d.getDate();
      if (S.some(function (s) { return Math.abs(v - s[2]) <= 1; })) res.appendChild(el('p', 'g34-fun', 'Usted nació justo en el límite entre dos signos. La hora y el año pueden mover ese límite un día.'));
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
      if (!L || L > today) return { err: 'Elija el primer día de su última menstruación (no una fecha futura).' };
      if (!(c >= 21 && c <= 45)) return { err: 'La duración del ciclo debe ser de 21 a 45 días.' };
      if (!(len >= 2 && len <= 10)) return { err: 'La duración de la menstruación debe ser de 2 a 10 días.' };
      var rows = [], n = Math.max(1, Math.ceil((today - L) / 864e5 / c));
      for (var k = n; k < n + 6; k++) { var s = add(L, k * c); rows.push({ s: s, e: add(s, len - 1), ov: add(s, c - 14) }); }
      var expected = add(L, c), late = Math.round((today - expected) / 864e5);
      return { L: L, c: c, len: len, rows: rows, late: late };
    };
    var render = function (st, example) {
      var r = calc(st); out.textContent = '';
      if (r.err) { out.appendChild(el('p', null, r.err)); return; }
      if (example) out.appendChild(el('p', 'g34-fun', 'Ejemplo: menstruación hace dos semanas, ciclo de 28 días. Ingrese su fecha.'));
      var next = r.rows[0].s, left = Math.round((next - today) / 864e5);
      out.appendChild(el('div', 'g34-big', 'Próxima menstruación: ' + g(next) + ' (' + WD[next.getDay()] + ')'));
      out.appendChild(el('p', null, left === 0 ? 'Es hoy.' : left === 1 ? 'Mañana.' : 'En ' + left + ' días.'));
      if (r.late > 0 && r.late < r.c) out.appendChild(el('p', null, 'Atención: según la fecha ingresada, se esperaba una menstruación el ' + g(add(r.L, r.c)) + ', hace ' + r.late + (r.late === 1 ? ' día' : ' días') + '. Si ya llegó, actualice la fecha. Si no y es posible un embarazo, conviene hacerse una prueba. Las fechas de abajo solo son exactas si llegó a tiempo.'));
      var cur = add(next, -r.c), ov = add(cur, r.c - 14);
      out.appendChild(el('p', null, 'Ovulación estimada para el ciclo actual: ' + g(ov) + '. Días fértiles: aproximadamente del ' + g(add(ov, -5)) + ' al ' + g(add(ov, 1)) + '.'));
      var t = el('table'), h = el('tr');
      ['Inicio', 'Fin', 'Ovulación estimada'].forEach(function (x) { h.appendChild(el('th', null, x)); }); t.appendChild(h);
      r.rows.forEach(function (row) { var tr = el('tr'); [row.s, row.e, row.ov].forEach(function (d) { tr.appendChild(el('td', null, g(d))); }); t.appendChild(tr); });
      out.appendChild(t);
      out.appendChild(el('p', 'g34-fun', 'Solo es una estimación: no es un método anticonceptivo ni sustituye a un médico.'));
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
