/* בוחר קצר: איזו דרך לניהול תקציב מתאימה */
(function () {
  var out = document.getElementById('ax-answer');
  if (!out) return;
  var TOOL = '<a class="gold" href="/kesef/taktziv/?utm_source=landing_app">Abrir a ferramenta</a>';
  function pick() {
    var dev = document.querySelector('input[name="dev"]:checked').value;
    var need = document.querySelector('input[name="need"]:checked').value;
    if (need === 'paper') out.innerHTML = 'Uma tabela que calcula sozinha e imprime em uma folha. <a class="gold" href="/kesef/tavlat-hotzaot/">Ir para a tabela</a>';
    else if (need === 'fast' && dev === 'android' && document.getElementById('android')) out.innerHTML = 'O aplicativo para Android: valor, categoria, pronto. <a class="gold" href="#android">Baixar</a>';
    else if (dev === 'iphone') out.innerHTML = 'A ferramenta de orçamento, adicionada à tela inicial pelo Safari. <a class="gold" href="#install">Como instalar</a>';
    else if (dev === 'pc') out.innerHTML = 'A ferramenta de orçamento no seu navegador, e você pode instalá-la em uma janela própria. ' + TOOL;
    else out.innerHTML = 'A ferramenta completa de orçamento: previsão de fluxo de caixa, importação de arquivos e metas. ' + TOOL;
  }
  document.querySelectorAll('input[name="dev"],input[name="need"]').forEach(function (i) { i.addEventListener('change', pick); });
})();
