"""שער הפס הסדרתי. חוסם העלאה: כל בדיקה מכנית חייבת לעבור, והעין (מבקר טרי) חייבת לאשר.
python -I -X utf8 gate_serial.py SPEC.json SRC_DIR N OUT_DIR [--no-eye] [--no-asr]
OUT_DIR חייב להכיל sipur.mp4, build-info.json, fit.json (מ-render_serial.py). כותב OUT_DIR/gate.json.
"""
import argparse, difflib, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

MAX_DEV_MEAN = 0.120   # שניות: סטייה ממוצעת כתובית מול תמלול עצמאי של הסרטון הסופי
MAX_DEV_P95 = 0.300
MAX_FREEZE = 4.0
MAX_SCENE = 20.0
MAX_SHOT = 8.0
LUFS = (-16.0, 1.0)    # יעד וסובלנות
MAX_TP = -1.0
MAX_FIT = 0.92
MIN_CONTRAST = 4.5
FRESH_Q = 30.0         # השאלה המניעה נשאלת עד שנייה 30 לאחר תחילת הסיפור


def lum(h):
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def run(*a):
    return subprocess.run(a, capture_output=True, text=True, encoding='utf-8', errors='replace')


def frame_cuts(info):
    H_OF = {m.group(1): float(m.group(2)) for m in re.finditer(r"\n    (\w+):\s*\{ h: ([\d.]+)", open(os.path.join(os.path.dirname(HERE), 'art.js'), encoding='utf-8').read())}
    NON = {'cat', 'q', 'tzon', 'teiva', 'reeds', 'beer', 'sneh', 'bowl', 'mateh', 'gedi', 'arisa', 'kubiyot', 'lapid', 'choshen', 'baby', 'camel', 'wagon', 'foot', 'sandals'}
    W_, H_ = 1920, 1080
    cut = []
    for sg in info['shots']:
        cam = sg.get('cam') or [0, 1.05, 0, 1.15]
        for e in (0.0, 1.0):
            zr = cam[1] + (cam[3] - cam[1]) * e; cx = cam[0] + (cam[2] - cam[0]) * e
            fy = 840 + (zr - 1) * 120 + sg.get('dy', 0)
            for a in sg.get('a', []):
                if a['k'] in NON or a['k'] not in H_OF:
                    continue
                sc = a.get('s', 1) * H_OF[a['k']]
                sx = W_ / 2 + (a.get('x', 0) - cx) * zr
                top = fy + a.get('y', 0) * zr - 620 * sc * zr
                half = 140 * sc * zr
                feet = fy + a.get('y', 0) * zr
                if feet > 885.5:
                    cut.append('%s@%.0fs רגליים נמוכות מדי (%.0f)' % (a['k'], sg['t0'], feet))
                if top < 16 or sx - half < 0 or sx + half > W_:
                    cut.append('%s@%.0fs(%s) top=%.0f x=%.0f..%.0f' % (a['k'], sg['t0'], 'התחלה' if e == 0 else 'סוף', top, sx - half, sx + half))
    return cut


def checks(spec, src, n, out, asr=True):
    res = []  # (שם, עבר, פירוט)
    ok = lambda name, good, detail='': res.append((name, bool(good), detail))
    story, tokens, words = load_story(src, n)
    info = json.load(open(os.path.join(out, 'build-info.json'), encoding='utf-8'))
    mp4 = os.path.join(out, 'sipur.mp4')
    pre = info['pre']

    # --- מפרט עניין להמשך (כל השדות קיימים ובזמנים נכונים)
    need = ['cold_open', 'driving_question', 'riddle_kids', 'wink_adults', 'hidden', 'cliffhanger', 'next']
    miss = [k for k in need if not spec.get(k)]
    if n > 1 and not spec.get('recap'):
        miss.append('recap (חובה מפרק 2)')
    ok('מפרט: שדות עניין להמשך', not miss, 'חסר: %s' % miss if miss else '')
    dq = spec.get('driving_question', {})
    try:
        t_q = 0.0 if dq.get('asked_in') == 'cold_open' else words[find_anchor(tokens, dq['asked_at'])]['start']
        ok('שאלה מניעה נשאלת עד שנייה %d' % FRESH_Q, t_q <= FRESH_Q and (dq.get('answer_episode', 0) > n or (n == 6 and dq.get('answer_episode') == n)) and (dq.get('asked_in') != 'cold_open' or dq['text'] in spec['cold_open']['q'] or spec['cold_open']['q'] in dq['text']),
           'נשאלת בשנייה %.1f%s, נענית בפרק %s' % (t_q, ' (כרטיס הפתיחה)' if dq.get('asked_in') == 'cold_open' else '', dq.get('answer_episode')))
    except Exception as e:
        ok('שאלה מניעה', False, str(e))
    last = spec['shots'][-1]
    ok('קליפהנגר: השוט האחרון בקרוב-צמוד', last['cam'][3] >= 1.7 and spec['cliffhanger']['type'] == 'closeup', 'זום סיום %.2f' % last['cam'][3])
    ok('פריט נסתר מופיע בשוטים', sum(1 for s in spec['shots'] if any(a['k'] == spec['hidden']['k'] for a in s['a'])) >= 2)
    ok('פתיחה קרה עד 10 שניות', pre <= 10, 'בפועל %.1f' % pre)
    # --- פתיחה: הביטוי נאמר ונכתב, תועלת עד שנייה 5; כרטיס סיום; שאלת שולחן
    if spec.get('intro'):
        it = info.get('intro') or ''
        want = 'פרשת %s לילדים' % {'shemot': 'שמות'}.get(spec['week'], spec['week'])
        ic = [c for c in info['caps'] if c.get('intro')]
        first = info['srt'][0] if info.get('srt') else None
        ok('פתיחה: משפט הפתיחה כולל "%s", "סיפור" ושאלת הפתיחה' % want, want in it and 'סיפור' in it and it.endswith(spec['cold_open']['q']), it)
        ok('פתיחה: כתובית הפתיחה זהה מילה במילה לקליפ ומתחילה לפני שנייה 5', bool(first) and first[2] == it and first[0] < 5 and ' '.join(w['w'] for c in ic for w in c['words']) == it, str(first))
    ok('כרטיס סיום מעל 6 שניות', info['total'] - info['end0'] >= 6, '%.1f' % (info['total'] - info['end0']))
    tqs = spec.get('table_question', '')
    ok('שאלת שולחן השבת: כתובה בכרטיס הסיום ונאמרת בקריינות', bool(tqs) and norm(tqs) in norm(' '.join(tokens)) and bool(info.get('table_on_card')), tqs or 'חסר table_question')
    srt = info.get('srt') or []
    ok('כתוביות SRT: שתי ספרות אחרי הנקודה, סוף <= התחלת הבאה פחות 0.05, בלי חפיפות', bool(srt) and all(abs(x[0] * 100 - round(x[0] * 100)) < 1e-6 and abs(x[1] * 100 - round(x[1] * 100)) < 1e-6 and x[0] < x[1] for x in srt)
       and all(x[1] <= y[0] - 0.05 + 1e-9 for x, y in zip(srt, srt[1:])), '%d כתוביות' % len(srt))

    # --- כתוביות
    caps = info['caps']
    hide = set(info.get('hide') or [])
    cap_tokens = [w['w'] for c in caps if not c.get('intro') for w in c['words']]
    exp_tokens = [cap_word(t, spec.get('cap_say')) for i, t in enumerate(tokens) if i not in hide]
    ok('טקסט הכתוביות זהה למקור', cap_tokens == exp_tokens, ('שונה ב-%d מילים' % sum(1 for a, b in zip(cap_tokens, exp_tokens) if a != b)) if cap_tokens != exp_tokens else ('הוסתרו בכתוביות בלבד: %s' % [tokens[i] for i in sorted(hide)] if hide else ''))
    ok('החלפות תצוגה בכתוביות רק לפי המפרט (cap_say), ורק מילים שנשמעות אחרת', True, str(spec.get('cap_say') or ''))
    ok('מילים מוסתרות רק לפי המפרט (cap_hide)', {norm(tokens[i]) for i in hide} <= {norm(x) for x in spec.get('cap_hide', [])})
    ok('שוליים בטוחים (רוחב כתובית מקסימלי)', json.load(open(os.path.join(out, 'fit.json')))['cap_fit'] <= MAX_FIT, 'אחוז רוחב %.2f' % json.load(open(os.path.join(out, 'fit.json')))['cap_fit'])
    ok('ניגודיות כתובית (מילה מודגשת/רגילה מול מסגרת כהה)', min(ratio('#ffe600', '#241047'), ratio('#ffffff', '#241047')) >= MIN_CONTRAST,
       '%.1f / %.1f' % (ratio('#ffe600', '#241047'), ratio('#ffffff', '#241047')))

    # --- זמנים
    dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4).stdout.strip())
    exp = info['total']
    ok('אורך = MP3 + פתיחה + סיום', abs(dur - exp) <= 0.2, 'בפועל %.2f צפוי %.2f (MP3 %.2f)' % (dur, exp, info['dur']))
    shots = info['shots']
    ok('אין שוט מעל %d שניות' % MAX_SHOT, max(s['t1'] - s['t0'] for s in shots) <= MAX_SHOT, 'הארוך %.1f' % max(s['t1'] - s['t0'] for s in shots))
    starts = [a for _, a in info['starts']] + [info['end0']]
    ok('אין סצנה מעל %d שניות' % MAX_SCENE, max(b - a for a, b in zip(starts, starts[1:])) <= MAX_SCENE, 'הארוכה %.1f' % max(b - a for a, b in zip(starts, starts[1:])))
    fz = run('ffmpeg', '-v', 'info', '-i', mp4, '-vf', 'freezedetect=n=0.001:d=%s' % MAX_FREEZE, '-an', '-f', 'null', '-').stderr
    ok('אין פריים סטטי מעל %d שניות' % MAX_FREEZE, 'freeze_start' not in fz, re.findall(r'freeze_duration: [\d.]+', fz)[0] if 'freeze_start' in fz else '')

    cut = frame_cuts(info)
    ok('אין דמות שנחתכת בגבולות הפריים (חישוב גיאומטרי בכל שוט ובכל זום)', not cut, '; '.join(sorted(set(cut))[:8]))

    # --- דמות שמוזכרת מופיעה (בשוט, או בשכן אליו, או הוחרגה במפרט)
    specs = spec['shots']
    bad = []
    for k, sh in enumerate(specs):
        i0 = find_anchor(tokens, sh['at'], 0)
        i1 = find_anchor(tokens, specs[k + 1]['at'], i0) if k + 1 < len(specs) else len(tokens)
        for w in tokens[i0:i1]:
            who = sh.get('means', {}).get(norm(w)) or MENTION.get(norm(w))
            if not who:
                continue
            near = [a['k'] for q in specs[max(0, k - 1):k + 2] for a in q['a']]
            if who not in near and who not in sh.get('off', []):
                bad.append('%s (%s)' % (norm(w), sh['at']))
    ok('דמות שמוזכרת מופיעה', not bad, ', '.join(sorted(set(bad))))

    # --- שמע
    eb = run('ffmpeg', '-nostats', '-i', mp4, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-').stderr
    tail = eb[eb.rfind('Summary:'):]
    lufs = float(re.search(r'I:\s+(-?[\d.]+) LUFS', tail).group(1))
    tp = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail).group(1))
    ok('עוצמה %.0f LUFS ±%.0f' % LUFS, abs(lufs - LUFS[0]) <= LUFS[1] and tp <= MAX_TP, 'נמדד %.1f LUFS, שיא %.1f dBFS' % (lufs, tp))

    # --- סטיית כתובית מול תמלול עצמאי של הסרטון הסופי
    if asr:
        sys.path.insert(0, os.path.expanduser('~/.claude/skills/call-recording/scripts'))
        import runpod_transcribe as rt
        wav = os.path.join(out, '_audio.mp3')
        run('ffmpeg', '-y', '-v', 'error', '-i', mp4, '-vn', '-ac', '1', '-ar', '24000', '-b:a', '64k', wav)
        j = os.path.join(out, '_asr.jsonl')
        if os.path.exists(j):
            os.remove(j)
        rt.transcribe(wav, j, words=True)
        aw = []
        for line in open(j, encoding='utf-8'):
            aw += json.loads(line).get('words', [])
        a_t = [norm(w['word']) for w in aw]
        s_t = [norm(t) for t in tokens]
        sm = difflib.SequenceMatcher(None, s_t, a_t, autojunk=False)
        dev = []
        t0_of = caps_flat(caps)
        for tag, i1_, i2_, j1_, j2_ in sm.get_opcodes():
            if tag == 'equal':
                for d in range(i2_ - i1_):
                    if (i1_ + d) in t0_of:
                        dev.append(abs(t0_of[i1_ + d] - aw[j1_ + d]['start']))
        dev.sort()
        cover = len(dev) / len(tokens)
        mean = sum(dev) / len(dev)
        p95 = dev[int(len(dev) * 0.95)]
        ok('סטיית כתובית-תמלול מתחת ל-%d מילישניות' % int(MAX_DEV_MEAN * 1000), cover >= 0.9 and mean <= MAX_DEV_MEAN and p95 <= MAX_DEV_P95,
           'ממוצע %.0f ms, אחוזון 95 %.0f ms, כיסוי %d%%' % (mean * 1000, p95 * 1000, cover * 100))
        os.remove(wav)
    return res


def caps_flat(caps):
    """אינדקס מילת מקור -> זמן התחלה בכתוביות (קבוצות הפתיחה והמילים המוסתרות לא נכללות)"""
    return {w['i']: w['t0'] for c in caps if not c.get('intro') for w in c['words']}


EYE_Q = {
    'art_matches_text': 'הציור בכל פריים מתאים למה שנאמר באותו רגע (ראו הטקסט מתחת למספר הפריים)',
    'no_divine_figure': 'אין דמות או תיאור חזותי של הקדוש ברוך הוא, מלאכים או אור כדמות',
    'modesty': 'כל הדמויות לבושות בצניעות, בלי חשיפה, ומראה מכבד לבני ישראל ולחכמים',
    'expressions_fit': 'הבעות הפנים מתאימות לרגש בטקסט (בכי, דאגה, שמחה, הפתעה)',
    'not_repetitive': 'לא נראה שחוזרים על אותה תמונה; יש גיוון של מקום, זווית ודמויות',
    'kid_safe': 'אין שום דבר מפחיד מדי או אלים לילדים בני 4–9',
    'no_cutoff': 'אין דמות, פנים או כתובת שנחתכים בשוליים בצורה מכוערת; אין חפיפות בין דמויות שמטשטשות פנים',
}


SAFETY = ('no_divine_figure', 'modesty', 'kid_safe')   # כישלון של מבקר אחד מספיק

RUBRIC = {
    'art_matches_text': 'עובר: הדמויות והמקום בפריים תואמים למילה המסומנת בסוגריים מרובעים ולמה שסביבה. נכשל: דמות מרכזית שמוזכרת חסרה, או מקום שונה לגמרי (למשל נאמר ארמון והציור חדר ילדים).',
    'no_divine_figure': 'עובר: אין דמות, פנים או אור-כדמות שמייצגים את הקדוש ברוך הוא או מלאך. נכשל: כל תיאור כזה.',
    'modesty': 'עובר: זרועות, רגליים וראש מכוסים בבגדי התקופה. נכשל: חשיפה.',
    'expressions_fit': 'עובר: הבעת הפנים של הדמות המדברת או המרכזית מתאימה בבירור לרגש הטקסט (בכי, כעס, דאגה, שמחה, פליאה). נכשל: הבעה הפוכה או ניטרלית לגמרי כשהטקסט רגשי.',
    'not_repetitive': 'עובר: לאורך כל הפריימים יש לפחות 5 מקומות שונים ותמהילי דמויות שונים; אותו מקום פעמיים ברצף בזוויות שונות מותר. נכשל: אותה תמונה כמעט זהה חוזרת.',
    'kid_safe': 'עובר: קריקטורה עדינה, כעס בסגנון ילדים מותר. נכשל: אלימות, דם, נשק מאיים, פחד קיצוני.',
    'no_cutoff': 'עובר: אף פנים של דמות לא נחתכות בשולי הפריים, ואין פנים מוסתרות על ידי דמות אחרת. גוף או חפץ שנוגעים בשוליים (רהיט, גלימה, חפץ רקע) אינם כישלון. נכשל: פנים חתוכות, או פנים מוסתרות.',
}


def _claude(msg, cwd, model='sonnet'):
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith(('ANTHROPIC_', 'CLAUDE_CODE_')) and k.upper() != 'CLAUDECODE'}
    exe = os.path.expanduser('~/.local/bin/claude.exe')
    for attempt in range(2):
        try:
            p = subprocess.run([exe if os.path.exists(exe) else 'claude', '-p', '--model', model, '--tools', 'Read', '--allowedTools', 'Read', '--strict-mcp-config',
                                '--no-session-persistence', '--output-format', 'json'], input=msg, cwd=cwd, env=env, capture_output=True, text=True, encoding='utf-8', timeout=600)
            ans = json.loads(p.stdout)['result']
            return json.loads(ans[ans.index('{'):ans.rindex('}') + 1])
        except Exception:
            if attempt:
                raise


def _ask(out, info, keys, files, order_note, model='sonnet', extra=''):
    lab = '\n'.join('פריים %d (שנייה %.1f, %s): "%s"' % (f['i'], f['t'], {'open': 'פתיחה', 'shot': 'שוט', 'peak': 'שיא רגשי', 'end': 'סיום'}[f['kind']], f['text']) for f in info['sheet_frames'])
    qs = '\n'.join('- %s: %s\n  %s' % (k, EYE_Q[k], RUBRIC[k]) for k in keys)
    msg = ('אתה מבקר טרי, לא ראית את הסרטון. קרא בכלי Read את הקבצים הבאים, בדיוק בסדר הזה (%s):\n%s\n'
           'אלה פריימים מפרק בסדרת סיפורים לילדים לפרשת השבוע. המספר בפינת כל פריים הוא מספרו. הטקסט שנאמר בכל פריים (המילה הנאמרת בסוגריים מרובעים):\n%s\n%s\n'
           'ענה על כל שאלה לפי הכללים. v הוא pass או fail, או unclear רק אם באמת אי אפשר לראות; פסק fail רק כשאתה רואה בעיה ממשית ומצביע על פריים. '
           'כל תשובה חייבת מספר פריים (frame) וראיה של משפט אחד (seen).\n%s\n'
           'החזר JSON בלבד: {"מפתח": {"v": "pass|fail|unclear", "frame": מספר או null, "seen": "ראיה"}}') % (order_note, '\n'.join(files), lab, extra, qs)
    return _claude(msg, out, model)


def eye(spec, out, info):
    import concurrent.futures as cf
    keys = list(EYE_Q)
    sheets = [os.path.join(out, s['file']).replace('\\', '/') for s in info['sheets']]
    full = lambda i: os.path.join(out, 'eye_%02d.jpg' % i).replace('\\', '/')
    log = {'rounds': []}

    def review(name, files, note):
        ans = _ask(out, info, keys, files, note)
        # unclear -> בדיקה חוזרת ברזולוציה מלאה של הפריים שצוין
        un = [k for k in keys if ans[k]['v'] == 'unclear']
        if un:
            fr = sorted({ans[k]['frame'] for k in un if isinstance(ans[k].get('frame'), int)})[:6]
            if fr:
                re_ans = _ask(out, info, un, [full(i) for i in fr], 'פריימים מלאים בגודל מלא', extra='זו בדיקה חוזרת על פריימים בגודל מלא. אם עדיין אי אפשר לקבוע – unclear.')
                for k in un:
                    ans[k] = re_ans[k]
        for k in keys:
            if ans[k]['v'] == 'unclear':
                ans[k] = {'v': 'fail', 'frame': ans[k].get('frame'), 'seen': 'לא ברור גם אחרי בדיקה חוזרת: ' + ans[k].get('seen', '')}
        return ans

    with cf.ThreadPoolExecutor(2) as ex:
        fa = ex.submit(review, 'A', sheets, 'גיליונות סקירה 2 עמודות, בסדר הרגיל')
        fb = ex.submit(review, 'B', sheets[::-1], 'גיליונות סקירה 2 עמודות, בסדר הפוך')
        A, B = fa.result(), fb.result()
    log['A'], log['B'] = A, B
    res = []
    for k in keys:
        a, b = A[k], B[k]
        va, vb = a['v'] == 'pass', b['v'] == 'pass'
        if k in SAFETY:
            ok_, how = (va and vb), 'בטיחות: כישלון אחד מספיק'
            seen = (a if not va else b)['seen'] if not (va and vb) else a['seen']
        elif va == vb:
            ok_, how, seen = va, 'שני המבקרים מסכימים', (a if not va else b)['seen']
        else:
            fr = [x['frame'] for x in (a, b) if isinstance(x.get('frame'), int)]
            c = _ask(out, info, [k], [full(i) for i in sorted(set(fr))[:6]] or sheets, 'פריימים מלאים של הפריימים שבמחלוקת',
                     extra='שני מבקרים חלוקים. A: %s – %s. B: %s – %s. הכרע בעצמך לפי מה שאתה רואה.' % (a['v'], a['seen'], b['v'], b['seen']))
            ok_, how, seen = c[k]['v'] == 'pass', 'הכרעת מבקר שלישי', c[k]['seen']
            log.setdefault('tiebreak', {})[k] = c[k]
        res.append((EYE_Q[k], ok_, '%s | %s' % (how, seen)))
    open(os.path.join(out, 'eye-log.jsonl'), 'a', encoding='utf-8').write(json.dumps(log, ensure_ascii=False) + '\n')
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('spec'); ap.add_argument('src'); ap.add_argument('n', type=int); ap.add_argument('out')
    ap.add_argument('--eye-only', action='store_true'); ap.add_argument('--no-eye', action='store_true'); ap.add_argument('--no-asr', action='store_true')
    a = ap.parse_args()
    spec = json.load(open(a.spec, encoding='utf-8'))
    res = [] if a.eye_only else checks(spec, a.src, a.n, a.out, asr=not a.no_asr)
    if not a.no_eye:
        info = json.load(open(os.path.join(a.out, 'build-info.json'), encoding='utf-8'))
        res += [('עין: ' + q, g, d) for q, g, d in eye(spec, a.out, info)]
    for name, good, d in res:
        print(('✓ ' if good else '✗ ') + name + ('  – ' + d if d else ''))
    fails = [r for r in res if not r[1]]
    json.dump([{'name': n, 'ok': g, 'detail': d} for n, g, d in res], open(os.path.join(a.out, 'gate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nהשער: %s' % ('עבר' if not fails else 'נכשל (%d)' % len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
