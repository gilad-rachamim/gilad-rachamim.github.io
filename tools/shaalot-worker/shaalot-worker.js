// "שאלה או תגובה" – פניות פרטיות מהמאמרים האישיים. שום דבר לא מתפרסם אוטומטית.
//   GET  /public?page           -> {items:[{q,a}]}  רק מה שגילעד לחץ "לפרסם"; בלי כינוי ובלי מייל
//   POST /admin/pub {no, q, a} , POST /admin/unpub {no}   (פרסום רק לפנייה עם הסכמה)
//   POST /admin/draft {no, q, a}  נוסח מוצע (Claude שומר לבקשת גילעד); לא מתפרסם בלי לחיצה שלו
//   POST /send {text, nick, email, ok, page, hp} -> {ok}
//   GET  /mailcheck?no&n        -> {ok, board}   רק לסקריפט המיילים (nonce חד-פעמי); אין בתשובה תוכן הפנייה
//   GET  /luach                 -> הלוח הפרטי (המפתח אחרי #, לא נשלח לשרת בכתובת)
//   GET  /admin/list , POST /admin/set {no, done} , POST /admin/del {no}     (כותרת X-Admin-Key)
// מייל: ה-Worker מבקש מסקריפט הלידים, והסקריפט שולח רק לגילעד. תוכן הפנייה לא יוצא במייל.
const ORIGINS = ['https://hakelim.com', 'https://www.hakelim.com'];
const PAGES = ['zchuyot-nechei-tzahal', 'halom-krav', 'bniti-bli-lehiyot-metachnet', 'eich-lachsoch-kesef', 'lama-livchor', 'hatmada', 'triggerim', 'zugiut-post-trauma', 'busha', 'atzlanut', 'bitachon-atzmi', 'chemla-atzmit', 'shchika', 'kishalon'];
const LIM = { IP: 5, ALL: 40 };   // ליום

export default {
  async fetch(req, env) {
    const url = new URL(req.url), cors = corsHeaders(req.headers.get('Origin') || '');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      if (url.pathname === '/' || url.pathname === '/ping') res = json({ ok: true, name: 'kelim-shaalot', v: 1 });
      else if (url.pathname === '/luach') res = new Response(BOARD_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
      else if (url.pathname.startsWith('/admin/') && (!env.ADMIN_KEY || req.headers.get('X-Admin-Key') !== env.ADMIN_KEY)) res = json({ error: 'forbidden' }, 403);
      else {
        const ip = req.headers.get('CF-Connecting-IP') || 'x';
        const iph = (await sha(ip + '|' + day() + '|' + (env.ADMIN_KEY || 'salt'))).slice(0, 16);   // לא שומרים כתובת רשת
        const r = await box(env).fetch('https://do' + url.pathname + url.search, {
          method: req.method, headers: { 'X-Iph': iph, 'X-Self': url.origin }, body: req.method === 'POST' ? (await req.text()).slice(0, 20000) : undefined });
        res = new Response(r.body, r);
      }
    } catch (e) { res = json({ error: 'שגיאה פנימית' }, 500); }
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};
function box(env) { return env.BOX.get(env.BOX.idFromName('box')); }

export class Box {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.s = ctx.storage; }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname;
    let b = {};
    if (req.method === 'POST') { try { b = JSON.parse(await req.text() || '{}') || {}; } catch (e) { return json({ error: 'בקשה לא תקינה' }, 400); } }
    if (p === '/send' && req.method === 'POST') return this.add(b, req.headers.get('X-Iph') || 'x');
    if (p === '/mailcheck') return this.mailcheck(url.searchParams);
    if (p === '/public') return this.publicList(url.searchParams.get('page'));
    if (p === '/admin/pub' && req.method === 'POST') {
      const r = await this.get(b.no);
      if (!r) return json({ error: 'not found' }, 404);
      if (!r.ok || !PAGES.includes(r.page)) return json({ error: 'אין הסכמה לפרסום' }, 400);
      const q = clean(b.q, 2000, true), a = clean(b.a, 4000, true);
      if (q.length < 4) return json({ error: 'חסר נוסח' }, 400);
      r.pub = { q, a, t: (r.pub && r.pub.t) || Date.now() };
      await this.s.put('r:' + pad(r.no), r);
      return json({ ok: true });
    }
    if (p === '/admin/draft' && req.method === 'POST') {
      const r = await this.get(b.no);
      if (!r) return json({ error: 'not found' }, 404);
      if (!r.ok) return json({ error: 'אין הסכמה לפרסום' }, 400);
      r.draft = { q: clean(b.q, 2000, true), a: clean(b.a, 4000, true) };
      await this.s.put('r:' + pad(r.no), r);
      return json({ ok: true });
    }
    if (p === '/admin/unpub' && req.method === 'POST') {
      const r = await this.get(b.no);
      if (!r) return json({ error: 'not found' }, 404);
      delete r.pub;
      await this.s.put('r:' + pad(r.no), r);
      return json({ ok: true });
    }
    if (p === '/admin/list') return json({ items: (await this.all()).map(({ nonce, ...r }) => r) });
    if (p === '/admin/set' && req.method === 'POST') { const r = await this.get(b.no); if (!r) return json({ error: 'not found' }, 404); r.done = !!b.done; await this.s.put('r:' + pad(r.no), r); return json({ ok: true }); }
    if (p === '/admin/del' && req.method === 'POST') { await this.s.delete('r:' + pad(parseInt(b.no, 10))); return json({ ok: true }); }
    return json({ error: 'not found' }, 404);
  }

  async publicList(page) {
    const items = (await this.all()).filter(r => r.pub && r.ok && r.page === page).sort((x, y) => y.pub.t - x.pub.t).slice(0, 50);
    return json({ items: items.map(r => ({ q: r.pub.q, a: r.pub.a })) });
  }

  get(no) { return this.s.get('r:' + pad(parseInt(no, 10))); }
  async all() { return [...(await this.s.list({ prefix: 'r:', reverse: true, limit: 500 })).values()]; }
  async bump(key, max) {            // מונה יומי; true = עבר את התקרה
    const k = 'rl:' + day() + ':' + key, n = ((await this.s.get(k)) || 0) + 1;
    await this.s.put(k, n);
    return n > max;
  }

  async add(b, iph) {
    if (b.hp) return json({ ok: true });                                          // בוט
    const text = clean(b.text, 2000, true);
    if (text.length < 4) return json({ error: 'כתבו בכמה מילים את השאלה או התגובה.' }, 400);
    const email = clean(b.email, 120).toLowerCase();
    if (email && !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(email)) return json({ error: 'כתובת המייל לא נראית תקינה. אפשר לתקן, או להשאיר ריק.' }, 400);
    if (await this.bump('q:' + iph, LIM.IP)) return json({ error: 'כבר קיבלתי מכם כמה פניות היום. אפשר לשלוח עוד מחר.' }, 429);
    if (await this.bump('q:all', LIM.ALL)) return json({ error: 'הגיעו היום הרבה מאוד פניות. נסו שוב מחר.' }, 429);
    const no = ((await this.s.get('n')) || 0) + 1;
    const r = { no, t: Date.now(), text, nick: clean(b.nick, 40), email, ok: b.ok === true, page: PAGES.includes(b.page) ? b.page : '',
      done: false, mail: 'wait', nonce: crypto.randomUUID() };
    await this.s.put({ n: no, ['r:' + pad(no)]: r });
    await this.s.setAlarm(Date.now() + 3600000);   // בדיקה שהמייל יצא (מכסת ה-cron בחשבון מלאה)
    this.ctx.waitUntil(this.mail(r));
    return json({ ok: true });
  }

  async mail(r) {
    if (!this.env.MAIL_URL) return;
    try {
      const body = new URLSearchParams({ _sh: '1', no: String(r.no), n: r.nonce });
      await (await fetch(this.env.MAIL_URL, { method: 'POST', body, redirect: 'follow' })).text();
    } catch (e) { /* ה-cron ינסה שוב */ }
  }

  async mailcheck(q) {
    const r = await this.get(q.get('no'));
    if (!r || r.mail !== 'wait' || r.nonce !== q.get('n')) return json({ ok: false });
    r.mail = 'sent';
    await this.s.put('r:' + pad(r.no), r);
    return json({ ok: true, board: 'https://kelim-shaalot.gilad4049.workers.dev/luach#k=' + encodeURIComponent(this.env.ADMIN_KEY || '') });
  }

  async alarm() {
    const today = day(), old = await this.s.list({ prefix: 'rl:', limit: 1000 });   // מונים של ימים קודמים
    const del = [...old.keys()].filter(k => !k.startsWith('rl:' + today + ':'));
    for (let i = 0; i < del.length; i += 120) await this.s.delete(del.slice(i, i + 120));
    const waiting = (await this.all()).filter(r => r.mail === 'wait' && Date.now() - r.t < 3 * 86400000).slice(0, 10);
    for (const r of waiting) await this.mail(r);
    if (waiting.length) await this.s.setAlarm(Date.now() + 3600000);
  }
}

function clean(s, max, lines) {
  s = String(s || '').replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ');
  return s.replace(lines ? /\n{3,}/g : /\s+/g, lines ? '\n\n' : ' ').trim().slice(0, max);
}
function pad(n) { return String(n).padStart(6, '0'); }
function day() { return new Date().toISOString().slice(0, 10); }
function corsHeaders(origin) {
  const h = { 'Vary': 'Origin' };
  if (ORIGINS.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type, X-Admin-Key';
  }
  return h;
}
function json(obj, status = 200) { return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); }
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// הלוח הפרטי. תוכן הפניות נכנס ל-DOM רק דרך textContent.
const BOARD_HTML = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>שאלות ותגובות מהמאמרים</title>
<style>body{font-family:Arial,sans-serif;background:#eef4ff;color:#12213f;margin:0;padding:1rem;max-width:40rem;margin-inline:auto}
h1{font-size:1.35rem}.c{background:#fff;border:1px solid #b8c6e0;border-radius:14px;padding:.9rem 1rem;margin:.8rem 0}.c.done{opacity:.55}textarea{display:block;width:100%;box-sizing:border-box;min-height:6rem;font:inherit;padding:.55rem;border-radius:10px;border:1px solid #4a5a82;margin:.25rem 0 .6rem}.pub{color:#0a6b34;font-weight:700}
.m{font-size:.9rem;color:#4a5a82}.t{white-space:pre-wrap;overflow-wrap:anywhere;font-size:1.1rem;line-height:1.6}
button,input{font:inherit;padding:.55rem .9rem;border-radius:10px;border:1px solid #4a5a82;background:#fff;color:#12213f;margin-inline-end:.4rem}</style></head><body>
<h1>שאלות ותגובות מהמאמרים</h1><div id="o">טוען…</div>
<script>
(function(){
var o=document.getElementById('o'),m=location.hash.match(/k=([^&]+)/),key='';
try{if(m){localStorage.setItem('shk',decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname);}key=localStorage.getItem('shk')||'';}catch(e){if(m)key=decodeURIComponent(m[1]);}
function el(tag,cls,text){var x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x;}
function call(path,body){return fetch(path,{method:body?'POST':'GET',headers:{'X-Admin-Key':key},body:body?JSON.stringify(body):undefined}).then(function(r){if(!r.ok)throw r.status;return r.json();});}
function publisher(r){
  var w=el('div');
  if(r.pub)w.appendChild(el('p','pub','🌍 מתפרסם עכשיו באתר, מתחת למאמר'));
  var s=r.pub||r.draft;
  if(!r.pub&&r.draft)w.appendChild(el('p','pub','✍️ נוסח מוצע מחכה לאישור שלך. אפשר לערוך לפני הפרסום.'));
  w.appendChild(el('div','m','הנוסח שיופיע באתר (להוריד פרטים מזהים):'));
  var q=el('textarea');q.value=s?s.q:r.text;w.appendChild(q);
  w.appendChild(el('div','m','התשובה שלך (לא חובה):'));
  var a=el('textarea');a.value=s?s.a:'';w.appendChild(a);
  var go=el('button','',r.pub?'לעדכן באתר':'לפרסם');
  go.onclick=function(){if(confirm('לפרסם באתר, בעילום שם?'))call('/admin/pub',{no:r.no,q:q.value,a:a.value}).then(load).catch(function(){alert('לא הצלחתי לפרסם. נסו שוב.');});};
  w.appendChild(go);
  if(r.pub){var u=el('button','','להוריד מהאתר');u.onclick=function(){call('/admin/unpub',{no:r.no}).then(load);};w.appendChild(u);}
  return w;
}
function load(){call('/admin/list').then(function(j){
  o.textContent='';if(!j.items.length)o.textContent='אין עדיין פניות.';
  j.items.forEach(function(r){
    var c=el('div','c'+(r.done?' done':''));
    c.appendChild(el('div','m',r.no+' · '+new Date(r.t).toLocaleString('he-IL')+' · '+r.page));
    c.appendChild(el('p','t',r.text));
    c.appendChild(el('div','m',(r.nick||'בלי כינוי')+(r.email?' · '+r.email:'')+' · '+(r.ok?'✅ מותר לפרסם בעילום שם':'⛔ לא לפרסם')));
    if(r.ok&&r.page)c.appendChild(publisher(r));
    var p=el('p'),d=el('button','',r.done?'להחזיר לפתוחות':'טופל'),x=el('button','','למחוק');
    d.onclick=function(){call('/admin/set',{no:r.no,done:!r.done}).then(load);};
    x.onclick=function(){if(confirm('למחוק לתמיד את פנייה '+r.no+'?'))call('/admin/del',{no:r.no}).then(load);};
    p.appendChild(d);p.appendChild(x);c.appendChild(p);o.appendChild(c);
  });
}).catch(function(){o.textContent='צריך לפתוח את הלוח מהקישור שבמייל.';});}
load();
})();
<\/script></body></html>`;
