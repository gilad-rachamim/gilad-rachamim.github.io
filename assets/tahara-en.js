// SPDX-License-Identifier: GPL-3.0-or-later
/* Mikvah calendar and niddah (veset) calculator in English: /kodesh/tahara/en/, Spanish: /kodesh/tahara/es/
   and in French: /kodesh/tahara/fr/ (by <html lang>; French uses the diaspora Yom Tov calendar).
   Calculation module: assets/tahara-core.js (same rules and sources as the Hebrew tools, docs/tahara-rules.md).
   Everything runs in the browser; nothing is saved or sent. A calculation aid, not a halachic ruling. */
(function () {
  'use strict';
  var H, C;
  var METHODS = [
    ['sephardi_ovadia', 'Sephardic (Rabbi Ovadia Yosef)'],
    ['morocco', 'Moroccan custom'],
    ['ben_ish_chai', 'Ben Ish Chai / Rabbi Mordechai Eliyahu'],
    ['ashkenaz', 'Ashkenazi (Shulchan Aruch, Rema, Shach)'],
    ['chabad', 'Chabad (Shulchan Aruch HaRav)']
  ];
  var ALERT = {
    hefsek_yom_tov: 'The hefsek tahara falls on a Yom Tov. Ask a rabbi how to do it.',
    hefsek_shabbat: 'The hefsek tahara falls on Shabbat. Ask a rabbi how to do it.',
    postponed_yom_kippur: 'The seventh clean day ends on Yom Kippur, so immersion moves to the next night.',
    postponed_tisha_bav: 'The seventh clean day ends on Tisha B\'Av, so immersion moves to the next night.',
    leil_shabbat: 'The mikvah night is a Friday night (Shabbat). Ask a rabbi about your custom.',
    motzei_shabbat: 'The mikvah night is Saturday night, after Shabbat ends. Plan the preparations ahead.',
    yom_tov: 'The mikvah night is the night of a Yom Tov. Ask a rabbi.'
  };
  var UNV = {
    min_days: 'The number of waiting days before the hefsek was not verified for this custom in the sources used here, so it is shown as the stricter count. Ask a rabbi.',
    leil_shabbat: 'Immersion on a Friday night was not verified for this custom. Ask a rabbi.'
  };
  var EN = {
    methods: METHODS, alert: ALERT, unv: UNV,
    night: function (g, h) { return 'Night: evening of ' + g + ' (after nightfall) · ' + h; },
    day: function (g, h) { return 'Day: ' + g + ' · ' + h; },
    hintM: 'Choose the day the period began, and the result appears here.',
    hintV: 'Enter the start of the last period, and the days to be careful appear here.',
    earliest: 'Earliest hefsek tahara',
    dayN: function (n) { return 'Day ' + n + ' counting the first day of bleeding as day 1'; },
    yours: 'Your hefsek tahara', clean: 'Seven clean days', to: function (a, b) { return a + ' to ' + b; },
    cleanNote: 'Counted from the day after the hefsek tahara',
    mikvah: 'Mikvah night', eve: function (g) { return 'Evening of ' + g; },
    begins: function (h) { return 'After nightfall · the night that begins ' + h; },
    mNote: 'Dates assume the bleeding stopped and the hefsek tahara and every one of the seven days were kept as your rabbi taught you. If anything differs, ask a rabbi.',
    beinonit: 'Onah beinonit (the 30th day)', beinonitN: 'Day 30 counting the day of the period as day 1.',
    chodesh: 'Veset hachodesh (same Hebrew date next month)',
    sameDay: 'Same day as the 30th day in this month.', byDate: 'Counted by the Hebrew date, not by number of days.',
    both: 'The period began on the 30th of the Hebrew month and the next month has only 29 days. Both dates are shown, and a rabbi should be asked.',
    haflaga: 'Veset haflagah (same interval again)',
    haflagaN: function (n) { return 'The interval between the last two periods was ' + n + ' days, counting both days.'; },
    from: 'From the period that began: ',
    morocco: 'Moroccan custom: 5 days, as instructed by Rabbi Shaul Azriel. The original North African custom was 7 days; if that is your practice, count 7. Important: the 5 days are the preferred practice (lechatchila). In pressing circumstances there is much room to be lenient, following the Shulchan Aruch: (a) 4 days suffice, with the hefsek tahara on day 4 (counted by the Shulchan Aruch from the day of relations, YD 196:11); (b) even without waiting 4 days, wash that place well with warm water (or wipe it thoroughly), make the hefsek tahara as soon as the bleeding stops, and start the seven clean days the next day (YD 196:13). If there were no relations, according to the Shulchan Aruch there is no waiting at all (YD 196:11). In practice, ask a rabbi.',
    orZarua: function (rec, w) { return 'Or zarua: the onah just before each of these ' + (rec ? 'is recommended as a stricter practice' : 'is also kept') + ' in your custom (' + w + ' before the 30th day).'; },
    d31: 'Ashkenazi custom: the 31st day is kept in addition to the 30th, so a full month shows two days to be careful.',
    h24: 'Chabad custom: the whole 24 hours of the 30th day.',
    vNote: 'These are the times to be careful about and to check for a flow, according to the custom you chose. A woman with a fixed veset, who is pregnant or nursing, or who uses hormonal medication follows different rules: ask a rabbi.'
  };
  // צרפתית: תרגום מדויק של הטקסט האנגלי, בלי פסיקה חדשה. \u00a0 = רווח קשיח לפני : ? !
  var FR = {
    methods: [
      ['sephardi_ovadia', 'Séfarade (Rav Ovadia Yossef)'],
      ['morocco', 'Coutume marocaine'],
      ['ben_ish_chai', 'Ben Ich ‘Haï / Rav Mordekhaï Eliahou'],
      ['ashkenaz', 'Ashkénaze (Choul’han Aroukh, Rema, Chakh)'],
      ['chabad', 'Habad (Choul’han Aroukh HaRav)']
    ],
    alert: {
      hefsek_yom_tov: 'Le hefsek tahara tombe un jour de Yom Tov. Demandez à un rav comment le faire.',
      hefsek_shabbat: 'Le hefsek tahara tombe Chabbat. Demandez à un rav comment le faire.',
      postponed_yom_kippur: 'Le septième jour propre se termine à Yom Kippour\u00a0: l’immersion est repoussée à la nuit suivante.',
      postponed_tisha_bav: 'Le septième jour propre se termine à Ticha Béav\u00a0: l’immersion est repoussée à la nuit suivante.',
      leil_shabbat: 'La nuit du mikvé est un vendredi soir (Chabbat). Interrogez un rav sur votre coutume.',
      motzei_shabbat: 'La nuit du mikvé est le samedi soir, après la sortie de Chabbat. Prévoyez les préparatifs à l’avance.',
      yom_tov: 'La nuit du mikvé est un soir de Yom Tov. Demandez à un rav.'
    },
    diaspora: ' (Second jour de fête, observé hors d’Israël.)',
    unv: {
      min_days: 'Le nombre de jours d’attente avant le hefsek n’a pas été vérifié pour cette coutume dans les sources utilisées ici\u00a0; c’est donc le compte le plus strict qui est affiché. Demandez à un rav.',
      leil_shabbat: 'L’immersion un vendredi soir n’a pas été vérifiée pour cette coutume. Demandez à un rav.'
    },
    night: function (g, h) { return 'Nuit\u00a0: le soir du ' + g + ' (après la tombée de la nuit) · ' + h; },
    day: function (g, h) { return 'Jour\u00a0: ' + g + ' · ' + h; },
    hintM: 'Choisissez le jour où les règles ont commencé, et le résultat s’affiche ici.',
    hintV: 'Saisissez le début des dernières règles, et les jours de vigilance s’affichent ici.',
    earliest: 'Hefsek tahara au plus tôt',
    dayN: function (n) { return 'Jour ' + n + ', le premier jour des saignements comptant comme jour 1'; },
    yours: 'Votre hefsek tahara', clean: 'Les sept jours propres', to: function (a, b) { return 'Du ' + a + ' au ' + b; },
    cleanNote: 'Comptés à partir du lendemain du hefsek tahara',
    mikvah: 'Soir du mikvé', eve: function (g) { return 'Le soir du ' + g; },
    begins: function (h) { return 'Après la tombée de la nuit · la nuit qui ouvre le ' + h; },
    mNote: 'Ces dates supposent que les saignements ont cessé et que le hefsek tahara ainsi que chacun des sept jours ont été observés comme votre rav vous l’a enseigné. Si quelque chose diffère, demandez à un rav.',
    beinonit: 'Onah beinonit (le 30e jour)', beinonitN: 'Le 30e jour, le jour des règles comptant comme jour 1.',
    chodesh: 'Veset ha’hodech (même date hébraïque le mois suivant)',
    sameDay: 'Ce mois-ci, même jour que le 30e jour.', byDate: 'Compté d’après la date hébraïque, et non d’après le nombre de jours.',
    both: 'Les règles ont commencé le 30 du mois hébraïque et le mois suivant n’a que 29 jours. Les deux dates sont affichées, et il faut interroger un rav.',
    haflaga: 'Veset haflaga (le même intervalle à nouveau)',
    haflagaN: function (n) { return 'L’intervalle entre les deux dernières règles était de ' + n + ' jours, les deux jours compris.'; },
    from: 'À partir des règles commencées\u00a0: ',
    morocco: 'Coutume marocaine\u00a0: 5 jours, selon l’instruction du Rav Chaoul Azriel. La coutume d’origine en Afrique du Nord était de 7 jours\u00a0; si vous la suivez, comptez 7. Important\u00a0: les 5 jours sont la pratique a priori (lekhatekhila). En cas de nécessité pressante, il y a largement place pour être indulgent, selon le Choul’han Aroukh\u00a0: (a) 4 jours suffisent, avec le hefsek tahara le 4e jour (le Choul’han Aroukh compte à partir du jour des rapports, YD 196,11)\u00a0; (b) même sans attendre 4 jours, bien laver cet endroit à l’eau chaude (ou l’essuyer soigneusement), faire le hefsek tahara dès que le saignement cesse et commencer les sept jours propres le lendemain (YD 196,13). S’il n’y a pas eu de rapports, selon le Choul’han Aroukh il n’y a aucune attente (YD 196,11). En pratique, demandez à un rav.',
    orZarua: function (rec, w) { return 'Or zaroua\u00a0: l’onah qui précède immédiatement chacune de ces dates ' + (rec ? 'est recommandée comme pratique plus stricte' : 'est également observée') + ' selon votre coutume (avant le 30e jour\u00a0: ' + w + ').'; },
    d31: 'Coutume ashkénaze\u00a0: le 31e jour est observé en plus du 30e, si bien qu’un mois plein donne deux jours de vigilance.',
    h24: 'Coutume Habad\u00a0: les 24 heures entières du 30e jour.',
    vNote: 'Ce sont les moments où il faut être vigilante et vérifier s’il y a un écoulement, selon la coutume que vous avez choisie. Une femme qui a un veset fixe, qui est enceinte ou qui allaite, ou qui prend un traitement hormonal, suit d’autres règles\u00a0: demandez à un rav.'
  };
  // español (es-419), trato de usted; calendario de la diáspora como en francés
  var ES = {
    methods: [
      ['sephardi_ovadia', 'Sefardí (Rav Ovadia Yosef)'],
      ['morocco', 'Costumbre marroquí'],
      ['ben_ish_chai', 'Ben Ish Jai / Rav Mordejai Eliyahu'],
      ['ashkenaz', 'Ashkenazí (Shulján Aruj, Ramá, Shaj)'],
      ['chabad', 'Jabad (Shulján Aruj HaRav)']
    ],
    alert: {
      hefsek_yom_tov: 'El hefsek tahará cae en Yom Tov. Consulte a un rabino cómo hacerlo.',
      hefsek_shabbat: 'El hefsek tahará cae en Shabat. Consulte a un rabino cómo hacerlo.',
      postponed_yom_kippur: 'El séptimo día limpio termina en Yom Kipur, así que la inmersión pasa a la noche siguiente.',
      postponed_tisha_bav: 'El séptimo día limpio termina en Tishá BeAv, así que la inmersión pasa a la noche siguiente.',
      leil_shabbat: 'La noche de la mikve es un viernes a la noche (Shabat). Consulte a un rabino sobre su costumbre.',
      motzei_shabbat: 'La noche de la mikve es el sábado a la noche, después de que termina Shabat. Planifique los preparativos con anticipación.',
      yom_tov: 'La noche de la mikve es una noche de Yom Tov. Consulte a un rabino.'
    },
    diaspora: ' (Segundo día de fiesta, que se observa fuera de Israel.)',
    unv: {
      min_days: 'La cantidad de días de espera antes del hefsek no se verificó para esta costumbre en las fuentes usadas aquí, por lo que se muestra la cuenta más estricta. Consulte a un rabino.',
      leil_shabbat: 'La inmersión un viernes a la noche no se verificó para esta costumbre. Consulte a un rabino.'
    },
    night: function (g, h) { return 'Noche: la noche del ' + g + ' (después del anochecer) · ' + h; },
    day: function (g, h) { return 'Día: ' + g + ' · ' + h; },
    hintM: 'Elija el día en que empezó el período y el resultado aparece aquí.',
    hintV: 'Ingrese el comienzo del último período y aquí aparecen los días de precaución.',
    earliest: 'Hefsek tahará más temprano',
    dayN: function (n) { return 'Día ' + n + ', contando el primer día del sangrado como día 1'; },
    yours: 'Su hefsek tahará', clean: 'Siete días limpios', to: function (a, b) { return 'Del ' + a + ' al ' + b; },
    cleanNote: 'Contados desde el día siguiente al hefsek tahará',
    mikvah: 'Noche de la mikve', eve: function (g) { return 'La noche del ' + g; },
    begins: function (h) { return 'Después del anochecer · la noche con la que empieza el ' + h; },
    mNote: 'Las fechas suponen que el sangrado cesó y que el hefsek tahará y cada uno de los siete días se cumplieron como se lo enseñó su rabino. Si algo fue distinto, consulte a un rabino.',
    beinonit: 'Oná beinonit (el día 30)', beinonitN: 'El día 30, contando el día del período como día 1.',
    chodesh: 'Veset hajódesh (misma fecha hebrea del mes siguiente)',
    sameDay: 'Este mes coincide con el día 30.', byDate: 'Se cuenta por la fecha hebrea y no por la cantidad de días.',
    both: 'El período empezó el 30 del mes hebreo y el mes siguiente tiene solo 29 días. Se muestran las dos fechas, y hay que consultar a un rabino.',
    haflaga: 'Veset haflagá (el mismo intervalo otra vez)',
    haflagaN: function (n) { return 'El intervalo entre los dos últimos períodos fue de ' + n + ' días, contando ambos días.'; },
    from: 'A partir del período que empezó: ',
    morocco: 'Costumbre marroquí: 5 días, según la indicación del Rav Shaul Azriel. La costumbre original del norte de África era de 7 días; si esa es su práctica, cuente 7. Importante: los 5 días son la práctica preferida (lejatjilá). En caso de necesidad apremiante hay mucho lugar para ser indulgente, según el Shulján Aruj: (a) bastan 4 días, con el hefsek tahará el día 4 (el Shulján Aruj cuenta desde el día de las relaciones, YD 196:11); (b) incluso sin esperar 4 días, lave bien ese lugar con agua caliente (o límpielo a fondo), haga el hefsek tahará apenas cese el sangrado y empiece los siete días limpios al día siguiente (YD 196:13). Si no hubo relaciones, según el Shulján Aruj no hay ninguna espera (YD 196:11). En la práctica, consulte a un rabino.',
    orZarua: function (rec, w) { return 'Or zarúa: la oná que precede inmediatamente a cada una de estas fechas ' + (rec ? 'se recomienda como práctica más estricta' : 'también se observa') + ' según su costumbre (antes del día 30: ' + w + ').'; },
    d31: 'Costumbre ashkenazí: se observa el día 31 además del 30, de modo que un mes completo muestra dos días de precaución.',
    h24: 'Costumbre Jabad: las 24 horas completas del día 30.',
    vNote: 'Estos son los momentos en que hay que estar atenta y revisar si hay flujo, según la costumbre que eligió. Una mujer con un veset fijo, embarazada o en período de lactancia, o que usa medicación hormonal, sigue otras reglas: consulte a un rabino.'
  };
  var lang = (document.documentElement.getAttribute('lang') || '').slice(0, 2);
  var isFr = lang === 'fr', isEs = lang === 'es', isAbroad = isFr || isEs;
  var S = isFr ? FR : isEs ? ES : EN;
  // ל-hebcal אין locale צרפתי: שמות החודשים כמו ב-zmanim-en.js
  var HM_FR = { 'Nisan': 'Nissan', 'Iyyar': 'Iyar', 'Sivan': 'Sivan', 'Tamuz': 'Tamouz', 'Av': 'Av', 'Elul': 'Eloul', 'Tishrei': 'Tichri', 'Cheshvan': '‘Hechvan', 'Kislev': 'Kislev', 'Tevet': 'Tévet', "Sh'vat": 'Chevat', 'Adar': 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II' };
  var HM_ES = { 'Nisan': 'Nisán', 'Iyyar': 'Iyar', 'Sivan': 'Siván', 'Tamuz': 'Tamuz', 'Av': 'Av', 'Elul': 'Elul', 'Tishrei': 'Tishrei', 'Cheshvan': 'Jeshván', 'Kislev': 'Kislev', 'Tevet': 'Tevet', "Sh'vat": 'Shevat', 'Adar': 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II' };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function gd(g) {
    if (isFr) return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(g).replace(/ 1 /, ' 1er ');
    if (isEs) return new Intl.DateTimeFormat('es-419', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(g);
    return DOW[g.getDay()] + ', ' + MON[g.getMonth()] + ' ' + g.getDate() + ', ' + g.getFullYear();
  }
  function hd(abs) {
    var d = new H.HDate(abs);
    if (isEs) return d.getDate() + ' de ' + (HM_ES[d.getMonthName()] || d.getMonthName()) + ' de ' + d.getFullYear();
    if (!isFr) return d.render('en');
    return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + (HM_FR[d.getMonthName()] || d.getMonthName()) + ' ' + d.getFullYear();
  }
  // day onah: that daytime. night onah: the night that begins the evening before the Hebrew date's daytime.
  function when(d) {
    if (d.onah === 'night') return S.night(gd(d.gregEve), esc(hd(d.abs)));
    return S.day(gd(d.greg), esc(hd(d.abs)));
  }
  function preset(id) { return C.PRESETS[id] || C.PRESETS.sephardi_ovadia; }
  function opts(sel) {
    sel.innerHTML = S.methods.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('');
  }
  function today() { var n = new Date(); return C.ymd(n); }

  function runMikvah() {
    var out = $('tm-out'), v = $('tm-start').value;
    if (!v) { out.innerHTML = '<p class="tm-hint">' + S.hintM + '</p>'; return; }
    var p = preset($('tm-method').value), start = C.absFromYmd(v), hv = $('tm-hefsek').value;
    var r = C.mikveh(start, p, hv ? C.absFromYmd(hv) : null, !isAbroad);
    var h = '<dl class="tm-res">' +
      '<div><dt>' + S.earliest + '</dt><dd><b>' + gd(r.earliestHefsek.greg) + '</b><span>' + S.dayN(r.minDays) + ' &middot; ' + esc(hd(r.earliestHefsek.abs)) + '</span></dd></div>' +
      (r.hefsekLate ? '<div><dt>' + S.yours + '</dt><dd><b>' + gd(r.hefsek.greg) + '</b><span>' + esc(hd(r.hefsek.abs)) + '</span></dd></div>' : '') +
      '<div><dt>' + S.clean + '</dt><dd><b>' + S.to(gd(r.cleanFirst.greg), gd(r.cleanLast.greg)) + '</b><span>' + S.cleanNote + '</span></dd></div>' +
      '<div class="tm-key"><dt>' + S.mikvah + '</dt><dd><b>' + S.eve(gd(r.tevila.gregEve)) + '</b><span>' + S.begins(esc(hd(r.tevila.abs))) + '</span></dd></div>' +
      '</dl>';
    var notes = [];
    r.alerts.forEach(function (a) {
      if (!S.alert[a]) return;
      var t = S.alert[a];
      // בצרפתית ובספרדית: יום טוב שקיים רק בחוץ לארץ מסומן כך, לקוראים בישראל
      var ytAbs = a === 'yom_tov' ? r.tevila.abs : a === 'hefsek_yom_tov' ? r.hefsek.abs : null;
      if (isAbroad && ytAbs != null && C.holidayKinds(ytAbs).indexOf('yom_tov') < 0) t += S.diaspora;
      notes.push(t);
    });
    (p.unverified || []).forEach(function (u) { if (S.unv[u]) notes.push(S.unv[u]); });
    if (p.id === 'morocco') notes.push(S.morocco);
    if (notes.length) h += '<ul class="tm-warn">' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    h += '<p class="tm-note">' + S.mNote + '</p>';
    out.innerHTML = h;
  }

  function runVeset() {
    var out = $('tv-out'), v = $('tv-last').value;
    if (!v) { out.innerHTML = '<p class="tm-hint">' + S.hintV + '</p>'; return; }
    var p = preset($('tv-method').value), s = [];
    var pv = $('tv-prev').value;
    if (pv) s.push({ abs: C.absFromYmd(pv), onah: $('tv-prev-onah').value });
    s.push({ abs: C.absFromYmd(v), onah: $('tv-last-onah').value });
    var m = C.summary(s, p);
    if (!m) { out.innerHTML = ''; return; }
    var rows = [];
    rows.push([S.beinonit, when(m.beinonit), S.beinonitN]);
    if (m.chodesh.list.length === 1) rows.push([S.chodesh, when(m.chodesh.list[0]), m.sameDay ? S.sameDay : S.byDate]);
    else if (m.chodesh.list.length) rows.push([S.chodesh, m.chodesh.list.map(when).join('<br>'), S.both]);
    if (m.haflaga) rows.push([S.haflaga, when(m.haflaga), S.haflagaN(m.haflaga.len)]);
    var h = '<p class="tm-from">' + S.from + '<b>' + when(m.last) + '</b></p><ul class="tm-days">' +
      rows.map(function (r) { return '<li><b>' + r[0] + '</b><span class="tm-when">' + r[1] + '</span><small>' + r[2] + '</small></li>'; }).join('') + '</ul>';
    var extra = [];
    if (p.orZarua) extra.push(S.orZarua(p.orZarua === 'recommended', when(m.notes.orZarua).replace(/<[^>]+>/g, '')));
    if (p.beinonit === '31') extra.push(S.d31);
    if (p.beinonit === '24h') extra.push(S.h24);
    if (extra.length) h += '<ul class="tm-warn">' + extra.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    h += '<p class="tm-note">' + S.vNote + '</p>';
    out.innerHTML = h;
  }

  function init() {
    if (!window.hebcal || !window.TaharaCore) return setTimeout(init, 60);
    H = window.hebcal; C = window.TaharaCore;
    opts($('tm-method')); opts($('tv-method'));
    var t = today();
    ['tm-start', 'tm-hefsek', 'tv-last', 'tv-prev'].forEach(function (id) { $(id).max = id === 'tm-hefsek' ? '' : t; });
    ['tm-start', 'tm-hefsek', 'tm-method'].forEach(function (id) { $(id).addEventListener('input', runMikvah); });
    ['tv-last', 'tv-prev', 'tv-method', 'tv-last-onah', 'tv-prev-onah'].forEach(function (id) { $(id).addEventListener('input', runVeset); });
    $('tm-reset').addEventListener('click', function () { $('tm-start').value = ''; $('tm-hefsek').value = ''; runMikvah(); });
    $('tv-reset').addEventListener('click', function () { $('tv-last').value = ''; $('tv-prev').value = ''; runVeset(); });
    runMikvah(); runVeset();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
