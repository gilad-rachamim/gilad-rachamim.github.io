# -*- coding: utf-8 -*-
"""דעת פניני הלכה לצד פסק הרב, בכלים שנבנו ביד (gen_basar, gen_tvila). הנתונים: tools/data/pn-<name>.json."""
import html, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEAD = {'same': 'פניני הלכה: תואם', 'differ': 'פניני הלכה: דעה אחרת', 'none': 'פניני הלכה: לא נדון במפורש'}
NOTE = 'לפי פסקי הרב שאול עזריאל לשואלים, ולצדם תמצית פניני הלכה בלשוננו. למעשה: כמנהגכם.'
CSS = ('<style>.pnp{border-inline-start:5px solid #c9a24b;background:#f7f8fc;border-radius:10px;padding:8px 12px;margin:10px 0;text-align:center}'
       '.pnp.pnp-differ{background:#fff6dc}.pnp strong{display:block}.pnp p{margin:4px 0}tr.pn-hide{display:none}</style>')
# pnBlock(c, p): p = [rel, sum, url]. ונוסף: כפתור "היכן הפוסקים נבדלים" שמסנן את הטבלה.
JS = r'''
  var PNH = __PNH__;
  function pnBlock(c, p) {
    if (!p) return;
    var d = doc.createElement('div'); d.className = 'pnp pnp-' + p[0];
    var h = doc.createElement('strong'); h.textContent = PNH[p[0]]; d.appendChild(h);
    if (p[1]) { var t = doc.createElement('p'); t.textContent = p[1]; d.appendChild(t); }
    if (p[2]) { var a = doc.createElement('a'); a.href = p[2]; a.target = '_blank'; a.rel = 'noopener'; a.className = 'gold'; a.textContent = 'לסעיף בפניני הלכה'; d.appendChild(a); }
    c.appendChild(d);
  }
  var only = doc.querySelector('[data-pk-only]');
  if (only) only.addEventListener('click', function () {
    var on = only.getAttribute('aria-pressed') !== 'true';
    only.setAttribute('aria-pressed', on ? 'true' : 'false');
    only.textContent = only.getAttribute(on ? 'data-off' : 'data-on');
    doc.querySelectorAll('tr[data-pn]').forEach(function (r) { r.classList.toggle('pn-hide', on && r.getAttribute('data-pn') !== 'differ'); });
  });
'''.replace('__PNH__', json.dumps(HEAD, ensure_ascii=False))


def load(name):
    """name of case -> [rel, sum, url]; fails if a case has no checked row."""
    s = json.load(open('%s/tools/data/pn-%s.json' % (ROOT, name), encoding='utf-8'))
    return {i['name']: [i['pn']['rel'], i['pn']['sum'], i['pn']['url']] for i in s['items']}


def cell(p):
    label = HEAD[p[0]].split(': ', 1)[1]
    if not p[2]:
        return label
    return '<a class="gold" href="%s" target="_blank" rel="noopener">%s</a>' % (p[2], label) + (
        '<br>' + html.escape(p[1]) if p[0] == 'differ' else '')


def button(pns):
    pns = list(pns)
    text = 'היכן הפוסקים נבדלים (%d מתוך %d)' % (sum(p[0] == 'differ' for p in pns), len(pns))
    return ('<p><button type="button" class="btn btn-line" data-pk-only aria-pressed="false" data-on="%s" data-off="כל המקרים">%s</button></p>'
            % (text, text))
