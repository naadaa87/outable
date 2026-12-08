/* 모임·게시글 페이지를 서버에서 완성해 내보냅니다 (검색엔진이 글자를 그대로 읽을 수 있게) */
import { esc } from './core.js';

let tpl = null, at = 0;
export async function render(env, request, { title, desc, path, jsonld, main, page, noindex }) {
  const origin = new URL(request.url).origin;
  if (!tpl || Date.now() - at > 300000) {
    const r = await env.ASSETS.fetch(new Request(origin + '/tpl'));
    tpl = await r.text(); at = Date.now();
  }
  const site = (tpl.match(/data-site="([^"]+)"/) || [])[1] || origin;
  const html = tpl
    .replaceAll('{{TITLE}}', esc(title)).replaceAll('{{DESC}}', esc(desc)).replaceAll('{{URL}}', site + path)
    .replace('{{ROBOTS}}', noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1')
    .replace('{{JSONLD}}', jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : '')
    .replace('{{PAGE}}', page).replace('{{MAIN}}', main);
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
}
export const notFound = async (env, request) => {
  const r = await env.ASSETS.fetch(new Request(new URL('/404', request.url)));
  return new Response(await r.text(), { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};
export const para = (s) => esc(s).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
