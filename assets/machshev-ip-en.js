// מה ה-IP שלי (/kelim/machshev/ip/) – כתובת ה-IP הציבורית, IPv4/IPv6, מדינה, בדיקת VPN ומה הדפדפן חושף.
// המקור: cdn-cgi/trace של Cloudflare (CORS פתוח) – speed.cloudflare.com (שני הסוגים), 1.1.1.1 (IPv4 בלבד)
// ו-[2606:4700:4700::1111] (IPv6 בלבד). אין שרת שלנו ושום דבר לא נשמר.
// מדידה: window.toolUsed – copy / again, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ip-addr')) return;
  var LG = (document.documentElement.lang || 'he').slice(0, 2);
  function T(d) { return d[LG] !== undefined ? d[LG] : d.he; }
  var SRC = {
    any: 'https://speed.cloudflare.com/cdn-cgi/trace',
    v4: 'https://1.1.1.1/cdn-cgi/trace',
    v6: 'https://[2606:4700:4700::1111]/cdn-cgi/trace'
  };
  var COLO = T({ he: { TLV: 'Tel Aviv', HFA: 'Haifa', FRA: 'Frankfurt', AMS: 'Amsterdam', LHR: 'London', CDG: 'Paris', MRS: 'Marseille', MXP: 'Milan',
    VIE: 'Vienna', ATH: 'Athens', SOF: 'Sofia', OTP: 'Bucharest', IST: 'Istanbul', LCA: 'Larnaca', AMM: 'Amman', CAI: 'Cairo', DXB: 'Dubai',
    EWR: 'New Jersey', JFK: 'New York', IAD: 'Washington', LAX: 'Los Angeles', BUD: 'Budapest', WAW: 'Warsaw', PRG: 'Prague', MAD: 'Madrid', ZRH: 'Zurich' },
    fr: { TLV: 'Tel-Aviv', HFA: 'Haïfa', FRA: 'Francfort', AMS: 'Amsterdam', LHR: 'Londres', CDG: 'Paris', MRS: 'Marseille', MXP: 'Milan',
    VIE: 'Vienne', ATH: 'Athènes', SOF: 'Sofia', OTP: 'Bucarest', IST: 'Istanbul', LCA: 'Larnaca', AMM: 'Amman', CAI: 'Le Caire', DXB: 'Dubaï',
    EWR: 'New Jersey', JFK: 'New York', IAD: 'Washington', LAX: 'Los Angeles', BUD: 'Budapest', WAW: 'Varsovie', PRG: 'Prague', MAD: 'Madrid', ZRH: 'Zurich' } });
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
    try { var n = new Intl.DisplayNames([LG], { type: 'region' }).of(cc); if (n && n !== cc) return n; } catch (e) {}
    return cc;
  }
  function isV6(ip) { return ip.indexOf(':') >= 0; }
  function browser() {
    var u = navigator.userAgent, b = T({ he: 'Browser', fr: "Navigateur" }), os = '';
    if (/Edg\//.test(u)) b = 'Edge'; else if (/OPR\//.test(u)) b = 'Opera'; else if (/SamsungBrowser/.test(u)) b = 'Samsung Internet';
    else if (/Firefox\//.test(u)) b = 'Firefox'; else if (/Chrome\//.test(u)) b = 'Chrome'; else if (/Safari\//.test(u)) b = 'Safari';
    if (/Windows/.test(u)) os = 'Windows'; else if (/Android/.test(u)) os = 'Android'; else if (/iPhone|iPad|iPod/.test(u)) os = T({ he: 'iOS (iPhone/iPad)', fr: "iOS (iPhone/iPad)" });
    else if (/Mac OS X/.test(u)) os = 'macOS'; else if (/Linux/.test(u)) os = 'Linux'; else if (/CrOS/.test(u)) os = 'ChromeOS';
    return b + (os ? T({ he: ' on ', fr: " sur " }) + os : '');
  }
  function vpn(o, tz) {
    if (o.warp && o.warp !== 'off') return T({ he: '🛡️ Cloudflare WARP is on: websites see the WARP address, not your internet provider\'s address.', fr: "🛡️ Cloudflare WARP est actif\u00a0: les sites voient l'adresse de WARP et non celle de votre fournisseur." });
    if (!o.loc) return '';
    var il = /^Asia\/(Jerusalem|Tel_Aviv)$/.test(tz);
    if (il && o.loc !== 'IL') return T({ he: '🛡️ You seem to be connected through a VPN or proxy: your device clock is on Israel time, but the connection exits through ', fr: "🛡️ Vous semblez connecté via un VPN ou un proxy\u00a0: l'horloge de l'appareil est à l'heure d'Israël, mais la connexion sort d'un autre pays\u00a0: " }) + country(o.loc) + '.';
    if (il && o.loc === 'IL') return T({ he: '✅ The connection exits from Israel, like your device clock: probably no VPN (or a VPN to a server in Israel).', fr: "✅ La connexion sort d'Israël, comme l'horloge de l'appareil\u00a0: probablement sans VPN (ou avec un VPN vers un serveur en Israël)." });
    return T({ he: 'The connection exits through ', fr: "Pays de sortie de la connexion\u00a0: " }) + country(o.loc) + T({ he: ', and the device time zone is: ', fr: "\u00a0; fuseau horaire de l'appareil\u00a0: " }) + tz + '.';
  }
  function row(id, v) { var r = $(id); r.hidden = !v; if (v) r.querySelector('dd').textContent = v; }
  function run() {
    set('ip-addr', T({ he: 'Checking…', fr: "Vérification…" })); set('ip-ver', ''); $('ip-err').hidden = true;
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    row('ip-r-tz', tz);
    row('ip-r-br', browser());
    row('ip-r-scr', screen.width + '×' + screen.height + T({ he: ' (pixel density ', fr: " (densité " }) + (window.devicePixelRatio || 1) + ')');
    row('ip-r-lang', (navigator.languages || [navigator.language]).slice(0, 3).join(', '));
    return Promise.all([trace(SRC.any), trace(SRC.v4, 4000), trace(SRC.v6, 4000)]).then(function (r) {
      var o = r[0] || r[1] || r[2];
      if (!o) {
        set('ip-addr', T({ he: 'We couldn\'t run the check', fr: "Échec de la vérification" }));
        $('ip-err').hidden = false; main = ''; return;
      }
      main = o.ip;
      set('ip-addr', o.ip);
      set('ip-ver', isV6(o.ip) ? T({ he: 'IPv6: the new, longer address', fr: "IPv6\u00a0: la nouvelle adresse, plus longue" }) : 'IPv4');
      var v4 = (r[1] && r[1].ip) || (!isV6(o.ip) ? o.ip : ''), v6 = (r[2] && r[2].ip) || (isV6(o.ip) ? o.ip : '');
      row('ip-r-v4', v4 || T({ he: 'Not found (your connection works only over IPv6, or the check was blocked)', fr: "Introuvable (la connexion ne fonctionne qu'en IPv6, ou la vérification a été bloquée)" }));
      row('ip-r-v6', v6 || T({ he: 'None: your provider or network doesn\'t offer IPv6', fr: "Aucune\u00a0: le fournisseur ou le réseau ne donne pas d'IPv6" }));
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
      b.textContent = T({ he: '✅ Copied', fr: "✅ Copié" }); setTimeout(function () { b.textContent = t; }, 1600);
    }).catch(function () { window.prompt(T({ he: 'To copy:', fr: "À copier\u00a0:" }), main); });
    used('copy');
  });
  $('ip-again').addEventListener('click', function () { used('again'); run(); });
  run();
})();
