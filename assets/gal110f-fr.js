(function () {
  var ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  var TENS = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty' };
  function num(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function hour(t) { return Math.floor(t / 60) % 12 || 12; }
  function words(t) {
    var h = hour(t), m = t % 60;
    if (!m) return num(h) + " o'clock";
    var to = m > 30, k = to ? 60 - m : m, nx = to ? h % 12 + 1 : h;
    var x = k === 15 ? 'quarter' : k === 30 ? 'half' : num(k) + (k % 5 ? (k === 1 ? ' minute' : ' minutes') : '');
    return x + (to ? ' to ' : ' past ') + num(nx);
  }
  function digital(t) {
    var m = t % 60;
    return num(hour(t)) + (!m ? " o'clock" : m < 10 ? ' oh ' + num(m) : ' ' + num(m));
  }
  function fmt(t) { return hour(t) + ':' + ('0' + t % 60).slice(-2); }

  function clock(root) {
    var q = function (s) { return root.querySelector(s); };
    var range = q('#g110f-t'), score = q('.g110f-score'), right = 0, all = 0, answer;
    function show() {
      var t = +range.value;
      q('.g110f-clock .h').setAttribute('transform', 'rotate(' + t / 2 + ' 100 100)');
      q('.g110f-clock .m').setAttribute('transform', 'rotate(' + (t % 60) * 6 + ' 100 100)');
      q('.g110f-dig').textContent = fmt(t);
      q('.g110f-en').textContent = words(t);
      q('.g110f-en2').textContent = digital(t);
    }
    function ask() {
      var list = [];
      while (list.length < 3) { var v = Math.floor(Math.random() * 144) * 5; if (list.indexOf(v) < 0) list.push(v); }
      answer = list[Math.floor(Math.random() * 3)];
      q('.g110f-ask').textContent = words(answer);
      var box = q('.g110f-opts');
      box.textContent = '';
      list.forEach(function (v) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = fmt(v); b.dir = 'ltr';
        b.onclick = function () {
          if (answer === null) return;
          all++; if (v === answer) right++;
          score.textContent = (v === answer ? 'Bravo ! ' : 'Pas tout à fait, la réponse est ' + fmt(answer) + '. ') + 'Score : ' + right + ' sur ' + all;
          range.value = answer; answer = null; show();
        };
        box.appendChild(b);
      });
    }
    range.addEventListener('input', show);
    root.querySelectorAll('[data-add]').forEach(function (b) {
      b.onclick = function () { range.value = (+range.value + +b.dataset.add + 720) % 720; show(); };
    });
    q('.g110f-say').onclick = function () {
      if (!window.speechSynthesis) { this.textContent = 'La lecture audio n\'est pas disponible dans ce navigateur'; return; }
      var u = new SpeechSynthesisUtterance(words(+range.value));
      u.lang = 'en-US'; u.rate = 0.85;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    };
    q('.g110f-new').onclick = ask;
    show(); ask();
  }

  var GM = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
  var HM = ['Tichri', 'Hechvan', 'Kislev', 'Tevet', 'Chevat', 'Adar', 'Adar I', 'Adar II', 'Nissan', 'Iyar', 'Sivan', 'Tammouz', 'Av', 'Eloul'];
  var HEB = { Tishri: 0, Heshvan: 1, Kislev: 2, Tevet: 3, Shevat: 4, Adar: 5, 'Adar I': 6, 'Adar II': 7, Nisan: 8, Iyar: 9, Sivan: 10, Tamuz: 11, Av: 12, Elul: 13 };
  function hebrew(d) {
    var parts = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatToParts(d);
    var get = function (k) { return parts.filter(function (p) { return p.type === k; })[0].value; };
    return { m: HEB[get('month')], d: +get('day') };
  }
  var LET = ['', 'A', 'Bet', 'Guimel', 'Dalet', 'H', 'et le', 'Zayin', 'Het', 'Tet'];
  function hday(n) {
    if (n === 15) return '15';
    if (n === 16) return '16';
    var s = (n >= 30 ? 'Lamed' : n >= 20 ? 'Kaf' : n >= 10 ? 'Y' : '') + LET[n % 10];
    return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
  }
  function parse(line) {
    var r = line.match(/^(.*?)(?:\s*[,;\t]\s*|\s+)(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{4}|\d{2}))?(\s+ערב)?\s*$/);
    if (!r) return null;
    var name = r[1].trim(), d = +r[2], m = +r[3], y = r[4] ? +r[4] : 0;
    if (r[4] && r[4].length === 2) y += 2000;
    var date = new Date(Date.UTC(y || 2000, m - 1, d));
    if (!name || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
    return { name: name, d: d, m: m - 1, y: y, date: date, eve: !!r[5] };
  }

  function board(root) {
    var q = function (s) { return root.querySelector(s); };
    var el = function (tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
    function make() {
      var heb = q('#g110f-cal').value === 'h', age = q('#g110f-age').checked, bad = [], kids = [], seen = {}, same = false;
      q('#g110f-list').value.split('\n').forEach(function (line) {
        if (!line.trim()) return;
        var k = parse(line.trim());
        if (!k || (heb && !k.y)) { bad.push(line.trim()); return; }
        var key = k.m + '-' + k.d;
        if (seen[key]) same = true;
        seen[key] = 1;
        if (heb) {
          var h = hebrew(new Date(k.date.getTime() + (k.eve ? 864e5 : 0)));
          k.mi = h.m; k.di = h.d;
        } else { k.mi = k.m; k.di = k.d; }
        kids.push(k);
      });
      var box = q('.g110f-board'), grid = el('div', '', 'g110f-months');
      box.textContent = '';
      box.appendChild(el('h3', q('#g110f-title').value));
      (heb ? HM : GM).forEach(function (name, i) {
        var list = kids.filter(function (k) { return k.mi === i; }).sort(function (a, b) { return a.di - b.di; });
        if (heb && i >= 5 && i <= 7 && !list.length) return;
        var card = el('div', '', 'g110f-m'), ul = el('ul');
        card.appendChild(el('h4', name));
        list.forEach(function (k) {
          var t = (heb ? hday(k.di) : k.di) + ' · ' + k.name;
          if (age && k.y) t += ' (' + (new Date().getFullYear() - k.y) + ')';
          ul.appendChild(el('li', t));
        });
        card.appendChild(ul); grid.appendChild(card);
      });
      box.appendChild(grid);
      var msg = 'Le calendrier compte ' + kids.length + ' prénoms.';
      if (same) msg += ' Au moins deux sont nés le même jour de l\'année !';
      if (bad.length) msg += ' non lus (vérifiez la date' + (heb ? ' y compris l\'année' : '') + '): ' + bad.join(' | ');
      q('.g110f-msg').textContent = msg;
    }
    q('.g110f-make').onclick = make;
    q('.g110f-print').onclick = function () {
      make();
      document.body.classList.add('g110f-printing');
      window.print();
    };
    window.addEventListener('afterprint', function () { document.body.classList.remove('g110f-printing'); });
    make();
  }

  var c = document.querySelector('[data-calc="clock"]'), b = document.querySelector('[data-calc="bd"]');
  if (c) clock(c);
  if (b) board(b);
})();
