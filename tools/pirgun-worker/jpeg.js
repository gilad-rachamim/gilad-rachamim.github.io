// ניקוי תמונת JPEG בשרת: מוחק את כל המידע הנסתר (EXIF ומיקום, XMP, הערות, תמונה ממוזערת פנימית)
// ואת כל מה שמודבק אחרי סוף התמונה. מה שלא נראה כמו JPEG תקין – נדחה (null).
// הדפדפן כבר מקטין ומנקה; זו הבדיקה השנייה, כי על הדפדפן לא סומכים.

export const MAX_BYTES = 1500 * 1024;
export const MAX_SIDE = 2000;

export function cleanJpeg(buf) {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (b.length < 4 || b.length > MAX_BYTES || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const parts = [b.subarray(0, 2)];
  let i = 2, w = 0, h = 0, scans = 0;
  while (i < b.length) {
    if (b[i] !== 0xff) return null;
    while (b[i + 1] === 0xff) i++;                 // בתים של ריפוד
    const m = b[i + 1];
    if (m === 0xd9) {                              // סוף התמונה
      if (!scans || !w || !h) return null;
      parts.push(new Uint8Array([0xff, 0xd9]));
      return { bytes: concat(parts), w, h };
    }
    if (m === undefined || m === 0x00 || m === 0xd8 || (m >= 0xd0 && m <= 0xd7)) return null;
    const len = (b[i + 2] << 8) | b[i + 3];
    const end = i + 2 + len;
    if (!(len >= 2) || end > b.length) return null;
    const isApp = m >= 0xe0 && m <= 0xef, isComment = m === 0xfe;
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (len < 8) return null;
      h = (b[i + 5] << 8) | b[i + 6];
      w = (b[i + 7] << 8) | b[i + 8];
      if (!w || !h || w > MAX_SIDE || h > MAX_SIDE) return null;
    }
    if (!isApp && !isComment) parts.push(b.subarray(i, end));
    i = end;
    if (m === 0xda) {                              // נתוני התמונה: ממשיכים עד הסמן הבא
      scans++;
      let j = i;
      while (j + 1 < b.length) {
        if (b[j] === 0xff && b[j + 1] !== 0x00 && !(b[j + 1] >= 0xd0 && b[j + 1] <= 0xd7)) break;
        j++;
      }
      if (j + 1 >= b.length) return null;
      parts.push(b.subarray(i, j));
      i = j;
    }
  }
  return null;
}

function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
