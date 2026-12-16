"""תיקון הגייה נקודתי באודיו של הווידאו בלבד (לא נוגע ב-perekN.mp3 של דף השמע): מפיק מחדש קטע קצר באותו קול (ElevenLabs Adam, eleven_v4)
עם ניקוד, מנרמל, ומתמלל בענן כדי לקבל תזמוני מילים. הקטע מודבק בבנייה (build.py: spec['patch']).
python -I -X utf8 patch.py shemot 6 "וְרָאָה אוֹתְךָ וְשָׂמֵחַ בְּלִבּוֹ."
"""
import json, os, subprocess, sys, urllib.request, wave

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'intro')


def main(week, n, text):
    sys.path.insert(0, os.path.expanduser('~/.claude/skills/call-recording/scripts'))
    import runpod_transcribe as rt
    key = open(os.path.expanduser('~/.claude/secrets/elevenlabs.txt'), encoding='ascii').read().strip()
    rq = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/pNInz6obpgDQGcFmaJgB?output_format=pcm_24000',
                                json.dumps({'text': text, 'model_id': 'eleven_v4'}).encode(), {'content-type': 'application/json', 'xi-api-key': key})
    d = urllib.request.urlopen(rq, timeout=180).read()
    raw = os.path.join(OUT, '_patch-%s-%d.wav' % (week, n))
    with wave.open(raw, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(d)
    mp3 = os.path.join(OUT, 'patch-%s-%d.mp3' % (week, n))
    af = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
          'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,loudnorm=I=-16:TP=-1.5')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', '48000', '-ac', '1', '-b:a', '128k', mp3], check=True)
    j = raw + '.jsonl'
    if os.path.exists(j):
        os.remove(j)
    rt.transcribe(mp3, j, words=True)
    aw = []
    for line in open(j, encoding='utf-8'):
        aw += json.loads(line).get('words', [])
    json.dump({'text': text, 'words': [{'w': x['word'].strip(), 'start': x['start'], 'end': x['end']} for x in aw]},
              open(os.path.join(OUT, 'patch-%s-%d.json' % (week, n)), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(' '.join(x['word'].strip() for x in aw), [(round(x['start'], 2), round(x['end'], 2)) for x in aw])


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1], int(sys.argv[2]), sys.argv[3])
