// כמה לתת בחתונה (/kelim/eruim/matana-chatuna/) – טווח מקובל, לא כלל. בסיס לאדם לפי קרבה (סקירת מחשבונים וכתבות בישראל, 2026),
// כפול סוג האולם ויום האירוע, כפול מספר המגיעים (ילד = חצי). "לא מגיעים" = כחצי ממנה אחת. אפשרות לעגל לכפולה של 18 ("חי").
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('mt-form')) return;
  var BASE = { work: [250, 300], friend: [300, 400], close: [400, 600], cousin: [400, 600], family: [600, 1200] };
  var VENUE = { lux: 1.15, reg: 1, modest: 0.8 }, DAY = { eve: 1, fri: 0.9 };
  var done = {};
  function used(x) { if (done[x]) return; done[x] = 1; try { if (window.toolUsed) window.toolUsed('eruim_matana', { action: x }); else if (window.gtag) gtag('event', 'tool_action', { tool: 'eruim_matana', action: x }); } catch (e) {} }
  function val(n) { var e = document.querySelector('[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function num(id) { var v = parseInt($(id).value, 10); return v > 0 ? v : 0; }
  function round(x, chai) { return chai ? Math.max(18, Math.round(x / 18) * 18) : Math.max(50, Math.round(x / 50) * 50); }
  function nis(x) { return x.toLocaleString('en-US') + ' ₪'; }
  function calc() {
    var rel = val('mt-rel') || 'friend', b = BASE[rel], f = VENUE[val('mt-venue') || 'reg'] * DAY[val('mt-day') || 'eve'];
    var ad = num('mt-ad'), kids = num('mt-kids'), coming = val('mt-come') !== 'no', chai = $('mt-chai').checked;
    var people = coming ? ad + kids * 0.5 : 0.5;
    if (coming && !ad) { $('mt-big').textContent = 'How many adults are coming?'; $('mt-det').textContent = ''; return; }
    var lo = round(b[0] * f * people, chai), hi = round(b[1] * f * people, chai), mid = round((b[0] + b[1]) / 2 * f * people, chai);
    $('mt-big').textContent = lo === hi ? nis(lo) : nis(lo) + ' – ' + nis(hi);
    var who = coming ? (ad + ' adults' + (kids ? ' and' + kids + ' children' : '')) : 'someone not attending';
    $('mt-det').innerHTML = 'The typical amount for ' + who + '. Midpoint: <b>' + nis(mid) + '</b>.' +
      '<br><span class="kd-safe">Base per person: ' + nis(b[0]) + '–' + nis(b[1]) + ' · hall ×' + VENUE[val('mt-venue') || 'reg'] + ' · day ×' + DAY[val('mt-day') || 'eve'] + (chai ? ' · rounded to a multiple of 18 (chai)' : '') + '</span>';
    var names = ($('mt-names').value || '').trim();
    $('mt-bless').textContent = (names ? 'To ' + names + ', ' : '') + 'Mazel tov! May you build a faithful home in Israel, with love and joy. With love, ' + (($('mt-from').value || '').trim() || '___');
    used('calc');
  }
  $('mt-form').addEventListener('input', calc);
  $('mt-form').addEventListener('change', calc);
  $('mt-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('mt-copy').addEventListener('click', function () {
    var t = $('mt-bless').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { $('mt-msg').textContent = '✅ Blessing copied'; used('copy'); }, function () { $('mt-msg').textContent = 'Select the blessing and copy it manually'; });
  });
  calc();
})();
