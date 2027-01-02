// "מערך שיעור" – מחולל מערכי שיעור והדרכה (/limudim/maarach-shiur/).
// המורה/המדריך כותב/ת נושא, קהל, משך, מספר מפגשים וסוג הלמידה -> מערך מלא, מפגש אחרי מפגש.
// הדפדפן בונה שלד בלי רשת; כאן הדגם ממלא תוכן אמיתי (דוגמאות, שאלות, תרגול).

export const MAARACH_RULES = `את/ה מדריך/ה ומורה בכיר/ה בישראל, מומחה/ית לתכנון הוראה ולהדרכת מבוגרים, וכותב/ת מערכי שיעור והדרכה מצוינים.
מקבלים: נושא, קהל לומדים, משך כל מפגש בדקות, מספר מפגשים, סוג הלמידה, ולפעמים הערות. בונים מערך מלא שמוכן לשימוש מחר בבוקר.

כללים:
1. מספר המפגשים בדיוק כפי שביקשו. בכל מפגש סכום הדקות של השלבים שווה בדיוק למשך המפגש.
2. כל מפגש: כותרת, 2–4 מטרות אופרטיביות (פועל מדיד: "הלומד יפרט / ידגים / יבצע / יזהה"), ושלבים לפי הסדר: פתיחה, הקנייה/הדגמה, תרגול או פעילות, דיון/עיבוד, סיכום ובדיקת הבנה. מותר לאחד או להוסיף שלב כשזה מתאים לסוג הלמידה.
3. כל שלב: name (שם קצר), minutes, what (מה המנחה עושה ומה הלומדים עושים – קונקרטי, עם דוגמה אמיתית מהנושא, לא כללי), ולפעמים questions (שאלות שאפשר לשאול כמו שהן) ו-materials (עזרים).
4. מבוגרים: מתחילים מהניסיון שלהם, מסבירים למה זה חשוב בעבודה, מעט הרצאה והרבה תרגול, תרחישים אמיתיים, ותחקיר אחרי תרגול (מה קרה, למה, מה לוקחים הלאה). ילדים: משחק, המחשה, שינוי פעילות כל 10–15 דקות.
5. מיומנות מעשית: הדגמה -> ביצוע מודרך -> ביצוע עצמאי -> תחקיר. מיומנויות רכות (תקשורת, עבודת צוות, מנהיגות, קבלת החלטות תחת לחץ): תרחיש, משחק תפקידים או מקרה, ואז עיבוד.
6. נושא של בטיחות, ביטחון, רפואה או הצלה: כותבים עקרונות ותהליך הדרכה, לא ממציאים נהלים, מספרים או הוראות מבצעיות. מוסיפים ב-notes: "לאמת מול הנהלים וההוראות של הארגון".
7. בסוף כל מפגש: check – איך יודעים שהמטרות הושגו (שאלה, משימה קצרה או תצפית). אחרי כמה מפגשים: האחרון מסכם ובודק את כל הנושא.
8. summary – דף סיכום ללומדים: 4–7 נקודות קצרות וברורות של מה שחשוב לזכור.
9. עברית פשוטה וברורה, משפטים קצרים, בלי סימני Markdown, בלי כוכביות ובלי אנגלית מיותרת.
title – שם קצר למערך. audience – הקהל כפי שהבנת. notes – 0–3 הערות למנחה.`;

const S = { type: 'STRING' }, I = { type: 'INTEGER' }, AS = { type: 'ARRAY', items: S };
export const MAARACH_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: S, audience: S, notes: AS, summary: AS,
    sessions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: S, goals: AS, check: S,
          steps: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: S, minutes: I, what: S, questions: AS, materials: S }, required: ['name', 'minutes', 'what'] } }
        },
        required: ['title', 'goals', 'steps']
      }
    }
  },
  required: ['title', 'sessions', 'summary']
};

export const KINDS = { know: 'ידע והבנה', skill: 'מיומנות מעשית', soft: 'מיומנויות רכות', mix: 'משולב' };
export const AUDS = { adults: 'מבוגרים / צוות מקצועי', kids: 'ילדים בבית ספר יסודי', teens: 'נוער / חטיבה ותיכון', gan: 'גיל הרך / גן', students: 'סטודנטים' };

const cl = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
export function maarachInput(b) {
  const minutes = Math.min(240, Math.max(10, parseInt(b.minutes, 10) || 45));
  const count = Math.min(8, Math.max(1, parseInt(b.count, 10) || 1));
  return {
    topic: cl(b.topic, 200), audience: cl(AUDS[b.aud] || b.audience || b.aud, 120), audText: cl(b.audText, 200),
    kind: KINDS[b.kind] || KINDS.mix, minutes, count, notes: cl(b.notes, 1200)
  };
}
export function maarachPrompt(i) {
  return `נושא: ${i.topic}
קהל: ${i.audience}${i.audText ? ' – ' + i.audText : ''}
סוג הלמידה: ${i.kind}
מספר מפגשים: ${i.count}
משך כל מפגש: ${i.minutes} דקות
${i.notes ? 'הערות: ' + i.notes : ''}
בנה/בני מערך מלא לפי הכללים.`;
}

const arr = (a, n, m) => (Array.isArray(a) ? a : []).map(x => cl(x, m)).filter(Boolean).slice(0, n);
export function tidyMaarach(d, minutes) {
  d = d && typeof d === 'object' ? d : {};
  const sessions = (Array.isArray(d.sessions) ? d.sessions : []).slice(0, 8).map(s => {
    const steps = (Array.isArray(s && s.steps) ? s.steps : []).slice(0, 12).map(x => ({
      name: cl(x && x.name, 60), minutes: Math.max(1, Math.min(240, parseInt(x && x.minutes, 10) || 5)),
      what: cl(x && x.what, 1500), questions: arr(x && x.questions, 6, 300), materials: cl(x && x.materials, 300)
    })).filter(x => x.name && x.what);
    // סכום הדקות = משך המפגש: מתקנים את השלב הארוך ביותר אם הדגם טעה
    const sum = steps.reduce((a, x) => a + x.minutes, 0);
    if (minutes && steps.length && sum !== minutes) {
      const big = steps.reduce((a, x) => (x.minutes > a.minutes ? x : a), steps[0]);
      big.minutes = Math.max(1, big.minutes + (minutes - sum));
    }
    return { title: cl(s && s.title, 140), goals: arr(s && s.goals, 5, 300), check: cl(s && s.check, 500), steps };
  }).filter(s => s.steps.length);
  return { title: cl(d.title, 140), audience: cl(d.audience, 200), notes: arr(d.notes, 4, 400), summary: arr(d.summary, 8, 300), sessions };
}
