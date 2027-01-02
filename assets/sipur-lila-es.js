// SPDX-License-Identifier: GPL-3.0-or-later
/* סיפורים לפני השינה (/kodesh/sipurim/): בוחר את הסיפור של הלילה לפי hebcal (לוח ארץ ישראל),
   מצב לילה, אות גדולה, הקראה בקול המכשיר, טיימר שינה, שיתוף ורצף לילות. הכול במכשיר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('st');
  if (!box) return;
  var root = document.documentElement, openedAt = Date.now();
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function slug() { return box.getAttribute('data-slug'); }
  function ev(name, extra) {
    var d = { story: slug() };
    for (var k in extra || {}) d[k] = extra[k];
    if (window.gtag) window.gtag('event', name, d);
  }
  function used(how) { if (window.toolUsed) window.toolUsed('sipurim', { how: how }); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }

  // ---------- מצב לילה ואות ----------
  function toggle(btn, cls, key, def) {
    var saved = get(key), on = saved === null ? def : saved === '1';
    function apply() { root.classList.toggle(cls, on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    apply();
    btn.onclick = function () { on = !on; apply(); set(key, on ? '1' : '0'); };
  }
  var hour = new Date().getHours();
  toggle($('st-night'), 'st-night', 'sipurim-night', hour >= 18 || hour < 6);
  toggle($('st-size'), 'st-big', 'sipurim-big', false);

  // ---------- הקראה ----------
  var SY = window.speechSynthesis, voice = null, talking = false, say = $('st-say');
  function stopTalk() { if (SY && talking) SY.cancel(); talking = false; say.textContent = '🔊 Léame en voz alta'; }
  function pickVoice() {
    voice = SY.getVoices().filter(function (v) { return /^(he|iw)(-|_|$)/i.test(v.lang); })[0] || null;
    say.hidden = !voice;
  }
  if (SY) { pickVoice(); if (SY.addEventListener) SY.addEventListener('voiceschanged', pickVoice); }
  say.onclick = function () {
    if (!voice) return;
    if (talking) { stopTalk(); return; }
    var parts = [].map.call(box.querySelectorAll('.st-t, .st-body p, .st-more h3, .st-more p'), function (el) {
      return el.textContent.replace(/ה'(?![א-ת])/g, 'Nombre');
    });
    SY.cancel(); talking = true; say.textContent = '⏹ Detener';
    parts.forEach(function (t, i) {
      var u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = 0.88;
      if (i === parts.length - 1) u.onend = function () { talking = false; say.textContent = '🔊 Léame en voz alta'; done(); };
      SY.speak(u);
    });
    ev('story_play'); used('read_aloud');
  };
  window.addEventListener('pagehide', stopTalk);

  // ---------- טיימר שינה ----------
  var timer = 0;
  $('st-sleep').onchange = function () {
    var min = +this.value, sel = this;
    clearTimeout(timer);
    if (!min) return;
    timer = setTimeout(function () {
      stopTalk(); sel.value = '0';
      var o = document.createElement('button');
      o.type = 'button'; o.className = 'st-dark'; o.textContent = 'Buenas noches 🌙';
      o.onclick = function () { o.remove(); };
      document.body.appendChild(o);
    }, min * 60000);
    used('sleep_timer');
  };

  // ---------- שיתוף ----------
  function setShare() {
    var t = box.querySelector('.st-t').textContent;
    $('st-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Cuento para dormir: "' + t + '"\n' +
      'https://hakelim.com' + box.getAttribute('data-url') + '?utm_source=share_wa&utm_medium=sipur');
  }
  $('st-wa').onclick = function () { ev('story_share'); used('share'); };

  // ---------- סיום ורצף לילות ----------
  var finished = {};
  function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function night() { var n = new Date(); return n.getHours() < 4 ? add(n, -1) : n; }
  function streak() { try { return JSON.parse(get('sipurim-streak')) || {}; } catch (e) { return {}; } }
  function showStreak() {
    var s = streak(), el = $('st-streak');
    var alive = s.d === dayKey(night()) || s.d === dayKey(add(night(), -1));
    el.hidden = !(alive && s.n > 1);
    el.textContent = '🌟 ' + s.n + ' noches seguidas';
  }
  function done() {
    if (finished[slug()]) return;
    finished[slug()] = true;
    ev('story_complete');
    var s = streak(), today = dayKey(night());
    if (s.d !== today) {
      s = { d: today, n: s.d === dayKey(add(night(), -1)) ? (s.n || 0) + 1 : 1 };
      set('sipurim-streak', JSON.stringify(s));
      if (s.n > 1) ev('night_streak', { nights: s.n });
      showStreak();
    }
  }
  var seen = null;
  function watchEnd() {
    if (!window.IntersectionObserver) return;
    if (seen) seen.disconnect();
    seen = new IntersectionObserver(function (es) {
      // קריאה אמיתית: הגיעו לסוף אחרי לפחות 30 שניות על הסיפור
      if (es[0].isIntersecting && Date.now() - openedAt > 30000) done();
    });
    seen.observe(box.querySelector('.st-gn'));
  }
  window.addEventListener('scroll', function () {
    var g = box.querySelector('.st-gn').getBoundingClientRect();
    if (g.top < window.innerHeight && g.bottom > 0 && Date.now() - openedAt > 30000) done();
  }, { passive: true });

  function ready() { openedAt = Date.now(); setShare(); watchEnd(); ev('story_open'); }

  // ---------- הסיפור של הלילה ----------
  function tonightSlug(H, L) {
    var now = new Date(), ref = now.getHours() < 4 ? add(now, -1) : add(now, 0), wd = ref.getDay();
    var hy = new H.HDate(ref).getFullYear();
    var first = add(new H.HDate(24, H.months.KISLEV, hy).greg(), 0), diff = Math.round((ref - first) / 864e5);
    if (diff >= 0 && diff < 8 && L.chanuka[diff]) return L.chanuka[diff];
    // לילה 1 = מוצאי שבת ... 6 = חמישי, 7 = שולחן שבת (שישי ויום השבת)
    var motzash = wd === 6 && now.getHours() >= 17 && now.getDate() === ref.getDate();
    var n = motzash ? 1 : wd === 6 || wd === 5 ? 7 : wd + 2;
    var sat = new H.HDate(motzash ? add(ref, 1) : ref).onOrAfter(6);
    for (var w = 0; w < 4; w++, sat = sat.add(7)) {
      var r = H.getSedra(sat.getFullYear(), true).lookup(sat);
      if (r.chag) continue;
      for (var i = 0; i < r.parsha.length; i++) {
        var list = L.parasha[r.parsha[i].toLowerCase().replace(/['’]/g, '').replace(/\s+/g, '-')];
        if (list) return list[n - 1];
      }
    }
    var keys = Object.keys(L.parasha);
    return L.parasha[keys[keys.length - 1]][n - 1];
  }
  function swap(s) {
    if (!s || s === slug()) { ready(); return; }
    fetch('/kodesh/sipurim/s/' + s + '/').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (h) {
      var next = new DOMParser().parseFromString(h, 'text/html').getElementById('st');
      if (!next) throw new Error('empty');
      stopTalk();
      box.replaceWith(next); box = next;
      ready();
    }).catch(ready);
  }
  showStreak();
  if (document.querySelector('[data-tonight]')) {
    var tries = 0;
    (function wait() {
      if (window.hebcal && window.SIPUR_LUACH) swap(tonightSlug(window.hebcal, window.SIPUR_LUACH));
      else if (++tries > 40) ready();
      else setTimeout(wait, 150);
    })();
  } else ready();
})();
