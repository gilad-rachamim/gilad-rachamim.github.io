// האקורדים שלי – מנוע תצוגת אקורדים לשירים (מיזם הכלים של גילעד רחמים, 5.12.2026)
// ליבה טהורה (בלי DOM): פענוח אקורדים, טרנספוזיציה, גרסה קלה + בחירת קאפו, פענוח שיר, תרשימים.
// ממשק: כל אלמנט [data-akordim] עם <pre class="ak-src"> בתוכו הופך לגיליון אקורדים חי.
// API לדפים אחרים: window.Akordim (ב-node: require). פירוט ב-PART1-DONE.md.
(function (root) {
  'use strict';
  var SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  var NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  // סוגי אקורדים: שם קנוני -> מרווחים בחצאי טונים
  var IV = {
    '': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11],
    'sus2': [0, 2, 7], 'sus4': [0, 5, 7], '7sus4': [0, 5, 7, 10], 'dim': [0, 3, 6], 'dim7': [0, 3, 6, 9],
    'm7b5': [0, 3, 6, 10], 'aug': [0, 4, 8], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], 'add9': [0, 4, 7, 14],
    '9': [0, 4, 7, 10, 14], 'm9': [0, 3, 7, 10, 14], 'maj9': [0, 4, 7, 11, 14], '11': [0, 4, 7, 10, 17],
    '13': [0, 4, 7, 10, 21], '5': [0, 7], 'mmaj7': [0, 3, 7, 11], 'madd9': [0, 3, 7, 14]
  };
  var ALIAS = {
    'M': '', 'maj': '', 'major': '', 'min': 'm', 'mi': 'm', '-': 'm', 'M7': 'maj7', 'Maj7': 'maj7', 'ma7': 'maj7',
    'Δ': 'maj7', 'Δ7': 'maj7', 'min7': 'm7', 'mi7': 'm7', '-7': 'm7', '°': 'dim', 'o': 'dim', '°7': 'dim7', 'o7': 'dim7',
    'ø': 'm7b5', 'ø7': 'm7b5', 'm7-5': 'm7b5', 'm7(b5)': 'm7b5', '+': 'aug', '#5': 'aug', 'sus': 'sus4', '7sus': '7sus4',
    'add2': 'add9', '2': 'sus2', 'minmaj7': 'mmaj7', 'm(maj7)': 'mmaj7', 'mM7': 'mmaj7', 'm(add9)': 'madd9', '(add9)': 'add9',
    'min6': 'm6', 'M9': 'maj9', 'maj13': '13', '7b9': '7', '7#9': '7', '7#5': 'aug', 'sus9': 'sus2'
  };
  var SIMPLE = { // גרסה קלה: כל סוג -> משולש
    '': '', '7': '', 'maj7': '', '6': '', 'add9': '', '9': '', 'maj9': '', '11': '', '13': '', 'sus2': '', 'sus4': '',
    '7sus4': '', '5': '', 'aug': '', 'm': 'm', 'm7': 'm', 'm6': 'm', 'm9': 'm', 'mmaj7': 'm', 'madd9': 'm',
    'dim': 'dim', 'dim7': 'dim', 'm7b5': 'dim'
  };
  var QNAME = { '': 'mayor', 'm': 'menor', '7': 'séptima (7)', 'm7': 'menor 7', 'maj7': 'mayor 7', 'sus2': 'sus2', 'sus4': 'sus4',
    '7sus4': '7sus4', 'dim': 'disminuido (dim)', 'dim7': 'disminuido 7', 'm7b5': 'semidisminuido', 'aug': 'aumentado (aug)', '6': '6', 'm6': 'menor 6',
    'add9': 'add9', '9': '9', 'm9': 'menor 9', 'maj9': 'mayor 9', '11': '11', '13': '13', '5': 'quinta (5)', 'mmaj7': 'menor-mayor 7', 'madd9': 'menor add9' };

  function mod12(n) { return ((n % 12) + 12) % 12; }
  function qualOf(raw) {
    var q = raw.replace(/\s+/g, '');
    if (Object.prototype.hasOwnProperty.call(IV, q)) return q;
    if (Object.prototype.hasOwnProperty.call(ALIAS, q)) return ALIAS[q];
    var m = /^\((.*)\)$/.exec(q); if (m) return qualOf(m[1]);
    return null;
  }
  // "F#m7/C#" -> {root:6, q:'m7', bass:1, flat:false}; לא אקורד -> null
  function parse(name) {
    if (typeof name !== 'string') return null;
    var s = name.trim().replace(/♯/g, '#').replace(/♭/g, 'b');
    var p = /^\((.*)\)$/.exec(s); if (p) s = p[1];
    var m = /^([A-G])([#b]?)([^\/]*)(?:\/([A-G])([#b]?))?$/.exec(s);
    if (!m) return null;
    var q = qualOf(m[3]); if (q === null) return null;
    var c = { root: mod12(NAT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)), q: q, bass: null, flat: m[2] === 'b' };
    if (m[4]) c.bass = mod12(NAT[m[4]] + (m[5] === '#' ? 1 : m[5] === 'b' ? -1 : 0));
    return c;
  }
  function isChord(s) { return parse(s) !== null; }
  function noteName(pc, flat) { return (flat ? FLAT : SHARP)[mod12(pc)]; }
  function format(c, flat) { return noteName(c.root, flat) + c.q + (c.bass !== null && c.bass !== undefined ? '/' + noteName(c.bass, flat) : ''); }
  // סולם במול? מז'ור: F Bb Eb Ab Db; מינור: Dm Gm Cm Fm Bbm Ebm
  function flatKey(pc, minor) { return (minor ? [2, 7, 0, 5, 10, 3] : [5, 10, 3, 8, 1]).indexOf(mod12(pc)) >= 0; }
  function isMinorQ(q) { return /^m(?!aj)/.test(q) || q === 'dim' || q === 'm7b5'; }
  function keyName(pc, minor) { var f = flatKey(pc, minor) || (!minor && [1, 3, 8, 10].indexOf(mod12(pc)) >= 0) || (minor && mod12(pc) === 3); return noteName(pc, f) + (minor ? 'm' : ''); }
  // הסולם של השיר: לפי האקורד הראשון (בדרך כלל הטוניקה)
  function keyOf(names) {
    for (var i = 0; i < names.length; i++) { var c = parse(names[i]); if (c) return { root: c.root, minor: isMinorQ(c.q) }; }
    return null;
  }
  function transpose(name, n, flat) {
    var c = parse(name); if (!c) return name;
    c.root = mod12(c.root + n); if (c.bass !== null) c.bass = mod12(c.bass + n);
    if (flat === undefined) flat = n === 0 ? c.flat : flatKey(c.root, isMinorQ(c.q));
    return format(c, flat);
  }
  // רשימת אקורדים בטרנספוזיציה אחת, כתיב אחיד לפי הסולם החדש
  function transposeList(names, n) {
    var k = keyOf(names), flat = false;
    if (k) flat = n === 0 ? names.some(function (x) { var c = parse(x); return c && c.flat; }) && !names.some(function (x) { return /#/.test(x); }) : flatKey(k.root + n, k.minor);
    return names.map(function (x) { return isChord(x) ? transpose(x, n, flat) : x; });
  }
  function simplify(name) {
    var c = parse(name); if (!c) return name;
    c.q = SIMPLE[c.q] !== undefined ? SIMPLE[c.q] : c.q; c.bass = null;
    return format(c, c.flat);
  }
  // קושי בגיטרה (אחרי פישוט): אקורדים פתוחים 0, F ו-Bm 2, בארה 3
  var OPEN_EASY = { 'C': 0, 'G': 0, 'D': 0, 'A': 0, 'E': 0, 'Am': 0, 'Em': 0, 'Dm': 0 };
  function cost(name) {
    var c = parse(name); if (!c) return 0;
    var s = format(c, false);
    if (OPEN_EASY[s] !== undefined) return 0;
    if (s === 'F' || s === 'Bm' || s === 'B7' || s === 'A7' || s === 'E7' || s === 'D7' || s === 'G7' || s === 'C7') return s === 'F' || s === 'Bm' ? 2 : 1;
    return 3;
  }
  // קאפו 0..max: מה מנגנים בכל שריג, וכמה זה קשה. החזרה: {best, table:[{capo, chords, cost, barre}]}
  // barre = כמה אקורדים שונים דורשים בארה (F ו-Bm נספרים). ממליצים על קאפו רק כשהוא מוריד לפחות 2 אקורדי בארה,
  // או כשבשיר 2+ אקורדי בארה והקאפו משאיר לכל היותר אחד. אחרת קאפו 0, ו-F/Bm בודד מוצג בתנוחה קלה.
  function capoTable(names, max, simple) {
    if (max === undefined) max = 7;
    var src = names.filter(isChord).map(function (x) { return simple === false ? x : simplify(x); });
    var table = [];
    for (var cp = 0; cp <= max; cp++) {
      var sh = transposeList(src, -cp), sc = 0;
      sh.forEach(function (x) { sc += cost(x); });
      var barre = uniq(sh).filter(function (x) { return cost(x) >= 2; }).length;
      table.push({ capo: cp, chords: sh, cost: sc, barre: barre });
    }
    var b0 = table[0].barre, best = table[0];
    table.forEach(function (r) {
      if (!r.capo) return;
      var ok = (b0 - r.barre >= 2) || (b0 >= 2 && r.barre <= 1);
      if (ok && (best === table[0] || r.cost < best.cost)) best = r;
    });
    return { best: best, table: table };
  }
  // אקורדים שמוצגים בגרסה קלה בתנוחה בלי בארה (F, Bm...)
  function easyShapes(names) {
    return uniq(names.filter(isChord)).filter(function (x) { var c = parse(x); return cost(x) >= 2 && c && G_EASY[format({ root: c.root, q: c.q, bass: null }, false)]; });
  }
  function uniq(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }

  // ---------- פענוח שיר ----------
  var SEC_RE = /^[\s\[\(]*(פזמון|בית|מעבר|פתיחה|סיום|גשר|אינטרו|סולו|קודה|הקדמה|פרי ?פזמון|intro|verse|chorus|pre-?chorus|bridge|outro|solo|coda|interlude|introducci[oó]n|estrofa|verso|coro|estribillo|pre-?coro|puente|final|interludio)(\s*(\d+|[א-ח]['׳]?|ראשון|שני|שלישי|רביעי|חמישי|אחרון|מוזיקלי|חוזר|x\d+|\d+x|\(x?\d+\)|-|–))*\s*[\]\)]?\s*:?\s*$/i;
  var DECO_RE = /^(\||\|\||\/|-|–|x\d+|\d+x|\(x?\d+\)|\(\d+x\)|\.\.\.|\(|\)|:|%|\*\d*)$/i;
  function classify(line) {
    var t = line.trim();
    if (!t) return 'blank';
    if (t.length <= 30 && SEC_RE.test(t) && !/\[[A-G]/.test(t)) return 'sec';
    var toks = t.split(/\s+/), n = 0;
    for (var i = 0; i < toks.length; i++) {
      if (isChord(toks[i])) n++;
      else if (!DECO_RE.test(toks[i])) return /\[[^\]]+\]/.test(t) && inlineHasChord(t) ? 'inl' : 'lyr';
    }
    return n ? 'ch' : 'lyr';
  }
  function inlineHasChord(t) { var re = /\[([^\]]+)\]/g, m; while ((m = re.exec(t))) if (isChord(m[1])) return true; return false; }
  function chordTokens(line, mirror) {
    var re = /\S+/g, m, out = [], L = line.replace(/\s+$/, '').length;
    while ((m = re.exec(line))) {
      var tok = m[0].replace(/^\(|\)$/g, '');
      if (isChord(tok)) out.push({ col: mirror ? L - (m.index + m[0].length) : m.index, ch: tok });
    }
    if (mirror) out.sort(function (a, b) { return a.col - b.col; });
    return out;
  }
  function partsFrom(lyric, toks) {
    var parts = [], L = lyric.length;
    var pos = toks.map(function (t) { return { p: Math.min(t.col, L), ch: t.ch }; });
    if (!pos.length) return [{ ch: null, tx: lyric }];
    if (pos[0].p > 0) parts.push({ ch: null, tx: lyric.slice(0, pos[0].p) });
    pos.forEach(function (x, i) { parts.push({ ch: x.ch, tx: lyric.slice(x.p, i + 1 < pos.length ? pos[i + 1].p : L) }); });
    return parts;
  }
  function parseInline(t) {
    var parts = [], re = /\[([^\]]+)\]/g, m, last = 0, cur = { ch: null, tx: '' };
    while ((m = re.exec(t))) {
      if (!isChord(m[1])) continue;
      cur.tx += t.slice(last, m.index);
      if (cur.ch !== null || cur.tx) parts.push(cur);
      cur = { ch: m[1], tx: '' }; last = re.lastIndex;
    }
    cur.tx += t.slice(last); parts.push(cur);
    return parts;
  }
  // טקסט -> {lines:[{t:'lyr',parts}|{t:'ch',chords}|{t:'sec',text}|{t:'blank'}], chords:[מופעים לפי הסדר]}
  function parseSong(text, opt) {
    opt = opt || {};
    var raw = String(text || '').replace(/\r/g, '').replace(/\t/g, '    ').replace(/[‎‏‪-‮]/g, '').split('\n');
    var lines = [], all = [];
    for (var i = 0; i < raw.length; i++) {
      var ln = raw[i], k = classify(ln);
      if (k === 'blank') { if (lines.length && lines[lines.length - 1].t !== 'blank') lines.push({ t: 'blank' }); continue; }
      if (k === 'sec') { lines.push({ t: 'sec', text: ln.trim().replace(/^[\[\(]|[\]\):]+$/g, '').trim() }); continue; }
      if (k === 'ch') {
        var toks = chordTokens(ln, opt.mirror), nx = raw[i + 1];
        if (nx !== undefined && classify(nx) === 'lyr') {
          var lead = nx.length - nx.replace(/^\s+/, '').length;
          var tk = toks.map(function (x) { return { col: Math.max(0, x.col - lead), ch: x.ch }; });
          lines.push({ t: 'lyr', parts: partsFrom(nx.trim(), tk) }); i++;
        } else lines.push({ t: 'ch', chords: toks.map(function (x) { return x.ch; }) });
        continue;
      }
      if (k === 'inl') { lines.push({ t: 'lyr', parts: parseInline(ln.trim()) }); continue; }
      lines.push({ t: 'lyr', parts: [{ ch: null, tx: ln.trim() }] });
    }
    while (lines.length && lines[lines.length - 1].t === 'blank') lines.pop();
    lines.forEach(function (l) {
      if (l.t === 'ch') l.chords.forEach(function (c) { all.push(c); });
      if (l.t === 'lyr') l.parts.forEach(function (p) { if (p.ch) all.push(p.ch); });
    });
    return { lines: lines, chords: all };
  }
  // מצב תצוגה {shift, capo, easy} -> פונקציה שממירה שם אקורד מקורי לשם שמוצג
  function viewMap(model, st) {
    st = st || {};
    var src = model.chords, shift = st.shift || 0;
    var base = st.easy ? src.map(simplify) : src.slice();
    var capo = st.capo || 0;
    if (st.easy && st.autoCapo !== false) capo = capoTable(transposeList(base, shift), st.maxCapo).best.capo;
    var shown = transposeList(base, shift - capo), map = {};
    src.forEach(function (x, i) { map[x] = shown[i]; });
    return { capo: capo, map: map, fn: function (x) { return map[x] !== undefined ? map[x] : x; }, key: keyOf(shown), easy: st.easy ? easyShapes(shown) : [] };
  }
  function toInline(model, fn) {
    fn = fn || function (x) { return x; };
    return model.lines.map(function (l) {
      if (l.t === 'blank') return '';
      if (l.t === 'sec') return l.text + ':';
      if (l.t === 'ch') return l.chords.map(fn).join(' ');
      return l.parts.map(function (p) { return (p.ch ? '[' + fn(p.ch) + ']' : '') + p.tx; }).join('');
    }).join('\n');
  }

  // ---------- תרשימים ----------
  // גיטרה: מיתרים 6..1 (E A D G B e), -1 = לא מנגנים
  var G_OPEN = {
    'C': [-1, 3, 2, 0, 1, 0], 'C7': [-1, 3, 2, 3, 1, 0], 'Cmaj7': [-1, 3, 2, 0, 0, 0], 'Cadd9': [-1, 3, 2, 0, 3, 0], 'Csus4': [-1, 3, 3, 0, 1, 1], 'C6': [-1, 3, 2, 2, 1, 0],
    'D': [-1, -1, 0, 2, 3, 2], 'Dm': [-1, -1, 0, 2, 3, 1], 'D7': [-1, -1, 0, 2, 1, 2], 'Dm7': [-1, -1, 0, 2, 1, 1], 'Dmaj7': [-1, -1, 0, 2, 2, 2],
    'Dsus4': [-1, -1, 0, 2, 3, 3], 'Dsus2': [-1, -1, 0, 2, 3, 0], 'D6': [-1, -1, 0, 2, 0, 2], 'Dadd9': [-1, -1, 0, 2, 3, 0],
    'G': [3, 2, 0, 0, 0, 3], 'G7': [3, 2, 0, 0, 0, 1], 'Gmaj7': [3, 2, 0, 0, 0, 2], 'G6': [3, 2, 0, 0, 0, 0], 'Gsus4': [3, 3, 0, 0, 1, 3],
    'A': [-1, 0, 2, 2, 2, 0], 'E': [0, 2, 2, 1, 0, 0], 'Am': [-1, 0, 2, 2, 1, 0], 'Em': [0, 2, 2, 0, 0, 0],
    'B7': [-1, 2, 1, 2, 0, 2], 'Fmaj7': [-1, -1, 3, 2, 1, 0], 'Asus2': [-1, 0, 2, 2, 0, 0], 'Asus4': [-1, 0, 2, 2, 3, 0], 'Esus4': [0, 2, 2, 2, 0, 0]
  };
  // גרסה קלה לאקורד, בלי בארה מלאה
  var G_EASY = {
    'F': [-1, -1, 3, 2, 1, -1], 'Bm': [-1, -1, 4, 4, 3, 2], 'B': [-1, -1, 4, 4, 4, 2], 'F#m': [-1, -1, 4, 2, 2, 2], 'Gm': [-1, -1, 0, 3, 3, 3],
    'Cm': [-1, -1, 5, 5, 4, 3], 'A#': [-1, -1, 3, 3, 3, 1], 'C#m': [-1, -1, 2, 1, 2, 0], 'D#': [-1, -1, 1, 3, 4, 3], 'G#': [-1, -1, 1, 1, 1, 4],
    'F#': [-1, -1, 4, 3, 2, 2], 'G#m': [-1, -1, 1, 1, 0, 4], 'Fm': [-1, -1, 3, 1, 1, 1], 'D#m': [-1, -1, 1, 3, 4, 2], 'A#m': [-1, -1, 3, 3, 2, 1],
    'C#': [-1, -1, 3, 1, 2, 1]
  };
  var E_SH = { '': [0, 2, 2, 1, 0, 0], 'm': [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], 'm7': [0, 2, 0, 0, 0, 0], 'maj7': [0, 2, 1, 1, 0, 0],
    'sus4': [0, 2, 2, 2, 0, 0], '7sus4': [0, 2, 0, 2, 0, 0], 'aug': [0, 3, 2, 1, 1, 0], '6': [0, 2, 2, 1, 2, 0], 'm6': [0, 2, 2, 0, 2, 0], '5': [0, 2, 2, -1, -1, -1] };
  var A_SH = { '': [-1, 0, 2, 2, 2, 0], 'm': [-1, 0, 2, 2, 1, 0], '7': [-1, 0, 2, 0, 2, 0], 'm7': [-1, 0, 2, 0, 1, 0], 'maj7': [-1, 0, 2, 1, 2, 0],
    'sus4': [-1, 0, 2, 2, 3, 0], 'sus2': [-1, 0, 2, 2, 0, 0], '7sus4': [-1, 0, 2, 0, 3, 0], 'dim': [-1, 0, 1, 2, 1, -1], 'dim7': [-1, 0, 1, 2, 1, 2],
    'm7b5': [-1, 0, 1, 0, 1, -1], 'aug': [-1, 0, 3, 2, 2, 1], '6': [-1, 0, 2, 2, 2, 2], 'm6': [-1, 0, 2, 2, 1, 2], 'add9': [-1, 0, 2, 4, 2, 0],
    '9': [-1, 0, 2, 4, 2, 3], 'm9': [-1, 0, 2, 4, 1, 3], '5': [-1, 0, 2, 2, -1, -1], 'mmaj7': [-1, 0, 2, 1, 1, 0], 'maj9': [-1, 0, 2, 1, 0, 0], 'madd9': [-1, 0, 2, 4, 1, 0] };
  function guitar(name, easy) {
    var c = parse(name); if (!c) return null;
    var key = format({ root: c.root, q: c.q, bass: null }, false);
    if (easy && G_EASY[key]) return { frets: G_EASY[key].slice(), barre: 0, easy: true };
    if (G_OPEN[key]) return { frets: G_OPEN[key].slice(), barre: 0 };
    var q = c.q, cands = [];
    if (!E_SH[q] && !A_SH[q]) q = SIMPLE[q] || '';
    if (E_SH[q]) cands.push({ f: mod12(c.root - 4), sh: E_SH[q] });
    if (A_SH[q]) cands.push({ f: mod12(c.root - 9), sh: A_SH[q] });
    cands.sort(function (a, b) { return a.f - b.f; });
    var b = cands[0];
    return { frets: b.sh.map(function (x) { return x < 0 ? -1 : x + b.f; }), barre: b.f };
  }
  // יוקללה: G C E A
  var U = {
    '': ['0003', '1114', '2220', '0331', '1402', '2010', '3121', '0232', '5343', '2100', '3211', '4322'],
    'm': ['0333', '1104', '2210', '3321', '0432', '1013', '2120', '0231', '1342', '2000', '3111', '4222'],
    '7': ['0001', '1112', '2223', '3334', '1202', '2313', '3424', '0212', '1323', '0100', '1211', '2322'],
    'm7': ['3333', '1102', '2213', '3324', '0202', '1313', '2424', '0211', '1322', '0000', '1111', '2222'],
    'maj7': ['0002', '1113', '2224', '3335', '1302', '2413', '3524', '0222', '1333', '1100', '3210', '4321'],
    'dim7': ['2323', '0101', '1212', '2323', '0101', '1212', '2323', '0101', '1212', '2323', '0101', '1212']
  };
  function ukulele(name) {
    var c = parse(name); if (!c) return null;
    var q = U[c.q] ? c.q : /dim|m7b5/.test(c.q) ? 'dim7' : (U[SIMPLE[c.q]] ? SIMPLE[c.q] : '');
    return { frets: U[q][c.root].split('').map(Number), barre: 0, q: q };
  }
  function notes(name) {
    var c = parse(name); if (!c) return [];
    return IV[c.q].map(function (iv) { return c.root + iv; });
  }
  function noteNames(name) { var c = parse(name); return c ? notes(name).map(function (n) { return noteName(n, c.flat || flatKey(c.root, isMinorQ(c.q))); }) : []; }

  var A = {
    SHARP: SHARP, FLAT: FLAT, QUALS: Object.keys(IV), QNAME: QNAME,
    parse: parse, isChord: isChord, format: format, transpose: transpose, transposeList: transposeList, simplify: simplify,
    cost: cost, capoTable: capoTable, easyShapes: easyShapes, keyOf: keyOf, keyName: keyName, parseSong: parseSong, viewMap: viewMap, toInline: toInline,
    classify: classify, guitar: guitar, ukulele: ukulele, notes: notes, noteNames: noteNames, uniq: uniq, G_EASY: G_EASY
  };
  if (typeof module === 'object' && module.exports) { module.exports = A; return; }
  root.Akordim = A;
  if (typeof document === 'undefined') return;

  // ================= ממשק =================
  var LS = { get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var sent = {};
  function track(how) {
    if (sent[how]) return; sent[how] = 1;
    try { if (window.toolUsed) window.toolUsed(undefined, { how: how }); } catch (e) {}
    try { if (window.kelimEv) window.kelimEv('akordim_' + how); } catch (e) {}
  }
  A.track = track;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function h(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html !== undefined) e.innerHTML = html; return e; }

  // --- SVG ---
  function svgFrets(name, frets, strings, barre, label) {
    var n = strings, W = 22 + (n - 1) * 18 + 22, top = 30, rows = 5, fh = 20, H = top + rows * fh + 14;
    var pos = frets.filter(function (f) { return f > 0; }), mx = pos.length ? Math.max.apply(null, pos) : 0, mn = pos.length ? Math.min.apply(null, pos) : 0;
    var base = mx <= 5 ? 1 : mn;
    var x0 = 22, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="ak-svg" role="img" aria-label="' + esc(label) + '">';
    s += '<text x="' + (W / 2) + '" y="13" text-anchor="middle" class="ak-svg-t">' + esc(name) + '</text>';
    for (var i = 0; i < n; i++) s += '<line x1="' + (x0 + i * 18) + '" y1="' + top + '" x2="' + (x0 + i * 18) + '" y2="' + (top + rows * fh) + '" class="ak-svg-l"/>';
    for (var r = 0; r <= rows; r++) s += '<line x1="' + x0 + '" y1="' + (top + r * fh) + '" x2="' + (x0 + (n - 1) * 18) + '" y2="' + (top + r * fh) + '" class="ak-svg-l"' + (r === 0 && base === 1 ? ' stroke-width="4"' : '') + '/>';
    if (base > 1) s += '<text x="' + (x0 - 6) + '" y="' + (top + fh * 0.7) + '" text-anchor="end" class="ak-svg-n">' + base + '</text>';
    if (barre && barre >= base) {
      var bi = frets.indexOf(barre), bj = frets.lastIndexOf(barre);
      if (bi >= 0 && bj > bi) s += '<rect x="' + (x0 + bi * 18 - 6) + '" y="' + (top + (barre - base) * fh + 4) + '" width="' + ((bj - bi) * 18 + 12) + '" height="12" rx="6" class="ak-svg-d"/>';
    }
    frets.forEach(function (f, i) {
      var x = x0 + i * 18;
      if (f < 0) s += '<text x="' + x + '" y="' + (top - 5) + '" text-anchor="middle" class="ak-svg-n">×</text>';
      else if (f === 0) s += '<circle cx="' + x + '" cy="' + (top - 9) + '" r="4" class="ak-svg-o"/>';
      else s += '<circle cx="' + x + '" cy="' + (top + (f - base) * fh + fh / 2) + '" r="6.5" class="ak-svg-d"/>';
    });
    return s + '</svg>';
  }
  function svgPiano(name) {
    var ns = notes(name), c = parse(name), on = {};
    ns.forEach(function (n) { on[n] = 1; });
    var wk = [0, 2, 4, 5, 7, 9, 11], bk = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 }, W = 14 * 14 + 2, s = '<svg viewBox="0 0 ' + W + ' 78" class="ak-svg ak-svg-p" role="img" aria-label="' + esc('Diagrama de ' + name + ' en el piano: ' + noteNames(name).join(' ')) + '">';
    for (var o = 0; o < 2; o++) wk.forEach(function (p, i) {
      var x = 1 + (o * 7 + i) * 14, abs = o * 12 + p;
      s += '<rect x="' + x + '" y="14" width="14" height="62" class="' + (on[abs] ? 'ak-pk-on' : 'ak-pk-w') + '"/>';
    });
    for (var o2 = 0; o2 < 2; o2++) Object.keys(bk).forEach(function (p) {
      var abs = o2 * 12 + (+p), x = 1 + (o2 * 7 + bk[p]) * 14 + 9.5;
      s += '<rect x="' + x + '" y="14" width="9" height="38" class="' + (on[abs] ? 'ak-pk-on' : 'ak-pk-b') + '"/>';
    });
    return s + '<text x="' + (W / 2) + '" y="11" text-anchor="middle" class="ak-svg-t">' + esc(name) + '</text></svg>';
  }
  function diagram(name, inst, easy) {
    if (inst === 'piano') return svgPiano(name);
    if (inst === 'uke') { var u = ukulele(name); return u ? svgFrets(name, u.frets, 4, 0, 'Diagrama de ' + name + ' en el ukulele') : ''; }
    var g = guitar(name, easy); return g ? svgFrets(name + (g.easy ? ' (fácil)' : ''), g.frets, 6, g.barre, 'Diagrama de ' + name + ' en la guitarra' + (g.easy ? ', versión fácil sin cejilla completa' : '')) : '';
  }
  A.diagram = diagram;

  // --- צליל ---
  var actx = null;
  function ctx() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; }
  function midiOf(name, inst) {
    var g = inst === 'guitar' || !inst ? guitar(name) : null;
    if (g) { var open = [40, 45, 50, 55, 59, 64], out = []; g.frets.forEach(function (f, i) { if (f >= 0) out.push(open[i] + f); }); return out; }
    var c = parse(name); if (!c) return [];
    return notes(name).map(function (n) { return 48 + n; }).concat([36 + c.root]);
  }
  function strum(name, at, inst, len) {
    var ac = ctx(), t0 = at || ac.currentTime + 0.02, m = midiOf(name, inst);
    m.forEach(function (mm, i) {
      var o = ac.createOscillator(), g = ac.createGain(), t = t0 + i * 0.022, d = len || 1.6;
      o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (mm - 69) / 12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    });
  }
  A.strum = strum;
  var wake = null;
  function wakeOn() { try { if (navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () {}); } catch (e) {} }
  function wakeOff() { try { if (wake) wake.release(); } catch (e) {} wake = null; }

  // --- גיליון ---
  function renderSheet(model, fn) {
    var out = [], idx = 0;
    model.lines.forEach(function (l) {
      if (l.t === 'blank') { out.push('<div class="ak-gap"></div>'); return; }
      if (l.t === 'sec') { out.push('<div class="ak-sec">' + esc(l.text) + '</div>'); return; }
      if (l.t === 'ch') { out.push('<div class="ak-l ak-only">' + l.chords.map(function (c) { return '<button type="button" class="ak-c" data-i="' + (idx++) + '" data-c="' + esc(fn(c)) + '">' + esc(fn(c)) + '</button>'; }).join(' ') + '</div>'); return; }
      // מילה שיש בה אקורד באמצע נשארת שלמה (nowrap)
      var html = '', word = '';
      l.parts.forEach(function (p) {
        var bits = p.tx.split(/(\s+)/), first = true;
        bits.forEach(function (b) {
          if (/^\s+$/.test(b)) { if (word) { html += '<span class="ak-w">' + word + '</span>'; word = ''; } html += ' '; first = false; return; }
          var ch = first && p.ch ? '<b class="ak-c" role="button" tabindex="0" data-i="' + (idx++) + '" data-c="' + esc(fn(p.ch)) + '">' + esc(fn(p.ch)) + '</b>' : '';
          if (ch || b) word += '<span class="ak-s">' + (ch || '<b class="ak-c ak-e" aria-hidden="true"></b>') + '<span class="ak-t">' + (esc(b) || '&nbsp;') + '</span></span>';
          first = false;
        });
      });
      if (word) html += '<span class="ak-w">' + word + '</span>';
      var has = l.parts.some(function (p) { return p.ch; });
      out.push('<div class="ak-l' + (has ? '' : ' ak-nc') + '">' + html + '</div>');
    });
    return out.join('');
  }

  function mount(el) {
    if (el.__ak) return el.__ak;
    var pre = el.querySelector('.ak-src'), editable = el.hasAttribute('data-editable');
    var id = el.getAttribute('data-id') || 'song', title = el.getAttribute('data-title') || '';
    var st = LS.get('ak-st:' + id, {}) || {};
    var S = { text: pre ? pre.textContent : '', title: title, shift: st.shift || 0, capo: st.capo || 0, easy: !!st.easy, inst: LS.get('ak-inst', 'guitar'),
      fs: LS.get('ak-fs', 100), dark: LS.get('ak-dark', false), mirror: !!st.mirror, speed: LS.get('ak-speed:' + id, 4), scrolling: false };
    if (editable) { var mine = LS.get('ak-cur', null); if (mine && mine.text) { S.text = mine.text; S.title = mine.title || ''; } }
    var model, vm;
    el.classList.add('ak-on');
    var bar = h('div', { 'class': 'ak-bar no-print', role: 'toolbar', 'aria-label': 'Herramientas de acordes' },
      '<div class="ak-grp" role="group" aria-label="Transposición"><button type="button" class="ak-b" data-a="dn" aria-label="Medio tono abajo">−½</button><span class="ak-key" aria-live="polite"></span><button type="button" class="ak-b" data-a="up" aria-label="Medio tono arriba">+½</button><button type="button" class="ak-b ak-sm" data-a="reset">Restablecer</button></div>' +
      '<div class="ak-grp"><button type="button" class="ak-b ak-gold" data-a="easy" aria-pressed="false">✨ Versión fácil</button><label class="ak-cap">Cejilla <select data-a="capo" aria-label="Traste de la cejilla">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<option value="' + i + '">' + (i ? i : 'sin') + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="ak-grp"><button type="button" class="ak-b" data-a="scroll" aria-pressed="false">▶ Desplazar</button><label class="ak-spd"><span class="vh">Velocidad de desplazamiento</span><input type="range" min="1" max="10" step="1" data-a="speed" aria-label="Velocidad de desplazamiento"></label></div>' +
      '<div class="ak-grp"><button type="button" class="ak-b ak-sm" data-a="fs-" aria-label="Letra más pequeña">A−</button><button type="button" class="ak-b ak-sm" data-a="fs+" aria-label="Letra más grande">A+</button><button type="button" class="ak-b ak-sm" data-a="dark" aria-pressed="false" aria-label="Modo oscuro">🌙</button><button type="button" class="ak-b ak-sm" data-a="full" aria-label="Pantalla completa">⛶</button><button type="button" class="ak-b ak-sm" data-a="print" aria-label="Imprimir">🖨️</button><button type="button" class="ak-b ak-sm" data-a="play" aria-pressed="false">🔊 Escuchar</button></div>' +
      '<div class="ak-grp ak-inst" role="group" aria-label="Instrumento de los diagramas"><button type="button" data-inst="guitar">Guitarra</button><button type="button" data-inst="uke">Ukulele</button><button type="button" data-inst="piano">Piano</button></div>');
    var info = h('p', { 'class': 'ak-info', 'aria-live': 'polite' });
    var used = h('div', { 'class': 'ak-used no-print', 'aria-label': 'Los acordes de la canción' });
    var diag = h('div', { 'class': 'ak-diag no-print', hidden: '' });
    var sheet = h('div', { 'class': 'ak-sheet', dir: 'rtl' });
    var ttl = h('h2', { 'class': 'ak-title' });
    el.insertBefore(bar, el.firstChild); el.insertBefore(info, bar.nextSibling); el.insertBefore(used, info.nextSibling); el.insertBefore(diag, used.nextSibling);
    var body = h('div', { 'class': 'ak-body' }); sheet.appendChild(ttl); sheet.appendChild(body);
    if (pre) { pre.hidden = true; pre.parentNode.insertBefore(sheet, pre); } else el.appendChild(sheet);
    var ed = null;
    if (editable) {
      ed = h('div', { 'class': 'ak-edit no-print' },
        '<label for="' + id + '-t">Título de la canción</label><input id="' + id + '-t" type="text" maxlength="80" autocomplete="off">' +
        '<label for="' + id + '-x">Pegue aquí una canción con sus acordes (una línea de acordes sobre la letra, o [Am] dentro del renglón)</label>' +
        '<textarea id="' + id + '-x" rows="10" spellcheck="false" dir="auto"></textarea>' +
        '<label class="ak-mir"><input type="checkbox" data-a="mirror"> ¿Los acordes salen al revés? Invierta el sentido de la línea de acordes</label>' +
        '<div class="ak-row"><button type="button" class="btn btn-gold btn-sm" data-a="save">💾 Guardar en Mis canciones</button><button type="button" class="btn btn-line btn-sm" data-a="new">Nueva canción</button><button type="button" class="btn btn-line btn-sm" data-a="copy">📋 Copiar con los acordes mostrados</button></div>' +
        '<div class="ak-mine" aria-live="polite"></div><p class="ak-note">El texto queda solo en su navegador. Nada se envía a un servidor.</p>');
      el.appendChild(ed);
    }
    function save() { LS.set('ak-st:' + id, { shift: S.shift, capo: S.capo, easy: S.easy, mirror: S.mirror }); if (editable) LS.set('ak-cur', { title: S.title, text: S.text }); }
    function draw() {
      model = parseSong(S.text, { mirror: S.mirror });
      vm = viewMap(model, { shift: S.shift, capo: S.capo, easy: S.easy });
      var fn = vm.fn;
      body.innerHTML = renderSheet(model, fn) || '<p class="ak-empty">Pegue una canción abajo y los acordes aparecerán aquí.</p>';
      ttl.textContent = S.title || ''; ttl.hidden = !S.title;
      var k = keyOf(model.chords), kn = '';
      if (k) { var nk = vm.key || k; kn = keyName(nk.root, nk.minor); }
      bar.querySelector('.ak-key').textContent = (S.shift > 0 ? '+' : '') + S.shift + (kn ? ' · ' + kn : '');
      bar.querySelector('[data-a=easy]').setAttribute('aria-pressed', S.easy);
      var sel = bar.querySelector('[data-a=capo]'); sel.value = String(vm.capo); sel.disabled = S.easy;
      bar.querySelector('[data-a=dark]').setAttribute('aria-pressed', S.dark);
      bar.querySelector('[data-a=speed]').value = S.speed;
      [].forEach.call(bar.querySelectorAll('[data-inst]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-inst') === S.inst); });
      var msg = [];
      if (vm.capo) msg.push('<b>Cejilla en el traste ' + vm.capo + '</b>' + (S.easy ? ' – así usted toca con acordes abiertos y suena exactamente en el tono original' : ''));
      else if (S.easy) msg.push('<b>Versión fácil</b> – sin cejilla, solo acordes sencillos');
      if (S.easy && vm.easy.length) msg.push('· ' + vm.easy.map(esc).join(', ') + ' en posición fácil sin cejilla completa (haga clic en el acorde para ver el diagrama)');
      info.innerHTML = msg.join(' '); info.hidden = !msg.length;
      var u = uniq(model.chords.map(fn));
      used.innerHTML = u.length ? '<span class="ak-ul">Los acordes de la canción:</span> ' + u.map(function (c) { var ez = vm.easy.indexOf(c) >= 0; return '<button type="button" class="ak-c' + (ez ? ' ak-ez' : '') + '" data-c="' + esc(c) + '" aria-label="Diagrama de ' + esc(c) + (ez ? ' en posición fácil' : '') + '">' + esc(c) + (ez ? ' <small>fácil</small>' : '') + '</button>'; }).join('') : '';
      sheet.style.fontSize = (S.fs / 100) + 'em';
      sheet.classList.toggle('ak-dark', !!S.dark);
      if (ed) { var ti = ed.querySelector('input[type=text]'), tx = ed.querySelector('textarea'); if (document.activeElement !== tx) tx.value = S.text; if (document.activeElement !== ti) ti.value = S.title; ed.querySelector('[data-a=mirror]').checked = S.mirror; mineList(); }
      if (!diag.hidden && diag.getAttribute('data-c')) showDiag(diag.getAttribute('data-c'), true);
    }
    function showDiag(c, keep) {
      var easyAlt = S.inst === 'guitar' && G_EASY[format(Object.assign(parse(c) || { root: 0, q: '', bass: null }, { bass: null }), false)];
      var onlyEasy = easyAlt && S.easy && vm && vm.easy.indexOf(c) >= 0;
      diag.innerHTML = '<div class="ak-dg">' + (onlyEasy ? '' : diagram(c, S.inst)) + (easyAlt ? diagram(c, 'guitar', true) : '') + '</div><p class="ak-dn">' + esc(c) + ': ' + noteNames(c).join(' · ') + '</p>' +
        '<div class="ak-row"><button type="button" class="btn btn-line btn-sm" data-a="hear" data-c="' + esc(c) + '">🔊 Escuchar</button><button type="button" class="btn btn-line btn-sm" data-a="close">Cerrar</button></div>';
      diag.setAttribute('data-c', c); diag.hidden = false;
      if (!keep) { try { strum(c, 0, S.inst); } catch (e) {} }
    }
    // גלילה אוטומטית
    var rafId = 0, lastT = 0, acc = 0;
    function step(t) {
      if (!S.scrolling) return;
      if (lastT) { acc += (t - lastT) / 1000 * (6 + S.speed * 7); var d = Math.floor(acc); if (d) { acc -= d; var y = window.scrollY; window.scrollBy(0, d); if (window.scrollY === y && y > 0) { stopScroll(); return; } } }
      lastT = t; rafId = requestAnimationFrame(step);
    }
    function startScroll() { S.scrolling = true; lastT = 0; acc = 0; wakeOn(); rafId = requestAnimationFrame(step); setScrollBtn(); track('autoscroll'); }
    function stopScroll() { S.scrolling = false; cancelAnimationFrame(rafId); if (!playing) wakeOff(); setScrollBtn(); }
    function setScrollBtn() { el.classList.toggle('ak-scrolling', !!S.scrolling); var b = bar.querySelector('[data-a=scroll]'); b.setAttribute('aria-pressed', S.scrolling); b.textContent = S.scrolling ? '⏸ Detener' : '▶ Desplazar'; }
    // השמעת השיר: כל אקורד תיבה אחת (4 פריטות)
    var playing = null;
    function playSong() {
      if (playing) { stopPlay(); return; }
      var seq = model.chords.map(vm.fn); if (!seq.length) return;
      var ac = ctx(), beat = 0.62, t0 = ac.currentTime + 0.1, i = 0, nodes = [].slice.call(sheet.querySelectorAll('.ak-c[data-i]'));
      playing = { timer: 0 };
      wakeOn();
      function tick() {
        if (!playing) return;
        if (i >= seq.length) { stopPlay(); return; }
        for (var b = 0; b < 4; b++) strum(seq[i], t0 + b * beat, S.inst, beat * 1.4);
        nodes.forEach(function (n) { n.classList.toggle('ak-now', +n.getAttribute('data-i') === i); });
        i++; t0 += 4 * beat;
        playing.timer = setTimeout(tick, Math.max(0, (t0 - ac.currentTime - 0.3) * 1000));
      }
      tick();
      var pb = bar.querySelector('[data-a=play]'); pb.setAttribute('aria-pressed', 'true'); pb.textContent = '⏹ Detener';
      track('play');
    }
    function stopPlay() {
      if (playing) clearTimeout(playing.timer); playing = null;
      [].forEach.call(sheet.querySelectorAll('.ak-now'), function (n) { n.classList.remove('ak-now'); });
      var pb = bar.querySelector('[data-a=play]'); pb.setAttribute('aria-pressed', 'false'); pb.textContent = '🔊 Escuchar';
      if (!S.scrolling) wakeOff();
    }
    function mineList() {
      var m = LS.get('ak-mine', []), box = ed.querySelector('.ak-mine');
      box.innerHTML = m.length ? '<b>Mis canciones (' + m.length + '):</b><ul>' + m.map(function (s, i) { return '<li><button type="button" class="ak-lnk" data-a="load" data-n="' + i + '">' + esc(s.title || 'Canción sin título') + '</button> <button type="button" class="ak-x" data-a="del" data-n="' + i + '" aria-label="Eliminar ' + esc(s.title || 'la canción') + '">✕</button></li>'; }).join('') + '</ul>' : '';
    }
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-a],[data-inst],.ak-c'); if (!t || !el.contains(t)) return;
      var a = t.getAttribute('data-a');
      if (t.hasAttribute('data-inst')) { S.inst = t.getAttribute('data-inst'); LS.set('ak-inst', S.inst); draw(); return; }
      if (!a && t.classList.contains('ak-c') && t.getAttribute('data-c')) { showDiag(t.getAttribute('data-c')); return; }
      if (a === 'up' || a === 'dn') { S.shift += a === 'up' ? 1 : -1; if (S.shift > 11) S.shift -= 12; if (S.shift < -11) S.shift += 12; track('transpose'); }
      else if (a === 'reset') { S.shift = 0; S.capo = 0; S.easy = false; }
      else if (a === 'easy') { S.easy = !S.easy; if (!S.easy) S.capo = 0; track('easy'); }
      else if (a === 'scroll') { if (S.scrolling) stopScroll(); else startScroll(); return; }
      else if (a === 'fs+' || a === 'fs-') { S.fs = Math.max(70, Math.min(200, S.fs + (a === 'fs+' ? 10 : -10))); LS.set('ak-fs', S.fs); }
      else if (a === 'dark') { S.dark = !S.dark; LS.set('ak-dark', S.dark); }
      else if (a === 'full') { var fe = el; try { if (document.fullscreenElement) document.exitFullscreen(); else if (fe.requestFullscreen) fe.requestFullscreen(); else if (fe.webkitRequestFullscreen) fe.webkitRequestFullscreen(); } catch (x) {} track('fullscreen'); return; }
      else if (a === 'print') { track('print'); window.print(); return; }
      else if (a === 'play') { playSong(); return; }
      else if (a === 'hear') { strum(t.getAttribute('data-c'), 0, S.inst); return; }
      else if (a === 'close') { diag.hidden = true; diag.removeAttribute('data-c'); return; }
      else if (a === 'save') { var m = LS.get('ak-mine', []), ttl2 = S.title || 'Canción sin título', j = -1; m.forEach(function (s, i) { if (s.title === ttl2) j = i; }); var rec = { title: ttl2, text: S.text, t: Date.now() }; if (j >= 0) m[j] = rec; else m.unshift(rec); LS.set('ak-mine', m.slice(0, 200)); track('save'); }
      else if (a === 'new') { S.text = ''; S.title = ''; S.shift = 0; S.capo = 0; S.easy = false; }
      else if (a === 'load') { var s = LS.get('ak-mine', [])[+t.getAttribute('data-n')]; if (s) { S.text = s.text; S.title = s.title; S.shift = 0; S.capo = 0; S.easy = false; } }
      else if (a === 'del') { var mm = LS.get('ak-mine', []); mm.splice(+t.getAttribute('data-n'), 1); LS.set('ak-mine', mm); }
      else if (a === 'copy') { var txt = (S.title ? S.title + '\n' : '') + (vm.capo ? 'Cejilla en el traste ' + vm.capo + '\n' : '') + toInline(model, vm.fn); try { navigator.clipboard.writeText(txt); t.textContent = '✓ Copiado'; } catch (x) {} track('copy'); return; }
      else return;
      save(); draw();
    });
    el.addEventListener('keydown', function (e) { var t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t.classList && t.classList.contains('ak-c') && t.tagName === 'B') { e.preventDefault(); showDiag(t.getAttribute('data-c')); } });
    el.addEventListener('change', function (e) {
      var a = e.target.getAttribute('data-a');
      if (a === 'capo') { S.capo = +e.target.value; S.easy = false; track('capo'); save(); draw(); }
      if (a === 'mirror') { S.mirror = e.target.checked; save(); draw(); }
    });
    el.addEventListener('input', function (e) {
      var a = e.target.getAttribute('data-a');
      if (a === 'speed') { S.speed = +e.target.value; LS.set('ak-speed:' + id, S.speed); return; }
      if (ed && e.target.tagName === 'TEXTAREA') { S.text = e.target.value; save(); draw(); track('paste'); }
      if (ed && e.target.type === 'text') { S.title = e.target.value; save(); ttl.textContent = S.title; ttl.hidden = !S.title; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.code !== 'Space' && e.key !== ' ') return;
      var tg = e.target, tn = tg && tg.tagName;
      if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || tn === 'BUTTON' || (tg && tg.isContentEditable)) return;
      if (!S.scrolling && !el.contains(document.activeElement) && document.querySelectorAll('[data-akordim]').length > 1) return;
      e.preventDefault(); if (S.scrolling) stopScroll(); else startScroll();
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && (S.scrolling || playing)) { wake = null; wakeOn(); } });
    draw();
    var api = { el: el, state: S, draw: draw, setText: function (t, ti) { S.text = t; if (ti !== undefined) S.title = ti; save(); draw(); }, model: function () { return model; }, view: function () { return vm; } };
    el.__ak = api;
    return api;
  }
  A.mount = mount;
  function init() { [].forEach.call(document.querySelectorAll('[data-akordim]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : this);
