/* גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה, ברכה לחברה מהעבודה, פרידה. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g104]');
  if (!box) return;
  var kind = box.getAttribute('data-g104');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function val(k) { var e = $('[data-f="' + k + '"]'); return e ? e.value.trim() : ''; }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function out(t) { var d = $('[data-doc]'); if (d) d.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Crie um texto primeiro.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copiado.'); }, function () { status('A cópia foi bloqueada. Selecione o texto e copie manualmente.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('Crie um texto primeiro.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'Você passou por todas as etapas. Se os sinais continuarem, entre em contato com o fabricante ou com a linha 119.' : 'Concluído: ' + n + ' de ' + boxes.length + ' etapas.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Responda às três perguntas.'); return; }
      var r;
      if (age === 'no') r = 'Com base nas suas respostas: provavelmente não. O benefício é para pessoas que atingiram a idade de aposentadoria.';
      else if (benefit === 'none') r = 'Com base nas suas respostas: não é certo. Há outros grupos elegíveis (como pessoas que recebem complemento de renda a partir da idade de aposentadoria). Confirme pelo telefone *9696 ou *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Com base nas suas respostas: você parece estar no grupo elegível. O benefício é pago automaticamente junto com a pensão de outubro. Se não chegou, entre em contato pelo *6050.';
      else if (supp === 'unsure') r = 'Verifique seu holerite ou sua conta pessoal para ver se você recebeu um complemento de renda em outubro, novembro ou dezembro.';
      else r = 'Com base nas suas respostas: sem complemento de renda ou complemento por deficiência, você provavelmente não é elegível. Se sua renda for baixa, verifique se você tem direito a um complemento de renda.';
      out(r + '\n\nEsta é apenas uma verificação geral. A decisão cabe ao Instituto Nacional de Seguro (Bituach Leumi).');
      status('');
    });
  }

  if (kind === 'bio') {
    on('[data-make]', function () {
      var name = val('name');
      if (!name) { status('Informe um nome.'); return; }
      var st = val('style'), first = st === 'personal' || st === 'school';
      var born = val('born'), place = val('place'), family = val('family'), study = val('study'), work = val('work'), hobby = val('hobby'), dream = val('dream');
      var p = [];
      var intro = first ? 'Meu nome é ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'Eu nasci' : 'Ano e local de nascimento:') + (born ? ' em ' + born : '') + (place ? ' em ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Minha família: ' : 'Família: ') + family + '.');
      if (study) p.push((first ? 'Estudei ' : 'Formação: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'No meu tempo livre e nos estudos, participo de ' : 'Hoje participo de ') : 'Área de trabalho: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'Eu amo ' : 'Hobbies: ') + hobby + '.');
      if (dream) p.push((first ? 'Meu sonho: ' : 'Metas para o futuro: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Ler, corrigir e acrescentar um conto curto.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['Feliz aniversário, {n}! Entre as reuniões e os e-mails, você é quem deixa o dia mais agradável. Desejo um ano bom, saudável e tranquilo.',
        '{n}, feliz aniversário! É ótimo trabalhar ao seu lado. Que você encontre muitos motivos para sorrir neste ano, dentro e fora do escritório.',
        'Querido(a) {n}, feliz aniversário. Obrigado pela ajuda, pela paciência e pelo coração. Que tudo o que você dá volte para você.'],
      short: ['Feliz aniversário, {n}! Um ano de saúde, alegria e sucesso.', 'Feliz aniversário, {n}! É ótimo ter você na equipe.', '{n}, que você viva até 120 anos, e que o seu café esteja sempre quente.'],
      funny: ['Feliz aniversário, {n}! Decidimos que você está dispensado(a) de responder e-mails hoje. A decisão não foi aprovada, mas vamos tentar.',
        '{n}, feliz aniversário! Desejamos um ano em que todas as reuniões terminem mais cedo.',
        'Feliz aniversário, {n}! Que a impressora sempre funcione, que a sua vaga no estacionamento esteja te esperando e que o bolo da copa nunca acabe antes de você chegar.'],
      formal: ['Querido(a) {n}, um caloroso abraço no seu aniversário. Desejamos um ano de saúde, realização e sucesso em tudo o que você faz.',
        'Para {n}, feliz aniversário. Valorizamos muito a sua contribuição e esperamos continuar trabalhando juntos.',
        '{n}, os melhores votos no seu aniversário. Que seja um ano de trabalho gratificante e de tempo de qualidade com a família.'],
      team: ['{n}, da equipe toda: feliz aniversário! Você é uma parte importante de nós, e ficamos felizes por você estar aqui. Tenha um ano excelente!',
        'Todos nós juntos: feliz aniversário, {n}! Que o seu ano seja cheio de conquistas, e que possamos continuar comemorando-as juntos.',
        'Feliz aniversário para {n} de todos os seus amigos do trabalho. Obrigado por estar sempre pronto(a) para ajudar. Até 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Querido(a) amigo(a)');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nOs melhores votos, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Você marcou algo que não pode esperar. Dor no peito, falta de ar ou desmaio: ligue agora para o Magen David Adom (MDA) no 101. Pensamentos de se machucar: ligue para a ERAN no 1201 ou no 101, ou vá a um pronto-socorro, e não fique sozinho(a).';
      else if (n >= 5) r = 'Você marcou ' + n + ' sintomas. É muito para carregar sozinho(a). É uma boa ideia procurar o seu médico de família ou um terapeuta, principalmente se isso continuar ou afetar o seu dia a dia.';
      else if (n) r = 'Você marcou ' + n + ' sintomas. Reações como essas são comuns depois de um término. Se elas não diminuírem com o tempo ou atrapalharem o dia a dia, procure um profissional.';
      else r = 'Você não marcou nenhum sintoma. Tudo bem se sentir triste.';
      out(r + '\n\nIsto não é um diagnóstico.');
      status('');
    });
  }
})();
