// "הקראה בקול אנושי" – שרת הקול של /kelim/tochen/hakraa/ (Cloudflare Worker).
//   POST /tts   {text, voice:'m'|'f'}  -> התשובה של Google Cloud TTS כמו שהיא ({audioContent}: WAV ב-base64); הדפדפן ממיר ל-MP3
//               {src:'daf', pub:1}    -> הקראת דף באתר (כפתור "הקראה" בכל דף, assets/hakraa-daf.js): מכסה קטנה משלה בתוך התקרה,
//                                        וטקסט ציבורי של האתר (pub) נשמר במטמון, כך שדף שכבר הוקרא לא נספר שוב
//   POST /skira {text}                 -> {t}   סקירה קצרה בעברית מדוברת, להקראה
//   GET  /drive?id=&kind=file|document|presentation  -> הקובץ ששותף בגוגל דרייב "לכל מי שיש לו הקישור" (בדרייב אין CORS)
//               לא נשמר ולא נרשם; הפענוח כולו בדפדפן
//   GET  /ping
// למה מעבירים את התשובה כמו שהיא: קטע קול הוא כמה מגה; פענוח בשרת היה שורף זמן מעבד. כך השרת רק שומר על המפתח ועל המכסה.
// פרטיות: לא שומרים טקסטים ולא קול של גולשים. נשמר רק מונה יומי (כתובת מגובבת, מתאפס כל יום).
//         במטמון נשמר רק קול של טקסט שכתוב בדפי האתר עצמם (הדפדפן בודק מול הדף המקורי לפני שהוא מסמן pub).

const ALLOWED = ['https://gilad-rachamim.github.io', 'https://hakelim.com', 'https://www.hakelim.com'];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// קול: Chirp 3 HD (Orus / Kore) ב-Google Cloud TTS, רק בתוך המכסה החינמית – מיליון תווים בחודש לחשבון (8.12.2026).
// החשבון משותף לקריינות הסרטונים (tool-promo-video/scripts/voice.py, תקרה 750 אלף), לכן לאתר 250 אלף בלבד.
// מעבר למכסה גוגל מחייבת כסף, ולכן התקרה כאן קשיחה: אם המונה לא זמין – לא מקריאים (הדף עובר לקול המכשיר).
const GC_MONTH = 250000;                       // תווים לכל האתר בחודש (לפי שעון קליפורניה, כמו החיוב)
// להמשיך ב-Orus מעבר לזה (בתשלום) - רק בהחלטה של גילעד: להוסיף ל-wrangler.toml  [vars] GC_MONTH = "600000"  ולפרוס
// GC_MONTH_FOR = "2026-12" מגביל את GC_MONTH לחודש הזה בלבד; בחודש הבא חוזרים ל-GC_MONTH שבקוד
const monthCap = env => (!env.GC_MONTH_FOR || env.GC_MONTH_FOR === new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()).slice(0, 7)) && Number(env.GC_MONTH) || GC_MONTH;
const TTS_PER = 15000, TTS_DAY = 30000;        // תווים לכתובת ביום / לכל האתר ביום
const DAF_PER = 3000, DAF_DAY = 6000;          // הקראת דפים: חלק קטן מתוך זה (לא בנוסף), כדי שהכלי עצמו יישאר עם הרוב
const CACHE_DAYS = 30;
const SK_PER = 30, SK_CAP = 1500;      // סקירות
const DRIVE_PER = 40, DRIVE_CAP = 1500, DRIVE_MAX = 20 * 1024 * 1024;   // קבצים מדרייב: לכתובת ביום / לכל האתר / בתים לקובץ
const MAX_TTS = 1600, MAX_SKIRA = 120000;
const TEXT = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];   // 3.1 עמוס (503) – ירד לסוף (24.11.2026)
const VOICES = { m: 'Orus', f: 'Kore' };
// גיבוי (27.12.2026): כשמכסת Chirp נגמרת עוברים לקולות WaveNet – מכסה חינמית נפרדת של 4 מיליון תווים בחודש
// (אולי משותפת עם Standard, שלא בשימוש). מעבר לה יש חיוב, ולכן התקרה 3.5 מיליון עם מרווח. לא להעלות.
const WN_VOICES = { m: 'Wavenet-B', f: 'Wavenet-A' };
const WN_MONTH = 3500000, WN_PER = 30000, WN_DAY = 150000, WN_DAF_PER = 6000, WN_DAF_DAY = 40000;
const MAX_SENT = 200;   // Chirp דוחה משפט ארוך מדי (400), למשל טקסט בלי נקודות

function cors(origin) {
  const ok = ALLOWED.includes(origin) || LOCAL.test(origin || '');
  return ok ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type', 'access-control-expose-headers': 'x-left, x-model, x-cache, x-name', vary: 'origin' } : null;
}
const json = (o, status, h) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...(h || {}) } });
function geminiKeys(env) { return String(env.GEMINI_KEYS || env.GEMINI_KEY || '').split(/[,\s]+/).filter(Boolean); }
const pday = () => new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10); // Gemini מתאפס בחצות של קליפורניה

async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}
async function shaFull(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function take(env, request, kind, per, cap) {
  try {
    const who = await sha((request.headers.get('cf-connecting-ip') || '?') + '|' + pday());
    const stub = env.QUOTA.get(env.QUOTA.idFromName(kind));
    const r = await stub.fetch('https://q/', { method: 'POST', body: JSON.stringify({ day: pday(), who, per, cap }) });
    return await r.json();
  } catch (_) { return { ok: true, left: -1 }; }
}

// מונה תווים לקול: יומי לכתובת, יומי לאתר וחודשי לאתר. תקלה במונה = לא מקריאים.
async function takeChars(env, request, n, daf, wn) {
  try {
    const who = await sha((request.headers.get('cf-connecting-ip') || '?') + '|' + pday());
    const stub = env.QUOTA.get(env.QUOTA.idFromName(wn ? 'wn' : 'gc'));
    const r = await stub.fetch('https://q/chars', { method: 'POST', body: JSON.stringify({ day: pday(), who, n, daf,
      ...(wn ? { per: WN_PER, cap: WN_DAY, dper: WN_DAF_PER, dcap: WN_DAF_DAY, mcap: WN_MONTH }
        : { per: TTS_PER, cap: TTS_DAY, dper: DAF_PER, dcap: DAF_DAY, mcap: monthCap(env) }) }) });
    return await r.json();
  } catch (_) { return { ok: false }; }
}

// להקראה: בלי ניקוד (Chirp משבש מילים מנוקדות), "כול" -> "כל", וכל שורה או רצף ארוך נסגרים בנקודה
function forSpeech(t) {
  t = t.replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/g, '')
    .replace(/(?<![א-ת])((?:ו|ש|וש)?(?:ה|ב|ל|מ|מה|שה)?)כול(?![א-ת])/g, '$1כל');
  const out = [];
  for (const line of t.split(/\n+/)) {
    for (let s of line.split(/(?<=[.!?])\s+/)) {
      s = s.trim();
      while (s.length > MAX_SENT) {
        let k = Math.max(s.lastIndexOf(', ', MAX_SENT), s.lastIndexOf(' ', MAX_SENT));
        if (k < MAX_SENT / 3) k = MAX_SENT;
        out.push(s.slice(0, k).replace(/[,;:]$/, '') + '.');
        s = s.slice(k).replace(/^[,\s]+/, '');
      }
      if (s) out.push(/[.!?]$/.test(s) ? s : s.replace(/[,;:]$/, '') + '.');
    }
  }
  return out.join(' ');
}

// ניקוי לפני הקראה: בלי ניקוד חריג, בלי תווי בקרה, רווחים מסודרים
function clean(t) {
  return String(t || '').replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

async function ttsRoute(request, env, h, ctx) {
  let b; try { b = await request.json(); } catch (_) { return json({ error: 'bad_json' }, 400, h); }
  const text = clean(b.text), g = b.voice === 'f' ? 'f' : 'm';
  if (!text) return json({ error: 'empty' }, 400, h);
  if (text.length > MAX_TTS) return json({ error: 'too_long' }, 413, h);
  const key = String(env.GOOGLE_TTS_KEY || '').trim();
  if (!key) return json({ error: 'no_key' }, 200, h);
  const spoken = forSpeech(text);
  if (!spoken) return json({ error: 'empty' }, 400, h);
  const daf = b.src === 'daf';
  let fail = { error: 'quota' };
  // שרשרת: Chirp 3 HD, ואם אין (מכסה או תקלה) – WaveNet. אחרי שניהם הדף עובר לקול המכשיר.
  for (const e of [{ wn: false, name: 'Chirp3-HD-' + VOICES[g], tag: VOICES[g] },
                   { wn: true, name: WN_VOICES[g], tag: WN_VOICES[g] }]) {
    const model = e.name.toLowerCase();
    let ckey = null;
    if (daf && b.pub) {
      try {
        ckey = new Request(new URL('/c2/' + await shaFull(e.tag + '|' + text), request.url).toString());
        const hit = await caches.default.match(ckey);
        if (hit) return new Response(hit.body, { status: 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-cache': 'hit', 'x-model': model, ...h } });
      } catch (_) { ckey = null; }
    }
    const quota = await takeChars(env, request, spoken.length, daf, e.wn);   // גוגל מחייבת לפי מה שנשלח בפועל
    if (!quota.ok) { fail = { error: quota.month ? 'month' : 'quota' }; continue; }
    let r;
    try {
      r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
        method: 'POST', signal: AbortSignal.timeout(90000), headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ input: { text: spoken }, voice: { languageCode: 'he-IL', name: 'he-IL-' + e.name },
          audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } })
      });
    } catch (x) { fail = { error: 'busy', why: 'gcloud ' + String(x && x.message || x).slice(0, 60) }; continue; }
    if (!r.ok) {
      await r.body?.cancel();
      fail = { error: r.status === 401 || r.status === 403 ? 'paused' : 'busy', why: 'gcloud ' + r.status };
      continue;
    }
    const head = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-left': String(quota.left), 'x-model': model, ...h };
    if (ckey && ctx) {
      const [a, c] = r.body.tee();
      ctx.waitUntil(caches.default.put(ckey, new Response(c, { status: 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=' + CACHE_DAYS * 86400 } })).catch(() => {}));
      return new Response(a, { status: 200, headers: { ...head, 'x-cache': 'miss' } });
    }
    return new Response(r.body, { status: 200, headers: head });
  }
  return json(fail, 200, h);
}

// כתובות דרייב נבנות כאן מהמזהה בלבד (לא פרוקסי פתוח), והפניות מותרות רק לדומיינים של גוגל
function driveUrl(id, kind, rk) {
  const k = rk ? '&resourcekey=' + rk : '';
  if (kind === 'document') return `https://docs.google.com/document/d/${id}/export?format=txt${k}`;
  if (kind === 'presentation') return `https://docs.google.com/presentation/d/${id}/export/txt?${k.slice(1)}`;
  return `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t${k}`;
}
async function driveFetch(start) {
  let u = start;
  for (let i = 0; i < 6; i++) {
    const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(30000) });
    if (r.status >= 300 && r.status < 400) {
      const n = new URL(r.headers.get('location') || '', u);
      await r.body?.cancel();
      if (n.hostname === 'accounts.google.com') return { error: 'private' };
      if (n.protocol !== 'https:' || !/\.(google|googleusercontent)\.com$/.test(n.hostname)) return { error: 'busy' };
      u = n.href; continue;
    }
    if (r.ok && !/text\/html/.test(r.headers.get('content-type') || '')) return { r };
    await r.body?.cancel();
    return { error: r.status === 429 || r.status >= 500 ? 'busy' : 'private' };
  }
  return { error: 'busy' };
}
function driveName(cd) {
  const m = /filename\*=UTF-8''([^;]+)/i.exec(cd || '');
  if (m) return m[1];
  const p = /filename="([^"]*)"/i.exec(cd || '');
  if (!p) return '';
  let s = p[1];   // לפעמים הכותרת מגיעה כבתים (Latin-1) ולפעמים כבר מפוענחת
  if (![...s].some(c => c.charCodeAt(0) > 255)) { try { s = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, c => c.charCodeAt(0))); } catch (_) {} }
  return encodeURIComponent(s);
}
async function driveRoute(request, env, url, h) {
  const id = url.searchParams.get('id') || '', rk = url.searchParams.get('rk') || '', kind = url.searchParams.get('kind') || 'file';
  if (!/^[\w-]{20,100}$/.test(id) || !/^[\w-]{0,100}$/.test(rk) || !['file', 'document', 'presentation'].includes(kind)) return json({ error: 'bad' }, 400, h);
  const quota = await take(env, request, 'drv', DRIVE_PER, DRIVE_CAP);
  if (!quota.ok) return json({ error: 'quota' }, 200, h);
  let got;
  try {
    got = await driveFetch(driveUrl(id, kind, rk));
    // קישור כללי (open?id=) יכול להוביל למסמך Google, שאין לו הורדה ישירה
    if (got.error === 'private' && kind === 'file') got = await driveFetch(driveUrl(id, 'document', rk));
  } catch (_) { got = { error: 'busy' }; }
  if (got.error) return json({ error: got.error }, 200, h);
  const r = got.r;
  if (Number(r.headers.get('content-length')) > DRIVE_MAX) { await r.body?.cancel(); return json({ error: 'too_big' }, 200, h); }
  let n = 0;   // content-length לא תמיד קיים, ולכן סופרים גם בזרם
  const limit = new TransformStream({ transform(c, out) { n += c.byteLength; if (n > DRIVE_MAX) out.error(new Error('too_big')); else out.enqueue(c); } });
  return new Response(r.body.pipeThrough(limit), { status: 200, headers: { 'content-type': 'application/octet-stream', 'x-content-type-options': 'nosniff',
    'cache-control': 'no-store', 'x-name': driveName(r.headers.get('content-disposition')), ...h } });
}

function skiraRules() {
  return 'אתה מכין "סקירה קולית" קצרה למסמך, למי שלא רואה ורוצה לדעת מה יש בו לפני שהוא מקשיב לכולו. ' +
    'כתוב בעברית פשוטה ומדוברת, בלי ניקוד, בלי כותרות, בלי רשימות ובלי סימנים מיוחדים – רק משפטים שלמים שנעים לשמוע. ' +
    'פתח במשפט אחד שאומר מה המסמך. אחר כך הנקודות העיקריות לפי הסדר, ובסוף משפט מסכם. ' +
    '150 עד 300 מילים. אל תמציא דבר שלא כתוב במסמך. מספרים כתוב במילים כשהם קצרים.';
}
async function skiraRoute(request, env, h) {
  let b; try { b = await request.json(); } catch (_) { return json({ error: 'bad_json' }, 400, h); }
  const text = clean(b.text).slice(0, MAX_SKIRA);
  if (text.length < 200) return json({ error: 'short' }, 400, h);
  const keys = geminiKeys(env);
  if (!keys.length) return json({ error: 'no_key' }, 200, h);
  const quota = await take(env, request, 'sk', SK_PER, SK_CAP);
  if (!quota.ok) return json({ error: 'quota' }, 200, h);
  let last = '';
  for (const model of TEXT) for (const key of keys) {
    try {
      const gen = { temperature: 0.3, maxOutputTokens: 2048 };
      if (!/3\.5-flash-lite/.test(model)) gen.thinkingConfig = { thinkingBudget: 0 };   // 3.5-flash-lite דוחה את ההגדרה (400)
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', signal: AbortSignal.timeout(40000), headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: skiraRules() }] }, contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: gen })
      });
      if (!r.ok) { last = model + ' ' + r.status; await r.body?.cancel(); continue; }
      const j = await r.json();
      const t = clean((j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').replace(/[*#_`]/g, ''));
      if (t) return json({ t, left: quota.left }, 200, h);
      last = model + ' empty';
    } catch (e) { last = model + ' ' + String(e && e.message || e).slice(0, 60); }
  }
  return json({ error: /429/.test(last) ? 'quota' : 'busy', why: last }, 200, h);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const h = cors(request.headers.get('origin'));
    if (request.method === 'OPTIONS') return h ? new Response('', { headers: h }) : new Response('', { status: 403 });
    if (url.pathname === '/ping') return json({ ok: true, gemini: geminiKeys(env).length, voice: env.GOOGLE_TTS_KEY ? 1 : 0 }, 200, h || {});
    if (url.pathname === '/quota') {   // מספרים בלבד, לבדיקה היומית (.github/workflows/orus-quota.yml)
      const read = async name => (await env.QUOTA.get(env.QUOTA.idFromName(name)).fetch('https://q/read', { method: 'POST', body: JSON.stringify({ day: pday() }) })).json();
      const d = await read('gc'), w = await read('wn');
      return json({ month: d.month, used: d.used, cap: monthCap(env), blocked: d.blocked, lastBlocked: d.lastBlocked,
        wn: { used: w.used, cap: WN_MONTH, blocked: w.blocked, lastBlocked: w.lastBlocked } }, 200, h || {});
    }
    if (request.method === 'GET' && url.pathname === '/drive') return h ? driveRoute(request, env, url, h) : json({ error: 'origin' }, 403);
    if (request.method === 'POST' && (url.pathname === '/tts' || url.pathname === '/skira')) {
      if (!h) return json({ error: 'origin' }, 403);
      return url.pathname === '/tts' ? ttsRoute(request, env, h, ctx) : skiraRoute(request, env, h);
    }
    return json({ error: 'not_found' }, 404, h || {});
  }
};

// מונים בלבד. /chars: {day, month, m, all, daf, who:{hash:[תווים, תווי דף]}} · אחרת: {day, all, who:{hash:count}}
export class Quota {
  constructor(state) { this.s = state.storage; }
  async fetch(request) {
    const b = await request.json();
    const path = new URL(request.url).pathname;
    if (path === '/chars') return this.chars(b);
    if (path === '/read') {
      const month = b.day.slice(0, 7), c = (await this.s.get('c')) || {};
      const same = c.month === month;
      return Response.json({ month, used: same ? c.m : 0, blocked: same && c.blocked || 0, lastBlocked: same && c.lastBlocked || '' });
    }
    let d = (await this.s.get('d')) || {};
    if (d.day !== b.day) d = { day: b.day, all: 0, who: {} };
    const n = d.who[b.who] || 0;
    if (n >= b.per || d.all >= b.cap) return Response.json({ ok: false });
    d.who[b.who] = n + 1; d.all++;
    await this.s.put('d', d);
    return Response.json({ ok: true, left: b.per - n - 1 });
  }
  async chars(b) {
    const month = b.day.slice(0, 7);
    let d = (await this.s.get('c')) || {};
    if (d.month !== month) d = { month, m: 0 };
    if (d.day !== b.day) { d.day = b.day; d.all = 0; d.daf = 0; d.who = {}; }
    if (d.m + b.n > b.mcap) {   // גולש נתקע: נספר, כדי שגילעד יקבל מייל ויחליט אם לפתוח בתשלום (orus-quota.yml)
      d.blocked = (d.blocked || 0) + 1; d.lastBlocked = b.day;
      await this.s.put('c', d);
      return Response.json({ ok: false, month: true });
    }
    const w = d.who[b.who] || [0, 0];
    if (w[0] + b.n > b.per || d.all + b.n > b.cap) return Response.json({ ok: false });
    if (b.daf && (w[1] + b.n > b.dper || d.daf + b.n > b.dcap)) return Response.json({ ok: false });
    d.who[b.who] = [w[0] + b.n, w[1] + (b.daf ? b.n : 0)];
    d.m += b.n; d.all += b.n; if (b.daf) d.daf += b.n;
    await this.s.put('c', d);
    return Response.json({ ok: true, left: b.per - w[0] - b.n });
  }
}
