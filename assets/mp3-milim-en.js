// מילים מתוזמנות בתוך ה-MP3: תג ID3v2.3 עם USLT (טקסט בפורמט LRC – זה מה שנגנים כמו Musicolet מציגים) ו-SYLT, וקובץ .lrc נפרד.
// lines: [[שניות, שורה], ...]. בלי תזמון (synced=false): USLT עם הטקסט בלבד.
(function () {
  'use strict';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(t) { var cs = Math.max(0, Math.round(t * 100)); return '[' + pad(Math.floor(cs / 6000)) + ':' + pad(Math.floor(cs / 100) % 60) + '.' + pad(cs % 100) + ']'; }
  function lrc(lines, title) { return (title ? '[ti:' + title.replace(/[\[\]\r\n]/g, ' ') + ']\n' : '') + lines.map(function (l) { return stamp(l[0]) + l[1]; }).join('\n') + '\n'; }
  // טקסט שכבר כתוב בפורמט LRC (למשל הודבק לתיבת המילים)
  function parse(text) {
    var out = [];
    String(text || '').split(/\r?\n/).forEach(function (row) {
      var re = /\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/g, m, at = [], end = 0;
      while ((m = re.exec(row)) && m.index === end) { at.push(+m[1] * 60 + +m[2]); end = re.lastIndex; }
      var s = row.slice(end).replace(/<\d+:\d+(\.\d+)?>/g, '').trim();
      if (s) at.forEach(function (t) { out.push([t, s]); });
    });
    return out.sort(function (a, b) { return a[0] - b[0]; });
  }
  function u16(s) { var b = [0xff, 0xfe]; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); b.push(c & 255, c >> 8); } return b; }
  function be32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
  function ascii(s) { return s.split('').map(function (c) { return c.charCodeAt(0); }); }
  function frame(id, body) { return ascii(id).concat(be32(body.length), [0, 0], body); }
  // o: {title, lines, text}
  function id3(o) {
    var f = [], add = function (x) { for (var i = 0; i < x.length; i++) f.push(x[i]); };
    if (o.title) add(frame('TIT2', [1].concat(u16(o.title))));
    var body = o.lines ? lrc(o.lines) : String(o.text || '');
    add(frame('USLT', [1].concat(ascii('heb'), u16(''), [0, 0], u16(body))));
    if (o.lines) {
      var s = [1].concat(ascii('heb'), [2, 1], u16(''), [0, 0]); // 2 = אלפיות שנייה, 1 = מילים
      o.lines.forEach(function (l) { s = s.concat(u16(l[1]), [0, 0], be32(Math.round(l[0] * 1000))); });
      add(frame('SYLT', s));
    }
    var n = f.length, head = ascii('ID3').concat([3, 0, 0, (n >>> 21) & 127, (n >>> 14) & 127, (n >>> 7) & 127, n & 127]);
    return new Uint8Array(head.concat(f));
  }
  window.Mp3Milim = {
    lrc: lrc, parse: parse,
    tag: function (blob, o) { return new Blob([id3(o), blob], { type: 'audio/mpeg' }); },
    lrcBlob: function (lines, title) { return new Blob(['﻿' + lrc(lines, title)], { type: 'text/plain;charset=utf-8' }); }
  };
})();
