/* גל 41: בדיקת פיקסלים, זכוכית מגדלת, מספרים למילים, מחשבון טיפים */
(function () {
  'use strict';

  /* ---------- מספרים למילים ---------- */
  var FEM = ['', 'achat', 'shtayim', 'shalosh', 'quatro', 'chamesh', 'Regozijou-se', 'sete', 'oito', 'nove', 'eser',
    'onze', 'doze', 'treze', 'quatorze', 'chamesh esreh', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  var MAS = ['', 'echad', 'shnayim', 'Três', 'quatro', 'chamisha', 'seis', 'sete', 'oito', 'nove', 'asara',
    'onze', 'doze', 'treze', 'quatorze', 'chamisha asar', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  var TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  var HUND = ['', 'me\'ah', 'matayim', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  var KILO = { 3: 'três', 4: 'quatro', 5: 'cinco', 6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez' };

  function parts(n, forms) { // 1..999
    var out = [], h = Math.floor(n / 100), r = n % 100;
    if (h) out.push(HUND[h]);
    if (r >= 20) { out.push(TENS[Math.floor(r / 10)]); if (r % 10) out.push(forms[r % 10]); }
    else if (r) out.push(forms[r]);
    return out;
  }
  function join(list) {
    if (list.length > 1) list[list.length - 1] = 'e' + list[list.length - 1];
    return list.join(' ');
  }
  function toWords(n, gender) { // n: מספר שלם 0..999999999999
    if (n === 0) return 'zero';
    var groups = [], scales = [[1e9, 'bilhão'], [1e6, 'milyon']];
    scales.forEach(function (s) {
      var g = Math.floor(n / s[0]); n = n % s[0];
      if (!g) return;
      if (g === 1) groups.push({ t: s[1], single: true });
      else if (g === 2) groups.push({ t: 'dois ' + s[1], single: true });
      else { var ps = parts(g, MAS); groups.push({ single: ps.length === 1, t: join(ps) + ' ' + s[1] }); }
    });
    var k = Math.floor(n / 1000); n = n % 1000;
    if (k === 1) groups.push({ t: 'elef', single: true });
    else if (k === 2) groups.push({ t: 'alpayim', single: true });
    else if (k >= 3 && k <= 10) groups.push({ t: KILO[k] + ' mil', single: true });
    else if (k) { var pk = parts(k, MAS); groups.push({ single: pk.length === 1, t: join(pk) + ' mil' }); }
    if (n) { var pn = parts(n, gender === 'm' ? MAS : FEM); groups.push({ single: pn.length === 1, t: join(pn) }); }
    var last = groups[groups.length - 1];
    if (groups.length > 1 && last.single) last.t = 'e' + last.t;
    return groups.map(function (g) { return g.t; }).join(' ');
  }
  function shekels(sh, ag) {
    var s = sh === 1 ? 'um shekel' : sh === 2 ? 'dois shekels' : sh ? toWords(sh, 'm') + ' shekels' : '';
    var a = ag === 1 ? 'uma agorá' : ag === 2 ? 'duas agorot' : ag ? toWords(ag, 'f') + ' agorot' : '';
    if (s && a) return s + ' e ' + a;
    return s || a || 'zero shekels';
  }
  function convert(raw, mode, only) {
    var t = String(raw).replace(/[,\s₪]/g, '');
    var m = /^(-?)(\d{1,12})(?:\.(\d{0,2}))?$/.exec(t);
    if (!m) return { err: t ? 'Digite um número em algarismos, com até 12 dígitos antes da vírgula e até 2 depois dela.' : '' };
    var whole = +m[2], frac = m[3] ? +(m[3] + '0').slice(0, 2) : 0, text;
    if (mode === 'shekel') text = shekels(whole, frac) + (only ? ' apenas' : '');
    else if (frac) return { err: 'Agorot e a vírgula decimal funcionam apenas com a opção "Shekels".' };
    else text = toWords(whole, mode);
    return { text: (m[1] && (whole || frac) ? 'menos ' : '') + text };
  }

  function tipCalc(bill, pct, people, round) {
    var tip = bill * pct / 100, total = bill + tip, each = total / people;
    if (round) { each = Math.ceil(each - 1e-9); total = each * people; tip = total - bill; }
    return { tip: tip, total: total, each: each };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { toWords: toWords, convert: convert, tipCalc: tipCalc };
  if (typeof document === 'undefined') return;
  var root = document.querySelector('[data-g41]');
  if (!root) return;

  function $(s) { return root.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function say(t) { var e = $('[data-g41-status]'); if (e) e.textContent = t; }
  function press(list, on) { list.forEach(function (x) { x.setAttribute('aria-pressed', x === on ? 'true' : 'false'); }); }
  function copy(text) {
    function old() {
      var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); say(ok ? 'Copiado ✔' : 'Não foi possível copiar. Selecione o texto e copie manualmente.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Copiado ✔'); }, old);
    else old();
  }

  var init = {
    words: function () {
      var mode = 'shekel', input = $('[data-g41-n]'), only = $('[data-g41-only]'), out = $('[data-g41-out]');
      function render() {
        var r = convert(input.value, mode, only.checked);
        out.textContent = r.text || ''; say(r.err || '');
      }
      input.addEventListener('input', render); only.addEventListener('change', render);
      $$('[data-g41-mode]').forEach(function (b) {
        b.addEventListener('click', function () { mode = b.getAttribute('data-g41-mode'); press($$('[data-g41-mode]'), b); render(); });
      });
      $('[data-g41-copy]').addEventListener('click', function () { if (out.textContent) copy(out.textContent); else say('Digite um número primeiro.'); });
      $('[data-g41-clear]').addEventListener('click', function () { input.value = ''; render(); input.focus(); });
      render();
    },

    tips: function () {
      var pct = 12, bill = $('[data-g41-bill]'), people = $('[data-g41-people]'), own = $('[data-g41-own]'), round = $('[data-g41-round]'), last = '';
      function money(n) { return n.toFixed(2) + ' ₪'; }
      function render() {
        var sum = Math.max(0, parseFloat(bill.value) || 0), n = Math.max(1, Math.floor(parseFloat(people.value) || 1));
        var p = own.value === '' ? pct : Math.max(0, parseFloat(own.value) || 0);
        var r = tipCalc(sum, p, n, round.checked);
        $('[data-g41-tipv]').textContent = money(r.tip);
        $('[data-g41-total]').textContent = money(r.total);
        $('[data-g41-each]').textContent = money(r.each);
        last = 'Conta: ' + money(sum) + '\nGorjeta: ' + money(r.tip) + '\nTotal: ' + money(r.total) + '\nCada pessoa (' + n + '): ' + money(r.each);
        say('');
      }
      [bill, people, own].forEach(function (x) { x.addEventListener('input', function () { if (x === own) press($$('[data-g41-pct]'), own.value === '' ? $('[data-g41-pct="' + pct + '"]') : null); render(); }); });
      round.addEventListener('change', render);
      $$('[data-g41-pct]').forEach(function (b) {
        b.addEventListener('click', function () { pct = +b.getAttribute('data-g41-pct'); own.value = ''; press($$('[data-g41-pct]'), b); render(); });
      });
      $('[data-g41-send]').addEventListener('click', function () { copy(last); });
      render();
    },

    pixels: function () {
      var COLORS = [['#ffffff', 'Branco'], ['#000000', 'Preto'], ['#ff0000', 'Vermelho'], ['#00ff00', 'Verde'], ['#0000ff', 'Azul']];
      var screen = $('[data-g41-screen]'), tip = $('[data-g41-tip]'), flash = $('[data-g41-flash]'), i = 0, hide, timer, stopAt;
      document.body.appendChild(screen); document.body.appendChild(flash);
      function paint() {
        screen.style.background = COLORS[i][0];
        tip.textContent = COLORS[i][1] + ' · Toque para a próxima cor';
        screen.classList.remove('quiet'); clearTimeout(hide);
        hide = setTimeout(function () { screen.classList.add('quiet'); }, 2200);
      }
      function open(n) {
        i = n; screen.hidden = false; document.documentElement.style.overflow = 'hidden'; paint(); screen.focus();
        if (screen.requestFullscreen) screen.requestFullscreen().catch(function () {});
      }
      function close() {
        screen.hidden = true; clearTimeout(hide); document.documentElement.style.overflow = '';
        if (document.fullscreenElement) document.exitFullscreen();
        say('A verificação terminou. Você viu algum ponto? Marque onde e verifique de novo depois de limpar.');
      }
      function step(d) { i = (i + d + COLORS.length) % COLORS.length; paint(); }
      $('[data-g41-test]').addEventListener('click', function () { open(0); });
      $$('[data-g41-color]').forEach(function (b) { b.addEventListener('click', function () { open(+b.getAttribute('data-g41-color')); }); });
      screen.addEventListener('click', function (e) { if (e.target.closest('[data-g41-exit]')) close(); else step(1); });
      document.addEventListener('keydown', function (e) {
        if (screen.hidden) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowRight') step(-1);
      });
      document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && !screen.hidden) close(); });

      function stop() { cancelAnimationFrame(timer); clearTimeout(stopAt); flash.hidden = true; }
      function run() {
        flash.style.background = 'rgb(' + [0, 0, 0].map(function () { return Math.random() < 0.5 ? 0 : 255; }).join(',') + ')';
        timer = requestAnimationFrame(run);
      }
      $('[data-g41-fix]').addEventListener('click', function () {
        if (!$('[data-g41-ok]').checked) { say('Primeiro confirme que você leu o aviso.'); return; }
        stop(); flash.hidden = false; run(); stopAt = setTimeout(function () { stop(); say('Passaram-se 10 minutos. Verifique o ponto.'); }, 600000);
        say('Arraste o quadrado até o ponto. Você pode parar a qualquer momento.');
      });
      $('[data-g41-stop]').addEventListener('click', function () { stop(); say('O quadrado parou.'); });
      flash.querySelector('[data-g41-close]').addEventListener('click', function () { stop(); say('O quadrado parou.'); });
      var drag = null;
      flash.addEventListener('pointerdown', function (e) {
        if (e.target !== flash) return;
        var r = flash.getBoundingClientRect(); drag = [e.clientX - r.left, e.clientY - r.top]; flash.setPointerCapture(e.pointerId);
      });
      flash.addEventListener('pointermove', function (e) {
        if (!drag) return;
        flash.style.left = (e.clientX - drag[0]) + 'px'; flash.style.top = (e.clientY - drag[1]) + 'px';
      });
      flash.addEventListener('pointerup', function () { drag = null; });
    },

    magnifier: function () {
      var view = $('[data-g41-view]'), video = $('[data-g41-video]'), canvas = $('[data-g41-canvas]'), zoom = $('[data-g41-zoom]');
      var freeze = $('[data-g41-freeze]'), torch = $('[data-g41-torch]'), stream = null, pending = false, pan = [0, 0], drag = null, filters = {};
      function look() {
        var z = +zoom.value;
        var max = [view.clientWidth * (z - 1) / 2, view.clientHeight * (z - 1) / 2];
        pan = pan.map(function (v, i) { return Math.max(-max[i], Math.min(max[i], v)); });
        var t = 'translate(' + pan[0] + 'px,' + pan[1] + 'px) scale(' + z + ')';
        var f = (filters.contrast ? 'contrast(2.2) ' : '') + (filters.invert ? 'invert(1) ' : '') + (filters.gray ? 'grayscale(1)' : '');
        [video, canvas].forEach(function (el) { el.style.transform = t; el.style.filter = f; });
        $('[data-g41-zoomv]').textContent = '×' + z;
      }
      function frozen(on) {
        freeze.setAttribute('aria-pressed', on ? 'true' : 'false');
        freeze.textContent = on ? '▶️ Retomar câmera' : '⏸️ Congelar imagem';
        canvas.hidden = !on; video.hidden = on;
      }
      function off() {
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        stream = null; video.srcObject = null; torch.setAttribute('aria-pressed', 'false');
      }
      $('[data-g41-cam]').addEventListener('click', function () {
        if (pending || stream) return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say('Seu navegador não permite acesso à câmera. Você pode escolher "Tirar ou escolher uma foto".'); return; }
        pending = true; say('Solicitando permissão da câmera…');
        navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).then(function (s) {
          pending = false; stream = s; frozen(false); view.hidden = false; video.srcObject = s;
          var pl = video.play(); if (pl && pl.catch) pl.catch(function () {});
          look(); say('Aproxime-se do texto. Você pode arrastar a imagem.');
        }, function () { pending = false; say('A câmera não abriu. Permita o acesso nas configurações do navegador ou escolha "Tirar ou escolher uma foto".'); });
      });
      function draw(src, w, h) { canvas.width = w; canvas.height = h; canvas.getContext('2d').drawImage(src, 0, 0, w, h); }
      freeze.addEventListener('click', function () {
        if (freeze.getAttribute('aria-pressed') === 'true') {
          if (stream) { frozen(false); say(''); } else say('A câmera está desligada. Toque em "Ligar lupa".');
          return;
        }
        if (!stream || !video.videoWidth) { say('Ligue a câmera primeiro.'); return; }
        draw(video, video.videoWidth, video.videoHeight); frozen(true); say('A imagem está congelada.');
      });
      torch.addEventListener('click', function () {
        var track = stream && stream.getVideoTracks()[0];
        if (!track) { say('Ligue a câmera primeiro.'); return; }
        var caps = track.getCapabilities ? track.getCapabilities() : {};
        if (!caps.torch) { say('Seu navegador ou dispositivo não permite ligar a lanterna daqui.'); return; }
        var on = torch.getAttribute('aria-pressed') !== 'true';
        track.applyConstraints({ advanced: [{ torch: on }] }).then(function () { torch.setAttribute('aria-pressed', on ? 'true' : 'false'); }, function () { say('A lanterna não ligou.'); });
      });
      $$('[data-g41-filter]').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.getAttribute('data-g41-filter'); filters[k] = !filters[k]; b.setAttribute('aria-pressed', filters[k] ? 'true' : 'false'); look();
        });
      });
      $('[data-g41-off]').addEventListener('click', function () { off(); view.hidden = true; frozen(false); say('A câmera está desligada.'); });
      $('[data-g41-file]').addEventListener('change', function (e) {
        var file = e.target.files[0]; if (!file) return;
        var img = new Image(), url = URL.createObjectURL(file);
        img.onload = function () {
          var k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
          off(); draw(img, Math.round(img.naturalWidth * k), Math.round(img.naturalHeight * k)); URL.revokeObjectURL(url);
          view.hidden = false; pan = [0, 0]; frozen(true); look(); say('A imagem está exibida. Arraste para se mover por ela.');
        };
        img.onerror = function () { URL.revokeObjectURL(url); say('Não foi possível abrir a imagem.'); };
        img.src = url; e.target.value = '';
      });
      zoom.addEventListener('input', look);
      view.addEventListener('pointerdown', function (e) { drag = [e.clientX - pan[0], e.clientY - pan[1]]; view.setPointerCapture(e.pointerId); });
      view.addEventListener('pointermove', function (e) { if (drag) { pan = [e.clientX - drag[0], e.clientY - drag[1]]; look(); } });
      view.addEventListener('pointerup', function () { drag = null; });
      view.addEventListener('pointercancel', function () { drag = null; });
      window.addEventListener('pagehide', off);
      look();
    }
  };
  var kind = root.getAttribute('data-g41');
  if (init[kind]) init[kind]();
})();
