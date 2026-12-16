"""שלב 1: תזמוני מילים לפרק מתוך ה-MP3 הקיים (תמלול ענן RunPod, בלי הקלטה מחדש).
python words.py SRC_DIR perek_number  ->  SRC_DIR/words-perekN.json  [{"word","start","end"}...]
"""
import json, os, sys
sys.path.insert(0, os.path.expanduser('~/.claude/skills/call-recording/scripts'))
import runpod_transcribe as rt


def main(src, n):
    mp3 = os.path.join(src, 'perek%d.mp3' % n)
    out = os.path.join(src, 'words-perek%d.json' % n)
    if os.path.exists(out):
        return out
    tmp = out + '.jsonl'
    rt.transcribe(mp3, tmp, words=True)
    words = []
    with open(tmp, encoding='utf-8') as f:
        for line in f:
            o = json.loads(line)
            words += o.get('words', [])
    json.dump(words, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    os.remove(tmp)
    print(out, len(words), 'מילים')
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1], int(sys.argv[2]))
