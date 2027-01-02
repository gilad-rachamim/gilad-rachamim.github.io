/* משפחה מלווה לגיור – /kodesh/giur/mishpacha-melava/ (טופס + מונה לפי עיר) ו-/sheli/ (הרשימה של גילעד).
   השרת: tools/giur-mishpacha-worker. לבדיקה מקומית: localStorage['gm-api'] = 'http://127.0.0.1:8796'.
   רשימת הערים זהה ל-tools/giur-mishpacha-worker/cities.js. */
(function () {
  'use strict';
  var API = 'https://giur-mishpacha.gilad4049.workers.dev';
  try { var o = localStorage.getItem('gm-api'); if (o && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) API = o; } catch (e) {}
  var CITIES = [
    'Ofakim', 'Or Yehuda', 'Or Akiva', 'Eilat', 'Elad', 'Elcana', 'Efrat', 'Ariel', 'Ashdod', 'Ashkelon',
    'Be\'er Ya\'akov', 'Be\'er Sheva', 'Beit She\'an', 'Bet Shemesh', 'Beitar Illit', 'Bnei Brak', 'Bat Yam', 'Givat Shmuel', 'Givatayim', 'Gedera',
    'Gan Yavne', 'Dimona', 'Hod HaSharon', 'Herzliya', 'Hadera', 'Holon', 'Haifa', 'Harish', 'Tiberíades', 'Tirat Carmel',
    'Yavne', 'Yehud-Monosson', 'Yokneam', 'Yeruham', 'Jerusalém', 'Kfar Yona', 'Kfar Saba', 'Karmiel', 'Lod', 'Mevaseret Zion',
    'Migdal HaEmek', 'Modi\'in-Maccabim-Re\'ut', 'Modi\'in Illit', 'Ma\'ale Adumim', 'Ma\'alot-Tarshiha', 'Nahariya', 'Ness Ziona', 'Nazareth Illit (Nof HaGalil)', 'Nesher', 'Netivot',
    'Netanya', 'Acre', 'Afula', 'Arad', 'Atlit', 'Pardes Hanna-Karkur', 'Petah Tikva', 'Safed', 'Kedumim', 'Katzrin',
    'Kiryat Ono', 'Kiryat Arba', 'Kiryat Ata', 'Kiryat Bialik', 'Kiryat Gat', 'Kiryat Yam', 'Kiryat Motzkin', 'Kiryat Malakhi', 'Kiryat Shmona', 'Karnei Shomron',
    'Rosh HaAyin', 'Rishon LeZion', 'Rehovot', 'Ramla', 'Ramat Gan', 'Ramat HaSharon', 'Raanana', 'Sderot', 'Shoham', 'Tel Aviv-Yafo',
    'Outra cidade do Norte', 'Outra cidade do Centro', 'Outra cidade da região de Jerusalém', 'Outra cidade da Judeia e Samaria', 'Outra cidade do Sul'
  ];
  var OFF = { shabbat: 'Refeições de Shabat', chag: 'Feriados', limud: 'Estudo em conjunto', beitkneset: 'synagogue', beitdin: 'Beit din e imersão', kehila: 'Comunidade', ivrit: 'Hebraico e sidurim' };
  var ST = { 'new': 'Novo', contacted: 'Já conversamos', active: 'Acompanhando no momento', paused: 'Em pausa' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function used(how, extra) { if (window.toolUsed) window.toolUsed('giur_mishpacha', Object.assign({ how: how }, extra || {})); }
  function call(path, body, key) {
    var h = {}; if (body) h['Content-Type'] = 'application/json'; if (key) h['X-Admin-Key'] = key;
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }

  // ---------- הדף הציבורי ----------
  var cnt = $('[data-mm-count]');
  function loadCount() {
    if (!cnt) return;
    call('/count').then(function (j) {
      if (!j.total) { cnt.innerHTML = '<p class="gr-cnt">Ainda não há famílias na lista. A sua pode ser a primeira.</p>'; return; }
      cnt.innerHTML = '<p class="mm-total"><b>' + j.total + '</b> ' + (j.total === 1 ? 'família se juntou' : 'famílias se juntaram') + '</p><ul class="mm-cities">' +
        j.cities.map(function (c) { return '<li><span>' + esc(c[0]) + '</span><b>' + c[1] + '</b></li>'; }).join('') + '</ul>';
    }).catch(function () { cnt.innerHTML = '<p class="gr-cnt">O contador não está carregando agora. Tente atualizar a página daqui a pouco.</p>'; });
  }
  loadCount();

  var form = $('[data-mm-form]'), done = $('[data-mm-done]');
  if (form) {
    var sel = $('[data-mm-cities]', form), t0 = Date.now(), res = $('[data-mm-res]', form), btn = $('.mm-send', form);
    sel.insertAdjacentHTML('beforeend', CITIES.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join(''));
    var showDone = function (no) { form.hidden = true; done.hidden = false; $('[data-mm-no]', done).textContent = 'Família número ' + no; };
    var me = ls('gm-mine');
    if (me && me.no) showDone(me.no);
    var once = function () { used('start'); form.removeEventListener('focusin', once); };
    form.addEventListener('focusin', once);
    var idle = function () { btn.disabled = false; btn.textContent = 'Inscrever-se como família anfitriã'; };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); res.textContent = '';
      var f = form.elements, offer = [].slice.call(form.querySelectorAll('[name=offer]:checked')).map(function (x) { return x.value; });
      if (!f.fam.value.trim()) { res.textContent = 'Digite o sobrenome da sua família.'; f.fam.focus(); return; }
      if (!f.city.value) { res.textContent = 'Escolha uma cidade da lista.'; f.city.focus(); return; }
      if (!f.phone.value.trim()) { res.textContent = 'Digite um número de telefone ou WhatsApp.'; f.phone.focus(); return; }
      if (!f.consent.checked) { res.textContent = 'Para participar, você precisa marcar a caixa que autoriza o repasse dos seus dados aos órgãos oficiais de conversão.'; f.consent.focus(); return; }
      btn.disabled = true; btn.textContent = 'Enviando…';
      call('/join', { fam: f.fam.value, city: f.city.value, phone: f.phone.value, email: f.email.value, kehila: f.kehila.value,
        offer: offer, note: f.note.value, consent: true, hp: f.hp.value, ms: Date.now() - t0 }).then(function (j) {
        idle();
        if (j.error) { res.textContent = j.error; return; }
        if (!j.no) { res.textContent = 'Algo deu errado. Tente novamente.'; return; }
        ls('gm-mine', { no: j.no, tok: j.tok }); used(j.upd ? 'update' : 'join', { city: f.city.value });
        showDone(j.no); done.focus(); loadCount();
      }).catch(function () { idle(); res.textContent = 'Não foi possível conectar ao servidor agora. Tente novamente daqui a pouco.'; });
    });
    $('[data-mm-again]', done).addEventListener('click', function () { done.hidden = true; form.hidden = false; t0 = Date.now(); form.elements.fam.focus(); });
    $('[data-mm-leave]', done).addEventListener('click', function () {
      var m = ls('gm-mine'); if (!m || !confirm('Remover sua família da lista? Seus dados serão apagados.')) return;
      call('/leave', { no: m.no, tok: m.tok }).then(function (j) {
        if (j.error && j._status !== 404) { alert(j.error); return; }
        ls('gm-mine', null); used('leave'); done.hidden = true; form.hidden = false; form.reset(); loadCount();
      });
    });
  }

  // ---------- הרשימה של גילעד ----------
  var adm = $('[data-mm-admin]');
  if (!adm) return;
  var key = (location.hash.match(/k=([\w-]+)/) || [])[1] || ls('gm-key') || '', items = [];
  var kf = $('[data-mm-key]', adm), tools = $('[data-mm-tools]', adm), list = $('[data-mm-alist]', adm), sum = $('[data-mm-sum]', adm), q = $('[data-mm-q]', adm);
  if (location.hash) history.replaceState(null, '', location.pathname);
  kf.addEventListener('submit', function (e) { e.preventDefault(); key = kf.elements.k.value.trim(); load(); });
  function date(t) { var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function card(f) {
    return '<div class="gr-card mm-fam" data-no="' + f.no + '"><h3>' + esc(f.fam) + (f.test ? ' <small>(teste)</small>' : '') + '</h3>' +
      '<p><a href="tel:' + esc(f.phone) + '" dir="ltr">' + esc(f.phone) + '</a> · <a href="https://wa.me/972' + esc(f.phone.slice(1)) + '" rel="noopener">WhatsApp</a>' +
      (f.email ? ' · <a href="mailto:' + esc(f.email) + '" dir="ltr">' + esc(f.email) + '</a>' : '') + '</p>' +
      (f.kehila ? '<p>Comunidade: ' + esc(f.kehila) + '</p>' : '') +
      (f.offer && f.offer.length ? '<p>Oferece: ' + f.offer.map(function (o) { return OFF[o] || o; }).join(', ') + '</p>' : '') +
      (f.note ? '<p>' + esc(f.note) + '</p>' : '') +
      '<p class="gr-src">Nº ' + f.no + ' · Entrou em ' + date(f.t) + (f.tu ? ' · Atualizado em ' + date(f.tu) : '') + ' · Autorização para repasse de dados: sim</p>' +
      '<div class="mm-row"><select data-st aria-label="Status">' + Object.keys(ST).map(function (s) { return '<option value="' + s + '"' + (f.st === s ? ' selected' : '') + '>' + ST[s] + '</option>'; }).join('') + '</select>' +
      '<input type="text" data-memo maxlength="300" placeholder="Nota interna" value="' + esc(f.memo || '') + '" aria-label="Nota interna">' +
      '<button type="button" class="gr-btn" data-del>Excluir</button></div></div>';
  }
  function render() {
    var s = (q.value || '').trim(), by = {}, n = 0, all = {};
    items.forEach(function (f) {
      all[f.city] = 1;
      if (s && (f.fam + ' ' + f.city + ' ' + f.kehila + ' ' + f.note).indexOf(s) < 0) return;
      (by[f.city] = by[f.city] || []).push(f); n++;
    });
    var cities = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length || a.localeCompare(b, 'he'); });
    sum.textContent = items.length + ' famílias em ' + Object.keys(all).length + ' cidades' + (s ? ' · Mostrando ' + n : '');
    list.innerHTML = cities.length ? cities.map(function (c) {
      return '<details class="mm-city" open><summary>' + esc(c) + ' <b>' + by[c].length + '</b></summary>' + by[c].sort(function (a, b) { return b.t - a.t; }).map(card).join('') + '</details>';
    }).join('') : '<p class="gr-cnt">Ainda não há famílias na lista.</p>';
  }
  function load() {
    if (!key) { kf.hidden = false; return; }
    sum.textContent = 'Carregando…';
    call('/admin/list', null, key).then(function (j) {
      if (j._status === 403) { ls('gm-key', null); key = ''; kf.hidden = false; sum.textContent = 'A chave está incorreta.'; return; }
      ls('gm-key', key); kf.hidden = true; tools.hidden = false; items = j.items || []; render();
    }).catch(function () { sum.textContent = 'Não é possível conectar ao servidor agora.'; });
  }
  q.addEventListener('input', render);
  $('[data-mm-reload]', adm).addEventListener('click', load);
  $('[data-mm-csv]', adm).addEventListener('click', function () {
    var cols = ['no', 'city', 'fam', 'phone', 'email', 'kehila', 'offer', 'note', 'st', 'memo', 't'];
    var head = ['Número', 'Cidade', 'Família', 'Telefone', 'E-mail', 'Comunidade', 'Oferta', 'Observação', 'Estado', 'Nota interna', 'Data'];
    var rows = items.map(function (f) { return cols.map(function (c) {
      var v = c === 'offer' ? (f.offer || []).map(function (o) { return OFF[o]; }).join(' / ') : c === 'st' ? ST[f.st] : c === 't' ? date(f.t) : f[c];
      return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + [head.join(',')].concat(rows).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'mishpachot-melavot.csv'; a.click();
  });
  list.addEventListener('change', function (e) {
    var c = e.target.closest('.mm-fam'); if (!c) return;
    var no = +c.getAttribute('data-no'), body = { no: no };
    if (e.target.matches('[data-st]')) body.st = e.target.value; else if (e.target.matches('[data-memo]')) body.memo = e.target.value; else return;
    call('/admin/set', body, key).then(function (j) { if (j.ok) items.forEach(function (f) { if (f.no === no) { f.st = j.st; f.memo = j.memo; } }); });
  });
  list.addEventListener('click', function (e) {
    if (!e.target.matches('[data-del]')) return;
    var c = e.target.closest('.mm-fam'), no = +c.getAttribute('data-no');
    if (!confirm('Excluir esta família da lista? Isso não pode ser desfeito.')) return;
    call('/admin/del', { no: no }, key).then(function (j) { if (j.ok) { items = items.filter(function (f) { return f.no !== no; }); render(); } });
  });
  load();
})();
