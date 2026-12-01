// מטפלים מומלצים להלומי קרב (/kelim/tipul-post-trauma/) – Cloudflare Worker + Durable Object אחד (חינמי).
// המלצה עולה מיד, בלי אישור מראש. לא נשמר שום פרט על הממליץ: בלי שם, בלי כתובת רשת (רק טביעה מוצפנת להגבלת קצב ולדיווחים).
//
// ציבורי:
//   GET  /list                 -> {items:[...]}                     רק רשומות שלא הוסתרו
//   POST /add    {name, role, roleText, phone, area, city, place, path, price, spec, mod, online, why, hp} -> {id, key}
//   POST /edit   {id, key, ...אותם שדות}  עריכה על ידי מי שהוסיף (המפתח נשמר רק במכשיר שלו; בשרת רק טביעה)
//   POST /report {id}          -> {ok, hidden}                      3 מדווחים שונים = הרשומה מוסתרת
// ניהול (כותרת X-Admin-Key):
//   GET  /admin/list           -> הכול כולל מוסתרות, ומצב ההתראה האחרונה
//   POST /admin/del  {id}      מחיקה
//   POST /admin/edit {id, ...} עריכה של כל המלצה
//   POST /admin/show {id}      להחזיר רשומה שהוסתרה
const ORIGINS = ['https://gilad-rachamim.github.io', 'https://hakelim.com', 'https://www.hakelim.com'];
const SITE = 'https://hakelim.com';
const PAGE = '/kelim/tipul-post-trauma/';
export const META = {
  roles: ['פסיכיאטר', 'פסיכולוג', 'עובד סוציאלי', 'מטפל רגשי', 'מטפל EMDR', 'מטפל בגוף ונפש', 'מטפל זוגי / משפחתי', 'ייעוץ זכויות', 'אחר'],
  areas: ['ירושלים והסביבה', 'גוש דן', 'השרון', 'השפלה', 'הצפון', 'חיפה והקריות', 'הדרום', 'יהודה ושומרון'],
  paths: ['דרך אגף השיקום', 'קופת חולים', 'פרטי', 'עמותה', 'כמה דרכים'],
};
export const LIM = { ADD_IP: 3, ADD_ALL: 40, REPORT_IP: 10, EDIT_IP: 30, ITEMS: 1000 };   // ליום (ITEMS: תקרת רשומות)
export const REPORTS_HIDE = 3;
// קישורים ומיילים חסומים בכל שדה טקסט: זו ההגנה העיקרית מספאם כשאין אישור מראש
const LINK_RE = /(https?:|www\.|[a-z0-9֐-׿-]\s?\.\s?(com|co\.il|org|net|ly|me|il|io|info|app|biz|xyz|ru)(?![a-z])|\.co\.il|@)/i;
const LONGNUM_RE = /(\d[\s\-.]?){7,}/;

export default {
  async fetch(req, env) {
    const cors = corsHeaders(req.headers.get('Origin') || '', env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      const url = new URL(req.url);
      if (url.pathname === '/' || url.pathname === '/ping') res = json({ ok: true, name: 'kelim-metaplim', v: 1 });
      else {
        const admin = url.pathname.startsWith('/admin/');
        if (admin && (!env.ADMIN_KEY || req.headers.get('X-Admin-Key') !== env.ADMIN_KEY)) res = json({ error: 'forbidden' }, 403);
        else if (req.method === 'POST' && !admin && !cors['Access-Control-Allow-Origin']) res = json({ error: 'forbidden' }, 403);   // כתיבה רק מהאתר
        else {
          const ip = req.headers.get('CF-Connecting-IP') || 'x', salt = env.ADMIN_KEY || 'salt';
          const iph = (await sha(ip + '|' + day() + '|' + salt)).slice(0, 16);   // טביעה יומית להגבלת קצב
          const ipk = (await sha(ip + '|' + salt)).slice(0, 24);                  // בסיס לטביעה קבועה לכל רשומה (דיווחים)
          const r = await store(env).fetch('https://do' + url.pathname, {
            method: req.method, headers: { 'X-Iph': iph, 'X-Ipk': ipk }, body: req.method === 'POST' ? await req.text() : undefined });
          res = new Response(r.body, r);
        }
      }
    } catch (e) {
      res = json({ error: 'שגיאה פנימית' }, 500);
    }
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};
function store(env) { return env.LIST.get(env.LIST.idFromName('list')); }

export class Metaplim {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.s = ctx.storage; }

  async fetch(req) {
    const p = new URL(req.url).pathname, iph = req.headers.get('X-Iph') || 'x', ipk = req.headers.get('X-Ipk') || 'x';
    let b = null;
    if (req.method === 'POST') {
      b = await readJson(req);
      if (!b || typeof b !== 'object') return json({ error: 'בקשה לא תקינה' }, 400);
    }
    if ((await this.s.get('cron:day')) !== day()) { await this.s.put('cron:day', day()); await this.cleanup(); }   // בלי תזמון: ניקוי מונים בביקור הראשון ביום
    if (p === '/list' && req.method === 'GET') return json({ items: (await this.all()).filter(r => !r.hid).map(pub) });
    if (p === '/add' && b) return this.add(b, iph);
    if (p === '/report' && b) return this.report(b, iph, ipk);
    if (p === '/edit' && b) return this.edit(b, iph, false);
    if (p === '/admin/list') return json({ items: (await this.all()).map(r => Object.assign(pub(r), { hid: !!r.hid, rep: r.rep || 0 })), alert: (await this.s.get('alert:last')) || null });
    if (p === '/admin/del' && b) return this.del(b);
    if (p === '/admin/edit' && b) return this.edit(b, iph, true);
    if (p === '/admin/show' && b) return this.show(b);
    return json({ error: 'not found' }, 404);
  }

  async all() {   // מהחדשה לישנה (המפתח פותח בזמן)
    const m = await this.s.list({ prefix: 'r:', reverse: true, limit: LIM.ITEMS });
    return [...m.values()];
  }

  async bump(key, max) {            // מונה יומי; true = עבר את התקרה
    const k = 'rl:' + day() + ':' + key, n = ((await this.s.get(k)) || 0) + 1;
    await this.s.put(k, n);
    return n > max;
  }

  // בדיקת שדות משותפת להוספה ולעריכה. מחזיר {f} או {err}
  check(b) {
    const f = { name: clean(b.name, 60), roleText: clean(b.roleText, 40), city: clean(b.city, 40), place: clean(b.place, 60),
      price: clean(b.price, 40), spec: clean(b.spec, 100), why: clean(b.why, 500) };
    if (f.name.length < 3) return { err: 'כתבו את שם המטפל או המטפלת.' };
    if (!META.roles.includes(b.role)) return { err: 'בחרו תחום.' };
    if (b.role === 'אחר' && f.roleText.length < 2) return { err: 'בחרתם "אחר": כתבו מה התחום או התואר.' };
    if (f.why.length < 10) return { err: 'כתבו במשפט אחד למה אתם ממליצים.' };
    for (const v of Object.values(f)) {
      if (LINK_RE.test(v)) return { err: 'אי אפשר להכניס קישורים או כתובות מייל. מחקו אותם ונסו שוב.' };
      if (LONGNUM_RE.test(v)) return { err: 'מספרי טלפון כותבים רק בשדה הטלפון.' };
    }
    const phone = String(b.phone || '').trim();
    if (phone && (!/^[0-9+*\-\s]{3,20}$/.test(phone) || phone.replace(/\D/g, '').length < 3 || phone.replace(/\D/g, '').length > 13))
      return { err: 'בשדה הטלפון כותבים רק ספרות ומקפים.' };
    return { f: Object.assign(f, { role: b.role, phone, area: META.areas.includes(b.area) ? b.area : '', path: META.paths.includes(b.path) ? b.path : '',
      mod: !!b.mod, online: !!b.online }) };
  }

  async add(b, iph) {
    if (b.hp) return json({ id: '0', key: '' });                              // בוט
    const c = this.check(b);
    if (c.err) return json({ error: c.err }, 400);
    const all = await this.all();
    if (all.some(r => r.name === c.f.name && r.why === c.f.why)) return json({ error: 'ההמלצה הזאת כבר ברשימה.' }, 409);
    if (all.length >= LIM.ITEMS) return json({ error: 'הרשימה מלאה כרגע.' }, 429);
    if (await this.bump('a:' + iph, LIM.ADD_IP)) return json({ error: 'קיבלנו מכם כבר כמה המלצות היום. תודה! אפשר להמשיך מחר.' }, 429);
    if (await this.bump('a:all', LIM.ADD_ALL)) return json({ error: 'הגיעו היום הרבה המלצות. נסו שוב מחר.' }, 429);
    const t = Date.now(), id = t.toString(36).padStart(9, '0') + newId(5), key = newId(16);
    const r = Object.assign({ id, t, rep: 0, hid: false, kh: await sha(key) }, c.f);
    await this.s.put('r:' + id, r);
    this.ctx.waitUntil(this.alert('🆕 המלצה חדשה על מטפל (כבר באוויר): ' + r.name + ' · ' + (r.roleText || r.role) +
      (r.place || r.city || r.area ? ' · ' + (r.place || r.city || r.area) : '') + '\n' + r.why + (r.phone ? '\nטלפון: ' + r.phone : '')));
    return json({ id, key });
  }

  // עריכה: מי שהוסיף (עם המפתח שנשמר אצלו במכשיר) או מנהל. אותן בדיקות כמו בהוספה.
  async edit(b, iph, admin) {
    const id = clean(b.id, 20), r = await this.s.get('r:' + id);
    if (!r) return json({ error: 'ההמלצה לא נמצאה.' }, 404);
    if (!admin && (!b.key || !r.kh || r.kh !== await sha(String(b.key)))) return json({ error: 'אפשר לערוך רק מהמכשיר שבו הוספתם את ההמלצה.' }, 403);
    const c = this.check(b);
    if (c.err) return json({ error: c.err }, 400);
    if (!admin && await this.bump('e:' + iph, LIM.EDIT_IP)) return json({ error: 'עשיתם היום הרבה עריכות. אפשר להמשיך מחר.' }, 429);
    const nr = Object.assign({}, r, c.f, { edited: Date.now() });
    await this.s.put('r:' + id, nr);
    if (!admin) this.ctx.waitUntil(this.alert('✏️ המלצה עודכנה: ' + nr.name + ' · ' + (nr.roleText || nr.role) + '\n' + nr.why));
    return json({ ok: true });
  }

  async report(b, iph, ipk) {
    const id = clean(b.id, 20), r = await this.s.get('r:' + id);
    if (!r) return json({ error: 'ההמלצה לא נמצאה.' }, 404);
    const k = 'rp:' + id + ':' + (await sha(ipk + '|' + id)).slice(0, 24);   // מדווח אחד נספר פעם אחת לכל רשומה, תמיד
    if (await this.s.get(k)) return json({ ok: true, dup: true, hidden: !!r.hid });
    if (await this.bump('p:' + iph, LIM.REPORT_IP)) return json({ error: 'שלחתם היום הרבה דיווחים. אפשר להמשיך מחר.' }, 429);
    r.rep = (r.rep || 0) + 1;
    const justHid = !r.hid && r.rep >= REPORTS_HIDE;
    if (justHid) r.hid = true;
    await this.s.put({ [k]: 1, ['r:' + id]: r });
    this.ctx.waitUntil(this.alert('🚩 דיווח (' + r.rep + ' מתוך ' + REPORTS_HIDE + ') על ההמלצה: ' + r.name + ' · ' + r.role + '\n' + r.why + (justHid ? '\nההמלצה הוסתרה אוטומטית.' : '')));
    return json({ ok: true, hidden: !!r.hid });
  }

  async dropReports(id) {
    const m = await this.s.list({ prefix: 'rp:' + id + ':', limit: 100 });
    if (m.size) await this.s.delete([...m.keys()]);
  }

  async del(b) {
    const id = clean(b.id, 20);
    if (!(await this.s.get('r:' + id))) return json({ error: 'not found' }, 404);
    await this.dropReports(id);
    await this.s.delete('r:' + id);
    return json({ ok: true });
  }

  async show(b) {
    const id = clean(b.id, 20), r = await this.s.get('r:' + id);
    if (!r) return json({ error: 'not found' }, 404);
    r.hid = false; r.rep = 0;
    await this.dropReports(id);
    await this.s.put('r:' + id, r);
    return json({ ok: true });
  }

  async alert(text) {
    const markup = { inline_keyboard: [[{ text: '📋 לראות ולמחוק', url: SITE + PAGE + '#k=' + (this.env.ADMIN_KEY || '') }]] };
    let sent = false;
    if (this.env.HUB && this.env.HUB_SECRET) {
      try {
        const res = await this.env.HUB.fetch('https://gilad-hub/pc/send', { method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Hub-Secret': this.env.HUB_SECRET }, body: JSON.stringify({ bot: 'hub', text, markup }) });
        sent = !!(await res.json().catch(() => ({}))).ok;
      } catch (e) { sent = false; }
    }
    await this.s.put('alert:last', { t: Date.now(), sent });
    return sent;
  }

  async cleanup() {
    const today = day(), old = await this.s.list({ prefix: 'rl:', limit: 1000 });
    const del = [...old.keys()].filter(k => !k.startsWith('rl:' + today + ':'));
    for (let i = 0; i < del.length; i += 120) await this.s.delete(del.slice(i, i + 120));
  }
}

// ---------- עזר ----------
function pub(r) {
  return { id: r.id, name: r.name, role: r.role, roleText: r.roleText || '', phone: r.phone, area: r.area, city: r.city, place: r.place || '', path: r.path,
    price: r.price, spec: r.spec, mod: r.mod, online: r.online, why: r.why, since: day(r.t) };
}
function clean(s, max) { return String(s || '').replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
function newId(n) { return [...crypto.getRandomValues(new Uint8Array(n))].map(x => (x % 36).toString(36)).join(''); }
function day(t) { return new Date(t || Date.now()).toISOString().slice(0, 10); }
function corsHeaders(origin, env) {
  const extra = (env.EXTRA_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = ORIGINS.includes(origin) || extra.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const h = { 'Vary': 'Origin' };
  if (ok) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type, X-Admin-Key';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
async function readJson(req) { try { const t = await req.text(); return t.length > 5000 ? null : (t ? JSON.parse(t) : {}); } catch (e) { return null; } }
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
