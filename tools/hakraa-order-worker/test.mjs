// בדיקה מקצה לקצה מול Worker מקומי (ראו wrangler.toml). API=... KEY=... node test.mjs
import assert from 'node:assert/strict';
import { countWords, countPages, priceOf } from './order-worker.js';
const API = process.env.API || 'http://127.0.0.1:8798', KEY = process.env.KEY || 'test';

assert.equal(countWords('שָׁלוֹם עוֹלָם – על־ידי'), 4);
assert.equal(countWords('א'.repeat(3000)), 200);
assert.equal(countPages(251), 2);
assert.equal(priceOf('page', 5, false, 2), 15);
assert.equal(priceOf('page', 5, true, 0), 15);
assert.equal(priceOf('package', 0, true, 0), 90);

async function call(path, body, admin) {
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
    headers: admin ? { 'X-Admin-Key': KEY } : {} });
  return { code: r.status, ...(await r.json()) };
}
const act = (no, d, x) => call('/admin/act', { no, do: d, ...x }, true);
const words = n => Array(n).fill('מילה').join(' ');
const phone = '050' + String(Date.now()).slice(-7);

// לפי עמוד: ניסיון, אישור, קישור מוסתר עד תשלום
const o = await call('/order', { kind: 'page', title: 'בדיקה', text: words(700), name: 'בודק', phone, agree: true });
assert.equal(o.code, o.code); assert.equal(o.pages, 3); assert.equal(o.free, 2); assert.equal(o.price, 5);
const again = await call('/order', { kind: 'page', text: words(100), name: 'בודק', phone, agree: true });
assert.equal(again.free, 0, 'חינם פעם בחודש לטלפון'); assert.equal(again.price, 5);
assert.equal((await act(o.no, 'url', { url: 'https://example.com/a.mp3' })).code, 409);
assert.equal((await act(o.no, 'approve')).ok, true);
assert.equal((await act(o.no, 'approve')).code, 409);
assert.equal((await act(o.no, 'url', { url: 'javascript:alert(1)' })).code, 409);
assert.equal((await act(o.no, 'url', { url: 'https://example.com/a.mp3' })).ok, true);
let s = await call('/status', { code: o.code });
assert.equal(s.orders[0].url, '', 'לא משחררים לפני תשלום');
await act(o.no, 'paid');
s = await call('/status', { code: o.code.toLowerCase().replace(/-/g, '') });
assert.equal(s.orders[0].url, 'https://example.com/a.mp3');
assert.equal(JSON.stringify(s).includes(phone), false); assert.equal(JSON.stringify(s).includes('מילה'), false);

// חבילה: זיכוי פעם אחת, הורדה באישור, החזרה בדחייה
const p = await call('/order', { kind: 'package', name: 'בודק', phone, agree: true });
assert.equal(p.price, 180);
await act(p.no, 'paid'); await act(p.no, 'paid');
assert.equal((await call('/status', { code: p.code })).balance, 120);
const q = await call('/order', { kind: 'balance', code: p.code, text: words(600), name: 'בודק', phone, agree: true });
assert.equal(q.price, 0); assert.equal(q.pages, 3);
assert.equal((await call('/status', { code: p.code })).balance, 120, 'יורד רק באישור');
await act(q.no, 'approve'); await act(q.no, 'approve');
assert.equal((await call('/status', { code: p.code })).balance, 117);
await act(q.no, 'reject', { reason: 'בדיקה' });
assert.equal((await call('/status', { code: p.code })).balance, 120);
assert.equal((await act(q.no, 'reject')).code, 409);
await act(p.no, 'balance', { balance: 2 });
assert.equal((await call('/order', { kind: 'balance', code: p.code, text: words(600), name: 'ב', phone, agree: true })).code, 400);
await act(p.no, 'balance', { balance: 120 });

// הרשאות וקלט
assert.equal((await call('/admin/list')).code, 403);
assert.equal((await call('/status', { code: 'AAAA' })).code, 404);
assert.equal((await call('/order', { kind: 'page', text: 'שלום', name: 'ב', phone })).code, 400, 'בלי אישור תנאים');
assert.ok((await call('/admin/list?all=1', null, true)).items.length >= 4);
// API לסוכנים: מפתח נפרד, תקרה, ביטול
const k = await call('/apikey', { code: p.code, cap: 3 });
assert.ok(k.key.startsWith('hk_'));
const bearer = async (path, body, key = k.key) => {
  const r = await fetch(API + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { Authorization: 'Bearer ' + key } });
  return { code: r.status, ...(await r.json()) };
};
const a1 = await bearer('/api/orders', { text: words(500), title: 'api' });
assert.equal(a1.pages, 2); assert.equal(a1.price, 0); assert.equal(a1.status, 'new');
assert.equal((await bearer('/api/orders', { text: words(500) })).code, 403, 'תקרת המפתח');
assert.equal((await bearer('/api/orders/' + a1.no)).url, '');
await act(a1.no, 'approve'); await act(a1.no, 'srt', { url: 'https://example.com/a.srt' }); await act(a1.no, 'url', { url: 'https://example.com/a.mp3' });
const done = await bearer('/api/orders/' + a1.no);
assert.equal(done.url, 'https://example.com/a.mp3'); assert.equal(done.srt, 'https://example.com/a.srt');
assert.equal((await bearer('/api/orders/' + o.no)).code, 404, 'לא רואים הזמנות של אחרים');
await call('/apikey', { code: p.code, revoke: true });
assert.equal((await bearer('/api/orders/' + a1.no)).code, 401);

// קבצים, נגן והטמעה
const m = await call('/order', { kind: 'page', title: '<b>נגן</b>', text: words(100), name: 'בודק', phone: '052' + String(Date.now()).slice(-7), agree: true, video: true });
assert.equal(m.price, 0);
const up = (no, type, body) => fetch(`${API}/admin/upload?no=${no}&type=${type}`, { method: 'PUT', body, headers: { 'X-Admin-Key': KEY } });
assert.equal((await up(m.no, 'mp3', 'x')).status, 409, 'בלי אישור טקסט');
await act(m.no, 'approve');
assert.equal((await up(m.no, 'exe', 'x')).status, 400);
assert.equal((await up(m.no, 'mp3', '0123456789')).status, 200);
assert.equal((await up(m.no, 'srt', '1\n00:00:00,000 --> 00:00:01,000\nשלום\n')).status, 200);
const got = (await call('/status', { code: m.code })).orders[0];
assert.ok(got.embed.includes('/p/'));
const part = await fetch(got.url, { headers: { Range: 'bytes=2-5' } });
assert.equal(part.status, 206); assert.equal(await part.text(), '2345'); assert.equal(part.headers.get('Content-Range'), 'bytes 2-5/10');
const tail = await fetch(got.url, { headers: { Range: 'bytes=-3' } });
assert.equal(await tail.text(), '789');
assert.equal((await fetch(got.url + '?dl=1')).headers.get('Content-Disposition').includes('attachment'), true);
const page = await (await fetch(got.embed)).text();
assert.ok(page.includes('&#60;b&#62;') && !page.includes('<b>נגן'));
await act(m.no, 'delete');
assert.equal((await fetch(got.url)).status, 404); assert.equal((await fetch(got.embed)).status, 404);

console.log('OK: הכול עבר');
