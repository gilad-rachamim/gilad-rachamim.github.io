/* גל 48 קבוצה a: מחוללי תפילה (מבחן, הצלחה, רפואה שלמה). הפסוקים והנוסחים נלקחו מספריא. */
(function () {
  'use strict';
  var V = {
 "p119_34": {
  "s": "Psalms 119:34",
  "t": "הֲבִינֵנִי וְאֶצְּרָה תוֹרָתֶךָ וְאֶשְׁמְרֶנָּה בְכׇל־לֵב:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.119.34"
 },
 "p119_66": {
  "s": "Psalms 119:66",
  "t": "טוּב טַעַם וָדַעַת לַמְּדֵנִי כִּי בְמִצְוֺתֶיךָ הֶאֱמָנְתִּי:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.119.66"
 },
 "p90": {
  "s": "Psalms 90:17",
  "t": "וִיהִי נֹעַם אֲדֹנָי אֱלֹהֵינוּ עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנָה עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנֵהוּ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.90.17"
 },
 "p118": {
  "s": "Psalms 118:25",
  "t": "אָנָּא יי הוֹשִׁיעָה נָּא אָנָּא יי הַצְלִיחָה נָּא:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.118.25"
 },
 "mi16": {
  "s": "Proverbs 16:3",
  "t": "גֹּל אֶל־יי מַעֲשֶׂיךָ וְיִכֹּנוּ מַחְשְׁבֹתֶיךָ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Proverbs.16.3"
 },
 "mi2": {
  "s": "Proverbs 2:6",
  "t": "כִּי־יי יִתֵּן חׇכְמָה מִפִּיו דַּעַת וּתְבוּנָה:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Proverbs.2.6"
 },
 "gen24": {
  "s": "Genesis 24:12 (Eliezer's prayer)",
  "t": "וַיֹּאמַר יי אֱלֹהֵי אֲדֹנִי אַבְרָהָם הַקְרֵה־נָא לְפָנַי הַיּוֹם וַעֲשֵׂה־חֶסֶד עִם אֲדֹנִי אַבְרָהָם:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Genesis.24.12"
 },
 "gen39": {
  "s": "Genesis 39:3 (about Joseph)",
  "t": "וַיַּרְא אֲדֹנָיו כִּי יי אִתּוֹ וְכֹל אֲשֶׁר־הוּא עֹשֶׂה יי מַצְלִיחַ בְּיָדוֹ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Genesis.39.3"
 },
 "neh": {
  "s": "Nehemiah 1:11",
  "t": "אָנָּא אֲדֹנָי תְּהִי נָא אׇזְנְךָ־קַשֶּׁבֶת אֶל־תְּפִלַּת עַבְדְּךָ וְאֶל־תְּפִלַּת עֲבָדֶיךָ הַחֲפֵצִים לְיִרְאָה אֶת־שְׁמֶךָ וְהַצְלִיחָה־נָּא לְעַבְדְּךָ הַיּוֹם וּתְנֵהוּ לְרַחֲמִים לִפְנֵי הָאִישׁ הַזֶּה וַאֲנִי הָיִיתִי מַשְׁקֶה לַמֶּלֶךְ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Nehemiah.1.11"
 },
 "p128": {
  "s": "Psalms 128:2",
  "t": "יְגִיעַ כַּפֶּיךָ כִּי תֹאכֵל אַשְׁרֶיךָ וְטוֹב לָךְ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.128.2"
 },
 "dt28": {
  "s": "Deuteronomy 28:8",
  "t": "יְצַו יי אִתְּךָ אֶת־הַבְּרָכָה בַּאֲסָמֶיךָ וּבְכֹל מִשְׁלַח יָדֶךָ וּבֵרַכְךָ בָּאָרֶץ אֲשֶׁר־יי אֱלֹהֶיךָ נֹתֵן לָךְ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Deuteronomy.28.8"
 },
 "p37": {
  "s": "Psalms 37:5",
  "t": "גּוֹל עַל־יי דַּרְכֶּךָ וּבְטַח עָלָיו וְהוּא יַעֲשֶׂה:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.37.5"
 },
 "jo17": {
  "s": "Joshua 1:7",
  "t": "רַק חֲזַק וֶאֱמַץ מְאֹד לִשְׁמֹר לַעֲשׂוֹת כְּכׇל־הַתּוֹרָה אֲשֶׁר צִוְּךָ מֹשֶׁה עַבְדִּי אַל־תָּסוּר מִמֶּנּוּ יָמִין וּשְׂמֹאול לְמַעַן תַּשְׂכִּיל בְּכֹל אֲשֶׁר תֵּלֵךְ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Joshua.1.7"
 },
 "p121": {
  "s": "Psalms 121",
  "t": "שִׁיר לַמַּעֲלוֹת אֶשָּׂא עֵינַי אֶל־הֶהָרִים מֵאַיִן יָבֹא עֶזְרִי׃ עֶזְרִי מֵעִם יי עֹשֵׂה שָׁמַיִם וָאָרֶץ׃ אַל־יִתֵּן לַמּוֹט רַגְלֶךָ אַל־יָנוּם שֹׁמְרֶךָ׃ הִנֵּה לֹא־יָנוּם וְלֹא יִישָׁן שׁוֹמֵר יִשְׂרָאֵל׃ יי שֹׁמְרֶךָ יי צִלְּךָ עַל־יַד יְמִינֶךָ׃ יוֹמָם הַשֶּׁמֶשׁ לֹא־יַכֶּכָּה וְיָרֵחַ בַּלָּיְלָה׃ יי יִשְׁמׇרְךָ מִכׇּל־רָע יִשְׁמֹר אֶת־נַפְשֶׁךָ׃ יי יִשְׁמׇר־צֵאתְךָ וּבוֹאֶךָ מֵעַתָּה וְעַד־עוֹלָם:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.121"
 },
 "p20": {
  "s": "Psalms 20:5–6",
  "t": "יִתֶּן־לְךָ כִלְבָבֶךָ וְכׇל־עֲצָתְךָ יְמַלֵּא׃ נְרַנְּנָה בִּישׁוּעָתֶךָ וּבְשֵׁם־אֱלֹהֵינוּ נִדְגֹּל יְמַלֵּא יי כׇּל־מִשְׁאֲלוֹתֶיךָ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.20.5-6"
 },
 "p1": {
  "s": "Psalms 1:3",
  "t": "וְהָיָה כְּעֵץ שָׁתוּל עַל־פַּלְגֵי־מָיִם אֲשֶׁר פִּרְיוֹ יִתֵּן בְּעִתּוֹ וְעָלֵהוּ לֹא־יִבּוֹל וְכֹל אֲשֶׁר־יַעֲשֶׂה יַצְלִיחַ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.1.3"
 },
 "chr": {
  "s": "1 Chronicles 4:10 (the prayer of Jabez)",
  "t": "וַיִּקְרָא יַעְבֵּץ לֵאלֹהֵי יִשְׂרָאֵל לֵאמֹר אִם־בָּרֵךְ תְּבָרְכֵנִי וְהִרְבִּיתָ אֶת־גְּבוּלִי וְהָיְתָה יָדְךָ עִמִּי וְעָשִׂיתָ מֵּרָעָה לְבִלְתִּי עׇצְבִּי וַיָּבֵא אֱלֹהִים אֵת אֲשֶׁר־שָׁאָל:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/I_Chronicles.4.10"
 },
 "num12": {
  "s": "Numbers 12:13",
  "t": "וַיִּצְעַק מֹשֶׁה אֶל־יי לֵאמֹר אֵל נָא רְפָא נָא לָהּ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Numbers.12.13"
 },
 "jer17": {
  "s": "Jeremiah 17:14",
  "t": "רְפָאֵנִי יי וְאֵרָפֵא הוֹשִׁיעֵנִי וְאִוָּשֵׁעָה כִּי תְהִלָּתִי אָתָּה:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Jeremiah.17.14"
 },
 "p6": {
  "s": "Psalms 6:3",
  "t": "חׇנֵּנִי יי כִּי אֻמְלַל־אָנִי רְפָאֵנִי יי כִּי נִבְהֲלוּ עֲצָמָי:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.6.3"
 },
 "p30": {
  "s": "Psalms 30:3",
  "t": "יי אֱלֹהָי שִׁוַּעְתִּי אֵלֶיךָ וַתִּרְפָּאֵנִי:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.30.3"
 },
 "p103": {
  "s": "Psalms 103:2–4",
  "t": "בָּרְכִי נַפְשִׁי אֶת־יי וְאַל־תִּשְׁכְּחִי כׇּל־גְּמוּלָיו׃ הַסֹּלֵחַ לְכׇל־עֲוֺנֵכִי הָרֹפֵא לְכׇל־תַּחֲלוּאָיְכִי׃ הַגּוֹאֵל מִשַּׁחַת חַיָּיְכִי הַמְעַטְּרֵכִי חֶסֶד וְרַחֲמִים:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.103.2-4"
 },
 "p41": {
  "s": "Psalms 41:4",
  "t": "יי יִסְעָדֶנּוּ עַל־עֶרֶשׂ דְּוָי כׇּל־מִשְׁכָּבוֹ הָפַכְתָּ בְחׇלְיוֹ:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Psalms.41.4"
 },
 "nech": {
  "s": "Berakhot 28b, the prayer of Rabbi Nechunya ben HaKanah on entering the study hall",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהַי שֶׁלֹּא יֶאֱרַע דְּבַר תַּקָּלָה עַל יָדִי, וְלֹא אֶכָּשֵׁל בִּדְבָר הֲלָכָה, וְיִשְׂמְחוּ בִּי חֲבֵרַי, וְלֹא אוֹמַר עַל טָמֵא טָהוֹר, וְלֹא עַל טָהוֹר טָמֵא. וְלֹא יִכָּשְׁלוּ חֲבֵרַי בִּדְבַר הֲלָכָה, וְאֶשְׂמַח בָּהֶם	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Berakhot.28b.4"
 },
 "nechOut": {
  "s": "Berakhot 28b, thanksgiving on leaving (opening sentence)",
  "t": "מוֹדֶה אֲנִי לְפָנֶיךָ יי אֱלֹהַי שֶׁשַּׂמְתָּ חֶלְקִי מִיּוֹשְׁבֵי בֵּית הַמִּדְרָשׁ וְלֹא שַׂמְתָּ חֶלְקִי מִיּוֹשְׁבֵי קְרָנוֹת.	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Berakhot.28b.5"
 },
 "tipul": {
  "s": "Berakhot 60a, before bloodletting",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהַי שֶׁיְּהֵא עֵסֶק זֶה לִי לִרְפוּאָה, וּתְרַפְּאֵנִי. כִּי אֵל רוֹפֵא נֶאֱמָן אָתָּה וּרְפוּאָתְךָ אֱמֶת, לְפִי שֶׁאֵין דַּרְכָּן שֶׁל בְּנֵי אָדָם לְרַפּאוֹת אֶלָּא שֶׁנָּהֲגוּ	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Berakhot.60a.28"
 },
 "daat": {
  "s": "Siddur Ashkenaz, the \"Atah Chonen\" blessing of the Amidah, without the closing formula",
  "t": "אַתָּה חוֹנֵן לְאָדָם דַּעַת וּמְלַמֵּד לֶאֱנוֹשׁ בִּינָה: חָנֵּנוּ מֵאִתְּךָ דֵּעָה בִּינָה וְהַשְׂכֵּל:	⟪\"t\":⟫",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Amidah%2C_Knowledge"
 }
};
  var R = {
 "open": "רְפָאֵנוּ יי וְנֵרָפֵא הוֹשִׁיעֵנוּ וְנִוָּשֵׁעָה כִּי תְהִלָּתֵנוּ אָתָּה וְהַעֲלֵה רְפוּאָה שְׁלֵמָה לְכָל מַכּוֹתֵינוּ",
 "ask": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ וֵאלֹהֵי אֲבוֹתֵינוּ שֶׁתִּשְׁלַח מְהֵרָה רְפוּאָה שְׁלֵמָה מִן הַשָּׁמַיִם, רְפוּאַת הַנֶּפֶשׁ וּרְפוּאַת הַגּוּף,	⟪\"ask\":⟫",
 "mid": "בְּתוֹךְ שְׁאָר חוֹלֵי יִשְׂרָאֵל:	⟪\"mid\":⟫",
 "end": "כִּי אֵל מֶלֶךְ רוֹפֵא נֶאֱמָן וְרַחֲמָן אָתָּה: בָּרוּךְ אַתָּה יי רוֹפֵא חוֹלֵי עַמּוֹ יִשְׂרָאֵל:	⟪\"end\":⟫",
 "s": "Siddur Ashkenaz, the \"Refa'enu\" blessing",
 "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Amidah%2C_Healing"
};
  function clean(s) { return String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function verse(k) { return { t: V[k].t, s: V[k].s, u: V[k].u }; }
  function own(t) { return { t: t, s: 'A request in your own words', own: true }; }
  function who(name, parent, g) {
    name = clean(name); parent = clean(parent);
    if (!name) return '';
    return name + (parent ? (g === 'f' ? ' bat ' : ' ben ') + parent : '');
  }

  function mivchan(o) {
    o = o || {};
    var f = o.g === 'f', w = who(o.name, o.parent, o.g), sub = clean(o.subject);
    if (o.length === 'after') {
      return { title: 'Thanksgiving after the test', parts: [verse('nechOut'),
        own('Master of the universe, thank You for the strength to study and to be tested' + (sub ? ' in ' + sub : '') + '. Help me accept the result wholeheartedly, and keep learning with joy.')] };
    }
    var ask = own('Master of the universe, I' + (w ? ' ' + w : '') + ', ' + (f ? 'am taking' : 'am taking') + ' a test today' + (sub ? ' in ' + sub : '') +
      '. I have done my part in studying. Give me calm, so that I understand the questions, remember what I learned and answer honestly. And whatever does not depend on me, I ' + (f ? 'leave' : 'leave') + ' in Your hands.');
    var parts = o.length === 'full'
      ? [verse('daat'), verse('nech'), verse('p119_34'), verse('p119_66'), verse('mi16'), ask, verse('p118')]
      : [verse('p119_66'), ask, verse('p118')];
    return { title: 'Prayer for success on a test' + (w ? ' – ' + w : ''), parts: parts };
  }

  var AREAS = {
    klali: { n: 'General request', k: ['p20', 'p1', 'chr'], a: 'in everything I turn to today' },
    yom: { n: 'Morning of a big day', k: ['gen24', 'p90'], a: 'on the important day ahead of me' },
    avoda: { n: 'Work and interview', k: ['neh', 'gen39', 'p128'], a: 'at work, in my conversations and in the interview ahead of me' },
    esek: { n: 'Business and venture', k: ['dt28', 'mi16', 'p118'], a: 'in my business and in all my undertakings' },
    derech: { n: 'New path', k: ['p37', 'jo17', 'p121'], a: 'on the new path I am starting' }
  };
  function hatzlacha(o) {
    o = o || {};
    var f = o.g === 'f', key = AREAS[o.area] ? o.area : 'klali', ar = AREAS[key], w = who(o.name, o.parent, o.g);
    var where = f ? ar.a.replace('I am starting', 'I am starting') : ar.a;
    var ask = own('Master of the universe, I' + (w ? ' ' + w : '') + ' ' + (f ? 'ask' : 'ask') + ' You for success ' + where +
      '. Give me good counsel, the right words and honesty, so that my success does not harm anyone else, and may I know how to thank You for every good thing.');
    return { title: 'Prayer for success – ' + ar.n, parts: ar.k.map(verse).concat([ask]) };
  }

  function line(p) {
    var f = p.g === 'f', n = clean(p.name), m = clean(p.mother);
    return (f ? 'לַחוֹלָה ' : 'לַחוֹלֶה ') + n + (m ? (f ? ' בַּת 	⟪rn (f ? \'לַחוֹלָה \' : \'לַחוֹלֶה \') + n + (m ? (f ?⟫' : ' בֶּן 	⟪חוֹלָה \' : \'לַחוֹלֶה \') + n + (m ? (f ? \' בַּת \' :⟫') + m : '');
  }
  function insertion(list) {
    var names = (list || []).filter(function (p) { return clean(p.name); }).slice(0, 5);
    if (!names.length) names = [{ name: 'פלוני', mother: 'פלונית', g: 'm' }];
    return R.ask + ' ' + names.map(line).join(', וְ') + ', ' + R.mid;
  }
  function refua(o) {
    o = o || {};
    var mode = o.mode || 'bakasha';
    var siddur = function (t) { return { t: t, s: R.s, u: R.u }; };
    if (mode === 'amida') {
      return { title: 'The Refa\'enu blessing with the sick person\'s name', parts: [siddur(R.open + ' ' + insertion(o.list) + ' ' + R.end)] };
    }
    if (mode === 'tipul') {
      return { title: 'Before medical treatment', parts: [verse('tipul'), verse('p121'), verse('jer17')] };
    }
    return { title: 'Prayer for a complete recovery', parts: [verse('p6'), verse('p30'), siddur(insertion(o.list)), verse('p103'), verse('num12')] };
  }

  var MAKE = { mivchan: mivchan, hatzlacha: hatzlacha, refua: refua };
  function text(r) {
    return r.title + '\n\n' + r.parts.map(function (p) { return p.t + '\n(' + p.s + ')'; }).join('\n\n');
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function html(r) {
    return '<h3>' + esc(r.title) + '</h3>' + r.parts.map(function (p) {
      return '<p class="g48a-t">' + esc(p.t) + '</p><p class="g48a-s">' + (p.u ? '<a href="' + esc(p.u) + '" rel="noopener" target="_blank">' + esc(p.s) + '</a>' : esc(p.s)) + '</p>';
    }).join('');
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { V: V, R: R, AREAS: AREAS, mivchan: mivchan, hatzlacha: hatzlacha, refua: refua, insertion: insertion, text: text, html: html };
  }
  if (typeof document === 'undefined') return;

  function ev(n, p) { if (window.kelimEv) window.kelimEv(n, p); }
  function copy(t, btn) {
    if (window.kelimCopy) window.kelimCopy(t, btn, 'Copied ✓');
    else if (navigator.clipboard) navigator.clipboard.writeText(t);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-g48]'), function (root) {
    var kind = root.getAttribute('data-g48');
    if (!MAKE[kind]) return;
    var sheet = root.querySelector('[data-g48-sheet]');
    var state = { area: 'klali', length: 'short', mode: 'bakasha' }, result;
    function val(sel) { var el = root.querySelector(sel); return el ? el.value : ''; }
    function read() {
      var o = { area: state.area, length: state.length, mode: state.mode,
        name: val('[data-g48-name]'), parent: val('[data-g48-parent]'), subject: val('[data-g48-subject]'), g: val('[data-g48-g]') };
      if (kind === 'refua') {
        o.list = Array.prototype.map.call(root.querySelectorAll('[data-g48-row]'), function (row) {
          return { name: row.querySelector('[data-g48-n]').value, mother: row.querySelector('[data-g48-m]').value, g: row.querySelector('[data-g48-sex]').value };
        });
      }
      return o;
    }
    function draw() { result = MAKE[kind](read()); sheet.innerHTML = html(result); }
    root.addEventListener('input', draw);
    root.addEventListener('change', draw);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      ['area', 'length', 'mode'].forEach(function (k) {
        if (b.hasAttribute('data-g48-' + k)) {
          state[k] = b.getAttribute('data-g48-' + k);
          Array.prototype.forEach.call(root.querySelectorAll('[data-g48-' + k + ']'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          draw();
        }
      });
      if (b.hasAttribute('data-g48-add')) {
        var rows = root.querySelectorAll('[data-g48-row]');
        if (rows.length < 5) {
          var c = rows[rows.length - 1].cloneNode(true);
          Array.prototype.forEach.call(c.querySelectorAll('input'), function (i) { i.value = ''; });
          rows[rows.length - 1].parentNode.appendChild(c);
        }
        if (rows.length >= 4) b.hidden = true;
      }
      if (b.hasAttribute('data-g48-copy')) { copy(text(result), b); ev('g48_copy', { tool: kind }); }
      if (b.hasAttribute('data-g48-wa')) {
        var msg = text(result) + '\n\nhttps://hakelim.com' + location.pathname;
        ev('g48_share', { tool: kind });
        if (navigator.share) navigator.share({ text: msg }).catch(function () {});
        else window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      }
      if (b.hasAttribute('data-g48-print')) { ev('g48_print', { tool: kind }); window.print(); }
    });
    draw();
  });
})();
