// גל 43, קבוצה b: בדיקת רכב לפי מספר, ברכה להצלחה, רעיונות לארוחת צהריים.
(function () {
  'use strict';

  var API = 'https://data.gov.il/api/3/action/datastore_search?resource_id=053cea08-09bc-40ec-8f7a-156f0677aff3&filters=';

  // רק ספרות (מקפים ורווחים מותרים); 5 עד 8 ספרות, אחרת null
  function plate(s) {
    s = String(s == null ? '' : s).replace(/[\s\-.\u2010-\u2015\u05be\u200e\u200f]/g, '');
    return /^\d{5,8}$/.test(s) && Number(s) > 0 ? Number(s) : null;
  }
  function url(n) { return API + encodeURIComponent(JSON.stringify({ mispar_rechev: n })); }
  function date(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
  }
  function road(s) {
    var m = /^(\d{4})-(\d{1,2})$/.exec(s || '');
    return m ? m[2] + '/' + m[1] : (s || '');
  }
  // today בצורה YYYY-MM-DD. מחזיר {level, text}
  function test(tokef, today) {
    var m = /^\d{4}-\d{2}-\d{2}/.exec(tokef || '');
    if (!m) return { level: 'unknown', text: 'В базе не указан срок действия техпаспорта. Проверьте в самом документе.' };
    var days = Math.round((Date.parse(m[0]) - Date.parse(today)) / 864e5);
    if (days < 0) return { level: 'bad', text: 'Внимание: по данным базы срок действия техпаспорта (тест) истёк ' + date(m[0]) + '. Если его продлили недавно, база, возможно, ещё не обновлена.' };
    if (days <= 30) return { level: 'soon', text: 'Обратите внимание: срок действия техпаспорта истекает ' + (days === 0 ? 'сегодня' : days === 1 ? 'завтра' : 'через ' + days + ' дн.') + ' (' + date(m[0]) + ').' };
    return { level: 'ok', text: 'По данным базы техпаспорт действителен до ' + date(m[0]) + '.' };
  }
  function rows(r) {
    var v = function (x) { return x === null || x === undefined || x === '' ? 'не указано' : String(x); };
    return [
      ['Производитель', v(r.tozeret_nm)], ['Коммерческое название', v(r.kinuy_mishari)], ['Код модели', v(r.degem_nm)], ['Уровень комплектации', v(r.ramat_gimur)],
      ['Год выпуска', v(r.shnat_yitzur)], ['Постановка на учёт (месяц/год)', v(road(r.moed_aliya_lakvish))], ['Цвет', v(r.tzeva_rechev)],
      ['Тип топлива', v(r.sug_delek_nm)], ['Текущая форма владения', v(r.baalut)], ['Последний техосмотр', v(date(r.mivchan_acharon_dt))],
      ['Срок действия техпаспорта', v(date(r.tokef_dt))], ['Передние шины', v(r.zmig_kidmi)], ['Задние шины', v(r.zmig_ahori)], ['Модель двигателя', v(r.degem_manoa)],
      ['Уровень оснащения безопасности', v(r.ramat_eivzur_betihuty)], ['Группа загрязнения воздуха', v(r.kvutzat_zihum)], ['Указание о регистрации', v(r.horaat_rishum)]
    ];
  }
  function greet(text, name, from) {
    name = (name || '').trim(); from = (from || '').trim();
    return (name ? name + ', ' : '') + text + (from ? '\nС любовью, ' + from : '');
  }
  // items: [{t:'בשרי', q:bool, k:bool}], f: {t, q, k}
  function match(it, f) { return (!f.t || it.t === f.t) && (!f.q || it.q) && (!f.k || it.k); }
  function pick(list, last, rnd) {
    var pool = list.length > 1 ? list.filter(function (x) { return x !== last; }) : list;
    return pool[Math.floor((rnd || Math.random)() * pool.length)] || null;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { plate: plate, url: url, date: date, road: road, test: test, rows: rows, greet: greet, match: match, pick: pick };
  }
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g43="rechev"],[data-g43="bracha"],[data-g43="tzohorayim"]');
  if (!box) return;
  var $ = function (s) { return box.querySelector(s); };
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function copy(text, btn) {
    var old = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', old);
    function say(m) { btn.textContent = m; setTimeout(function () { btn.textContent = old; }, 1800); }
    function fallback() {
      var t = el('textarea'); t.value = text; document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); say(ok ? 'Скопировано ✓' : 'Не скопировано, выделите и скопируйте');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say('Скопировано ✓'); }, fallback);
    else fallback();
  }
  function wa(text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); }

  function rechev() {
    var input = $('[data-g43-plate]'), btn = $('[data-g43-go]'), out = $('[data-g43-result]'), seq = 0;
    var COLORS = { ok: '#dcfce7', soon: '#fef3c7', bad: '#fee2e2', unknown: '#eef3ff' };
    function gov(msg) {
      out.textContent = '';
      out.appendChild(el('p', 'g43-out', msg));
      var p = el('p', 'g43-note'), a = el('a', 'g43-b', 'Искать на сайте gov.il');
      a.href = 'https://www.gov.il/he/departments/dynamiccollectors/private-and-commercial-vehicles';
      a.target = '_blank'; a.rel = 'noopener';
      p.appendChild(a); out.appendChild(p);
    }
    function show(r, n) {
      out.textContent = '';
      out.appendChild(el('h3', 'g43-note', 'Данные автомобиля с номером ' + n));
      var d = new Date(), today = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var t = test(r.tokef_dt, today), w = el('p', 'g43-out', t.text);
      w.style.background = COLORS[t.level]; w.setAttribute('data-level', t.level);
      out.appendChild(w);
      var table = el('table');
      rows(r).forEach(function (x) {
        var tr = el('tr'), th = el('th', null, x[0]);
        th.scope = 'row'; tr.appendChild(th); tr.appendChild(el('td', null, x[1])); table.appendChild(tr);
      });
      out.appendChild(table);
      out.appendChild(el('p', 'g43-note', 'Источник: открытая база транспортных средств на data.gov.il. Перед покупкой сверьте с самим техпаспортом.'));
    }
    function search() {
      var n = plate(input.value), my = ++seq;
      if (n === null) { out.textContent = ''; out.appendChild(el('p', 'g43-out', 'Введите номер автомобиля из 5–8 цифр.')); input.focus(); return; }
      out.textContent = ''; out.appendChild(el('p', 'g43-out', 'Проверяем по базе…'));
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
      used('search');
      fetch(url(n), ctl ? { signal: ctl.signal, referrerPolicy: 'no-referrer' } : { referrerPolicy: 'no-referrer' })
        .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
        .then(function (j) {
          clearTimeout(timer);
          if (my !== seq) return;
          if (!j || !j.success) throw new Error('api');
          var r = j.result.records[0];
          if (!r) gov('Номера нет в базе. Проверьте цифры. В базе только действующие легковые и лёгкие коммерческие автомобили, без мотоциклов, грузовиков и снятых с дороги машин.');
          else show(r, n);
        })
        .catch(function () {
          clearTimeout(timer);
          if (my === seq) gov('Не удалось связаться с базой. Проверьте подключение к интернету и попробуйте снова или поищите прямо на государственном сайте.');
        });
    }
    btn.addEventListener('click', search);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } });
  }

  function bracha() {
    var name = $('[data-g43-name]'), from = $('[data-g43-from]'), items = $$('[data-g43-item]'), chips = $$('[data-g43-occ]');
    function text(li) { return greet(li.querySelector('[data-g43-text]').getAttribute('data-g43-text'), name.value, from.value); }
    function refresh() {
      items.forEach(function (li) {
        li.querySelector('[data-g43-text]').textContent = text(li);
        li.querySelector('[data-g43-wa]').href = wa(text(li));
      });
    }
    name.addEventListener('input', refresh);
    from.addEventListener('input', refresh);
    box.addEventListener('click', function (e) {
      var c = e.target.closest('[data-g43-occ]');
      if (c) {
        var k = c.getAttribute('data-g43-occ');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        items.forEach(function (li) { li.hidden = li.getAttribute('data-g43-item') !== k; });
        used('filter');
        return;
      }
      var b = e.target.closest('[data-g43-copy]');
      if (b) { copy(text(b.closest('[data-g43-item]')), b); used('copy'); return; }
      if (e.target.closest('[data-g43-wa]')) used('whatsapp');
    });
    refresh();
  }

  function tzohorayim() {
    var items = $$('[data-g43-item]').map(function (li) {
      return { li: li, t: li.getAttribute('data-g43-item'), q: li.hasAttribute('data-g43-quick'), k: li.hasAttribute('data-g43-kids'),
        name: li.querySelector('b').textContent, how: li.querySelector('span').textContent };
    });
    var f = { t: '', q: false, k: false }, current = items[0];
    var title = $('[data-g43-title]'), how = $('[data-g43-how]'), tag = $('[data-g43-tag]'), count = $('[data-g43-count]'), waBtn = $('[data-g43-wa]');
    function list() { return items.filter(function (it) { return match(it, f); }); }
    function msg() { return 'На обед: ' + current.name + ' (' + current.t + ')\n' + current.how; }
    function show(it) {
      current = it;
      title.textContent = it.name; how.textContent = it.how;
      tag.textContent = [it.t, it.q ? 'Быстрое' : '', it.k ? 'Дети любят' : ''].filter(Boolean).join(' · ');
      waBtn.href = wa(msg());
    }
    function filter() {
      var l = list();
      items.forEach(function (it) { it.li.hidden = !match(it, f); });
      count.textContent = l.length + ' — найдено по фильтру';
      if (l.length && l.indexOf(current) < 0) show(pick(l));
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-g43-type]');
      if (t) {
        f.t = t.getAttribute('data-g43-type');
        $$('[data-g43-type]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        filter(); used('filter'); return;
      }
      var fl = e.target.closest('[data-g43-flag]');
      if (fl) {
        var k = fl.getAttribute('data-g43-flag'); f[k] = !f[k];
        fl.setAttribute('aria-pressed', String(f[k]));
        filter(); used('filter'); return;
      }
      if (e.target.closest('[data-g43-random]')) { var n = pick(list(), current); if (n) show(n); used('random'); return; }
      var c = e.target.closest('[data-g43-copy]');
      if (c) { copy(msg(), c); used('copy'); return; }
      if (e.target.closest('[data-g43-wa]')) used('whatsapp');
    });
    show(current); filter();
  }

  ({ rechev: rechev, bracha: bracha, tzohorayim: tzohorayim })[box.getAttribute('data-g43')]();
})();
