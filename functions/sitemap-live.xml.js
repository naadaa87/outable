/* 모임·게시글 주소를 실시간으로 내보내는 사이트맵 */
export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin;
  let site = origin;
  try { site = (await (await env.ASSETS.fetch(new Request(origin + '/data/site.json'))).json()).site || origin; } catch {}
  let urls = [];
  if (env.DB) {
    const [c, p] = await env.DB.batch([
      env.DB.prepare(`SELECT id, COALESCE(verified_at, created_at) d FROM clubs WHERE status!='hidden' ORDER BY score DESC LIMIT 2000`),
      env.DB.prepare(`SELECT id, COALESCE(updated_at, created_at) d FROM posts WHERE status='open' AND length(body) >= 60 ORDER BY created_at DESC LIMIT 3000`),
    ]);
    urls = [...c.results.map((r) => [`/t/${r.id}`, r.d]), ...p.results.map((r) => [`/p/${r.id}`, r.d])];
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${site}${u}</loc><lastmod>${String(d).slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=1800' } });
}
