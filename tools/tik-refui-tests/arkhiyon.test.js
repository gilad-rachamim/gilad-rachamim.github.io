// בדיקות להורדת התיק, לגיבוי הגדול, לטיוטות בשחזור ולקישור השיתוף. הכול בדוי. הרצה: node tools/tik-refui-tests/arkhiyon.test.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const JSZip = require('../../assets/vendor/jszip/jszip-3.10.1.min.js');
const Z = require('../../assets/tik-refui-zip.js');
const K = require('../../assets/tik-refui-klalim.js');
const M = require('../../assets/tik-refui-megamot.js');

// מסד קטן בזיכרון, מספיק ל-load ול-getFile
const stores = { state: new Map(), files: new Map() };
global.indexedDB = {
  open() {
    const q = {};
    setImmediate(() => {
      q.result = { objectStoreNames: { contains: () => true }, transaction(name) {
        const t = {}, m = stores[name];
        const req = (result) => { const r = { result }; setImmediate(() => r.onsuccess && r.onsuccess()); return r; };
        setImmediate(() => setImmediate(() => t.oncomplete && t.oncomplete()));
        t.objectStore = () => ({ get: (k) => req(m.get(k)), put: (v, k) => { m.set(k, v); return req(); }, delete: (k) => { m.delete(k); return req(); }, clear: () => { m.clear(); return req(); } });
        return t;
      } };
      q.onsuccess();
    });
    return q;
  }
};
const DB = require('../../assets/tik-refui-db.js');

const TODAY = '2031-04-01';
const big = new Uint8Array(4 * 1048576 + 123).map((_, i) => (i * 31) % 251);
const files = { f1: new Blob(['%PDF דוגמה'], { type: 'application/pdf' }), f2: new Blob([big], { type: 'image/jpeg' }), f3: new Blob([], { type: 'application/pdf' }) };
const evil = '<img src=x onerror=alert(1)> "&\' ../..\\סוד‮fdp';
const docs = [
  { id: 'a', title: 'סיכום דוגמה', date: '2031-03-01', area: 'guf', fileId: 'f1', fileName: 'a.pdf', text: 'x' },
  { id: 'b', title: 'סיכום דוגמה', date: '2031-03-01', area: 'guf', fileId: 'f2', fileName: 'b.jpg', text: '', dateSrc: 'file' },
  { id: 'e', title: 'ריק', date: '2030-01-01', area: 'vaadot', fileId: 'f3', fileName: 'c.pdf', text: '' },
  { id: 't', title: evil, date: '', area: 'nefesh', text: 'טקסט מודבק', doctorId: 'd' },
  { id: 'm', title: 'חסר', date: '2029-05-05', area: 'trufot', fileId: 'gone', fileName: 'x.exe', text: '' },
  { id: 'dr', title: 'טיוטה סודית', date: '2031-01-01', area: 'guf', text: 'y', draft: true }
];
const info = (d) => ({ area: d.area, guess: d.id === 't', doctor: d.doctorId ? '<b>ד"ר דוגמה</b>' : '' });
const get = (id) => Promise.resolve(files[id]);

(async () => {
  assert.strictEqual(Z.crc32(new TextEncoder().encode('123456789')), 0xCBF43926);

  const a = await Z.archive(docs, K.AREAS, info, get, TODAY);
  assert.strictEqual(a.count, 5);
  assert.strictEqual(a.missing, 1);
  const seen = [];
  const blob = await Z.zipStore(a.entries, (i, n) => seen.push(i + '/' + n));
  assert.strictEqual(seen[seen.length - 1], a.entries.length + '/' + a.entries.length);
  const buf = Buffer.from(await blob.arrayBuffer());
  assert.strictEqual(buf.readUInt16LE(6), 0x0800, 'דגל UTF-8');
  assert.strictEqual(buf.readUInt16LE(8), 0, 'בלי דחיסה');
  const zip = await JSZip.loadAsync(buf, { checkCRC32: true });
  const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
  const top = 'תיק-רפואי-' + TODAY + '/';
  assert.ok(names.includes(top + 'אינדקס.html'));
  assert.ok(names.includes(top + '01-גוף/2031-03-01 סיכום דוגמה.pdf'));
  assert.ok(names.includes(top + '01-גוף/2031-03-01 סיכום דוגמה.jpg'));
  assert.ok(names.every((n) => n.startsWith(top) && n.split('/').every((p) => p !== '..' && !/[\\:*?"<>|‮]/.test(p))), names.join('\n'));
  assert.ok(!names.some((n) => n.includes('טיוטה')));
  const jpg = await zip.file(top + '01-גוף/2031-03-01 סיכום דוגמה.jpg').async('uint8array');
  assert.ok(Buffer.from(jpg).equals(Buffer.from(big)), 'קובץ שחוצה נתח');
  assert.strictEqual((await zip.file(top + '03-ועדות-ואגף-השיקום/2030-01-01 ריק.pdf').async('uint8array')).length, 0);
  const html = await zip.file(top + 'אינדקס.html').async('string');
  assert.ok(!/<img|<script|<b>ד|טיוטה/.test(html), 'טקסט של משתמש חייב להיות מנוטרל');
  assert.ok(html.includes('&#60;img'));
  assert.ok(html.includes('תאריך משוער') && html.includes('תחום משוער') && html.includes('לא נמצא'));
  for (const m of html.matchAll(/href="([^"]+)"/g)) assert.ok(zip.file(top + m[1].replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c)).split('/').map(decodeURIComponent).join('/')), 'קישור שבור ' + m[1]);

  // גם python zipfile פותח, עם שמות בעברית ו-CRC תקין
  const file = path.join(os.tmpdir(), 'tr-arc-' + process.pid + '.zip');
  fs.writeFileSync(file, buf);
  const out = execFileSync('python', ['-I', '-c', 'import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1])\nassert z.testzip() is None\nprint(sum(1 for n in z.namelist() if n.startswith("\\u05ea\\u05d9\\u05e7")))', file]).toString().trim();
  fs.unlinkSync(file);
  assert.strictEqual(Number(out), names.length);

  // תחום אחד בלבד
  const one = await Z.archive(docs, K.AREAS, info, get, TODAY, 'vaadot');
  assert.strictEqual(one.entries.length, 2);
  assert.ok(one.name.endsWith('03-ועדות-ואגף-השיקום.zip'));
  // יותר מדי
  await assert.rejects(Z.zipStore([{ name: 'a', data: { size: 4e9 } }]), /too-big/);

  // גיבוי גדול מדי נכשל בהודעה, ולא נטען לזיכרון
  stores.files.set('huge', { size: DB.BACKUP_MAX + 1 });
  const heavy = DB.normalize({ docs: [{ id: 'h', title: 'כבד', fileId: 'huge' }] });
  assert.strictEqual(await DB.filesSize(heavy), DB.BACKUP_MAX + 1);
  await assert.rejects(DB.exportBackup(heavy, 'sisma-123'), /too-big/);

  // שחזור לא מוחק טיוטות
  stores.files.clear();
  const backup = await DB.exportBackup(DB.normalize({ docs: [{ id: 'old', title: 'מהגיבוי', text: '' }] }), 'sisma-123');
  stores.state.set('main', DB.normalize({ docs: [{ id: 'now', title: 'יוחלף', text: '' }, { id: 'd1', title: 'ממתין', text: '', draft: true, fileId: 'd1' }] }));
  stores.files.set('d1', files.f1);
  const back = await DB.importBackup(backup, 'sisma-123');
  assert.deepStrictEqual(back.docs.map((d) => d.id), ['old', 'd1']);
  assert.ok(back.docs[1].draft && stores.files.has('d1'));

  // הקישור לרופא לא גדל מהטקסט של המסמכים
  const demo = DB.demo(TODAY), len = () => JSON.stringify(M.summary(demo, demo.doctors[0].id, TODAY)).length, before = len();
  for (let i = 0; i < 300; i++) demo.docs.push({ id: 'z' + i, doctorId: demo.doctors[0].id, date: '2031-03-01', title: 'מסמך', text: 'מילה '.repeat(4000) });
  assert.ok(len() - before < 500, 'הקישור גדל ב-' + (len() - before));

  console.log('arkhiyon: הכול עובר');
})().catch((e) => { console.error(e); process.exit(1); });
