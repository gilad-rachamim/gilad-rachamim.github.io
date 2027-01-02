// SPDX-License-Identifier: GPL-3.0-or-later
/* Hebrew birthday calculator (/kodesh/taarich-ivri/fr/hebrew-birthday/).
   Uses the site's hebcal bundle (window.hebcal): HDate + HebrewCalendar.getBirthdayOrAnniversary,
   which applies the usual rules for Adar in leap years and 30 Cheshvan / 30 Kislev.
   Everything runs in the browser; the birth date is kept only in this browser (localStorage). */
(function () {
  var box = document.getElementById('hb-calc'); if (!box) return;
  var H, KEY = 'kelim_hb_fr', used = false, txt = '', ics = '';
  var DOW = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MON = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var MONF = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var HM = ['Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shvat', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
  var FR = { Tishrei: 'Tichri', Cheshvan: 'Hechvan', Kislev: 'Kislev', Tevet: 'Tévet', Shvat: 'Chevat', 'Sh\'vat': 'Chevat', Adar: 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II', Nisan: 'Nissan', Iyyar: 'Iyar', Sivan: 'Sivan', Tamuz: 'Tamouz', Av: 'Av', Elul: 'Éloul' };
  function fm(n) { return FR[n] || n; }
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function noon(y, m, d) { return new Date(y, m, d, 12); }
  function clean(d) { return noon(d.getFullYear(), d.getMonth(), d.getDate()); }
  function fromKey(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; var d = noon(+m[1], +m[2] - 1, +m[3]); return isNaN(d) || d.getFullYear() < 1300 ? null : d; }
  function add(d, n) { return noon(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function days(a, b) { return Math.round((clean(b) - clean(a)) / 864e5); }
  function gS(d) { return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function gL(d) { return DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MONF[d.getMonth()] + ' ' + d.getFullYear(); }
  function hS(hd) { return hd.getDate() + ' ' + fm(hd.getMonthName()) + ' ' + hd.getFullYear(); }
  function hHe(hd) { try { return hd.renderGematriya().replace(/[֑-ׇ]/g, ''); } catch (e) { return ''; } }
  function greg(hd) { return clean(hd.greg()); }
  function bday(hb, hy) { if (hy <= hb.getFullYear()) return null; try { return H.HebrewCalendar.getBirthdayOrAnniversary(hy, hb) || null; } catch (e) { return null; } }
  function list(hb, today, n) {
    var out = [], hy = new H.HDate(today).getFullYear() - 1, guard = 0;
    while (out.length < n && guard++ < n + 5) {
      hy++; var b = bday(hb, hy); if (!b) continue; var g = greg(b);
      if (days(today, g) < 0) continue;
      out.push({ hd: b, g: g, age: hy - hb.getFullYear() });
    }
    return out;
  }
  function when(n) { return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  function ymd(d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
  function mkIcs(rows, label) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//Anniversaire hebraique//FR', 'CALSCALE:GREGORIAN'];
    rows.forEach(function (r, i) {
      L.push('BEGIN:VEVENT', 'UID:hb-' + ymd(r.g) + '-' + i + '@hakelim.com', 'DTSTAMP:' + ymd(new Date()) + 'T000000Z',
        'DTSTART;VALUE=DATE:' + ymd(r.g), 'DTEND;VALUE=DATE:' + ymd(add(r.g, 1)),
        'SUMMARY:' + label + (r.age ? ' (' + r.age + ')' : '') + ' - ' + hS(r.hd),
        'DESCRIPTION:Anniversaire hébraïque ' + hS(r.hd) + '. Il commence la veille au coucher du soleil. hakelim.com/kodesh/taarich-ivri/fr/hebrew-birthday/',
        'END:VEVENT');
    });
    L.push('END:VCALENDAR'); return L.join('\r\n');
  }
  function table(rows, noAge) {
    return '<table class="iv-tbl"><thead><tr>' + (noAge ? '' : '<th scope="col">Âge</th>') + '<th scope="col">Date hébraïque</th><th scope="col">Date grégorienne</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + (noAge ? '' : '<th scope="row">' + r.age + '</th>') + '<td>' + esc(hS(r.hd)) + '</td><td><b><bdi dir="ltr">' + gS(r.g) + '</bdi></b><small>' + DOW[r.g.getDay()] + '</small></td></tr>'; }).join('') +
      '</tbody></table>';
  }
  function setIcs(rows, label, file) {
    ics = mkIcs(rows, label); var a = $('hb-ics');
    try { a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = file; a.hidden = false; } catch (e) { a.hidden = true; }
  }
  function share(t) { txt = t; $('hb-wa').href = 'https://wa.me/?text=' + encodeURIComponent(t + '\n\nCalculateur gratuit : https://hakelim.com/kodesh/taarich-ivri/fr/hebrew-birthday/'); }
  function mark(how) { if (!used && window.toolUsed) { used = true; try { toolUsed('hebrew_birthday_fr', { how: how }); } catch (x) {} } }

  function drawBirth(user) {
    var d = fromKey($('hb-date').value), after = $('hb-after').checked, out = $('hb-res'), today = clean(new Date());
    if (!d) { out.innerHTML = user ? '<p class="iv-err">Choisissez une date de naissance.</p>' : out.innerHTML; return; }
    var hb = new H.HDate(after ? add(d, 1) : d), rows = list(hb, today, 30), next = rows[0];
    var h = '<div class="res"><h3>Votre anniversaire hébraïque</h3><p class="iv-big">' + esc(hS(hb)) + '</p>' +
      '<p class="iv-he"><span lang="he" dir="rtl">' + esc(hHe(hb)) + '</span></p>' +
      '<p class="iv-sub">Né le ' + gL(d) + (after ? ', après le coucher du soleil' : '') + '</p></div>';
    if (next) {
      var n = days(today, next.g);
      h += '<div class="res"><h3>Prochain anniversaire hébraïque</h3><p class="iv-big">' + (n === 0 ? 'Aujourd’hui ! ' : '') + '<bdi dir="ltr">' + gL(next.g) + '</bdi></p>' +
        '<p class="iv-g">' + esc(hS(next.hd)) + (next.age ? ' · ' + next.age + ' ans' : '') + ' · ' + when(n) + '</p>' +
        '<ul><li>Il commence la veille au coucher du soleil : ' + DOW[add(next.g, -1).getDay()] + ', <bdi dir="ltr">' + gS(add(next.g, -1)) + '</bdi>.</li>' +
        (hb.getMonthName() !== next.hd.getMonthName() ? '<li>Cette année, la date passe au ' + esc(next.hd.getDate() + ' ' + fm(next.hd.getMonthName())) + ' (voir « Adar et le 30 du mois » plus bas).</li>' : '') +
        '</ul></div>';
      h += '<div class="res"><h3>Vos anniversaires hébraïques des 30 prochaines années</h3>' + table(rows) + '</div>';
      setIcs(rows, 'Anniversaire hébraïque', 'anniversaire-hebraique-' + ymd(d) + '.ics');
      share('Mon anniversaire hébraïque : ' + hS(hb) + ' (' + hHe(hb) + ').\nLe prochain : ' + gL(next.g) + (next.age ? ', ' + next.age + ' ans' : '') + '.');
    }
    out.innerHTML = h;
    if (user) { mark('birth'); try { localStorage.setItem(KEY, JSON.stringify({ d: $('hb-date').value, a: after ? 1 : 0 })); } catch (x) {} }
  }

  function fillDays() {
    var m = $('hb-hm').value, sel = $('hb-hd'), cur = sel.value || '1',
      max = /^(Tishrei|Cheshvan|Kislev|Shvat|Adar I|Nisan|Sivan|Av)$/.test(m) ? 30 : 29;
    sel.innerHTML = ''; for (var i = 1; i <= max; i++) { var o = document.createElement('option'); o.value = o.textContent = i; sel.appendChild(o); }
    sel.value = Math.min(+cur, max);
  }
  function refDate(day, mon) {
    // a past Hebrew year where this day exists; Adar I / II need a leap year, plain Adar a common year
    for (var y = 5700; y < 5786; y++) {
      var leap = H.HDate.isLeapYear(y);
      if ((mon === 'Adar I' || mon === 'Adar II') && !leap) continue;
      if (mon === 'Adar' && leap) continue;
      try { var hd = new H.HDate(day, mon, y); if (hd.getDate() === day) return hd; } catch (e) {}
    }
    return null;
  }
  function drawHeb(user) {
    var day = +$('hb-hd').value, mon = $('hb-hm').value, out = $('hb-res2'), today = clean(new Date());
    var ref = refDate(day, mon);
    if (!ref) { out.innerHTML = '<p class="iv-err">Cette date n’existe pas dans le calendrier hébraïque.</p>'; return; }
    var rows = list(ref, today, 15).map(function (r) { return { hd: r.hd, g: r.g, age: 0 }; }), next = rows[0];
    var h = '<div class="res"><h3>' + esc(day + ' ' + fm(mon)) + ' – les prochaines années</h3>';
    if (next) {
      var n = days(today, next.g);
      h += '<p class="iv-big"><bdi dir="ltr">' + gL(next.g) + '</bdi></p><p class="iv-g">' + esc(hS(next.hd)) + ' · ' + when(n) + ' · commence la veille au coucher du soleil</p>' + table(rows, true);
      setIcs(rows, 'Anniversaire hébraïque', 'anniversaire-hebraique-' + mon.replace(/\s/g, '') + '-' + day + '.ics');
      share('Anniversaire hébraïque ' + day + ' ' + fm(mon) + ' : le prochain est le ' + gL(next.g) + '.');
    }
    out.innerHTML = h + '</div>';
    if (user) mark('hebrew');
  }

  function start() {
    H = window.hebcal; if (!H) return;
    var hm = $('hb-hm'); HM.forEach(function (m) { var o = document.createElement('option'); o.value = m; o.textContent = fm(m); hm.appendChild(o); });
    var t = new H.HDate(clean(new Date())); hm.value = t.getMonthName(); fillDays(); $('hb-hd').value = t.getDate();
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.d) { $('hb-date').value = s.d; $('hb-after').checked = !!s.a; } } catch (x) {}
    ['input', 'change'].forEach(function (ev) { $('hb-date').addEventListener(ev, function () { drawBirth(true); }); });
    $('hb-after').addEventListener('change', function () { drawBirth(true); });
    hm.addEventListener('change', function () { fillDays(); drawHeb(true); });
    $('hb-hd').addEventListener('change', function () { drawHeb(true); });
    [].forEach.call(document.querySelectorAll('[data-hbmode]'), function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-hbmode');
        [].forEach.call(document.querySelectorAll('[data-hbmode]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('hb-m1').hidden = m !== 'birth'; $('hb-m2').hidden = m !== 'hebrew';
        if (m === 'birth') drawBirth(false); else drawHeb(false);
      });
    });
    $('hb-copy').addEventListener('click', function () { if (!txt) return; try { navigator.clipboard.writeText(txt); $('hb-copy').textContent = 'Copié'; setTimeout(function () { $('hb-copy').textContent = 'Copier'; }, 1500); } catch (x) {} });
    if (fromKey($('hb-date').value)) drawBirth(false);
  }
  if (window.hebcal) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
})();
