// SPDX-License-Identifier: GPL-3.0-or-later
/* מודול החישוב של כלי טהרת המשפחה – חישוב טהור, בלי DOM ובלי שרת. הרעיון באדיבות אהרן גרינברג.
   כל כלל כאן מתועד עם מקור ב-docs/tahara-rules.md (מספרי הסעיפים בהערות). הנתונים האישיים לא יוצאים מהמכשיר.
   עובד בדפדפן (window.TaharaCore) וב-node (module.exports = factory) – מקבל את @hebcal/core מבחוץ.
   עיקרון: מה שלא נמצא לו מקור כתוב לא מחושב בשקט – מסומן "שואלים רב" (needRav). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.TaharaCore = factory(root.hebcal);
}(typeof self !== 'undefined' ? self : this, function (H) {
  'use strict';
  if (!H || !H.HDate) throw new Error('hebcal manquant');

  /* ---------- שיטות (ז) ----------
     beinonit: 'onah' (יום ל', העונה בלבד) | '24h' (מעת לעת של יום ל') | '31' (יום ל' וגם וסת החודש – חכמת אדם קיב:ה; השם נשאר לתאימות)
     orZarua: false | true | 'recommended'
     haflagaFrom: 'start' | 'end' (חב"ד – מסוף הראייה, ב13)
     oldHaflagot: true (מציג) | 'ask' (מציג לחומרה + שואלים רב)
     minDays: ימי המתנה לפני הפסק טהרה, כולל יום הראייה (ה). unverified: מה שלא אומת בשיטה – מוצג כ"שואלים רב". */
  var PRESETS = {
    sephardi_ovadia: {
      id: 'sephardi_ovadia', name: 'Séfarades – selon le Rav Ovadia Yossef',
      beinonit: 'onah', orZarua: false, haflagaFrom: 'start', oldHaflagot: 'ask', minDays: 4, chodesh30: 'ask',
      sources: { beinonit: 'Taharat HaBayit, p. 77–80 (source de seconde main)', minDays: 'Taharat HaBayit, t. II, 13:12 (source de seconde main)', orZarua: 'Taharat HaBayit, t. II, chap. 1 (source de seconde main)' },
      unverified: ['old_haflagot']
    },
    morocco: {
      id: 'morocco', name: 'Maroc (onot comme les Séfarades, hefsek à partir du 5e jour)',
      beinonit: 'onah', orZarua: false, haflagaFrom: 'start', oldHaflagot: 'ask', minDays: 5, chodesh30: 'ask',
      dochak: 'Important : les 5 jours valent a priori. En cas de difficulté, il y a largement de quoi être indulgent selon l’avis du Choul’han Aroukh : (a) 4 jours suffisent – hefsek tahara le quatrième jour et compte à partir du cinquième (Maran compte à partir du jour du rapport, Yoré Déa 196:11). (b) Et même sans attendre 4 jours – bien laver l’endroit à l’eau chaude (ou bien l’essuyer), puis, dès que le saignement s’arrête, faire le hefsek tahara et compter les sept jours propres à partir du lendemain (Yoré Déa 196:13). Et s’il n’y a pas eu de rapport, selon Maran elle n’attend pas du tout (Yoré Déa 196:11). En pratique, demandez à un rav.',
      sources: { minDays: 'Responsa du Rav Chaoul Azriel, 7.10.2020 et 31.3.2022' },
      notes: ['Jours d’attente : 5, selon l’instruction du Rav Chaoul Azriel. La coutume d’origine en Afrique du Nord était de 7 jours ; si c’est la vôtre, choisissez « réglage personnel ». En cas de doute, demandez à un rav.', 'Aucune différence documentée n’a été trouvée entre la coutume marocaine et celle des Séfarades pour le calcul des onot ; pour les questions concernant le vendredi soir, demandez au rav.'],
      unverified: ['old_haflagot', 'leil_shabbat']
    },
    ben_ish_chai: {
      id: 'ben_ish_chai', name: 'Ben Ich ‘Haï / Rav Mordekhaï Eliahou',
      beinonit: 'onah', orZarua: 'recommended', haflagaFrom: 'start', oldHaflagot: 'ask', minDays: 5, chodesh30: 'ask',
      sources: { beinonit: 'Darkhé Tahara 7:7 (source de seconde main)', orZarua: 'Darkhé Tahara 6:11 – « il convient d’être strict » (source de seconde main)' },
      unverified: ['old_haflagot', 'min_days']
    },
    ashkenaz: {
      id: 'ashkenaz', name: 'Ashkénaze – Choul’han Aroukh et Rama, Chakh et ‘Hokhmat Adam',
      beinonit: '31', orZarua: true, haflagaFrom: 'start', oldHaflagot: true, minDays: 5, chodesh30: 'ask',
      sources: { beinonit: 'Chakh 189, s.k. 30 ; ‘Hokhmat Adam 112:5', orZarua: 'Chakh 184, s.k. 7', minDays: 'Rama 196:11', oldHaflagot: 'Rama 189:13 ; ‘Hokhmat Adam 112:20' },
      unverified: []
    },
    chabad: {
      id: 'chabad', name: '‘Habad – Choul’han Aroukh HaRav',
      beinonit: '24h', orZarua: false, haflagaFrom: 'end', oldHaflagot: 'ask', minDays: 5, chodesh30: 'ask',
      sources: { beinonit: 'Choul’han Aroukh HaRav 189', haflaga: 'Choul’han Aroukh HaRav 189 – depuis la fin des règles' },
      unverified: ['or_zarua', 'min_days', 'old_haflagot', 'chabad_onot']
    }
  };
  // "הרב שלי אמר אחרת" – מתחילים מאחת השיטות ומשנים מתגים
  function customPreset(base, over) {
    var p = {}, b = PRESETS[base] || PRESETS.sephardi_ovadia, k;
    for (k in b) p[k] = b[k];
    for (k in (over || {})) p[k] = over[k];
    p.id = 'custom'; p.base = b.id; p.name = 'Selon les instructions de mon rav (sur la base : ' + b.name + ')';
    p.unverified = [];
    return p;
  }

  /* ---------- עונות: מספור רציף ----------
     כל יום עברי (abs של hebcal) מתחיל בלילה ואחריו היום. idx = abs*2 (לילה) או abs*2+1 (יום). */
  function idxOf(abs, onah) { return abs * 2 + (onah === 'day' ? 1 : 0); }
  function fromIdx(idx) { var abs = Math.floor(idx / 2); return { abs: abs, onah: idx % 2 ? 'day' : 'night' }; }

  /* שעון ← עונה (א1–א6). geo = {lat,lng,elev?,tz?}. near = קרוב לשקיעה/הנץ – הממשק שואל "לפני/אחרי/ביניהם". */
  function onahFromClock(y, m, d, time, geo, opts) {
    opts = opts || {};
    var hm = String(time || '12:00').split(':'), hh = +hm[0], mm = +(hm[1] || 0);
    var civil = new Date(y, m - 1, d, 12, 0, 0);
    var gl = new H.GeoLocation('', geo.lat, geo.lng, geo.elev || 0, geo.tz || 'Asia/Jerusalem');
    var z = new H.Zmanim(gl, civil, false);
    var t = new Date(y, m - 1, d, hh, mm, 0).getTime();
    var rise = z.sunrise().getTime(), set = z.sunset().getTime(), tz = z.tzeit().getTime();
    var abs = new H.HDate(civil).abs(), onah;
    if (t < rise) onah = 'night';
    else if (t < set) onah = 'day';
    else { onah = 'night'; abs += 1; }
    var w = (opts.doubtMinutes == null ? 20 : opts.doubtMinutes) * 60000;
    var near = null;
    if (t >= set - w && t <= tz) near = 'sunset';
    else if (Math.abs(t - rise) <= w) near = 'sunrise';
    return { abs: abs, onah: onah, near: near, sunrise: new Date(rise), sunset: new Date(set), tzeit: new Date(tz) };
  }

  /* ---------- תצוגת תאריך ---------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(g) { return g.getFullYear() + '-' + p2(g.getMonth() + 1) + '-' + p2(g.getDate()); }
  function absFromYmd(s) { var a = s.split('-'); return new H.HDate(new Date(+a[0], +a[1] - 1, +a[2], 12)).abs(); }
  var DOW = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'שבת'];
  function describe(abs, onah) {
    var hd = new H.HDate(abs), g = hd.greg();
    // עונת לילה של יום עברי abs מתחילה בערב היום הלועזי הקודם
    var eve = onah === 'night' ? new H.HDate(abs - 1).greg() : null;
    return {
      abs: abs, onah: onah,
      hebrew: (hd.getDate() === 1 ? '1er' : hd.getDate()) + ' ' + ({'Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamouz','Av':'Av','Elul':'Eloul','Tishrei':'Tichri','Cheshvan':'‘Hechvan','Kislev':'Kislev','Tevet':'Tévet','Sh\'vat':'Chevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II'})[hd.getMonthName()] + ' ' + hd.getFullYear(),
      greg: g, gregEve: eve, ymd: ymd(g), ymdEve: eve ? ymd(eve) : null,
      dow: hd.getDay(), dowEve: eve ? eve.getDay() : null
    };
  }
  function isAdar1(abs) { var hd = new H.HDate(abs); return H.HDate.isLeapYear(hd.getFullYear()) && hd.getMonth() === H.months.ADAR_I; }

  /* ---------- וסת החודש (ב1–ב10) ----------
     אותו יום בחודש העברי הבא. יום ל' כשהחודש הבא חסר (ב9) – אין תאריך מקביל:
     'ask' (ברירת מחדל) = שני התאריכים (כ"ט ו-א' שאחריו) כספק + שואלים רב. */
  function nextMonthSameDay(abs, preset) {
    var hd = new H.HDate(abs), day = hd.getDate();
    var first = new H.HDate(1, hd.getMonth(), hd.getFullYear());
    var nextFirst = first.abs() + hd.daysInMonth();
    var dim = new H.HDate(nextFirst).daysInMonth();
    if (day <= dim) return { abs: nextFirst + day - 1, list: [nextFirst + day - 1], edge: null };
    var mode = (preset && preset.chodesh30) || 'ask';
    if (mode === 'rosh_chodesh') return { abs: nextFirst + dim, list: [nextFirst + dim], edge: 'chodesh30_rc' };
    if (mode === 'none') return { abs: null, list: [], edge: 'chodesh30_none' };
    return { abs: null, list: [nextFirst + dim - 1, nextFirst + dim], edge: 'chodesh30_ask' };
  }

  /* ---------- הפלגה (ב11–ב18) ----------
     בימים, כשסופרים את שני ימי הראייה: הפלגה = b − a + 1. היעד = ראייה אחרונה + הפלגה − 1, באותה עונה.
     חב"ד (ב13): מסוף הראייה הקודמת עד תחילת הבאה (הפרש ימים), והיעד = סוף הראייה האחרונה + ההפרש. */
  function endAbs(s) { return s.endAbs != null ? s.endAbs : s.abs; }
  function haflagaLen(a, b, preset) {
    if (preset && preset.haflagaFrom === 'end') return b.abs - endAbs(a);
    return b.abs - a.abs + 1;
  }
  function haflagaTarget(last, len, preset) {
    if (preset && preset.haflagaFrom === 'end') return { abs: endAbs(last) + len, onah: last.onah };
    return { abs: last.abs + len - 1, onah: last.onah };
  }

  /* ---------- וסת קבוע (ג1–ג9) ----------
     חודש: 3 ראיות בחודשים רצופים באותו יום ובאותה עונה. הפלגה: 4 ראיות, 3 הפלגות שוות, באותה עונה (ג2).
     דילוג ושבוע – רק זיהוי + שואלים רב (ג9). */
  function detectFixed(s, preset) {
    var n = s.length, out = { type: null, flags: [] };
    if (n >= 3) {
      var a = s[n - 3], b = s[n - 2], c = s[n - 1];
      var da = new H.HDate(a.abs).getDate(), db = new H.HDate(b.abs).getDate(), dc = new H.HDate(c.abs).getDate();
      var consecutive = nextMonthSameDay(a.abs, preset).abs === b.abs && nextMonthSameDay(b.abs, preset).abs === c.abs;
      if (da === db && db === dc && a.onah === b.onah && b.onah === c.onah && consecutive)
        out.type = { kind: 'chodesh', day: dc, onah: c.onah };
    }
    if (!out.type && n >= 4) {
      var w = s.slice(n - 4), l1 = haflagaLen(w[0], w[1], preset), l2 = haflagaLen(w[1], w[2], preset), l3 = haflagaLen(w[2], w[3], preset);
      if (l1 === l2 && l2 === l3 && w[1].onah === w[2].onah && w[2].onah === w[3].onah)
        out.type = { kind: 'haflaga', len: l3, onah: w[3].onah };
    }
    if (!out.type && n >= 4) {
      var x = s.slice(n - 4), d1 = haflagaLen(x[0], x[1], preset), d2 = haflagaLen(x[1], x[2], preset), d3 = haflagaLen(x[2], x[3], preset);
      if (d2 - d1 === d3 - d2 && d2 !== d1) out.flags.push('dilug');
      var m1 = new H.HDate(x[1].abs).getDate() - new H.HDate(x[0].abs).getDate();
      var m2 = new H.HDate(x[2].abs).getDate() - new H.HDate(x[1].abs).getDate();
      var m3 = new H.HDate(x[3].abs).getDate() - new H.HDate(x[2].abs).getDate();
      if (m1 && m1 === m2 && m2 === m3) out.flags.push('dilug_chodesh');
    }
    if (n >= 3 && !out.type) {
      var dw = s.slice(n - 3).map(function (q) { return new H.HDate(q.abs).getDay(); });
      if (dw[0] === dw[1] && dw[1] === dw[2]) out.flags.push('shavua');
    }
    return out;
  }

  /* ---------- החישוב הראשי ----------
     sightings: [{abs, onah, endAbs?, afterNetzMin?, doubt?, missed?}]. missed=true = "עברה העונה בלי ראייה" (ג4).
     state: {pregnant, nursing, menopause, pill}. מחזיר {onot, fixed, flags, needRav, uprooted}. */
  function compute(sightings, preset, state) {
    preset = preset || PRESETS.sephardi_ovadia; state = state || {};
    var all = sightings.slice().sort(function (a, b) { return idxOf(a.abs, a.onah) - idxOf(b.abs, b.onah); });
    var s = all.filter(function (q) { return !q.missed; });
    var missed = all.filter(function (q) { return q.missed; });
    var res = { onot: [], fixed: null, flags: [], needRav: [], uprooted: false, preset: preset.id, unverified: (preset.unverified || []).slice() };
    function rav(x) { if (res.needRav.indexOf(x) < 0) res.needRav.push(x); }
    // הריון שהוכר (ד1, ex30): הכלי לא מחשב עונות – שואלים רב
    if (state.pregnant) { rav('pregnant'); return res; }
    if (state.nursing || state.menopause || state.pill) rav('special_state');
    if (!s.length) return res;
    var last = s[s.length - 1], lastIdx = idxOf(last.abs, last.onah);
    var fx = detectFixed(s, preset);
    res.fixed = fx.type; res.flags = fx.flags;
    fx.flags.forEach(rav);
    if (last.doubt) rav('doubt_time');
    if (isAdar1(last.abs)) rav('adar1');
    if (preset.haflagaFrom === 'end' && s.length >= 2 && s[s.length - 2].endAbs == null) rav('flow_end_missing');

    function add(type, abs, onah, why, rule, extra) {
      if (abs == null) return;
      var o = describe(abs, onah); o.type = type; o.why = why; o.rule = rule;
      if (extra) for (var k in extra) o[k] = extra[k];
      res.onot.push(o);
    }
    function addChodesh(fromAbs, onah, why, type, extra) {
      var ch = nextMonthSameDay(fromAbs, preset);
      if (ch.edge) rav(ch.edge);
      ch.list.forEach(function (a) {
        var ex = {}; for (var k in (extra || {})) ex[k] = extra[k];
        if (ch.edge) { ex.edge = ch.edge; ex.doubt = true; }
        add(type || 'chodesh', a, onah, ch.edge ? why + ' – le 30 et le mois suivant n’a que 29 jours : doute, demandez à un rav' : why, 'chodesh', ex);
      });
      return ch;
    }

    if (fx.type && fx.type.kind === 'chodesh') {
      // וסת קבוע נעקר רק בג' פעמים (ג4, ex22): מדלגים על חודשים שעברו בלי ראייה
      var cur = last.abs, misses = 0;
      for (;;) {
        var nx = nextMonthSameDay(cur, preset).abs;
        if (nx == null) break;
        var m = missed.filter(function (q) { return q.abs === nx; });
        if (!m.length) { cur = nx; break; }
        misses++; cur = nx;
        if (misses >= 3) break;
      }
      if (misses >= 3) { res.uprooted = true; rav('kavua_uprooted'); }
      else add('chodesh_kavua', cur, fx.type.onah, 'Veset fixe mensuel : le ' + fx.type.day + ' chaque mois' + (misses ? ' (toujours observé : il n’est annulé qu’après 3 fois)' : ''), 'kavua', { misses: misses });
    } else if (fx.type && fx.type.kind === 'haflaga') {
      var t = haflagaTarget(last, fx.type.len, preset), hm = 0;
      while (missed.some(function (q) { return q.abs === t.abs; }) && hm < 3) { hm++; t = { abs: t.abs + fx.type.len - 1, onah: t.onah }; }
      if (hm >= 3) { res.uprooted = true; rav('kavua_uprooted'); }
      else add('haflaga_kavua', t.abs, t.onah, 'Veset fixe d’intervalle de ' + fx.type.len + ' jours', 'kavua', { interval: fx.type.len });
    } else {
      // עונה בינונית (ב1–ב4): יום ל' כשיום הראייה הוא יום 1
      var b = last.abs + 29;
      add('beinonit', b, last.onah, '30e jour après les règles (le jour des règles est le jour 1)', 'beinonit');
      if (preset.beinonit === '24h')
        add('beinonit', b, last.onah === 'day' ? 'night' : 'day', 'Onah beinonit de 24 heures : aussi la seconde onah du 30e jour', 'beinonit_24h');
      // באשכנז (ב4): חוששת גם ליום ל' וגם לוסת החודש, כי "י"א שעונה בינונית הוא ווסת החודש" (חכמת אדם קיב:ה; ש"ך קפט ס"ק ל).
      // אין יום ל"א קבוע: בחודש חסר וסת החודש הוא יום ל' עצמו.
      var chWhy = preset.beinonit === '31' ? 'Même date hébraïque le mois suivant – selon le Chakh et le ‘Hokhmat Adam, c’est aussi l’onah beinonit' : 'Même date hébraïque le mois suivant';
      var chL = addChodesh(last.abs, last.onah, chWhy, 'chodesh', preset.beinonit === '31' ? { alsoBeinonit: true } : null);
      // ראייה שנמשכה אחרי הנץ (א4, ex24): גם היום – רק כשיעור הזמן
      if (last.onah === 'night' && last.afterNetzMin) {
        rav('partial_day');
        chL.list.forEach(function (a) { add('chodesh_partial', a, 'day', 'Les règles ont duré ' + last.afterNetzMin + ' minutes après le lever du soleil : vigilance de jour jusqu’à cette heure seulement', 'chodesh', { untilNetzPlusMin: last.afterNetzMin }); });
      }
      // וסת החודש של ראיות קודמות שעוד לא הגיע (ב15, ex04–ex05)
      for (var i = 0; i < s.length - 1; i++) {
        var nm = nextMonthSameDay(s[i].abs, preset);
        nm.list.forEach(function (a) {
          if (idxOf(a, s[i].onah) > lastIdx && !(a === chL.abs && s[i].onah === last.onah)) {
            if (isAdar1(s[i].abs)) rav('adar1');
            add('chodesh', a, s[i].onah, 'Veset ha’hodech des règles précédentes : pas encore arrivé ni annulé', 'chodesh', { from: 'prev' });
          }
        });
      }
      // הפלגה
      if (s.length >= 2) {
        var prev = s[s.length - 2], len = haflagaLen(prev, last, preset), ht = haflagaTarget(last, len, preset);
        add('haflaga', ht.abs, ht.onah, preset.haflagaFrom === 'end'
          ? 'Haflaga de ' + len + ' jours depuis la fin des règles précédentes, comptée depuis la fin des dernières règles (Choul’han Aroukh HaRav)'
          : 'Haflaga de ' + len + ' jours, comme entre les deux dernières règles', 'haflaga', { interval: len });
        // הפלגות קודמות שלא נעקרו (ב15–ב18)
        for (var j = 1; j < s.length - 1; j++) {
          var L = haflagaLen(s[j - 1], s[j], preset), ot = haflagaTarget(s[j], L, preset);
          if (idxOf(ot.abs, ot.onah) <= lastIdx || L === len) continue;
          if (preset.oldHaflagot === 'ask') rav('old_haflagot');
          add('haflaga_not_uprooted', ot.abs, ot.onah, 'Haflaga précédente de ' + L + ' jours non encore annulée' +
            (preset.oldHaflagot === true ? ' (Rama 189:13 ; selon le Chakh, annulée)' : ' – par rigueur, demandez à un rav'), 'old_haflaga', { interval: L, doubt: preset.oldHaflagot !== true });
        }
      }
      // וסת שאינו קבוע נעקר בפעם אחת (ג4, ex21): עונה שעברה בלי ראייה יוצאת
      if (missed.length) {
        var mIdx = Math.max.apply(null, missed.map(function (q) { return idxOf(q.abs, q.onah); }));
        res.onot = res.onot.filter(function (o) { return idxOf(o.abs, o.onah) > mIdx; });
      }
    }
    // אור זרוע (ז): העונה שלפני – לא לעונות הנוספות (24 שעות / יום ל"א)
    if (preset.orZarua) {
      res.onot.slice().forEach(function (o) {
        if (o.rule === 'beinonit_24h' || o.type === 'chodesh_partial') return;
        var p = fromIdx(idxOf(o.abs, o.onah) - 1);
        add('or_zarua', p.abs, p.onah, 'Or Zaroua – onah qui précède : ' + LABEL[o.type] + (preset.orZarua === 'recommended' ? ' (il convient d’être strict)' : ''), 'or_zarua', { of: o.type, recommended: preset.orZarua === 'recommended' });
      });
    }
    // אותה עונה מאותו סוג פעמיים (למשל אור זרוע לשתי עונות שנופלות יחד) – פעם אחת
    var seen = {};
    res.onot = res.onot.filter(function (o) { var k = o.type + ':' + idxOf(o.abs, o.onah); if (seen[k]) return false; seen[k] = 1; return true; });
    res.onot.sort(function (a, b) { return idxOf(a.abs, a.onah) - idxOf(b.abs, b.onah); });
    return res;
  }

  // לתצוגה: עונות שונות שנופלות באותה עונה – שורה אחת עם כל הסיבות (הסדר נשמר)
  function merge(onot) {
    var out = [], at = {};
    onot.forEach(function (o) {
      var k = idxOf(o.abs, o.onah);
      if (at[k] == null) { var c = {}; for (var x in o) c[x] = o[x]; c.parts = [o]; at[k] = out.length; out.push(c); return; }
      var m = out[at[k]]; m.parts.push(o);
      if (o.doubt) m.doubt = true;
      if (m.type === 'or_zarua' && o.type !== 'or_zarua') { m.type = o.type; m.rule = o.rule; }
    });
    return out;
  }

  var LABEL = {
    beinonit: 'Onah beinonit', beinonit_31: '31e jour', chodesh: 'Veset ha’hodech', chodesh_partial: 'Veset ha’hodech (une partie du jour)',
    haflaga: 'Veset haflaga', haflaga_not_uprooted: 'Haflaga non annulée', or_zarua: 'Onah Or Zaroua',
    chodesh_kavua: 'Veset fixe mensuel', haflaga_kavua: 'Veset fixe d’intervalle'
  };
  var RAV = {
    special_state: 'Allaitement / après la ménopause / pilule : la règle change',
    pregnant: 'Grossesse reconnue : l’outil ne calcule pas d’onot ; pour la reprise du compte après l’accouchement et l’allaitement, demandez à un rav',
    doubt_time: 'Les règles sont survenues près du coucher ou du lever du soleil',
    adar1: 'Règles en Adar I : l’outil a calculé pour Adar II ; à vérifier avec le rav',
    flow_end_missing: 'Chez ‘Habad, la haflaga se compte depuis la fin des règles : la date de fin manque',
    chodesh30_ask: 'Règles le 30 et le mois suivant n’a que 29 jours : pas de date correspondante',
    chodesh30_rc: 'Règles le 30 et le mois suivant n’a que 29 jours', chodesh30_none: 'Règles le 30 et le mois suivant n’a que 29 jours',
    old_haflagot: 'Haflagot précédentes non annulées : aucune source trouvée pour cette méthode ; affichées par rigueur',
    partial_day: 'Règles prolongées après le lever du soleil : la règle est énoncée pour un veset fixe',
    dilug: 'Haflagot progressives', dilug_chodesh: 'Dates du mois progressives', shavua: 'Règles le même jour de la semaine',
    kavua_uprooted: 'Veset fixe passé 3 fois sans règles',
    min_days: 'Le nombre de jours d’attente avant le hefsek n’a pas été vérifié pour cette méthode', or_zarua: 'L’Or Zaroua n’a pas été vérifié pour cette méthode',
    leil_shabbat: 'L’immersion le vendredi soir n’a pas été vérifiée pour cette méthode', chabad_onot: 'Dans le calendrier ‘Habad en ligne, la haflaga se compte en onot : contradiction',
    hefsek_yom_tov: 'Le hefsek tombe un Yom Tov', yom_tov: 'Le soir du mikvé est un soir de Yom Tov', motzei_shabbat: 'Le soir du mikvé est à la sortie de Chabbat : les préparatifs'
  };

  /* ---------- ליל טבילה (ה, ו) ----------
     startAbs = יום תחילת הראייה (יום 1). minDays = ימי ההמתנה כולל יום הראייה (4 ספרדים, 5 אשכנז).
     hefsek = start + minDays − 1; נקיים = hef+1..hef+7; טבילה בליל hef+8, אחרי צאת הכוכבים.
     יום הכיפורים / תשעה באב – נדחית ללילה הבא (ו). */
  // il=false: לוח חוץ לארץ (יום טוב שני) – רק הדף בצרפתית מעביר; ברירת המחדל ארץ ישראל.
  function holidayKinds(abs, il) {
    var out = [];
    (H.HebrewCalendar.getHolidaysOnDate(new H.HDate(abs), il !== false) || []).forEach(function (ev) {
      var d = ev.getDesc(), f = ev.getFlags();
      if (d === 'Yom Kippur') out.push('yom_kippur');
      else if (/^Tish'a B'Av/.test(d)) out.push('tisha_bav');
      else if (f & H.flags.CHAG) out.push('yom_tov');
    });
    return out;
  }
  function mikveh(startAbs, preset, hefsekAbs, il) {
    preset = preset || PRESETS.sephardi_ovadia;
    var minDays = preset.minDays || 5;
    var earliest = startAbs + minDays - 1;
    var hef = hefsekAbs != null ? Math.max(hefsekAbs, earliest) : earliest;
    var cleanFirst = hef + 1, cleanLast = hef + 7, tev = hef + 8, original = null;
    var alerts = [];
    if (holidayKinds(hef, il).indexOf('yom_tov') >= 0) alerts.push('hefsek_yom_tov');
    if (new H.HDate(hef).getDay() === 6) alerts.push('hefsek_shabbat');
    for (var k = 0; k < 3; k++) {
      var hk = holidayKinds(tev, il);
      if (hk.indexOf('yom_kippur') >= 0 || hk.indexOf('tisha_bav') >= 0) {
        if (original == null) original = { day: describe(tev, 'night'), why: hk.indexOf('yom_kippur') >= 0 ? 'yom_kippur' : 'tisha_bav' };
        tev++;
      } else break;
    }
    if (original) alerts.push('postponed_' + original.why);
    var dow = new H.HDate(tev).getDay();
    if (dow === 6) alerts.push('leil_shabbat');
    if (dow === 0) alerts.push('motzei_shabbat');
    if (holidayKinds(tev, il).indexOf('yom_tov') >= 0) alerts.push('yom_tov');
    return {
      minDays: minDays,
      earliestHefsek: describe(earliest, 'day'),
      hefsek: describe(hef, 'day'),
      cleanFirst: describe(cleanFirst, 'day'),
      cleanLast: describe(cleanLast, 'day'),
      tevila: describe(tev, 'night'),
      postponedFrom: original ? original.day : null,
      hefsekLate: hefsekAbs != null && hefsekAbs > earliest,
      alerts: alerts
    };
  }

  /* ---------- טקסט לרב (ווטסאפ) – בלי שם ובלי פרטים מזהים ---------- */
  function ravText(sightings, preset, res) {
    var L = ['Question sur les lois de pureté familiale (envoyée depuis le calculateur du site d’outils, sans détails identifiants) :', 'Méthode : ' + preset.name + '.'];
    sightings.filter(function (q) { return !q.missed; }).slice(-4).forEach(function (q) {
      var d = describe(q.abs, q.onah);
      L.push('Règles : ' + d.hebrew + ' (' + (q.onah === 'day' ? 'de jour' : 'de nuit') + ')' + (q.doubt ? ' – près du coucher/lever du soleil' : ''));
    });
    (res.needRav || []).forEach(function (r) { if (RAV[r]) L.push('Pour la question : ' + RAV[r] + '.'); });
    L.push('Qu’en dit le rav ?');
    return L.join('\n');
  }

  /* ---------- סיכום שלוש העונות העיקריות (לפי סדר העדיפות) ----------
     מהראייה האחרונה: עונה בינונית (יום ל', אותה עונה) → וסת החודש (אותו תאריך עברי בחודש הבא, אותה עונה)
     → וסת ההפלגה (המרווח בין שתי הראיות האחרונות, אותה עונה). לא מחליף את compute – רק תצוגה מהירה.
     month: אורך החודש של יום הראייה – חסר (29) ← הבינונית והחודש באותו יום; מלא (30) ← החודש ביום ל"א.
     notes: הכרתי ופלתי (העונה השנייה של יום ל') ואור זרוע (העונה שלפני הבינונית) – להערה בלבד. */
  function summary(sightings, preset) {
    preset = preset || PRESETS.sephardi_ovadia;
    var s = (sightings || []).filter(function (q) { return !q.missed; })
      .slice().sort(function (a, b) { return idxOf(a.abs, a.onah) - idxOf(b.abs, b.onah); });
    if (!s.length) return null;
    var last = s[s.length - 1], hd = new H.HDate(last.abs);
    var monthLen = hd.daysInMonth();
    var b = last.abs + 29, ch = nextMonthSameDay(last.abs, preset);
    var out = {
      last: describe(last.abs, last.onah),
      month: { len: monthLen, full: monthLen === 30 },
      beinonit: describe(b, last.onah),
      chodesh: { list: ch.list.map(function (a) { return describe(a, last.onah); }), edge: ch.edge },
      sameDay: ch.list.length === 1 && ch.list[0] === b,
      gapToChodesh: ch.list.length === 1 ? ch.list[0] - last.abs + 1 : null,
      haflaga: null,
      notes: {
        hakarti: describe(b, last.onah === 'day' ? 'night' : 'day'),
        orZarua: (function () { var p = fromIdx(idxOf(b, last.onah) - 1); return describe(p.abs, p.onah); }())
      }
    };
    if (s.length >= 2) {
      var prev = s[s.length - 2], len = haflagaLen(prev, last, preset), t = haflagaTarget(last, len, preset);
      out.haflaga = describe(t.abs, t.onah);
      out.haflaga.len = len; out.haflaga.from = describe(prev.abs, prev.onah);
    }
    return out;
  }

  /* ---------- יום בלוח: שבת ומועדים (ארץ ישראל) ---------- */
  function dayInfo(abs) {
    var hd = new H.HDate(abs), names = [], chag = false, kinds = [];
    (H.HebrewCalendar.getHolidaysOnDate(hd, true) || []).forEach(function (ev) {
      var f = ev.getFlags();
      if (f & H.flags.SHABBAT_MEVARCHIM || f & H.flags.DAF_YOMI || f & H.flags.PARSHA_HASHAVUA) return;
      if (f & H.flags.CHAG) { chag = true; kinds.push('chag'); }
      else if (f & H.flags.ROSH_CHODESH) kinds.push('rc');
      else if (f & (H.flags.MAJOR_FAST | H.flags.MINOR_FAST)) kinds.push('fast');
      else kinds.push('moed');
      var PAR = {'Bereshit':'Béréchit','Noach':'Noa’h','Lech-Lecha':'Lekh Lekha','Vayera':'Vayéra','Chayei Sara':'‘Hayé Sarah','Toldot':'Toledot','Vayetzei':'Vayétsé','Vayishlach':'Vayichla’h','Vayeshev':'Vayéchev','Miketz':'Mikets','Vayigash':'Vayigach','Vayechi':'Vaye’hi','Shemot':'Chemot','Vaera':'Vaéra','Beshalach':'Béchala’h','Yitro':'Yithro','Mishpatim':'Michpatim','Terumah':'Térouma','Tetzaveh':'Tetsavé','Ki Tisa':'Ki Tissa','Pekudei':'Pekoudé','Tzav':'Tsav','Shmini':'Chemini','Metzora':'Metsora','Achrei Mot':'A’haré Mot','Kedoshim':'Kedochim','Bechukotai':'Be’houkotaï','Beha\'alotcha':'Behaalotekha','Sh\'lach':'Chela’h Lekha','Korach':'Kora’h','Chukat':'‘Houkat','Pinchas':'Pin’has','Masei':'Massé','Vaetchanan':'Vaét’hanan','Eikev':'Ékev','Re\'eh':'Réé','Shoftim':'Choftim','Ki Teitzei':'Ki Tétsé','Nitzavim':'Nitsavim','Vayeilech':'Vayélekh','Ha\'azinu':'Haazinou'};
  var SHAB = {'Shekalim':'Chekalim','Zachor':'Zakhor','Parah':'Para','HaChodesh':'Ha’Hodech','HaGadol':'Hagadol','Chazon':'‘Hazon','Nachamu':'Na’hamou','Shuva':'Chouva','Shirah':'Chira'};
  var MOIS = {'Tishrei':'Tichri','Cheshvan':'‘Hechvan','Kislev':'Kislev','Tevet':'Tévet','Sh\'vat':'Chevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II','Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamouz','Av':'Av','Elul':'Eloul'};
  var FETES = {'Pesach':'Pessah','Shavuot':'Chavouot','Sukkot':'Souccot','Shmini Atzeret':'Chemini Atseret','Yom Kippur':'Yom Kippour','Purim':'Pourim','Shushan Purim':'Chouchan Pourim','Purim Katan':'Pourim Katan','Shushan Purim Katan':'Chouchan Pourim Katan','Purim Meshulash':'Pourim Mechoulach','Tu BiShvat':'Tou Bichvat','Tu B\'Av':'Tou BeAv','Tish\'a B\'Av':'Tich’a BeAv','Ta\'anit Esther':'Jeûne d’Esther','Ta\'anit Bechorot':'Jeûne des premiers-nés','Tzom Gedaliah':'Jeûne de Guedalia','Tzom Tammuz':'Jeûne du 17 Tamouz','Asara B\'Tevet':'Jeûne du 10 Tévet','Yom HaShoah':'Yom HaShoah','Yom HaZikaron':'Yom Hazikaron','Yom HaAtzma\'ut':'Yom Haatsmaout','Yom Yerushalayim':'Yom Yerouchalayim','Yom HaAliyah':'Yom Haaliya','Yitzhak Rabin Memorial Day':'Journée à la mémoire d’Yitzhak Rabin','Swords of Iron War Memorial Day':'Journée du souvenir de la guerre « Glaives de fer »','Chag HaBanot':'Fête des filles','Leil Selichot':'Nuit des Seli’hot','Rosh Hashana LaBehemot':'Nouvel an de la dîme du bétail','Rosh Hashana':'Roch Hachana','Pesach Sheni':'Pessah Chéni','Lag BaOmer':'Lag Baomer','Birkat Hachamah':'Birkat Ha’hama','Sigd':'Sigd'};
  function frEv(s) {
    s = String(s).replace(/’/g, "'");
    var m;
    if ((m = s.match(/^Parashat (.+)$/))) return 'Paracha ' + (PAR[m[1]] || (m[1] === 'Lech-Lecha' ? PAR[m[1]] : m[1].split('-').map(function (p) { return PAR[p] || p; }).join('-')));
    if ((m = s.match(/^Shabbat (.+)$/))) return 'Chabbat ' + (SHAB[m[1]] || m[1]);
    if ((m = s.match(/^Rosh Chodesh (.+)$/))) return 'Roch Hodech ' + (MOIS[m[1]] || m[1]);
    if ((m = s.match(/^Erev (.+)$/))) return 'Veille de ' + frEv(m[1]);
    if ((m = s.match(/^Chanukah: (\d) Candles?$/))) return 'Hanoucca : ' + m[1] + (m[1] === '1' ? ' bougie' : ' bougies');
    if (s === 'Chanukah: 8th Day') return 'Hanoucca : 8e jour';
    if ((m = s.match(/^(Fast begins|Fast ends|Finish eating chametz|Biur Chametz)(.*)$/))) return { 'Fast begins': 'Début du jeûne', 'Fast ends': 'Fin du jeûne', 'Finish eating chametz': 'Fin de consommation du ‘hamets', 'Biur Chametz': 'Destruction du ‘hamets' }[m[1]] + m[2].replace(/^:/, ' :');
    if ((m = s.match(/^(.+) \(observed\)$/))) return frEv(m[1]) + ' (reporté)';
    if ((m = s.match(/^(.+) \(CH''M\)$/))) return frEv(m[1]) + ' (‘Hol Hamoed)';
    if ((m = s.match(/^(.+) \(Hoshana Raba\)$/))) return frEv(m[1]) + ' (Hochana Rabba)';
    if (FETES[s]) return FETES[s];
    if ((m = s.match(/^(.+) ([IV]+|\d{4})$/))) return frEv(m[1]) + ' ' + m[2];
    return s;
  }
      var n = frEv(ev.render('en'));
      if (names.indexOf(n) < 0) names.push(n);
    });
    return { shabbat: hd.getDay() === 6, chag: chag, names: names, kinds: kinds, day: hd.getDate() };
  }

  return {
    summary: summary, dayInfo: dayInfo,
    PRESETS: PRESETS, customPreset: customPreset,
    idxOf: idxOf, fromIdx: fromIdx, ymd: ymd, absFromYmd: absFromYmd, onahFromClock: onahFromClock, describe: describe, DOW: DOW,
    nextMonthSameDay: nextMonthSameDay, haflagaLen: haflagaLen, haflagaTarget: haflagaTarget, detectFixed: detectFixed,
    compute: compute, merge: merge, mikveh: mikveh, holidayKinds: holidayKinds, ravText: ravText, LABEL: LABEL, RAV: RAV
  };
}));
