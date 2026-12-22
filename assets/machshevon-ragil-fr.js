// מחשבון רגיל – מיזם הכלים (/limudim/machshevon-ragil/). בלי שרת: הסרט והזיכרון נשמרים רק במכשיר.
// החלק הראשון הוא מנוע טהור (נבדק ב-node), החלק השני מחבר אותו לדף. מוטמע בדף (inline-js) כדי שיעבוד גם כשהאינטרנט נותק.
(function () {
  'use strict';
  var MAX_DIGITS = 15, MAX_TAPE = 50, STORE = 'machshevon-ragil';
  var OPS = { '+': 1, '−': 1, '×': 1, '÷': 1 };

  function clean(n) {
    if (!isFinite(n)) return NaN;
    var r = Number(n.toPrecision(12));
    return r === 0 ? 0 : r;
  }
  // tokens: מספרים (מחרוזות, אולי עם % בסוף) ופעולות לסירוגין. כפל וחילוק לפני חיבור וחיסור.
  // אחוז כמו במחשבון בטלפון: 200 + 10% = 220, 200 − 10% = 180, 200 × 10% = 20, 50% = 0.5
  function evaluate(tokens) {
    var t = tokens.slice();
    while (t.length && OPS[t[t.length - 1]]) t.pop();
    if (!t.length) return null;
    var sum = 0, sign = 1, i = 0, first = true;
    while (i < t.length) {
      var start = i, end = i;
      while (end + 1 < t.length && (t[end + 1] === '×' || t[end + 1] === '÷')) end += 2;
      var val;
      if (end === start && /%$/.test(t[start]) && !first) val = sum * parseFloat(t[start]) / 100;
      else {
        val = num(t[start]);
        for (var k = start + 1; k < end; k += 2) {
          var b = num(t[k + 1]);
          if (t[k] === '÷') { if (b === 0) return { error: 'Division par zéro impossible' }; val /= b; }
          else val *= b;
        }
      }
      sum = sign > 0 ? sum + val : sum - val;
      first = false;
      sign = t[end + 1] === '−' ? -1 : 1;
      i = end + 2;
    }
    var r = clean(sum);
    return isNaN(r) ? { error: 'Nombre trop grand' } : { value: r };
  }
  function num(s) { var n = parseFloat(s); if (isNaN(n)) n = 0; return /%$/.test(s) ? n / 100 : n; }

  // מספר למחרוזת "נקייה" שאפשר להמשיך לחשב איתה (בלי פסיקים, בלי כתיב מדעי במספרים רגילים)
  function plain(n) {
    var s = String(n);
    if (s.indexOf('e') === -1) return s;
    if (Math.abs(n) < 1) return n.toFixed(20).replace(/\.?0+$/, '') || '0';
    return s;
  }
  function pretty(s) {
    s = String(s);
    if (/e/i.test(s)) return s.replace('-', '−');
    var pc = /%$/.test(s) ? '%' : '';
    if (pc) s = s.slice(0, -1);
    var neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '−' : '') + p.join('.') + pc;
  }
  function exprText(tokens) { return tokens.map(function (x) { return OPS[x] ? x : pretty(x); }).join(' '); }

  function fresh(mem) { return { tokens: [], done: false, result: null, error: '', mem: mem || 0, entry: null }; }
  function current(s) { var l = s.tokens[s.tokens.length - 1]; return l !== undefined && !OPS[l] ? l : ''; }
  function setCurrent(s, v) {
    if (current(s) !== '') s.tokens[s.tokens.length - 1] = v; else s.tokens.push(v);
  }
  // הערך שרואים עכשיו (לזיכרון)
  function shown(s) {
    if (s.done) return s.result;
    var r = evaluate(s.tokens);
    return r && !r.error ? r.value : null;
  }
  // לחיצה אחת. s.entry מתמלא כשמסיימים חישוב (שורה לסרט).
  function press(s, key) {
    s.entry = null;
    if (key === 'C') { return fresh(s.mem); }
    if (s.error) { s = fresh(s.mem); if (key === '⌫' || key === '=') return s; }
    if (key === 'MC') { s.mem = 0; return s; }
    if (key === 'M+' || key === 'M−') {
      var v = shown(s);
      if (v !== null) {
        s.mem = clean(s.mem + (key === 'M+' ? v : -v)) || 0;
        if (!s.done) s = press(s, '=');
      }
      return s;
    }
    if (key === 'MR') {
      if (s.done) { s.tokens = []; s.done = false; }
      if (/%$/.test(current(s))) return s;
      setCurrent(s, plain(s.mem));
      return s;
    }
    if (/^(\d|00|\.)$/.test(key)) {
      if (s.done) { s.tokens = []; s.done = false; }
      var c = current(s);
      if (/%$/.test(c)) return s;
      if (key === '.') {
        if (c.indexOf('.') === -1) setCurrent(s, (c === '' || c === '-' ? c + '0' : c) + '.');
        return s;
      }
      var next = c === '0' ? key.replace(/^0+(?=\d)/, '') : c === '-0' ? '-' + key.replace(/^0+(?=\d)/, '') : c + key;
      if (c === '' && key === '00') next = '0';
      if (next === '00') next = '0';
      if (next.replace(/\D/g, '').length <= MAX_DIGITS) setCurrent(s, next);
      return s;
    }
    if (OPS[key]) {
      if (s.done) { s.tokens = [plain(s.result)]; s.done = false; }
      if (!s.tokens.length) { if (key !== '−') return s; s.tokens = ['0']; }
      var last = s.tokens[s.tokens.length - 1];
      if (OPS[last]) s.tokens[s.tokens.length - 1] = key;
      else { if (/\.$/.test(last)) s.tokens[s.tokens.length - 1] = last.slice(0, -1); s.tokens.push(key); }
      return s;
    }
    if (key === '%') {
      if (s.done) { s.tokens = [plain(s.result)]; s.done = false; }
      var cp = current(s);
      if (cp !== '' && !/%$/.test(cp)) setCurrent(s, cp.replace(/\.$/, '') + '%');
      return s;
    }
    if (key === '±') {
      if (s.done) { s.tokens = [plain(s.result)]; s.done = false; }
      var cs = current(s);
      if (cs !== '') setCurrent(s, cs.charAt(0) === '-' ? cs.slice(1) : '-' + cs);
      return s;
    }
    if (key === '⌫') {
      if (s.done) { s.tokens = [plain(s.result)]; s.done = false; return s; }
      var l = s.tokens[s.tokens.length - 1];
      if (l === undefined) return s;
      if (OPS[l] || /e/.test(l) || l.length === 1 || (l.length === 2 && l.charAt(0) === '-')) s.tokens.pop();
      else s.tokens[s.tokens.length - 1] = l.slice(0, -1);
      return s;
    }
    if (key === '=') {
      if (s.done) return s;
      var t = s.tokens.slice();
      while (t.length && OPS[t[t.length - 1]]) t.pop();
      var r = evaluate(t);
      if (!r) return s;
      if (r.error) { s.error = r.error; return s; }
      s.tokens = t.map(function (x) { return OPS[x] ? x : x.replace(/\.(?=%?$)/, ''); });
      s.result = r.value;
      s.done = true;
      if (s.tokens.length > 1 || /%$/.test(s.tokens[0])) s.entry = { e: exprText(s.tokens), r: plain(r.value) };
      return s;
    }
    return s;
  }
  // תוצאה מהסרט חוזרת למסך
  function reuse(s, value) {
    if (s.done || s.error) { s = fresh(s.mem); }
    if (/%$/.test(current(s))) return s;
    setCurrent(s, value);
    return s;
  }

  var api = { evaluate: evaluate, press: press, fresh: fresh, reuse: reuse, pretty: pretty, exprText: exprText, plain: plain };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  // ---------- הדף ----------
  var app = document.getElementById('mr-app');
  if (!app) return;
  function $(id) { return document.getElementById(id); }
  var tape = [], example = false, mem = 0;
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved) {
      tape = (saved.tape || []).filter(function (x) { return x && typeof x.e === 'string' && /^-?[\d.e+-]+$/.test(x.r); }).slice(0, MAX_TAPE);
      mem = Number(saved.mem) || 0;
    }
  } catch (e) {}
  var state = fresh(mem);
  // דוגמה מלאה בכניסה: מחיר + מע"מ. הסרט לדוגמה לא נשמר, ונעלם בחישוב הראשון.
  ['2', '5', '0', '+', '1', '8', '%', '='].forEach(function (k) { state = press(state, k); });
  if (!tape.length) {
    example = true;
    tape = [{ e: '250 + 18%', r: '295' }, { e: '480 − 15%', r: '408' }, { e: '3 × 24 + 12.5', r: '84.5' }];
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify({ tape: example ? [] : tape, mem: state.mem })); } catch (e) {}
  }
  function draw() {
    $('mr-expr').textContent = state.tokens.length ? exprText(state.tokens) + (state.done ? ' =' : '') : ' ';
    var out = $('mr-out'), text, live = false;
    if (state.error) text = state.error;
    else if (state.done) text = pretty(plain(state.result));
    else {
      var c = current(state);
      if (c !== '') text = pretty(c);
      else { var r = evaluate(state.tokens); text = r && !r.error ? pretty(plain(r.value)) : '0'; }
    }
    out.textContent = text;
    out.className = 'mr-out' + (state.error ? ' err' : '') + (text.length > 18 ? ' xs' : text.length > 12 ? ' s' : '');
    var pv = '';
    if (!state.done && !state.error && state.tokens.length > 1) {
      var p = evaluate(state.tokens);
      if (p && !p.error) { pv = 'Pour l’instant : ' + pretty(plain(p.value)); live = true; }
    }
    $('mr-live').textContent = live ? pv : ' ';
    $('mr-mem').textContent = state.mem ? 'En mémoire : ' + pretty(plain(state.mem)) : '';
  }
  function drawTape() {
    var ol = $('mr-tape');
    ol.textContent = '';
    tape.forEach(function (x) {
      var li = document.createElement('li'), b = document.createElement('button'), e = document.createElement('span'), r = document.createElement('b');
      b.type = 'button';
      b.setAttribute('data-r', x.r);
      b.setAttribute('aria-label', 'Rappeler à l’écran le résultat ' + pretty(x.r) + ' du calcul ' + x.e);
      e.textContent = x.e + ' =';
      r.textContent = pretty(x.r);
      b.appendChild(e); b.appendChild(r); li.appendChild(b); ol.appendChild(li);
    });
    $('mr-tape-note').textContent = example ? 'Ce sont des calculs d’exemple. Ils seront remplacés par votre premier calcul.' : tape.length ? 'Touchez une ligne pour rappeler le résultat à l’écran.' : 'L’historique est vide. Chaque calcul terminé apparaîtra ici.';
  }
  function used(how) { try { if (window.toolUsed) window.toolUsed('machshevon_ragil', { how: how }); } catch (e) {} }
  function hit(key) {
    state = press(state, key);
    if (state.entry) {
      if (example) { tape = []; example = false; }
      tape.unshift(state.entry);
      tape = tape.slice(0, MAX_TAPE);
      drawTape(); used('add');
    }
    if (state.entry || key.charAt(0) === 'M') save();
    draw();
  }
  var pad = $('mr-pad');
  pad.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  pad.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-k]');
    if (b) hit(b.getAttribute('data-k'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target;
    if (tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable)) return;
    if (e.key === 'Enter' && tg && tg.closest && tg.closest('button,a,summary')) return;
    var map = { '+': '+', '-': '−', '*': '×', x: '×', X: '×', '/': '÷', '%': '%', Enter: '=', '=': '=', Backspace: '⌫', Delete: 'C', Escape: 'C', '.': '.', ',': '.' };
    var k = /^\d$/.test(e.key) ? e.key : Object.prototype.hasOwnProperty.call(map, e.key) ? map[e.key] : null;
    if (!k) return;
    e.preventDefault();
    hit(k);
  });
  $('mr-tape').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-r]');
    if (!b) return;
    state = reuse(state, b.getAttribute('data-r'));
    draw();
    app.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  function tapeText() {
    return 'Mes calculs :\n' + tape.slice().reverse().map(function (x) { return x.e + ' = ' + pretty(x.r); }).join('\n');
  }
  function flash(msg) { $('mr-msg').textContent = msg; setTimeout(function () { $('mr-msg').textContent = ''; }, 3000); }
  function copy(text, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { flash(msg); used('copy'); },
      function () { flash('La copie a échoué. Sélectionnez le texte et copiez-le à la main.'); });
  }
  $('mr-copy').addEventListener('click', function () {
    var v = shown(state);
    if (v !== null) copy(plain(v), 'Résultat copié ✓');
  });
  $('mr-tape-copy').addEventListener('click', function () { if (tape.length) copy(tapeText(), 'Historique copié ✓'); });
  $('mr-tape-wa').addEventListener('click', function () {
    this.href = 'https://wa.me/?text=' + encodeURIComponent((tape.length ? tapeText() + '\n\n' : '') + 'Calculatrice en ligne gratuite : https://hakelim.com/limudim/machshevon-ragil/');
    used('wa');
  });
  $('mr-tape-print').addEventListener('click', function () { used('print'); window.print(); });
  $('mr-tape-clear').addEventListener('click', function () { tape = []; example = false; save(); drawTape(); });
  draw(); drawTape();
})();
