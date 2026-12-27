#!/usr/bin/env python3
"""הגרסה הרוסית של דפי הסיפורים: data/sipurim + data/sipurim/ru.json -> src/pages/kodesh/sipurim/ru.

שימוש: python -I -X utf8 tools/sipur_pages_ru.py   ואחר כך בנייה (kelim-build).
לא לערוך ביד את הדפים שנוצרים. דף המרכז (ru/index.html) כתוב ביד ולא נוצר כאן.
סיפור שנוסף בעברית ואין לו עדיין תרגום ב-ru.json מדולג.
"""
import json
import math
import sys
from urllib.parse import quote as quote_url
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import sipur_pages as he  # noqa: E402

he.SRC = ROOT / "src" / "pages" / "kodesh" / "sipurim" / "ru"
URL = "/kodesh/sipurim/ru/"
BASE = he.BASE
SUFFIX = " | Кли Кодеш"
esc, links, ld, faq_ld, write = he.esc, he.links, he.ld, he.faq_ld, he.write
RU = json.loads((he.DATA / "ru.json").read_text(encoding="utf-8"))

NIGHT = {1: "Исход субботы", 2: "Воскресенье", 3: "Понедельник", 4: "Вторник", 5: "Среда", 6: "Четверг",
         7: "К субботнему столу"}
MIDOT = {
    "אמונה וביטחון": ("Вера и доверие", "Ребенок часто слышит «не волнуйся». Сказка дает ему то, за что можно держаться: героя, который боялся и успокоился. В минуту тревоги о нем можно напомнить."),
    "הכרת הטוב": ("Благодарность", "Благодарность начинается с маленького и конкретного. Вместо «скажи спасибо» спросите, чему ребенок сегодня обрадовался, и расскажите об одной своей радости."),
    "כיבוד הורים": ("Почтение к родителям", "Дети учатся уважению по тому, что видят. Когда они слышат, как тепло вы говорите с бабушкой и дедушкой, сказка обретает настоящие лица."),
    "אחווה וויתור": ("Братство и уступчивость", "Не просите сравнить сказку с сегодняшней ссорой. Дайте ей улечься, а завтра, когда возникнет спор, можно с улыбкой вспомнить братьев из сказки."),
    "אמת": ("Правда", "Ребенок говорит правду, когда не боится вашей реакции. После сказки можно вспомнить случай, когда вы сами ошиблись и признались в этом."),
    "חסד": ("Доброта (хесед)", "Выберите вместе одно маленькое доброе дело на завтра: поделиться игрушкой, помочь накрыть на стол, отнести соседке рисунок. Сделанное добро запоминается лучше услышанного."),
    "סבלנות": ("Терпение", "Ждать трудно даже взрослым. Заметьте завтра минуту, когда ребенок подождал, и скажите ему, что вы это увидели. Это поддерживает его лучше, чем замечания."),
    "התגברות על כעס": ("Умение справляться с гневом", "Перед сном удобно говорить о гневе, потому что он уже прошел. Спросите, что помогает ребенку успокоиться, и не поправляйте ответ."),
    "אחריות": ("Ответственность", "Дайте маленькое поручение, за которое отвечает только он: полить цветок, собрать сумку, поправить подушку брату. Ответственность растет там, где доверяют."),
    "שמחה": ("Радость", "Вечер можно завершать одним и тем же вопросом: что сегодня было самым радостным? Через несколько вечеров ребенок уже будет искать ответ заранее."),
    "ענווה": ("Скромность", "Хвалите старание, а не только результат, и вслух радуйтесь чужим успехам. Так ребенок узнает, что чужой свет не гасит его собственный."),
    "אהבת ארץ ישראל": ("Любовь к Земле Израиля", "Добавьте настоящее место: фотографию с прогулки, город, где живет кто-то близкий, фрукт с рынка. Так страна из сказки становится и его страной."),
}


def tr(st):
    return RU[st["slug"]]


def plural(n, one, few, many):
    if n % 10 == 1 and n % 100 != 11:
        return one
    if 2 <= n % 10 <= 4 and not 12 <= n % 100 <= 14:
        return few
    return many


def minutes(st):
    return max(1, math.ceil(len(" ".join(tr(st)["text"]).split()) / 130))


def mins(st):
    n = minutes(st)
    return "%d %s" % (n, plural(n, "минута", "минуты", "минут"))


def midot(st, sep=", "):
    return sep.join(MIDOT[m][0] for m in st["midot"])


def low(x):
    return x[0].lower() + x[1:]


def quote(x):
    return x if "«" in x else "«%s»" % x


def surl(st):
    # הסיפור שמוצג בדף המרכז: בלי דף נפרד (היה כפול של המרכז)
    return URL if st["slug"] == he.GOLDEN else URL + "s/" + st["slug"] + "/"


def pname(key):
    return RU["_parasha"][key]["name"]


def kicker(st):
    if st["series"] == "parasha":
        first = "Глава «%s» · %s" % (pname(st["parasha"]), NIGHT[st["night"]])
    elif st["series"] == "chag":
        first = "Ханука · свеча %d" % st["night"]
    elif st["series"] == "sifria":
        first = tr(st).get("about") or "История с продолжением"
    else:
        first = tr(st).get("topic") or "Авторская сказка"
    return "%s · %s · %s" % (first, mins(st), midot(st))


def source_line(st):
    t = tr(st)
    if t.get("src_line"):
        return t["src_line"]
    if t.get("sources"):
        return "Источники: " + "; ".join(t["sources"])
    return "Авторская сказка, написанная для проекта инструментов."


def article(st):
    t = tr(st)
    body = "".join("<p>%s</p>" % esc(p) for p in t["text"])
    return ('<article id="st" class="st" data-slug="%s" data-url="%s">'
            '<p class="st-k">%s</p><h2 class="st-t">%s</h2><div class="st-body">%s</div>'
            '<div class="st-more"><h3>А что у нас?</h3><p>%s</p><h3>Вопрос перед сном</h3><p>%s</p>'
            '<p class="st-gn">%s</p></div><p class="st-src">%s</p></article>') % (
        st["slug"], surl(st), esc(kicker(st)), esc(t["title"]), body,
        esc(t["takeaway"]), esc(t["question"]), esc(t["goodnight"]), esc(source_line(st)))


BAR = ('<div class="st-bar" role="toolbar" aria-label="Инструменты для чтения вслух">'
       '<button type="button" class="btn btn-gold" id="st-say" hidden>🔊 Прочитать мне</button>'
       '<button type="button" class="btn btn-line" id="st-night" aria-pressed="false">🌙 Ночной режим</button>'
       '<button type="button" class="btn btn-line" id="st-size" aria-pressed="false">Крупный шрифт</button>'
       '<label class="st-timer">Таймер сна <select id="st-sleep"><option value="0">выключен</option>'
       '<option value="5">5 минут</option><option value="10">10 минут</option><option value="20">20 минут</option></select></label>'
       '<a class="btn btn-line" id="st-wa" href="https://wa.me/" target="_blank" rel="noopener">Отправить в WhatsApp</a>'
       '<p class="st-streak" id="st-streak" hidden></p></div>')


def faq_html(faq):
    return ('<section class="k-sec seo-faq" aria-labelledby="faq-h"><h2 id="faq-h">Вопросы и ответы</h2>'
            + "".join("<details><summary>%s</summary><p>%s</p></details>" % (esc(q), esc(a)) for q, a in faq)
            + "</section>")


def meta_for(title, desc, og, crumbs, faq, tool_js=True, extra_head="", priority="0.6", extra_foot=""):
    foot = ""
    if tool_js:
        if tool_js == "laila":
            foot = ('<script src="/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js" data-hebcal defer></script>'
                    '<script src="/assets/sipur-luach.js" defer></script>')
        foot += '<script src="/assets/sipur-lila-ru.js" defer></script>'
    return {"site": "kodesh", "nav": "rabanim", "lang": "ru", "crumb_root": "Еврейские инструменты",
            "tool": "sipurim_ru", "title": title + SUFFIX, "description": desc, "og_title": og, "priority": priority,
            "crumbs": crumbs,
            "head": '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/sipur-lila.css">'
                    + (faq_ld(faq) if faq else "") + extra_head,
            "foot": foot + extra_foot}


def fit(*options, limit):
    for o in options:
        if len(o) <= limit:
            return o
    return options[-1]


def story_page(st, pool):
    t = tr(st)
    nxt = pool[(pool.index(st) + 1) % len(pool)]
    faq = [
        ["Чему учит сказка %s?" % quote(t["title"]), "Тема сказки: %s. %s" % (low(midot(st)), t["takeaway"])],
        ["Сколько времени занимает чтение вслух?", "Примерно %s в спокойном темпе перед сном." % mins(st).replace("минута", "минуту")],
        ["Откуда взята эта история?", source_line(st)],
        ["О чем спросить ребенка после сказки?", t["question"]],
    ]
    related = [(surl(nxt), tr(nxt)["title"], "Следующая сказка")]
    if st["series"] == "parasha":
        related.append((URL + "parasha/%s/" % st["parasha"], "Глава «%s»: сказки для детей" % pname(st["parasha"]), "Все семь историй"))
    elif st["series"] == "chag":
        related.append(("/kodesh/chanuka/sipurim/ru/", "Сказка на каждый вечер Хануки", "Восемь историй"))
    else:
        related.append((URL + "parasha/", "Недельная глава для детей", "Сказка на каждый вечер"))
    related += [(URL + "laila/", "Сказка на сегодняшний вечер", "Выбирается сама по дню недели"),
                (URL + "midot/", "Сказки с моралью", "По качествам"),
                (URL, "Все сказки на ночь", "Главная страница")]
    work = ld({"@context": "https://schema.org", "@type": "CreativeWork", "name": t["title"], "inLanguage": "ru",
               "url": BASE + surl(st), "genre": "Детская сказка на ночь", "typicalAgeRange": "3-8",
               "timeRequired": "PT%dM" % minutes(st), "isAccessibleForFree": True,
               "author": {"@type": "Person", "name": "Гилад Рахамим Авиад"}})
    tips = "".join("<p>%s</p>" % esc(MIDOT[m][1]) for m in st["midot"])
    body = (he.hero("%s – сказка на ночь для детей" % t["title"], kicker(st))
            + '<div class="tool">' + BAR + article(st) + '</div>'
            + '<section class="k-sec seo-txt"><h2>Совет родителям: %s</h2>%s' % (esc(low(midot(st))), tips)
            + '<h2>Как читать сказку %s</h2><p>%s</p>' % (esc(quote(t["title"])), esc(
                "Сядьте рядом с кроватью, приглушите свет и читайте не торопясь. В конце сделайте паузу, спросите: «%s» "
                "и спокойно подождите ответа. А потом скажите: %s" % (t["question"].strip("«»"), t["goodnight"])))
            + '<h2>Другие сказки</h2></section>' + '<div class="tool">' + links(related) + '</div>' + faq_html(faq))
    desc = fit("%s: сказка на ночь для детей, с вопросом для короткого разговора. Тема: %s. Время чтения: %s. Бесплатно." % (t["title"], low(midot(st)), mins(st)),
               "%s: сказка на ночь для детей с вопросом для разговора. Чтение вслух: %s. Бесплатно." % (t["title"], mins(st)),
               "%s: сказка на ночь для детей с вопросом для разговора. Бесплатно." % t["title"], limit=160)
    title = fit("%s – сказка на ночь для детей" % t["title"], "%s – сказка на ночь" % t["title"], t["title"], limit=65 - len(SUFFIX))
    write("s/" + st["slug"], meta_for(title, desc, t["title"],
                                      [["Сказки на ночь", URL], [t["title"], None]], faq, extra_head=work), body)


# סרטון פרשה שיש לו נוסח רוסי בדף (כרגע רק מקץ): key -> (שם הפרשה ברוסית)
VIDEO = {"miketz": "Микец"}


def video_block(key, name):
    mp4 = "/assets/sipurim/sipur-%s-hakelim.mp4?v=3" % key
    share = "%s%sparasha/%s/?utm_source=share&utm_medium=whatsapp&utm_campaign=%s" % (BASE.rstrip("/"), URL, key, key)
    text = "Мультфильм для детей о недельной главе %s и ещё 6 бесплатных историй: %s" % (name, share)
    return ('<div class="tool st-video" data-video="%s"><h2>Видео для детей о главе %s</h2>'
            '<video controls playsinline preload="none" width="1280" height="720" poster="/assets/sipurim/sipur-%s.jpg?v=3" '
            'aria-label="Мультфильм для детей о недельной главе %s, с субтитрами"><source src="%s" type="video/mp4"></video>'
            '<p class="st-vbtn"><a class="btn btn-gold" data-send="%s" href="https://wa.me/?text=%s">Отправить видео в WhatsApp</a>'
            '<a class="btn btn-line" href="%s" download="sipur-%s-hakelim.mp4">Скачать на телефон</a></p>'
            '<p>Можно и нужно пересылать дальше: в родительскую группу, воспитательнице и бабушке с дедушкой.</p></div>'
            % (mp4, name, key, name, mp4, esc(text), quote_url(text), mp4, key))


def parasha_page(key, stories, keys):
    p = RU["_parasha"][key]
    name = p["name"]
    items = [(surl(s), "%s: %s" % (NIGHT[s["night"]], tr(s)["title"]), "%s · %s" % (midot(s), mins(s))) for s in stories]
    others = [(URL + "parasha/%s/" % k, "Глава «%s»: сказки для детей" % pname(k), "7 историй") for k in keys if k != key]
    others += [(URL + "laila/", "Сказка на сегодняшний вечер", "Выбирается сама"), (URL, "Сказки на ночь", "Все собрание")]
    if (ROOT / "src" / "pages" / "kodesh" / "parasha" / "ru" / key / "index.html").exists():
        others.append(("/kodesh/parasha/ru/%s/" % key, "Слова Торы к главе «%s»" % name, "Для родителей"))
    qs = "".join("<li>%s</li>" % esc(tr(s)["question"]) for s in stories)
    body = (he.hero("Глава «%s» для детей – 7 историй, по одной на каждый вечер" % name,
                    "Недельная глава «%s» (%s) в семи коротких историях для чтения перед сном. Бесплатно, без регистрации и без рекламы." % (name, p["range"]))
            + (video_block(key, VIDEO[key]) if key in VIDEO else "")
            + '<div class="tool">' + links(items, "st-list st-week") + '</div>'
            + '<section class="k-sec seo-txt"><h2>Глава «%s» кратко для детей</h2>%s' % (esc(name), "".join("<p>%s</p>" % esc(x) for x in p["intro"]))
            + '<h2>Вопросы детям по главе «%s»</h2><ul>%s</ul>' % (esc(name), qs)
            + '<h2>Еще на эту неделю</h2></section><div class="tool">' + links(others) + '</div>' + faq_html(p["faq"]))
    desc = "Глава «%s» для детей: 7 коротких историй, по одной на каждый вечер и к субботнему столу, с вопросом и источниками. Бесплатно." % name
    write("parasha/" + key, meta_for("Глава «%s» для детей – 7 сказок на неделю" % name, desc,
                                     "Глава «%s» для детей" % name,
                                     [["Сказки на ночь", URL], ["По главам", URL + "parasha/"], [name, None]],
                                     p["faq"], tool_js=False, priority="0.7",
                                     extra_foot='<script src="/assets/sipur-video-ru.js" defer></script>' if key in VIDEO else ""), body)


def parasha_index(parashot):
    items = [(URL + "parasha/%s/" % k, "Глава «%s»: сказки для детей" % pname(k), ", ".join(tr(s)["title"] for s in v[:3]) + " и другие")
             for k, v in parashot.items()]
    faq = [["Как это устроено?", "Для каждой недельной главы есть семь историй: с исхода субботы по четверг – перед сном, а в пятницу – к субботнему столу."],
           ["Какие главы уже есть?", "Сейчас: %s. Главы книги Шмот добавляются до того, как наступает их неделя." % ", ".join(pname(k) for k in parashot)],
           ["Истории верны источникам?", "Каждая история заканчивается списком источников: стихи, Раши или мидраш. То, чего нет в стихе, отмечено."],
           ["Это платно?", "Нет. Бесплатно, без ограничений, без регистрации и без рекламы."],
           ["Для какого возраста это подходит?", "В основном от 3 до 8 лет. Дети постарше могут читать сами или читать младшим."],
           ["Можно использовать в садике или в классе?", "Да, свободно. Пятничная история особенно подходит для встречи субботы в садике."]]
    body = (he.hero("Недельная глава для детей – истории из Танаха на каждый вечер",
                    "Выберите главу и получите семь коротких историй, по одной на каждый вечер недели.")
            + '<div class="tool">' + links(items) + '</div>'
            + '<section class="k-sec seo-txt"><h2>Зачем читать о недельной главе каждый вечер</h2>'
              '<p>Если ребенок слышит о главе только за субботним столом, он встречается с ней один раз. Когда он каждый вечер слышит небольшой отрывок, '
              'герои становятся знакомыми, он ждет продолжения и в субботу уже может рассказать сам. Заодно родителям не нужно думать, что читать сегодня.</p>'
              '<p>Каждая история короткая, написана детским языком и заканчивается спокойно. Истории из Танаха здесь рассказывают о братстве, вере, доброте '
              'и уважении к родителям, а то, что не подходит перед сном, оставлено за рамками.</p>'
              '<h2>История по недельной главе для садика</h2><p>Воспитатели и учителя могут взять пятничную историю, прочитать ее при встрече субботы и задать детям вопрос из конца.</p>'
              '<h2>Как разговаривать с ребенком после сказки</h2><p>Задайте один вопрос и слушайте. Не поправляйте и не экзаменуйте. Короткий ответ или даже молчание – это тоже нормально.</p>'
              '<h2>Что есть в каждой истории</h2><p>Название, сама история, короткая связь с жизнью ребенка, вопрос перед сном и список источников для родителей.</p>'
              '<h2>От Берешит к Шмот</h2><p>После глав Ваигаш и Ваехи начинается книга Шмот: Мирьям, корзинка в Ниле, Моше и стадо. Выберите главу в списке выше.</p>'
              '<h2>Как пользоваться</h2><p>Откройте страницу <a class="gold" href="/kodesh/sipurim/ru/laila/">Сказка на сегодняшний вечер</a>, и история выберется сама '
              'по дню недели и недельной главе. Чтобы подготовиться заранее, напечатать на субботу или прочитать в садике, выберите главу здесь. Можно увеличить шрифт, '
              'включить ночной режим и отправить историю бабушке и дедушке в WhatsApp.</p>'
              '<p>Нужны истории по теме? Есть <a class="gold" href="/kodesh/sipurim/ru/midot/">сказки по качествам</a> и '
              '<a class="gold" href="/kodesh/chanuka/sipurim/ru/">сказки на Хануку</a>.</p></section>' + faq_html(faq))
    write("parasha", meta_for("Недельная глава для детей – истории на каждый вечер",
                              "Недельная глава для детей: семь коротких историй на каждую главу, по одной на вечер, с вопросом и источниками. Бесплатно.",
                              "Недельная глава для детей", [["Сказки на ночь", URL], ["По главам", None]], faq,
                              tool_js=False, priority="0.8"), body)


def midot_page(allst):
    faq = [["Что такое сказка с моралью?", "Это история, которая нравится ребенку и в конце дает что-то небольшое для жизни, без нравоучений."],
           ["Как выбрать сказку по ситуации?", "Была ссора? Братство и уступчивость или умение справляться с гневом. Страшно в темноте? Вера и доверие. Хороший день? Благодарность."],
           ["Для какого возраста?", "От 3 до 8 лет, а также для детей постарше, которые любят слушать."],
           ["Можно читать в садике?", "Да, свободно."]]
    sections, jump = [], []
    for n, (key, (m, tip)) in enumerate(MIDOT.items(), 1):
        mine = [s for s in allst if key in s["midot"]]
        if not mine:
            continue
        jump.append('<a class="btn btn-line" href="#m%d">%s</a>' % (n, m))
        sections.append('<section class="k-sec seo-txt" id="m%d"><h2>%s: сказки для детей</h2><p>%s</p></section><div class="tool">%s</div>'
                        % (n, m, esc(tip), links([(surl(s), tr(s)["title"], mins(s)) for s in mine])))
    body = (he.hero("Сказки с моралью для детей", "Выберите качество и получите короткие сказки на ночь.")
            + '<div class="tool"><p class="st-jump">%s</p></div>' % "".join(jump) + "".join(sections) + faq_html(faq))
    write("midot", meta_for("Сказки с моралью для детей – по качествам",
                            "Сказки с моралью для детей: почтение к родителям, доброта, вера, уступчивость и другое. Короткие сказки на ночь, бесплатно.",
                            "Сказки с моралью", [["Сказки на ночь", URL], ["По качествам", None]], faq,
                            tool_js=False, priority="0.7"), body)


def laila_page(golden):
    faq = [["Как выбирается сказка на вечер?", "По дню недели и недельной главе по календарю Земли Израиля. В Хануку показывается история свечи этого вечера."],
           ["А в субботу?", "В субботу с телефона не читают. В пятницу можно заранее напечатать историю к субботнему столу."],
           ["Вы сохраняете данные ребенка?", "Нет. Регистрации нет. Счетчик вечеров подряд хранится только на вашем устройстве."],
           ["Можно слушать вслух?", "Если в телефоне есть голос для русского языка, появляется кнопка «Прочитать мне». Но лучше всего голос папы или мамы."]]
    body = (he.hero("Сказка перед сном – история на сегодняшний вечер", "Открывается сразу на сегодняшней истории. Приглушите свет и читайте.")
            + '<div class="tool" data-tonight>' + BAR + article(golden) + '</div>'
            + '<section class="k-sec seo-txt"><h2>Одна сказка каждый вечер</h2>'
              '<p>Самое трудное в сказке перед сном – не прочитать, а выбрать. Здесь выбор уже сделан: вы заходите, а сказка на сегодня уже ждет. '
              'С исхода субботы по четверг она продолжает недельную главу, а в пятницу подходит к субботнему столу.</p>'
              '<p>Страницу можно добавить на главный экран телефона, и она станет частью вечера: душ, пижама, сказка, один вопрос, молитва «Шма» и спокойной ночи. '
              'Ночной режим делает цвета теплее и увеличивает буквы, а таймер сна затемняет экран через несколько минут.</p>'
              '<p><a class="gold" href="/kodesh/sipurim/ru/">Все сказки</a> · <a class="gold" href="/kodesh/sipurim/ru/parasha/">По главам</a> · '
              '<a class="gold" href="/kodesh/sipurim/ru/midot/">По качествам</a> · <a class="gold" href="/kodesh/chanuka/sipurim/ru/">Ханука</a></p></section>'
            + faq_html(faq))
    write("laila", meta_for("Сказка перед сном – история на сегодняшний вечер",
                            "Сказка перед сном, которая выбирается сама на каждый вечер по недельной главе: короткая, спокойная, с вопросом и ночным режимом. Бесплатно.",
                            "Сказка на сегодняшний вечер", [["Сказки на ночь", URL], ["Сегодня вечером", None]], faq,
                            tool_js="laila", priority="0.8"), body)


def main():
    pmeta, parashot, groups = he.load()
    groups = {k: [s for s in v if s["slug"] in RU] for k, v in groups.items()}
    parashot = {k: v for k, v in parashot.items() if k in RU["_parasha"] and all(s["slug"] in RU for s in v)}
    allst = [s for g in groups.values() for s in g]
    golden = next(s for s in allst if s["slug"] == he.GOLDEN)
    for series, pool in groups.items():
        for st in pool:
            if st["slug"] != he.GOLDEN:
                story_page(st, parashot[st["parasha"]] if series == "parasha" else pool)
    for key, stories in parashot.items():
        parasha_page(key, stories, list(parashot))
    parasha_index(parashot)
    midot_page(allst)
    laila_page(golden)
    print("✅ %d דפי סיפור, %d דפי פרשה + פרשות, לילה, מידות" % (len(allst) - 1, len(parashot)))


if __name__ == "__main__":
    main()
