# -*- coding: utf-8 -*-
"""גל 51 קבוצה a: ארבעה דפי לוח חודשי. נתונים: hebcal (ישראל) בתיקיית הריצה.
הרצה: python -I -X utf8 tools/gal51_a.py"""
import datetime, html, json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gal51_lib import page, p, ul, a, links, PAGES

RUN = os.path.expanduser('~/.claude/state/kelim-seo/runs/2026-12-23-gal51')
BASE = '/kelim/cheshbon/luach-loazi/'
CITIES = [('jer', 'ירושלים'), ('tlv', 'תל אביב'), ('hfa', 'חיפה'), ('bsv', 'באר שבע')]
WD = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
HEB = 'https://www.hebcal.com/'


def load(key, city):
    return json.load(open(os.path.join(RUN, 'hebcal-%s-%s.json' % (key, city)), encoding='utf-8'))['items']


def wd(d):
    return (d.weekday() + 1) % 7


def short(i):
    """טקסט קצר למשבצת. None = לא להציג במשבצת."""
    c, t = i['category'], i['hebrew']
    if c == 'parashat':
        return t.replace('פרשת ', '')
    if c == 'roshchodesh':
        return 'ר״ח'
    if c == 'holiday':
        if t.startswith('חנוכה'):
            return 'נר ' + t.split(': ')[1].split(' ')[0] if 'נר' in t else 'חנוכה'
        return t
    return None


def month(key, year, mon, name):
    items = load(key, 'jer')
    by = {}
    for i in items:
        by.setdefault(i['date'][:10], []).append(i)
    first = datetime.date(year, mon, 1)
    days = [first + datetime.timedelta(n) for n in range(31) if (first + datetime.timedelta(n)).month == mon]
    cells = [''] * wd(first)
    cells = ['<td></td>'] * wd(first)
    events = []
    for d in days:
        iso = d.isoformat()
        ev = by[iso]
        h = [i for i in ev if i['category'] == 'hebdate'][0]['heDateParts']
        heb = h['d'] + (' ' + h['m'] if h['d'] == 'א׳' or d.day == 1 else '')
        labels, full = [], []
        for i in ev:
            c = i['category']
            if c == 'hebdate':
                continue
            if c in ('candles', 'havdalah'):
                tm = i['date'][11:16]
                labels.append('<i class="g51-ltr">%s</i>' % tm)
                full.append('%s בירושלים %s' % ('הדלקת נרות' if c == 'candles' else 'צאת שבת', tm))
                continue
            text = i['hebrew']
            if c == 'zmanim':
                text += ' %s (ירושלים)' % i['date'][11:16]
            full.append(text)
            s = short(i)
            if s:
                labels.append(s)
        labels = list(dict.fromkeys(labels))
        main = [x for x in full if not x.startswith(('הדלקת', 'צאת', 'תחילת', 'סיום'))]
        if main:
            events.append((d, heb if ' ' in heb else h['d'] + ' ' + h['m'], main))
        info = 'יום %s, %d ב%s %d, %s %s %s%s' % (WD[wd(d)], d.day, name, year, h['d'], h['m'], h['y'],
                                                 ': ' + ', '.join(full) if full else '')
        cls = ' class="g51-shabat"' if wd(d) == 6 else ''
        cells.append('<td%s><button type="button" class="g51-day" data-g51-day="%s" data-g51-info="%s" aria-pressed="false" aria-label="%s">%d</button>'
                     '<small>%s</small>%s</td>' % (cls, iso, html.escape(info), html.escape(info), d.day, heb,
                                                   ''.join('<small class="g51-e">%s</small>' % x for x in labels)))
    cells += ['<td></td>'] * (-len(cells) % 7)
    rows = ''.join('<tr>%s</tr>' % ''.join(cells[i:i + 7]) for i in range(0, len(cells), 7))
    tbl = ('<table class="g51-cal"><caption><b>לוח %s %d</b></caption><tr>%s</tr>%s</table>'
           % (name, year, ''.join('<th scope="col">%s</th>' % x for x in ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'שבת']), rows))
    return tbl, events


def shabbat_table(key):
    data = {c: load(key, c) for c, _ in CITIES}
    dates = [(i['date'][:10]) for i in data['jer'] if i['category'] == 'candles' and wd(datetime.date.fromisoformat(i['date'][:10])) == 5]
    paras = {i['date']: i['hebrew'] for i in data['jer'] if i['category'] == 'parashat'}
    rows = []
    for fri in dates:
        sat = (datetime.date.fromisoformat(fri) + datetime.timedelta(1)).isoformat()
        cols = []
        for c, _ in CITIES:
            cin = [i['date'][11:16] for i in data[c] if i['category'] == 'candles' and i['date'][:10] == fri]
            out = [i['date'][11:16] for i in data[c] if i['category'] == 'havdalah' and i['date'][:10] == sat]
            cols.append('<span class="g51-ltr">%s</span><br><span class="g51-ltr">%s</span>' % (cin[0], out[0] if out else '—'))
        d = datetime.date.fromisoformat(sat)
        rows.append('<tr><th scope="row">%s<br>%d.%d</th>%s</tr>' % (paras.get(sat, '').replace('פרשת ', ''), d.day, d.month,
                                                               ''.join('<td>%s</td>' % x for x in cols)))
    return ('<div class="g51-card g51-scroll"><table class="g51-times"><tr><th scope="col">שבת</th>%s</tr>%s</table></div>'
            '<p>בכל תא: למעלה הדלקת נרות, ומתחת צאת השבת. הזמנים נלקחו מ<a class="gold" href="%s">אתר Hebcal</a>, לפי מיקום כל עיר.</p>'
            % (''.join('<th scope="col">%s</th>' % n for _, n in CITIES), ''.join(rows), HEB))


STYLE = ('<style>.g51-cal{table-layout:fixed}.g51-cal caption{color:#14213d;font-size:1.25rem;padding:4px}'
         '.g51-cal td,.g51-cal th{padding:2px 1px;overflow-wrap:anywhere}.g51-cal td small{font-size:.66rem}'
         '.g51-cal td small i{font-style:normal}.g51-cal .g51-e{color:#0a3fb5;font-weight:700}.g51-plain .g51-e{display:none}'
         '.g51-day{display:block;width:100%;min-height:28px;border:0;border-radius:6px;background:transparent;color:#0b1330;font:inherit;font-weight:800;cursor:pointer;padding:0}'
         '.g51-day[aria-pressed=true]{background:#0a3fb5;color:#fff}.g51-day:focus-visible{outline:3px solid #ff7a00}'
         '.g51-ev{padding:0;list-style:none;margin:6px 0}.g51-ev li{padding:5px 4px;border-bottom:1px solid #c7d2e8}'
         '.g51-card h2{color:#0a3fb5;font-size:1.2rem;margin:10px 0 4px;text-align:center}'
         '.g51-times th,.g51-times td{font-size:.85rem}'
         '@media (min-width:600px){.g51-cal td small{font-size:.8rem}}'
         '@media print{@page{size:A4;margin:9mm}.chesed-line,.k-hero .sub,.kurs-band,.k-next,.fb-share,#hk-search,.g51-noprint{display:none!important}'
         '.g51-card{border:0!important;padding:0!important;margin:0!important}.g51-day{color:#000!important;background:transparent!important;min-height:0}'
         '.g51-cal td{height:5.2em}.g51-cal td,.g51-cal th{border-color:#666}.g51-ev li{padding:1px 0;font-size:9pt}}</style>')


def widget(M):
    tbl, events = month(M['key'], M['year'], M['mon'], M['name'])
    ev = ''.join('<li><b>%d.%d</b> (יום %s, %s): %s</li>' % (d.day, d.month, WD[wd(d)], heb, ', '.join(t)) for d, heb, t in events)
    nav = '<div class="g51-btns">%s<button type="button" class="g51-b g51-main" data-g51-print>הדפיסו את %s</button>%s</div>' % (
        '<a class="g51-b" href="%s">→ %s</a>' % M['prev'], M['name'], '<a class="g51-b" href="%s">%s ←</a>' % M['next'])
    return (STYLE + '<div class="g51" data-g51="luach">' + nav + tbl +
            '<p class="g51-out g51-noprint" data-g51-out aria-live="polite">%s</p>' % M['example'] +
            '<p class="g51-note g51-noprint"><label><input type="checkbox" data-g51-ev checked> להציג פרשות, חגים וזמני שבת בתוך הלוח</label><br>'
            'לחצו על מספר של יום כדי לראות את כל הפרטים. זמני השבת בלוח הם לירושלים.</p>'
            '<h2>אירועי %s %d</h2><ul class="g51-ev">%s</ul></div>' % (M['name'], M['year'], ev))


def make(M):
    path = BASE + M['slug'] + '/'
    nm = '%s %d' % (M['name'], M['year'])
    secs = [(h, b.replace('{TIMES}', shabbat_table(M['key']))) for h, b in M['secs']]
    page(path, 'gal51-luach-' + M['slug'], M['title'], M['desc'], 'לוח שנה ' + nm, M['sub'],
         [['חשבון', '/kelim/cheshbon/'], ['לוח שנה לועזי', BASE], [nm, None]], 'a', 'luach', widget(M), secs, M['faq'])


exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gal51_a_text.py'), encoding='utf-8').read())

for M in MONTHS:
    make(M)

# קישורים מדף הלוח הראשי (קטע קטן, בלי לשנות כותרת)
main = os.path.join(PAGES, BASE.strip('/'), 'index.html')
s = open(main, encoding='utf-8', newline='').read()
if 'g51-months' not in s:
    block = ('<p class="g51-months">לוח לכל חודש עם חגים, פרשות וזמני שבת: %s</p>\n'
             % ' · '.join(a(BASE + M['slug'] + '/', 'לוח שנה %s %d' % (M['name'], M['year'])) for M in MONTHS))
    mark = '<h2>לוח שנה ינואר 2027</h2>'
    assert mark in s
    s = s.replace(mark, block + mark, 1)
    open(main, 'w', encoding='utf-8', newline='').write(s)
    print('linked from luach-loazi')
