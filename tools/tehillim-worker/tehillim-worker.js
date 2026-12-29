// סיום תהילים בקישור + מעשי חסד – Cloudflare Worker + Durable Object. מחובר ל-/kodesh/tehillim/.
// כל סיום יושב ב-Durable Object משלו (Siyum), ולכן חלוקת הפרקים אטומית: שני אנשים לא מקבלים אותו פרק.
//
// ציבורי:
//   POST /s                    {m}                       -> {id, a}       יצירת סיום (a = מפתח ניהול, נשמר רק כ-hash)
//   GET  /s/:id[?t=tok]                                  -> המצב: פרטים, מי לקח מה, מה נקרא, מעשי חסד
//   POST /s/:id/take           {t, w, n | u:[...]}       -> {got:[...]}    לקחת פרקים (n = כמה, הבאים בתור; u = יחידות מסוימות)
//   POST /s/:id/done           {t, u:[...], a?}          -> {ok}          סימון "קראתי"
//   POST /s/:id/free           {t, u:[...], a?}          -> {ok}          החזרת פרק (רק מי שלקח, או המנהל)
//   POST /s/:id/chesed         {i, w, x}                 -> {ok}          קבלת מעשה טוב
//   GET  /j/:id                                          -> דף שיתוף: כותרת ותמונה לווטסאפ (og), ומיד מעבר לדף הסיום
// ניהול:
//   POST /s/:id/admin          {a, op:'round'|'edit'|'delete', m?}
//
// יחידה = פרק (150 בסבב), יום בחודש (30) או ספר (5). יחידה גלובלית = סבב * N + מספר.
// הנתונים נמחקים מעצמם 120 יום אחרי היצירה (alarm).
const ORIGINS = ['https://gilad-rachamim.github.io', 'https://hakelim.com', 'https://www.hakelim.com'];
const MODES = { perek: 150, yom: 30, sefer: 5 };
const MAXR = { perek: 10, yom: 30, sefer: 60 };
const PURPOSES = ['niftar', 'refua', 'hatzlacha', 'zivug', 'zchut', 'other'];
const CHESED = ['tzedaka', 'bikur', 'ner', 'lashon', 'brachot', 'mishna', 'tefila', 'horim', 'ezra', 'orchim', 'milatova', 'other'];
const KEEP_DAYS = 120;
const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req.headers.get('Origin') || '', env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    let res;
    try {
      const m = url.pathname.match(/^\/s(?:\/([a-z0-9]{6,12}))?(?:\/(take|done|free|chesed|admin))?\/?$/);
      const j = url.pathname.match(/^\/j\/([a-z0-9]{6,12})\/?$/);
      const l = url.pathname.match(/^\/l(?:\/([a-z0-9]{8})(?:\/(add|renew|del|admin|report|take|read|free))?)?\/?$/);
      const lj = url.pathname.match(/^\/lj\/([a-z0-9]{8})\/?$/);
      if (url.pathname === '/stats' && req.method === 'GET') {
        res = await env.SIYUM.get(env.SIYUM.idFromName('th:total')).fetch('https://do/total');
      }
      else if (l || lj) res = await list(req, env, url, l, lj);
      else if (url.pathname === '/' || url.pathname === '/ping') res = json({ ok: true, name: 'kodesh-tehillim', v: 2 });
      else if (j && req.method === 'GET') {
        const r = await env.SIYUM.get(env.SIYUM.idFromName('s:' + j[1])).fetch('https://do/og');
        return new Response(r.body, r);
      }
      else if (!m) res = json({ error: 'not found' }, 404);
      else if (!m[1] && req.method === 'POST') {
        const ip = req.headers.get('CF-Connecting-IP') || 'x';
        const rl = env.SIYUM.get(env.SIYUM.idFromName('rl:' + ip));
        const r = await rl.fetch('https://do/rl', { method: 'POST' });
        if (r.status === 429) res = json({ error: 'יותר מדי סיומים ברצף. נסו שוב בעוד שעה.' }, 429);
        else {
          const id = shortId(8);
          const stub = env.SIYUM.get(env.SIYUM.idFromName('s:' + id));
          res = await stub.fetch('https://do/create?id=' + id, { method: 'POST', body: await req.text() });
        }
      } else if (m[1]) {
        const stub = env.SIYUM.get(env.SIYUM.idFromName('s:' + m[1]));
        const op = m[2] || 'get';
        if ((op === 'get') !== (req.method === 'GET')) res = json({ error: 'not found' }, 404);
        else res = await stub.fetch('https://do/' + op + url.search, { method: req.method, body: req.method === 'POST' ? await req.text() : undefined });
        res = new Response(res.body, res);
      } else res = json({ error: 'not found' }, 404);
    } catch (e) {
      res = json({ error: 'שגיאה פנימית: ' + (e && e.message || e) }, 500);
    }
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};

export class Siyum {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }

  async fetch(req) {
    const url = new URL(req.url);
    const op = url.pathname.slice(1);
    if (op === 'total') return this.total(req.method === 'POST' ? await readJson(req) : null);
    if (op === 'rl') return this.rateLimit(+url.searchParams.get('max') || 8);
    if (op.startsWith('l-')) return this.list(op.slice(2), url, req);
    const body = req.method === 'POST' ? await readJson(req) : null;
    if (req.method === 'POST' && !body) return json({ error: 'בקשה לא תקינה' }, 400);
    if (op === 'create') return this.create(url.searchParams.get('id'), body);
    const st = await this.ctx.storage.get('st');
    if (!st) return op === 'og' ? sharePage(null) : json({ error: 'הסיום לא נמצא. אולי הקישור לא שלם, או שהסיום נמחק.' }, 404);
    if (op === 'get') return json(view(st, url.searchParams.get('t') || ''));
    if (op === 'og') return sharePage(st);
    if (op === 'take') return this.take(st, body);
    if (op === 'done' || op === 'free') return this.mark(st, body, op);
    if (op === 'chesed') return this.chesed(st, body);
    if (op === 'admin') return this.admin(st, body);
    return json({ error: 'not found' }, 404);
  }

  async rateLimit(max = 8) {
    const now = Date.now();
    let r = (await this.ctx.storage.get('rl')) || { s: now, n: 0 };
    if (now - r.s > 3600e3) r = { s: now, n: 0 };
    r.n++;
    await this.ctx.storage.put('rl', r);
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(now + 2 * 3600e3);
    return r.n > max ? json({ error: 'rate' }, 429) : json({ ok: true });
  }

  // המונים של כל המיזם (Durable Object אחד, th:total): פרקים, ספרים, ולכל רשימה מועדי התפוגה של השמות שבה
  async total(b) {
    const c = (await this.ctx.storage.get('total')) || { read: 0, books: 0 };
    if (b && b.read) { c.read++; if (b.book) c.books++; await this.ctx.storage.put('total', c); }
    if (b && b.id) {
      const key = 'n:' + b.id, old = await this.ctx.storage.get(key);
      if (!b.exp.length) { if (old) await this.ctx.storage.delete(key); }
      else if (JSON.stringify(old) !== JSON.stringify(b.exp)) await this.ctx.storage.put(key, b.exp);
    }
    let names = 0, lists = 0;
    const now = Date.now();
    for (const exp of (await this.ctx.storage.list({ prefix: 'n:' })).values()) {
      const n = exp.filter(x => x > now).length;
      if (n) { names += n; lists++; }
    }
    return json({ names, lists, read: c.read, books: c.books });
  }

  // ---------- רשימת שמות לתפילה (קהילתית, בקישור) ----------
  async list(op, url, req) {
    if (op === 'create') {
      const b = await readJson(req), n = clean(b && b.n, 40);
      if (!n) return json({ error: 'כתבו את שם הרשימה' }, 400);
      if (await this.ctx.storage.get('ls')) return json({ error: 'קיים' }, 409);
      const id = url.searchParams.get('id'), a = shortId(14);
      await this.saveList({ id, n, ah: await sha(a), at: Date.now(), k: 0, names: [], sid: '' });
      return json({ id, a });
    }
    let ls = await this.ctx.storage.get('ls');
    const isK = url.searchParams.get('k') === KLALI;
    if (!ls && isK) ls = { id: KLALI, n: 'הלוח הכללי', ah: KLALI_AH, at: Date.now(), k: 0, names: [], sid: '' };
    if (op === 'og') return listShare(ls);
    if (!ls) return json({ error: 'הרשימה לא נמצאה. אולי הקישור לא שלם, או שהרשימה נמחקה.' }, 404);
    if (op === 'get') {
      const adm = (await sha(clean(url.searchParams.get('a') || '', 40))) === ls.ah;
      return json(await this.listOut(ls, url.searchParams.get('t') || '', adm));
    }
    const b = await readJson(req);
    if (!b) return json({ error: 'בקשה לא תקינה' }, 400);
    const t = clean(b.t, 40), adm = b.a ? (await sha(clean(b.a, 40))) === ls.ah : false, now = Date.now();
    ls.names = ls.names.filter(x => stays(x) || now - x.ts < LDROP * 864e5);
    const e = ls.names.find(x => x.k === parseInt(b.k, 10));
    let got = null;
    if (op === 'take' || op === 'read' || op === 'free') {
      if (t.length < 8) return json({ error: 'חסר מזהה' }, 400);
      const th = thOf(ls);
      // פרק שנלקח ולא סומן 48 שעות חוזר לפנויים (48 ולא 24, בגלל שבת)
      for (const r of th.rounds) for (const i of Object.keys(r.u)) if (!r.u[i][1] && now - r.u[i][2] > THOLD) delete r.u[i];
      if (op === 'take') {
        const held = th.rounds.reduce((a, r) => a + Object.values(r.u).filter(x => x[0] === t && !x[1]).length, 0);
        if (held >= 10) return json({ error: 'יש לכם כבר 10 פרקים שמחכים. קראו אותם או החזירו, ואז קחו עוד.' }, 400);
        // קודם ממלאים חורים בסבב הוותיק; כשהכול תפוס נפתח סבב חדש, כך שזה לא נעצר לעולם
        let round = th.rounds.find(r => Object.keys(r.u).length < TUNITS);
        if (!round) { round = { n: ++th.last, u: {} }; th.rounds.push(round); }
        let i = 0; while (round.u[i]) i++;
        round.u[i] = [t, 0, now];
        got = { r: round.n, i };
      } else {
        const round = th.rounds.find(r => r.n === parseInt(b.r, 10)), i = parseInt(b.i, 10);
        if (!(i >= 0 && i < TUNITS)) return json({ error: 'הפרק לא נמצא' }, 404);
        const u = round && round.u[i];
        if (op === 'free') { if (u && u[0] === t && !u[1]) delete round.u[i]; }
        else if (round && (!u || !u[1])) {
          // גם אם הפרק כבר השתחרר בינתיים, הקריאה נספרת
          if (u && u[0] !== t) return json({ error: 'הפרק עבר לקורא אחר. קחו פרק חדש.' }, 409);
          round.u[i] = [t, 1, now];
          th.read++;
          const done = Object.values(round.u).filter(x => x[1]).length === TUNITS;
          if (done) { th.books++; th.rounds = th.rounds.filter(r => r !== round); }
          await this.tell({ read: 1, book: done ? 1 : 0 });
        }
      }
    } else if (op === 'add') {
      const n = clean(b.n, 30), par = clean(b.par, 30), c = LCATS.includes(b.c) ? b.c : 'refua';
      if (!n) return json({ error: 'כתבו שם' }, 400);
      if (t.length < 8) return json({ error: 'חסר מזהה' }, 400);
      const pub = ls.id === KLALI;
      if (pub && (!NAME_OK.test(n) || (par && !NAME_OK.test(par)))) return json({ error: 'בשם מותרות רק אותיות' }, 400);
      // יולדת: ה-30 יום נספרים מתאריך הלידה, והרך הנולד נשמר באותה רשומה
      let ts = now, birth = null;
      if (c === 'yoledet' && b.bd) {
        const born = /^\d{4}-\d\d-\d\d$/.test(b.bd) ? Date.parse(b.bd + 'T09:00:00Z') : NaN;
        if (!(born - now < 36 * 3600e3)) return json({ error: 'תאריך הלידה לא תקין' }, 400);
        if (now - born >= LDAYS * 864e5) return json({ error: 'עברו יותר מ-30 יום מהלידה' }, 400);
        const bn = clean(b.bn, 30);
        if (pub && bn && !NAME_OK.test(bn)) return json({ error: 'בשם מותרות רק אותיות' }, 400);
        ts = Math.min(born, now);
        birth = { bd: b.bd, eve: b.eve ? 1 : 0, bg: BABY.includes(b.bg) ? b.bg : '', bn };
      }
      const same = ls.names.find(x => x.n === n && x.par === par && x.c === c);
      if (same) {
        same.ts = ts;
        // רק מי שהוסיף (או המנהל) משנה את פרטי הלידה
        if (birth && (same.t === t || adm)) Object.assign(same, birth);
      } else {
        if (ls.names.length >= (pub ? 3 * LMAX : LMAX)) return json({ error: 'הרשימה מלאה' }, 400);
        ls.names.push({ k: ++ls.k, n, par, bb: b.bb === 'בת' ? 'בת' : 'בן', c, t, ts, perm: 0, ...birth });
      }
    } else if (op === 'report') {
      if (!e || ls.id !== KLALI || t.length < 8) return json({ error: 'השם לא נמצא' }, 404);
      e.rep = [...new Set([...(e.rep || []), req.headers.get('X-Ip') || t])].slice(0, 20);
    } else if (op === 'renew') {
      if (!e) return json({ error: 'השם לא נמצא' }, 404);
      e.ts = now;
    } else if (op === 'del') {
      if (!e || (e.t !== t && !adm)) return json({ error: 'אין הרשאה' }, 403);
      ls.names = ls.names.filter(x => x !== e);
    } else if (op === 'admin') {
      if (!adm) return json({ error: 'אין הרשאה' }, 403);
      if (b.op === 'perm' && e) { e.perm = e.perm ? 0 : 1; e.ts = now; }
      else if (b.op === 'restore' && e) delete e.rep;
      else if (b.op === 'siyum') ls.sid = clean(b.sid, 12).replace(/[^a-z0-9]/g, '');
      else if (b.op === 'delete' && ls.id !== KLALI) { await this.tell({ id: ls.id, exp: [] }); await this.ctx.storage.deleteAll(); return json({ ok: true, deleted: true }); }
      else return json({ error: 'פעולה לא מוכרת' }, 400);
    }
    await this.saveList(ls);
    return json({ ok: true, got, s: await this.listOut(ls, t, adm) });
  }

  async tell(body) {
    try {
      const stub = this.env.SIYUM.get(this.env.SIYUM.idFromName('th:total'));
      return await (await stub.fetch('https://do/total', body ? { method: 'POST', body: JSON.stringify(body) } : {})).json();
    } catch (e) { return null; }
  }

  async listOut(ls, t, adm) {
    const v = listView(ls, t, adm), th = thOf(ls), now = Date.now();
    const alive = x => x[1] || now - x[2] <= THOLD;
    const cur = th.rounds[0], vals = cur ? Object.values(cur.u).filter(alive) : [];
    const mine = [];
    for (const r of th.rounds) for (const [i, x] of Object.entries(r.u)) if (t && x[0] === t && !x[1] && alive(x)) mine.push({ r: r.n, i: +i });
    v.th = { n: TUNITS, books: th.books, read: th.read, done: vals.filter(x => x[1]).length, taken: vals.filter(x => !x[1]).length, mine };
    // מתי כל שם יורד מהספירה: אחרי 30 יום, "קבוע" אף פעם; שם שהוסתר בדיווחים לא נספר
    const exp = ls.names.filter(x => x.perm || (x.rep || []).length < LHIDE).map(x => stays(x) ? 9e15 : x.ts + LDAYS * 864e5).filter(x => x > now).sort();
    v.all = await this.tell({ id: ls.id, exp });
    return v;
  }

  // רשימה שלא נגעו בה שנה נמחקת מעצמה
  async saveList(ls) {
    await this.ctx.storage.put('ls', ls);
    // רשימה עם שם לעילוי נשמה לא נמחקת
    if (ls.names.some(x => x.c === 'niftar')) await this.ctx.storage.deleteAlarm();
    else await this.ctx.storage.setAlarm(Date.now() + 365 * 864e5);
  }

  async create(id, b) {
    if (await this.ctx.storage.get('st')) return json({ error: 'קיים' }, 409);
    const m = cleanMeta(b && b.m);
    if (!m) return json({ error: 'חסר שם' }, 400);
    const a = shortId(14);
    const st = { id, m, r: m.r, at: Date.now(), ah: await sha(a), u: {}, c: {}, cl: [], v: 1 };
    await this.ctx.storage.put('st', st);
    await this.ctx.storage.setAlarm(Date.now() + KEEP_DAYS * 864e5);
    return json({ id, a });
  }

  async take(st, b) {
    const t = clean(b.t, 40), w = clean(b.w, 40);
    if (t.length < 8) return json({ error: 'חסר מזהה' }, 400);
    const N = MODES[st.m.mo], total = N * st.r, got = [];
    const mineNow = Object.keys(st.u).filter(k => st.u[k][1] === t && !st.u[k][2]).length;
    let room = 60 - mineNow;
    if (room <= 0) return json({ error: 'לקחת כבר הרבה. אחרי שתסיים ותסמן "קראתי", אפשר לקחת עוד.' }, 400);
    if (Array.isArray(b.u)) {
      for (const x of b.u.slice(0, 30)) {
        const k = parseInt(x, 10);
        if (room > 0 && k >= 0 && k < total && !st.u[k]) { st.u[k] = [w, t, 0, Date.now()]; got.push(k); room--; }
      }
    } else {
      let n = Math.max(1, Math.min(parseInt(b.n, 10) || 1, st.m.mo === 'perek' ? 30 : 5, room));
      for (let k = 0; k < total && n > 0; k++) if (!st.u[k]) { st.u[k] = [w, t, 0, Date.now()]; got.push(k); n--; }
    }
    if (got.length) await this.ctx.storage.put('st', st);
    return json({ got, s: view(st, t) });
  }

  async mark(st, b, op) {
    const t = clean(b.t, 40);
    const isAdmin = b.a ? (await sha(clean(b.a, 40))) === st.ah : false;
    let n = 0;
    for (const x of (Array.isArray(b.u) ? b.u : []).slice(0, 200)) {
      const k = parseInt(x, 10), e = st.u[k];
      if (!e || (e[1] !== t && !isAdmin)) continue;
      if (op === 'done') { if (!e[2]) { e[2] = 1; e[3] = Date.now(); n++; } }
      else { delete st.u[k]; n++; }
    }
    if (n) await this.ctx.storage.put('st', st);
    return json({ ok: true, n, s: view(st, t) });
  }

  async chesed(st, b) {
    const i = CHESED.includes(b.i) ? b.i : null;
    if (!i) return json({ error: 'בחרו מעשה טוב' }, 400);
    const x = clean(b.x, 120);
    if (i === 'other' && !x) return json({ error: 'כתבו מה קיבלתם על עצמכם' }, 400);
    if ((st.cl || []).length >= 2000) return json({ error: 'הרשימה מלאה' }, 400);
    st.c[i] = (st.c[i] || 0) + 1;
    st.cl.push([i, clean(b.w, 40), x, Date.now()]);
    await this.ctx.storage.put('st', st);
    return json({ ok: true, s: view(st, clean(b.t, 40)) });
  }

  async admin(st, b) {
    if (!b.a || (await sha(clean(b.a, 40))) !== st.ah) return json({ error: 'אין הרשאה' }, 403);
    if (b.op === 'round') {
      if (st.r >= MAXR[st.m.mo]) return json({ error: 'זה המקסימום של סבבים' }, 400);
      st.r++;
    } else if (b.op === 'edit') {
      const m = cleanMeta(Object.assign({}, st.m, b.m || {}, { mo: st.m.mo, r: st.r }));
      if (!m) return json({ error: 'חסר שם' }, 400);
      st.m = m;
    } else if (b.op === 'delete') {
      await this.ctx.storage.deleteAll();
      return json({ ok: true, deleted: true });
    } else return json({ error: 'פעולה לא מוכרת' }, 400);
    await this.ctx.storage.put('st', st);
    return json({ ok: true, s: view(st, clean(b.t, 40)) });
  }

  async alarm() { await this.ctx.storage.deleteAll(); }
}

// מה שכל אחד רואה: בלי המזהים של אחרים, רק שם (אם נכתב) ומצב
function view(st, t) {
  const N = MODES[st.m.mo], total = N * st.r;
  let s = '', taken = 0, done = 0;
  const w = {}, mine = [];
  for (let k = 0; k < total; k++) {
    const e = st.u[k];
    if (!e) { s += '0'; continue; }
    s += e[2] ? '2' : '1';
    taken++; if (e[2]) done++;
    if (e[0]) w[k] = e[0];
    if (t && e[1] === t) mine.push(k);
  }
  const cl = (st.cl || []).slice(-40).reverse().map(x => [x[0], x[1], x[2], x[3]]);
  return { id: st.id, m: st.m, r: st.r, N, total, s, taken, done, w, mine, c: st.c, cn: (st.cl || []).length, cl, at: st.at };
}

// דף השיתוף: ווטסאפ קורא ממנו כותרת, תיאור ותמונה. אדם שנכנס מועבר מיד לדף הסיום באתר.
const SITE = 'https://hakelim.com/kodesh/tehillim/';
const PHR = { niftar: 'לעילוי נשמת', refua: 'לרפואת', hatzlacha: 'להצלחת', zivug: 'לזיווג הגון ל', zchut: 'לזכות' };
function sharePage(st) {
  const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let title = 'סיום תהילים בקישור', desc = 'כל אחד לוקח פרק וקורא אותו ישר בקישור, עד שכל הספר נגמר. ומעשה טוב של דקה, כבר עכשיו.', to = SITE;
  if (st) {
    const m = st.m, ph = m.p === 'other' ? (m.pt || '') : PHR[m.p] || '';
    const who = m.n + (m.par ? ' ' + m.bb + ' ' + m.par : '');
    title = 'סיום תהילים ' + (ph ? (/(^|\s)ל$/.test(ph) ? ph + who : ph + ' ' + who) : who);
    const v = view(st, ''), N = MODES[m.mo], u = m.mo === 'perek' ? 'פרקים' : m.mo === 'yom' ? 'ימים' : 'ספרים';
    const free = v.total - v.taken;
    desc = (m.g ? m.g + ' · ' : '') + (v.done === v.total ? 'הסיום הושלם! תודה לכל המשתתפים.' : v.taken ? 'נלקחו ' + v.taken + ' מתוך ' + v.total + ' ' + u + ', נשארו ' + free + '. בחרו פרק וקחו חלק בזכות.' : v.total + ' ' + u + ' מחכים לכם. בחרו פרק וקחו חלק בזכות.');
    to = SITE + '?s=' + st.id;
  }
  const html = '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + h(title) + '</title><meta name="description" content="' + h(desc) + '">' +
    '<meta property="og:type" content="website"><meta property="og:locale" content="he_IL"><meta property="og:site_name" content="כלי קודש">' +
    '<meta property="og:title" content="' + h(title) + '"><meta property="og:description" content="' + h(desc) + '">' +
    '<meta property="og:image" content="https://hakelim.com/assets/og-tehillim.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta property="og:url" content="' + h(to) + '"><meta name="twitter:card" content="summary_large_image">' +
    '<link rel="canonical" href="' + h(to) + '"><meta http-equiv="refresh" content="0;url=' + h(to) + '">' +
    '<script>location.replace(' + JSON.stringify(to) + ' + location.hash)</script>' +
    '<style>body{font-family:Arial,sans-serif;background:#0e1628;color:#eef0f6;text-align:center;padding:3rem 1rem}a{color:#d4b062}</style></head>' +
    '<body><p>' + h(title) + '</p><p><a href="' + h(to) + '">לחצו כאן לסיום</a></p></body></html>';
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
}

// ---------- רשימות ----------
const LCATS = ['refua', 'yoledet', 'zivug', 'niftar', 'hatzlacha'];
// הלוח הכללי: פתוח לכולם; בעל המיזם מנהל (נשמר רק hash של מפתח הניהול)
const KLALI = 'klali000', KLALI_AH = '6c1a2abd3c74e2126782eedacbf13c8ebe5bae213a7729735a4ffac59c6511d2';
const LHIDE = 3; // דיווחים מכמה אנשים שונים שמסתירים שם
const BABY = ['בן', 'בת', 'תאומים'];
const NAME_OK = /^[\u0590-\u05FFa-zA-Z'"\- ]+$/;
const LDAYS = 30, LDROP = 90, LMAX = 1000; // שם בתוקף 30 יום; אחרי 90 נמחק; "קבוע" ולעילוי נשמה נשארים
const stays = x => x.perm || x.c === 'niftar';

async function list(req, env, url, l, lj) {
  const stub = id => env.SIYUM.get(env.SIYUM.idFromName('l:' + id));
  if (lj) return stub(lj[1]).fetch('https://do/l-og' + (lj[1] === KLALI ? '?k=' + KLALI : ''));
  const [, id, op] = l, post = req.method === 'POST';
  if (post !== (!!op || !id)) return json({ error: 'not found' }, 404);
  const body = post ? await req.text() : undefined;
  if (!id || op === 'add' || op === 'report') {
    const key = (op ? 'rla:' : 'rl:') + (req.headers.get('CF-Connecting-IP') || 'x');
    const r = await env.SIYUM.get(env.SIYUM.idFromName(key)).fetch('https://do/rl?max=' + (id ? 60 : 8), { method: 'POST' });
    if (r.status === 429) return json({ error: 'יותר מדי פעולות ברצף. נסו שוב בעוד שעה.' }, 429);
  }
  if (op === 'take' || op === 'read') {
    const r = await env.SIYUM.get(env.SIYUM.idFromName('rlt:' + (req.headers.get('CF-Connecting-IP') || 'x'))).fetch('https://do/rl?max=1200', { method: 'POST' });
    if (r.status === 429) return json({ error: 'יותר מדי פעולות ברצף. נסו שוב בעוד שעה.' }, 429);
  }
  if (!id) { const nid = shortId(8); return stub(nid).fetch('https://do/l-create?id=' + nid, { method: 'POST', body }); }
  const q = new URLSearchParams(url.search);
  q.delete('k'); if (id === KLALI) q.set('k', KLALI);
  return stub(id).fetch('https://do/l-' + (op || 'get') + '?' + q, { method: req.method, body, headers: { 'X-Ip': req.headers.get('CF-Connecting-IP') || '' } });
}

// תהילים בלי סוף לכל רשימה: 151 יחידות (פרק קי"ט בשניים). ספר נספר רק כשכולן נקראו.
const TUNITS = 151, THOLD = 48 * 3600e3;
function thOf(ls) { return ls.th || (ls.th = { books: 0, read: 0, last: 0, rounds: [] }); }

function listView(ls, t, adm) {
  const now = Date.now();
  const hid = x => !x.perm && (x.rep || []).length >= LHIDE;
  const names = ls.names.filter(x => (stays(x) || now - x.ts < LDROP * 864e5) && (adm || !hid(x))).map(x => ({
    k: x.k, n: x.n, par: x.par, bb: x.bb, c: x.c, perm: x.perm,
    bd: x.bd, eve: x.eve, bg: x.bg, bn: x.bn,
    old: stays(x) || now - x.ts < LDAYS * 864e5 ? 0 : 1,
    mine: t && x.t === t ? 1 : 0,
    rep: adm ? (x.rep || []).length : 0,
  }));
  return { id: ls.id, n: ls.n, sid: ls.sid, names };
}

function listShare(ls) {
  const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const to = 'https://hakelim.com/kodesh/shemot-letefila/' + (ls ? '?l=' + ls.id : '');
  const title = 'שמות לתפילה' + (ls ? ': ' + ls.n : '');
  const desc = 'רשימה משותפת לרפואה, ליולדות, לזיווג ולעילוי נשמה. כנסו, הוסיפו שם וקחו פרק תהילים.';
  const html = '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + h(title) + '</title><meta name="robots" content="noindex">' +
    '<meta property="og:type" content="website"><meta property="og:title" content="' + h(title) + '"><meta property="og:description" content="' + h(desc) + '">' +
    '<meta property="og:image" content="https://hakelim.com/assets/og-tehillim.jpg"><meta property="og:url" content="' + h(to) + '">' +
    '<meta http-equiv="refresh" content="0;url=' + h(to) + '"><script>location.replace(' + JSON.stringify(to) + ' + location.hash)</script></head>' +
    '<body><p><a href="' + h(to) + '">' + h(title) + '</a></p></body></html>';
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
}

function cleanMeta(b) {
  if (!b) return null;
  const n = clean(b.n, 60);
  if (!n) return null;
  const mo = MODES[b.mo] ? b.mo : 'perek';
  return {
    p: PURPOSES.includes(b.p) ? b.p : 'niftar',
    pt: clean(b.pt, 40),            // ניסוח חופשי למטרה "אחר"
    n,                              // השם
    bb: b.bb === 'בת' ? 'בת' : 'בן',
    par: clean(b.par, 40),          // שם ההורה
    g: clean(b.g, 60),              // יעד: תאריך או אירוע ("עד השלושים, כ"ה בכסלו")
    x: clean(b.x, 200),             // מילה מהמשפחה
    cr: clean(b.cr, 40),            // מי פתח
    mo,
    r: Math.max(1, Math.min(parseInt(b.r, 10) || 1, MAXR[mo])),
    ch: b.ch === 0 ? 0 : 1,         // מעשי חסד מופעלים
  };
}

function corsHeaders(origin, env) {
  const extra = (env.EXTRA_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = ORIGINS.includes(origin) || extra.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const h = { 'Vary': 'Origin' };
  if (ok) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
const clean = (s, max) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
async function readJson(req) { try { const t = await req.text(); return t ? JSON.parse(t) : {}; } catch (e) { return null; } }
function shortId(len) {
  const a = crypto.getRandomValues(new Uint8Array(len));
  let s = '';
  for (const b of a) s += ALPHA[b % ALPHA.length];
  return s;
}
async function sha(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
