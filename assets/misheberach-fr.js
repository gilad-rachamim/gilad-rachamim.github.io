// מי שברך לגבאי (כלי קודש): בוחרים נוסח, מקלידים שמות, ומקבלים נוסח מלא עם השמות בפנים – לקריאה ליד הבימה, להדפסה ולשליחה.
// הנוסחים: אשכנז ("דעת") וספרד ("תורת אמת") דרך ספריא, עדות המזרח (שלייסבו), ומרוקאי מהסידור ששלח גילעד. השמות נכנסים במקום פב"פ, בלי לשנות אף מילה אחרת.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('mb-form'); if (!form) return;
  var MB = 'מִי שֶׁבֵּרַךְ אֲבותֵינוּ אַבְרָהָם יִצְחָק וְיַעֲקב	⟪var MB =⟫';
  var MB_FULL = MB + ' משֶׁה וְאַהֲרן דָּוִד וּשְׁלמה';
  function v(n) { var el = form.querySelector('[name=' + n + ']'); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; }
  function N(s, ph) { return '\u0001' + (s || ph) + '\u0002'; } // סימון שם, כדי להדגיש אותו בתצוגה
  var KINDS = {
    oleh: {
      label: 'Pour le olé à la Torah', fields: ['name', 'occ'],
      build: function () {
        var shabbat = v('sh'), yt = v('yt'), rh = v('rh');
        return MB + ' הוּא יְבָרֵךְ אֶת ' + N(v('name'), 'פלוני בן פלוני') + ' בַּעֲבוּר שֶׁעָלָה לַתּורָה לִכְבוד הַמָּקום לִכְבוד הַתּורָה' +
          (shabbat ? ' וְלִכְבוד הַשַּׁבָּת' : '') + (yt ? ' וְלִכְבוד הַרֶגֶל' : '') + (rh ? ' וְלִכְבוד יום הַדִּין	⟪\' : \'\') + (yt ? \' וְלִכְבוד הַרֶגֶל\' : \'\') + (rh ?⟫' : '') +
          ', בִשכַר זֶה הַקָּדושׁ בָּרוּךְ הוּא יִשְׁמְרֵהוּ וְיַצִּילֵהוּ מִכָּל צָרָה וְצוּקָה וּמִכָּל נֶגַע וּמַחֲלָה וְיִשְׁלַח בְּרָכָה וְהַצְלָחָה בְּכָל מַעֲשה יָדָיו	⟪⟫' +
          (yt ? ' וְיִזְכֶּה לַעֲלות לָרֶגֶל	⟪(yt ?⟫' : '') + (rh ? ' וִיִכְתְּבֵהוּ וְיַחְתְּמֵהוּ לְחַיִּים טובִים בְּיום הַדִּין הַזֶּה	⟪(yt ? \' וְיִזְכֶּה לַעֲלות לָרֶגֶל\' : \'\') + (rh ?⟫' : '') +
          ' עִם כָּל יִשרָאֵל אֶחָיו וְנאמַר אָמֵן:	⟪⟫';
      }
    },
    barmitzva: {
      label: 'Pour une bar-mitsva', fields: ['name'],
      build: function () {
        return MB + ' הוּא יְבָרֵךְ אֶת ' + N(v('name'), 'פלוני בן פלוני') + ' שֶׁמָּלְאוּ לו שְׁלשׁ עֶשרֵה שָׁנָה וְהִגִּיעַ לְמִצְות, וְעָלָה לַתּורָה, לָתֵת שֶׁבַח וְהודָיָה לְה\' יִתְבָּרַךְ עַל כָּל הַטּובָה שֶׁגָּמַל אִתּו. יִשְׁמְרֵהוּ הַקָּדושׁ בָּרוּךְ הוּא וִיחַיֵּהוּ, וִיכונֵן אֶת לבּו לִהְיות שָׁלֵם עִם ה\' וְלָלֶכֶת בִּדְרָכָיו וְלִשְׁמר מִצְותָיו כָּל הַיָּמִים, וְנאמַר אָמֵן:';
      },
      after: 'Après que le garçon a récité la dernière bénédiction, son père dit : בָּרוּךְ שֶׁפְּטָרַנִי מֵעָנְשׁו שֶׁלָזֶה:'
    },
    choleh: {
      label: 'Pour un malade', fields: ['name', 'donor', 'gender', 'occ2'],
      build: function () {
        var f = v('gender') === 'f', tail = (v('sh') ? ' שַׁבָּת הִיא מִלִזְּעוק וּרְפוּאָה קְרובָה לָבוא,' : '') + (v('yt') ? ' יום טוב הוא מִלְזּעוק וּרְפוּאָה קְרובָה לָבוא,' : '');
        return MB_FULL + ' הוּא יְבָרֵךְ אֶת ' + (f ? 'הַחולָה ' : 'הַחולֶה ') + N(v('name'), f ? 'פלונית בת פלונית' : 'פלוני בן פלונית') + ' בַּעֲבוּר שֶׁ' + N(v('donor'), 'פלוני') + ' נודֵר צְדָקָה ' + (f ? 'בַּעֲבוּרָהּ' : 'בַּעֲבוּרו	⟪לוני\') + \' נודֵר צְדָקָה \' + (f ? \'בַּעֲבוּרָהּ\' :⟫') +
          ', בִּשכַר זֶה הַקָּדושׁ בָּרוּךְ הוּא יִמָלֵא רַחֲמִים 	⟪⟫' + (f ? 'עָלֶיהָ לְהַחֲלִימָהּ וּלְרַפְּאתָהּ וּלְהַחֲזִיקָהּ וּלְהַחֲיותָהּ, וְיִשְׁלַח לָהּ	⟪ הַקָּדושׁ בָּרוּךְ הוּא יִמָלֵא רַחֲמִים \' + (f ?⟫' : 'עָלָיו לְהַחֲלִימו וּלְרַפְּאתו וּלְהַחֲזִיקו וּלְהַחֲיותו, וְיִשְׁלַח לו	⟪וּלְהַחֲזִיקָהּ וּלְהַחֲיותָהּ, וְיִשְׁלַח לָהּ\' :⟫') +
          ' מְהֵרָה רְפוּאָה שְׁלֵמָה מִן הַשָּׁמַיִם 	⟪⟫' + (f ? 'לְכָל אֵבָרֶיהּ וּלְכָל גִּידֶיהָ	⟪מְהֵרָה רְפוּאָה שְׁלֵמָה מִן הַשָּׁמַיִם \' + (f ?⟫' : 'לִרְמַ"ח אֵבָרָיו וּשְׁסָ"ה גִּידָיו	⟪יִם \' + (f ? \'לְכָל אֵבָרֶיהּ וּלְכָל גִּידֶיהָ\' :⟫') + ' בְּתוךְ שְׁאָר חולֵי יִשרָאֵל, רְפוּאַת הַנֶּפֶשׁ וּרְפוּאַת הַגּוּף,	⟪דֶיהָ\' : \'לִרְמַ"ח אֵבָרָיו וּשְׁסָ"ה גִּידָיו\') +⟫' + tail + ' הַשְׁתָּא בַּעֲגָלָא וּבִזְמַן קָרִיב. וְנאמַר אָמֵן:';
      }
    },
    ben: {
      label: 'Accouchée d’un garçon', fields: ['name'],
      build: function () {
        return MB_FULL + ', שרָה רִבְקָה רָחֵל וְלֵאָה, הוּא יְבָרֵךְ אֶת הָאִשָּׁה הַיּולֶדֶת ' + N(v('name'), 'פלונית בת פלוני') + ' וְאֶת בְּנָהּ שֶׁנּולַד לָהּ לְמַזָּל טוב, בַּעֲבוּר שֶׁבַּעְלָהּ וְאָבִיו נודֵר צְדָקָה בַּעֲדָם, בִּשכַר זֶה יִזְכּוּ אָבִיו וְאִמו לְהַכְנִיסו בִּבְרִיתו שֶׁל אַבְרָהָם אָבִינוּ וּלְגַדְּלו לְתורָה וּלְחֻפָּה וּלְמַעֲשים טובִים. וְנאמַר אָמֵן:';
      }
    },
    bat: {
      label: 'Accouchée d’une fille et nom du bébé', fields: ['name', 'baby'],
      build: function () {
        return MB_FULL + ', שרָה רִבְקָה רָחֵל וְלֵאָה, הוּא יְבָרֵךְ אֶת הָאִשָּׁה הַיּולֶדֶת ' + N(v('name'), 'פלונית בת פלוני') + ' וְאֶת בִּתָּהּ שֶׁנּולְדָה לָהּ לְמַזָּל טוב, וְיִקָּרֵא שְׁמָהּ בְּיִשרָאֵל ' + N(v('baby'), 'פלונית בת פלוני') + ', בַּעֲבוּר שֶׁבַּעְלָהּ וְאָבִיהָ נודֵר צְדָקָה בַּעֲדָן, בִּשכַר זֶה יִזְכּוּ אָבִיהָ וְאִמָהּ לְגַדְּלָה לְתורָה וּלְחֻפָּה וּלְמַעֲשים טובִים. וְנאמַר אָמֵן:';
      }
    },
    tzahal: {
      label: 'Pour les soldats de Tsahal', fields: [],
      build: function () {
        return [MB.replace('אֲבותֵינוּ', 'אֲבוֹתֵינוּ').replace('וְיַעֲקב', 'וְיַעֲקֹב'), 'הוּא יְבָרֵךְ אֶת חַיָּלֵי צְבָא הֲגַנָּה לְיִשְׂרָאֵל', 'הָעוֹמְדִים עַל מִשְׁמַר אַרְצֵנוּ וְעָרֵי אֱלֹהֵינוּ	⟪ְבָרֵךְ אֶת חַיָּלֵי צְבָא הֲגַנָּה לְיִשְׂרָאֵל\',⟫', 'מִגְּבוּל הַלְּבָנוֹן וְעַד מִדְבַּר מִצְרַיִם	⟪מְדִים עַל מִשְׁמַר אַרְצֵנוּ וְעָרֵי אֱלֹהֵינוּ\',⟫', 'וּמִן הַיָּם הַגָּדוֹל עַד לְבוֹא הָעֲרָבָה בַּיַּבָּשָׁה בָּאֲוִיר וּבַיָּם	⟪ \'מִגְּבוּל הַלְּבָנוֹן וְעַד מִדְבַּר מִצְרַיִם\',⟫', 'יִתֵּן ה\' אֶת אוֹיְבֵינוּ הַקָּמִים עָלֵינוּ נִגָּפִים לִפְנֵיהֶם	⟪ְבוֹא הָעֲרָבָה בַּיַּבָּשָׁה בָּאֲוִיר וּבַיָּם\',⟫', 'הַקָּדוֹשׁ בָּרוּךְ הוּא יִשְׁמֹר וְיַצִּיל אֶת חַיָלֵינוּ מִכָּל צָרָה וְצוּקָה וּמִכָּל נֶגַע וּמַחֲלָה	⟪יְבֵינוּ הַקָּמִים עָלֵינוּ נִגָּפִים לִפְנֵיהֶם\',⟫', 'וְיִשְׁלַח בְּרָכָה וְהַצְלָחָה בְּכָל מַעֲשֵׂה יְדֵיהֶם	⟪ּ מִכָּל צָרָה וְצוּקָה וּמִכָּל נֶגַע וּמַחֲלָה\',⟫', 'יַדְבֵּר שׂוֹנְאֵינוּ תַּחְתֵּיהֶם וִיעַטְרֵם בְּכֶתֶר יְשׁוּעָה וּבְעֲטֶרֶת נִצָּחוֹן	⟪ַח בְּרָכָה וְהַצְלָחָה בְּכָל מַעֲשֵׂה יְדֵיהֶם\',⟫', 'וִיקֻיַּם בָּהֶם הַכָּתוּב:	⟪עַטְרֵם בְּכֶתֶר יְשׁוּעָה וּבְעֲטֶרֶת נִצָּחוֹן\',⟫', 'כִּי ה\' אֱלֹהֵיכֶם הַהֹלֵךְ עִמָּכֶם לְהִלָּחֵם לָכֶם עִם אֹיְבֵיכֶם לְהוֹשִׁיעַ אֶתְכֶם	⟪עֲטֶרֶת נִצָּחוֹן\', \'וִיקֻיַּם בָּהֶם הַכָּתוּב:\',⟫', 'וְנֹאמַר אָמֵן	⟪ִלָּחֵם לָכֶם עִם אֹיְבֵיכֶם לְהוֹשִׁיעַ אֶתְכֶם\',⟫'].join('\n');
      }
    }
  };
  // נוסח ספרד: סידור "תורת אמת" (נחלת הכלל), דרך ספריא. אותם שדות, נוסח אחר.
  var MBS = 'מִי שֶׁבֵּרַךְ אֲבוֹתֵינוּ אַבְרָהָם יִצְחָק וְיַעֲקֹב	⟪var MBS =⟫', MBS_FULL = MBS + ' משֶׁה וְאַהֲרֹן דָּוִד וּשְׁלֹמֹה';
  function oleh_s() {
    var yt = v('yt'), rh = v('rh');
    return MBS + ' הוּא יְבָרֵךְ אֶת ' + N(v('name'), 'פלוני בן פלוני') + ' בַּעֲבוּר שֶׁעָלָה לַתּוֹרָה לִכְבוֹד הַמָּקוֹם לִכְבוֹד הַתּוֹרָה' +
      (v('sh') ? ' וְלִכְבוֹד הַשַּׁבָּת	⟪(v(\'sh\') ?⟫' : '') + (yt ? ' וְלִכְבוֹד הַרֶגֶל	⟪(v(\'sh\') ? \' וְלִכְבוֹד הַשַּׁבָּת\' : \'\') + (yt ?⟫' : '') + (rh ? ' וְלִכְבוֹד יוֹם הַדִּין	⟪ : \'\') + (yt ? \' וְלִכְבוֹד הַרֶגֶל\' : \'\') + (rh ?⟫' : '') +
      ', וּבִשְׂכַר זֶה הַקָּדוֹשׁ בָּרוּךְ הוּא יִשְׁמְרֵהוּ וְיַצִּילֵהוּ מִכָּל צָרָה וְצוּקָה וּמִכָּל נֶגַע וּמַחֲלָה וְיִשְׁלַח בְּרָכָה וְהַצְלָחָה בְּכָל מַעֲשֵׂה יָדָיו	⟪⟫' +
      (yt ? ' וְיִזְכֶּה לַעֲלוֹת לָרֶגֶל	⟪(yt ?⟫' : '') + (rh ? ' וְיִכְתְּבֵהוּ וְיַחְתְּמֵהוּ לְחַיִּים טוֹבִים בָּזֶה הַיּוֹם	⟪(yt ? \' וְיִזְכֶּה לַעֲלוֹת לָרֶגֶל\' : \'\') + (rh ?⟫' : '') +
      ' עִם כָּל יִשְׂרָאֵל אֶחָיו וְנֹאמַר אָמֵן:	⟪⟫';
  }
  var SEFARD = {
    oleh: { build: oleh_s },
    barmitzva: { build: oleh_s, after: 'Après que le garçon a récité la dernière bénédiction, son père dit : בָּרוּךְ שֶׁפְּטָרַנִי מֵעָנְשׁוֹ שֶׁלָזֶה:', note: 'Le siddour Torat Emet (noussa’h séfarade) n’a pas de Michebérakh propre à la bar-mitsva : voici donc celui du olé à la Torah, suivi de « Baroukh chepétarani ».' },
    choleh: {
      build: function () {
        var f = v('gender') === 'f';
        return MBS_FULL + ' הוּא יְבָרֵךְ אֶת ' + (f ? 'הַחוֹלַנִּית ' : 'הַחוֹלֶה 	⟪L + \' הוּא יְבָרֵךְ אֶת \' + (f ? \'הַחוֹלַנִּית \' :⟫') + N(v('name'), f ? 'פלונית בת פלונית' : 'פלוני בן פלונית') + ' בַּעֲבוּר שֶׁ' + N(v('donor'), 'פלוני') + ' יִתֵּן מַתָּנָה ' + (f ? 'בַּעֲבוּרָהּ' : 'בַּעֲבוּרוֹ	⟪ני\') + \' יִתֵּן מַתָּנָה \' + (f ? \'בַּעֲבוּרָהּ\' :⟫') +
          ', בִּשְׂכַר זֶה הַקָּדוֹשׁ בָּרוּךְ הוּא יְמַלֵּא רַחֲמִים 	⟪⟫' + (f ? 'עָלֶיהָ לְהַחֲלִימָהּ וּלְרַפְּאֹתָהּ וּלְהַחֲזִיקָהּ וּלְהַחֲיוֹתָהּ, וְיִשְׁלַח לָהּ	⟪ַקָּדוֹשׁ בָּרוּךְ הוּא יְמַלֵּא רַחֲמִים \' + (f ?⟫' : 'עָלָיו לְהַחֲלִימוֹ וּלְרַפְּאֹתוֹ וּלְהַחֲזִיקוֹ וּלְהַחֲיוֹתוֹ, וְיִשְׁלַח לוֹ	⟪ּלְהַחֲזִיקָהּ וּלְהַחֲיוֹתָהּ, וְיִשְׁלַח לָהּ\' :⟫') +
          ' מְהֵרָה רְפוּאָה שְׁלֵמָה מִן הַשָּׁמַיִם 	⟪⟫' + (f ? 'לְכָל אֵבָרֶיה וּלְכָל גִּידֶיהָ	⟪מְהֵרָה רְפוּאָה שְׁלֵמָה מִן הַשָּׁמַיִם \' + (f ?⟫' : 'לְרַמַ"ח אֵבָרָיו וּשְׁסָ"ה גִּידָיו	⟪ַיִם \' + (f ? \'לְכָל אֵבָרֶיה וּלְכָל גִּידֶיהָ\' :⟫') + ' בְּתוֹךְ שְׁאָר חוֹלֵי יִשְׂרָאֵל, רְפוּאַת הַנֶּפֶשׁ וּרְפוּאַת הַגּוּף	⟪דֶיהָ\' : \'לְרַמַ"ח אֵבָרָיו וּשְׁסָ"ה גִּידָיו\') +⟫' +
          (v('sh') ? ' שַׁבָּת הִיא מִלִזְּעוֹק וּרְפוּאָה קְרוֹבָה לָבוֹא.	⟪(v(\'sh\') ?⟫' : '') + (v('yt') ? ' יוֹם טוֹב הוא מִלִזְּעוֹק וּרְפוּאָה קְרוֹבָה לָבוֹא	⟪ֹק וּרְפוּאָה קְרוֹבָה לָבוֹא.\' : \'\') + (v(\'yt\') ?⟫' : '') + ', הַשְׁתָּא בַּעֲגָלָא וּבִזְמַן קָרִיב. וְנֹאמַר אָמֵן:	⟪וא מִלִזְּעוֹק וּרְפוּאָה קְרוֹבָה לָבוֹא\' : \'\') +⟫';
      }
    },
    ben: {
      build: function () {
        return MBS_FULL + ' הוּא יְבָרֵךְ אֶת הָאִשָּׁה הַיּוֹלֶדֶת ' + N(v('name'), 'פלונית בת פלוני') + ' וְאֶת בְּנָהּ הַנּוֹלָד לָהּ בְּמַזָּל טוֹב, בַּעֲבוּר שֶׁבַּעְלָהּ יִתֵּן לִצְדָקָה בַּעֲדָהּ, בִּשְׂכַר זֶה יִזְכּוּ אָבִיו וְאִמוֹ לְהַכְנִיסוֹ בִּבְרִיתוֹ שֶׁל אַבְרָהָם אָבִינוּ בְּעִתּוֹ וּבִזְמַנּוֹ וּלְגַדְּלוֹ לְתוֹרָה וּלְחֻפָּה וּלְמַעֲשִׂים טוֹבִים. וְנֹאמַר אָמֵן:';
      }
    },
    bat: {
      build: function () {
        return MBS_FULL + ' הוּא יְבָרֵךְ אֶת הָאִשָּׁה הַיּוֹלֶדֶת ' + N(v('name'), 'פלונית בת פלוני') + ' וְאֶת בִּתָּהּ הַנּוֹלְדָה לָהּ בְּמַזָּל טוֹב, וְיִקָּרֵא שְׁמָהּ בְּיִשְׂרָאֵל ' + N(v('baby'), 'פלונית בת פלוני') + ', בַּעֲבוּר שֶׁבַּעְלָהּ יִתֵּן לִצְדָקָה בַּעֲדָהּ, בִּשְׂכַר זֶה יִזְכּוּ אָבִיהָ וְאִמָהּ לְגַדְּלָה לְתוֹרָה וּלְחֻפָּה וּלְמַעֲשִׂים טוֹבִים. וְנֹאמַר אָמֵן:';
      }
    }
  };
  // מי שברך לקהל, נוסח עדות המזרח (מהדורת שלייסבו, CC0). את שם ה' כותבים ה', כי זה טקסט שנשלח ומודפס.
  KINDS.kahal = {
    label: 'Pour la communauté (Edot HaMizra’h)', fields: ['occ'],
    build: function () {
      return 'מִי שֶׁבֵּרַךְ אֲבוֹתֵינוּ אַבְרָהָם יִצְחָק וְיַעֲקֹב וּמֹשֶׁה וְאַהֲרֹן וְדָוִד וּשְׁלֹמֹה, וְכָל הַקְּהִלּוֹת הַקְּדוֹשׁוֹת וְהַטְּהוֹרוֹת, הוּא יְבָרֵךְ אֶת־כָּל־הַקָּהָל הַקָּדוֹשׁ הַזֶּה, גְּדוֹלִים וּקְטַנִּים, הֵם וּנְשֵׁיהֶם וּבְנֵיהֶם וְתַלְמִידֵיהֶם, וְכָל־אֲשֶׁר לָהֶם. מַלְכָּא דְעָלְמָא הוּא יְבָרֵךְ יַתְכוֹן, וִיזַכֶּה יַתְכוֹן, וְיִשְׁמַע בְּקָל צְלוֹתְכוֹן, תִּתְפָּרְקוּן וְתִשְׁתֵּזְבוּן מִכָּל צָרָה וְעַקְתָּא, וִיהֵא מֵימְרָא דַּה\' בְּסַעְדְכֶם, וְיָגֵן בַּעַדְכֶם, וְיִפְרוֹשׂ סֻכַּת שְׁלוֹמוֹ עֲלֵיכֶם, וְיִטַּע בֵּינֵיכֶם אַהֲבָה וְאַחְוָה, שָׁלוֹם וְרֵעוּת, וִיסַלֵּק שִׂנְאַת חִנָּם מִבֵּינֵיכֶם, וְיִשְׁבּוֹר עֹל הַגּוֹיִם מֵעַל צַוָּארֵיכֶם, וִיקַיֵּם בָּכֶם מִקְרָא שֶׁכָּתוּב ה\' אֱלֹהֵי אֲבוֹתֵכֶם יֹסֵף עֲלֵיכֶם כָּכֶם אֶלֶף פְּעָמִים וִיבָרֵךְ אֶתְכֶם כַּאֲשֶׁר דִּבֶּר לָכֶם:' +
        (v('rh') ? ' וְיִכְתָּבְכֶם הָאֵל בְּסֵפֶר חַיִּים טוֹבִים.	⟪(v(\'rh\') ?⟫' : '') + ' וְכֵן יְהִי רָצוֹן וְנֹאמַר אָמֵן:	⟪ְתָּבְכֶם הָאֵל בְּסֵפֶר חַיִּים טוֹבִים.\' : \'\') +⟫';
    },
    note: 'Noussa’h Edot HaMizra’h, édition Schlesinger. La case « Roch Hachana et Yom Kippour » ajoute la phrase de Chabbat Chouva.'
  };
  // נוסח מרוקאי: מילה במילה מהסידור ששלח גילעד (assets/misheberach-maroko.js, נבנה מ-tools/maroko-misheberach-source.txt).
  // השם נכנס במקום "(שם ושם משפחה)", והתוספות שבסוגריים (שבת, שבת שובה, יולדת) נכנסות רק כשמסמנים אותן.
  var MR = window.MB_MAROKO, MRT = window.MB_MAROKO_TPL;
  function mt(key) { return MRT(MR[key], false, v, function (ph) { return N(v('name'), ph); }).replace(/^\n+/, ''); }
  var MAROKO = {
    oleh: { label: 'Pour le olé à la Torah', checks: function () { return v('short') ? ['short', 'yt', 'rh'] : ['short', 'rh']; }, name: 'Prénom et nom du olé', build: function () { return mt(v('short') ? 'oleh_short' : 'oleh'); } },
    barmitzva: { label: 'Pour une bar-mitsva', checks: ['rh'], name: 'Prénom et nom du garçon', build: function () { return mt('barmitzva'); } },
    batmitzva: { label: 'Pour une bat-mitsva', checks: [], name: 'Prénom et nom de la jeune fille', build: function () { return mt('batmitzva'); } },
    choleh: { label: 'Pour un malade', gender: true, checks: ['sh'], name: 'Prénom et nom du malade', build: function () { return mt(v('gender') === 'f' ? 'choleh_f' : 'choleh_m'); } },
    isha: { label: 'Pour une femme et une accouchée', checks: ['yol'], name: 'Prénom et nom de la femme', build: function () { return mt('isha'); } },
    chatan: { label: 'Pour le ‘hatan (Chabbat ‘Hatan)', checks: ['rh'], name: 'Prénom et nom du ‘hatan', build: function () { return mt('chatan'); }, after: function () { return 'Quand le ‘hatan regagne sa place, l’officiant lui dit : ' + MR.lech_leshalom; } },
    kallah: { label: 'Pour la kalla', checks: [], name: 'Prénom et nom de la kalla', build: function () { return mt('kallah'); } },
    tzahal: { label: 'Pour les soldats de Tsahal', checks: [], build: function () { return mt('tzahal'); } },
    kahal: { label: 'Pour la communauté', checks: ['rh'], build: function () { return mt('kahal'); } },
    medina: { label: 'Prière pour la paix de l’État', title: 'Prière pour la paix de l’État', checks: [], build: function () { return mt('medina'); } },
    hanoten: { label: 'Hanoten Techoua (bénédiction du gouvernement, coutume des Maghrébins)', title: 'Hanoten Techoua', checks: [], build: function () { return mt('hanoten'); } },
    shvuyim: { label: 'Pour les disparus et les captifs', checks: [], build: function () { return mt('shvuyim'); } },
    yizkor: { label: 'Yizkor pour les soldats de Tsahal tombés', title: 'Yizkor pour les soldats de Tsahal tombés', checks: [], build: function () { return mt('yizkor'); } },
    hashkava: { label: 'Hachkava', title: 'Hachkava', gender: true, checks: function () { return v('gender') === 'f' || v('short') ? ['short'] : ['short', 'gadol']; }, name: 'Prénom et nom du défunt ou de la défunte',
      build: function () { var f = v('gender') === 'f'; return mt(v('short') ? (f ? 'hashkava_short_f' : 'hashkava_short_m') : (f ? 'hashkava_f' : 'hashkava_m')); } }
  };
  var SRC = { ashkenaz: 'Siddour ashkénaze, édition « Daat », domaine public', sefard: 'Siddour séfarade, « Torat Emet », domaine public', maroko: 'Siddour selon la coutume du Maroc, « Chaar HaGabbaï » (p. 1247–1258), mot pour mot' };
  var LABELS = {
    oleh: ['Nom du olé', 'Yaakov ben Avraham'], barmitzva: ['Nom du garçon', 'Yossef ben Yaakov'],
    choleh: ['Nom du malade et de sa mère', 'Moché ben Sarah'], ben: ['Nom de l’accouchée et de son père', 'Ra’hel bat Yits’hak'], bat: ['Nom de l’accouchée et de son père', 'Ra’hel bat Yits’hak']
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isM() { return v('nusach') === 'maroko' && !!MR; }
  function K() {
    if (isM()) {
      var m = MAROKO[v('k')] || MAROKO.oleh;
      return { label: m.label, title: m.title, build: m.build, after: m.after && m.after(), note: m.note && m.note(), m: m };
    }
    var base = KINDS[v('k')] || KINDS.oleh, sf = v('nusach') === 'sefard' && SEFARD[v('k')];
    if (!sf) return base;
    return { label: base.label, fields: base.fields, build: sf.build, after: sf.after || base.after, note: sf.note };
  }
  function title(kk) { return kk.title || 'Mi Cheberakh · ' + kk.label; }
  var ALL_OPTS = $('mb-k').innerHTML;
  function setKinds() {
    var sel = $('mb-k'), mode = isM() ? 'm' : 'a', cur = sel.value;
    if (sel.getAttribute('data-set') === mode) return;
    sel.innerHTML = mode === 'm' ? Object.keys(MAROKO).map(function (k) { return '<option value="' + k + '">' + MAROKO[k].label + '</option>'; }).join('') : ALL_OPTS;
    sel.setAttribute('data-set', mode);
    sel.value = cur; if (sel.selectedIndex < 0) sel.selectedIndex = 0;
  }
  function plain() { return K().build().replace(/[\u0001\u0002]/g, ''); }
  function render() {
    setKinds();
    var k = v('k') || 'oleh', kk = K(), f = kk.fields || [];
    ['short', 'yol', 'gadol'].forEach(function (c) { $('mb-' + c + '-wrap').hidden = true; });
    $('mb-sh-wrap').hidden = $('mb-yt-wrap').hidden = false;
    $('mb-rh-l').textContent = 'Roch Hachana et Yom Kippour'; $('mb-gender-l').textContent = 'Le malade';
    $('mb-name-wrap').hidden = f.indexOf('name') < 0;
    if (LABELS[k]) { $('mb-name-l').textContent = LABELS[k][0]; $('mb-name').placeholder = LABELS[k][1]; }
    $('mb-donor-wrap').hidden = f.indexOf('donor') < 0;
    $('mb-gender-wrap').hidden = f.indexOf('gender') < 0;
    $('mb-baby-wrap').hidden = f.indexOf('baby') < 0;
    $('mb-occ-wrap').hidden = f.indexOf('occ') < 0 && f.indexOf('occ2') < 0;
    $('mb-rh-wrap').hidden = f.indexOf('occ') < 0;
    if (kk.m) {
      var m = kk.m, ch = typeof m.checks === 'function' ? m.checks() : m.checks;
      $('mb-name-wrap').hidden = !m.name; if (m.name) { $('mb-name-l').textContent = m.name; $('mb-name').placeholder = 'Moshé Cohen'; }
      $('mb-donor-wrap').hidden = $('mb-baby-wrap').hidden = true;
      $('mb-gender-wrap').hidden = !m.gender; $('mb-gender-l').textContent = k === 'hashkava' ? 'Le défunt / la défunte' : 'Le malade';
      ['sh', 'yt', 'rh', 'short', 'yol', 'gadol'].forEach(function (c) { $('mb-' + c + '-wrap').hidden = ch.indexOf(c) < 0; });
      $('mb-occ-wrap').hidden = !ch.length; $('mb-rh-l').textContent = 'Chabbat Chouva';
    }
    $('mb-title').textContent = title(kk);
    $('mb-text').innerHTML = esc(kk.build()).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>').replace(/\n/g, '<br>');
    $('mb-after').hidden = !kk.after; $('mb-after').textContent = kk.after || '';
    var ns = (k === 'kahal' && !kk.m) ? '' : (SRC[v('nusach')] || SRC.ashkenaz);
    $('mb-note').textContent = (kk.note ? kk.note + ' ' : '') + (ns ? 'Noussa’h : ' + ns + '.' : '');
    try { localStorage.setItem('kodesh-misheberach', JSON.stringify({ k: k, size: $('mb-size').value, nusach: v('nusach') })); } catch (e) {}
  }
  var q = new URLSearchParams(location.search), qn = q.get('n'), qk = q.get('k');
  try { var s = JSON.parse(localStorage.getItem('kodesh-misheberach') || '{}'); if (s.nusach) $('mb-nusach').value = s.nusach; setKinds(); if (s.k) $('mb-k').value = s.k; if (s.size) $('mb-size').value = s.size; } catch (e) {}
  if (qn && SRC[qn]) $('mb-nusach').value = qn;
  setKinds();
  if (qk && (isM() ? MAROKO[qk] : KINDS[qk])) $('mb-k').value = qk;
  if ($('mb-k').selectedIndex < 0) $('mb-k').selectedIndex = 0;
  function size() { $('mb-box').style.fontSize = $('mb-size').value + 'rem'; }
  form.addEventListener('input', render); form.addEventListener('change', render);
  $('mb-size').addEventListener('change', function () { size(); render(); });
  size(); render();
  function used(how) { if (window.toolUsed) window.toolUsed('misheberach', { how: how, k: v('k'), n: v('nusach') }); }
  $('mb-copy').addEventListener('click', function () {
    var b = this, t = title(K()) + '\n\n' + plain() + (K().after ? '\n\n' + K().after : '');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; used('copy'); setTimeout(function () { b.textContent = 'Copier'; }, 1800); });
  });
  $('mb-wa').addEventListener('click', function (e) { e.currentTarget.href = 'https://wa.me/?text=' + encodeURIComponent(title(K()) + '\n\n' + plain() + (K().after ? '\n\n' + K().after : '')); used('wa'); });
  $('mb-print').addEventListener('click', function () { used('print'); window.print(); });
  $('mb-full').addEventListener('click', function () {
    var b = $('mb-box'); used('fullscreen');
    if (b.requestFullscreen) b.requestFullscreen().catch(function () {});
  });
})();
