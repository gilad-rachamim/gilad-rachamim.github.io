/* מנוע משותף לדפי הכתיבה בספרים. נתונים: window.DAPIM = {key,title,file,sections:[{id,t,p,f:[]}]}
   הכול נשמר במכשיר בלבד (localStorage). שום דבר לא נשלח. */
(function () {
  'use strict';
  var D = window.DAPIM, P = 'dapim:' + D.key + ':', MARK = '#DAPIM ';
  var $ = function (id) { return document.getElementById('dp-' + id); };
  var root = $('s'), st = $('st'), areas = [];

  function say(m) { st.textContent = m; }
  function get(k) { try { return localStorage.getItem(P + k) || ''; } catch (e) { return ''; } }
  function put(k, v) {
    try { if (v) localStorage.setItem(P + k, v); else localStorage.removeItem(P + k); return true; }
    catch (e) { return false; }
  }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function show(a) { a.nextSibling.textContent = a.value; }

  D.sections.forEach(function (c) {
    var sec = el('section'), h = el('h2', c.t);
    if (c.p) h.appendChild(el('span', 'p. ' + c.p + ' en el libro', 'pg'));
    sec.appendChild(h);
    c.f.forEach(function (label, i) {
      var id = c.id + '-' + i, l = el('label', label), a = el('textarea');
      l.htmlFor = a.id = 'dp-' + id;
      a.value = get(id);
      a.oninput = function () {
        show(a);
        var ok = put(id, a.value);
        say(ok ? 'Guardado en este dispositivo' : 'Su navegador no guarda. Toque "Guardar en archivo".');
      };
      sec.appendChild(l); sec.appendChild(a); sec.appendChild(el('div', a.value, 'pv'));
      areas.push({ a: a, id: id, sec: c.t, label: label });
    });
    root.appendChild(sec);
  });

  /* בקשה מהדפדפן לא למחוק את האחסון (לא כל דפדפן נענה) */
  function persist() {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    document.removeEventListener('input', persist);
  }
  document.addEventListener('input', persist);

  function asText() {
    var t = D.title + '\n', last = '', data = {};
    areas.forEach(function (x) {
      if (x.sec !== last) { t += '\n== ' + x.sec + ' ==\n'; last = x.sec; }
      t += x.label + ':\n' + x.a.value + '\n\n';
      if (x.a.value) data[x.id] = x.a.value;
    });
    t += '\nLa siguiente línea sirve para restaurar su trabajo en la página. No la edite.\n' + MARK + JSON.stringify({ key: D.key, v: data }) + '\n';
    return t;
  }

  function download(blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = D.file;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
    say('El archivo se descargó. Verifique que esté en su carpeta de Descargas.');
  }

  $('save').onclick = function () {
    var blob = new Blob(['\ufeff' + asText()], { type: 'text/plain;charset=utf-8' });
    var touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    var f = null;
    try { f = new File([blob], D.file, { type: 'text/plain' }); } catch (e) {}
    if (touch && f && navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f] }).then(function () { say('El archivo se guardó o se envió según su elección.'); })
        .catch(function (e) { if (e.name !== 'AbortError') download(blob); });
    } else download(blob);
  };

  $('load').onclick = function () { $('file').click(); };
  $('file').onchange = function () {
    var file = this.files[0], input = this;
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      input.value = '';
      var text = String(r.result), at = text.lastIndexOf('\n' + MARK), o = null;
      try { o = JSON.parse(text.slice(at + 1 + MARK.length).split('\n')[0]); } catch (e) {}
      if (at < 0 || !o || o.key !== D.key || !o.v) { say('Este no es un archivo guardado desde esta página.'); return; }
      var clash = areas.some(function (x) { return x.a.value && o.v[x.id] && x.a.value !== o.v[x.id]; });
      if (clash && !confirm('La página ya tiene texto. ¿Reemplazarlo con el contenido del archivo?')) return;
      var saved = true;
      areas.forEach(function (x) {
        var v = o.v[x.id];
        if (typeof v !== 'string') return;
        x.a.value = v; show(x.a);
        saved = put(x.id, v) && saved;
      });
      say(saved ? 'Su texto se restauró desde el archivo.' : 'Su texto se muestra, pero el navegador no lo guarda.');
    };
    r.readAsText(file);
  };

  $('pr').onclick = function () { window.print(); };

  $('del').onclick = function () {
    if (!confirm('¿Borrar todo lo que escribió en esta página de este dispositivo? Esto no se puede deshacer.')) return;
    areas.forEach(function (x) { x.a.value = ''; show(x.a); put(x.id, ''); });
    say('Eliminado');
  };
})();
