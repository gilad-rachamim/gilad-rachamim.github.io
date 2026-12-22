var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
/* Shared iPhone install panel for /kelim/iphone/* pages.
   Shows only on iPhone/iPad when the page is not already opened from the home screen.
   Uses the same "closed" key as the site-wide install bar in kelim.js, so one dismiss covers both. */
(function () {
  var KEY = 'kelim-install-closed-at';
  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var inApp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|Telegram|GSA\//i.test(ua);
  var closed = false;
  try { closed = Date.now() - (+localStorage.getItem(KEY) || 0) < 14 * 864e5; } catch (e) {}
  var force = /[?&]ip-install=1/.test(location.search);
  if (!force && (!ios || standalone || closed)) return;

  function ev(n, p) { try { if (window.kelimEv) window.kelimEv(n, p || {}); } catch (e) {} }
  var SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function build(box) {
    var steps = inApp
      ? L10N({ he: '<li>La page s’est ouverte dans une application (WhatsApp, Facebook ou autre). Touchez <b>⋯</b> ou la flèche, puis choisissez <b>Ouvrir dans Safari</b>.</li>', fr: '<li>La page est ouverte dans une application (WhatsApp, Facebook ou autre). Touchez <b>⋯</b> ou la flèche, puis choisissez <b>Ouvrir dans Safari</b>.</li>' }) +
        L10N({ he: '<li>Dans Safari, touchez le bouton <b>Partager</b> <span class="ipi-ic">', fr: '<li>Dans Safari, touchez le bouton <b>Partager</b> <span class="ipi-ic">' }) + SHARE + L10N({ he: '</span> (si vous ne le voyez pas, touchez d’abord <b>⋯</b>).</li>', fr: '</span> (si vous ne le voyez pas, touchez d’abord <b>⋯</b>).</li>' }) +
        L10N({ he: '<li>Choisissez <b>Sur l’écran d’accueil</b> <span class="ipi-ic">', fr: '<li>Choisissez <b>Sur l’écran d’accueil</b> <span class="ipi-ic">' }) + PLUS + L10N({ he: '</span> puis <b>Ajouter</b>.</li>', fr: '</span> puis <b>Ajouter</b>.</li>' })
      : L10N({ he: '<li>Touchez le bouton <b>Partager</b> <span class="ipi-ic">', fr: '<li>Touchez le bouton <b>Partager</b> <span class="ipi-ic">' }) + SHARE + L10N({ he: '</span> en bas de l’écran (sur les versions récentes : d’abord <b>⋯</b>).</li>', fr: '</span> en bas de l’écran (sur les versions récentes : d’abord <b>⋯</b>).</li>' }) +
        L10N({ he: '<li>Faites défiler un peu et choisissez <b>Sur l’écran d’accueil</b> <span class="ipi-ic">', fr: '<li>Faites défiler un peu et choisissez <b>Sur l’écran d’accueil</b> <span class="ipi-ic">' }) + PLUS + '</span>.</li>' +
        L10N({ he: '<li>Touchez <b>Ajouter</b>. Désormais l’outil s’ouvre depuis l’icône, en plein écran, comme une application.</li>', fr: '<li>Touchez <b>Ajouter</b>. Désormais l’outil s’ouvre depuis l’icône, en plein écran, comme une application.</li>' });
    box.innerHTML =
      L10N({ he: '<div class="ipi" role="region" aria-label="Installation sur l’écran d’accueil de l’iPhone">', fr: '<div class="ipi" role="region" aria-label="Installation sur l’écran d’accueil de l’iPhone">' }) +
      L10N({ he: '<button type="button" class="ipi-x" aria-label="Fermer les explications d’installation">×</button>', fr: '<button type="button" class="ipi-x" aria-label="Fermer l’explication d’installation">×</button>' }) +
      L10N({ he: '<div class="ipi-pic" aria-hidden="true"><div class="ipi-phone"><span class="ipi-icon">O</span><span class="ipi-bar">', fr: '<div class="ipi-pic" aria-hidden="true"><div class="ipi-phone"><span class="ipi-icon">O</span><span class="ipi-bar">' }) + SHARE + '</span></div></div>' +
      L10N({ he: '<div class="ipi-txt"><b class="ipi-h">📲 Installez l’outil sur l’iPhone en 3 touches</b>', fr: '<div class="ipi-txt"><b class="ipi-h">📲 Installer l’outil sur l’iPhone en 3 touches</b>' }) +
      '<ol class="ipi-steps">' + steps + '</ol>' +
      L10N({ he: '<p class="ipi-note">Gratuit, sans App Store et sans inscription. Vous pouvez le supprimer à tout moment en maintenant le doigt sur l’icône.</p></div></div>', fr: '<p class="ipi-note">Gratuit, sans App Store et sans inscription. Vous pouvez le supprimer à tout moment par un appui long sur l’icône.</p></div></div>' });
    box.hidden = false;
    box.querySelector('.ipi-x').addEventListener('click', function () {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      box.hidden = true; ev('tool_install', { how: 'ios_panel_close' });
    });
    var bar = document.getElementById('install-bar'); if (bar) bar.hidden = true;
    ev('tool_install', { how: inApp ? 'ios_panel_inapp' : 'ios_panel' });
  }
  function init() { document.querySelectorAll('[data-ip-install]').forEach(build); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
