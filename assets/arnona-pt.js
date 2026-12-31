(function () {
  'use strict';
  var root = document.querySelector('[data-g108b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var TABLES = JSON.parse($('[data-g108b-data]').textContent);
  var URL_ = 'https://hakelim.com/kesef/hanacha-bearnona/';
  var year = '2027';
  var fmt = function (n) { return Math.round(n).toLocaleString('pt-BR'); };
  var num = function (s) {
    var raw = String($(s).value).replace(/[,\s₪]/g, '');
    var v = parseFloat(raw);
    return raw !== '' && isFinite(v) && v >= 0 ? v : NaN;
  };
  var ID = 'Carteira de identidade com o anexo (sefach)';

  /* key: [שם, אחוז, תקרת מ"ר ('s' = 70 או 90 לפי נפשות), מסמכים] */
  var ITEMS = {
    old: ['Idosos que recebem benefício', 25, 100, 'Comprovante de benefício do Bituach Leumi'],
    supp: ['Idosos com complemento de renda', 100, 100, 'Comprovante do benefício de apoio à renda'],
    gen: ['Pensão por invalidez total, incapacidade de 75% ou mais', 80, 0, 'Comprovante de benefício e percentual de incapacidade para o trabalho do Bituach Leumi'],
    med: ['Deficiência médica de 90% ou mais', 40, 0, 'Protocolo da comissão médica ou comprovante de deficiência'],
    blind: ['Titulares de certificado de cegueira', 90, 0, 'Certificado de cegueira'],
    care: ['Beneficiários de benefício de cuidados prolongados', 70, 0, 'Comprovante do benefício de cuidados prolongados'],
    child: ['Criança que recebe benefício por deficiência infantil', 33, 100, 'Comprovante do benefício de criança com deficiência'],
    idf: ['Veteranos das FDI, policiais ou vítimas de terror com deficiência, ou família enlutada', 200 / 3, 's', 'Comprovante de elegibilidade para pagamentos do órgão pagador'],
    shoah: ['Vítimas de perseguição nazista com deficiência ou Prisioneiros de Sião', 66, 's', 'Comprovante de benefício'],
    righteous: ['Justos entre as Nações', 66, 0, 'Certificado do Yad Vashem'],
    pow: ['Ex-prisioneiros de guerra', 20, 0, 'Comprovante de elegibilidade pela lei de pagamentos a ex-cativos resgatados'],
    soldier: ['Soldados em serviço obrigatório e até 4 meses após a baixa', 100, 's', 'Comprovante de serviço ou certificado de baixa'],
    national: ['Serviço nacional (Sherut Leumi)', 100, 's', 'Comprovante do órgão responsável pelo serviço'],
    res: ['Reservistas ativos', 5, 0, 'Carteira de reservista ativo ou comprovante das FDI'],
    cmd: ['Comandantes da reserva ativa', 25, 100, 'Carteira de comandante da reserva ativa ou comprovante das FDI'],
    single: ['Família monoparental', 20, 0, 'Comprovante de monoparentalidade'],
    oleh: ['Novos imigrantes (12 dos primeiros 24 meses)', 90, 100, 'Certificado de imigrante e data de registro'],
    hard: ['Dificuldade financeira, por decisão da comissão de descontos', 70, 0, 'Recibos e comprovantes da despesa ou da queda de renda, e formulário de pedido por dificuldade financeira']
  };

  function on(k) { return $('[data-g108b-s="' + k + '"]').getAttribute('aria-pressed') === 'true'; }

  function incomePct(n, inc) {
    var table = TABLES[year], row = table[Math.min(n, 9) - 1], extra = Math.max(n - 9, 0);
    var pcts = [90, 70, 50, 30];
    for (var i = 0; i < 4; i++) if (inc <= row[i] + extra * TABLES.add[year][i]) return pcts[i];
    return 0;
  }

  var summary = '';

  function run() {
    var n = num('[data-g108b-n]'), inc = num('[data-g108b-inc]'), area = num('[data-g108b-area]'), bill = num('[data-g108b-bill]');
    n = n >= 1 ? Math.round(n) : NaN;
    var found = [], note = '';
    Object.keys(ITEMS).forEach(function (k) {
      if (on(k)) found.push({ name: ITEMS[k][0], pct: ITEMS[k][1], cap: ITEMS[k][2], docs: ITEMS[k][3] });
    });
    if (!isNaN(inc) && !isNaN(n)) {
      var p = incomePct(n, inc);
      if (p) found.push({ name: 'Teste de renda: ' + n + ' pessoas, renda ' + fmt(inc) + ' ₪ (tabela ' + year + ')', pct: p, cap: 0, docs: '12 meses de holerites ou declaração de imposto, de todos os membros do domicílio' });
      else note = 'A renda está acima do limite do teste de renda para ' + n + ' pessoas.';
      if (on('old') || on('supp')) {
        var limit = on('old2') ? 20434.5 : 13623;
        if (inc <= limit) found.push({ name: 'Idosos com renda até ' + fmt(Math.floor(limit)) + ' ₪', pct: 30, cap: 100, docs: 'Declaração de renda e comprovante de renda' });
      }
    }
    var sized = !isNaN(area) && area > 0;
    found.forEach(function (x) {
      x.sqm = x.cap === 's' ? (n > 4 ? 90 : 70) : x.cap;
      x.share = x.sqm && sized ? Math.min(area, x.sqm) / area : 1;
      x.value = x.pct * x.share;
    });
    found.sort(function (a, b) { return b.value - a.value; });

    var cap = $('[data-g108b-cap]'), res = $('[data-g108b-res]'), save = $('[data-g108b-save]'), list = $('[data-g108b-list]');
    var picked = all('[data-g108b-s][aria-pressed="true"]').length;
    list.textContent = '';
    save.textContent = '';
    var label = function (x) { return 'Até ' + Math.round(x.pct * 100) / 100 + '%' + (x.sqm ? ' em ' + x.sqm + ' m²' : ''); };
    var docs = [ID, 'Conta de arnona (imposto municipal) e contrato de aluguel ou comprovante de propriedade'];
    if (!found.length) {
      cap.textContent = '';
      res.textContent = !picked && isNaN(inc) ? 'Você ainda não marcou nada' : (isNaN(n) && !picked ? 'Informe quantas pessoas moram no apartamento' : 'Nenhum desconto encontrado com base no que você marcou');
      save.textContent = !picked && isNaN(inc) ? 'Marque pelo menos uma condição, ou preencha o número de pessoas e a renda.' : note + ' Verifique se há via por dificuldade financeira ou um desconto local adicional.';
      summary = 'Desconto de arnona: ' + res.textContent + '\n' + URL_;
    } else {
      var best = found[0];
      cap.textContent = 'O maior desconto que você pode pedir (você recebe apenas um)';
      res.textContent = label(best);
      if (!isNaN(bill) && bill > 0) save.textContent = 'Economia possível: até ' + fmt(bill * best.value / 100) + ' ₪ por ano. ';
      if (note) save.textContent += note;
      found.forEach(function (x, i) {
        var li = document.createElement('li'), b = document.createElement('strong'), d = document.createElement('span');
        b.textContent = (i === 0 ? '★ ' : '') + x.name + ': ' + label(x);
        d.textContent = 'Documentos: ' + x.docs;
        li.appendChild(b); li.appendChild(d); list.appendChild(li);
      });
      docs.push(best.docs);
      summary = 'Verificação de desconto de arnona para ' + year + '\n' + found.map(function (x) { return x.name + ': ' + label(x) + ' (documentos: ' + x.docs + ')'; }).join('\n')
        + (save.textContent ? '\n' + save.textContent : '') + '\nEm todo caso: ' + ID + '. Os percentuais são um máximo, e a prefeitura local decide.\n' + URL_;
    }
    var reason = found.length ? found[0].name + ' (' + label(found[0]) + ')' : '[Explique o motivo do pedido]';
    $('[data-g108b-letter]').value = 'Ao Departamento de Cobranças e Arnona\n[Nome do órgão] Prefeitura / Conselho\n\nAssunto: Pedido de desconto de arnona para ' + year + '\n\n'
      + 'Nome: [nome completo]\nNúmero de identidade: [número]\nEndereço do imóvel: [rua, número, apartamento]\nNúmero da conta ou do imóvel no boleto: [número]\n'
      + (isNaN(n) ? '' : 'Número de pessoas que moram no imóvel: ' + n + '\n')
      + '\nSolicito a aprovação de desconto de arnona com base em: ' + reason + ', conforme o Regulamento de Arranjos da Economia do Estado (Desconto de Arnona) e a decisão do conselho da prefeitura.\n'
      + 'Anexos:\n- ' + docs.join('\n- ') + '\n\nSe algum documento estiver faltando, agradeço um aviso por escrito. Peço uma resposta fundamentada.\n\nAtenciosamente,\n[assinatura]\nData: [data]\nTelefone: [telefone]';
  }

  function copy(text) {
    var st = $('[data-g108b-status]');
    var fail = function () { st.textContent = 'A cópia não funcionou neste navegador'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { st.textContent = 'Copiado'; }, fail);
  }

  all('[data-g108b-n],[data-g108b-inc],[data-g108b-area],[data-g108b-bill]').forEach(function (el) { el.addEventListener('input', run); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108b-year')) {
      year = b.getAttribute('data-g108b-year');
      all('[data-g108b-year]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      run();
    } else if (b.hasAttribute('data-g108b-s')) {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      run();
    } else if (b.hasAttribute('data-g108b-copy')) {
      copy(b.getAttribute('data-g108b-copy') === 'letter' ? $('[data-g108b-letter]').value : summary);
    } else if (b.hasAttribute('data-g108b-print')) {
      window.print();
    }
  });
  run();
})();
