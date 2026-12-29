# -*- coding: utf-8 -*-
"""גל 51, קבוצה b: סודוקו קילר אונליין. להרצה: python -I -X utf8 tools/gal51_b.py (צריך node)."""
import itertools, json, os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal51_lib import page, p, ul, table, a, links, add_link

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATH = '/kelim/chashiva/sudoku/killer/'

UNITS = []
for i in range(9):
    UNITS.append(('בשורה %d' % (i + 1), [i * 9 + j for j in range(9)]))
    UNITS.append(('בעמודה %d משמאל' % (i + 1), [j * 9 + i for j in range(9)]))
    UNITS.append(('בריבוע %d' % (i + 1), [(i // 3 * 3 + j // 3) * 9 + i % 3 * 3 + j % 3 for j in range(9)]))


def combos(total, size):
    return ['+'.join(map(str, c)) for c in itertools.combinations(range(1, 10), size) if sum(c) == total]


def at(x):
    return 'בשורה %d, בעמודה %d משמאל' % (x // 9 + 1, x % 9 + 1)


def innie(cages):
    for name, un in UNITS:
        inside = [c for c in cages if set(c['cells']) <= set(un)]
        covered = {x for c in inside for x in c['cells']}
        rest = [x for x in un if x not in covered]
        if len(rest) == 1 and len(un) - len(rest) >= 6:
            return name, rest[0], sum(c['sum'] for c in inside)


def example():
    """לוח הפתיחה: נוצר באותו מחולל של הדף, מזרע קבוע, ונבחר כך שיש בו שלושת צעדי הדוגמה."""
    js = ("var K=require(%s),o=[];for(var s=1;s<=60;s++)o.push(K.generate('easy',s));console.log(JSON.stringify(o))"
          % json.dumps(os.path.join(ROOT, 'assets', 'gal51b.js').replace('\\', '/')))
    for pz in json.loads(subprocess.check_output(['node', '-e', js], encoding='utf-8')):
        single = [c for c in pz['cages'] if len(c['cells']) == 1]
        pair = [c for c in pz['cages'] if len(c['cells']) == 2 and len(combos(c['sum'], 2)) == 1]
        inn = innie(pz['cages'])
        if single and pair and inn and len(single) <= 14:
            name, x, s = inn
            assert pz['sol'][x] == 45 - s
            return pz, single[0], pair[0], inn
    raise SystemExit('no example')


def board(pz):
    cage = {x: c for c in pz['cages'] for x in c['cells']}
    out = []
    for x in range(81):
        cells, r, c = cage[x]['cells'], x // 9, x % 9
        cls = ['g51k-c']
        if r == 0 or x - 9 not in cells:
            cls.append('ct')
        if r == 8 or x + 9 not in cells:
            cls.append('cb')
        if c == 0 or x - 1 not in cells:
            cls.append('cl')
        if c == 8 or x + 1 not in cells:
            cls.append('cr')
        s = cage[x]['sum'] if cells[0] == x else ''
        out.append('<button type="button" class="%s" data-g51-cell aria-pressed="false" aria-label="שורה %d עמודה %d, ריקה, כלוב בסכום %d">'
                   '<span class="g51k-s">%s</span><span class="g51k-v"></span><span class="g51k-n"></span></button>'
                   % (' '.join(cls), r + 1, c + 1, cage[x]['sum'], s))
    return '<div class="g51k-board" dir="ltr" role="group" aria-label="לוח סודוקו קילר">%s</div>' % ''.join(out)


STYLE = ('<style>.g51k-board{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));width:100%;max-width:486px;margin:8px auto;border:3px solid #14213d;box-sizing:border-box}'
         '.g51k-c{position:relative;display:block;aspect-ratio:1;min-width:0;min-height:24px;margin:0;padding:0;border:0;border-right:1px solid #aab8d6;border-bottom:1px solid #aab8d6;border-radius:0;background:#fff;color:#0a3fb5;font:inherit;cursor:pointer;overflow:hidden}'
         '.g51k-c:nth-child(3n){border-right:2px solid #14213d}.g51k-c:nth-child(9n){border-right:0}'
         '.g51k-c:nth-child(n+19):nth-child(-n+27),.g51k-c:nth-child(n+46):nth-child(-n+54){border-bottom:2px solid #14213d}.g51k-c:nth-child(n+73){border-bottom:0}'
         '.g51k-c::before{content:"";position:absolute;inset:2px;border:0 dashed #c2410c;pointer-events:none}'
         '.g51k-c.ct::before{border-top-width:1.5px}.g51k-c.cb::before{border-bottom-width:1.5px}.g51k-c.cl::before{border-left-width:1.5px}.g51k-c.cr::before{border-right-width:1.5px}'
         '.g51k-c.cage{background:#eef3ff}.g51k-c.sel{background:#ffe9a8}.g51k-c.bad{background:#ffd5d5;color:#a30d0d}.g51k-c:focus-visible{outline:3px solid #ff7a00;outline-offset:-3px}'
         '.g51-card .g51k-s{position:absolute;top:2px;left:3px;font-size:.62rem;font-weight:800;line-height:1;color:#14213d;background:inherit;z-index:1}'
         '.g51-card .g51k-v{display:block;font-size:clamp(1.1rem,5.5vw,1.7rem);font-weight:800;color:inherit;padding-top:4px}'
         '.g51k-n{position:absolute;inset:11px 3px 3px;display:grid;grid-template-columns:repeat(3,1fr);font-size:.5rem;line-height:1.1;color:#334155}.g51k-n:empty{display:none}.g51k-n i{font-style:normal}'
         '.g51k-pad{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:3px;max-width:486px;margin:8px auto}.g51k-pad .g51-b{min-width:0;padding:0;font-size:1.3rem}'
         '.g51-card h2{font-size:1.15rem;color:#14213d;text-align:center;margin:4px 0}'
         '.seo-txt li a.gold,.seo-txt p a.gold{display:inline-block;min-height:24px}.seo-txt table{width:100%;border-collapse:collapse;text-align:center}.seo-txt th,.seo-txt td{border:1px solid #8ea0c4;padding:6px 3px}'
         '@media print{html{background:#fff!important}html::before,html::after,body::before,body::after{display:none!important}body{min-height:0!important}body *:not(:has(.g51k-print)):not(.g51k-print):not(.g51k-print *){display:none!important}body,body *:has(.g51k-print){margin:0!important;padding:0!important;border:0!important;background:#fff!important;box-shadow:none!important}'
         '.g51k-c,.g51k-c.cage,.g51k-c.sel,.g51k-c.bad{background:#fff!important}.g51k-board{max-width:170mm}.g51k-s{font-size:11pt!important}.g51k-v{font-size:20pt!important}}</style>')


def btn(attr, label, cls='', extra=''):
    return '<button type="button" class="g51-b%s" %s%s>%s</button>' % (cls, attr, extra, label)


def build():
    pz, single, pair, (uname, ux, usum) = example()
    levels = ''.join(btn('data-g51-level="%s"' % k, v, extra=' aria-pressed="%s"' % ('true' if k == 'easy' else 'false'))
                     for k, v in (('easy', 'קל'), ('medium', 'בינוני'), ('hard', 'קשה')))
    pad = ''.join(btn('data-g51-d="%d"' % d, d) for d in range(1, 10))
    widget = (STYLE +
              "<div class=\"g51\"><div class=\"g51-card\" data-g51=\"killer\" data-g51-puzzle='%s'>" % json.dumps(pz, separators=(',', ':')) +
              '<h2>בחרו רמה ושחקו</h2><div class="g51-btns">' + levels + '</div>'
              '<div class="g51k-print">' + board(pz) + '</div>'
              '<div class="g51k-pad" dir="ltr">' + pad + '</div>'
              '<div class="g51-btns">' + btn('data-g51-pencil', 'עיפרון', extra=' aria-pressed="false"') + btn('data-g51-erase', 'מחיקה') +
              btn('data-g51-undo', 'ביטול') + btn('data-g51-hint', 'רמז') + btn('data-g51-check', 'בדיקה', ' g51-main') + btn('data-g51-print', 'הדפסה') + '</div>'
              '<p class="g51-note" data-g51-msg role="status" aria-live="polite">נוגעים במשבצת ואז בספרה. המספר הקטן הוא סכום הכלוב.</p>'
              '<p class="g51-note" data-g51-combos aria-live="polite">בחרו משבצת, ויוצגו כאן הצירופים האפשריים לכלוב שלה.</p>'
              '</div></div>')

    forced = [(2, (3, 4, 16, 17)), (3, (6, 7, 23, 24)), (4, (10, 11, 29, 30)), (5, (15, 16, 34, 35)),
              (6, (21, 22, 38, 39)), (7, (28, 29, 41, 42))]
    rows = []
    for size, sums in forced:
        for s in sums:
            c = combos(s, size)
            assert len(c) == 1, (size, s, c)
        rows.append(['%d' % size, ' · '.join('<span class="g51-ltr">%d = %s</span>' % (s, combos(s, size)[0]) for s in sums)])
    two = [['%d' % s, '<span class="g51-ltr">%s</span>' % ' , '.join(combos(s, 2))] for s in range(3, 18)]

    def tb(head, body):
        return '<div class="g51-scroll">%s</div>' % table(head, body)

    pc = combos(pair['sum'], 2)[0].split('+')
    secs = [
        ('חוקי סודוקו קילר: סודוקו עם כלובי סכומים',
         p('<strong>סודוקו קילר</strong> הוא סודוקו שבו, במקום ספרות פתוחות בהתחלה, הלוח מחולק לאזורים קטנים שנקראים כלובים. הכלובים מסומנים בקו מקווקו, ובפינה של כל אחד מהם כתוב מספר. המספר הזה הוא סכום הספרות בתוך הכלוב. לכן המשחק משלב את ההיגיון של סודוקו רגיל עם חיבור פשוט, ולפעמים נקרא גם סודוקו סכומים.') +
         p('ארבעה חוקים, וזה הכול:') +
         ul('בכל שורה מופיעות הספרות 1 עד 9, כל אחת פעם אחת.',
            'בכל עמודה מופיעות הספרות 1 עד 9, כל אחת פעם אחת.',
            'בכל ריבוע של 3 על 3 מופיעות הספרות 1 עד 9, כל אחת פעם אחת.',
            'בכל כלוב הספרות מסתכמות למספר שכתוב בו, ואף ספרה לא חוזרת בתוך אותו כלוב.') +
         p('כלוב יכול לעבור את הגבול בין שני ריבועים, ואז שני החוקים חלים עליו יחד. כלוב של משבצת אחת הוא למעשה מתנה: הסכום שלו הוא הספרה עצמה. עוד לא פתרתם סודוקו רגיל? כדאי להתחיל ב' + a('/kelim/chashiva/sudoku/kal/', 'לוח סודוקו קל') + ', ורק אחר כך להוסיף את הסכומים.')),
        ('איך פותרים סודוקו קילר: כלל ה־45',
         p('הסכום של הספרות 1 עד 9 הוא 45. מכאן שכל שורה, כל עמודה וכל ריבוע מסתכמים בדיוק ל־45. זה הכלי החזק ביותר במשחק, ושווה להפעיל אותו כבר בתחילת הפתרון.') +
         p('<strong>משבצת פנימית:</strong> אם כל הכלובים שנמצאים בשלמותם בתוך ריבוע מכסים אותו חוץ ממשבצת אחת, מחברים את הסכומים שלהם ומחסרים מ־45. התוצאה היא הספרה שבמשבצת שנשארה.') +
         p('<strong>משבצת בולטת:</strong> אם הכלובים מכסים את כל הריבוע ובולטים ממנו במשבצת אחת, מחברים את הסכומים ומחסרים 45. ההפרש הוא הספרה שבמשבצת הבולטת.') +
         p('אותו רעיון עובד גם על שתי שורות יחד (90) או על שלוש עמודות (135). כשנשארות שתי משבצות ולא אחת, לא מקבלים ספרה אלא סכום של זוג, וגם זה מצמצם מאוד את האפשרויות.')),
        ('דוגמה מהלוח שנפתח בדף: שלושה צעדים ראשונים',
         p('הדוגמה מתייחסת ללוח ברמה הקלה שמופיע כשנכנסים לדף. עמודות נספרות משמאל לימין, ושורות מלמעלה למטה. הריבועים ממוספרים 1 עד 9, משמאל לימין ומלמעלה למטה.') +
         ul('<strong>כלוב של אחת:</strong> %s יש כלוב בן משבצת יחידה בסכום %d. כותבים שם %d.' % (at(single['cells'][0]), single['sum'], single['sum']),
            '<strong>כלוב עם צירוף אחד:</strong> הכלוב שמתחיל %s הוא זוג בסכום %d. רק <span class="g51-ltr">%s+%s</span> מתאים, ולכן שתי הספרות האלה כבר תפוסות בכל שורה, עמודה או ריבוע שמכילים את שתי המשבצות.' % (at(pair['cells'][0]), pair['sum'], pc[0], pc[1]),
            '<strong>כלל ה־45:</strong> %s הכלובים השלמים מסתכמים ל־%d, ולכן במשבצת שנשארה (%s) נמצאת הספרה <span class="g51-ltr">45 − %d = %d</span>.' % (uname, usum, at(ux), usum, 45 - usum)) +
         p('מכאן ממשיכים כמו בסודוקו רגיל: כל ספרה שנכתבה מוציאה אפשרויות מהשכנים, ופותחת את הצעד הבא. אם נתקעתם, הכפתור "רמז" ממלא את המשבצת שבחרתם.')),
        ('טבלת צירופים לסודוקו קילר',
         p('חלק מהסכומים אפשר להרכיב בדרך אחת בלבד. אלה הכלובים שכדאי לחפש קודם, כי יודעים מיד אילו ספרות נמצאות בהם, גם אם עוד לא יודעים את הסדר.') +
         tb(['משבצות', 'סכומים עם צירוף יחיד'], rows) +
         p('כלוב של שמונה משבצות מכיל את כל הספרות חוץ מאחת: הספרה החסרה היא 45 פחות הסכום. ולמי שמתחיל, הנה כל הזוגות:') +
         tb(['סכום', 'אפשרויות לשתי משבצות'], two) +
         p('אין צורך לשנן. כשבוחרים משבצת בלוח, כל הצירופים של הכלוב שלה מופיעים מתחתיו.')),
        ('רמות: סודוקו קילר קל, בינוני וקשה',
         p('ההבדל בין הרמות הוא במבנה הכלובים. ברמה הקלה יש הרבה כלובים קטנים, וכמה כלובים של משבצת אחת שמהם אפשר להתחיל. ברמה הבינונית הכלובים גדלים ונקודות הפתיחה מתמעטות. ברמה הקשה רוב הכלובים הם של שלוש וארבע משבצות, ולכן צריך לשלב את כלל ה־45 עם הערות בעיפרון.') +
         p('כל לוח נוצר במכשיר שלכם ברגע שבוחרים רמה. לפני שהוא מוצג, פותר אוטומטי סורק את האפשרויות ומוודא שיש לו פתרון אחד בלבד. אם נמצאו שני פתרונות, הכלובים מפוצלים ונבדקים שוב. חלוקת הרמות היא לפי גודל הכלובים, ולכן ייתכן שלוח מסוים ירגיש קל או קשה יותר מאחרים באותה רמה.')),
        ('עיפרון, בדיקה ורמז: איך משחקים כאן',
         p('נוגעים במשבצת ואז בספרה. במחשב אפשר גם להקליד ולנוע עם החיצים. במצב "עיפרון" רושמים כמה אפשרויות קטנות באותה משבצת, וכשכותבים ספרה היא נמחקת לבד מההערות בשורה, בעמודה, בריבוע ובכלוב. ספרה שמתנגשת עם ספרה אחרת, או כלוב שהסכום שלו עבר את היעד, נצבעים באדום. "בדיקה" מסמנת ספרות שגויות, ו"ביטול" מחזיר צעד אחורה.') +
         p('שימו לב: הלוח לא נשמר אחרי סגירת הדף או ריענון שלו. אם רוצים להמשיך מאוחר יותר, השאירו את הלשונית פתוחה.')),
        ('סודוקו קילר להדפסה',
         p('הכפתור "הדפסה" שולח למדפסת את הלוח בלבד, עם הכלובים והסכומים, בלי כפתורים ובלי תפריטים. ספרות שכבר כתבתם יודפסו גם הן, ולכן להדפסת לוח נקי בחרו רמה מחדש ואז הדפיסו. אפשר גם לשמור את התצוגה כקובץ PDF מתוך חלון ההדפסה. צריכים כמה לוחות רגילים בדף אחד? יש ' + a('/kelim/chashiva/sudoku/lehadpasa/', 'סודוקו להדפסה עם פתרונות') + '.')),
        ('עוד חידות מספרים',
         links(('/kelim/chashiva/sudoku/', 'סודוקו יומי'), ('/kelim/chashiva/sudoku/beinoni/', 'סודוקו בינוני'),
               ('/kelim/chashiva/sudoku/kashe/', 'סודוקו קשה'), ('/kelim/chashiva/sudoku/yeladim/', 'סודוקו לילדים'),
               ('/kelim/chashiva/sudoku/pitaron/', 'פתרון סודוקו'), ('/kelim/chashiva/kakuro/', 'קאקורו: תשבץ סכומים'),
               ('/kelim/chashiva/', 'כל משחקי החשיבה'))),
    ]
    faq = [
        ('מה זה סודוקו קילר?', 'סודוקו שבו הלוח מחולק לכלובים, ובכל כלוב כתוב סכום הספרות שבו. חוקי הסודוקו הרגילים נשמרים, ובתוך כלוב אסור לספרה לחזור.'),
        ('מה ההבדל בין סודוקו קילר לסודוקו רגיל?', 'בסודוקו רגיל מתחילים מספרות נתונות. בסודוקו קילר מתחילים מסכומים, ולכן צריך לשלב היגיון עם חיבור פשוט.'),
        ('איך מתחילים לפתור?', 'מחפשים כלובים של משבצת אחת, אחר כך כלובים עם צירוף יחיד כמו 3, 4, 16 או 17 בשתי משבצות, ואז מפעילים את כלל ה־45.'),
        ('האם ספרה יכולה לחזור בתוך כלוב?', 'לא. גם אם הכלוב עובר בין שתי שורות או שני ריבועים, כל ספרה מופיעה בו לכל היותר פעם אחת.'),
        ('האם לכל לוח יש פתרון אחד?', 'כן. כל לוח נבדק בפותר אוטומטי לפני שהוא מוצג, ומוצג רק אם נמצא לו פתרון אחד בלבד.'),
        ('אפשר לשחק בטלפון?', 'כן. הלוח מתאים את עצמו לרוחב המסך, והספרות נבחרות בכפתורים שמתחתיו. אין צורך להתקין אפליקציה.'),
        ('המשחק בחינם?', 'כן, בחינם, בלי הגבלה, בלי הרשמה ובלי פרסומות. זה חלק ממיזם הכלים של גילעד רחמים.'),
    ]
    page(PATH, 'chashiva_sudoku_killer', 'סודוקו קילר אונליין: פתרו לוחות עם כלובי סכומים',
         'סודוקו קילר בחינם ובעברית: בחרו רמה ופתרו לוח עם פתרון יחיד. רשמו הערות, קבלו רמז, בדקו והדפיסו.',
         'סודוקו קילר אונליין', 'שלוש רמות, לוח חדש בכל לחיצה, הערות בעיפרון, רמז, בדיקה והדפסה.',
         [['משחקי חשיבה', '/kelim/chashiva/'], ['סודוקו', '/kelim/chashiva/sudoku/'], ['סודוקו קילר', None]],
         'b', 'killer', widget, secs, faq)

    anchor = '<p>אוהבים מספרים?'
    add_link('/kelim/chashiva/sudoku/', anchor,
             '<p>רוצים אתגר עם חיבור? נסו <a class="gold" href="%s">סודוקו קילר עם כלובי סכומים</a>.</p>' % PATH)


build()
