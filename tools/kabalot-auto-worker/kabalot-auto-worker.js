// kelim-kabalot-auto – קבלה אוטומטית אחרי כל מכירה ב-Payhip.
// Payhip שולח הודעת webhook (paid / refunded) -> השרת מפיק קבלה ב"אלופים בחשבוניות" ומבקש לשלוח אותה ללקוח.
// סודות (רק גילעד מזין, דרך wrangler secret put): ALUFFIM_API_KEY, ALUFFIM_BUSINESS_ID, PAYHIP_API_KEY, ADMIN_KEY.
// בלי הסודות השרת לא מפיק כלום ומחזיר 503 (Payhip ינסה שוב כל שעה, עד 3 שעות).

const API = 'https://invoice.aluffim.co.il/api';
const KEEP = 60 * 60 * 24 * 400; // שומרים רישום של כל עסקה קצת יותר משנה

const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function sha256hex(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// מזהה קבוע (בצורת UUID) שנגזר ממזהה העסקה: אותה עסקה = אותו מסמך, גם אם ההודעה מגיעה פעמיים.
async function uuidFrom(s) {
  const h = await sha256hex(s);
  const v = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${v}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function safeEq(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// התאריך של היום בשעון ישראל (הפקה דרך מפתח מותרת רק בתאריך של היום).
export function todayIL(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

function payLabel(t) {
  const s = String(t || '').toLowerCase();
  if (s.includes('paypal')) return 'PayPal דרך Payhip';
  if (s.includes('card') || s.includes('stripe')) return 'כרטיס אשראי דרך Payhip';
  return 'תשלום מקוון דרך Payhip';
}

// בונה את טיוטת הקבלה. variant: 'detail' = פירוט בשורות הקבלה, 'lines' = שורות רגילות (ניסיון שני אם הראשון נדחה).
export function buildDraft(ev, date, variant) {
  const amount = Number(ev.price);
  const items = Array.isArray(ev.items) ? ev.items : [];
  const names = items.map((i) => String(i.product_name || '').trim()).filter(Boolean);
  const description = (names.join(' + ') || 'מוצר דיגיטלי').slice(0, 200);
  const email = String(ev.email || '').trim();
  const draft = {
    type: 'receipt',
    language: 'he',
    currency: 'ILS',
    documentDate: date,
    // אלופים דוחה קבלה בלי "עבור מה התקבל התשלום" (אומת 22.12.2026)
    subject: `תשלום עבור ${description}`.slice(0, 100),
    oneOffCustomer: { name: email || 'לקוח', ...(email ? { emails: [email] } : {}) },
    payments: [{ method: 'other', amount, date, description: payLabel(ev.payment_type) }],
    notes: `מספר עסקה ב-Payhip: ${ev.id}`,
  };
  const line = { description, quantity: '1', unitPrice: amount };
  if (variant === 'lines') draft.lines = [{ ...line, kind: 'service' }];
  else draft.receiptDetailLines = [line];
  return draft;
}

async function aluf(env, method, path, body, idem) {
  const r = await fetch(`${env.ALUFFIM_BASE || API}/v1/businesses/${env.ALUFFIM_BUSINESS_ID}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${env.ALUFFIM_API_KEY}`,
      'content-type': 'application/json',
      ...(idem ? { 'idempotency-key': idem } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try { data = await r.json(); } catch (e) { /* תשובה בלי JSON */ }
  return { status: r.status, ok: r.ok, data };
}

const errText = (res) => {
  const e = res.data && (res.data.error || res.data);
  return `${res.status} ${JSON.stringify(e || '').slice(0, 400)}`;
};

async function save(env, id, rec) {
  rec.updated = new Date().toISOString();
  await env.KABALOT.put(`tx:${id}`, JSON.stringify(rec), { expirationTtl: KEEP });
  return rec;
}

async function handlePaid(env, ev) {
  const id = String(ev.id);
  const prev = JSON.parse((await env.KABALOT.get(`tx:${id}`)) || 'null');
  if (prev && prev.stage === 'issued') {
    if (!prev.sent) await trySend(env, id, prev);
    return json({ ok: true, already: true });
  }
  const amount = Number(ev.price);
  const rec = prev || { id, email: ev.email || '', amount, currency: ev.currency, created: new Date().toISOString() };
  rec.items = (ev.items || []).map((i) => i.product_name).join(' + ');

  if (!Number.isInteger(amount) || amount <= 0) {
    await save(env, id, { ...rec, stage: 'skipped', note: 'סכום אפס – אין קבלה' });
    return json({ ok: true, skipped: 'zero' });
  }
  if (String(ev.currency || '').toUpperCase() !== 'ILS') {
    await save(env, id, { ...rec, stage: 'manual', note: `מטבע ${ev.currency} – להפיק ידנית` });
    return json({ ok: true, manual: 'currency' });
  }

  const date = todayIL();
  const docId = await uuidFrom(`payhip:${id}`);
  rec.docId = docId;

  let draft = null;
  let last = null;
  for (const variant of ['detail', 'lines']) {
    last = await aluf(env, 'PUT', `/documents/${docId}`, buildDraft(ev, date, variant), await uuidFrom(`draft:${variant}:${id}:${date}`));
    if (last.ok) { draft = last.data && last.data.data; rec.variant = variant; break; }
    if (![400, 422].includes(last.status)) break;
  }
  if (!draft) {
    await save(env, id, { ...rec, stage: 'error', note: `טיוטה נדחתה: ${errText(last)}` });
    // 200 ולא שגיאה: אחרי הרבה כשלונות Payhip מוחק את ה-webhook (קרה 22.12.2026). הניסיון החוזר אצלנו (scheduled).
    return json({ ok: false, step: 'draft', queued: true });
  }

  const gross = draft.totals && Number.isInteger(draft.totals.gross) ? draft.totals.gross : amount;
  const iss = await aluf(env, 'POST', `/documents/${docId}/issue`, { expectedGross: gross, documentDate: date, mode: 'real' }, await uuidFrom(`issue:${id}:${date}`));
  if (!iss.ok) {
    await save(env, id, { ...rec, stage: 'error', note: `הפקה נדחתה: ${errText(iss)}` });
    return json({ ok: false, step: 'issue', queued: true });
  }
  const doc = (iss.data && iss.data.data && iss.data.data.document) || {};
  rec.stage = 'issued';
  rec.number = doc.number || null;
  rec.note = '';
  await save(env, id, rec);
  await trySend(env, id, rec);
  return json({ ok: true, number: rec.number, sent: !!rec.sent });
}

// שליחה ללקוח: פתוחה רק אם המפתח נוצר עם אפשרות השליחה. אם לא – הקבלה כבר מופקת, והשליחה מהאתר של אלופים.
async function trySend(env, id, rec) {
  if (!rec.email) return;
  rec.sends = (rec.sends || 0) + 1;
  // אלופים מחזירים למסמך המופק מזהה משלהם, שונה מזה ששלחנו ב-PUT. שליחה לפי המזהה שלנו נדחית (DOCUMENT_NOT_ISSUED, 22.12.2026).
  if (!rec.sendId) {
    const g = await aluf(env, 'GET', `/documents/${rec.docId}`);
    const d = (g.data && g.data.data && (g.data.data.document || g.data.data)) || {};
    if (g.ok && d.id && d.number) rec.sendId = d.id;
  }
  const s = await aluf(env, 'POST', `/documents/${rec.sendId || rec.docId}/send-to-customer`, {}, await uuidFrom(`send:${id}:${rec.sends}`));
  rec.sent = s.ok;
  rec.sendNote = s.ok ? '' : `שליחה לא בוצעה: ${errText(s)}`;
  // הניסיון החוזר רץ ברקע: החזר שנרשם בינתיים לא נדרס
  const cur = JSON.parse((await env.KABALOT.get(`tx:${id}`)) || 'null');
  if (cur && cur.refund) rec.refund = cur.refund;
  await save(env, id, rec);
}

// החזר כספי: דרך מפתח אי אפשר לבטל מסמך, לכן רק רושמים שצריך טיפול ידני באתר של אלופים.
async function handleRefund(env, ev) {
  const id = String(ev.id);
  const prev = JSON.parse((await env.KABALOT.get(`tx:${id}`)) || 'null') || { id, email: ev.email || '', amount: Number(ev.price) };
  prev.refund = { amount: Number(ev.amount_refunded || 0), date: ev.date_refunded || null, handled: false };
  await save(env, id, prev);
  return json({ ok: true, refund: 'manual' });
}

// ---------- סימון הקונה בגיליון הלידים (28.12.2026) ----------
// השרת שולח לסקריפט רק nonce חד-פעמי; הסקריפט חוזר אלינו ל-/buycheck ומקבל את המייל והמוצר (בלי סוד משותף).
// הרישום נשמר במפתח נפרד buy:<עסקה>, כדי לא להתנגש בכתיבות של הקבלה. רק מכירות חדשות: אין השלמה למפרע.
const NONCE_TTL = 600;

const saveBuy = (env, b) =>
  env.KABALOT.put(`buy:${b.id}`, JSON.stringify(b), { expirationTtl: KEEP, metadata: { state: b.state } });

export function buyRecord(ev) {
  const items = Array.isArray(ev.items) ? ev.items : [];
  const keys = items.map((i) => String(i.product_key || String(i.product_permalink || '').split('/').pop() || '')).filter(Boolean);
  // Payhip שולח את המחיר באגורות
  return { id: String(ev.id), email: String(ev.email || '').trim(), keys, price: Number(ev.price || 0) / 100, state: 'pending', tries: 0 };
}

async function markOne(env, b) {
  if (!env.LEADS_URL) return false;
  const n = crypto.randomUUID().replace(/-/g, '');
  await env.KABALOT.put(`mk:${n}`, b.id, { expirationTtl: NONCE_TTL });
  b.tries = (b.tries || 0) + 1;
  b.note = '';
  try {
    const r = await fetch(env.LEADS_URL, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `_buy=${n}` });
    const t = (await r.text()).trim();
    if (/^(marked:\d+|skip)$/.test(t)) Object.assign(b, { state: 'done', result: t });
    else b.note = `${r.status} ${t.slice(0, 80)}`;
  } catch (e) { b.note = String(e && e.message).slice(0, 200); }
  await saveBuy(env, b);
  return b.state === 'done';
}

async function queueBuyer(env, ev) {
  const old = JSON.parse((await env.KABALOT.get(`buy:${ev.id}`)) || 'null');
  if (old && old.state === 'done') return;
  const b = old || buyRecord(ev);
  if (!b.email) return;
  if (!old) await saveBuy(env, b);
  await markOne(env, b);
}

export async function retryMarks(env, max = 2, skip = '') {
  const list = await env.KABALOT.list({ prefix: 'buy:', limit: 1000 });
  let tried = 0;
  let marked = 0;
  for (const k of list.keys) {
    if (tried >= max) break;
    if ((k.metadata && k.metadata.state) !== 'pending' || k.name === `buy:${skip}`) continue;
    const b = JSON.parse((await env.KABALOT.get(k.name)) || 'null');
    if (!b || b.state !== 'pending' || b.tries >= 100) continue;
    tried++;
    if (await markOne(env, b)) marked++;
  }
  return { tried, marked };
}

async function buyCheck(env, n) {
  const id = /^[0-9a-f]{32}$/.test(n) ? await env.KABALOT.get(`mk:${n}`) : null;
  if (!id) return json({ ok: false }, 404);
  await env.KABALOT.delete(`mk:${n}`); // חד-פעמי
  const b = JSON.parse((await env.KABALOT.get(`buy:${id}`)) || 'null');
  if (!b) return json({ ok: false }, 404);
  return json({ ok: true, id: b.id, email: b.email, keys: b.keys, price: b.price });
}

// ניסיון חוזר לעסקאות שנשארו ב-error. אותו מזהה מסמך כמו בניסיון הראשון, כך שלא נוצרת קבלה כפולה;
// מסמך שכבר הופק ביד מהטיוטה רק נרשם, בלי לשלוח שוב. מעט בכל ריצה (מגבלת הקריאות של Cloudflare).
const RETRY_V = 3;

export async function retryPending(env, max = 4) {
  const list = await env.KABALOT.list({ prefix: 'tx:', limit: 200 });
  let done = 0;
  let issued = 0;
  for (const k of list.keys) {
    if (done >= max) break;
    const rec = JSON.parse((await env.KABALOT.get(k.name)) || 'null');
    if (!rec || rec.refund || !rec.docId) continue;
    // קבלה שהופקה ולא נשלחה (האלופים עוד ראו אותה כטיוטה): עוד עד שלושה ניסיונות שליחה
    if (rec.stage === 'issued') {
      if (rec.sent === false && rec.email && (rec.sends || 0) < 6) { done++; await trySend(env, String(rec.id), rec); if (rec.sent) issued++; }
      continue;
    }
    if (rec.stage !== 'error') continue;
    if (!Number.isInteger(rec.amount) || rec.amount <= 0 || String(rec.currency || '').toUpperCase() !== 'ILS') continue;
    // v: מעלים אחרי תיקון בבקשה, כדי שעסקאות שכבר נוסו ינוסו שוב מיד
    if (rec.v === RETRY_V && ((rec.tries || 0) >= 12 || (rec.triedAt && Date.now() - Date.parse(rec.triedAt) < 3600e3))) continue;
    rec.v = RETRY_V;
    done++;
    rec.tries = (rec.tries || 0) + 1;
    rec.triedAt = new Date().toISOString();
    await retryOne(env, rec);
    if (JSON.parse(await env.KABALOT.get(k.name)).stage === 'issued') issued++;
  }
  return { tried: done, issued };
}

async function retryOne(env, rec) {
  const id = String(rec.id);
  const date = todayIL();
  const have = await aluf(env, 'GET', `/documents/${rec.docId}`);
  const old = have.ok && have.data && have.data.data && (have.data.data.document || have.data.data);
  if (old && old.number) return save(env, id, { ...rec, stage: 'issued', number: old.number, sent: true, note: 'הופקה ידנית קודם' });

  const ev = { id, price: rec.amount, email: rec.email, items: [{ product_name: rec.items }] };
  let draft = null;
  let last = null;
  for (const variant of ['detail', 'lines']) {
    const body = buildDraft(ev, date, variant);
    body.payments[0].date = todayIL(new Date(rec.created)); // יום התשלום בפועל, לא יום ההפקה
    last = await aluf(env, 'PUT', `/documents/${rec.docId}`, body, await uuidFrom(`redraft:${variant}:${id}:${date}:${rec.tries}`));
    if (last.ok) { draft = last.data && last.data.data; rec.variant = variant; break; }
    if (![400, 422].includes(last.status)) break;
  }
  if (!draft) return save(env, id, { ...rec, stage: 'error', note: `טיוטה נדחתה: ${errText(last)}` });
  const gross = draft.totals && Number.isInteger(draft.totals.gross) ? draft.totals.gross : rec.amount;
  const iss = await aluf(env, 'POST', `/documents/${rec.docId}/issue`, { expectedGross: gross, documentDate: date, mode: 'real' }, await uuidFrom(`reissue:${id}:${date}:${rec.tries}`));
  if (!iss.ok) return save(env, id, { ...rec, stage: 'error', note: `הפקה נדחתה: ${errText(iss)}` });
  const doc = (iss.data && iss.data.data && iss.data.data.document) || {};
  Object.assign(rec, { stage: 'issued', number: doc.number || null, note: '' });
  await save(env, id, rec);
  return trySend(env, id, rec);
}

async function status(env) {
  const list = await env.KABALOT.list({ prefix: 'tx:', limit: 200 });
  const rows = [];
  for (const k of list.keys) rows.push(JSON.parse((await env.KABALOT.get(k.name)) || '{}'));
  rows.sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
  const mask = (e) => String(e || '').replace(/^(.).*(@.*)$/, '$1***$2');
  return json({
    ready: !!(env.ALUFFIM_API_KEY && env.ALUFFIM_BUSINESS_ID && env.PAYHIP_API_KEY),
    count: rows.length,
    problems: rows.filter((r) => r.stage === 'error' || r.stage === 'manual' || (r.refund && !r.refund.handled)).length,
    rows: rows.map((r) => ({ ...r, email: mask(r.email) })),
  });
}

// סודות שנשמרו דרך PowerShell עלולים להתחיל בתו נסתר (BOM) או להסתיים בירידת שורה: מנקים לפני כל שימוש.
const clean = (v) => (v == null ? v : String(v).replace(/^﻿/, '').trim());

const cleanEnv = (rawEnv) => {
  const env = { ...rawEnv };
  for (const k of ['ALUFFIM_API_KEY', 'ALUFFIM_BUSINESS_ID', 'PAYHIP_API_KEY', 'ADMIN_KEY']) env[k] = clean(rawEnv[k]);
  return env;
};

export default {
  // אין cron (בחשבון החינמי כל 5 המקומות תפוסים): ניסיון חוזר רץ אחרי כל מכירה, ובקריאה ל-POST /retry.
  async fetch(req, rawEnv, ctx) {
    const env = cleanEnv(rawEnv);
    const url = new URL(req.url);
    if (req.method === 'GET' && url.pathname === '/') return json({ ok: true, name: 'kelim-kabalot-auto' });
    if (req.method === 'GET' && url.pathname === '/matzav') {
      if (!env.ADMIN_KEY || !safeEq(req.headers.get('x-admin-key') || '', env.ADMIN_KEY)) return json({ ok: false }, 403);
      return status(env);
    }
    // רק עם nonce חד-פעמי שהשרת עצמו שלח לסקריפט הלידים דקות קודם
    if (req.method === 'GET' && url.pathname === '/buycheck') return buyCheck(env, url.searchParams.get('n') || '');
    // פתוח בלי מפתח: נוגע רק בעסקאות שכבר נכשלו או שעוד לא סומנו. סקריפט הלידים קורא לזה פעם ביום.
    if (req.method === 'POST' && url.pathname === '/retry') {
      if (!env.ALUFFIM_API_KEY || !env.ALUFFIM_BUSINESS_ID) return json({ ok: false }, 503);
      const marks = await retryMarks(env, 10);
      return json({ ok: true, ...(await retryPending(env)), marks });
    }
    if (req.method !== 'POST' || url.pathname !== '/payhip') return json({ ok: false }, 404);
    if (!env.ALUFFIM_API_KEY || !env.ALUFFIM_BUSINESS_ID || !env.PAYHIP_API_KEY) return json({ ok: false, error: 'not_configured' }, 503);

    let ev;
    try { ev = await req.json(); } catch (e) { return json({ ok: false }, 400); }
    if (!ev || !ev.id || !safeEq(String(ev.signature || ''), await sha256hex(env.PAYHIP_API_KEY))) return json({ ok: false }, 403);

    try {
      if (ev.type === 'paid') {
        // הסימון רץ ברקע גם אם הפקת הקבלה נופלת
        if (ctx) ctx.waitUntil(queueBuyer(env, ev).then(() => retryMarks(env, 1, String(ev.id))).catch((e) => console.log('buyer mark', e && e.message)));
        const res = await handlePaid(env, ev);
        if (ctx) ctx.waitUntil(retryPending(env, 2).catch(() => {}));
        return res;
      }
      if (ev.type === 'refunded') return await handleRefund(env, ev);
      return json({ ok: true, ignored: ev.type });
    } catch (e) {
      const old = JSON.parse((await env.KABALOT.get(`tx:${ev.id}`)) || 'null') || {};
      await save(env, String(ev.id), { ...old, id: String(ev.id), stage: old.stage === 'issued' ? 'issued' : 'error', note: `תקלה: ${String(e && e.message).slice(0, 300)}` });
      return json({ ok: false }, 500);
    }
  },
};
