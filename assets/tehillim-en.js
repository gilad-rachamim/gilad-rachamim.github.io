// סיום תהילים בקישור + מעשי חסד (כלי קודש). השרת: tools/tehillim-worker (Cloudflare Worker + Durable Object).
// /kodesh/tehillim/            → פתיחת סיום חדש (וגם ?new=1&p=&n=&bb=&par= ממילוי מוקדם)
// /kodesh/tehillim/?s=<id>     → הסיום: לוקחים פרקים, קוראים בדף, מסמנים "קראתי", מקבלים מעשה טוב
// #a=<key>                     → קישור ניהול (נשמר בטלפון ונמחק מהכתובת)
(function () {
  'use strict';
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8788' : 'https://kodesh-tehillim.gilad4049.workers.dev';
  var $ = function (id) { return document.getElementById(id); };
  var N = String;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var used = function (x) { if (window.toolUsed) window.toolUsed('tehillim_siyum', x); };
  function ls(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
  }
  var TOK = ls('kodesh-tehillim-tok');
  if (!TOK) { TOK = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); ls('kodesh-tehillim-tok', TOK); }

  var T = window.TehillimText;
  function titleOf(m) {
    var h = m.p === 'other' ? (m.pt || '') : T.phrase(m.p);
    var who = m.n + (m.par ? ' ' + (m.bb === 'בת' ? 'bat' : 'ben') + ' ' + m.par : '');
    var full = T.join(h, who);
    // לתצוגה בשתי שורות: "לזיווג הגון" / "ליעקב בן שרה" (ה-ל' עוברת לשם)
    if (/(^|\s)ל$/.test(h)) { h = h.slice(0, -1).trim(); who = 'ל' + who; }
    return { h: h, who: who, full: full };
  }
  // קישור לשיתוף: דרך השרת, כדי שבווטסאפ תופיע כותרת עם השם ותמונה (הוא מפנה מיד לדף)
  // רק אם השרת כבר תומך בזה (ping מחזיר v>=2); אחרת קישור רגיל לדף.
  var SHARE = null;
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    fetch(API + '/ping').then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.v >= 2) { SHARE = API + '/j/'; if (S) set(S); }
    }).catch(function () {});
  }

  // ---------- יחידות: פרק / יום בחודש / ספר ----------
  var YOM = [[1, 9], [10, 17], [18, 22], [23, 28], [29, 34], [35, 38], [39, 43], [44, 48], [49, 54], [55, 59], [60, 65], [66, 68], [69, 71], [72, 76], [77, 78],
    [79, 82], [83, 87], [88, 89], [90, 96], [97, 103], [104, 105], [106, 107], [108, 112], [113, 118], ['119a'], ['119b'], [120, 134], [135, 139], [140, 144], [145, 150]];
  var SEFER = [[1, 41], [42, 72], [73, 89], [90, 106], [107, 150]], SNAME = ['One', 'Two', 'Three', 'Four', 'Five'];
  var MODE_N = { perek: 150, yom: 30, sefer: 5 };
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push('Psalms.' + i); return r; }
  function unit(mo, k) {
    var i = k % MODE_N[mo], round = Math.floor(k / MODE_N[mo]);
    if (mo === 'perek') return { short: N(i + 1), name: 'Chapter ' + N(i + 1), sub: '', refs: ['Psalms.' + (i + 1)], round: round };
    if (mo === 'sefer') { var s = SEFER[i]; return { short: 'Book ' + SNAME[i], name: 'Book ' + SNAME[i], sub: 'Chapters ' + N(s[0]) + '–' + N(s[1]), refs: range(s[0], s[1]), round: round }; }
    var y = YOM[i];
    if (y[0] === '119a') return { short: 'Day ' + N(i + 1), name: 'Day ' + N(i + 1) + ' of the month', sub: '119, verses 1–96', refs: ['Psalms.119.1-96'], round: round };
    if (y[0] === '119b') return { short: 'Day ' + N(i + 1), name: 'Day ' + N(i + 1) + ' of the month', sub: '119, verses 97–176', refs: ['Psalms.119.97-176'], round: round };
    return { short: 'Day ' + N(i + 1), name: 'Day ' + N(i + 1) + ' of the month', sub: (y[0] === y[1] ? 'Chapter ' + N(y[0]) : 'Chapters ' + N(y[0]) + '–' + N(y[1])), refs: range(y[0], y[1]), round: round };
  }

  // ---------- רשת ----------
  function api(path, body) {
    var o = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    return fetch(API + path, o).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'Error ' + r.status); return d; });
    }, function () { throw new Error('No connection to the server. Check your internet and try again.'); });
  }
  function err(id, msg) { var e = $(id); e.textContent = msg || ''; e.hidden = !msg; }

  var q = new URLSearchParams(location.search), SID = (q.get('s') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  var hashA = (location.hash.match(/a=([a-z0-9]+)/) || [])[1];
  if (SID && hashA) { var ad = ls('kodesh-tehillim-adm') || {}; ad[SID] = hashA; ls('kodesh-tehillim-adm', ad); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  var ADM = SID ? (ls('kodesh-tehillim-adm') || {})[SID] : null;

  if (!SID) initNew(); else initView();

  // ================= פתיחת סיום =================
  function initNew() {
    var f = $('ts-form');
    var v = function (n) { var el = f.querySelector('[name=' + n + ']'); return el.type === 'checkbox' ? el.checked : el.value.trim(); };
    T.fill($('ts-p'), true);
    if (q.get('new')) ['p', 'n', 'bb', 'par'].forEach(function (k) { if (q.get(k)) { var el = f.querySelector('[name=' + k + ']'); el.value = q.get(k); } });
    function onP() {
      $('ts-pt-w').hidden = v('p') !== 'other';
      $('ts-par-l').innerHTML = (/^refua/.test(v('p')) ? 'Mother’s name' : 'Parent’s name') + ' <span class="opt">(optional)</span>';
      var d = T.defName(v('p')); if (d && !v('n')) $('ts-n').value = d;
    }
    f.addEventListener('change', onP); onP();
    var list = ls('kodesh-tehillim-list') || [];
    if (list.length) {
      $('ts-mine').hidden = false;
      $('ts-mine-list').innerHTML = list.slice(-8).reverse().map(function (x) { return '<li><a href="?s=' + esc(x.id) + '">' + esc(x.t) + '</a> <small>' + new Date(x.at).toLocaleDateString('en-US') + '</small></li>'; }).join('');
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      err('ts-err', '');
      if (!v('n')) { err('ts-err', 'Type the name.'); $('ts-n').focus(); return; }
      if (v('p') === 'other' && !v('pt')) { err('ts-err', 'Type the wording.'); $('ts-pt').focus(); return; }
      var key = v('p'), core = T.CORE[key];
      var m = { p: core ? key : 'other', pt: core ? v('pt') : T.phrase(key), n: v('n'), bb: v('bb'), par: v('par'), g: v('g'), x: v('x'), cr: v('cr'), mo: f.querySelector('[name=mo]:checked').value, r: parseInt(v('r'), 10), ch: v('ch') ? 1 : 0 };
      var b = $('ts-create'); b.disabled = true; b.textContent = 'Opening…';
      api('/s', { m: m }).then(function (d) {
        var ad = ls('kodesh-tehillim-adm') || {}; ad[d.id] = d.a; ls('kodesh-tehillim-adm', ad);
        var l = ls('kodesh-tehillim-list') || []; l.push({ id: d.id, t: titleOf(m).full, at: Date.now() }); ls('kodesh-tehillim-list', l.slice(-30));
        used({ how: 'create', mode: m.mo, rounds: m.r, kind: m.p, chesed: m.ch });
        location.href = '?s=' + d.id + '&made=1';
      }).catch(function (x) { err('ts-err', x.message); b.disabled = false; b.textContent = 'Open the completion and get a link'; });
    });
  }

  // ================= הסיום =================
  var S = null, reader = null;
  function link() { return SHARE ? SHARE + SID : location.origin + '/kodesh/tehillim/?s=' + SID; }
  function uw(one) { var mo = S.m.mo; return one ? (mo === 'perek' ? 'one chapter' : mo === 'yom' ? 'one day' : 'one book') : (mo === 'perek' ? 'chapters' : mo === 'yom' ? 'days' : 'books'); }
  function waText() {
    var t = titleOf(S.m), m = S.m, free = S.total - S.taken;
    var prog = S.done === S.total ? 'Thank God, the completion is done! Thank you to everyone who took part.' : S.taken ? 'Already taken: ' + S.taken + ' of ' + S.total + ' ' + uw() + (free ? ', still left: ' + free + '.' : '. Everything is taken, waiting for the reading.') : 'Starting now: ' + S.total + ' ' + uw() + (S.r > 1 ? ' (' + S.r + ' completions)' : '') + '.';
    return '📖 *Tehillim completion ' + t.full + '*' + (m.g ? '\n🗓️ ' + m.g : '') + '\n\n' + prog +
      (free ? '\n\n🤲 Take ' + uw(1) + ' and read it right in the link, a few minutes. Every chapter is a great merit.' : '') +
      (m.ch ? '\n💛 And you can also do a one-minute good deed, right now.' : '') + '\n\n👈 ' + (free ? 'Choose a chapter' : 'To the completion') + ': ' + link();
  }
  function initView() {
    $('ts-new').hidden = true; $('ts-hero').hidden = true; $('ts-view').hidden = false;
    var w = ls('kodesh-tehillim-name'); if (w) $('ts-w').value = w;
    $('ts-w').addEventListener('change', function () { ls('kodesh-tehillim-name', this.value.trim()); });
    load(true);
    setInterval(function () { if (!document.hidden) load(false); }, 25000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(false); });
    document.querySelectorAll('[data-copy-link]').forEach(function (b) {
      b.addEventListener('click', function () { copy(link(), b); used({ how: 'copy_link' }); });
    });
    document.querySelectorAll('[data-wa]').forEach(function (a) { a.addEventListener('click', function () { used({ how: 'wa', where: a.id || 'after' }); }); });
    document.querySelectorAll('[data-share-img]').forEach(function (b) { b.addEventListener('click', shareImage); });
    $('ts-now').addEventListener('click', onNow);
    $('ts-copy-admin').addEventListener('click', function () { copy(location.origin + '/kodesh/tehillim/?s=' + SID + '#a=' + ADM, this); });
    $('ts-add-round').addEventListener('click', function () {
      if (!confirm('Add another full completion (another round)?')) return;
      api('/s/' + SID + '/admin', { a: ADM, t: TOK, op: 'round' }).then(function (d) { set(d.s); }).catch(function (x) { alert(x.message); });
    });
    $('ts-del').addEventListener('click', function () {
      if (!confirm('Delete the completion for good? All taken chapters and good deeds will be erased and the link will stop working. This cannot be undone.')) return;
      api('/s/' + SID + '/admin', { a: ADM, op: 'delete' }).then(function () {
        var l = (ls('kodesh-tehillim-list') || []).filter(function (x) { return x.id !== SID; }); ls('kodesh-tehillim-list', l);
        location.href = '/kodesh/tehillim/';
      }).catch(function (x) { alert(x.message); });
    });
    $('ts-grid').addEventListener('click', onGrid);
    $('ts-my').addEventListener('click', onMy);
    $('ts-chesed').addEventListener('click', onChesed);
    $('ts-pl-go').addEventListener('click', pledge);
  }
  function copy(text, b) {
    var old = b.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { b.textContent = 'Copied ✓'; }, function () { prompt('Copy:', text); }).then(function () { setTimeout(function () { b.textContent = old; }, 1800); });
  }
  function load(first) {
    return api('/s/' + SID + '?t=' + TOK).then(function (d) { set(d); }).catch(function (x) {
      if (first) $('ts-head').innerHTML = '<p class="ts-err">' + esc(x.message) + '</p><p class="ts-hint"><a class="gold" href="/kodesh/tehillim/">Open a new completion</a></p>';
    });
  }
  function set(d) {
    var firstTime = !S;
    S = d;
    if (firstTime) {
      var t = titleOf(S.m);
      document.title = 'Tehillim completion ' + t.full + ' | Kli Kodesh';
      $('ts-head').innerHTML = '<div class="k">B’sd · Tehillim completion' + (S.r > 1 ? ' · ' + S.r + ' completions' : '') + '</div>' +
        (t.h ? '<p class="for">' + esc(t.h) + '</p>' : '') + '<h1>' + esc(t.who) + '</h1>' +
        (S.m.g ? '<p class="g">' + esc(S.m.g) + '</p>' : '') + (S.m.x ? '<p class="x">' + esc(S.m.x) + '</p>' : '') +
        (S.m.cr ? '<p class="cr">Opened by: ' + esc(S.m.cr) + '</p>' : '');
      $('ts-made').hidden = !(q.get('made') && ADM);
      $('ts-admin').hidden = !ADM;
      $('ts-az').hidden = S.m.p !== 'niftar';
      var sq = new URLSearchParams({ k: S.m.p, n: S.m.n, bb: S.m.bb });
      if (S.m.par) sq.set('par', S.m.par);
      $('ts-shem').href = '/kodesh/tehillim/shem/?' + sq.toString();
      $('ts-chesed-box').hidden = !S.m.ch;
      $('ts-now').hidden = !S.m.ch;
      $('ts-now-for').textContent = t.full;
      var doneNow = ls('kodesh-tehillim-now-' + SID) || {};
      Object.keys(doneNow).forEach(function (k) { var b = $('ts-now').querySelector('[data-now="' + k + '"]'); if (b) b.classList.add('on'); });
      $('ts-ch-for').textContent = t.full;
      var B = S.m.mo === 'perek' ? [[1, 'Take one chapter'], [3, '3 chapters'], [5, '5 chapters'], [10, '10 chapters']] : S.m.mo === 'yom' ? [[1, 'Take one day'], [2, 'Two days'], [3, '3 days']] : [[1, 'Take one book']];
      $('ts-take-btns').innerHTML = B.map(function (b, i) { return '<button class="btn ' + (i ? 'btn-line' : 'btn-gold') + ' btn-sm" type="button" data-n="' + b[0] + '">' + b[1] + '</button>'; }).join('');
      $('ts-take-btns').addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) take({ n: parseInt(b.getAttribute('data-n'), 10) }); });
    }
    var wa = 'https://wa.me/?text=' + encodeURIComponent(waText());
    document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = wa; });
    renderProg(); renderGrid(); renderMine(); renderChesed();
    if (window.TehillimTeuda) window.TehillimTeuda.render(S, titleOf(S.m), link());
  }
  function renderProg() {
    var pd = S.done / S.total * 100, pt = (S.taken - S.done) / S.total * 100, free = S.total - S.taken;
    var u = S.m.mo === 'perek' ? 'chapters' : S.m.mo === 'yom' ? 'days' : 'books';
    var h = '<div class="ts-bar" role="img" aria-label="' + S.done + ' read out of ' + S.total + '"><i class="d" style="width:' + pd + '%"></i><i class="t" style="width:' + pt + '%"></i></div>' +
      '<div class="ts-nums"><span><b>' + S.taken + '</b> of ' + S.total + ' ' + u + ' taken</span><span><b>' + S.done + '</b> read</span><span>' + (free ? '<b>' + free + '</b> still free' : 'Everything is taken') + '</span></div>';
    var rounds = Math.floor(S.done / S.N);
    if (S.done === S.total) h += '<div class="ts-done">The Book of Tehillim is complete' + (S.r > 1 ? ' ' + S.r + ' times' : '') + '!<small>Thank you to everyone who took part. ' + esc(titleOf(S.m).full) + '.</small></div>';
    else if (S.r > 1 && rounds) h += '<div class="ts-done" style="font-size:1.1rem">Already ' + (rounds === 1 ? 'one full completion' : rounds + ' full completions') + '</div>';
    else if (!free) h += '<p class="ts-hint" style="text-align:center">All the' + u + ' have been taken. Waiting for everyone to mark "I read it".</p>';
    $('ts-prog').innerHTML = h;
    $('ts-take-box').hidden = !free;
  }
  function renderGrid() {
    var mine = {}; S.mine.forEach(function (k) { mine[k] = 1; });
    var h = '';
    for (var r = 0; r < S.r; r++) {
      if (S.r > 1) h += '<div class="ts-round">Completion ' + N(r + 1) + '</div>';
      h += '<div class="ts-g' + (S.m.mo === 'perek' ? '' : ' wide') + '">';
      for (var i = 0; i < S.N; i++) {
        var k = r * S.N + i, st = S.s.charAt(k), u = unit(S.m.mo, k), who = S.w[k];
        var cls = st === '2' ? 'd' : st === '1' ? 't' : 'f';
        var lab = u.name + (u.sub ? ' (' + u.sub + ')' : '') + (st === '0' ? ' – free, tap to take' : st === '1' ? ' – taken' + (who ? ' by ' + who : '') : ' – read' + (who ? ' by ' + who : ''));
        h += '<button type="button" class="ts-u ' + cls + (mine[k] ? ' mine' : '') + '" data-k="' + k + '" title="' + esc(lab) + '" aria-label="' + esc(lab) + '">' + esc(u.short) + (u.sub && S.m.mo !== 'perek' ? '<small>' + esc(u.sub) + '</small>' : '') + '</button>';
      }
      h += '</div>';
    }
    $('ts-grid').innerHTML = h;
  }
  function renderMine() {
    var my = S.mine.slice().sort(function (a, b) { return a - b; });
    $('ts-my-box').hidden = !my.length && !reader;
    $('ts-my').innerHTML = my.map(function (k) {
      var u = unit(S.m.mo, k), ok = S.s.charAt(k) === '2';
      return '<li class="' + (ok ? 'ok' : '') + '"><b>' + esc(u.name) + (ok ? ' ✓' : '') + '<small>' + esc([u.sub, S.r > 1 ? 'Completion ' + N(u.round + 1) : ''].filter(Boolean).join(' · ')) + '</small></b>' +
        '<button class="btn btn-gold" type="button" data-read="' + k + '">Read here</button>' +
        (ok ? '' : '<button class="btn btn-line" type="button" data-done="' + k + '">I read it ✓</button><button class="btn btn-line" type="button" data-free="' + k + '">Return</button>') + '</li>';
    }).join('');
  }
  function take(body) {
    err('ts-take-err', '');
    body.t = TOK; body.w = $('ts-w').value.trim(); ls('kodesh-tehillim-name', body.w);
    return api('/s/' + SID + '/take', body).then(function (d) {
      set(d.s);
      if (!d.got.length) { err('ts-take-err', 'Someone else took it a moment before you. Choose another.'); return; }
      used({ how: 'take', n: d.got.length, mode: S.m.mo });
      $('ts-after').hidden = false;
      openReader(d.got[0], 0);
    }).catch(function (x) { err('ts-take-err', x.message); });
  }
  function onGrid(e) {
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = parseInt(b.getAttribute('data-k'), 10), st = S.s.charAt(k);
    if (st === '0') { take({ u: [k] }); return; }
    if (S.mine.indexOf(k) >= 0) { openReader(k, 0); return; }
    if (ADM && st === '1' && confirm('Return "' + unit(S.m.mo, k).name + '" to the free ones? (whoever took it has not yet marked it as read)')) {
      api('/s/' + SID + '/free', { t: TOK, a: ADM, u: [k] }).then(function (d) { set(d.s); }).catch(function (x) { alert(x.message); });
    }
  }
  function onMy(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-read')) { openReader(parseInt(b.getAttribute('data-read'), 10), 0); return; }
    var k = parseInt(b.getAttribute('data-done') || b.getAttribute('data-free'), 10), op = b.hasAttribute('data-done') ? 'done' : 'free';
    if (op === 'free' && !confirm('Return "' + unit(S.m.mo, k).name + '" so someone else can take it?')) return;
    mark(k, op);
  }
  function mark(k, op) {
    return api('/s/' + SID + '/' + op, { t: TOK, u: [k] }).then(function (d) {
      set(d.s); used({ how: op });
      if (op === 'free' && reader && reader.k === k) closeReader();
      if (op === 'done' && reader && reader.k === k) renderReader();
      // התקדמות אישית: כל יום שקראתם בו תהילים נספר, בכל הסיומים יחד (assets/hitkadmut.js)
      if (op === 'done' && window.HK) HK.done('tehillim', { el: $('ts-hk'), title: 'May you merit many mitzvot ✓', line: 'More chapters were read in the merit of ' + titleOf(S.m).full + '.', help: 'This tool is free with no ads', share: 'I read Tehillim today in the completion ' + titleOf(S.m).full + '. Join and take a chapter?\n' + link() });
    }).catch(function (x) { alert(x.message); });
  }

  // ---------- מעשה טוב של דקה, עכשיו ----------
  var NOW = {
    mila: ['milatova', 'I just sent someone a kind word'],
    tzedaka: ['tzedaka', 'I just gave charity'],
    lashon: ['lashon', 'One hour from now without lashon hara'],
    zikui: ['other', 'I brought another friend into the completion']
  };
  var KIND = ['I just wanted to say: thank you for being there 💛 Have a good day!', 'I thought of you just now, and wanted to say it is good that you are here 💛', 'No special reason: I am so glad you are in my life 💛'];
  function onNow(e) {
    var b = e.target.closest('[data-now]'); if (!b) return;
    var k = b.getAttribute('data-now'), done = ls('kodesh-tehillim-now-' + SID) || {};
    if (k === 'mila') window.open('https://wa.me/?text=' + encodeURIComponent(KIND[Math.floor(Math.random() * KIND.length)]), '_blank', 'noopener');
    if (k === 'zikui') window.open('https://wa.me/?text=' + encodeURIComponent(waText()), '_blank', 'noopener');
    if (done[k]) { $('ts-now-ok').textContent = 'Already recorded, thank you!' + (k === 'mila' || k === 'zikui' ? ' You can send more, it only adds merit.' : ''); $('ts-now-ok').hidden = false; return; }
    api('/s/' + SID + '/chesed', { i: NOW[k][0], w: $('ts-w').value.trim(), x: NOW[k][1], t: TOK }).then(function (d) {
      done[k] = Date.now(); ls('kodesh-tehillim-now-' + SID, done);
      b.classList.add('on');
      $('ts-now-ok').textContent = 'Well done! It is recorded ' + titleOf(S.m).full + '.';
      $('ts-now-ok').hidden = false;
      used({ how: 'now', item: k });
      set(d.s);
    }).catch(function (x) { $('ts-now-ok').textContent = x.message; $('ts-now-ok').hidden = false; });
  }

  // ---------- תמונה לשיתוף: שם, מטרה והתקדמות, עם הקישור בהודעה ----------
  function shareImage() {
    var cv = $('ts-cv'), c = cv.getContext('2d'), W = 1080, H = 1080, t = titleOf(S.m);
    var SERIF = '"Frank Ruhl Libre", serif', SANS = '"Assistant", Arial, sans-serif';
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 60px "Frank Ruhl Libre"'), document.fonts.load('600 40px "Assistant"')]).catch(function () {}) : Promise.resolve();
    fonts.then(function () {
      var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0e1628'); g.addColorStop(1, '#1b2a4a');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#d4b062'; c.lineWidth = 4; c.strokeRect(30, 30, W - 60, H - 60); c.lineWidth = 1; c.strokeRect(44, 44, W - 88, H - 88);
      c.direction = 'rtl'; c.textAlign = 'right'; c.fillStyle = '#d4b062'; c.font = '600 30px ' + SANS; c.fillText('B’sd', W - 80, 100);
      c.textAlign = 'center';
      function fit(txt, font, size, max) { var s = size; do { c.font = font.replace('#', s); s -= 2; } while (c.measureText(txt).width > max && s > 20); }
      var y = 230;
      c.fillStyle = '#e6c57e'; c.font = '700 84px ' + SERIF; c.fillText('Tehillim completion', W / 2, y);
      if (t.h) { y += 95; c.fillStyle = '#d3d9e6'; fit(t.h, '400 #px ' + SANS, 46, W - 200); c.fillText(t.h, W / 2, y); }
      y += 105; c.fillStyle = '#fbfaf4'; fit(t.who, '700 #px ' + SERIF, 92, W - 180); c.fillText(t.who, W / 2, y);
      if (S.m.g) { y += 75; c.fillStyle = '#d4b062'; fit(S.m.g, '600 #px ' + SANS, 40, W - 200); c.fillText(S.m.g, W / 2, y); }
      y += 95; var x0 = 190, x1 = W - 190, bw = x1 - x0;
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x0, y, bw, 26);
      c.fillStyle = '#8a7444'; c.fillRect(x1 - bw * S.taken / S.total, y, bw * S.taken / S.total, 26);
      c.fillStyle = '#d4b062'; c.fillRect(x1 - bw * S.done / S.total, y, bw * S.done / S.total, 26);
      y += 75; c.fillStyle = '#d3d9e6'; c.font = '600 40px ' + SANS;
      c.fillText(S.done === S.total ? 'The completion is done, thank you all!' : 'Taken: ' + S.taken + ' of ' + S.total + ' ' + uw(), W / 2, y);
      y += 100; c.fillStyle = '#e6c57e'; c.font = '700 54px ' + SERIF;
      c.fillText(S.taken < S.total ? 'Take ' + uw(1) + ' – a great merit' : 'Thank you to all who took part', W / 2, y);
      c.fillStyle = '#9aa6bf'; c.font = '400 30px ' + SANS; c.fillText('The link is in the message · Made free on Kli Kodesh', W / 2, H - 90);
      cv.toBlob(function (blob) {
        var file = new File([blob], 'siyum-tehillim.png', { type: 'image/png' }), text = waText();
        used({ how: 'share_img' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text }).catch(function () {}); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'siyum-tehillim.png'; document.body.appendChild(a); a.click(); a.remove();
        if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
        alert('The image is saved and the message with the link is copied. Open WhatsApp, attach the image and paste the message.');
      }, 'image/png');
    });
  }

  // ---------- קריאה בדף ----------
  function openReader(k, i) { reader = { k: k, i: i }; $('ts-my-box').hidden = false; renderReader(); $('ts-reader').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function closeReader() { reader = null; $('ts-reader').hidden = true; renderMine(); }
  function renderReader() {
    var el = $('ts-reader'), u = unit(S.m.mo, reader.k), ref = u.refs[reader.i], last = reader.i >= u.refs.length - 1;
    var ch = parseInt(ref.split('.')[1], 10), part = ref.split('.')[2];
    el.hidden = false;
    el.innerHTML = '<h3>' + esc(u.name) + (u.refs.length > 1 ? ' · Chapter ' + N(ch) : '') + '</h3><p class="ts-hint" style="text-align:center">Loading…</p>';
    var want = reader.k + ':' + reader.i;
    window.TehillimText.load(ref).then(function (vs) {
      if (!reader || reader.k + ':' + reader.i !== want) return;
      var ok = S.s.charAt(reader.k) === '2';
      var h = '<h3>' + (u.refs.length > 1 ? esc(u.name) + ' · ' : '') + 'Psalms chapter ' + N(ch) + (part ? ' (' + (part === '1-96' ? '1–96' : '97–176') + ')' : '') + '</h3>';
      h += vs ? vs.map(function (v) { return '<p><sup>' + N(v.v) + '</sup>' + esc(v.t) + '</p>'; }).join('') : '<p class="ts-hint">The text could not be loaded. Check your internet and tap "Read here" again.</p>';
      h += '<div class="nav">';
      if (reader.i > 0) h += '<button class="btn btn-line btn-sm" type="button" data-rd="-1">Previous chapter</button>';
      if (!last) h += '<button class="btn btn-gold btn-sm" type="button" data-rd="1">Next chapter (' + N(parseInt(u.refs[reader.i + 1].split('.')[1], 10)) + ')</button>';
      if (last && !ok) h += '<button class="btn btn-gold btn-sm" type="button" data-rd="done">Done, I read it ✓</button>';
      if (last && ok) h += '<span class="ts-pl-sum">Marked as read ✓ Thank you!</span>';
      h += '<button class="btn btn-line btn-sm" type="button" data-rd="x">Close</button></div>';
      h += '<p class="src">' + (u.refs.length > 1 ? 'Chapter ' + (reader.i + 1) + ' of ' + u.refs.length + ' · ' : '') + 'The text is from Sefaria</p>';
      el.innerHTML = h;
    });
  }
  $('ts-reader').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rd]'); if (!b || !reader) return;
    var a = b.getAttribute('data-rd');
    if (a === 'x') return closeReader();
    if (a === 'done') return mark(reader.k, 'done');
    reader.i += parseInt(a, 10); renderReader(); $('ts-reader').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---------- מעשי חסד ----------
  var CH = [
    ['tzedaka', 'Charity', 'Give charity, even a small amount'],
    ['bikur', 'Visiting the sick', 'Visit someone ill, or call to ask how they are'],
    ['ner', 'Lighting a candle', ''],
    ['lashon', 'Guarding speech', 'One hour a day without lashon hara or gossip'],
    ['brachot', 'Blessings with intention', 'One blessing a day, slowly, from the siddur'],
    ['mishna', 'Mishnah study', ''],
    ['tefila', 'Prayer with intention', 'One prayer a day with a minyan, or "Amen" with intention'],
    ['horim', 'Honouring parents', 'A chat, help or a visit to your parents'],
    ['ezra', 'Helping others', 'Help a neighbour, friend or family member'],
    ['orchim', 'Hosting guests', 'Invite someone to a Shabbat meal'],
    ['milatova', 'A kind word', 'Compliment one person every day'],
    ['other', 'Personal resolution', 'Write your own commitment']
  ];
  var CHN = {}; CH.forEach(function (c) { CHN[c[0]] = c[1]; });
  var sel = null;
  function chText(c) {
    if (c[0] === 'ner') return S.m.p === 'niftar' ? 'A memorial candle for the elevation of ' + (S.m.bb === 'בת' ? 'her soul' : 'his soul') : 'Light Shabbat candles on time';
    if (c[0] === 'mishna') return S.m.p === 'niftar' ? 'A chapter of Mishnah with the letters of neshamah' : 'One chapter of Mishnah, or one halachah a day';
    return c[2];
  }
  function renderChesed() {
    if (!S.m.ch) return;
    $('ts-chesed').innerHTML = CH.map(function (c) {
      var n = (S.c && S.c[c[0]]) || 0;
      return '<button type="button" data-ch="' + c[0] + '" aria-pressed="' + (sel === c[0]) + '"><span class="c' + (n ? '' : ' z') + '">' + n + '</span><b>' + c[1] + '</b><small>' + esc(chText(c)) + '</small></button>';
    }).join('');
    var h = S.cn ? '<li class="ts-pl-sum" style="border:0;padding:0">' + S.cn + ' good deeds already taken</li>' : '';
    h += S.cl.slice(0, 15).map(function (x) {
      return '<li>' + (x[1] ? '<b>' + esc(x[1]) + '</b> – ' : '') + esc(CHN[x[0]] || '') + (x[2] ? ': ' + esc(x[2]) : '') + ' <small>' + ago(x[3]) + '</small></li>';
    }).join('');
    $('ts-pl-list').innerHTML = h;
  }
  function ago(t) {
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 2) return 'now'; if (m < 60) return '' + m + ' minutes ago';
    var h = Math.round(m / 60); if (h < 24) return h === 1 ? 'an hour ago' : '' + h + ' hours ago';
    var d = Math.round(h / 24); return d === 1 ? 'yesterday' : '' + d + ' days ago';
  }
  function onChesed(e) {
    var b = e.target.closest('[data-ch]'); if (!b) return;
    sel = b.getAttribute('data-ch');
    var c = CH.filter(function (x) { return x[0] === sel; })[0];
    $('ts-pledge').hidden = false;
    $('ts-pl-sel').textContent = 'You chose: ' + c[1];
    $('ts-pl-x-l').innerHTML = sel === 'other' ? 'What are you taking on' : 'In your own words <span class="opt">(optional)</span>';
    err('ts-pl-err', '');
    renderChesed();
    $('ts-pledge').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { $('ts-pl-x').focus({ preventScroll: true }); }, 400);
  }
  function pledge() {
    if (!sel) return;
    var x = $('ts-pl-x').value.trim();
    if (sel === 'other' && !x) { err('ts-pl-err', 'Write what you are taking on.'); return; }
    var b = $('ts-pl-go'); b.disabled = true;
    api('/s/' + SID + '/chesed', { i: sel, w: $('ts-w').value.trim(), x: x, t: TOK }).then(function (d) {
      used({ how: 'chesed', item: sel });
      sel = null; $('ts-pl-x').value = ''; $('ts-pledge').hidden = true;
      set(d.s);
      $('ts-pl-ok').textContent = 'Thank you! It is recorded ' + titleOf(S.m).full + '.';
      $('ts-pl-ok').hidden = false;
    }).catch(function (x2) { err('ts-pl-err', x2.message); }).then(function () { b.disabled = false; });
  }
})();
