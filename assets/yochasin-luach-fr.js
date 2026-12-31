/* yochasin-luach.js - Hebrew dates, yahrzeit, Hebrew birthday and ICS export.
 *
 * Gregorian -> Hebrew uses Intl (en-u-ca-hebrew, UTC). Hebrew -> Gregorian searches the days of the year.
 * Month keys: tishrei cheshvan kislev tevet shevat adar (common year) adar1 adar2 (leap year)
 *             nisan iyar sivan tamuz av elul.
 *
 * Yahrzeit rules:
 *  1. Died in Adar of a common year, observed in a leap year:
 *       sefaradi  - Adar II (Shulchan Aruch OC 568:7)
 *       ashkenazi - Adar I  (Rema there; some are stringent and observe both)
 *  2. Died in Adar I / Adar II of a leap year: same month in leap years, Adar in common years.
 *  3. Died on 30 Cheshvan / 30 Kislev (Magen Avraham 568:20, Mishna Berura 568:42):
 *       - if the FIRST anniversary year has no such day: fixed on the 29th of that month, every year;
 *       - otherwise: the 30th when it exists, else the 1st of the following month.
 *     Other customs exist (always Rosh Chodesh; or "last day of the month").
 *  4. Died on 30 Adar I, observed in a common year: 30 Shevat (first day of Rosh Chodesh Adar;
 *     Magen Avraham 568:20, Mishna Berura 568:42).
 *
 * Birthday / bar mitzvah rules (Shulchan Aruch OC 55:10, Mishna Berura there):
 *  - born in Adar of a common year, leap year -> Adar II;
 *  - born in Adar I / II, leap year -> same month; common year -> Adar;
 *  - born on 30 Cheshvan / 30 Kislev, year without it -> 1st of the following month;
 *  - born on 30 Adar I, common year -> 1 Nisan (there are other opinions).
 */
(function (root) {
  'use strict';

  var MONTH_KEYS = {
    'tishri': 'tishrei', 'tishrei': 'tishrei',
    'heshvan': 'cheshvan', 'cheshvan': 'cheshvan',
    'kislev': 'kislev', 'tevet': 'tevet',
    'shevat': 'shevat', 'shvat': 'shevat',
    'adar': 'adar', 'adar i': 'adar1', 'adar ii': 'adar2',
    'nisan': 'nisan', 'iyar': 'iyar', 'sivan': 'sivan',
    'tamuz': 'tamuz', 'tammuz': 'tamuz',
    'av': 'av', 'elul': 'elul'
  };
  var HEB_MONTHS = {
    tishrei: 'Tichri', cheshvan: 'Heshvan', kislev: 'Kislev', tevet: 'Tevet', shevat: 'shevet (tribu)',
    adar: 'Adar', adar1: "Adar I", adar2: "Adar II", nisan: 'Nissan', iyar: 'Iyar',
    sivan: 'Sivan', tamuz: 'Tamouz', av: 'Père', elul: 'Eloul'
  };
  var DAY_MS = 86400000;

  var formatter = null;
  function fmt() {
    if (!formatter) {
      formatter = new Intl.DateTimeFormat('en-u-ca-hebrew',
        { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
    }
    return formatter;
  }

  function isLeap(y) { return ((7 * y + 1) % 19) < 7; }

  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (m) {
      var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
      if (toIso(t) === iso) return t;
    }
    throw new RangeError('Invalid date: ' + iso);
  }

  function toIso(t) { return new Date(t).toISOString().slice(0, 10); }

  function hebrewOfTime(t) {
    var parts = fmt().formatToParts(new Date(t)), y, m, d;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.type === 'day') d = parseInt(p.value, 10);
      else if (p.type === 'month') m = MONTH_KEYS[p.value.toLowerCase()];
      else if (p.type === 'year' || p.type === 'relatedYear') y = parseInt(p.value, 10);
    }
    if (!y || !m || !d) throw new Error('Hebrew calendar is not supported by this browser');
    return { y: y, m: m, d: d, leap: isLeap(y) };
  }

  function toHebrew(isoDate, afterSunset) {
    return hebrewOfTime(parseIso(isoDate) + (afterSunset ? DAY_MS : 0));
  }

  var yearCache = {};
  /* month key -> array of ISO dates (index = day - 1) */
  function yearMap(y) {
    if (yearCache[y]) return yearCache[y];
    var map = {}, t = Date.UTC(y - 3761, 7, 1), h = hebrewOfTime(t), guard = 0;
    while (h.y !== y) {
      t += DAY_MS;
      h = hebrewOfTime(t);
      if (++guard > 500) throw new RangeError('Year out of range: ' + y);
    }
    while (h.y === y) {
      (map[h.m] || (map[h.m] = []))[h.d - 1] = toIso(t);
      t += DAY_MS;
      h = hebrewOfTime(t);
    }
    yearCache[y] = map;
    return map;
  }

  function monthLength(y, m) { return yearMap(y)[m].length; }

  function gematria(n) {
    var letters = [[400, 'T'], [300, 'S'], [200, 'Resh'], [100, 'K'], [90, 'N'], [80, 'Pe'], [70, 'A'],
      [60, 'Samekh'], [50, 'N'], [40, 'M'], [30, 'L'], [20, 'Kaf'], [10, 'Y'], [9, 'Tet'], [8, 'C'], [7, 'Z'],
      [6, 'et'], [5, 'Un '], [4, 'D'], [3, 'C'], [2, 'Dans le '], [1, 'U']];
    var s = '';
    for (var i = 0; i < letters.length; i++) {
      while (n >= letters[i][0]) {
        if (n === 15) { s += '15'; n = 0; break; }
        if (n === 16) { s += '16'; n = 0; break; }
        s += letters[i][1];
        n -= letters[i][0];
      }
    }
    return s.length > 1 ? s.slice(0, -1) + '"' + s.slice(-1) : s + "'";
  }

  function formatDay(h) { return gematria(h.d) + ' sur ' + HEB_MONTHS[h.m]; }

  function format(h) { return formatDay(h) + ' ' + gematria(h.y % 1000); }

  function result(y, m, d, note) {
    var iso = yearMap(y)[m][d - 1];
    return { iso: iso, h: { y: y, m: m, d: d, leap: isLeap(y) }, note: note || '' };
  }

  function isAdar(m) { return m === 'adar' || m === 'adar1' || m === 'adar2'; }

  function yahrzeit(deathHeb, year, opts) {
    var m = deathHeb.m, d = deathHeb.d;
    var ashkenazi = !!opts && opts.minhag === 'ashkenazi';

    if (m === 'adar1' && d === 30 && !isLeap(year)) {
      return result(year, 'shevat', 30,
        'Le décès a eu lieu le 30 Adar I (premier jour de Roch Hodech). Une année ordinaire, il se commémore le 30 Chevat, qui est le premier jour de Roch Hodech Adar.');
    }
    if (isAdar(m)) {
      if (!isLeap(year)) {
        return result(year, 'adar', d,
          m === 'adar' ? '' : 'Le décès a eu lieu en ' + HEB_MONTHS[m] + ' ; une année ordinaire, il se commémore en Adar.');
      }
      if (m !== 'adar') return result(year, m, d, '');
      return ashkenazi
        ? result(year, 'adar1', d,
          'Année embolismique : selon la coutume ashkénaze (Rema), il se commémore en Adar I. Certains sont plus stricts et le commémorent dans les deux mois.')
        : result(year, 'adar2', d,
          'Année embolismique : selon la coutume séfarade (Choulhan Aroukh), il se commémore en Adar II.');
    }
    if (d === 30 && (m === 'cheshvan' || m === 'kislev')) {
      var name = HEB_MONTHS[m], next = m === 'cheshvan' ? 'kislev' : 'tevet';
      if (monthLength(deathHeb.y + 1, m) < 30) {
        return result(year, m, 29,
          'Le décès a eu lieu le 30 ' + name + '. La première année, il n\'y avait pas de 30 ' + name +
          ', on le fixe donc pour toutes les années au 29 ' + name + ' (Magen Avraham, Michna Berourah 568). Il existe d\'autres coutumes.');
      }
      if (monthLength(year, m) < 30) {
        return result(year, next, 1,
          'Cette année, il n\'y a pas de 30 ' + name + ', il se commémore donc le 1er ' + HEB_MONTHS[next] +
          ' (Roch Hodech), car la première année il y avait un 30 ' + name + '.');
      }
    }
    return result(year, m, d, '');
  }

  function birthday(birthHeb, year) {
    var m = birthHeb.m, d = birthHeb.d;
    if (m === 'adar1' && d === 30 && !isLeap(year)) {
      return result(year, 'nisan', 1,
        'Né le 30 Adar I ; une année ordinaire, il se fête le 1er Nissan. Il existe d\'autres avis.');
    }
    if (isAdar(m)) {
      if (!isLeap(year)) {
        return result(year, 'adar', d,
          m === 'adar' ? '' : 'Né en ' + HEB_MONTHS[m] + ' ; une année ordinaire, il se commémore en Adar.');
      }
      if (m === 'adar') return result(year, 'adar2', d, 'Année embolismique : une personne née en Adar d\'une année ordinaire le fête en Adar II.');
      return result(year, m, d, '');
    }
    if (d === 30 && (m === 'cheshvan' || m === 'kislev') && monthLength(year, m) < 30) {
      var next = m === 'cheshvan' ? 'kislev' : 'tevet';
      return result(year, next, 1,
        'Cette année, il n\'y a pas de 30 ' + HEB_MONTHS[m] + ', il se commémore donc le 1er ' + HEB_MONTHS[next] + '.');
    }
    return result(year, m, d, '');
  }

  /* All anniversaries of one person with fromIso <= date <= toIsoDate. */
  function occurrences(person, fromIso, toIsoDate, opts) {
    var origin = toHebrew(person.iso, person.afterSunset), out = [];
    var year = Math.max(toHebrew(fromIso).y, origin.y + 1);
    for (;; year++) {
      var r = person.type === 'birth' ? birthday(origin, year) : yahrzeit(origin, year, opts);
      if (r.iso > toIsoDate) return out;
      if (r.iso >= fromIso) {
        out.push({
          name: person.name, type: person.type === 'birth' ? 'birth' : 'death', iso: r.iso,
          hebrew: format(r.h), years: year - origin.y, note: r.note,
          originIso: person.iso
        });
      }
    }
  }

  function byDate(a, b) {
    if (a.iso !== b.iso) return a.iso < b.iso ? -1 : 1;
    return String(a.name).localeCompare(String(b.name), 'he');
  }

  function upcoming(list, fromIso, days, opts) {
    var to = toIso(parseIso(fromIso) + days * DAY_MS), out = [];
    for (var i = 0; i < list.length; i++) {
      out = out.concat(occurrences(list[i], fromIso, to, opts));
    }
    return out.sort(byDate);
  }

  function escapeText(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,')
      .replace(/\r\n|\r|\n/g, '\\n');
  }

  /* RFC 5545 folding: at most 75 octets per line, never inside a UTF-8 character. */
  function fold(line) {
    var out = '', size = 0;
    var chars = line.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\s\S]/g) || [];
    for (var i = 0; i < chars.length; i++) {
      var c = chars[i], code = c.charCodeAt(0);
      var bytes = c.length === 2 ? 4 : code < 0x80 ? 1 : code < 0x800 ? 2 : 3;
      if (size + bytes > 75) {
        out += '\r\n ';
        size = 1;
      }
      out += c;
      size += bytes;
    }
    return out;
  }

  function hash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return ('0000000' + h.toString(16)).slice(-8);
  }

  /* events: people {name, iso, afterSunset, type} (expanded to the next 10 years),
   * or items returned by upcoming() (written as they are).
   * opts: {minhag, fromIso (default today), years (default 10)} */
  function ics(events, opts) {
    opts = opts || {};
    var now = new Date();
    var from = opts.fromIso || toIso(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    var count = opts.years || 10;
    var items = [];
    for (var i = 0; i < events.length; i++) {
      var e = events[i];
      if (e.hebrew) { items.push(e); continue; }
      var to = toIso(parseIso(from) + Math.ceil((count + 1) * 385) * DAY_MS);
      items = items.concat(occurrences(e, from, to, opts).slice(0, count));
    }
    items.sort(byDate);

    var stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//yochasin//HE',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      var death = it.type !== 'birth';
      var dayOnly = it.hebrew.slice(0, it.hebrew.lastIndexOf(' '));
      var desc = (death ? 'La commémoration commence la veille de cette date, au coucher du soleil. Une bougie de commémoration est allumée le soir.'
        : 'L\'anniversaire hébraïque commence la veille de cette date, au coucher du soleil.') +
        '\n' + it.hebrew + (it.years ? '\nAnnées : ' + it.years : '') + (it.note ? '\n' + it.note : '');
      lines.push('BEGIN:VEVENT',
        'UID:' + hash([it.name, it.type, it.originIso || it.hebrew].join('|')) + '-' +
          it.iso.replace(/-/g, '') + '@hakelim.com',
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + it.iso.replace(/-/g, ''),
        'DTEND;VALUE=DATE:' + toIso(parseIso(it.iso) + DAY_MS).replace(/-/g, ''),
        'SUMMARY:' + escapeText((death ? 'Azkara (yahrzeit) : ' : 'Anniversaire : ') + it.name + ' (' + dayOnly + ')'),
        'DESCRIPTION:' + escapeText(desc),
        'TRANSP:TRANSPARENT',
        'END:VEVENT');
    }
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  var api = {
    toHebrew: toHebrew, format: format, yahrzeit: yahrzeit, birthday: birthday,
    upcoming: upcoming, ics: ics
  };
  if (root) root.YochasinLuach = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
