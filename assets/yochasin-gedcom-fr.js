/* yochasin-gedcom.js - GEDCOM 5.5.1 import/export. No libraries. */
(function () {
  'use strict';

  var MAX_LINE = 250; // UTF-8 bytes per line, without the line break (GEDCOM limit is 255)
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var HMON = ['TSH', 'CSH', 'KSL', 'TVT', 'SHV', 'ADR', 'ADS', 'NSN', 'IYR', 'SVN', 'TMZ', 'AAV', 'ELL'];

  /* ---------- decoding ---------- */

  function td(enc, bytes, fatal) {
    return new TextDecoder(enc, { fatal: !!fatal }).decode(bytes);
  }

  function utf16(bytes, bigEndian) {
    var n = bytes.length - (bytes.length % 2);
    var b = bytes.subarray(0, n);
    if (bigEndian) {
      var s = new Uint8Array(n);
      for (var i = 0; i < n; i += 2) { s[i] = b[i + 1]; s[i + 1] = b[i]; }
      b = s;
    }
    return td('utf-16le', b);
  }

  function decode(input) {
    var b = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) return td('utf-8', b.subarray(3));
    if (b[0] === 0xFF && b[1] === 0xFE) return utf16(b.subarray(2), false);
    if (b[0] === 0xFE && b[1] === 0xFF) return utf16(b.subarray(2), true);
    if (b[0] === 0x30 && b[1] === 0) return utf16(b, false);
    if (b[0] === 0 && b[1] === 0x30) return utf16(b, true);
    try { return td('utf-8', b, true); } catch (e) { /* not UTF-8 */ }
    var head = '';
    for (var i = 0; i < Math.min(b.length, 2000); i++) head += String.fromCharCode(b[i]);
    // a file that declares UTF-8 and has a few bad bytes must not be read as 1255
    if (/[\r\n]\s*1 CHAR UTF-?8/i.test(head)) return td('utf-8', b);
    return td('windows-1255', b);
  }

  /* ---------- dates ---------- */

  var hebFmt = null;
  var hebCache = new Map();

  function pad(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }

  function utcDate(y, m, d) {
    var dt = new Date(Date.UTC(2000, 0, 1));
    dt.setUTCFullYear(y, m, d);
    return dt;
  }

  function hebParts(ms) {
    if (!hebFmt) {
      hebFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
      if (hebFmt.resolvedOptions().calendar !== 'hebrew') { hebFmt = null; throw new Error('no hebrew calendar'); }
    }
    var o = {};
    hebFmt.formatToParts(ms).forEach(function (p) { o[p.type] = p.value; });
    return { y: parseInt(o.year || o.relatedYear, 10), m: o.month, d: parseInt(o.day, 10) };
  }

  function hebMonthMatches(code, name) {
    var n = name.toLowerCase().replace(/[^a-z12 ]/g, '');
    switch (code) {
      case 'TSH': return n.indexOf('tish') === 0;
      case 'CSH': return /^(he|che|hes|mar)/.test(n);
      case 'KSL': return n.indexOf('kis') === 0;
      case 'TVT': return n.indexOf('tev') === 0;
      case 'SHV': return n.indexOf('sh') === 0;
      case 'ADR': return n === 'adar' || n === 'adar i' || n === 'adar 1';
      case 'ADS': return n === 'adar' || n === 'adar ii' || n === 'adar 2';
      case 'NSN': return n.indexOf('nis') === 0;
      case 'IYR': return n.indexOf('iy') === 0;
      case 'SVN': return n.indexOf('siv') === 0;
      case 'TMZ': return n.indexOf('tam') === 0;
      case 'AAV': return n === 'av';
      case 'ELL': return n.indexOf('el') === 0;
    }
    return false;
  }

  // Hebrew date -> 'YYYY-MM-DD' (the daytime civil date), '' if it does not exist
  function hebToGreg(y, code, d) {
    var key = y + code + d;
    if (hebCache.has(key)) return hebCache.get(key);
    var res = '';
    var idx = HMON.indexOf(code);
    var est = utcDate(y - 3761, 8, 20).getTime() + Math.round(idx * 29.5 + d - (idx > 6 ? 29.5 : 0)) * 864e5;
    for (var k = 0; k <= 160 && !res; k++) {
      var off = k % 2 ? (k + 1) / 2 : -k / 2;
      var ms = est + off * 864e5;
      var p = hebParts(ms);
      if (p.y === y && p.d === d && hebMonthMatches(code, p.m)) {
        var g = new Date(ms);
        res = pad(g.getUTCFullYear(), 4) + '-' + pad(g.getUTCMonth() + 1, 2) + '-' + pad(g.getUTCDate(), 2);
      }
    }
    hebCache.set(key, res);
    return res;
  }

  function julianToGreg(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    var jdn = d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083;
    var g = new Date((jdn - 2440588) * 864e5);
    return pad(g.getUTCFullYear(), 4) + '-' + pad(g.getUTCMonth() + 1, 2) + '-' + pad(g.getUTCDate(), 2);
  }

  function ymd(y, m, d) {
    if (y < 1 || y > 9999) return '';
    if (m === undefined) return pad(y, 4);
    if (m < 1 || m > 12) return '';
    if (d === undefined) return pad(y, 4) + '-' + pad(m, 2);
    var t = utcDate(y, m - 1, d);
    if (d < 1 || t.getUTCMonth() !== m - 1) return '';
    return pad(y, 4) + '-' + pad(m, 2) + '-' + pad(d, 2);
  }

  // one date without qualifiers
  function simpleDate(s, cal) {
    var m;
    s = s.trim();
    m = s.match(/^@#D([A-Z ]+)@\s*(.*)$/);
    if (m) { cal = m[1].trim(); s = m[2].trim(); }
    else if ((m = s.match(/^(HEBREW|JULIAN|GREGORIAN)\s+(.*)$/))) { cal = m[1]; s = m[2]; }
    if (cal === 'HEBREW') {
      m = s.match(/^(?:(?:(\d{1,2})\s+)?([A-Z]{3})\s+)?(\d{4})$/);
      if (!m || (m[2] && HMON.indexOf(m[2]) < 0)) return '';
      var hy = +m[3];
      if (hy < 3762 || hy > 9000) return '';
      try {
        if (m[1]) return hebToGreg(hy, m[2], +m[1]);
        if (m[2]) return hebToGreg(hy, m[2], 15).slice(0, 7);
      } catch (e) { return ''; }
      return pad(hy - 3760, 4);
    }
    if (cal && cal !== 'GREGORIAN' && cal !== 'JULIAN') return '';
    if (/B\.?C\.?$/.test(s)) return '';
    m = s.match(/^(?:(?:(\d{1,2})\s+)?([A-Z]{3,9})\.?\s+)?(\d{3,4})(?:\/\d{2})?$/);
    if (m) {
      var mo;
      if (m[2]) {
        mo = MON.indexOf(m[2].slice(0, 3)) + 1;
        if (!mo) return '';
      }
      if (cal === 'JULIAN' && m[1]) return julianToGreg(+m[3], mo, +m[1]);
      return ymd(+m[3], mo, m[1] ? +m[1] : undefined);
    }
    m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return ymd(+m[1], +m[2], +m[3]);
    m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/); // day first
    if (m) return +m[2] > 12 ? ymd(+m[3], +m[1], +m[2]) : ymd(+m[3], +m[2], +m[1]);
    return '';
  }

  var dateCache = new Map();
  function dateToG(raw) {
    if (!raw) return '';
    if (dateCache.has(raw)) return dateCache.get(raw);
    var s = raw.trim().toUpperCase(), cal = '', m;
    if ((m = s.match(/^(@#D[A-Z ]+@)\s*(.*)$/))) { cal = m[1].slice(3, -1).trim(); s = m[2]; }
    s = s.replace(/^(ABT|ABOUT|CAL|EST|BEF|AFT|FROM|TO|BET|INT)\.?\s+/, '');
    s = s.replace(/\s*\(.*\)\s*$/, '').split(/\s+(?:AND|TO)\s+/)[0];
    var g = s ? simpleDate(s, cal) : '';
    if (dateCache.size > 20000) dateCache.clear();
    dateCache.set(raw, g);
    return g;
  }

  function formatDate(g) {
    var m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(g || '');
    if (!m) return '';
    var y = String(+m[1]);
    if (!m[2] || !MON[+m[2] - 1]) return y;
    return (m[3] ? +m[3] + ' ' : '') + MON[+m[2] - 1] + ' ' + y;
  }

  // the original DATE text is kept as long as g was not edited
  function outDate(ev) {
    if (ev.raw && dateToG(ev.raw) === (ev.g || '')) return ev.raw;
    return formatDate(ev.g);
  }

  /* ---------- parsing ---------- */

  var LINE_RE = /^[ \t]*(\d{1,2})[ \t]+(?:(@[^@]+@)[ \t]+)?([A-Za-z0-9_]+)(?: (.*))?$/;

  function buildTree(text, warn) {
    var lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
    var roots = [], stack = [], prev = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line.trim()) continue;
      var m = LINE_RE.exec(line), node;
      if (m) {
        node = { level: +m[1], xref: m[2] || '', tag: m[3].toUpperCase(), value: m[4] || '', raw: line.replace(/^[ \t]+/, ''), kids: [] };
      } else {
        if (!prev) continue;
        // a line break inside a value: treat as continuation
        var lv = (prev.tag === 'CONT' || prev.tag === 'CONC') ? prev.level : prev.level + 1;
        node = { level: lv, xref: '', tag: 'CONT', value: line, raw: lv + ' CONT ' + line, kids: [] };
        warn('Les lignes invalides ont été ajoutées à la suite de la ligne précédente');
      }
      while (stack.length && stack[stack.length - 1].level >= node.level) stack.pop();
      if (stack.length) stack[stack.length - 1].kids.push(node);
      else roots.push(node);
      stack.push(node);
      prev = node;
    }
    return roots;
  }

  function flatten(node, out) {
    out.push(node.raw);
    for (var i = 0; i < node.kids.length; i++) flatten(node.kids[i], out);
    return out;
  }

  function isCont(k) { return k.tag === 'CONC' || k.tag === 'CONT'; }

  function unAt(s) { return s.replace(/@@/g, '@'); }

  function textOf(node) {
    var s = node.value;
    node.kids.forEach(function (k) {
      if (k.tag === 'CONC') s += k.value;
      else if (k.tag === 'CONT') s += '\n' + k.value;
    });
    return unAt(s);
  }

  // children that are not CONC/CONT, as raw lines
  function otherKids(node) {
    var out = [];
    node.kids.forEach(function (k) { if (!isCont(k)) flatten(k, out); });
    return out;
  }

  function ptr(v) {
    var m = /^\s*@([^@#][^@]*)@\s*$/.exec(v);
    return m ? m[1] : '';
  }

  function push(obj, key, lines) {
    if (!lines.length) return;
    obj[key] = (obj[key] || []).concat(lines);
  }

  function readEvent(node, ev) {
    var seenDate = false, seenPlace = false;
    node.kids.forEach(function (k) {
      if (k.tag === 'DATE' && !seenDate) {
        seenDate = true;
        ev.raw = textOf(k).trim();
        ev.g = dateToG(ev.raw);
        push(ev, 'dateExtra', otherKids(k));
      } else if (k.tag === 'PLAC' && !seenPlace) {
        seenPlace = true;
        ev.place = textOf(k).trim();
        push(ev, 'placeExtra', otherKids(k));
      } else if (k.tag === '_AFTSUNSET' && 'afterSunset' in ev) {
        ev.afterSunset = /^\s*(y|yes|1|true)\s*$/i.test(k.value);
      } else {
        push(ev, 'extra', flatten(k, []));
      }
    });
  }

  function splitName(node) {
    var v = textOf(node), givn = '', surn = '', suffix = '';
    var m = /^([^\/]*)(?:\/([^\/]*)\/?(.*))?$/.exec(v);
    if (m) { givn = m[1].trim(); surn = (m[2] || '').trim(); suffix = (m[3] || '').trim(); }
    else givn = v.trim();
    var r = { givn: givn, surn: surn, suffix: suffix, type: '', marnm: '', extra: [] };
    node.kids.forEach(function (k) {
      if (k.tag === 'GIVN') { if (!r.givn) r.givn = textOf(k).trim(); }
      else if (k.tag === 'SURN') { if (!r.surn) r.surn = textOf(k).trim(); }
      else if (k.tag === '_MARNM' && !r.marnm) r.marnm = textOf(k).replace(/\//g, '').trim();
      else if (k.tag === 'TYPE' && !r.type) r.type = k.value.trim().toLowerCase();
      else if (!isCont(k)) flatten(k, r.extra);
    });
    return r;
  }

  function readNames(p, nodes) {
    if (!nodes.length) return;
    var names = nodes.map(splitName);
    var main = names[0], used = [0];
    var birthType = function (t) { return t === 'birth' || t === 'maiden'; };
    p.first = main.givn;
    if (main.suffix) p.suffix = main.suffix;
    var birth = main.surn, married = main.marnm;
    var marOnly = main.type === 'married';
    for (var i = 1; i < names.length; i++) {
      var n = names[i];
      if (!married && !marOnly && n.type === 'married' && n.surn) { married = n.surn; used.push(i); }
      else if (marOnly && birthType(n.type) && n.surn) { married = birth; birth = n.surn; marOnly = false; used.push(i); }
    }
    if (married) {
      // _MARNM may hold the full name
      if (p.first && married.indexOf(p.first + ' ') === 0) married = married.slice(p.first.length + 1).trim();
      p.last = married;
      p.maiden = married === birth ? '' : birth;
    } else if (birthType(main.type)) {
      p.maiden = birth;
    } else {
      p.last = birth;
    }
    if (main.type && main.type !== 'married' && !birthType(main.type)) push(p, 'nameExtra', ['2 TYPE ' + main.type]);
    push(p, 'nameExtra', main.extra);
    for (var j = 1; j < nodes.length; j++) {
      if (used.indexOf(j) < 0) push(p, 'extra', flatten(nodes[j], []));
    }
  }

  function newEvent(withSunset) {
    var e = { g: '', raw: '' };
    if (withSunset) e.afterSunset = false;
    e.place = '';
    return e;
  }

  function parse(string) {
    var counts = new Map();
    function warn(msg) { counts.set(msg, (counts.get(msg) || 0) + 1); }
    var roots = buildTree(String(string), warn);
    var db = { v: 1, people: {}, families: {}, extra: [] };

    if (!roots.length || roots[0].tag !== 'HEAD') warn('Le fichier ne semble pas être un fichier GEDCOM valide (l\'en-tête HEAD est absent)');
    else {
      roots[0].kids.forEach(function (k) {
        if (k.tag === 'CHAR' && /ANSEL/i.test(k.value)) warn('Le fichier est déclaré en encodage ANSEL, qui n\'est pas entièrement pris en charge ; vérifiez que les noms ont été lus correctement');
        if (k.tag === 'CHAR' && /IBM|862/i.test(k.value)) warn('Le fichier est déclaré en ancien encodage DOS, qui n\'est pas pris en charge ; vérifiez que les noms ont été lus correctement');
      });
      if (!roots.some(function (r) { return r.tag === 'TRLR'; })) warn('La ligne de fin du fichier est absente ; il est peut-être tronqué');
    }

    // ids; duplicate records get a new id
    var taken = new Set();
    roots.forEach(function (r) { if (r.xref) taken.add(r.xref.slice(1, -1)); });
    var seen = new Set(), auto = 0;
    function recordId(r, prefix) {
      var id = r.xref.slice(1, -1);
      if (!id || seen.has(id) || id === '__proto__') {
        if (id) warn('Des identifiants en double ont été trouvés dans le fichier ; l\'enregistrement en double a reçu un nouvel identifiant');
        do { id = prefix + (++auto); } while (taken.has(id));
        taken.add(id);
      }
      seen.add(id);
      return id;
    }

    // shared NOTE records that only people point to are moved into person.notes
    var noteRecs = new Map(), noteRefs = new Map();
    roots.forEach(function (r) {
      if (r.tag === 'NOTE' && r.xref) noteRecs.set(r.xref.slice(1, -1), r);
    });
    (function count(nodes, depth, rootTag) {
      nodes.forEach(function (n) {
        var t = n.tag === 'NOTE' && depth ? ptr(n.value) : '';
        if (t) {
          var c = noteRefs.get(t) || { ok: 0, other: 0 };
          if (depth === 1 && rootTag === 'INDI') c.ok++; else c.other++;
          noteRefs.set(t, c);
        }
        count(n.kids, depth + 1, depth ? rootTag : n.tag);
      });
    })(roots, 0, '');
    function inlinable(id) {
      var r = noteRecs.get(id), c = noteRefs.get(id);
      return !!(r && c && c.ok && !c.other && r.kids.every(isCont));
    }

    var links = []; // [personId, 'FAMC'|'FAMS', familyId, extraLines]

    roots.forEach(function (r) {
      if (r.tag === 'HEAD' || r.tag === 'TRLR') return;
      if (r.tag === 'INDI') {
        var id = recordId(r, 'I');
        var p = { id: id, first: '', last: '', maiden: '', sex: '', birth: newEvent(true), death: newEvent(true), dead: false, notes: '', extra: [] };
        var names = [], notes = [], hasBirth = false, hasDeath = false;
        r.kids.forEach(function (k) {
          var t;
          switch (k.tag) {
            case 'NAME': names.push(k); return;
            case 'SEX':
              t = k.value.trim().toUpperCase();
              p.sex = t === 'M' ? 'm' : t === 'F' ? 'f' : '';
              return;
            case 'BIRT':
              if (hasBirth) break;
              hasBirth = true;
              readEvent(k, p.birth);
              return;
            case 'DEAT':
              if (hasDeath || (/^\s*N/i.test(k.value) && !k.kids.length)) break;
              hasDeath = true;
              p.dead = true;
              readEvent(k, p.death);
              return;
            case 'BURI': case 'CREM':
              p.dead = true;
              break;
            case 'FAMC': case 'FAMS':
              t = ptr(k.value);
              if (!t) break;
              links.push([id, k.tag, t, otherKids(k)]);
              return;
            case 'NOTE':
              t = ptr(k.value);
              if (t) {
                if (!inlinable(t)) break;
                notes.push(textOf(noteRecs.get(t)));
                return;
              }
              notes.push(textOf(k));
              push(p, 'noteExtra', otherKids(k));
              return;
          }
          push(p, 'extra', flatten(k, []));
        });
        readNames(p, names);
        p.notes = notes.join('\n\n');
        db.people[id] = p;
      } else if (r.tag === 'FAM') {
        var fid = recordId(r, 'F');
        var f = { id: fid, husb: '', wife: '', children: [], marr: newEvent(false), extra: [] };
        var hasMarr = false;
        r.kids.forEach(function (k) {
          var t = ptr(k.value);
          if ((k.tag === 'HUSB' || k.tag === 'WIFE') && t) {
            var slot = k.tag === 'HUSB' ? 'husb' : 'wife';
            if (f[slot]) slot = slot === 'husb' ? 'wife' : 'husb';
            if (!f[slot]) {
              f[slot] = t;
              var ke = otherKids(k);
              if (ke.length) (f.linkExtra || (f.linkExtra = {}))[t] = ke;
              return;
            }
          } else if (k.tag === 'CHIL' && t) {
            if (f.children.indexOf(t) < 0) f.children.push(t);
            var ce = otherKids(k);
            if (ce.length) (f.linkExtra || (f.linkExtra = {}))[t] = ce;
            return;
          } else if (k.tag === 'MARR' && !hasMarr) {
            hasMarr = true;
            f.marr.married = true;
            readEvent(k, f.marr);
            return;
          }
          push(f, 'extra', flatten(k, []));
        });
        db.families[fid] = f;
      } else {
        if (r.tag === 'NOTE' && r.xref && inlinable(r.xref.slice(1, -1))) return;
        db.extra.push(flatten(r, []));
      }
    });

    // drop pointers to missing people
    var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    var MISSING = 'Les liens des familles vers des personnes absentes du fichier ont été supprimés';
    Object.keys(db.families).forEach(function (fid) {
      var f = db.families[fid];
      ['husb', 'wife'].forEach(function (s) {
        if (f[s] && !has(db.people, f[s])) { f[s] = ''; warn(MISSING); }
      });
      f.children = f.children.filter(function (c) {
        if (has(db.people, c)) return true;
        warn(MISSING);
        return false;
      });
    });

    // complete links that appear only on the person record
    var childSets = new Map();
    links.forEach(function (l) {
      var pid = l[0], type = l[1], fid = l[2], extra = l[3];
      var f = has(db.families, fid) ? db.families[fid] : null;
      if (!f) {
        f = db.families[fid] = { id: fid, husb: '', wife: '', children: [], marr: newEvent(false), extra: [] };
        warn('Des familles apparaissant sous des personnes mais non définies dans le fichier ont été créées');
      }
      var p = db.people[pid];
      if (type === 'FAMC') {
        var set = childSets.get(fid);
        if (!set) childSets.set(fid, set = new Set(f.children));
        if (!set.has(pid)) { set.add(pid); f.children.push(pid); }
      } else if (f.husb !== pid && f.wife !== pid) {
        var slot = p.sex === 'f' ? 'wife' : 'husb';
        if (f[slot]) slot = slot === 'wife' ? 'husb' : 'wife';
        if (f[slot]) { warn('Une personne est liée comme conjoint à une famille qui compte déjà deux conjoints ; le lien a été omis'); return; }
        f[slot] = pid;
      }
      if (extra.length) ((p.linkExtra || (p.linkExtra = {}))[type + ':' + fid] = extra);
    });

    var badDates = 0;
    Object.keys(db.people).forEach(function (id) {
      var p = db.people[id];
      if (p.birth.raw && !p.birth.g) badDates++;
      if (p.death.raw && !p.death.g) badDates++;
    });
    Object.keys(db.families).forEach(function (id) {
      var m = db.families[id].marr;
      if (m.raw && !m.g) badDates++;
    });
    if (badDates) counts.set('Dates qui n\'ont pas pu être converties (le texte d\'origine a été conservé)', badDates);
    if (!Object.keys(db.people).length) warn('Aucune personne n\'a été trouvée dans le fichier');

    var warnings = [];
    counts.forEach(function (n, msg) { warnings.push(n > 1 ? msg + ' (' + n + ')' : msg); });
    return { db: db, warnings: warnings };
  }

  /* ---------- serializing ---------- */

  function cpBytes(c) { return c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; }

  function byteLen(s) {
    var n = 0;
    for (var i = 0; i < s.length; i++) n += cpBytes(s.codePointAt(i) > 0xFFFF ? s.codePointAt(i++) : s.charCodeAt(i));
    return n;
  }

  // split into chunks; never inside a code point, and preferably not next to a space or before niqqud
  function chunks(text, first, rest, escaped) {
    var units = escaped ? (text.match(/@@|[\s\S]/gu) || []) : Array.from(text);
    var costs = units.map(function (u) {
      if (!escaped && u === '@') return 2;
      return byteLen(u);
    });
    var out = [], start = 0, budget = first;
    while (start < units.length) {
      var end = start, used = 0;
      while (end < units.length && used + costs[end] <= budget) used += costs[end++];
      if (end < units.length) {
        var k = end;
        while (k > start + 1 && (units[k - 1] === ' ' || units[k] === ' ' || /\p{M}/u.test(units[k]))) k--;
        if (k > start + 1) end = k;
      }
      if (end === start) end++;
      out.push(units.slice(start, end).join(''));
      start = end;
      budget = rest;
    }
    return out.length ? out : [''];
  }

  function emit(out, level, tag, value, xref) {
    var head = level + ' ' + (xref ? xref + ' ' : '') + tag;
    var parts = String(value == null ? '' : value).split(/\r\n|\r|\n/);
    var contHead = (level + 1) + ' CONT';
    var concHead = (level + 1) + ' CONC';
    for (var i = 0; i < parts.length; i++) {
      var h = i ? contHead : head;
      var part = parts[i];
      if (part.length * 3 + h.length < MAX_LINE && part.indexOf('@') < 0) {
        out.push(part ? h + ' ' + part : h);
        continue;
      }
      var c = chunks(part, MAX_LINE - h.length - 1, MAX_LINE - concHead.length - 1, false);
      for (var j = 0; j < c.length; j++) {
        var v = c[j].replace(/@/g, '@@');
        var hh = j ? concHead : h;
        out.push(v ? hh + ' ' + v : hh);
      }
    }
  }

  // preserved raw lines; re-split only if too long for UTF-8
  function emitRaw(out, lines) {
    if (!lines) return;
    for (var i = 0; i < lines.length; i++) {
      var line = String(lines[i]).replace(/[\r\n]+/g, ' ');
      if (line.length * 3 <= MAX_LINE || byteLen(line) <= MAX_LINE) { out.push(line); continue; }
      var m = LINE_RE.exec(line);
      if (!m || m[4] === undefined) { out.push(line); continue; }
      var head = line.slice(0, line.length - m[4].length - 1);
      var conc = ((m[3] === 'CONC' || m[3] === 'CONT') ? +m[1] : +m[1] + 1) + ' CONC';
      var c = chunks(m[4], MAX_LINE - byteLen(head) - 1, MAX_LINE - conc.length - 1, true);
      for (var j = 0; j < c.length; j++) out.push((j ? conc : head) + ' ' + c[j]);
    }
  }

  function oneLine(s) { return String(s || '').replace(/[\r\n]+/g, ' ').trim(); }

  function namePart(s) { return oneLine(s).replace(/\//g, '-'); }

  function emitEvent(out, tag, ev, present) {
    ev = ev || {};
    var date = outDate(ev), place = oneLine(ev.place);
    var has = date || place || ev.afterSunset || (ev.extra && ev.extra.length);
    if (!has) {
      if (present) out.push('1 ' + tag + ' Y');
      return;
    }
    out.push('1 ' + tag);
    if (date) {
      // calendar escapes (@#DHEBREW@) must not have their @ doubled
      if (date.indexOf('@#') >= 0) emitRaw(out, ['2 DATE ' + date]);
      else emit(out, 2, 'DATE', date);
      emitRaw(out, ev.dateExtra);
    }
    if (place) { emit(out, 2, 'PLAC', place); emitRaw(out, ev.placeExtra); }
    if (ev.afterSunset) out.push('2 _AFTSUNSET Y');
    emitRaw(out, ev.extra);
  }

  function makeIds(ids, prefix, used) {
    var map = new Map(), bad = [];
    ids.forEach(function (id) {
      if (/^[A-Za-z0-9_][A-Za-z0-9_\-.:]{0,19}$/.test(id) && !used.has(id)) { used.add(id); map.set(id, id); }
      else bad.push(id);
    });
    var n = 0;
    bad.forEach(function (id) {
      var x;
      do { x = prefix + (++n); } while (used.has(x));
      used.add(x);
      map.set(id, x);
    });
    return map;
  }

  function serialize(db) {
    var people = db.people || {}, families = db.families || {}, extra = db.extra || [];
    var used = new Set(), submId = '', subm = [], rest = [];
    extra.forEach(function (rec) {
      var m = /^0 @([^@]+)@ (\S+)/.exec(rec[0] || '');
      if (m) used.add(m[1]);
      if (m && m[2] === 'SUBM' && !submId) { submId = m[1]; subm = rec; }
      else if (!/^0 (HEAD|TRLR)\b/.test(rec[0] || '')) rest.push(rec);
    });
    var pids = Object.keys(people), fids = Object.keys(families);
    var pmap = makeIds(pids, 'I', used), fmap = makeIds(fids, 'F', used);
    if (!submId) {
      submId = 'SUBM';
      for (var n = 1; used.has(submId); n++) submId = 'SUBM' + n;
      subm = ['0 @' + submId + '@ SUBM', '1 NAME Yochasin'];
    }

    var famc = new Map(), fams = new Map();
    function add(map, k, v) {
      var a = map.get(k);
      if (!a) map.set(k, [v]);
      else if (a.indexOf(v) < 0) a.push(v);
    }
    fids.forEach(function (fid) {
      var f = families[fid];
      if (f.husb && pmap.has(f.husb)) add(fams, f.husb, fid);
      if (f.wife && pmap.has(f.wife)) add(fams, f.wife, fid);
      (f.children || []).forEach(function (c) { if (pmap.has(c)) add(famc, c, fid); });
    });

    var out = ['0 HEAD', '1 SOUR YOCHASIN', '2 NAME Yochasin', '1 SUBM @' + submId + '@', '1 GEDC', '2 VERS 5.5.1',
      '2 FORM LINEAGE-LINKED', '1 CHAR UTF-8', '1 LANG Hebrew'];
    emitRaw(out, subm);

    pids.forEach(function (id) {
      var p = people[id];
      out.push('0 @' + pmap.get(id) + '@ INDI');
      var first = namePart(p.first), last = namePart(p.last), maiden = namePart(p.maiden);
      var suffix = namePart(p.suffix), surn = maiden || last;
      if (first || surn || suffix || (p.nameExtra && p.nameExtra.length)) {
        emit(out, 1, 'NAME', (first + ' /' + surn + '/' + (suffix ? ' ' + suffix : '')).trim());
        if (first) emit(out, 2, 'GIVN', first);
        if (surn) emit(out, 2, 'SURN', surn);
        if (maiden && last) emit(out, 2, '_MARNM', last);
        else if (maiden) out.push('2 TYPE birth');
        emitRaw(out, p.nameExtra);
      }
      if (p.sex === 'm' || p.sex === 'f') out.push('1 SEX ' + p.sex.toUpperCase());
      emitEvent(out, 'BIRT', p.birth, false);
      var d = p.death || {};
      emitEvent(out, 'DEAT', d, !!(p.dead));
      (famc.get(id) || []).forEach(function (fid) {
        out.push('1 FAMC @' + fmap.get(fid) + '@');
        emitRaw(out, p.linkExtra && p.linkExtra['FAMC:' + fid]);
      });
      (fams.get(id) || []).forEach(function (fid) {
        out.push('1 FAMS @' + fmap.get(fid) + '@');
        emitRaw(out, p.linkExtra && p.linkExtra['FAMS:' + fid]);
      });
      if (p.notes) { emit(out, 1, 'NOTE', p.notes); emitRaw(out, p.noteExtra); }
      emitRaw(out, p.extra);
    });

    fids.forEach(function (id) {
      var f = families[id];
      out.push('0 @' + fmap.get(id) + '@ FAM');
      function link(tag, pid) {
        if (!pid || !pmap.has(pid)) return;
        out.push('1 ' + tag + ' @' + pmap.get(pid) + '@');
        emitRaw(out, f.linkExtra && f.linkExtra[pid]);
      }
      link('HUSB', f.husb);
      link('WIFE', f.wife);
      (f.children || []).forEach(function (c) { link('CHIL', c); });
      emitEvent(out, 'MARR', f.marr, !!(f.marr && f.marr.married));
      emitRaw(out, f.extra);
    });

    rest.forEach(function (rec) { emitRaw(out, rec); });
    out.push('0 TRLR');
    return out.join('\r\n') + '\r\n';
  }

  var api = { decode: decode, parse: parse, serialize: serialize };
  if (typeof window !== 'undefined') window.YochasinGedcom = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
