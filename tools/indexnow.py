"""IndexNow: מודיע ל-Bing, Yandex ושאר המנועים אילו דפים השתנו.

שימוש: python tools/indexnow.py <קומיט-קודם> [--dry]
שולח רק כתובות שנמצאות במפת האתר ושקובץ ה-index.html שלהן השתנה מאז הקומיט.
"""
import json
import re
import subprocess
import sys
import urllib.request
from urllib.parse import quote, unquote, urlsplit

HOST = "hakelim.com"
KEY = "f3a91c7d2b5e4086a17c9d34be52f60a"  # ציבורי בכוונה: הקובץ <KEY>.txt בשורש מוכיח בעלות


def changed_urls(before):
    diff = subprocess.run(["git", "-c", "core.quotepath=off", "diff", "--name-only", before, "HEAD"],
                          capture_output=True, text=True, encoding="utf-8", check=True).stdout.splitlines()
    paths = {"/" + f[:-len("index.html")] for f in diff if f == "index.html" or f.endswith("/index.html")}
    # אחרי שלב ב' (הקבצים הבנויים כבר לא ב-git) הדף שהשתנה מזוהה לפי קובץ המקור שלו: src/pages/<נתיב>/index.html
    paths |= {"/" + f[len("src/pages/"):-len("index.html")] for f in diff if f.startswith("src/pages/") and f.endswith("/index.html")}
    try:
        with open("sitemap.xml", encoding="utf-8") as fh:
            xml = fh.read()
    except FileNotFoundError:  # מאגר בלי קבצים בנויים: מפת האתר החיה (ה-workflow ממתין עד שהגרסה עלתה)
        xml = urllib.request.urlopen(f"https://{HOST}/sitemap.xml", timeout=60).read().decode("utf-8")
    locs = re.findall(r"<loc>([^<]+)</loc>", xml)
    return [quote(u, safe=":/%") for u in locs if unquote(urlsplit(u).path) in paths]


def main():
    urls = changed_urls(sys.argv[1])
    print("indexnow:", len(urls), "urls")
    if not urls or "--dry" in sys.argv:
        print("\n".join(urls[:20]))
        return
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls[:10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body,
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    with urllib.request.urlopen(req, timeout=60) as res:  # 200 / 202; כל קוד שגיאה מפיל את ההרצה
        print("indexnow status:", res.status)


if __name__ == "__main__":
    main()
