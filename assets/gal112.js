/* גל 112: שלד רפלקציה, מילים רנדומליות, תשובות לאות בארץ עיר */
(function () {
  function q(r, s) { return r.querySelector(s); }
  function copy(text, st) {
    var ok = function () { st.textContent = 'הועתק.'; }, no = function () { st.textContent = 'ההעתקה לא הצליחה. סמנו את הטקסט והעתיקו ידנית.'; };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  function ref(r) {
    var ids = ['what', 'feel', 'learn', 'next'], out = q(r, '[data-out]'), st = q(r, '[data-status]');
    var EX = ['העברתי שיעור על שברים, ואחרי רבע שעה הכיתה התחילה לדבר', 'נלחצתי והרמתי את הקול', 'דיברתי לבד זמן רב מדי, והרעש היה סימן שהם איבדו את הקצב', 'אחלק את ההסבר לשני חלקים ואוסיף תרגיל בזוגות'];
    function end(t) { return /[.!?]$/.test(t) ? t : t + '.'; }
    function make() {
      var v = ids.map(function (i) { return q(r, '#g112-' + i).value.trim(); });
      if (!v[0]) { st.textContent = 'כתבו לפחות מה קרה.'; return; }
      var kind = q(r, '#g112-kind').value;
      out.value = 'רפלקציה: ' + kind + '\n\n' +
        'תיאור\nהרגע שבחרתי לעסוק בו: ' + end(v[0]) + '\n\n' +
        'תגובה\nבאותו רגע: ' + end(v[1] || '(מה הרגשתי ומה חשבתי)') + '\n\n' +
        'ניתוח\nבדיעבד אני מבין ש' + (v[2] ? '' : '... (למה זה קרה? מה זה מלמד עליי?)') + (v[2] ? ': ' + end(v[2]) : '') + '\n\n' +
        'המשך\nבפעם הבאה: ' + end(v[3] || '(החלטה אחת שאפשר לבצע)');
      st.textContent = 'השלד מוכן. ערכו אותו בלשון שלכם והרחיבו את הניתוח.';
    }
    q(r, '[data-make]').addEventListener('click', make);
    q(r, '[data-example]').addEventListener('click', function () { ids.forEach(function (i, n) { q(r, '#g112-' + i).value = EX[n]; }); make(); });
    q(r, '[data-copy]').addEventListener('click', function () { if (out.value) copy(out.value, st); else st.textContent = 'קודם בנו שלד.'; });
  }

  var W = {
    chai: 'כלב,חתול,פיל,ג׳ירפה,אריה,נמר,זאב,שועל,דוב,קוף,צב,ארנב,סוס,חמור,פרה,כבשה,עז,תרנגול,ברווז,ינשוף,תוכי,יונה,נשר,פינגווין,דולפין,לוויתן,כריש,תנין,צפרדע,נחש,פרפר,דבורה,נמלה,קיפוד,סנאי,קנגורו,זברה,גמל',
    chefetz: 'כיסא,שולחן,מיטה,מנורה,מפתח,סולם,מטריה,שעון,ספר,מחברת,עיפרון,מספריים,פטיש,מסמר,מברשת,מגבת,כוס,צלחת,מזלג,כף,סיר,מחבת,תיק,כובע,נעל,משקפיים,בלון,כדור,גיטרה,תוף,מראה,חלון,דלת,שטיח,כרית,שמיכה,דלי,חבל',
    ochel: 'לחם,פיתה,אורז,מרק,סלט,ביצה,גבינה,יוגורט,עוגה,עוגייה,שוקולד,גלידה,אבטיח,מלון,תפוח,בננה,תפוז,ענבים,תות,רימון,תאנה,תמר,מלפפון,עגבנייה,גזר,בצל,תירס,פלאפל,חומוס,טחינה,ריבה,דבש,פסטה,פנקייק',
    makom: 'בית ספר,ספרייה,שוק,מכולת,גן שעשועים,בית כנסת,בית חולים,תחנת רכבת,שדה תעופה,חוף,יער,מדבר,הר,נהר,אגם,מערה,מוזיאון,גן חיות,בריכה,מאפייה,חנות צעצועים,דואר,בנק,משק חקלאי,מגדלור,ארמון,גשר,פארק,מטבח,עליית גג',
    miktzoa: 'מורה,רופא,אחות,נגר,אופה,טבח,טייס,נהג אוטובוס,כבאי,שוטר,חקלאי,גנן,צייר,צלם,זמר,מהנדס,אדריכל,חשמלאי,שרברב,ספר,תופרת,דייג,ימאי,וטרינר,ספרן,דוור,בנאי,שען,רוקח,מציל',
    peula: 'לרוץ,לקפוץ,לשחות,לרקוד,לשיר,לצייר,לבשל,לאפות,לישון,להתעורר,לצחוק,לבכות,לשרוק,למחוא כפיים,לטפס,לזחול,לגזור,להדביק,לשטוף,לטאטא,לקרוא,לכתוב,לצלם,לנגן,לדוג,לשתול,להשקות,לקלף,לנפח,להתלבש,לדחוף,למשוך',
    tchuna: 'סבלני,אמיץ,נדיב,חרוץ,ישר,צנוע,שמח,רגוע,סקרן,זהיר,מסודר,יצירתי,אדיב,נאמן,חכם,זריז,עדין,אחראי,מקשיב,אופטימי,ביישן,עקשן,מצחיק,רציני,נועז,מתחשב,אסיר תודה,ותרן'
  };
  function words(r) {
    var decks = {}, last = [], list = q(r, '[data-list]'), st = q(r, '[data-status]');
    function pool(c) { return c === 'all' ? Object.keys(W).map(function (k) { return W[k]; }).join(',').split(',') : W[c].split(','); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    q(r, '[data-gen]').addEventListener('click', function () {
      var c = q(r, '#g112-cat').value, n = +q(r, '#g112-n').value;
      last = [];
      while (last.length < n) {
        if (!decks[c] || !decks[c].length) decks[c] = shuffle(pool(c).filter(function (w) { return last.indexOf(w) < 0; }));
        last.push(decks[c].pop());
      }
      list.textContent = '';
      last.forEach(function (w) { var li = document.createElement('li'); li.textContent = w; list.appendChild(li); });
      st.textContent = 'הוגרלו ' + last.length + ' מילים. נשארו ' + decks[c].length + ' בסבב הזה.';
    });
    q(r, '[data-copy]').addEventListener('click', function () { copy([].map.call(list.children, function (li) { return li.textContent; }).join(', '), st); });
    q(r, '[data-print]').addEventListener('click', function () { window.print(); });
  }

  function eretz(r) {
    var box = q(r, '[data-ansbox]'), shown = '';
    new MutationObserver(function () { if (q(r, '[data-letter]').textContent !== shown) box.textContent = ''; }).observe(q(r, '[data-letter]'), { childList: true, characterData: true, subtree: true });
    q(r, '[data-ans]').addEventListener('click', function () {
      var l = q(r, '[data-letter]').textContent.trim();
      shown = l;
      if (l === '?') { box.textContent = 'קודם מגרילים אות.'; return; }
      box.textContent = 'טוען...';
      fetch('/kelim/chashiva/eretz-ir/tshuvot/').then(function (x) { return x.text(); }).then(function (t) {
        var row = new DOMParser().parseFromString(t, 'text/html').querySelector('[data-row="' + l + '"]');
        if (!row) throw 0;
        box.innerHTML = row.innerHTML;
      }).catch(function () { box.textContent = 'לא הצלחנו לטעון. התשובות נמצאות בדף ארץ עיר תשובות.'; });
    });
  }

  function start() {
    [].forEach.call(document.querySelectorAll('[data-g112="ref"]'), ref);
    [].forEach.call(document.querySelectorAll('[data-g112="words"]'), words);
    [].forEach.call(document.querySelectorAll('[data-g5="eretz"]'), eretz);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
