// גל 34: מזלות (מזל לפי תאריך + מסר יומי לשעשוע) ומחשבון מחזור. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g34]');
  if (!box) return;
  var kind = box.getAttribute('data-g34');
  var $ = function (s) { return box.querySelector(s); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function iso(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function g(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbat'];
  var today = (function () { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); })();

  /* ---------- מזלות ---------- */
  var S = [
    ['tale', 'Aries', 321], ['shor', 'Taurus', 420], ['teomim', 'Gemini', 521], ['sartan', 'Cancer', 621],
    ['aryeh', 'Leo', 723], ['betula', 'Virgo', 823], ['moznayim', 'Libra', 923], ['akrav', 'Scorpio', 1023],
    ['keshet', 'Sagittarius', 1122], ['gdi', 'Capricorn', 1222], ['dli', 'Aquarius', 120], ['dagim', 'Pisces', 219]];
  function western(d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate(), best = 9;
    var order = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    order.forEach(function (i) { if (v >= S[i][2]) best = i; });
    return best;
  }
  var HM = { nisan: [0, 'Nisan'], iyar: [1, 'Iyar'], sivan: [2, 'Sivan'], tamuz: [3, 'Tammuz'], av: [4, 'Av'], elul: [5, 'Elul'], tishri: [6, 'Tishrei'], tishrei: [6, 'Tishrei'], heshvan: [7, 'Cheshvan'], cheshvan: [7, 'Cheshvan'], kislev: [8, 'Kislev'], tevet: [9, 'Tevet'], shevat: [10, 'Shevat'], adar: [11, 'Adar'], 'adar i': [11, 'Adar I'], 'adar ii': [11, 'Adar II'] };
  function hebrew(d) {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      var m = HM[(o.month || '').toLowerCase()];
      return m ? { i: m[0], month: m[1], day: +o.day } : null;
    } catch (e) { return null; }
  }
  var MSG = {
    'For today': ['Pick a small thing you\'ve been putting off for a long time, and finish it gladly.', 'Start with one step; you don\'t need a perfect plan.', 'Today, listen a little more than you talk.', 'Pause for a moment and give thanks for one good thing.', 'Tidy one small corner, and your mind will feel tidier too.', 'Choose what matters and relax about the rest.', 'Help someone with a small thing; it brightens your day too.', 'When something seems complicated, break it into small steps.', 'Step outside, breathe deeply and take in Creation.', 'Speak to yourself kindly, as you would to a dear friend.', 'One honest question can clear up a lot of confusion.', 'Give your body some rest tonight; guarding your health is a mitzvah too.'],
    'In relationships': ['Ask someone close how they\'re doing, and wait for the answer.', 'A simple, heartfelt gesture is worth a great deal.', 'Set aside phone-free time for the people you love.', 'Say thank you for something that seems obvious.', 'If something bothers you, say it gently and respectfully.', 'Start the morning with a smile; it gets passed on.', 'Call a friend you haven\'t spoken to in a while.', 'Judge favorably before jumping to conclusions.', 'Sit down to a meal together, even a short one.', 'Praise someone in front of others.', 'Make peace early; a small concession protects the bond.'],
    'At work and in earning a living': ['Start with the hardest task, and your heart will be lighter afterward.', 'Before a big purchase, sleep on it.', 'Send a short update to whoever is waiting for you.', 'Check one more time before you hit send.', 'Ask for help from someone who knows; it isn\'t weakness.', 'Write down three things for today, and that\'s enough.', 'Make your effort honestly, and leave the outcome in God\'s hands.', 'Learn one new thing today.', 'Set aside a little something for tzedakah.', 'Align expectations before starting something together.', 'Half an hour of focus gets a lot done.']
  };
  var CHIZUK = ['״איזהו עשיר? השמח בחלקו״ (Avot 4:1)', '״והוי דן את כל האדם לכף זכות״ (Avot 1:6)', '״והוי מקבל את כל האדם בסבר פנים יפות״ (Avot 1:15)', '״אמור מעט ועשה הרבה״ (Avot 1:15)', '״לא עליך המלאכה לגמור, ולא אתה בן חורין ליבטל ממנה״ (Avot 2:16)', '״ואם לא עכשיו, אימתי?״ (Avot 1:14)', '״איזהו חכם? הלומד מכל אדם״ (Avot 4:1)', '״מצוה גוררת מצוה״ (Avot 4:2)', '״ואהבת לרעך כמוך״ (Leviticus 19:18)', '״עבדו את ה׳ בשמחה״ (Psalms 100:2)', '״טוב ה׳ לכל ורחמיו על כל מעשיו״ (Psalms 145:9)', '״קוה אל ה׳, חזק ויאמץ לבך״ (Psalms 27:14)'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function daily(i, out, offset) {
    var day = add(today, offset || 0), k = iso(day) + '|' + S[i][0];
    out.textContent = '';
    out.appendChild(el('h2', null, 'Daily encouragement for ' + S[i][1] + ' · ' + WD[day.getDay()] + ' ' + g(day)));
    Object.keys(MSG).forEach(function (cat) {
      var p = el('p'); p.appendChild(el('b', null, cat + ': ')); p.appendChild(document.createTextNode(MSG[cat][hash(k + cat) % MSG[cat].length])); out.appendChild(p);
    });
    var q = el('p'); q.appendChild(el('b', null, 'A word of encouragement: ')); q.appendChild(document.createTextNode(CHIZUK[hash(k + 'chizuk') % CHIZUK.length])); out.appendChild(q);
    out.appendChild(el('p', 'g34-fun', 'Not a forecast but encouragement. The good choice is in your hands, and "ein mazal le-Yisrael" (Israel is not bound by the stars).'));
  }
  if (kind === 'sign') {
    var si = +box.getAttribute('data-sign'), off = 0, dout = $('[data-daily]');
    daily(si, dout, 0);
    $('[data-next]').addEventListener('click', function () { used('tomorrow'); off = off ? 0 : 1; daily(si, dout, off); this.textContent = off ? 'Back to today\'s encouragement' : 'Tomorrow\'s encouragement'; });
  }
  if (kind === 'hub') {
    var res = $('[data-res]'), dbox = $('[data-daily]'), sel = $('[data-pick]');
    var show = function (click) {
      var d = parse($('[data-date]').value);
      res.textContent = '';
      if (!d || d.getFullYear() < 1900 || d > add(today, 1)) { res.appendChild(el('p', null, 'Choose a birth date between 1900 and today.')); return; }
      var w = western(d), h = hebrew($('[data-night]').checked ? add(d, 1) : d);
      res.appendChild(el('div', 'g34-big', 'Your sign by the Western date: ' + S[w][1]));
      var a = el('a', 'gold', 'All the traits of ' + S[w][1]); a.href = '/kelim/chashiva/mazalot/' + S[w][0] + '/'; res.appendChild(a);
      if (h) {
        res.appendChild(el('div', 'g34-big', 'Your sign by the Hebrew date: ' + S[h.i][1]));
        res.appendChild(el('p', null, 'You were born in the month of ' + h.month + '. ' + (h.i === w ? 'Both methods agree.' : 'Here the two methods differ, which happens often.')));
        if (h.i !== w) { var b = el('a', 'gold', 'All the traits of ' + S[h.i][1]); b.href = '/kelim/chashiva/mazalot/' + S[h.i][0] + '/'; res.appendChild(b); }
      }
      var v = (d.getMonth() + 1) * 100 + d.getDate();
      if (S.some(function (s) { return Math.abs(v - s[2]) <= 1; })) res.appendChild(el('p', 'g34-fun', 'You were born right on the cusp between two signs. The time and year can shift the boundary by a day.'));
      sel.value = String(w); daily(w, dbox, 0);
      if (click) { used('sign'); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    };
    $('[data-go]').addEventListener('click', function () { show(true); });
    sel.addEventListener('change', function () { used('pick'); daily(+sel.value, dbox, 0); });
    show(false);
  }

  /* ---------- מחשבון מחזור ---------- */
  if (kind === 'machzor') {
    var KEY = 'mz1', out = $('[data-res]');
    var calc = function (st) {
      var L = parse(st.d), c = +st.c, len = +st.len;
      if (!L || L > today) return { err: 'Choose the first day of your last period (not a future date).' };
      if (!(c >= 21 && c <= 45)) return { err: 'Cycle length must be between 21 and 45 days.' };
      if (!(len >= 2 && len <= 10)) return { err: 'Bleeding length must be between 2 and 10 days.' };
      var rows = [], n = Math.max(1, Math.ceil((today - L) / 864e5 / c));
      for (var k = n; k < n + 6; k++) { var s = add(L, k * c); rows.push({ s: s, e: add(s, len - 1), ov: add(s, c - 14) }); }
      var expected = add(L, c), late = Math.round((today - expected) / 864e5);
      return { L: L, c: c, len: len, rows: rows, late: late };
    };
    var render = function (st, example) {
      var r = calc(st); out.textContent = '';
      if (r.err) { out.appendChild(el('p', null, r.err)); return; }
      if (example) out.appendChild(el('p', 'g34-fun', 'Example: a period two weeks ago and a 28-day cycle. Enter your own date.'));
      var next = r.rows[0].s, left = Math.round((next - today) / 864e5);
      out.appendChild(el('div', 'g34-big', 'Your next period: ' + g(next) + ' (' + WD[next.getDay()] + ')'));
      out.appendChild(el('p', null, left === 0 ? 'That\'s today.' : left === 1 ? 'Tomorrow.' : 'In ' + left + ' days.'));
      if (r.late > 0 && r.late < r.c) out.appendChild(el('p', null, 'Note: based on the date you entered, a period was expected on ' + g(add(r.L, r.c)) + ', ' + r.late + (r.late === 1 ? ' day' : ' days') + ' ago. If it came, update the date. If it didn\'t and you could be pregnant, take a test. The dates below are correct only if it arrived on time.'));
      var cur = add(next, -r.c), ov = add(cur, r.c - 14);
      out.appendChild(el('p', null, 'Estimated ovulation in the current cycle: ' + g(ov) + '. Fertile days from about ' + g(add(ov, -5)) + ' to ' + g(add(ov, 1)) + '.'));
      var t = el('table'), h = el('tr');
      ['Starts', 'Ends', 'Estimated ovulation'].forEach(function (x) { h.appendChild(el('th', null, x)); }); t.appendChild(h);
      r.rows.forEach(function (row) { var tr = el('tr'); [row.s, row.e, row.ov].forEach(function (d) { tr.appendChild(el('td', null, g(d))); }); t.appendChild(tr); });
      out.appendChild(t);
      out.appendChild(el('p', 'g34-fun', 'An estimate only, not birth control and not a substitute for a doctor.'));
    };
    var fld = function (n) { return $('[data-' + n + ']'); };
    $('[data-go]').addEventListener('click', function () {
      var st = { d: fld('date').value, c: fld('cycle').value, len: fld('len').value };
      if (!calc(st).err) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      render(st); used('calc'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    var sv; try { sv = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (sv && sv.d) { fld('date').value = sv.d; fld('cycle').value = sv.c; fld('len').value = sv.len; render(sv); }
    else render({ d: iso(add(today, -14)), c: 28, len: 5 }, true);
  }
})();
