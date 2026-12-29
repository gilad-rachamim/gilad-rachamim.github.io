# -*- coding: utf-8 -*-
"""One exact link to the Rabbi's answer a ruling rests on (26.12.2026).

best(how, ids, urls, site) looks at every answer block behind the ids (follow-ups on the same page included) and
returns the single URL whose answer matches the ruling text best, with #aN when it is a follow-up on the page.
"""
import html
import os
import re

_cache = {}
_STOP = set('את של על או אם כן לא גם זה הוא היא יש אין כל כי רק עם אבל אלא שלום יום טוב מותר אסור צריך אפשר'.split())


def _words(s):
    s = re.sub(r'[\u0591-\u05C7"\'׳״]', '', html.unescape(re.sub(r'<[^>]+>', ' ', s)))
    out = set()
    for w in re.findall(r'[א-ת]{2,}', s):
        if len(w) > 3 and w[0] in 'והבלמשכ':
            w = w[1:]
        if w not in _STOP:
            out.add(w[:5])
    return out


def _blocks(site, page):
    """[(anchor, words)] of the answers on a shela page."""
    if page not in _cache:
        path = '%s/%s' % (site, page)
        text = open(path, encoding='utf-8').read() if os.path.exists(path) else ''
        _cache[page] = [(a, _words(re.sub(r'<span data-nosnippet>.*?</span>', ' ', body, flags=re.S)))
                        for a, body in re.findall(r'<div class="a" id="(a\d+)">(.*?)</div>', text, re.S)]
    return _cache[page]


def best(how, ids, urls, site='C:/tmp/ravazriel-site'):
    want = _words(how)
    first = None
    top, top_url = 0.0, None
    for n in ids:
        url = urls(n) if callable(urls) else urls.get(n)
        if not url:
            continue
        first = first or url
        m = re.search(r'/(shela-\d+\.html)$', url)
        blocks = _blocks(site, m.group(1)) if m else []
        for k, (anchor, got) in enumerate(blocks or [('', None)]):
            if got is None:
                continue
            score = len(want & got) / (len(want) or 1)
            # the page's own first answer keeps the link unless another one is clearly closer to the ruling
            need = top + (0.12 if k else 0.0)
            if score > need:
                top, top_url = score, url + ('#' + anchor if k else '')
    return top_url or first
