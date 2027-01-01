"""משותף לפס הסדרתי: טעינת פרק, יישור מילים למקור, איתור עוגנים."""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
SR = 48000

# מילה בטקסט -> דמות שחייבת להופיע בשוט (המפתח בספריית art.js)
MENTION = {'אמא': 'ima', 'שירה': 'shira', 'יואב': 'yoav', 'איתמר': 'baby', 'התינוק': 'baby', 'תינוק': 'baby',
           'פרעה': 'paro', 'שפרה': 'shifra', 'פועה': 'puah'}
# ויחי: כולל תחיליות (ויעקב, ליוסף, כשיעקב...)
for _name, _k in (('יעקב', 'yaakov'), ('יוסף', 'yosef'), ('יהודה', 'yehuda'), ('מנשה', 'menashe'), ('אפרים', 'efraim'), ('פרעה', 'paro')):
    for _p in ('', 'ו', 'ל', 'ש', 'ול', 'וש', 'מ', 'ומ', 'כש', 'וכש', 'של'):
        MENTION[_p + _name] = _k
# וארא (צפרדע: גם עם ה' הידיעה; הרבים «צפרדעים» לא נדרש)
for _name, _k in (('משה', 'moshe'), ('אהרן', 'aharon'), ('צפרדע', 'tzfardea')):
    for _p in ('', 'ו', 'ל', 'ש', 'ול', 'וש', 'מ', 'ומ', 'כש', 'וכש', 'של') + (('ה', 'וה') if _k == 'tzfardea' else ()):
        MENTION[_p + _name] = _k

SONS = ('yehuda', 'ach', 'ach2', 'ach3')
COMPOSITES = ('mita', 'shikul', 'banim12')
DEATH_WORDS = {'נפטר', 'ונפטר', 'שנפטר', 'כשנפטר', 'מת', 'ומת', 'שמת', 'כשמת', 'קבר', 'קברו', 'וקברו', 'לקבור', 'ולקבור', 'קבורה', 'הלוויה', 'המכפלה'}


def present_keys(actors):
    """מי מצויר בפועל, כולל דמויות בתוך פריטים מורכבים"""
    out = set()
    for a in actors:
        k = a.get('k')
        out.add(k)
        if a.get('hold') == 'baby':
            out.add('baby')
        if k == 'tzfardeim':
            out.add('tzfardea')
        elif k == 'moshek':
            out.add('moshe')
        if k == 'mita' and a.get('state', 'sit') != 'empty':
            out.add(a.get('who', 'yaakov'))
        elif k == 'shikul':
            out |= {'yaakov', 'menashe', 'efraim'}
        elif k == 'banim12':
            out |= set(SONS)
        elif k == 'hug':
            out |= {a.get('a', 'yaakov'), a.get('b', 'yosef')}
    return out


def segments_text(spec, tokens):
    """[(i0, i1)] לכל שוט, לפי העוגנים"""
    starts, pos = [], 0
    for sh in spec['shots']:
        pos = find_anchor(tokens, sh['at'], pos)
        starts.append(pos)
    return list(zip(starts, starts[1:] + [len(tokens)]))


def is_death(words_):
    w = [norm(x) for x in words_]
    return bool(DEATH_WORDS & set(w)) or 'כבר לא איתנו' in ' '.join(w)


def mention_problems(spec, tokens):
    """דמות שמוזכרת מופיעה (בשוט, או בשכן אליו, או הוחרגה ב-off)"""
    specs = spec['shots']
    bad = []
    for k, (i0, i1) in enumerate(segments_text(spec, tokens)):
        sh = specs[k]
        near = set()
        for q in specs[max(0, k - 1):k + 2]:
            near |= present_keys(q.get('a', []))
        death = spec.get('week') == 'vayechi' and is_death(tokens[i0:i1])
        for w in tokens[i0:i1]:
            who = sh.get('means', {}).get(norm(w)) or MENTION.get(norm(w))
            if who and who not in near and who not in sh.get('off', []) and not (death and who == 'yaakov'):
                bad.append('%s (%s)' % (norm(w), sh['at']))
    return sorted(set(bad))


# שבועות הסדרה: מפתח -> (שם הפרשה, ביטוי היעד, נפח חיפוש). שבוע חדש נוסף כאן בלבד.
WEEKS = {
    'shemot': ('שמות', 'פרשת שמות לילדים', '210 בחודש'),
    'vayechi': ('ויחי', 'פרשת ויחי לילדים', '140 בחודש (מתכנן מילות המפתח, research-2026-12-10-sipurim.md)'),
    'vaera': ('וארא', 'פרשת וארא לילדים', '170 בחודש (מתכנן מילות המפתח, 29.12.2026)'),
    'bo': ('בא', 'פרשת בא לילדים', 'למדוד לפני אריזה'),
    'beshalach': ('בשלח', 'פרשת בשלח לילדים', 'למדוד לפני אריזה'),
    'yitro': ('יתרו', 'פרשת יתרו לילדים', 'למדוד לפני אריזה'),
}


def week_info(week):
    """(שם הפרשה, ביטוי היעד, נפח חיפוש)"""
    if week not in WEEKS:
        raise SystemExit('שבוע לא מוגדר ב-common.WEEKS: %s' % week)
    return WEEKS[week]


# --- גיאומטריית הפריים (משותף ל-build, gate, plan)
NON_PERSON = {'cat', 'q', 'tzon', 'teiva', 'reeds', 'beer', 'sneh', 'bowl', 'mateh', 'gedi', 'arisa', 'kubiyot', 'lapid', 'choshen', 'baby', 'camel', 'wagon', 'foot', 'sandals',
              'tzfardea', 'tzfardeim', 'kinim', 'para', 'kivsa', 'sus', 'tanin', 'matot', 'kubiya', 'migdal', 'yad', 'levenim', 'mapa_goshen', 'tanur', 'avak', 'anan', 'barad', 'chita', 'refet', 'shaar',
              'chagav', 'arbe', 'etz', 'choshech', 'menora_ktana', 'levana', 'chalon', 'luach', 'mekarer', 'petach', 'matzot', 'maror', 'seder', 'batzek', 'tzrur', 'kelim_kesef', 'makel', 'tik', 'tziur_matza'}
FEET_MAX = 885   # קו הרצפה המקסימלי (פיקסלים): נשאר רווח של 40+ עד תיבת הכתובית
TOP_MIN = 16


def cast_heights():
    out = {}
    for name in ['art.js'] + sorted(f for f in os.listdir(os.path.dirname(HERE)) if f.startswith('art_') and f.endswith('.js')):
        with open(os.path.join(os.path.dirname(HERE), name), encoding='utf-8') as f:
            out.update({m.group(1): float(m.group(2)) for m in re.finditer(r"\n    (\w+):\s*\{ h: ([\d.]+)", f.read())})
    return out


def banim_spots(a):
    """(x, y, קנה מידה) של 12 הבנים, אותו חישוב כמו banim12 ב-art.js"""
    gap, half = a.get('gap', 620), 830
    step = (half - gap / 2) / 3
    ps = min(0.64, step / 250)
    out = []
    for row, y in enumerate((-235, 25)):
        for i in range(6):
            side, j = (-1, i) if i < 3 else (1, 5 - i)
            out.append((side * (half - 70 - j * step - row * step * 0.45), y, ps))
    return out


def shikul_scale(a):
    return max(1, a.get('s', 1))   # ב-art.js ה-scale של shikul נמצא בתוך הערה; מכסים את שני המצבים


def extent(a, H_OF):
    """תיבה חוסמת ביחידות עולם יחסית ל-(x, y): (חצי רוחב, למעלה, למטה), או None"""
    k, s = a['k'], a.get('s', 1)
    if k == 'mita':
        return 455 * s, -(620 if a.get('state', 'sit') == 'sit' else 400) * s, -80 * s   # אין רגליים: תחתית = מסגרת המיטה
    if k == 'shikul':
        s = shikul_scale(a)
        return (455 if a.get('bed', True) is not False else 282) * s, -690 * s, -40 + 80 * s
    if k == 'banim12':
        sp = banim_spots(a)
        ps = sp[0][2]
        return (max(abs(p[0]) for p in sp) + 140 * ps) * s, (-235 - 620 * ps * 1.05) * s, 25 * s
    if k in NON_PERSON or k not in H_OF:
        return None
    sc = s * H_OF[k]
    return 140 * sc, -620 * sc, 0


def faces(a, H_OF):
    """[(שם, x, y, רדיוס)] ביחידות עולם"""
    k, s, x, y = a['k'], a.get('s', 1), a.get('x', 0), a.get('y', 0)
    if k == 'mita':
        st, who = a.get('state', 'sit'), a.get('who', 'yaakov')
        if st == 'empty':
            return []
        return [(who, x - 120 * s, y - 462 * s, 85 * s)] if st == 'sit' else [(who, x - 262 * s, y - 238 * s, 90 * s)]
    if k == 'shikul':
        s = shikul_scale(a)
        return [('yaakov', x, y - 40 + (-90 - 402) * s, 85 * s)] + [
            (n, x + d * s, y - 40 + (80 - 402 * H_OF[n]) * s, 97 * H_OF[n] * s) for n, d in (('menashe', -178), ('efraim', 178))]
    if k == 'banim12':
        return [('banim12', x + px * s, y + (py - 402 * ps) * s, 85 * ps * s) for px, py, ps in banim_spots(a)]
    if k in NON_PERSON or k not in H_OF:
        return []
    sc = s * H_OF[k]
    return [(k, x, y - 402 * sc, (97 if H_OF[k] < 0.8 else 85) * sc)]


def frame_cuts(info):
    """info: {'shots': [...]} -> רשימת דמויות שנחתכות בפריים או שרגליהן מתחת לקו הכתוביות"""
    H_OF = cast_heights()
    W_, H_ = 1920, 1080
    cut = []
    for sg in info['shots']:
        cam = sg.get('cam') or [0, 1.05, 0, 1.15]
        for e in (0.0, 1.0):
            zr = cam[1] + (cam[3] - cam[1]) * e; cx = cam[0] + (cam[2] - cam[0]) * e
            fy = 840 + (zr - 1) * 120 + sg.get('dy', 0)
            for a in sg.get('a', []):
                box = extent(a, H_OF)
                if box is None:
                    continue
                sx = W_ / 2 + (a.get('x', 0) - cx) * zr
                top = fy + (a.get('y', 0) + box[1]) * zr
                half = box[0] * zr
                feet = fy + (a.get('y', 0) + box[2]) * zr
                if feet > FEET_MAX + 0.5:
                    cut.append('%s@%.0fs רגליים נמוכות מדי (%.0f)' % (a['k'], sg.get('t0', 0), feet))
                if top < TOP_MIN or sx - half < 0 or sx + half > W_:
                    cut.append('%s@%.0fs(%s) top=%.0f x=%.0f..%.0f' % (a['k'], sg.get('t0', 0), 'התחלה' if e == 0 else 'סוף', top, sx - half, sx + half))
    return cut


# --- מאסטרינג
MASTER_I = -14.5    # LUFS (שער ההעלאה: video-pack/config.json)
MASTER_TP = -2.0    # תקרת המגביל: מרווח לקידוד AAC, כדי שהשיא בקובץ הסופי יהיה <= -1.5


def loudness(path):
    """(LUFS משולב, שיא אמיתי dBFS)"""
    eb = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                        capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    tail = eb[eb.rfind('Summary:'):]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS', tail).group(1)), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail).group(1))


def master(src, dst):
    """הגבר + מגביל (בדגימת-יתר, כדי לתפוס שיאים אמיתיים) עד MASTER_I; מתקן את ההגבר לפי מה שהמגביל הוריד."""
    gain = MASTER_I - loudness(src)[0]
    for _ in range(4):
        af = 'volume=%.2fdB,aresample=192000,alimiter=limit=%.4f:attack=5:release=80:level=disabled,aresample=%d' % (gain, 10 ** (MASTER_TP / 20), SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', dst], check=True)
        i, tp = loudness(dst)
        if abs(i - MASTER_I) <= 0.2:
            break
        gain += MASTER_I - i
    return i, tp


def load_story(src, n):
    """מחזיר (story, tokens, words): tokens = מילות המקור, words = תזמונים לפי אינדקס."""
    with open(os.path.join(src, 'perakim.json'), encoding='utf-8') as f:
        story = json.load(f)[n - 1]
    tokens = ' '.join(story['text']).split()
    with open(os.path.join(src, 'words-perek%d.json' % n), encoding='utf-8') as f:
        words = json.load(f)
    if len(words) != len(tokens):
        raise SystemExit('מספר המילים בתמלול (%d) שונה מהמקור (%d) – צריך יישור ידני' % (len(words), len(tokens)))
    return story, tokens, words


def norm(w):
    return re.sub(r'[^א-ת0-9]', '', w)


def find_anchor(tokens, phrase, start=0):
    """אינדקס המילה הראשונה של הביטוי, מחפש מ-start. ללא סימני פיסוק."""
    p = [norm(x) for x in phrase.split() if norm(x)]
    t = [norm(x) for x in tokens]
    for i in range(start, len(t) - len(p) + 1):
        if t[i:i + len(p)] == p:
            return i
    raise SystemExit('עוגן לא נמצא (או לא בסדר): ' + phrase)


def mp3_duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return float(out.strip())


def srt_times(cues, gap=0.05):
    """זמני כתוביות לשני מקומות אחרי הנקודה העשרונית, בלי חפיפה: סוף <= התחלת הבאה פחות gap בדיוק.
    (בעיית צף: 0.05000000000000426 מול 0.05 בשער video-pack)"""
    out = []
    for k, (a, b, t) in enumerate(cues):
        a = round(a, 2)
        b = round(b, 2)
        if k + 1 < len(cues):
            b = min(b, round(round(cues[k + 1][0], 2) - gap, 2))
        if b <= a:
            b = round(a + 0.1, 2)
        out.append([a, b, t])
    return out


def cap_word(t, say):
    """החלפת תצוגה בלבד של מילה בכתוביות (לפי מה שנשמע בפועל); הטקסט המסופר לא משתנה. say: {מקור: תצוגה}"""
    for a, b in (say or {}).items():
        if norm(t) == norm(a):
            return t.replace(a, b)
    return t


def unquote(x):
    """מסיר מרכאות של ציטוט מכתוביות (ציטוט מתחלק לכמה כתוביות). גרשיים בתוך מילה (רש"י, ט״ו) נשארים."""
    import re
    return re.sub('(?<![א-ת])["“”„״]|["“”„״](?![א-ת])', '', x)
