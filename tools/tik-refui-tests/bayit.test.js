// בדיקות למסך הבית של התיק הרפואי, כולל העברה ממצב בפורמט החי. הרצה: node tools/tik-refui-tests/bayit.test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const M = require('../../assets/tik-refui-megamot.js');
const DB = require('../../assets/tik-refui-db.js');
const B = require('../../assets/tik-refui-bayit.js');

const ASSETS = path.join(__dirname, '..', '..', 'assets');
const TODAY = M.iso();
const json = (x) => JSON.parse(JSON.stringify(x));

// מצב כמו שהגרסה החיה שומרת: בלי settings, עם מירכאות, שדות של כל הלשוניות
function liveState() {
  const s = json(DB.demo(TODAY));
  s.demo = false;
  s.profile.name = 'בדיקה';
  s.profile.custom = [{ id: 'cabc', name: 'סחרחורת', good: 'down' }];
  s.meds[0].dose = '30 מ"ג';
  s.meds[0].pack = 30;
  return s;
}

// דפדפן מדומה קטן: מספיק כדי להריץ את הליבה האמיתית יחד עם מסך הבית
function browser(stored, opts) {
  opts = opts || {};
  const classes = () => { const set = new Set(); return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c), toggle: (c, on) => (on ? set.add(c) : set.delete(c)) }; };
  const el = () => ({
    innerHTML: '', textContent: '', innerText: '', classList: classes(), attrs: {}, style: {},
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; }, getAttribute(k) { return this.attrs[k]; },
    addEventListener() {}, appendChild() {}, remove() {}, querySelector: () => null, querySelectorAll: () => [],
    getBoundingClientRect: () => ({ top: 0 }), scrollIntoView() {}, focus() {}
  });
  const app = el(), nav = el(), body = el(), toast = el(), html = el();
  app.querySelector = (q) => (q === '.tr-tabs' ? nav : q === '.tr-body' ? body : null);
  const store = Object.assign({}, opts.local || {});
  const log = { saves: [], used: [], forms: 0 };
  const ctx = {
    console, setTimeout: (f, t) => (t ? 0 : setTimeout(f, 0)), clearTimeout, Promise, crypto: require('crypto').webcrypto,
    TextEncoder, TextDecoder, btoa, atob,
    navigator: {}, location: { href: '' }, confirm: () => true,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { readyState: 'loading', getElementById: (id) => (id === 'tr-app' ? app : id === 'tr-toast' ? toast : null), addEventListener(n, f) { if (n === 'DOMContentLoaded') ctx.start = f; }, createElement: el, body: el(), documentElement: html, activeElement: null },
    addEventListener() {},
    toolUsed: (tool, data) => log.used.push(data.how)
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(path.join(ASSETS, f), 'utf8'), ctx, { filename: f });
  run('tik-refui-megamot.js');
  run('tik-refui-db.js');
  ctx.TR.db.load = () => Promise.resolve(stored ? ctx.TR.db.normalize(json(stored)) : null);
  ctx.TR.db.save = (s) => { log.saves.push(json(s)); return Promise.resolve(); };
  run('tik-refui.js');
  run('tik-refui-bayit.js');
  const hour = opts.hour === undefined ? 9 : opts.hour;
  ctx.TR.bayit.now = () => { const d = new Date(); d.setHours(hour, 0, 0, 0); return d; };
  ctx.start();
  return new Promise((res) => setTimeout(() => res({ ctx, TR: ctx.TR, app, body, html, store, log }), 20));
}

async function main() {
  // ---------- העברה: מצב חי -> קוד חדש -> normalize / cleanBackup -> בלי אובדן ----------
  const live = liveState();
  const before = json(DB.normalize(json(live)));
  const old = await browser(live);
  assert.strictEqual(old.log.saves.length, 0, 'לא שומרים בטעינה');
  assert.strictEqual(old.TR.state.profile.settings.mode, 'full', 'משתמש קיים נשאר במלא');
  assert.strictEqual(old.TR.state.profile.settings.night, 'off');
  assert.ok(old.body.innerHTML.includes('איפה אני עומד'), 'מסך הבית הישן נשאר');
  assert.ok(old.body.innerHTML.includes('קשה לי עכשיו'));
  assert.ok(old.body.innerHTML.includes('רוצים מסך פשוט יותר'));
  assert.ok(!old.app.classList.contains('tr-simple'));
  old.TR.acts.offer_yes();
  assert.strictEqual(old.log.saves.length, 1);
  const saved = old.log.saves[0];
  const strip = (s) => { const c = json(s); delete c.profile.settings; delete c.profile.sv; delete c.profile.plan; delete c.profile.did; return c; };
  assert.deepStrictEqual(strip(saved), before, 'כל הנתונים הישנים זהים');
  assert.ok(!old.body.innerHTML.includes('רוצים מסך פשוט יותר'), 'ההצעה מופיעה פעם אחת');
  assert.ok(old.app.classList.contains('tr-simple'));

  // הלוך ושוב דרך הניקוי של גיבוי, כולל כל השדות החדשים
  saved.profile.did = { ['m_m1_am']: TODAY, ['v_d1_' + TODAY]: TODAY };
  saved.profile.plan = { signs: 'דופק "מהיר"', helps: 'מים', place: 'מרפסת', call: 'חבר' };
  saved.profile.settings.vib = true;
  saved.logs.push({ id: 'n1', date: TODAY, values: {}, night: { hours: 4, nightmare: true, wakes: 0 }, by: 'me' });
  assert.deepStrictEqual(json(DB.normalize(M.cleanBackup(json(saved)))), saved, 'גיבוי ושחזור זהים');
  assert.deepStrictEqual(json(DB.normalize(json(saved))), saved);

  // הגדרות ותוכנית לא נכנסות לדף / לקישור למטפל
  for (const d of saved.doctors) {
    const out = JSON.stringify(M.summary(saved, d.id, TODAY));
    assert.ok(!/settings|nightFrom|מרפסת|m_m1_am/.test(out));
  }

  // התוכנית שלי: המפתח הוא האמת; משוחזרת רק כשהוא חסר
  const mem = (o) => ({ getItem: (k) => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = v; } });
  const box = {};
  B.syncPlan(saved, mem(box));
  assert.strictEqual(JSON.parse(box['nefesh-plan']).place, 'מרפסת');
  const mine = { 'nefesh-plan': '{"signs":"חדש"}' };
  const copy = json(saved);
  B.syncPlan(copy, mem(mine));
  assert.strictEqual(copy.profile.plan.signs, 'חדש');

  // ---------- משתמש חדש ----------
  const fresh = await browser(null);
  assert.strictEqual(fresh.TR.state.demo, true);
  assert.ok(fresh.app.classList.contains('tr-simple'));
  ['מה עכשיו', 'איך אני היום', 'קשה לי עכשיו', 'הכול'].forEach((w) => assert.ok(fresh.body.innerHTML.includes(w), w));
  assert.strictEqual((fresh.body.innerHTML.match(/class="tr-bb/g) || []).length, 4);
  assert.ok(fresh.body.innerHTML.includes('פגישה קרובה'));
  fresh.TR.acts.set('font:3');
  assert.strictEqual(fresh.html.attrs['data-fs'], '150');
  assert.strictEqual(fresh.log.saves.length, 0, 'בדוגמה לא נשמר כלום');
  assert.strictEqual(JSON.parse(fresh.store['tr-ui']).font, 3);

  const empty = DB.empty();
  assert.strictEqual(B.ensure(empty).mode, 'simple');
  empty.meds.push({ id: 'z', name: 'x' });
  assert.strictEqual(B.ensure(empty).mode, 'simple', 'משתמש חדש לא קופץ למלא אחרי הרישום הראשון');

  // ---------- לילה ----------
  const x = B.ensure(DB.empty());
  assert.deepStrictEqual([21, 22, 0, 5, 6].map((h) => B.isNight(x, h)), [false, true, true, true, false]);
  const night = await browser(null, { hour: 23 });
  assert.strictEqual(night.html.attrs['data-theme'], 'dark');
  const first = (h) => h.indexOf('קשה לי עכשיו') < h.indexOf('מה עכשיו');
  assert.ok(first(night.body.innerHTML) && first(fresh.body.innerHTML), '"קשה לי" ראשון ביום ובלילה');
  night.ctx.TR.bayit.now = () => { const d = new Date(); d.setHours(9, 0, 0, 0); return d; };
  night.TR.acts.tab('home');
  assert.strictEqual(night.html.attrs['data-theme'], 'dark', 'לילה לא מתחלף באמצע שימוש');
  night.TR.acts.set('night:off');
  assert.ok(!night.html.attrs['data-theme']);

  // ---------- מה עכשיו ----------
  const s = DB.empty();
  const none = () => false;
  assert.strictEqual(B.nextThing(s, TODAY, 9, none), null);
  s.meds.push({ id: 'a', name: 'א', when: 'בוקר וערב' }, { id: 'b', name: 'ב', when: 'לפי הצורך בערב' });
  assert.strictEqual(B.nextThing(s, TODAY, 9, none).key, 'm_a-0800');
  assert.strictEqual(B.nextThing(s, TODAY, 19, none).key, 'm_a-2000');
  assert.strictEqual(B.nextThing(s, TODAY, 1, none), null, 'אחרי חצות לא מציגים תרופה');
  assert.strictEqual(B.nextThing(s, TODAY, 9, () => true), null);
  s.meds = [{ id: 'c', name: 'ג', rx: 'need' }];
  assert.strictEqual(B.nextThing(s, TODAY, 9, none).kind, 'rx');

  const st = DB.empty();
  st.tasks.push({ id: 't', text: 'בדיקה', type: 'test', due: TODAY, done: false });
  st.profile.settings = { mode: 'simple', offered: true };
  const use = await browser(st);
  use.TR.acts.bayit_now();
  assert.ok(use.body.innerHTML.includes('בדיקה') && use.body.innerHTML.includes('עשיתי') && use.body.innerHTML.includes('אחר כך'));
  use.TR.acts.now_done('t_t');
  assert.strictEqual(use.TR.state.tasks[0].done, true);
  assert.ok(use.body.innerHTML.includes('אין כלום דחוף. אפשר לנוח.'));
  use.TR.acts.now_undo();
  assert.strictEqual(use.TR.state.tasks[0].done, false);
  use.TR.acts.now_later('t_t');
  assert.ok(use.body.innerHTML.includes('בסדר. זה יחכה.') && use.body.innerHTML.includes('חזרה'));
  const till = new Date(JSON.parse(use.store['tr-later']).t_t);
  assert.ok(till.getHours() === 6 && till.getTime() > Date.now(), 'משימה מחכה למחר בבוקר');
  use.TR.acts.bayit_now();
  assert.ok(use.body.innerHTML.includes('אין כלום דחוף'));

  // ---------- תרופה ופגישה: נוסח, זמני דחייה, מנגנון התזכורות ----------
  const md = DB.empty();
  md.meds.push({ id: 'a', name: 'א', when: 'בוקר' });
  md.doctors.push({ id: 'd', name: 'ד', next: TODAY + 'T15:00' });
  md.profile.settings = { mode: 'simple', offered: true };
  const mu = await browser(md);
  mu.TR.acts.bayit_now();
  assert.ok(mu.body.innerHTML.includes('08:00 · אם כבר לקחת, לסמן') && mu.body.innerHTML.includes('לקחתי'));
  mu.TR.acts.now_later('m_a-0800');
  mu.TR.acts.bayit_now();
  assert.ok(mu.body.innerHTML.includes('ראיתי'));
  const vkey = 'v_d_' + TODAY;
  mu.TR.acts.now_later(vkey);
  const later = JSON.parse(mu.store['tr-later']), base = mu.TR.bayit.now().getTime();
  assert.deepStrictEqual([later['m_a-0800'] - base, later[vkey] - base], [36e5, 3 * 36e5]);

  M.dueToday = (state) => [{ med: state.meds[0], time: '08:00', key: 'a-0800' }];
  assert.strictEqual(B.nextThing(md, TODAY, 9, none).key, 'm_a-0800');
  assert.strictEqual(B.nextThing(md, TODAY, 13, none).kind, 'visit', 'אחרי החלון לא מציגים');
  md.profile.took = { date: TODAY, keys: ['a-0800'] };
  assert.strictEqual(B.nextThing(md, TODAY, 9, none).kind, 'visit', 'מה שסומן ב"התרופות של היום" לא חוזר');
  delete M.dueToday;

  // תוכנית ריקה לא דורסת תוכנית ששוחזרה
  const blank = { 'nefesh-plan': '{"signs":"","helps":" "}' };
  B.syncPlan(json(saved), mem(blank));
  assert.strictEqual(JSON.parse(blank['nefesh-plan']).place, 'מרפסת');

  // "שינה" לא נשאלת שוב אחרי שעות הלילה
  const sl = DB.empty();
  sl.logs.push({ id: 'q', date: TODAY, values: { mood: 5 }, night: { hours: 6, nightmare: false, wakes: 0 } });
  for (let q, skip = {}; (q = B.nextQuestion(sl, TODAY, 9, skip, true)); skip['v_' + q.key] = true) assert.notStrictEqual(q.key, 'sleep');

  // ---------- איך אני היום: בבוקר קודם הלילה, שאלה אחת, אפשר לעצור ולהמשיך ----------
  use.TR.acts.bayit_today();
  assert.ok(use.body.innerHTML.includes('כמה שעות ישנת'));
  use.TR.acts.day_answer('n:hours:5');
  assert.ok(use.body.innerHTML.includes('היה סיוט'));
  use.TR.acts.bayit_today();
  assert.ok(use.body.innerHTML.includes('היה סיוט'), 'ממשיכים מאיפה שעצרו');
  use.TR.acts.day_answer('n:nightmare:0');
  use.TR.acts.day_answer('n:wakes:2');
  use.TR.acts.day_answer('v:mood:6');
  const entries = use.TR.state.logs;
  assert.deepStrictEqual(json(Object.assign({}, ...entries.map((l) => l.night || {}))), { hours: 5, nightmare: false, wakes: 2 });
  assert.strictEqual(M.series(entries, 'mood')[0][1], 6);
  assert.strictEqual(entries.length, 1, 'ממשיכים את רשומת היום');
  const asked = () => /data-act="day_skip" data-id="([^"]+)"/.exec(use.body.innerHTML)[1];
  const skipped = asked();
  use.TR.acts.day_skip(skipped);
  use.TR.acts.bayit_today();
  assert.notStrictEqual(asked(), skipped, 'דילוג נזכר להיום');
  assert.deepStrictEqual(JSON.parse(use.store['tr-skip']), { date: TODAY, ids: [skipped] });
  assert.strictEqual(B.nextQuestion(DB.empty(), TODAY, 15, {}, false).type, 'v', 'אחר הצהריים בלי שאלות לילה');

  // ---------- כל מסך נבנה, ו"קשה לי עכשיו" ----------
  use.TR.acts.bayit_all();
  ['היום שלי', 'הטיפול שלי', 'לפגישה', 'התיק'].forEach((w) => assert.ok(use.body.innerHTML.includes(w)));
  use.TR.acts.tab('settings');
  ['גודל כתב', 'הקראה בקול', 'הקלדה בדיבור', 'רטט', 'מצב לילה', 'נעילה בקוד'].forEach((w) => assert.ok(use.body.innerHTML.includes(w), w));
  use.TR.acts.tab('status');
  assert.ok(use.body.innerHTML.includes('איפה אני עומד'));
  let got = null;
  use.ctx.Rega = { open: (o) => { got = o; } };
  use.TR.acts.bayit_hard();
  assert.strictEqual(typeof got.onLog, 'function');
  got.used('rega_breath');
  got.used('טקסט פרטי');
  assert.ok(use.log.used.includes('rega_breath'));
  assert.ok(use.log.used.every((a) => /^[a-z0-9_]+$/.test(a)), 'רק שמות פעולה קבועים');

  // ---------- תיק נעול, קווי תמיכה, לשונית "בית" ----------
  use.TR.locked = () => true;
  use.TR.acts.bayit_hard();
  assert.ok(got.onLog === undefined && got.hide.includes('plan') && got.hide.includes('mine'), 'בנעילה בלי רישום ובלי תוכנית');
  let added = '';
  const lockEl = { querySelector: () => null, insertAdjacentHTML: (_, h) => { added = h; } };
  const tabEl = { textContent: '' };
  const q = use.app.querySelector;
  use.app.querySelector = (s) => (s === '.tr-lock' ? lockEl : q(s));
  q('.tr-tabs').querySelector = (s) => (s === '[data-id=home]' ? tabEl : null);
  use.ctx.Rega.LINES = [{ num: '1201', href: 'tel:1201', name: 'ער"ן' }];
  use.TR.afterBoot();
  assert.ok(added.includes('data-act="bayit_hard"'));
  use.TR.acts.tab('log');
  assert.strictEqual(tabEl.textContent, 'בית');
  use.TR.acts.tab('home');
  assert.ok(use.body.innerHTML.includes('href="tel:1201"'));

  // ננעל כשהמסך הרגוע פתוח: נסגר ונפתח מחדש בלי הדברים האישיים
  const opened = [];
  let closes = 0;
  use.ctx.Rega.open = (o) => { opened.push(o); return { el: { isConnected: true }, close: () => closes++ }; };
  use.TR.locked = () => false;
  use.TR.acts.bayit_hard();
  use.TR.locked = () => true;
  use.TR.afterBoot();
  assert.deepStrictEqual([closes, opened.length], [1, 2]);
  assert.ok(!opened[1].onLog && opened[1].hide.includes('mine') && opened[1].hide.includes('plan'));
  use.TR.afterBoot();
  assert.strictEqual(opened.length, 2);

  // בדוגמה: סימונים והגדרות לא נחשבים כתיבה, אירוע שנכתב כן
  const was = json(DB.demo(TODAY)), now = json(was);
  B.ensure(now);
  now.profile.did = { x: TODAY };
  assert.strictEqual(DB.adopt(was, now, null).count, 0);
  now.events.push({ id: 'new1', date: TODAY, text: 'x', show: true, doctorIds: [] });
  const got2 = DB.adopt(was, now, null);
  assert.strictEqual(got2.count, 1);
  assert.strictEqual(got2.state.profile.settings.mode, 'simple');

  const src = fs.readFileSync(path.join(ASSETS, 'tik-refui-bayit.js'), 'utf8');
  assert.ok(/show: true/.test(src), 'אירוע מהרגע הקשה מסומן להצגה');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon/.test(src), 'בלי רשת');
  console.log('bayit: כל הבדיקות עברו');
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
