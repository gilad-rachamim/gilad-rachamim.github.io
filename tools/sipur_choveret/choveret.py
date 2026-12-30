"""חוברת צביעה לסיפור הפרשה השבועי.

שימוש:  python tools/sipur_choveret/choveret.py <week>     (vaera, bo, beshalach, yitro)

קלט (בתיקיית claude-plans/sipur-shavui-<week>):
  perakim.json   6 פרקים: day, title, text[]
  art_<week>.js  אופציונלי: ציורים מיוחדים לפרשה (נטען אחרי ה-stage)
  choveret.json  {"questions": [6], "shots": [6], "cover": אופציונלי}
                 shot = אובייקט כמו ב-shots של tools/sipur_video/serial/episodes
                 cover = מספר פרק 1-6 (ברירת מחדל 2) או אובייקט shot
פלט: assets/sipur/<week>-5787.pdf, assets/sipur/<week>-preview.webp
"""
import base64, html, io, json, os, re, sys, tempfile
from pathlib import Path

import pymupdf
from PIL import Image, ImageChops, ImageFilter, ImageOps
from playwright.sync_api import sync_playwright

WEEKS = {'vaera': 'וארא', 'bo': 'בא', 'beshalach': 'בשלח', 'yitro': 'יתרו'}
REPO = Path(__file__).resolve().parents[2]
PLANS = Path(os.path.expanduser('~')) / 'OneDrive - Michlelet Orot Israel' / 'Documents' / 'claude-plans'
STAGE = Path('C:/tmp/sipur-series-wt/tools/sipur_video/stage.html')
MIN_PICTURE_MM = 70  # פחות מזה: הטקסט ארוך מדי והציור מתכווץ
HOLY = re.compile(r'(?<![א-ת])[ובלמכשה]{0,2}(\u05d9\u05d4\u05d5\u05d4|אלהים|אלוהים|אדני)(?![א-ת])')

CSS = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;color:#111}
section{width:210mm;height:296.8mm;padding:12mm 14mm;page-break-after:always;overflow:hidden;position:relative;display:flex;flex-direction:column}
img{width:100%;border-radius:4mm}
.cover{text-align:center;background:#fff7df}.cover h1{font-size:46pt;line-height:1.1;margin:4mm 0;color:#1b1464}.cover h2{font-size:20pt;margin:0 0 7mm;color:#b23a48}.pill{align-self:center;background:#ffc400;border-radius:20mm;padding:2mm 8mm;font-weight:bold;font-size:16pt;margin:0}
.how{font-size:17pt;margin:9mm 0}.name{font-size:16pt}.by{margin-top:auto;text-align:center;font-size:11pt;color:#555}
.night h3{font-size:21pt;margin:0 0 3mm;color:#1b1464;border-bottom:1mm solid #ffc400;padding-bottom:2mm}
.txt{font-size:14.2pt;line-height:1.5}.txt p{margin:0 0 1.6mm}
.q{background:#f3efff;border:.5mm solid #8b6fd6;border-radius:3mm;padding:2.5mm 4mm;font-size:13pt;margin:1mm 0 3mm}
.night img{margin-top:auto;border:.6mm solid #111;max-height:104mm;object-fit:contain;min-height:0;flex:0 1 auto}
.end{text-align:center;justify-content:center;font-size:16pt}.end h1{font-size:44pt;color:#1b1464;margin:0 0 4mm}.box{border:1mm solid #c9a227;border-radius:5mm;background:#fffaf0;padding:6mm;margin:8mm 0}.url{direction:ltr;font-weight:bold;unicode-bidi:isolate}'''

END = '''<section class="end"><h1>לילה טוב!</h1><p>סיפרתם את כל השבוע? איזה יופי.</p><div class="box"><h2>🕯️ להקדיש את הסיפורים של השבוע הבא</h2><p>לעילוי נשמת, לרפואה או להצלחה. השם יופיע במייל של כל המשפחות, בסיפור ובעלון השבת. בכל סכום, ורק אם מתאים לכם.</p><p class="url">hakelim.com/matana/parasha/toda/</p></div><p>מכירים משפחה עם ילדים? שלחו להם:<br><b class="url">hakelim.com/matana/sipur/</b></p><p class="by">מיזם הכלים של גילעד רחמים · מיזם חסד, בלי כוונת רווח</p></section>'''


def esc(s):
    return html.escape(s, quote=False)


def load(week):
    folder = PLANS / f'sipur-shavui-{week}'
    chapters = json.loads((folder / 'perakim.json').read_text(encoding='utf-8-sig'))
    cfg = json.loads((folder / 'choveret.json').read_text(encoding='utf-8-sig'))
    for name, seq in (('perakim.json', chapters), ('questions', cfg['questions']), ('shots', cfg['shots'])):
        if len(seq) != 6:
            sys.exit(f'{name}: צריך 6, יש {len(seq)}')
    for c in chapters:
        if c['text'] and re.match(r'(פרשת [^.]+\. סיפור בהמשכים|פרק [^.:]+: )', c['text'][0]):
            c['text'] = c['text'][1:]
    words = json.dumps([chapters, cfg['questions']], ensure_ascii=False)
    found = HOLY.search(re.sub('[\u0591-\u05c7]', '', words))
    if found:
        sys.exit(f'שם קודש כתוב במלואו: {found.group(0)}')
    return chapters, cfg


def stills(page, shots, art=None):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(STAGE.as_uri())
    if art and art.exists():  # ציורים מיוחדים לפרשה; הקובץ מוסיף ל-ART.EXTRA ול-ART.CAST
        page.add_script_tag(content=art.read_text(encoding='utf-8-sig'))
        page.wait_for_timeout(100)
    images = []
    for shot in shots:
        shot = dict(shot, a=[a for a in shot.get('a', []) if a['k'] != 'q'])
        png = base64.b64decode(page.evaluate('s => still(s, 1920, 1080)', shot))
        images.append(Image.open(io.BytesIO(png)).convert('RGB'))
    if errors:
        sys.exit(f'שגיאה ב-stage.html: {errors[:3]}')
    return images


def coloring(im):
    """קווי מתאר שחורים על לבן מתוך התמונה הצבעונית."""
    im = im.filter(ImageFilter.MedianFilter(3))
    d = ImageChops.lighter(ImageChops.difference(im, ImageChops.offset(im, 2, 0)),
                           ImageChops.difference(im, ImageChops.offset(im, 0, 2)))
    r, g, b = d.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b)
    bw = m.point(lambda v: 0 if v > 14 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MedianFilter(3))
    return ImageOps.expand(bw.crop((6, 6, 1914, 1074)), 6, 0).convert('L')


def data_uri(im, fmt, **kw):
    buf = io.BytesIO()
    im.save(buf, fmt, **kw)
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(buf.getvalue()).decode()


def document(week, chapters, questions, lines, cover):
    pages = [f'''<section class="cover"><p class="pill">מתנה למשפחה · בחינם</p><h1>סיפור פרשה<br>לפני השינה</h1><h2>פרשת {WEEKS[week]} · שישה לילות</h2><img src="{data_uri(cover.resize((1400, 788)), 'JPEG', quality=88)}"><p class="how">כל ערב: קוראים (או מאזינים) דקה אחת, שואלים שאלה, וצובעים.</p><p class="name">הציורים של: ______________</p><p class="by">מיזם הכלים של גילעד רחמים · hakelim.com</p></section>''']
    for c, q, line in zip(chapters, questions, lines):
        text = ''.join(f'<p>{esc(p)}</p>' for p in c['text'])
        picture = data_uri(line.resize((1500, 844), Image.LANCZOS), 'PNG', optimize=True)
        pages.append(f'<section class="night"><h3>יום {esc(c["day"])} · {esc(c["title"])}</h3><div class="txt">{text}</div><div class="q"><b>שאלה לפני השינה:</b> {esc(q)}</div><img src="{picture}"></section>')
    pages.append(END)
    return f'<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>{CSS}</style><body>{"".join(pages)}</body></html>'


def check_layout(page):
    report = page.evaluate('''() => [...document.querySelectorAll('section')].map(s => {
        const box = s.getBoundingClientRect(), img = s.querySelector('img');
        const out = [...s.children].some(e => { const r = e.getBoundingClientRect();
            return r.top < box.top - 1 || r.bottom > box.bottom + 1; });
        return {over: out || s.scrollHeight - s.clientHeight > 1,
                mm: img && s.className === 'night' ? img.getBoundingClientRect().height * 25.4 / 96 : null};
    })''')
    bad = []
    for i, r in enumerate(report, 1):
        if r['over']:
            bad.append(f'עמוד {i}: גלישה')
        if r['mm'] is not None:
            print(f'עמוד {i}: גובה הציור {r["mm"]:.0f} מ"מ')
            if r['mm'] < MIN_PICTURE_MM:
                bad.append(f'עמוד {i}: הטקסט ארוך מדי, הציור בגובה {r["mm"]:.0f} מ"מ (מינימום {MIN_PICTURE_MM})')
    if bad:
        sys.exit('\n'.join(bad))


def preview(pdf, target):
    """עטיפה מימין ולילה 2 משמאל, במידות של shemot-preview.webp."""
    sheet = Image.new('RGB', (1056, 749), '#1b1464')
    with pymupdf.open(pdf) as doc:
        if doc.page_count != 8:
            sys.exit(f'PDF עם {doc.page_count} עמודים במקום 8')
        for index, pos in ((2, (8, 20)), (0, (535, 4))):
            pix = doc[index].get_pixmap(dpi=150)
            im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
            sheet.paste(im.resize((513, 725), Image.LANCZOS), pos)
    sheet.save(target, 'WEBP', quality=86)


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in WEEKS:
        sys.exit(f'שימוש: choveret.py <{"|".join(WEEKS)}>')
    week = sys.argv[1]
    chapters, cfg = load(week)
    out = REPO / 'assets' / 'sipur'
    out.mkdir(parents=True, exist_ok=True)
    cover = cfg.get('cover', 2)
    cover_shot = cfg['shots'][cover - 1] if isinstance(cover, int) else cover
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        browser = pw.chromium.launch(channel='chrome')
        images = stills(browser.new_page(), cfg['shots'] + [cover_shot],
                        PLANS / f'sipur-shavui-{week}' / f'art_{week}.js')
        source = Path(tmp) / 'book.html'
        lines = [coloring(im) for im in images[:6]]
        source.write_text(document(week, chapters, cfg['questions'], lines, images[6]), encoding='utf-8')
        page = browser.new_page(viewport={'width': 794, 'height': 1123})
        page.goto(source.as_uri())
        page.emulate_media(media='print')
        check_layout(page)
        # כותבים לזמני, ומעתיקים רק אחרי שהכול עבר
        draft, shot = Path(tmp) / 'book.pdf', Path(tmp) / 'preview.webp'
        page.pdf(path=str(draft), print_background=True, prefer_css_page_size=True)
        browser.close()
        preview(draft, shot)
        for src, name in ((draft, f'{week}-5787.pdf'), (shot, f'{week}-preview.webp')):
            (out / name).write_bytes(src.read_bytes())
            print(out / name, (out / name).stat().st_size)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
    main()
