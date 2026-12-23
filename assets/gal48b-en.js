/* גל 48, קבוצה b: תפילה לפרנסה, לשלום בית ועל הילדים. הפסוקים והנוסחים נלקחו מספריא (נוסח מנוקד, בלי טעמים). */
(function (root) {
  'use strict';

  var T = /*DATA*/{
 "ps145": {
  "s": "Psalms 145:15-16",
  "u": "https://www.sefaria.org/Psalms.145.15-16",
  "t": "עֵינֵי־כֹל אֵלֶיךָ יְשַׂבֵּרוּ וְאַתָּה נוֹתֵן־לָהֶם אֶת־אׇכְלָם בְּעִתּוֹ׃ פּוֹתֵחַ אֶת־יָדֶךָ וּמַשְׂבִּיעַ לְכׇל־חַי רָצוֹן׃	⟪\"t\":⟫"
 },
 "ps23": {
  "s": "Psalms 23",
  "u": "https://www.sefaria.org/Psalms.23",
  "t": "מִזְמוֹר לְדָוִד יי רֹעִי לֹא אֶחְסָר׃ בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃ נַפְשִׁי יְשׁוֹבֵב יַנְחֵנִי בְמַעְגְּלֵי־צֶדֶק לְמַעַן שְׁמוֹ׃ גַּם כִּי־אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא־אִירָא רָע כִּי־אַתָּה עִמָּדִי שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ הֵמָּה יְנַחֲמֻנִי׃ תַּעֲרֹךְ לְפָנַי שֻׁלְחָן נֶגֶד צֹרְרָי דִּשַּׁנְתָּ בַשֶּׁמֶן רֹאשִׁי כּוֹסִי רְוָיָה׃ אַךְ טוֹב וָחֶסֶד יִרְדְּפוּנִי כׇּל־יְמֵי חַיָּי וְשַׁבְתִּי בְּבֵית־יי לְאֹרֶךְ יָמִים׃	⟪\"t\":⟫"
 },
 "deut28": {
  "s": "Deuteronomy 28:12",
  "u": "https://www.sefaria.org/Deuteronomy.28.12",
  "t": "יִפְתַּח יי לְךָ אֶת־אוֹצָרוֹ הַטּוֹב אֶת־הַשָּׁמַיִם לָתֵת מְטַר־אַרְצְךָ בְּעִתּוֹ וּלְבָרֵךְ אֵת כׇּל־מַעֲשֵׂה יָדֶךָ וְהִלְוִיתָ גּוֹיִם רַבִּים וְאַתָּה לֹא תִלְוֶה׃	⟪\"t\":⟫"
 },
 "ps55": {
  "s": "Psalms 55:23",
  "u": "https://www.sefaria.org/Psalms.55.23",
  "t": "הַשְׁלֵךְ עַל־יי יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ לֹא־יִתֵּן לְעוֹלָם מוֹט לַצַּדִּיק׃	⟪\"t\":⟫"
 },
 "mishlei10": {
  "s": "Proverbs 10:22",
  "u": "https://www.sefaria.org/Proverbs.10.22",
  "t": "בִּרְכַּת יי הִיא תַעֲשִׁיר וְלֹא־יוֹסִף עֶצֶב עִמָּהּ׃	⟪\"t\":⟫"
 },
 "ps90": {
  "s": "Psalms 90:17",
  "u": "https://www.sefaria.org/Psalms.90.17",
  "t": "וִיהִי נֹעַם אֲדֹנָי אֱלֹהֵינוּ עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנָה עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנֵהוּ׃	⟪\"t\":⟫"
 },
 "ps34": {
  "s": "Psalms 34:10-11",
  "u": "https://www.sefaria.org/Psalms.34.10-11",
  "t": "יְראוּ אֶת־יי קְדֹשָׁיו כִּי־אֵין מַחְסוֹר לִירֵאָיו׃ כְּפִירִים רָשׁוּ וְרָעֵבוּ וְדֹרְשֵׁי יי לֹא־יַחְסְרוּ כׇל־טוֹב׃	⟪\"t\":⟫"
 },
 "ps128": {
  "s": "Psalms 128",
  "u": "https://www.sefaria.org/Psalms.128",
  "t": "שִׁיר הַמַּעֲלוֹת אַשְׁרֵי כׇּל־יְרֵא יי הַהֹלֵךְ בִּדְרָכָיו׃ יְגִיעַ כַּפֶּיךָ כִּי תֹאכֵל אַשְׁרֶיךָ וְטוֹב לָךְ׃ אֶשְׁתְּךָ כְּגֶפֶן פֹּרִיָּה בְּיַרְכְּתֵי בֵיתֶךָ בָּנֶיךָ כִּשְׁתִלֵי זֵיתִים סָבִיב לְשֻׁלְחָנֶךָ׃ הִנֵּה כִי־כֵן יְבֹרַךְ גָּבֶר יְרֵא יי׃ יְבָרֶכְךָ יי מִצִּיּוֹן וּרְאֵה בְּטוּב יְרוּשָׁלִָם כֹּל יְמֵי חַיֶּיךָ׃ וּרְאֵה־בָנִים לְבָנֶיךָ שָׁלוֹם עַל־יִשְׂרָאֵל׃	⟪\"t\":⟫"
 },
 "mishlei15": {
  "s": "Proverbs 15:1",
  "u": "https://www.sefaria.org/Proverbs.15.1",
  "t": "מַעֲנֶה־רַּךְ יָשִׁיב חֵמָה וּדְבַר־עֶצֶב יַעֲלֶה־אָף׃	⟪\"t\":⟫"
 },
 "shir8": {
  "s": "Song of Songs 8:7",
  "u": "https://www.sefaria.org/Song_of_Songs.8.7",
  "t": "מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת־הָאַהֲבָה וּנְהָרוֹת לֹא יִשְׁטְפוּהָ אִם־יִתֵּן אִישׁ אֶת־כׇּל־הוֹן בֵּיתוֹ בָּאַהֲבָה בּוֹז יָבוּזוּ לוֹ׃	⟪\"t\":⟫"
 },
 "mishlei31": {
  "s": "Proverbs 31:10-12",
  "u": "https://www.sefaria.org/Proverbs.31.10-12",
  "t": "אֵשֶׁת־חַיִל מִי יִמְצָא וְרָחֹק מִפְּנִינִים מִכְרָהּ׃ בָּטַח בָּהּ לֵב בַּעְלָהּ וְשָׁלָל לֹא יֶחְסָר׃ גְּמָלַתְהוּ טוֹב וְלֹא־רָע כֹּל יְמֵי חַיֶּיהָ׃	⟪\"t\":⟫"
 },
 "mishlei3128": {
  "s": "Proverbs 31:28-29",
  "u": "https://www.sefaria.org/Proverbs.31.28-29",
  "t": "קָמוּ בָנֶיהָ וַיְאַשְּׁרוּהָ בַּעְלָהּ וַיְהַלְלָהּ׃ רַבּוֹת בָּנוֹת עָשׂוּ חָיִל וְאַתְּ עָלִית עַל־כֻּלָּנָה׃	⟪\"t\":⟫"
 },
 "isa59": {
  "s": "Isaiah 59:21",
  "u": "https://www.sefaria.org/Isaiah.59.21",
  "t": "וַאֲנִי זֹאת בְּרִיתִי אוֹתָם אָמַר יי רוּחִי אֲשֶׁר עָלֶיךָ וּדְבָרַי אֲשֶׁר־שַׂמְתִּי בְּפִיךָ לֹא־יָמוּשׁוּ מִפִּיךָ וּמִפִּי זַרְעֲךָ וּמִפִּי זֶרַע זַרְעֲךָ אָמַר יי מֵעַתָּה וְעַד־עוֹלָם׃	⟪\"t\":⟫"
 },
 "ps127": {
  "s": "Psalms 127:3",
  "u": "https://www.sefaria.org/Psalms.127.3",
  "t": "הִנֵּה נַחֲלַת יי בָּנִים שָׂכָר פְּרִי הַבָּטֶן׃	⟪\"t\":⟫"
 },
 "gen48": {
  "s": "Genesis 48:16",
  "u": "https://www.sefaria.org/Genesis.48.16",
  "t": "הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכׇּל־רָע יְבָרֵךְ אֶת־הַנְּעָרִים וְיִקָּרֵא בָהֶם שְׁמִי וְשֵׁם אֲבֹתַי אַבְרָהָם וְיִצְחָק וְיִדְגּוּ לָרֹב בְּקֶרֶב הָאָרֶץ׃	⟪\"t\":⟫"
 },
 "ps115": {
  "s": "Psalms 115:14",
  "u": "https://www.sefaria.org/Psalms.115.14",
  "t": "יֹסֵף יי עֲלֵיכֶם עֲלֵיכֶם וְעַל־בְּנֵיכֶם׃	⟪\"t\":⟫"
 },
 "sam1": {
  "s": "1 Samuel 1:27",
  "u": "https://www.sefaria.org/I_Samuel.1.27",
  "t": "אֶל־הַנַּעַר הַזֶּה הִתְפַּלָּלְתִּי וַיִּתֵּן יי לִי אֶת־שְׁאֵלָתִי אֲשֶׁר שָׁאַלְתִּי מֵעִמּוֹ׃	⟪\"t\":⟫"
 },
 "mishlei22": {
  "s": "Proverbs 22:6",
  "u": "https://www.sefaria.org/Proverbs.22.6",
  "t": "חֲנֹךְ לַנַּעַר עַל־פִּי דַרְכּוֹ גַּם כִּי־יַזְקִין לֹא־יָסוּר מִמֶּנָּה׃	⟪\"t\":⟫"
 },
 "ps103": {
  "s": "Psalms 103:13",
  "u": "https://www.sefaria.org/Psalms.103.13",
  "t": "כְּרַחֵם אָב עַל־בָּנִים רִחַם יי עַל־יְרֵאָיו׃	⟪\"t\":⟫"
 },
 "rav": {
  "s": "Berachot 16b, the prayer of Rav",
  "u": "https://www.sefaria.org/Berakhot.16b.22",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּתֵּן לָנוּ חַיִּים אֲרוּכִּים, חַיִּים שֶׁל שָׁלוֹם, חַיִּים שֶׁל טוֹבָה, חַיִּים שֶׁל בְּרָכָה, חַיִּים שֶׁל פַּרְנָסָה, חַיִּים שֶׁל חִלּוּץ עֲצָמוֹת, חַיִּים שֶׁיֵּשׁ בָּהֶם יִרְאַת חֵטְא, חַיִּים שֶׁאֵין בָּהֶם בּוּשָׁה וּכְלִימָּה, חַיִּים שֶׁל עוֹשֶׁר וְכָבוֹד, חַיִּים שֶׁתְּהֵא בָּנוּ אַהֲבַת תּוֹרָה וְיִרְאַת שָׁמַיִם, חַיִּים שֶׁתְּמַלֵּא לָנוּ אֶת כָּל מִשְׁאֲלוֹת לִבֵּנוּ לְטוֹבָה	⟪\"t\":⟫"
 },
 "elazar": {
  "s": "Berachot 16b, the prayer of Rabbi Elazar",
  "u": "https://www.sefaria.org/Berakhot.16b.18",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ, שֶׁתְּשַׁכֵּן בְּפוּרֵינוּ אַהֲבָה וְאַחְוָה וְשָׁלוֹם וְרֵיעוּת. וְתַרְבֶּה גְּבוּלֵנוּ בְּתַלְמִידִים וְתַצְלִיחַ סוֹפֵנוּ אַחֲרִית וְתִקְוָה. וְתָשִׂים חֶלְקֵנוּ בְּגַן עֵדֶן, וְתַקְּנֵנוּ בְּחָבֵר טוֹב וְיֵצֶר טוֹב בְּעוֹלָמֶךָ. וְנַשְׁכִּים וְנִמְצָא יִחוּל לְבָבֵנוּ לְיִרְאָה אֶת שְׁמֶךָ, וְתָבֹא לְפָנֶיךָ קוֹרַת נַפְשֵׁנוּ לְטוֹבָה	⟪\"t\":⟫"
 },
 "goren": {
  "s": "Taanit 8b, the prayer on going to measure the grain",
  "u": "https://www.sefaria.org/Taanit.8b.14",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּשְׁלַח בְּרָכָה בְּמַעֲשֵׂה יָדֵנוּ	⟪\"t\":⟫"
 },
 "bhm": {
  "s": "Birkat Hamazon, Ashkenaz siddur",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Berachot%2C_Birkat_HaMazon.33",
  "t": "וְנָא אַל־תַּצְרִיכֵנוּ יי אֱלֺהֵינוּ לֺא לִידֵי מַתְּנַת בָּשָׂר וָדָם וְלֺא לִידֵי הַלְוָאָתָם כִּי אִם לְיָדְךָ הַמְּלֵאָה הַפְּתוּחָה הַקְּדוֹשָׁה וְהָרְחָבָה שֶׁלֺּא נֵבוֹשׁ וְלֺא נִכָּלֵם לְעוֹלָם וָעֶד:	⟪\"t\":⟫"
 },
 "rabanan": {
  "s": "Berachot 17a, the parting blessing of the sages (excerpt)",
  "u": "https://www.sefaria.org/Berakhot.17a.15",
  "t": "עוֹלָמְךָ תִּרְאֶה בְּחַיֶּיךָ, וְאַחֲרִיתְךָ לְחַיֵּי הָעוֹלָם הַבָּא, וְתִקְוָתְךָ לְדוֹר דּוֹרִים	⟪\"t\":⟫"
 },
 "yevamot": {
  "s": "Yevamot 62b",
  "u": "https://www.sefaria.org/Yevamot.62b.19",
  "t": "הָאוֹהֵב אֶת אִשְׁתּוֹ כְּגוּפוֹ, וְהַמְכַבְּדָהּ יוֹתֵר מִגּוּפוֹ, וְהַמַּדְרִיךְ בָּנָיו וּבְנוֹתָיו בְּדֶרֶךְ יְשָׁרָה, וְהַמַּשִּׂיאָן סָמוּךְ לְפִירְקָן — עָלָיו הַכָּתוּב אוֹמֵר: ״וְיָדַעְתָּ כִּי שָׁלוֹם אׇהֳלֶךָ״.	⟪\"t\":⟫"
 },
 "sotah": {
  "s": "Sotah 17a",
  "u": "https://www.sefaria.org/Sotah.17a.15",
  "t": "אִישׁ וְאִשָּׁה זָכוּ — שְׁכִינָה בֵּינֵיהֶן. לֹא זָכוּ — אֵשׁ אוֹכַלְתָּן.	⟪\"t\":⟫"
 },
 "shabbat23": {
  "s": "Shabbat 23b",
  "u": "https://www.sefaria.org/Shabbat.23b.3",
  "t": "נֵר בֵּיתוֹ וְנֵר חֲנוּכָּה — נֵר בֵּיתוֹ עָדִיף, מִשּׁוּם שְׁלוֹם בֵּיתוֹ.	⟪\"t\":⟫"
 },
 "ben": {
  "s": "Blessing of the sons on Friday night, Ashkenaz siddur",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימְךָ אֱלֹהִים כְּאֶפְרַיִם וְכִמְנַשֶּׁה: יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:	⟪\"t\":⟫"
 },
 "bat": {
  "s": "Blessing of the daughters on Friday night, Ashkenaz siddur",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימֵךְ אֱלֹהִים כְּשָׂרָה רִבְקָה רָחֵל וְלֵאָה. יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:	⟪\"t\":⟫"
 },
 "haarev": {
  "s": "Blessings over Torah study, “Vehaarev na”",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Preparatory_Prayers%2C_Torah_Blessings",
  "t": "וְנִהְיֶה אֲנַחְנוּ וְצֶאֱצָאֵינוּ וְצֶאֱצָאֵי עַמְּךָ בֵּית יִשְׂרָאֵל כֻּלָּנוּ יוֹדְעֵי שְׁמֶךָ וְלוֹמְדֵי תוֹרָתֶךָ. לִשְׁמָהּ.	⟪\"t\":⟫"
 },
 "uva": {
  "s": "The “Uva LeTzion” prayer",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Concluding_Prayers%2C_Uva_Letzion.10",
  "t": "הוּא יִפְתַּח לִבֵּנוּ בְּתוֹרָתוֹ וְיָשֵׂם בְּלִבֵּנוּ אַהֲבָתוֹ וְיִרְאָתוֹ וְלַעֲשׂוֹת רְצוֹנוֹ וּלְעָבְדוֹ בְּלֵבָב שָׁלֵם לְמַעַן לֺא נִיגַע לָרִיק וְלֺא נֵלֵד לַבֶּהָלָה:	⟪\"t\":⟫"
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
    work: { label: 'Finding a job', t: 'פתח {P} שער לעבודה טובה והגונה, במקום מכובד ובין אנשים ישרים, ותן {L} למצוא חן בעיני מי שמחליט.', v: ['ps145', 'deut28'] },
    biz: { label: 'Blessing in business', t: 'שלח ברכה במעשי {Y}, זמן {L} לקוחות ישרים, עזור {L} לשאת ולתת באמונה ושמור מהפסד ומטעות.', v: ['ps90', 'goren'] },
    debt: { label: 'Getting out of debt', t: 'הרחב {L}, ותן {L} לשלם לכל אדם את המגיע לו בזמנו, בלי בושה ובלי מריבה.', v: ['ps55', 'bhm'] },
    keep: { label: 'Keeping what I have', t: 'שמור על הפרנסה שכבר נתת, ותן {L} לשמוח בה, להשתמש בה ביושר ולעזור ממנה לאחרים.', v: ['mishlei10', 'ps34'] }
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
    var out = [note('Opening verse'), verse('ps145'), note('A request in personal words'), text(open),
      text(fill(NEEDS[n].t, w)),
      text(fill('תן {L} פרנסה בנחת ולא בצער, בהיתר ולא באיסור, ושתהיה פרנסת {BT} בכבוד ובשלום, עם זמן ללמוד, להתפלל ולהיות עם המשפחה. אמן.', w)),
      note('To finish')];
    NEEDS[n].v.forEach(function (k) { if (k !== 'ps145') out.push(verse(k)); });
    return out;
  }

  /* ---------- שלום בית ---------- */
  var TOPICS = {
    speech: { label: 'Pleasant speech', t: 'שים בפינו מילים רכות, ותן לנו לדעת מתי לדבר ומתי לשתוק.' },
    anger: { label: 'Patience and less anger', t: 'הרחק מביתנו כעס והקפדה, ותן לנו אורך רוח ועין טובה.' },
    close: { label: 'Closeness and joy', t: 'חדש בינינו את השמחה והקרבה, ושנדע למצוא זמן זה לזה.' },
    load: { label: 'Pressure, money and children', t: 'גם כשהדאגות רבות, תן לנו לשאת אותן יחד, כצוות אחד ולא זה מול זה.' }
  };
  function shalom(o) {
    var side = o.side === 'husband' || o.side === 'both' ? o.side : 'wife';
    var me = clean(o.name), sp = clean(o.spouse);
    var out = [note('The prayer of Rabbi Elazar'), verse('elazar'), note('A request in personal words')];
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
    out.push(note('To finish'));
    out.push(verse(side === 'husband' ? 'mishlei31' : 'ps128'));
    return out;
  }

  var CARDS = [
    'Today, say thank you for one regular thing your spouse does that you have stopped noticing.',
    'Ask “How was your day?” and wait until the answer is finished without offering a solution.',
    'Make a drink and serve it without being asked.',
    'Tell the children, with your spouse present, about something good he or she did.',
    'Pick one chore that is not usually yours and do it all the way through, without announcing it.',
    'In the middle of the day, send a short message with no requests and no errands.',
    'Recall together a story from your early days.',
    'When a criticism comes up, put it off for an hour. If it still matters, say it as a request.',
    'Set aside fifteen minutes without phones, just for the two of you.',
    'Praise the cooking, the tidying or the effort, even if it was only partial.',
    'Ask: “What can I do this week to make things easier for you?”',
    'Say “You were right” about a small matter where you can agree.',
    'Write a one-line note and leave it where it will be found.',
    'On Friday night, tell each other one good thing from the past week.'
  ];
  function card(i) { var n = CARDS.length; return CARDS[((i % n) + n) % n]; }

  /* ---------- ילדים ---------- */
  var STAGES = {
    baby: { label: 'Babies', t: 'שיגדלו בבריאות, יינקו שפע ומנוחה, ויתפתחו כל אחד בזמנו ובדרכו.' },
    child: { label: 'Preschool and school', t: 'שילכו בשמחה למסגרת שלהם, ימצאו חברים טובים ומורים סבלניים, ויאהבו ללמוד.' },
    teen: { label: 'Teenage years', t: 'ששיחה ביניהם ובינינו תישאר פתוחה, שיבחרו בחברה טובה, ושתהיה להם גבורה לומר לא.' },
    adult: { label: 'Adult children', t: 'שיזכו לזיווג הגון בעתו, לפרנסה בכבוד, ולבנות בית נאמן.' }
  };
  function yeladim(o) {
    var kids = (o.kids || []).map(function (k) { return { n: clean(k.n), f: !!k.f }; }).filter(function (k) { return k.n; });
    if (!kids.length) kids = [{ n: '', f: false }];
    var mother = clean(o.mother);
    var names = kids.map(function (k) { return full(k.n, mother, k.f); }).join(', ');
    var st = STAGES[o.stage] || STAGES.child;
    var one = kids.length === 1;
    var out = [note('Opening verse'), verse('ps127'), note('A request in personal words'),
      text('ריבונו של עולם, אני מבקשים ממך על ' + (one ? (kids[0].f ? 'בתנו' : 'בננו') : 'ילדינו') + ': ' + names + '.'),
      text(st.t),
      text('שמור עליהם בגוף ובנפש, תן בליבם אהבת תורה, יראת שמים ודרך ארץ, ותן לנו, ההורים, חכמה וסבלנות לגדל אותם. אמן.')];
    out[3].t = out[3].t.replace('אני מבקשים', 'באתי לבקש');
    if (kids.some(function (k) { return !k.f; })) { out.push(note('Blessing for sons')); out.push(verse('ben')); }
    if (kids.some(function (k) { return k.f; })) { out.push(note('Blessing for daughters')); out.push(verse('bat')); }
    out.push(note('To finish'));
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
      say(ok ? 'The prayer was copied' : 'Copying failed. Select the text and copy it by hand');
    }
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(t).then(function () { say('The prayer was copied'); }, old);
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
      q('[data-g48-cardnum]').textContent = 'Card ' + (cardNo + 1) + ' of ' + CARDS.length;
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
