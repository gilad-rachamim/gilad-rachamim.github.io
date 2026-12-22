# מה לענות לליד שכתב בווטסאפ מדף /matana/ – בלי לפתוח את דף הנחיתה.
# קורא את tools/data/matana-pages.json (אותו מקור שבונה את הדפים), מזהה לפי הנוסח המוכן
# של הכפתור מאיזה דף ומאיזה שלב הגיעה ההודעה, ומחזיר: דף, קמפיין, תשובה מוצעת, הצעת המשך.
#
#   python -I -X utf8 tools/matana_reply.py "שלום גילעד, אשמח לקבל את המתנה: ..." [--name מיטל]
#   python -I -X utf8 tools/matana_reply.py --all      (מדריך מלא לכל הדפים)
#
# התשובה היא טיוטה: גילעד מאשר לפני שליחה, כמו תמיד.
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, 'data', 'matana-pages.json')

# הקמפיינים של הסבב השני (24.11.2026) לפי הדף שהם מפנים אליו.
CAMPAIGN = {
    'orchei-din': 'orchei2', 'roe': 'roe2', 'esek': 'esek2', 'claude': 'claude2',
    'kelim': 'kelim2', 'mohel-kurs': 'kurs6',
}

LADDER_BIZ = [
    ('כלי ממותג', '290 ₪', 'https://payhip.com/b/M5xC6'),
    ('ערכת כלים לאתר', '590 ₪', 'https://payhip.com/b/8utXB'),
    ('עסק דיגיטלי', '990 ₪', 'https://payhip.com/b/bPiCF'),
]
LADDER_CLAUDE = [
    ('קבוצת עבודה + 30 בקשות', '18 ₪', 'https://payhip.com/b/kNyeO'),
    ('הקורס המלא', '147 ₪', 'https://payhip.com/b/mXida'),
]


def norm(s):
    s = re.sub(r'[‎‏‪-‮]', '', s or '')
    s = s.replace('׳', "'").replace('״', '"')
    s = re.sub(r'(גילעד) רחמים', r'\1', s)  # נוסחים ישנים בלי שם המשפחה עדיין מותאמים (22.12.2026)
    return re.sub(r'\s+', ' ', s).strip()


CODE_RE = re.compile(r'\(\s*קוד\s*:\s*([A-Za-z0-9_-]+)\s*\)')


def split_code(text):
    """מוציא את "(קוד: קמפיין-מודעה)" מסוף ההודעה. מחזיר (טקסט בלי הקוד, קוד או '')."""
    t = norm(text)
    m = CODE_RE.search(t)
    if not m:
        return t, ''
    return norm(t[:m.start()] + ' ' + t[m.end():]), m.group(1)


def load():
    with open(DATA, encoding='utf-8') as f:
        return json.load(f)['pages']


def what_they_want(p):
    return p.get('wa_bonus', '')


BIZ = ''  # שם העסק כפי שמופיע בפרופיל הווטסאפ של הליד (--biz); ריק = שואלים רק על השם

# דוגמה מלאה לפרטים שאפשר לשלוח (רשות), לפי סוג הדף
EXAMPLE = {
    'esek': ['שם: קפה שקד', 'תחום: בית קפה חלבי', 'טלפון להזמנות: 050-0000000', 'לוגו: תמונה (גם צילום של השלט מספיק)', 'תפריט או מחירון: צילום'],
    'kelim': ['שם: סטודיו אלון', 'תחום: הפקת פודקאסטים', 'טלפון לפניות: 050-0000000', 'לוגו: תמונה'],
    'roe': ["שם: כהן ושות', רואי חשבון", 'תחום: עצמאים ועסקים קטנים', 'טלפון לפניות: 050-0000000', 'לוגו: תמונה', 'אתר: אם יש'],
    'orchei-din': ["שם: לוי ושות', משרד עורכי דין", 'תחום: דיני עבודה', 'טלפון לפניות: 050-0000000', 'לוגו: תמונה', 'אתר: אם יש'],
}


def reply_for(p, stage, extra, name):
    """28.11.2026: תשובה אחידה – קישור לדוגמה, ובקשה רק לשם העסק ולוגו. הטלפון = המספר שממנו כתבו."""
    hi = f'היי {name}, איזה כיף שכתבת 😊' if name else 'היי, איזה כיף שכתבת 😊'
    kind = p.get('upsell')
    if kind in ('branded', 'claude'):
        # 28.11.2026 (גילעד): שום שאלה לא חוסמת את המתנה. דוגמה מיד, פרטים הם רשות, ומי ששותק מקבל בכל זאת.
        who = p.get('upsell_for') or 'העסק'
        if kind == 'claude':
            lines = [hi, 'הנה המדריך הקצר: איך מתחילים עם Claude 👇', p['demo'], '',
                     'יש בו שלושה צעדים להתחלה וחמש בקשות מוכנות להעתקה.',
                     'ומה הדבר הראשון שהיית רוצה ש-Claude יעשה בשבילך? כתוב/כתבי לי, ואשלח בקשה מוכנה בדיוק לזה.']
            nxt = 'אין מה לחכות לו: המדריך כבר נשלח. ענה על השאלה – לנסח לו בקשה מוכנה, ואז להציע את הקבוצה (18 ₪) והקורס (147 ₪).'
            ladder = LADDER_CLAUDE
        else:
            ex = EXAMPLE.get(p['slug'], EXAMPLE['esek'])
            if BIZ:
                lines = [hi, 'הנה דוגמה לאיך זה נראה 👇', p['demo'], '',
                         f'אני מכין לך כזה על שם "{BIZ}", ושולח לך מחר.',
                         'רוצה שאוסיף פרטים? אפשר לשלוח לי עכשיו, למשל:']
                tail = 'לא חובה. מה שלא יגיע, אכין לבד.'
                nxt = f'לבנות מחר על שם "{BIZ}" גם בלי תגובה (סקיל matana-gift; בלי לוגו – לוגו פשוט שאני מכין); הפניות למספר שממנו כתבו.'
            else:
                lines = [hi, 'הנה דוגמה לאיך זה נראה 👇', p['demo'], '',
                         f'על איזה שם להכין לך? מספיק שם {who}, ואני מכין ושולח מחר.',
                         'ואם בא לך, אפשר לצרף עוד פרטים, למשל:']
                tail = 'רק השם חובה. את השאר אכין לבד.'
                nxt = 'אין שם עסק בפרופיל: מחכים לשם בלבד, ואז בונים (סקיל matana-gift); הפניות למספר שממנו כתבו.'
            lines += ex + [tail]
            ladder = LADDER_BIZ
        nxt += ' הטיוטה לאישור גילעד רחמים, והוא שולח ביד.'
        if extra:
            nxt = f'הליד הוסיף: "{extra}" – להתייחס לזה בתשובה. ' + nxt
    elif kind == 'mohel':
        # נוסחי המוהל: לקרוא קודם ~/.claude/skills/mohel-deploy/references/taste.md
        lines = [hi, 'שמח מאוד שפנית.', 'מתי נוח לך לשיחת היכרות קצרה של 10 דקות? אפשר גם עכשיו בהודעות.']
        nxt = 'לתאם שיחת היכרות; את הנוסח לבדוק מול taste.md של המוהל לפני שליחה.'
        ladder = [('קורס המוהלים', 'לפי דף הקורס', '/matana/mohel-kurs/')]
    else:
        lines, nxt, ladder = [hi], 'דף בלי תסריט – לבדוק ידנית.', []
    if stage == 'thanks':
        nxt = 'הוא כבר קיבל את המתנות במייל (לחץ מדף התודה) – ליד חם במיוחד. ' + nxt
    return '\n'.join(lines), nxt, ladder


def match(text, pages):
    t = norm(text)
    best = None
    for p in pages:
        # wa_old: הנוסחים הקודמים (דף שנשאר פתוח אצל מישהו, או הודעה שנשלחה לפני ההחלפה)
        old = p.get('wa_old') or []
        tpls = [('first', p.get('wa_text')), ('thanks', p.get('wa_thanks'))] + list(zip(('first', 'thanks'), old))
        for stage, raw in tpls:
            tpl = norm(raw)
            if not tpl:
                continue
            if t.startswith(tpl):
                score, extra = len(tpl), t[len(tpl):].strip()
            elif len(tpl) > 30 and tpl[:30] in t:
                score, extra = 30, ''
            else:
                continue
            # רו"ח ועו"ד חולקים נוסח אחד: קוד הקמפיין בסוף ההודעה מכריע (ראו main)
            if not best or score > best[0]:
                best = (score, p, stage, extra)
    return best


def by_code(m, code, pages):
    """נוסח משותף לכמה דפים (רו"ח / עו"ד): בוחרים את הדף לפי הקמפיין שבקוד."""
    if not m or not code:
        return m
    slug = next((s for s, c in CAMPAIGN.items() if code.split('-')[0] == c), None)
    page = next((p for p in pages if p['slug'] == slug), None)
    if page and norm(page.get('wa_text')) in (norm(m[1].get('wa_text')),):
        return (m[0], page, m[2], m[3])
    if page and m[2] == 'thanks' and norm(page.get('wa_thanks')) == norm(m[1].get('wa_thanks')):
        return (m[0], page, m[2], m[3])
    return m


def show(p, stage, extra, name, code=''):
    reply, nxt, ladder = reply_for(p, stage, extra, name)
    print(f"דף: /matana/{p['slug']}/  ({p.get('label')})")
    print(f"קמפיין: {CAMPAIGN.get(p['slug'], 'לא ידוע')}  |  שלב: {'לחץ מדף התודה (כבר קיבל מייל)' if stage == 'thanks' else 'לחיצה ראשונה בדף'}")
    if code:
        print(f'קוד מודעה: {code}')
    if extra:
        print(f'מה שהוסיף להודעה: {extra}')
    print('--- תשובה מוצעת ---')
    print(reply)
    print('--- הצעד הבא ---')
    print(nxt)
    if ladder:
        print('--- הצעת המשך (רק אחרי שהוא מרוצה) ---')
        for a, b, c in ladder:
            print(f'{a} {b}  {c}')


def main():
    args = sys.argv[1:]
    name = ''
    if '--name' in args:
        i = args.index('--name')
        name = args[i + 1]
        del args[i:i + 2]
    if '--biz' in args:
        global BIZ
        i = args.index('--biz')
        BIZ = args[i + 1]
        del args[i:i + 2]
    pages = load()
    if args and args[0] == '--all':
        for p in pages:
            print('=' * 50)
            show(p, 'first', '', '')
        return
    if not args:
        print(__doc__ or 'שימוש: matana_reply.py "<ההודעה>"')
        sys.exit(2)
    as_json = '--json' in args
    if as_json:
        args.remove('--json')
    clean, code = split_code(' '.join(args))
    m = by_code(match(clean, pages), code, pages)
    if as_json:
        # לסורק האוטומטי (tools/matana_scan.py): שורה אחת בפורמט הגיליון
        if not m:
            print(json.dumps({'matched': False}, ensure_ascii=False))
            sys.exit(1)
        _, p, stage, extra = m
        reply, nxt, ladder = reply_for(p, stage, extra, name)
        print(json.dumps({'matched': True, 'slug': p['slug'], 'page': f"/matana/{p['slug']}/", 'label': p.get('label'),
                          'campaign': CAMPAIGN.get(p['slug'], ''), 'code': code, 'stage': stage, 'extra': extra,
                          'want': what_they_want(p), 'reply': reply, 'next': nxt,
                          'ladder': ' | '.join(f'{a} {b} {c}' for a, b, c in ladder)}, ensure_ascii=False))
        return
    if not m:
        print('לא זוהה: ההודעה לא מתחילה באף נוסח מוכן מדפי /matana/. כנראה לא הגיע מהממומן או שנערך – לבדוק ידנית.')
        sys.exit(1)
    _, p, stage, extra = m
    show(p, stage, extra, name, code)


if __name__ == '__main__':
    main()
