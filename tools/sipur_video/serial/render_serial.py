"""שלב render: python render_serial.py SPEC.json SRC_DIR N --mode sheet|video|thumb [--out DIR]
רינדור וידאו רק דרך התור: python -I ~/.claude/tools/render_slot.py run -- python -X utf8 render_serial.py ... --mode video
"""
import argparse, base64, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import build as B
sys.path.insert(0, B.PIL)
import render as R  # mix, save_wav


def main():
    try:  # התור מוריד עדיפות; כשהמחשב ב-100% התהליך מורעב לגמרי, אז מחזירים לרגילה (המשבצת עדיין תפוסה)
        import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x20)
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument('spec'); ap.add_argument('src'); ap.add_argument('n', type=int)
    ap.add_argument('--mode', default='video', choices=['sheet', 'video', 'thumb', 'data'])
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    a.spec, a.src, a.out = (os.path.abspath(x) for x in (a.spec, a.src, a.out))
    with open(a.spec, encoding='utf-8') as f:
        spec = json.load(f)
    os.makedirs(a.out, exist_ok=True)
    R.SR = SR
    data, track, info = B.build(spec, a.src, a.n)
    _keep = {}
    try:
        _old = json.load(open(os.path.join(a.out, 'build-info.json'), encoding='utf-8'))
        _keep = {k: _old[k] for k in ('sheet_frames', 'sheets') if k in _old}
        # lint נשמר רק כשהשוטים לא השתנו מאז ה-sheet (אחרת השער ידרוש sheet מחדש)
        _sig = [(s.get('t0'), s.get('bg'), [(x.get('k'), x.get('x')) for x in s.get('a', [])]) for s in data['shots']]
        if 'lint' in _old and _old.get('lint_sig') == json.loads(json.dumps(_sig)):
            _keep.update(lint=_old['lint'], lint_sig=_old['lint_sig'])
    except Exception:
        pass
    with open(os.path.join(a.out, 'build-info.json'), 'w', encoding='utf-8') as f:
        json.dump({**_keep, 'pre': info['pre'], 'dur': info['dur'], 'end0': info['end0'], 'total': info['total'], 'tokens': info['tokens'], 'srt': info['srt'], 'intro': info['intro'], 'outro': info['outro'], 'hide': info['hide'], 'table_on_card': bool(data['end'].get('table')),
                   'shots': [{k: s[k] for k in ('t0', 't1', 'bg', 'at', 'cam', 'dy') if k in s} | {'a': [{q: x[q] for q in ('k', 'x', 'y', 's', 'face') if q in x} for x in s.get('a', [])]} | {'actors': [x['k'] for x in s.get('a', [])]} for s in data['shots']],
                   'caps': data['caps'], 'starts': info['starts']}, f, ensure_ascii=False)
    print('אורך %.1f שניות, %d שוטים' % (info['total'], len(data['shots'])))
    if a.mode == 'data':
        return
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel='chrome', timeout=900000)
        page = br.new_page()
        page.set_default_timeout(600000)  # המחשב עמוס בשיחות אחרות: טעינה איטית היא לא כשל
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('file:///' + os.path.join(B.PIL, 'stage.html').replace('\\', '/'))
        page.evaluate('d => init(d)', data)
        fit = page.evaluate('capFits()')
        json.dump({'cap_fit': fit}, open(os.path.join(a.out, 'fit.json'), 'w'))
        if a.mode == 'thumb':
            with open(os.path.join(a.out, 'thumbnail.jpg'), 'wb') as f:
                f.write(base64.b64decode(page.evaluate('t => thumb(t)', {**spec['thumb'], 'parasha': 'פרשת %s' % week_info(spec['week'])[0], 'kids': 'לילדים', 'chapter': 'פרק %d' % spec['n'], 'n': spec['n'], 'q': spec['driving_question']['text']})))
        elif a.mode == 'sheet':
            # שער העין: פריים לכל שוט מקורי (אמצע הקטע הראשון), ופריים שני לשוט רגשי; בנוסף פתיחה וסיום
            EMO = {'angry', 'worry', 'cry', 'wow', 'joy', 'pray'}
            segs = data['shots']; first, last = {}, {}
            for i_, sg in enumerate(segs):
                first.setdefault(sg['src_i'], i_); last[sg['src_i']] = i_
            pick = [(int(info['pre'] * 0.6 * FPS), 'open')]
            for si in sorted(first):
                sg = segs[first[si]]
                pick.append((int((sg['t0'] + (sg['t1'] - sg['t0']) * 0.55) * FPS), 'shot'))
                lg = segs[last[si]]  # סוף כל שוט: אחרי כניסות ותנועות
                pick.append((int((lg['t0'] + (lg['t1'] - lg['t0']) * 0.92) * FPS), 'peak'))
                if any(x.get('from') is not None for x in sg.get('a', [])):
                    pick.append((int((sg['t0'] + (sg['t1'] - sg['t0']) * 0.15) * FPS), 'move'))
            pick.append((data['frames'] - 20, 'end'))
            pick = sorted(set(pick))
            bi = json.load(open(os.path.join(a.out, 'build-info.json'), encoding='utf-8'))
            bi['sheet_frames'] = []; bi['lint'] = page.evaluate('lint()')
            bi['lint_sig'] = [(s.get('t0'), s.get('bg'), [(x.get('k'), x.get('x')) for x in s.get('a', [])]) for s in data['shots']]
            for old in os.listdir(a.out):
                if old.startswith(('eye_', 'sheet')):
                    os.remove(os.path.join(a.out, old))
            for idx, (fr_n, kind) in enumerate(pick):
                t = fr_n / FPS
                k = max([i for i, w in enumerate(info['words']) if info['pre'] + w['start'] <= t] or [-1])
                text = (' '.join(info['tokens'][max(k - 3, 0):k]) + ' [' + info['tokens'][k] + '] ' + ' '.join(info['tokens'][k + 1:k + 4])) if k >= 0 else ('(פתיחה, נאמר: %s)' % info['intro'] if info['intro'] else '(פתיחה, בלי קול)') if t < info['pre'] else '(כרטיס סיום)'
                bi['sheet_frames'].append({'i': idx, 'n': fr_n, 't': t, 'text': text, 'kind': kind})
                with open(os.path.join(a.out, 'eye_%02d.jpg' % idx), 'wb') as f:
                    f.write(base64.b64decode(page.evaluate('n => jpg(n)', fr_n)))
            bi['sheets'] = []
            for c0 in range(0, len(pick), 6):
                ids = list(range(c0, min(c0 + 6, len(pick))))
                nm = 'eye_sheet_%d.jpg' % (c0 // 6)
                with open(os.path.join(a.out, nm), 'wb') as f:
                    f.write(base64.b64decode(page.evaluate('a => sheet(a[0], a[1], a[2], a[3])', [[pick[i][0] for i in ids], 2, 960, ids])))
                bi['sheets'].append({'file': os.path.join(a.out, nm), 'frames': ids})
            json.dump(bi, open(os.path.join(a.out, 'build-info.json'), 'w', encoding='utf-8'), ensure_ascii=False)
            print('%d פריימים לעין, %d ממצאי קוד' % (len(pick), len(bi['lint'])))
        else:
            wav = os.path.join(a.out, '_mix.wav')
            R.save_wav(wav, R.mix(track, data['shots'], data['wows'], info['end0']))
            mastered = os.path.join(a.out, '_master.wav')
            print('מאסטרינג: %.1f LUFS, שיא %.1f dBFS' % master(wav, mastered))
            out = os.path.join(a.out, 'sipur.mp4')
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                   '-i', mastered, '-ar', '48000', '-r', str(FPS),
                                   '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                                   '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
            for k in range(data['frames']):
                ff.stdin.write(base64.b64decode(page.evaluate('n => jpg(n)', k)))
                if errors:
                    raise SystemExit(errors[0])
            ff.stdin.close()
            if ff.wait():
                raise SystemExit('ffmpeg נכשל')
            os.remove(wav)
            os.remove(mastered)
            print(out)
        if errors:
            raise SystemExit(errors[0])
        br.close()


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
