"""מוכיח שהשער עצמו עובד: עובר על כלי תקין ונכשל על כלים שבורים. python tools/toolcheck/selftest.py"""
import pathlib, sys, tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import gate

PAGE = """<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<body><input id="n"><button id="go">חשב</button><p id="out"></p><p id="msg"></p>%s<script>
var $=function(i){return document.getElementById(i)};
$('go').onclick=function(){ $('msg').textContent='טוען…';
 %s
};</script>"""

# הכלי התקין: טוען קובץ כבד, ואם הוא חסום, תקוע או מוחלף בדף חסימה מציג שגיאה
GOOD = """var c=new AbortController(); setTimeout(function(){c.abort()},1500);
 fetch('/data/model.wasm',{signal:c.signal}).then(function(r){if(!r.ok)throw 1; return r.text()}).then(function(t){
  if(t!=='2')throw 1; $('out').textContent=$('n').value*t; $('msg').textContent=''}).catch(function(){$('msg').textContent='לא הצלחנו לטעון את הקובץ'});"""
# התקלה מהפורום: הכשל נבלע והדף נשאר על "טוען…" לנצח
STUCK = """fetch('/data/model.wasm').then(function(r){return r.text()}).then(function(t){
  if(t==='2'){$('out').textContent=$('n').value*t; $('msg').textContent=''}}).catch(function(){});"""

SPEC = {"steps": [{"fill": "#n", "value": "21"}, {"click": "#go"}],
        "expect": {"selector": "#out", "contains": "42"}, "timeout": 5,
        "heavy": [{"block": "*/data/model.wasm", "within": 4,
                   "error": {"selector": "#msg", "matches": "לא הצלחנו"}}]}

CASES = [  # שם, סקריפט, תוספת לדף, שינוי במפרט, מה חייב להופיע בכשל (None = חייב לעבור)
    ("good", GOOD, "", {}, None),
    ("stuck", STUCK, "", {}, "אין הודעת שגיאה"),
    ("wrong", GOOD.replace("$('n').value*t", "0"), "", {}, "הפלט הצפוי לא התקבל"),
    ("console", "null.x(); " + GOOD, "", {}, "שגיאת JavaScript"),
    ("missing", GOOD, "<img src=/nothing.png>", {}, "קובץ חסר (404)"),
    ("wide", GOOD, "<div style=width:900px>רחב</div>", {}, "גלילה לצדדים"),
    ("undeclared", GOOD, "", {"heavy": []}, "בלי בדיקת חסימה"),
    ("empty-spec", GOOD, "", {"expect": {"selector": "#go", "contains": "חשב"}}, "המפרט ריק"),
    ("weak-spec", GOOD, "", {"expect": {"selector": "#out"}}, "המפרט חלש"),
]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    with tempfile.TemporaryDirectory() as d:
        root = pathlib.Path(d)
        (root / "data").mkdir()
        (root / "data" / "model.wasm").write_text("2", encoding="utf-8")
        specs = {}
        for name, js, extra, change, _ in CASES:
            (root / name).mkdir()
            (root / name / "index.html").write_text(PAGE % (extra, js), encoding="utf-8")
            specs[f"/{name}/"] = [{**SPEC, **change, "page": f"/{name}/"}]
        (root / "nospec").mkdir()
        (root / "nospec" / "index.html").write_text(PAGE % ("", GOOD), encoding="utf-8")
        results = gate.run([f"/{c[0]}/" for c in CASES] + ["/nospec/"], specs, root)
    bad = []
    every = [f"/{n}/" for n in range(23)]
    if sorted(u for i in range(1, 6) for u in gate.shard(every, f"{i}/5")) != sorted(every):
        bad.append("shard: איחוד המנות שונה מהרשימה המלאה")
    for name, _, _, _, want in CASES + [("nospec", 0, 0, 0, "אין מפרט")]:
        fails = results[f"/{name}/"]
        if (want is None and fails) or (want and not any(want in f for f in fails)):
            bad.append(f"{name}: ציפינו ל-{want or 'מעבר'}, קיבלנו {fails}")
    print("\n".join(bad) or f"\nבדיקה עצמית של השער: כל {len(CASES) + 1} המקרים התנהגו כצפוי")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
