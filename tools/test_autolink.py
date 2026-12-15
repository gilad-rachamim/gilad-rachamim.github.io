"""python -I tools/test_autolink.py"""
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import autolink

LINKS = [{"u": "/kesef/achuzim/", "p": ["מחשבון אחוזים"]}, {"u": "/limudim/timer/", "p": ["טיימר", "טיימר אונליין"]},
         {"u": "/a/", "p": ["תהילים"]}, {"u": "/b/", "p": ["גימטריה"]}, {"u": "/c/", "p": ["סודוקו"]}, {"u": "/d/", "p": ["תשחץ"]}]


def run(content, url="/x/", meta=None, soft=frozenset(), extra=None):
    d = Path(tempfile.mkdtemp())
    (d / "src" / "discover").mkdir(parents=True)
    (d / "src" / "discover" / "links.json").write_text(json.dumps(LINKS, ensure_ascii=False), encoding="utf-8")
    if extra:
        (d / "src" / "discover" / "al_extra.json").write_text(json.dumps(extra), encoding="utf-8")
    autolink._S.clear()
    return autolink.apply(url, meta or {"site": "kelim"}, content, d, soft)


def sec(x):
    return f'<section class="k-sec"><p>{x}</p></section>'


# אות שימוש נשארת בחוץ
assert 'ב<a class="al" data-al="1" href="/kesef/achuzim/">מחשבון אחוזים</a>' in run(sec("אפשר לחשב במחשבון אחוזים."))
# הביטוי הארוך קודם, ורק ההופעה הראשונה
out = run(sec("טיימר אונליין ועוד טיימר"))
assert out.count("<a ") == 1 and ">טיימר אונליין</a>" in out
# לא בתוך קישור, כותרת, כלי או נוסח; ולא בלי קטע הסבר
for bad in (sec('<a href="/z/">מחשבון אחוזים</a>'), '<section class="k-sec"><h2>תהילים</h2></section>',
            '<div class="tool">' + sec("תהילים") + "</div>", '<section class="k-sec"><div class="bk-paper"><p>תהילים</p></div></section>',
            "<div><p>תהילים</p></div>", sec("שתהילימון"), '<section class="k-sec"><p id="r">תהילים</p></section>'):
    assert run(bad) == bad, bad
# עד ארבעה, לא לעצמו, ולא אם כבר מקושר
assert run(sec("מחשבון אחוזים, טיימר, תהילים, גימטריה, סודוקו, תשחץ")).count("<a ") == 4
assert run(sec("תהילים"), url="/a/") == sec("תהילים")
assert run(sec('תהילים <a href="/a/">כאן</a>')).count("<a ") == 1
# רגיש מול קליל, שפה אחרת, מטא מכבה
assert run(sec("תהילים"), soft={"/a/"}) == sec("תהילים")
assert run(sec("תהילים"), meta={"site": "kelim", "lang": "en"}) == sec("תהילים")
assert run(sec("תהילים"), meta={"site": "kelim", "no_autolink": True}) == sec("תהילים")
# שורת ההמשך, ודטרמיניזם
out = run(sec("שלום"), extra={"/x/": ["/a/", "/b/"]})
assert "al-more" in out and out.count('data-al="2"') == 2 and out == run(sec("שלום"), extra={"/x/": ["/a/", "/b/"]})
print("autolink: all tests passed")
