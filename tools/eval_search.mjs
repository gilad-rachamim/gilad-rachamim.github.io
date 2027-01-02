// מדידת איכות החיפוש: Recall@5 ו-MRR לפי קטגוריה, מול הקטלוג האמיתי (אחרי בנייה).
// הרצה: node tools/eval_search.mjs [--json out.json]   מוסיף לקובץ את המיקום של כל שאילתה כדי להשוות לפני/אחרי.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ai = process.argv.indexOf('--set');
const { Q } = await import('./' + (ai > 0 ? process.argv[ai + 1] : 'search_eval_queries.mjs'));
const ei = process.argv.indexOf('--engine');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const catalog = rd('assets/catalog.json');
const stub = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : stub()), apply: () => stub(), set: () => true });
let eng = null;
globalThis.window = globalThis;
globalThis.__hkTest = (e) => { eng = e; };
globalThis.location = { pathname: '/kelim/' };
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.matchMedia = () => ({ matches: false });
globalThis.fetch = async (u) => ({ json: async () => JSON.parse(String(u).includes('catalog') ? catalog : rd(String(u).replace(/^\//, '').split('?')[0])) });
globalThis.document = { documentElement: { lang: 'he' }, getElementById: () => stub(), querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
await import(pathToFileURL(ei > 0 ? path.resolve(process.argv[ei + 1]) : path.join(root, 'assets/search.js')).href);
await eng.load();
const qi = process.argv.indexOf('--q');
if (qi > 0) { // אבחון: node tools/eval_search.mjs --q "שאילתה" [en]
  const lang = process.argv[qi + 2] || 'he';
  eng.search(process.argv[qi + 1], lang).slice(0, 8).forEach((r) => console.log(r[0].toFixed(1), r[1].u, '|', r[1].s));
  console.log('hits', process.argv[qi + 1].split(' ').map((w) => w + ':' + JSON.stringify(eng.forms(eng.norm(w))) + JSON.stringify(eng.hits(eng.norm(w)).slice(0, 5))).join('\n'));
  console.log('השלמות:', eng.completions(process.argv[qi + 1], lang, 7).map((x) => x.phrase + ' → ' + x.it.u).join('\n   '));
  process.exit(0);
}
const by = {}; const rows = [];
for (const [cat, lang, q, want] of Q) {
  const got = eng.search(q, lang).map((x) => x[1].u);
  let rank = 0;
  got.slice(0, 20).some((u, i) => { if (want.some((w) => u.startsWith(w))) { rank = i + 1; return true; } return false; });
  const b = by[cat] || (by[cat] = { n: 0, r5: 0, mrr: 0 });
  b.n++; if (rank && rank <= 5) b.r5++; b.mrr += rank && rank <= 10 ? 1 / rank : 0;
  rows.push({ cat, q, rank, top: got.slice(0, 3) });
}
const tot = { n: 0, r5: 0, mrr: 0 };
for (const k in by) { const b = by[k]; tot.n += b.n; tot.r5 += b.r5; tot.mrr += b.mrr; console.log(k.padEnd(5), 'Recall@5', (100 * b.r5 / b.n).toFixed(0) + '%', ' MRR', (b.mrr / b.n).toFixed(3), ' n=' + b.n); }
console.log('סה"כ', 'Recall@5', (100 * tot.r5 / tot.n).toFixed(1) + '%', ' MRR', (tot.mrr / tot.n).toFixed(3), ' n=' + tot.n);
rows.filter((r) => r.rank === 0 || r.rank > 3).forEach((r) => console.log('  ✗', r.cat, r.q, '→', r.rank || '-', r.top.join(' ')));
const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(rows, null, 1));
