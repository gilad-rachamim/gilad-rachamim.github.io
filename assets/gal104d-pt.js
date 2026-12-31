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
      status(n === boxes.length ? 'Você passou por todas as etapas. Se os sintomas continuarem, entre em contato com o fabricante ou com a linha 119.' : 'Concluído: ' + n + ' de ' + boxes.length + ' etapas.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Responda às três perguntas.'); return; }
      var r;
      if (age === 'no') r = 'Com base nas suas respostas: provavelmente não. O benefício é destinado a pessoas que atingiram a idade de aposentadoria.';
      else if (benefit === 'none') r = 'Com base nas suas respostas: não é certo. Existem grupos adicionais (por exemplo, beneficiários de suplemento de renda a partir da idade de aposentadoria). Confira por telefone no *9696 ou *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Com base nas suas respostas: você parece estar no grupo elegível. O benefício é pago automaticamente junto com o benefício de outubro. Se não chegar, entre em contato com o *6050.';
      else if (supp === 'unsure') r = 'Vale conferir o seu holerite ou a sua conta pessoal online para ver se você recebeu um suplemento de renda em outubro, novembro ou dezembro.';
      else r = 'Com base nas suas respostas: sem suplemento de renda e sem adicional por deficiência, você provavelmente não é elegível. Se a sua renda for baixa, verifique se você tem direito ao suplemento de renda.';
      out(r + '\n\nEsta é apenas uma verificação geral. A decisão é tomada pelo Bituach Leumi (Seguro Nacional).');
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
      if (born || place) intro += ' ' + (first ? 'Eu nasci' : 'Ano e local de nascimento:') + (born ? ' em ' + born : '') + (place ? ' de ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Minha família: ' : 'Família: ') + family + '.');
      if (study) p.push((first ? 'Eu estudei ' : 'Estudos: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'No meu tempo livre e nos meus estudos, eu me dedico a ' : 'Hoje eu trabalho em ') : 'Área de trabalho: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'Eu amo ' : 'Hobbies: ') + hobby + '.');
      if (dream) p.push((first ? 'Meu sonho: ' : 'Metas para o futuro: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Leia, faça as correções e acrescente uma historinha curta.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['Feliz aniversário, {n}! Entre as reuniões e os e-mails, você é quem deixa o dia mais agradável. Desejo um ano bom, saudável e tranquilo.',
        '{n}, mazal tov! É divertido trabalhar ao seu lado. Que você encontre muitos motivos para sorrir neste ano, também fora do escritório.',
        'Querido(a) {n}, mazal tov pelo seu aniversário. Obrigado pela sua ajuda, sua paciência e seu coração. Que tudo o que você dá volte para você.'],
      short: ['Mazal tov, {n}! Desejo um ano de saúde, alegria e sucesso.', 'Feliz aniversário, {n}! É ótimo ter você na equipe.', '{n}, que você viva até os 120 anos, e que o seu café esteja sempre quentinho.'],
      funny: ['Mazal tov, {n}! Decidimos que hoje você está dispensada de responder e-mails. A decisão não foi aprovada, mas vamos tentar.',
        '{n}, feliz aniversário! Desejamos um ano em que todas as reuniões terminem mais cedo.',
        'Mazal tov, {n}! Que a impressora sempre funcione, que sempre haja uma vaga de estacionamento esperando por você, e que o bolo da copa nunca acabe antes de você chegar.'],
      formal: ['Olá {n}, um caloroso abraço no seu aniversário. Desejo um ano de saúde, realização e sucesso em tudo o que você faz.',
        'Para {n}, mazal tov pelo seu aniversário. Valorizamos muito a sua contribuição e esperamos continuar trabalhando juntos.',
        '{n}, meus votos de feliz aniversário. Que seja um ano de trabalho gratificante e de bons momentos com a família.'],
      team: ['{n}, da equipe toda: mazal tov! Você é uma parte importante de nós, e estamos felizes por você estar aqui. Tenha um ano excelente!',
        'Todos nós juntos: feliz aniversário, {n}! Que o seu ano seja cheio de conquistas, e que possamos continuar comemorando-as juntos.',
        'Mazal tov para {n} de todos os seus amigos do trabalho. Obrigado por estar sempre disposta a ajudar. Até 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Querido amigo');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nMelhores votos, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Você marcou algo que não deve esperar. Dor no peito, falta de ar ou desmaio: ligue agora para o Magen David Adom no 101. Pensamentos de se machucar: ligue para a ERAN no 1201, ou para o 101, ou vá a um pronto-socorro, e não fique sozinho.';
      else if (n >= 5) r = 'Você marcou ' + n + ' sintomas. É muito para carregar sozinho. Vale a pena procurar seu médico de família ou um terapeuta, especialmente se isso continuar ou afetar seu funcionamento.';
      else if (n) r = 'Você marcou ' + n + ' sintomas. Reações como essas são comuns após um término. Se não diminuírem com o tempo ou atrapalharem a vida diária, procure um profissional.';
      else r = 'Você não marcou nenhum sintoma. Você ainda tem direito de se sentir triste.';
      out(r + '\n\nEste não é um diagnóstico.');
      status('');
    });
  }
})();
