/* גל 48, קבוצה b: תפילה לפרנסה, לשלום בית ועל הילדים. הפסוקים והנוסחים נלקחו מספריא (נוסח מנוקד, בלי טעמים). */
(function (root) {
  'use strict';

  var T = /*DATA*/{
 "ps145": {
  "s": "Salmos 145, 15-16",
  "u": "https://www.sefaria.org/Psalms.145.15-16",
  "t": "עֵינֵי־כֹל אֵלֶיךָ יְשַׂבֵּרוּ וְאַתָּה נוֹתֵן־לָהֶם אֶת־אׇכְלָם בְּעִתּוֹ׃ פּוֹתֵחַ אֶת־יָדֶךָ וּמַשְׂבִּיעַ לְכׇל־חַי רָצוֹן׃"
 },
 "ps23": {
  "s": "Salmos 23",
  "u": "https://www.sefaria.org/Psalms.23",
  "t": "מִזְמוֹר לְדָוִד יי רֹעִי לֹא אֶחְסָר׃ בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃ נַפְשִׁי יְשׁוֹבֵב יַנְחֵנִי בְמַעְגְּלֵי־צֶדֶק לְמַעַן שְׁמוֹ׃ גַּם כִּי־אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא־אִירָא רָע כִּי־אַתָּה עִמָּדִי שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ הֵמָּה יְנַחֲמֻנִי׃ תַּעֲרֹךְ לְפָנַי שֻׁלְחָן נֶגֶד צֹרְרָי דִּשַּׁנְתָּ בַשֶּׁמֶן רֹאשִׁי כּוֹסִי רְוָיָה׃ אַךְ טוֹב וָחֶסֶד יִרְדְּפוּנִי כׇּל־יְמֵי חַיָּי וְשַׁבְתִּי בְּבֵית־יי לְאֹרֶךְ יָמִים׃"
 },
 "deut28": {
  "s": "Deuteronomio 28, 12",
  "u": "https://www.sefaria.org/Deuteronomy.28.12",
  "t": "יִפְתַּח יי לְךָ אֶת־אוֹצָרוֹ הַטּוֹב אֶת־הַשָּׁמַיִם לָתֵת מְטַר־אַרְצְךָ בְּעִתּוֹ וּלְבָרֵךְ אֵת כׇּל־מַעֲשֵׂה יָדֶךָ וְהִלְוִיתָ גּוֹיִם רַבִּים וְאַתָּה לֹא תִלְוֶה׃"
 },
 "ps55": {
  "s": "Salmos 55, 23",
  "u": "https://www.sefaria.org/Psalms.55.23",
  "t": "הַשְׁלֵךְ עַל־יי יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ לֹא־יִתֵּן לְעוֹלָם מוֹט לַצַּדִּיק׃"
 },
 "mishlei10": {
  "s": "Proverbios 10, 22",
  "u": "https://www.sefaria.org/Proverbs.10.22",
  "t": "בִּרְכַּת יי הִיא תַעֲשִׁיר וְלֹא־יוֹסִף עֶצֶב עִמָּהּ׃"
 },
 "ps90": {
  "s": "Salmos 90, 17",
  "u": "https://www.sefaria.org/Psalms.90.17",
  "t": "וִיהִי נֹעַם אֲדֹנָי אֱלֹהֵינוּ עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנָה עָלֵינוּ וּמַעֲשֵׂה יָדֵינוּ כּוֹנְנֵהוּ׃"
 },
 "ps34": {
  "s": "Salmos 34, 10-11",
  "u": "https://www.sefaria.org/Psalms.34.10-11",
  "t": "יְראוּ אֶת־יי קְדֹשָׁיו כִּי־אֵין מַחְסוֹר לִירֵאָיו׃ כְּפִירִים רָשׁוּ וְרָעֵבוּ וְדֹרְשֵׁי יי לֹא־יַחְסְרוּ כׇל־טוֹב׃"
 },
 "ps128": {
  "s": "Salmos 128",
  "u": "https://www.sefaria.org/Psalms.128",
  "t": "שִׁיר הַמַּעֲלוֹת אַשְׁרֵי כׇּל־יְרֵא יי הַהֹלֵךְ בִּדְרָכָיו׃ יְגִיעַ כַּפֶּיךָ כִּי תֹאכֵל אַשְׁרֶיךָ וְטוֹב לָךְ׃ אֶשְׁתְּךָ כְּגֶפֶן פֹּרִיָּה בְּיַרְכְּתֵי בֵיתֶךָ בָּנֶיךָ כִּשְׁתִלֵי זֵיתִים סָבִיב לְשֻׁלְחָנֶךָ׃ הִנֵּה כִי־כֵן יְבֹרַךְ גָּבֶר יְרֵא יי׃ יְבָרֶכְךָ יי מִצִּיּוֹן וּרְאֵה בְּטוּב יְרוּשָׁלִָם כֹּל יְמֵי חַיֶּיךָ׃ וּרְאֵה־בָנִים לְבָנֶיךָ שָׁלוֹם עַל־יִשְׂרָאֵל׃"
 },
 "mishlei15": {
  "s": "Proverbios 15, 1",
  "u": "https://www.sefaria.org/Proverbs.15.1",
  "t": "מַעֲנֶה־רַּךְ יָשִׁיב חֵמָה וּדְבַר־עֶצֶב יַעֲלֶה־אָף׃"
 },
 "shir8": {
  "s": "Cantar de los Cantares 8, 7",
  "u": "https://www.sefaria.org/Song_of_Songs.8.7",
  "t": "מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת־הָאַהֲבָה וּנְהָרוֹת לֹא יִשְׁטְפוּהָ אִם־יִתֵּן אִישׁ אֶת־כׇּל־הוֹן בֵּיתוֹ בָּאַהֲבָה בּוֹז יָבוּזוּ לוֹ׃"
 },
 "mishlei31": {
  "s": "Proverbios 31, 10-12",
  "u": "https://www.sefaria.org/Proverbs.31.10-12",
  "t": "אֵשֶׁת־חַיִל מִי יִמְצָא וְרָחֹק מִפְּנִינִים מִכְרָהּ׃ בָּטַח בָּהּ לֵב בַּעְלָהּ וְשָׁלָל לֹא יֶחְסָר׃ גְּמָלַתְהוּ טוֹב וְלֹא־רָע כֹּל יְמֵי חַיֶּיהָ׃"
 },
 "mishlei3128": {
  "s": "Proverbios 31, 28-29",
  "u": "https://www.sefaria.org/Proverbs.31.28-29",
  "t": "קָמוּ בָנֶיהָ וַיְאַשְּׁרוּהָ בַּעְלָהּ וַיְהַלְלָהּ׃ רַבּוֹת בָּנוֹת עָשׂוּ חָיִל וְאַתְּ עָלִית עַל־כֻּלָּנָה׃"
 },
 "isa59": {
  "s": "Isaías 59, 21",
  "u": "https://www.sefaria.org/Isaiah.59.21",
  "t": "וַאֲנִי זֹאת בְּרִיתִי אוֹתָם אָמַר יי רוּחִי אֲשֶׁר עָלֶיךָ וּדְבָרַי אֲשֶׁר־שַׂמְתִּי בְּפִיךָ לֹא־יָמוּשׁוּ מִפִּיךָ וּמִפִּי זַרְעֲךָ וּמִפִּי זֶרַע זַרְעֲךָ אָמַר יי מֵעַתָּה וְעַד־עוֹלָם׃"
 },
 "ps127": {
  "s": "Salmos 127, 3",
  "u": "https://www.sefaria.org/Psalms.127.3",
  "t": "הִנֵּה נַחֲלַת יי בָּנִים שָׂכָר פְּרִי הַבָּטֶן׃"
 },
 "gen48": {
  "s": "Génesis 48, 16",
  "u": "https://www.sefaria.org/Genesis.48.16",
  "t": "הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכׇּל־רָע יְבָרֵךְ אֶת־הַנְּעָרִים וְיִקָּרֵא בָהֶם שְׁמִי וְשֵׁם אֲבֹתַי אַבְרָהָם וְיִצְחָק וְיִדְגּוּ לָרֹב בְּקֶרֶב הָאָרֶץ׃"
 },
 "ps115": {
  "s": "Salmos 115, 14",
  "u": "https://www.sefaria.org/Psalms.115.14",
  "t": "יֹסֵף יי עֲלֵיכֶם עֲלֵיכֶם וְעַל־בְּנֵיכֶם׃"
 },
 "sam1": {
  "s": "I Samuel 1, 27",
  "u": "https://www.sefaria.org/I_Samuel.1.27",
  "t": "אֶל־הַנַּעַר הַזֶּה הִתְפַּלָּלְתִּי וַיִּתֵּן יי לִי אֶת־שְׁאֵלָתִי אֲשֶׁר שָׁאַלְתִּי מֵעִמּוֹ׃"
 },
 "mishlei22": {
  "s": "Proverbios 22, 6",
  "u": "https://www.sefaria.org/Proverbs.22.6",
  "t": "חֲנֹךְ לַנַּעַר עַל־פִּי דַרְכּוֹ גַּם כִּי־יַזְקִין לֹא־יָסוּר מִמֶּנָּה׃"
 },
 "ps103": {
  "s": "Salmos 103, 13",
  "u": "https://www.sefaria.org/Psalms.103.13",
  "t": "כְּרַחֵם אָב עַל־בָּנִים רִחַם יי עַל־יְרֵאָיו׃"
 },
 "rav": {
  "s": "Berajot 16b, plegaria de Rav",
  "u": "https://www.sefaria.org/Berakhot.16b.22",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּתֵּן לָנוּ חַיִּים אֲרוּכִּים, חַיִּים שֶׁל שָׁלוֹם, חַיִּים שֶׁל טוֹבָה, חַיִּים שֶׁל בְּרָכָה, חַיִּים שֶׁל פַּרְנָסָה, חַיִּים שֶׁל חִלּוּץ עֲצָמוֹת, חַיִּים שֶׁיֵּשׁ בָּהֶם יִרְאַת חֵטְא, חַיִּים שֶׁאֵין בָּהֶם בּוּשָׁה וּכְלִימָּה, חַיִּים שֶׁל עוֹשֶׁר וְכָבוֹד, חַיִּים שֶׁתְּהֵא בָּנוּ אַהֲבַת תּוֹרָה וְיִרְאַת שָׁמַיִם, חַיִּים שֶׁתְּמַלֵּא לָנוּ אֶת כָּל מִשְׁאֲלוֹת לִבֵּנוּ לְטוֹבָה"
 },
 "elazar": {
  "s": "Berajot 16b, plegaria de Rabí Elazar",
  "u": "https://www.sefaria.org/Berakhot.16b.18",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ, שֶׁתְּשַׁכֵּן בְּפוּרֵינוּ אַהֲבָה וְאַחְוָה וְשָׁלוֹם וְרֵיעוּת. וְתַרְבֶּה גְּבוּלֵנוּ בְּתַלְמִידִים וְתַצְלִיחַ סוֹפֵנוּ אַחֲרִית וְתִקְוָה. וְתָשִׂים חֶלְקֵנוּ בְּגַן עֵדֶן, וְתַקְּנֵנוּ בְּחָבֵר טוֹב וְיֵצֶר טוֹב בְּעוֹלָמֶךָ. וְנַשְׁכִּים וְנִמְצָא יִחוּל לְבָבֵנוּ לְיִרְאָה אֶת שְׁמֶךָ, וְתָבֹא לְפָנֶיךָ קוֹרַת נַפְשֵׁנוּ לְטוֹבָה"
 },
 "goren": {
  "s": "Taanit 8b, plegaria antes de medir la cosecha",
  "u": "https://www.sefaria.org/Taanit.8b.14",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּשְׁלַח בְּרָכָה בְּמַעֲשֵׂה יָדֵנוּ"
 },
 "bhm": {
  "s": "Birkat Hamazón, sidur ashkenazí",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Berachot%2C_Birkat_HaMazon.33",
  "t": "וְנָא אַל־תַּצְרִיכֵנוּ יי אֱלֺהֵינוּ לֺא לִידֵי מַתְּנַת בָּשָׂר וָדָם וְלֺא לִידֵי הַלְוָאָתָם כִּי אִם לְיָדְךָ הַמְּלֵאָה הַפְּתוּחָה הַקְּדוֹשָׁה וְהָרְחָבָה שֶׁלֺּא נֵבוֹשׁ וְלֺא נִכָּלֵם לְעוֹלָם וָעֶד:"
 },
 "rabanan": {
  "s": "Berajot 17a, bendición de despedida de los Sabios (fragmento)",
  "u": "https://www.sefaria.org/Berakhot.17a.15",
  "t": "עוֹלָמְךָ תִּרְאֶה בְּחַיֶּיךָ, וְאַחֲרִיתְךָ לְחַיֵּי הָעוֹלָם הַבָּא, וְתִקְוָתְךָ לְדוֹר דּוֹרִים"
 },
 "yevamot": {
  "s": "Yevamot 62b",
  "u": "https://www.sefaria.org/Yevamot.62b.19",
  "t": "הָאוֹהֵב אֶת אִשְׁתּוֹ כְּגוּפוֹ, וְהַמְכַבְּדָהּ יוֹתֵר מִגּוּפוֹ, וְהַמַּדְרִיךְ בָּנָיו וּבְנוֹתָיו בְּדֶרֶךְ יְשָׁרָה, וְהַמַּשִּׂיאָן סָמוּךְ לְפִירְקָן — עָלָיו הַכָּתוּב אוֹמֵר: ״וְיָדַעְתָּ כִּי שָׁלוֹם אׇהֳלֶךָ״."
 },
 "sotah": {
  "s": "Sotá 17a",
  "u": "https://www.sefaria.org/Sotah.17a.15",
  "t": "אִישׁ וְאִשָּׁה זָכוּ — שְׁכִינָה בֵּינֵיהֶן. לֹא זָכוּ — אֵשׁ אוֹכַלְתָּן."
 },
 "shabbat23": {
  "s": "Shabat 23b",
  "u": "https://www.sefaria.org/Shabbat.23b.3",
  "t": "נֵר בֵּיתוֹ וְנֵר חֲנוּכָּה — נֵר בֵּיתוֹ עָדִיף, מִשּׁוּם שְׁלוֹם בֵּיתוֹ."
 },
 "ben": {
  "s": "Bendición de los hijos el viernes por la noche, sidur ashkenazí",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימְךָ אֱלֹהִים כְּאֶפְרַיִם וְכִמְנַשֶּׁה: יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:"
 },
 "bat": {
  "s": "Bendición de las hijas el viernes por la noche, sidur ashkenazí",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימֵךְ אֱלֹהִים כְּשָׂרָה רִבְקָה רָחֵל וְלֵאָה. יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:"
 },
 "haarev": {
  "s": "Bendiciones de la Torá, «Vehaarev na»",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Preparatory_Prayers%2C_Torah_Blessings",
  "t": "וְנִהְיֶה אֲנַחְנוּ וְצֶאֱצָאֵינוּ וְצֶאֱצָאֵי עַמְּךָ בֵּית יִשְׂרָאֵל כֻּלָּנוּ יוֹדְעֵי שְׁמֶךָ וְלוֹמְדֵי תוֹרָתֶךָ. לִשְׁמָהּ."
 },
 "uva": {
  "s": "Plegaria «Uva leTzión»",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Concluding_Prayers%2C_Uva_Letzion.10",
  "t": "הוּא יִפְתַּח לִבֵּנוּ בְּתוֹרָתוֹ וְיָשֵׂם בְּלִבֵּנוּ אַהֲבָתוֹ וְיִרְאָתוֹ וְלַעֲשׂוֹת רְצוֹנוֹ וּלְעָבְדוֹ בְּלֵבָב שָׁלֵם לְמַעַן לֺא נִיגַע לָרִיק וְלֺא נֵלֵד לַבֶּהָלָה:"
 }
}/*END*/;
  var BLANK = 'Fulano hijo de Fulana';

  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function full(name, mother, female) {
    name = clean(name);
    mother = clean(mother);
    if (!name) return female ? 'Fulana hija de Fulana' : BLANK;
    return mother ? name + (female ? ' hija de ' : ' hijo de ') + mother : name;
  }
  function verse(k) { return { c: 'v', t: T[k].t, s: T[k].s }; }
  function note(t) { return { c: 'h', t: t }; }
  function text(t) { return { c: 'p', t: t }; }

  /* ---------- פרנסה ---------- */
  var WHO = {
    me: { L: 'me', P: 'mí', BT: 'mi hogar', B: 'mis manos', Y: 'mis manos' },
    him: { L: 'le', P: 'él', BT: 'su hogar', B: 'sus manos', Y: 'sus manos' },
    her: { L: 'le', P: 'ella', BT: 'su hogar', B: 'sus manos', Y: 'sus manos' }
  };
  var NEEDS = {
    work: { label: 'Encontrar empleo', t: 'Abre ante {P} la puerta de un trabajo bueno y adecuado, en un lugar respetado y entre gente recta, y concéde{L} hallar gracia ante quien decide.', v: ['ps145', 'deut28'] },
    biz: { label: 'Éxito en los negocios', t: 'Envía tu bendición a la obra de {Y}, concéde{L} clientes honrados y la gracia de comerciar con rectitud, y aparta de {P} la pérdida y el error.', v: ['ps90', 'goren'] },
    debt: { label: 'Salir de las deudas', t: 'Concéde{L} holgura y medios para pagar a cada uno, a tiempo, lo que le corresponde, sin vergüenza ni disputas.', v: ['ps55', 'bhm'] },
    keep: { label: 'Conservar lo que se tiene', t: 'Guarda el sustento que ya diste, y concéde{L} la alegría de disfrutarlo, usarlo con honradez y ayudar con él a los demás.', v: ['mishlei10', 'ps34'] }
  };
  function fill(s, w) { return s.replace(/\{(\w+)\}/g, function (m, k) { return WHO[w][k]; }); }
  function parnasa(o) {
    var w = WHO[o.who] ? o.who : 'me';
    var n = NEEDS[o.need] ? o.need : 'work';
    var female = w === 'her' || (w === 'me' && !!o.female);
    var nm = full(o.name, o.mother, female);
    var open = w === 'me'
      ? 'Señor del mundo, yo, ' + nm + (female ? ', estoy' : ', estoy') + ' ante Ti y pido' + (female ? '' : '') + ' el sustento.'
      : 'Señor del mundo, vengo ante Ti a pedir sustento para ' + nm + '.';
    var out = [note('Versículo de apertura'), verse('ps145'), note('Petición personal'), text(open),
      text(fill(NEEDS[n].t, w)),
      text(fill('Da{L} un sustento tranquilo y sin penas, permitido y no prohibido, y que el sustento de {BT} sea con honra y paz, con tiempo para estudiar, rezar y estar en familia. Amén.', w)),
      note('Para concluir')];
    NEEDS[n].v.forEach(function (k) { if (k !== 'ps145') out.push(verse(k)); });
    return out;
  }

  /* ---------- שלום בית ---------- */
  var TOPICS = {
    speech: { label: 'Palabras amables', t: 'Pon en nuestros labios palabras suaves, y haznos saber cuándo hablar y cuándo callar.' },
    anger: { label: 'Paciencia y menos enojo', t: 'Aleja de nuestra casa el enojo y la susceptibilidad, y danos paciencia y una mirada benévola.' },
    close: { label: 'Cercanía y alegría', t: 'Renueva entre nosotros la alegría y la cercanía, y que sepamos hallar tiempo el uno para el otro.' },
    load: { label: 'Carga, dinero e hijos', t: 'Aun cuando las preocupaciones sean muchas, danos llevarlas juntos, como un solo equipo y no uno contra el otro.' }
  };
  function shalom(o) {
    var side = o.side === 'husband' || o.side === 'both' ? o.side : 'wife';
    var me = clean(o.name), sp = clean(o.spouse);
    var out = [note('Plegaria de Rabí Elazar'), verse('elazar'), note('Petición personal')];
    if (side === 'wife') {
      out.push(text('Señor del mundo, yo, ' + full(me, o.mother, true) + ', rezo por mi esposo ' + (sp || '(nombre del esposo)') + '.'));
      out.push(text('Dale salud, serenidad y sustento, ilumina su corazón hacia mí y el mío hacia él, y ayúdame a ver lo bueno que hay en él y a decírselo.'));
    } else if (side === 'husband') {
      out.push(text('Señor del mundo, yo, ' + full(me, o.mother, false) + ', rezo por mi esposa ' + (sp || '(nombre de la esposa)') + '.'));
      out.push(text('Dale salud, alegría y paz del alma, ilumina su corazón hacia mí y el mío hacia ella, y ayúdame a honrarla, escucharla y agradecerle.'));
    } else {
      out.push(text('Señor del mundo, nosotros, ' + (me || '(nombre)') + ' y ' + (sp || '(nombre)') + ', te pedimos juntos que cuides el hogar que hemos construido.'));
      out.push(text('Concede a cada uno ver las virtudes del otro, ceder con amor y pedir perdón sin vergüenza.'));
    }
    var picked = (o.topics || []).filter(function (k) { return TOPICS[k]; });
    picked.forEach(function (k) { out.push(text(TOPICS[k].t)); });
    out.push(text('Haz morar Tu presencia entre nosotros, y que nuestros hijos y quienes entren en nuestra casa crezcan en un ambiente de paz. Amén.'));
    out.push(note('Para concluir'));
    out.push(verse(side === 'husband' ? 'mishlei31' : 'ps128'));
    return out;
  }

  var CARDS = [
    'Agradezca hoy una cosa que su cónyuge hace con frecuencia y que usted ya no notaba.',
    'Pregunte «¿Cómo le fue hoy?» y espere hasta el final de la respuesta sin proponer soluciones.',
    'Prepare una bebida y sírvala sin que se la hayan pedido.',
    'Cuente a los hijos, en presencia de su cónyuge, una buena acción suya.',
    'Elija una tarea que normalmente no le toca y hágala hasta el final, sin anunciarlo.',
    'Envíe a mitad del día un mensaje corto sin pedidos ni pendientes.',
    'Recuerden juntos una anécdota de sus comienzos.',
    'Cuando le venga una crítica, pospóngala una hora. Si todavía importa, exprésela como una petición.',
    'Reserven un cuarto de hora sin teléfonos, solo para los dos.',
    'Haga un elogio sobre la comida, el orden o el esfuerzo, aunque sea parcial.',
    'Pregunte: «¿Qué puedo hacer esta semana para facilitarle las cosas?»',
    'Diga «tiene razón» sobre un punto pequeño en el que pueda estar de acuerdo.',
    'Escriba una nota de una línea y déjela donde la vaya a encontrar.',
    'El viernes por la noche, díganse uno al otro algo bueno de la semana que pasó.'
  ];
  function card(i) { var n = CARDS.length; return CARDS[((i % n) + n) % n]; }

  /* ---------- ילדים ---------- */
  var STAGES = {
    baby: { label: 'Bebés', t: 'Que crezcan sanos, que tengan abundancia y descanso, y que cada uno se desarrolle a su tiempo y a su manera.' },
    child: { label: 'Preescolar y escuela', t: 'Que vayan con alegría a su clase, encuentren buenos amigos y maestros pacientes, y amen aprender.' },
    teen: { label: 'Adolescencia', t: 'Que el diálogo entre ellos y nosotros siga abierto, elijan buenas compañías y tengan el valor de decir que no.' },
    adult: { label: 'Hijos adultos', t: 'Que merezcan un cónyuge adecuado a su tiempo, un sustento honorable, y construyan un hogar fiel.' }
  };
  function yeladim(o) {
    var kids = (o.kids || []).map(function (k) { return { n: clean(k.n), f: !!k.f }; }).filter(function (k) { return k.n; });
    if (!kids.length) kids = [{ n: '', f: false }];
    var mother = clean(o.mother);
    var names = kids.map(function (k) { return full(k.n, mother, k.f); }).join(', ');
    var st = STAGES[o.stage] || STAGES.child;
    var one = kids.length === 1;
    var out = [note('Versículo de apertura'), verse('ps127'), note('Petición personal'),
      text('Señor del mundo, te pedimos que cuides a ' + (one ? (kids[0].f ? 'nuestra hija' : 'nuestro hijo') : 'nuestros hijos') + ': ' + names + '.'),
      text(st.t),
      text('Protege su cuerpo y su alma, pon en su corazón el amor a la Torá, el temor del Cielo y los buenos modales, y danos a nosotros, los padres, sabiduría y paciencia para educarlos. Amén.')];
    out[3].t = out[3].t.replace('te pedimos que', 'venimos a pedirte que');
    if (kids.some(function (k) { return !k.f; })) { out.push(note('Bendición para los hijos')); out.push(verse('ben')); }
    if (kids.some(function (k) { return k.f; })) { out.push(note('Bendición para las hijas')); out.push(verse('bat')); }
    out.push(note('Para concluir'));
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
      say(ok ? 'La plegaria se copió' : 'No se pudo copiar, seleccione el texto y cópielo manualmente');
    }
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(t).then(function () { say('La plegaria se copió'); }, old);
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
      q('[data-g48-cardnum]').textContent = 'Tarjeta ' + (cardNo + 1) + ' de ' + CARDS.length;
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
