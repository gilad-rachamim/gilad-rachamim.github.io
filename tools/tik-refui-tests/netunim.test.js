// בדיקות לשמירה על הנתונים: normalize, גרסה חדשה, גיבוי הלוך-חזור, ומעבר מהדוגמה לתיק.
// הרצה: node tools/tik-refui-tests/netunim.test.js
'use strict';
const assert = require('assert');

// מסד בזיכרון, רק מה שהקוד משתמש בו
const stores = { state: new Map(), files: new Map() };
const later = (fn) => setImmediate(fn);
global.indexedDB = {
  open() {
    const q = {};
    later(() => {
      q.result = {
        objectStoreNames: { contains: () => true },
        close() {},
        transaction(name) {
          const t = {}, m = stores[name];
          t.objectStore = () => ({
            get(k) { const r = {}; later(() => { r.result = m.get(k); if (r.onsuccess) r.onsuccess(); }); return r; },
            put(v, k) { m.set(k, v); },
            delete(k) { m.delete(k); },
            clear() { m.clear(); }
          });
          later(() => later(() => t.oncomplete()));
          return t;
        }
      };
      q.onsuccess();
    });
    return q;
  }
};
global.FileReader = class {
  readAsDataURL(blob) { blob.arrayBuffer().then((a) => { this.result = 'data:' + blob.type + ';base64,' + Buffer.from(a).toString('base64'); this.onload(); }, this.onerror); }
};

const DB = require('../../assets/tik-refui-db.js');
const TODAY = '2026-12-07';
const clone = (o) => JSON.parse(JSON.stringify(o));

async function main() {
  // מפתחות לא מוכרים עוברים הלאה
  const n = DB.normalize({ v: 1, reminders: [{ id: 'r1', at: '08:00' }], plan: { words: 'לנשום' }, profile: { name: 'א', theme: 'dark' }, logs: 'זבל', demo: true });
  assert.deepStrictEqual(n.reminders, [{ id: 'r1', at: '08:00' }]);
  assert.deepStrictEqual(n.plan, { words: 'לנשום' });
  assert.strictEqual(n.profile.theme, 'dark');
  assert.deepStrictEqual(n.logs, []);
  assert.strictEqual(n.demo, false);
  assert.strictEqual(DB.normalize(JSON.parse('{"__proto__":{"hack":1}}')).hack, undefined);

  // גרסה: גבוהה נשמרת, שבורה חוזרת לגרסה של הקוד
  assert.strictEqual(DB.normalize({ v: DB.VER + 3 }).v, DB.VER + 3);
  assert.ok(DB.newer(DB.normalize({ v: DB.VER + 1 })));
  [undefined, 'x', 0, NaN].forEach((v) => assert.strictEqual(DB.normalize({ v }).v, DB.VER));

  // תיק קיים נטען ונשמר בלי לאבד כלום
  const full = DB.demo(TODAY);
  full.demo = false; full.extra = { note: 'שדה עתידי', list: [1, 2] };
  await DB.save(full);
  assert.deepStrictEqual(await DB.load(), DB.normalize(full));

  // לא דורסים תיק מגרסה חדשה, גם מלשונית ישנה
  await assert.rejects(DB.save(Object.assign(DB.empty(), { v: DB.VER + 1 })), /newer/);
  stores.state.set('main', Object.assign(clone(full), { v: DB.VER + 1 }));
  stores.files.set('f9', 'x');
  await assert.rejects(DB.save(DB.empty()), /newer/);
  await assert.rejects(DB.delFile('f9'), /newer/);
  await assert.rejects(DB.wipe(), /newer/);
  assert.strictEqual(stores.state.get('main').v, DB.VER + 1);
  assert.ok(stores.files.has('f9'));
  stores.state.clear(); stores.files.clear();
  await assert.rejects(DB.save(DB.demo(TODAY)), /demo/);

  // שתי לשוניות: עותק ישן לא דורס, ותיק שנמחק לא קם לתחייה
  const a = DB.empty();
  await DB.save(a);
  const b = await DB.load();
  a.profile.name = 'בוקר';
  await DB.save(a);
  await assert.rejects(DB.save(b), /stale/);
  assert.strictEqual((await DB.load()).profile.name, 'בוקר');
  stores.state.clear();
  await assert.rejects(DB.save(a), /stale/);

  // גיבוי הלוך-חזור, כולל קובץ ושדה לא מוכר
  const src = clone(full);
  delete src.rev; // מספר השמירה שייך לטלפון, לא לגיבוי
  src.docs[0].fileId = 'x1'; src.docs[0].fileName = 'a.txt';
  await DB.putFile('x1', new Blob(['שלום'], { type: 'text/plain' }));
  const str = await DB.exportBackup(src, 'sisma-123');
  stores.files.clear();
  const back = await DB.importBackup(str, 'sisma-123');
  assert.deepStrictEqual(back, DB.normalize(src));
  assert.strictEqual(await (await DB.getFile('x1')).text(), 'שלום');
  await assert.rejects(DB.importBackup(str, 'lo-nachon'));
  stores.files.clear();
  const future = await DB.seal({ app: 'tik-refui', state: { v: DB.VER + 1 }, files: { z1: 'data:text/plain,a' } }, 'sisma-123');
  await assert.rejects(DB.importBackup(future, 'sisma-123'), /newer/);
  assert.strictEqual(stores.files.size, 0);

  // כתיבה בדוגמה: רק מה שהמשתמש הוסיף עובר, בלי לדרוס תיק קיים
  const before = DB.demo(TODAY), now = clone(before);
  assert.strictEqual(DB.adopt(before, now, null).count, 0);
  now.logs.push({ id: 'new1', date: TODAY, values: { mood: 3 }, by: 'me' });
  let r = DB.adopt(before, now, null);
  assert.strictEqual(r.count, 1);
  assert.strictEqual(r.state.demo, false);
  assert.deepStrictEqual(r.state.logs.map((l) => l.id), ['new1']);
  assert.strictEqual(r.state.doctors.length + r.state.meds.length + r.state.events.length, 0);
  assert.strictEqual(r.state.profile.name, '');
  const mine = DB.empty();
  mine.logs.push({ id: 'old', date: TODAY, values: { mood: 8 } }); mine.profile.name = 'אני';
  now.profile.name = 'שם אחר';
  r = DB.adopt(before, now, mine);
  assert.deepStrictEqual(r.state.logs.map((l) => l.id), ['old', 'new1']);
  assert.strictEqual(r.state.profile.name, 'אני');
  assert.strictEqual(mine.logs.length, 1);

  // הפניה למטפל שבדוגמה לא עוברת, ושאלה מקבלת "המטפל שלי" כדי שתופיע
  const b2 = DB.demo(TODAY), n2 = clone(b2);
  n2.questions.push({ id: 'qn', doctorId: 'd1', text: 'שאלה', done: false });
  n2.events.push({ id: 'en', date: TODAY, text: 'קרה', doctorIds: ['d1'], show: true });
  n2.medlog.push({ id: 'ln', medId: 'm1', date: TODAY, help: 'no', side: [] });
  r = DB.adopt(b2, n2, null);
  assert.strictEqual(r.state.doctors.length, 1);
  assert.strictEqual(r.state.questions[0].doctorId, r.state.doctors[0].id);
  assert.deepStrictEqual(r.state.events[0].doctorIds, []);
  assert.strictEqual(r.state.medlog.length, 0);

  console.log('netunim: הכל עבר');
}
main().catch((e) => { console.error(e); process.exit(1); });
