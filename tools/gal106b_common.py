# -*- coding: utf-8 -*-
"""ווידג'טים משותפים לדפי גל 106b: ציר זמן מסונן, חידון."""
import json

BTN = '<button type="button" class="g73-b%s" %s>%s</button>'


def x(url, label):
    return '<a class="gold" href="%s" rel="noopener" target="_blank">%s</a>' % (url, label)


def timeline(cats, events, title='ציר זמן'):
    """cats: [(מפתח, שם)], events: [(מפתח, תאריך, מה קרה)]"""
    b = BTN % ('', 'data-f="all" aria-pressed="true"', 'הכל')
    b += ''.join(BTN % ('', 'data-f="%s" aria-pressed="false"' % k, n) for k, n in cats)
    li = ''.join('<li data-c="%s"><b>%s</b> %s</li>' % e for e in events)
    return ('<div data-g106t><p class="g106-h">%s: בחרו נושא כדי לסנן</p><div class="g73-btns">%s</div>'
            '<ol class="g106-tl">%s</ol><p class="g73-status" data-count aria-live="polite"></p></div>') % (title, b, li)


def quiz(qs):
    """qs: [(שאלה, תשובה נכונה, [מסיחים], הסבר)]"""
    data = json.dumps(qs, ensure_ascii=False).replace('<', '\\u003c')
    return ('<div data-g106q><p class="g106-h">חידון קצר: כמה זכרתם?</p><p class="g106-q" data-q></p>'
            '<div class="g73-btns" data-opts></div><p class="g106-fb" data-msg aria-live="polite"></p>'
            '<p class="g73-status" data-score aria-live="polite"></p><div class="g73-btns">'
            + BTN % (' g73-main', 'data-next', 'השאלה הבאה') + BTN % ('', 'data-reset', 'התחלה מחדש')
            + '</div><noscript><p>החידון פועל בדפדפן עם JavaScript. ציר הזמן וההסברים שבדף זמינים גם בלעדיו.</p></noscript>'
            '<script type="application/json">%s</script></div>') % data
