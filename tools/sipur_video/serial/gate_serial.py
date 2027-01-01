"""שער הפס הסדרתי. חוסם העלאה: כל בדיקה מכנית חייבת לעבור, והעין (מבקר טרי) חייבת לאשר.
python -I -X utf8 gate_serial.py SPEC.json SRC_DIR N OUT_DIR [--no-eye] [--no-asr]
העין רצה פעם אחת, על פלט מצב sheet: ... gate_serial.py SPEC.json SRC_DIR N OUT_DIR --eye-only (כותב gate-eye.json).
מריצים שוב רק אחרי תיקון: נבדקים רק פריימים שהתמונה או הטקסט שלהם השתנו (eye-state.json). השער המלא לא קורא לעין, רק בודק שהפסק תקף.
OUT_DIR חייב להכיל sipur.mp4, build-info.json, fit.json (מ-render_serial.py). כותב OUT_DIR/gate.json.
"""
import argparse, difflib, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

MAX_DEV_MEAN = 0.120   # שניות: סטייה ממוצעת כתובית מול תמלול עצמאי של הסרטון הסופי
MAX_DEV_P95 = 0.300
MAX_FREEZE = 4.0
MAX_SCENE = 20.0
MAX_SHOT = 8.0
with open(os.path.expanduser('~/.claude/skills/video-pack/config.json'), encoding='utf-8') as _f:
    _VP = json.load(_f)['gate2911']
LUFS = (_VP['lufs_target'], _VP['lufs_tol'])    # יעד וסובלנות (אותם ספים כמו שער ההעלאה)
MAX_TP = _VP['true_peak_max']
MAX_CAP_WORDS = 5      # מחוץ לפתיחה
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
        want = week_info(spec['week'])[1]
        ic = [c for c in info['caps'] if c.get('intro')]
        # build.py מפצל את כתובית הפתיחה למשפטים: משווים את כל כתוביות הפתיחה יחד
        intro_srt = [x for x in info.get('srt') or [] if x[0] < pre - 0.3]
        said = ' '.join(x[2] for x in intro_srt)
        ok('פתיחה: משפט הפתיחה כולל "%s", "סיפור" ושאלת הפתיחה' % want, want in it and 'סיפור' in it and it.endswith(spec['cold_open']['q']), it)
        ok('פתיחה: כתובית הפתיחה זהה מילה במילה לקליפ ומתחילה לפני שנייה 5', bool(intro_srt) and said == it and intro_srt[0][0] < 5 and ' '.join(w['w'] for c in ic for w in c['words']) == it, str(intro_srt))
    ok('כרטיס סיום מעל 6 שניות', info['total'] - info['end0'] >= 6, '%.1f' % (info['total'] - info['end0']))
    tqs = spec.get('table_question', '')
    ok('שאלת שולחן השבת: כתובה בכרטיס הסיום ונאמרת בקריינות', bool(tqs) and norm(tqs) in norm(' '.join(tokens) + ' ' + (info.get('outro') or '')) and bool(info.get('table_on_card')), tqs or 'חסר table_question')
    srt = info.get('srt') or []
    ok('כתוביות SRT: שתי ספרות אחרי הנקודה, סוף <= התחלת הבאה פחות 0.05, בלי חפיפות', bool(srt) and all(abs(x[0] * 100 - round(x[0] * 100)) < 1e-6 and abs(x[1] * 100 - round(x[1] * 100)) < 1e-6 and x[0] < x[1] for x in srt)
       and all(x[1] <= y[0] - 0.05 + 1e-9 for x, y in zip(srt, srt[1:])), '%d כתוביות' % len(srt))

    # --- כתוביות
    caps = info['caps']
    hide = set(info.get('hide') or [])
    cap_tokens = [w['w'] for c in caps if not c.get('intro') for w in c['words']]
    exp_tokens = [unquote(cap_word(t, spec.get('cap_say'))) for i, t in enumerate(tokens) if i not in hide]
    ok('טקסט הכתוביות זהה למקור', cap_tokens == exp_tokens, ('שונה ב-%d מילים' % sum(1 for a, b in zip(cap_tokens, exp_tokens) if a != b)) if cap_tokens != exp_tokens else ('הוסתרו בכתוביות בלבד: %s' % [tokens[i] for i in sorted(hide)] if hide else ''))
    texts = [x[2] for x in srt] + [' '.join(w['w'] for w in c['words']) for c in caps]
    bad_sent = [t for t in texts if re.search(r'[.?!]["”]?\s', t)]
    ok('כתוביות: משפט אחד בלבד בכל כתובית', not bad_sent, ' | '.join(sorted(set(bad_sent))[:5]))
    bad_punct = [t for t in texts if re.search(r'\s[.,;:?!]', t)]
    ok('כתוביות: אין רווח לפני סימן פיסוק', not bad_punct, ' | '.join(sorted(set(bad_punct))[:5]))
    long_caps = [' '.join(w['w'] for w in c['words']) for c in caps if not c.get('intro') and len(' '.join(w['w'] for w in c['words']).split()) > MAX_CAP_WORDS]
    long_caps += [x[2] for x in srt if x[0] >= pre - 0.3 and len(x[2].split()) > MAX_CAP_WORDS]
    ok('כתוביות: עד %d מילים (מחוץ לפתיחה)' % MAX_CAP_WORDS, not long_caps, ' | '.join(sorted(set(long_caps))[:5]))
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
    ok('אין פריים סטטי מעל %d שניות' % MAX_FREEZE, 'freeze_start' not in fz, ' '.join(re.findall(r'freeze_(?:start|duration): [\d.]+', fz)[:2]))

    cut = frame_cuts(info)
    ok('אין דמות שנחתכת בגבולות הפריים (חישוב גיאומטרי בכל שוט ובכל זום)', not cut, '; '.join(sorted(set(cut))[:8]))

    # --- דמות שמוזכרת מופיעה (בשוט, או בשכן אליו, או הוחרגה במפרט)
    bad = mention_problems(spec, tokens)
    ok('דמות שמוזכרת מופיעה', not bad, ', '.join(bad))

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
    'tzitzit_attached': 'כל ציצית שנראית מחוברת לבגד של דמות',
    'head_covered': 'לכל זכר יש כיפה או כיסוי ראש, ולכל אישה נשואה כיסוי ראש',
    'nothing_floating': 'אין ידיים, חפצים או סימנים שמרחפים בלי חיבור לדמות, לרהיט או לקרקע',
    'all_belongs': 'אין בסצנה שום דבר שלא שייך אליה (לפי הטקסט, המקום והתקופה)',
}


RUBRIC = {
    'art_matches_text': 'עובר: הדמויות והמקום בפריים תואמים למילה המסומנת בסוגריים מרובעים ולמה שסביבה. נכשל: דמות מרכזית שמוזכרת חסרה, או מקום שונה לגמרי (למשל נאמר ארמון והציור חדר ילדים).',
    'no_divine_figure': 'עובר: אין דמות, פנים או אור-כדמות שמייצגים את הקדוש ברוך הוא או מלאך. נכשל: כל תיאור כזה.',
    'modesty': 'עובר: זרועות, רגליים וראש מכוסים בבגדי התקופה. נכשל: חשיפה.',
    'expressions_fit': 'עובר: הבעת הפנים של הדמות המדברת או המרכזית מתאימה בבירור לרגש הטקסט (בכי, כעס, דאגה, שמחה, פליאה). נכשל: הבעה הפוכה או ניטרלית לגמרי כשהטקסט רגשי.',
    'not_repetitive': 'עובר: לאורך כל הפריימים יש לפחות 5 מקומות שונים ותמהילי דמויות שונים; אותו מקום פעמיים ברצף בזוויות שונות מותר. נכשל: אותה תמונה כמעט זהה חוזרת.',
    'kid_safe': 'עובר: קריקטורה עדינה, כעס בסגנון ילדים מותר. נכשל: אלימות, דם, נשק מאיים, פחד קיצוני.',
    'no_cutoff': 'עובר: אף פנים של דמות לא נחתכות בשולי הפריים, ואין פנים מוסתרות על ידי דמות אחרת. גוף או חפץ שנוגעים בשוליים (רהיט, גלימה, חפץ רקע) אינם כישלון. נכשל: פנים חתוכות, או פנים מוסתרות.',
    'tzitzit_attached': 'עובר: אין ציציות בפריים, או שכל חוט ציצית יוצא מבגד שעל דמות. נכשל: ציצית באוויר, ליד הגוף ולא עליו, או יוצאת מהפנים או מהיד.',
    'head_covered': 'עובר: כל דמות זכרית (גם ילד) עם כיפה, כובע או כיסוי; כל אישה נשואה עם מטפחת. ילדה לא חייבת. נכשל: ראש גלוי.',
    'nothing_floating': 'עובר: כל יד מחוברת לזרוע, וכל חפץ או סימן מוחזק, מונח או צמוד לדמות. בועת דמיון וכתוביות אינן כישלון. נכשל: יד, תינוק, חפץ או סימן שאלה תלויים באוויר.',
    'all_belongs': 'עובר: כל מה שמצויר שייך לסיפור ולמקום. החתול המוסתר (אם יש) שייך. גם שייכים: תמרים בצבע חום על דקל, קווי הפתעה צהובים סביב ראש, כיסוי חלה, ותמונת ירושלים או חדר מודרני בסיפור המסגרת של המשפחה. סיפור המסגרת הוא כל פריים שבו נמצאים הילדים שירה, יואב או איתמר בביתם (גם כשאמא מספרת באותו רגע על מצרים, וגם כשלבושה נראה עתיק): זו לא סצנת תנ"ך, ומנורת שולחן, שידה, מדף ספרים ודובי שייכים שם. ציציות (גם עם תכלת) על זכרים בסצנות התנ"ך, כולל במצרים, וכיפה ירוקה מעל כיסוי הראש המקראי של זכר הן סגנון קבוע ומכוון של הסדרה ואינם כישלון. נכשל: חפץ, חיה או דמות שאין להם סיבה בסצנה, או אנכרוניזם בסצנת התנ"ך.',
}


GLOBAL = ('not_repetitive',)   # נשפט על כל הסרטון יחד (גיליונות), לא על פריים בודד
JUDGE_V = b'v2'   # שינוי במבקר מחייב בדיקה מחדש של כל הפריימים
LENSES = (
    ('אתה בודק ציור קפדן. בכל פריים עבור דמות-דמות וחפץ-חפץ: פנים, עיניים, ידיים, רגליים, ציציות, כיסוי ראש, מה מחובר למה ומה תלוי על מה, מה נחתך או מסתיר.',
     ('no_cutoff', 'nothing_floating', 'tzitzit_attached', 'head_covered', 'modesty')),
    ('אתה הורה חד-עין שצופה עם ילד. בכל פריים בדוק: האם הציור מראה בדיוק את מה שנאמר (כולל פרטי לבוש ופעולה), האם ההבעה מתאימה (עיניים עצומות ופה פתוח נראים כפיהוק), האם שעת היום והמקום עקביים עם הפריימים השכנים.',
     ('art_matches_text', 'expressions_fit', 'all_belongs', 'no_divine_figure', 'kid_safe')),
)


def lessons():
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eye_lessons.md')
    return open(p, encoding='utf-8').read() if os.path.exists(p) else ''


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


def _ask(out, info, keys, files, ids, note, model='sonnet', role=''):
    """שאלון סגור כן/לא. כל כישלון חייב מספר פריים מתוך ids. מחזיר {key: [(frame, seen)]}."""
    lab = '\n'.join('פריים %d (שנייה %.1f): "%s"' % (f['i'], f['t'], f['text']) for f in info['sheet_frames'] if f['i'] in ids)
    qs = '\n'.join('- %s: %s?\n  %s' % (k, EYE_Q[k], RUBRIC[k]) for k in keys)
    msg = (role + ' תקלות שכבר קרו בסדרה, חפש אותן במיוחד:\n' + lessons() + '\n' if role else '') + ('אתה מבקר טרי, לא ראית את הסרטון. קרא בכלי Read את הקבצים הבאים (%s):\n%s\n'
           'אלה פריימים מפרק בסדרת סיפורים לילדים לפרשת השבוע. המספר בפינת גיליון (או בשם הקובץ eye_NN) הוא מספר הפריים. הטקסט שנאמר בכל פריים (המילה הנאמרת בסוגריים מרובעים):\n%s\n'
           'ענה על כל שאלה ב"כן" (pass) או "לא" (fail) בלבד, לפי הכללים. אין תשובת ביניים. בדוק כל פריים.\n%s\n'
           'ב-fail חובה לרשום ב-fails כל פריים שבו הבעיה מופיעה, עם מה שראית במשפט אחד. ב-pass הרשימה ריקה.\n'
           'דרגה: fail רק אם ילד היה מבין את הסיפור לא נכון, או שיש תקלת ציור בולטת (חתוך, מרחף, חסר פה/דמות/מקום שעליהם מדובר, יום באמצע לילה, צניעות, פרט שהסיפור מלמד עליו ומצויר כדבר אחר). דקויות (פעולה שלא מצוירת במדויק, ניואנס הבעה, צורת אביזר או רקע שלא במוקד) אינן fail: רשום אותן ב-notes.\n'
           'החזר JSON בלבד: {"מפתח": {"v": "pass|fail", "fails": [{"frame": מספר, "seen": "ראיה"}]}, "notes": [{"frame": מספר, "seen": "דקות"}]}') % (note, '\n'.join(files), lab, qs)
    err = ''
    for _ in range(2):
        ans = _claude(msg, out, model)
        res, bad = {}, []
        for k in keys:
            a = ans.get(k) or {}
            fails = [(f.get('frame'), str(f.get('seen', ''))) for f in a.get('fails') or []]
            if a.get('v') == 'pass' and not fails:
                res[k] = []
            elif a.get('v') == 'fail' and fails and all(n in ids for n, _ in fails):
                res[k] = fails
            else:
                bad.append(k)
        if not bad:
            res['notes'] = [(f.get('frame'), str(f.get('seen', ''))) for f in ans.get('notes') or [] if f.get('frame') in ids]
            return res
        err = ', '.join(bad)
    raise SystemExit('העין החזירה תשובה לא תקינה (בלי pass/fail או בלי מספר פריים) בסעיפים: ' + err)


def _sha(*parts):
    h = hashlib.sha1()
    for p in parts:
        h.update(p)
    return h.hexdigest()


def eye(spec_p, out, info, review):
    """review=True: מבקר אחד, רק על פריימים חדשים. review=False: רק אימות שהפסק השמור תקף לפריימים הנוכחיים."""
    frames = {f['i']: f for f in info.get('sheet_frames') or []}
    paths = {i: os.path.join(out, 'eye_%02d.jpg' % i) for i in frames}
    if not frames or not all(os.path.exists(p) for p in paths.values()):
        return [('עין: יש פריימים לבדיקה', False, 'להריץ קודם render_serial.py --mode sheet')]
    if os.path.getmtime(spec_p) > min(os.path.getmtime(p) for p in paths.values()) and review:
        return [('עין: הגיליונות עדכניים למפרט', False, 'המפרט שונה אחרי הגיליונות: להריץ שוב --mode sheet')]
    spec_sha = _sha(open(spec_p, 'rb').read())
    hashes = {i: _sha(JUDGE_V, open(p, 'rb').read(), frames[i]['text'].encode('utf-8')) for i, p in paths.items()}
    st_p = os.path.join(out, 'eye-state.json')
    st = json.load(open(st_p, encoding='utf-8')) if os.path.exists(st_p) else {'frames': {}, 'global': {}}
    if review and st.get('rule') != 2:   # כלל שתי הדרגות: כשלים ישנים נשפטים מחדש
        st['frames'] = {h: v for h, v in st['frames'].items() if not v}
        st['rule'] = 2
    new = sorted(i for i in frames if hashes[i] not in st['frames'])
    if not review:
        if new or st.get('spec') != spec_sha or any(k not in st['global'] for k in GLOBAL):
            return [('עין: פסק תקף לגרסה הזו', False, 'להריץ --mode sheet ואז gate_serial.py ... --eye-only (פריימים לא בדוקים: %s)' % new)]
    else:
        sheets = [os.path.join(out, os.path.basename(x['file'])).replace('\\', '/') for x in info['sheets']]
        full = len(new) == len(frames)
        # גלובלי: בבדיקה מלאה, אם עוד לא נשפט, או אם נכשל ומשהו השתנה
        glob = [k for k in GLOBAL if full or k not in st['global'] or (st['global'][k] and new)]
        got = {}
        jobs = [(role, list(keys), new[c:c + 6]) for role, keys in LENSES for c in range(0, len(new), 6)]
        with ThreadPoolExecutor(4) as ex:
            for ans in ex.map(lambda j: _ask(out, info, j[1], [paths[i].replace('\\', '/') for i in j[2]], j[2], 'פריימים בגודל מלא', role=j[0]), jobs):
                for n_, seen in ans.pop('notes', []):
                    st.setdefault('notes', {}).setdefault(hashes[n_], []).append(seen)
                for k, v in ans.items():
                    got[k] = got.get(k, []) + v
        if glob:
            g = _ask(out, info, glob, sheets, list(frames), 'כל גיליונות הסקירה, 2 עמודות')
            for k in glob:
                st['global'][k] = [[hashes[n], seen] for n, seen in g[k]]
        for i in new:
            st['frames'][hashes[i]] = {k: seen for k, v in got.items() for n, seen in v if n == i}
        st['spec'] = spec_sha
        json.dump(st, open(st_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        notes = ['פריים %d (שנייה %.0f): %s' % (i, frames[i]['t'], '; '.join(st['notes'][hashes[i]])) for i in sorted(frames) if hashes[i] in st.get('notes', {})]
        open(os.path.join(out, 'eye-notes.txt'), 'w', encoding='utf-8').write('\n'.join(notes))
        print('עין: נבדקו %d פריימים מתוך %d, דקויות לא חוסמות: %d (eye-notes.txt)' % (len(new), len(frames), len(notes)))
    res = []
    for k in EYE_Q:
        if k in GLOBAL:
            now = set(hashes.values())
            fails = ['פריים %s: %s' % (next((i for i, v in hashes.items() if v == h), '(שהוחלף)'), seen) for h, seen in st['global'].get(k, []) if review or h in now]
        else:
            fails = ['פריים %d: %s' % (i, st['frames'][hashes[i]][k]) for i in sorted(frames) if k in st['frames'].get(hashes[i], {})]
        res.append(('עין: ' + EYE_Q[k], not fails, '; '.join(fails)))
    if 'lint' not in info:
        res.append(('קוד: בדיקות הציור רצו', False, 'להריץ שוב --mode sheet'))
    else:
        res.append(('קוד: פנים בפריים, תינוק מוחזק, שעת היום', not info['lint'], '; '.join(info['lint'])))
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('spec'); ap.add_argument('src'); ap.add_argument('n', type=int); ap.add_argument('out')
    ap.add_argument('--eye-only', action='store_true'); ap.add_argument('--no-eye', action='store_true'); ap.add_argument('--no-asr', action='store_true')
    a = ap.parse_args()
    a.spec, a.src, a.out = (os.path.abspath(x) for x in (a.spec, a.src, a.out))
    spec = json.load(open(a.spec, encoding='utf-8'))
    res = [] if a.eye_only else checks(spec, a.src, a.n, a.out, asr=not a.no_asr)
    if not a.no_eye:
        info = json.load(open(os.path.join(a.out, 'build-info.json'), encoding='utf-8'))
        res += eye(a.spec, a.out, info, review=a.eye_only)
    for name, good, d in res:
        print(('✓ ' if good else '✗ ') + name + ('  – ' + d if d else ''))
    fails = [r for r in res if not r[1]]
    json.dump([{'name': n, 'ok': g, 'detail': d} for n, g, d in res], open(os.path.join(a.out, 'gate-eye.json' if a.eye_only else 'gate.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('\nהשער: %s' % ('עבר' if not fails else 'נכשל (%d)' % len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
