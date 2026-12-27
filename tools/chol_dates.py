"""Publication dates never fall on Shabbat or Yom Tov (Gilad, 26.12.2026): in the built files every
"last updated" date that falls on Friday, Saturday or Yom Tov is moved back to the weekday before it.
Only publication metadata is touched (sitemap lastmod, JSON-LD dates, feed pubDate, the visible
"updated on" line); dates that are part of a page's content are left alone."""
import datetime as dt
import email.utils
import re

YOMTOV = {dt.date.fromisoformat(d) for d in (
    '2026-09-12', '2026-09-13', '2026-09-21', '2026-09-26', '2026-10-03', '2026-10-04',
    '2027-04-22', '2027-04-28', '2027-06-11', '2027-10-02', '2027-10-03', '2027-10-11', '2027-10-16', '2027-10-23')}


def chol(d):
    while d.weekday() in (4, 5) or d in YOMTOV:
        d -= dt.timedelta(days=1)
    return d


def _iso(m):
    try:
        return m[1] + chol(dt.date.fromisoformat(m[2])).isoformat()
    except ValueError:
        return m[0]


def _dmy(m):
    try:
        d = chol(dt.date(int(m[4]), int(m[3]), int(m[2])))
    except ValueError:
        return m[0]
    return '%s%d.%d.%d' % (m[1], d.day, d.month, d.year)


def _rfc(m):
    try:
        t = email.utils.parsedate_to_datetime(m[2])
    except (TypeError, ValueError):
        return m[0]
    d = chol(t.date())
    return m[1] + email.utils.format_datetime(t.replace(year=d.year, month=d.month, day=d.day, hour=12, minute=0, second=0))


ISO = re.compile(r'((?:<lastmod>|<video:publication_date>|<news:publication_date>|<updated>|<published>|'
                 r'"(?:dateModified|datePublished|uploadDate|dateCreated)"\s*:\s*"|'
                 r'property="article:(?:published|modified)_time" content="))(\d{4}-\d{2}-\d{2})')
DMY = re.compile(r'((?:עדכון אחרון|עודכן לאחרונה|עודכן ב)\s*[:\-–]?\s*(?:ב-?)?)(\d{1,2})\.(\d{1,2})\.(20\d\d)')
RFC = re.compile(r'(<(?:pubDate|lastBuildDate)>)([^<]+)')
# גוגל דורשת שעה ואזור זמן ב-uploadDate של VideoObject (Search Console)
NOTIME = re.compile(r'("uploadDate"\s*:\s*"\d{4}-\d{2}-\d{2})(?=")')


def fix(text):
    text = NOTIME.sub(r'\1T12:00:00+02:00', ISO.sub(_iso, text))
    return RFC.sub(_rfc, DMY.sub(_dmy, text))


def write(root):
    skip = {'src', 'node_modules', '.git', 'tools', 'tests', 'docs'}
    n = 0
    for p in root.rglob('*'):
        if p.suffix not in ('.html', '.xml') or p.relative_to(root).parts[0] in skip or not p.is_file():
            continue
        b = p.read_bytes()
        try:
            t = b.decode('utf-8')
        except UnicodeDecodeError:
            continue
        new = fix(t)
        if new != t:
            p.write_bytes(new.encode('utf-8'))
            n += 1
    return n
