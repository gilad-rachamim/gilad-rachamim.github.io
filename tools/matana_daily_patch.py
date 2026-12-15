"""מכניס את tools/data/matana-daily.json לסקריפט הלידים כשורה אחת: var DAILY = {...};
הרצה מתיקיית האתר: python -I tools/matana_daily_patch.py  (עורכים רק את ה-JSON, לא את השורה בסקריפט)"""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
gs = root / 'tools' / 'leads-apps-script.gs'
data = json.loads((root / 'tools' / 'data' / 'matana-daily.json').read_text(encoding='utf-8'))
data.pop('_note', None)
for slug, plan in data['plan'].items():           # בדיקה: 14 ימים, וכל יום "new" קיים
    assert len(plan) == 14, (slug, len(plan))
    for i, (kind, ref) in enumerate(plan):
        if kind == 'new':
            assert f'D{i + 1}' in data['new'].get(slug, {}), (slug, i + 1)
line = 'var DAILY = ' + json.dumps(data, ensure_ascii=False, separators=(', ', ': ')) + ';'
src = gs.read_text(encoding='utf-8')
if re.search(r'^var DAILY = .*$', src, flags=re.M):
    src = re.sub(r'^var DAILY = .*$', lambda m: line, src, count=1, flags=re.M)
else:
    src = re.sub(r'^(var TUT = .*)$', lambda m: m.group(1) + '\n' + line, src, count=1, flags=re.M)
gs.write_text(src, encoding='utf-8', newline='')
print('ok', len(line), 'chars')
