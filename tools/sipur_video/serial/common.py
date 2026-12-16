"""משותף לפס הסדרתי: טעינת פרק, יישור מילים למקור, איתור עוגנים."""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
SR = 48000

# מילה בטקסט -> דמות שחייבת להופיע בשוט (המפתח בספריית art.js)
MENTION = {'אמא': 'ima', 'שירה': 'shira', 'יואב': 'yoav', 'איתמר': 'baby', 'התינוק': 'baby', 'תינוק': 'baby',
           'פרעה': 'paro', 'שפרה': 'shifra', 'פועה': 'puah'}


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
