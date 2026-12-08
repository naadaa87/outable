import { esc, CATS, tierOf } from '../_lib/core.js';
import { render, notFound, para } from '../_lib/ssr.js';

export async function onRequestGet({ request, env, params }) {
  if (!env.DB) return notFound(env, request);
  const c = await env.DB.prepare(`SELECT * FROM clubs WHERE id=? AND status!='hidden'`).bind(params.id).first();
  if (!c) return notFound(env, request);
  env.DB.prepare('UPDATE clubs SET views = views + 1 WHERE id=?').bind(c.id).run().catch(() => {});
  const cat = CATS[c.category] || '모임';
  const tier = tierOf(c.score);
  const title = `${c.name} — ${c.region} ${cat} 모임 | 아웃테이블`;
  const desc = `${c.intro} ${c.region}에서 활동하는 ${cat} 모임 ${c.name}의 소개, 활동 점수, 멤버, 최근 글을 볼 수 있습니다.`.slice(0, 155);
  const origin = new URL(request.url).origin;
  const jsonld = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', name: c.name, description: c.intro, areaServed: c.region, url: `${origin}/t/${c.id}`, keywords: [cat, c.region, c.kind].filter(Boolean).join(', '), ...(c.channel && /^https?:\/\//.test(c.channel) ? { sameAs: [c.channel] } : {}) },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: '홈', item: origin + '/' }, { '@type': 'ListItem', position: 2, name: '모임 찾기', item: origin + '/tables' }, { '@type': 'ListItem', position: 3, name: c.name }] },
    ],
  };
  const facts = [['분야', cat], ['지역', c.region], ['형태', c.kind], ['인원', c.size_band], ['모임 주기', c.freq], ['주요 연령대', c.age_band]].filter((f) => f[1]);
  const main = `
<nav class="crumb wrap"><a href="/">홈</a> › <a href="/tables">모임 찾기</a> › <span>${esc(c.name)}</span></nav>
<article class="wrap club-page" data-club="${esc(c.id)}">
  <header class="club-head">
    <div class="club-emoji" style="background:${esc(c.color)}1f;border-color:${esc(c.color)}">${esc(c.emoji)}</div>
    <div>
      <p class="chips"><span class="chip">${esc(cat)}</span><span class="chip">${esc(c.region)}</span>${c.status === 'verified' ? '<span class="chip ok">✅ 인증 테이블</span>' : '<span class="chip mute">인증 준비 중</span>'}${c.founding ? '<span class="chip gold">🚩 파운딩</span>' : ''}${c.recruiting ? '<span class="chip teal">멤버 모집 중</span>' : ''}</p>
      <h1>${esc(c.name)}</h1>
      <p class="lead">${esc(c.intro)}</p>
    </div>
  </header>
  <div class="club-grid">
    <div>
      <section class="card"><h2>모임 소개</h2>${c.story ? para(c.story) : '<p class="mute">아직 자세한 소개가 없습니다.</p>'}</section>
      ${c.want ? `<section class="card"><h2>이런 협업·혜택을 찾고 있어요</h2>${para(c.want)}</section>` : ''}
      <section class="card"><h2>이 모임의 최근 글</h2><div id="club-posts"><p class="mute">불러오는 중…</p></div></section>
    </div>
    <aside>
      <section class="card score-card"><p class="mute">${esc(tier.icon)} ${esc(tier.name)}</p><p class="big"><b>${c.score.toLocaleString('ko-KR')}</b>점</p><p class="mute" id="club-rank"></p>
        <div class="btns"><button class="btn" id="club-join">이 모임에 합류</button><button class="btn line" id="club-cheer">👏 응원 <span id="cheer-n">${c.cheers}</span></button></div></section>
      <section class="card"><h2>한눈에 보기</h2><dl class="facts">${facts.map((f) => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}<dt>아웃테이블 회원</dt><dd>${c.members}명</dd></dl>
        ${c.channel ? `<p class="chan">모임 채널: ${/^https?:\/\//.test(c.channel) ? `<a href="${esc(c.channel)}" rel="nofollow noopener ugc" target="_blank">${esc(c.channel.replace(/^https?:\/\//, '').slice(0, 40))}</a>` : esc(c.channel)}</p>` : ''}</section>
      <section class="card"><h2>배지</h2><div id="club-badges" class="badge-row"><p class="mute">불러오는 중…</p></div></section>
      <section class="card"><h2>함께하는 사람</h2><div id="club-members" class="people"></div></section>
      <p class="mute small"><a href="#" data-report="club:${esc(c.id)}">이 모임 신고하기</a> <span id="club-edit"></span></p>
    </aside>
  </div>
</article>`;
  return render(env, request, { title, desc, path: `/t/${c.id}`, jsonld, main, page: 'club' });
}
