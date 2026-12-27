# -*- coding: utf-8 -*-
"""שולף את פרקי השמירה מספריא אל gal110g_sefaria.json (הרצה חד-פעמית)."""
import json, re, io, os, urllib.request
REFS = {'p91': 'Psalms.91', 'p121': 'Psalms.121', 'p3': 'Psalms.3', 'p9017': 'Psalms.90.17', 'koh': 'Numbers.6.24-26', 'mal': 'Genesis.48.16'}
HE = {'יְהֹוָה': None}


def clean(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    s = re.sub(r'&[a-z]+;', ' ', s)
    s = re.sub(r'\{[ספ]\}', '', s)
    s = re.sub('[\u0591-\u05AF\u05BD\u05C0\u034F]', '', s)  # טעמים
    s = s.replace('\u05BE', ' ')
    pts = '[\u05B0-\u05C7]*'
    s = re.sub('י' + pts + 'ה' + pts + 'ו' + pts + 'ה' + pts, 'יְיָ', s)
    s = re.sub('(א' + pts + 'ל' + pts + ')ה(' + pts + '[יִ])', r'\1ק\2', s)
    return ' '.join(s.split())


def fl(t):
    return [clean(t)] if isinstance(t, str) else sum((fl(a) for a in t), [])


out = {}
for k, r in REFS.items():
    u = 'https://www.sefaria.org.il/api/v3/texts/%s?version=hebrew' % r
    j = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read())
    out[k] = fl(j['versions'][0]['text'])
json.dump(out, io.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal110g_sefaria.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False)[:1500])
