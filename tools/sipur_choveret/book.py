import re, html, base64, io
from PIL import Image
from playwright.sync_api import sync_playwright
root='C:/tmp/sipur-wt'; o='C:/tmp/choveret/'
s=open(root+'/src/pages/kodesh/sipurim/shavua/index.html',encoding='utf-8').read()
sec=s[s.index('data-start="2026-12-27"'):]
arts=re.findall(r'<article class="sv-ep" data-n="(\d)"><h2>(.*?)</h2>.*?<details><summary>לקריאה</summary>(.*?)</details>',sec,re.S)[:6]
Q=['מתי לאחרונה מישהו הרגיע אותך? ואת מי את/ה יודע/ת להרגיע?',
   'אמא של התינוק חשבה אפילו על הריח בתיבה. איזה דבר קטן עושים בבית בשבילך?',
   'מרים הייתה ילדה ובכל זאת ניגשה ודיברה. מתי העזת לדבר?',
   'משה ראה שקשה לאחרים ועזר. למי אפשר לעזור מחר?',
   'איזה דבר קטן עשית היום בעדינות, כמו שצריך?',
   'את מי את/ה שמח/ה לפגוש אחרי הרבה זמן? מה תגידו לו?']
def b64(n):
    im=Image.open(o+f'line{n}.png').resize((1500,844),Image.LANCZOS); b=io.BytesIO(); im.save(b,'PNG',optimize=True); return base64.b64encode(b.getvalue()).decode()
col=Image.open(o+'2-s16.png').convert('RGB').resize((1400,788)); b=io.BytesIO(); col.save(b,'JPEG',quality=88); cover=base64.b64encode(b.getvalue()).decode()
pages=[f'''<section class="cover"><p class="pill">מתנה למשפחה · בחינם</p><h1>סיפור פרשה<br>לפני השינה</h1><h2>פרשת שמות · שישה לילות</h2><img src="data:image/jpeg;base64,{cover}"><p class="how">כל ערב: קוראים (או מאזינים) דקה אחת, שואלים שאלה, וצובעים.</p><p class="name">הציורים של: ______________</p><p class="by">מיזם הכלים של גילעד רחמים · hakelim.com</p></section>''']
for n,title,body in arts:
    n=int(n)
    ps=re.findall(r'<p>(.*?)</p>',body,re.S)
    ps=[p for p in ps if not p.startswith('פרשת שמות.') and not re.match(r'פרק \S+: ',p)]
    pages.append(f'<section class="night"><h3>{title.replace(": "," · ")}</h3><div class="txt">'+''.join(f'<p>{p}</p>' for p in ps)+f'</div><div class="q"><b>שאלה לפני השינה:</b> {Q[n-1]}</div><img src="data:image/png;base64,{b64(n)}"></section>')
pages.append('''<section class="end"><h1>לילה טוב!</h1><p>סיפרתם את כל השבוע? איזה יופי.</p><div class="box"><h2>🕯️ להקדיש את הסיפורים של השבוע הבא</h2><p>לעילוי נשמת, לרפואה או להצלחה. השם יופיע במייל של כל המשפחות, בסיפור ובעלון השבת. בכל סכום, ורק אם מתאים לכם.</p><p class="url">hakelim.com/matana/parasha/toda/</p></div><p>מכירים משפחה עם ילדים? שלחו להם:<br><b class="url">hakelim.com/matana/sipur/</b></p><p class="by">מיזם הכלים של גילעד רחמים · מיזם חסד, בלי כוונת רווח</p></section>''')
css='''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;color:#111}
section{width:210mm;height:296.8mm;padding:12mm 14mm;page-break-after:always;overflow:hidden;position:relative;display:flex;flex-direction:column}
img{width:100%;border-radius:4mm}
.cover{text-align:center;background:#fff7df}.cover h1{font-size:46pt;line-height:1.1;margin:4mm 0;color:#1b1464}.cover h2{font-size:20pt;margin:0 0 7mm;color:#b23a48}.pill{align-self:center;background:#ffc400;border-radius:20mm;padding:2mm 8mm;font-weight:bold;font-size:16pt;margin:0}
.how{font-size:17pt;margin:9mm 0}.name{font-size:16pt}.by{margin-top:auto;text-align:center;font-size:11pt;color:#555}
.night h3{font-size:21pt;margin:0 0 3mm;color:#1b1464;border-bottom:1mm solid #ffc400;padding-bottom:2mm}
.txt{font-size:14.2pt;line-height:1.5}.txt p{margin:0 0 1.6mm}
.q{background:#f3efff;border:.5mm solid #8b6fd6;border-radius:3mm;padding:2.5mm 4mm;font-size:13pt;margin:1mm 0 3mm}
.night img{margin-top:auto;border:.6mm solid #111;max-height:104mm;object-fit:contain;min-height:0;flex:0 1 auto}
.end{text-align:center;justify-content:center;font-size:16pt}.end h1{font-size:44pt;color:#1b1464;margin:0 0 4mm}.box{border:1mm solid #c9a227;border-radius:5mm;background:#fffaf0;padding:6mm;margin:8mm 0}.url{direction:ltr;font-weight:bold;unicode-bidi:isolate}'''
doc=f'<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><style>{css}</style><body>{"".join(pages)}</body></html>'
open(o+'book.html','w',encoding='utf-8').write(doc)
with sync_playwright() as pw:
    br=pw.chromium.launch(channel='chrome'); pg=br.new_page(viewport={'width':794,'height':1123}); pg.goto('file:///'+o+'book.html')
    over=pg.evaluate("[...document.querySelectorAll('section')].map(e=>{const t=e.querySelector('img');return [e.scrollHeight-e.clientHeight, t?t.clientHeight:0]})")
    print(len(arts),over)
    pg.pdf(path=o+'sipur-shemot.pdf',print_background=True,prefer_css_page_size=True)
    pg.pdf; br.close()
