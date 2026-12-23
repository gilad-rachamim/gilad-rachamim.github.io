/* גל 48, קבוצה b: תפילה לפרנסה, לשלום בית ועל הילדים. הפסוקים והנוסחים נלקחו מספריא (נוסח מנוקד, בלי טעמים). */
(function (root) {
  'use strict';

  var T = /*DATA*/{
 "ps145": {
  "s": "Psaumes 145, 15-16",
  "u": "https://www.sefaria.org/Psalms.145.15-16",
  "t": "עֵינֵי־כֹל אֵלֶיךָ יְשַׂבֵּרוּ וְאַתָּה נוֹתֵן־לָהֶם אֶת־אׇכְלָם בְּעִתּוֹ׃ פּוֹתֵחַ אֶת־יָדֶךָ וּמַשְׂבִּיעַ לְכׇל־חַי רָצוֹן׃	⟪\"t\":⟫"
 },
 "ps23": {
  "s": "Psaumes 23",
  "u": "https://www.sefaria.org/Psalms.23",
  "t": "מִזְמוֹר לְדָוִד יי רֹעִי לֹא אֶחְסָר׃ בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃ נַפְשִׁי יְשׁוֹבֵב יַנְחֵנִי בְמַעְגְּלֵי־צֶדֶק לְמַעַן שְׁמוֹ׃ גַּם כִּי־אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא־אִירָא רָע כִּי־אַתָּה עִמָּדִי שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ הֵמָּה יְנַחֲמֻנִי׃ תַּעֲרֹךְ לְפָנַי שֻׁלְחָן נֶגֶד צֹרְרָי דִּשַּׁנְתָּ בַשֶּׁמֶן רֹאשִׁי כּוֹסִי רְוָיָה׃ אַךְ טוֹב וָחֶסֶד יִרְדְּפוּנִי כׇּל־יְמֵי חַיָּי וְשַׁבְתִּי בְּבֵית־יי לְאֹרֶךְ יָמִים׃	⟪\"t\":⟫"
 },
 "deut28": {
  "s": "Deutéronome 28, 12",
  "u": "https://www.sefaria.org/Deuteronomy.28.12",
  "t": "יִפְתַּח יי לְךָ אֶת־אוֹצָרוֹ הַטּוֹב אֶת־הַשָּׁמַיִם לָתֵת מְטַר־אַרְצְךָ בְּעִתּוֹ וּלְבָרֵךְ אֵת כׇּל־מַעֲשֵׂה יָדֶךָ וְהִלְוִיתָ גּוֹיִם רַבִּים וְאַתָּה לֹא תִלְוֶה׃	⟪\"t\":⟫"
 },
 "ps55": {
  "s": "Psaumes 55, 23",
  "u": "https://www.sefaria.org/Psalms.55.23",
  "t": "הַשְׁלֵךְ עַל־יי יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ לֹא־יִתֵּן לְעוֹלָם מוֹט לַצַּדִּיק׃	⟪\"t\":⟫"
 },
 "mishlei10": {
  "s": "Proverbes 10, 22",
  "u": "https://www.sefaria.org/Proverbs.10.22",
  "t": "בִּרְכַּת יי הִיא תַעֲשִׁיר וְלֹא־יוֹסִף עֶצֶב עִמָּהּ׃	⟪\"t\":⟫"
 },
 "ps90": {
  "s": "Psaumes 90, 17",
  "u": "https://www.sefaria.org/Psalms.90.17",
  "t": "וִיהִי נֹעַם אֲדֹנָי אֱלֹהֵינוּ עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנָה עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנֵהוּ׃	⟪\"t\":⟫"
 },
 "ps34": {
  "s": "Psaumes 34, 10-11",
  "u": "https://www.sefaria.org/Psalms.34.10-11",
  "t": "יְראוּ אֶת־יי קְדֹשָׁיו כִּי־אֵין מַחְסוֹר לִירֵאָיו׃ כְּפִירִים רָשׁוּ וְרָעֵבוּ וְדֹרְשֵׁי יי לֹא־יַחְסְרוּ כׇל־טוֹב׃	⟪\"t\":⟫"
 },
 "ps128": {
  "s": "Psaumes 128",
  "u": "https://www.sefaria.org/Psalms.128",
  "t": "שִׁיר הַמַּעֲלוֹת אַשְׁרֵי כׇּל־יְרֵא יי הַהֹלֵךְ בִּדְרָכָיו׃ יְגִיעַ כַּפֶּיךָ כִּי תֹאכֵל אַשְׁרֶיךָ וְטוֹב לָךְ׃ אֶשְׁתְּךָ כְּגֶפֶן פֹּרִיָּה בְּיַרְכְּתֵי בֵיתֶךָ בָּנֶיךָ כִּשְׁתִלֵי זֵיתִים סָבִיב לְשֻׁלְחָנֶךָ׃ הִנֵּה כִי־כֵן יְבֹרַךְ גָּבֶר יְרֵא יי׃ יְבָרֶכְךָ יי מִצִּיּוֹן וּרְאֵה בְּטוּב יְרוּשָׁלִָם כֹּל יְמֵי חַיֶּיךָ׃ וּרְאֵה־בָנִים לְבָנֶיךָ שָׁלוֹם עַל־יִשְׂרָאֵל׃	⟪\"t\":⟫"
 },
 "mishlei15": {
  "s": "Proverbes 15, 1",
  "u": "https://www.sefaria.org/Proverbs.15.1",
  "t": "מַעֲנֶה־רַּךְ יָשִׁיב חֵמָה וּדְבַר־עֶצֶב יַעֲלֶה־אָף׃	⟪\"t\":⟫"
 },
 "shir8": {
  "s": "Cantique des Cantiques 8, 7",
  "u": "https://www.sefaria.org/Song_of_Songs.8.7",
  "t": "מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת־הָאַהֲבָה וּנְהָרוֹת לֹא יִשְׁטְפוּהָ אִם־יִתֵּן אִישׁ אֶת־כׇּל־הוֹן בֵּיתוֹ בָּאַהֲבָה בּוֹז יָבוּזוּ לוֹ׃	⟪\"t\":⟫"
 },
 "mishlei31": {
  "s": "Proverbes 31, 10-12",
  "u": "https://www.sefaria.org/Proverbs.31.10-12",
  "t": "אֵשֶׁת־חַיִל מִי יִמְצָא וְרָחֹק מִפְּנִינִים מִכְרָהּ׃ בָּטַח בָּהּ לֵב בַּעְלָהּ וְשָׁלָל לֹא יֶחְסָר׃ גְּמָלַתְהוּ טוֹב וְלֹא־רָע כֹּל יְמֵי חַיֶּיהָ׃	⟪\"t\":⟫"
 },
 "mishlei3128": {
  "s": "Proverbes 31, 28-29",
  "u": "https://www.sefaria.org/Proverbs.31.28-29",
  "t": "קָמוּ בָנֶיהָ וַיְאַשְּׁרוּהָ בַּעְלָהּ וַיְהַלְלָהּ׃ רַבּוֹת בָּנוֹת עָשׂוּ חָיִל וְאַתְּ עָלִית עַל־כֻּלָּנָה׃	⟪\"t\":⟫"
 },
 "isa59": {
  "s": "Isaïe 59, 21",
  "u": "https://www.sefaria.org/Isaiah.59.21",
  "t": "וַאֲנִי זֹאת בְּרִיתִי אוֹתָם אָמַר יי רוּחִי אֲשֶׁר עָלֶיךָ וּדְבָרַי אֲשֶׁר־שַׂמְתִּי בְּפִיךָ לֹא־יָמוּשׁוּ מִפִּיךָ וּמִפִּי זַרְעֲךָ וּמִפִּי זֶרַע זַרְעֲךָ אָמַר יי מֵעַתָּה וְעַד־עוֹלָם׃	⟪\"t\":⟫"
 },
 "ps127": {
  "s": "Psaumes 127, 3",
  "u": "https://www.sefaria.org/Psalms.127.3",
  "t": "הִנֵּה נַחֲלַת יי בָּנִים שָׂכָר פְּרִי הַבָּטֶן׃	⟪\"t\":⟫"
 },
 "gen48": {
  "s": "Genèse 48, 16",
  "u": "https://www.sefaria.org/Genesis.48.16",
  "t": "הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכׇּל־רָע יְבָרֵךְ אֶת־הַנְּעָרִים וְיִקָּרֵא בָהֶם שְׁמִי וְשֵׁם אֲבֹתַי אַבְרָהָם וְיִצְחָק וְיִדְגּוּ לָרֹב בְּקֶרֶב הָאָרֶץ׃	⟪\"t\":⟫"
 },
 "ps115": {
  "s": "Psaumes 115, 14",
  "u": "https://www.sefaria.org/Psalms.115.14",
  "t": "יֹסֵף יי עֲלֵיכֶם עֲלֵיכֶם וְעַל־בְּנֵיכֶם׃	⟪\"t\":⟫"
 },
 "sam1": {
  "s": "I Samuel 1, 27",
  "u": "https://www.sefaria.org/I_Samuel.1.27",
  "t": "אֶל־הַנַּעַר הַזֶּה הִתְפַּלָּלְתִּי וַיִּתֵּן יי לִי אֶת־שְׁאֵלָתִי אֲשֶׁר שָׁאַלְתִּי מֵעִמּוֹ׃	⟪\"t\":⟫"
 },
 "mishlei22": {
  "s": "Proverbes 22, 6",
  "u": "https://www.sefaria.org/Proverbs.22.6",
  "t": "חֲנֹךְ לַנַּעַר עַל־פִּי דַרְכּוֹ גַּם כִּי־יַזְקִין לֹא־יָסוּר מִמֶּנָּה׃	⟪\"t\":⟫"
 },
 "ps103": {
  "s": "Psaumes 103, 13",
  "u": "https://www.sefaria.org/Psalms.103.13",
  "t": "כְּרַחֵם אָב עַל־בָּנִים רִחַם יי עַל־יְרֵאָיו׃	⟪\"t\":⟫"
 },
 "rav": {
  "s": "Berakhot 16b, prière de Rav",
  "u": "https://www.sefaria.org/Berakhot.16b.22",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּתֵּן לָנוּ חַיִּים אֲרוּכִּים, חַיִּים שֶׁל שָׁלוֹם, חַיִּים שֶׁל טוֹבָה, חַיִּים שֶׁל בְּרָכָה, חַיִּים שֶׁל פַּרְנָסָה, חַיִּים שֶׁל חִלּוּץ עֲצָמוֹת, חַיִּים שֶׁיֵּשׁ בָּהֶם יִרְאַת חֵטְא, חַיִּים שֶׁאֵין בָּהֶם בּוּשָׁה וּכְלִימָּה, חַיִּים שֶׁל עוֹשֶׁר וְכָבוֹד, חַיִּים שֶׁתְּהֵא בָּנוּ אַהֲבַת תּוֹרָה וְיִרְאַת שָׁמַיִם, חַיִּים שֶׁתְּמַלֵּא לָנוּ אֶת כָּל מִשְׁאֲלוֹת לִבֵּנוּ לְטוֹבָה	⟪\"t\":⟫"
 },
 "elazar": {
  "s": "Berakhot 16b, prière de Rabbi Elazar",
  "u": "https://www.sefaria.org/Berakhot.16b.18",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ, שֶׁתְּשַׁכֵּן בְּפוּרֵינוּ אַהֲבָה וְאַחְוָה וְשָׁלוֹם וְרֵיעוּת. וְתַרְבֶּה גְּבוּלֵנוּ בְּתַלְמִידִים וְתַצְלִיחַ סוֹפֵנוּ אַחֲרִית וְתִקְוָה. וְתָשִׂים חֶלְקֵנוּ בְּגַן עֵדֶן, וְתַקְּנֵנוּ בְּחָבֵר טוֹב וְיֵצֶר טוֹב בְּעוֹלָמֶךָ. וְנַשְׁכִּים וְנִמְצָא יִחוּל לְבָבֵנוּ לְיִרְאָה אֶת שְׁמֶךָ, וְתָבֹא לְפָנֶיךָ קוֹרַת נַפְשֵׁנוּ לְטוֹבָה	⟪\"t\":⟫"
 },
 "goren": {
  "s": "Taanit 8b, prière avant de mesurer la récolte",
  "u": "https://www.sefaria.org/Taanit.8b.14",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּשְׁלַח בְּרָכָה בְּמַעֲשֵׂה יָדֵנוּ	⟪\"t\":⟫"
 },
 "bhm": {
  "s": "Birkat Hamazon, siddour achkénaze",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Berachot%2C_Birkat_HaMazon.33",
  "t": "וְנָא אַל־תַּצְרִיכֵנוּ יי אֱלֺהֵינוּ לֺא לִידֵי מַתְּנַת בָּשָׂר וָדָם וְלֺא לִידֵי הַלְוָאָתָם כִּי אִם לְיָדְךָ הַמְּלֵאָה הַפְּתוּחָה הַקְּדוֹשָׁה וְהָרְחָבָה שֶׁלֺּא נֵבוֹשׁ וְלֺא נִכָּלֵם לְעוֹלָם וָעֶד:	⟪\"t\":⟫"
 },
 "rabanan": {
  "s": "Berakhot 17a, bénédiction d’adieu des Sages (extrait)",
  "u": "https://www.sefaria.org/Berakhot.17a.15",
  "t": "עוֹלָמְךָ תִּרְאֶה בְּחַיֶּיךָ, וְאַחֲרִיתְךָ לְחַיֵּי הָעוֹלָם הַבָּא, וְתִקְוָתְךָ לְדוֹר דּוֹרִים	⟪\"t\":⟫"
 },
 "yevamot": {
  "s": "Yevamot 62b",
  "u": "https://www.sefaria.org/Yevamot.62b.19",
  "t": "הָאוֹהֵב אֶת אִשְׁתּוֹ כְּגוּפוֹ, וְהַמְכַבְּדָהּ יוֹתֵר מִגּוּפוֹ, וְהַמַּדְרִיךְ בָּנָיו וּבְנוֹתָיו בְּדֶרֶךְ יְשָׁרָה, וְהַמַּשִּׂיאָן סָמוּךְ לְפִירְקָן — עָלָיו הַכָּתוּב אוֹמֵר: ״וְיָדַעְתָּ כִּי שָׁלוֹם אׇהֳלֶךָ״.	⟪\"t\":⟫"
 },
 "sotah": {
  "s": "Sota 17a",
  "u": "https://www.sefaria.org/Sotah.17a.15",
  "t": "אִישׁ וְאִשָּׁה זָכוּ — שְׁכִינָה בֵּינֵיהֶן. לֹא זָכוּ — אֵשׁ אוֹכַלְתָּן.	⟪\"t\":⟫"
 },
 "shabbat23": {
  "s": "Chabbat 23b",
  "u": "https://www.sefaria.org/Shabbat.23b.3",
  "t": "נֵר בֵּיתוֹ וְנֵר חֲנוּכָּה — נֵר בֵּיתוֹ עָדִיף, מִשּׁוּם שְׁלוֹם בֵּיתוֹ.	⟪\"t\":⟫"
 },
 "ben": {
  "s": "Bénédiction des fils le vendredi soir, siddour achkénaze",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימְךָ אֱלֹהִים כְּאֶפְרַיִם וְכִמְנַשֶּׁה: יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:	⟪\"t\":⟫"
 },
 "bat": {
  "s": "Bénédiction des filles le vendredi soir, siddour achkénaze",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימֵךְ אֱלֹהִים כְּשָׂרָה רִבְקָה רָחֵל וְלֵאָה. יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:	⟪\"t\":⟫"
 },
 "haarev": {
  "s": "Bénédictions de la Torah, « Vehaarev na »",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Preparatory_Prayers%2C_Torah_Blessings",
  "t": "וְנִהְיֶה אֲנַחְנוּ וְצֶאֱצָאֵינוּ וְצֶאֱצָאֵי עַמְּךָ בֵּית יִשְׂרָאֵל כֻּלָּנוּ יוֹדְעֵי שְׁמֶךָ וְלוֹמְדֵי תוֹרָתֶךָ. לִשְׁמָהּ.	⟪\"t\":⟫"
 },
 "uva": {
  "s": "Prière « Ouva leTsion »",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Concluding_Prayers%2C_Uva_Letzion.10",
  "t": "הוּא יִפְתַּח לִבֵּנוּ בְּתוֹרָתוֹ וְיָשֵׂם בְּלִבֵּנוּ אַהֲבָתוֹ וְיִרְאָתוֹ וְלַעֲשׂוֹת רְצוֹנוֹ וּלְעָבְדוֹ בְּלֵבָב שָׁלֵם לְמַעַן לֺא נִיגַע לָרִיק וְלֺא נֵלֵד לַבֶּהָלָה:	⟪\"t\":⟫"
 }
}/*END*/;
  var BLANK = 'Untel fils d’Unetelle';

  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function full(name, mother, female) {
    name = clean(name);
    mother = clean(mother);
    if (!name) return female ? 'Unetelle fille d’Unetelle' : BLANK;
    return mother ? name + (female ? ' fille de ' : ' fils de ') + mother : name;
  }
  function verse(k) { return { c: 'v', t: T[k].t, s: T[k].s }; }
  function note(t) { return { c: 'h', t: t }; }
  function text(t) { return { c: 'p', t: t }; }

  /* ---------- פרנסה ---------- */
  var WHO = {
    me: { L: 'moi', P: 'moi', BT: 'mon foyer', B: 'mes mains', Y: 'mes mains' },
    him: { L: 'lui', P: 'lui', BT: 'son foyer', B: 'ses mains', Y: 'ses mains' },
    her: { L: 'lui', P: 'elle', BT: 'son foyer', B: 'ses mains', Y: 'ses mains' }
  };
  var NEEDS = {
    work: { label: 'Trouver un emploi', t: 'Ouvre devant {P} la porte d’un travail bon et convenable, dans un lieu respecté et parmi des gens droits, et accorde-{L} de trouver grâce aux yeux de celui qui décide.', v: ['ps145', 'deut28'] },
    biz: { label: 'Réussite dans les affaires', t: 'Envoie la bénédiction sur l’œuvre de {Y}, accorde-{L} des clients honnêtes et la grâce de commercer avec droiture, et préserve de la perte et de l’erreur.', v: ['ps90', 'goren'] },
    debt: { label: 'Sortir des dettes', t: 'Accorde-{L} l’aisance et les moyens de payer à chacun, à temps, ce qui lui revient, sans honte ni querelle.', v: ['ps55', 'bhm'] },
    keep: { label: 'Préserver ce que l’on a', t: 'Préserve la subsistance que Tu as déjà donnée, et accorde-{L} la joie d’en profiter, d’en user honnêtement et d’en aider les autres.', v: ['mishlei10', 'ps34'] }
  };
  function fill(s, w) { return s.replace(/\{(\w+)\}/g, function (m, k) { return WHO[w][k]; }); }
  function parnasa(o) {
    var w = WHO[o.who] ? o.who : 'me';
    var n = NEEDS[o.need] ? o.need : 'work';
    var female = w === 'her' || (w === 'me' && !!o.female);
    var nm = full(o.name, o.mother, female);
    var open = w === 'me'
      ? 'Maître du monde, moi, ' + nm + (female ? ', je me tiens' : ', je me tiens') + ' devant Toi et je demande' + (female ? '' : '') + ' la subsistance.'
      : 'Maître du monde, je viens devant Toi demander la subsistance pour ' + nm + '.';
    var out = [note('Verset d’ouverture'), verse('ps145'), note('Demande personnelle'), text(open),
      text(fill(NEEDS[n].t, w)),
      text(fill('Donne-{L} une subsistance paisible et sans peine, permise et non interdite, et que la subsistance de {BT} soit dans l’honneur et la paix, avec du temps pour étudier, prier et être en famille. Amen.', w)),
      note('Pour conclure')];
    NEEDS[n].v.forEach(function (k) { if (k !== 'ps145') out.push(verse(k)); });
    return out;
  }

  /* ---------- שלום בית ---------- */
  var TOPICS = {
    speech: { label: 'Des paroles douces', t: 'Mets sur nos lèvres des paroles douces, et fais-nous savoir quand parler et quand nous taire.' },
    anger: { label: 'Patience et moins de colère', t: 'Éloigne de notre maison la colère et la susceptibilité, et donne-nous la patience et un regard bienveillant.' },
    close: { label: 'Proximité et joie', t: 'Renouvelle entre nous la joie et la proximité, et que nous sachions trouver du temps l’un pour l’autre.' },
    load: { label: 'Charge, argent et enfants', t: 'Même quand les soucis sont nombreux, donne-nous de les porter ensemble, en une seule équipe et non l’un contre l’autre.' }
  };
  function shalom(o) {
    var side = o.side === 'husband' || o.side === 'both' ? o.side : 'wife';
    var me = clean(o.name), sp = clean(o.spouse);
    var out = [note('Prière de Rabbi Elazar'), verse('elazar'), note('Demande personnelle')];
    if (side === 'wife') {
      out.push(text('Maître du monde, moi, ' + full(me, o.mother, true) + ', je prie pour mon mari ' + (sp || '(nom du mari)') + '.'));
      out.push(text('Donne-lui santé, sérénité et subsistance, éclaire son cœur vers moi et le mien vers lui, et aide-moi à voir le bien qui est en lui et à le lui dire.'));
    } else if (side === 'husband') {
      out.push(text('Maître du monde, moi, ' + full(me, o.mother, false) + ', je prie pour ma femme ' + (sp || '(nom de la femme)') + '.'));
      out.push(text('Donne-lui santé, joie et paix de l’âme, éclaire son cœur vers moi et le mien vers elle, et aide-moi à l’honorer, à l’écouter et à la remercier.'));
    } else {
      out.push(text('Maître du monde, nous, ' + (me || '(nom)') + ' et ' + (sp || '(nom)') + ', Te demandons ensemble de veiller sur le foyer que nous avons bâti.'));
      out.push(text('Donne à chacun de nous de voir les qualités de l’autre, de céder avec amour et de demander pardon sans avoir honte.'));
    }
    var picked = (o.topics || []).filter(function (k) { return TOPICS[k]; });
    picked.forEach(function (k) { out.push(text(TOPICS[k].t)); });
    out.push(text('Fais résider Ta présence entre nous, et que nos enfants et ceux qui entrent chez nous grandissent dans un climat de paix. Amen.'));
    out.push(note('Pour conclure'));
    out.push(verse(side === 'husband' ? 'mishlei31' : 'ps128'));
    return out;
  }

  var CARDS = [
    'Dites aujourd’hui merci pour une chose que votre conjoint fait régulièrement et que vous ne remarquiez plus.',
    'Demandez « Comment s’est passée ta journée ? » et attendez la fin de la réponse sans proposer de solution.',
    'Préparez une boisson et servez-la sans qu’on vous l’ait demandée.',
    'Racontez aux enfants, en présence de votre conjoint, une bonne action de sa part.',
    'Choisissez une tâche qui n’est habituellement pas la vôtre et faites-la jusqu’au bout, sans l’annoncer.',
    'Envoyez en milieu de journée un court message sans demande ni organisation.',
    'Remémorez-vous ensemble une histoire de vos débuts.',
    'Quand une critique vous vient, repoussez-la d’une heure. Si elle compte toujours, formulez-la comme une demande.',
    'Réservez un quart d’heure sans téléphones, rien que pour vous deux.',
    'Faites un compliment sur la cuisine, le rangement ou l’effort, même s’il est partiel.',
    'Demandez : « Que puis-je faire cette semaine pour te faciliter les choses ? »',
    'Dites « tu as raison » sur un petit point où vous pouvez être d’accord.',
    'Écrivez un mot d’une ligne et laissez-le là où il sera trouvé.',
    'Le vendredi soir, dites-vous l’un à l’autre une bonne chose de la semaine passée.'
  ];
  function card(i) { var n = CARDS.length; return CARDS[((i % n) + n) % n]; }

  /* ---------- ילדים ---------- */
  var STAGES = {
    baby: { label: 'Bébés', t: 'Qu’ils grandissent en bonne santé, qu’ils aient abondance et repos, et que chacun se développe à son heure et à sa façon.' },
    child: { label: 'Maternelle et école', t: 'Qu’ils aillent avec joie dans leur classe, qu’ils trouvent de bons amis et des enseignants patients, et qu’ils aiment apprendre.' },
    teen: { label: 'Adolescence', t: 'Que le dialogue entre eux et nous reste ouvert, qu’ils choisissent de bonnes fréquentations et qu’ils aient le courage de dire non.' },
    adult: { label: 'Enfants adultes', t: 'Qu’ils méritent un conjoint convenable en son temps, une subsistance honorable, et qu’ils bâtissent un foyer fidèle.' }
  };
  function yeladim(o) {
    var kids = (o.kids || []).map(function (k) { return { n: clean(k.n), f: !!k.f }; }).filter(function (k) { return k.n; });
    if (!kids.length) kids = [{ n: '', f: false }];
    var mother = clean(o.mother);
    var names = kids.map(function (k) { return full(k.n, mother, k.f); }).join(', ');
    var st = STAGES[o.stage] || STAGES.child;
    var one = kids.length === 1;
    var out = [note('Verset d’ouverture'), verse('ps127'), note('Demande personnelle'),
      text('Maître du monde, nous Te demandons de veiller sur ' + (one ? (kids[0].f ? 'notre fille' : 'notre fils') : 'nos enfants') + ': ' + names + '.'),
      text(st.t),
      text('Protège leur corps et leur âme, mets dans leur cœur l’amour de la Torah, la crainte du Ciel et les bonnes manières, et donne-nous, à nous les parents, la sagesse et la patience de les élever. Amen.')];
    out[3].t = out[3].t.replace('nous Te demandons de', 'je viens Te demander de');
    if (kids.some(function (k) { return !k.f; })) { out.push(note('Bénédiction pour les fils')); out.push(verse('ben')); }
    if (kids.some(function (k) { return k.f; })) { out.push(note('Bénédiction pour les filles')); out.push(verse('bat')); }
    out.push(note('Pour conclure'));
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
      say(ok ? 'La prière a été copiée' : 'La copie a échoué, sélectionnez le texte et copiez-le à la main');
    }
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(t).then(function () { say('La prière a été copiée'); }, old);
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
      q('[data-g48-cardnum]').textContent = 'Carte ' + (cardNo + 1) + ' sur ' + CARDS.length;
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
