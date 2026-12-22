// סידור אנשי קשר: קורא CSV של גוגל / VCF / רשימה מודבקת, מאחד מספרים לצורה אחת,
// מוצא כפולים (אותו מספר או מייל), בלי שם, בלי מספר, מספר לא תקין, מוסיף/מחליף תגית,
// מוסיף מיילים מקובץ שני (לפי טלפון בלבד), מוציא CSV/VCF ודוח שינויים. שום שדה לא נזרק במיזוג.
// הכול בדפדפן. נשמר רק ב-localStorage של המכשיר.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('sd-work')) return;
  var KEY = 'kelim-sidur';
  var MAXROWS = 150;

  // ---------- מספרים ----------
  function norm(raw) {
    var s = String(raw || '').trim();
    var short = s.replace(/[\s\-]/g, '');
    if (/^[*#]\d{2,5}#?$/.test(short) || /^\d{3,5}$/.test(short)) return { raw: s, key: short, ok: true, kind: 'short' };
    // שולח הודעות SMS בשם (Cal, SHIKUM) – לא מספר, אבל גם לא טעות
    if (/[A-Za-z]/.test(s) && /^[A-Za-z][A-Za-z0-9 .\-]{1,15}$/.test(s)) return { raw: s, key: 'S:' + s.toLowerCase(), ok: true, kind: 'short' };
    var d = s.replace(/[^\d+]/g, '');
    if (d.indexOf('+') > 0) d = d.replace(/\+/g, '');
    if (/^\+9721[5-9]/.test(d)) d = d.slice(4);
    else if (/^\+972/.test(d)) d = '0' + d.slice(4);
    else if (/^00972/.test(d)) d = '0' + d.slice(5);
    else if (/^972\d{8,9}$/.test(d)) d = '0' + d.slice(3);
    else if (/^5\d{8}$/.test(d)) d = '0' + d;
    else if (/^00[1-9]/.test(d)) d = '+' + d.slice(2);
    var kind = '';
    if (/^05\d{8}$/.test(d)) kind = 'mob';
    else if (/^07\d{8}$/.test(d)) kind = 'mob';
    else if (/^0[23489]\d{7}$/.test(d)) kind = 'land';
    else if (/^1[5-9]\d{2}\d{5,6}$/.test(d) || /^153\d{8}$/.test(d)) kind = 'biz';
    else if (/^\+\d{8,15}$/.test(d)) kind = 'abroad';
    return { raw: s, key: d.replace(/^\+/, ''), ok: !!kind, kind: kind, d: d };
  }
  function fmt(p, mode) {
    if (!p.ok) return p.raw;
    var d = p.d || p.key;
    if (p.kind === 'short' || p.kind === 'abroad') return p.kind === 'short' ? (p.key.indexOf('S:') === 0 ? p.raw : p.key) : d;
    if (p.kind === 'biz') return d.length === 11 ? d.slice(0, 3) + '-' + d.slice(3, 4) + '-' + d.slice(4) : d.slice(0, 1) + '-' + d.slice(1, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
    if (mode === 'intl') {
      var r = d.slice(1);
      return p.kind === 'mob' ? '+972 ' + r.slice(0, 2) + '-' + r.slice(2, 5) + '-' + r.slice(5) : '+972 ' + r.slice(0, 1) + '-' + r.slice(1, 4) + '-' + r.slice(4);
    }
    return p.kind === 'mob' ? d.slice(0, 3) + '-' + d.slice(3) : d.slice(0, 2) + '-' + d.slice(2);
  }
  function cleanName(n) {
    return String(n || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  }
  function uniqPhones(list) {
    var seen = {}, out = [];
    list.forEach(function (p) {
      if (!p || !p.raw) return;
      var k = p.key || p.raw;
      if (seen[k]) { if (!seen[k].lab && p.lab) seen[k].lab = p.lab; if (!seen[k].item && p.item) seen[k].item = p.item; return; }
      seen[k] = p; out.push(p);
    });
    return out;
  }
  var MAIL_RE = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g;
  function splitMulti(v) { return String(v || '').split(':::').map(function (x) { return x.trim(); }).filter(Boolean); }
  function addUniq(list, v) { if (v && list.indexOf(v) < 0) list.push(v); }

  // ---------- קריאת קבצים ----------
  function parseCSV(text) {
    var rows = [], row = [], cell = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (q) {
        if (c === '"') { if (text.charAt(i + 1) === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text.charAt(i + 1) === '\n') i++;
        row.push(cell); cell = '';
        if (row.join('') !== '') rows.push(row);
        row = [];
      } else cell += c;
    }
    row.push(cell);
    if (row.join('') !== '') rows.push(row);
    return rows;
  }
  var NAME_MAIN = /^(name|first name|given name|display name|full name|שם|שם פרטי|שם מלא)$/i;
  var NAME_REST = /^(middle name|last name|family name|additional name|name prefix|name suffix|שם משפחה)$/i;
  function isPhoneCol(h) {
    h = h.toLowerCase();
    if (/label|type|תווית|סוג/.test(h)) return false;
    return /phone.*value|phones?$|^mobile|^telephone|^טלפון|נייד/.test(h);
  }
  function isPhoneLabel(x) { return /^phone \d+ - (label|type)$/i.test(x); }
  function labelCol(h, i) {
    var base = h[i].replace(/\s*-\s*value$/i, '');
    if (base === h[i]) return -1;
    var a = h.indexOf(base + ' - Label');
    return a >= 0 ? a : h.indexOf(base + ' - Type');
  }
  function fromCSV(text) {
    var rows = parseCSV(text.replace(/^\ufeff/, ''));
    if (!rows.length) return null;
    var h = rows[0].map(function (x) { return x.trim(); });
    var phoneCols = [], mainCols = [], restCols = [];
    h.forEach(function (x, i) {
      if (isPhoneCol(x)) phoneCols.push(i);
      else if (NAME_MAIN.test(x)) mainCols.push(i);
      else if (NAME_REST.test(x)) restCols.push(i);
    });
    if (!phoneCols.length && !mainCols.length) return fromText(text);
    var contacts = rows.slice(1).map(function (r) {
      var parts = [];
      var full = '';
      mainCols.forEach(function (i) { if (/^(name|display name|full name|שם מלא)$/i.test(h[i]) && r[i]) full = r[i]; });
      if (!full) {
        var rank = function (i) { return /^name prefix$/i.test(h[i]) ? -1 : (/^name suffix$/i.test(h[i]) ? 1e4 : i); };
        mainCols.concat(restCols).sort(function (a, b) { return rank(a) - rank(b); }).forEach(function (i) {
          if (r[i]) parts.push(r[i]);
        });
        full = parts.join(' ');
      }
      var ph = [];
      phoneCols.forEach(function (i) {
        var li = labelCol(h, i);
        String(r[i] || '').split(/:::|;/).map(function (v) { return v.trim(); }).filter(Boolean).forEach(function (v) { var p = norm(v); if (li >= 0 && r[li]) p.lab = r[li]; ph.push(p); });
      });
      var ex = {};
      h.forEach(function (x, i) { if (phoneCols.indexOf(i) < 0 && !isPhoneLabel(x) && mainCols.indexOf(i) < 0 && restCols.indexOf(i) < 0 && r[i]) ex[i] = r[i]; });
      return mk(full, ph, ex);
    });
    return { src: 'csv', headers: h, phoneCols: phoneCols, mainCols: mainCols, restCols: restCols, contacts: contacts };
  }
  function qpDecode(v) {
    var bytes = [], i;
    for (i = 0; i < v.length; i++) {
      if (v.charAt(i) === '=' && /^[0-9A-F]{2}$/i.test(v.substr(i + 1, 2))) { bytes.push(parseInt(v.substr(i + 1, 2), 16)); i += 2; }
      else bytes.push(v.charCodeAt(i) & 255);
    }
    try { return new TextDecoder('utf-8').decode(new Uint8Array(bytes)); } catch (e) { return v; }
  }
  function vUnesc(v) { return v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1'); }
  function unfold(text) {
    var out = [];
    text.replace(/\r\n?/g, '\n').split('\n').forEach(function (l) {
      var i = out.length - 1;
      if (i >= 0 && /^[ \t]/.test(l) && l.trim()) out[i] += l.slice(1);
      else if (i >= 0 && /ENCODING=QUOTED-PRINTABLE/i.test(out[i]) && /=$/.test(out[i])) out[i] = out[i].slice(0, -1) + l;
      else out.push(l);
    });
    return out;
  }
  function fromVCF(text) {
    var contacts = [], cur = null;
    unfold(text).forEach(function (line) {
      if (/^BEGIN:VCARD/i.test(line)) { cur = { fn: '', n: '', ph: [], ex: [] }; return; }
      if (/^END:VCARD/i.test(line)) {
        if (cur) contacts.push(mk(cur.fn || cur.n, cur.ph, cur.ex));
        cur = null; return;
      }
      if (!cur || !line.trim()) return;
      var ci = line.indexOf(':');
      if (ci < 0) return;
      var left = line.slice(0, ci), val = line.slice(ci + 1);
      var params = left.split(';');
      var prop = params[0].replace(/^[^.]*\./, '').toUpperCase();
      if (/ENCODING=QUOTED-PRINTABLE/i.test(left)) val = qpDecode(val);
      if (prop === 'VERSION' || prop === 'PRODID') return;
      if (prop === 'FN') cur.fn = vUnesc(val);
      else if (prop === 'N') {
        var p = val.replace(/\\;/g, '\u0000').split(';').map(function (x) { return vUnesc(x.replace(/\u0000/g, ';')); });
        cur.n = [p[3], p[1], p[2], p[0], p[4]].filter(Boolean).join(' ');
      } else if (prop === 'TEL') {
        var ph = norm(val.replace(/^tel:/i, ''));
        var lab = params.slice(1).filter(function (x) { return !/^(ENCODING|CHARSET)=/i.test(x); }).join(';');
        if (lab) ph.lab = ';' + lab;
        var it = /^([^.]+)\./.exec(params[0]);
        if (it) ph.item = it[1];
        cur.ph.push(ph);
      } else cur.ex.push(line);
    });
    return { src: 'vcf', contacts: contacts };
  }
  var PH_RE = /(\+?\d[\d\s\-().]{5,}\d|\*\d{2,5})/g;
  function fromText(text) {
    var contacts = [];
    text.split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var mails = line.match(MAIL_RE) || [];
      line = line.replace(MAIL_RE, ' ');
      var ph = (line.match(PH_RE) || []).map(norm);
      var name = line.replace(PH_RE, ' ').replace(/[,;|\t:<>]+/g, ' ').replace(/\s-\s/g, ' ');
      var c = mk(name, ph, null);
      if (mails.length) c.mails = mails;
      contacts.push(c);
    });
    return { src: 'text', contacts: contacts };
  }
  var uid = 0;
  function mk(name, ph, ex) {
    return { id: 'c' + (++uid) + Date.now().toString(36), raw: String(name || '').trim(), name: cleanName(name), ph: uniqPhones(ph), ex: ex, sel: false };
  }

  // ---------- מצב ----------
  var S = null, hist = [], view = 'dup', search = '', shown = MAXROWS, pending = null;
  function save() {
    if (!S || S.demo) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {
      say('La liste est trop grande pour être enregistrée sur l’appareil. Vous pouvez continuer, mais ne fermez pas la page en cours de route.');
    }
  }
  function load() {
    try { var j = localStorage.getItem(KEY); if (j) { S = JSON.parse(j); return true; } } catch (e) {}
    return false;
  }
  function snap() {
    var j = JSON.stringify(S);
    hist.push(j);
    while (hist.length > (j.length > 1e6 ? 8 : 30)) hist.shift();
    $('sd-undo').disabled = false;
  }
  function say(t) { $('sd-msg').textContent = t || ''; }
  function begin(res, how) {
    if (!res || !res.contacts.length) { say('Aucun contact trouvé. Vérifiez qu’il s’agit d’un fichier CSV ou VCF, ou que chaque ligne contient un nom et un numéro.'); return; }
    var fixedNames = 0, fixedPh = 0, inner = 0;
    res.contacts.forEach(function (c) {
      if (c.raw !== c.name) { fixedNames++; c.raw0 = c.raw; }
      c.ph.forEach(function (p) { if (p.ok && fmt(p, 'il') !== p.raw && fmt(p, 'intl') !== p.raw) fixedPh++; });
      delete c.raw;
    });
    res.fixedNames = fixedNames; res.fixedPh = fixedPh;
    res.ignore = []; res.log = []; res.fmt = (S && S.fmt) || 'il'; res.demo = /^demo/.test(how);
    S = res; hist = []; $('sd-undo').disabled = true; pending = null; clearPanels();
    search = ''; shown = MAXROWS;
    var C = cats();
    view = ['dup', 'noname', 'bad', 'nophone'].filter(function (k) { return C[k].length; })[0] || 'all';
    save(); show();
    say('Chargement de ' + S.contacts.length + ' contacts.');
    if (how !== 'demo-auto' && window.toolUsed) window.toolUsed('sidur', { how: how, n: S.contacts.length });
  }

  // ---------- שדות ----------
  function isMailCol(h) { return /e-?mail.*(value|address)$|^e-?mails?( \d)?$|מייל|דוא"?ל/i.test(h) && !/label|type|display/i.test(h); }
  function vProp(line) { return line.slice(0, line.search(/[;:]/)).replace(/^[^.]*\./, '').toUpperCase(); }
  function vVal(line) {
    var ci = line.indexOf(':'), v = line.slice(ci + 1);
    return /ENCODING=QUOTED-PRINTABLE/i.test(line.slice(0, ci)) ? qpDecode(v) : v;
  }
  function emails(c) {
    var out = [];
    (c.mails || []).forEach(function (m) { addUniq(out, m); });
    if (S.src === 'csv') Object.keys(c.ex || {}).forEach(function (k) { if (isMailCol(S.headers[k])) splitMulti(c.ex[k]).forEach(function (m) { addUniq(out, m); }); });
    else if (S.src === 'vcf') (c.ex || []).forEach(function (l) { if (vProp(l) === 'EMAIL') addUniq(out, vVal(l).trim()); });
    return out;
  }
  function hasMail(c, m) { m = m.toLowerCase(); return emails(c).some(function (x) { return x.toLowerCase() === m; }); }
  function colIn(headers, name) { var i = headers.indexOf(name); if (i < 0) { headers.push(name); i = headers.length - 1; } return i; }
  function addMail(c, m) {
    if (S.src === 'vcf') { c.ex = c.ex || []; c.ex.push('EMAIL;TYPE=INTERNET:' + m); return; }
    if (S.src === 'csv') {
      c.ex = c.ex || {};
      var n = 1;
      while (c.ex[S.headers.indexOf('E-mail ' + n + ' - Value')]) n++;
      colIn(S.headers, 'E-mail ' + n + ' - Label');
      c.ex[colIn(S.headers, 'E-mail ' + n + ' - Value')] = m;
      return;
    }
    c.mails = (c.mails || []).concat([m]);
  }
  function birthdays(c) {
    var out = [];
    if (S.src === 'csv') Object.keys(c.ex || {}).forEach(function (k) { if (/^birthday$|יום הולדת/i.test(S.headers[k])) addUniq(out, c.ex[k]); });
    else if (S.src === 'vcf') (c.ex || []).forEach(function (l) { if (vProp(l) === 'BDAY') addUniq(out, vVal(l)); });
    return out;
  }
  function logAdd(a, from, to, c, info) { (S.log = S.log || []).push({ a: a, from: from || '', to: to || '', ph: c ? phText(c) : '', info: info || '' }); }
  function rename(c, to, why) {
    if (to === c.name) return;
    if (c.name) { c.old = c.old || []; addUniq(c.old, c.name); }
    logAdd(why, c.name, to, c);
    c.name = to;
  }

  // ---------- ניתוח ----------
  function groups() {
    var parent = {}, byKey = {}, list = S.contacts;
    function f(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
    function link(k, id) { if (byKey[k]) parent[f(id)] = f(byKey[k]); else byKey[k] = id; }
    list.forEach(function (c) { parent[c.id] = c.id; });
    list.forEach(function (c) {
      c.ph.forEach(function (p) { if (p.key && p.key.length >= 7) link(p.key, c.id); });
      emails(c).forEach(function (m) { link('@' + m.toLowerCase(), c.id); });
    });
    var g = {};
    list.forEach(function (c) { var r = f(c.id); (g[r] = g[r] || []).push(c); });
    var dup = [];
    Object.keys(g).forEach(function (k) {
      if (g[k].length < 2) return;
      var items = g[k], sig = items.map(function (c) { return c.id; }).sort().join(',');
      if (S.ignore.indexOf(sig) >= 0) return;
      var cnt = {}, phone = false, office = false;
      items.forEach(function (c) { c.ph.forEach(function (p) { if (p.key && p.key.length >= 7) { cnt[p.key] = (cnt[p.key] || 0) + 1; if (cnt[p.key] > 1) { phone = true; if (p.kind === 'land' || p.kind === 'biz') office = true; } } }); });
      var same = sameName(items) && !(office && !identical(items));
      dup.push({ sig: sig, items: items, why: same ? 'same' : (phone ? 'phone' : 'mail'), office: office });
    });
    var byName = {};
    list.forEach(function (c) { if (c.name) (byName['=' + c.name] = byName['=' + c.name] || []).push(c); });
    var same = [];
    Object.keys(byName).forEach(function (n) {
      var it = byName[n];
      if (it.length < 2) return;
      if (it.every(function (c) { return f(c.id) === f(it[0].id); })) return;
      var sig = 'n:' + it.map(function (c) { return c.id; }).sort().join(',');
      if (S.ignore.indexOf(sig) < 0) same.push({ sig: sig, items: it, why: 'name' });
    });
    return { dup: dup, same: same };
  }
  // "בטוח" = כל המילים של השם הקצר נמצאות בשם הארוך, והתוספת אינה מילת קרבה או מקום (אמא של דוד ≠ דוד), או שאין שם.
  var REL = /^(אמא|אימא|אבא|אשתו|אשת|אישתו|בעלה|בעל|בן|בת|אח|אחות|סבא|סבתא|הורים|משפחה|משפחת|בית|משרד|עבודה|מזכירות|מזכירה)$/;
  function words(n) { return n.replace(/[()'"״׳\-–,.]/g, ' ').split(/\s+/).filter(Boolean); }
  function identical(items) {
    return items.every(function (c) { return c.name && c.name === items[0].name; });
  }
  function sameName(items) {
    var named = items.filter(function (c) { return c.name; });
    if (named.length < 2) return true;
    var big = words(longest(named));
    return named.every(function (c) {
      var w = words(c.name);
      return w.every(function (x) { return big.indexOf(x) >= 0; }) && !big.some(function (x) { return REL.test(x) && w.indexOf(x) < 0; });
    });
  }
  function cats() {
    var G = groups();
    var safe = G.dup.filter(function (g) { return g.why === 'same'; });
    return {
      dup: safe.concat(G.dup.filter(function (g) { return g.why === 'phone'; }), G.same),
      dupPhone: safe.length,
      noname: S.contacts.filter(function (c) { return !c.name; }),
      nophone: S.contacts.filter(function (c) { return !c.ph.length; }),
      bad: S.contacts.filter(function (c) { return c.ph.some(function (p) { return !p.ok; }); }),
      all: S.contacts
    };
  }

  // ---------- פעולות ----------
  function longest(items) {
    return items.map(function (c) { return c.name; }).sort(function (a, b) { return b.length - a.length; })[0] || '';
  }
  function mergeCsv(items) {
    var h = S.headers, out = {}, lost = [], notes = [], labels = [], groups = {};
    var noteCol = -1, labelsCol = -1;
    h.forEach(function (x, i) { if (/^(notes|הערות)$/i.test(x)) noteCol = i; if (/^(labels|group membership)$/i.test(x)) labelsCol = i; });
    items.forEach(function (c) {
      var mine = {};
      Object.keys(c.ex || {}).forEach(function (k) {
        var i = +k, x = h[i], v = c.ex[i], m = /^(.*?) (\d+) - (.+)$/.exec(x);
        if (i === noteCol) { if (!notes.some(function (n) { return n.indexOf(v) >= 0; })) notes.push(v); }
        else if (i === labelsCol) splitMulti(v).forEach(function (l) { addUniq(labels, l); });
        else if (m) { var key = m[1] + '\u0001' + m[2]; (mine[key] = mine[key] || { pre: m[1], f: {} }).f[m[3]] = v; }
        else if (!out[i]) out[i] = v;
        else if (out[i] !== v) {
          if (/e-?mail/i.test(x)) { var parts = splitMulti(out[i]); splitMulti(v).forEach(function (y) { addUniq(parts, y); }); out[i] = parts.join(' ::: '); }
          else addUniq(lost, x + ': ' + v);
        }
      });
      Object.keys(mine).forEach(function (k) {
        var t = mine[k], list = groups[t.pre] = groups[t.pre] || [];
        var vals = t.f.Value ? splitMulti(t.f.Value) : [null];
        vals.forEach(function (val) {
          var f = {};
          Object.keys(t.f).forEach(function (n) { f[n] = t.f[n]; });
          if (val !== null) f.Value = val;
          var sig = (val !== null ? val : Object.keys(f).sort().map(function (n) { return n + '=' + f[n]; }).join('|')).toLowerCase();
          if (!list.some(function (y) { return y.sig === sig; })) list.push({ sig: sig, f: f });
        });
      });
    });
    Object.keys(groups).forEach(function (pre) {
      groups[pre].forEach(function (t, n) {
        Object.keys(t.f).forEach(function (name) { out[colIn(h, pre + ' ' + (n + 1) + ' - ' + name)] = t.f[name]; });
      });
    });
    if (labels.length) out[labelsCol] = labels.join(' ::: ');
    if (lost.length) notes.push('Parmi les fiches fusionnées : ' + lost.join('; '));
    if (notes.length) out[noteCol >= 0 ? noteCol : colIn(h, 'Notes')] = notes.join('\n');
    return out;
  }
  var ONCE = /^(NOTE|BDAY|PHOTO|UID|REV|NICKNAME|GENDER|ANNIVERSARY)$/;
  function mergeVcf(items) {
    var out = [], seen = {}, notes = [], lost = [], once = {}, n = 0;
    items.forEach(function (c) {
      var blocks = [], byItem = {};
      (c.ex || []).forEach(function (l) {
        var m = /^([^.:;]+)\.(.*)$/.exec(l);
        if (!m) blocks.push({ item: null, lines: [l] });
        else { if (!byItem[m[1]]) blocks.push(byItem[m[1]] = { item: m[1], lines: [] }); byItem[m[1]].lines.push(m[2]); }
      });
      var ren = {};
      c.ph.forEach(function (p) { if (p.item) { ren[p.item] = ren[p.item] || 'item' + (++n); } });
      blocks.forEach(function (b) {
        var prop = vProp(b.lines[0]);
        if (!b.item && prop === 'NOTE') {
          var t = vVal(b.lines[0]);
          if (!notes.some(function (x) { return x.indexOf(t) >= 0; })) notes.push(t);
          return;
        }
        var isPhoneItem = b.item && ren[b.item];
        var sig = b.lines.join('\n');
        if (!isPhoneItem) { if (seen[sig]) return; seen[sig] = 1; }
        if (!b.item && ONCE.test(prop)) {
          if (once[prop]) { if (!/^(PHOTO|UID|REV)$/.test(prop)) addUniq(lost, prop + ': ' + vVal(b.lines[0])); return; }
          once[prop] = 1;
        }
        if (!b.item) { out.push(b.lines[0]); return; }
        var name = ren[b.item] || 'item' + (++n);
        b.lines.forEach(function (l) { out.push(name + '.' + l); });
      });
      c.ph.forEach(function (p) { if (p.item) p.item = ren[p.item]; });
    });
    if (lost.length) notes.push('Parmi les fiches fusionnées : ' + lost.join('\\; '));
    if (notes.length) out.push('NOTE:' + notes.join('\\n').replace(/\r?\n/g, '\\n'));
    return out;
  }
  function merge(items, name) {
    var keep = items[0], final = name || longest(items), old = [];
    items.forEach(function (c) {
      (c.old || []).forEach(function (o) { addUniq(old, o); });
      if (c.name && c.name !== final) addUniq(old, c.name);
      logAdd('Fusion', c.name, final, c, emails(c).join(', '));
    });
    var mails = [];
    items.forEach(function (c) { (c.mails || []).forEach(function (m) { addUniq(mails, m); }); });
    if (S.src === 'csv') keep.ex = mergeCsv(items);
    else if (S.src === 'vcf') keep.ex = mergeVcf(items);
    keep.ph = uniqPhones([].concat.apply([], items.map(function (c) { return c.ph; })));
    if (mails.length) keep.mails = mails;
    keep.name = final;
    keep.old = old.filter(function (o) { return o !== final; });
    var drop = items.slice(1).map(function (c) { return c.id; });
    S.contacts = S.contacts.filter(function (c) { return drop.indexOf(c.id) < 0; });
  }

  // ---------- תגית: החלפה או הסרה בסוף השם ----------
  function planSuffix(from, to) {
    var marked = S.contacts.some(function (c) { return c.sel; });
    var hit = S.contacts.filter(function (c) {
      if (marked && !c.sel) return false;
      return c.name === from || c.name.slice(-(from.length + 1)) === ' ' + from;
    });
    var count = {}, taken = {}, isHit = {}, used = {}, plan = [], problems = [];
    hit.forEach(function (c) { isHit[c.id] = 1; c._b = c.name.slice(0, c.name.length - from.length).trim(); count['=' + c._b] = (count['=' + c._b] || 0) + 1; });
    S.contacts.forEach(function (c) { if (!isHit[c.id] && c.name) taken['=' + c.name] = 1; });
    hit.forEach(function (c) {
      var b = c._b, nw = cleanName(b + ' ' + to), digits = '';
      delete c._b;
      c.ph.forEach(function (p) { if (!digits && p.ok && String(p.key).length >= 4) digits = String(p.key).slice(-4); });
      if ((count['=' + b] > 1 || taken['=' + nw] || used['=' + nw]) && digits) nw += ' ' + digits;
      if (!b) problems.push({ c: c, why: 'Le nom se réduit à l’étiquette' });
      else if (taken['=' + nw] || used['=' + nw]) problems.push({ c: c, why: 'Cela créerait un nom en double' });
      else { used['=' + nw] = 1; if (nw !== c.name) plan.push({ id: c.id, old: c.name, nw: nw }); }
    });
    return { plan: plan, problems: problems, marked: marked, from: from, to: to };
  }

  // ---------- מיילים מקובץ שני: לפי אותו טלפון בלבד ----------
  function planMails(res) {
    var other = {};
    res.contacts.forEach(function (o) {
      var ms = (o.mails || []).slice();
      if (res.src === 'csv') Object.keys(o.ex || {}).forEach(function (k) { if (isMailCol(res.headers[k])) splitMulti(o.ex[k]).forEach(function (m) { addUniq(ms, m); }); });
      if (res.src === 'vcf') (o.ex || []).forEach(function (l) { if (vProp(l) === 'EMAIL') addUniq(ms, vVal(l).trim()); });
      if (!ms.length) return;
      o.ph.forEach(function (p) {
        if (!p.key || p.key.length < 7) return;
        var e = other[p.key] = other[p.key] || { mails: [], names: [] };
        ms.forEach(function (m) { addUniq(e.mails, m); });
        addUniq(e.names, cleanName(o.name));
      });
    });
    var owners = {}, out = [], seen = {};
    S.contacts.forEach(function (c) { c.ph.forEach(function (p) { owners[p.key] = (owners[p.key] || 0) + 1; }); });
    S.contacts.forEach(function (c) {
      c.ph.forEach(function (p) {
        var e = other[p.key];
        if (!e) return;
        e.mails.forEach(function (m) {
          var k = c.id + m.toLowerCase();
          if (seen[k] || hasMail(c, m)) return;
          seen[k] = 1;
          var warn = owners[p.key] > 1 ? 'Ce numéro est enregistré chez vous pour plusieurs personnes' : (e.names.length > 1 ? 'Dans le second fichier, ce numéro correspond à plusieurs noms' : (p.kind === 'land' || p.kind === 'biz' ? 'Numéro fixe, peut-être un bureau ou une famille' : ''));
          out.push({ id: c.id, mail: m, name: c.name, other: e.names.filter(Boolean).join(' / '), ph: fmt(p, S.fmt), warn: warn });
        });
      });
    });
    return out;
  }

  function byId(id) { for (var i = 0; i < S.contacts.length; i++) if (S.contacts[i].id === id) return S.contacts[i]; return null; }

  // ---------- תצוגה ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function phText(c) { return c.ph.map(function (p) { return fmt(p, S.fmt); }).join(', '); }
  function clearPanels() { ['sd-sfx-view', 'sd-mail-view'].forEach(function (id) { if ($(id)) $(id).innerHTML = ''; }); if ($('sd-mail-file')) $('sd-mail-file').value = ''; }
  function show() {
    $('sd-work').hidden = false;
    $('sd-report').disabled = !((S.log && S.log.length) || S.fixedNames || S.fixedPh);
    var C = cats();
    var tabs = [['dup', 'Doublons', C.dup.length, 1], ['noname', 'Sans nom', C.noname.length, 1], ['nophone', 'Sans numéro', C.nophone.length, 1], ['bad', 'Numéro non valide', C.bad.length, 1], ['all', 'Tous', C.all.length, 0]];
    $('sd-sum').innerHTML = tabs.map(function (t) {
      return '<button type="button" role="tab" class="sd-chip' + (t[3] && t[2] ? ' warn' : '') + (view === t[0] ? ' on' : '') + '" data-v="' + t[0] + '" aria-selected="' + (view === t[0]) + '">' + t[1] + ' <b>' + t[2] + '</b></button>';
    }).join('');
    var fx = [];
    if (S.fixedPh) fx.push(S.fixedPh + ' numéros mis au même format');
    if (S.fixedNames) fx.push(S.fixedNames + ' noms débarrassés des espaces superflus');
    $('sd-fixed').textContent = fx.length ? '✓ Déjà corrigé automatiquement : ' + fx.join(', ') + '.' : '';
    var h = '';
    if (view === 'dup') {
      if (!C.dup.length) h = '<p class="sd-empty">Aucun doublon. 👌</p>';
      else {
        if (C.dupPhone > 1) h += '<div class="sd-bar" style="margin-top:0"><button class="btn btn-gold btn-sm" type="button" data-a="mergeall">Fusionner d’un coup ' + C.dupPhone + ' doublons sûrs (même numéro ou e-mail, et même nom)</button></div>' +
          '<p class="sd-note">Les fiches avec des noms différents, ou seulement le même nom, ne sont pas fusionnées automatiquement. Passez-les en revue une par une et choisissez le nom définitif.</p>';
        var TITLE = { same: 'Probablement la même personne, enregistrée {n} fois', phone: 'Même numéro, noms différents', mail: 'Même e-mail, noms différents', name: 'Même nom, informations différentes' };
        h += '<div class="sd-list">' + C.dup.slice(0, shown).map(function (g) {
          var names = [], bd = [];
          g.items.forEach(function (c) { if (c.name) addUniq(names, c.name); birthdays(c).forEach(function (b) { addUniq(bd, b); }); });
          var why = g.why === 'name' ? 'C’est peut-être la même personne avec deux numéros, ou deux personnes différentes. Nous ne fusionnons pas sur la seule base du nom : à vous de décider.'
            : (g.why !== 'same' ? 'C’est peut-être la même personne enregistrée deux fois, ou deux personnes ayant un numéro ou un e-mail en commun (bureau, famille).' : '');
          if (g.office && g.why !== 'same') why = '⚠ Numéro fixe partagé, probablement un bureau ou un foyer : il s’agit peut-être de personnes différentes.';
          return '<div class="sd-grp" data-g="' + g.sig + '"><h3>' + TITLE[g.why].replace('{n}', g.items.length) + '</h3><ul>' +
            g.items.map(function (c) { var m = emails(c).join(', '); return '<li>' + (c.name ? esc(c.name) : '<i>(sans nom)</i>') + ' – ' + (esc(phText(c)) || 'Sans numéro') + (m ? ' – <bdi>' + esc(m) + '</bdi>' : '') + '</li>'; }).join('') + '</ul>' +
            (why ? '<p class="why">' + why + '</p>' : '') +
            (bd.length > 1 ? '<p class="why">⚠ Dates d’anniversaire différentes : ' + esc(bd.join(' / ')) + '. La première est conservée et la seconde est inscrite en note.</p>' : '') +
            '<label class="sd-final">Nom après la fusion<input type="text" data-final value="' + esc(longest(g.items)) + '"></label>' +
            (names.length > 1 ? '<div class="sd-pick">' + names.slice(0, 5).map(function (n) { return '<button type="button" class="sd-chip" data-a="pick" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' : '') +
            '<div class="actions"><button class="btn btn-gold btn-sm" type="button" data-a="merge" data-s="' + g.sig + '">Fusionner en une seule fiche</button><button class="btn btn-line btn-sm" type="button" data-a="ignore" data-s="' + g.sig + '">' + (g.why === 'same' ? 'Laisser tel quel' : 'Ce sont des personnes différentes') + '</button></div></div>';
        }).join('') + '</div>';
        if (C.dup.length > shown) h += more();
      }
    } else {
      var list = C[view];
      if (view === 'all') {
        h += '<div class="sd-bar" style="margin-top:0"><input type="text" id="sd-q" placeholder="Rechercher par nom ou numéro" value="' + esc(search) + '"><button class="btn btn-line btn-sm" type="button" data-a="selall">Cocher tous les résultats</button><button class="btn btn-line btn-sm" type="button" data-a="selnone">Tout décocher</button></div>';
        if (search) {
          var q = search.toLowerCase(), qd = search.replace(/\D/g, '');
          list = list.filter(function (c) { return c.name.toLowerCase().indexOf(q) >= 0 || (qd.length > 2 && c.ph.some(function (p) { return (p.key || '').indexOf(qd.replace(/^0/, '')) >= 0; })); });
        }
        var nsel = S.contacts.filter(function (c) { return c.sel; }).length;
        if (nsel) h += '<p class="sd-note">Cochés : ' + nsel + '</p>';
      }
      if (view === 'noname' && list.length) h += '<p class="sd-note">Écrivez un nom à côté du numéro, ou supprimez le numéro inutile.</p>';
      if (view === 'bad' && list.length) h += '<p class="sd-note">Ces numéros ne ressemblent pas à des numéros israéliens valides (un chiffre manque ou il y en a un de trop). Vous pouvez les corriger sur la ligne.</p>';
      if (!list.length) h += '<p class="sd-empty">' + (view === 'all' ? 'Aucun résultat.' : 'Rien à signaler. 👌') + '</p>';
      h += '<div class="sd-list">' + list.slice(0, shown).map(row).join('') + '</div>';
      if (list.length > shown) h += more();
    }
    $('sd-view').innerHTML = h;
    var fr = document.querySelector('input[name=sd-fmt][value="' + S.fmt + '"]');
    if (fr) fr.checked = true;
  }
  function more() { return '<div class="sd-bar"><button class="btn btn-line btn-sm" type="button" data-a="more">Afficher plus</button></div>'; }
  function row(c) {
    var bad = c.ph.filter(function (p) { return !p.ok; }).map(function (p) { return p.raw; });
    return '<div class="sd-row" data-id="' + c.id + '"><input type="checkbox" aria-label="Cocher" data-a="sel"' + (c.sel ? ' checked' : '') + '>' +
      '<div><input type="text" data-f="name" aria-label="Nom" placeholder="Nom" value="' + esc(c.name) + '">' +
      '<input type="text" class="ph" data-f="ph" aria-label="Numéros" inputmode="tel" placeholder="Numéro" value="' + esc(phText(c)) + '">' +
      (bad.length ? '<div class="bad">⚠ Non valide : ' + esc(bad.join(', ')) + '</div>' : '') + '</div>' +
      '<button type="button" class="sd-x" data-a="del" aria-label="Supprimer le contact">✕</button></div>';
  }

  // ---------- ייצוא ----------
  function download(name, text, type) {
    var blob = new Blob([text], { type: type + ';charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function keepOld() { var el = $('sd-keepold'); return !el || el.checked; }
  function oldNote(c) { return keepOld() && c.old && c.old.length ? 'Ancien nom : ' + c.old.join(', ') : ''; }
  // כל השדות של כרטיס VCF בשמות העמודות של גוגל
  function vcfFields(c) {
    var o = {}, n = {}, notes = [];
    function multi(pre, v) { n[pre] = (n[pre] || 0) + 1; o[pre + ' ' + n[pre] + ' - Value'] = v; }
    (c.mails || []).forEach(function (m) { multi('E-mail', m); });
    (c.ex || []).forEach(function (l) {
      var p = vProp(l), v = vVal(l);
      if (p === 'EMAIL') multi('E-mail', v.trim());
      else if (p === 'URL') multi('Website', vUnesc(v));
      else if (p === 'NOTE') notes.push(v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1'));
      else if (p === 'BDAY') o.Birthday = v;
      else if (p === 'ORG') o['Organization Name'] = vUnesc(v.replace(/;+$/, '').replace(/;/g, ' '));
      else if (p === 'TITLE') o['Organization Title'] = vUnesc(v);
      else if (p === 'NICKNAME') o.Nickname = vUnesc(v);
      else if (p === 'CATEGORIES') o.Labels = v.split(',').map(vUnesc).join(' ::: ');
      else if (p === 'ADR') { n.Address = (n.Address || 0) + 1; o['Address ' + n.Address + ' - Formatted'] = v.split(';').map(vUnesc).filter(Boolean).join(', '); }
    });
    if (notes.length) o.Notes = notes.join('\n');
    return o;
  }
  function toCSV() {
    var h, rows;
    if (S.src === 'csv') {
      h = S.headers.slice();
      rows = S.contacts.map(function (c) {
        var r = {};
        Object.keys(c.ex || {}).forEach(function (k) { r[k] = c.ex[k]; });
        var main = S.mainCols.length ? S.mainCols : S.restCols.slice(0, 1);
        S.restCols.forEach(function (i) { r[i] = ''; });
        main.forEach(function (i) { r[i] = c.name; });
        var cols = S.phoneCols.slice(), google = cols.length && /^phone \d+ - value$/i.test(h[cols[0]]);
        if (google) for (var n = cols.length + 1; n <= c.ph.length; n++) { colIn(h, 'Phone ' + n + ' - Label'); cols.push(colIn(h, 'Phone ' + n + ' - Value')); }
        var ph = c.ph.map(function (p) { return fmt(p, S.fmt); });
        cols.forEach(function (col, k) {
          var li = labelCol(h, col);
          r[col] = k === cols.length - 1 ? ph.slice(k).join(' ::: ') : (ph[k] || '');
          if (li >= 0) r[li] = c.ph[k] ? (c.ph[k].lab || 'Mobile') : '';
        });
        (c.mails || []).forEach(function (m, k) { var i = colIn(h, 'E-mail ' + (k + 1) + ' - Value'); if (!r[i]) r[i] = m; });
        var note = oldNote(c);
        if (note) { var ni = -1; h.forEach(function (x, i) { if (/^(notes|הערות)$/i.test(x)) ni = i; }); if (ni < 0) ni = colIn(h, 'Notes'); r[ni] = r[ni] ? r[ni] + '\n' + note : note; }
        return r;
      });
    } else {
      h = ['First Name', 'Last Name'];
      var max = Math.max(1, Math.max.apply(null, S.contacts.map(function (c) { return c.ph.length; })));
      for (var i = 1; i <= max; i++) h.push('Phone ' + i + ' - Label', 'Phone ' + i + ' - Value');
      rows = S.contacts.map(function (c) {
        var o = S.src === 'vcf' ? vcfFields(c) : {};
        if (S.src !== 'vcf') (c.mails || []).forEach(function (m, k) { o['E-mail ' + (k + 1) + ' - Value'] = m; });
        var note = oldNote(c);
        if (note) o.Notes = o.Notes ? o.Notes + '\n' + note : note;
        o['First Name'] = c.name;
        c.ph.forEach(function (p, k) { o['Phone ' + (k + 1) + ' - Label'] = vLabel(p.lab); o['Phone ' + (k + 1) + ' - Value'] = fmt(p, S.fmt); });
        var r = {};
        Object.keys(o).forEach(function (k) { r[colIn(h, k)] = o[k]; });
        return r;
      });
    }
    var out = [h.map(csvCell).join(',')];
    rows.forEach(function (r) { out.push(h.map(function (x, i) { return csvCell(r[i] || ''); }).join(',')); });
    return '\ufeff' + out.join('\r\n') + '\r\n';
  }
  function vLabel(lab) {
    lab = String(lab || '').toUpperCase();
    return /WORK/.test(lab) ? 'Work' : /HOME/.test(lab) ? 'Home' : /FAX/.test(lab) ? 'Fax' : 'Mobile';
  }
  function vEsc(v) { return String(v).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\r?\n/g, '\\n'); }
  function toVCF() {
    return S.contacts.map(function (c) {
      var L = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + vEsc(c.name || phText(c)), 'N:;' + vEsc(c.name) + ';;;'];
      c.ph.forEach(function (p) {
        var type = ';TYPE=CELL';
        if (S.src === 'vcf' && p.lab) type = p.lab;
        else if (p.lab) type = ';TYPE=' + (vLabel(p.lab) === 'Mobile' ? 'CELL' : vLabel(p.lab).toUpperCase());
        L.push((S.src === 'vcf' && p.item ? p.item + '.' : '') + 'TEL' + type + ':' + fmt(p, S.fmt));
      });
      var notes = [];
      (c.mails || []).forEach(function (m) { L.push('EMAIL:' + m); });
      if (S.src === 'vcf') (c.ex || []).forEach(function (l) {
        if (oldNote(c) && vProp(l) === 'NOTE') notes.push(vVal(l).replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1'));
        else L.push(l);
      });
      else if (S.src === 'csv' && c.ex) {
        var adr = {};
        Object.keys(c.ex).forEach(function (k) {
          var x = S.headers[k], v = c.ex[k], m;
          if (isMailCol(x)) splitMulti(v).forEach(function (y) { L.push('EMAIL:' + y); });
          else if (/^birthday$/i.test(x)) L.push('BDAY:' + v);
          else if (/^(notes|הערות)$/i.test(x)) notes.push(v);
          else if (/^organization( 1 -)? name$/i.test(x)) L.push('ORG:' + vEsc(v));
          else if (/^organization( 1 -)? title$/i.test(x)) L.push('TITLE:' + vEsc(v));
          else if (/^nickname$/i.test(x)) L.push('NICKNAME:' + vEsc(v));
          else if (/^website \d+ - value$/i.test(x)) splitMulti(v).forEach(function (y) { L.push('URL:' + y); });
          else if (/^(labels|group membership)$/i.test(x)) L.push('CATEGORIES:' + splitMulti(v).map(vEsc).join(','));
          else if ((m = /^address (\d+) - (formatted|street|city|postal code|country|region)$/i.exec(x))) (adr[m[1]] = adr[m[1]] || {})[m[2].toLowerCase()] = v;
        });
        Object.keys(adr).forEach(function (n) {
          var a = adr[n];
          if (!a.street && !a.city) a.street = a.formatted;
          L.push('ADR:;;' + [a.street, a.city, a.region, a['postal code'], a.country].map(function (y) { return vEsc(y || ''); }).join(';'));
        });
      }
      if (oldNote(c)) notes.push(oldNote(c));
      if (notes.length) L.push('NOTE:' + vEsc(notes.join('\n')));
      L.push('END:VCARD');
      return L.join('\r\n');
    }).join('\r\n') + '\r\n';
  }
  function toReport() {
    var out = [['Action effectuée', 'Ancien nom', 'Nouveau nom', 'Numéros', 'Détails']];
    S.contacts.forEach(function (c) {
      if (c.raw0) out.push(['Espaces nettoyés dans le nom', c.raw0, c.name, phText(c), '']);
      var ch = c.ph.filter(function (p) { return p.ok && fmt(p, S.fmt) !== p.raw; });
      if (ch.length) out.push(['Numéro mis au format', '', c.name, phText(c), 'Avant : ' + ch.map(function (p) { return p.raw; }).join(', ')]);
    });
    (S.log || []).forEach(function (l) { out.push([l.a, l.from, l.to, l.ph, l.info]); });
    return '\ufeff' + out.map(function (r) {
      return r.map(function (v) { v = String(v || ''); return csvCell(/^[=@]/.test(v) ? "'" + v : v); }).join(',');
    }).join('\r\n') + '\r\n';
  }
  function stamp() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  // ---------- אירועים ----------
  $('sd-file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    $('sd-fname').textContent = f.name;
    $('sd-paste').value = '';
    readFile(f, function (res) { begin(res, 'file'); });
  });
  function readFile(f, done) {
    var r = new FileReader();
    r.onload = function () {
      var t = String(r.result || '');
      done(/BEGIN:VCARD/i.test(t) ? fromVCF(t) : (/\.csv$/i.test(f.name) || /,/.test(t.split('\n')[0]) ? fromCSV(t) : fromText(t)));
    };
    r.onerror = function () { say('Impossible de lire le fichier.'); };
    r.readAsText(f);
  }
  $('sd-go').addEventListener('click', function () {
    var t = $('sd-paste').value;
    if (!t.trim()) { say('Collez d’abord une liste : un nom et un numéro par ligne.'); return; }
    begin(/BEGIN:VCARD/i.test(t) ? fromVCF(t) : fromText(t), 'paste');
  });
  var DEMO = 'Dany Cohen 050-1234567\nDany +972501234567\nRuty Abraham ruti@example.com 0526667788\nRuty ruti@example.com\nMaman 052-7654321, 0527654321\n054-9998877\nRuty Lévy\nSarah du gan 03-5551234\nYossi le plombier 052-12345\nMoshé   Yeshivat Shaalvim 0541112233\nMoshé Yeshivat Shaalvim 054-111-2233\nMyriam 0587773344\nDavid 0501112222\nDavid 0503334444\nStandard de la mairie 106';
  $('sd-demo').addEventListener('click', function () { $('sd-paste').value = DEMO; begin(fromText(DEMO), 'demo'); });

  $('sd-sum').addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]');
    if (!b) return;
    view = b.getAttribute('data-v'); shown = MAXROWS; show();
  });
  $('sd-view').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]');
    if (!b) return;
    var a = b.getAttribute('data-a');
    if (a === 'pick') { b.closest('.sd-grp').querySelector('[data-final]').value = b.getAttribute('data-n'); return; }
    var rowEl = b.closest('[data-id]'), c = rowEl && byId(rowEl.getAttribute('data-id'));
    if (a === 'more') { shown += MAXROWS; show(); return; }
    if (a === 'sel') { if (c) { c.sel = b.checked; save(); } return; }
    if (a === 'selall' || a === 'selnone') {
      var ids = {};
      Array.prototype.forEach.call(document.querySelectorAll('#sd-view [data-id]'), function (el) { ids[el.getAttribute('data-id')] = 1; });
      S.contacts.forEach(function (x) { if (a === 'selnone') x.sel = false; else if (ids[x.id] || !search) x.sel = true; });
      save(); show(); return;
    }
    snap();
    var C = cats(), g;
    if (a === 'merge' || a === 'ignore') {
      g = C.dup.filter(function (x) { return x.sig === b.getAttribute('data-s'); })[0];
      if (!g) return;
      if (a === 'merge') { merge(g.items, cleanName(b.closest('.sd-grp').querySelector('[data-final]').value)); say('Fusionnés en une seule fiche. Aucune information n’a été supprimée.'); if (window.toolUsed) window.toolUsed('sidur', { how: 'merge' }); }
      else S.ignore.push(g.sig);
    } else if (a === 'mergeall') {
      var n = 0;
      C.dup.filter(function (x) { return x.why === 'same'; }).forEach(function (x) { merge(x.items); n++; });
      say('Fusion de ' + n + ' doublons.');
      if (window.toolUsed) window.toolUsed('sidur', { how: 'mergeall', n: n });
    } else if (a === 'del' && c) {
      logAdd('Supprimer', c.name, '', c, emails(c).join(', '));
      S.contacts = S.contacts.filter(function (x) { return x !== c; });
    }
    save(); show();
  });
  $('sd-view').addEventListener('change', function (e) {
    var f = e.target.getAttribute('data-f');
    if (!f) return;
    var c = byId(e.target.closest('[data-id]').getAttribute('data-id'));
    if (!c) return;
    snap();
    if (f === 'name') rename(c, cleanName(e.target.value), 'Changement de nom');
    else {
      var labs = {}, before = phText(c);
      c.ph.forEach(function (p) { labs[p.key] = p; });
      c.ph = uniqPhones((e.target.value.match(PH_RE) || []).map(norm).map(function (p) { var o = labs[p.key]; if (o) { p.lab = o.lab; p.item = o.item; } return p; }));
      if (before !== phText(c)) logAdd('Modification du numéro', c.name, c.name, c, 'Avant : ' + before);
    }
    save(); show();
  });
  $('sd-view').addEventListener('input', function (e) {
    if (e.target.id !== 'sd-q') return;
    search = e.target.value; shown = MAXROWS;
    var pos = e.target.selectionStart;
    show();
    var q = $('sd-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (er) {} }
  });
  $('sd-undo').addEventListener('click', function () {
    if (!hist.length) return;
    S = JSON.parse(hist.pop());
    pending = null; clearPanels();
    this.disabled = !hist.length;
    save(); show(); say('Annulé.');
  });
  $('sd-tag-go').addEventListener('click', function () {
    var t = cleanName($('sd-tag').value);
    var sel = S.contacts.filter(function (c) { return c.sel; });
    if (!t) { say('Écrivez d’abord l’étiquette.'); return; }
    if (!sel.length) { say('Cochez d’abord des personnes dans la liste (onglet « Tous »).'); return; }
    snap();
    var n = 0, had = 0, noname = 0;
    sel.forEach(function (c) {
      if (!c.name) noname++;
      else if (c.name.indexOf(t) >= 0) had++;
      else { rename(c, cleanName(c.name + ' ' + t), 'Ajout d’une étiquette'); n++; }
      c.sel = false;
    });
    save(); show();
    var ext = [];
    if (had) ext.push(had + ' avaient déjà l’étiquette');
    if (noname) ext.push(noname + ' sans nom, donnez-leur d’abord un nom');
    say('Étiquette ajoutée à' + n + ' personnes' + (ext.length ? ' (' + ext.join(', ') + ').' : '.'));
    if (window.toolUsed) window.toolUsed('sidur', { how: 'tag', n: n });
  });
  $('sd-sfx-go').addEventListener('click', function () {
    var from = cleanName($('sd-sfx-old').value), to = cleanName($('sd-sfx-new').value), box = $('sd-sfx-view');
    if (!from) { box.innerHTML = '<p class="sd-note">Écrivez d’abord l’ancienne étiquette, telle qu’elle figure à la fin du nom.</p>'; return; }
    pending = planSuffix(from, to);
    var P = pending;
    var h = '<p class="sd-note">' + (P.marked ? 'Uniquement parmi les fiches cochées : ' : '') + P.plan.length + ' noms vont changer' + (P.problems.length ? ', ' + P.problems.length + ' restent tels quels' : '') + '.</p>';
    if (P.plan.length) h += '<ul class="sd-prev">' + P.plan.slice(0, 60).map(function (x) { return '<li>' + esc(x.old) + ' ← <b>' + esc(x.nw) + '</b></li>'; }).join('') + (P.plan.length > 60 ? '<li>Et encore : ' + (P.plan.length - 60) + '…</li>' : '') + '</ul>';
    if (P.problems.length) h += '<ul class="sd-prev">' + P.problems.slice(0, 20).map(function (x) { return '<li>⚠ ' + esc(x.c.name) + ': ' + x.why + '</li>'; }).join('') + '</ul>';
    if (P.plan.length) h += '<button class="btn btn-gold btn-sm" type="button" id="sd-sfx-ok">Confirmer et modifier ' + P.plan.length + ' noms</button>';
    box.innerHTML = h;
  });
  $('sd-sfx-view').addEventListener('click', function (e) {
    if (e.target.id !== 'sd-sfx-ok' || !pending) return;
    snap();
    var n = 0;
    pending.plan.forEach(function (x) { var c = byId(x.id); if (c && c.name === x.old) { rename(c, x.nw, pending.to ? 'Remplacement d’étiquette' : 'Suppression d’étiquette'); c.sel = false; n++; } });
    pending = null; this.innerHTML = ''; save(); show();
    say('Modification de ' + n + ' noms.'); this.innerHTML = '<p class="sd-note">✓ Modification de ' + n + ' noms. Vous pouvez annuler avec le bouton d’annulation.</p>';
    if (window.toolUsed) window.toolUsed('sidur', { how: 'suffix', n: n });
  });
  var mailPlan = [];
  $('sd-mail-file').addEventListener('change', function () {
    var f = this.files && this.files[0], box = $('sd-mail-view');
    if (!f || !S) return;
    readFile(f, function (res) {
      mailPlan = res && res.contacts.length ? planMails(res) : [];
      if (!mailPlan.length) { box.innerHTML = '<p class="sd-note">Aucun nouvel e-mail trouvé pour les numéros de votre liste.</p>'; return; }
      box.innerHTML = '<p class="sd-note">' + mailPlan.length + ' e-mails possibles. Vérifiez la sélection et confirmez.</p><ul class="sd-prev sd-mails">' + mailPlan.map(function (x, i) {
        return '<li><label><input type="checkbox" data-m="' + i + '"' + (x.warn ? '' : ' checked') + '> <span>' + (esc(x.name) || '<i>(sans nom)</i>') + ' (' + esc(x.ph) + ') ← <bdi>' + esc(x.mail) + '</bdi>' + (x.other && x.other !== x.name ? '<br><small>Dans le second fichier : ' + esc(x.other) + '</small>' : '') + (x.warn ? '<br><small class="bad">⚠ ' + x.warn + '</small>' : '') + '</span></label></li>';
      }).join('') + '</ul><button class="btn btn-gold btn-sm" type="button" id="sd-mail-ok">Ajouter les e-mails cochés</button>';
    });
  });
  $('sd-mail-view').addEventListener('click', function (e) {
    if (e.target.id !== 'sd-mail-ok') return;
    var picked = Array.prototype.map.call(this.querySelectorAll('[data-m]:checked'), function (el) { return mailPlan[+el.getAttribute('data-m')]; });
    if (!picked.length) { say('Aucun e-mail coché.'); return; }
    snap();
    var n = 0;
    picked.forEach(function (x) { var c = x && byId(x.id); if (c && !hasMail(c, x.mail)) { addMail(c, x.mail); logAdd('Ajout d’un e-mail', c.name, c.name, c, x.mail); n++; } });
    mailPlan = []; $('sd-mail-file').value = ''; save(); show();
    this.innerHTML = '<p class="sd-note">✓ Ajout de ' + n + ' e-mails. Ils figureront dans le fichier que vous téléchargerez.</p>';
    say('Ajout de ' + n + ' e-mails.');
    if (window.toolUsed) window.toolUsed('sidur', { how: 'mails', n: n });
  });
  $('sd-report').addEventListener('click', function () {
    download('rapport-modifications-' + stamp() + '.csv', toReport(), 'text/csv');
    if (window.toolUsed) window.toolUsed('sidur', { how: 'report' });
  });
  Array.prototype.forEach.call(document.querySelectorAll('input[name=sd-fmt]'), function (r) {
    r.addEventListener('change', function () { if (S) { S.fmt = this.value; save(); show(); } });
  });
  $('sd-csv').addEventListener('click', function () {
    download('contacts-ranges-' + stamp() + '.csv', toCSV(), 'text/csv');
    if (window.toolUsed) window.toolUsed('sidur', { how: 'csv', n: S.contacts.length });
  });
  $('sd-vcf').addEventListener('click', function () {
    download('contacts-ranges-' + stamp() + '.vcf', toVCF(), 'text/vcard');
    if (window.toolUsed) window.toolUsed('sidur', { how: 'vcf', n: S.contacts.length });
  });
  $('sd-wipe').addEventListener('click', function () {
    if (!confirm('Effacer la liste de cet appareil ? Les contacts du téléphone et de Google ne sont pas touchés.')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    S = null; hist = []; pending = null; clearPanels(); $('sd-work').hidden = true; $('sd-paste').value = ''; $('sd-file').value = '';
    say('Effacée de l’appareil.');
  });

  // כניסה ראשונה: דוגמה מלאה. כניסה חוזרת: העבודה הקודמת.
  if (load() && S && S.contacts && !S.demo) { show(); say('Reprise là où vous vous étiez arrêté : ' + S.contacts.length + ' contacts.'); }
  else { $('sd-paste').value = DEMO; var d = fromText(DEMO); begin(d, 'demo-auto'); say('Voici à quoi cela ressemble, avec une liste d’exemple. Choisissez votre fichier ou collez une liste.'); }

  window.__sidur = { norm: norm, fmt: fmt, fromCSV: fromCSV, fromVCF: fromVCF, fromText: fromText, toCSV: function () { return toCSV(); }, toVCF: function () { return toVCF(); }, toReport: function () { return toReport(); }, groups: function () { return groups(); }, merge: merge, planSuffix: planSuffix, planMails: planMails, emails: emails, state: function () { return S; } };
})();
