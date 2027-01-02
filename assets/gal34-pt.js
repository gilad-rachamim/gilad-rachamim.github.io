// גל 34: מזלות (מזל לפי תאריך + מסר יומי לשעשוע) ומחשבון מחזור. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g34]');
  if (!box) return;
  var kind = box.getAttribute('data-g34');
  var $ = function (s) { return box.querySelector(s); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function iso(d) { function p(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function g(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  var WD = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'Shabat'];
  var today = (function () { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); })();

  /* ---------- מזלות ---------- */
  var S = [
    ['tale', 'Áries', 321], ['shor', 'Touro', 420], ['teomim', 'Gêmeos', 521], ['sartan', 'Câncer', 621],
    ['aryeh', 'Leão', 723], ['betula', 'Virgem', 823], ['moznayim', 'Libra', 923], ['akrav', 'Escorpião', 1023],
    ['keshet', 'Sagitário', 1122], ['gdi', 'Capricórnio', 1222], ['dli', 'Aquário', 120], ['dagim', 'Peixes', 219]];
  function western(d) {
    var v = (d.getMonth() + 1) * 100 + d.getDate(), best = 9;
    var order = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    order.forEach(function (i) { if (v >= S[i][2]) best = i; });
    return best;
  }
  var HM = { nisan: [0, 'Nissan'], iyar: [1, 'Iyar'], sivan: [2, 'Sivan'], tamuz: [3, 'Tamuz'], av: [4, 'Av'], elul: [5, 'Elul'], tishri: [6, 'Tishrei'], tishrei: [6, 'Tishrei'], heshvan: [7, 'Cheshvan'], cheshvan: [7, 'Cheshvan'], kislev: [8, 'Kislev'], tevet: [9, 'Tevet'], shevat: [10, 'Shevat'], adar: [11, 'Adar'], 'adar i': [11, 'Adar I'], 'adar ii': [11, 'Adar II'] };
  function hebrew(d) {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' }).formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      var m = HM[(o.month || '').toLowerCase()];
      return m ? { i: m[0], month: m[1], day: +o.day } : null;
    } catch (e) { return null; }
  }
  var MSG = {
    'Para hoje': ['Escolha uma coisa pequena que você vem adiando há muito tempo e termine-a com alegria.', 'Comece com um só passo, você não precisa de um plano perfeito.', 'Hoje, ouça um pouco mais do que fala.', 'Pare um instante e agradeça por uma coisa boa.', 'Organize um cantinho, isso também vai organizar suas ideias.', 'Escolha o essencial e tenha calma com o resto.', 'Ajude alguém em algo pequeno, isso também vai iluminar o seu dia.', 'Quando algo parecer complicado, divida em passos pequenos.', 'Saia para tomar ar, respire fundo e contemple a criação.', 'Fale consigo mesmo com gentileza, como a um amigo querido.', 'Uma única pergunta sincera pode esclarecer muitas confusões.', 'Dê descanso ao seu corpo esta noite: cuidar da saúde também é uma mitzvá.'],
    'Nas suas relações': ['Pergunte a alguém próximo como está e espere a resposta.', 'Um gesto simples e sincero vale muito.', 'Dedique tempo sem celular às pessoas que você ama.', 'Agradeça por algo que parece ser garantido.', 'Se algo incomoda você, diga com suavidade e respeito.', 'Comece a manhã com um sorriso, ele contagia.', 'Ligue para um amigo com quem não fala há muito tempo.', 'Julgue com benevolência antes de tirar conclusões.', 'Façam uma refeição juntos, mesmo que seja breve.', 'Elogie alguém na frente de outras pessoas.', 'Faça as pazes logo: uma pequena concessão cuida do vínculo.'],
    'No trabalho e na parnasá': ['Comece pela tarefa difícil e depois o coração ficará leve.', 'Antes de uma compra grande, deixe passar uma noite.', 'Informe brevemente quem está esperando por você.', 'Revise mais uma vez antes de enviar.', 'Peça ajuda a quem entende do assunto, não é fraqueza.', 'Anote três coisas para hoje, isso basta.', 'Faça o seu esforço com retidão e confie o resultado a D-us.', 'Aprenda algo novo hoje.', 'Separe uma pequena quantia para tsedacá.', 'Combinem as expectativas antes de começarem juntos.', 'Meia hora de concentração permite avançar muito.']
  };
  var CHIZUK = ['«Quem é rico? Aquele que se alegra com a sua porção» (Avot 4:1)', '«Julga toda pessoa com benevolência» (Avot 1:6)', '«Recebe toda pessoa com um rosto amável» (Avot 1:15)', '«Fala pouco e faz muito» (Avot 1:15)', '«Não te cabe terminar a obra, mas também não estás livre para desentender-te dela» (Avot 2:16)', '«E se não for agora, quando?» (Avot 1:14)', '«Quem é sábio? Aquele que aprende com toda pessoa» (Avot 4:1)', '«Uma mitzvá traz outra mitzvá» (Avot 4:2)', '«Amarás o teu próximo como a ti mesmo» (Levítico 19:18)', '«Servi ao Eterno com alegria» (Salmos 100:2)', '«O Eterno é bom para todos, e a sua misericórdia está sobre todas as suas obras» (Salmos 145:9)', '«Espera pelo Eterno, sê forte, e que se fortaleça o teu coração» (Salmos 27:14)'];
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function daily(i, out, offset) {
    var day = add(today, offset || 0), k = iso(day) + '|' + S[i][0];
    out.textContent = '';
    out.appendChild(el('h2', null, 'Mensagem de ânimo de hoje para o signo ' + S[i][1] + ' · ' + WD[day.getDay()] + ' ' + g(day)));
    Object.keys(MSG).forEach(function (cat) {
      var p = el('p'); p.appendChild(el('b', null, cat + ': ')); p.appendChild(document.createTextNode(MSG[cat][hash(k + cat) % MSG[cat].length])); out.appendChild(p);
    });
    var q = el('p'); q.appendChild(el('b', null, 'Palavra de encorajamento: ')); q.appendChild(document.createTextNode(CHIZUK[hash(k + 'chizuk') % CHIZUK.length])); out.appendChild(q);
    out.appendChild(el('p', 'g34-fun', 'Não é uma previsão, e sim uma mensagem de ânimo. A boa escolha está em suas mãos, e «Israel não tem mazal».'));
  }
  if (kind === 'sign') {
    var si = +box.getAttribute('data-sign'), off = 0, dout = $('[data-daily]');
    daily(si, dout, 0);
    $('[data-next]').addEventListener('click', function () { used('tomorrow'); off = off ? 0 : 1; daily(si, dout, off); this.textContent = off ? 'Voltar à mensagem de hoje' : 'A mensagem de amanhã'; });
  }
  if (kind === 'hub') {
    var res = $('[data-res]'), dbox = $('[data-daily]'), sel = $('[data-pick]');
    var show = function (click) {
      var d = parse($('[data-date]').value);
      res.textContent = '';
      if (!d || d.getFullYear() < 1900 || d > add(today, 1)) { res.appendChild(el('p', null, 'Escolha uma data de nascimento entre 1900 e hoje.')); return; }
      var w = western(d), h = hebrew($('[data-night]').checked ? add(d, 1) : d);
      res.appendChild(el('div', 'g34-big', 'Signo pelo calendário gregoriano: ' + S[w][1]));
      var a = el('a', 'gold', 'Todos os traços do signo ' + S[w][1]); a.href = '/kelim/chashiva/mazalot/' + S[w][0] + '/'; res.appendChild(a);
      if (h) {
        res.appendChild(el('div', 'g34-big', 'Signo pelo calendário hebraico: ' + S[h.i][1]));
        res.appendChild(el('p', null, 'Você nasceu no mês de ' + h.month + '. ' + (h.i === w ? 'Os dois cálculos coincidem.' : 'Aqui os dois cálculos diferem, e isso é bastante comum.')));
        if (h.i !== w) { var b = el('a', 'gold', 'Todos os traços do signo ' + S[h.i][1]); b.href = '/kelim/chashiva/mazalot/' + S[h.i][0] + '/'; res.appendChild(b); }
      }
      var v = (d.getMonth() + 1) * 100 + d.getDate();
      if (S.some(function (s) { return Math.abs(v - s[2]) <= 1; })) res.appendChild(el('p', 'g34-fun', 'Você nasceu exatamente na divisa entre dois signos. A hora e o ano podem deslocar esse limite em um dia.'));
      sel.value = String(w); daily(w, dbox, 0);
      if (click) { used('sign'); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    };
    $('[data-go]').addEventListener('click', function () { show(true); });
    sel.addEventListener('change', function () { used('pick'); daily(+sel.value, dbox, 0); });
    show(false);
  }

  /* ---------- מחשבון מחזור ---------- */
  if (kind === 'machzor') {
    var KEY = 'mz1', out = $('[data-res]');
    var calc = function (st) {
      var L = parse(st.d), c = +st.c, len = +st.len;
      if (!L || L > today) return { err: 'Escolha o primeiro dia da sua última menstruação (não uma data futura).' };
      if (!(c >= 21 && c <= 45)) return { err: 'A duração do ciclo deve ser de 21 a 45 dias.' };
      if (!(len >= 2 && len <= 10)) return { err: 'A duração da menstruação deve ser de 2 a 10 dias.' };
      var rows = [], n = Math.max(1, Math.ceil((today - L) / 864e5 / c));
      for (var k = n; k < n + 6; k++) { var s = add(L, k * c); rows.push({ s: s, e: add(s, len - 1), ov: add(s, c - 14) }); }
      var expected = add(L, c), late = Math.round((today - expected) / 864e5);
      return { L: L, c: c, len: len, rows: rows, late: late };
    };
    var render = function (st, example) {
      var r = calc(st); out.textContent = '';
      if (r.err) { out.appendChild(el('p', null, r.err)); return; }
      if (example) out.appendChild(el('p', 'g34-fun', 'Exemplo: menstruação há duas semanas, ciclo de 28 dias. Digite a sua data.'));
      var next = r.rows[0].s, left = Math.round((next - today) / 864e5);
      out.appendChild(el('div', 'g34-big', 'Próxima menstruação: ' + g(next) + ' (' + WD[next.getDay()] + ')'));
      out.appendChild(el('p', null, left === 0 ? 'É hoje.' : left === 1 ? 'Amanhã.' : 'Em ' + left + ' dias.'));
      if (r.late > 0 && r.late < r.c) out.appendChild(el('p', null, 'Atenção: pela data informada, era esperada uma menstruação em ' + g(add(r.L, r.c)) + ', há ' + r.late + (r.late === 1 ? ' dia' : ' dias') + '. Se ela já chegou, atualize a data. Se não chegou e é possível uma gravidez, convém fazer um teste. As datas abaixo só são exatas se ela tiver chegado no prazo.'));
      var cur = add(next, -r.c), ov = add(cur, r.c - 14);
      out.appendChild(el('p', null, 'Ovulação estimada para o ciclo atual: ' + g(ov) + '. Dias férteis: aproximadamente de ' + g(add(ov, -5)) + ' a ' + g(add(ov, 1)) + '.'));
      var t = el('table'), h = el('tr');
      ['Início', 'Fim', 'Ovulação estimada'].forEach(function (x) { h.appendChild(el('th', null, x)); }); t.appendChild(h);
      r.rows.forEach(function (row) { var tr = el('tr'); [row.s, row.e, row.ov].forEach(function (d) { tr.appendChild(el('td', null, g(d))); }); t.appendChild(tr); });
      out.appendChild(t);
      out.appendChild(el('p', 'g34-fun', 'É apenas uma estimativa: não é um método contraceptivo nem substitui um médico.'));
    };
    var fld = function (n) { return $('[data-' + n + ']'); };
    $('[data-go]').addEventListener('click', function () {
      var st = { d: fld('date').value, c: fld('cycle').value, len: fld('len').value };
      if (!calc(st).err) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
      render(st); used('calc'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    var sv; try { sv = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (sv && sv.d) { fld('date').value = sv.d; fld('cycle').value = sv.c; fld('len').value = sv.len; render(sv); }
    else render({ d: iso(add(today, -14)), c: 28, len: 5 }, true);
  }
})();
