// בודק התוכן של פרגון – רכיב מתחלף.
// חוזה: כל מנוע מחזיר {verdict: 'ok'|'doubt'|'forbidden', reason, engine}.
// תקלה, זמן שנגמר או תשובה לא ברורה = 'doubt'. אף פעם לא 'ok' כברירת מחדל.
//
// שלב 1: אין מנוע חיצוני. שום תמונה לא יוצאת מהשרת; כל תמונה מחכה למנהל הקהילה.
// להחלפה בעתיד: מוסיפים מנוע ל-IMAGE_ENGINES ובוחרים ב-MODERATOR_ENGINE.

const VERDICTS = ['ok', 'doubt', 'forbidden'];
const TIMEOUT_MS = 20000;

const IMAGE_ENGINES = {
  human: async () => ({ verdict: 'doubt', reason: 'human_review' }),
};

export async function moderateImage(env, bytes, meta = {}, engines = IMAGE_ENGINES) {
  const name = env.MODERATOR_ENGINE || 'human';
  const run = Object.prototype.hasOwnProperty.call(engines, name) ? engines[name] : null;
  if (!run) return { verdict: 'doubt', reason: 'engine_missing', engine: name };
  let timer;
  try {
    const timeout = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout')), meta.timeoutMs || TIMEOUT_MS); });
    const r = await Promise.race([run(env, bytes, meta), timeout]);
    if (!r || !VERDICTS.includes(r.verdict)) return { verdict: 'doubt', reason: 'unclear_answer', engine: name };
    return { verdict: r.verdict, reason: String(r.reason || '').slice(0, 80), engine: name };
  } catch (e) {
    return { verdict: 'doubt', reason: 'engine_error', engine: name };
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- טקסט: כללים מקומיים לפי רף התוכן ---------- */
// רשימה קצרה ושמרנית. היא לא מחליפה אדם: מה שלא נתפס כאן אפשר לדווח עליו.
const BAD_WORDS = ['זונה', 'בן זונה', 'שרמוטה', 'כוסאמק', 'כוס אמק', 'כוסעמק', 'מניאק', 'מזדיין', 'להזדיין', 'זין', 'פורנו',
  'fuck', 'shit', 'bitch', 'porn'];
const GAMBLING = ['קזינו', 'הימורים', 'רולטה', 'casino'];
const DOUBT_WORDS = ['אידיוט', 'מטומטם', 'דביל', 'מפגר', 'סתום', 'חרם', 'אל תדברו'];
const ALLOWED_HOSTS = ['hakelim.com', 'www.hakelim.com', 'sefaria.org.il', 'www.sefaria.org.il', 'he.wikipedia.org', 'gov.il', 'www.gov.il', 'www.kolzchut.org.il'];
const BLOCKED_LINKS = /(chat\.whatsapp\.com|wa\.me|t\.me|telegram\.me|bit\.ly|tinyurl\.com|t\.co|goo\.gl|cutt\.ly|is\.gd|rb\.gy)(\/|\b)/i;

// מנרמל לפני חיפוש: מוריד ניקוד, ומאחד אותיות שהופרדו בנקודות או מקפים (ז.ו.נ.ה)
function normalize(s) {
  return s.toLowerCase()
    .replace(/[֑-ׇ​-‏‪-‮]/g, '')
    .replace(/(?<!\p{L})(?:\p{L}[.\-_*'"׳״]){2,}\p{L}(?!\p{L})/gu, (w) => w.replace(/[^\p{L}]/gu, ''));
}
// מילה שלמה, עם אות שימוש אחת לפניה (וה, ב, ל...)
function hasWord(text, word) {
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])[והבלשכמ]{0,2}${esc}($|[^\\p{L}])`, 'u').test(text);
}

export function moderateText(raw) {
  const t = normalize(String(raw || ''));
  const out = (verdict, reason) => ({ verdict, reason, engine: 'rules-v1' });
  if (BAD_WORDS.some(w => hasWord(t, w))) return out('forbidden', 'language');
  if (BLOCKED_LINKS.test(t)) return out('forbidden', 'link');
  if (GAMBLING.some(w => hasWord(t, w))) return out('doubt', 'gambling');
  const links = t.match(/(https?:\/\/|www\.)[^\s]+|\b[a-z0-9-]+\.(com|net|org|co\.il|org\.il|io|me|ly|info|xyz|top)\b[^\s]*/g) || [];
  for (const l of links) {
    let host = '';
    try { host = new URL(/^https?:\/\//.test(l) ? l : 'https://' + l).hostname; } catch (e) { return out('doubt', 'link'); }
    if (!ALLOWED_HOSTS.includes(host)) return out('doubt', 'link');
  }
  const digits = t.replace(/[\s\-().]/g, '');
  if (/(^|\D)(\+?972|0)(5\d|[23489]|7\d)\d{7}(\D|$)/.test(digits) || /(^|\D)\d{9}(\D|$)/.test(digits)) return out('doubt', 'personal_details');
  if (DOUBT_WORDS.some(w => hasWord(t, w))) return out('doubt', 'hurtful');
  return out('ok', '');
}
