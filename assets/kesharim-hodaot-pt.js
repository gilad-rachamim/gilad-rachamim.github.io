// הודעות מוכנות: מצבים × נוסחים, עם מילוי שם ({n}). שליחה בווטסאפ או העתקה. הבחירה האחרונה נשמרת בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('hd-msgs');
  if (!box) return;
  var KEY = 'kelim-hodaot';
  var M = [
    ['late', 'Atraso', [
      'Olá{ ,n}, vou me atrasar um pouco; chego em cerca de quinze minutos. Desculpe a espera 🙏',
      '{n}, só para avisar: vou me atrasar alguns minutos. Já estou a caminho!',
      'Olá{ ,n}, tive um contratempo e vou chegar com cerca de meia hora de atraso. Se não for conveniente, podemos marcar outro horário. Mil desculpas.']],
    ['cancel', 'Cancelar ou adiar', [
      'Olá{ ,n}, sinto muito, mas hoje não vou conseguir ir. Podemos marcar outro dia esta semana?',
      '{n}, infelizmente preciso cancelar o que tínhamos combinado e lamento muito. Quando podemos nos encontrar de novo?',
      'Olá{ ,n}, surgiu um imprevisto que não posso adiar. Desculpe avisar tão em cima da hora. Com prazer marcamos outro encontro quando for melhor para você.']],
    ['yes', 'Confirmar', [
      'Olá{ ,n}, com prazer iremos! Obrigado pelo convite 😊',
      '{n}, confirmamos nossa presença; estaremos lá, com a ajuda de Deus. Esperamos você com alegria!',
      'Muito obrigado pelo convite{ ,n}. Infelizmente não poderemos ir, mas compartilhamos sua alegria e enviamos nossos melhores votos.']],
    ['thanks', 'Obrigado', [
      'Olá{ ,n}, queria agradecer de todo coração. Você me ajudou de verdade ❤',
      '{n}, muitíssimo obrigado! Não é algo que se dá por certo. Se precisar de qualquer coisa, estou aqui.',
      'Obrigado{ ,n} por uma noite tão agradável. Foi um verdadeiro prazer; nos vemos em breve em ocasiões alegres 🙂']],
    ['shalom', 'Dar notícias', [
      'Olá{ ,n}, quanto tempo! Hoje pensei em você e quis saber como está 🙂',
      '{n}, como você está? Sinto saudades. Que tal conversarmos esta semana, ou tomarmos um café?',
      'Olá{ ,n}, só queria dizer que penso em você. Espero que esteja tudo bem.']],
    ['refua', 'Refuá shlemá', [
      'Olá{ ,n}, soube que você não está se sentindo bem. Desejo a você refuá shlemá, uma pronta recuperação 🙏 Precisa de alguma coisa?',
      '{n}, pensamos em você e rezamos pela sua saúde. Se pudermos ajudar (compras, traslados, crianças), é só nos avisar.',
      'Refuá shlemá{ ,n}! Que você recupere logo todas as suas forças. Estou aqui para o que precisar.']],
    ['nichum', 'Condolências', [
      '{n}, compartilho sua dor de todo coração. Hamakom yenachem etchem betoch she\'ar avelei Tsion vIrushalayim.',
      'Olá{ ,n}, fiquei sabendo da notícia e lamento profundamente. Estou aqui para o que precisar, a qualquer hora.',
      '{n}, faltam-me palavras. Penso em você e na sua família. Que Deus os console e que não conheçam mais dores.']],
    ['mazal', 'Mazal tov', [
      'Mazal tov{ ,n}! Que grande alegria; que traga muita felicidade a vocês 🎉',
      '{n}, mazal tov de todo coração! Nos alegramos com vocês ❤',
      'Mazal tov{ ,n}! Que tudo corra da melhor maneira e que só ouçamos boas notícias.']],
    ['sorry', 'Desculpas', [
      'Olá{ ,n}, sinto que ofendi você e de verdade não foi a minha intenção. Peço desculpas. Importa-me que esteja tudo bem entre nós.',
      '{n}, errei e peço desculpas. Gostaria de conversar sobre isso quando for melhor para você.']],
    ['ezra', 'Pedir ajuda', [
      'Olá{ ,n}, preciso pedir um pequeno favor, e se não puder, não tem problema: você poderia me ajudar esta semana?',
      '{n}, não gosto de pedir, mas preciso de um pouco de ajuda. Você teria alguns minutos para conversarmos sobre isso?']]
  ];
  var st = { k: 'late', n: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // {n} = השם; {,n} = ", השם"; { ,n} = " השם". בלי שם: כולם נעלמים, ו-{n} בתחילת משפט הופך ל"היי".
  function fill(t, n) {
    n = (n || '').trim();
    if (!n) return t.replace(/^\{n\}, /, 'Olá, ').replace(/\{n\}, /g, '').replace(/\{,n\}|\{ ,n\}|\{n\}/g, '');
    return t.replace(/\{,n\}/g, ', ' + n).replace(/\{ ,n\}/g, ' ' + n).replace(/\{n\}/g, n);
  }
  $('hd-name').value = st.n || '';
  function draw() {
    $('hd-tabs').innerHTML = M.map(function (m) { return '<button type="button" role="tab" data-k="' + m[0] + '" aria-selected="' + (m[0] === st.k) + '">' + m[1] + '</button>'; }).join('');
    var m = M.filter(function (x) { return x[0] === st.k; })[0] || M[0];
    box.innerHTML = m[2].map(function (t, i) {
      var txt = fill(t, st.n);
      return '<div class="hd-msg"><p>' + esc(txt) + '</p><div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" data-i="' + i + '" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Enviar</a><button class="btn btn-line btn-sm" type="button" data-copy="' + i + '">Copiar</button></div></div>';
    }).join('');
  }
  $('hd-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.k = b.getAttribute('data-k'); save(); draw(); });
  $('hd-name').addEventListener('input', function () { st.n = this.value; save(); draw(); });
  box.addEventListener('click', function (e) {
    var c = e.target.closest('[data-copy]');
    if (c) {
      var p = c.closest('.hd-msg').querySelector('p').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(p) : Promise.reject()).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 1800); }).catch(function () {});
    }
    var a = e.target.closest('[data-i]');
    if ((a || c) && window.toolUsed) window.toolUsed('kesharim_hodaot', { how: a ? 'wa' : 'copy', kind: st.k });
  });
  draw();
})();
