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
  "s": "Deuteronômio 28, 12",
  "u": "https://www.sefaria.org/Deuteronomy.28.12",
  "t": "יִפְתַּח יי לְךָ אֶת־אוֹצָרוֹ הַטּוֹב אֶת־הַשָּׁמַיִם לָתֵת מְטַר־אַרְצְךָ בְּעִתּוֹ וּלְבָרֵךְ אֵת כׇּל־מַעֲשֵׂה יָדֶךָ וְהִלְוִיתָ גּוֹיִם רַבִּים וְאַתָּה לֹא תִלְוֶה׃"
 },
 "ps55": {
  "s": "Salmos 55, 23",
  "u": "https://www.sefaria.org/Psalms.55.23",
  "t": "הַשְׁלֵךְ עַל־יי יְהָבְךָ וְהוּא יְכַלְכְּלֶךָ לֹא־יִתֵּן לְעוֹלָם מוֹט לַצַּדִּיק׃"
 },
 "mishlei10": {
  "s": "Provérbios 10, 22",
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
  "s": "Provérbios 15, 1",
  "u": "https://www.sefaria.org/Proverbs.15.1",
  "t": "מַעֲנֶה־רַּךְ יָשִׁיב חֵמָה וּדְבַר־עֶצֶב יַעֲלֶה־אָף׃"
 },
 "shir8": {
  "s": "Cântico dos Cânticos 8, 7",
  "u": "https://www.sefaria.org/Song_of_Songs.8.7",
  "t": "מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת־הָאַהֲבָה וּנְהָרוֹת לֹא יִשְׁטְפוּהָ אִם־יִתֵּן אִישׁ אֶת־כׇּל־הוֹן בֵּיתוֹ בָּאַהֲבָה בּוֹז יָבוּזוּ לוֹ׃"
 },
 "mishlei31": {
  "s": "Provérbios 31, 10-12",
  "u": "https://www.sefaria.org/Proverbs.31.10-12",
  "t": "אֵשֶׁת־חַיִל מִי יִמְצָא וְרָחֹק מִפְּנִינִים מִכְרָהּ׃ בָּטַח בָּהּ לֵב בַּעְלָהּ וְשָׁלָל לֹא יֶחְסָר׃ גְּמָלַתְהוּ טוֹב וְלֹא־רָע כֹּל יְמֵי חַיֶּיהָ׃"
 },
 "mishlei3128": {
  "s": "Provérbios 31, 28-29",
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
  "s": "Gênesis 48, 16",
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
  "s": "Provérbios 22, 6",
  "u": "https://www.sefaria.org/Proverbs.22.6",
  "t": "חֲנֹךְ לַנַּעַר עַל־פִּי דַרְכּוֹ גַּם כִּי־יַזְקִין לֹא־יָסוּר מִמֶּנָּה׃"
 },
 "ps103": {
  "s": "Salmos 103, 13",
  "u": "https://www.sefaria.org/Psalms.103.13",
  "t": "כְּרַחֵם אָב עַל־בָּנִים רִחַם יי עַל־יְרֵאָיו׃"
 },
 "rav": {
  "s": "Berachot 16b, oração de Rav",
  "u": "https://www.sefaria.org/Berakhot.16b.22",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּתֵּן לָנוּ חַיִּים אֲרוּכִּים, חַיִּים שֶׁל שָׁלוֹם, חַיִּים שֶׁל טוֹבָה, חַיִּים שֶׁל בְּרָכָה, חַיִּים שֶׁל פַּרְנָסָה, חַיִּים שֶׁל חִלּוּץ עֲצָמוֹת, חַיִּים שֶׁיֵּשׁ בָּהֶם יִרְאַת חֵטְא, חַיִּים שֶׁאֵין בָּהֶם בּוּשָׁה וּכְלִימָּה, חַיִּים שֶׁל עוֹשֶׁר וְכָבוֹד, חַיִּים שֶׁתְּהֵא בָּנוּ אַהֲבַת תּוֹרָה וְיִרְאַת שָׁמַיִם, חַיִּים שֶׁתְּמַלֵּא לָנוּ אֶת כָּל מִשְׁאֲלוֹת לִבֵּנוּ לְטוֹבָה"
 },
 "elazar": {
  "s": "Berachot 16b, oração de Rabi Elazar",
  "u": "https://www.sefaria.org/Berakhot.16b.18",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ, שֶׁתְּשַׁכֵּן בְּפוּרֵינוּ אַהֲבָה וְאַחְוָה וְשָׁלוֹם וְרֵיעוּת. וְתַרְבֶּה גְּבוּלֵנוּ בְּתַלְמִידִים וְתַצְלִיחַ סוֹפֵנוּ אַחֲרִית וְתִקְוָה. וְתָשִׂים חֶלְקֵנוּ בְּגַן עֵדֶן, וְתַקְּנֵנוּ בְּחָבֵר טוֹב וְיֵצֶר טוֹב בְּעוֹלָמֶךָ. וְנַשְׁכִּים וְנִמְצָא יִחוּל לְבָבֵנוּ לְיִרְאָה אֶת שְׁמֶךָ, וְתָבֹא לְפָנֶיךָ קוֹרַת נַפְשֵׁנוּ לְטוֹבָה"
 },
 "goren": {
  "s": "Taanit 8b, oração antes de medir a colheita",
  "u": "https://www.sefaria.org/Taanit.8b.14",
  "t": "יְהִי רָצוֹן מִלְּפָנֶיךָ יי אֱלֹהֵינוּ שֶׁתִּשְׁלַח בְּרָכָה בְּמַעֲשֵׂה יָדֵנוּ"
 },
 "bhm": {
  "s": "Birkat Hamazon, sidur ashkenazi",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Berachot%2C_Birkat_HaMazon.33",
  "t": "וְנָא אַל־תַּצְרִיכֵנוּ יי אֱלֺהֵינוּ לֺא לִידֵי מַתְּנַת בָּשָׂר וָדָם וְלֺא לִידֵי הַלְוָאָתָם כִּי אִם לְיָדְךָ הַמְּלֵאָה הַפְּתוּחָה הַקְּדוֹשָׁה וְהָרְחָבָה שֶׁלֺּא נֵבוֹשׁ וְלֺא נִכָּלֵם לְעוֹלָם וָעֶד:"
 },
 "rabanan": {
  "s": "Berachot 17a, bênção de despedida dos Sábios (fragmento)",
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
  "s": "Bênção dos filhos na sexta à noite, sidur ashkenazi",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימְךָ אֱלֹהִים כְּאֶפְרַיִם וְכִמְנַשֶּׁה: יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:"
 },
 "bat": {
  "s": "Bênção das filhas na sexta à noite, sidur ashkenazi",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Shabbat%2C_Shabbat_Evening%2C_Blessing_the_Children",
  "t": "יְשִׂימֵךְ אֱלֹהִים כְּשָׂרָה רִבְקָה רָחֵל וְלֵאָה. יְבָרֶכְךָ יי וְיִשְׁמְרֶךָ: יָאֵר יי פָּנָיו אֵלֶיךָ וִיחֻנֶּךָ: יִשָּׁא יי פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם:"
 },
 "haarev": {
  "s": "Bênçãos da Torá, «Vehaarev na»",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Preparatory_Prayers%2C_Torah_Blessings",
  "t": "וְנִהְיֶה אֲנַחְנוּ וְצֶאֱצָאֵינוּ וְצֶאֱצָאֵי עַמְּךָ בֵּית יִשְׂרָאֵל כֻּלָּנוּ יוֹדְעֵי שְׁמֶךָ וְלוֹמְדֵי תוֹרָתֶךָ. לִשְׁמָהּ."
 },
 "uva": {
  "s": "Oração «Uva leTzion»",
  "u": "https://www.sefaria.org/Siddur_Ashkenaz%2C_Weekday%2C_Shacharit%2C_Concluding_Prayers%2C_Uva_Letzion.10",
  "t": "הוּא יִפְתַּח לִבֵּנוּ בְּתוֹרָתוֹ וְיָשֵׂם בְּלִבֵּנוּ אַהֲבָתוֹ וְיִרְאָתוֹ וְלַעֲשׂוֹת רְצוֹנוֹ וּלְעָבְדוֹ בְּלֵבָב שָׁלֵם לְמַעַן לֺא נִיגַע לָרִיק וְלֺא נֵלֵד לַבֶּהָלָה:"
 }
}/*END*/;
  var BLANK = 'Fulano filho de Fulana';

  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function full(name, mother, female) {
    name = clean(name);
    mother = clean(mother);
    if (!name) return female ? 'Fulana filha de Fulana' : BLANK;
    return mother ? name + (female ? ' filha de ' : ' filho de ') + mother : name;
  }
  function verse(k) { return { c: 'v', t: T[k].t, s: T[k].s }; }
  function note(t) { return { c: 'h', t: t }; }
  function text(t) { return { c: 'p', t: t }; }

  /* ---------- פרנסה ---------- */
  var WHO = {
    me: { L: 'me', P: 'mí', BT: 'meu lar', B: 'minhas mãos', Y: 'minhas mãos' },
    him: { L: 'le', P: 'él', BT: 'seu lar', B: 'suas mãos', Y: 'suas mãos' },
    her: { L: 'le', P: 'ella', BT: 'seu lar', B: 'suas mãos', Y: 'suas mãos' }
  };
  var NEEDS = {
    work: { label: 'Encontrar emprego', t: 'Abre diante de {P} a porta de um trabalho bom e adequado, em um lugar respeitado e entre gente reta, e conceda{L} encontrar graça diante de quem decide.', v: ['ps145', 'deut28'] },
    biz: { label: 'Sucesso nos negócios', t: 'Envia a Tua bênção à obra de {Y}, conceda{L} clientes honestos e a graça de negociar com retidão, e afasta de {P} a perda e o erro.', v: ['ps90', 'goren'] },
    debt: { label: 'Sair das dívidas', t: 'Conceda{L} folga e meios para pagar a cada um, em dia, o que lhe é devido, sem vergonha nem disputas.', v: ['ps55', 'bhm'] },
    keep: { label: 'Conservar o que se tem', t: 'Guarda o sustento que já deste, e conceda{L} a alegria de desfrutá-lo, usá-lo com honestidade e ajudar com ele os outros.', v: ['mishlei10', 'ps34'] }
  };
  function fill(s, w) { return s.replace(/\{(\w+)\}/g, function (m, k) { return WHO[w][k]; }); }
  function parnasa(o) {
    var w = WHO[o.who] ? o.who : 'me';
    var n = NEEDS[o.need] ? o.need : 'work';
    var female = w === 'her' || (w === 'me' && !!o.female);
    var nm = full(o.name, o.mother, female);
    var open = w === 'me'
      ? 'Senhor do mundo, eu, ' + nm + (female ? ', estou' : ', estou') + ' diante de Ti e peço' + (female ? '' : '') + ' o sustento.'
      : 'Senhor do mundo, venho diante de Ti pedir sustento para ' + nm + '.';
    var out = [note('Versículo de abertura'), verse('ps145'), note('Pedido pessoal'), text(open),
      text(fill(NEEDS[n].t, w)),
      text(fill('Dá{L} um sustento tranquilo e sem aflições, permitido e não proibido, e que o sustento de {BT} seja com honra e paz, com tempo para estudar, rezar e estar em família. Amém.', w)),
      note('Para concluir')];
    NEEDS[n].v.forEach(function (k) { if (k !== 'ps145') out.push(verse(k)); });
    return out;
  }

  /* ---------- שלום בית ---------- */
  var TOPICS = {
    speech: { label: 'Palavras amáveis', t: 'Põe em nossos lábios palavras suaves, e faze-nos saber quando falar e quando calar.' },
    anger: { label: 'Paciência e menos raiva', t: 'Afasta de nossa casa a raiva e a suscetibilidade, e dá-nos paciência e um olhar benevolente.' },
    close: { label: 'Proximidade e alegria', t: 'Renova entre nós a alegria e a proximidade, e que saibamos encontrar tempo um para o outro.' },
    load: { label: 'Carga, dinheiro e filhos', t: 'Ainda que as preocupações sejam muitas, dá-nos levá-las juntos, como uma só equipe e não um contra o outro.' }
  };
  function shalom(o) {
    var side = o.side === 'husband' || o.side === 'both' ? o.side : 'wife';
    var me = clean(o.name), sp = clean(o.spouse);
    var out = [note('Oração de Rabi Elazar'), verse('elazar'), note('Pedido pessoal')];
    if (side === 'wife') {
      out.push(text('Senhor do mundo, eu, ' + full(me, o.mother, true) + ', rezo pelo meu marido ' + (sp || '(nome do marido)') + '.'));
      out.push(text('Dá-lhe saúde, serenidade e sustento, ilumina o coração dele para mim e o meu para ele, e ajuda-me a ver o bem que há nele e a dizê-lo.'));
    } else if (side === 'husband') {
      out.push(text('Senhor do mundo, eu, ' + full(me, o.mother, false) + ', rezo pela minha esposa ' + (sp || '(nome da esposa)') + '.'));
      out.push(text('Dá-lhe saúde, alegria e paz de alma, ilumina o coração dela para mim e o meu para ela, e ajuda-me a honrá-la, escutá-la e agradecer-lhe.'));
    } else {
      out.push(text('Senhor do mundo, nós, ' + (me || '(nome)') + ' y ' + (sp || '(nome)') + ', pedimos juntos que cuides do lar que construímos.'));
      out.push(text('Concede a cada um ver as virtudes do outro, ceder com amor e pedir perdão sem vergonha.'));
    }
    var picked = (o.topics || []).filter(function (k) { return TOPICS[k]; });
    picked.forEach(function (k) { out.push(text(TOPICS[k].t)); });
    out.push(text('Faze habitar a Tua presença entre nós, e que nossos filhos e os que entrarem em nossa casa cresçam num ambiente de paz. Amém.'));
    out.push(note('Para concluir'));
    out.push(verse(side === 'husband' ? 'mishlei31' : 'ps128'));
    return out;
  }

  var CARDS = [
    'Agradeça hoje uma coisa que seu cônjuge faz com frequência e que você já não percebia.',
    'Pergunte «Como foi o seu dia?» e espere até o final da resposta, sem propor soluções.',
    'Prepare uma bebida e sirva sem que lhe peçam.',
    'Conte aos filhos, na presença do seu cônjuge, uma boa ação sua.',
    'Escolha uma tarefa que normalmente não é sua e faça até o fim, sem anunciar.',
    'Envie no meio do dia uma mensagem curta, sem pedidos nem pendências.',
    'Lembrem-se juntos de uma anedota do começo de vocês.',
    'Quando vier uma crítica, adie por uma hora. Se ainda importar, expresse como um pedido.',
    'Reservem um quarto de hora sem telefones, só os dois.',
    'Faça um elogio sobre a comida, a organização ou o esforço, mesmo que parcial.',
    'Pergunte: «O que posso fazer esta semana para facilitar as coisas para você?»',
    'Diga «você tem razão» sobre um ponto pequeno em que possa concordar.',
    'Escreva um bilhete de uma linha e deixe onde ele vai encontrar.',
    'Na sexta à noite, digam um ao outro algo bom da semana que passou.'
  ];
  function card(i) { var n = CARDS.length; return CARDS[((i % n) + n) % n]; }

  /* ---------- ילדים ---------- */
  var STAGES = {
    baby: { label: 'Bebês', t: 'Que cresçam saudáveis, que tenham abundância e descanso, e que cada um se desenvolva no seu tempo e do seu jeito.' },
    child: { label: 'Pré-escola e escola', t: 'Que vão alegres para a aula, encontrem bons amigos e professores pacientes, e amem aprender.' },
    teen: { label: 'Adolescência', t: 'Que o diálogo entre eles e nós continue aberto, escolham boas companhias e tenham coragem de dizer não.' },
    adult: { label: 'Filhos adultos', t: 'Que mereçam um cônjuge adequado no seu tempo, um sustento honroso, e construam um lar fiel.' }
  };
  function yeladim(o) {
    var kids = (o.kids || []).map(function (k) { return { n: clean(k.n), f: !!k.f }; }).filter(function (k) { return k.n; });
    if (!kids.length) kids = [{ n: '', f: false }];
    var mother = clean(o.mother);
    var names = kids.map(function (k) { return full(k.n, mother, k.f); }).join(', ');
    var st = STAGES[o.stage] || STAGES.child;
    var one = kids.length === 1;
    var out = [note('Versículo de abertura'), verse('ps127'), note('Pedido pessoal'),
      text('Senhor do mundo, pedimos que cuides de ' + (one ? (kids[0].f ? 'nossa filha' : 'nosso filho') : 'nossos filhos') + ': ' + names + '.'),
      text(st.t),
      text('Protege o corpo e a alma, põe no coração o amor à Torá, o temor do Céu e as boas maneiras, e dá a nós, os pais, sabedoria e paciência para educá-los. Amém.')];
    out[3].t = out[3].t.replace('pedimos que', 'vimos pedir-te que');
    if (kids.some(function (k) { return !k.f; })) { out.push(note('Bênção para os filhos')); out.push(verse('ben')); }
    if (kids.some(function (k) { return k.f; })) { out.push(note('Bênção para as filhas')); out.push(verse('bat')); }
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
      say(ok ? 'A oração foi copiada' : 'Não foi possível copiar, selecione o texto e copie manualmente');
    }
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(t).then(function () { say('A oração foi copiada'); }, old);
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
      q('[data-g48-cardnum]').textContent = 'Cartão ' + (cardNo + 1) + ' de ' + CARDS.length;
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
