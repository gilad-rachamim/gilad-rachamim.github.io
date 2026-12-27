// התיק הרפואי: כללים לקריאת מסמך רפואי (פסיכיאטר, טיפול בשיחה, רפואה גופנית).
// בלי DOM, בלי רשת, בלי בינה מלאכותית. הכול הצעות שהמשתמש מאשר.
(function (root) {
  'use strict';

  var DRUGS = ('אקמול,Acamol,Paracetamol,דקסמול,אופטלגין,Optalgin,Dipyrone,נורופן,Nurofen,אדוויל,Advil,Ibuprofen,איבופרופן,נקסין,Naxyn,Naproxen,ארקוקסיה,Arcoxia,Etoricoxib,צלברה,Celebra,Celecoxib,וולטרן,Voltaren,Diclofenac,טרמדקס,Tramadex,Tramadol,טרמדול,זלדיאר,Zaldiar,רוקסט,Rokacet,אוקסיקוד,Oxycod,Oxycontin,אוקסיקונטין,Oxycodone,פרקוסט,Percocet,Targin,טרגין,פנטניל,Fentanyl,Buprenorphine,בוטרנס,Butrans,Morphine,MCR,Methadone,אדולן,' +
    'ליריקה,Lyrica,Pregabalin,פרגבלין,ניורונטין,Neurontin,Gabapentin,גבפנטין,אלטרול,Elatrol,Amitriptyline,אלטרולט,Elatrolet,דפלפט,Depalept,Valproate,טגרטול,Tegretol,Carbamazepine,למיקטל,Lamictal,Lamotrigine,למוטריג\'ין,קפרה,Keppra,Levetiracetam,טופמקס,Topamax,Topiramate,Trileptal,טרילפטין,' +
    'ציפרלקס,Cipralex,Escitalopram,אסטו,Esto,ציפרמיל,Cipramil,Citalopram,רסיטל,Recital,פרוזק,Prozac,Fluoxetine,פריזמה,Prizma,לוסטרל,Lustral,Sertraline,סרטרלין,סרוקסט,Seroxat,Paroxetine,פאקסט,Paxxet,פבוקסיל,Favoxil,Fluvoxamine,ויאפקס,Viepax,Venlafaxine,Efexor,אפקסור,Pristiq,פריסטיק,Desvenlafaxine,סימבלטה,Cymbalta,Duloxetine,דולוקסטין,וולבוטרין,Wellbutrin,Bupropion,Remeron,רמרון,Miro,מירו,Mirtazapine,טרזודיל,Trazodil,Trazodone,ולדוקסן,Valdoxan,Agomelatine,ברינטליקס,Brintellix,Vortioxetine,Anafranil,אנפרניל,Clomipramine,ליתיום,Lithium,ליקרביום,Licarbium,' +
    'סרוקוול,Seroquel,Quetiapine,קווטיאפין,זיפרקסה,Zyprexa,Olanzapine,ריספרדל,Risperdal,Risperidone,אביליפיי,Abilify,Aripiprazole,Ariply,אריפליי,גאודון,Geodon,Ziprasidone,Lurasidone,Latuda,Reagila,Cariprazine,הלידול,Haldol,Perphenan,פרפנאן,Clozapine,לפונקס,Leponex,Solian,סוליאן,Amisulpride,Invega,אינווגה,' +
    'קלונקס,Clonex,Clonazepam,לוריבן,Lorivan,Lorazepam,Otarex,אוטרקס,Hydroxyzine,הידרוקסיזין,וואבן,Vaben,Oxazepam,אסיוול,Assival,Diazepam,ואליום,קסנקס,Xanax,Xanagis,קסנאגיס,Alprazolam,בונדורמין,Bondormin,Brotizolam,נוקטורנו,Nocturno,Zopiclone,אמביאן,Ambien,Zolpidem,סטילנוקס,Stilnox,מלטונין,Melatonin,סירקדין,Circadin,Prazosin,פרזוסין,Deralin,דרלין,Propranolol,' +
    'ריטלין,Ritalin,Methylphenidate,קונצרטה,Concerta,ויואנס,Vyvanse,Lisdexamfetamine,אטנט,Attent,סטרטרה,Strattera,Atomoxetine,קנאביס,Cannabis,' +
    'אומפרדקס,Omepradex,Omeprazole,לוסק,Losec,נקסיום,Nexium,Esomeprazole,Lansoprazole,Controloc,קונטרולוק,Pantoprazole,Famotidine,Pramin,פרמין,Zofran,זופרן,Ondansetron,Laxadin,לקסדין,Avilac,אבילק,Magnox,מגנוקס,Resolor,רזולור,' +
    'גלוקופאז,Glucophage,Glucomin,גלוקומין,Metformin,מטפורמין,Jardiance,ג\'ארדיאנס,Empagliflozin,Forxiga,פורסיגה,Ozempic,אוזמפיק,Semaglutide,Mounjaro,מונג\'ארו,Januvia,ג\'נוביה,Insulin,אינסולין,Lantus,לנטוס,' +
    'ליפיטור,Lipitor,Atorvastatin,סימוביל,Simovil,Simvastatin,קרסטור,Crestor,Rosuvastatin,Cardiloc,קרדילוק,Bisoprolol,Normiten,נורמיטן,Atenolol,Metoprolol,Tritace,טריטייס,Ramipril,Enaladex,אנלדקס,Enalapril,Ocsaar,אוקסאר,Losartan,Vasodip,וזודיפ,Norvasc,נורווסק,Amlodipine,Disothiazide,דיזותיאזיד,Fusid,פוסיד,Furosemide,אספירין,Aspirin,Micropirin,מיקרופירין,Plavix,פלוויקס,Clopidogrel,Eliquis,אליקוויס,Apixaban,Xarelto,קסרלטו,Coumadin,קומדין,Warfarin,Crusia,קרוסיה,Clexane,קלקסן,Enoxaparin,' +
    'אלטרוקסין,Eltroxin,Euthyrox,אותירוקס,Levothyroxine,ונטולין,Ventolin,Salbutamol,Symbicort,סימביקורט,Seretide,סרטייד,Singulair,סינגולייר,Montelukast,Telfast,טלפסט,Fexofenadine,Loratadine,לורטדין,Zyrtec,זירטק,Cetirizine,Aerius,אריוס,' +
    'אוגמנטין,Augmentin,Moxypen,מוקסיפן,Amoxicillin,Azenil,אזניל,Azithromycin,Cipro,ציפרו,Ciprofloxacin,Prednisone,פרדניזון,Methotrexate,מתוטרקסט,Humira,הומירה,Sumatriptan,אימיטרקס,Imitrex,Rizalt,ריזאלט,Relpax,רלפקס,Ajovy,אג\'ובי,Emgality,אמגליטי,Muscol,מוסקול,Baclofen,בקלופן,Sirdalud,סירדלוד,Tizanidine,Versatis,ורסטיס,Fosalan,פוסלן,' +
    'אנטומין,Entumine,Clotiapine,Prolol,פרולול,Baclosal,בקלוסל,Zoloft,זולופט,Serenada,Lamodex,Lamogin,Depakine,Deprexan,Nortylin,Clonidine,Ketamine,קטמין,Spravato,Esketamine,Etopan,אטופן,Arthrotec,Seroper,Quetialan,Olanzapine,Trittico,' +
    'וויפקס,אג\'יולקס,Agiolax,Lidocaine,לידוקאין,' +
    'ויטמין D,Vitamin D,B12,ברזל,Ferrifol,פריפול,חומצה פולית,Folic,מגנזיום,Magnesium,Finasteride,Omnic,אומניק,Tamsulosin,Viagra,ויאגרה,Cialis,סיאליס').split(',');

  // מילים שהן גם מילה רגילה: נספרות כתרופה רק כשיש לידן מינון
  var NEEDS_DOSE = { 'ברזל': 1, 'מירו': 1, 'אסטו': 1, 'לוסק': 1, 'Esto': 1, 'Miro': 1, 'B12': 1, 'מגנזיום': 1, 'Magnesium': 1, 'Insulin': 1 };

  // מילון כותרות. המפתח = משמעות, הערכים = הניסוחים (הארוך קודם)
  var HEADMAP = {
    reason: ['סיבת הפניה', 'סיבת ההפניה', 'סיבת הפנייה', 'סיבת הפגישה', 'סיבת הביקור', 'סיבת קבלה', 'סיבת האשפוז', 'תלונה עיקרית', 'תלונות עיקריות', 'תלונות'],
    history: ['אנמנזה פסיכיאטרית', 'אנמנזה רפואית', 'אנמנזה', 'היסטוריה פסיכיאטרית', 'היסטוריה רפואית', 'רקע רפואי', 'רקע אישי', 'רקע משפחתי', 'רקע', 'עבר רפואי', 'מחלות רקע', 'מחלות כרוניות', 'תולדות המחלה', 'מחלה נוכחית', 'ניתוחים בעבר'],
    now: ['מהלך המחלה הנוכחית', 'מהלך ודיון', 'מהלך הפגישה', 'מהלך הטיפול', 'מהלך האשפוז', 'מהלך', 'תהליך הטיפול', 'דיווח', 'מצב נוכחי', 'עדכון', 'תוכן הפגישה', 'בפגישה'],
    exam: ['בדיקה פסיכיאטרית', 'בבדיקה פסיכיאטרית', 'בבדיקתו', 'בדיקה גופנית', 'בדיקה נוירולוגית', 'סטטוס מנטלי', 'סטטוס נפשי', 'מצב מנטלי', 'סטטוס', 'ממצאים', 'ממצאי בדיקה', 'בבדיקה', 'בדיקה', 'בדיקות עזר', 'הדמיה', 'פענוח'],
    meds: ['טיפול תרופתי נוכחי', 'טיפול תרופתי', 'תרופות קבועות', 'תרופות בשימוש', 'תרופות נוכחיות', 'תרופות', 'טיפול נוכחי', 'טיפול קבוע', 'מרשמים'],
    allergy: ['רגישויות לתרופות', 'רגישות לתרופות', 'רגישויות', 'רגישות', 'אלרגיות', 'אלרגיה'],
    diagnosis: ['אבחנות ברקע', 'אבחנות פעילות', 'אבחנות בביקור', 'אבחנות', 'אבחנה מבדלת', 'אבחנה'],
    summary: ['סיכום ודיון', 'סיכום והמלצות', 'סיכום הפגישה', 'דיון וסיכום', 'סיכום', 'דיון', 'לסיכום', 'התרשמות', 'הערכה', 'תקציר סיכום באנגלית'],
    plan: ['המלצות להמשך טיפול', 'המלצות לטיפול', 'המלצות', 'תוכנית טיפולית', 'תכנית טיפולית', 'תוכנית טיפול', 'תכנית טיפול', 'תוכנית', 'תכנית', 'המשך טיפול', 'הנחיות', 'החלטות', 'מסקנות'],
    next: ['המשך מעקב', 'מעקב', 'ביקורת', 'בקורת', 'פגישה הבאה', 'הפגישה הבאה', 'תור הבא'],
    goals: ['מטרות הטיפול', 'מטרות טיפוליות', 'מטרות', 'יעדי הטיפול', 'יעדים'],
    tasks: ['משימות לפגישה הבאה', 'משימות בית', 'שיעורי בית', 'משימות', 'משימה', 'לתרגול', 'תרגול']
  };
  var HEADS = [];
  Object.keys(HEADMAP).forEach(function (k) { HEADMAP[k].forEach(function (h) { HEADS.push([h, k]); }); });
  HEADS.sort(function (a, b) { return b[0].length - a[0].length; });

  var MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // pdf בעברית שיוצא בסדר חזותי: הופכים שורה-שורה (שורה שכבר תקינה נשארת)
  var REV = /תופורת|םוכיס|תוצלמה|ךיראת|לופיט|הנחבא|רוקיב|בקעמ|הקידב|אפור/g;
  var OK = /תרופות|סיכום|המלצות|תאריך|טיפול|אבחנה|ביקור|מעקב|בדיקה|רופא/g;
  function flip(l) {
    return l.split('').reverse().join('')
      .replace(/[()[\]]/g, function (c) { return { '(': ')', ')': '(', '[': ']', ']': '[' }[c]; })
      .replace(/[0-9A-Za-z](?:[0-9A-Za-z.\/:\-%]*[0-9A-Za-z%])?/g, function (w) { return w.split('').reverse().join(''); });
  }
  function fixRtl(text) {
    var rev = (text.match(REV) || []).length, ok = (text.match(OK) || []).length;
    if (!rev) return text;
    var whole = rev > ok;
    return text.split('\n').map(function (l) {
      var r = (l.match(REV) || []).length, o = (l.match(OK) || []).length;
      return r > o || (whole && !o) ? flip(l) : l;
    }).join('\n');
  }

  function normalize(text) {
    text = String(text || '').replace(/[‎‏‪-‮⁦-⁩﻿]/g, '')
      .replace(/\r\n?/g, '\n').replace(/[ \t]/g, ' ').replace(/[״“”]/g, '"').replace(/[׳‘’`]/g, "'").replace(/[–—־]/g, '-');
    // "ד" ר" עם רווח באמצע התואר
    return fixRtl(text).replace(/ {2,}/g, ' ').replace(/(^|[^א-ת])ד(["']) ?ר(?![א-ת])/g, '$1ד$2ר');
  }

  // ---------- תאריך ----------
  function mkDate(d, m, y) {
    d = +d; m = +m; y = String(y).length === 2 ? 2000 + +y : +y;
    if (d < 1 || d > 31 || m < 1 || m > 12 || y < 1990 || y > 2100) return '';
    return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
  }
  function allDates(text) {
    var out = [], m, re = /(^|[^\d.\/\-])(\d{1,2})([\/.\-])(\d{1,2})\3(20\d{2}|19\d{2}|\d{2})(?![\d]|[.\/\-]\d)/g;
    while ((m = re.exec(text))) { var a = mkDate(m[2], m[4], m[5]); if (a) out.push({ d: a, at: m.index + m[1].length }); re.lastIndex = m.index + m[0].length; }
    re = /(^|\D)(20\d{2})-(\d{2})-(\d{2})(?!\d)/g;
    while ((m = re.exec(text))) { var b = mkDate(m[4], m[3], m[2]); if (b) out.push({ d: b, at: m.index + m[1].length }); }
    re = new RegExp('(\\d{1,2}) +[בל]?-?(' + MONTHS.join('|') + '),? +(20\\d{2})', 'g');
    while ((m = re.exec(text))) { var c = mkDate(m[1], MONTHS.indexOf(m[2]) + 1, m[3]); if (c) out.push({ d: c, at: m.index }); }
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  function findDate(text) {
    var best = '', score = -99, list = allDates(text);
    // בטבלה הכותרת "תאריך ביקור" רחוקה מהתאריך: התאריך הראשון שאחריה הוא של הביקור
    var column = {}, cm, cre = /תאריך\s+(ה)?ביקור/g;
    while ((cm = cre.exec(text))) {
      var end = cm.index + cm[0].length;
      for (var j = 0; j < list.length; j++) if (list[j].at >= end) { if (list[j].at - end < 90) column[list[j].at] = 1; break; }
    }
    list.forEach(function (x, i) {
      var start = text.lastIndexOf('\n', x.at - 1) + 1;
      var prevEnd = i ? list[i - 1].at + 8 : 0;
      var before = text.slice(Math.max(start, prevEnd, x.at - 30), x.at);
      // תווית בשורה שמעל (טבלאות ב-pdf נשברות לשורות)
      if (!/[א-תA-Za-z]/.test(before) && start > 0) before = text.slice(Math.max(0, start - 30), start) + before;
      var s = 0;
      if (/לידה|ת\. ?ל\b|birth|DOB/i.test(before)) s = -50;
      else if (/(תאריך|מועד) *(ה)?(ביקור|בדיקה|פגישה|טיפול)|(ביקור|בדיקה|פגישה|נבדק|ביקר)\S* *(מיום|בתאריך|ביום|מתאריך|ב-)/.test(before)) s = 10;
      else if (/סיכום (ביקור|פגישה|בדיקה)|ביקור|פגישה/.test(before)) s = 8;
      else if (/תאריך *(ה)?(שחרור|מסמך|מכתב|קבלה|הפניה)|שחרור/.test(before)) s = 6;
      else if (/הודפס|הדפסה|הופק|הפקה|printed/i.test(before)) s = -5;
      // חותמת הדפסה של דפדפן ("1.2.2031, 10:20")
      else if (/\d:\d\d, *$/.test(before) || /^[\d.\/]+, *\d{1,2}:\d\d/.test(text.slice(x.at, x.at + 20))) s = -5;
      // שורות בטבלת תרופות או רגישויות
      else if (/(תאריך|ת\.) ?(ה)?(התחלה|סיום|קביעה)|\b(TAB|CAP)S?\b/i.test(before)) s = -3;
      else if (/תוקף|עד תאריך|עד ה?-? *$|תור|הבא|הקרוב|מאז|החל מ|משנת|פציעה|אירוע|ניתוח/.test(before)) s = -3;
      else if (/תאריך|ירושלים|date/i.test(before)) s = 5;
      else if (x.at < 300) s = 3;
      if (column[x.at] && s > -50 && s < 9) s = 9;
      if (s > score) { score = s; best = x.d; }
    });
    return score > -50 ? best : '';
  }

  // ---------- שם המטפל ----------
  var NOT_NAME = /^(מומחה|מומחית|פסיכיאטר\S*|פסיכולוג\S*|רופא\S*|מנהל\S*|בכיר\S*|תאריך|מ\.?ר\.?|רישיון|מספר|מס'|חתימה|מרפאת?|מחלקת?|אורתופד\S*|נוירולוג\S*|קליני\S*|שיקומי\S*|ב?פסיכיאטריה|טל|טלפון|פקס|עו"ס|סגן|סגנית|ראש|יחידת?|המרכז|בית|שלום|רב|היקר\S*|נכבד\S*|של|את|על|עם|כי|לא|הוא|היא|ביום|מיום|מטפל\S*|משפחה|ילדים|פנימית|כללי\S*|ת"ז|שם|כתב\S*|אמר\S*|כמה|אני|זה|אותי|שלי|גם|אבל|יש|אין)$/;
  var TITLE = '(?:ד"ר|ד\'ר|ד""ר|דר\'|דוקטור|פרופסור|פרופ\'|Dr\\.?|Prof\\.?)';
  var WORD = "[A-Za-zא-ת][A-Za-zא-ת'\\-]{1,14}";
  function cleanName(s) {
    var words = s.split(/ +/), out = [];
    for (var i = 0; i < words.length && out.length < 3; i++) {
      var w = words[i].replace(/[,.:;()|]+$/g, '');
      if (!w || NOT_NAME.test(w) || /\d/.test(w) || !/^[A-Za-zא-ת'\-"]+$/.test(w) || (w.indexOf('"') >= 0)) break;
      out.push(w);
      if (/[,.:;()|]$/.test(words[i])) break;
    }
    return out.join(' ');
  }
  function findDoctor(text) {
    var found = [], m;
    var re = new RegExp('(^|[^א-תA-Za-z])[ובלמה]?-?(' + TITLE + ')[ .]*(' + WORD + '(?: +' + WORD + '){0,2})', 'g');
    while ((m = re.exec(text))) {
      var name = cleanName(m[3]); if (!name) continue;
      var at = m.index + m[1].length;
      var before = text.slice(Math.max(0, at - 40), at), after = text.slice(at, at + 90), s = 0;
      if (/(לכבוד|מפנה|אל:|עבור|העתק|הופנה|הפניית|רופא משפחה)[^\n]{0,15}$/.test(before)) s -= 10;
      if (/(רופא\S* (ה)?(מטפל\S*|בודק\S*|מסכם\S*)|שם (ה)?(רופא|מטפל)\S*|נבדק\S* (ע"י|על ידי|אצל)|בברכה|חתימה|נערך (ע"י|על ידי)|נותן השירות|רופא\/ה|פרטי הספק)[^\n]{0,10}\n?[^\n]{0,15}$/.test(before)) s += 8;
      if (/מומח|פסיכיאטר|פסיכולוג|מ\.ר|רישיון/.test(after)) s += 4;
      if (at > text.length * 0.7) s += 2;
      if (at < 400) s += 1;
      found.push({ n: m[2].replace(/^ד.*ר$|^דר'$/, 'ד"ר') + ' ' + name, s: s, at: at });
    }
    // בלי תואר: "רופא מטפל: ...", "מטפלת: ...", "פסיכולוג קליני: ..."
    re = new RegExp('(?:^|\\n| )(?:שם (?:ה)?(?:רופא|מטפל|פסיכולוג)\\S*|(?:ה)?רופא(?:\\/ה)?(?: (?:ה)?(?:מטפל|בודק|מסכם)\\S*)?|(?:ה)?מטפל(?:ת|\\/ת)?|(?:ה)?פסיכולוג(?:ית|\\/ית)?(?: (?:ה)?(?:קליני|שיקומי|מטפל)\\S*)?|עו"ס|נבדק\\S* (?:ע"י|על ידי)|נותן השירות) *[:\\-] *(' + WORD + '(?: +' + WORD + '){0,2})', 'g');
    while ((m = re.exec(text))) {
      var nm = cleanName(m[1]); if (!nm) continue;
      found.push({ n: nm, s: 7, at: m.index });
    }
    // חתימה בשם ותפקיד: "ישראל ישראלי, פסיכולוג קליני"
    re = new RegExp('(?:^|\\n) *(' + WORD + ' +' + WORD + ') *[,\\-|] *(?:פסיכולוג|פסיכותרפיסט|עו"ס|עובד\\S* סוציאלי|מטפל\\S* (?:ב|רגשי)|פסיכיאטר|פיזיותרפיסט|מרפא\\S* בעיסוק)', 'g');
    while ((m = re.exec(text))) {
      var sm = cleanName(m[1]); if (sm && sm.indexOf(' ') > 0) found.push({ n: sm, s: 5, at: m.index });
    }
    // שדות במערכת מרפאה: "הרופא הרושם: דר ..." ו"מדווח: ..."
    re = new RegExp('(^|\\n|\\d )(?:(?:ה)?רופא(?:\\/ה)? (?:ה)?רושם(?:\\/ת)?|מדווח(?:\\/ת)?) *: *((?:ד"ר|דר\'|דר) +)?(' + WORD + '(?: +' + WORD + '){0,2})', 'g');
    while ((m = re.exec(text))) {
      var rn = cleanName(m[3]); if (rn) found.push({ n: (m[2] ? 'ד"ר ' : '') + rn, s: /רושם/.test(m[0]) ? 13 : 9, at: m.index });
    }
    // חותמת: שם בשורה, ומתחתיו מומחיות או מספר רישיון. או "בברכה" ושם, תפקיד
    var NM = '(' + WORD + '(?: +' + WORD + '){1,2})';
    [new RegExp('(?:^|\\n) *' + NM + ' *(?=\\n *(?:[^\\n]{0,15}(?:מומח|פסיכיאטר|פסיכולוג)|מ\\. ?ר(?![א-ת])))', 'g'),
      new RegExp('(?:בברכה|בכבוד רב),? *\\n+ *' + NM + ' *(?=,)', 'g')].forEach(function (r) {
      while ((m = r.exec(text))) { var st = cleanName(m[1]); if (st.indexOf(' ') > 0) found.push({ n: st, s: 6, at: m.index }); }
    });
    found.sort(function (a, b) { return b.s - a.s || a.at - b.at; });
    return found.length && found[0].s > -10 ? found[0].n : '';
  }

  // ---------- כותרות וסעיפים ----------
  function headOf(line) {
    var s = line.trim().replace(/^[\d]{1,2}[.)] */, '').replace(/^[*•\-#>■▪ ]+/, '');
    for (var i = 0; i < HEADS.length; i++) {
      var h = HEADS[i][0], pre = '';
      if (s.indexOf(h) !== 0) { if (s.indexOf('ה' + h) === 0) pre = 'ה'; else continue; }
      var rest = s.slice(pre.length + h.length);
      if (/^ *$/.test(rest)) return { head: h, key: HEADS[i][1], rest: '' };
      var c = /^( *\([^)\n]{0,30}\))? *(?::|- |-$)/.exec(rest);
      if (c) return { head: h, key: HEADS[i][1], rest: rest.slice(c[0].length).trim() };
    }
    var rv = /^: *(.+)$/.exec(s); // נקודתיים בתחילת שורה (pdf)
    if (rv) for (var j = 0; j < HEADS.length; j++) if (rv[1] === HEADS[j][0]) return { head: HEADS[j][0], key: HEADS[j][1], rest: '' };
    var tail = /^(.*?) *:$/.exec(s);
    if (tail && tail[1].length < 35) for (var k = 0; k < HEADS.length; k++) if (tail[1].indexOf(HEADS[k][0]) === 0) return { head: tail[1], key: HEADS[k][1], rest: '' };
    return null;
  }
  // שורות כותרת עליונה ותחתונה שחוזרות בכל עמוד
  var JUNK = /^(דף|עמוד) *\d+ *מתוך|תאריך (הדפסה|חתימה)|מידע חסוי|^שם:|מספר זהות|מ\. ?זהות|^מ\.ר|^כתובת:|^(מס' )?טלפון|^עמוד שער|^\d+ עד \d+ מתוך \d+ רשומות|^about:blank|^שם (פרטי|משפחה|האב):/;
  function findSections(text) {
    var out = [], cur = null;
    text.split('\n').forEach(function (l) {
      var s = l.trim(), h = headOf(s);
      if (h) { cur = { head: h.head, key: h.key, text: h.rest }; out.push(cur); return; }
      if (/^(בברכה|בכבוד רב|חתימ|חתום|סיכום ביקור$|טלפון זימון)/.test(s)) { cur = null; return; }
      if (JUNK.test(s)) return;
      if (cur && s && cur.text.length < 1500) cur.text += (cur.text ? '\n' : '') + s;
    });
    return out.filter(function (x) { return x.text; });
  }

  // ---------- תרופות ----------
  var CUES = [
    ['stop', /(להפסיק|הפסקת|הפסקה|הופסק\S*|מופסק\S*|הפסיק\S*|לסיים|לגמילה מ|stop(?:ped)?\b|d\/c\b|discontinue\S*)/gi],
    ['up', /(העלאה|העלאת|עלי?יה (?:במינון|ל-)|להעלות|להעלאה|מעלים|הועל[הת]\S*|העלינו|להגדיל|הגדלת|הגדלה|הכפלת|increas\S*)/gi],
    ['down', /(הפחתה(?! (?:ב)?ה?(?:כאב|חרדה))|הפחתת(?! ה?(?:כאב|חרדה|תסמינ|סימפטומ))|להפחית|להפחתה|הופחת\S*|הורדה|הורדת|להוריד|מורידים|ירידה (?:במינון|הדרגתית|ל-)|צמצום|לצמצם|taper\S*|decrease\S*|reduce\S*)/gi],
    ['start', /(יחל(?![א-ת])|להחליף (?:ל|ב)|להתחיל|התחלת|התחלה|תחילת|הותחל\S*|התחיל\S*|להוסיף|הוספת|נוסיף|הוסף|ניסיון (?:טיפול )?(?:ב|עם)|start\b|add(?:ing)?\b)/gi],
    ['continue', /(להמשיך|המשך|ממשיכ?\S*|ימשיך|תמשיך|ללא שינוי|continue\b)/gi]
  ];
  var UNIT = '(mg|mcg|µg|ug|grams?|גרם|gr?|ml|iu|units?|מ"ג|מ\'ג|מג|מ""ג|מיליגרם|מק"ג|מקג|מיקרוגרם|יח\'?|יחידות|טיפות|מ"ל)';
  var NUM = '(\\d+(?:[.,]\\d+)?(?:-\\d+(?:[.,]\\d+)?)?(?: *\\/ *\\d+(?:[.,]\\d+)?)?)';
  function unit(u) {
    if (/mcg|µg|^ug|מק|מיקרו/i.test(u)) return 'мкг';
    if (/iu|unit|יח/i.test(u)) return 'ед.';
    if (/ml|מ"ל/i.test(u)) return 'мл';
    if (/טיפ/.test(u)) return 'капли';
    if (/^(gr?|grams?|גרם)$/i.test(u)) return 'г';
    return 'мг';
  }
  function doseIn(s) {
    var re = new RegExp(NUM + ' *-? *' + UNIT + '(?![A-Za-z])', 'gi'), m, list = [];
    while ((m = re.exec(s))) list.push({ v: m[1] + ' ' + unit(m[2]), at: m.index });
    if (!list.length) { re = new RegExp('(?:^|[^A-Za-z])(mg|mcg) *' + NUM, 'gi'); while ((m = re.exec(s))) list.push({ v: m[2] + ' ' + unit(m[1]), at: m.index }); }
    if (!list.length) { re = /(\d{1,2}(?:\.\d)?(?:-\d{1,2})?) *(?:tabs?|caps?|כדורים|כדור|טבליות)(?![A-Za-zא-ת])/gi; while ((m = re.exec(s))) list.push({ v: m[1] + ' табл.', at: m.index }); }
    return list;
  }
  function allNames(text) {
    var hits = [];
    DRUGS.forEach(function (name) {
      var latin = /^[A-Za-z]/.test(name);
      var re = latin ? new RegExp('(^|[^A-Za-z])(' + reEsc(name) + ')(?![A-Za-z])', 'gi') : new RegExp('(^|[^א-ת])[ובלמה]{0,2}-?(' + reEsc(name) + ')(?![א-ת\'])', 'g');
      var m;
      while ((m = re.exec(text))) { var at = m.index + m[0].length - m[2].length; hits.push({ name: name, at: at, end: at + m[2].length }); }
    });
    hits.sort(function (a, b) { return a.at - b.at || b.end - a.end; });
    return hits.filter(function (h, i) { return !i || h.at >= hits[i - 1].end; });
  }
  function findDrugs(text) {
    // טווחי רגישות לא נחשבים תרופות
    var skip = [], pos = 0, inAllergy = false;
    text.split('\n').forEach(function (l) {
      var h = headOf(l), end = pos + l.length;
      if (h) inAllergy = h.key === 'allergy';
      else if (!l.trim()) inAllergy = false;
      if (inAllergy || /(רגישות|אלרגי\S*) ל/.test(l)) skip.push([pos, end]);
      pos = end + 1;
    });
    var hits = allNames(text).filter(function (h) { return !skip.some(function (r) { return h.at >= r[0] && h.at < r[1]; }); });
    // תכשיר משולב: "A + B (Brand)" = תרופה אחת, בשם המסחרי
    hits = hits.filter(function (h, i) { return !hits[i + 1] || !/^ *\+ *[A-Za-z]+ *\( *$/.test(text.slice(h.end, hits[i + 1].at)); });
    var by = {}, order = [];
    // נקודה של קיצור (p.o.) לא סוגרת משפט
    var brk = /\n|;|\.(?=\s|$)/g, cuts = [0], m;
    while ((m = brk.exec(text))) {
      if (m[0] === '.' && /(^|[^A-Za-z])[A-Za-z]$/.test(text.slice(Math.max(0, m.index - 2), m.index))) continue;
      cuts.push(m.index + m[0].length);
    }
    cuts.push(text.length);
    hits.forEach(function (h, i) {
      var k = 0; while (cuts[k + 1] <= h.at) k++;
      var from = cuts[k], to = cuts[k + 1] === undefined ? text.length : cuts[k + 1];
      var prev = hits[i - 1], next = hits[i + 1];
      // שם גנרי בסוגריים מיד אחרי שם מסחרי = אותה תרופה
      // כולל הצורה "[GENERIC HCL] BRAND" בטבלאות מרשמים
      var PAIR = /^(?: *(?:HCL|XR|SR|CR))? *[(\/\]\[] *$/i;
      if (prev && h.at - prev.end <= 8 && PAIR.test(text.slice(prev.end, h.at))) return;
      var rEnd = Math.min(to, next ? next.at : to);
      if (next && PAIR.test(text.slice(h.end, next.at))) rEnd = Math.min(to, hits[i + 2] ? hits[i + 2].at : to);
      var lStart = Math.max(from, prev ? prev.end : from);
      var right = text.slice(h.end, rEnd), left = text.slice(lStart, h.at);
      var doses = doseIn(right), dose = '';
      if (doses.length) {
        // "מ-X ל-Y": המינון החדש הוא האחרון
        dose = doses.length > 1 && /(^|[^א-ת])(ל|עד)-? *\d/.test(right) ? doses[1].v : doses[0].v;
        var to2 = /(?:^|[^א-ת])ל-? *(\d+(?:[.,]\d+)?)/.exec(right);
        if (to2 && /מ-? *\d/.test(right)) dose = to2[1].replace(',', '.') + ' ' + dose.split(' ').slice(1).join(' ');
      } else { var dl = doseIn(left); if (dl.length && left.length - dl[dl.length - 1].at < 18) dose = dl[dl.length - 1].v; }
      if (NEEDS_DOSE[h.name] && !dose) return;
      if (/(מומחה|מרפאת|ייעוץ) *$/.test(left)) return; // שם של שירות, לא תרופה
      // סימן השינוי: הקרוב ביותר לפני השם, ואם אין - הראשון אחריו
      var change = '', bestAt = -1;
      CUES.forEach(function (c) { c[1].lastIndex = 0; var x, ctx = text.slice(from, h.at); while ((x = c[1].exec(ctx))) if (x.index > bestAt) { bestAt = x.index; change = c[0]; } });
      var bestR = 1e9, after = '';
      CUES.forEach(function (c) { c[1].lastIndex = 0; var x = c[1].exec(right); if (x && x.index < bestR) { bestR = x.index; after = c[0]; } });
      if (after && (!change || (change === 'continue' && after !== 'continue'))) change = after;
      var key = h.name.toLowerCase(), cur = by[key];
      if (!cur) { by[key] = { name: h.name, dose: dose, change: change }; order.push(key); }
      else {
        // אזכור מאוחר (המלצות) גובר
        if (change && (change !== 'continue' || !cur.change)) { cur.change = change; if (dose) cur.dose = dose; }
        else if (dose && (change || !cur.change || !cur.dose)) cur.dose = dose;
      }
    });
    return order.map(function (k) { return by[k]; });
  }

  // ---------- סוג המסמך ----------
  var KIND = {
    psychiatry: [[/פסיכיאטר|psychiatr/gi, 4], [/(סטטוס|מצב) (מנטלי|נפשי)|אובדנ|אפקט|תוכן (ה)?חשיבה|מהלך (ה)?חשיבה|שיפוט ותובנה/g, 2], [/בריאות הנפש/g, 2]],
    psychology: [[/פסיכולוג|פסיכותרפי|psycholog/gi, 3], [/טיפול (פסיכולוגי|נפשי עם|רגשי|בשיחות|דינמי|קוגניטיבי)|עו"ס|עובד\S* סוציאלי|CBT|EMDR|Somatic/g, 3], [/(ה)?מטופל\S* (שיתף|סיפר|תיאר)|בפגישה|בחדר הטיפול|משימות בית|שיעורי בית|מטרות (ה)?טיפול/g, 2]],
    physical: [[/אורתופד|נוירולוג|פיזיותרפ|רפואת (ה)?משפחה|כירורג|קרדיולוג|גסטרו|עיניים|אא"ג|אף אוזן|ראומטולוג|אורולוג|עור|שינה|מרפאת כאב/g, 3], [/MRI|CT|US|צילום|רנטגן|הדמיה|בדיקה גופנית|טווח(י)? תנועה|ניתוח|שבר|גיד|מפרק|עמוד שדרה|לחץ דם|דופק|בדיקות דם|ראייה|רשתית/g, 1]]
  };
  // מסמך מנהלי (הפניה, התחייבות, פרוטוקול ועדה) אינו ביקור אצל מטפל
  var ADMIN = /מס' הפניה|פרטי הזכאי|הצעת תוכנית לטיפול|פרוטוקול ועדה|כתב התחייבות|טופס התחייבות/;
  function typeScores(text) {
    var head = text.slice(0, 500), sign = text.slice(-300), score = {};
    Object.keys(KIND).forEach(function (k) {
      score[k] = 0;
      KIND[k].forEach(function (r) {
        score[k] += Math.min((text.match(r[0]) || []).length, 3) * r[1] + ((head.match(r[0]) || []).length ? r[1] * 2 : 0) + ((sign.match(r[0]) || []).length ? r[1] : 0);
      });
    });
    return score;
  }
  function findType(text) {
    if (ADMIN.test(text.slice(0, 900))) return 'other';
    var score = typeScores(text);
    var best = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; })[0];
    return score[best] >= 3 ? best : 'other';
  }

  // ---------- מה הוחלט / מתי הלאה / מטרות / משימות ----------
  function join(sections, keys) {
    return sections.filter(function (s) { return keys.indexOf(s.key) >= 0; }).map(function (s) { return s.text; }).join('\n').slice(0, 800).trim();
  }
  var WHEN = '(?:בעוד|תוך|כעבור|אחרי|לאחר|בתוך|ל?עוד) *(?:כ-? *)?(?:\\d{1,2}(?: *- *\\d{1,2})? *)?(?:חודשיים|חודשים|חודש|שבועיים|שבועות|שבוע|ימים|שנה|חצי שנה|שלושה חודשים)';
  function findNext(text, sections) {
    var re = new RegExp('(?:מעקב|בי?קורת|פגישה|תור|לחזור|הערכה חוזרת|להגיע)[^\\n.;]{0,40}?(?:' + WHEN + '|בתאריך *[\\d.\\/\\-]+|ב-? *\\d{1,2}[.\\/]\\d{1,2}(?:[.\\/]\\d{2,4})?|פעם ב[^\\n.;,]{2,20}|(?:על )?פי (?:ה)?צורך)[^\\n.;]{0,20}');
    var m = re.exec(text);
    if (m) return m[0].trim();
    var s = join(sections, ['next']);
    return s ? s.split('\n')[0].slice(0, 120) : '';
  }
  function items(sections, key) {
    var out = [];
    sections.filter(function (s) { return s.key === key; }).forEach(function (s) {
      s.text.split(/\n|;/).forEach(function (l) {
        var t = l.replace(/^ *(?:[•*\-▪■]|\d{1,2}[.)]|[א-ח][.)]) */, '').trim();
        if (t.length > 2 && out.length < 10) out.push(t.slice(0, 160));
      });
    });
    return out;
  }

  function extract(text) {
    text = normalize(text);
    var sections = findSections(text), type = findType(text);
    var decided = join(sections, ['plan']) || join(sections, ['summary']);
    return {
      type: type, date: findDate(text), doctor: findDoctor(text), drugs: findDrugs(text),
      sections: sections.map(function (s) { return { head: s.head, text: s.text }; }),
      decided: decided, next: findNext(text, sections),
      goals: items(sections, 'goals'), tasks: items(sections, 'tasks')
    };
  }

  // ---------- סידור מסמכים: אזור ותאריך (כללים בלבד, בלי רשת) ----------
  var AREAS = [['guf', 'Тело', '01-Тело'], ['nefesh', 'Психика', '02-Психика'], ['vaadot', 'Комиссии и отдел реабилитации', '03-Комиссии-и-отдел-реабилитации'], ['trufot', 'Лекарства и рецепты', '04-Лекарства-и-рецепты'], ['iyun', 'Для ознакомления', '05-Для-ознакомления']];
  var VAADOT = /ועד(?:ה|ות) רפואי(?:ת|ות)|אגף (?:ה)?שיקום|קצין (?:ה)?תגמולים|אחוזי (?:ה)?נכות|דרגת (?:ה)?נכות|ערעור|התחייבות|משרד הביטחון|(?:ה)?ביטוח (?:ה)?לאומי/;
  var RX = /מרשם|prescription|ניפוק|בית (?:ה)?מרקחת/i;
  // בשם קובץ בלי טקסט: רק מילה חד-משמעית
  var BY_NAME = [['vaadot', /ועדה|ועדות/], ['trufot', /מרשם|prescription/i], ['guf', /(?:^|[^A-Za-z])MRI(?![A-Za-z])/i], ['nefesh', /פסיכיאטר|psychiatr/i]];
  function result(area, score, why) { return { area: area, score: score, why: why || '' }; }
  function firstWord(text, rules) {
    var best = null;
    rules.forEach(function (r) {
      var m = text.match(r[0]);
      if (m && (!best || r[1] > best[1])) best = [m[0], r[1]];
    });
    return best ? best[0] : '';
  }
  function classify(text, fileName) {
    var t = normalize(text), name = normalize(String(fileName || '').replace(/\.[A-Za-z0-9]{1,5}$/, '').replace(/[_.\-]+/g, ' '));
    var m = ADMIN.exec(t.slice(0, 900)) || VAADOT.exec(t.slice(0, 900)) || VAADOT.exec(name) || ADMIN.exec(name);
    if (m) return result('vaadot', 10, m[0]);
    if (t.replace(/\s/g, '').length < 25) {
      for (var i = 0; i < BY_NAME.length; i++) if ((m = BY_NAME[i][1].exec(name))) return result(BY_NAME[i][0], 3, m[0].replace(/^[^A-Za-zא-ת]+/, ''));
      return result('iyun', 0, '');
    }
    if ((m = RX.exec(t.slice(0, 200).replace(/(?:ללא|בלי) מרשם/g, '')))) return result('trufot', 8, m[0]);
    var drugs = findDrugs(t);
    if (drugs.length >= 3 && !findSections(t).some(function (x) { return x.key !== 'meds' && x.key !== 'allergy'; })) return result('trufot', 6, drugs[0].name);
    var sc = typeScores(t), mind = Math.max(sc.psychiatry, sc.psychology), body = sc.physical;
    var top = Math.max(mind, body), low = Math.min(mind, body);
    if (top < 3 || (low >= 3 && low >= top * 0.75)) return result('iyun', top, '');
    if (body > mind) return result('guf', body, firstWord(t, KIND.physical));
    return result('nefesh', mind, firstWord(t, KIND[sc.psychiatry >= sc.psychology ? 'psychiatry' : 'psychology']));
  }
  // תאריך מתוך שם הקובץ: 2031-03-01, 20310301 (גם IMG_...), 01.03.31
  function dateFromName(name) {
    var s = String(name || ''), m, d;
    var tries = [
      [/(^|\D)(20\d{2})([-_. ])(\d{1,2})\3(\d{1,2})(?!\d)/, function (x) { return mkDate(x[5], x[4], x[2]); }],
      [/(^|\D)(20\d{2})(\d{2})(\d{2})(?!\d)/, function (x) { return mkDate(x[4], x[3], x[2]); }],
      [/(^|\D)(\d{1,2})([-_.])(\d{1,2})\3(20\d{2}|\d{2})(?!\d)/, function (x) { return mkDate(x[2], x[4], x[5]); }]
    ];
    for (var i = 0; i < tries.length; i++) if ((m = tries[i][0].exec(s)) && (d = tries[i][1](m))) return d;
    return '';
  }
  // שרשרת: מהמסמך, משם הקובץ, מזמן הקובץ (משוער). זמן קובץ של "עכשיו" הוא זמן הבחירה בטלפון, לא תאריך
  function pickDate(text, fileName, lastModified, now) {
    var d = findDate(normalize(text));
    if (d) return { date: d, dateSrc: 'doc' };
    if ((d = dateFromName(fileName))) return { date: d, dateSrc: 'name' };
    if (lastModified && Math.abs((now || Date.now()) - lastModified) > 5 * 60000) {
      var x = new Date(lastModified);
      if ((d = mkDate(x.getDate(), x.getMonth() + 1, x.getFullYear()))) return { date: d, dateSrc: 'file' };
    }
    return { date: '', dateSrc: '' };
  }

  var api = { AREAS: AREAS, classify: classify, dateFromName: dateFromName, pickDate: pickDate, extract: extract, fixRtl: fixRtl, normalize: normalize, DRUGS: DRUGS, HEADMAP: HEADMAP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else (root.TR = root.TR || {}).k = api;
})(typeof window !== 'undefined' ? window : this);
