/* "החגים שלך": באיזה שבוע הריון יוצא כל חג וצום, ומה נופל בטווח הלידה (37–42).
   מידע בלבד, בלי פסיקה. תאריכים עבריים לפי Intl (לוח עברי) שבדפדפן. הכול בדפדפן. */
(function (root) {
  'use strict';
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / 864e5); }

  var fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' });
    if (!/hebrew/.test(fmt.resolvedOptions().calendar)) fmt = null;
  } catch (e) {}
  function hd(d) {
    var o = {}; fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { m: String(o.month).toLowerCase().replace('tishrei', 'tishri'), d: +o.day };
  }

  // שם החג אם היום הזה הוא היום הראשון שלו, ומספר הימים (בארץ ישראל). צום שחל בשבת זז.
  function starts(d) {
    var h = hd(d), m = h.m, n = h.d, w = d.getDay(), adar = m === 'adar' || m === 'adar ii';
    if (m === 'tishri') {
      if (n === 1) return ['Rosh Hashaná', 2];
      if ((n === 3 && w !== 6) || (n === 4 && w === 0)) return ['Jejum de Guedaliá', 1];
      if (n === 10) return ['Yom Kipur', 1];
      if (n === 15) return ['Sucot e Simchat Torá', 8];
    }
    if (m === 'kislev' && n === 25) return ['Chanucá', 8];
    if (m === 'tevet' && n === 10) return ['Jejum de 10 de Tevet', 1];
    if (adar) {
      if ((n === 13 && w !== 6) || (n === 11 && w === 4)) return ['Jejum de Ester', 1];
      if (n === 14) return ['Purim e Shushan Purim', 2];
    }
    if (m === 'nisan' && n === 15) return ['Pessach', 7];
    if (m === 'sivan' && n === 6) return ['Shavuot', 1];
    if (m === 'tamuz' && ((n === 17 && w !== 6) || (n === 18 && w === 0))) return ['Jejum de 17 de Tamuz', 1];
    if (m === 'av' && ((n === 9 && w !== 6) || (n === 10 && w === 0))) return ['Tishá BeAv', 1];
    return null;
  }

  // L = היום שממנו סופרים את השבועות (תאריך משוער פחות 280). מחזיר חגים מהיום ועד שבוע 42.
  function holidays(L, today) {
    var out = [];
    if (!fmt) return out;
    for (var i = -8; i <= 294; i++) {
      var a = add(L, i), s = starts(a);
      if (!s) continue;
      var end = i + s[1] - 1;
      if (end < 0 || diff(today, add(L, end)) < 0) continue;
      // שבוע ההריון ביום הראשון של החג (ואם החג כבר התחיל – היום)
      var ga = Math.max(0, i, diff(L, today));
      out.push({ name: s[0], a: a, b: add(L, end), w: Math.floor(ga / 7), d: ga % 7, birth: end >= 259 && i <= 294, edd: i <= 280 && end >= 280 });
    }
    return out;
  }

  if (typeof module === 'object' && module.exports) { module.exports = { holidays: holidays, starts: starts }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var out = $('hr-ch-out'), ex = $('hr-ch-ex'), C = root.hrCalc;
  if (!out || !C) return;

  function wk(x) { return 'semana ' + x.w + (x.d ? '+' + x.d : ''); }
  function dates(x) { return C.g(x.a) + (diff(x.a, x.b) ? ' – ' + C.g(x.b) : ''); }
  function show(L, example) {
    var t = new Date(), today = D(t.getFullYear(), t.getMonth(), t.getDate());
    var list = holidays(L, today), from = add(L, 259), to = add(L, 294);
    if (!fmt) { out.innerHTML = '<p class="note">Este navegador não suporta o calendário hebraico. Tente num navegador atualizado.</p>'; return; }
    var inBirth = list.filter(function (x) { return x.birth; });
    var range = 'Período do parto (semanas 37 a 42): ' + C.g(from) + ' – ' + C.g(to) + '.';
    var sum = inBirth.length ? 'Neste período caem: ' + inBirth.map(function (x) { return x.name + (x.edd ? ' (inclusive a própria data provável)' : ''); }).join(', ') + '.' : 'Neste período não há festa nem jejum da lista.';
    var h = (example ? '<p class="note">Exemplo: quem está hoje na semana 12. Para as suas datas, preencha a calculadora acima.</p>' : '') +
      '<p class="hr-now">' + range + ' <b>' + sum + '</b></p><ul class="hr-miles">' +
      list.map(function (x) {
        return '<li' + (x.birth ? ' style="border-color:var(--gold)"' : '') + '><b>' + x.name + '</b><span>' + dates(x) + '</span><small>' +
          wk(x) + ' · ' + C.heb(x.a) + (x.birth ? ' · <strong>no período do parto</strong>' : '') + '</small></li>';
      }).join('') + '</ul><p class="note">A data é a do próprio dia; a festa ou o jejum costumam começar na noite anterior (dias de festa segundo a terra de Israel). É apenas informação: sobre jejum, viagem ou parto em dia de festa, pergunte ao médico e ao rabino.</p>';
    out.innerHTML = h;
  }

  // אחרי herayon.js: הוא כבר שמר את הנתונים והציג תוצאה (או שגיאה)
  function fromForm() {
    var st; try { st = JSON.parse(localStorage.getItem('hr1') || 'null'); } catch (e) {}
    if (!st) {
      var m = document.querySelector('#hr-mode [aria-selected="true"]');
      st = { m: m && m.getAttribute('data-m') || 'lmp', d: $('hr-date').value, c: $('hr-cycle').value || 28, e: $('hr-emb').value };
    }
    var L = !$('hr-res').hidden && C.base(st);
    ex.hidden = !!L;
    if (L) show(L, false); else out.innerHTML = '';
  }
  $('hr-form').addEventListener('submit', fromForm);
  ex.addEventListener('click', function () {
    var t = new Date();
    show(D(t.getFullYear(), t.getMonth(), t.getDate() - 84), true);
    if (root.toolUsed) root.toolUsed('herayon', { how: 'chagim_ex' });
  });
  fromForm();
})(typeof window !== 'undefined' ? window : this);
