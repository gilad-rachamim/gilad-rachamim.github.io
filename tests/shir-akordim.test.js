// בדיקות מנוע האקורדים: node tests/shir-akordim.test.js
'use strict';
const A = require('../assets/shir-akordim.js');
let n = 0, bad = 0;
function eq(got, want, name) {
  n++; const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) { bad++; console.log('FAIL', name, '\n  got ', g, '\n  want', w); }
}
// פענוח
eq(A.parse('F#m7/C#'), { root: 6, q: 'm7', bass: 1, flat: false }, 'parse F#m7/C#');
eq(A.isChord('Bbmaj7'), true, 'Bbmaj7 is chord');
eq(A.isChord('Csus'), true, 'Csus is chord');
eq(A.isChord('Hello'), false, 'Hello not chord');
eq(A.isChord('פזמון'), false, 'Hebrew not chord');
eq(A.isChord('Am7b5') || A.isChord('Bm7b5'), true, 'm7b5');
// טרנספוזיציה
eq(A.transpose('C', 2), 'D', 'C+2');
eq(A.transpose('G/B', 2), 'A/C#', 'G/B+2 slash');
eq(A.transposeList(['F', 'C', 'Dm', 'G#'], 0), ['F', 'C', 'Dm', 'G#'], 'shift 0 keeps');
eq(A.transposeList(['C', 'F', 'G', 'A#'], 5), ['F', 'Bb', 'C', 'Eb'], 'to F: flats');
eq(A.transposeList(['Am', 'Dm', 'E7', 'A#'], 5), ['Dm', 'Gm', 'A7', 'Eb'], 'to Dm: flats');
eq(A.transposeList(['C', 'Am', 'F', 'G'], 1), ['Db', 'Bbm', 'Gb', 'Ab'], 'to Db: flats');
eq(A.transposeList(['C', 'Am', 'F', 'G'], 2), ['D', 'Bm', 'G', 'A'], 'to D: naturals');
eq(A.transposeList(['Am', 'E'], 1), ['Bbm', 'F'], 'to Bbm: flats');
eq(A.transposeList(['Am', 'F', 'C', 'G'], 12), ['Am', 'F', 'C', 'G'], '+12 = original');
eq(A.transposeList(['Am', 'F', 'C', 'G'], -12), ['Am', 'F', 'C', 'G'], '-12 = original');
eq(A.transpose('Ebm7', -1), 'Dm7', 'Ebm7-1');
eq(A.transposeList(['D', 'G', 'A'], -11), A.transposeList(['D', 'G', 'A'], 1), '-11 == +1');
// גרסה קלה
eq(A.simplify('Cmaj7'), 'C', 'maj7->triad');
eq(A.simplify('Dsus4'), 'D', 'sus4->triad');
eq(A.simplify('Gadd9'), 'G', 'add9->triad');
eq(A.simplify('Bm7b5'), 'Bdim', 'm7b5->dim');
eq(A.simplify('Am7/G'), 'Am', 'slash removed');
eq(A.simplify('F#m9'), 'F#m', 'm9->m');
// קאפו
let t = A.capoTable(['Bm', 'F#m']);
eq([t.best.capo, t.best.chords], [2, ['Am', 'Em']], 'Bm F#m -> capo 2: Am Em');
eq(t.table[7].chords, ['Em', 'Bm'], 'capo 7 gives Em Bm');
eq(t.table[7].cost > t.best.cost, true, 'capo 7 loses to capo 2');
eq(A.capoTable(['C', 'G', 'Am', 'Em']).best.capo, 0, 'open song stays capo 0 (tie -> lowest)');
// כלל גילעד: קאפו רק כשהוא מוריד 2+ אקורדי בארה (או 2+ בשיר והקאפו משאיר עד אחד)
t = A.capoTable(['C', 'G', 'Am', 'F']);
eq([t.best.capo, t.best.chords, t.table[0].barre], [0, ['C', 'G', 'Am', 'F'], 1], 'C G Am F -> stays capo 0 (one barre only)');
eq(A.capoTable(['G', 'D', 'Em', 'Bm']).best.capo, 0, 'single Bm -> capo 0');
eq(A.capoTable(['F#m', 'D', 'A', 'E']).best.capo, 0, 'single F#m -> capo 0');
eq(A.capoTable(['C', 'G', 'Am', 'F', 'F', 'F']).best.capo, 0, 'F repeated counts once');
t = A.capoTable(['F', 'Bb', 'C']);
eq([t.best.capo, t.best.chords, t.best.barre], [3, ['D', 'G', 'A'], 0], 'F Bb C -> capo 3 removes 2 barres');
t = A.capoTable(['D', 'A', 'Bm', 'F#m', 'G']);
eq([t.table[0].barre, t.best.capo, t.best.barre], [2, 2, 1], 'D A Bm F#m G -> capo 2 leaves one (F)');
eq(A.easyShapes(['C', 'G', 'Am', 'F']), ['F'], 'easyShapes: F');
eq(A.easyShapes(['G', 'Bm', 'Bm', 'D']), ['Bm'], 'easyShapes: Bm once');
eq(A.guitar('F', true).frets, [-1, -1, 3, 2, 1, -1], 'F easy = xx321x, one finger per string, no barre');
function noBarre(fr) { const f = fr.filter(x => x > 0); return f.length === new Set(f).size || f.filter(x => x === Math.min(...f)).length === 1; }
eq(noBarre(A.guitar('F', true).frets) && noBarre(A.guitar('Bm', true).frets), true, 'easy F and Bm: lowest fret pressed by one finger only');
eq(A.guitar('F', false).barre > 0, true, 'F normal shape is a barre');
let me = A.parseSong('[C]אחת [G]שתיים [Am]שלוש [F]ארבע');
let ve = A.viewMap(me, { easy: true });
eq([ve.capo, A.toInline(me, ve.fn), ve.easy], [0, '[C]אחת [G]שתיים [Am]שלוש [F]ארבע', ['F']], 'viewMap easy C G Am F -> capo 0, F easy');
ve = A.viewMap(A.parseSong('[G]א [D]ב [Em]ג [Bm]ד'), { easy: true });
eq([ve.capo, ve.easy], [0, ['Bm']], 'viewMap easy single Bm -> capo 0, Bm easy');
eq(A.viewMap(me, {}).easy, [], 'not easy -> no easy shapes');
t = A.capoTable(['Bb', 'F', 'Gm', 'Eb']);
eq([t.best.capo, t.best.chords], [3, ['G', 'D', 'Em', 'C']], 'Bb F Gm Eb -> capo 3: G D Em C');
t = A.capoTable(['Fmaj7', 'C7', 'Bbsus4']);
eq(t.best.chords.indexOf('C') >= 0 || t.best.cost === 0, true, 'extensions simplified before capo');
// מצב תצוגה
let m = A.parseSong('[Bm]אחת [F#m]שתיים');
let v = A.viewMap(m, { easy: true });
eq([v.capo, A.toInline(m, v.fn)], [2, '[Am]אחת [Em]שתיים'], 'viewMap easy -> capo 2');
v = A.viewMap(m, { shift: 2 });
eq(A.toInline(m, v.fn), '[C#m]אחת [G#m]שתיים', 'viewMap shift 2');
// פענוח שיר
eq(A.classify('Am   G   C'), 'ch', 'chord line');
eq(A.classify('  Am  |  G  x2'), 'ch', 'chord line with deco');
eq(A.classify('בית קטן בערבה'), 'lyr', 'lyric starting with בית');
eq(A.classify('פזמון:'), 'sec', 'section');
eq(A.classify('[פזמון]'), 'sec', 'bracket section');
eq(A.classify('בית 2'), 'sec', 'section with number');
eq(A.classify('[Am]שלום [G]עולם'), 'inl', 'inline');
eq(A.classify('A song of hope'), 'lyr', 'English lyric with A');
m = A.parseSong('Am      G\nשלום עליכם\n\n[פזמון]\nC F');
eq(m.lines.map(l => l.t), ['lyr', 'blank', 'sec', 'ch'], 'parse structure');
eq(m.lines[0].parts, [{ ch: 'Am', tx: 'שלום עלי' }, { ch: 'G', tx: 'כם' }], 'chord over lyric by column');
eq(m.chords, ['Am', 'G', 'C', 'F'], 'chords order');
m = A.parseSong('Am      G\nשלום עליכם', { mirror: true });
eq(m.lines[0].parts.map(p => p.ch), ['G', 'Am'], 'mirror flips columns');
m = A.parseSong('G\nאב');
eq(m.lines[0].parts, [{ ch: 'G', tx: 'אב' }], 'chord at col 0');
m = A.parseSong('Am            G\nקצר');
eq(m.lines[0].parts, [{ ch: 'Am', tx: 'קצר' }, { ch: 'G', tx: '' }], 'chord past line end');
// תרשימים
eq(A.guitar('C').frets, [-1, 3, 2, 0, 1, 0], 'guitar C open');
eq(A.guitar('F').barre, 1, 'guitar F barre 1');
eq(A.guitar('Bm').frets, [-1, 2, 4, 4, 3, 2], 'guitar Bm A-shape');
eq(A.guitar('Bm', true).frets, [-1, -1, 4, 4, 3, 2], 'guitar Bm easy');
eq(A.ukulele('C').frets, [0, 0, 0, 3], 'uke C');
eq(A.ukulele('Am7').frets, [0, 0, 0, 0], 'uke Am7');
eq(A.noteNames('Gm'), ['G', 'Bb', 'D'], 'Gm notes flat');
// כל תרשים גיטרה מנגן רק תווים של האקורד
let wrong = [];
A.SHARP.forEach(r => ['', 'm', '7', 'm7', 'maj7', 'sus4', 'sus2', 'dim', 'aug', '6', 'add9'].forEach(q => {
  const name = r + q, g = A.guitar(name), pcs = A.notes(name).map(x => x % 12), open = [4, 9, 2, 7, 11, 4];
  g.frets.forEach((f, i) => { if (f >= 0 && pcs.indexOf((open[i] + f) % 12) < 0) wrong.push(name); });
  const e = A.guitar(name, true);
  e.frets.forEach((f, i) => { if (f >= 0 && pcs.indexOf((open[i] + f) % 12) < 0) wrong.push(name + '(easy)'); });
  const u = A.ukulele(name), uo = [7, 0, 4, 9], up = A.notes(r + (u.q || '')).map(x => x % 12);
  u.frets.forEach((f, i) => { if (up.indexOf((uo[i] + f) % 12) < 0) wrong.push(name + '(uke)'); });
}));
eq(A.uniq(wrong), [], 'every diagram plays only chord tones');
// התקווה – שיר הדוגמה: האקורדים תואמים למנגינה (תווים מהפרטיטורה בוויקיפדיה, רה מינור)
const fs = require('fs'), path = require('path');
const page = fs.readFileSync(path.join(__dirname, '../src/pages/kelim/shir/akordim/index.html'), 'utf8');
const src = (/<pre class="ak-src"[^>]*>([\s\S]*?)<\/pre>/.exec(page) || [])[1] || '';
const song = A.parseSong(src);
const seq = 'Dm Gm Dm Gm Dm A Dm Dm Gm Dm Gm Dm A Dm Dm C F Dm C F C F Gm Dm Gm Dm A Dm'.split(' ');
eq(song.chords, seq, 'Hatikva chord sequence');
const bars = [ // [אקורד בכל פעימה], [תו בכל פעימה]
  ['Dm Dm Dm Dm', 'D F A A'], ['Gm Gm Dm Dm', 'Bb Bb A A'], ['Gm Gm Dm Dm', 'G G F F'], ['A A Dm Dm', 'E E D D'],
  ['Dm Dm Dm Dm', 'D F A A'], ['Gm Gm Dm Dm', 'Bb Bb A A'], ['Gm Gm Dm Dm', 'G G F F'], ['A A Dm Dm', 'E E D D'],
  ['Dm Dm Dm Dm', 'D D D D'], ['C C F F', 'C C A A'], ['Dm Dm Dm Dm', 'D D D D'], ['C C F F', 'C C A A'],
  ['C C F F', 'C C F F'], ['Gm Gm Dm Dm', 'G Bb A G'], ['Gm Gm Dm Dm', 'G G F F'], ['A A Dm Dm', 'E E D D']];
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, Bb: 10 };
let ok = 0, all = 0;
bars.forEach(([ch, nt]) => { ch = ch.split(' '); nt = nt.split(' '); ch.forEach((c, i) => { all++; if (A.notes(c).map(x => x % 12).indexOf(PC[nt[i]]) >= 0) ok++; }); });
eq(ok / all >= 0.9, true, 'Hatikva: ' + ok + '/' + all + ' beats fit the chord (>=90%)');
console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + '/' + n + (bad ? '' : ' (Hatikva melody fit ' + ok + '/' + all + ')'));
process.exit(bad ? 1 : 0);
