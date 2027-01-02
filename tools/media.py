# -*- coding: utf-8 -*-
"""כלל הכתובות של המדיה, במקום אחד (10.12.2026).

האתר חצה את תקרת 1GB של GitHub Pages, ולכן הסרטונים יושבים במאגרים ציבוריים נפרדים (hakelim-media, -b)
באותו נתיב יחסי כמו באתר. הכלל: הקובץ קיים במאגר הזה -> כתובת מקומית; לא קיים ורשום כמועבר -> כתובת מאגר המדיה.
הרשומות: data/media-moved.json (כל השאר) ושדה "m" ב-assets/demo/index.json (ערכות ההדגמה של הכלים).
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
MOVED = ROOT / "data" / "media-moved.json"
DEMO_INDEX = ROOT / "assets" / "demo" / "index.json"
SITE = "https://hakelim.com"
# True = קובץ שקיים כאן גובר (סרטון חדש עובד מיד, ועובר למאגר המדיה בסבב הבא).
PREFER_LOCAL = True

PREFIXES = ("assets/demo/", "assets/promo/", "assets/sipurim/", "assets/kesher-status/", "kodesh/sipurim/vid/", "kodesh/sipurim/shavua/", "assets/og/")
KIT = re.compile(r"^assets/demo/([^/]+?)(\.mp4|\.jpg|-post\.png|-status\.png)$")
# ה-lookbehind: לא לתפוס את "/assets/..." שבתוך כתובת מלאה אחרת (למשל כתובת שכבר מצביעה למאגר המדיה)
REF = re.compile(r"(?<![\w.\-/])(?:" + re.escape(SITE) + r")?/((?:" + "|".join(map(re.escape, PREFIXES))
                 + r")[^\"'\s?#<>()\\]+\.(?:mp4|mov|webm|mp3|jpg|png))")


def _read(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def load():
    d = _read(MOVED, {})
    return d.get("bases", {}), d.get("files", {}), _read(DEMO_INDEX, {})


BASES, FILES, INDEX = load()


def reload():
    global BASES, FILES, INDEX
    BASES, FILES, INDEX = load()


def moved_to(rel):
    """האות של מאגר המדיה שבו הקובץ (נתיב יחסי בלי / בהתחלה), או None."""
    if rel in FILES:
        return FILES[rel]
    m = KIT.match(rel)
    if m:
        e = INDEX.get(m.group(1)) or {}
        flag = {"-post.png": "post", "-status.png": "status"}.get(m.group(2))
        if e.get("m") and (not flag or e.get(flag)):
            return e["m"]
    return None


def url(path):
    """'/assets/...' -> אותה כתובת, או כתובת מלאה במאגר המדיה."""
    rel = path.lstrip("/")
    key = moved_to(rel)
    if key is None or (PREFER_LOCAL and (ROOT / rel).exists()):
        return path
    return f"{BASES[key]}/{rel}"


def exists(path):
    rel = path.lstrip("/")
    return (ROOT / rel).exists() or moved_to(rel) is not None


def rewrite(html):
    """מחליף בדף בנוי כל כתובת של מדיה שהועברה (יחסית או https://hakelim.com/...)."""
    def sub(m):
        new = url("/" + m.group(1))
        return new if new.startswith("http") else m.group(0)

    return REF.sub(sub, html)


JS = """// נוצר על ידי build.py מתוך data/media-moved.json. לא לערוך ידנית (הכלל: tools/media.py).
(function () {
  if (window.mediaUrl) return;
  var B = __BASES__, F = __FILES__;
  window.mediaUrl = function (p) { var r = p.replace(/^\\//, '').split('?')[0], k = F[r]; return k ? B[k] + '/' + p.replace(/^\\//, '') : p; };
  // לקראת העברת הפרסום (2.1.2027): מדיה מ-github.io נטענת קודם מאותה כתובת באתר עצמו, ואם אין – מ-github.io.
  // (אחרי ההעברה github.io מפנה לכאן, והפניה בין כתובות חוסמת fetch.)
  var GH = 'https://gilad-rachamim.github.io', realFetch = window.fetch;
  if (realFetch && location.origin !== GH) window.fetch = function (u, o) {
    if (typeof u !== 'string' || u.indexOf(GH + '/') !== 0) return realFetch.apply(window, arguments);
    var back = function () { return realFetch.call(window, u, o); };
    return realFetch.call(window, location.origin + u.slice(GH.length), o).then(function (r) {
      return r.ok && !/text\\/html/i.test(r.headers.get('content-type') || '') ? r : back();
    }, back);
  };
  // download לא עובד בין דומיינים: מורידים את הקובץ ונותנים אותו כקישור זמני מאותו מקור
  var hosts = Object.keys(B).map(function (k) { return B[k] + '/'; });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[download]');
    if (!a || a.hasAttribute('data-blob') || !hosts.some(function (h) { return a.href.indexOf(h) === 0 && a.href.indexOf(location.origin + '/') !== 0; })) return;
    e.preventDefault();
    if (a.getAttribute('aria-busy')) return;
    var name = a.getAttribute('download') || decodeURIComponent(a.href.split('?')[0].split('/').pop());
    var label = a.textContent;
    a.setAttribute('aria-busy', 'true'); a.textContent = 'מוריד…';
    fetch(a.href).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      var t = document.createElement('a');
      t.href = URL.createObjectURL(b); t.download = name; t.setAttribute('data-blob', '');
      document.body.appendChild(t); t.click(); t.remove();
      setTimeout(function () { URL.revokeObjectURL(t.href); }, 60000);
    }).catch(function () { window.open(a.href, '_blank', 'noopener'); }).then(function () { a.removeAttribute('aria-busy'); a.textContent = label; });
  });
})();
"""


def write_js():
    """assets/media-split.js: המפה לסקריפטים שמרכיבים כתובת בדפדפן, והורדה בין דומיינים."""
    # תמונות שיתוף (assets/og) מופיעות רק בתגיות meta, אף סקריפט לא מרכיב את כתובתן: לא נכנסות למפה (אלפי שורות)
    files = {k: v for k, v in sorted(FILES.items()) if not k.startswith("assets/og/") and not (PREFER_LOCAL and (ROOT / k).exists())}
    js = (JS.replace("__BASES__", json.dumps(BASES, sort_keys=True))
          .replace("__FILES__", json.dumps(files, ensure_ascii=False, separators=(",", ":"))))
    (ROOT / "assets" / "media-split.js").write_text(js, encoding="utf-8", newline="\n")
