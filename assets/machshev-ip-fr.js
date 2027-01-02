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
  var COLO = T({ he: { TLV: 'Tel Aviv', HFA: 'Haifa', FRA: 'Francfort', AMS: 'Amsterdam', LHR: 'Londres', CDG: 'Paris', MRS: 'Marseille', MXP: 'Milan',
    VIE: 'Vienne', ATH: 'Athènes', SOF: 'Sofia', OTP: 'Bucarest', IST: 'Istanbul', LCA: 'Larnaca', AMM: 'Amman', CAI: 'Le Caire', DXB: 'Dubaï',
    EWR: 'New Jersey', JFK: 'New York', IAD: 'Washington', LAX: 'Los Angeles', BUD: 'Budapest', WAW: 'Varsovie', PRG: 'Prague', MAD: 'Madrid', ZRH: 'Zurich' },
    fr: { TLV: 'Tel-Aviv', HFA: 'Haïfa', FRA: 'Francfort', AMS: 'Amsterdam', LHR: 'Londres', CDG: 'Paris', MRS: 'Marseille', MXP: 'Milan',
    VIE: 'Vienne', ATH: 'Athènes', SOF: 'Sofia', OTP: 'Bucarest', IST: 'Istanbul', LCA: 'Larnaca', AMM: 'Amman', CAI: 'Le Caire', DXB: 'Dubaï',
    EWR: 'New Jersey', JFK: 'New York', IAD: 'Washington', LAX: 'Los Angeles', BUD: 'Budapest', WAW: 'Varsovie', PRG: 'Prague', MAD: 'Madrid', ZRH: 'Zurich' },
    es: { TLV: 'Tel Aviv', HFA: 'Haifa', FRA: 'Fráncfort', AMS: 'Ámsterdam', LHR: 'Londres', CDG: 'París', MRS: 'Marsella', MXP: 'Milán',
    VIE: 'Viena', ATH: 'Atenas', SOF: 'Sofía', OTP: 'Bucarest', IST: 'Estambul', LCA: 'Lárnaca', AMM: 'Amán', CAI: 'El Cairo', DXB: 'Dubái',
    EWR: 'Nueva Jersey', JFK: 'Nueva York', IAD: 'Washington', LAX: 'Los Ángeles', BUD: 'Budapest', WAW: 'Varsovia', PRG: 'Praga', MAD: 'Madrid', ZRH: 'Zúrich' } });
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
    var u = navigator.userAgent, b = T({ he: 'Navigateur', fr: "Navigateur", es: "Navegador" }), os = '';
    if (/Edg\//.test(u)) b = 'Edge'; else if (/OPR\//.test(u)) b = 'Opera'; else if (/SamsungBrowser/.test(u)) b = 'Samsung Internet';
    else if (/Firefox\//.test(u)) b = 'Firefox'; else if (/Chrome\//.test(u)) b = 'Chrome'; else if (/Safari\//.test(u)) b = 'Safari';
    if (/Windows/.test(u)) os = 'Windows'; else if (/Android/.test(u)) os = 'Android'; else if (/iPhone|iPad|iPod/.test(u)) os = T({ he: 'iOS (iPhone/iPad)', fr: "iOS (iPhone/iPad)", es: "iOS (iPhone/iPad)" });
    else if (/Mac OS X/.test(u)) os = 'macOS'; else if (/Linux/.test(u)) os = 'Linux'; else if (/CrOS/.test(u)) os = 'ChromeOS';
    return b + (os ? T({ he: ' sur ', fr: " sur ", es: " en " }) + os : '');
  }
  function vpn(o, tz) {
    if (o.warp && o.warp !== 'off') return T({ he: '🛡️ Cloudflare WARP est activé – les sites voient l\'adresse WARP, et non celle de votre fournisseur d\'accès internet.', fr: "🛡️ Cloudflare WARP est actif\u00a0: les sites voient l'adresse de WARP et non celle de votre fournisseur.", es: "🛡️ Cloudflare WARP está activo: los sitios ven la dirección de WARP y no la de su proveedor." });
    if (!o.loc) return '';
    var il = /^Asia\/(Jerusalem|Tel_Aviv)$/.test(tz);
    if (il && o.loc !== 'IL') return T({ he: '🛡️ Vous semblez connecté via un VPN ou un proxy : l\'horloge de votre appareil est à l\'heure d\'Israël, mais la connexion provient de ', fr: "🛡️ Vous semblez connecté via un VPN ou un proxy\u00a0: l'horloge de l'appareil est à l'heure d'Israël, mais la connexion sort d'un autre pays\u00a0: ", es: "🛡️ Parece que está conectado mediante una VPN o un proxy: el reloj del dispositivo tiene la hora de Israel, pero la conexión sale desde " }) + country(o.loc) + '.';
    if (il && o.loc === 'IL') return T({ he: '✅ La connexion provient d\'Israël, comme l\'horloge de votre appareil – probablement pas de VPN (ou un VPN vers un serveur en Israël).', fr: "✅ La connexion sort d'Israël, comme l'horloge de l'appareil\u00a0: probablement sans VPN (ou avec un VPN vers un serveur en Israël).", es: "✅ La conexión sale desde Israel, igual que el reloj del dispositivo: probablemente sin VPN (o con una VPN a un servidor en Israel)." });
    return T({ he: 'La connexion provient de ', fr: "Pays de sortie de la connexion\u00a0: ", es: "La conexión sale desde " }) + country(o.loc) + T({ he: ', et le fuseau horaire de l\'appareil est : ', fr: "\u00a0; fuseau horaire de l'appareil\u00a0: ", es: ", y la zona horaria del dispositivo es: " }) + tz + '.';
  }
  function row(id, v) { var r = $(id); r.hidden = !v; if (v) r.querySelector('dd').textContent = v; }
  function run() {
    set('ip-addr', T({ he: 'Vérification en cours…', fr: "Vérification…", es: "Comprobando…" })); set('ip-ver', ''); $('ip-err').hidden = true;
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    row('ip-r-tz', tz);
    row('ip-r-br', browser());
    row('ip-r-scr', screen.width + '×' + screen.height + T({ he: ' (densité ', fr: " (densité ", es: " (densidad " }) + (window.devicePixelRatio || 1) + ')');
    row('ip-r-lang', (navigator.languages || [navigator.language]).slice(0, 3).join(', '));
    return Promise.all([trace(SRC.any), trace(SRC.v4, 4000), trace(SRC.v6, 4000)]).then(function (r) {
      var o = r[0] || r[1] || r[2];
      if (!o) {
        set('ip-addr', T({ he: 'Nous n\'avons pas pu vérifier', fr: "Échec de la vérification", es: "No fue posible comprobar" }));
        $('ip-err').hidden = false; main = ''; return;
      }
      main = o.ip;
      set('ip-addr', o.ip);
      set('ip-ver', isV6(o.ip) ? T({ he: 'IPv6 – la nouvelle adresse, longue', fr: "IPv6\u00a0: la nouvelle adresse, plus longue", es: "IPv6: la dirección nueva y más larga" }) : 'IPv4');
      var v4 = (r[1] && r[1].ip) || (!isV6(o.ip) ? o.ip : ''), v6 = (r[2] && r[2].ip) || (isV6(o.ip) ? o.ip : '');
      row('ip-r-v4', v4 || T({ he: 'Non trouvée (la connexion ne fonctionne qu\'en IPv6, ou la vérification a été bloquée)', fr: "Introuvable (la connexion ne fonctionne qu'en IPv6, ou la vérification a été bloquée)", es: "No se encontró (la conexión solo funciona con IPv6, o la comprobación fue bloqueada)" }));
      row('ip-r-v6', v6 || T({ he: 'Aucune – votre fournisseur ou réseau ne propose pas l\'IPv6', fr: "Aucune\u00a0: le fournisseur ou le réseau ne donne pas d'IPv6", es: "No hay: el proveedor o la red no ofrecen IPv6" }));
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
      b.textContent = T({ he: '✅ Copié', fr: "✅ Copié", es: "✅ Copiado" }); setTimeout(function () { b.textContent = t; }, 1600);
    }).catch(function () { window.prompt(T({ he: 'Pour copier :', fr: "À copier\u00a0:", es: "Para copiar:" }), main); });
    used('copy');
  });
  $('ip-again').addEventListener('click', function () { used('again'); run(); });
  run();
})();
