/* הקראת טקסט בעברית בקול אנושי – /kelim/tochen/hakraa/
   קובץ PDF, Word, טקסט, סריקה או תמונות -> קטעים -> שרת הקול (kelim-hakraa) -> MP3 בדפדפן -> נשמר במכשיר (IndexedDB).
   הכול בנוי למקלדת ולקורא מסך: כפתורים אמיתיים, הודעות מצב קצרות, התקדמות שמוכרזת רק כל עשרה אחוזים. */
(function () {
  'use strict';
  var app = document.getElementById('hk-app');
  if (!app) return;
  function $(id) { return document.getElementById(id); }

  var API = 'https://kelim-hakraa.gilad4049.workers.dev';
  try { if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && localStorage.getItem('hk_hakraa_api')) API = localStorage.getItem('hk_hakraa_api'); } catch (e) {}
  var SEG = 1200, FIRST = 500, MAX_CHARS = 1500000;

  if (/[?&]embed=1/.test(location.search)) document.documentElement.classList.add('hk-embed');

  var used = {};
  function track(how) {
    var now = Date.now();
    if (used[how] && now - used[how] < 30000) return;
    used[how] = now;
    try { window.toolUsed && window.toolUsed('hakraa', { how: how }); } catch (e) {}
  }

  // ---------- רכיבים ----------
  var src = $('hk-src'), fileIn = $('hk-file'), go = $('hk-go'), stop = $('hk-stop'), status = $('hk-status'), prog = $('hk-prog'),
      progT = $('hk-prog-t'), player = $('hk-player'), audio = $('hk-audio'), bPlay = $('hk-play'), bBack = $('hk-back'), bFwd = $('hk-fwd'),
      bPrev = $('hk-prev'), bNext = $('hk-next'), rate = $('hk-rate'), where = $('hk-where'), chList = $('hk-chapters'), chBox = $('hk-ch-box'),
      bDl = $('hk-dl'), bDevice = $('hk-device'), mine = $('hk-mine'), mineBox = $('hk-mine-box'), title = $('hk-title'), count = $('hk-count'),
      fname = $('hk-fname'), bText = $('hk-showtext'), textBox = $('hk-text');

  function say(t, bad) { status.textContent = t || ''; status.classList.toggle('bad', !!bad); }
  function voice() { var r = document.querySelector('input[name="hk-voice"]:checked'); return r ? r.value : 'm'; }
  function mode() { var r = document.querySelector('input[name="hk-mode"]:checked'); return r ? r.value : 'full'; }

  // ---------- שמירה במכשיר ----------
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok, bad) {
      var r = indexedDB.open('hk_hakraa', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('docs', { keyPath: 'id' }); r.result.createObjectStore('aud'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { bad(r.error); };
    });
    return dbp;
  }
  function tx(store, rw, fn) {
    return db().then(function (d) {
      return new Promise(function (ok, bad) {
        var t = d.transaction(store, rw ? 'readwrite' : 'readonly'), q = fn(t.objectStore(store));
        t.oncomplete = function () { ok(q && q.result); };
        t.onerror = t.onabort = function () { bad(t.error); };
      });
    }).catch(function () { return undefined; });
  }
  var mem = {};  // גיבוי כשאין IndexedDB (גלישה פרטית)
  function putAud(id, i, blob) { mem[id + ':' + i] = blob; return tx('aud', true, function (s) { return s.put(blob, id + ':' + i); }); }
  function getAud(id, i) {
    if (mem[id + ':' + i]) return Promise.resolve(mem[id + ':' + i]);
    return tx('aud', false, function (s) { return s.get(id + ':' + i); }).then(function (b) { if (b) mem[id + ':' + i] = b; return b; });
  }
  function putDoc(d) { return tx('docs', true, function (s) { return s.put(d); }); }
  function allDocs() { return tx('docs', false, function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return y.at - x.at; }); }); }
  function delDoc(d) {
    for (var i = 0; i < d.segs.length; i++) delete mem[d.id + ':' + i];
    return tx('aud', true, function (s) { return s.delete(IDBKeyRange.bound(d.id + ':', d.id + ':￿')); })
      .then(function () { return tx('docs', true, function (s) { return s.delete(d.id); }); });
  }

  // ---------- קריאת קבצים (אותה דרך כמו במתרגם) ----------
  function loadScript(u) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  }
  function reflow(t) {
    var outp = [], cur = '';
    t.split('\n').forEach(function (ln) {
      ln = ln.trim();
      if (!ln) { if (cur) outp.push(cur); cur = ''; outp.push(''); return; }
      if (!cur) { cur = ln; return; }
      if (/[.!?:;׃"”)\]]$/.test(cur) || cur.length < 45 || /^[-•●▪*\d]+[.)]?\s/.test(ln)) { outp.push(cur); cur = ln; }
      else cur += ' ' + ln;
    });
    if (cur) outp.push(cur);
    return outp.join('\n').replace(/\n{3,}/g, '\n\n');
  }
  async function zipEntry(buf, name) {
    var dv = new DataView(buf), e = buf.byteLength - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('zip');
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), dec = new TextDecoder();
    for (var i = 0; i < n; i++) {
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true),
          xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      if (dec.decode(new Uint8Array(buf, p + 46, nl)) === name) {
        var start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
        var data = new Uint8Array(buf, start, csize);
        if (method === 0) return data;
        var ds = new DecompressionStream('deflate-raw');
        return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer());
      }
      p += 46 + nl + xl + cl;
    }
    throw new Error('no ' + name);
  }
  async function docxText(buf) {
    var xml = new TextDecoder().decode(await zipEntry(buf, 'word/document.xml'));
    var d = new DOMParser().parseFromString(xml, 'application/xml'), out = [];
    [].forEach.call(d.getElementsByTagNameNS('*', 'p'), function (p) {
      var t = '';
      [].forEach.call(p.getElementsByTagNameNS('*', '*'), function (el) {
        if (el.localName === 't') t += el.textContent;
        else if (el.localName === 'tab') t += ' ';
        else if (el.localName === 'br') t += '\n';
      });
      out.push(t);
    });
    return out.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  var docName = '';
  async function fromFiles(list) {
    var files = [].slice.call(list || []);
    if (!files.length) return;
    if (running) { say('קודם עוצרים את ההמרה שרצה עכשיו.', true); return; }
    var imgs = files.filter(HKScan.isImage);
    if (imgs.length) { pickImages(HKScan.sortImages(imgs)); return; }
    var file = files[0], name = file.name || '', low = name.toLowerCase(), text = '';
    dropJob(); orderBox.hidden = true;
    say('קורא את הקובץ…');
    try {
      var buf = await file.arrayBuffer();
      if (HKScan.isPdf(file)) {
        var pdf = await HKScan.openPdf(buf, function (i, n) { if (i === 1 || i % Math.max(1, Math.round(n / 10)) === 0) say('פותח את הקובץ, עמוד ' + i + ' מתוך ' + n); });
        if (pdf.scanned) {
          fname.textContent = 'הקובץ: ' + name;
          await newScan('s' + hash(name + '|' + file.size), name.replace(/\.[a-z0-9]+$/i, ''), pdf.pages);
          track('scan_pdf');
          return;
        }
        text = pdf.texts.map(reflow).join('\n\n');
      }
      else if (/\.docx$/.test(low)) text = await docxText(buf);
      else if (/\.txt$/.test(low) || /^text\//.test(file.type)) text = new TextDecoder().decode(buf);
      else if (/\.doc$/.test(low)) { say('קובץ Word ישן (doc) לא נתמך. שמרו אותו ב-Word כ-docx ונסו שוב.', true); return; }
      else { say('אפשר להעלות קובץ PDF, Word (docx), TXT או תמונות של דפים.', true); return; }
    } catch (e) {
      say(e && e.message === 'load' ? 'לא הצלחנו לטעון את הרכיב שקורא קובצי PDF. ייתכן שסינון האינטרנט חוסם אותו, או שהחיבור איטי. נסו שוב, או הדביקו את הטקסט בתיבה.'
        : 'לא הצלחתי לקרוא את הקובץ. נסו קובץ אחר, או הדביקו את הטקסט בתיבה.', true);
      return;
    }
    text = text.trim();
    if (text.length < 20) { say('לא נמצא טקסט בקובץ. אפשר לצלם את הדפים ולהעלות כתמונות.', true); return; }
    docName = name.replace(/\.[a-z0-9]+$/i, '');
    src.value = text.slice(0, MAX_CHARS);
    fname.textContent = 'הקובץ: ' + name;
    counter();
    say('הקובץ נקרא: ' + words(text) + ' מילים. בוחרים קול ולוחצים "המר לקובץ קול".');
    track('file');
    go.focus();
  }

  // ---------- קישור מגוגל דרייב (דף הקראת PDF) ----------
  var driveIn = $('hk-drive'), driveGo = $('hk-drive-go');
  var DRIVE_ERR = {
    bad: 'זה לא נראה כמו קישור לקובץ בגוגל דרייב. בדרייב לוחצים "שיתוף" ואז "העתקת קישור".',
    private: 'הקובץ לא משותף. בדרייב לוחצים "שיתוף", בוחרים "כל מי שיש לו הקישור", ומעתיקים שוב.',
    too_big: 'הקובץ גדול מ-20 מגה. מורידים אותו ומעלים כאן, או מפצלים אותו.',
    quota: 'נגמרה מכסת הקבצים מדרייב להיום. אפשר להוריד את הקובץ ולהעלות כאן.',
    busy: 'גוגל דרייב לא ענה. נסו שוב עוד דקה, או הורידו את הקובץ והעלו אותו כאן.'
  };
  function driveLink(s) {
    var u; try { u = new URL(String(s).trim()); } catch (e) { return null; }
    if (u.hostname !== 'drive.google.com' && u.hostname !== 'docs.google.com') return null;
    var m = /\/(document|presentation|file)\/(?:u\/\d+\/)?d\/([\w-]{20,})/.exec(u.pathname);
    var id = m ? m[2] : u.searchParams.get('id');
    if (!id || !/^[\w-]{20,100}$/.test(id)) return null;
    return { id: id, kind: m ? m[1] : 'file', rk: u.searchParams.get('resourcekey') || '' };
  }
  async function fromDrive() {
    var l = driveLink(driveIn.value);
    if (!l) { say(DRIVE_ERR.bad, true); return; }
    if (running) { say('קודם עוצרים את ההמרה שרצה עכשיו.', true); return; }
    driveGo.disabled = true; say('מביא את הקובץ מדרייב…');
    var file;
    try {
      var r = await fetch(API + '/drive?id=' + l.id + '&kind=' + l.kind + (l.rk ? '&rk=' + encodeURIComponent(l.rk) : ''));
      if (/json/.test(r.headers.get('content-type') || '')) { say(DRIVE_ERR[(await r.json()).error] || DRIVE_ERR.busy, true); return; }
      if (!r.ok) throw new Error(r.status);
      var buf = await r.arrayBuffer(), head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
      var name = ''; try { name = decodeURIComponent(r.headers.get('x-name') || ''); } catch (e) {}
      // סוג הקובץ לפי הבתים הראשונים, לא לפי השם
      var ext = head[0] === 0x25 && head[1] === 0x50 ? 'pdf' : head[0] === 0x50 && head[1] === 0x4b ? 'docx' : head[0] === 0xd0 && head[1] === 0xcf ? 'doc'
        : (head[0] === 0xff && head[1] === 0xd8) || (head[0] === 0x89 && head[1] === 0x50) ? 'jpg' : 'txt';
      file = new File([buf], (name.replace(/\.[a-z0-9]+$/i, '') || 'מסמך מדרייב') + '.' + ext,
        { type: { pdf: 'application/pdf', jpg: 'image/jpeg', txt: 'text/plain' }[ext] || '' });
    } catch (e) { say(DRIVE_ERR.busy, true); return; }
    finally { driveGo.disabled = false; }
    track('drive');
    fromFiles([file]);
  }
  if (driveIn && driveGo) {
    driveGo.addEventListener('click', function () { wake(); fromDrive(); });
    driveIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); wake(); fromDrive(); } });
  }

  // ---------- סדר התמונות לפני שמתחילים ----------
  var orderBox = document.createElement('div'), picked = [], thumbs = [];
  orderBox.className = 'hk-order'; orderBox.hidden = true;
  fname.parentNode.insertAdjacentElement('afterend', orderBox);
  function pickImages(imgs) {
    if (imgs.length === 1) { orderBox.hidden = true; startImages(imgs); return; }
    picked = imgs; drawOrder();
    say('בחרתם ' + imgs.length + ' תמונות. בודקים שהסדר נכון ולוחצים "להקריא".');
  }
  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function drawOrder() {
    thumbs.forEach(function (u) { URL.revokeObjectURL(u); }); thumbs = [];
    orderBox.textContent = ''; orderBox.hidden = !picked.length;
    if (!picked.length) return;
    var ol = mk('ol', 'hk-thumbs');
    picked.forEach(function (f, i) {
      var li = mk('li'), im = mk('img'), u = URL.createObjectURL(f);
      thumbs.push(u); im.src = u; im.alt = 'דף ' + (i + 1); li.appendChild(im);
      li.appendChild(mk('span', '', 'דף ' + (i + 1)));
      [['⬆', -1, 'להקדים את דף '], ['⬇', 1, 'לאחר את דף '], ['✕', 0, 'להסיר את דף ']].forEach(function (a) {
        var b = mk('button', 'btn btn-line btn-sm', a[0]); b.type = 'button'; b.setAttribute('aria-label', a[2] + (i + 1));
        b.disabled = (a[1] < 0 && !i) || (a[1] > 0 && i === picked.length - 1);
        b.addEventListener('click', function () {
          if (!a[1]) picked.splice(i, 1); else picked.splice(i + a[1], 0, picked.splice(i, 1)[0]);
          drawOrder();
        });
        li.appendChild(b);
      });
      ol.appendChild(li);
    });
    var ok = mk('button', 'btn btn-gold hk-go', 'להקריא את ' + picked.length + ' התמונות'); ok.type = 'button';
    ok.addEventListener('click', function () { wake(); var list = picked; picked = []; drawOrder(); startImages(list); });
    orderBox.appendChild(ol); orderBox.appendChild(ok);
  }
  function startImages(imgs) {
    if (!imgs.length) return;
    dropJob(); fname.textContent = '';
    var key = 'p' + hash(imgs.map(function (f) { return f.name + ':' + f.size + ':' + f.lastModified; }).join('|'));
    newScan(key, 'תמונות ' + new Date().toLocaleDateString('he-IL'), imgs.map(HKScan.imagePage));
    track('scan_images');
  }
  // צילום נוסף מצטרף לאותה הקראה
  function addShot(f) {
    if (!f) return;
    if (running) { say('קודם עוצרים את ההמרה שרצה עכשיו.', true); return; }
    if (job && job.camera && cur === job.doc) {
      job.pages.push(HKScan.imagePage(f)); cur.pages = job.pages.length;
      if (!device) job.from = cur.segs.length;
      runScan(job);
    } else {
      dropJob(); orderBox.hidden = true;
      newScan('c' + Date.now().toString(36), 'צילום ' + new Date().toLocaleDateString('he-IL'), [HKScan.imagePage(f)]);
      job.camera = true;
    }
    track('scan_camera');
  }

  // ---------- קריאת סריקה, עמוד אחרי עמוד ----------
  var job = null;
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function dropJob() { if (job) job.dead = true; job = null; stop.hidden = true; go.disabled = false; stop.textContent = 'לעצור את ההמרה'; }
  function newScan(key, name, pages) {
    pause(); stopDevice();
    var j = job = { pages: pages, state: {}, from: 0, running: false, doc: null };
    return tx('docs', false, function (s) { return s.get(key); }).then(function (old) {
      if (j !== job) return;
      var d = old && old.scan ? old : { id: key, name: name, at: Date.now(), voice: voice(), mode: 'full', scan: true, text: '', body: '', carry: '',
        segs: [], chapters: [{ title: 'כל הטקסט', from: 0 }], have: [], sec: [], done: 0, pagesDone: 0, pos: { i: 0, t: 0 } };
      d.pages = pages.length; j.doc = d; docName = d.name;
      src.value = d.text; counter(); open(d, true); player.hidden = false;
      if (d.segs.length) { j.from = -1; autoDevice(Math.min(idx, d.segs.length - 1), 'ממשיכים מהמקום שבו עצרתם, בקול של המכשיר.'); }
      return runScan(j);
    });
  }
  function addText(d, t, last) {
    t = ((d.carry ? d.carry + ' ' : '') + t).trim(); d.carry = '';
    // משפט שנקטע בסוף העמוד מחכה להמשך שלו
    if (!last) {
      var m = t.match(/^([\s\S]*[.?!]["'״]?)\s+([^.?!]{1,300})$/);
      if (m) { t = m[1]; d.carry = m[2].trim(); }
    }
    if (!t) return;
    d.text = clean((d.text ? d.text + '\n' : '') + t); d.body = d.text;
    split(t).segs.forEach(function (s) { d.segs.push({ t: s.t, ch: 0 }); });
  }
  async function runScan(j) {
    var d = j.doc;
    if (j.running || !d) return;
    j.running = true; j.halt = false;
    stop.hidden = false; stop.textContent = 'לעצור את קריאת הדפים'; go.disabled = true;
    HKScan.awake(true);
    var failed = false;
    while (!j.dead && !j.halt && d.pagesDone < j.pages.length) {
      var i = d.pagesDone, n = j.pages.length;
      prog.hidden = false; prog.value = Math.round(100 * i / n); progT.textContent = 'קורא דף ' + (i + 1) + ' מתוך ' + n;
      if (!device) say('קורא דף ' + (i + 1) + ' מתוך ' + n + '. ההקראה תתחיל מיד כשיהיה מוכן.');
      var r;
      try { r = await HKScan.readPage(j.pages[i], j.state); }
      catch (e) {
        if (e && e.message === 'load') { say('לא הצלחנו לטעון את הרכיב שקורא את הדפים. ייתכן שסינון האינטרנט חוסם אותו, או שאין חיבור. אפשר לנסות שוב בעוד רגע.', true); failed = true; break; }
        r = { text: '' };
      }
      if (j.dead) return;
      d.pagesDone++;
      addText(d, r.text, d.pagesDone >= j.pages.length);
      if (cur === d) {
        src.value = d.text.slice(0, MAX_CHARS); counter(); textBox.textContent = d.body; showWhere();
        if (j.from >= 0 && d.segs.length > j.from) { var from = j.from; j.from = -1; autoDevice(from, 'הדף מוכן, מקריאים בקול של המכשיר. שאר הדפים נקראים ברקע.'); }
        else if (waitSeg >= 0 && d.segs.length > waitSeg) { var w = waitSeg; waitSeg = -1; speakFrom(w); }
      }
      if (d.segs.length) await putDoc(d);
    }
    j.running = false;
    if (j.dead) return;
    stop.hidden = true; go.disabled = false; stop.textContent = 'לעצור את ההמרה';
    prog.value = Math.round(100 * d.pagesDone / j.pages.length); progT.textContent = d.pagesDone + ' מתוך ' + j.pages.length + ' דפים נקראו';
    if (!failed) {
      if (!d.segs.length) say('לא הצלחתי לקרוא את הדף. מצלמים שוב: באור טוב, וכל הדף בתוך התמונה.', true);
      else if (j.halt) say('קריאת הדפים נעצרה. מה שנקרא נשמר; מעלים את אותו קובץ כדי להמשיך.');
      else say('כל הדפים נקראו. אפשר להקשיב, לתקן טקסט בתיבה, או ללחוץ "המר לקובץ קול".');
    }
    if (waitSeg >= 0) { waitSeg = -1; stopDevice(); }
    if (!device) HKScan.awake(false);
    drawMine();
  }

  function words(t) { return (t.trim().match(/\S+/g) || []).length.toLocaleString('he-IL'); }
  function counter() {
    var t = src.value.trim();
    count.textContent = t ? words(t) + ' מילים, בערך ' + dur(t.length / 11) + ' של הקראה' : '';
  }
  function dur(sec) {
    sec = Math.round(sec);
    if (sec < 90) return sec + ' שניות';
    var m = Math.round(sec / 60);
    if (m < 90) return m + ' דקות';
    var h = Math.floor(m / 60); m = m % 60;
    return h + ' שעות' + (m ? ' ו-' + m + ' דקות' : '');
  }

  // ---------- חלוקה לפרקים ולקטעים ----------
  var HEAD = /^(פרק|שער|חלק|מבוא|הקדמה|פתח דבר|סיכום|סוף דבר|אחרית דבר|נספח|Chapter|Part)(\s|$|:)/i;
  function clean(t) {
    return String(t || '').replace(/[‎‏‪-‮⁦-⁩­]/g, '').replace(/\r/g, '').replace(/[ \t ]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  function cut(s, max) {
    var out = [];
    while (s.length > max) {
      var k = s.lastIndexOf(' ', max);
      if (k < max * 0.5) k = max;
      out.push(s.slice(0, k).trim()); s = s.slice(k).trim();
    }
    if (s) out.push(s);
    return out;
  }
  function split(text) {
    var paras = clean(text).split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
    var segs = [], chapters = [], cur = '', ch = -1;
    function lim() { return segs.length ? SEG : FIRST; }
    function flush() { if (cur.trim()) segs.push({ t: cur.trim(), ch: Math.max(ch, 0) }); cur = ''; }
    paras.forEach(function (p) {
      if (p.length <= 70 && HEAD.test(p) && !/[.,;]$/.test(p)) {
        flush();
        chapters.push({ title: p, from: segs.length }); ch = chapters.length - 1;
        cur = p + '.\n';
        return;
      }
      var sents = p.match(/[^.!?…]+[.!?…]+["”'׳״)\]]*\s*|[^.!?…]+$/g) || [p];
      sents.forEach(function (s) {
        cut(s, SEG).forEach(function (piece) {
          if (cur && cur.length + piece.length + 1 > lim()) flush();
          cur += (cur && !/\n$/.test(cur) ? ' ' : '') + piece.trim();
        });
      });
      if (cur) cur += '\n';
    });
    flush();
    if (!chapters.length || chapters[0].from > 0) chapters.unshift({ title: chapters.length ? 'פתיחה' : 'כל הטקסט', from: 0 });
    segs.forEach(function (s, i) { var c = 0; for (var k = 0; k < chapters.length; k++) if (chapters[k].from <= i) c = k; s.ch = c; });
    return { segs: segs, chapters: chapters };
  }

  // ---------- פענוח הקול מהשרת והמרה ל-MP3 ----------
  var enc = null, waiting = {}, encN = 0;
  function encode(pcm, sr) {
    var id = ++encN;
    // אם המקודד לא נטען ולא עונה (סינון אינטרנט) – לא מחכים לנצח
    return window.kelimOcr.guard(60000, function (ok, bad) {
      if (!enc) {
        enc = new Worker('/assets/tochen-hakraa-enc.js?v=1');
        enc.onmessage = function (e) { var w = waiting[e.data.id]; delete waiting[e.data.id]; if (!w) return; e.data.error ? w[1](new Error(e.data.error)) : w[0](e.data); };
        enc.onerror = function () { Object.keys(waiting).forEach(function (k) { waiting[k][1](new Error('enc')); delete waiting[k]; }); enc = null; };
      }
      waiting[id] = [ok, bad];
      enc.postMessage({ id: id, pcm: pcm.buffer, sr: sr }, [pcm.buffer]);
    }).catch(function (e) {
      if (e && e.message === 'stall') { delete waiting[id]; if (enc) enc.terminate(); enc = null; throw new Error('enc'); }
      throw e;
    });
  }
  function b64(s) {
    var bin = atob(s), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function toPcm(part) {
    var u = b64(part.data), mime = part.mimeType || '', sr = 24000, off = 0, len = u.length;
    var m = /rate=(\d+)/.exec(mime); if (m) sr = +m[1];
    if (u[0] === 0x52 && u[1] === 0x49 && u[2] === 0x46 && u[3] === 0x46) {   // RIFF: קובץ WAV
      var dv = new DataView(u.buffer), p = 12;
      while (p + 8 <= u.length) {
        var id = String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]), sz = dv.getUint32(p + 4, true);
        if (id === 'fmt ') sr = dv.getUint32(p + 12, true);
        if (id === 'data') { off = p + 8; len = Math.min(sz, u.length - off); break; }
        p += 8 + sz + (sz & 1);
      }
    }
    len -= len % 2;
    var pcm = new Int16Array(len / 2), dv2 = new DataView(u.buffer, off, len);
    for (var i = 0; i < pcm.length; i++) pcm[i] = dv2.getInt16(i * 2, true);
    return { pcm: pcm, sr: sr };
  }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  // בקשה לשרת הקול עם הגבלת זמן: בלי תשובה נזרקת שגיאה 'stall'
  function api(path, body, ms) {
    var ac = window.AbortController ? new AbortController() : null;
    return window.kelimOcr.guard(ms, function (ok, bad) {
      fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined })
        .then(function (r) { return r.json(); }).then(ok, bad);
    }).catch(function (e) { if (ac) ac.abort(); throw e; });
  }
  async function tts(text, v) {
    for (var tries = 0; tries < 4; tries++) {
      var j = null;
      try {
        j = await api('/tts', { text: text, voice: v }, 60000);
      } catch (e) {
        if (e && e.message === 'stall') { if (!tries) continue; throw new Error('slow'); }
        j = { error: 'net' };
      }
      if (j && j.error) {
        if (/ 402$/.test(j.why || '')) throw new Error('paused');   // הקרדיט של הקול האנושי נגמר – אין טעם לנסות שוב
        if (j.error === 'busy' || j.error === 'net') { if (tries < 3) { await wait(8000 * (tries + 1)); continue; } }
        throw new Error(j.error);
      }
      var a = j && j.audioContent ? { data: j.audioContent } : null;
      if (!a) { if (tries < 2) { await wait(3000); continue; } throw new Error('empty'); }
      var p = toPcm(a);
      return await encode(p.pcm, p.sr);
    }
    throw new Error('busy');
  }

  // ---------- ההמרה ----------
  var cur = null, running = false, halt = false, lastTen = -1;
  function pct() { return cur ? Math.round(100 * cur.done / cur.segs.length) : 0; }
  function showProg() {
    if (!cur || cur.scan) return;
    var p = pct();
    prog.hidden = false; prog.value = p; prog.textContent = p + '%';
    progT.textContent = p + '% · קטע ' + cur.done + ' מתוך ' + cur.segs.length;
    var ten = Math.floor(p / 10);
    if (running && ten !== lastTen && p < 100) { lastTen = ten; say('ההמרה מתקדמת: ' + p + ' אחוזים.' + (cur.done ? ' אפשר כבר להקשיב.' : '')); }
  }
  var MSG = {
    quota: 'המכסה היומית של הקול האנושי נגמרה להיום. מה שכבר הומר נשמר במכשיר, ואפשר להמשיך מחר מאותה נקודה. בינתיים אפשר לשמוע את הטקסט בקול של המכשיר.',
    month: 'המכסה החודשית החינמית של הקול האנושי נגמרה, והיא מתחדשת בתחילת החודש. מה שכבר הומר נשמר. אפשר לשמוע את הטקסט עכשיו בקול של המכשיר, בלי קובץ להורדה.',
    paused: 'הקול האנושי מושבת כרגע. לוחצים על "להקריא בקול של המכשיר" ושומעים מיד.',
    no_key: 'הקול האנושי עוד לא מחובר. בינתיים אפשר לשמוע את הטקסט בקול של המכשיר.',
    busy: 'שרת הקול עמוס כרגע. מה שהומר נשמר. נסו להמשיך בעוד כמה דקות, או הקשיבו בקול של המכשיר.',
    net: 'אין חיבור לשרת הקול. ייתכן שסינון האינטרנט חוסם אותו, או שאין אינטרנט. מה שהומר נשמר, ואפשר להמשיך כשהחיבור חוזר.',
    slow: 'שרת הקול לא עונה. ייתכן שסינון האינטרנט חוסם אותו, או שהחיבור איטי. מה שהומר נשמר, ואפשר לנסות שוב.',
    enc: 'לא הצלחנו לטעון את הרכיב שיוצר את קובץ הקול (MP3). ייתכן שסינון האינטרנט חוסם אותו. מה שהומר נשמר, ואפשר לנסות שוב.',
    origin: 'הדף הזה לא מורשה לפנות לשרת הקול.',
    too_long: 'קטע ארוך מדי. נסו שוב.', empty: 'לא התקבל קול מהשרת. נסו שוב בעוד רגע.'
  };
  var skiraNote = '';
  async function convert() {
    if (running || !cur) return;
    running = true; halt = false; lastTen = Math.floor(pct() / 10);
    go.hidden = true; stop.hidden = false; bDevice.hidden = true;
    showProg();
    say(cur.done ? 'ההמרה ממשיכה מהמקום שבו נעצרה.' : 'ההמרה התחילה. הקטע הראשון יהיה מוכן בעוד כמה שניות.');
    try {
      for (var i = 0; i < cur.segs.length; i++) {
        if (halt) break;
        if (cur.have[i]) continue;
        var doc = cur, res = await tts(doc.segs[i].t, doc.voice);
        await putAud(doc.id, i, res.blob);
        doc.have[i] = 1; doc.sec[i] = res.sec; doc.done++;
        await putDoc(doc);
        if (doc !== cur) break;
        showProg(); drawChapters();
        if (doc.done === 1) { player.hidden = false; say('הקטע הראשון מוכן. אפשר ללחוץ "נגן" ולהקשיב בזמן שההמרה ממשיכה.'); track('first'); }
        if (wantNext === i) { wantNext = -1; load(i, 0, true); }
      }
      if (cur.done >= cur.segs.length) {
        say('ההמרה הסתיימה. אפשר להקשיב, להאיץ את הקול ולהוריד כקובץ MP3. ההקראה נשמרה במכשיר.' + skiraNote);
        bDl.textContent = 'להוריד כקובץ MP3'; track('done');
      } else if (halt) say('ההמרה נעצרה. ' + pct() + ' אחוזים מוכנים ונשמרו. אפשר להמשיך בכל רגע.');
    } catch (e) {
      say(MSG[e.message] || 'משהו השתבש בהמרה. מה שהומר נשמר; אפשר ללחוץ שוב ולהמשיך.', true);
      bDevice.hidden = false;
      track('err_' + e.message);
      // בתקלת טעינה או רשת ההסבר נשאר על המסך גם כשקול המכשיר נכנס
      var why = /^(net|slow|enc)$/.test(e.message) ? MSG[e.message] + ' בינתיים ההקראה בקול של המכשיר, בחינם.' : '';
      if (!cur.done) autoDevice(0, why);
      else if (wantNext >= 0 || audio.paused) autoDevice(wantNext >= 0 ? wantNext : idx, why);
    }
    running = false; stop.hidden = true; go.hidden = false;
    go.textContent = cur && cur.done < cur.segs.length && cur.done ? 'להמשיך את ההמרה' : 'המר לקובץ קול';
    showProg(); drawMine();
  }

  async function start() {
    var text = clean(src.value);
    if (text.length < 2) { say('קודם מעלים קובץ או מדביקים טקסט.', true); src.focus(); return; }
    skiraNote = '';
    if (cur && cur.text === text && cur.voice === voice() && cur.mode === mode() && cur.done < cur.segs.length) { convert(); return; }
    pause(); stopDevice();
    var m = mode(), body = text, name = docName || text.slice(0, 40).replace(/\s+/g, ' ');
    if (m === 'skira') {
      if (text.length < 200) { say('סקירה קולית מתאימה למסמך של כמה פסקאות לפחות. לטקסט קצר בחרו "הקראה מלאה".', true); return; }
      say('מכין סקירה קצרה של המסמך…'); go.disabled = true;
      try {
        var j = await api('/skira', { text: text.slice(0, 120000) }, 60000);
        if (j.error || !j.t) throw new Error(j.error || 'empty');
        body = j.t; name = 'סקירה: ' + name;
      } catch (e) { m = 'full'; body = text; skiraNote = ' הסקירה לא זמינה כרגע (ייתכן שסינון האינטרנט חוסם אותה), ולכן הומר כל הטקסט.'; say('הסקירה לא זמינה כרגע, אז מקריאים את כל הטקסט.'); }
      go.disabled = false;
    }
    var sp = split(body);
    if (!sp.segs.length) { say('לא נמצא טקסט להקראה.', true); return; }
    cur = { id: 'd' + Date.now().toString(36), name: name, at: Date.now(), voice: voice(), mode: m, text: text, body: body, segs: sp.segs,
      chapters: sp.chapters, have: [], sec: [], done: 0, pos: { i: 0, t: 0 } };
    await putDoc(cur);
    open(cur, true);
    track('convert_' + m + '_' + cur.voice);
    convert();
  }

  // ---------- הנגן ----------
  var idx = 0, url = '', wantNext = -1, device = false;
  function open(d, fresh) {
    cur = d; idx = (d.pos && d.pos.i) || 0;
    title.textContent = d.name + ' · ' + (d.scan ? 'בקול של המכשיר' : d.voice === 'f' ? 'קול אישה' : 'קול גבר');
    bDl.hidden = !!d.scan;
    player.hidden = !d.done && !d.scan; textBox.textContent = d.body || '';
    bDl.textContent = d.done >= d.segs.length ? 'להוריד כקובץ MP3' : 'להוריד את מה שמוכן כ-MP3';
    go.textContent = d.done && d.done < d.segs.length ? 'להמשיך את ההמרה' : 'המר לקובץ קול';
    showProg(); drawChapters();
    if (!fresh && d.done) load(idx, (d.pos && d.pos.t) || 0, false);
    showWhere();
  }
  function chOf(i) { return cur.chapters[cur.segs[i].ch] || cur.chapters[0]; }
  function showWhere() {
    if (!cur || !cur.segs[idx]) { where.textContent = ''; return; }
    where.textContent = 'קטע ' + (idx + 1) + ' מתוך ' + cur.segs.length + (cur.chapters.length > 1 ? ' · ' + chOf(idx).title : '');
    [].forEach.call(chList.querySelectorAll('button'), function (b) { b.setAttribute('aria-current', +b.dataset.ch === cur.segs[idx].ch ? 'true' : 'false'); });
  }
  async function load(i, t, play) {
    if (!cur || i < 0 || i >= cur.segs.length) return false;
    var blob = cur.have[i] ? await getAud(cur.id, i) : null;
    if (!blob) {
      if (running && play) { wantNext = i; idx = i; showWhere(); say('הקטע הבא עוד בהמרה, ההקראה תמשיך מיד כשיהיה מוכן.'); }
      else if (play && autoDevice(i)) return false;
      else if (play) say('הקטע הזה עוד לא הומר. לחצו "להמשיך את ההמרה".');
      setPlay(false);
      return false;
    }
    wantNext = -1; idx = i;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    audio.src = url;
    audio.playbackRate = +rate.value || 1;
    if (t) { try { audio.currentTime = t; } catch (e) {} }
    showWhere();
    if (play) { try { await audio.play(); } catch (e) {} }
    return true;
  }
  function setPlay(on) { bPlay.textContent = on ? '⏸ השהה' : '▶ נגן'; bPlay.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function pause() { try { audio.pause(); } catch (e) {} wantNext = -1; }
  function savePos() { if (!cur || device) return; cur.pos = { i: idx, t: audio.currentTime || 0 }; putDoc(cur); }
  audio.addEventListener('play', function () { setPlay(true); audio.playbackRate = +rate.value || 1; });
  audio.addEventListener('pause', function () { setPlay(false); savePos(); });
  audio.addEventListener('ended', function () {
    if (idx + 1 < cur.segs.length) load(idx + 1, 0, true);
    else { setPlay(false); cur.pos = { i: 0, t: 0 }; putDoc(cur); say('ההקראה הסתיימה.'); }
  });
  var lastSave = 0;
  audio.addEventListener('timeupdate', function () { var n = Date.now(); if (n - lastSave > 5000) { lastSave = n; savePos(); } });
  bPlay.addEventListener('click', function () {
    if (device) { stopDevice(); return; }
    if (!cur) return;
    if (!cur.done) { autoDevice(idx, 'מקריא בקול של המכשיר.'); return; }
    if (!audio.src) { load(idx, (cur.pos && cur.pos.t) || 0, true); return; }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
    track('play');
  });
  function jump(d) {
    if (device) { var k = Math.max(0, Math.min(cur.segs.length - 1, idx + (d > 0 ? 1 : -1))); speakFrom(k); return; }
    var t = (audio.currentTime || 0) + d;
    if (t < 0 && idx > 0) { load(idx - 1, 0, !audio.paused); return; }
    if (audio.duration && t >= audio.duration) { if (idx + 1 < cur.segs.length) load(idx + 1, 0, !audio.paused); return; }
    audio.currentTime = Math.max(0, t);
  }
  bBack.addEventListener('click', function () { jump(-15); });
  bFwd.addEventListener('click', function () { jump(15); });
  function goChapter(d) {
    var c = cur.segs[idx].ch + d;
    if (d < 0 && (audio.currentTime > 3 || idx > cur.chapters[cur.segs[idx].ch].from)) c = cur.segs[idx].ch;
    if (c < 0 || c >= cur.chapters.length) { say(d > 0 ? 'זה הפרק האחרון.' : 'זה הפרק הראשון.'); return; }
    load(cur.chapters[c].from, 0, true).then(function (ok) { if (ok) say(cur.chapters[c].title); });
  }
  bPrev.addEventListener('click', function () { goChapter(-1); });
  bNext.addEventListener('click', function () { goChapter(1); });
  rate.addEventListener('change', function () {
    audio.playbackRate = +rate.value || 1;
    try { localStorage.setItem('hk_hakraa_rate', rate.value); } catch (e) {}
    say('מהירות פי ' + rate.value + '.'); track('rate_' + rate.value);
  });
  try { var r0 = localStorage.getItem('hk_hakraa_rate'); if (r0 && rate.querySelector('option[value="' + r0 + '"]')) rate.value = r0; } catch (e) {}

  function drawChapters() {
    if (!cur) return;
    chBox.hidden = cur.chapters.length < 2;
    chList.textContent = '';
    if (cur.chapters.length < 2) return;
    cur.chapters.forEach(function (c, k) {
      var li = document.createElement('li'), b = document.createElement('button');
      var ready = !!cur.have[c.from];
      b.type = 'button'; b.className = 'hk-ch'; b.dataset.ch = k; b.disabled = !ready;
      b.textContent = c.title + (ready ? '' : ' (עוד לא הומר)');
      b.addEventListener('click', function () { load(c.from, 0, true); });
      li.appendChild(b); chList.appendChild(li);
    });
    showWhere();
  }

  // ---------- הורדה ----------
  bDl.addEventListener('click', async function () {
    if (!cur || !cur.done) return;
    var parts = [];
    for (var i = 0; i < cur.segs.length; i++) { if (!cur.have[i]) break; var b = await getAud(cur.id, i); if (!b) break; parts.push(b); }
    if (!parts.length) return;
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob(parts, { type: 'audio/mpeg' }));
    a.href = u; a.download = (cur.name || 'הקראה').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 80) + '.mp3';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    say('הקובץ יורד: ' + a.download); track('download');
  });

  // ---------- קול של המכשיר (גיבוי) ----------
  var devToken = 0, waitSeg = -1;
  function stopDevice() { if (!device) return; device = false; devToken++; waitSeg = -1; try { speechSynthesis.cancel(); } catch (e) {} setPlay(false); bDevice.textContent = 'להקריא בקול של המכשיר'; if (!job || !job.running) HKScan.awake(false); }
  // דפדפנים בטלפון מתירים קול רק אחרי לחיצה
  function wake() { try { if (!speechSynthesis.speaking) speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch (e) {} }
  function speakFrom(i) {
    if (!device || !cur) { stopDevice(); return; }
    var mine = ++devToken;
    try { speechSynthesis.cancel(); } catch (e) {}
    if (i >= cur.segs.length) {
      if (job && job.doc === cur && job.running) { waitSeg = i; say('רגע, קורא את הדף הבא.'); return; }
      stopDevice();
      if (cur.scan) { cur.pos = { i: 0, t: 0 }; idx = 0; putDoc(cur); say('ההקראה הסתיימה.'); }
      return;
    }
    waitSeg = -1; idx = i; showWhere();
    if (cur.id !== 'tmp') { cur.pos = { i: i, t: 0 }; if (cur.scan) putDoc(cur); }
    var bits = [], vs = speechSynthesis.getVoices().filter(function (v) { return /^he|^iw/i.test(v.lang); }), n = 0;
    (cur.segs[i].t.match(/[^.!?:;\n]+[.!?:;]*/g) || [cur.segs[i].t]).forEach(function (x) {
      x = x.trim();
      while (x.length > 170) { var c = x.lastIndexOf(' ', 170); if (c < 60) c = 170; bits.push(x.slice(0, c)); x = x.slice(c).trim(); }
      if (x) bits.push(x);
    });
    (function next() {
      if (!device || mine !== devToken) return;
      if (n >= bits.length) { speakFrom(i + 1); return; }
      var u = new SpeechSynthesisUtterance(bits[n++]);
      u.lang = 'he-IL'; if (vs[0]) u.voice = vs[0];
      u.rate = Math.min(+rate.value || 1, 3);
      u.onend = next;
      u.onerror = function () { if (mine === devToken) stopDevice(); };
      speechSynthesis.speak(u);
    })();
  }
  // הקול האנושי לא זמין (נגמר קרדיט, מכסה, תקלה): הקול החינמי נכנס לבד, כדי שתמיד תהיה הקראה
  function autoDevice(i, msg) {
    if (!cur || !('speechSynthesis' in window)) return false;
    pause(); try { speechSynthesis.cancel(); } catch (e) {}
    device = true; player.hidden = false; setPlay(true);
    bDevice.hidden = false; bDevice.textContent = 'לעצור את קול המכשיר';
    say(msg || 'הקול האנושי לא זמין כרגע, אז ההקראה בקול של המכשיר, בחינם.');
    track('auto_device'); HKScan.awake(true);
    speakFrom(i || 0);
    return true;
  }
  bDevice.addEventListener('click', function () {
    if (device) { stopDevice(); return; }
    if (!('speechSynthesis' in window)) { say('בדפדפן הזה אין קול מובנה.', true); return; }
    var text = clean(src.value);
    if (!cur || cur.text !== text) {
      if (text.length < 2) { say('קודם מעלים קובץ או מדביקים טקסט.', true); return; }
      var sp = split(text);
      cur = { id: 'tmp', name: docName || 'טקסט', at: Date.now(), voice: voice(), mode: 'full', text: text, body: text, segs: sp.segs, chapters: sp.chapters, have: [], sec: [], done: 0, pos: { i: 0, t: 0 } };
      idx = 0;
    }
    pause(); device = true; player.hidden = false; setPlay(true);
    bDevice.textContent = 'לעצור את קול המכשיר';
    say('מקריא בקול של המכשיר.'); track('device');
    speakFrom(idx);
  });

  // ---------- ההקראות שלי ----------
  async function drawMine() {
    var list = (await allDocs()).filter(function (d) { return d.done || (d.scan && d.segs.length); });
    mineBox.hidden = !list.length;
    mine.textContent = '';
    list.forEach(function (d) {
      var li = document.createElement('li'), b = document.createElement('button'), x = document.createElement('button'), p = Math.round(100 * d.done / d.segs.length);
      b.type = 'button'; b.className = 'hk-mine-open';
      b.textContent = d.scan ? d.name + ' · נקראו ' + d.pagesDone + ' מתוך ' + d.pages + ' דפים'
        : d.name + ' · ' + (d.voice === 'f' ? 'קול אישה' : 'קול גבר') + ' · ' + (p >= 100 ? 'מוכן' : p + '% מוכן');
      b.addEventListener('click', function () {
        if (running) { say('קודם עוצרים את ההמרה שרצה עכשיו.', true); return; }
        dropJob(); pause(); stopDevice(); src.value = d.text || ''; docName = d.name; counter();
        var rv = document.querySelector('input[name="hk-voice"][value="' + d.voice + '"]'); if (rv) rv.checked = true;
        var rm = document.querySelector('input[name="hk-mode"][value="' + d.mode + '"]'); if (rm) rm.checked = true;
        open(d, false);
        say('נפתח: ' + d.name + '. ' + (d.pos && (d.pos.i || d.pos.t) ? 'ממשיכים מהמקום שבו עצרתם.' : ''));
        bPlay.focus(); track('reopen');
      });
      x.type = 'button'; x.className = 'hk-mine-del'; x.textContent = 'למחוק'; x.setAttribute('aria-label', 'למחוק את ההקראה ' + d.name);
      x.addEventListener('click', async function () {
        if (job && job.doc && job.doc.id === d.id) { dropJob(); stopDevice(); }
        if (cur && cur.id === d.id) { if (running) { say('קודם עוצרים את ההמרה.', true); return; } pause(); cur = null; player.hidden = true; prog.hidden = true; progT.textContent = ''; }
        await delDoc(d); say('ההקראה נמחקה מהמכשיר.'); drawMine();
      });
      li.appendChild(b); li.appendChild(x); mine.appendChild(li);
    });
  }

  // ---------- אירועים ----------
  $('hk-pick').addEventListener('click', function () { wake(); fileIn.click(); });
  fileIn.addEventListener('change', function () { var f = [].slice.call(fileIn.files); fileIn.value = ''; fromFiles(f); });
  var camIn = $('hk-camfile');
  if (camIn) {
    $('hk-cam').addEventListener('click', function () { wake(); camIn.click(); });
    camIn.addEventListener('change', function () { var f = camIn.files[0]; camIn.value = ''; addShot(f); });
  }
  src.addEventListener('input', function () { counter(); if (!src.value.trim()) { docName = ''; fname.textContent = ''; } });
  app.addEventListener('dragover', function (e) { e.preventDefault(); });
  app.addEventListener('drop', function (e) { e.preventDefault(); fromFiles(e.dataTransfer.files); });
  go.addEventListener('click', function () { try { if (!speechSynthesis.speaking) speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch (e) {} start(); });
  stop.addEventListener('click', function () { if (job && job.running) { job.halt = true; say('עוצר אחרי הדף הנוכחי…'); return; } halt = true; say('עוצר אחרי הקטע הנוכחי…'); });
  bText.addEventListener('click', function () {
    var on = textBox.hidden; textBox.hidden = !on; bText.setAttribute('aria-expanded', on ? 'true' : 'false');
    bText.textContent = on ? 'להסתיר את הטקסט' : 'להציג את הטקסט שמוקרא';
  });
  var emb = $('hk-embed-code');
  if (emb) {
    emb.value = '<iframe src="https://hakelim.com/kelim/tochen/hakraa/?embed=1" title="הקראת טקסט בעברית בקול אנושי" style="width:100%;height:900px;border:0" allow="autoplay"></iframe>';
    $('hk-embed-copy').addEventListener('click', function () {
      emb.select();
      (navigator.clipboard ? navigator.clipboard.writeText(emb.value) : Promise.reject()).catch(function () { try { document.execCommand('copy'); } catch (e) {} });
      say('שורת ההטמעה הועתקה.'); track('embed_copy');
    });
  }
  window.addEventListener('beforeunload', function (e) { savePos(); if (running) { e.preventDefault(); e.returnValue = ''; } });
  counter();
  drawMine();
})();
