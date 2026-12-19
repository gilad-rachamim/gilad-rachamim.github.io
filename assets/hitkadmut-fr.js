// התקדמות עדינה לכלים שחוזרים אליהם כל יום (כרטיסיות, לימוד יומי, תהילים ועוד).
// אותו רעיון כמו במשחקי החשיבה (assets/chashiva.js), בגרסה רכה:
// רצף ימים, יעד שבועי לבחירה (3/5/7 ימים), תג על כל שבוע שהושלם, וחלון קטן אחרי הצלחה
// עם בקשה חמה לשתף ולתמוך. בלי "פספסת", בלי מספר ימים שהוחמצו, בלי אדום.
// הכול נשמר רק בטלפון (localStorage hitkadmut-<key>).
//
// שימוש בדף:  <p class="hk-strip" data-hk="kartisiot" data-goal="5" data-tool="kartisiot" data-what="חזרה"></p>
//             data-gentle="1" = בלי רצף ובלי יעד, רק "כל יום שחזרת נחשב" (לכלי נפש). data-verb / data-pill משנים את המילים.
// בקוד הכלי:  window.HK && HK.done('kartisiot', { el: winBox, title: 'כל הכבוד!', share: 'טקסט לשיתוף' });
(function () {
  'use strict';
  if (window.HK) return;
  var HK = window.HK = {};

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sunday() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return d; }
  HK.today = function () { return key(); };
  HK.days = function (n) { return n === 1 ? '1 jour' : n === 2 ? '2 jours' : n + ' jours'; };

  HK.load = function (k) { try { return JSON.parse(localStorage.getItem('hitkadmut-' + k) || '{}') || {}; } catch (e) { return {}; } };
  HK.save = function (k, o) { try { localStorage.setItem('hitkadmut-' + k, JSON.stringify(o)); } catch (e) {} };

  function streakOf(days) {
    var n = 0, d = new Date();
    if (!days[key(d)]) d.setDate(d.getDate() - 1); // עוד לא היום – הרצף של אתמול עדיין חי
    while (days[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function goalOf(k, def) { var s = HK.load(k); return s.goal || def || 5; }

  HK.stats = function (k, defGoal) {
    var s = HK.load(k), days = s.days || {}, wk = key(sunday());
    var week = Object.keys(days).filter(function (d) { return d >= wk; }).length;
    var goal = goalOf(k, defGoal);
    return {
      streak: streakOf(days), best: s.best || 0, total: Object.keys(days).length + (s.older || 0),
      today: !!days[key()], week: week, goal: goal, weekDone: week >= goal,
      badges: Object.keys(s.badges || {}).length, weekKey: wk
    };
  };

  // רושם שהיום היה יום של לימוד. מחזיר {first: האם זו הפעם הראשונה היום, earned: האם הושלם עכשיו היעד השבועי, st}
  HK.mark = function (k, defGoal, tool) {
    var s = HK.load(k), t = key(), first = false, earned = false;
    s.days = s.days || {};
    if (!s.days[t]) {
      first = true; s.days[t] = 1;
      var ks = Object.keys(s.days).sort();
      while (ks.length > 400) { delete s.days[ks.shift()]; s.older = (s.older || 0) + 1; }
      s.best = Math.max(s.best || 0, streakOf(s.days));
      if (!s.goal) s.goal = defGoal || 5;
      HK.save(k, s);
      var st0 = HK.stats(k, defGoal);
      if (st0.weekDone) {
        s = HK.load(k); s.badges = s.badges || {};
        if (!s.badges[st0.weekKey]) { s.badges[st0.weekKey] = 1; earned = true; HK.save(k, s); }
      }
      used(tool || k, 'streak_day', { streak: st0.streak, week: st0.week });
      if (earned) used(tool || k, 'badge', { goal: st0.goal });
    }
    HK.render();
    return { first: first, earned: earned, st: HK.stats(k, defGoal) };
  };

  function used(tool, how, extra) { if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {})); }

  // ---------- השורה הקטנה בראש הכלי ----------
  var ALL_LINK = ' <a class="hk-all" href="/kelim/hitkadmut/">Tous mes progrès (en hébreu) ›</a>';
  function lineHTML(el) {
    var k = el.getAttribute('data-hk'), def = +el.getAttribute('data-goal') || 5, st = HK.stats(k, def);
    var what = el.getAttribute('data-what') || 'étude';
    if (el.getAttribute('data-gentle')) {
      if (!st.total) return '🌱 Chaque jour où vous revenez ici compte. Sans pression, à votre rythme.';
      return '🌱 ' + (el.getAttribute('data-verb') || 'Vos visites :') + ' ' + HK.days(st.total) + (st.week ? ' · cette semaine : ' + HK.days(st.week) : '') + '. Chaque jour compte, et chaque retour est un nouveau départ.' + ALL_LINK;
    }
    var parts = [];
    if (!st.total) parts.push('🌱 Activité « ' + what + ' » : chaque jour est compté ici');
    else if (st.streak >= 2) parts.push('🔥 ' + HK.days(st.streak) + ' d’affilée' + (st.today ? ' ✓' : ' · on continue aujourd’hui'));
    else if (st.streak === 1 && st.today) parts.push(st.total > 1 ? '💪 Premier jour d’une nouvelle série' : '🔥 Premier jour ✓');
    else if (st.streak === 1) parts.push('🔥 Hier, journée réussie : ' + what + ' · on continue aujourd’hui');
    else parts.push('💪 Aujourd’hui, vous pouvez lancer une nouvelle série');
    if (st.weekDone) parts.push('🏅 Objectif hebdomadaire atteint !');
    else parts.push('Objectif hebdo : ' + (st.week ? st.week + ' sur ' + st.goal : HK.days(st.goal)));
    var html = esc(parts.join(' · '));
    html += ' <button type="button" class="hk-goal" data-hk-goal="' + esc(k) + '" title="Modifier l’objectif hebdomadaire">Objectif ' + st.goal + ' ✎</button>';
    if (st.badges) html += ' <span class="hk-badges" title="Semaines où vous avez atteint l’objectif">🏅×' + st.badges + '</span>';
    return html + (st.total ? ALL_LINK : '');
  }

  // ---------- כל הכלים שמשתמשים במנגנון (לדף "ההתקדמות שלי", /kelim/hitkadmut/) ----------
  // כלי חדש עם data-hk = שורה חדשה כאן. g = גרסה עדינה (בלי רצף ובלי יעד).
  HK.TOOLS = [
    { k: 'kartisiot', n: 'Cartes de révision', u: '/limudim/kartisiot/', i: '📇', w: 'révision' },
    { k: 'yomi', n: 'Étude quotidienne jusqu’au siyoum', u: '/limudim/yomi/', i: '📖', w: 'étude' },
    { k: 'matematika', n: 'Entraînement en maths', u: '/limudim/matematika/', i: '➗', w: 'entraînement' },
    { k: 'timer', n: 'Minuteur d’étude', u: '/limudim/timer/', i: '⏱️', w: 'étude' },
    { k: 'mivchan', n: 'Planificateur d’examen', u: '/limudim/mivchan/', i: '🎯', w: 'étude' },
    { k: 'tehillim', n: 'Lecture complète des Tehilim', u: '/kodesh/tehillim/', i: '📜', w: 'Tehilim', goal: 3 },
    { k: 'omer', n: 'Pirké Avot pour le compte du Omer', u: '/kodesh/omer-avot/', i: '🌾', w: 'étude' },
    { k: 'hayom', n: 'L’essentiel du jour', u: '/nefesh/hayom/', i: '🌱', g: 1, verb: 'Vos visites :' },
    { k: 'yoman', n: 'Journal vocal', u: '/nefesh/yoman/', i: '🎙️', g: 1, verb: 'Vos écrits :' }
  ];
  function renderAll(box) {
    var all = {}, wk = key(sunday()), used0 = [], fresh = [], badges = [];
    HK.TOOLS.forEach(function (t) {
      var s = HK.load(t.k), st = HK.stats(t.k, t.goal);
      Object.keys(s.days || {}).forEach(function (d) { all[d] = 1; });
      Object.keys(s.badges || {}).forEach(function (b) { badges.push({ d: b, t: t }); });
      (st.total ? used0 : fresh).push({ t: t, st: st });
    });
    used0.sort(function (a, b) { return (b.st.today - a.st.today) || (b.st.total - a.st.total); });
    var days = Object.keys(all), week = days.filter(function (d) { return d >= wk; }).length, today = !!all[key()];
    var head = !days.length ? '<b>🌱 Vous n’avez pas encore commencé</b><span>Choisissez un outil ci-dessous. Chaque jour où vous y revenez est compté ici, sur votre téléphone uniquement.</span>'
      : '<b>' + (today ? '✓ Vous êtes déjà passé aujourd’hui' : '🌱 La journée vous attend encore') + '</b><span>Cette semaine : ' + HK.days(week) + ' d’étude et d’action · au total ' + HK.days(days.length) + '</span>';
    function card(x) {
      var t = x.t, st = x.st, line;
      if (!st.total) line = '<span class="hk-c-l">Pas encore commencé · Démarrer ›</span>';
      else if (t.g) line = '<span class="hk-c-l">🌱 ' + t.verb + ' ' + HK.days(st.total) + (st.week ? ' · cette semaine ' + HK.days(st.week) : '') + '</span><span class="hk-c-s">Chaque jour compte</span>';
      else line = '<span class="hk-c-l">' + (st.streak >= 2 ? '🔥 ' + HK.days(st.streak) + ' d’affilée' : st.today ? '✓ Aujourd’hui' : '💪 On peut continuer aujourd’hui') + '</span>' +
        '<span class="hk-c-s">' + (st.weekDone ? '🏅 Objectif hebdo atteint' : st.week ? 'Cette semaine ' + st.week + ' sur ' + st.goal : 'Objectif hebdo : ' + HK.days(st.goal)) + (st.badges ? ' · 🏅×' + st.badges : '') + '</span>';
      return '<a class="hk-c' + (st.today ? ' on' : '') + '" href="' + t.u + '"><span class="hk-c-i">' + t.i + '</span><span class="hk-c-b"><b>' + esc(t.n) + '</b>' + line + '</span></a>';
    }
    badges.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    box.innerHTML = '<div class="hk-sum">' + head + '</div>' +
      (used0.length ? '<h2 class="hk-h">Vos outils</h2><div class="hk-grid">' + used0.map(card).join('') + '</div>' : '') +
      (badges.length ? '<h2 class="hk-h">Vos badges</h2><div class="hk-bdg">' + badges.slice(0, 40).map(function (b) { var p = b.d.split('-'); return '<span title="' + esc(b.t.n) + '">🏅<small>' + b.t.i + ' ' + (+p[2]) + '.' + (+p[1]) + '</small></span>'; }).join('') + '</div>' : '') +
      (fresh.length ? '<h2 class="hk-h">' + (used0.length ? 'D’autres outils à essayer' : 'Les outils') + '</h2><div class="hk-grid">' + fresh.map(card).join('') + '</div>' : '');
  }
  HK.renderAll = function () { var b = document.getElementById('hk-all'); if (b) renderAll(b); };
  HK.render = function () {
    document.querySelectorAll('[data-hk]').forEach(function (el) { el.innerHTML = lineHTML(el); el.hidden = false; });
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hk-goal]'); if (!b) return;
    var k = b.getAttribute('data-hk-goal'), s = HK.load(k), cur = s.goal || 5;
    s.goal = cur === 3 ? 5 : cur === 5 ? 7 : 3; HK.save(k, s); HK.render();
    var el = document.querySelector('[data-hk="' + k + '"]');
    used((el && el.getAttribute('data-tool')) || k, 'goal', { goal: s.goal });
  });

  // ---------- חלון קטן אחרי הצלחה, פעם אחת ביום ----------
  // o: {el, tool, title, line, share, help (טקסט על הכלי), force}
  HK.done = function (k, o) {
    o = o || {};
    var strip = document.querySelector('[data-hk="' + k + '"]');
    var def = strip ? +strip.getAttribute('data-goal') || 5 : 5, tool = o.tool || (strip && strip.getAttribute('data-tool')) || k;
    var gentle = strip && strip.getAttribute('data-gentle');
    var r = HK.mark(k, def, tool), st = r.st, el = o.el;
    // החלון מופיע פעם אחת ביום לכל כלי (גם אם היום כבר נספר קודם, למשל בכלי נפש: בחירה ואז "עשיתי")
    var s = HK.load(k);
    if (!el || (s.win === HK.today() && !o.force)) return r;
    s.win = HK.today(); HK.save(k, s);
    var pills = gentle ? '<span>🌱 ' + HK.days(st.total) + ' ' + ((strip && strip.getAttribute('data-pill')) || 'de visite') + '</span>'
      : '<span>🔥 ' + (st.streak === 1 ? (st.total > 1 ? 'Premier jour d’une nouvelle série' : 'Premier jour') : HK.days(st.streak) + ' d’affilée') + '</span><span>📅 Cette semaine ' + st.week + ' sur ' + st.goal + '</span>';
    var share = (o.share || document.title) + (gentle ? '' : st.streak >= 2 ? '\n🔥 ' + HK.days(st.streak) + ' d’affilée' : '');
    el.innerHTML =
      '<div class="hk-win" role="status"><button type="button" class="hk-x" aria-label="Fermer">✕</button>' +
        '<b class="hk-t">' + esc(o.title || 'Bravo ! 💪') + '</b>' +
        (o.line ? '<p>' + esc(o.line) + '</p>' : '') +
        '<div class="hk-pills">' + pills + '</div>' +
        (r.earned ? '<div class="hk-badge-new"><b>🏅 Vous avez atteint l’objectif hebdomadaire !</b><span>' + HK.days(st.goal) + ' cette semaine. Le badge est conservé pour vous, et un nouvel objectif commence dimanche.</span></div>' : '') +
        '<div class="hk-help"><b>Un petit mot du fond du cœur 🙏</b>' +
          '<p>' + esc(o.help || 'Les outils ici sont gratuits et sans publicité') + '. Je m’appelle Gilad, j’ai été blessé à Khan Younès, et je construis ce site seul, avec amour. Il me coûte aussi de l’argent chaque mois. S’il vous est utile, voici deux façons de m’aider :</p>' +
          '<ol><li><b>L’envoyer à un ami</b> à qui cela peut servir. C’est ce qui aide le plus.</li><li>Pour ceux qui le souhaitent et le peuvent : <b>soutenir le projet</b>, du montant de votre choix.</li></ol>' +
          '<div class="hk-acts"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Envoyer à un ami sur WhatsApp</a>' +
          '<button class="btn btn-line btn-sm" type="button" data-hk-give>💛 Soutenir le projet</button></div>' +
          '<div class="hk-give" hidden><p>Par Bit ou PayBox, au numéro <b dir="ltr">058-404-9049</b>. Vous pouvez écrire « Outils » en commentaire, pour que je le sache et vous remercie.</p>' +
          '<button class="btn btn-gold btn-sm" type="button" data-donate="copy" data-num="0584049049">Copier le numéro</button> ' +
          '<a class="btn btn-line btn-sm" href="https://paypal.me/giladrachamim" target="_blank" rel="noopener" data-donate="paypal">Carte / PayPal</a> ' +
          '<a class="btn btn-line btn-sm" href="/kelim/#litmoch">D’autres façons d’aider</a></div>' +
        '</div></div>';
    el.hidden = false;
    el.querySelector('[data-share-tool]').setAttribute('data-text', share);
    el.querySelector('[data-share-tool]').addEventListener('click', function () { used(tool, 'share_progress', { streak: st.streak }); });
    el.querySelector('[data-hk-give]').onclick = function () { el.querySelector('.hk-give').hidden = false; used(tool, 'give_open'); };
    el.querySelector('.hk-x').onclick = function () { el.innerHTML = ''; el.hidden = true; };
    return r;
  };

  // ---------- עיצוב (קטן, על משתני הצבע של האתר) ----------
  var css = '.hk-strip{margin:.2rem 0 .9rem;padding:.55rem .8rem;border:1px solid var(--line,#3a3a3a);border-radius:12px;background:rgba(216,179,95,.07);color:var(--parchment,#e9dfc7);font-size:.95rem;line-height:1.6}' +
    '.hk-goal{font:inherit;font-size:.82rem;background:none;border:1px solid var(--line,#555);color:var(--gold,#d8b35f);border-radius:999px;padding:0 .55rem;cursor:pointer;margin-inline-start:.2rem}' +
    '.hk-badges{white-space:nowrap;color:var(--gold-hi,#f0cf7f)}' +
    '.hk-win{position:relative;border:1px solid var(--gold,#d8b35f);border-radius:16px;padding:1rem .95rem;margin:1rem 0;background:linear-gradient(180deg,rgba(216,179,95,.12),rgba(216,179,95,.03));text-align:center}' +
    '.hk-win .hk-t{display:block;font-family:var(--serif,inherit);color:var(--cream,#fff6e0);font-size:1.35rem;margin:0 0 .3rem}' +
    '.hk-win>p{margin:.2rem 0 .5rem;color:var(--parchment,#e9dfc7)}' +
    '.hk-x{position:absolute;top:.35rem;left:.45rem;background:none;border:0;color:var(--muted,#aaa);font-size:1.1rem;cursor:pointer;padding:.2rem .4rem}' +
    '.hk-pills{display:flex;gap:.4rem;flex-wrap:wrap;justify-content:center;margin:.3rem 0 .6rem}.hk-pills span{border:1px solid var(--line,#555);border-radius:999px;padding:.15rem .7rem;color:var(--cream,#fff6e0)}' +
    '.hk-badge-new{border:1px dashed var(--gold,#d8b35f);border-radius:12px;padding:.5rem;margin:.4rem 0 .6rem}.hk-badge-new b{display:block;color:var(--gold-hi,#f0cf7f)}.hk-badge-new span{color:var(--parchment,#e9dfc7)}' +
    '.hk-help{text-align:right;border-top:1px dashed var(--line,#555);padding-top:.8rem;color:var(--parchment,#e9dfc7)}.hk-help>b{color:var(--gold-hi,#f0cf7f)}.hk-help p{margin:.3rem 0}.hk-help ol{margin:.3rem 1.2rem .5rem 0;padding:0}' +
    '.hk-acts{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin-top:.4rem}.hk-give{margin-top:.6rem;text-align:center}' +
    '.hk-all{color:var(--gold,#d8b35f);font-size:.85rem;white-space:nowrap;margin-inline-start:.3rem}' +
    '.hk-sum{border:1px solid var(--gold,#d8b35f);border-radius:16px;padding:.9rem 1rem;text-align:center;background:rgba(216,179,95,.08)}.hk-sum b{display:block;color:var(--cream,#fff6e0);font-size:1.2rem}.hk-sum span{color:var(--parchment,#e9dfc7)}' +
    '.hk-h{font-family:var(--serif,inherit);color:var(--cream,#fff6e0);font-size:1.2rem;margin:1.3rem 0 .6rem}' +
    '.hk-grid{display:grid;gap:.55rem}.hk-c{display:flex;gap:.7rem;align-items:center;border:1px solid var(--line,#444);border-radius:14px;padding:.7rem .85rem;text-decoration:none;color:inherit;background:rgba(255,255,255,.02)}.hk-c.on{border-color:var(--gold,#d8b35f)}' +
    '.hk-c-i{font-size:1.6rem;flex:none}.hk-c-b{display:grid;gap:.1rem;min-width:0}.hk-c-b b{color:var(--cream,#fff6e0)}.hk-c-l{color:var(--parchment,#e9dfc7)}.hk-c-s{color:var(--muted,#aaa);font-size:.88rem}' +
    '.hk-bdg{display:flex;flex-wrap:wrap;gap:.5rem}.hk-bdg span{display:grid;justify-items:center;font-size:1.5rem;border:1px solid var(--line,#444);border-radius:12px;padding:.3rem .5rem}.hk-bdg small{font-size:.75rem;color:var(--muted,#aaa)}' +
    '@media print{.hk-strip,.hk-win{display:none!important}}';
  var tag = document.createElement('style'); tag.textContent = css; document.head.appendChild(tag);

  function boot() { HK.render(); HK.renderAll(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
