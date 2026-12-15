// מה ה-IP שלי (/kelim/machshev/ip/) – כתובת ה-IP הציבורית, IPv4/IPv6, מדינה, בדיקת VPN ומה הדפדפן חושף.
// המקור: cdn-cgi/trace של Cloudflare (CORS פתוח) – speed.cloudflare.com (שני הסוגים), 1.1.1.1 (IPv4 בלבד)
// ו-[2606:4700:4700::1111] (IPv6 בלבד). אין שרת שלנו ושום דבר לא נשמר.
// מדידה: window.toolUsed – copy / again, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ip-addr')) return;
  var SRC = {
    any: 'https://speed.cloudflare.com/cdn-cgi/trace',
    v4: 'https://1.1.1.1/cdn-cgi/trace',
    v6: 'https://[2606:4700:4700::1111]/cdn-cgi/trace'
  };
  var COLO = { TLV: 'תל אביב', HFA: 'חיפה', FRA: 'פרנקפורט', AMS: 'אמסטרדם', LHR: 'לונדון', CDG: 'פריז', MRS: 'מרסיי', MXP: 'מילאנו',
    VIE: 'וינה', ATH: 'אתונה', SOF: 'סופיה', OTP: 'בוקרשט', IST: 'איסטנבול', LCA: 'לרנקה', AMM: 'עמאן', CAI: 'קהיר', DXB: 'דובאי',
    EWR: 'ניו ג׳רזי', JFK: 'ניו יורק', IAD: 'וושינגטון', LAX: 'לוס אנג׳לס', BUD: 'בודפשט', WAW: 'ורשה', PRG: 'פראג', MAD: 'מדריד', ZRH: 'ציריך' };
  var done = {}, main = '';
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_ip', { action: x }); }
  function set(id, v) { $(id).textContent = v; }
  function trace(url, ms) {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 6000);
    return fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined }).then(function (r) { return r.text(); }).then(function (t) {
      clearTimeout(to);
      var o = {}; t.split('\n').forEach(function (l) { var i = l.indexOf('='); if (i > 0) o[l.slice(0, i)] = l.slice(i + 1).trim(); });
      return o.ip ? o : null;
    }).catch(function () { clearTimeout(to); return null; });
  }
  function country(cc) {
    if (!cc) return '';
    try { var n = new Intl.DisplayNames(['he'], { type: 'region' }).of(cc); if (n && n !== cc) return n; } catch (e) {}
    return cc;
  }
  function isV6(ip) { return ip.indexOf(':') >= 0; }
  function browser() {
    var u = navigator.userAgent, b = 'דפדפן', os = '';
    if (/Edg\//.test(u)) b = 'Edge'; else if (/OPR\//.test(u)) b = 'Opera'; else if (/SamsungBrowser/.test(u)) b = 'Samsung Internet';
    else if (/Firefox\//.test(u)) b = 'Firefox'; else if (/Chrome\//.test(u)) b = 'Chrome'; else if (/Safari\//.test(u)) b = 'Safari';
    if (/Windows/.test(u)) os = 'Windows'; else if (/Android/.test(u)) os = 'Android'; else if (/iPhone|iPad|iPod/.test(u)) os = 'iOS (אייפון/אייפד)';
    else if (/Mac OS X/.test(u)) os = 'macOS'; else if (/Linux/.test(u)) os = 'Linux'; else if (/CrOS/.test(u)) os = 'ChromeOS';
    return b + (os ? ' על ' + os : '');
  }
  function vpn(o, tz) {
    if (o.warp && o.warp !== 'off') return '🛡️ Cloudflare WARP פעיל – האתרים רואים את הכתובת של WARP ולא את הכתובת של הספקית שלכם.';
    if (!o.loc) return '';
    var il = /^Asia\/(Jerusalem|Tel_Aviv)$/.test(tz);
    if (il && o.loc !== 'IL') return '🛡️ נראה שאתם מחוברים דרך VPN או פרוקסי: השעון במכשיר על שעון ישראל, אבל החיבור יוצא מ' + country(o.loc) + '.';
    if (il && o.loc === 'IL') return '✅ החיבור יוצא מישראל, כמו השעון במכשיר – כנראה בלי VPN (או עם VPN לשרת בישראל).';
    return 'החיבור יוצא מ' + country(o.loc) + ', ואזור הזמן במכשיר: ' + tz + '.';
  }
  function row(id, v) { var r = $(id); r.hidden = !v; if (v) r.querySelector('dd').textContent = v; }
  function run() {
    set('ip-addr', 'בודקים…'); set('ip-ver', ''); $('ip-err').hidden = true;
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    row('ip-r-tz', tz);
    row('ip-r-br', browser());
    row('ip-r-scr', screen.width + '×' + screen.height + ' (צפיפות ' + (window.devicePixelRatio || 1) + ')');
    row('ip-r-lang', (navigator.languages || [navigator.language]).slice(0, 3).join(', '));
    return Promise.all([trace(SRC.any), trace(SRC.v4, 4000), trace(SRC.v6, 4000)]).then(function (r) {
      var o = r[0] || r[1] || r[2];
      if (!o) {
        set('ip-addr', 'לא הצלחנו לבדוק');
        $('ip-err').hidden = false; main = ''; return;
      }
      main = o.ip;
      set('ip-addr', o.ip);
      set('ip-ver', isV6(o.ip) ? 'IPv6 – הכתובת החדשה והארוכה' : 'IPv4');
      var v4 = (r[1] && r[1].ip) || (!isV6(o.ip) ? o.ip : ''), v6 = (r[2] && r[2].ip) || (isV6(o.ip) ? o.ip : '');
      row('ip-r-v4', v4 || 'לא נמצאה (החיבור עובד רק ב-IPv6, או שהבדיקה נחסמה)');
      row('ip-r-v6', v6 || 'אין – הספקית או הרשת לא נותנות IPv6');
      row('ip-r-loc', o.loc ? country(o.loc) + ' (' + o.loc + ')' : '');
      row('ip-r-colo', o.colo ? (COLO[o.colo] || o.colo) : '');
      set('ip-vpn', vpn(o, tz));
      $('ip-tool').setAttribute('data-ready', '1');
    });
  }
  $('ip-copy').addEventListener('click', function () {
    if (!main) return;
    var b = this, t = b.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(main) : Promise.reject()).then(function () {
      b.textContent = '✅ הועתק'; setTimeout(function () { b.textContent = t; }, 1600);
    }).catch(function () { window.prompt('להעתקה:', main); });
    used('copy');
  });
  $('ip-again').addEventListener('click', function () { used('again'); run(); });
  run();
})();
