/* Emergency-alerts checker: 4 questions, answers stay on the device, output = which settings to check.
   Menu names for iPhone come from support.apple.com/he-il (guide iph7c3d96bab). No promises: always follow the Home Front Command. */
(function () {
  var form = document.getElementById('ch-form'); if (!form) return;
  var out = document.getElementById('ch-out'), list = document.getElementById('ch-list'), head = document.getElementById('ch-head');
  var ans = {};
  [].forEach.call(form.querySelectorAll('.ip-chips'), function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ans[g.getAttribute('data-q')] = b.getAttribute('data-v');
    });
  });
  function li(t, why) { return '<li><b>' + t + '</b>' + (why ? '<br><span class="ip-why">' + why + '</span>' : '') + '</li>'; }
  document.getElementById('ch-go').addEventListener('click', function () {
    var msg = document.getElementById('ch-msg');
    if (!ans.dev || !ans.app || !ans.quiet || !ans.what) { msg.textContent = 'Ainda há uma pergunta sem resposta. Responda às quatro perguntas e toque de novo.'; return; }
    msg.textContent = '';
    var h = [], ip = ans.dev === 'ip';
    if (ip) {
      h.push(li('Abra: Configurações → Notificações, e role até o fim até "Alertas de emergência"', 'Confirme que os alertas ali estão ativados. No iPhone já vêm ativados por padrão, mas vale a pena verificar.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Entre em "Alertas de emergência" e ative "Sempre reproduzir som"', 'Assim, um alerta de emergência toca um som mesmo quando o iPhone está no silencioso.'));
      h.push(li('Na mesma tela: ative também "Consciência local", se aparecer', 'Segundo a Apple, em algumas regiões isso melhora a precisão de alguns alertas.'));
      if (ans.quiet !== 'no')
        h.push(li('Verifique seu modo Foco (Não Perturbe, Sono)', 'Em Configurações → Foco, escolha o modo que está ativo à noite e veja quais aplicativos podem notificar você nele. Adicione o aplicativo Comando da Frente Interna.'));
    } else {
      h.push(li('Abra Configurações e digite "Alertas de emergência" na barra de pesquisa', 'O nome e o local mudam entre Samsung, Xiaomi, Pixel e outros, por isso pesquisar é a forma segura. Confirme que os alertas estão ativados.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Verifique "Não perturbe" e o modo de sono', 'Confirme que o aplicativo Comando da Frente Interna pode alertar você também nesse modo e que o volume dos alertas não está no zero.'));
      h.push(li('Verifique se a economia de bateria não está fechando o aplicativo', 'Nas configurações de bateria do aplicativo, escolha não restringi-lo em segundo plano.'));
    }
    if (ans.app === 'no')
      h.push(li('Instale o aplicativo oficial Comando da Frente Interna', 'Pelo site oficial oref.org.il, que leva à loja correta. Não instale aplicativos com nomes parecidos de outra fonte sem verificar quem está por trás deles.'));
    else
      h.push(li('Abra o aplicativo Comando da Frente Interna e verifique suas áreas de alerta', 'Confirme que sua área está configurada, que as notificações do aplicativo estão permitidas nas configurações do celular e que o aplicativo está atualizado.'));
    if (ans.what === 'none' || ans.what === 'late')
      h.push(li('Verifique o sinal e a internet onde você dorme', 'Um alerta por aplicativo precisa de conexão. Onde o sinal é fraco, o ideal é ter também Wi-Fi, além de outro canal: rádio, TV ou a sirene externa.'));
    h.push(li('Não dependa de um único canal', 'O celular é um canal adicional, não um substituto para a sirene. Siga sempre as instruções do Comando da Frente Interna.'));
    head.textContent = ip ? 'O que verificar agora no iPhone, em ordem' : 'O que verificar agora no Android, em ordem';
    list.innerHTML = h.join('');
    out.hidden = false;
    try { out.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    if (window.toolUsed) window.toolUsed('iphone_hatraot_cherum', { dev: ans.dev, what: ans.what });
  });
})();
