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
      ? L10N({ he: '<li>A página abriu dentro de um aplicativo (WhatsApp, Facebook ou outro). Toque em <b>⋯</b> ou na seta e escolha <b>Abrir no Safari</b>.</li>', es: '<li>A página está aberta dentro de um aplicativo (WhatsApp, Facebook ou outro). Toque em <b>⋯</b> ou na seta e escolha <b>Abrir no Safari</b>.</li>' }) +
        L10N({ he: '<li>No Safari, toque no botão <b>Compartilhar</b> <span class="ipi-ic">', es: '<li>No Safari, toque no botão <b>Compartilhar</b> <span class="ipi-ic">' }) + SHARE + L10N({ he: '</span> (se não o vir, toque primeiro em <b>⋯</b>).</li>', es: '</span> (se não o vir, toque primeiro em <b>⋯</b>).</li>' }) +
        L10N({ he: '<li>Escolha <b>Adicionar à Tela de Início</b> <span class="ipi-ic">', es: '<li>Escolha <b>Adicionar à Tela de Início</b> <span class="ipi-ic">' }) + PLUS + L10N({ he: '</span> e depois <b>Adicionar</b>.</li>', es: '</span> e depois <b>Adicionar</b>.</li>' })
      : L10N({ he: '<li>Toque no botão <b>Compartilhar</b> <span class="ipi-ic">', es: '<li>Toque no botão <b>Compartilhar</b> <span class="ipi-ic">' }) + SHARE + L10N({ he: '</span> na parte de baixo da tela (nas versões recentes: primeiro <b>⋯</b>).</li>', es: '</span> na parte de baixo da tela (nas versões recentes: primeiro <b>⋯</b>).</li>' }) +
        L10N({ he: '<li>Role um pouco e escolha <b>Adicionar à Tela de Início</b> <span class="ipi-ic">', es: '<li>Role um pouco e escolha <b>Adicionar à Tela de Início</b> <span class="ipi-ic">' }) + PLUS + '</span>.</li>' +
        L10N({ he: '<li>Toque em <b>Adicionar</b>. A partir de agora a ferramenta abre pelo ícone, em tela cheia, como um aplicativo.</li>', es: '<li>Toque em <b>Adicionar</b>. A partir de agora a ferramenta abre pelo ícone, em tela cheia, como um aplicativo.</li>' });
    box.innerHTML =
      L10N({ he: '<div class="ipi" role="region" aria-label="Instalação na tela inicial do iPhone">', es: '<div class="ipi" role="region" aria-label="Instalação na tela inicial do iPhone">' }) +
      L10N({ he: '<button type="button" class="ipi-x" aria-label="Fechar as instruções de instalação">×</button>', es: '<button type="button" class="ipi-x" aria-label="Fechar as instruções de instalação">×</button>' }) +
      L10N({ he: '<div class="ipi-pic" aria-hidden="true"><div class="ipi-phone"><span class="ipi-icon">O</span><span class="ipi-bar">', es: '<div class="ipi-pic" aria-hidden="true"><div class="ipi-phone"><span class="ipi-icon">O</span><span class="ipi-bar">' }) + SHARE + '</span></div></div>' +
      L10N({ he: '<div class="ipi-txt"><b class="ipi-h">📲 Instale a ferramenta no iPhone em 3 toques</b>', es: '<div class="ipi-txt"><b class="ipi-h">📲 Instale a ferramenta no iPhone em 3 toques</b>' }) +
      '<ol class="ipi-steps">' + steps + '</ol>' +
      L10N({ he: '<p class="ipi-note">Grátis, sem App Store e sem cadastro. Você pode excluí-la a qualquer momento mantendo o dedo sobre o ícone.</p></div></div>', es: '<p class="ipi-note">Grátis, sem App Store e sem cadastro. Você pode excluí-la a qualquer momento mantendo pressionado o ícone.</p></div></div>' });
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
