// מצב הבודק (מטא): כרטיסי הדגמה קבועים מהקוד, מבודדים לגמרי מהמאגר. הקובץ לא קורא ולא כותב
// cards / photos / waitlist, ואין לו גישה ל-DB בכלל: את תקרת הניסיונות סופר shiduchim.js.
// הקוד (env.REVIEW_CODE) נמסר רק בטופס הבקשה. ביטול: npx wrangler secret delete REVIEW_CODE
const HOURS = 24;

const demo = (id, gender, photo, name, age, city, area, status, life, work, about, want) => ({
  id, gender, photo,
  card: { name, age, city, area, height: '', status, life, work, family: 'משפחה לדוגמה', about, want, ages: '22-35' },
});

export const DEMO = [
  demo(1, 'f', 'yes', 'דוגמה א', 26, 'ירושלים', 'ירושלים והסביבה', 'רווקה', 'דתי לאומי', 'מורה (דוגמה)', 'כרטיס הדגמה בלבד, לא אדם אמיתי.', 'טקסט לדוגמה: מחפשת להקים בית.'),
  demo(2, 'f', 'mutual', 'דוגמה ב', 29, 'חיפה', 'חיפה והקריות', 'רווקה', 'מסורתי', 'מהנדסת (דוגמה)', 'כרטיס הדגמה בלבד, לא אדם אמיתי.', 'טקסט לדוגמה: מחפשת בן זוג לנישואין.'),
  demo(3, 'f', 'yes', 'דוגמה ג', 31, 'באר שבע', 'דרום', 'גרושה', 'דתי לאומי', 'אחות (דוגמה)', 'כרטיס הדגמה בלבד, לא אדם אמיתי.', 'טקסט לדוגמה: מחפשת קשר רציני.'),
  demo(4, 'm', 'yes', 'דוגמה ד', 28, 'פתח תקווה', 'מרכז', 'רווק', 'דתי לאומי', 'מתכנת (דוגמה)', 'כרטיס הדגמה בלבד, לא אדם אמיתי.', 'טקסט לדוגמה: מחפש להקים בית.'),
  demo(5, 'm', 'mutual', 'דוגמה ה', 33, 'צפת', 'צפון', 'רווק', 'תורני', 'מלמד (דוגמה)', 'כרטיס הדגמה בלבד, לא אדם אמיתי.', 'טקסט לדוגמה: מחפש בת זוג לנישואין.'),
  demo(6, 'm', 'yes', 'דוגמה ו', 36, 'אשקלון', 'דרום', 'גרוש', 'מסורתי', 'טכנאי (דוגמה)', 'כרטיס הדגמה בלבד, לא אדם אמיתי.', 'טקסט לדוגמה: מחפש קשר רציני.'),
];

async function sign(env, exp) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode((env.SALT || 'dev') + '|' + env.REVIEW_CODE), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode('review|' + exp));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const reviewOn = (env) => String(env.REVIEW_CODE || '').length >= 10;

export async function reviewToken(env, code) {
  if (String(code || '').trim() !== env.REVIEW_CODE) return '';
  const exp = Date.now() + HOURS * 3600000;
  return 'rv.' + exp + '.' + await sign(env, exp);
}

export async function reviewValid(env, t) {
  const [tag, exp, mac] = String(t || '').split('.');
  if (tag !== 'rv' || !(Number(exp) > Date.now()) || !mac) return false;
  return mac === await sign(env, Number(exp));
}
