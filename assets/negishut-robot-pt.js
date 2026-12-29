/* אני לא רובוט: אשף, תרגול ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var out = $('nr-out');
  if (!out) return;

  /* ---------- א. אשף ---------- */
  var Core = window.NegishutRobotCore;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var lastText = '';
  function steps(dev, sit) {
    var s = Core.steps(dev, sit);
    var h = '<h3>' + esc(s.title) + '</h3><p>Dispositivo: ' + esc(s.device) + '.</p><ol>';
    for (var i = 0; i < s.items.length; i++) h += '<li>' + esc(s.items[i]) + '</li>';
    h += '</ol>';
    if (s.extra) h += '<h3>Uma dica da Apple que poupa verificações</h3><p>' + esc(s.extra) + '</p>';
    h += '<p><button type="button" class="btn btn-line" id="nr-say">Ler os passos em voz alta</button> <button type="button" class="btn btn-line" id="nr-stop" hidden>Parar a leitura</button></p>';
    lastText = s.title + '. ' + s.items.map(function (x, i) { return 'Passo ' + (i + 1) + '. ' + x; }).join(' ') + (s.extra ? ' ' + s.extra : '');
    return h;
  }

  function wiz(move) {
    var d = document.querySelector('input[name=nr-dev]:checked');
    var s = document.querySelector('input[name=nr-sit]:checked');
    if (!d || !s) return;
    out.innerHTML = steps(d.value, s.value);
    bindSay();
    if (move) out.focus();
  }
  /* הקראת הצעדים בקול המכשיר (עברית), עם כפתור עצירה. לקורא מסך יש את הרשימה כטקסט, וזה לשאר האנשים. */
  function bindSay() {
    var go = $('nr-say'), stop = $('nr-stop');
    if (!go) return;
    if (!('speechSynthesis' in window)) { go.hidden = true; return; }
    function end() { stop.hidden = true; go.hidden = false; }
    go.addEventListener('click', function () {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(lastText);
      u.lang = 'pt-BR';
      u.onend = u.onerror = end;
      window.speechSynthesis.speak(u);
      go.hidden = true; stop.hidden = false; stop.focus();
    });
    stop.addEventListener('click', function () { window.speechSynthesis.cancel(); end(); go.focus(); });
  }
  var radios = document.querySelectorAll('input[name=nr-dev],input[name=nr-sit]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { wiz(false); });
  }

  /* ---------- ב. תרגול ---------- */
  var cb = $('nr-cb');
  function toggleCb() {
    var on = cb.getAttribute('aria-checked') === 'true';
    cb.setAttribute('aria-checked', on ? 'false' : 'true');
    $('nr-pr-msg').className = 'nr-msg ok';
    $('nr-pr-msg').textContent = on ? 'A caixa não está marcada' : 'A caixa está marcada. É só uma prática.';
  }
  cb.addEventListener('click', toggleCb);
  cb.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); toggleCb(); }
  });

  var code = '';
  function newCode() {
    var a = new Uint32Array(4), s = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < 4; i++) s += (a[i] % 10);
    code = s;
    $('nr-show').textContent = s.split('').join(' ');
    $('nr-ans').value = '';
  }
  function speak() {
    var msg = $('nr-pr-msg');
    if (!('speechSynthesis' in window)) {
      msg.className = 'nr-msg bad';
      msg.textContent = 'Este navegador não lê em voz alta. Abra a seção «Não tenho som» para ver os dígitos.';
      return;
    }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(code.split('').join(', '));
    u.lang = 'pt-BR';
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  }
  $('nr-play').addEventListener('click', speak);
  $('nr-new').addEventListener('click', function () {
    newCode();
    $('nr-pr-msg').className = 'nr-msg';
    $('nr-pr-msg').textContent = 'Há um novo desafio pronto. Clique em Reproduzir.';
    $('nr-ans').focus();
  });
  $('nr-ans').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); verify(); }
    if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); speak(); }
  });
  $('nr-ans').addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
  });
  function verify() {
    var m = $('nr-pr-msg'), v = $('nr-ans').value;
    if (v === code) {
      m.className = 'nr-msg ok';
      m.textContent = 'Correto. Você concluiu a prática. Em um site real, isso marcaria a caixa.';
    } else {
      m.className = 'nr-msg bad';
      m.textContent = 'Incorreto. Não tem problema; aqui está um novo desafio. Clique em Reproduzir.';
      newCode();
    }
  }
  $('nr-verify').addEventListener('click', verify);
  newCode();

  /* ---------- ג. מכתב ---------- */
  var WHAT = {
    img: 'o site exige uma verificação selecionando imagens e não há nenhuma alternativa que funcione com leitor de tela',
    aud: 'o desafio de áudio da verificação está bloqueado ou não funciona, e não consigo continuar',
    slid: 'o site exige uma verificação arrastando uma peça ou girando uma imagem, algo impossível de fazer sem enxergar',
    loop: 'a verificação se repete sem parar e não me deixa continuar'
  };
  function letter() {
    var site = $('nr-site').value.trim() || '[nome do site]';
    var name = $('nr-name').value.trim();
    var t = 'Bom dia:\n\n' +
      'Sou uma pessoa cega e uso leitor de tela. Tentei usar o site «' + site + '» e me deparei com um problema: ' + WHAT[$('nr-what').value] + '.\n\n' +
      'Por isso, não consigo concluir o procedimento por conta própria.\n\n' +
      'Solicito:\n' +
      '1. Uma alternativa acessível à verificação, por exemplo um desafio de áudio que funcione ou uma verificação não visual.\n' +
      '2. Enquanto não existir uma alternativa, um canal humano para concluir o procedimento, por exemplo por telefone.\n' +
      '3. Confirmação de recebimento e aviso da data em que será corrigido.\n\n' +
      'Um site aberto ao público deve ser acessível segundo a norma israelense 5568, e a declaração de acessibilidade inclui os dados do coordenador de acessibilidade; por isso escrevo-lhes.\n\n' +
      'Desde já, agradeço sua ajuda.\n' + (name || '[nome]');
    $('nr-letter').value = t;
    var enc = encodeURIComponent(t);
    $('nr-mail').href = 'mailto:?subject=' + encodeURIComponent('Solicitação de uma alternativa acessível à verificação do site') + '&body=' + enc;
    $('nr-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['nr-site', 'nr-what', 'nr-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('nr-letter').addEventListener('input', function () {
    var enc = encodeURIComponent(this.value);
    $('nr-mail').href = 'mailto:?subject=' + encodeURIComponent('Solicitação de uma alternativa acessível à verificação do site') + '&body=' + enc;
    $('nr-wa').href = 'https://wa.me/?text=' + enc;
  });
  $('nr-copy').addEventListener('click', function () {
    var m = $('nr-lt-msg'), ta = $('nr-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = 'A carta foi copiada.'; }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = 'A cópia automática não funcionou. O texto está selecionado; pressione Ctrl+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
