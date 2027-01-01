"""שלב plan: טיוטת scenes לפרק לפי משפטים (מילות מפתח -> דמויות ורקע), ובדיקת מפרט לפני רינדור.
python -I -X utf8 plan.py draft SRC_DIR N      -> מדפיס טיוטת shots ל-stdout (שיקול הדעת: מתקנים ידנית ל-episodes/<שבוע>-<N>.json)
python -I -X utf8 plan.py check SPEC.json SRC_DIR N   -> בודק עוגנים, סדר, אורכי סצנות ודמויות לפני כל רינדור
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from build import fit_cam, CUT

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


def _read(*p):
    with open(os.path.join(HERE, '..', *p), encoding='utf-8') as f:
        return f.read()


def _between(s, a, b):
    i = s.index(a)
    return s[i:s.index(b, i)]


def registry():
    """המפתחות נקראים מ-art.js ו-engine.js עצמם, כדי שלא תהיה רשימה ידנית שמתיישנת."""
    art, eng = _read('art.js'), _read('engine.js')
    extra = '\n'.join(_read(f) for f in sorted(os.listdir(os.path.join(HERE, '..'))) if f.startswith('art_') and f.endswith('.js'))
    cast = set(re.findall(r'^\s{4}(\w+):\s+\{', _between(art, 'const CAST = {', '};'), re.M))
    props = set(re.findall(r"case '(\w+)':", _between(eng, 'function item(', 'function scene(')))
    bgs = set(re.findall(r'^    (\w+): \{', _between(art, 'const BG = {', '\n  };'), re.M)) | set(re.findall(r'BG\.(\w+)\s*=', art))
    for blk in re.findall(r'Object\.assign\(A\.CAST, \{(.*?)\}\);', extra, re.S):
        cast |= set(re.findall(r'^\s{4}(\w+):\s+\{', blk, re.M))
    props |= set(re.findall(r"^  prop\('(\w+)'", extra, re.M))
    bgs |= set(re.findall(r'BG\.(\w+)\s*=', extra))
    poses = set(re.findall(r"case '(\w+)':", _between(art, 'function armsFor(', 'function face('))) | {'down'}
    return cast, props, bgs, poses


HOLDS = {'cup', 'staff', 'scroll', 'napkin', 'baby', 'tik', 'tof'}
HELD = {'baby', 'cup', 'bowl', 'lapid', 'sock', 'sandals', 'mateh', 'basket', 'choshen', 'ner', 'lechem', 'dubi', 'buba'}
SURFACES = {'table', 'arisa', 'bed', 'chair', 'closet', 'balcony', 'teiva', 'hug', 'kidhug', 'mita', 'shikul', 'wagon', 'donkey', 'camel'}
DIVINE_KEY = re.compile(r'god|angel|hashem|shechin|shekhin|malach', re.I)
DIVINE_WORD = re.compile(r'^[ושלמהכ]{0,3}(השם|מלאך|מלאכים|אלוקים|אלוקינו|שכינה|הקדוש)$')


def key_problems(where, sh, reg):
    cast, props, bgs, poses = reg
    out = []
    if sh.get('bg') not in bgs:
        out.append('%s: רקע לא קיים: %s' % (where, sh.get('bg')))
    for a in sh.get('a', []):
        k = a.get('k')
        if k not in cast | props:
            out.append('%s: דמות או אביזר לא קיימים בספרייה: %s' % (where, k))
        if a.get('pose') and a['pose'] not in poses:
            out.append('%s: תנוחה לא קיימת: %s (%s)' % (where, a['pose'], k))
        if a.get('hold') and a['hold'] not in HOLDS:
            out.append('%s: חפץ ביד לא קיים: %s (%s)' % (where, a['hold'], k))
        for f in ('who', 'a', 'b'):
            if f in a and k in ('mita', 'hug') and a[f] not in cast:
                out.append('%s: דמות לא קיימת ב-%s.%s: %s' % (where, k, f, a[f]))
        if k == 'mita':
            st = a.get('state', 'sit')
            if st not in ('sit', 'lie', 'empty'):
                out.append('%s: state לא מוכר במיטה: %s' % (where, st))
            elif st == 'lie' and a.get('pose') not in (None, 'eyes'):
                out.append('%s: במיטה בשכיבה אפשר רק תנוחת eyes, לא %s' % (where, a['pose']))
        if any(DIVINE_KEY.search(str(a.get(f, ''))) for f in ('k', 'who')):
            out.append('%s: אין לצייר את הקב"ה או מלאך: %s' % (where, k))
    for w in sh.get('means', {}):
        if DIVINE_WORD.match(norm(w)):
            out.append('%s: means קושר את «%s» לדמות (אסור שדמות או חפץ ייצגו את השם או מלאך)' % (where, w))
    return out


def anchor_problems(where, actors, H_OF):
    """סימן שאלה וחפצים מוגבהים חייבים להיות צמודים לדמות (או לרהיט שמחזיק אותם)"""
    out = []
    ppl = [f for a in actors for f in faces(a, H_OF)] + [(a['k'], a.get('x', 0), a.get('y', 0) - 300, 0) for a in actors if a['k'] in ('hug', 'kidhug')]
    for a in actors:
        k, x, y = a.get('k'), a.get('x', 0), a.get('y', 0)
        if k == 'q':
            if not any((x - fx) ** 2 + (y - fy) ** 2 <= 420 ** 2 for _, fx, fy, _r in ppl):
                out.append('%s: סימן השאלה מרחף, לא ליד אף דמות (x=%d y=%d)' % (where, x, y))
        elif k in HELD and y < -60 and not a.get('bubble'):
            near = any(abs(x - fx) <= 200 for _, fx, _y, _r in ppl) or any(
                o['k'] in SURFACES and abs(x - o.get('x', 0)) <= (o.get('w', 1300) / 2 if o['k'] == 'table' else 300) for o in actors)
            if not near:
                out.append('%s: %s מרחף באוויר (x=%d y=%d), אין לידו דמות או רהיט' % (where, k, x, y))
    return out


def _covered(rect, seg, H_OF, z_of):
    """שמות הדמויות שהפנים שלהן מתחת למלבן (קואורדינטות מסך 1920x1080), בשני קצות הזום"""
    hit = set()
    x0, y0, x1, y1 = rect
    for e in (0.0, 1.0):
        zr, cx, fy = z_of(seg, e)
        for a in seg.get('a', []):
            for name, fx, fyw, r in faces(a, H_OF):
                sx, sy, rr = 960 + (fx - cx) * zr, fy + fyw * zr, r * zr * 0.85
                if (sx - min(max(sx, x0), x1)) ** 2 + (sy - min(max(sy, y0), y1)) ** 2 < rr * rr:
                    hit.add(name)
    return hit


def _cam_at(seg, e):
    c = seg['cam']
    zr = c[1] + (c[3] - c[1]) * e
    return zr, c[0] + (c[2] - c[0]) * e, 840 + (zr - 1) * 120 + seg.get('dy', 0)


def _text_rect(text, px, maxw, cy):
    while len(text) * px * 0.52 > maxw and px > 30:
        px -= 4
    w = len(text) * px * 0.52
    return (960 - w / 2, cy - px * 0.55, 960 + w / 2, cy + px * 0.55)


def geometry_problems(spec, starts_t, end_t):
    """כמו ב-build.py: שוט ארוך נחתך לזוויות, ו-fit_cam קובע את המצלמה בפועל"""
    H_OF = cast_heights()
    out, segs = [], []
    for sh, a, b in zip(spec['shots'], starts_t, starts_t[1:] + [end_t]):
        base = list(sh.get('cam', [0, 1.05, 0, 1.15]))
        cams = [base]
        if b - a > CUT - 0.3:   # מרווח קטן לתזוזת זמנים (patch)
            fx = sh.get('focus', base[0])
            cams.append(list(sh['cam2']) if sh.get('cam2') else [fx, base[1] + 0.3, fx, base[3] + 0.34])
        for cam in cams:
            cam, dy = fit_cam(cam, sh.get('a', []), sh.get('dy', 0), H_OF)
            seg = dict(sh, cam=cam, dy=dy, t0=a)
            segs.append(seg)
            if sh.get('banner'):
                bw = min(1920 * 0.56, len(sh['banner']) * 84 * 0.52 + 90)
                bx = 1920 * 0.36
                hit = _covered((bx - bw / 2, 212 - 63, bx + bw / 2, 212 + 63), seg, H_OF, _cam_at)
                if hit:
                    out.append('הבאנר בשוט «%s» מכסה פנים: %s' % (sh['at'], ', '.join(sorted(hit))))
    out += ['חיתוך בפריים: ' + c for c in sorted(set(frame_cuts({'shots': segs})))]
    co = spec.get('cold_open', {})
    if co.get('shot'):   # כרטיס הפתיחה: מצלמה קבועה (openCard ב-engine.js)
        seg = dict(co['shot'], cam=[0, 0.75, 0, 0.78], dy=40, t0=0)
        for label, text, px, maxw, cy in (('התגית', co.get('tag'), 130, 1920 * 0.94, 215), ('השאלה', co.get('q'), 170, 1920 * 0.82, 350)):
            hit = _covered(_text_rect(text, px, maxw, cy), seg, H_OF, _cam_at) if text else None
            if hit:
                out.append('%s בכרטיס הפתיחה מכסה פנים: %s' % (label, ', '.join(sorted(hit))))
        out += ['חיתוך בכרטיס הפתיחה: ' + c for c in sorted(set(frame_cuts({'shots': [seg]})))]
    return sorted(set(out))


def content_problems(spec, tokens):
    out = []
    for sh, (i0, i1) in zip(spec['shots'], segments_text(spec, tokens)):
        seg = ' '.join(norm(t) for t in tokens[i0:i1])
        actors = sh.get('a', [])
        where = 'שוט «%s»' % sh['at']
        if spec.get('week') == 'vayechi' and is_death(tokens[i0:i1]):
            if 'yaakov' in present_keys(actors):
                out.append('%s: מדובר בפטירת/קבורת יעקב, אסור לצייר את יעקב (גם לא במיטה, hug או shikul)' % where)
        if re.search(r'(^| )[ושלכמ]{0,2}שנים עשר( |$)', seg):
            sons = sum(1 for a in actors if a.get('k') in SONS + ('yosef',))
            if not any(a.get('k') == 'banim12' for a in actors) and sons < 12:
                out.append('%s: נאמר «שנים עשר» ואין banim12' % where)
        if re.search(r'הצליב|מוצלב|הצלבה|שיכול|שיכל', seg) and not any(a.get('k') == 'shikul' for a in actors):
            out.append('%s: ידיים מוצלבות בטקסט ואין shikul' % where)
    return out


def story_problems(spec, tokens):
    """pre_problems של video-pack (הגייה, open_tag, שמע, נרות לפני שבת, רש"י). העוגנים נמסרים כמקטע מקורי מדויק."""
    scripts = os.path.expanduser('~/.claude/skills/video-pack/scripts')
    if scripts not in sys.path:
        sys.path.append(scripts)
    from story_gate import pre_problems
    full = ' '.join(tokens)
    shots = []
    for sh, (i0, _) in zip(spec['shots'], segments_text(spec, tokens)):
        off = len(' '.join(tokens[:i0])) + (1 if i0 else 0)
        n = max(1, len(sh['at'].split()))
        while full.find(' '.join(tokens[i0:i0 + n])) != off and i0 + n < len(tokens):
            n += 1
        shots.append({'at': ' '.join(tokens[i0:i0 + n]), 'a': sh.get('a', [])})
    co = spec.get('cold_open', {})
    sc = {'shots': shots, 'open_tag': re.sub(r'\s*·?\s*פרק \d+', '', co.get('tag') or ''),  # התגית לא נאמרת
          'thumb_title': list(spec.get('thumb', {}).get('title', [])) + ['לילדים'], 'hook': co.get('q', '')}
    return pre_problems({'text': [full]}, sc)


def check(spec_p, src, n):
    spec = json.load(open(spec_p, encoding='utf-8'))
    story, tokens, words = load_story(src, n)
    reg, H_OF = registry(), cast_heights()
    errs, pos, ts, found = [], 0, [], True
    for sh in spec['shots']:
        errs += key_problems('שוט «%s»' % sh['at'], sh, reg)
        try:
            pos = find_anchor(tokens, sh['at'], pos)
            ts.append(words[pos]['start'])
        except SystemExit as e:
            errs.append(str(e)); found = False
    extra = [('כרטיס הפתיחה', spec.get('cold_open', {}).get('shot')), ('תמונה ממוזערת', spec.get('thumb', {}).get('shot'))]
    for where, sh in [(w, s) for w, s in extra if s]:
        errs += key_problems(where, sh, reg)
    for where, sh in [('שוט «%s»' % s['at'], s) for s in spec['shots']] + [(w, s) for w, s in extra if s]:
        errs += anchor_problems(where, [a for a in sh.get('a', []) if a.get('k') in reg[0] | reg[1]], H_OF)
        if where != 'תמונה ממוזערת' and any(a.get('k') == 'q' for a in sh.get('a', [])):  # נראה צף; חזר בשמות ובוויחי
            errs.append('%s: סימן שאלה מותר רק בתמונה הממוזערת' % where)
    if not 5 <= len(spec['shots']) <= 25:
        errs.append('מספר סצנות חריג: %d' % len(spec['shots']))
    if not found:
        return errs   # בלי כל העוגנים אי אפשר לבדוק זמנים, תוכן וגיאומטריה
    end = words[-1]['end']
    for a, b, sh in zip(ts, ts[1:] + [end], spec['shots']):
        if b - a > 20:
            errs.append('סצנה מעל 20 שניות ב-"%s" (%.1f)' % (sh['at'], b - a))
    mp3 = os.path.join(src, 'perek%d.mp3' % n)
    dur = mp3_duration(mp3) if os.path.exists(mp3) else end
    errs += geometry_problems(spec, [0.0] + [max(0.0, t - 0.12) for t in ts[1:]], dur + 0.6)
    errs += content_problems(spec, tokens)
    errs += ['דמות שמוזכרת לא מופיעה: ' + m for m in mention_problems(spec, tokens)]
    errs += story_problems(spec, tokens)
    return errs


BGS = registry()[2]


def CAST_ALL():
    cast, props, _, _ = registry()
    return cast | props


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1] == 'draft':
        print(json.dumps(draft(sys.argv[2], int(sys.argv[3])), ensure_ascii=False, indent=1))
    else:
        e = check(sys.argv[2], sys.argv[3], int(sys.argv[4]))
        print('\n'.join('✗ ' + x for x in e) or '✓ המפרט תקין')
        sys.exit(1 if e else 0)
