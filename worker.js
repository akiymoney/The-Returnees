// www.thereturnees.africa. The pages live in the repo; what is merged into main is on the site about five minutes later.
// The last good copy is kept in the "returnees" bucket, so the site stays up when GitHub does not answer.
const RAW = 'https://raw.githubusercontent.com/akiymoney/The-Returnees/main/';
const PAGES = { '/': 'index.html' };
// the lettering, Source Sans 3 (SIL Open Font License). Fetched once by this server and kept, so no visitor is ever sent to another company for it
const FONT = 'https://cdn.jsdelivr.net/npm/@fontsource-variable/source-sans-3@5/files/source-sans-3-latin-wght-normal.woff2';
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><rect width="34" height="34" rx="8" fill="#0b4a30"/><path d="M26 19A9 9 0 1 1 19 9" fill="none" stroke="#f6b92d" stroke-width="4"/><path d="M17 3L27 10 17 15Z" fill="#f6b92d"/></svg>';
const FRESH = 5 * 60 * 1000;
const HEAD = {
  'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60', 'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin', 'x-frame-options': 'DENY', 'strict-transport-security': 'max-age=31536000',
};

async function latest(env, file) {
  const r = await fetch(RAW + file, { cf: { cacheTtl: 60 } });
  if (!r.ok) throw new Error('GitHub said ' + r.status);
  const html = await r.text();
  if (!html.includes('</html>')) throw new Error('not a whole page');
  await env.FILES.put('site/' + file, html, { httpMetadata: { contentType: 'text/html; charset=utf-8' } });
  return html;
}

async function font(env) {
  const kept = await env.FILES.get('site/sans.woff2');
  let b = kept && await kept.arrayBuffer();
  if (!b) {
    const r = await fetch(FONT);
    b = r.ok && await r.arrayBuffer();
    if (!b || new TextDecoder().decode(b.slice(0, 4)) !== 'wOF2') return new Response('No lettering', { status: 404 });
    await env.FILES.put('site/sans.woff2', b, { httpMetadata: { contentType: 'font/woff2' } });
  }
  return new Response(b, { headers: { 'content-type': 'font/woff2', 'cache-control': 'public, max-age=2592000', 'x-content-type-options': 'nosniff' } });
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.hostname === 'thereturnees.africa') { u.hostname = 'www.thereturnees.africa'; return Response.redirect(u.toString(), 301); }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Not allowed', { status: 405 });
    if (u.pathname === '/sans.woff2') return font(env);
    if (u.pathname === '/icon.svg' || u.pathname === '/favicon.ico') return new Response(ICON, { headers: { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=86400' } });
    const file = Object.hasOwn(PAGES, u.pathname) ? PAGES[u.pathname] : null;
    if (!file) return Response.redirect(u.origin + '/', 302);
    const kept = await env.FILES.get('site/' + file);
    let html;
    if (kept) {
      html = await kept.text();
      if (Date.now() - kept.uploaded.getTime() > FRESH) ctx.waitUntil(latest(env, file).catch((e) => console.log(e.message)));
    } else {
      try { html = await latest(env, file); } catch (e) { return new Response('Back in a minute.', { status: 503, headers: { 'retry-after': '60' } }); }
    }
    return new Response(req.method === 'HEAD' ? null : html, { headers: HEAD });
  },
};
