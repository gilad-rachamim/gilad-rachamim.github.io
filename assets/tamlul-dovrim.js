// חלוקה לפי דוברים לכלי התמלול (28.11.2026). רץ כולו בדפדפן (Web Worker): ההקלטה לא נשלחת לשום מקום נוסף.
// איך זה עובד: מילות התמלול מקובצות ליחידות קצרות; לכל יחידה מחושבת "טביעת קול" (מודל ERes2Net של 3D-Speaker, Apache-2.0,
// על onnxruntime-web שכבר באתר); הטביעות מחולקות ל-N קבוצות (spectral clustering), וכל מילה מקבלת את מספר הדובר.
// הפונקציות הטהורות מיוצאות כדי שאפשר לבדוק אותן ב-node.

const MODEL_URL = 'https://gilad-rachamim.github.io/hakelim-media-c/assets/vendor/speaker/eres2net-sv-16k.onnx';
const WASM_URL = 'https://gilad-rachamim.github.io/hakelim-media-c/assets/vendor/onnxruntime-web/ort-wasm-simd-threaded.wasm';
// לקראת העברת הפרסום (2.1.2027): קודם אותה כתובת באתר עצמו, ואם אין – github.io. הפניה בין כתובות חוסמת fetch.
function fetchMedia(u, o) {
  var s = u.replace('https://gilad-rachamim.github.io', self.location.origin), f = function () { return fetch(u, o); };
  if (s === u) return f();
  return fetch(s, o).then(function (r) { return r.ok && !/text\/html/i.test(r.headers.get('content-type') || '') ? r : f(); }, f);
}
const MODEL_CACHE = 'tamlul-speaker-v1';
const ORT_DIR = '/assets/vendor/onnxruntime-web/';
const SR = 16000, FRAME = 400, SHIFT = 160, NFFT = 512, BINS = 80;
const UNIT_MAX = 1.6, UNIT_GAP = 0.3, WIN_MIN = 1.0, CORE_MIN = 0.9, CORE_CAP = 600;
// בהקלטה ארוכה (מעל 15 דקות דיבור): יחידות ארוכות יותר וחלון מוגבל, כרבע פחות חישוב. נבדק 28.11: אותו דיוק בשני דוברים
const LONG_SPEECH = 15 * 60, UNIT_LONG = 2.4, WIN_LONG = 1.5;

// ---------- תכונות שמע (fbank כמו Kaldi) ----------
const WINDOW = Float64Array.from({ length: FRAME }, (_, i) => Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FRAME - 1)), 0.85));
const mel = f => 1127 * Math.log(1 + f / 700);
const FILTERS = (() => {
  const lo = mel(20), hi = mel(7600), step = (hi - lo) / (BINS + 1), out = [];
  for (let b = 0; b < BINS; b++) {
    const l = lo + b * step, c = l + step, r = c + step, w = [];
    let first = -1;
    for (let k = 0; k < NFFT / 2; k++) {
      const m = mel(k * SR / NFFT);
      if (m > l && m < r) { if (first < 0) first = k; w.push(m <= c ? (m - l) / step : (r - m) / step); }
    }
    out.push({ first, w });
  }
  return out;
})();
const REV = Uint16Array.from({ length: NFFT }, (_, i) => { let r = 0; for (let b = 0; b < 9; b++) r |= ((i >> b) & 1) << (8 - b); return r; });
const COS = Float64Array.from({ length: NFFT / 2 }, (_, i) => Math.cos(-2 * Math.PI * i / NFFT));
const SIN = Float64Array.from({ length: NFFT / 2 }, (_, i) => Math.sin(-2 * Math.PI * i / NFFT));
function fft(re, im) {
  for (let i = 0; i < NFFT; i++) { const j = REV[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= NFFT; len <<= 1) {
    const half = len >> 1, st = NFFT / len;
    for (let i = 0; i < NFFT; i += len) for (let k = 0; k < half; k++) {
      const a = i + k, b = a + half, c = COS[k * st], s = SIN[k * st];
      const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
      re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
    }
  }
}
// pcm: Int16Array 16kHz. מחזיר {data: Float32Array(frames*80), frames} אחרי נרמול ממוצע לכל פס.
export function fbank(pcm, from, to) {
  const n = to - from, frames = n < FRAME ? 0 : 1 + Math.floor((n - FRAME) / SHIFT);
  const data = new Float32Array(frames * BINS), re = new Float64Array(NFFT), im = new Float64Array(NFFT), pow = new Float64Array(NFFT / 2);
  for (let f = 0; f < frames; f++) {
    const o = from + f * SHIFT;
    let mean = 0;
    for (let i = 0; i < FRAME; i++) { re[i] = pcm[o + i] / 32768; mean += re[i]; }
    mean /= FRAME;
    for (let i = 0; i < FRAME; i++) re[i] -= mean;
    for (let i = FRAME - 1; i > 0; i--) re[i] -= 0.97 * re[i - 1];
    re[0] -= 0.97 * re[0];
    for (let i = 0; i < FRAME; i++) re[i] *= WINDOW[i];
    re.fill(0, FRAME); im.fill(0);
    fft(re, im);
    for (let k = 0; k < NFFT / 2; k++) pow[k] = re[k] * re[k] + im[k] * im[k];
    for (let b = 0; b < BINS; b++) {
      const { first, w } = FILTERS[b];
      let e = 0;
      for (let k = 0; k < w.length; k++) e += w[k] * pow[first + k];
      data[f * BINS + b] = Math.log(Math.max(e, 1.1920929e-7));
    }
  }
  for (let b = 0; b < BINS && frames; b++) {
    let m = 0;
    for (let f = 0; f < frames; f++) m += data[f * BINS + b];
    m /= frames;
    for (let f = 0; f < frames; f++) data[f * BINS + b] -= m;
  }
  return { data, frames };
}

// ---------- מילים ויחידות ----------
// segs: [{start, end, text, words?: [{w,s,e}]}]. בלי זמני מילים תואמים, הקטע כולו הוא "מילה" אחת.
export function toWords(segs) {
  const out = [];
  segs.forEach((g, gi) => {
    const t = String(g.text || '').split(/\s+/).filter(Boolean);
    if (g.words && g.words.length === t.length && t.length) g.words.forEach((w, i) => out.push({ s: w.s + (g.off || 0), e: w.e + (g.off || 0), w: t[i], seg: gi }));
    else if (t.length) out.push({ s: g.start, e: g.end, w: t.join(' '), seg: gi });
  });
  return out;
}
export function toUnits(words, maxLen = UNIT_MAX) {
  const units = [];
  let u = null;
  words.forEach((w, i) => {
    const prev = i ? words[i - 1] : null;
    if (!u || w.s - prev.e > UNIT_GAP || /[.?!…]["”']?$/.test(prev.w) || w.e - u.s > maxLen || (w.seg !== prev.seg && w.s - u.s >= WIN_MIN)) {
      u = { s: w.s, e: w.e, from: i, to: i + 1 };
      units.push(u);
    } else { u.e = Math.max(u.e, w.e); u.to = i + 1; }
  });
  return units;
}
// החלון בדגימות שממנו מחושבת טביעת הקול: לפחות שנייה, סביב אמצע היחידה
export function unitWindow(u, total, maxLen = Infinity) {
  const len = Math.min(maxLen, Math.max(WIN_MIN, u.e - u.s)), mid = (u.s + u.e) / 2;
  let a = Math.round((mid - len / 2) * SR), b = Math.round((mid + len / 2) * SR);
  if (a < 0) { b -= a; a = 0; }
  if (b > total) { a = Math.max(0, a - (b - total)); b = total; }
  return [a, b];
}

// ---------- חלוקה לקבוצות ----------
// מאיזה דמיון שתי קבוצות הן אותו אדם. ככל שבקבוצה הקטנה פחות דיבור, הטביעה שלה רועשת יותר והסף נמוך יותר.
// נמדד 29.11: אותו קול שפוצל לשניים 0.53–0.83, קולות שונים עד 0.31
export const sameVoice = sec => sec < 10 ? 0.5 : 0.65;
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export function unit(v) { const n = Math.sqrt(dot(v, v)) || 1; return Float32Array.from(v, x => x / n); }
function centre(list) { const c = new Float32Array(list[0].length); list.forEach(v => { for (let i = 0; i < c.length; i++) c[i] += v[i]; }); return unit(c); }
const nearest = (v, cs) => { let best = 0, bs = -9; cs.forEach((c, i) => { const s = dot(v, c); if (s > bs) { bs = s; best = i; } }); return best; };

function spectral(X, k) {
  const n = X.length, S = [], d = new Float64Array(n);
  for (let i = 0; i < n; i++) { S.push(new Float64Array(n)); }
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const v = Math.max(0, dot(X[i], X[j])); S[i][j] = S[j][i] = v; }
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) d[i] += S[i][j]; }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) S[i][j] /= Math.sqrt(Math.max(d[i], 1e-9) * Math.max(d[j], 1e-9));
  // k הווקטורים העצמיים הגדולים של המטריצה המנורמלת (איטרציה אורתוגונלית, עם היסט +I)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const V = Array.from({ length: k }, (_, c) => Float64Array.from({ length: n }, (_, i) => c ? rnd() : Math.sqrt(d[i])));
  for (let it = 0; it < 150; it++) {
    for (let c = 0; c < k; c++) {
      const v = V[c], nv = new Float64Array(n);
      for (let i = 0; i < n; i++) { let s = v[i]; const row = S[i]; for (let j = 0; j < n; j++) s += row[j] * v[j]; nv[i] = s; }
      for (let p = 0; p < c; p++) { const q = dot(nv, V[p]); for (let i = 0; i < n; i++) nv[i] -= q * V[p][i]; }
      const norm = Math.sqrt(dot(nv, nv)) || 1;
      for (let i = 0; i < n; i++) nv[i] /= norm;
      V[c] = nv;
    }
  }
  const rows = Array.from({ length: n }, (_, i) => unit(V.map(v => v[i])));
  // k-means על השורות, התחלה דטרמיניסטית (הנקודה הרחוקה ביותר), כמה נקודות פתיחה
  let best = null, bestScore = -Infinity;
  for (let start = 0; start < Math.min(n, 8); start++) {
    const cs = [rows[Math.floor(start * n / Math.min(n, 8))]];
    while (cs.length < k) {
      let far = 0, fs = 9;
      rows.forEach((r, i) => { const s = Math.max(...cs.map(c => dot(r, c))); if (s < fs) { fs = s; far = i; } });
      cs.push(rows[far]);
    }
    let lab = [];
    for (let it = 0; it < 25; it++) {
      lab = rows.map(r => nearest(r, cs));
      for (let c = 0; c < k; c++) { const m = rows.filter((_, i) => lab[i] === c); if (m.length) cs[c] = centre(m); }
    }
    const score = rows.reduce((s, r, i) => s + dot(r, cs[lab[i]]), 0);
    if (score > bestScore) { bestScore = score; best = lab; }
  }
  return best;
}

// embs[i] = טביעה מנורמלת של יחידה i (או null). מחזיר {labels: [0..m-1] לכל יחידה, voices: m}. מספור לפי סדר ההופעה.
export function cluster(units, embs, k) {
  const have = units.map((_, i) => i).filter(i => embs[i]);
  let core = have.filter(i => units[i].e - units[i].s >= CORE_MIN);
  if (core.length < k * 3) core = have.slice();
  if (core.length > CORE_CAP) core = core.slice().sort((a, b) => (units[b].e - units[b].s) - (units[a].e - units[a].s)).slice(0, CORE_CAP);
  if (core.length < Math.max(2, k)) return { labels: units.map(() => 0), voices: 1 };
  const X = core.map(i => embs[i]);
  const lab = spectral(X, k);
  let cs = [];
  for (let c = 0; c < k; c++) { const m = X.filter((_, i) => lab[i] === c); if (m.length) cs.push(centre(m)); }
  let groups = [];
  for (let pass = 0; pass < 2; pass++) {
    groups = cs.map(() => []);
    X.forEach((v, i) => groups[nearest(v, cs)].push(i));
    groups = groups.filter(g => g.length);
    cs = groups.map(g => centre(g.map(i => X[i])));
  }
  // שתי קבוצות עם קול דומה הן אדם אחד. מאחדים בכל פעם את הזוג שעובר את הסף בהפרש הגדול ביותר
  const sec = g => g.reduce((s, i) => s + units[core[i]].e - units[core[i]].s, 0);
  for (;;) {
    let pair = null, over = 0;
    for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) {
      const d = dot(cs[a], cs[b]) - sameVoice(Math.min(sec(groups[a]), sec(groups[b])));
      if (d >= over) { over = d; pair = [a, b]; }
    }
    if (!pair) break;
    const [a, b] = pair;
    groups[a] = groups[a].concat(groups[b]);
    groups.splice(b, 1); cs.splice(b, 1);
    cs[a] = centre(groups[a].map(i => X[i]));
  }
  const raw = units.map((u, i) => embs[i] ? nearest(embs[i], cs) : -1);
  // יחידה קצרה שהטביעה שלה לא מכריעה (או שאין לה) הולכת עם השכנה הקרובה בזמן
  units.forEach((u, i) => {
    let weak = raw[i] < 0;
    if (!weak && cs.length > 1 && u.e - u.s < CORE_MIN) { const s = cs.map(c => dot(embs[i], c)).sort((a, b) => b - a); weak = s[0] - s[1] < 0.08; }
    if (!weak) return;
    const p = units[i - 1], n = units[i + 1];
    const gp = p && raw[i - 1] >= 0 ? u.s - p.e : Infinity, gn = n && raw[i + 1] >= 0 ? n.s - u.e : Infinity;
    if (gp === Infinity && gn === Infinity) { if (raw[i] < 0) raw[i] = 0; return; }
    raw[i] = gp <= gn ? raw[i - 1] : raw[i + 1];
  });
  const order = new Map();
  const labels = raw.map(l => { if (!order.has(l)) order.set(l, order.size); return order.get(l); });
  return { labels, voices: order.size };
}

// קטעים רצופים של אותו דובר: [{start, end, text, spk}] (spk מ-1). קטע ארוך נשבר כמו בתמלול הרגיל, לפי קטעי המקור.
export function toTurns(words, units, labels) {
  const out = [];
  units.forEach((u, i) => {
    for (let j = u.from; j < u.to; j++) {
      const w = words[j], spk = labels[i] + 1, last = out[out.length - 1];
      if (last && last.spk === spk && last.seg === w.seg && w.s - last.end <= 2) { last.text += ' ' + w.w; last.end = w.e; }
      else out.push({ start: w.s, end: w.e, text: w.w, spk, seg: w.seg });
    }
  });
  return out;
}

// run(data, frames) -> Promise<טביעת קול>. lanes = כמה יחידות מחושבות במקביל.
export async function diarize(run, lanes, pcm, segs, k, onProgress) {
  const words = toWords(segs);
  // בהקלטה ארוכה היחידות ארוכות יותר (החלון שמחושב נשאר קצר), כדי שזמן העיבוד יישאר סביר
  const speech = words.reduce((s, w) => s + (w.e - w.s), 0);
  const long = speech > LONG_SPEECH;
  const units = toUnits(words, long ? UNIT_LONG : UNIT_MAX);
  const embs = new Array(units.length).fill(null);
  let next = 0, done = 0, failed = null;
  const lane = async () => {
    while (next < units.length && !failed) {
      const i = next++;
      const [a, b] = unitWindow(units[i], pcm.length, long ? WIN_LONG : Infinity);
      const { data, frames } = fbank(pcm, a, b);
      if (frames >= 30) embs[i] = unit(await run(data, frames));
      done++;
      if (onProgress && (done % 5 === 0 || done === units.length)) onProgress(done / units.length);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, lanes) }, () => lane().catch(e => { failed = failed || e; })));
  if (failed) throw failed;
  const { labels, voices } = cluster(units, embs, k);
  return { turns: toTurns(words, units, labels), voices, units: units.length };
}

// כמה מנועים במקביל: כל מנוע מחזיק עותק של המודל בזיכרון, ולכן בטלפון לכל היותר שניים
export function poolSize(nav) {
  const cores = nav.hardwareConcurrency || 2, mem = nav.deviceMemory || 4;
  if (mem <= 2 || cores <= 2) return 1;
  const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent || '') || (/Macintosh/.test(nav.userAgent || '') && nav.maxTouchPoints > 1);
  return Math.min(phone ? 2 : 4, cores - 1);
}

// ---------- Web Worker ----------
// אותו קובץ משמש גם כמנהל (מדבר עם הדף) וגם כמנוע חישוב (שהמנהל מפעיל במקביל).
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  // הורדה עם שומר זמן: נעצרת רק אם 30 שניות לא הגיע כלום, כך שגם רשת איטית מסיימת. alive = סימן חיים לדף
  const download = async url => {
    const ac = new AbortController();
    let timer, told = 0;
    const kick = () => {
      clearTimeout(timer); timer = setTimeout(() => ac.abort(), 30000);
      if (Date.now() - told > 5000) { told = Date.now(); self.postMessage({ type: 'alive' }); }
    };
    try {
      kick();
      const r = await fetchMedia(url, { signal: ac.signal });
      // דף חסימה של סינון חוזר כ-200 עם HTML: לא לשמור אותו במטמון כאילו הוא המודל
      if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw new Error('download ' + r.status);
      const reader = r.body.getReader(), chunks = [];
      for (;;) { const x = await reader.read(); if (x.done) break; chunks.push(x.value); kick(); }
      return await new Blob(chunks).arrayBuffer();
    } finally { clearTimeout(timer); }
  };
  const getBytes = async url => {
    let c = null;
    try { c = await caches.open(MODEL_CACHE); const hit = await c.match(url) || await c.match(url.slice(url.indexOf('/assets/'))); if (hit) return await hit.arrayBuffer(); } catch (e) { c = null; }
    const buf = await download(url);
    if (c) c.put(url, new Response(buf)).catch(() => {});
    return buf;
  };
  const makeRunner = async (model, wasm) => {
    const ort = await import(ORT_DIR + 'ort.wasm.min.mjs');
    ort.env.wasm.wasmPaths = ORT_DIR;
    ort.env.wasm.wasmBinary = wasm;
    ort.env.wasm.numThreads = 1;
    const session = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return async (data, frames) => (await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', data, [1, frames, BINS]) }))[session.outputNames[0]].data;
  };
  // מנוע עזר: Worker מקונן. בקשה אחת בכל רגע.
  const helper = (model, wasm) => new Promise((resolve, reject) => {
    const w = new Worker(self.location.href, { type: 'module' });
    let wait = null;
    const drop = e => { w.terminate(); clearTimeout(timer); if (wait) wait.reject(e); wait = null; reject(e); };
    let timer = setTimeout(() => drop(new Error('helper timeout')), 60000);
    w.onerror = () => drop(new Error('helper failed'));
    w.onmessage = ev => {
      const m = ev.data;
      if (m.type === 'ready') {
        clearTimeout(timer);
        resolve({
          stop: () => w.terminate(),
          run: (data, frames) => new Promise((res, rej) => {
            wait = { resolve: res, reject: rej };
            timer = setTimeout(() => drop(new Error('helper timeout')), 60000);
            w.postMessage({ type: 'embed', data, frames }, [data.buffer]);
          })
        });
      } else if (m.type === 'emb') { clearTimeout(timer); const x = wait; wait = null; if (x) x.resolve(m.v); }
      else if (m.type === 'fail') drop(new Error(m.error));
    };
    w.postMessage({ type: 'init', model, wasm });
  });
  // מביאים את המודל פעם אחת ומקימים מנועים; אם Worker מקונן לא נתמך או נכשל, מחשבים כאן
  const startEngine = async () => {
    const [model, wasm] = await Promise.all([getBytes(MODEL_URL), getBytes(WASM_URL)]);
    const want = poolSize(self.navigator), free = [], queue = [];
    if (want > 1 && typeof Worker === 'function') {
      const made = await Promise.allSettled(Array.from({ length: want }, () => helper(model, wasm)));
      made.forEach(r => { if (r.status === 'fulfilled') free.push(r.value); });
    }
    if (!free.length) return { lanes: 1, run: await makeRunner(model, wasm), stop: () => {} };
    const all = free.slice();
    const run = async (data, frames) => {
      const h = free.pop() || await new Promise(res => queue.push(res));
      const out = await h.run(data, frames);
      if (queue.length) queue.shift()(h); else free.push(h);
      return out;
    };
    return { lanes: all.length, run, stop: () => all.forEach(h => h.stop()) };
  };
  let engine = null, own = null;
  const load = () => engine || (engine = startEngine().catch(e => { engine = null; throw e; }));
  self.onmessage = async ev => {
    const m = ev.data || {};
    try {
      if (m.type === 'init') { own = await makeRunner(m.model, m.wasm); self.postMessage({ type: 'ready' }); return; }
      if (m.type === 'embed') { const v = Float32Array.from(await own(m.data, m.frames)); self.postMessage({ type: 'emb', v }, [v.buffer]); return; }
      if (m.type === 'load') { await load(); return; }
      const eng = await load();
      const r = await diarize(eng.run, eng.lanes, m.pcm, m.segs, m.speakers, p => self.postMessage({ type: 'progress', p }));
      eng.stop(); engine = null;
      self.postMessage({ type: 'done', turns: r.turns, voices: r.voices, engines: eng.lanes });
    } catch (e) {
      if (m.type === 'init' || m.type === 'embed') self.postMessage({ type: 'fail', error: String(e && e.message || e) });
      else if (m.type !== 'load') self.postMessage({ type: 'error', error: String(e && e.message || e) });
    }
  };
}
