"""פס ייצור לסרטון סיפור לילדים.
python render.py parasha.json slug --mode audio|sheet|video|thumb [--only wide|tall] [--out DIR]
הרנדור (video) רץ רק דרך התור:  python -I ~/.claude/tools/render_slot.py run -- python render.py ... --mode video
"""
import argparse, base64, contextlib, hashlib, io, json, os, re, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.expanduser('~/.claude/skills/tool-promo-video/scripts'))
os.environ.setdefault('TTS_TAG', 'sipur-video')
import voice

FPS, SR, CEIL = 25, 48000, 675000
MORE = 'עוד סיפור לשבת מחכה לכם. בקשו מאבא או מאמא.'
TAGS = {'[שקט]': ('silence', 1.2), '[וואו]': ('wow', 1.3), '[נהנון]': ('silence', 0.5)}


def sentences(par):
    out = []
    for piece in re.split(r'(\[[^\]]*\])', par):
        if piece.startswith('['):
            out.append(piece)
            continue
        # סוף משפט = .!? (עם מרכאות סוגרות אם יש) ואחריו רווח
        out += [s.strip() for s in re.split(r'(?:(?<=[.!?])|(?<=[.!?]["”]))\s+', piece) if s.strip()]
    return out


def speak(text):
    return re.sub(r"ה['׳](?![א-ת])", 'השם', text)


def load_wav(p):
    with wave.open(p) as w:
        sr, ch = w.getframerate(), w.getnchannels()
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if ch > 1:
        x = x.reshape(-1, ch).mean(1)
    loud = np.where(np.abs(x) > 0.012)[0]
    if len(loud):
        x = x[max(0, loud[0] - int(sr * 0.04)):loud[-1] + int(sr * 0.1)]
    return np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x).astype(np.float32)


def tts(text):
    s = speak(text)
    if voice.gc_used() + len(s) > CEIL:
        raise SystemExit('עצירה: מכסת Orus תעבור את %d' % CEIL)
    p, _ = voice.tts_raw(s)
    return load_wav(p)


def captions(text, t0, t1):
    words = text.split()
    w8 = [len(w) + 1.5 + (5 if w[-1] in '.!?"' else 3 if w[-1] in ',:' else 0) for w in words]
    t, timed = t0 + 0.03, []
    for w, k in zip(words, w8):
        d = (t1 - t0 - 0.1) * k / sum(w8)
        timed.append({'w': w, 't0': t, 't1': t + d})
        t += d
    groups, cur = [], []
    for i, w in enumerate(timed):
        cur.append(w)
        left = len(timed) - i - 1
        if left == 0 or (len(cur) >= 2 and w['w'][-1] in ',.!?:"' and left != 1) or (len(cur) >= 3 and left != 1) or len(cur) >= 4:
            groups.append(cur)
            cur = []
    return [{'t0': g[0]['t0'], 't1': g[-1]['t1'] + 0.05, 'words': g} for g in groups]


def build(story, sc, vertical):
    """ציר זמן + שמע. מחזיר (data, audio)."""
    parts, t = [], 0.0
    caps, wows, marks, voice_at = [], [], [], []

    def add(x, at):
        voice_at.append((at, x))

    q = sc['hook']
    tag = sc.get('open_tag')
    x = tts((tag + '. ' if tag else '') + q)
    add(x, 0.25)
    t = max(3.0, len(x) / SR + 0.6)
    open_end = t
    lines = [s for p in story['text'] for s in sentences(p)]
    if not vertical:
        lines += sentences(story['takeaway'])
    else:
        stop = next(i for i, s in enumerate(lines) if sc['teaser_stop'] in s)
        lines = [s for s in lines[:stop] if not any(k in s for k in sc.get('teaser_skip', []))]
    for s in lines:
        if s in TAGS or s.startswith('['):
            kind, d = TAGS.get(s, ('silence', 0.4))
            if kind == 'wow':
                wows.append(t)
            t += d
            continue
        x = tts(s)
        d = len(x) / SR
        add(x, t)
        marks.append((s, t))
        caps += captions(s, t, t + d)
        t += d + 0.28
    t += 0.4
    end0 = t
    if vertical:
        x = tts(sc['teaser_q'] + ' הסיפור המלא מחכה לכם.')
        add(x, t + 0.2)
        t += len(x) / SR + 1.6
        end = {'t0': end0, 'q': sc['teaser_q'], 'sub': 'הסיפור המלא באתר', 'sub_at': 0.8}
    else:
        x = tts(story['question'])
        add(x, t + 0.3)
        t += len(x) / SR + 1.2
        sub_at = t - end0
        x = tts(story['goodnight'])
        add(x, t)
        t += len(x) / SR + 1.2
        more_at = t - end0
        x = tts(MORE)
        add(x, t + 0.3)
        t += max(6.5, len(x) / SR + 1.0)
        end = {'t0': end0, 'q': story['question'], 'sub': sc.get('end_sub', 'שבת שלום'), 'sub_at': sub_at, 'more_at': more_at}
    total = t
    end['url'] = sc.get('end_url')
    end['more_url'] = sc.get('more_url')

    # שוטים לפי עוגני טקסט; שוט ארוך מ-7 שניות נחתך לזוויות
    starts = []
    for sh in sc['shots']:
        hit = [tm for s, tm in marks if sh['at'] in s]
        if not hit:
            if vertical:
                continue
            raise SystemExit('עוגן לא נמצא בטקסט: ' + sh['at'])
        starts.append((hit[0] - 0.15, sh))
    if not starts or [a for a, _ in starts] != sorted(a for a, _ in starts):
        raise SystemExit('סדר השוטים לא תואם לטקסט')
    starts[0] = (open_end, starts[0][1])
    shots = []
    for i, (a, sh) in enumerate(starts):
        b = starts[i + 1][0] if i + 1 < len(starts) else end0
        n = int(np.ceil((b - a) / 6.8))
        cuts = [a]
        for j in range(1, n):
            ideal = a + (b - a) * j / n
            near = [tm - 0.15 for _, tm in marks if cuts[-1] + 2 < tm - 0.15 < b - 2 and abs(tm - ideal) < 1.6]
            cuts.append(min(near, key=lambda v: abs(v - ideal)) if near else ideal)
        cuts.append(b)
        for j in range(len(cuts) - 1):
            m = list(sh.get('cam', [0, 1.05, 0, 1.15]))
            if j % 2:  # זווית קרובה על הדמות המרכזית; cam2 = זווית מפורשת, כדי לא לחתוך דמויות
                fx = sh.get('focus', m[0])
                m = list(sh['cam2']) if sh.get('cam2') else [fx, m[1] + 0.32, fx, m[3] + 0.36]
            shots.append(dict(sh, t0=cuts[j], t1=cuts[j + 1], cam=m))
    longest = max(s['t1'] - s['t0'] for s in shots)

    n = int(total * FPS) + 1
    track = np.zeros(int(total * SR) + SR, np.float32)
    for at, x in voice_at:
        i = int(at * SR)
        track[i:i + len(x)] += x[:len(track) - i]
    track = track[:int(n / FPS * SR)]
    hop = SR // FPS
    env = [float(np.sqrt(np.mean(track[i * hop:(i + 1) * hop] ** 2))) if i * hop < len(track) else 0 for i in range(n)]
    env = [round(min(1.0, e / 0.13), 2) if e > 0.012 else 0 for e in env]
    fonts = {}
    for fam, sub in (('RubikH', 'hebrew'), ('RubikL', 'latin')):
        with open(os.path.join(ROOT, 'assets/fonts/studio/rubik-300_900-%s.woff2' % sub), 'rb') as f:
            fonts[fam] = base64.b64encode(f.read()).decode()
    data = {'vertical': vertical, 'fps': FPS, 'frames': n, 'shots': shots, 'caps': caps, 'wows': wows, 'env': env, 'fonts': fonts, 'mark': sc.get('mark'),
            'open': {'t1': open_end, 'q': q, 'tag': tag, 'shot': sc['hook_shot']}, 'end': end}
    audio = mix(track, shots, wows, end0)
    print('%s: %.1f שניות, %d שוטים (הארוך %.1f)' % ('9:16' if vertical else '16:9', total, len(shots), longest))
    return data, audio


def tone(f, d, att=0.02, dec=3.0):
    t = np.arange(int(d * SR)) / SR
    e = np.minimum(1, t / att) * np.exp(-t * dec) * np.minimum(1, (d - t) / 0.05)
    return ((np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * e).astype(np.float32)


def put(buf, x, at, g):
    i = int(at * SR)
    if 0 <= i < len(buf):
        buf[i:i + len(x)] += g * x[:len(buf) - i]


def mix(track, shots, wows, end0):
    n = len(track)
    music = np.zeros(n, np.float32)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [(48, 60, 64, 67), (45, 57, 60, 64), (41, 57, 60, 65), (43, 55, 59, 62)]  # C Am F G
    bar, i = 3.2, 0
    while i * bar < n / SR:
        c = chords[i % 4]
        for note in c[:3]:
            put(music, tone(hz(note), bar + 0.4, 0.9, 0.25), i * bar, 0.012)
        for k, note in enumerate([c[1], c[2], c[3], c[2] + 12, c[3], c[2], c[1] + 12, c[3]]):
            put(music, tone(hz(note + 12), 0.9, 0.006, 5.0), i * bar + k * bar / 8, 0.022)
        i += 1
    # הנמכה בזמן דיבור
    win = int(SR * 0.35)
    level = np.convolve(np.abs(track[::480]), np.ones(win // 480) / (win // 480), 'same')
    duck = np.repeat(1 - 0.5 * np.clip(level / 0.05, 0, 1), 480)[:n]
    music[:len(duck)] *= duck
    music[-SR * 2:] *= np.linspace(1, 0, SR * 2)
    fx = np.zeros(n, np.float32)
    for w in wows:
        for k, m in enumerate([76, 79, 83, 88, 91]):
            put(fx, tone(hz(m), 1.1, 0.004, 3.5), w + k * 0.09, 0.09)
    rng = np.random.default_rng(3)
    prev = None
    for s in shots + [{'t0': end0, 'bg': 'end'}]:
        if s['bg'] != prev and prev is not None:  # רשרוש רך בהחלפת מקום
            d = int(0.4 * SR)
            noise = np.convolve(rng.standard_normal(d), np.ones(40) / 40, 'same')
            put(fx, (noise * np.sin(np.linspace(0, np.pi, d)) ** 2).astype(np.float32), s['t0'] - 0.2, 0.09)
        prev = s['bg']
    return np.clip(track * 0.95 + music + fx, -0.98, 0.98)


def save_wav(p, x):
    with wave.open(p, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def run_gates(path, story, sc):
    """תחנה א: כל הבדיקות לפני קול ופריימים. מחזיר (חוסמים, אזהרות)."""
    sys.path.append(os.path.expanduser('~/.claude/skills/video-pack/scripts'))
    sys.path.append(os.path.dirname(HERE))
    import story_gate, sipur_gate, sipur_variety
    folder = os.path.dirname(os.path.abspath(path))
    weekly = os.path.basename(folder) == 'parasha'
    bad = story_gate.pre_problems(story, sc) + sipur_gate.check(story, weekly)
    warn = []
    if weekly:  # גיוון תלוי בשאר המאגר ואין לו נפסלים בכיול – אזהרה בלבד
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            sipur_variety.main([folder])
        warn = [l[2:] for l in buf.getvalue().splitlines() if l.startswith('✗ ') and story['slug'] in l]
    return bad, warn


def modesty_eye(sheet):
    """עין צניעות על גיליון הציורים. הערה בלבד (אין עדיין נפסלים בכיול); כשל = 'לא נבדק'."""
    sha = hashlib.sha256(open(sheet, 'rb').read()).hexdigest()
    stamp = sheet + '.eye.json'
    if os.path.exists(stamp):
        with open(stamp, encoding='utf-8') as f:
            old = json.load(f)
        if old.get('sha') == sha:
            return old['notes']
    with open(os.path.expanduser('~/.claude/skills/video-pack/config.json'), encoding='utf-8') as f:
        items = json.load(f)
    items = next(v['modesty_eye_items'] for v in [items] + list(items.values()) if isinstance(v, dict) and 'modesty_eye_items' in v)
    msg = ('קרא את התמונה %s (גיליון פריימים מסרטון ילדים). ענה על כל שאלה; אם אין בתמונה נשים או בנות – true.\n%s\n'
           'החזר JSON בלבד: {"מפתח": {"ok": true/false, "seen": "מה ראית"}}') % (sheet.replace('\\', '/'), json.dumps(items, ensure_ascii=False))
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith(('ANTHROPIC_', 'CLAUDE_CODE_')) and k.upper() != 'CLAUDECODE'}
    exe = os.path.expanduser('~/.local/bin/claude.exe')
    try:
        p = subprocess.run([exe if os.path.exists(exe) else 'claude', '-p', '--model', 'sonnet', '--tools', 'Read', '--allowedTools', 'Read',
                            '--strict-mcp-config', '--no-session-persistence', '--output-format', 'json'],
                           input=msg, cwd=os.path.dirname(sheet), env=env, capture_output=True, text=True, encoding='utf-8', timeout=300)
        ans = json.loads(p.stdout)['result']
        ans = json.loads(ans[ans.index('{'):ans.rindex('}') + 1])
        notes = ['%s – %s' % (items[k], ans[k].get('seen', '')) for k in items if ans[k]['ok'] is not True]
    except Exception as e:
        return ['לא נבדק (%s)' % type(e).__name__]
    with open(stamp, 'w', encoding='utf-8') as f:
        json.dump({'sha': sha, 'notes': notes}, f, ensure_ascii=False)
    return notes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('json'); ap.add_argument('slug')
    ap.add_argument('--mode', default='video', choices=['audio', 'sheet', 'video', 'thumb'])
    ap.add_argument('--only', choices=['wide', 'tall'])
    ap.add_argument('--out', default=None)
    ap.add_argument('--pick', help='מספרי פריימים לגיליון, מופרדים בפסיק')
    a = ap.parse_args()
    with open(a.json, encoding='utf-8') as f:
        story = next(s for s in json.load(f) if s['slug'] == a.slug)
    with open(os.path.join(HERE, 'scenes', a.slug + '.json'), encoding='utf-8') as f:
        sc = json.load(f)
    # שער לפני רינדור – נעצר לפני שמוציאים קול או פריימים
    bad, warn = run_gates(a.json, story, sc)
    for w in warn:
        print('אזהרה: ' + w)
    if bad:
        raise SystemExit('שער לפני רינדור נכשל:\n- ' + '\n- '.join(bad))
    a.out = a.out or os.path.expanduser('~/Videos/sipurim/' + os.path.splitext(os.path.basename(a.json))[0])
    os.makedirs(a.out, exist_ok=True)
    used0 = voice.gc_used()
    kinds = [k for k in ('wide', 'tall') if a.only in (None, k)]
    built = {k: build(story, sc, k == 'tall') for k in kinds}
    print('Orus: %d תווים בריצה, %d החודש' % (voice.gc_used() - used0, voice.gc_used()))
    if a.mode == 'audio':
        return
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel='chrome')
        for k, (data, audio) in built.items():
            page = br.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto('file:///' + os.path.join(HERE, 'stage.html').replace('\\', '/'))
            page.evaluate('d => init(d)', data)

            def thumb():
                with open(os.path.join(a.out, 'thumbnail.jpg'), 'wb') as f:
                    f.write(base64.b64decode(page.evaluate('t => thumb(t)', {'title': sc['thumb_title'], 'shot': sc['thumb_shot'], 'pill': sc.get('thumb_pill'), 'free': sc.get('thumb_free')})))

            def make_sheet():
                if a.pick:
                    frames = [int(v) for v in a.pick.split(',')]
                else:
                    frames = [int(data['open']['t1'] * FPS * 0.6)] + [int((s['t0'] + (s['t1'] - s['t0']) * 0.6) * FPS) for s in data['shots']] + [data['frames'] - 10]
                p = os.path.join(a.out, 'sheet-%s.jpg' % k)
                with open(p, 'wb') as f:
                    f.write(base64.b64decode(page.evaluate('a => sheet(a[0], a[1], a[2])', [frames, 5 if k == 'wide' else 8, 384 if k == 'wide' else 200])))
                print(p)
                for note in modesty_eye(p):
                    print('הערת צניעות: ' + note)

            if a.mode == 'thumb':
                thumb()
            elif a.mode == 'sheet':
                make_sheet()
            else:
                make_sheet()
                wav = os.path.join(a.out, '_%s.wav' % k)
                save_wav(wav, audio)
                out = os.path.join(a.out, 'sipur-%s.mp4' % ('16x9' if k == 'wide' else '9x16-kadimon'))
                ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                       '-i', wav, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000',
                                       '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
                for n in range(data['frames']):
                    ff.stdin.write(base64.b64decode(page.evaluate('n => jpg(n)', n)))
                    if errors:
                        raise SystemExit(errors[0])
                ff.stdin.close()
                if ff.wait():
                    raise SystemExit('ffmpeg נכשל')
                os.remove(wav)
                print(out)
                if k == 'wide':
                    thumb()
            if errors:
                raise SystemExit(errors[0])
            page.close()
        br.close()


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
