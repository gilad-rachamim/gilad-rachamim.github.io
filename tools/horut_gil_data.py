# -*- coding: utf-8 -*-
"""ממיר את קובץ המחקר 'מה מצפים בגיל הזה' לנתוני הכלי.
    python -X utf8 tools/horut_gil_data.py <horut-gil-mechkar.md>
כותב assets/horut-gil.json: שכבות גיל ודוגמאות (8 שדות + שכבת מוכנות)."""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'horut-gil.json')
FIELDS = [('b', 'ההתנהגות שמרגיזה'), ('n', 'מה טבעי בגיל הזה'), ('w', 'מתי בערך'), ('s', 'מה אומרים במקום'),
          ('d', 'מה עושים'), ('t', 'כשהוא מוכן'), ('g', 'נושא למדריך'), ('src', 'מקור')]
SKIP = {42, 62, 77}  # מריבות אחים – לא נבדק מול AAP, הושמט (5.12.2026)
# שכבת מוכנות שנקבעה ידנית לפי 'מתי בערך' (מספר שכבה: 0=גיל 0–1 ... 10=גיל 16–18), נבדק 5.12.2026
FIX = {22: 4, 23: 4, 31: 6, 34: 6, 35: 6, 41: 6, 43: 4, 44: 4, 49: 6, 50: 4, 60: 5, 66: 6, 81: 8, 88: 8}
SAME = re.compile(r'בגיל הזה|זה הגיל|זה הזמן|מכאן|עכשיו')

def main(path):
    txt = open(path, encoding='utf-8').read()
    txt = txt[txt.index('## הדוגמאות לפי גיל'):txt.index('## טבלת נושאים')]
    layers, items = [], []
    for block in re.split(r'^## ', txt, flags=re.M)[1:]:
        m = re.match(r'גיל (\d+)[–-](\d+)', block)
        if not m:
            continue
        li = len(layers)
        layers.append({'a': int(m.group(1)), 'z': int(m.group(2)), 'l': 'גיל %s–%s' % (m.group(1), m.group(2))})
        for ex in re.split(r'^### ', block, flags=re.M)[1:]:
            h = re.match(r'(\d+)\.\s*(.+)', ex)
            num, title = int(h.group(1)), h.group(2).strip()
            if num in SKIP:
                continue
            it = {'id': num, 'L': li, 'h': title}
            for key, lab in FIELDS:
                f = re.search(r'^- \*\*' + re.escape(lab) + r'[^*]*:\*\*\s*(.+)$', ex, flags=re.M)
                if not f:
                    sys.exit('missing %s in #%d' % (key, num))
                it[key] = f.group(1).strip()
            it['r'] = li if SAME.search(it['w']) else li + 1
            it['r'] = FIX.get(num, it['r'])
            items.append(it)
    for it in items:
        it['r'] = min(it['r'], len(layers) - 1)
        if not it['src'].startswith('http'):
            it['src'] = re.findall(r'https?://\S+', it['src'])[0] if 'http' in it['src'] else ''
    json.dump({'layers': layers, 'items': items}, open(OUT, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
    same = sum(1 for it in items if it['r'] == it['L'])
    print('layers', len(layers), 'items', len(items), 'ready-same-layer', same, 'bytes', os.path.getsize(OUT))

if __name__ == '__main__':
    main(sys.argv[1])
