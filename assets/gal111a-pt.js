/* גל 111א: חיפוש זכר/נקבה ואיות באנגלית. הכול רץ בדפדפן. */
(function () {
  var root = document.querySelector('[data-g111a]');
  if (!root) return;
  var data = JSON.parse(root.querySelector('.g111a-data').textContent);
  var form = root.querySelector('.g111a-form'), q = root.querySelector('#g111a-q'), res = root.querySelector('.g111a-res');

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function clean(s) {
    return s.replace(/[\u0591-\u05C7]/g, '').replace(/[״“”]/g, '"').replace(/[׳’]/g, "'").replace(/\s+/g, ' ').trim();
  }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function genderOf(w) {
    if (has(data.alias, w)) w = data.alias[w];
    if (has(data.ac, w)) return { w: w, g: data.ac[w][0], note: data.ac[w][1], ex: data.ac[w][2], src: 'Segundo a Academia da Língua Hebraica' };
    var z = data.z.indexOf(w) > -1;
    if (!z && data.n.indexOf(w) < 0) return null;
    return { w: w, g: z ? 'Masculino' : 'Feminino', ex: ['Um ' + w + (z ? ' esta' : ' esta')], src: 'Comparada com o Wiktionary' };
  }
  function gender(w) {
    var r = genderOf(w) || (w.charAt(0) === 'Um ' ? genderOf(w.slice(1)) : null);
    if (!r) {
      res.append(el('p', w, 'g111a-word'), el('p', 'Esta palavra não está no nosso banco de dados verificado, então não fazemos suposições. Consulte um dicionário ou o site da Academia da Língua Hebraica.'));
      return;
    }
    res.append(el('p', r.w, 'g111a-word'), el('p', r.g, 'g111a-big'));
    if (r.note) res.append(el('p', r.note));
    res.append(el('p', 'Veja como se pronuncia: ' + r.ex.join(' · ')), el('p', r.src, 'g111a-sub'));
  }

  var MAP = { 'C': 'g', 'D': 'd', 'Z': 'z', 'C': 'ch', 'Tet': 't', 'L': 'l', 'M': 'm', 'ם': 'm', 'N': 'n', 'ן': 'n', 'Samekh': 's', 'N': 'tz', 'ץ': 'tz', 'K': 'k', 'Resh': 'r', 'S': 'sh', 'T': 't', 'ך': 'ch', 'ף': 'f' };
  var GERESH = { 'C': 'j', 'Z': 'zh', 'N': 'ch', 'ץ': 'ch', 'T': 'th' };
  function draft(word) {
    var out = [], i, c, first, last, s, v;
    for (i = 0; i < word.length; i++) {
      c = word.charAt(i); first = i === 0; last = i === word.length - 1; s = ''; v = false;
      if (word.charAt(i + 1) === "'" && GERESH[c]) { out.push({ s: GERESH[c] }); i++; continue; }
      if (c === 'U' || c === 'A') { s = 'a'; v = true; }
      else if (c === 'No ') s = first ? 'b' : 'v';
      else if (c === 'Kaf') s = first ? 'k' : 'ch';
      else if (c === 'Pe') s = first ? 'p' : 'f';
      else if (c === 'e') {
        if (word.charAt(i + 1) === 'e') { s = 'v'; i++; } else if (first) s = 'v'; else { s = 'o'; v = true; }
      } else if (c === 'Y') {
        if (word.charAt(i + 1) === 'Y') { s = 'y'; i++; } else if (first) s = 'y'; else { s = 'i'; v = true; }
      } else if (c === 'Um ') { if (last && !first) { s = 'a'; v = true; } else s = 'h'; }
      else s = MAP[c] || '';
      if (s) out.push({ s: s, v: v });
    }
    var t = '';
    for (i = 0; i < out.length; i++) {
      var cur = out[i], prev = out[i - 1];
      if (prev && prev.v && cur.v && prev.s === cur.s) continue;
      if (prev && !prev.v && !cur.v) t += 'a';
      t += cur.s;
    }
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function spellings(list) {
    var ul = el('ul', '', 'g111a-spell');
    list.forEach(function (s) {
      var li = el('li'), sp = el('span', s), b = el('button', 'Copiar', 'btn btn-line g111a-copy');
      sp.dir = 'ltr'; sp.lang = 'en'; b.type = 'button';
      li.append(sp, b); ul.append(li);
    });
    return ul;
  }
  function known(w) {
    if (!has(data.d, w)) return false;
    data.d[w].forEach(function (e) { res.append(el('p', e[0], 'g111a-sub'), spellings(e[1])); });
    return true;
  }
  function guess(w) {
    var a = draft(w), list = [a];
    if (/ch/i.test(a)) list.push(a.replace(/ch/g, 'h').replace(/Ch/g, 'H'));
    if (/tz/i.test(a)) list.push(a.replace(/tz/g, 'ts').replace(/Tz/g, 'Ts'));
    res.append(el('p', 'Rascunho automático. As marcas de vogais são uma estimativa, então confira antes de usar:', 'g111a-sub'), spellings(list));
  }
  function english(w) {
    res.append(el('p', w, 'g111a-word'));
    if (known(w)) return;
    w.split(/[ -]/).forEach(function (part) {
      if (!part) return;
      if (part !== w) res.append(el('p', part, 'g111a-word'));
      if (!known(part)) guess(part);
    });
  }

  function search() {
    var w = clean(q.value);
    res.textContent = '';
    if (!/[א-ת]/.test(w)) { res.append(el('p', 'Digite em hebraico na caixa.')); return; }
    w = w.replace(/[^א-ת"' -]/g, '').trim();
    (data.kind === 'gender' ? gender : english)(w);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); search();
    if (window.gtag) window.gtag('event', 'tool_use', { tool: document.body.dataset.tool });
  });
  root.addEventListener('click', function (e) {
    var chip = e.target.closest('.g111a-chip'), copy = e.target.closest('.g111a-copy');
    if (chip) { q.value = chip.textContent; search(); }
    if (copy && navigator.clipboard) {
      navigator.clipboard.writeText(copy.previousElementSibling.textContent).then(function () {
        copy.textContent = 'Copiado';
        setTimeout(function () { copy.textContent = 'Copiar'; }, 1500);
      });
    }
  });
})();
