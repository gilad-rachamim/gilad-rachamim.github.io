// תקציב ומשימות לאירוע: הוצאות וספקים (עולה / שולם / נשאר), ומשימות לפי חודש, שבוע, יום לפני וביום עצמו,
// עם התאריכים לפי יום השמחה. הסכומים רק מה שהמשתמש כותב, בלי ייעוץ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('hc-form')) return;
  var KEY = 'kelim-eruim-hachana', TOOL = 'eruim_hachana', DAY = 86400000;
  var PH = [['m', 'Um mês antes', 30], ['w', 'Uma semana antes', 7], ['d', 'A véspera', 1], ['h', 'O grande dia', 0]];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parse(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function heb(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) : ''; }
  function t(id, ph, what, done) { return { id: id, ph: ph, what: what, done: !!done }; }
  // בכניסה הראשונה: דוגמה מלאה עם שמות וסכומים בדויים.
  var st = { demo: 1, title: 'O casamento de Noa e Evyatar', date: iso(new Date(Date.now() + 40 * DAY)), budget: 60000, items: [
    { id: 'e1', what: 'Salão e banquete', who: 'Salão Los Jardines', cost: 32000, paid: 10000 },
    { id: 'e2', what: 'Fotógrafo', who: 'Estúdio Luz', cost: 6500, paid: 2000 },
    { id: 'e3', what: 'DJ e música', who: 'Roy', cost: 4800, paid: 1000 },
    { id: 'e4', what: 'Convites', who: 'Gráfica do bairro', cost: 900, paid: 900 },
    { id: 'e5', what: 'Vestido e terno', who: '', cost: 5200, paid: 0 },
    { id: 'e6', what: 'Flores e decoração', who: 'Floricultura do Sharon', cost: 3000, paid: 0 }
  ], tasks: [
    t('k1', 'm', 'Enviar os convites e abrir a lista de confirmações', 1), t('k2', 'm', 'Reservar o fotógrafo e o DJ', 1), t('k3', 'm', 'Escolher as alianças'),
    t('k4', 'w', 'Enviar ao salão o número final de convidados'), t('k5', 'w', 'Terminar o plano de mesas e imprimir a lista de recepção'), t('k6', 'w', 'Enviar a programação do dia à equipe'),
    t('k7', 'd', 'Preparar os envelopes para pagar os fornecedores'), t('k8', 'd', 'Carregar os celulares e os carregadores'), t('k9', 'd', 'Preparar uma bolsa para o salão: roupa de reserva, remédios, água'),
    t('k10', 'h', 'Tomar café da manhã'), t('k11', 'h', 'Entregar a uma pessoa responsável os telefones dos fornecedores')
  ] };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nis(n) { return '₪' + Math.round(+n || 0).toLocaleString('es-MX'); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function undemo() { if (st.demo) { st.demo = 0; $('hc-demo').hidden = true; } }
  function left(r) { return Math.max(0, (+r.cost || 0) - (+r.paid || 0)); }
  function daysTo() { var d = parse(st.date); if (!d) return null; var n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((d - n) / DAY); }
  function nowPh() { var n = daysTo(); if (n == null || n < 0) return ''; return n > 7 ? 'm' : n > 1 ? 'w' : n === 1 ? 'd' : 'h'; }
  var text = '';
  function draw() {
    $('hc-demo').hidden = !st.demo;
    var C = 0, P = 0;
    st.items.forEach(function (r) { C += +r.cost || 0; P += Math.min(+r.paid || 0, +r.cost || 0); });
    var B = +st.budget || 0;
    $('hc-sum').innerHTML = (B ? '<span>Orçamento fixado <b>' + nis(B) + '</b></span>' : '') + '<span>Total de gastos <b>' + nis(C) + '</b></span><span>Pago <b>' + nis(P) + '</b></span><span>Falta pagar <b>' + nis(C - P) + '</b></span>' +
      (B ? (C > B ? '<span>Excedente sobre o orçamento <b>' + nis(C - B) + '</b></span>' : '<span>Ainda disponível no orçamento <b>' + nis(B - C) + '</b></span>') : '');
    $('hc-list').innerHTML = st.items.length ? st.items.map(function (r) {
      var l = left(r), pc = +r.cost ? Math.round(Math.min(+r.paid || 0, +r.cost) / +r.cost * 100) : 100;
      return '<div class="er-item' + (l ? '' : ' done') + '"><div class="top"><b>' + esc(r.what) + (r.who ? ' · ' + esc(r.who) : '') + '</b><span>' + (l ? 'Faltam ' + nis(l) + ' de ' + nis(r.cost) : 'Tudo pago ✓ ' + nis(r.cost)) + '</span></div>' +
        '<div class="er-bar"><i style="width:' + pc + '%"></i></div>' +
        '<div class="acts">' + (l ? '<input type="number" min="0" step="1" inputmode="numeric" placeholder="Valor pago" aria-label="Valor pago" data-in="' + r.id + '"><button type="button" data-pay="' + r.id + '">Registrar um pagamento</button><button type="button" data-full="' + r.id + '">Tudo pago</button>' : '') +
        '<button type="button" data-del="' + r.id + '">Excluir</button></div></div>';
    }).join('') : '<p class="er-empty">Ainda não há gastos. Adicione o primeiro acima.</p>';
    var d = parse(st.date), n = daysTo(), np = nowPh();
    $('hc-when').textContent = d ? (n > 0 ? 'Dias que faltam para a festa: ' + n + '. As datas que aparecem aqui são calculadas a partir do dia da festa.' : n === 0 ? 'Hoje é a festa, mazal tov!' : 'A festa já passou, mazal tov! Você pode apagar tudo e começar um novo evento.') : 'Informe acima a data da festa: as datas aparecerão aqui.';
    $('hc-phases').innerHTML = PH.map(function (p) {
      var ts = st.tasks.filter(function (x) { return x.ph === p[0]; }), dn = ts.filter(function (x) { return x.done; }).length;
      var when = d ? (p[2] ? 'Antes de ' + heb(new Date(d - p[2] * DAY)) : heb(d)) : '';
      return '<div class="er-phase' + (np === p[0] ? ' now' : '') + '"><h3>' + p[1] + (np === p[0] ? ' – agora' : '') + '<span>' + [when, ts.length ? dn + '/' + ts.length + ' feitas' : ''].filter(Boolean).join(' · ') + '</span></h3>' +
        (ts.length ? ts.map(function (x) {
          return '<label class="er-task' + (x.done ? ' done' : '') + '"><input type="checkbox" data-tk="' + x.id + '"' + (x.done ? ' checked' : '') + '><span class="tx">' + esc(x.what) + '</span><button type="button" data-tdel="' + x.id + '" aria-label="Excluir">✕</button></label>';
        }).join('') : '<p class="er-hint">Ainda não há tarefas aqui.</p>') + '</div>';
    }).join('');
    var openT = st.tasks.filter(function (x) { return !x.done; });
    $('hc-card').innerHTML = '<h3>' + esc(st.title || 'Preparativos da festa') + '</h3><p class="s2">' + (d ? 'Festa em ' + d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() + ' · ' : '') + 'Situação em ' + heb(new Date()) + '</p>' +
      '<table><thead><tr><th>Item</th><th>Fornecedor</th><th>Custo</th><th>Pago</th><th>Falta</th></tr></thead><tbody>' +
      st.items.map(function (r) { return '<tr><td class="rl">' + esc(r.what) + '</td><td>' + esc(r.who) + '</td><td>' + nis(r.cost) + '</td><td>' + nis(Math.min(+r.paid || 0, +r.cost || 0)) + '</td><td>' + nis(left(r)) + '</td></tr>'; }).join('') +
      '<tr><th>Total</th><th></th><th>' + nis(C) + '</th><th>' + nis(P) + '</th><th>' + nis(C - P) + '</th></tr></tbody></table>' +
      '<h4>O que ainda falta fazer</h4><table><tbody>' + PH.map(function (p) {
        var ts = openT.filter(function (x) { return x.ph === p[0]; }); if (!ts.length) return '';
        return '<tr><td class="rl">' + p[1] + '</td><td style="text-align:start">' + ts.map(function (x) { return '☐ ' + esc(x.what); }).join('<br>') + '</td></tr>';
      }).join('') + '</tbody></table><p class="ft">Mazal tov, e que tudo corra da melhor forma!</p>';
    text = '*' + (st.title || 'Preparativos da festa') + '*' + (d && n >= 0 ? '\nFaltam só ' + n + ' dia(s)' : '') + '\n\n*Dinheiro*\nTotal ' + nis(C) + ', pago ' + nis(P) + ', falta ' + nis(C - P) +
      st.items.filter(function (r) { return left(r); }).map(function (r) { return '\n• ' + r.what + (r.who ? ' (' + r.who + ')' : '') + ': faltam ' + nis(left(r)); }).join('') +
      (openT.length ? '\n\n*O que ainda falta fazer*' + PH.map(function (p) {
        var ts = openT.filter(function (x) { return x.ph === p[0]; }); return ts.length ? '\n_' + p[1] + '_\n' + ts.map(function (x) { return '☐ ' + x.what; }).join('\n') : '';
      }).join('') : '\n\nTodas as tarefas estão feitas ✓');
    $('hc-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { $('hc-title').value = st.title || ''; $('hc-date').value = st.date || ''; $('hc-budget').value = st.budget || ''; }
  ['title', 'date', 'budget'].forEach(function (k) {
    $('hc-' + k).addEventListener('input', function () { st[k] = k === 'budget' ? (+this.value || 0) : this.value.trim(); undemo(); save(); draw(); });
  });
  $('hc-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var what = $('hc-what').value.trim(), cost = +$('hc-cost').value, paid = +$('hc-paid').value || 0, msg = $('hc-msg');
    if (!what) { msg.textContent = 'Falta o item (por exemplo: fotógrafo).'; $('hc-what').focus(); return; }
    if (!(cost >= 0) || $('hc-cost').value === '') { msg.textContent = 'Falta o custo.'; $('hc-cost').focus(); return; }
    if (st.demo) { st.items = []; st.demo = 0; }
    st.items.push({ id: 'e' + Date.now(), what: what, who: $('hc-who').value.trim(), cost: cost, paid: Math.min(paid, cost) });
    ['hc-what', 'hc-who', 'hc-cost', 'hc-paid'].forEach(function (id) { $(id).value = ''; });
    save(); draw(); msg.textContent = 'Adicionado ✓'; used('add');
  });
  $('hc-tform').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = $('hc-task').value.trim(); if (!w) { $('hc-task').focus(); return; }
    st.tasks.push(t('k' + Date.now(), $('hc-phase').value, w)); $('hc-task').value = ''; undemo(); save(); draw(); used('task');
  });
  $('hc-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pay],[data-full],[data-del]'); if (!b) return;
    var id = b.getAttribute('data-pay') || b.getAttribute('data-full') || b.getAttribute('data-del'), r = null;
    st.items.forEach(function (x) { if (x.id === id) r = x; }); if (!r) return;
    if (b.hasAttribute('data-del')) { if (!confirm('Excluir "' + r.what + '"?')) return; st.items = st.items.filter(function (x) { return x !== r; }); }
    else if (b.hasAttribute('data-full')) { r.paid = +r.cost; used('pay'); }
    else { var inp = document.querySelector('[data-in="' + id + '"]'), v = +(inp && inp.value); if (!(v > 0)) { if (inp) inp.focus(); return; } r.paid = Math.min(+r.cost, (+r.paid || 0) + v); used('pay'); }
    undemo(); save(); draw();
  });
  $('hc-phases').addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-tk'); if (!id) return;
    st.tasks.forEach(function (x) { if (x.id === id) x.done = e.target.checked; }); undemo(); save(); draw(); used('done');
  });
  $('hc-phases').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tdel]'); if (!b) return; e.preventDefault();
    var id = b.getAttribute('data-tdel'); st.tasks = st.tasks.filter(function (x) { return x.id !== id; }); undemo(); save(); draw();
  });
  $('hc-demo-x').addEventListener('click', function () {
    st = { demo: 0, title: '', date: '', budget: 0, items: [], tasks: st.tasks.map(function (x) { return t(x.id, x.ph, x.what); }) };
    save(); fill(); draw();
  });
  $('hc-print').addEventListener('click', function () { used('print'); window.print(); });
  $('hc-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
