// פיקסל פתיחה למיילים: GET /p/<קוד>.gif?n=<אקראי>. נשמרים רק קוד המייל, מספר אקראי ויום – בלי כתובת, IP או דפדפן.
const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='), c => c.charCodeAt(0));

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/p\/([A-Za-z0-9-]{1,40})\.gif$/);
    if (!m || req.method !== 'GET') return new Response('not found', { status: 404 });
    const n = url.searchParams.get('n') || '';
    if (/^[a-z0-9]{6,20}$/.test(n)) {
      const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
      ctx.waitUntil(env.DB.prepare('INSERT OR IGNORE INTO opens (nonce, code, day) VALUES (?, ?, ?)').bind(n, m[1], day).run());
    }
    return new Response(GIF, { headers: { 'content-type': 'image/gif', 'cache-control': 'no-store, max-age=0' } });
  }
};
