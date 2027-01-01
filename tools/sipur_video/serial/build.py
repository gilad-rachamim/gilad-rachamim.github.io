"""בונה את data לבמה מתוך: תזמוני מילים + MP3 קיים + מפרט הפרק (scenes). בלי TTS, בלי הקלטה מחדש."""
import re
import base64, json, os, sys
import numpy as np
from common import *

PIL = os.path.dirname(HERE)  # tools/sipur_video
sys.path.insert(0, PIL)
ROOT = os.path.dirname(os.path.dirname(PIL))
PRE = 3.0       # פתיחה קרה לפני הקול
OUT_TAIL = 8.0  # כרטיס סיום אחרי הקול
CUT = 6.5       # שוט ארוך נחתך לזוויות


INTRO_LEAD = 0.05   # שניות מתחילת הסרטון עד תחילת קליפ הפתיחה
INTRO_GAP = 0.6     # שקט קצר בין הקליפ לתחילת הפרק


def load_intro(spec, n):
    """קליפ הפתיחה שנוצר ב-intro.py (או None כשאין)."""
    wk = spec['week']; base = os.path.join(HERE, 'intro', '%s-%d' % (wk, n))
    if not spec.get('intro') or not os.path.exists(base + '.json'):
        return None
    j = json.load(open(base + '.json', encoding='utf-8'))
    j['mp3'] = base + '.mp3'
    return j


def load_outro(spec, n):
    """קליפ "שאלה לשולחן השבת" שנאמר על כרטיס הסיום (outro.py), או None כשאין."""
    if not spec.get('outro'):
        return None
    base = os.path.join(HERE, 'intro', 'outro-%s-%d' % (spec['week'], n))
    j = json.load(open(base + '.json', encoding='utf-8'))
    j['mp3'] = base + '.mp3'
    return j


def apply_patch(spec, n, words, track_v):
    """הדבקת קטע הגייה מתוקן (patch.py) במקום מילים from..to באודיו של הווידאו. מחזיר (words, track) עם היסט אחיד לכל מה שאחרי."""
    pt = spec.get('patch')
    if not pt:
        return words, track_v
    base = os.path.join(HERE, 'intro', 'patch-%s-%d' % (spec['week'], n))
    pj = json.load(open(base + '.json', encoding='utf-8'))
    clip = decode(base + '.mp3')
    f, t = pt['from'], pt['to']
    prev_end = words[f - 1]['end']; next_start = words[t + 1]['start']
    cutA = (prev_end + words[f]['start']) / 2
    cutB = (words[t]['end'] + next_start) / 2
    # עוצמה זהה לסביבה המקורית
    sa, sb = int(words[f]['start'] * SR), int(words[t]['end'] * SR)
    ro = float(np.sqrt(np.mean(track_v[sa:sb] ** 2))); rc = float(np.sqrt(np.mean(clip ** 2)))
    clip = clip * (ro / rc if rc > 0 else 1.0)
    fd = int(0.015 * SR)
    a_i, b_i = int(cutA * SR), int(cutB * SR)
    head, tail = track_v[:a_i].copy(), track_v[b_i:].copy()
    head[-fd:] *= np.linspace(1, 0, fd); clip[:fd] *= np.linspace(0, 1, fd); clip[-fd:] *= np.linspace(1, 0, fd); tail[:fd] *= np.linspace(0, 1, fd)
    out = np.concatenate([head, clip, tail])
    delta = (a_i + len(clip)) / SR - cutB
    nw = [dict(w) for w in words]
    for i in range(t + 1, len(nw)):
        nw[i]['start'] += delta; nw[i]['end'] += delta
    for tok, idxs in zip(range(f, t + 1), pt['map']):
        ws = [pj['words'][j] for j in idxs]
        nw[tok]['start'] = cutA + ws[0]['start']; nw[tok]['end'] = cutA + ws[-1]['end']
    return nw, out


def fit_cam(cam, actors, dy, H_OF):
    """מקטין זום ומזיז את הקרקע (dy) כך שבכל שוט: אין דמות שנחתכת בפריים ורגליה מעל קו הכתוביות (אותה גיאומטריה כמו gate_serial.frame_cuts).
    מחזיר (cam, dy)."""
    cam = list(cam)
    ps = [a for a in actors if a['k'] not in NON_PERSON and a['k'] in H_OF]
    for idx in (1, 3):
        z = cam[idx]; cx = cam[0] if idx == 1 else cam[2]
        for a in ps:
            sc = a.get('s', 1) * H_OF[a['k']]
            z = min(z, 950 / (abs(a.get('x', 0) - cx) + 140 * sc))
        cam[idx] = z
    for _ in range(80):
        ok = True
        need = None
        for z in (cam[1], cam[3]):
            for a in ps:
                sc = a.get('s', 1) * H_OF[a['k']]
                lo = TOP_MIN + 620 * sc * z - a.get('y', 0) * z          # fy מינימלי כדי שהראש לא ייחתך
                hi = FEET_MAX - a.get('y', 0) * z                # fy מקסימלי: הרגליים מעל הכתוביות
                need = (lo, hi) if need is None else (max(need[0], lo), min(need[1], hi))
        if need is None:
            break
        dys = [need[0] - (720 + 120 * z) for z in (cam[1], cam[3])]
        dym = [need[1] - (720 + 120 * z) for z in (cam[1], cam[3])]
        # dy אחד לכל השוט: צריך max(dys) <= min(dym)
        if max(dys) <= min(dym) + 1e-6 and need[0] <= need[1]:
            dy = max(dy, max(dys)); dy = min(dy, min(dym)); break
        cam[1] *= 0.97; cam[3] *= 0.97
    cam = [cam[0], max(0.85, round(cam[1], 3)), cam[2], max(0.85, round(cam[3], 3))]
    return cam, round(dy, 1)


def decode(mp3):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(p.stdout, np.float32).copy()


def caption_groups(tokens, words, off, hide=()):
    """hide: אינדקסים של מילים שלא מוצגות בכתוביות (צליל שהתמלול העצמאי לא שומע); הטקסט המסופר לא משתנה."""
    ts = [{'w': tokens[i], 't0': off + words[i]['start'], 't1': off + words[i]['end'], 'i': i} for i in range(len(tokens)) if i not in hide]
    groups, cur = [], []
    for i, w in enumerate(ts):
        cur.append(w)
        left = len(ts) - i - 1
        gap = (ts[i + 1]['t0'] - w['t1']) if left else 9
        stop = w['w'][-1] in ',.!?:"' or gap > 0.35
        sent = bool(left) and (w['w'].rstrip('"')[-1:] in ('.', '?', '!') or ts[i + 1]['w'].startswith('"'))  # סוף משפט / פתיחת ציטוט: תמיד כתובית חדשה
        if sent or left == 0 or (len(cur) >= 2 and stop and left != 1) or (len(cur) >= 3 and left != 1) or len(cur) >= 4:
            groups.append({'t0': cur[0]['t0'], 't1': cur[-1]['t1'] + 0.05, 'words': cur})
            cur = []
    return groups


def build(spec, src, n, vertical=False):
    story, tokens, words = load_story(src, n)
    mp3 = os.path.join(src, 'perek%d.mp3' % n)
    dur = mp3_duration(mp3)
    intro = load_intro(spec, n)
    pre = (INTRO_LEAD + intro['dur'] + INTRO_GAP) if intro else spec.get('cold_open', {}).get('dur', PRE)
    track_v = decode(mp3)
    words, track_v = apply_patch(spec, n, words, track_v)
    dur = len(track_v) / SR
    hide = {i for i, t in enumerate(tokens) if norm(t) in {norm(x) for x in spec.get('cap_hide', [])}}
    end0 = pre + dur + 0.6
    outro = load_outro(spec, n)
    out_at = end0 + 0.3
    total = max(end0 + OUT_TAIL, out_at + outro['dur'] + 2.0) if outro else end0 + OUT_TAIL
    # עוגני שוטים
    pos, starts = 0, []
    for sh in spec['shots']:
        i = find_anchor(tokens, sh['at'], pos)
        pos = i
        starts.append((i, pre + (0.0 if not starts else max(0.0, words[i]['start'] - 0.12)), sh))
    seg = []
    H_OF = cast_heights()
    for k, (i, a, sh) in enumerate(starts):
        b = starts[k + 1][1] if k + 1 < len(starts) else end0
        j_end = starts[k + 1][0] if k + 1 < len(starts) else len(tokens)
        # נקודות חיתוך אפשריות: תחילת מילה אחרי פיסוק
        pts = [pre + words[j]['start'] - 0.1 for j in range(i + 1, j_end) if tokens[j - 1][-1] in ',.!?:"']
        m = int(np.ceil((b - a) / CUT))
        cuts = [a]
        for q in range(1, m):
            ideal = a + (b - a) * q / m
            near = [p for p in pts if cuts[-1] + 1.8 < p < b - 1.8 and abs(p - ideal) < 2.0]
            cuts.append(min(near, key=lambda v: abs(v - ideal)) if near else ideal)
        cuts.append(b)
        for q in range(len(cuts) - 1):
            cam = list(sh.get('cam', [0, 1.05, 0, 1.15]))
            if q % 2:
                fx = sh.get('focus', cam[0])
                cam = list(sh['cam2']) if sh.get('cam2') else [fx, cam[1] + 0.3, fx, cam[3] + 0.34]
            cam, dy_ = fit_cam(cam, sh.get('a', []), sh.get('dy', 0), H_OF)
            seg.append(dict(sh, t0=cuts[q], t1=cuts[q + 1], cam=cam, dy=dy_, src_i=i, seg=q))
    n_f = int(total * FPS) + 1
    track = np.zeros(int(total * SR) + SR, np.float32)
    i0 = int(pre * SR)
    track[i0:i0 + len(track_v)] += track_v[:len(track) - i0]
    if intro:
        iv = decode(intro['mp3']); j0 = int(INTRO_LEAD * SR)
        track[j0:j0 + len(iv)] += iv[:len(track) - j0]
    if outro:
        ov = decode(outro['mp3']); k0 = int(out_at * SR)
        track[k0:k0 + len(ov)] += ov[:len(track) - k0]
    track = track[:int(n_f / FPS * SR)]
    hop = SR // FPS
    env = [float(np.sqrt(np.mean(track[i * hop:(i + 1) * hop] ** 2))) if i * hop < len(track) else 0 for i in range(n_f)]
    env = [round(min(1.0, e / 0.13), 2) if e > 0.012 else 0 for e in env]
    wows = [pre + words[find_anchor(tokens, w)]['start'] for w in spec.get('wows', [])]
    fonts = {}
    for fam, sub in (('RubikH', 'hebrew'), ('RubikL', 'latin')):
        with open(os.path.join(ROOT, 'assets/fonts/studio/rubik-300_900-%s.woff2' % sub), 'rb') as f:
            fonts[fam] = base64.b64encode(f.read()).decode()
    co = spec['cold_open']
    nxt = spec['next']
    say = spec.get('cap_say', {})
    disp = [cap_word(t, say) for t in tokens]
    caps = caption_groups(disp, words, pre, hide)
    srt = []
    if intro:  # כתובית אחת לקליפ, זהה מילה במילה לטקסט שנאמר; על המסך – קבוצות של עד 4 מילים
        itoks = intro['text'].split()
        ig = caption_groups(itoks, intro['words'], INTRO_LEAD)
        for g in ig:
            g['intro'] = True
        caps = ig + caps
        first = 0  # ב-SRT: כתובית לכל משפט בקליפ הפתיחה
        for i, tok in enumerate(itoks):
            if tok[-1] in '.?!' or i == len(itoks) - 1:
                srt.append([INTRO_LEAD + intro['words'][first]['start'], INTRO_LEAD + intro['words'][i]['end'], ' '.join(itoks[first:i + 1])])
                first = i + 1
    srt += [[c['t0'], c['t1'], ' '.join(w['w'] for w in c['words'])] for c in caps if not c.get('intro')]
    for a_, b_ in zip(caps, caps[1:]):  # פער קצר בין כתוביות (עד 0.8 ש') ממולא, כדי שלא ייראה מסך בלי כתובית בזמן קריינות
        if 0 < b_['t0'] - a_['t1'] <= 0.8:
            a_['t1'] = b_['t0'] - 0.02
    for a_, b_ in zip(srt, srt[1:]):
        if 0 < b_[0] - a_[1] <= 0.8:
            a_[1] = b_[0]
    if outro:  # ב-SRT בלבד: על המסך כרטיס הסיום כבר מציג את השאלה
        srt += [[c['t0'], c['t1'], ' '.join(w['w'] for w in c['words'])] for c in caption_groups(outro['text'].split(), outro['words'], out_at)]
    # מרכאות של ציטוט לא מוצגות בכתוביות: ציטוט מתחלק לכמה כתוביות ומרכאה בודדת נראית כטעות. גרשיים בתוך מילה (רש"י, ט״ו) נשארים
    unq = unquote
    for c in caps:
        for w in c['words']:
            w['w'] = unq(w['w'])
    srt = [[a_, b_, unq(t_)] for a_, b_, t_ in srt]
    srt = srt_times(srt)
    data = {'vertical': vertical, 'fps': FPS, 'frames': n_f, 'shots': seg, 'caps': caps, 'wows': wows, 'env': env, 'fonts': fonts, 'mark': 'hakelim.com',
            'open': {'t1': pre, 'q': co['q'], 'tag': co.get('tag'), 'shot': co['shot']},
            'end': {'t0': end0, 'q': nxt['q'], 'sub': nxt['sub'], 'sub_at': 1.0, 'url': 'hakelim.com/kodesh/sipurim/shavua',
                    'more': 'עוד סיפור לשבת', 'table': spec.get('table_question'), 'next': '%s: %s' % (nxt['q'].split(':')[0], nxt['sub']), 'parents': 'להורים: המקורות באתר'}}
    return data, track, dict(pre=pre, srt=srt, intro=intro['text'] if intro else None, outro=outro['text'] if outro else None, hide=sorted(hide), dur=dur, end0=end0, total=total, tokens=tokens, words=words, starts=[(i, a) for i, a, _ in starts])
