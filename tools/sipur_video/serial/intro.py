"""קליפ פתיחה קצר לכל פרק: 'פרשת <שבוע> לילדים: סיפור בהמשכים. <שאלת הפתיחה>' באותו קול (ElevenLabs, Adam, eleven_v4, בלי הגדרות מיוחדות),
מנורמל כמו שאר הפרקים (loudnorm I=-16), עם תזמוני מילים מתמלול הענן. לא נוגע ב-perekN.mp3 של דף השמע.
python -I -X utf8 intro.py shemot 1 2 3 4 5 6      (כותב serial/intro/<שבוע>-N.mp3 ו-.json)
עם --outro: מפיק את spec['outro'] (שאלה לשולחן השבת, נאמרת על כרטיס הסיום) אל intro/outro-<שבוע>-N.*
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'intro')
sys.path.insert(0, HERE)
from common import week_info


def intro_text(week, q):
    return '%s: סיפור בהמשכים. %s' % (week_info(week)[1], q)


def main(week, ns, kind='intro'):
    os.environ['PROMO_VOICE'] = 'eleven'
    sys.path.insert(0, os.path.expanduser('~/.claude/skills/tool-promo-video/scripts'))
    sys.path.insert(0, os.path.expanduser('~/.claude/skills/call-recording/scripts'))
    import voice, runpod_transcribe as rt
    os.makedirs(OUT, exist_ok=True)
    for n in ns:
        spec = json.load(open(os.path.join(HERE, 'episodes', '%s-%d.json' % (week, n)), encoding='utf-8'))
        text = spec['outro'] if kind == 'outro' else intro_text(week, spec['cold_open']['q'])
        raw, _ = voice.tts_raw(text.replace('המטה', 'הַמַּטֶּה').replace('ושאלה לשולחן', 'וּשְׁאֵלָה לשולחן'))   # ניקוד להגייה בלבד; הכתוביות מ-text
        name = ('outro-%s-%d' if kind == 'outro' else '%s-%d') % (week, n)
        mp3 = os.path.join(OUT, name + '.mp3')
        # חיתוך שקט בתחילה ובסוף (כדי שהפתיחה תתחיל מיד), נרמול זהה לפרקים המקוריים
        af = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,'
              'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,loudnorm=I=-16:TP=-1.5')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', '48000', '-ac', '1', '-b:a', '64k', mp3], check=True)
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], capture_output=True, text=True).stdout)
        j = os.path.join(OUT, '_asr-%s.jsonl' % name)
        if os.path.exists(j):
            os.remove(j)
        rt.transcribe(mp3, j, words=True)
        aw = []
        for line in open(j, encoding='utf-8'):
            aw += json.loads(line).get('words', [])
        toks = text.split()
        words = [{'start': w['start'], 'end': w['end']} for w in aw]
        said = ' '.join(w['word'].strip() for w in aw)
        if len(words) != len(toks):  # יישור לפי אורך מילה כשהתמלול מפצל או מאחד
            tot = sum(len(t) for t in toks); t0, t1 = (aw[0]['start'], aw[-1]['end']) if aw else (0, dur)
            words, acc = [], t0
            for t in toks:
                d = (t1 - t0) * len(t) / tot
                words.append({'start': round(acc, 3), 'end': round(acc + d, 3)}); acc += d
        json.dump({'text': text, 'dur': dur, 'words': words, 'asr': said}, open(os.path.join(OUT, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(n, round(dur, 2), '| נאמר:', said)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    a = [x for x in sys.argv[1:] if x != '--outro']
    main(a[0], [int(x) for x in a[1:]], 'outro' if '--outro' in sys.argv else 'intro')
