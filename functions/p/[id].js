import { esc, BOARDS } from '../_lib/core.js';
import { render, notFound, para } from '../_lib/ssr.js';

export async function onRequestGet({ request, env, params }) {
  if (!env.DB) return notFound(env, request);
  const p = await env.DB.prepare(`SELECT p.*, c.name AS club_name FROM posts p LEFT JOIN clubs c ON c.id=p.club_id WHERE p.id=? AND p.status!='hidden'`).bind(params.id).first();
  if (!p) return notFound(env, request);
  const board = BOARDS[p.board] || '게시판';
  const origin = new URL(request.url).origin;
  const listUrl = p.board === 'collab' ? '/collab' : `/community?board=${p.board}`;
  const title = `${p.title} — ${board} | 아웃테이블`;
  const desc = p.body.replace(/\s+/g, ' ').slice(0, 150);
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'DiscussionForumPosting', headline: p.title, text: p.body.slice(0, 2000), datePublished: p.created_at, ...(p.updated_at ? { dateModified: p.updated_at } : {}),
    url: `${origin}/p/${p.id}`, author: { '@type': p.member_id ? 'Person' : 'Organization', name: p.author },
    interactionStatistic: [{ '@type': 'InteractionCounter', interactionType: 'https://schema.org/LikeAction', userInteractionCount: p.likes }, { '@type': 'InteractionCounter', interactionType: 'https://schema.org/CommentAction', userInteractionCount: p.comments }],
  };
  const main = `
<nav class="crumb wrap"><a href="/">홈</a> › <a href="${listUrl}">${esc(board)}</a> › <span>${esc(p.title)}</span></nav>
<article class="wrap narrow post-page" data-post="${esc(p.id)}">
  <header><p class="chips"><span class="chip">${esc(board)}</span>${p.club_name ? `<a class="chip teal" href="/t/${esc(p.club_id)}">${esc(p.club_name)}</a>` : ''}<span id="post-state"></span></p>
    <h1>${esc(p.title)}</h1>
    <p class="mute"><span id="post-author">${esc(p.author)}</span> · <time datetime="${esc(p.created_at)}">${esc(p.created_at.slice(0, 10))}</time> · 조회 ${p.views}</p></header>
  <div class="post-body">${para(p.body)}</div>
  <div class="post-actions"><button class="btn line" id="post-like">💛 공감 <span id="like-n">${p.likes}</span></button><button class="btn line" data-share>공유</button><span id="post-own"></span><a href="#" class="mute small" data-report="post:${esc(p.id)}">신고</a></div>
  <section class="comments"><h2>댓글 <span id="comment-n">${p.comments}</span></h2><div id="comment-list"></div>
    <form id="comment-form" class="comment-form"><textarea name="body" rows="3" maxlength="1000" placeholder="로그인하면 댓글을 남길 수 있어요." required></textarea><button class="btn">댓글 남기기</button></form></section>
  <p><a class="btn line" href="${listUrl}">← 목록으로</a></p>
</article>`;
  return render(env, request, { title, desc, path: `/p/${p.id}`, jsonld, main, page: 'post', noindex: p.body.length < 60 });
}
