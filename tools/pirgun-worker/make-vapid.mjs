// יוצר זוג מפתחות להתראות ומכניס אותם כסודות לשרת, בלי להדפיס את המפתח הפרטי.
//   node make-vapid.mjs
// מריצים פעם אחת. החלפה של המפתחות מבטלת את כל ההרשמות להתראות.
import { spawnSync } from 'node:child_process';

const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const pub = Buffer.from(await crypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url');
const priv = (await crypto.subtle.exportKey('jwk', pair.privateKey)).d;

for (const [name, value] of [['VAPID_PUBLIC', pub], ['VAPID_PRIVATE', priv]]) {
  const r = spawnSync('npx', ['wrangler', 'secret', 'put', name], { input: value, stdio: ['pipe', 'inherit', 'inherit'], shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status || 1);
}
console.log('שני המפתחות נשמרו בשרת.');
