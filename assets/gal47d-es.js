/* גל 47, קבוצה d: הפכים, טיימר לביצה קשה. */
(function (root) {
  'use strict';

  /* ========== 1. הפכים: "מילה-הפך" ========== */
  var GROUPS = [
    ['size', 'Tamaño, medida y cantidad', 'גדול-קטן ארוך-קצר גבוה-נמוך רחב-צר עבה-דק עמוק-רדוד כבד-קל מלא-ריק הרבה-מעט רב-מועט יותר-פחות שלם-חלקי כפול-יחיד רוב-מיעוט תוספת-הפחתה מקסימום-מינימום עשיר-עני שפע-מחסור צפוף-מרווח ענק-זעיר להאריך-לקצר להגדיל-להקטין להרחיב-להצר להעמיס-לפרוק להוסיף-להחסיר'],
    ['place', 'Lugar y dirección', 'למעלה-למטה ימין-שמאל לפנים-לאחור קדימה-אחורה בפנים-בחוץ קרוב-רחוק כאן-שם לפני-אחרי מעל-מתחת צפון-דרום מזרח-מערב התחלה-סוף ראשון-אחרון ראש-זנב תקרה-רצפה פסגה-תחתית כניסה-יציאה פנימי-חיצוני עליון-תחתון קדמי-אחורי מרכז-שוליים עלייה-ירידה לעלות-לרדת להיכנס-לצאת להתקרב-להתרחק לבוא-ללכת להגיע-לעזוב'],
    ['time', 'Tiempo', 'יום-לילה בוקר-ערב אתמול-מחר מוקדם-מאוחר תמיד-לעולם_לא לעתים_קרובות-לעתים_רחוקות עבר-עתיד חדש-ישן צעיר-זקן ילדות-זקנה מהר-לאט מהיר-איטי זריחה-שקיעה קיץ-חורף אביב-סתיו זמני-קבוע רגעי-ממושך עתיק-מודרני להקדים-לאחר להתחיל-לסיים'],
    ['sense', 'Sentidos y naturaleza', 'חם-קר אור-חושך מואר-אפל רטוב-יבש רך-קשה חלק-מחוספס חד-קהה מתוק-מריר טרי-מקולקל שקט-רועש חלש-חזק בהיר-כהה לבן-שחור נקי-מלוכלך צלול-עכור ריח_טוב-סרחון ים-יבשה שמיים-ארץ אש-מים להדליק-לכבות לחמם-לקרר להרטיב-לייבש להקפיא-להפשיר'],
    ['feel', 'Emociones y cualidades', 'שמח-עצוב שמחה-עצב אהבה-שנאה לאהוב-לשנוא אמיץ-פחדן אומץ-פחד טוב-רע נדיב-קמצן עניו-גאה ענווה-גאווה חרוץ-עצלן חריצות-עצלות סבלני-קצר_רוח רגוע-עצבני אדיב-גס_רוח ישר-רמאי ישר-עקום חכם-טיפש חוכמה-טיפשות ביישן-נועז פזרן-חסכן אופטימי-פסימי תקווה-ייאוש עדין-גס זהיר-פזיז מסודר-מבולגן צנוע-ראוותן רחמן-אכזר נאמן-בוגד ער-ישן רעב-שבע צמא-רווה בריא-חולה עייף-רענן'],
    ['act', 'Acciones', 'לפתוח-לסגור לקנות-למכור לתת-לקחת לשאול-לענות לצחוק-לבכות לקום-לשבת לקום-ליפול לדחוף-למשוך לבנות-להרוס לזכור-לשכוח למצוא-לאבד לאסוף-לפזר להרים-להוריד לחבר-להפריד לקשור-להתיר ללבוש-לפשוט לנצח-להפסיד להסכים-להתנגד לשבח-לגנות לברך-לקלל להצליח-להיכשל לדבר-לשתוק לעבוד-לנוח להתעורר-להירדם להשאיל-לשאול למלא-לרוקן להסתיר-לגלות לשתול-לעקור להעמיק-להרדיד לקרב-להרחיק לאשר-לדחות להרשות-לאסור לשמור-להפקיר להציל-לסכן לתקן-לקלקל להדק-לשחרר להתקדם-לסגת להתחבר-להתנתק לחייב-לפטור'],
    ['idea', 'Conceptos', 'אמת-שקר שלום-מלחמה חיים-מוות ברכה-קללה הצלחה-כישלון ניצחון-הפסד רווח-הפסד חופש-עבדות מותר-אסור נכון-שגוי צדק-עוול זכות-חובה יתרון-חיסרון קל-מסובך פשוט-מורכב אפשרי-בלתי_אפשרי ודאי-מסופק גלוי-נסתר פתוח-סגור כן-לא עם-בלי יש-אין הכול-כלום כולם-אף_אחד דומה-שונה זהה-מנוגד ידיד-אויב קודש-חול טהור-טמא הלוואה-החזר שאלה-תשובה סדר-בלגן ביטחון-סכנה שבח-גנאי זכר-נקבה מורה-תלמיד מוכר-קונה אורח-מארח מנצח-מפסיד עבד-חופשי']
  ];

  function clean(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/["'.,?!׳״]/g, '').replace(/[\s\-־]+/g, ' ').trim(); }

  var PAIRS = [];
  GROUPS.forEach(function (g) {
    g[2].split(' ').forEach(function (s) {
      var w = s.split('-');
      PAIRS.push({ g: g[0], a: w[0].replace(/_/g, ' '), b: w[1].replace(/_/g, ' ') });
    });
  });

  /* כל ההפכים של מילה. אם לא נמצא, מנסים בלי ה' הידיעה. */
  function find(q) {
    var w = clean(q);
    function get(x) {
      var out = [];
      PAIRS.forEach(function (p) {
        var o = p.a === x ? p.b : p.b === x ? p.a : null;
        if (o && out.indexOf(o) < 0) out.push(o);
      });
      return out;
    }
    var r = get(w);
    if (!r.length && w.length > 2 && w.charAt(0) === 'ה') { r = get(w.slice(1)); if (r.length) w = w.slice(1); }
    return { word: w, list: r };
  }

  function near(q) {
    var w = clean(q), out = [];
    if (w.length < 2) return out;
    PAIRS.forEach(function (p) {
      [p.a, p.b].forEach(function (x) {
        if (out.length < 8 && out.indexOf(x) < 0 && (x.indexOf(w) >= 0 || w.indexOf(x) >= 0 || (w.length > 3 && x.indexOf(w.slice(0, 3)) === 0))) out.push(x);
      });
    });
    return out;
  }

  /* n זוגות בלי שום מילה שחוזרת, כדי שלכל כרטיס יהיה בן זוג אחד בלבד */
  function deal(n, group, rnd) {
    rnd = rnd || Math.random;
    var pool = PAIRS.filter(function (p) { return !group || p.g === group; }), used = {}, out = [];
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    pool.forEach(function (p) {
      if (out.length >= n) return;
      var bad = used[p.a] || used[p.b] || PAIRS.some(function (q) {
        return out.some(function (o) {
          return (q.a === p.a || q.b === p.a || q.a === p.b || q.b === p.b) &&
            (q.a === o.a || q.b === o.a || q.a === o.b || q.b === o.b);
        });
      });
      if (!bad) { used[p.a] = used[p.b] = 1; out.push(p); }
    });
    return out;
  }

  /* ========== 2. ביצה: זמן בדקות, מהרגע שהביצה במים רותחים ========== */
  var BASE = { soft: 5, medium: 7.5, hard: 12 };
  var SIZE = { s: -1, m: -0.5, l: 0, xl: 1 };
  var NAMES = { soft: 'Huevo poco cocido', medium: 'Huevo en punto medio', hard: 'Huevo duro' };
  function eggMinutes(kind, size, fromFridge) {
    var m = BASE[kind] + SIZE[size] + (fromFridge ? 1 : 0);
    /* ביצה קשה: לא פחות מ-12 דקות (הנחיית משרד הבריאות למוסדות אשפוז) */
    if (kind === 'hard' && m < 12) m = 12;
    return m;
  }
  function mmss(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  var api = { GROUPS: GROUPS, PAIRS: PAIRS, find: find, near: near, deal: deal, eggMinutes: eggMinutes, mmss: mmss };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var doc = root.document;
  if (!doc) return;
  function $(el, sel) { return el.querySelector(sel); }
  function make(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- הפכים ---------- */
  function initOpp(box) {
    var input = $(box, '[data-g47-q]'), out = $(box, '[data-g47-res]'), sugg = $(box, '[data-g47-sugg]');
    function show() {
      var r = find(input.value);
      sugg.textContent = '';
      if (!clean(input.value)) { out.textContent = 'Escriba una palabra en hebreo, por ejemplo: גדול'; return; }
      if (r.list.length) { out.textContent = 'El contrario de “' + r.word + '” es: ' + r.list.join(' / '); return; }
      out.textContent = 'La palabra “' + r.word + '” todavía no está en la base. Pruebe la forma básica (masculino singular o infinitivo).';
      near(input.value).forEach(function (w) {
        var b = make('button', 'g47-b', w);
        b.type = 'button';
        b.addEventListener('click', function () { input.value = w; show(); });
        sugg.appendChild(b);
      });
    }
    input.addEventListener('input', show);
    $(box, '[data-g47-go]').addEventListener('click', show);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); show(); } });

    var board = $(box, '[data-g47-board]'), status = $(box, '[data-g47-status]'), level = $(box, '[data-g47-level]');
    var first = null, busy = false, found = 0, tries = 0, total = 0, timer = 0;
    function hidden() { return level.value === 'memory'; }
    function face(c, open) {
      c.textContent = open ? c.getAttribute('data-w') : '?';
      c.setAttribute('aria-label', open ? c.getAttribute('data-w') : 'Tarjeta tapada');
    }
    function start() {
      clearTimeout(timer);
      var set = deal(6), cards = [];
      set.forEach(function (p, i) { cards.push([p.a, i], [p.b, i]); });
      for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
      first = null; busy = false; found = 0; tries = 0; total = set.length;
      board.textContent = '';
      cards.forEach(function (c) {
        var b = make('button', 'g47-b hf-card');
        b.type = 'button';
        b.setAttribute('data-w', c[0]);
        b.setAttribute('data-k', c[1]);
        face(b, !hidden());
        b.addEventListener('click', function () { pick(b); });
        board.appendChild(b);
      });
      status.textContent = 'Toque una palabra y luego su contrario. 6 parejas.';
    }
    function pick(c) {
      if (busy || c === first || c.classList.contains('hf-done')) return;
      face(c, true);
      c.classList.add('hf-sel');
      if (!first) { first = c; return; }
      var a = first; first = null; tries++;
      if (a.getAttribute('data-k') === c.getAttribute('data-k')) {
        [a, c].forEach(function (x) { x.classList.remove('hf-sel'); x.classList.add('hf-done'); x.disabled = true; });
        found++;
        status.textContent = found === total ? '¡Muy bien! Encontró todas las parejas en ' + tries + ' intentos.' : 'Correcto: ' + a.getAttribute('data-w') + ' ↔ ' + c.getAttribute('data-w') + '. Quedan ' + (total - found) + '.';
      } else {
        busy = true;
        status.textContent = 'No es una pareja. Intente de nuevo.';
        timer = setTimeout(function () {
          [a, c].forEach(function (x) { x.classList.remove('hf-sel'); if (hidden()) face(x, false); });
          busy = false;
        }, 1100);
      }
    }
    level.addEventListener('change', start);
    $(box, '[data-g47-new]').addEventListener('click', start);

    var cat = $(box, '[data-g47-cat]'), list = $(box, '[data-g47-list]');
    function fill() {
      list.textContent = '';
      PAIRS.filter(function (p) { return cat.value === 'all' || p.g === cat.value; }).forEach(function (p) {
        list.appendChild(make('li', '', p.a + ' ↔ ' + p.b));
      });
    }
    cat.addEventListener('change', fill);
    $(box, '[data-g47-doprint]').addEventListener('click', function () {
      doc.body.classList.add('hf-print');
      root.print();
    });
    root.addEventListener('afterprint', function () { doc.body.classList.remove('hf-print'); });

    show(); start(); fill();
  }

  /* ---------- טיימר לביצה ---------- */
  function initEgg(box) {
    var kind = $(box, '[data-g47-kind]'), size = $(box, '[data-g47-size]'), temp = $(box, '[data-g47-temp]');
    var clock = $(box, '[data-g47-clock]'), info = $(box, '[data-g47-info]'), go = $(box, '[data-g47-start]');
    var ctx = null, tick = 0, end = 0, left = 0, title = doc.title;
    function total() { return Math.round(eggMinutes(kind.value, size.value, temp.value === 'fridge') * 60); }
    function draw(s) { clock.textContent = mmss(s); }
    function reset() {
      clearInterval(tick); tick = 0; left = total(); draw(left); doc.title = title;
      go.textContent = 'Iniciar temporizador';
      info.textContent = NAMES[kind.value] + ': ' + String(eggMinutes(kind.value, size.value, temp.value === 'fridge')) + ' minutos desde que los huevos entran en el agua hirviendo.';
    }
    function sound() {
      if (!ctx) return;
      for (var i = 0; i < 9; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.35 + Math.floor(i / 3) * 0.4;
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.3);
      }
    }
    function audio() {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!ctx && AC) ctx = new AC();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    function step() {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      draw(left);
      doc.title = mmss(left) + ' ' + NAMES[kind.value];
      if (left === 0) {
        clearInterval(tick); tick = 0;
        go.textContent = 'Empezar de nuevo';
        info.textContent = '¡Se acabó el tiempo! Pase los huevos de inmediato a agua fría.';
        doc.title = '¡El huevo está listo!';
        sound();
        if (root.navigator.vibrate) root.navigator.vibrate([300, 150, 300]);
      }
    }
    go.addEventListener('click', function () {
      audio();
      if (tick) { step(); if (!tick) return; clearInterval(tick); tick = 0; go.textContent = 'Continuar'; return; }
      if (!left) left = total();
      end = Date.now() + left * 1000;
      tick = setInterval(step, 250);
      go.textContent = 'Pausar';
      info.textContent = 'El temporizador está corriendo. Deje la página abierta y el sonido activado.';
    });
    $(box, '[data-g47-reset]').addEventListener('click', reset);
    $(box, '[data-g47-test]').addEventListener('click', function () { audio(); sound(); });
    [kind, size, temp].forEach(function (s) { s.addEventListener('change', reset); });
    reset();
  }

  [['opp', initOpp], ['egg', initEgg]].forEach(function (x) {
    var el = doc.querySelector('[data-g47="' + x[0] + '"]');
    if (el) x[1](el);
  });
})(typeof window !== 'undefined' ? window : this);
