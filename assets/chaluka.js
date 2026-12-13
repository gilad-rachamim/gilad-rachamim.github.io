// חלוקת לימוד משותפת – /limudim/chaluka/. השרת: tools/chaluka-worker (Cloudflare Worker + Durable Object).
// בלי ?b= : פתיחת לוח חדש.  ?b=<קוד> : הלוח.  #a=<מפתח> ו-ref נשמרים ונמחקים מהכתובת בראש הדף (לפני המדידה).
(function () {
  'use strict';
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8789' : 'https://kelim-chaluka.gilad4049.workers.dev';
  var PAGE = 'https://hakelim.com/limudim/chaluka/';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var used = function (x) { if (window.toolUsed) window.toolUsed('chaluka', x); };
  function ls(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
  }
  var TOK = ls('chaluka-tok');
  if (!TOK) { TOK = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); ls('chaluka-tok', TOK); }

  var B = window.LIMUD_BOOKS, EN = window.LIMUD_EN;
  var H = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], T = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], C = ['', 'ק', 'ר', 'ש', 'ת'];
  function gem(n) {
    var h = C[Math.floor(n / 100)] || '', r = n % 100;
    return h + (r === 15 ? 'טו' : r === 16 ? 'טז' : T[Math.floor(r / 10)] + H[r % 10]);
  }
  // כל פרקי המשנה ברצף: [מסכת, פרק]
  var MISH = [];
  B.mishnah.forEach(function (m, i) { for (var p = 1; p <= m[1]; p++) MISH.push([i, p]); });
  function mishRef(i, commentary) {
    var x = MISH[i], en = EN.mishnah[x[0]].replace(/ /g, '_');
    if (commentary) en = 'Rambam_on_' + (/Avot/.test(en) ? 'Pirkei_Avot' : en);
    return en + '.' + x[1];
  }
  var SEF = 'https://www.sefaria.org/';
  var SETS = {
    avot: { name: 'פרקי אבות', n: 6, label: function (i) { return 'אבות פרק ' + gem(i + 1); }, url: function (i) { return SEF + 'Pirkei_Avot.' + (i + 1); } },
    tehillim: { name: 'תהילים', n: 150, label: function (i) { return 'תהילים פרק ' + gem(i + 1); }, url: function (i) { return SEF + 'Psalms.' + (i + 1); } },
    mishnah: { name: 'משנה', n: 525, label: function (i) { return 'משנה ' + B.mishnah[MISH[i][0]][0] + ' פרק ' + gem(MISH[i][1]); }, url: function (i) { return SEF + mishRef(i); } },
    teshuva: { name: 'הלכות תשובה (רמב״ם)', n: 10, label: function (i) { return 'הלכות תשובה פרק ' + gem(i + 1); }, url: function (i) { return SEF + 'Mishneh_Torah,_Repentance.' + (i + 1); } },
    deot: { name: 'הלכות דעות (רמב״ם)', n: 7, label: function (i) { return 'הלכות דעות פרק ' + gem(i + 1); }, url: function (i) { return SEF + 'Mishneh_Torah,_Human_Dispositions.' + (i + 1); } },
    peirush: { name: 'פירוש המשניות לרמב״ם', n: 525, label: function (i) { return 'רמב״ם על ' + B.mishnah[MISH[i][0]][0] + ' פרק ' + gem(MISH[i][1]); }, url: function (i) { return SEF + mishRef(i, true); } }
  };

  var app = $('ch-app');
  if (!app) return;
  var qs = new URLSearchParams(location.search), ID = /^[a-z0-9]{8}$/.test(qs.get('b') || '') ? qs.get('b') : '';
  var S = null, busy = false, WIN = null;
  var NEXT = (function () { var a = String(qs.get('next') || '').split('.'), i = +a[1]; return SETS[a[0]] && /^\d+$/.test(a[1] || '') && i < SETS[a[0]].n ? { set: a[0], i: i } : null; })();
  var MINS = { avot: 5, tehillim: 2, mishnah: 4, teshuva: 8, deot: 8, peirush: 10 };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var REF = null; try { REF = sessionStorage.getItem('chaluka-ref'); } catch (e) {}

  function call(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'תקלה, נסו שוב'); return d; }); }, function () { throw new Error('אין חיבור. בדקו את האינטרנט ונסו שוב.'); });
  }
  function say(msg) { var m = $('ch-msg'); if (m) { m.textContent = msg || ''; m.hidden = !msg; } }

  // ---------- לוח חדש ----------
  var form = $('ch-new');
  function showHome() {
    if (form) form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (busy) return;
      var sets = Array.prototype.filter.call(form.querySelectorAll('input[name=set]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      var err = $('ch-newmsg');
      if (!sets.length) { err.textContent = 'בחרו לפחות סוג לימוד אחד.'; return; }
      busy = true; err.textContent = 'פותח את הלוח…';
      call('/b', { m: { title: form.title_.value, sub: form.sub.value, by: form.by.value, sets: sets } }).then(function (d) {
        var keys = ls('chaluka-admin') || {}; keys[d.id] = d.a; ls('chaluka-admin', keys);
        used('create');
        location.href = location.pathname + '?b=' + d.id;
      }).catch(function (e) { busy = false; err.textContent = e.message; });
    });
    var mine = ls('chaluka-boards') || [];
    if (mine.length) $('ch-mine').innerHTML = '<h2>הלוחות שלי</h2><ul>' + mine.map(function (b) { return '<li><a href="?b=' + esc(b[0]) + '">' + esc(b[1]) + '</a></li>'; }).join('') + '</ul>';
    // לוח לדוגמה: מה שרואים אחרי פתיחה, בלי לשלוח כלום לשרת
    var demo = $('ch-demo');
    if (demo) demo.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-demo]');
      if (btn) { $('ch-demomsg').innerHTML = 'קיבלתם: <a href="' + SETS.avot.url(2) + '" target="_blank" rel="noopener">אבות פרק ג׳</a>. זה לוח לדוגמה; בלוח אמיתי החלק נשמר על שמכם.'; used('demo'); }
    });
  }

  // ---------- לוח ----------
  function load() {
    return call('/b/' + ID + '?t=' + TOK).then(function (d) { S = d.s; draw(); });
  }
  function act(op, body, after) {
    if (busy) return;
    busy = true; say('');
    body.t = TOK;
    call('/b/' + ID + '/' + op, body).then(function (d) { busy = false; if (d.s) S = d.s; draw(); if (after) after(d); })
      .catch(function (e) { busy = false; say(e.message); });
  }
  function left() {
    // עד מוצ״ש 24:00 שעון ישראל
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    var min = (7 - dow) * 1440 - (+p.hour) * 60 - (+p.minute);
    var d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60);
    return d ? (d === 1 ? 'יום' : d + ' ימים') + ' ו-' + h + ' שעות' : h + ' שעות ו-' + (min % 60) + ' דקות';
  }
  // לוחות עם כתובת קצרה משלהם: התצוגה המקדימה בווטסאפ מציגה את שם הלוח, ומסך הפעילים פתוח
  var SHORT = { h6rsbwr2: { url: 'https://hakelim.com/tzav/', text: '🔥 צו השעה! לומדים עד שתיפול\nלוקחים חלק קטן: פרק תהילים, משנה, אבות או רמב״ם. לומדים, מסמנים "למדתי", ויחד משלימים ספרים שלמים.\nכמה דקות, כל אחד בקצב שלו.\nבחינם, בלי הרשמה, בלי פרסומות.\nבחרו חלק והצטרפו:\n' } };
  var actOpen = !!SHORT[ID];
  function link() {
    if (SHORT[ID]) return SHORT[ID].url + (S && S.me ? '?ref=' + S.me : '');
    return PAGE + '?b=' + ID + (S && S.me ? '&ref=' + S.me : '');
  }
  function shareText() {
    if (SHORT[ID]) return SHORT[ID].text + link();
    return S.m.title + '\n' + (S.m.sub ? S.m.sub + '\n' : '') + 'כבר נלקחו ' + S.taken + ' חלקים השבוע. קחו גם אתם חלק:\n' + link();
  }
  function parse(k) { var a = k.split('.'); return { set: a[0], i: +a[2] }; }

  // מה שהושלם יחד בשלמותו: מסכת, או ספר/אוסף שלם
  function completed(st) {
    var out = [];
    st.m.sets.forEach(function (k) {
      var d = st.sets[k];
      if (k === 'mishnah' || k === 'peirush') {
        var i = 0;
        B.mishnah.forEach(function (m) {
          if (d.taken.substr(i, m[1]) === new Array(m[1] + 1).join('2')) out.push((k === 'peirush' ? 'פירוש הרמב״ם על ' : 'מסכת ') + m[0]);
          i += m[1];
        });
      }
      if (d.rounds) out.push(SETS[k].name + (d.rounds > 1 ? ' (' + d.rounds + ' פעמים)' : ''));
    });
    return out;
  }

  function activists(st, admin) {
    var a = st.act;
    if (!a) return '';
    var me = a.me;
    var h = '<details class="ch-act" data-act' + (actOpen ? ' open' : '') + '><summary>פעילים: שתפו ועלו בדרגה</summary>' +
      '<p class="ch-pts"><b>' + me.pts + '</b> נקודות' + (me.rank ? ' · דרגה: <strong>' + me.rank + '</strong>' : '') + (me.name ? ' · ' + esc(me.name) : '') + '</p>' +
      '<p>' + (st.brought ? st.brought + ' הצטרפו דרככם, ' + me.q + ' מהם כבר למדו. ' : '') +
      (me.next ? 'עוד ' + me.next[0] + ' לומדים דרככם לדרגת ' + me.next[1] + '.' : 'הגעתם לדרגה הגבוהה ביותר.') +
      (me.streak > 1 ? ' רצף: ' + me.streak + ' שבועות.' : '') + '</p>' +
      '<a class="ch-btn go" data-wa href="https://wa.me/?text=' + encodeURIComponent(shareText()) + '" target="_blank" rel="noopener">לשתף בקישור האישי שלי</a>' +
      (SHORT[ID] ? '<a class="ch-btn line" href="/tzav/hafatza/' + (st.me ? '?ref=' + st.me : '') + '">חומר להפצה</a>' : '') +
      (me.rank ? '<button class="ch-btn line" data-cert>תעודת ' + me.rank + '</button>' : '') +
      '<ul class="ch-rules"><li>20 נקודות על כל חבר שהצטרף דרככם וסימן "למדתי" (עד 10 בשבוע).</li><li>5 נקודות על כל שבוע רצוף של לימוד.</li><li>שותף: 3 לומדים · מוביל: 10 · ראש חבורה: 25.</li><li>נקודות ניתנות רק על לימוד, לא על לקיחת חלק. בלי כסף.</li></ul>';
    if (a.hidden) h += '<p>הטבלה מוסתרת כרגע.</p>';
    else if (a.top.length) h += '<h3>מובילי החודש</h3><ol class="ch-top">' + a.top.map(function (r) {
      return '<li' + (r.k === st.me ? ' class="me"' : '') + '><span>' + esc(r.n) + (r.r ? ' <small>' + r.r + '</small>' : '') + '</span><b>' + r.p + '</b>' +
        (admin ? '<button class="ch-x" data-hide="' + r.k + '">להסתיר כינוי</button>' : '') + '</li>';
    }).join('') + '</ol>';
    else h += '<p>עוד אין מובילים החודש. אתם יכולים להיות הראשונים.</p>';
    if (admin) h += '<button class="ch-x" data-board="' + (a.hidden ? 1 : 0) + '">' + (a.hidden ? 'להציג את הטבלה' : 'להסתיר את הטבלה') + '</button>';
    return h + '</details>';
  }

  // הפרק הפנוי הבא באותו סוג
  function nextFree(k) { var i = S.sets[k] ? S.sets[k].taken.indexOf('0') : -1; return i < 0 ? null : i; }

  // קונפטי קצר ברגע ה"למדתי"
  function party() {
    if (navigator.vibrate) navigator.vibrate(60);
    if (calm) return;
    var c = document.createElement('canvas'); c.className = 'ch-fx'; c.setAttribute('aria-hidden', 'true');
    var W = c.width = window.innerWidth, H = c.height = window.innerHeight;
    document.body.appendChild(c);
    var x = c.getContext('2d'), col = ['#ffe14d', '#3ddc84', '#fff', '#ff7ac6'], bits = [], t0 = Date.now();
    for (var i = 0; i < 140; i++) bits.push({ x: W / 2, y: H * 0.45, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 17 - 3, r: 4 + Math.random() * 7, c: col[i % 4] });
    (function frame() {
      x.clearRect(0, 0, W, H);
      bits.forEach(function (b) { b.vy += 0.55; b.x += b.vx; b.y += b.vy; x.fillStyle = b.c; x.fillRect(b.x, b.y, b.r, b.r * 0.6); });
      if (Date.now() - t0 < 1700) requestAnimationFrame(frame); else c.remove();
    })();
  }

  function winCard(st) {
    if (!WIN) return '';
    var x = parse(WIN), s = SETS[x.set], nx = nextFree(x.set);
    var url = link(), msg = 'לקחתי ' + s.label(x.i) + ' ולמדתי ✅ ב"' + st.m.title + '".\n';
    if (nx !== null) { url += (url.indexOf('?') < 0 ? '?' : '&') + 'next=' + x.set + '.' + nx; msg += s.label(nx) + ' מחכה לך, כמה דקות:\n'; }
    else msg += 'קחו גם אתם חלק:\n';
    return '<section class="ch-win" role="status"><h2>יישר כוח! 🎉</h2><p>זה החלק ה-<b>' + st.done + '</b> שנלמד השבוע.' + (st.act && st.act.me.streak > 1 ? ' אתם ' + st.act.me.streak + ' שבועות ברצף.' : '') + '</p>' +
      '<a class="ch-btn go" data-wa href="https://wa.me/?text=' + encodeURIComponent(msg + url) + '" target="_blank" rel="noopener">לשלוח לחבר את הפרק הבא</a>' +
      (nx !== null ? '<button class="ch-btn" data-take="' + x.set + '">עוד אחד קטן</button>' : '') +
      '<button class="ch-btn line" data-story>תמונה לסטטוס</button><button class="ch-x" data-ics>להזכיר לי בשבוע הבא</button></section>';
  }

  // היעד הקרוב: הספר שהכי קרוב לסיום
  function goal(st) {
    var best = null;
    st.m.sets.forEach(function (k) {
      var d = st.sets[k], got = d.taken.split('2').length - 1, rem = SETS[k].n - got;
      if (got && rem > 0 && (!best || rem < best.rem)) best = { k: k, rem: rem, got: got, round: d.rounds };
    });
    if (!best) return '';
    var n = SETS[best.k].n;
    return '<div class="ch-goal"><p>' + (best.rem <= 5 ? '<strong>מי סוגר את הסיום?</strong> ' : '') + 'חסרים <b>' + best.rem + '</b> לסיום ' + SETS[best.k].name + (best.round ? ' בפעם ה-' + (best.round + 1) : '') + '</p>' +
      '<div class="ch-bar" role="img" aria-label="' + best.got + ' מתוך ' + n + '"><i style="width:' + Math.round(best.got / n * 100) + '%"></i></div></div>';
  }

  function pulse(st) {
    if (!st.last) return '';
    var x = parse(st.last[0]);
    return '<p class="ch-pulse"><i aria-hidden="true"></i>לפני ' + (st.last[1] === 1 ? 'דקה' : st.last[1] + ' דקות') + ' נלמד: ' + SETS[x.set].label(x.i) + '</p>';
  }

  // קובץ יומן לשבוע הבא, בלי התראות ובלי איסוף פרטים
  function ics() {
    var d = new Date(Date.now() + 7 * 864e5); d.setHours(20, 0, 0, 0);
    var f = function (x) { return x.toISOString().replace(/[-:]|\.\d+/g, ''); };
    var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//chaluka//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DURATION:PT15M',
      'SUMMARY:' + S.m.title.replace(/[,;\\]/g, ' ') + ' - החלק של השבוע', 'DESCRIPTION:' + link(), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'limud.ics'; a.click();
  }

  function draw() {
    var st = S, open = st.mine.filter(function (m) { return !m[1]; }), mineDone = st.mine.length - open.length;
    var pct = st.taken ? Math.round(st.done / st.taken * 100) : 0;
    var keys = ls('chaluka-admin') || {};
    var boards = (ls('chaluka-boards') || []).filter(function (b) { return b[0] !== st.id; });
    boards.unshift([st.id, st.m.title]); ls('chaluka-boards', boards.slice(0, 10));
    document.title = st.m.title + ' | חלוקת לימוד';
    var h = '<header class="ch-hero"><h1>' + esc(st.m.title) + '</h1>' + (st.m.sub ? '<p class="ch-sub">' + esc(st.m.sub) + '</p>' : '') + (st.m.by ? '<p class="ch-by">פתח את הלוח: ' + esc(st.m.by) + '</p>' : '') +
      pulse(st) +
      '<p class="ch-count"><b>' + st.taken + '</b><span>חלקים נלקחו השבוע</span></p>' +
      '<div class="ch-bar" role="img" aria-label="' + st.done + ' מתוך ' + st.taken + ' כבר נלמדו"><i style="width:' + pct + '%"></i></div>' +
      '<p class="ch-stats">' + st.done + ' נלמדו · ' + st.people + ' לומדים' + (st.total > st.done ? ' · ' + st.total + ' מאז הפתיחה' : '') + '</p>' +
      '<p class="ch-clock">נשארו ' + left() + ' עד מוצ״ש</p>' +
      '<p class="ch-joint">כל מי שלוקח חלק שותף בסיום משותף: כל אחד לומד את החלק שלו, ויחד משלימים ספר שלם.</p>' +
      goal(st) +
      (st.circle ? '<p class="ch-circle">החבורה שלכם: <b>' + st.circle.done + '</b> חלקים נלמדו השבוע, ' + st.circle.people + ' לומדים</p>' : '') +
      (completed(st).length ? '<p class="ch-full">השלמנו יחד השבוע: ' + completed(st).join(' · ') + ' ✓</p>' : '') + '</header>' +
      '<p id="ch-msg" class="ch-msg" role="alert" hidden></p>' + winCard(st);
    // כפתור אחד גדול, או הפרק שחבר שלח
    if (!WIN && !open.length) {
      var quick = st.m.sets.indexOf('tehillim') > -1 ? 'tehillim' : st.m.sets[0];
      if (NEXT && st.sets[NEXT.set] && st.sets[NEXT.set].taken.charAt(NEXT.i) === '0')
        h += '<section class="ch-go"><p>' + SETS[NEXT.set].label(NEXT.i) + ' מחכה לכם</p><button class="ch-btn huge" data-next>אני לוקח</button></section>';
      else h += '<section class="ch-go"><button class="ch-btn huge" data-take="' + quick + '">תנו לי חלק של ' + MINS[quick] + ' דקות</button><p>' + SETS[quick].name + ' · בלי הרשמה</p></section>';
    }

    if (st.mine.length) {
      h += '<section class="ch-mine"><h2>החלקים שלי</h2>' + st.mine.map(function (m) {
        var x = parse(m[0]), s = SETS[x.set];
        return '<div class="ch-item' + (m[1] ? ' ok' : '') + '"><b>' + s.label(x.i) + '</b><a class="ch-btn line" href="' + s.url(x.i) + '" target="_blank" rel="noopener">ללמוד עכשיו</a>' +
          (m[1] ? '<span class="ch-ok">✓ למדתי</span>' : '<button class="ch-btn go" data-done="' + m[0] + '">למדתי</button><button class="ch-x" data-free="' + m[0] + '">להחזיר</button>') + '</div>';
      }).join('') + '</section>';
    }

    h += '<section class="ch-take"><h2>' + (mineDone ? 'קחו עוד חלק' : 'קחו חלק') + '</h2>' +
      (st.urgent ? '<p class="ch-urgent">' + st.urgent + ' חלקים חזרו למאגר ומחכים. דחוף!</p>' : '') +
      '<label class="ch-field">כינוי (לא חובה, לא שם מלא)<input id="ch-nick" maxlength="30" autocomplete="nickname" value="' + esc(ls('chaluka-name') || '') + '"></label>' +
      st.m.sets.map(function (k) {
        var s = SETS[k], d = st.sets[k];
        var free = d.taken.split('').filter(function (c) { return c === '0'; }).length;
        return '<div class="ch-set"><button class="ch-btn big" data-take="' + k + '">תן לי ' + s.name + '</button>' +
          '<p>כ-' + MINS[k] + ' דקות · ' + free + ' פנויים מתוך ' + s.n + (d.rounds ? ' · הושלמו ' + d.rounds + ' סבבים' : '') + (d.round ? ' · סבב ' + (d.round + 1) : '') + '</p>' +
          '<details data-pick="' + k + '"><summary>לבחור חלק בעצמי</summary><div class="ch-grid"></div></details></div>';
      }).join('') +
      '<p class="ch-rep">כבר לקחו ואתם רוצים ללמוד גם? בחרו חלק תפוס ברשימה: הוא נספר כלימוד נוסף' + (st.rep ? ' (השבוע: ' + st.rep + ')' : '') + '.</p></section>';

    h += '<section class="ch-share"><h2>צרפו חברים</h2>' + (st.brought ? '<p class="ch-brought">' + st.brought + ' הצטרפו דרך הקישור שלכם!</p>' : '') +
      '<a class="ch-btn go" data-wa href="https://wa.me/?text=' + encodeURIComponent(shareText()) + '" target="_blank" rel="noopener">לשלוח בווטסאפ</a>' +
      '<button class="ch-btn line" data-story>תמונה לסטטוס</button><button class="ch-btn line" data-copy>להעתיק קישור</button></section>' +
      activists(st, !!keys[ID]) +
      '<p class="ch-own"><a href="' + PAGE + '">לפתוח לוח משלכם</a></p>' +
      '<p class="ch-fine"><button class="ch-x" data-forget>למחוק את הנתונים שלי מהלוח</button>' + (keys[ID] ? ' <button class="ch-x" data-delboard>למחוק את הלוח</button>' : '') + '</p>' +
      '<p class="ch-fine">נבנה בכלי החינמי של <a href="https://hakelim.com/kelim/">hakelim.com</a></p>';
    app.innerHTML = h;
  }

  function fillGrid(det) {
    var k = det.getAttribute('data-pick'), s = SETS[k], str = S.sets[k].taken, out = [], last = '';
    for (var i = 0; i < s.n; i++) {
      var mish = k === 'mishnah' || k === 'peirush';
      if (mish) { var name = B.mishnah[MISH[i][0]][0]; if (name !== last) { out.push('<strong>' + name + '</strong>'); last = name; } }
      var c = str.charAt(i);
      out.push('<button class="ch-c s' + c + '" data-cell="' + k + '" data-i="' + i + '" aria-label="' + s.label(i) + (c === '0' ? ' פנוי' : ' תפוס') + '">' + gem(mish ? MISH[i][1] : i + 1) + '</button>');
    }
    det.querySelector('.ch-grid').innerHTML = out.join('');
  }

  // תמונה לסטטוס (1080x1920)
  function story() {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#1533d6'); g.addColorStop(1, '#0a1560');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    x.textAlign = 'center'; x.direction = 'rtl';
    function wrap(text, y, size, color) {
      x.fillStyle = color; x.font = '800 ' + size + 'px Assistant, Arial, sans-serif';
      var line = '';
      text.split(' ').forEach(function (w) {
        if (line && x.measureText(line + ' ' + w).width > 960) { x.fillText(line, 540, y); y += size * 1.15; line = w; } else line = line ? line + ' ' + w : w;
      });
      x.fillText(line, 540, y); return y + size * 1.15;
    }
    var y = wrap(S.m.title, 330, 120, '#ffe14d');
    if (S.m.sub) y = wrap(S.m.sub, y + 30, 60, '#fff');
    y = wrap(String(S.taken), y + 320, 320, '#fff') - 120;
    y = wrap('חלקים נלקחו השבוע', y + 40, 70, '#fff');
    var me = S.act ? S.act.me : null;
    if (WIN) y = wrap('למדתי: ' + SETS[parse(WIN).set].label(parse(WIN).i), y + 60, 58, '#3ddc84') - 60;
    else if (me && me.rank) y = wrap(me.name + ' · ' + me.rank, y + 60, 58, '#3ddc84') - 60;
    wrap('קחו גם אתם חלק', y + 140, 90, '#ffe14d');
    wrap(SHORT[ID] ? 'hakelim.com/tzav' : 'hakelim.com/limudim/chaluka', 1800, 44, '#c9d2ff');
    share(c, 'chaluka.png');
  }

  // תעודת דרגה כתמונה (1080x1350)
  function cert() {
    var me = S.act.me;
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d');
    x.fillStyle = '#1533d6'; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = '#ffe14d'; x.lineWidth = 24; x.strokeRect(40, 40, 1000, 1270);
    x.textAlign = 'center'; x.direction = 'rtl';
    function line(text, y, size, color) {
      x.fillStyle = color;
      do { x.font = '800 ' + size + 'px Assistant, Arial, sans-serif'; size -= 4; } while (x.measureText(text).width > 920 && size > 30);
      x.fillText(text, 540, y);
    }
    line('תעודת דרגה', 210, 80, '#fff');
    line(me.rank, 450, 190, '#ffe14d');
    line(me.name, 640, 110, '#fff');
    line(me.q + ' לומדים הצטרפו בזכותי', 820, 64, '#fff');
    line(S.m.title, 1000, 72, '#ffe14d');
    line('קחו גם אתם חלק', 1120, 56, '#fff');
    line(link().replace('https://', '').split('?')[0], 1240, 40, '#c9d2ff');
    share(c, 'darga.png');
  }
  function share(c, name) {
    c.toBlob(function (blob) {
      var file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text: shareText() }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); }
    }, 'image/png');
  }
  function admin(body) {
    body.a = (ls('chaluka-admin') || {})[ID];
    call('/b/' + ID + '/admin', body).then(load).catch(function (e) { say(e.message); });
  }

  function onClick(ev) {
    var el = ev.target.closest('button,a');
    if (!el) return;
    var d = el.dataset, nick = function () { var n = $('ch-nick') ? $('ch-nick').value.trim() : ''; ls('chaluka-name', n); return n; };
    var mineNow = function () { var m = app.querySelector('.ch-mine'); if (m) m.scrollIntoView({ block: 'start' }); };
    if (d.take) { WIN = null; act('take', { set: d.take, w: nick(), ref: REF }, function () { used('take'); mineNow(); }); }
    else if (el.hasAttribute('data-next')) { var nx = NEXT; NEXT = null; act('take', { set: nx.set, i: nx.i, w: nick(), ref: REF }, function () { used('next'); mineNow(); }); }
    else if (el.hasAttribute('data-ics')) { used('ics'); ics(); }
    else if (d.cell) {
      var i = +d.i, rep = !el.classList.contains('s0');
      act('take', { set: d.cell, i: i, w: nick(), ref: REF, rep: rep ? 1 : 0 }, function () {
        used(rep ? 'repeat' : 'take');
        if (rep) { say(''); var m = $('ch-msg'); m.hidden = false; m.innerHTML = 'נספר! <a href="' + SETS[d.cell].url(i) + '" target="_blank" rel="noopener">ללמוד את ' + SETS[d.cell].label(i) + '</a>'; m.scrollIntoView({ block: 'center' }); }
        else { var mine = app.querySelector('.ch-mine'); if (mine) mine.scrollIntoView({ block: 'start' }); }
      });
    }
    else if (d.done) act('done', { k: [d.done] }, function (r) { used('done'); if (!r.n) return; WIN = d.done; draw(); party(); var w = app.querySelector('.ch-win'); if (w) w.scrollIntoView({ block: 'center' }); });
    else if (d.free) act('free', { k: [d.free] });
    else if (el.hasAttribute('data-wa')) used('share');
    else if (el.hasAttribute('data-story')) { used('story'); story(); }
    else if (el.hasAttribute('data-cert')) { used('cert'); cert(); }
    else if (d.hide) admin({ op: 'hide', k: d.hide });
    else if (d.board !== undefined) admin({ op: 'board', on: +d.board });
    else if (el.hasAttribute('data-copy')) navigator.clipboard.writeText(link()).then(function () { el.textContent = 'הקישור הועתק ✓'; });
    else if (el.hasAttribute('data-forget')) { if (confirm('למחוק את הכינוי והחלקים הפתוחים שלכם מהלוח הזה?')) act('forget', {}, function () { ls('chaluka-name', ''); load(); }); }
    else if (el.hasAttribute('data-delboard')) {
      if (confirm('למחוק את הלוח כולו? אי אפשר לשחזר.')) call('/b/' + ID + '/admin', { a: (ls('chaluka-admin') || {})[ID], op: 'delete' }).then(function () {
        ls('chaluka-boards', (ls('chaluka-boards') || []).filter(function (b) { return b[0] !== ID; })); location.href = location.pathname;
      }).catch(function (e) { say(e.message); });
    }
  }

  var home = $('ch-home');
  if (ID) {
    if (home) home.hidden = true;
    app.hidden = false;
    app.innerHTML = '<p class="ch-load">טוען את הלוח…</p>';
    app.addEventListener('click', onClick);
    app.addEventListener('toggle', function (ev) { var d = ev.target; if (d.open && d.hasAttribute('data-pick')) fillGrid(d); if (d.hasAttribute('data-act')) actOpen = d.open; }, true);
    load().catch(function (e) { app.innerHTML = '<p class="ch-msg">' + esc(e.message) + '</p><p class="ch-own"><a href="' + PAGE + '">לפתוח לוח חדש</a></p>'; });
    // רענון שקט, רק כשלא באמצע בחירה
    setInterval(function () { if (!document.hidden && !busy && S && !app.querySelector('details[data-pick][open]') && document.activeElement !== $('ch-nick')) load().catch(function () {}); }, 60000);
  } else showHome();
})();
