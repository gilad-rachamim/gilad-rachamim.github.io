// סטודיו לעיצוב – הסרת רקע מתמונה, כולה בדפדפן (Web Worker מסוג module).
// מודל ISNet (DIS, רישיון Apache-2.0) מכומת ל-8 ביט, ומריץ אותו onnxruntime-web (MIT) – הקבצים הכבדים יושבים במאגר המדיה שלנו.
// הודעות: {type:'run', id, input: Float32Array(3*1024*1024)} -> {type:'progress', p} / {type:'alive'} (סימן חיים לשומר הזמן) / {type:'mask', id, mask: Float32Array(1024*1024)} / {type:'error'}
// המודל (46MB) והמנוע נשמרים ב-Cache Storage אחרי הפעם הראשונה, כך שבפעם הבאה הוא עובד מיד וגם בלי אינטרנט.
import * as ort from '/assets/vendor/onnxruntime-web/ort.wasm.min.mjs';

// המנוע והמודל במאגר המדיה (tools/MEDIA.md)
const MODEL = 'https://gilad-rachamim.github.io/hakelim-media-c/assets/vendor/isnet/isnet-general-use-q8.onnx';
const WASM = 'https://gilad-rachamim.github.io/hakelim-media-c/assets/vendor/onnxruntime-web/ort-wasm-simd-threaded.wasm';
// לקראת העברת הפרסום (2.1.2027): קודם אותה כתובת באתר עצמו, ואם אין – github.io. הפניה בין כתובות חוסמת fetch.
function fetchMedia(u, o) {
  var s = u.replace('https://gilad-rachamim.github.io', self.location.origin), f = function () { return fetch(u, o); };
  if (s === u) return f();
  return fetch(s, o).then(function (r) { return r.ok && !/text\/html/i.test(r.headers.get('content-type') || '') ? r : f(); }, f);
}
const CACHE = 'kelim-studio-model-v1';
ort.env.wasm.wasmPaths = '/assets/vendor/onnxruntime-web/'; // קובצי ה-mjs נשארים באתר
ort.env.wasm.numThreads = 1;

let sessionP = null;

// קובץ ה-mjs של המנוע נטען מראש עם זמן קצוב: כשהוא תקוע, היצירה של ה-session הייתה מחכה לנצח
const engineJs = () => new Promise((ok, bad) => {
  const t = setTimeout(() => bad(new Error('load engine')), 45000);
  import('/assets/vendor/onnxruntime-web/ort-wasm-simd-threaded.mjs').then(() => { clearTimeout(t); ok(); }, e => { clearTimeout(t); bad(e); });
});

// עותק שמור מהכתובת הישנה (לפני המעבר) עדיין תקף
const cached = async (c, url) => await c.match(url) || await c.match(url.slice(url.indexOf('/assets/')));

async function wasmBytes() {
  let c = null;
  try { c = await caches.open(CACHE); const hit = await cached(c, WASM); if (hit) return await hit.arrayBuffer(); } catch (e) { c = null; }
  const r = await fetchMedia(WASM);
  if (!r.ok) throw new Error('wasm ' + r.status);
  const chunks = [], rd = r.body.getReader();
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    chunks.push(value); postMessage({ type: 'alive' });
  }
  const buf = await new Blob(chunks).arrayBuffer();
  const h = new Uint8Array(buf, 0, Math.min(4, buf.byteLength)); // דף חסימה של סינון במקום הקובץ – לא שומרים אותו
  if (h[0] !== 0 || h[1] !== 0x61 || h[2] !== 0x73 || h[3] !== 0x6d) throw new Error('wasm blocked');
  try { if (c) await c.put(WASM, new Response(buf.slice(0), { headers: { 'content-type': 'application/wasm' } })); } catch (e) {}
  return buf;
}

async function modelBytes() {
  let c = null;
  try { c = await caches.open(CACHE); const hit = await cached(c, MODEL); if (hit) { postMessage({ type: 'progress', p: 1, cached: true }); return new Uint8Array(await hit.arrayBuffer()); } } catch (e) { c = null; }
  const r = await fetchMedia(MODEL, { cache: 'no-store' });
  if (!r.ok) throw new Error('model ' + r.status);
  if (/text\/html/i.test(r.headers.get('content-type') || '')) throw new Error('model blocked'); // דף חסימה של סינון
  const total = +r.headers.get('content-length') || 46360867;
  const reader = r.body.getReader();
  const buf = new Uint8Array(total);
  let got = 0, parts = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (got + value.length > buf.length) { parts = parts || [buf.slice(0, got)]; parts.push(value); }
    else buf.set(value, got);
    got += value.length;
    postMessage({ type: 'progress', p: Math.min(0.99, got / total) });
  }
  let bytes = buf.subarray(0, got);
  if (parts) { bytes = new Uint8Array(got); let o = 0; for (const p of parts) { bytes.set(p, o); o += p.length; } }
  try { if (c) await c.put(MODEL, new Response(bytes.slice(0), { headers: { 'content-type': 'application/octet-stream' } })); } catch (e) {}
  return bytes;
}

function session() {
  if (!sessionP) sessionP = Promise.all([modelBytes(), wasmBytes(), engineJs()]).then(([b, w]) => (ort.env.wasm.wasmBinary = w, postMessage({ type: 'alive', stage: 'init' }), b)).then(b => ort.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }))
    .catch(e => { sessionP = null; throw e; });
  return sessionP;
}

self.onmessage = async ev => {
  const m = ev.data || {};
  if (m.type === 'warm') { try { await session(); postMessage({ type: 'ready' }); } catch (e) { postMessage({ type: 'error', msg: String(e && e.message || e) }); } return; }
  if (m.type !== 'run') return;
  try {
    const s = await session();
    postMessage({ type: 'progress', p: 1, stage: 'run' });
    const t = new ort.Tensor('float32', m.input, [1, 3, 1024, 1024]);
    const out = await s.run({ [s.inputNames[0]]: t });
    const y = out[s.outputNames[0]].data;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < y.length; i++) { const v = y[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    const k = 1 / Math.max(1e-6, hi - lo), mask = new Float32Array(y.length);
    for (let i = 0; i < y.length; i++) mask[i] = (y[i] - lo) * k;
    postMessage({ type: 'mask', id: m.id, mask }, [mask.buffer]);
  } catch (e) {
    postMessage({ type: 'error', id: m.id, msg: String(e && e.message || e) });
  }
};
