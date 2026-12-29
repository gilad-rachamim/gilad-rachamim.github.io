/* גל 53: מחשבון שינה, מחשבון מים, רשימת ציוד לתינוק */
(function () {
  'use strict';
  var box = document.querySelector('[data-g53]');
  if (!box) return;
  function all(s, r) { return [].slice.call((r || box).querySelectorAll(s)); }
  function one(s) { return box.querySelector(s); }
  var kind = box.getAttribute('data-g53');

  function copy(btn, text) {
    if (!navigator.clipboard) return;
    var old = btn.textContent;
    navigator.clipboard.writeText(text).then(function () {
      btn.textContent = 'Скопировано';
      setTimeout(function () { btn.textContent = old; }, 1500);
    });
  }

  if (kind === 'sleep') {
    var mode = 'wake', time = one('[data-g53-time]'), fall = one('[data-g53-fall]'), out = one('[data-g53-out]');
    var hhmm = function (m) {
      m = ((m % 1440) + 1440) % 1440;
      return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
    };
    var render = function () {
      var v = (time.value || '07:00').split(':'), t = Number(v[0]) * 60 + Number(v[1]);
      var f = Math.min(60, Math.max(0, Math.round(Number(fall.value) || 0)));
      var head = mode === 'wake' ? 'Чтобы встать в ' + hhmm(t) + ', лучше лечь спать в:' : 'Если лечь спать в ' + hhmm(t) + ', лучше встать в:';
      var rows = [6, 5, 4, 3].map(function (c) {
        var at = mode === 'wake' ? t - c * 90 - f : t + f + c * 90;
        var h = c * 1.5;
        return '<li' + (c >= 5 ? ' class="g53-best"' : '') + '><b class="g53-ltr">' + hhmm(at) + '</b> – ' + c + (c >= 5 ? ' циклов, ' : ' цикла, ') + String(h).replace('.', ',') + ' ч сна' + (c >= 5 ? ' (рекомендуется взрослым)' : '') + '</li>';
      }).join('');
      out.innerHTML = '<p>' + head + '</p><ul class="g53-list">' + rows + '</ul>';
    };
    box.addEventListener('input', render);
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g53-mode')) {
        mode = b.getAttribute('data-g53-mode');
        all('[data-g53-mode]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        one('[data-g53-label]').textContent = mode === 'wake' ? 'Время подъёма' : 'Время отхода ко сну';
        if (mode === 'sleep') { var d = new Date(); time.value = hhmm(d.getHours() * 60 + d.getMinutes()); }
        else time.value = '07:00';
        render();
      }
      if (b.hasAttribute('data-g53-copy')) copy(b, out.innerText);
    });
    render();
  }

  if (kind === 'water') {
    var w = one('[data-g53-weight]'), act = one('[data-g53-act]'), hot = one('[data-g53-hot]'), st = one('[data-g53-state]'), res = one('[data-g53-out]');
    var calc = function () {
      var kg = Number(w.value);
      if (!(kg >= 30 && kg <= 250)) { res.textContent = 'Введите вес от 30 до 250 кг'; return; }
      var extra = Math.max(0, Number(act.value) || 0) / 30 * 350 + (hot.checked ? 500 : 0) + Number(st.value);
      var lo = kg * 30 + extra, hi = kg * 35 + extra;
      var l = function (ml) { return (ml / 1000).toFixed(1).replace('.', ','); };
      res.innerHTML = '<span class="g53-ltr">' + l(lo) + ' – ' + l(hi) + '</span> л в день<br><small>стаканов (240 мл): примерно ' + Math.round(lo / 240) + ' – ' + Math.round(hi / 240) + '</small>';
    };
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (b && b.hasAttribute('data-g53-copy')) copy(b, 'Рекомендуемое количество воды: ' + res.innerText.replace(/\n/g, ', '));
    });
    calc();
  }

  if (kind === 'list') {
    var KEY = 'g53-tinok', state = {}, mine = [];
    try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); state = s.c || {}; mine = s.m || []; } catch (e) {}
    var ul = one('[data-g53-mine]'), count = one('[data-g53-count]');
    var save = function () { try { localStorage.setItem(KEY, JSON.stringify({ c: state, m: mine })); } catch (e) {} };
    var tally = function () {
      var c = all('input[type=checkbox]');
      count.textContent = 'Отмечено ' + c.filter(function (x) { return x.checked; }).length + ' из ' + c.length + ' пунктов';
    };
    var addRow = function (name) {
      var li = document.createElement('li'), lab = document.createElement('label'), cb = document.createElement('input');
      cb.type = 'checkbox'; cb.value = name; cb.checked = !!state[name];
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + name)); li.appendChild(lab); ul.appendChild(li);
    };
    all('input[type=checkbox]').forEach(function (c) { c.checked = !!state[c.value]; });
    mine.forEach(addRow);
    box.addEventListener('change', function (ev) {
      if (ev.target.type !== 'checkbox') return;
      state[ev.target.value] = ev.target.checked; save(); tally();
    });
    var add = function () {
      var i = one('[data-g53-new]'), v = i.value.trim();
      if (!v || all('input[type=checkbox]').some(function (c) { return c.value === v; })) return;
      mine.push(v); addRow(v); i.value = ''; save(); tally();
    };
    one('[data-g53-new]').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); add(); } });
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g53-add')) add();
      if (b.hasAttribute('data-g53-copy')) copy(b, 'Чего ещё не хватает для малыша:\n' + all('input[type=checkbox]').filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; }).join('\n'));
      if (b.hasAttribute('data-g53-reset')) {
        state = {}; mine = []; ul.textContent = '';
        all('input[type=checkbox]').forEach(function (c) { c.checked = false; }); save(); tally();
      }
      if (b.hasAttribute('data-g53-print')) window.print();
    });
    tally();
  }
})();
