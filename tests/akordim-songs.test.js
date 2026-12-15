// בדיקת דפי השירים עם אקורדים: node tests/akordim-songs.test.js
// לכל שיר פעיל ב-tools/data/akordim-songs.json:
//  1. 90%+ מהתווים בפעמות החזקות (1 ו-3) שייכים לאקורד שמנגנים באותה פעמה (תו מוחזק נספר)
//  2. רצף האקורדים במילים (אחרי איחוד כפילויות צמודות) = רצף האקורדים על ציר הזמן של המנגינה
//  3. ה-pre בדף שנבנה זהה למילים ב-JSON; ולשיר שלא פעיל אין דף ואין קישור
'use strict';
const fs = require('fs'), path = require('path');
const A = require('../assets/shir-akordim.js');
const ROOT = path.join(__dirname, '..');
const songs = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/data/akordim-songs.json'), 'utf8')).songs;
let n = 0, bad = 0;
function ok(cond, name) { n++; if (!cond) { bad++; console.log('FAIL', name); } }
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function pc(note) { const m = /^([A-G])(#|b)?(\d)$/.exec(note); return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12; }
function parseBar(s) { return s.trim().split(/\s+/).map(t => { const [nt, d] = t.split(':'); return { nt, d: d ? parseFloat(d) : 1 }; }); }
function noteAt(notes, beat) { let t = 0; for (const x of notes) { if (beat >= t - 1e-9 && beat < t + x.d - 1e-9) return x.nt; t += x.d; } return null; }
function collapse(a) { return a.filter((c, i) => i === 0 || c !== a[i - 1]); }
const unescape = s => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const results = [];
songs.forEach(s => {
  const dir = path.join(ROOT, 'src/pages/kelim/shir/akordim', s.slug);
  if (s.status !== 'פעיל') {
    ok(!fs.existsSync(dir), s.slug + ': no page for a song that is not active');
    const idx = fs.readFileSync(path.join(ROOT, 'src/pages/kelim/shir/akordim/index.html'), 'utf8');
    ok(idx.indexOf('/akordim/' + s.slug + '/') < 0, s.slug + ': no link to a song that is not active');
    return;
  }
  ok(!!(s.lyrics_source && s.rights_source && s.melody_source && s.lyricist && s.composer), s.slug + ': sources filled');
  const beats = s.melody.bars.map(b => {
    const ch = b.c.split(' '), nt = parseBar(b.n);
    const sum = nt.reduce((a, x) => a + x.d, 0);
    ok(Math.abs(sum - 4) < 1e-9 && ch.length === 4, s.slug + ': bar of 4 beats (' + b.n + ')');
    return ch.map((c, i) => ({ c, nt: noteAt(nt, i), strong: s.melody.strong_beats.indexOf(i + 1) >= 0 }));
  }).flat();
  let sOk = 0, sAll = 0, aOk = 0;
  beats.forEach(b => {
    const fit = A.notes(b.c).map(x => x % 12).indexOf(pc(b.nt)) >= 0;
    if (fit) aOk++;
    if (b.strong) { sAll++; if (fit) sOk++; }
  });
  ok(sOk / sAll >= 0.9, s.slug + ': strong beats fit ' + sOk + '/' + sAll);
  // רצף האקורדים בדף = ציר הזמן
  const model = A.parseSong(s.lyrics);
  ok(JSON.stringify(collapse(model.chords)) === JSON.stringify(collapse(beats.map(b => b.c))),
    s.slug + ': lyric chords follow the melody timeline\n  lyrics ' + collapse(model.chords).join(' ') + '\n  melody ' + collapse(beats.map(b => b.c)).join(' '));
  // הדף שנבנה
  const page = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const pre = (/<pre class="ak-src"[^>]*>([\s\S]*?)<\/pre>/.exec(page) || [])[1] || '';
  ok(unescape(pre).replace(/\r\n/g, '\n') === s.lyrics, s.slug + ': page pre equals JSON lyrics');
  results.push(s.slug + ' ' + sOk + '/' + sAll + ' strong (' + aOk + '/' + beats.length + ' all beats)');
});
// התקווה: אותן מילים ואקורדים כמו בשיר הדוגמה בכלי
const ha = songs.find(s => s.slug === 'hatikva');
const idx = fs.readFileSync(path.join(ROOT, 'src/pages/kelim/shir/akordim/index.html'), 'utf8');
const exPre = (/<pre class="ak-src"[^>]*>([\s\S]*?)<\/pre>/.exec(idx) || [])[1] || '';
ok(exPre.replace(/\r\n/g, '\n') === ha.lyrics, 'hatikva lyrics equal the example in the tool page');
console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + '/' + n + ' | ' + results.join(' | '));
process.exit(bad ? 1 : 0);
