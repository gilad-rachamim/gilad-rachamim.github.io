# -*- coding: utf-8 -*-
"""גל 70: משיכת מקורות מספריא ל-data/gal70h_sefaria.json (אבות, משלי, תהילים, ברכות נה-נז)."""
import json, os, re, urllib.request, urllib.parse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get(ref):
    u = 'https://www.sefaria.org/api/v3/texts/' + urllib.parse.quote(ref) + '?version=hebrew'
    d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'site-build'}), timeout=60))
    t = d['versions'][0]['text']
    return t if isinstance(t, list) else [t]


def clean(s):
    s = re.sub(r'<sup.*?</i>|<[^>]+>|&[a-z]+;|[֑-֯]|\{[פס]\}', '', s)
    return re.sub(r'\s+', ' ', s.replace('׀', '')).strip()


out = {}
for ref in ['Pirkei_Avot.%d' % i for i in range(1, 7)] + ['Proverbs.%d' % i for i in (3, 10, 12, 14, 15, 16, 17, 18, 19, 22, 25, 27, 31)] + \
        ['Psalms.%d' % i for i in (27, 34, 37, 55, 100, 118, 121, 126)] + ['Ecclesiastes.3', 'Ecclesiastes.4', 'Joshua.1', 'Isaiah.40',
         'Berakhot.55a', 'Berakhot.55b', 'Berakhot.56a', 'Berakhot.56b', 'Berakhot.57a', 'Berakhot.57b']:
    out[ref] = [clean(x) for x in get(ref)]
    print(ref, len(out[ref]))
json.dump(out, open(os.path.join(ROOT, 'data', 'gal70h_sefaria.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
