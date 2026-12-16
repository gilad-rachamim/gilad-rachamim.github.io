"""שלב plan: טיוטת scenes לפרק לפי משפטים (מילות מפתח -> דמויות ורקע), ובדיקת מפרט לפני רינדור.
python -I -X utf8 plan.py draft SRC_DIR N      -> מדפיס טיוטת shots ל-stdout (שיקול הדעת: מתקנים ידנית ל-episodes/<שבוע>-<N>.json)
python -I -X utf8 plan.py check SPEC.json SRC_DIR N   -> בודק עוגנים, סדר, אורכי סצנות ודמויות לפני כל רינדור
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

BG_WORDS = [('פרעה', 'armon'), ('מלך', 'armon'), ('נהר', 'yeor'), ('יאור', 'yeor'), ('מים', 'yeor'), ('שדה', 'sade'), ('מדבר', 'midbar'),
            ('כוכבים', 'kochavim'), ('לילה', 'bayit_layla'), ('אמא', 'bayit'), ('שירה', 'bayit'), ('יואב', 'bayit')]
CAST_WORDS = {'אמא': 'ima', 'שירה': 'shira', 'יואב': 'yoav', 'פרעה': 'paro', 'שפרה': 'shifra', 'פועה': 'puah', 'תינוק': 'baby', 'איתמר': 'baby'}


def draft(src, n):
    story, tokens, words = load_story(src, n)
    text = ' '.join(tokens)
    sents = [s for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    shots, pos = [], 0
    for s in sents:
        toks = s.split()
        a = ' '.join(norm(t) for t in toks[:3] if norm(t))
        bg = next((b for w, b in BG_WORDS if w in s), 'bayit')
        cast = []
        for w, k in CAST_WORDS.items():
            if w in s and k not in [c['k'] for c in cast]:
                cast.append({'k': k, 'x': 0, 'emotion': 'warm'})
        for i, c in enumerate(cast):
            c['x'] = int(-300 + i * 450 / max(1, len(cast) - 1)) if len(cast) > 1 else 0
        shots.append({'at': a, 'bg': bg, 'cam': [0, 1.05, 0, 1.2], 'focus': 0, 'a': cast})
    return shots


def check(spec_p, src, n):
    spec = json.load(open(spec_p, encoding='utf-8'))
    story, tokens, words = load_story(src, n)
    errs, pos, ts = [], 0, []
    for sh in spec['shots']:
        try:
            i = find_anchor(tokens, sh['at'], pos)
        except SystemExit as e:
            errs.append(str(e)); continue
        pos = i; ts.append(words[i]['start'])
        for a in sh.get('a', []):
            if a['k'] not in CAST_ALL():
                errs.append('דמות לא קיימת בספרייה: ' + a['k'])
        if sh['bg'] not in BGS:
            errs.append('רקע לא קיים: ' + sh['bg'])
    end = words[-1]['end']
    ts.append(end)
    for a, b, sh in zip(ts, ts[1:], spec['shots']):
        if b - a > 20:
            errs.append('סצנה מעל 20 שניות ב-"%s" (%.1f)' % (sh['at'], b - a))
    if not 5 <= len(spec['shots']) <= 25:
        errs.append('מספר סצנות חריג: %d' % len(spec['shots']))
    return errs


BGS = {'cheder', 'shulchan', 'midbar', 'sade', 'armon', 'kochavim', 'yeor', 'bayit', 'bayit_layla', 'cheder_yom', 'chadar_boker', 'chatzer', 'armon_layla', 'shulchan_yom', 'kir_yom'}


def CAST_ALL():
    s = open(os.path.join(HERE, '..', 'art.js'), encoding='utf-8').read()
    cast = s[s.index('const CAST = {'):s.index('};', s.index('const CAST = {'))]
    return set(re.findall(r'^\s{4}(\w+):\s+\{', cast, re.M)) | {'baby', 'teiva', 'reeds', 'pot', 'cat', 'q', 'camel', 'wagon', 'bed', 'hug', 'kidhug', 'table', 'cup', 'arisa', 'kubiyot', 'lapid', 'gedi', 'tzon', 'mateh', 'sneh', 'beer', 'choshen', 'foot', 'basket', 'bowl', 'basin', 'door', 'chair', 'donkey'}


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1] == 'draft':
        print(json.dumps(draft(sys.argv[2], int(sys.argv[3])), ensure_ascii=False, indent=1))
    else:
        e = check(sys.argv[2], sys.argv[3], int(sys.argv[4]))
        print('\n'.join('✗ ' + x for x in e) or '✓ המפרט תקין')
        sys.exit(1 if e else 0)
