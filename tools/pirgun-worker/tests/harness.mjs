// תחליף מקומי ל-D1 ול-R2: מסד SQLite בזיכרון ומאגר קבצים בזיכרון. בלי רשת ובלי חשבון.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

export function makeD1(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    async first() { return db.prepare(sql).get(...args) ?? null; },
    async all() { return { results: db.prepare(sql).all(...args) }; },
    async run() { return this.runSync(); },
    runSync() { return { meta: { changes: Number(db.prepare(sql).run(...args).changes) } }; },
  });
  return {
    raw: db,
    prepare: (sql) => statement(sql),
    // כמו ב-D1: הכול בטרנזקציה אחת
    async batch(list) {
      db.exec('BEGIN');
      try { const out = list.map(s => s.runSync()); db.exec('COMMIT'); return out; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  };
}

export function makeR2() {
  const files = new Map();
  return {
    files,
    async put(key, data) { files.set(key, new Uint8Array(data).slice()); },
    async get(key) {
      const f = files.get(key);
      return f ? { body: f.slice(), arrayBuffer: async () => f.slice().buffer } : null;
    },
    async delete(key) { files.delete(key); },
  };
}

// JPEG זעיר שעובר את הניקוי, עם מידע נסתר (EXIF) ועם זבל אחרי הסוף – כדי לבדוק שנמחקים
export function tinyJpeg(w = 40, h = 30) {
  const seg = (m, data) => [0xff, m, (data.length + 2) >> 8, (data.length + 2) & 255, ...data];
  const text = (s) => [...new TextEncoder().encode(s)];
  return new Uint8Array([
    0xff, 0xd8,
    ...seg(0xe1, text('Exif\0\0SECRET-GPS')),
    ...seg(0xfe, text('SECRET-COMMENT')),
    ...seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0]),
    ...seg(0xda, [1, 1, 0, 0, 63, 0]),
    0x12, 0x34, 0xff, 0x00, 0x56,
    0xff, 0xd9,
    ...text('SECRET-TRAILER'),
  ]);
}
