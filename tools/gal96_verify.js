// גל 96: אימות שני ובלתי תלוי של tools/gal96_puzzles.json עם מנוע השחמט של /kelim/chashiva/shachmat/.
// הרצה: node tools/gal96_verify.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(path.join(__dirname, '..', 'assets', 'chashiva-shachmat.js'), 'utf8');
const from = src.indexOf("var START = "), to = src.indexOf('function material(');
assert(from > 0 && to > from);
const E = new Function(src.slice(from, to) + '; return {parse, legal, play, inCheck, sqName};')();
const name = m => E.sqName(m.f) + E.sqName(m.t);
const isMate = s => E.inCheck(s) && E.legal(s).length === 0;
const mates = s => E.legal(s).filter(m => isMate(E.play(s, m)));
const find = (s, t) => { const m = E.legal(s).find(x => name(x) === t); assert(m, 'illegal ' + t); return m; };
const same = (a, b) => assert.deepStrictEqual([...a].sort(), [...b].sort());

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'gal96_puzzles.json'), 'utf8'));
let n = 0;
for (const p of data) {
  const s = E.parse(p.fen);
  assert(s && s.w, p.fen);
  // הצד שלא בתורו אינו בשח
  assert(!E.inCheck(Object.assign({}, s, { w: false })), 'black in check ' + p.fen);
  const L = E.legal(s);
  if (p.n === 1) {
    same(p.moves, L.map(name));
    same([p.key], mates(s).map(name));
  } else {
    assert.strictEqual(mates(s).length, 0, 'mate in 1 ' + p.fen);
    const keys = L.filter(m => {
      const a = E.play(s, m), R = E.legal(a);
      return R.length && R.every(r => mates(E.play(a, r)).length);
    });
    same([p.key], keys.map(name));
    const a = E.play(s, keys[0]);
    same(p.lines.map(l => l.r), E.legal(a).map(name));
    for (const l of p.lines) {
      const b = E.play(a, find(a, l.r));
      same(l.moves, E.legal(b).map(name));
      same(l.mates, mates(b).map(name));
    }
    same(Object.keys(p.refute), L.filter(m => name(m) !== p.key).map(name));
    for (const [mv, r] of Object.entries(p.refute)) {
      const x = E.play(s, find(s, mv));
      if (r === 'mate') assert(isMate(x));
      else if (r === 'stale') assert(!E.inCheck(x) && !E.legal(x).length);
      else assert.strictEqual(mates(E.play(x, find(x, r))).length, 0, mv + ' ' + r);
    }
  }
  n++;
}
console.log('OK ' + n + ' puzzles verified');
