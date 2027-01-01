// טקסט תהילים מספריא (api/v3/texts, כמו mekorot.js) – משותף לסיום תהילים ולתהילים לפי שם.
// בלי טעמים, עם ניקוד. השם המפורש נכתב ה' (הדף מודפס ונשלח). תקלת רשת: עוד שני ניסיונות.
(function () {
  'use strict';
  var HEB = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'et', 'ז', 'ח', 'ט'], TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], HUND = ['', 'ק', 'ר', 'ש', 'ת'];
  // מספר → אותיות (טו, טז במקום יה, יו)
  function num(n) {
    var s = HUND[Math.floor(n / 100)] || '', r = n % 100;
    if (r === 15) return s + '15';
    if (r === 16) return s + '16';
    return s + TENS[Math.floor(r / 10)] + HEB[r % 10];
  }
  function clean(t) {
    return String(t || '')
      .replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<i class="footnote">.*?<\/i>/g, '')
      .replace(/<span class="mam-kq-k">.*?<\/span>/g, '')                       // כתיב: לא קוראים
      .replace(/<span class="mam-kq-q">\[(.*?)\]<\/span>/g, '$1')               // קרי: בלי סוגריים
      .replace(/<[^>]+>/g, '').replace(/&nbsp;|&thinsp;/g, ' ')
      .replace(/[֑-ֽ֯]/g, '')                                    // טעמים ומתג
      .replace(/\{[פס]\}/g, '')
      .replace(/י[ְ-ׇ]*ה[ְ-ׇ]*ו[ְ-ׇ]*ה[ְ-ׇ]*/g, "5") // השם
      .replace(/\s+/g, ' ').trim();
  }
  var cache = {};
  function get(u, tries) {
    return fetch(u).then(function (r) { return r.ok ? r.json() : null; }, function (err) {
      if (tries > 0) return new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return get(u, tries - 1); });
      throw err;
    });
  }
  // ref כמו "Psalms.119" או "Psalms.119.97-176" → [{v: מספר פסוק, t: טקסט}]
  function load(ref) {
    if (cache[ref]) return Promise.resolve(cache[ref]);
    var m = ref.match(/\.(\d+)-/), first = m ? parseInt(m[1], 10) : 1;
    return get('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(ref) + '?version=hebrew', 2).then(function (d) {
      if (!d || !d.versions || !d.versions.length) return null;
      var arr = d.versions[0].text;
      if (!Array.isArray(arr)) arr = [arr];
      var out = arr.map(function (t, i) { return { v: first + i, t: clean(t) }; }).filter(function (x) { return x.t; });
      if (!out.length) return null;
      cache[ref] = out;
      return out;
    }).catch(function () { return null; });
  }
  // מטרות התפילה – משותף לסיום ולתהילים לפי שם. [מפתח, ניסוח לפני השם, שם ברירת מחדל]
  // הבסיסיות נשמרות בשרת כ-p; כל השאר נשלחות כ-p:'other' עם הניסוח (pt), כך שאפשר להוסיף בלי לשנות את השרת.
  var PURPOSES = [
    ['niftar', 'En mémoire de'], ['refua', 'Pour le rétablissement de'], ['refua-nefesh', 'Pour la guérison émotionnelle de'],
    ['parnasa', 'Pour une subsistance bonne et abondante pour '], ['zivug', 'Pour un mariage convenable pour '], ['shalom-bait', 'Pour la paix au foyer de '],
    ['zera', 'Pour des enfants en bonne santé pour '], ['leida', 'Pour un accouchement facile et à terme pour '], ['hatzlacha', 'Pour la réussite de'],
    ['limudim', 'Pour la réussite dans les études et les examens de'], ['yeshua', 'Pour le salut de'], ['shmira', 'Pour la protection de'],
    ['chayalim', 'Pour la protection de', 'Soldats de Tsahal et forces de sécurité'], ['hodaya', 'En reconnaissance et au mérite de'], ['zchut', 'Au mérite de'], ['other', '']
  ];
  var CORE = { niftar: 1, refua: 1, hatzlacha: 1, zivug: 1, zchut: 1, other: 1 };
  function phrase(k) { for (var i = 0; i < PURPOSES.length; i++) if (PURPOSES[i][0] === k) return PURPOSES[i][1]; return ''; }
  // "לזיווג הגון ל" + "יעקב" → "לזיווג הגון ליעקב"; אחרת עם רווח
  function join(h, who) { return h ? (/(^|\s)ל$/.test(h) ? h + who : h + ' ' + who) : who; }
  // ממלא <select> במטרות. withOther=false מוריד את "ניסוח אחר"
  function fill(sel, withOther, otherLabel) {
    var cur = sel.value;
    sel.innerHTML = PURPOSES.filter(function (p) { return withOther || p[0] !== 'other'; }).map(function (p) {
      var lab = p[0] === 'other' ? (otherLabel || 'Formulation différente') : p[0] === 'chayalim' ? 'Pour la protection des soldats de Tsahal' : p[1].replace(/ (ל|של)$/, '').replace(/^לזרע של קיימא$/, 'Pour des enfants en bonne santé');
      return '<option value="' + p[0] + '">' + lab + '</option>';
    }).join('');
    if (cur && sel.querySelector('option[value="' + cur + '"]')) sel.value = cur;
  }
  window.TehillimText = { load: load, num: num, PURPOSES: PURPOSES, CORE: CORE, phrase: phrase, join: join, fill: fill,
    defName: function (k) { for (var i = 0; i < PURPOSES.length; i++) if (PURPOSES[i][0] === k) return PURPOSES[i][2] || ''; return ''; } };
})();
