"""שלב pack: מכין לפרק חבילה ראשונית: captions.srt, title.txt, description.txt, pack.json (video-pack, סוג story).
החבילה המלאה לפני יוטיוב: video-pack (pack.py build/check) אחרי מחקר מילות מפתח עם נפחים.
python -I -X utf8 pack_serial.py SPEC.json OUT_DIR
"""
import json, os, sys

PHRASE = 'פרשת שמות לילדים'  # נבחר 16.12.2026: research-2026-12-16-sipur-shavua-youtube.md
PAGE = 'https://hakelim.com/kodesh/sipurim/shavua/'


def ts(t):
    ms = int(round(t * 1000))
    return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)


def main(spec_p, out):
    spec = json.load(open(spec_p, encoding='utf-8'))
    info = json.load(open(os.path.join(out, 'build-info.json'), encoding='utf-8'))
    n, week = spec['n'], spec['week']
    with open(os.path.join(out, 'captions.srt'), 'w', encoding='utf-8') as f:
        for i, (a, b, t) in enumerate(info['srt'], 1):
            f.write('%d\n%s --> %s\n%s\n\n' % (i, ts(a), ts(b), t))
    title = '%s – %s (פרק %d מתוך 6)' % (PHRASE, spec['title'], n)
    open(os.path.join(out, 'title.txt'), 'w', encoding='utf-8').write(title)
    desc = ('%s\n%s\n\nסיפור בהמשכים לילדים ולהורים, פרק %d מתוך 6. כל יום פרק חדש עד שבת.\n%s\n\n'
            'לכל הפרקים, בחינם, בלי הרשמה ובלי פרסומות: %s\nמיזם הכלים של גילעד רחמים.\n\nסיפורי התנ"ך לילדים · פרשת השבוע לילדים · סיפור לפני השינה\n' %
            (spec['riddle_kids'], spec['wink_adults'], n, spec['cliffhanger']['teaser_line'], PAGE))
    open(os.path.join(out, 'description.txt'), 'w', encoding='utf-8').write(desc)
    json.dump({'kind': 'story', 'title': title, 'phrase': PHRASE, 'phrase_volume': '210 בחודש (נמדד 10.12.2026); סיפורי התנ"ך לילדים 1,300; פרשת השבוע לילדים 1,000',
               'page': PAGE, 'episode': n, 'week': week, 'duration': info['total'], 'hook': spec['cold_open']['q'],
               'captions': info['srt'],
               'audience': 'kids', 'thumb': {'theme': 'blue', 'title': spec['thumb']['title']}},
              open(os.path.join(out, 'pack.draft.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('חבילה ראשונית נכתבה:', out)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1], sys.argv[2])
