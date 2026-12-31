// הזמנת הקראה בקולו של גילעד רחמים – Cloudflare Worker + D1. מחובר ל-/kelim/tochen/hakraa/hazmana/.
// תשלום ידני (ביט), כל טקסט באישור, ההפקה במחשב של גילעד. ה-Worker לא מקריא כלום.
//
// ציבורי:
//   GET  /p/<token>                       -> נגן להטמעה באתר הלקוח; /m/<token>/a.mp3|srt|mp4 הקבצים (R2)
//   GET  /config                          -> מחירים, מפתח Turnstile
//   POST /order  {kind,title,text,name,phone,use,partner,coupon,code,agree,ts}  -> {no,code,pages,price,...}
//   POST /status {code}                   -> {balance,expires,partner,orders}   בלי טקסטים ובלי טלפון
//   POST /apikey {code, cap, revoke}      -> {key}   מפתח API נפרד (מוצג פעם אחת), עם תקרת עמודים; revoke מבטל את כולם
// API לתוכנות ולסוכנים (כותרת Authorization: Bearer <מפתח>), מתועד ב-/kelim/tochen/hakraa/hazmana/api/:
//   POST /api/orders {text,title,use}     -> {no,pages,price,status}
//   GET  /api/orders/<no>                 -> {no,status,pages,price,paid,url,srt}
// ניהול (כותרת X-Admin-Key):
//   GET  /admin/list[?all=1]              -> ההזמנות (בלי הטקסט)
//   GET  /admin/text?no=                  -> הטקסט של הזמנה
//   POST /admin/act {no, do, ...}         do: approve | reject{reason} | paid | unpaid | url{url} | price{price}
//                                             | partner{on} | balance{balance,expires?} | newcode | delete
// cron יומי: מחיקת טקסטים 90 יום אחרי שההזמנה נסגרה, ניקוי מוני קצב.
import { playerPage } from './player.js';
import { textIsClean } from './moderate.js';

export const CFG = {
  pageWords: 250, trialPages: 2, page: 5, pagePartner: 3,
  pack: 180, packPartner: 90, packPages: 120, packDays: 365,
  maxChars: 60000, keepDays: 90, apiCap: 40, apiCapMax: 500,
};
const ORIGINS = ['https://hakelim.com', 'https://www.hakelim.com', 'https://gilad-rachamim.github.io'];
const LIM = { fixIp: 15, autoAll: 40, orderIp: 8, orderAll: 150, statusIp: 120, adminFailIp: 20, apiOrder: 20, apiGet: 500, keyIp: 5 };   // ליום
const DAY = 86400000;

export function countWords(text) {
  const clean = String(text || '').replace(/[֑-ֽֿ-ׇ]/g, '').replace(/־/g, ' ');
  let n = 0;
  for (const t of clean.split(/\s+/)) if (/[\p{L}\p{N}]/u.test(t)) n += Math.ceil(t.length / 15);   // רצף ארוך בלי רווחים לא נספר כמילה אחת
  return n;
}
export const countPages = words => Math.ceil(words / CFG.pageWords);

export function priceOf(kind, pages, partner, free) {
  if (kind === 'package') return partner ? CFG.packPartner : CFG.pack;
  if (kind === 'balance') return 0;
  return Math.max(0, pages - free) * (partner ? CFG.pagePartner : CFG.page);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = corsHeaders(origin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try { res = await route(req, env); }
    catch (e) { console.log('err', e && e.message); res = json({ error: 'שגיאה פנימית, נסו שוב' }, 500); }
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};

// בלי cron (מכסת החשבון מלאה): רץ עם רשימת הניהול, שסקריפט ההפקה קורא כל כמה דקות
async function cleanup(env) {
  const old = Date.now() - CFG.keepDays * DAY;
  await env.DB.batch([
    env.DB.prepare("UPDATE orders SET text='' WHERE text!='' AND status IN ('done','rejected') AND closed>0 AND closed<?").bind(old),
    env.DB.prepare('DELETE FROM limits WHERE day<?').bind(day(Date.now() - 2 * DAY)),
  ]);
}

async function route(req, env) {
  const url = new URL(req.url), p = url.pathname, m = req.method;
  if (p === '/' || p === '/ping') return json({ ok: true, name: 'kelim-hakraa-order' });
  const media = p.match(/^\/m\/([a-f0-9]{32})\/a\.(mp3|srt|mp4)$/);
  if (media && (m === 'GET' || m === 'HEAD')) return serveMedia(req, env, media[1], media[2], url.searchParams.has('dl'));
  const play = p.match(/^\/p\/([a-f0-9]{32})$/);
  if (play && m === 'GET') return servePlayer(env, play[1]);
  if (p === '/config' && m === 'GET') return json({ ...CFG, turnstile: env.TURNSTILE_SITEKEY || '' });
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const iph = (await sha(ip + '|' + day() + '|' + (env.ADMIN_KEY || 'salt'))).slice(0, 16);   // לא שומרים כתובת רשת
  if (p.startsWith('/admin/')) {
    if (!env.ADMIN_KEY || req.headers.get('X-Admin-Key') !== env.ADMIN_KEY) {
      if (!(await hit(env, 'admin:' + iph, LIM.adminFailIp))) return json({ error: 'יותר מדי ניסיונות' }, 429);
      return json({ error: 'forbidden' }, 403);
    }
    if (p === '/admin/upload' && m === 'PUT') return adminUpload(req, env, url);
    if (p === '/admin/list' && m === 'GET') return adminList(env, url.searchParams.get('all') === '1');
    if (p === '/admin/text' && m === 'GET') {
      const r = await env.DB.prepare('SELECT title,text,fixes FROM orders WHERE id=?').bind(+url.searchParams.get('no')).first();
      return r ? json(r) : json({ error: 'אין הזמנה כזאת' }, 404);
    }
    if (p === '/admin/act' && m === 'POST') { const b = await readJson(req); return b ? adminAct(env, b) : bad(); }
    return json({ error: 'not found' }, 404);
  }
  if (p.startsWith('/api/')) return api(req, env, p, m, iph);
  if (m !== 'POST') return json({ error: 'not found' }, 404);
  const b = await readJson(req);
  if (!b) return bad();
  if (p === '/status') {
    if (!(await hit(env, 'st:' + iph, LIM.statusIp))) return json({ error: 'יותר מדי בדיקות היום, נסו מחר' }, 429);
    return status(env, b);
  }
  if (p === '/order') return order(env, b, iph, ip);
  if (p === '/fix') {
    if (!(await hit(env, 'fix:' + iph, LIM.fixIp))) return json({ error: 'יותר מדי דיווחים היום, נסו מחר' }, 429);
    return report(env, b);
  }
  if (p === '/apikey') {
    if (!(await hit(env, 'key:' + iph, LIM.keyIp))) return json({ error: 'יותר מדי בקשות היום' }, 429);
    return apiKey(env, b);
  }
  return json({ error: 'not found' }, 404);
}

async function order(env, b, iph, ip) {
  if (!(await turnstileOk(env, b.ts, ip))) return json({ error: 'אימות האבטחה נכשל. רעננו את הדף ונסו שוב' }, 403);
  const kind = ['page', 'package', 'balance'].includes(b.kind) ? b.kind : 'page';
  const text = String(b.text || '').trim(), title = String(b.title || '').trim().slice(0, 80);
  const name = String(b.name || '').trim().slice(0, 60), phone = normPhone(b.phone);
  const use = ['private', 'content', 'commercial'].includes(b.use) ? b.use : 'private';
  if (!b.agree) return json({ error: 'צריך לאשר את תנאי השימוש' }, 400);
  if (!name) return json({ error: 'כתבו שם' }, 400);
  if (!phone) return json({ error: 'כתבו מספר טלפון תקין' }, 400);
  if (text.length > CFG.maxChars) return json({ error: 'הטקסט ארוך מדי. פצלו לכמה הזמנות' }, 400);
  const words = countWords(text), pages = countPages(words);
  if (kind !== 'package' && !words) return json({ error: 'הדביקו את הטקסט להקראה' }, 400);

  let code = normCode(b.code), cust = code ? await customer(env, code) : null;
  if (code && !cust) return json({ error: 'הקוד לא נמצא. בדקו שהעתקתם את כולו, או מחקו אותו' }, 400);
  if (kind === 'balance') {
    if (!cust) return json({ error: 'להזמנה מהחבילה צריך את הקוד שלכם' }, 400);
    if (cust.expires < Date.now()) return json({ error: 'החבילה לא פעילה. אפשר להזמין חבילה חדשה או לפי עמוד' }, 400);
    if (cust.balance < pages) return json({ error: `נשארו בחבילה ${cust.balance} עמודים, והטקסט הוא ${pages}` }, 400);
  }
  if (!(await hit(env, 'o:' + iph, LIM.orderIp)) || !(await hit(env, 'o:all', LIM.orderAll)))
    return json({ error: 'הגענו למספר הבקשות של היום. נסו מחר' }, 429);

  if (!cust) {
    code = newCode();
    await env.DB.prepare('INSERT INTO customers(code_hash,created,partner,balance,expires) VALUES(?,?,0,0,0)')
      .bind(await sha(code), Date.now()).run();
    cust = await customer(env, code);
  }
  // מכסת חינם: פעם בחודש לכל מספר טלפון (נשמרת רק טביעה שלו), רק בהזמנה לפי עמוד
  const phash = await hmac(env.ADMIN_KEY || 'salt', phone);
  let free = 0;
  if (kind === 'page') {
    const r = await env.DB.prepare('INSERT OR IGNORE INTO trials(phone_hash,created) VALUES(?,?)').bind(phash + '|' + day().slice(0, 7), Date.now()).run();
    if (r.meta.changes) free = Math.min(pages, CFG.trialPages);
  }
  const price = priceOf(kind, pages, cust.partner, free);
  const no = await insertOrder(env, { code_hash: cust.code_hash, kind, title, text, words, pages, free, price, name, phone, phash, use,
    askPartner: b.partner, askCoupon: b.coupon, askVideo: b.video });
  const auto = await autoApprove(env, no);
  await notify(env, `🎙️ הזמנת הקראה #${no}: ${kind === 'package' ? 'חבילה' : kind === 'balance' ? 'מהחבילה' : 'לפי עמוד'}, ${pages} עמ', ${price} ₪${b.partner ? ', מבקש מחיר שותף' : ''}${b.coupon ? ', מבקש קופון' : ''}${b.video ? ', מבקש סרטון' : ''}${state(auto, words)}`);
  return json({ no, code, kind, words, pages, free, price });
}

async function status(env, b) {
  const code = normCode(b.code), cust = code ? await customer(env, code) : null;
  if (!cust) return json({ error: 'הקוד לא נמצא' }, 404);
  const r = await env.DB.prepare('SELECT * FROM orders WHERE code_hash=? ORDER BY id DESC LIMIT 50').bind(cust.code_hash).all();
  return json({
    balance: cust.expires > Date.now() ? cust.balance : 0, expires: cust.expires, partner: !!cust.partner,
    orders: r.results.map(o => ({
      no: o.id, created: o.created, kind: o.kind, title: o.title, pages: o.pages, free: o.free, price: o.price,
      status: o.status, paid: !!o.paid, reason: o.reason,
      ...links(o),
    })),
  });
}
const HTTPS = /^https:\/\/[^\s"'<>]+$/;

// דיווח על טעויות הגייה: זוגות "המילה – איך אומרים". נשמר להזמנה ומגיע לגילעד.
async function report(env, b) {
  const code = normCode(b.code), cust = code ? await customer(env, code) : null;
  const o = cust && await env.DB.prepare('SELECT id,status FROM orders WHERE id=? AND code_hash=?').bind(+b.no, cust.code_hash).first();
  if (!o || o.status !== 'done') return json({ error: 'אפשר לדווח רק על הזמנה מוכנה שלכם' }, 404);
  const fixes = String(b.fixes || '').split('\n').map(l => l.split('=').map(x => x.trim()))
    .filter(p => p.length === 2 && p[0] && p[1] && p[0].length <= 40 && p[1].length <= 40).slice(0, 30);
  if (!fixes.length) return json({ error: 'כתבו בכל שורה: המילה = איך אומרים אותה' }, 400);
  await env.DB.prepare('UPDATE orders SET fixes=? WHERE id=?').bind(JSON.stringify(fixes), o.id).run();
  await notify(env, `✏️ תיקוני הגייה להזמנה #${o.id}:\n${fixes.map(p => p.join(' = ')).join('\n')}\nלהפקה מחדש: https://hakelim.com/kelim/tochen/hakraa/hazmana/nihul/`);
  return json({ ok: true, count: fixes.length });
}

async function apiKey(env, b) {
  const code = normCode(b.code), cust = code ? await customer(env, code) : null;
  if (!cust) return json({ error: 'הקוד לא נמצא' }, 404);
  if (b.revoke) {
    await env.DB.prepare('UPDATE apikeys SET revoked=1 WHERE code_hash=?').bind(cust.code_hash).run();
    return json({ ok: true });
  }
  const n = Math.round(+b.cap) || CFG.apiCap;
  if (n < 1 || n > CFG.apiCapMax) return json({ error: `תקרת עמודים בין 1 ל-${CFG.apiCapMax}` }, 400);
  const key = 'hk_' + newCode().replace(/-/g, '');
  await env.DB.prepare('INSERT INTO apikeys(key_hash,code_hash,cap,used,revoked,created) VALUES(?,?,?,0,0,?)')
    .bind(await sha(key), cust.code_hash, n, Date.now()).run();
  return json({ key, cap: n });
}

async function api(req, env, p, m, iph) {
  const key = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const k = key ? await env.DB.prepare('SELECT * FROM apikeys WHERE key_hash=? AND revoked=0').bind(await sha(key)).first() : null;
  if (!k) {
    if (!(await hit(env, 'apibad:' + iph, LIM.adminFailIp))) return json({ error: 'too many attempts' }, 429);
    return json({ error: 'invalid or revoked API key' }, 401);
  }
  const one = p.match(/^\/api\/orders\/(\d+)$/);
  if (one && m === 'GET') {
    if (!(await hit(env, 'ag:' + k.key_hash, LIM.apiGet))) return json({ error: 'rate limit' }, 429);
    const o = await env.DB.prepare('SELECT * FROM orders WHERE id=? AND code_hash=?').bind(+one[1], k.code_hash).first();
    if (!o) return json({ error: 'not found' }, 404);
    return json({ no: o.id, status: o.status, pages: o.pages, price: o.price, paid: !!o.paid, reason: o.reason,
      ...links(o) });
  }
  if (p !== '/api/orders' || m !== 'POST') return json({ error: 'not found' }, 404);
  const b = await readJson(req);
  if (!b) return json({ error: 'bad JSON' }, 400);
  const text = String(b.text || '').trim(), words = countWords(text), pages = countPages(words);
  if (!words || text.length > CFG.maxChars) return json({ error: 'text is required, up to ' + CFG.maxChars + ' characters' }, 400);
  if (!(await hit(env, 'ao:' + k.key_hash, LIM.apiOrder))) return json({ error: 'rate limit' }, 429);
  const cust = await env.DB.prepare('SELECT * FROM customers WHERE code_hash=?').bind(k.code_hash).first();
  const who = await env.DB.prepare('SELECT name,phone,phone_hash FROM orders WHERE code_hash=? ORDER BY id DESC LIMIT 1').bind(k.code_hash).first();
  // תקרת המפתח: תופסים את העמודים בעדכון מותנה אחד
  const c = await env.DB.prepare('UPDATE apikeys SET used=used+? WHERE key_hash=? AND used+?<=cap').bind(pages, k.key_hash, pages).run();
  if (!c.meta.changes) return json({ error: `page cap of this key reached (${k.used}/${k.cap} used, text is ${pages})` }, 403);
  const kind = cust.expires > Date.now() && cust.balance >= pages ? 'balance' : 'page';
  const price = priceOf(kind, pages, cust.partner, 0);
  const no = await insertOrder(env, { code_hash: k.code_hash, kind, title: String(b.title || '').slice(0, 80), text, words, pages, free: 0, price,
    name: who?.name || '', phone: who?.phone || '', phash: who?.phone_hash || '', use: ['private', 'content', 'commercial'].includes(b.use) ? b.use : 'content' });
  const auto = await autoApprove(env, no);
  await notify(env, `🤖 הזמנת הקראה #${no} דרך API: ${pages} עמ', ${price} ₪${state(auto, words)}`);
  return json({ no, status: auto ? 'approved' : 'new', kind, pages, price });
}

// טקסט נקי מאושר לבד ועובר להפקה. כל ספק (או תקלה) – נשאר 'new' ומחכה לגילעד.
async function autoApprove(env, no) {
  if (!env.AI || env.AUTO === '0') return false;
  const o = await env.DB.prepare('SELECT text,status FROM orders WHERE id=?').bind(no).first();
  if (!o || o.status !== 'new' || !o.text) return false;
  if (!(await hit(env, 'auto:all', LIM.autoAll)) || !(await textIsClean(env.AI, o.text))) return false;
  return (await adminAct(env, { no, do: 'approve' })).ok;
}
const state = (auto, words) => !words ? '' : auto ? ' · ✅ אושר לבד' : ' · ⚠️ מחכה לאישור שלך: https://hakelim.com/kelim/tochen/hakraa/hazmana/nihul/';

async function insertOrder(env, o) {
  const r = await env.DB.prepare(
    `INSERT INTO orders(code_hash,created,kind,title,text,words,pages,free,price,status,paid,url,srt,name,phone,phone_hash,use,ask_partner,ask_coupon,reason,credited,closed,token,video,ask_video)
     VALUES(?,?,?,?,?,?,?,?,?,'new',0,'','',?,?,?,?,?,?,'',0,0,?,'',?)`)
    .bind(o.code_hash, Date.now(), o.kind, o.title, o.text, o.words, o.pages, o.free, o.price, o.name, o.phone, o.phash, o.use,
      o.askPartner ? 1 : 0, o.askCoupon ? 1 : 0, newToken(), o.askVideo ? 1 : 0).run();
  return r.meta.last_row_id;
}

const released = o => o.status === 'done' && !!o.url && (o.price === 0 || !!o.paid);

async function adminList(env, all) {
  await cleanup(env);
  const r = await env.DB.prepare(
    `SELECT o.id AS no,o.created,o.kind,o.title,o.words,o.pages,o.free,o.price,o.status,o.paid,o.url,o.fixes,o.redo,o.name,o.phone,o.use,
            o.ask_partner,o.ask_coupon,o.ask_video,o.reason,o.srt,o.video,o.token,c.partner,c.balance,c.expires, length(o.text) AS len
     FROM orders o JOIN customers c ON c.code_hash=o.code_hash
     ${all ? '' : "WHERE o.status IN ('new','approved') OR o.fixes IS NOT NULL OR (o.paid=0 AND o.price>0 AND o.status!='rejected')"}
     ORDER BY o.id DESC LIMIT 300`).all();
  return json({ items: r.results });
}

async function adminAct(env, b) {
  const db = env.DB, o = await db.prepare('SELECT * FROM orders WHERE id=?').bind(+b.no).first();
  if (!o) return json({ error: 'אין הזמנה כזאת' }, 404);
  const now = Date.now(), run = (sql, ...a) => db.prepare(sql).bind(...a).run();
  const no = msg => json({ error: msg }, 409);

  if (b.do === 'approve') {
    // קודם תופסים את ההזמנה, כדי ששתי לחיצות לא יורידו פעמיים מהיתרה
    const c = await run("UPDATE orders SET status='approved' WHERE id=? AND status='new'", o.id);
    if (!c.meta.changes) return no('ההזמנה כבר טופלה');
    if (o.kind !== 'page' && o.pages > 0) {
      const d = await run('UPDATE customers SET balance=balance-? WHERE code_hash=? AND balance>=? AND expires>?', o.pages, o.code_hash, o.pages, now);
      if (!d.meta.changes) {
        await run("UPDATE orders SET status='new' WHERE id=?", o.id);
        return no('אין מספיק עמודים בחבילה. בחבילה חדשה – סמנו קודם "שולם"');
      }
    }
  } else if (b.do === 'reject') {
    const c = await run("UPDATE orders SET status='rejected', reason=?, closed=? WHERE id=? AND status=?", String(b.reason || '').slice(0, 300), now, o.id, o.status);
    if (!c.meta.changes || o.status === 'rejected') return no('ההזמנה כבר טופלה');
    if (o.status !== 'new' && o.kind !== 'page' && o.pages > 0)
      await run('UPDATE customers SET balance=balance+? WHERE code_hash=?', o.pages, o.code_hash);
    if (o.free > 0) await run('DELETE FROM trials WHERE phone_hash=?', o.phone_hash + '|' + day(o.created).slice(0, 7));   // מכסת החודש לא נוצלה
  } else if (b.do === 'paid') {
    await run('UPDATE orders SET paid=1 WHERE id=?', o.id);
    if (o.kind === 'package') {
      const c = await run('UPDATE orders SET credited=1 WHERE id=? AND credited=0', o.id);
      if (c.meta.changes)
        await run('UPDATE customers SET balance=(CASE WHEN expires>? THEN balance ELSE 0 END)+?, expires=? WHERE code_hash=?',
          now, CFG.packPages, now + CFG.packDays * DAY, o.code_hash);
      if (!o.pages) await run("UPDATE orders SET status='done', closed=? WHERE id=? AND status='new'", now, o.id);   // חבילה בלי טקסט: אין מה להפיק
      else await autoApprove(env, o.id);
    }
  } else if (b.do === 'unpaid') {
    if (o.credited) return no('החבילה כבר זוכתה. תקנו את היתרה ידנית');
    await run('UPDATE orders SET paid=0 WHERE id=?', o.id);
  } else if (b.do === 'redo') {
    if (o.status !== 'done' || !o.fixes) return no('אין תיקונים להזמנה הזאת');
    await run('UPDATE orders SET redo=1 WHERE id=?', o.id);
  } else if (b.do === 'srt') {
    const u = String(b.url || '').trim().slice(0, 500);
    if (u && !HTTPS.test(u)) return no('הקישור צריך להתחיל ב-https://');
    await run('UPDATE orders SET srt=? WHERE id=?', u, o.id);
  } else if (b.do === 'url') {
    const u = String(b.url || '').trim().slice(0, 500);
    if (!HTTPS.test(u)) return no('הקישור צריך להתחיל ב-https://');
    const c = await run("UPDATE orders SET url=?, status='done', closed=? WHERE id=? AND status IN ('approved','done')", u, now, o.id);
    if (!c.meta.changes) return no('קודם מאשרים את הטקסט');
  } else if (b.do === 'price') {
    const n = Math.round(+b.price);
    if (!(n >= 0 && n <= 100000) || o.paid) return no(o.paid ? 'כבר שולם' : 'מחיר לא תקין');
    await run('UPDATE orders SET price=? WHERE id=?', n, o.id);
  } else if (b.do === 'partner') {
    const on = b.on ? 1 : 0;
    await run('UPDATE customers SET partner=? WHERE code_hash=?', on, o.code_hash);
    if (!o.paid) await run('UPDATE orders SET price=? WHERE id=?', priceOf(o.kind, o.pages, on, o.free), o.id);
  } else if (b.do === 'balance') {
    const n = Math.round(+b.balance);
    if (!(n >= 0 && n <= 10000)) return no('יתרה לא תקינה');
    await run('UPDATE customers SET balance=?, expires=CASE WHEN expires>? THEN expires ELSE ? END WHERE code_hash=?',
      n, now, now + CFG.packDays * DAY, o.code_hash);
  } else if (b.do === 'newcode') {
    const code = newCode(), h = await sha(code);
    await db.batch([
      db.prepare('UPDATE customers SET code_hash=? WHERE code_hash=?').bind(h, o.code_hash),
      db.prepare('UPDATE orders SET code_hash=? WHERE code_hash=?').bind(h, o.code_hash),
      db.prepare('UPDATE apikeys SET revoked=1 WHERE code_hash=?').bind(o.code_hash),
    ]);
    await log(env, o.id, b.do);
    return json({ ok: true, code });
  } else if (b.do === 'delete') {   // לבקשת הלקוח: הטקסט והפרטים נמחקים, נשאר רק רישום הסכום
    if (o.token) await env.MEDIA.delete(Object.keys(TYPES).map(x => `${o.token}/a.${x}`));
    await run("UPDATE orders SET text='', title='', name='', phone='', srt='', url='', video='', token='' WHERE id=?", o.id);
  } else return bad();
  await log(env, o.id, b.do);
  return json({ ok: true });
}

const TYPES = { mp3: 'audio/mpeg', srt: 'text/plain; charset=utf-8', mp4: 'video/mp4' };
const COL = { mp3: 'url', srt: 'srt', mp4: 'video' };
const MAX_UPLOAD = 95 * 1024 * 1024;

// מה שהלקוח רואה: רק אחרי שההזמנה שוחררה. הנגן קיים רק לקובץ שיושב אצלנו.
function links(o) {
  if (!released(o)) return { url: '', srt: '', video: '', embed: '' };
  const own = !!o.token && o.url.endsWith(`/m/${o.token}/a.mp3`);
  return { url: o.url, srt: o.srt, video: o.video || '', embed: own ? o.url.replace(`/m/${o.token}/a.mp3`, `/p/${o.token}`) : '' };
}

async function adminUpload(req, env, url) {
  const type = url.searchParams.get('type');
  const o = await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(+url.searchParams.get('no')).first();
  if (!o) return json({ error: 'אין הזמנה כזאת' }, 404);
  if (!Object.hasOwn(TYPES, type) || !o.token) return bad();
  if (o.status !== 'approved' && o.status !== 'done') return json({ error: 'קודם מאשרים את הטקסט' }, 409);
  const size = +req.headers.get('Content-Length');
  if (!size || size > MAX_UPLOAD) return json({ error: 'קובץ ריק או גדול מ-95MB' }, 413);
  await env.MEDIA.put(`${o.token}/a.${type}`, req.body, { httpMetadata: { contentType: TYPES[type] } });
  const link = `${url.origin}/m/${o.token}/a.${type}`;
  // רק קובץ השמע סוגר את ההזמנה
  await env.DB.prepare(`UPDATE orders SET ${COL[type]}=?${type === 'mp3' ? ", status='done', redo=0, fixes=NULL, closed=?" : ''} WHERE id=?`)
    .bind(...(type === 'mp3' ? [link, Date.now(), o.id] : [link, o.id])).run();
  await log(env, o.id, 'upload-' + type);
  return json({ ok: true, url: link });
}

const byToken = (env, token) => env.DB.prepare('SELECT * FROM orders WHERE token=?').bind(token).first();

async function serveMedia(req, env, token, type, dl) {
  const o = await byToken(env, token);
  if (!o || !released(o)) return json({ error: 'not found' }, 404);
  const asked = req.headers.get('Range');
  const obj = await env.MEDIA.get(`${token}/a.${type}`, asked ? { range: req.headers } : {});
  if (!obj) return json({ error: 'not found' }, 404);
  const h = new Headers({ 'Content-Type': TYPES[type], 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=3600',
    'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' });
  if (dl) h.set('Content-Disposition', `attachment; filename="hakraa-${o.id}.${type}"`);
  let status = 200, length = obj.size;
  if (asked && obj.range) {
    const from = obj.range.suffix !== undefined ? Math.max(0, obj.size - obj.range.suffix) : obj.range.offset || 0;
    length = obj.range.suffix !== undefined ? obj.size - from : obj.range.length ?? obj.size - from;
    h.set('Content-Range', `bytes ${from}-${from + length - 1}/${obj.size}`);
    status = 206;
  }
  h.set('Content-Length', String(length));
  return new Response(req.method === 'HEAD' ? null : obj.body, { status, headers: h });
}

async function servePlayer(env, token) {
  const o = await byToken(env, token);
  const ok = o && released(o) && o.url.endsWith(`/m/${token}/a.mp3`);
  return new Response(playerPage(ok ? { title: o.title, token, srt: !!o.srt } : null), {
    status: ok ? 200 : 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self'; connect-src 'self'" },
  });
}

const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');

const log = (env, no, act) => env.DB.prepare('INSERT INTO actions(t,order_id,act) VALUES(?,?,?)').bind(Date.now(), no, act).run();
const customer = async (env, code) => env.DB.prepare('SELECT * FROM customers WHERE code_hash=?').bind(await sha(code)).first();

async function hit(env, k, max) {
  const r = await env.DB.prepare(
    'INSERT INTO limits(k,day,n) VALUES(?,?,1) ON CONFLICT(k,day) DO UPDATE SET n=n+1 RETURNING n').bind(k, day()).first();
  return r.n <= max;
}

async function turnstileOk(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return env.DEV === '1';   // בלי סוד – רק בבדיקה מקומית
  if (!token) return false;
  const f = new FormData();
  f.append('secret', env.TURNSTILE_SECRET); f.append('response', String(token)); f.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: f });
  return !!(await r.json()).success;
}

async function notify(env, text) {
  if (!env.HUB || !env.HUB_SECRET) return;
  try {
    await env.HUB.fetch('https://gilad-hub/pc/send', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Hub-Secret': env.HUB_SECRET }, body: JSON.stringify({ bot: 'hub', text }) });
  } catch (e) { console.log('notify', e && e.message); }
}

export function normPhone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('972')) d = '0' + d.slice(3);
  return d.length >= 9 && d.length <= 15 ? d : '';
}
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 32 תווים, בלי 0/O/1/I
function newCode() {
  const a = crypto.getRandomValues(new Uint8Array(26));   // 130 ביט
  return Array.from(a, x => ABC[x & 31]).join('').replace(/(.{5})(?=.)/g, '$1-');
}
function normCode(v) {
  const s = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length === 26 ? s.replace(/(.{5})(?=.)/g, '$1-') : (s ? 'X' : '');
}
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('');
}
async function hmac(key, s) { return sha(key + '|phone|' + s); }
function day(t) { return new Date(t || Date.now()).toISOString().slice(0, 10); }
function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); }
function bad() { return json({ error: 'בקשה לא תקינה' }, 400); }
async function readJson(req) {
  try { const t = await req.text(); if (t.length > CFG.maxChars * 4) return null; const o = JSON.parse(t); return o && typeof o === 'object' ? o : null; }
  catch { return null; }
}
function corsHeaders(origin, env) {
  const ok = ORIGINS.includes(origin) || (env.DEV === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  return { 'Access-Control-Allow-Origin': ok ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,X-Admin-Key,Authorization', 'Vary': 'Origin' };
}
