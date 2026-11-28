// התראות לטלפון (Web Push) בלי תוכן: ההודעה ריקה, והאפליקציה מציגה נוסח קבוע.
// כך שום מידע על אנשים לא עובר דרך שירות ההתראות, ואין צורך בהצפנת תוכן –
// רק חתימת VAPID אחת לכל שליחה (זול במעבד).
// סודות: VAPID_PUBLIC, VAPID_PRIVATE (יוצרים עם node make-vapid.mjs). בלעדיהם ההתראות כבויות.

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const text = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));

export const pushReady = (env) => !!(env.VAPID_PUBLIC && env.VAPID_PRIVATE);

// רק שירותי ההתראות של הדפדפנים, כדי שאי אפשר לגרום לשרת לפנות לכתובת אחרת
const HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|web\.push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
export function pushEndpointOk(endpoint) {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && !u.port && !u.username && HOSTS.test(u.hostname);
  } catch (e) { return false; }
}

/* ---------- שקט בשבת ובחג (שעון ישראל) ---------- */
const HOLY = { Tishri: [1, 2, 10, 15, 22], Nisan: [15, 21], Sivan: [6] };
const israel = (ms, opts) => Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-hebrew', { timeZone: 'Asia/Jerusalem', ...opts })
  .formatToParts(ms).map(p => [p.type, p.value]));
function holy(ms) {
  const p = israel(ms, { weekday: 'short', month: 'long', day: 'numeric' });
  return p.weekday === 'Sat' || (HOLY[p.month] || []).includes(+p.day);
}
// בלי חישוב זמנים לפי מקום: שקט רחב, מ-15:00 בערב שבת או חג ועד 20:45 בצאתם
export function isQuiet(now) {
  const t = israel(now, { hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  const mins = +t.hour * 60 + +t.minute;
  const today = holy(now), tomorrow = holy(now + (24 * 60 - mins + 12 * 60) * 60000);
  if (tomorrow) return today || mins >= 15 * 60;
  return today && mins < 20 * 60 + 45;
}

export async function vapidHeader(env, endpoint, now = Date.now()) {
  const pub = bytes(env.VAPID_PUBLIC);
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)), d: env.VAPID_PRIVATE },
    { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const data = text({ typ: 'JWT', alg: 'ES256' }) + '.' + text({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: 'https://hakelim.com' });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(data));
  return `vapid t=${data}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}

// מחזיר את קוד התשובה של שירות ההתראות. env.PUSH_FETCH – לבדיקות בלבד
export async function sendPush(env, endpoint) {
  const r = await (env.PUSH_FETCH || fetch)(endpoint, {
    method: 'POST', redirect: 'manual',
    headers: { Authorization: await vapidHeader(env, endpoint), TTL: '86400', Urgency: 'normal', 'Content-Length': '0' },
  });
  return r.status;
}
