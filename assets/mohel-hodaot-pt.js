/* הודעות להורים בשפה שלהם – המוהל מנסח בעברית, בודק, ושולח ברוסית או בשפה אחרת.
   תרגום: השרת של מיזם הכלים (kelim-tirgum), ואם הוא לא עונה – MyMemory. */
(function () {
  'use strict';
  var API = 'https://kelim-tirgum.gilad4049.workers.dev';
  // הערת "תרגום אוטומטי" בכל שפה – כתובה מראש, לא מתורגמת במכונה
  var LANGS = {
    ru: { n: 'Russo', note: 'Автоматический перевод, возможны ошибки.', rtl: false },
    en: { n: 'Inglês', note: 'Automatic translation, there may be errors.', rtl: false },
    uk: { n: 'Ucraniano', note: 'Автоматичний переклад, можливі помилки.', rtl: false },
    fr: { n: 'Francês', note: 'Traduction automatique, des erreurs sont possibles.', rtl: false },
    es: { n: 'Espanhol', note: 'Traducción automática, puede contener errores.', rtl: false },
    de: { n: 'Alemão', note: 'Automatische Übersetzung, Fehler sind möglich.', rtl: false },
    pt: { n: 'Português', note: 'Tradução automática, pode conter erros.', rtl: false },
    ar: { n: 'Arvit', note: 'ترجمة آلية، قد تحتوي على أخطاء.', rtl: true }
  };
  var HE_NOTE = 'Tradução automática; pode haver erros.';
  var TPL = {
    achrei: 'Mazal tov! O brit correu bem.\n' +
      'Depois de cada troca de fralda, pingue óleo natural sobre a atadura.\n' +
      'Verifique se o bebê está urinando.\n' +
      'Um pouco de sangue na fralda é normal. Se houver muito sangue, me ligue imediatamente.\n' +
      'Eu volto amanhã para retirar a atadura.',
    tizkoret: 'Olá, um lembrete: o brit será no dia ___ às ___, em ___.\n' +
      'O ideal é chegar quinze minutos antes.\n' +
      'Se você tiver alguma dúvida, estou disponível por telefone.',
    machar: 'Olá, eu volto amanhã às ___ para retirar a atadura.\n' +
      'Até lá, continue pingando óleo sobre a atadura após cada troca de fralda.',
    mazal: 'Mazal tov pelo nascimento do seu filho! Foi um prazer compartilhar da sua alegria.\n' +
      'Que você mereça criá-lo para a Torá, para a chupá e para as boas ações.'
  };
  var $ = function (id) { return document.getElementById(id); };
  var src = $('ho-src'), lang = $('ho-lang'), out = $('ho-out'), back = $('ho-back'),
    status = $('ho-status'), res = $('ho-res'), ok = $('ho-ok'), copyB = $('ho-copy'), waB = $('ho-wa');
  if (!src) return;
  Object.keys(LANGS).forEach(function (k) {
    var o = document.createElement('option'); o.value = k; o.textContent = LANGS[k].n; lang.appendChild(o);
  });
  try { var saved = localStorage.getItem('ho-lang'); if (saved && LANGS[saved]) lang.value = saved; } catch (_) {}
  var ev = function (n, p) { try { if (window.kelimEv) window.kelimEv(n, Object.assign({ tool: src.getAttribute('data-tool') || 'mohel_hodaot' }, p || {})); } catch (_) {} };

  document.querySelectorAll('[data-tpl]').forEach(function (b) {
    b.addEventListener('click', function () { src.value = TPL[b.getAttribute('data-tpl')] || ''; src.focus(); ev('hodaot_tpl', { t: b.getAttribute('data-tpl') }); });
  });

  async function post(body) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 20000);
    try {
      var r = await fetch(API + '/t', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
      var d = await r.json();
      if (!d || d.error || typeof d.t !== 'string') throw new Error(d && d.error || 'server');
      return d.t;
    } finally { clearTimeout(t); }
  }
  async function mymemory(q, a, b) {
    var lines = q.split('\n'), outp = [];
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) { outp.push(''); continue; }
      var r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(lines[i].slice(0, 480)) + '&langpair=' + a + '|' + b);
      var d = await r.json();
      outp.push(d && d.responseData && d.responseData.translatedText || '');
    }
    return outp.join('\n');
  }
  async function tr(q, a, b) {
    try { return await post({ q: q, from: a, to: b }); }
    catch (e) { return await mymemory(q, a, b); }
  }
  function message() {
    var L = LANGS[lang.value];
    // סיומת שלא מתרגמים (למשל קישור לכרטיס) – הדף שמארח את הכלי מגדיר אותה
    var sfx = typeof window.hoSuffix === 'function' ? window.hoSuffix(lang.value) : '';
    return out.value.trim() + (sfx ? '\n' + sfx : '') + '\n\n(' + L.note + ' / ' + HE_NOTE + ')';
  }
  function gate() {
    var can = ok.checked && out.value.trim();
    copyB.disabled = !can;
    waB.setAttribute('aria-disabled', can ? 'false' : 'true');
    waB.classList.toggle('ho-off', !can);
    if (can) waB.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(message());
    else waB.removeAttribute('href');
  }

  $('ho-go').addEventListener('click', async function () {
    var q = src.value.trim();
    if (!q) { status.textContent = 'Primeiro escreva a mensagem em hebraico.'; src.focus(); return; }
    if (q.length > 4000) { status.textContent = 'A mensagem é longa demais. Até 4.000 caracteres.'; return; }
    var to = lang.value, L = LANGS[to];
    try { localStorage.setItem('ho-lang', to); } catch (_) {}
    status.textContent = 'Traduzindo para ' + L.n + '…';
    this.disabled = true; ok.checked = false; gate();
    try {
      var t = await tr(q, 'he', to);
      out.value = t; out.dir = L.rtl ? 'rtl' : 'ltr'; out.lang = to;
      res.hidden = false;
      status.textContent = 'Traduzindo de volta para o hebraico para você conferir…';
      var b = await tr(t, to, 'he');
      back.textContent = b;
      status.textContent = 'Pronto. Leia a tradução de volta e só então envie.';
      ev('hodaot_translate', { lang: to });
    } catch (e) {
      status.textContent = 'A tradução não funcionou agora. Tente novamente em um minuto.';
    } finally { this.disabled = false; gate(); }
  });
  ok.addEventListener('change', gate);
  out.addEventListener('input', function () { back.textContent = '(Você alterou a tradução. Pressione "Traduzir" novamente para conferir.)'; gate(); });
  lang.addEventListener('change', function () { if (!res.hidden) status.textContent = 'Você mudou o idioma. Pressione "Traduzir" novamente.'; });
  copyB.addEventListener('click', function () {
    var t = message();
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
      copyB.textContent = 'Copiado ✓'; setTimeout(function () { copyB.textContent = 'Copiar'; }, 2500);
    }).catch(function () { out.select(); });
    ev('hodaot_copy', { lang: lang.value });
  });
  waB.addEventListener('click', function (e) {
    if (waB.getAttribute('aria-disabled') === 'true') { e.preventDefault(); status.textContent = 'Primeiro confirme que você conferiu a tradução.'; return; }
    ev('hodaot_wa', { lang: lang.value });
  });
  gate();
})();
