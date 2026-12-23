/* גל 48, קבוצה b: תפילה לפרנסה, לשלום בית ועל הילדים. הפסוקים והנוסחים נלקחו מספריא (נוסח מנוקד, בלי טעמים). */
(function (root) {
  'use strict';

  var T = /*DATA*/{
 "ps145": {
  "s": "תהלים קמה, טו-טז",
  "u": "https://www.sefaria.org/Psalms.145.15-16",
  "t": "עֵינֵי־כֹל אֵלֶיךָ יְשַׂבֵּרוּ וְאַתָּה נוֹתֵן־לָהֶם אֶת־אׇכְלָם בְּעִתּוֹ׃ פּוֹתֵחַ אֶת־יָדֶךָ וּמַשְׂבִּיעַ לְכׇל־חַי רָצוֹן׃"
 },
 "ps23": {
  "s": "תהלים כג",
  "u": "https://www.sefaria.org/Psalms.23",
  "t": "מִזְמוֹר לְדָוִד יי רֹעִי לֹא אֶחְסָר׃ בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃ נַפְשִׁי יְשׁוֹבֵב יַנְחֵנִי בְמַעְגְּלֵי־צֶדֶק לְמַעַן שְׁמוֹ׃ גַּם כִּי־אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא־אִירָא רָע כִּי־אַתָּה עִמָּדִי שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ הֵמָּה יְנַחֲמֻנִי׃ תַּעֲרֹךְ לְפָנַי שֻׁלְחָן נֶגֶד צֹרְרָי דִּשַּׁנְתָּ בַשֶּׁמֶן רֹאשִׁי כּוֹסִי רְוָיָה׃ אַךְ טוֹב וָחֶסֶד יִרְדְּפוּנִי כׇּל־יְמֵי חַיָּי וְשַׁבְתִּי בְּבֵית־יי לְאֹרֶךְ יָמִים׃"
 },
 "deut28": {
  "s": "דברים כח, יב",
  "u": "https://www.sefaria.org/Deuteronomy.28.12",
  "t": "יִפְתַּח יי לְךָ אֶת־אוֹצָרוֹ הַטּוֹב אֶת־הַשָּׁמַיִם לָתֵת מְטַר־אַרְצְךָ בְּעִתּוֹ וּלְבָרֵךְ אֵת כׇּל־מַעֲשֵׂה יָדֶךָ וְהִלְוִיתָ גּוֹיִם רַבִּים וְאַתָּה לֹא תִלְוֶה׃"
 },
 "ps55": {
  "s": "תהלים נה, כג",
  "u": "https://www.sefaria.org/Psalms.55.23",
  "t": "הַשְׁלֵךְ עַל־יי יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ לֹא־יִתֵּן לְעוֹלָם מוֹט לַצַּדִּיק׃"
 },
 "mishlei10": {
  "s": "משלי י, כב",
  "u": "https://www.sefaria.org/Proverbs.10.22",
  "t": "בִּרְכַּת יי הִיא תַעֲשִׁיר וְלֹא־יוֹסִף עֶצֶב עִמָּהּ׃"
 },
 "ps90": {
  "s": "תהלים צ, יז",
  "u": "https://www.sefaria.org/Psalms.90.17",
  "t": "וִיהִי נֹעַם אֲדֹנָי אֱלֹהֵינוּ עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנָה עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנֵהוּ׃"
 },
 "ps34": {
  "s": "תהלים לד, י-יא",
  "u": "https://www.sefaria.org/Psalms.34.10-11",
  "t": "יְראוּ אֶת־יי קְדֹשָׁיו כִּי־אֵין מַחְסוֹר לִירֵאָיו׃ כְּפִירִים רָשׁוּ וְרָעֵבוּ וְדֹרְשֵׁי יי לֹא־יַחְסְרוּ כׇל־טוֹב׃"
 },
 "ps128": {
  "s": "תהלים קכח",
  "u": "https://www.sefaria.org/Psalms.128",
  "t": "שִׁיר הַמַּעֲלוֹת אַשְׁרֵי כׇּל־יְרֵא יי הַהֹלֵךְ בִּדְרָכָיו׃ יְגִיעַ כַּפֶּיךָ כִּי תֹאכֵל אַשְׁרֶיךָ וְטוֹב לָךְ׃ אֶשְׁתְּךָ כְּגֶפֶן פֹּרִיָּה בְּיַרְכְּתֵי בֵיתֶךָ בָּנֶיךָ כִּשְׁתִלֵי זֵיתִים סָבִיב לְשֻׁלְחָנֶךָ׃ הִנֵּה כִי־כֵן יְבֹרַךְ גָּבֶר יְרֵא יי׃ יְבָרֶכְךָ יי מִצִּיּוֹן וּרְאֵה בְּטוּב יְרוּשָׁלִָם כֹּל יְמֵי חַיֶּיךָ׃ וּרְאֵה־בָנִים לְבָנֶיךָ שָׁלוֹם עַל־יִשְׂרָאֵל׃"
 },
 "mishlei15": {
  "s": "משלי טו, א",
  "u": "https://www.sefaria.org/Proverbs.15.1",
  "t": "מַעֲנֶה־רַּךְ יָשִׁיב חֵמָה וּדְבַר־עֶצֶב יַעֲלֶה־אָף׃"
 },
 "shir8": {
  "s": "שיר השירים ח, ז",
  "u": "https://www.sefaria.org/Song_of_Songs.8.7",
  "t": "מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת־הָאַהֲבָה וּנְהָרוֹת לֹא יִשְׁטְפוּהָ אִם־יִתֵּן אִישׁ אֶת־כׇּל־הוֹן בֵּיתוֹ בָּאַהֲבָה בּוֹז יָבוּזוּ לוֹ׃"
 },
 "mishlei31": {
  "s": "משלי לא, י-יב",
  "u": "https://www.sefaria.org/Proverbs.31.10-12",
  "t": "אֵשֶׁת־חַיִל מִי יִמְצָא וְרָחֹק מִפְּנִינִים מִכְרָהּ׃ בָּטַח בָּהּ לֵב בַּעְלָהּ וְשָׁלָל לֹא יֶחְסָר׃ גְּמָלַתְהוּ טוֹב וְלֹא־רָע כֹּל יְמֵי חַיֶּיהָ׃"
 },
 "mishlei3128": {
  "s": "משלי לא, כח-כט",
  "u": "https://www.sefaria.org/Proverbs.31.28-29",
  "t": "קָמוּ בָנֶיהָ וַיְאַשְּׁרוּהָ בַּעְלָהּ וַיְהַלְלָהּ׃ רַבּוֹת בָּנוֹת עָשׂוּ חָיִל וְאַתְּ עָלִית עַל־כֻּלָּנָה׃"
 },
 "isa59": {
  "s": "ישעיהו נט, כא",
  "u": "https://www.sefaria.org/Isaiah.59.21",
  "t": "וַאֲנִי זֹאת בְּרִיתִי אוֹתָם אָמַר יי רוּחִי אֲשֶׁר עָלֶיךָ וּדְבָרַי אֲשֶׁר־שַׂמְתִּי בְּפִיךָ לֹא־יָמוּשׁוּ מִפִּיךָ וּמִפִּי זַרְעֲךָ וּמִפִּי זֶרַע זַרְעֲךָ אָמַר יי מֵעַתָּה וְעַד־עוֹלָם׃"
 },
 "ps127": {
  "s": "תהלים קכז, ג",
  "u": "https://www.sefaria.org/Psalms.127.3",
  "t": "הִנֵּה נַחֲלַת יי בָּנִים שָׂכָר פְּרִי הַבָּטֶן׃"
 },
 "gen48": {
  "s": "בראשית מח, טז",
  "u": "https://www.sefaria.org/Genesis.48.16",
  "t": "הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכׇּל־רָע יְבָרֵךְ אֶת־הַנְּעָרִים וְיִקָּרֵא בָהֶם שְׁמִי וְשֵׁם אֲבֹתַי אַבְרָהָם וְיִצְחָק וְיִדְגּוּ לָרֹב בְּקֶרֶב הָאָרֶץ׃"
 },
 "ps115": {
  "s": "תהלים קטו, יד",
  "u": "https://www.sefaria.org/Psalms.115.14",
  "t": "יֹסֵף יי עֲלֵיכֶם עֲלֵיכֶם וְעַל־בְּנֵיכֶם׃"
 },
 "sam1": {
  "s": "שמואל א א, כז",
  "u": "https://www.sefaria.org/I_Samuel.1.27",
  "t": "אֶל־הַנַּעַר הַזֶּה הִתְפַּלָּלְתִּי וַיִּתֵּן יי לִי אֶת־שְׁאֵלָתִי אֲשֶׁר שָׁאַלְתִּי מֵעִמּוֹ׃"
 },
 "mishlei22": {
  "s": "משלי כב, ו",
  "u": "https://www.sefaria.org/Proverbs.22.6",
  "t": "חֲנֹךְ לַנַּעַר עַל־פִּי דַרְכּוֹ גַּם כִּי־יַזְקִין לֹא־יָסוּר מִמֶּנָּה׃"
 },
 "ps103": {
  "s": "תהלים קג, יג",
  "u": "https://www.sefaria.org/Psalms.103.13",
  "t": "כְּרַחֵם אָב עַל־בָּנִים רִחַם יי עַל־יְרֵאָיו׃"
 },
 "rav": {
  "s": "ברכות טז ע״ב, תפילתו של רב",
  "u": "https://www.sefaria.org/Berakhot.16b.22",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּתֵּן לָנוּ חַיִּים אֲרוּכִּים, חַיִּים שֶׁל שָׁלוֹם, חַיִּים שֶׁל טוֹבָה, חַיִּים שֶׁל בְּרָכָה, חַיִּים שֶׁל פַּרְנָסָה, חַיִּים שֶׁל חִלּוּץ עֲצָמוֹת, חַיִּים שֶׁיֵּשׁ בָּהֶם יִרְאַת חֵטְא, חַיִּים שֶׁאֵין בָּהֶם בּוּשָׁה וּכְלִימָּה, חַיִּים שֶׁל עוֹשֶׁר וְכָבוֹד, חַיִּים שֶׁתְּהֵא בָּנוּ אַהֲבַת תּוֹרָה וְיִרְאַת שָׁמַיִם, חַיִּים שֶׁתְּמַלֵּא לָנוּ אֶת כָּל מִשְׁאֲלוֹת לִבֵּנוּ לְטוֹבָה"
 },
 "elazar": {
  "s": "ברכות טז ע״ב, תפילתו של רבי אלעזר",
  "u": "https://www.sefaria.org/Berakhot.16b.18",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ, שֶׁתְּשַׁכֵּן בְּפוּרֵינוּ אַהֲבָה וְאַחְוָה וְשָׁלוֹם וְרֵיעוּת. וְתַרְבֶּה גְּבוּלֵנוּ בְּתַלְמִידִים וְתַצְלִיחַ סוֹפֵנוּ אַחֲרִית וְתִקְוָה. וְתָשִׂים חֶלְקֵנוּ בְּגַן עֵדֶן, וְתַקְּנֵנוּ בְּחָבֵר טוֹב וְיֵצֶר טוֹב בְּעוֹלָמֶךָ. וְנַשְׁכִּים וְנִמְצָא יִחוּל לְבָבֵנוּ לְיִרְאָה אֶת שְׁמֶךָ, וְתָבֹא לְפָנֶיךָ קוֹרַת נַפְשֵׁנוּ לְטוֹבָה"
 },
 "goren": {
  "s": "תענית ח ע״ב, תפילה בכניסה למדוד את הגורן",
  "u": "https://www.sefaria.org/Taanit.8b.14",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּשְׁלַח בְּרָכָה בְּמַעֲשֵׂה יָדֵנוּ"
 },
 "bhm": {
  "s": "ברכת המזון, סידור אשכנז",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Berachot%2C_Birkat_HaMazon.33",
  "t": "וְנָא אַל־תַּצְרִיכֵנוּ יי אֱלֺהֵינוּ לֺא לִידֵי מַתְּנַת בָּשָׂר וָדָם וְלֺא לִידֵי הַלְוָאָתָם כִּי אִם לְיָדְךָ הַמְּלֵאָה הַפְּתוּחָה הַקְּדוֹשָׁה וְהָרְחָבָה שֶׁלֺּא נֵבוֹשׁ וְלֺא נִכָּלֵם לְעוֹלָם וָעֶד:"
 },
 "rabanan": {
  "s": "ברכות יז ע״א, ברכת פרידה של חכמים (קטע)",
  "u": "https://www.sefaria.org/Berakhot.17a.15",
  "t": "עוֹלָמְךָ תִּרְאֶה בְּחַיֶּיךָ, וְאַחֲרִיתְךָ לְחַיֵּי הָעוֹלָם הַבָּא, וְתִקְוָתְךָ לְדוֹר דּוֹרִים"
 },
 "yevamot": {
  "s": "יבמות סב ע״ב",
  "u": "https://www.sefaria.org/Yevamot.62b.19",
  "t": "הָאוֹהֵב אֶת אִשְׁתּוֹ כְּגוּפוֹ, וְהַמְכַבְּדָהּ יוֹתֵר מִגּוּפוֹ, וְהַמַּדְרִיךְ בָּנָיו וּבְנוֹתָיו בְּדֶרֶךְ יְשָׁרָה, וְהַמַּשִּׂיאָן סָמוּךְ לְפִירְקָן — עָלָיו הַכָּתוּב אוֹמֵר: ״וְיָדַעְתָּ כִּי שָׁלוֹם אׇהֳלֶךָ״."
 },
 "sotah": {
  "s": "סוטה יז ע״א",
  "u": "https://www.sefaria.org/Sotah.17a.15",
  "t": "אִישׁ וְאִשָּׁה זָכוּ — שְׁכִינָה בֵּינֵיהֶן. לֹא זָכוּ — אֵשׁ אוֹכַלְתָּן."
 },
 "shabbat23": {
  "s": "שבת כג ע״ב",
  "u": "https://www.sefaria.org/Shabbat.23b.3",
  "t": "נֵר בֵּיתוֹ וְנֵר חֲנוּכָּה — נֵר בֵּיתוֹ עָדִיף, מִשּׁוּם שְׁלוֹם בֵּיתוֹ."
 },
 "ben": {
  "s": "ברכת הבנים בליל שבת, סידור אשכנז",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימְךָ אֱלֹהִים כְּאֶפְרַיִם וְכִמְנַשֶּׁה: יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:"
 },
 "bat": {
  "s": "ברכת הבנות בליל שבת, סידור אשכנז",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימֵךְ אֱלֹהִים כְּשָׂרָה רִבְקָה רָחֵל וְלֵאָה. יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:"
 },
 "haarev": {
  "s": "ברכות התורה, ״והערב נא״",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Preparatory_Prayers%2C_Torah_Blessings",
  "t": "וְנִהְיֶה אֲנַחְנוּ וְצֶאֱצָאֵינוּ וְצֶאֱצָאֵי עַמְּךָ בֵּית יִשְׂרָאֵל כֻּלָּנוּ יוֹדְעֵי שְׁמֶךָ וְלוֹמְדֵי תוֹרָתֶךָ. לִשְׁמָהּ."
 },
 "uva": {
  "s": "תפילת ״ובא לציון״",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Concluding_Prayers%2C_Uva_Letzion.10",
  "t": "הוּא יִפְתַּח לִבֵּנוּ בְּתוֹרָתוֹ וְיָשֵׂם בְּלִבֵּנוּ אַהֲבָתוֹ וְיִרְאָתוֹ וְלַעֲשׂוֹת רְצוֹנוֹ וּלְעָבְדוֹ בְּלֵבָב שָׁלֵם לְמַעַן לֺא נִיגַע לָרִיק וְלֺא נֵלֵד לַבֶּהָלָה:"
 }
}/*END*/;
  var BLANK = 'פלוני בן פלונית';

  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function full(name, mother, female) {
    name = clean(name);
    mother = clean(mother);
    if (!name) return female ? 'פלונית בת פלונית' : BLANK;
    return mother ? name + (female ? ' בת ' : ' בן ') + mother : name;
  }
  function verse(k) { return { c: 'v', t: T[k].t, s: T[k].s }; }
  function note(t) { return { c: 'h', t: t }; }
  function text(t) { return { c: 'p', t: t }; }

  /* ---------- פרנסה ---------- */
  var WHO = {
    me: { L: 'לי', P: 'לפני', BT: 'ביתי', B: 'בידי', Y: 'ידי' },
    him: { L: 'לו', P: 'לפניו', BT: 'ביתו', B: 'בידיו', Y: 'ידיו' },
    her: { L: 'לה', P: 'לפניה', BT: 'ביתה', B: 'בידיה', Y: 'ידיה' }
  };
  var NEEDS = {
    work: { label: 'מציאת עבודה', t: 'פתח {P} שער לעבודה טובה והגונה, במקום מכובד ובין אנשים ישרים, ותן {L} למצוא חן בעיני מי שמחליט.', v: ['ps145', 'deut28'] },
    biz: { label: 'ברכה בעסק', t: 'שלח ברכה במעשי {Y}, זמן {L} לקוחות ישרים, עזור {L} לשאת ולתת באמונה ושמור מהפסד ומטעות.', v: ['ps90', 'goren'] },
    debt: { label: 'יציאה מחובות', t: 'הרחב {L}, ותן {L} לשלם לכל אדם את המגיע לו בזמנו, בלי בושה ובלי מריבה.', v: ['ps55', 'bhm'] },
    keep: { label: 'שמירה על מה שיש', t: 'שמור על הפרנסה שכבר נתת, ותן {L} לשמוח בה, להשתמש בה ביושר ולעזור ממנה לאחרים.', v: ['mishlei10', 'ps34'] }
  };
  function fill(s, w) { return s.replace(/\{(\w+)\}/g, function (m, k) { return WHO[w][k]; }); }
  function parnasa(o) {
    var w = WHO[o.who] ? o.who : 'me';
    var n = NEEDS[o.need] ? o.need : 'work';
    var female = w === 'her' || (w === 'me' && !!o.female);
    var nm = full(o.name, o.mother, female);
    var open = w === 'me'
      ? 'ריבונו של עולם, אני, ' + nm + (female ? ', עומדת' : ', עומד') + ' לפניך ומבקש' + (female ? 'ת' : '') + ' פרנסה.'
      : 'ריבונו של עולם, באתי לבקש לפניך פרנסה עבור ' + nm + '.';
    var out = [note('פסוק לפתיחה'), verse('ps145'), note('בקשה בלשון אישית'), text(open),
      text(fill(NEEDS[n].t, w)),
      text(fill('תן {L} פרנסה בנחת ולא בצער, בהיתר ולא באיסור, ושתהיה פרנסת {BT} בכבוד ובשלום, עם זמן ללמוד, להתפלל ולהיות עם המשפחה. אמן.', w)),
      note('לסיום')];
    NEEDS[n].v.forEach(function (k) { if (k !== 'ps145') out.push(verse(k)); });
    return out;
  }

  /* ---------- שלום בית ---------- */
  var TOPICS = {
    speech: { label: 'דיבור נעים', t: 'שים בפינו מילים רכות, ותן לנו לדעת מתי לדבר ומתי לשתוק.' },
    anger: { label: 'סבלנות ופחות כעס', t: 'הרחק מביתנו כעס והקפדה, ותן לנו אורך רוח ועין טובה.' },
    close: { label: 'קרבה ושמחה', t: 'חדש בינינו את השמחה והקרבה, ושנדע למצוא זמן זה לזה.' },
    load: { label: 'עומס, כסף וילדים', t: 'גם כשהדאגות רבות, תן לנו לשאת אותן יחד, כצוות אחד ולא זה מול זה.' }
  };
  function shalom(o) {
    var side = o.side === 'husband' || o.side === 'both' ? o.side : 'wife';
    var me = clean(o.name), sp = clean(o.spouse);
    var out = [note('תפילתו של רבי אלעזר'), verse('elazar'), note('בקשה בלשון אישית')];
    if (side === 'wife') {
      out.push(text('ריבונו של עולם, אני, ' + full(me, o.mother, true) + ', מתפללת על בעלי ' + (sp || '(שם הבעל)') + '.'));
      out.push(text('תן לו בריאות, נחת ופרנסה, האר את ליבו אליי ואת ליבי אליו, ועזור לי לראות את הטוב שבו ולומר לו אותו.'));
    } else if (side === 'husband') {
      out.push(text('ריבונו של עולם, אני, ' + full(me, o.mother, false) + ', מתפלל על אשתי ' + (sp || '(שם האשה)') + '.'));
      out.push(text('תן לה בריאות, שמחה ומנוחת הנפש, האר את ליבה אליי ואת ליבי אליה, ועזור לי לכבד אותה, להקשיב לה ולהודות לה.'));
    } else {
      out.push(text('ריבונו של עולם, אנו, ' + (me || '(שם)') + ' ו' + (sp || '(שם)') + ', מבקשים יחד על הבית שבנינו.'));
      out.push(text('תן לכל אחד מאתנו לראות את מעלות השני, לוותר באהבה ולבקש סליחה בלי להתבייש.'));
    }
    var picked = (o.topics || []).filter(function (k) { return TOPICS[k]; });
    picked.forEach(function (k) { out.push(text(TOPICS[k].t)); });
    out.push(text('השרה שכינתך בינינו, ושיגדלו ילדינו ומי שבא בביתנו באווירה של שלום. אמן.'));
    out.push(note('לסיום'));
    out.push(verse(side === 'husband' ? 'mishlei31' : 'ps128'));
    return out;
  }

  var CARDS = [
    'אמרו היום תודה על דבר אחד קבוע שבן או בת הזוג עושים, ושכבר הפסקתם לשים לב אליו.',
    'שאלו "איך היה לך היום?" והמתינו לסוף התשובה בלי להציע פתרון.',
    'הכינו כוס שתייה והגישו אותה בלי שביקשו.',
    'ספרו לילדים, בנוכחות בן או בת הזוג, על מעשה טוב שלו או שלה.',
    'בחרו מטלה אחת שבדרך כלל לא שלכם ועשו אותה עד הסוף, בלי להכריז.',
    'שלחו באמצע היום הודעה קצרה שאין בה בקשה ואין בה סידורים.',
    'היזכרו יחד בסיפור מהתקופה הראשונה שלכם.',
    'כשעולה ביקורת, דחו אותה בשעה. אם היא עדיין חשובה, אמרו אותה בלשון בקשה.',
    'קבעו רבע שעה בלי טלפונים, רק לשניכם.',
    'שבחו את הבישול, הסדר או המאמץ, גם אם היה חלקי.',
    'שאלו: "מה אני יכול לעשות השבוע כדי שיהיה לך קל יותר?"',
    'אמרו "צדקת" על עניין קטן שבו אפשר להסכים.',
    'כתבו פתק של שורה אחת והשאירו במקום שיימצא.',
    'בליל שבת אמרו זה לזה דבר אחד טוב מהשבוע שעבר.'
  ];
  function card(i) { var n = CARDS.length; return CARDS[((i % n) + n) % n]; }

  /* ---------- ילדים ---------- */
  var STAGES = {
    baby: { label: 'תינוקות', t: 'שיגדלו בבריאות, יינקו שפע ומנוחה, ויתפתחו כל אחד בזמנו ובדרכו.' },
    child: { label: 'גן ובית ספר', t: 'שילכו בשמחה למסגרת שלהם, ימצאו חברים טובים ומורים סבלניים, ויאהבו ללמוד.' },
    teen: { label: 'גיל ההתבגרות', t: 'ששיחה ביניהם ובינינו תישאר פתוחה, שיבחרו בחברה טובה, ושתהיה להם גבורה לומר לא.' },
    adult: { label: 'ילדים בוגרים', t: 'שיזכו לזיווג הגון בעתו, לפרנסה בכבוד, ולבנות בית נאמן.' }
  };
  function yeladim(o) {
    var kids = (o.kids || []).map(function (k) { return { n: clean(k.n), f: !!k.f }; }).filter(function (k) { return k.n; });
    if (!kids.length) kids = [{ n: '', f: false }];
    var mother = clean(o.mother);
    var names = kids.map(function (k) { return full(k.n, mother, k.f); }).join(', ');
    var st = STAGES[o.stage] || STAGES.child;
    var one = kids.length === 1;
    var out = [note('פסוק לפתיחה'), verse('ps127'), note('בקשה בלשון אישית'),
      text('ריבונו של עולם, אני מבקשים ממך על ' + (one ? (kids[0].f ? 'בתנו' : 'בננו') : 'ילדינו') + ': ' + names + '.'),
      text(st.t),
      text('שמור עליהם בגוף ובנפש, תן בליבם אהבת תורה, יראת שמים ודרך ארץ, ותן לנו, ההורים, חכמה וסבלנות לגדל אותם. אמן.')];
    out[3].t = out[3].t.replace('אני מבקשים', 'באתי לבקש');
    if (kids.some(function (k) { return !k.f; })) { out.push(note('ברכה לבנים')); out.push(verse('ben')); }
    if (kids.some(function (k) { return k.f; })) { out.push(note('ברכה לבנות')); out.push(verse('bat')); }
    out.push(note('לסיום'));
    out.push(verse('isa59'));
    return out;
  }

  function plain(list) {
    return list.map(function (x) { return x.c === 'h' ? '\n' + x.t + ':' : x.c === 'v' ? x.t + ' (' + x.s + ')' : x.t; }).join('\n').trim();
  }

  var api = { T: T, NEEDS: NEEDS, TOPICS: TOPICS, STAGES: STAGES, CARDS: CARDS, parnasa: parnasa, shalom: shalom, yeladim: yeladim, plain: plain, card: card, full: full };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- ממשק ---------- */
  var doc = root.document;
  var box = doc.querySelector('[data-g48="parnasa"],[data-g48="shalom"],[data-g48="yeladim"]');
  if (!box) return;
  var kind = box.getAttribute('data-g48');
  function q(s) { return box.querySelector(s); }
  function val(s) { var e = q(s); return e ? e.value : ''; }
  function el(tag, cls, t) { var e = doc.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; }

  function read() {
    if (kind === 'parnasa') return { name: val('[data-g48-name]'), mother: val('[data-g48-mother]'), who: val('[data-g48-who]'), female: val('[data-g48-gender]') === 'f', need: val('[data-g48-need]') };
    if (kind === 'shalom') {
      var topics = [].slice.call(box.querySelectorAll('[data-g48-topic]')).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      return { name: val('[data-g48-name]'), mother: val('[data-g48-mother]'), spouse: val('[data-g48-spouse]'), side: val('[data-g48-side]'), topics: topics };
    }
    var kids = [].slice.call(box.querySelectorAll('[data-g48-kid]')).map(function (r) {
      return { n: r.querySelector('input').value, f: r.querySelector('select').value === 'f' };
    });
    return { kids: kids, mother: val('[data-g48-mother]'), stage: val('[data-g48-stage]') };
  }
  function draw() {
    var sheet = q('[data-g48-sheet]');
    sheet.textContent = '';
    api[kind](read()).forEach(function (x) {
      if (x.c === 'h') { sheet.appendChild(el('h3', 'gb-h', x.t)); return; }
      var p = el('p', x.c === 'v' ? 'gb-v' : '', x.t);
      if (x.c === 'v') p.appendChild(el('small', '', ' (' + x.s + ')'));
      sheet.appendChild(p);
    });
  }
  function say(t) { q('[data-g48-status]').textContent = t; }
  function copy() {
    var t = plain(api[kind](read()));
    function old() {
      var a = el('textarea');
      a.value = t;
      doc.body.appendChild(a);
      a.select();
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      a.remove();
      say(ok ? 'התפילה הועתקה' : 'ההעתקה נכשלה, סמנו את הטקסט והעתיקו ידנית');
    }
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(t).then(function () { say('התפילה הועתקה'); }, old);
    else old();
  }
  function share() {
    var t = plain(api[kind](read())) + '\n\nhttps://hakelim.com' + root.location.pathname;
    if (root.navigator.share) { root.navigator.share({ text: t }).catch(function () {}); return; }
    root.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  }

  var cardNo = 0;
  box.addEventListener('input', function (e) { if (!e.target.matches('[data-g48-card]')) draw(); });
  box.addEventListener('change', draw);
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g48-copy')) copy();
    else if (b.hasAttribute('data-g48-share')) share();
    else if (b.hasAttribute('data-g48-print')) root.print();
    else if (b.hasAttribute('data-g48-next') || b.hasAttribute('data-g48-prev')) {
      cardNo = (cardNo + (b.hasAttribute('data-g48-next') ? 1 : -1) + CARDS.length) % CARDS.length;
      q('[data-g48-cardtext]').textContent = card(cardNo);
      q('[data-g48-cardnum]').textContent = 'כרטיס ' + (cardNo + 1) + ' מתוך ' + CARDS.length;
    } else if (b.hasAttribute('data-g48-add')) {
      var rows = box.querySelectorAll('[data-g48-kid]');
      if (rows.length >= 12) return;
      var r = rows[0].cloneNode(true);
      r.querySelector('input').value = '';
      rows[rows.length - 1].after(r);
      r.querySelector('input').focus();
      draw();
    }
  });
  draw();
})(typeof window !== 'undefined' ? window : this);
