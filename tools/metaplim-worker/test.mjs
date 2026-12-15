// בדיקות לשרת המטפלים – מדמה Durable Object בזיכרון, בלי wrangler ובלי רשת.
import worker, { Metaplim, LIM } from './metaplim-worker.js';
class Store {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? structuredClone(this.m.get(k)) : undefined; }
  async put(k, v) { if (typeof k === 'object') { for (const [a, b] of Object.entries(k)) this.m.set(a, structuredClone(b)); } else this.m.set(k, structuredClone(v)); }
  async delete(k) { (Array.isArray(k) ? k : [k]).forEach(x => this.m.delete(x)); }
  async list({ prefix = '', limit = 1000, reverse = false } = {}) {
    const a = [...this.m].filter(([k]) => k.startsWith(prefix)).sort(([x], [y]) => (x < y ? -1 : 1));
    if (reverse) a.reverse();
    return new Map(a.slice(0, limit));
  }
}
const alerts = [], pending = [];
const env = { ADMIN_KEY: 'adm', HUB_SECRET: 's', HUB: { fetch: async (u, o) => { alerts.push(JSON.parse(o.body).text); return new Response('{"ok":true}'); } } };
const ctx = { storage: new Store(), waitUntil: p => pending.push(p) };
const obj = new Metaplim(ctx, env);
env.LIST = { idFromName: () => 1, get: () => ({ fetch: (u, o) => obj.fetch(new Request(u, o)) }) };
let ip = '1.1.1.1';
async function call(path, data, headers = {}) {
  const r = await worker.fetch(new Request('https://w' + path, { method: data ? 'POST' : 'GET', body: data ? JSON.stringify(data) : undefined,
    headers: Object.assign({ 'CF-Connecting-IP': ip, Origin: 'https://hakelim.com' }, headers) }), env);
  const j = await r.json(); j._s = r.status; j._cors = r.headers.get('Access-Control-Allow-Origin');
  await Promise.all(pending.splice(0));
  return j;
}
let fails = 0, n = 0;
const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('FAIL ' + m + (x !== undefined ? ' → ' + JSON.stringify(x) : '')); } };
const A = { 'X-Admin-Key': 'adm' };
const G = { name: 'ד"ר ישראל ישראלי', role: 'פסיכולוג', phone: '02-1234567', area: 'ירושלים והסביבה', city: 'ירושלים', path: 'פרטי', price: '450 ₪', spec: 'EMDR', mod: true, online: false, why: 'הקשיב בסבלנות ועזר לי לישון שוב.' };

ok((await call('/ping'))._s === 200, 'ping');
ok((await call('/list'))._cors === 'https://hakelim.com', 'cors hakelim');
ok((await call('/list')).items.length === 0, 'starts empty');
ok((await call('/add', G, { Origin: 'https://evil.example' }))._s === 403, 'foreign origin cannot write');
ok((await call('/add', { ...G, hp: 'x' })).id === '0' && alerts.length === 0, 'honeypot');
for (const field of ['name', 'city', 'price', 'spec', 'why']) {
  for (const bad of ['http://x.co', 'www.spam', 'בקרו ב spam.com עכשיו', 'a.co.il', 't.me/abc', 'bit.ly/x', 'me@mail']) {
    const r = await call('/add', { ...G, [field]: 'טקסט ארוך מספיק ' + bad });
    ok(r._s === 400, 'link rejected in ' + field + ' ' + bad, r);
  }
}
ok((await call('/add', { ...G, why: 'תתקשרו אליי 050-1234567 ואספר' }))._s === 400, 'phone in text rejected');
ok((await call('/add', { ...G, phone: 'abc' }))._s === 400, 'bad phone');
ok((await call('/add', { ...G, role: 'קוסם' }))._s === 400, 'unknown role');
ok((await call('/add', { ...G, why: 'קצר' }))._s === 400, 'why too short');
ok((await call('/add', { ...G, name: 'אב' }))._s === 400, 'name too short');
ok(alerts.length === 0, 'rejected adds send no alert', alerts);
const a = await call('/add', { ...G, who: 'פלוני', email: 'x', extra: 1 });
ok(a._s === 200 && a.id, 'added', a);
ok(alerts.length === 1 && alerts[0].includes('ישראלי'), 'alert on add', alerts);
let pubList = (await call('/list')).items;
ok(pubList.length === 1 && pubList[0].phone === '02-1234567' && pubList[0].why === G.why, 'visible immediately', pubList);
ok(!('who' in pubList[0]) && !('rep' in pubList[0]) && !('hid' in pubList[0]), 'public fields only', pubList[0]);
const dump = JSON.stringify([...ctx.storage.m]);
ok(!dump.includes('1.1.1.1') && !dump.includes('פלוני'), 'no ip and no recommender stored');
ok((await call('/add', G))._s === 409, 'duplicate rejected');
ok((await call('/add', { ...G, why: G.why + ' ב' }))._s === 200, 'second add');
ok((await call('/add', { ...G, why: G.why + ' ג' }))._s === 200, 'third add');
ok((await call('/add', { ...G, why: G.why + ' ד' }))._s === 429, 'fourth add from same network blocked');
ok((await call('/list')).items[0].why.endsWith('ג'), 'newest first');
// דיווחים
ip = '2.2.2.2';
ok((await call('/report', { id: a.id }))._s === 200, 'report 1');
ok((await call('/report', { id: a.id })).dup === true, 'same reporter counted once');
// גם ביום אחר אותה רשת לא נספרת שוב (המפתח לא תלוי בתאריך)
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...x) { super(...(x.length ? x : [RealDate.now() + 2 * 864e5])); } static now() { return RealDate.now() + 2 * 864e5; } };
ok((await call('/report', { id: a.id })).dup === true, 'same reporter on another day counted once');
globalThis.Date = RealDate;
ip = '3.3.3.3';
ok((await call('/report', { id: a.id })).hidden === false, 'two reporters: still visible');
ip = '4.4.4.4';
ok((await call('/report', { id: a.id })).hidden === true, 'three reporters hide');
ok(!(await call('/list')).items.some(x => x.id === a.id), 'hidden from public');
ok(alerts.some(t => t.includes('הוסתרה')), 'alert on hide');
ok((await call('/report', { id: 'nope' }))._s === 404, 'report unknown');
// ניהול
ok((await call('/admin/list'))._s === 403, 'admin needs key');
ok((await call('/admin/del', { id: a.id }))._s === 403, 'delete needs key');
ok((await call('/admin/del', { id: a.id }, { 'X-Admin-Key': 'nope' }))._s === 403, 'wrong key');
const adm = await call('/admin/list', null, A);
ok(adm.items.length === 3 && adm.items.some(x => x.hid) && adm.alert.sent === true, 'admin list with hidden + alert status', adm);
ok((await call('/admin/show', { id: a.id }, A)).ok, 'restore');
ok((await call('/list')).items.some(x => x.id === a.id), 'visible again');
ok(![...ctx.storage.m.keys()].some(k => k.startsWith('rp:' + a.id)), 'report marks cleared');
ok((await call('/admin/del', { id: a.id }, A)).ok, 'delete');
ok((await call('/list')).items.length === 2, 'deleted');
// עריכה: רק הבעלים (מפתח) או מנהל; תואר חופשי ומקום טיפול
ip = '7.7.7.7';
const own = await call('/add', { ...G, name: 'עידו בדיקה', role: 'אחר', roleText: 'עובד סוציאלי קליני', place: 'בית הכרם', why: 'ממליץ בחום, מקשיב ומסביר.' });
ok(own._s === 200 && own.key && own.key.length >= 16, 'add returns owner key', own);
ok((await call('/add', { ...G, name: 'ללא תואר', role: 'אחר', why: 'ממליץ בחום, מקשיב ומסביר.' }))._s === 400, 'other needs roleText');
const pubOwn = (await call('/list')).items.find(x => x.id === own.id);
ok(pubOwn.roleText === 'עובד סוציאלי קליני' && pubOwn.place === 'בית הכרם', 'roleText and place public', pubOwn);
ok(!JSON.stringify(pubOwn).includes('kh') && !('key' in pubOwn), 'no key hash in public output');
const E = { ...G, name: 'עידו בדיקה', role: 'אחר', roleText: 'עובד סוציאלי קליני', place: 'בית הכרם', why: 'ממליץ בחום, מקשיב, מסביר ומתקן שגיאות.' };
ok((await call('/edit', { ...E, id: own.id }))._s === 403, 'edit without key forbidden');
ok((await call('/edit', { ...E, id: own.id, key: 'wrong' }))._s === 403, 'edit wrong key forbidden');
ok((await call('/edit', { ...E, id: a.id, key: own.key }))._s === 404 || (await call('/edit', { ...E, id: a.id, key: own.key }))._s === 403, 'key of another record does not work');
ok((await call('/edit', { ...E, id: own.id, key: own.key, why: 'ראו www.spam.com בבקשה' }))._s === 400, 'link rejected in edit');
const before = alerts.length;
ok((await call('/edit', { ...E, id: own.id, key: own.key })).ok, 'owner edit');
ok((await call('/list')).items.find(x => x.id === own.id).why.endsWith('שגיאות.'), 'edit visible');
ok(alerts.length === before + 1 && alerts[alerts.length - 1].includes('עודכנה'), 'alert on owner edit');
ok((await call('/admin/edit', { ...E, id: own.id, why: 'נערך על ידי מנהל, ארוך מספיק.' }))._s === 403, 'admin edit needs key');
ok((await call('/admin/edit', { ...E, id: own.id, why: 'נערך על ידי מנהל, ארוך מספיק.' }, A)).ok, 'admin edit');
ok((await call('/list')).items.find(x => x.id === own.id).why.startsWith('נערך על ידי מנהל'), 'admin edit visible');
ok((await call('/edit', { ...E, id: own.id, key: own.key })).ok, 'owner can still edit after admin');
ok((await call('/admin/del', { id: own.id }, A)).ok, 'cleanup');
// תקרה יומית כוללת
let last;
for (let i = 0; i <= LIM.ADD_ALL; i++) { ip = '9.9.' + i + '.1'; last = await call('/add', { ...G, why: 'המלצה מספר ' + i + ' ארוכה מספיק' }); if (last._s === 429) break; }
ok(last._s === 429, 'global daily cap', last);
console.log(fails ? `${fails}/${n} FAILED` : `PASS ${n}/${n}`);
process.exit(fails ? 1 : 0);
