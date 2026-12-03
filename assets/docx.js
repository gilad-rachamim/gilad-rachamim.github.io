// קובץ docx אמיתי (ZIP בלי דחיסה). קובץ HTML עם סיומת doc לא נפתח באפליקציות וורד בטלפון.
// kelimDocx(blocks, {rtl, landscape}) -> Blob. בלוק: {t: טקסט, size, bold, align: 'end', rtl} או {rows: [[תא,...],...]} (שורה ראשונה = כותרת) או {pageBreak: true}.
(function () {
  'use strict';
  var DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  function crc32(u) {
    var c = -1, i, k;
    for (i = 0; i < u.length; i++) { c ^= u[i]; for (k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); }
    return (c ^ -1) >>> 0;
  }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], off = 0, dirLen = 0;
    function head(len) { var v = new DataView(new ArrayBuffer(len)); return { v: v, u: new Uint8Array(v.buffer) }; }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data), l = head(30), c = head(46);
      l.v.setUint32(0, 0x04034b50, true); l.v.setUint16(4, 20, true); l.v.setUint16(12, 33, true);
      l.v.setUint32(14, crc, true); l.v.setUint32(18, data.length, true); l.v.setUint32(22, data.length, true); l.v.setUint16(26, name.length, true);
      c.v.setUint32(0, 0x02014b50, true); c.v.setUint16(4, 20, true); c.v.setUint16(6, 20, true); c.v.setUint16(14, 33, true);
      c.v.setUint32(16, crc, true); c.v.setUint32(20, data.length, true); c.v.setUint32(24, data.length, true); c.v.setUint16(28, name.length, true); c.v.setUint32(42, off, true);
      parts.push(l.u, name, data); dir.push(c.u, name);
      off += 30 + name.length + data.length; dirLen += 46 + name.length;
    });
    var e = head(22);
    e.v.setUint32(0, 0x06054b50, true); e.v.setUint16(8, files.length, true); e.v.setUint16(10, files.length, true); e.v.setUint32(12, dirLen, true); e.v.setUint32(16, off, true);
    return new Blob(parts.concat(dir, [e.u]), { type: DOCX });
  }
  function xml(t) {
    return String(t).replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\uD800-\uDFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function para(b, rtl) {
    var size = b.size || 26;
    var r = '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (b.bold ? '<w:b/><w:bCs/>' : '') + '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' + (rtl ? '<w:rtl/>' : '') + '</w:rPr>';
    return '<w:p><w:pPr>' + (rtl ? '<w:bidi/>' : '') + '<w:spacing w:after="' + (b.after == null ? 160 : b.after) + '"/>' + (b.align ? '<w:jc w:val="' + b.align + '"/>' : '') + '</w:pPr>' +
      String(b.t).split('\n').map(function (line, i) { return '<w:r>' + r + (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + xml(line) + '</w:t></w:r>'; }).join('') + '</w:p>';
  }
  function table(rows, rtl) {
    var n = rows[0].length, w = Math.floor(5000 / n);
    var line = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) { return '<w:' + s + ' w:val="single" w:sz="4" w:space="0" w:color="808080"/>'; }).join('');
    return '<w:tbl><w:tblPr>' + (rtl ? '<w:bidiVisual/>' : '') + '<w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' + line + '</w:tblBorders></w:tblPr><w:tblGrid>' + new Array(n + 1).join('<w:gridCol/>') + '</w:tblGrid>' +
      rows.map(function (row, i) {
        return '<w:tr>' + (i ? '' : '<w:trPr><w:tblHeader/></w:trPr>') + row.map(function (cell) {
          return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="pct"/>' + (i ? '' : '<w:shd w:val="clear" w:color="auto" w:fill="EEEEEE"/>') + '</w:tcPr>' + para({ t: cell, size: 20, bold: !i, after: 0 }, rtl) + '</w:tc>';
        }).join('') + '</w:tr>';
      }).join('') + '</w:tbl><w:p/>';
  }
  window.kelimDocx = function (blocks, o) {
    o = o || {};
    var rtl = o.rtl !== false;
    var body = blocks.map(function (b) { return b.pageBreak ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : b.rows ? table(b.rows, rtl) : para(b, b.rtl == null ? rtl : b.rtl); }).join('');
    var page = o.landscape ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>';
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="' + DOCX + '.main+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body +
        '<w:sectPr>' + page + '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/>' + (rtl ? '<w:bidi/>' : '') + '</w:sectPr></w:body></w:document>']
    ]);
  };
})();
