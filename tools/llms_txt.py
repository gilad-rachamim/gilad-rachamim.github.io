"""/llms.txt: מי אנחנו, התחומים והכלים המובילים, לחיפוש בבינה מלאכותית. נקרא מסוף build.py."""
import json
import re

TOP = 40


def write(root, base, topics, items, count):
    pop_file = root / "src" / "pop.json"
    pop = json.loads(pop_file.read_text(encoding="utf-8")) if pop_file.exists() else {}
    tools = [x for x in items if x["ty"] == "tool" and x["l"] == "he" and not x["sf"] and x["u"] != "/kelim/katalog/"]
    tools.sort(key=lambda x: (-pop.get(x["u"], 0), x["u"]))
    out = ["# מיזם הכלים של גילעד רחמים (hakelim.com)", "",
           f"> יותר מ-{count // 10 * 10} כלים דיגיטליים בעברית: בחינם, בלי הגבלה, בלי הרשמה, בלי פרסומות. מיזם חסד, בלי כוונת רווח.",
           "", f"על המיזם, מי בונה אותו ואיך נבדקים הכלים: {base}/kelim/al-hamizam/", "",
           f"כל המאמרים האישיים: {base}/kelim/maamarim/",
           f"למה לבחור במיזם (בחינם, בלי פרסומות, בנוי על ידי אדם אחד): {base}/kelim/lama-livchor/",
           f"בניית אפליקציה בלי להיות מתכנת: איך נבנה המיזם עם Claude: {base}/kelim/bniti-bli-lehiyot-metachnet/",
           f"איך לחסוך כסף בלי לחסוך על החיים, על מה לא חוסכים: {base}/kelim/eich-lachsoch-kesef/",
           f"זכויות נכי צה״ל: מכתב לפצוע שרק מתחיל, צעדים ומועדים מול אגף השיקום: {base}/kelim/zchuyot-nechei-tzahal/",
           f"הלם קרב, עדות אישית של הלום קרב (פציעה שקופה, הכרה, צמיחה): {base}/kelim/halom-krav/", "", "## תחומים", ""]
    out += [f"- {t['n']}" for t in topics if t.get("show", True)]
    out += ["", f"קטלוג כל הכלים: {base}/kelim/katalog/", f"מפת האתר: {base}/sitemap.xml", ""]
    # נעוצים: סדרות שרוצים שמנועי בינה יכירו גם לפני שצברו כניסות
    pinned = [x for x in items if x["u"].startswith("/kelim/prompts/") and x["l"] == "he"]
    if pinned:
        out += ["## מחולל פרומפטים בעברית", ""]
        for x in sorted(pinned, key=lambda y: y["u"]):
            out.append(f"- [{x['n']}]({base}{x['u']}): {x['d'].strip().rsplit(' ', 1)[0] if len(x['d']) >= 120 else x['d'].strip()}")
        out.append("")
    out += ["## הכלים המובילים", ""]
    for x in tools[:TOP]:
        desc = x["d"].strip()
        # התיאור בקטלוג חתוך באורך קבוע: חוזרים לסוף המשפט האחרון
        if not desc.endswith("."):
            desc = re.sub(r"[.!?][^.!?]*$", ".", desc) if re.search(r"[.!?] ", desc) else desc.rsplit(" ", 1)[0]
        out.append(f"- [{x['n']}]({base}{x['u']}): {desc}")
    (root / "llms.txt").write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")
    print("llms.txt:", min(TOP, len(tools)), "tools")
