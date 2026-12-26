/* 아웃테이블 페이지 생성기 — `node tools/build.mjs`
   data/ 안의 내용을 읽어 HTML, 사이트맵, RSS, llms.txt 를 다시 만듭니다. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { shell, esc, crumb, faqLd, faqHtml, hero } from './shell.mjs';
import { buildEv } from './build-ev.mjs';
import { buildPlus, guideParts, plusTools } from './build-plus.mjs';
import * as C0 from '../data/content.mjs';
import * as E from '../data/content-ev.mjs';
import { more, MORE_DATE } from '../data/content-more.mjs';
import { forms } from '../data/content-forms.mjs';
import { buildForms, buildMeta, guideMd } from './build-forms.mjs';
import crypto from 'node:crypto';

/* 기존 가이드에 핵심 정리·질문·관련 링크를 더하고, 행사 운영 글·낱말·질문을 합칩니다 */
const C = {
  ...C0,
  guides: [...C0.guides.map((g) => {
    const x = E.guideExtras[g.id] || {}, m = more[g.id] || {};
    const points = [...(x.points || []), ...(m.points || [])], links = [...(m.links || []), ...(x.links || [])];
    return { ...g, ...(points.length ? { points } : {}), ...(links.length ? { links } : {}), ...(m.steps ? { steps: m.steps } : {}), ...(m.table ? { table: m.table } : {}), sections: [...g.sections, ...(m.sections || [])], faq: [...g.faq, ...(x.faq || []), ...(m.faq || [])], updated: more[g.id] ? MORE_DATE : g.updated };
  }), ...E.evGuides],
  words: [...C0.words, ...E.evWords],
  faq: [...C0.faq, ...E.evFaq],
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const S = read('data/site.json');
const RULES = read('data/rules.json');
const { brands } = read('data/brands.json');
const { seasons } = read('data/seasons.json');
const EV = read('data/ev.json');
const AR = read('data/archive.json');
const V = Date.now().toString(36);
const TODAY = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); /* 한국 날짜 */
const out = [];
const sitemap = [];
let count = 0;

function write(file, content) {
  const p = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  count++;
}
/* 고친 날: 본문이 실제로 바뀐 페이지만 날짜를 바꿉니다 (data/lastmod.json) */
const LM_FILE = 'data/lastmod.json';
const LM = fs.existsSync(path.join(ROOT, LM_FILE)) ? read(LM_FILE) : {};
const LM2 = {};
const modOf = (o) => {
  const h = crypto.createHash('sha1').update([o.title, o.desc, o.main].join('\n').replaceAll(S.site, '')).digest('hex').slice(0, 12);
  const was = LM[o.path];
  LM2[o.path] = was && was.h === h ? was : { h, d: TODAY };
  return LM2[o.path].d;
};
/* 공유 이미지: tools/og.py 가 만든 그림이 있으면 그것을 씁니다 */
const ogList = [];
const ogOf = (o) => {
  const id = o.path === '/' ? 'home' : o.path.slice(1).replaceAll('/', '-');
  ogList.push({ id, title: o.title.split(' | ')[0].split(' — ')[0], sub: (o.title.split(' | ')[0].split(' — ')[1] || ''), sec: o.path.split('/')[1] || 'home' });
  return fs.existsSync(path.join(ROOT, `assets/img/og/${id}.jpg`)) ? `/assets/img/og/${id}.jpg` : null;
};
function page(file, o) {
  const pth = o.path;
  if (o.robots) { write(file, shell(S, { ...o, V })); return; }
  const mod = modOf(o);
  write(file, shell(S, { ...o, V, mod, image: ogOf(o) || o.image }));
  sitemap.push({ path: pth, pri: o.pri || 0.6, mod });
  out.push({ path: pth, title: o.title, desc: o.desc });
}
const ORG = {
  '@context': 'https://schema.org', '@type': 'Organization', '@id': S.site + '/#org', name: '아웃테이블', alternateName: ['OUTABLE', '아웃테이블 커뮤니티'], url: S.site, logo: S.site + '/assets/img/icon-512.png',
  description: S.desc, foundingDate: '2014', email: S.email, slogan: 'OUT + TABLE, OUT + ABLE', publishingPrinciples: S.site + '/editorial', areaServed: 'KR', knowsAbout: ['동아리 회칙과 양식', '모임 운영', '동아리', '동호회', '러닝크루', '독서모임', '소셜링', '연합 행사', '모임 협찬과 제휴', '학생회 행사 운영', '대학 축제 티켓', '새터·OT', 'MT', '과잠 공동구매', '행사 결산 공개'],
  founder: { '@type': 'Person', name: '최시준', url: 'https://choisijun.com' }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: S.email, availableLanguage: 'Korean' },
};
const catChips = (base) => Object.entries(C.cats).map(([k, [n, e]]) => `<a class="cat-chip" href="${base}?cat=${k}"><span>${e}</span>${n}</a>`).join('');
const char = (n, alt = '') => `<img class="char" src="/assets/img/char-${n}.png" alt="${alt}" loading="lazy">`;

const photo = (id, { cls = '', lazy = true, cap = true, sizes = '(max-width:700px) 100vw, 560px', zoom = true } = {}) => {
  const p = AR.photos[id]; const small = p.w > 960;
  return `<figure class="ph ${cls}"${zoom ? ` data-zoom="/assets/img/archive/${id}.jpg"` : ''}><img src="/assets/img/archive/${id}${small ? '-800' : ''}.jpg"${small ? ` srcset="/assets/img/archive/${id}-800.jpg 800w, /assets/img/archive/${id}.jpg 1600w" sizes="${sizes}"` : ''} width="${p.w}" height="${p.h}" alt="${esc(p.alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>${cap ? `<figcaption>${esc(p.cap)}</figcaption>` : ''}</figure>`;
};

/* ───────── 홈 ───────── */
{
  const homeFaq = [C0.faq[0], C0.faq[1], E.evFaq[1], E.evFaq[2], E.evFaq[3], E.evFaq[8]];
  const main = `
<section class="hero hero-photo">
  <div class="wrap hero-in">
    <div class="hero-text">
      <p class="kicker">SINCE 2014 · 책상 밖, 같은 테이블로</p>
      <h1>모임장이 모이는<br><em>테이블</em>, 아웃테이블</h1>
      <p class="lead">2014년, 대학생 연합동아리들이 장소와 후원, 홍보를 함께 풀어 보려고 한 테이블에 앉았습니다. 지금은 동아리와 동호회, 크루, 학생회까지 모임을 이끄는 사람 누구나 앉을 수 있습니다.</p>
      <div class="btns"><a class="btn lg" href="/register" data-cta="hero_register">우리 모임 등록하기</a><a class="btn lg line" href="/organize" data-cta="hero_organize">행사 운영 알아보기</a></div>
      <p class="hero-note" id="founding-note">처음 100곳에는 <b>파운딩 테이블</b> 배지를 드립니다.</p>
    </div>
    <div class="hero-photos">
      ${photo('party-room', { cls: 'hp-a', lazy: false, sizes: '(max-width:900px) 100vw, 520px' })}
      ${photo('partners-group', { cls: 'hp-b', lazy: false, cap: false, sizes: '260px' })}
      <img class="hp-emblem" src="/assets/img/emblem.png" width="96" height="96" alt="">
    </div>
  </div>
  <div class="wrap"><ul class="counters" id="counters" aria-label="아웃테이블 현황">
    <li><b data-n="clubs">–</b><span>등록 테이블</span></li><li><b data-n="verified">–</b><span>인증 테이블</span></li><li><b data-n="members">–</b><span>회원</span></li><li><b data-n="posts">–</b><span>이야기</span></li>
  </ul></div>
</section>

<section class="sec"><div class="wrap">
  <div class="three-head">
    <div><p class="kicker">WHY</p><h2 class="sec-title">장소, 후원, 홍보.<br>십 년 전에도 같은 고민이었습니다</h2>
      <p>초기 문화기획자 파티 포스터는 아웃테이블을 이렇게 소개했습니다. "동아리를 운영하며 가장 어려운 장소, 후원, 홍보를 해결하기 위해 만들어진 모임." 다시 여는 아웃테이블도 이 세 가지에서 시작합니다.</p></div>
    <figure class="ph poster" data-zoom="/assets/img/archive/poster-party3.jpg"><img src="/assets/img/archive/poster-party3.jpg" width="1000" height="649" alt="제3회 대학생 문화기획자 네트워킹 파티 포스터의 제목 부분" loading="lazy" decoding="async"><figcaption>문화기획자 파티 포스터</figcaption></figure>
  </div>
  <div class="grid3 three">
    <div class="card"><span class="three-n">01</span><h3>장소</h3><p>정기 모임과 뒤풀이는 제휴 공간에서, MT와 새터의 숙소·버스는 한 번의 요청으로 비교 견적을 받습니다.</p><p class="three-links"><a href="/benefits">혜택관 →</a><a href="/quote">행사 견적 →</a></p></div>
    <div class="card"><span class="three-n">02</span><h3>후원</h3><p>우리 행사가 줄 수 있는 것을 카드 한 장으로 올리면 브랜드가 먼저 제안합니다. 지난 행사의 실제 입장 숫자가 함께 붙습니다.</p><p class="three-links"><a href="/sponsor">협찬 매칭 →</a><a href="/partner">제휴 문의 →</a></p></div>
    <div class="card"><span class="three-n">03</span><h3>홍보</h3><p>모임마다 소개 페이지가 생기고 검색과 랭킹에 나옵니다. 행사는 링크 하나로 신청과 입금 확인까지 받습니다.</p><p class="three-links"><a href="/tables">모임 찾기 →</a><a href="/events">행사 →</a></p></div>
  </div>
</div></section>

<section class="sec tint then"><div class="wrap">
  <div class="sec-head"><div><p class="kicker">ARCHIVE</p><h2 class="sec-title">그때의 테이블</h2></div><a href="/archive">사진첩 보기 →</a></div>
  <p class="then-lead">동아리 대표들이 저녁을 먹으며 고민을 나누고, 처음 만난 동아리끼리 함께할 일을 찾던 자리입니다.</p>
  <div class="mosaic">
    ${photo('party-wide', { cls: 'm-a', sizes: '(max-width:700px) 100vw, 720px' })}
    ${photo('long-table', { cls: 'm-b', sizes: '(max-width:700px) 100vw, 360px' })}
    ${photo('party-talk', { cls: 'm-c', sizes: '(max-width:700px) 100vw, 360px' })}
    ${photo('mat-round', { cls: 'm-d', sizes: '(max-width:700px) 100vw, 360px' })}
    ${photo('party-tables', { cls: 'm-e', sizes: '(max-width:700px) 100vw, 360px' })}
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <h2 class="sec-title">아웃테이블에서 하는 일</h2>
  <div class="grid4 feature">
    <a class="card" href="/tables"><span class="f-ico">🪑</span><h3>모임 알리기</h3><p>테이블을 등록하면 소개 페이지가 생기고 검색에 나옵니다. 멤버 모집도 여기서.</p></a>
    <a class="card" href="/collab"><span class="f-ico">🧩</span><h3>함께 일 벌이기</h3><p>연합 행사, 교류전, 공동 프로젝트를 같이할 모임을 찾습니다.</p></a>
    <a class="card" href="/benefits"><span class="f-ico">🎁</span><h3>혜택 찾기</h3><p>모임 장소, 간식, 공간 연출처럼 모임에 필요한 것을 제휴 브랜드에서.</p></a>
    <a class="card" href="/ranking"><span class="f-ico">🚀</span><h3>점수 쌓기</h3><p>출석하고 글 쓰면 점수가 쌓이고, 내 등급과 우리 테이블 순위가 오릅니다.</p></a>
  </div>
</div></section>

<section class="sec ev-band"><div class="wrap two">
  <div><p class="kicker">NEW · 행사 운영</p><h2 class="sec-title">축제, 새터, MT, 공연을<br>한 테이블에서 운영하세요</h2>
    <p>학생회·동아리·연합동아리를 위한 행사 운영 도구를 열었습니다. 판매 페이지를 만들고, 입금을 대조하고, 입장을 확인하고, 결산까지 공개합니다.</p>
    <ul class="ev-points"><li>납부자 명단 전용 티켓과 할인가</li><li>20초마다 바뀌는 QR 티켓, 스태프 링크로 입장 확인</li><li>과잠·굿즈 사이즈별 발주표</li><li>MT·새터 숙소·버스 비교 견적, 브랜드 협찬 매칭</li></ul>
    <div class="btns"><a class="btn" href="/organize" data-cta="home_ev">행사 운영 알아보기</a><a class="btn line" href="/studio#/new" data-cta="home_ev_start">바로 만들기</a></div>
    <p class="mute small">베타 기간 판매 수수료 0원</p>
    <p class="chips kind-chips">${Object.entries(E.kindPages).map(([k, o]) => `<a class="chip" href="/organize/${o.slug}">${EV.kinds[k][1]} ${esc(EV.kinds[k][0])}</a>`).join('')}</p></div>
  <div class="ev-band-list"><div class="sec-head"><h2 class="sec-title sm">지금 신청 받는 행사</h2><a href="/events">전체 보기 →</a></div><div id="home-events" class="ev-mini"><p class="mute small">불러오는 중…</p></div></div>
</div></section>

<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="sec-title">분야별 모임</h2><a href="/tables">전체 보기 →</a></div>
  <div class="cat-row">${catChips('/tables')}</div>
  <div class="sec-head mt"><h2 class="sec-title sm">지금 점수가 높은 테이블</h2><a href="/ranking">랭킹 보기 →</a></div>
  <div class="grid3" id="home-clubs"><div class="empty">${char('duo-table')}<p>아직 등록된 테이블이 없습니다.<br>첫 테이블의 주인이 되어 보세요.</p><a class="btn" href="/register">모임 등록하기</a></div></div>
</div></section>

<section class="sec"><div class="wrap two">
  <div><div class="sec-head"><h2 class="sec-title sm">새로 올라온 이야기</h2><a href="/community">커뮤니티 →</a></div><ul class="post-list" id="home-posts"><li class="mute">불러오는 중…</li></ul></div>
  <div><div class="sec-head"><h2 class="sec-title sm">함께할 모임을 찾아요</h2><a href="/collab">콜라보 →</a></div><ul class="post-list" id="home-collab"><li class="mute">불러오는 중…</li></ul>
    <div class="attend-box" id="home-attend"><div><b>오늘 출석하셨나요?</b><p class="mute">하루 한 번 10점, 7일 연속이면 30점을 더 드립니다.</p></div><button class="btn" data-attend>출석 체크</button></div></div>
</div></section>

<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="sec-title">놀이터</h2><a href="/play">전체 보기 →</a></div>
  <div class="grid4 play-cards">
    <a class="card" href="/play/test"><span class="f-ico">🧭</span><h3>우리 모임 유형 테스트</h3><p>여덟 문항으로 보는 우리 모임의 성격.</p></a>
    <a class="card" href="/play/icebreak"><span class="f-ico">🎲</span><h3>아이스브레이킹 질문 뽑기</h3><p>첫 모임의 어색함을 푸는 질문.</p></a>
    <a class="card" href="/play/split"><span class="f-ico">💸</span><h3>회비 N빵 계산기</h3><p>늦게 온 사람, 안 마신 사람까지 계산.</p></a>
    <a class="card" href="/play/team"><span class="f-ico">👥</span><h3>조 편성기</h3><p>이름만 넣으면 조를 섞어 드립니다.</p></a>
  </div>
</div></section>

<section class="sec"><div class="wrap two story">
  <div>
    <p class="kicker">SINCE 2014</p>
    <h2 class="sec-title">스물다섯 개의 동아리가<br>한 테이블에 앉았던 날부터</h2>
    <p>아웃테이블은 2014년 겨울, 서울과 수도권의 대학생 연합동아리들이 서로 돕자고 만든 네트워크였습니다. 연합 웹진을 내고, 문화기획자 파티를 열고, 벚꽃 아래에서 함께 놀았습니다.</p>
    <ol class="timeline compact">${AR.timeline.map(([d, t]) => `<li><time>${d}</time><span>${esc(t)}</span></li>`).join('')}</ol>
    <a class="btn line" href="/about">아웃테이블 이야기 읽기</a>
  </div>
  <div>
    <div class="card names">
      <h3>행사 포스터에 적힌 이름들</h3>
      <p class="name-wall">${AR.clubs.map((n) => `<span>${esc(n)}</span>`).join('')}</p>
      <p class="mute small">당시 행사 포스터에 실린 참여 단체입니다. 지금의 활동 여부나 현재 아웃테이블과의 관계를 뜻하지 않습니다.</p>
    </div>
    <div class="ob-box">${char('duo-cheer', '손을 들고 반기는 두 사람')}<div><b>그때 함께했던 분을 찾습니다</b><p>지금도 활동하는 동아리라면 OB 테이블로 먼저 모십니다.</p><a class="btn sm" href="/partner" data-cta="home_ob">연락하기</a></div></div>
  </div>
</div></section>

<section class="sec tint"><div class="wrap">
  <div class="sec-head"><h2 class="sec-title">함께하는 브랜드</h2><a href="/benefits">혜택관 →</a></div>
  <div class="grid3">${brands.slice(0, 6).map((b) => `<a class="card brand-card" href="/benefits#${b.id}" data-cta="home_brand_${b.id}"><span class="f-ico">${b.emoji}</span><div><p class="mute small">${esc(b.kind)}</p><h3>${esc(b.name)}</h3><p>${esc(b.line)}</p></div></a>`).join('')}</div>
  <p class="center mt"><a class="btn line" href="/partner">우리 브랜드·공간도 함께하기</a></p>
</div></section>

<section class="sec"><div class="wrap"><div class="sec-head"><h2 class="sec-title sm">복사해서 바로 쓰는 양식</h2><a href="/forms">전체 ${forms.length}종 →</a></div>
  <p class="mute">회칙부터 결산서까지, 대괄호 안만 바꾸면 됩니다. 가입하지 않아도 받을 수 있습니다.</p>
  <div class="form-strip">${['club-rules', 'event-plan', 'settlement', 'sponsor-proposal', 'mt-notice', 'recruit-post', 'handover', 'privacy-consent'].map((id) => forms.find((f) => f.id === id)).map((f) => `<a href="/forms/${f.id}"><span aria-hidden="true">${f.icon}</span>${esc(f.name)}</a>`).join('')}</div></div></section>

<section class="sec"><div class="wrap two">
  <div><div class="sec-head"><h2 class="sec-title sm">모임 운영 가이드</h2><a href="/guide">전체 ${C.guides.length}편 →</a></div>
    <ul class="link-list">${['festival-ticket', 'ot-saeteo', 'group-order', 'start-a-club', 'recruit-post', 'sponsorship-proposal', 'settlement-report'].map((id) => C.guides.find((g) => g.id === id)).map((g) => `<li><a href="/guide/${g.id}"><span class="chip">${esc(g.cat)}</span>${esc(g.title)}</a></li>`).join('')}</ul>
    <p class="chips"><a class="chip" href="/words">모임 사전 ${C.words.length}개 낱말</a><a class="chip" href="/play">모임 도구</a><a class="chip" href="/play/checklist">행사 준비 체크리스트</a></p></div>
  <div><h2 class="sec-title sm">자주 묻는 것</h2>${faqHtml(homeFaq)}<p><a href="/faq">질문 더 보기 →</a></p></div>
</div></section>

<section class="cta-band"><div class="wrap"><h2>우리 모임의 자리를 만들어 두세요</h2><p>등록은 3분이면 끝납니다. 이용료는 없습니다.</p><a class="btn lg white" href="/register" data-cta="bottom_register">모임 등록하기</a></div></section>`;
  page('index.html', {
    path: '/', page: 'home', pri: 1.0,
    title: '아웃테이블 OUTABLE — 모임장이 모이는 테이블 | 동아리·학생회 행사 운영과 모임 커뮤니티',
    image: '/assets/img/archive/party-room.jpg',
    desc: S.desc,
    main,
    jsonld: [ORG, { '@context': 'https://schema.org', '@type': 'WebSite', '@id': S.site + '/#site', url: S.site, name: '아웃테이블', alternateName: 'OUTABLE', inLanguage: 'ko', publisher: { '@id': S.site + '/#org' }, potentialAction: { '@type': 'SearchAction', target: S.site + '/search?q={q}', 'query-input': 'required name=q' } }, faqLd(homeFaq)],
  });
}

/* ───────── 사진첩 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['아웃테이블 이야기', '/about'], ['사진첩']]);
  const g = (ids, cls = '') => `<div class="gal ${cls}">${ids.map((id) => photo(id, { sizes: '(max-width:700px) 100vw, 540px' })).join('')}</div>`;
  const main = `${cr.html}
${hero('ARCHIVE', '사진첩', '아웃테이블이 처음 테이블을 폈던 날들의 기록입니다.', '<a class="btn line" href="/about">아웃테이블 이야기</a>')}
<section class="sec"><div class="wrap">
  <div class="arc-head"><div><h2>전체모임</h2><p>합류한 동아리의 대표들이 한자리에 모여 한 해에 함께할 일을 정했습니다. 회의가 끝나고는 같은 테이블에서 저녁을 먹었습니다.</p></div></div>
  ${g(['partners-group', 'long-table'], 'g2')}
</div></section>
<section class="sec tint"><div class="wrap">
  <div class="arc-head"><div><h2>문화기획자 파티</h2><p>동아리를 이끄는 사람들이 처음 한자리에 모인 저녁입니다. 운영진 소개, 함께하고 싶은 활동, 1분 스피치, 네트워킹 순서였고 참여 단체에는 파트너 증서를 전했습니다. 테이블마다 서로 다른 동아리가 섞여 앉았습니다.</p></div></div>
  ${g(['party-room', 'party-wide', 'party-tables', 'party-talk'], 'g2')}
</div></section>
<section class="sec"><div class="wrap">
  <div class="arc-head"><div><h2>맛 vs 맛</h2><p>맛집 동아리 둘이 같은 식당에 마주 앉아 맛으로 겨룬 교류전입니다. 이틀에 걸쳐 열렸습니다.</p></div></div>
  <div class="gal g2">
    ${photo('mat-round', { sizes: '(max-width:700px) 100vw, 540px' })}
    <figure class="ph vid"><video muted loop playsinline preload="none" poster="/assets/video/mat-vs-mat-2015.jpg" data-autoplay width="720" height="404" aria-label="식당의 둥근 테이블에 둘러앉아 이야기하는 사람들을 찍은 짧은 영상"><source src="/assets/video/mat-vs-mat-2015.mp4" type="video/mp4"></video><figcaption>맛 vs 맛 · 11초 영상(소리 없음)</figcaption></figure>
  </div>
</div></section>
<section class="sec tint"><div class="wrap">
  <div class="arc-head"><div><h2>포스터</h2><p>행사를 직접 기획할 문화기획단을 모집했고, 문화기획자 파티는 세 번째까지 이어졌습니다.</p></div></div>
  <div class="gal g2">
    <figure class="ph poster" data-zoom="/assets/img/archive/poster-planner.jpg"><img src="/assets/img/archive/poster-planner.jpg" width="1000" height="643" alt="문화기획단 모집 포스터의 제목 부분. 지구와 로켓 그림이 글자에 들어가 있다" loading="lazy" decoding="async"><figcaption>문화기획단 모집 포스터</figcaption></figure>
    <figure class="ph poster" data-zoom="/assets/img/archive/poster-party3.jpg"><img src="/assets/img/archive/poster-party3.jpg" width="1000" height="649" alt="제3회 대학생 문화기획자 네트워킹 파티 포스터의 제목 부분" loading="lazy" decoding="async"><figcaption>문화기획자 파티 포스터</figcaption></figure>
  </div>
</div></section>
<section class="sec"><div class="wrap">
  <div class="arc-head"><div><h2>참여 단체의 순간</h2><p>아웃테이블에 함께한 단체들은 저마다 자기 행사를 열고 있었습니다. 여대생 페스티벌의 강연 장면입니다.</p></div></div>
  ${g(['festival-talk'], 'g1')}
</div></section>
<section class="sec tint"><div class="wrap narrow prose">
  <h2>함께했던 이름들</h2>
  <p class="name-wall">${AR.clubs.map((n) => `<span>${esc(n)}</span>`).join('')}</p>
  <p class="mute small">당시 행사 포스터에 실린 참여 단체입니다. 지금의 활동 여부나 현재 아웃테이블과의 관계를 뜻하지 않습니다.</p>
  <div class="note-box"><b>사진에 대해</b><br>모두 당시 아웃테이블 행사에서 찍은 기록 사진입니다. 사진 속 본인이 원하지 않으면 <a href="mailto:${S.email}?subject=${encodeURIComponent('사진 내림 요청')}">${S.email}</a>으로 알려 주세요. 확인하는 대로 내리겠습니다. 그때 찍은 사진이나 영상을 갖고 계신 분의 연락도 기다립니다.</div>
  <div class="btns"><a class="btn" href="/register">모임 등록하기</a><a class="btn line" href="/organize">행사 운영 알아보기</a></div>
</div></section>`;
  page('archive.html', { path: '/archive', page: 'archive', pri: 0.6, title: '사진첩 — 연합동아리 네트워크 시절의 기록 | 아웃테이블', desc: '전체모임, 문화기획자 파티, 맛 vs 맛, 문화기획단 포스터까지. 대학생 연합동아리 네트워크로 시작한 아웃테이블이 처음 테이블을 폈던 날들의 사진과 영상.', image: '/assets/img/archive/party-wide.jpg', main,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'ImageGallery', name: '아웃테이블 사진첩', url: S.site + '/archive', about: { '@id': S.site + '/#org' }, image: Object.keys(AR.photos).map((id) => ({ '@type': 'ImageObject', contentUrl: `${S.site}/assets/img/archive/${id}.jpg`, caption: AR.photos[id].cap })) }] });
}

/* ───────── 이야기 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['아웃테이블 이야기']]);
  const history = AR.timeline;
  const main = `${cr.html}
${hero('ABOUT', '책상 밖으로 나와<br>같은 테이블에 앉는 일', '아웃테이블(OUTABLE)이라는 이름에는 두 가지 뜻이 있습니다.')}
<section class="sec"><div class="wrap narrow prose">
  <div class="name-cards"><div class="card"><p class="wordmark sm">OUT + TABLE</p><p>책상 밖으로 나온 모임들이 한 테이블에 모인다는 뜻.</p></div><div class="card"><p class="wordmark sm">OUT + ABLE</p><p>밖에서 할 수 있는 모든 것을 함께 해 본다는 뜻.</p></div></div>
  <h2>2014년, 연합동아리들이 만든 테이블</h2>
  ${photo('party-room', { cls: 'wide', sizes: '(max-width:820px) 100vw, 780px' })}
  <p>동아리를 운영해 본 사람은 압니다. 장소 구하는 일, 사람 모으는 일, 후원 받는 일이 매번 처음부터 다시라는 것을. 2014년 겨울, 서울과 수도권의 대학생 연합동아리 대표들이 모여 그 일을 같이 해 보기로 했습니다. 학술, 문화, 봉사, 교류, 맛집, 여행까지 분야가 다른 스물다섯 개 안팎의 동아리가 함께했습니다.</p>
  <p>함께 한 일은 단순했습니다. 서로의 모집 공고를 나눠 실었고, 웹진을 만들었고, 회장들이 저녁을 먹으며 고민을 털어놓는 파티를 열었습니다. 봄에는 벚꽃 아래에서 게임을 했고, 맛집 동아리 둘이 맛으로 겨뤘습니다. 2016년에는 공간 운영자들과 동아리를 이어 모임 장소를 구했습니다.</p>
  <div class="ph-pair">${photo('partners-group', { sizes: '(max-width:700px) 100vw, 380px' })}${photo('long-table', { sizes: '(max-width:700px) 100vw, 380px' })}</div>
  <h2>세 낱말: PLAY, CREATION, COWORKER</h2>
  <p>그때 포스터 아래에는 늘 낱말 세 개가 있었습니다. 지금 사이트 곳곳에 있는 두 사람 캐릭터도 그때 그린 것입니다.</p>
  <div class="word3"><div class="card"><span class="play-tri" aria-hidden="true"></span><h3>PLAY</h3><p>좋아하는 일을 하는 사람들의 모임. 내 생각이 실제 행사가 되는 경험.</p></div><div class="card">${char('duo-heart', '하트를 함께 든 두 사람 캐릭터')}<h3>CREATION</h3><p>모임과 모임이 만나 새로운 행사와 축제를 만듭니다.</p></div><div class="card">${char('duo-table', '테이블을 함께 든 두 사람 캐릭터')}<h3>COWORKER</h3><p>여러 모임이 함께 활동하고 콘텐츠를 만듭니다.</p></div></div>
  <p class="center"><a class="btn line" href="/archive">그때 사진 더 보기</a></p>
  <h2>다시 여는 이유</h2>
  <p>그 뒤로 십 년이 지났습니다. 러닝크루와 독서모임, 소셜링처럼 모임의 모양은 훨씬 다양해졌고, 모임을 찾는 사람도 늘었습니다. 그런데 모임을 이끄는 사람이 겪는 일은 그때와 크게 다르지 않습니다. 장소비와 간식비는 여전히 회비와 운영자 주머니에서 나가고, 함께할 다른 모임이나 기업을 만날 길은 좁습니다.</p>
  <p>그래서 같은 이름으로 다시 테이블을 폅니다. 이번에는 대학 동아리만이 아니라 모임을 이끄는 사람이라면 누구나 앉을 수 있습니다.</p>
  <h2>아웃테이블이 하는 일</h2>
  <ul>
    <li><b>알립니다.</b> 테이블마다 소개 페이지가 생기고, 검색과 랭킹으로 사람들이 찾아옵니다.</li>
    <li><b>잇습니다.</b> 모임과 모임을 콜라보 게시판과 시즌 행사로, 모임과 브랜드·공간을 혜택관과 제휴로 잇습니다.</li>
    <li><b>쌓습니다.</b> 활동이 점수와 배지로 남습니다. 꾸준한 모임이 눈에 띄도록.</li>
  </ul>
  <p>가입과 모임 등록, 커뮤니티는 무료입니다. 2026년 12월부터는 학생회·동아리가 축제와 새터, MT를 여는 데 필요한 티켓·굿즈 판매, 입장 확인, 견적, 협찬, 결산을 돕는 <a href="/organize">행사 운영</a> 기능을 함께 엽니다. 베타 기간에는 판매 수수료를 받지 않고, 요금이 생기면 미리 알립니다.</p>
  <h2>지나온 길</h2>
  <ol class="timeline">${history.map(([d, t]) => `<li><time>${d}</time><span>${esc(t)}</span></li>`).join('')}</ol>
  <h2>만든 사람</h2>
  <figure class="founder"><img src="/assets/img/archive/founder-2015.jpg" width="900" height="969" alt="OUTABLE 로고가 인쇄된 종이를 들고 있는 최시준" loading="lazy" decoding="async"><figcaption>문화기획자 파티에서</figcaption></figure>
  <p>2014년에 아웃테이블을 기획한 최시준이 다시 엽니다. 이후 십 년 넘게 공간을 기획하고 운영하는 일을 해 왔고, 쏘플파티룸과 플레이션, Core Mood 같은 브랜드를 만들었습니다. 모임이 머물 자리와 모임이 만날 사람을 함께 고민합니다.</p>
  <div class="btns"><a class="btn" href="/register">모임 등록하기</a><a class="btn line" href="/partner">제휴·협업 문의</a></div>
</div></section>`;
  page('about.html', { path: '/about', page: 'about', pri: 0.8, title: '아웃테이블 이야기 — 2014년 연합동아리 네트워크에서 모임장 커뮤니티로', desc: '아웃테이블(OUTABLE)은 2014년 대학생 연합동아리 스물다섯 곳이 모여 시작한 네트워크입니다. 이름의 뜻, 지나온 길, 다시 여는 이유를 소개합니다.', image: '/assets/img/archive/party-room.jpg', main, jsonld: [ORG, cr.ld, { '@context': 'https://schema.org', '@type': 'AboutPage', name: '아웃테이블 이야기', url: S.site + '/about', about: { '@id': S.site + '/#org' } }] });
}

/* ───────── 모임 찾기 / 등록 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['모임 찾기']]);
  const main = `${cr.html}
${hero('TABLES', '모임 찾기', '아웃테이블에 등록된 동아리, 동호회, 크루, 소모임을 분야와 지역으로 찾아보세요.', '<a class="btn" href="/register">우리 모임 등록하기</a>')}
<section class="sec"><div class="wrap">
  <form class="filters" id="club-filter">
    <input type="search" name="q" placeholder="모임 이름, 소개로 찾기" aria-label="모임 검색">
    <select name="cat" aria-label="분야"><option value="">모든 분야</option>${Object.entries(C.cats).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <select name="region" aria-label="지역"><option value="">모든 지역</option>${C.regions.map((r) => `<option>${r}</option>`).join('')}</select>
    <select name="sort" aria-label="정렬"><option value="score">점수순</option><option value="new">새로 등록한 순</option><option value="members">회원 많은 순</option><option value="cheer">응원 많은 순</option></select>
    <label class="check"><input type="checkbox" name="recruiting" value="1"> 멤버 모집 중</label>
    <label class="check"><input type="checkbox" name="verified" value="1"> 인증 테이블만</label>
  </form>
  <div class="cat-row sm">${catChips('/tables')}</div>
  <div class="grid3" id="club-list"><p class="mute">불러오는 중…</p></div>
  <p class="center"><button class="btn line" id="club-more" hidden>더 보기</button></p>
</div></section>
<section class="sec tint"><div class="wrap narrow prose"><h2>테이블이란</h2><p>아웃테이블에서는 모임 하나를 테이블이라고 부릅니다. 대학 동아리, 직장 동호회, 러닝크루, 독서모임, 소셜링 호스트 모두 테이블이 될 수 있습니다. 테이블을 등록하면 소개 페이지가 생기고, 멤버들의 활동이 모임 점수로 쌓입니다. 운영팀이 실제 활동을 확인한 모임에는 인증 테이블 배지가 붙습니다.</p></div></section>`;
  page('tables.html', { path: '/tables', page: 'tables', pri: 0.9, title: '모임 찾기 — 동아리·동호회·러닝크루·독서모임 | 아웃테이블', desc: '아웃테이블에 등록된 동아리, 동호회, 러닝크루, 독서모임, 소모임을 분야와 지역별로 찾아보세요. 멤버 모집 중인 모임과 인증 테이블을 골라 볼 수 있습니다.', main, jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '모임 찾기', url: S.site + '/tables', isPartOf: { '@id': S.site + '/#site' } }] });

  const opt = (arr) => arr.map((x) => `<option>${x}</option>`).join('');
  const reg = `${crumb(S, [['홈', '/'], ['모임 찾기', '/tables'], ['모임 등록']]).html}
${hero('REGISTER', '우리 모임 등록하기', '3분이면 끝납니다. 등록하면 100점, 인증되면 300점이 쌓입니다.')}
<section class="sec"><div class="wrap narrow">
  <div id="reg-gate" class="card gate" hidden><p>모임을 등록하려면 먼저 로그인해 주세요.</p><a class="btn" href="/login?next=/register">로그인 · 가입</a></div>
  <form id="club-form" class="form card">
    <input type="hidden" name="id">
    <div class="row2"><label>모임 이름<input name="name" maxlength="30" required placeholder="예: 망원 새벽 러너스"></label>
      <label>형태<select name="kind"><option>동아리</option><option>동호회</option><option>크루</option><option>소모임</option><option>소셜링</option><option>단체</option></select></label></div>
    <div class="row2"><label>분야<select name="category" required>${Object.entries(C.cats).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
      <label>주로 활동하는 지역<input name="region" maxlength="30" required placeholder="예: 서울 마포구" list="region-list"><datalist id="region-list">${opt(C.regions)}</datalist></label></div>
    <div class="row3"><label>인원<select name="size_band">${opt(['10명 이하', '11~30명', '31~50명', '51~100명', '100명 이상'])}</select></label>
      <label>모임 주기<select name="freq">${opt(['주 2회 이상', '주 1회', '격주', '월 1회', '비정기'])}</select></label>
      <label>주요 연령대<select name="age_band">${opt(['20대', '20~30대', '30대', '30~40대', '40대 이상', '다양함'])}</select></label></div>
    <label>한 줄 소개 <span class="hint">목록과 검색 결과에 보입니다</span><input name="intro" maxlength="120" required placeholder="예: 매주 수요일 저녁, 망원 한강공원에서 5km를 같이 뜁니다."></label>
    <label>자세한 소개 <span class="hint">언제 어디서 무엇을 하는지, 어떤 사람이 모이는지</span><textarea name="story" rows="7" maxlength="3000"></textarea></label>
    <label>찾고 있는 협업·혜택 <span class="hint">선택</span><textarea name="want" rows="3" maxlength="300" placeholder="예: 정기 모임 장소, 러닝 브랜드와의 세션, 다른 러닝크루와 교류전"></textarea></label>
    <label>모임 채널 <span class="hint">인스타그램, 카페, 오픈채팅 소개 주소. 인증 확인에 씁니다</span><input name="channel" maxlength="200" placeholder="https://"></label>
    <div class="row2"><label>대표 이모지<input name="emoji" maxlength="4" value="🪑"></label><label>대표 색<input type="color" name="color" value="#1E9D97"></label></div>
    <label class="check"><input type="checkbox" name="recruiting" checked> 지금 멤버를 모집하고 있어요</label>
    <p class="hint">멤버 개인의 연락처나 실명은 적지 않습니다. 다단계, 대출, 종교 포교, 정치 활동이 목적인 모임은 등록할 수 없습니다.</p>
    <button class="btn lg" type="submit">등록하기</button>
  </form>
</div></section>`;
  page('register.html', { path: '/register', page: 'register', pri: 0.7, title: '모임 등록하기 — 우리 동아리·동호회를 테이블로 | 아웃테이블', desc: '동아리, 동호회, 러닝크루, 독서모임, 소모임을 아웃테이블에 무료로 등록하세요. 소개 페이지가 생기고 활동이 점수와 배지로 쌓입니다.', main: reg, jsonld: [] });
}

/* ───────── 커뮤니티 / 글쓰기 / 콜라보 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['커뮤니티']]);
  const tabs = `<a href="/community" data-board="">전체</a>` + Object.entries(C.boards).map(([k, [n]]) => `<a href="/community?board=${k}" data-board="${k}">${n}</a>`).join('');
  const main = `${cr.html}
${hero('COMMUNITY', '커뮤니티', '모임을 이끄는 사람들이 묻고, 답하고, 자랑하는 곳.', '<a class="btn" href="/write">글쓰기</a>')}
<section class="sec"><div class="wrap side">
  <div>
    <nav class="tabs" id="board-tabs">${tabs}</nav>
    <div class="today-q card" id="today-q"><p class="mute small">오늘의 질문</p><p class="q" id="today-q-text"></p><a class="btn sm" id="today-q-btn" href="/write?board=today">답하러 가기 (+8점)</a></div>
    <form class="filters slim" id="post-filter"><input type="search" name="q" placeholder="글 제목, 내용으로 찾기" aria-label="글 검색"><select name="sort" aria-label="정렬"><option value="new">최신순</option><option value="hot">인기순</option></select></form>
    <ul class="post-list big" id="post-list"><li class="mute">불러오는 중…</li></ul>
    <p class="center"><button class="btn line" id="post-more" hidden>더 보기</button></p>
  </div>
  <aside>
    <section class="card"><h2>게시판 안내</h2><dl class="facts one">${Object.entries(C.boards).map(([k, [n, d]]) => `<dt>${n}</dt><dd>${d}</dd>`).join('')}</dl></section>
    <section class="card"><h2>이번 주 활동왕</h2><ol class="mini-rank" id="side-rank"><li class="mute">불러오는 중…</li></ol><a href="/ranking?type=member&range=week">랭킹 전체 →</a></section>
    <section class="card attend-box col"><b>출석 체크</b><p class="mute">하루 한 번 10점</p><button class="btn" data-attend>출석하기</button></section>
  </aside>
</div></section>`;
  page('community.html', { path: '/community', page: 'community', pri: 0.9, title: '모임장 커뮤니티 — 동아리·동호회 운영 이야기와 질문 | 아웃테이블', desc: '동아리 회장, 동호회 운영진, 크루장, 소모임 호스트가 운영 노하우를 나누고 질문하는 게시판입니다. 모임 홍보, 활동 후기, 오늘의 질문까지.', main, jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '아웃테이블 커뮤니티', url: S.site + '/community' }] });

  const w = `${crumb(S, [['홈', '/'], ['커뮤니티', '/community'], ['글쓰기']]).html}
<section class="sec"><div class="wrap narrow">
  <h1 class="h-page">글쓰기</h1>
  <div id="write-gate" class="card gate" hidden><p>글을 쓰려면 먼저 로그인해 주세요.</p><a class="btn" href="/login?next=/write">로그인 · 가입</a></div>
  <form id="post-form" class="form card">
    <input type="hidden" name="id">
    <div class="row2"><label>게시판<select name="board">${Object.entries(C.boards).filter(([k]) => k !== 'notice').map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}<option value="collab">콜라보(함께할 모임 찾기)</option></select></label>
      <label>모임 이름으로 쓰기 <span class="hint">선택</span><select name="club_id"><option value="">개인으로 쓰기</option></select></label></div>
    <div id="collab-fields" class="row3" hidden>
      <label>종류<select name="kind">${['연합 행사', '교류전', '공동 프로젝트', '재능 교환', '장소 나눔', '그 밖'].map((x) => `<option>${x}</option>`).join('')}</select></label>
      <label>지역<input name="region" maxlength="20" placeholder="예: 서울"></label><label>시기<input name="when" maxlength="30" placeholder="예: 3월 둘째 주말"></label></div>
    <p class="today-hint card" id="write-today" hidden></p>
    <label>제목<input name="title" maxlength="80" required></label>
    <label>내용<textarea name="body" rows="14" maxlength="6000" required placeholder="다른 사람의 연락처나 사진은 동의 없이 올리지 않습니다."></textarea></label>
    <button class="btn lg" type="submit">올리기</button>
  </form>
</div></section>`;
  page('write.html', { path: '/write', page: 'write', title: '글쓰기 | 아웃테이블', desc: '아웃테이블 커뮤니티에 글을 씁니다.', main: w, robots: 'noindex,follow' });

  const cc = crumb(S, [['홈', '/'], ['콜라보']]);
  const col = `${cc.html}
${hero('COLLAB', '콜라보: 함께할 모임 찾기', '연합 행사, 교류전, 공동 프로젝트, 재능 교환. 혼자서는 못 하는 일을 같이할 모임을 찾습니다.', '<a class="btn" href="/write?board=collab">모집글 올리기 (+20점)</a>')}
<section class="sec"><div class="wrap">
  <div class="grid3 how">
    <div class="card"><b>1. 모집글을 올립니다</b><p>무엇을, 언제, 어디서, 어떤 모임과 하고 싶은지 적습니다.</p></div>
    <div class="card"><b>2. 댓글로 손을 듭니다</b><p>관심 있는 모임이 댓글을 남깁니다. 연락처는 서로 확인한 뒤에 나눕니다.</p></div>
    <div class="card"><b>3. 성사되면 표시합니다</b><p>함께하기로 했다면 글을 "성사"로 바꿉니다. 테이블에 콜라보 배지가 붙습니다.</p></div>
  </div>
  <form class="filters slim" id="collab-filter"><input type="search" name="q" placeholder="찾는 활동, 지역" aria-label="콜라보 검색"></form>
  <div class="grid2" id="collab-list"><p class="mute">불러오는 중…</p></div>
  <p class="center"><button class="btn line" id="collab-more" hidden>더 보기</button></p>
</div></section>
<section class="sec tint"><div class="wrap narrow prose"><h2>아웃테이블의 첫 콜라보</h2><p>아웃테이블의 첫 콜라보는 맛집 동아리 두 곳이 맞붙은 "맛 vs 맛"이었습니다. 서로 다른 동아리가 부스를 하나씩 맡아 봄 행사를 함께 열기도 했습니다. 연합 행사를 처음 준비한다면 <a href="/guide/collab-event">다른 모임과 연합 행사 여는 법</a>을 먼저 읽어 보세요.</p></div></section>`;
  page('collab.html', { path: '/collab', page: 'collab', pri: 0.8, title: '콜라보 — 연합 행사·교류전 함께할 모임 찾기 | 아웃테이블', desc: '다른 동아리·동호회와 연합 행사, 교류전, 공동 프로젝트를 열고 싶을 때 함께할 모임을 찾는 게시판입니다.', main: col, jsonld: [cc.ld] });
}

/* ───────── 랭킹 / 등급 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['랭킹']]);
  const main = `${cr.html}
${hero('RANKING', '랭킹', '꾸준히 활동하는 테이블과 사람이 위로 올라갑니다. 2분마다 새로 계산합니다.', '<a class="btn line" href="/levels">점수는 어떻게 쌓이나요?</a>')}
<section class="sec"><div class="wrap narrow">
  <div class="seg" id="rank-type"><button data-v="club" class="on">테이블 랭킹</button><button data-v="member">개인 랭킹</button></div>
  <div class="seg sm" id="rank-range"><button data-v="week" class="on">이번 주</button><button data-v="month">최근 30일</button><button data-v="all">전체</button></div>
  <div id="rank-podium" class="podium"></div>
  <ol class="rank-list" id="rank-list"><li class="mute">불러오는 중…</li></ol>
  <div class="card my-rank" id="my-rank" hidden></div>
</div></section>`;
  page('ranking.html', { path: '/ranking', page: 'ranking', pri: 0.8, title: '모임 랭킹 — 이번 주 가장 활발한 동아리·동호회 | 아웃테이블', desc: '아웃테이블에서 이번 주, 최근 30일, 전체 기간 동안 가장 활발하게 활동한 모임과 회원 순위를 확인하세요.', main, jsonld: [cr.ld] });

  const lc = crumb(S, [['홈', '/'], ['등급·점수·배지']]);
  const A = RULES.actions;
  const rows = Object.entries(A).filter(([k]) => k !== 'admin').map(([, a]) => `<tr><td>${a.label}</td><td class="num">+${a.points}</td><td class="num">${a.daily >= 30 ? '하루 ' + a.daily + '회' : a.daily === 1 ? '하루 1회' : '하루 ' + a.daily + '회'}</td></tr>`).join('');
  const B = Object.values(RULES.badges);
  const lfaq = [['점수는 어떻게 쌓이나요?', '출석 체크 10점, 글 15점, 댓글 5점, 공감을 받으면 2점, 모임을 등록하면 100점, 모임이 인증되면 300점이 쌓입니다. 활동마다 하루 한도가 있습니다.'], ['모임 점수와 개인 점수는 어떻게 다른가요?', '개인이 쌓은 점수는 그 사람의 대표 모임에도 똑같이 쌓입니다. 그래서 멤버가 많이 활동할수록 테이블 점수가 오릅니다.'], ['점수가 깎이기도 하나요?', '규칙을 어긴 글이 숨김 처리되거나 부정한 방법으로 점수를 쌓은 경우 운영팀이 점수를 조정할 수 있습니다.']];
  const lv = `${lc.html}
${hero('LEVELS', '등급 · 점수 · 배지', '활동하면 점수가 쌓이고, 점수가 쌓이면 로켓이 올라갑니다.')}
<section class="sec"><div class="wrap narrow prose">
  <h2>점수가 쌓이는 활동</h2>
  <div class="table-wrap"><table class="tbl"><thead><tr><th>활동</th><th>점수</th><th>한도</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="mute">대표 모임을 정해 두면 내가 쌓은 점수가 모임 점수에도 함께 쌓입니다. 대표 모임은 내 정보에서 바꿉니다.</p>
  <h2>개인 등급 — 로켓의 여정</h2>
  <ol class="level-list">${RULES.levels.map((l) => `<li><span class="lv-ico">${l.icon}</span><div><b>Lv.${l.lv} ${l.name}</b><span class="mute">${l.min.toLocaleString('ko-KR')}점부터</span><p>${l.desc}</p></div></li>`).join('')}</ol>
  <h2>테이블 등급</h2>
  <ol class="level-list">${RULES.clubTiers.map((l) => `<li><span class="lv-ico">${l.icon}</span><div><b>${l.name}</b><span class="mute">${l.min.toLocaleString('ko-KR')}점부터</span><p>${l.desc}</p></div></li>`).join('')}</ol>
  <h2>개인 배지</h2>
  <div class="badge-grid">${B.filter((b) => b.for === 'member').map((b) => `<div class="badge-card"><span>${b.icon}</span><b>${b.name}</b><p>${b.desc}</p></div>`).join('')}</div>
  <h2>테이블 배지</h2>
  <div class="badge-grid">${B.filter((b) => b.for === 'club').map((b) => `<div class="badge-card"><span>${b.icon}</span><b>${b.name}</b><p>${b.desc}</p></div>`).join('')}</div>
  <h2>랭킹이 높으면</h2>
  <ul><li>홈 화면 "지금 점수가 높은 테이블"에 소개됩니다.</li><li>제휴 제안과 시즌 행사 안내를 먼저 받습니다.</li><li>연말 테이블 어워즈 후보가 됩니다.</li></ul>
  <p class="mute">점수는 현금으로 바꾸거나 다른 사람에게 넘길 수 없습니다.</p>
  <h2>자주 묻는 것</h2>${faqHtml(lfaq)}
  <div class="btns"><a class="btn" href="/ranking">랭킹 보러 가기</a><button class="btn line" data-attend>오늘 출석하기</button></div>
</div></section>`;
  page('levels.html', { path: '/levels', page: 'levels', pri: 0.7, title: '등급·점수·배지 안내 — 활동할수록 오르는 로켓 | 아웃테이블', desc: '아웃테이블의 점수 규칙, 개인 등급 7단계, 테이블 등급 5단계, 배지 종류를 안내합니다. 출석, 글, 댓글, 모임 등록으로 점수를 쌓으세요.', main: lv, jsonld: [lc.ld, faqLd(lfaq)] });
}

/* ───────── 혜택관 / 제휴 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['혜택관']]);
  const main = `${cr.html}
${hero('BENEFITS', '혜택관', '모임을 운영할 때 실제로 돈이 드는 것부터 채웁니다. 장소, 간식, 공간 연출.', '<a class="btn line" href="/partner">브랜드·공간으로 함께하기</a>')}
<section class="sec"><div class="wrap">
  <p class="note-box">혜택은 아웃테이블에 <b>등록한 테이블</b>이 신청할 수 있습니다. 조건은 브랜드마다 다르고, 신청을 남기면 담당자가 확인해 안내합니다.</p>
  <div class="benefit-list">${brands.map((b) => `
  <article class="card benefit" id="${b.id}">
    <div class="benefit-head"><span class="f-ico lg">${b.emoji}</span><div><p class="mute small">${esc(b.kind)}</p><h2>${esc(b.name)}</h2><p class="lead sm">${esc(b.line)}</p></div></div>
    <p>${esc(b.desc)}</p>
    <p class="chips">${b.fit.map((f) => `<span class="chip">${esc(f)}</span>`).join('')}</p>
    <p class="offer">${b.offer ? '🎁 ' + esc(b.offer) : '🎁 테이블 대상 혜택은 신청하면 조건을 안내합니다.'}</p>
    <div class="btns"><button class="btn" data-apply="benefit" data-ref="${b.id}" data-title="${esc(b.name)} 혜택 신청">혜택 신청</button>${b.url ? `<a class="btn line" href="${b.url}" target="_blank" rel="noopener" data-brand="${b.id}">${esc(b.name)} 둘러보기 ↗</a>` : ''}</div>
  </article>`).join('')}</div>
</div></section>
<section class="sec tint"><div class="wrap narrow prose"><h2>이런 혜택을 찾고 있어요</h2><p>단체복과 굿즈, 케이터링, 행사 보험, 인쇄, 모임 운영 도구처럼 모임이 자주 쓰는 것부터 제휴를 넓혀 갑니다. 모임에 혜택을 주고 싶은 브랜드와 공간은 <a href="/partner">제휴·협업 신청</a>으로 알려 주세요. 모임에 필요한 혜택이 있다면 <a href="/community?board=ask">질문과 답</a>에 남겨 주세요.</p></div></section>`;
  page('benefits.html', { path: '/benefits', page: 'benefits', pri: 0.8, title: '혜택관 — 모임 장소·간식·공간 연출 제휴 혜택 | 아웃테이블', desc: '동아리·동호회·소모임이 쓸 수 있는 제휴 혜택을 모았습니다. 파티룸 모임 장소, 게임파티룸, 디저트, 공간 연출까지 아웃테이블 등록 모임이 신청할 수 있습니다.', main,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'ItemList', name: '아웃테이블 혜택관', itemListElement: brands.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, description: b.line, ...(b.url ? { url: b.url } : {}) })) }] });

  const pc = crumb(S, [['홈', '/'], ['제휴·협업']]);
  const pfaq = [['어떤 곳이 제휴할 수 있나요?', '모임에 혜택을 줄 수 있는 브랜드와 가게, 모임 장소로 쓰일 공간, 모임과 함께 프로그램을 열고 싶은 기업·기관·대학이 함께할 수 있습니다.'], ['비용이 드나요?', '아웃테이블에 브랜드를 소개하고 모임과 연결되는 데에는 비용을 받지 않습니다. 모임에 주는 혜택의 내용만 정하면 됩니다.'], ['신청하면 어떻게 진행되나요?', '신청 내용을 확인한 뒤 담당자가 적어 주신 연락처로 연락드립니다. 혜택 내용과 소개 문구를 함께 정하고 혜택관에 올립니다.']];
  const pm = `${pc.html}
${hero('PARTNER', '제휴 · 협업', '모임을 만나고 싶은 브랜드, 공간, 기관을 기다립니다.')}
<section class="sec"><div class="wrap">
  <div class="grid3">
    <div class="card"><span class="f-ico">🏷️</span><h3>브랜드 · 가게</h3><p>모임에 할인이나 체험을 제공하고, 실제로 모이는 사람들을 만납니다.</p></div>
    <div class="card"><span class="f-ico">🏠</span><h3>공간</h3><p>비어 있는 시간대를 정기 모임 장소로 내어 주고, 꾸준히 찾는 단체 손님을 만납니다.</p></div>
    <div class="card"><span class="f-ico">🏛️</span><h3>기업 · 기관 · 대학</h3><p>청년 커뮤니티 프로그램, 공동 행사, 동아리 지원을 함께 기획합니다.</p></div>
  </div>
  <div class="two mt">
    <div class="prose"><h2>함께하는 방식</h2><ul><li><b>혜택 제휴</b> — 테이블 대상 할인, 체험, 단체 조건을 혜택관에 올립니다.</li><li><b>공동 행사</b> — 모임과 함께 세션, 클래스, 팝업을 엽니다.</li><li><b>시즌 협업</b> — 벚꽃 앤딩, 테이블 대항전 같은 연합 행사에 함께합니다.</li><li><b>모임 장소</b> — 공간을 모임에 소개합니다.</li></ul>
      <h2>자주 묻는 것</h2>${faqHtml(pfaq)}</div>
    <form class="form card" id="partner-form" data-apply-form="partner">
      <h2>제휴·협업 신청</h2>
      <label>회사·브랜드·기관 이름<input name="org" maxlength="60" required></label>
      <div class="row2"><label>담당자 이름<input name="name" maxlength="30" required></label><label>연락처 <span class="hint">이메일 또는 전화</span><input name="contact" maxlength="80" required></label></div>
      <label>함께하고 싶은 방식<select name="ref"><option>혜택 제휴</option><option>공동 행사</option><option>시즌 협업</option><option>모임 장소 제공</option><option>그 밖</option></select></label>
      <label>내용<textarea name="body" rows="6" maxlength="2000" placeholder="어떤 모임을 만나고 싶은지, 무엇을 함께하고 싶은지 적어 주세요."></textarea></label>
      <label class="check"><input type="checkbox" name="agree" required> 상담을 위한 개인정보 수집·이용에 동의합니다. <a href="/privacy" target="_blank">내용 보기</a></label>
      <button class="btn lg" type="submit">신청 보내기</button>
    </form>
  </div>
</div></section>`;
  page('partner.html', { path: '/partner', page: 'partner', pri: 0.7, title: '제휴·협업 신청 — 동아리·동호회와 만나고 싶은 브랜드·공간 | 아웃테이블', desc: '모임에 혜택을 주고 싶은 브랜드, 모임 장소로 쓰일 공간, 청년 커뮤니티와 함께하고 싶은 기업·기관의 제휴·협업 신청을 받습니다.', main: pm, jsonld: [pc.ld, faqLd(pfaq)] });
}

/* ───────── 시즌 ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['시즌 행사']]);
  const main = `${cr.html}
${hero('SEASON', '아웃테이블 시즌', '한 해 네 번, 테이블들이 한자리에 모입니다. 처음 아웃테이블에서 열었던 행사들을 지금의 모임들과 다시 엽니다.')}
<section class="sec"><div class="wrap">
  <p class="note-box">2027년 일정은 참가 의향을 모은 뒤 확정합니다. 관심 있는 시즌에 미리 손을 들어 주세요. 확정되면 가장 먼저 알려 드립니다.</p>
  <div class="season-list">${seasons.map((s) => `
  <article class="card season" id="${s.id}"><div class="season-month"><span>${s.emoji}</span><b>${s.month}</b></div>
    <div><h2>${esc(s.name)}</h2><p class="lead sm">${esc(s.line)}</p><p>${esc(s.desc)}</p><p class="mute small">참가 대상: ${esc(s.who)} · 뿌리: ${esc(s.origin)}</p>
    <button class="btn" data-apply="season" data-ref="${s.id}" data-title="${esc(s.name)} 참가 의향 남기기">참가 의향 남기기 (+10점)</button></div>
  </article>`).join('')}</div>
</div></section>
<section class="sec tint"><div class="wrap narrow prose"><h2>함께 만들 분을 찾습니다</h2><p>시즌 행사는 운영팀 혼자 만들지 않습니다. 2015년에도 동아리마다 부스와 순서를 하나씩 맡았습니다. 기획에 참여하고 싶은 테이블장, 장소와 물품으로 함께하고 싶은 브랜드는 <a href="/partner">제휴·협업 신청</a>이나 <a href="/collab">콜라보 게시판</a>으로 알려 주세요.</p></div></section>`;
  page('season.html', { path: '/season', page: 'season', pri: 0.7, title: '아웃테이블 시즌 — 벚꽃 앤딩·맛 vs 맛 리그·테이블 대항전·어워즈', desc: '동아리·동호회·크루가 한자리에 모이는 아웃테이블 시즌 행사. 봄 벚꽃 앤딩, 초여름 맛 vs 맛 리그, 가을 테이블 대항전, 연말 테이블 어워즈의 참가 의향을 받습니다.', main,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'ItemList', name: '아웃테이블 시즌 행사', itemListElement: seasons.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, description: s.line })) }] });
}

/* ───────── 놀이터 ───────── */
{
  const tools = [
    ['test', '🧭', '우리 모임 유형 테스트', '여덟 문항으로 알아보는 우리 모임의 성격. 여섯 가지 유형 가운데 어디일까요?', '우리 모임 유형 테스트 — 8문항으로 보는 동아리·동호회 성격'],
    ['icebreak', '🎲', '아이스브레이킹 질문 뽑기', '첫 모임, 새 멤버 온 날 쓰기 좋은 질문을 분위기별로 뽑아 드립니다.', '아이스브레이킹 질문 뽑기 — 첫 모임 어색함 푸는 질문 모음'],
    ['split', '💸', '회비 N빵 계산기', '늦게 온 사람, 술 안 마신 사람까지 따져서 한 사람이 낼 돈을 계산합니다.', '회비 N빵 계산기 — 모임 정산, 뒤풀이 더치페이 계산'],
    ['team', '👥', '조 편성기', '이름을 넣으면 원하는 수만큼 조를 섞어 나눕니다.', '조 편성기 — 랜덤 팀 나누기, 모임 조 짜기'],
    ['name', '✨', '모임 이름 짓기', '분야를 고르면 어울리는 모임 이름을 지어 드립니다.', '모임 이름 짓기 — 동아리·소모임·러닝크루 이름 추천'],
    ['attend', '📅', '출석 체크', '하루 한 번 출석하고 10점. 7일 연속이면 30점을 더 드립니다.', '출석 체크 | 아웃테이블'],
  ];
  const PT = plusTools({ esc, E, EV });
  tools.splice(0, 0, ...PT.tools);
  const cr = crumb(S, [['홈', '/'], ['놀이터']]);
  page('play.html', { path: '/play', page: 'play', pri: 0.8, title: '놀이터 — 행사 예산 계산기·준비 체크리스트·협찬 메일·N빵 계산기 | 아웃테이블', desc: '모임과 행사에서 바로 쓰는 무료 도구 모음. 행사 예산·참가비 계산기, 행사 준비 체크리스트, 협찬 제안 메일 만들기, 회비 N빵 계산기, 조 편성기, 아이스브레이킹 질문, 모임 이름 짓기.',
    main: `${cr.html}${hero('PLAY', '놀이터', '모임에서 바로 꺼내 쓰는 작은 도구들.')}<section class="sec"><div class="wrap"><div class="grid3">${tools.map(([id, e, n, d]) => `<a class="card play-card" href="/play/${id}"><span class="f-ico lg">${e}</span><h2>${n}</h2><p>${d}</p></a>`).join('')}</div></div></section>`, jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'ItemList', name: '아웃테이블 놀이터', itemListElement: tools.map(([id, , n], i) => ({ '@type': 'ListItem', position: i + 1, url: `${S.site}/play/${id}`, name: n })) }] });

  const body = {
    test: `<div class="card tool" id="test-box"><div id="test-stage"><p class="lead sm">우리 모임을 떠올리며 가장 가까운 답을 고르세요. 모두 ${C.test.questions.length}문항입니다.</p><button class="btn lg" id="test-start">시작하기</button></div></div>
<div class="prose"><h2>여섯 가지 모임 유형</h2><ul>${Object.values(C.test.types).map((t) => `<li><b>${t.emoji} ${t.name}</b> — ${t.line}</li>`).join('')}</ul><p>결과는 재미로 보는 것입니다. 멤버들과 같이 해 보고 서로 답이 얼마나 다른지 이야기해 보세요.</p></div>`,
    icebreak: `<div class="card tool"><div class="seg sm" id="ice-cat">${Object.keys(C.icebreak).map((k, i) => `<button data-v="${k}"${i ? '' : ' class="on"'}>${k.replace('모임이야기', '모임 이야기').replace('조금깊게', '조금 깊게').replace('밸런스게임', '밸런스 게임')}</button>`).join('')}</div><p class="ice-q" id="ice-q">버튼을 눌러 질문을 뽑아 보세요.</p><div class="btns center"><button class="btn lg" id="ice-draw">질문 뽑기</button><button class="btn line" id="ice-copy">복사</button></div></div>
<div class="prose"><h2>질문 전체 보기</h2>${Object.entries(C.icebreak).map(([k, qs]) => `<h3>${k.replace('모임이야기', '모임 이야기').replace('조금깊게', '조금 깊게').replace('밸런스게임', '밸런스 게임')}</h3><ul>${qs.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>`).join('')}<p>첫 모임 진행 순서는 <a href="/guide/first-meeting">어색하지 않은 첫 모임 진행 순서</a>에 정리했습니다.</p></div>`,
    split: `<div class="card tool"><form id="split-form" class="form"><div class="row2"><label>전체 금액(원)<input name="total" inputmode="numeric" placeholder="예: 186000" required></label><label>전체 인원<input name="people" type="number" min="1" value="6" required></label></div>
<div class="row2"><label>술값 등 따로 나눌 금액(원) <span class="hint">선택</span><input name="extra" inputmode="numeric" placeholder="예: 42000"></label><label>따로 나눌 금액을 내는 인원<input name="extraPeople" type="number" min="0" value="0"></label></div>
<label>올림 단위<select name="unit"><option value="1">1원</option><option value="10">10원</option><option value="100" selected>100원</option><option value="1000">1,000원</option></select></label><button class="btn lg">계산하기</button></form><div id="split-out" class="result" hidden></div></div>
<div class="prose"><h2>이렇게 계산합니다</h2><p>따로 나눌 금액(예: 술값)을 뺀 나머지를 전체 인원으로 나누고, 따로 나눌 금액은 해당하는 사람끼리만 나눕니다. 올림 단위만큼 올려서 걷고, 남는 돈은 다음 모임 회비로 넘기면 깔끔합니다. 회비 관리 방법은 <a href="/guide/dues">회비 정하고 투명하게 관리하는 법</a>을 참고하세요.</p></div>`,
    team: `<div class="card tool"><form id="team-form" class="form"><label>이름 <span class="hint">줄바꿈이나 쉼표로 구분</span><textarea name="names" rows="6" placeholder="민지, 현우, 서연, 도윤, 하은, 준서, 지우, 시우" required></textarea></label><label>조 개수<input name="n" type="number" min="2" max="20" value="2"></label><button class="btn lg">조 나누기</button></form><div id="team-out" class="result" hidden></div></div>
<div class="prose"><h2>쓰는 법</h2><p>참석한 사람의 이름이나 별명을 넣고 조 개수를 정하면 무작위로 섞어 나눕니다. 입력한 이름은 어디에도 저장되지 않고 지금 보고 있는 화면에서만 쓰입니다. 여섯 명이 넘는 모임은 세네 명씩 나누면 모두가 말할 기회를 얻습니다.</p></div>`,
    name: `<div class="card tool"><div class="form"><label>분야<select id="name-cat">${Object.entries({ run: '러닝·운동', book: '독서·글쓰기', food: '맛집·요리', culture: '문화·예술', study: '스터디·커리어', travel: '여행·아웃도어', game: '게임·보드게임', social: '친목·그 밖' }).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><label>넣고 싶은 낱말 <span class="hint">선택. 동네 이름 등</span><input id="name-word" maxlength="10" placeholder="예: 망원"></label><button class="btn lg" id="name-go">이름 짓기</button></div><ul id="name-out" class="name-out"></ul></div>
<div class="prose"><h2>좋은 모임 이름의 조건</h2><ul><li>부르기 쉽고 세 번 들으면 외워지는 길이</li><li>활동이나 동네가 떠오르는 낱말 하나</li><li>검색했을 때 같은 이름의 모임이 없을 것</li></ul><p>이름을 정했다면 <a href="/register">테이블로 등록</a>해 보세요.</p></div>`,
    attend: `<div class="card tool center"><p class="streak" id="attend-streak">–</p><p class="lead sm" id="attend-msg">로그인하면 출석을 기록할 수 있어요.</p><button class="btn lg" data-attend>오늘 출석하기</button></div>
<div class="prose"><h2>출석 점수</h2><ul><li>하루 한 번 10점</li><li>7일 연속 출석할 때마다 30점 추가</li><li>7일 연속이면 "일주일 개근", 30일 연속이면 "한 달 개근" 배지</li></ul><p>쌓인 점수는 대표 모임의 점수에도 더해집니다. 점수 규칙 전체는 <a href="/levels">등급·점수·배지 안내</a>에 있습니다.</p></div>`,
  };
  Object.assign(body, PT.body);
  for (const [id, e, n, d, t] of tools) {
    const c2 = crumb(S, [['홈', '/'], ['놀이터', '/play'], [n]]);
    page(`play/${id}.html`, { path: `/play/${id}`, page: 'play-' + id, pri: id === 'attend' ? 0.4 : 0.7, title: t.includes('아웃테이블') ? t : t + ' | 아웃테이블', desc: d + ' 아웃테이블 놀이터에서 무료로 쓸 수 있습니다.',
      main: `${c2.html}<section class="sec"><div class="wrap narrow"><h1 class="h-page">${e} ${n}</h1><p class="lead">${d}</p>${body[id]}<p class="mt"><a class="btn line" href="/play">← 놀이터 전체</a> <button class="btn line" data-share>공유</button></p></div></section>`,
      jsonld: [c2.ld, { '@context': 'https://schema.org', '@type': 'WebApplication', name: n, url: `${S.site}/play/${id}`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, description: d }] });
  }
}

/* ───────── 가이드 / 사전 / FAQ ───────── */
{
  const cr = crumb(S, [['홈', '/'], ['모임 운영 가이드']]);
  const cats = [...new Set(C.guides.map((g) => g.cat))];
  const catOrder = ['행사 운영', ...cats.filter((c) => c !== '행사 운영')];
  page('guide.html', { path: '/guide', page: 'guide', pri: 0.9, title: '모임·행사 운영 가이드 — 동아리·학생회·동호회 운영법 ' + C.guides.length + '편 | 아웃테이블', desc: '축제 입장권, 새터 준비, 과잠 공동구매, 입금 확인, 결산 공개, 협찬 제안부터 모임 만들기, 회비 관리, 멤버 모집, 인수인계까지. 모임과 행사를 이끄는 사람을 위한 운영 가이드.',
    main: `${cr.html}${hero('GUIDE', '모임·행사 운영 가이드', '모임을 만들고, 행사를 열고, 다음 사람에게 넘겨주기까지. 글마다 맨 위에 답을 먼저 적었습니다.')}
<section class="sec"><div class="wrap"><p class="chips guide-nav">${catOrder.map((c) => `<a class="chip" href="#cat-${encodeURIComponent(c)}">${esc(c)} ${C.guides.filter((g) => g.cat === c).length}</a>`).join('')}</p>${catOrder.map((c) => `<h2 class="sec-title sm" id="cat-${encodeURIComponent(c)}">${esc(c)}</h2><div class="grid3">${C.guides.filter((g) => g.cat === c).map((g) => `<a class="card guide-card" href="/guide/${g.id}"><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p></a>`).join('')}</div>`).join('')}
<h2 class="sec-title sm">복사해서 쓰는 양식</h2><div class="grid3">${forms.slice(0, 6).map((f) => `<a class="card guide-card" href="/forms/${f.id}"><h3>${f.icon} ${esc(f.name)} 양식</h3><p>${esc(f.use[0])}</p></a>`).join('')}</div><p class="center"><a href="/forms">양식 ${forms.length}종 모두 보기 →</a></p>
<h2 class="sec-title sm">함께 쓰는 도구</h2><div class="grid3"><a class="card guide-card" href="/play/budget"><h3>🧮 행사 예산·참가비 계산기</h3><p>비용을 넣으면 1인 참가비가 나옵니다.</p></a><a class="card guide-card" href="/play/checklist"><h3>✅ 행사 준비 체크리스트</h3><p>행사 종류별로 시기마다 할 일.</p></a><a class="card guide-card" href="/play/sponsor-mail"><h3>✉️ 협찬 제안 메일 만들기</h3><p>행사 정보를 넣으면 초안이 나옵니다.</p></a></div>
<p class="center mt"><a class="btn line" href="/words">모임 사전 보기</a> <a class="btn line" href="/faq">자주 묻는 것</a> <a class="btn line" href="/community?board=knowhow">운영 노하우 게시판</a></p></div></section>`,
    jsonld: [cr.ld, { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '모임·행사 운영 가이드', url: S.site + '/guide', isPartOf: { '@id': S.site + '/#site' }, mainEntity: { '@type': 'ItemList', numberOfItems: C.guides.length, itemListElement: C.guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${S.site}/guide/${g.id}`, name: g.title })) } }] });
  for (const g of C.guides) {
    const c2 = crumb(S, [['홈', '/'], ['운영 가이드', '/guide'], [g.title]]);
    const others = C.guides.filter((x) => x.id !== g.id).sort((a, b) => (a.cat === g.cat ? -1 : 0) - (b.cat === g.cat ? -1 : 0)).slice(0, 5);
    const gp = guideParts(g, { S, esc, faqHtml, faqLd });
    const ev = g.cat === '행사 운영';
    page(`guide/${g.id}.html`, { path: `/guide/${g.id}`, page: 'article', pri: 0.8, ogType: 'article', md: `/guide/${g.id}.md`, published: g.date, title: `${g.title} | 아웃테이블 가이드`, desc: g.desc,
      main: `${c2.html}<article class="sec"><div class="wrap narrow prose">
<p class="chips"><span class="chip">${esc(g.cat)}</span></p><h1 class="h-page">${esc(g.title)}</h1><p class="mute"><a href="/editorial">아웃테이블 운영팀</a> · <time datetime="${g.date}">${g.date}</time>${g.updated && g.updated !== g.date ? ` · 고친 날 <time datetime="${g.updated}">${g.updated}</time>` : ''} · 읽는 데 ${gp.mins}분</p>
${gp.html}
<div class="card cta-inline">${ev ? `<p><b>이 방법 그대로 행사를 열 수 있습니다.</b><br>행사 페이지를 만들고 신청, 입금 확인, 입장 확인, 결산까지 한곳에서 하세요.</p><div class="btns"><a class="btn" href="/studio#/new">행사 만들기</a><a class="btn line" href="/organize">행사 운영 안내</a></div>` : `<p><b>같은 고민을 하는 모임장이 여기 있습니다.</b><br>운영하다 막히면 질문 게시판에 물어보세요.</p><div class="btns"><a class="btn" href="/community?board=ask">질문하러 가기</a><a class="btn line" href="/register">모임 등록하기</a></div>`}</div>
<h2>이어서 읽기</h2><ul class="link-list">${others.map((o) => `<li><a href="/guide/${o.id}"><span class="chip">${esc(o.cat)}</span>${esc(o.title)}</a></li>`).join('')}</ul>
<p><button class="btn line" data-share>이 글 공유</button></p></div></article>`,
      jsonld: [c2.ld, ...gp.ld] });
    write(`guide/${g.id}.md`, guideMd(g, S));
  }
  const wc = crumb(S, [['홈', '/'], ['모임 사전']]);
  const slug = (i) => 'w' + (i + 1);
  page('words.html', { path: '/words', page: 'words', pri: 0.7, title: '모임 사전 — 새터·과잠·총학·정모·번개·연합동아리 뜻 ' + C.words.length + '개 | 아웃테이블', desc: '모임과 학생회 행사에서 쓰는 말을 풀이했습니다. 새터, 과잠, 총동연, 납부자 명단, 결산, 권종, 정모, 번개, 벙주, 연합동아리, 소셜링, 노쇼, N빵, 협찬까지.',
    main: `${wc.html}${hero('WORDS', '모임 사전', '모임에서 쓰는 말 ' + C.words.length + '가지를 풀이했습니다.')}<section class="sec"><div class="wrap narrow"><input type="search" id="word-q" class="word-q" placeholder="낱말 찾기" aria-label="낱말 찾기"><dl class="words" id="word-list">${C.words.map(([w, d], i) => `<div id="${slug(i)}"><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div></section>`,
    jsonld: [wc.ld, { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: '아웃테이블 모임 사전', url: S.site + '/words', hasDefinedTerm: C.words.map(([w, d], i) => ({ '@type': 'DefinedTerm', name: w, description: d, url: `${S.site}/words#${slug(i)}` })) }] });
  const fc = crumb(S, [['홈', '/'], ['자주 묻는 것']]);
  page('faq.html', { path: '/faq', page: 'faq', pri: 0.7, title: '자주 묻는 것 — 아웃테이블 이용 안내와 행사 운영', desc: '아웃테이블은 어떤 곳인지, 모임 등록과 점수, 제휴는 어떻게 하는지, 행사 페이지와 참가비 입금, 납부자 티켓, QR 입장, 결산 공개는 어떻게 되는지 답합니다.',
    main: `${fc.html}${hero('FAQ', '자주 묻는 것', '더 궁금한 점은 ' + `<a href="mailto:${S.email}">${S.email}</a>` + ' 으로 보내 주세요.')}<section class="sec"><div class="wrap narrow"><p class="chips guide-nav"><a class="chip" href="#faq-use">이용 안내 ${C0.faq.length}</a><a class="chip" href="#faq-ev">행사 운영 ${E.evFaq.length}</a></p><h2 class="sec-title sm" id="faq-use">이용 안내</h2>${faqHtml(C0.faq)}<h2 class="sec-title sm" id="faq-ev">행사 운영</h2>${faqHtml(E.evFaq)}<div class="card cta-inline mt"><p><b>여기에 없는 질문인가요?</b></p><button class="btn" data-apply="contact" data-title="운영팀에 문의하기">운영팀에 문의하기</button></div></div></section>`, jsonld: [fc.ld, faqLd(C.faq)] });
}

/* ───────── 회원 화면 ───────── */
{
  const social = `<div class="social"><a class="btn social-btn kakao" href="/api/auth/kakao" data-social="kakao"><span>💬</span> 카카오로 계속하기</a><a class="btn social-btn google" href="/api/auth/google" data-social="google"><span>G</span> 구글로 계속하기</a></div><p class="or"><span>또는 이메일로</span></p>`;
  page('login.html', { path: '/login', page: 'login', robots: 'noindex,follow', title: '로그인 | 아웃테이블', desc: '아웃테이블 로그인',
    main: `<section class="sec"><div class="wrap auth"><div class="card"><h1>로그인</h1><p class="err" id="auth-err" hidden></p>${social}<form id="login-form" class="form"><label>이메일<input type="email" name="email" autocomplete="email" required></label><label>비밀번호<input type="password" name="pw" autocomplete="current-password" required></label><button class="btn lg">로그인</button></form><p class="mute center">처음이신가요? <a href="/join"><b>회원 가입</b></a></p><p class="mute small center">비밀번호를 잊었다면 가입한 이메일로 ${S.email} 에 알려 주세요.</p></div></div></section>` });
  page('join.html', { path: '/join', page: 'join', pri: 0.5, title: '회원 가입 — 이메일·구글·카카오로 30초 | 아웃테이블', desc: '아웃테이블에 무료로 가입하세요. 이메일, 구글, 카카오 계정으로 가입할 수 있고 가입하면 50점과 첫 배지를 드립니다.',
    main: `<section class="sec"><div class="wrap auth"><div class="card"><h1>회원 가입</h1><p class="mute">가입하면 50점과 첫 탑승 배지를 드립니다.</p><p class="err" id="auth-err" hidden></p>${social}
<form id="join-form" class="form"><label>이메일<input type="email" name="email" autocomplete="email" required></label><label>비밀번호 <span class="hint">8자 이상</span><input type="password" name="pw" minlength="8" autocomplete="new-password" required></label><label>별명 <span class="hint">2~16자. 게시판에 보이는 이름</span><input name="nick" minlength="2" maxlength="16" required></label>
<label class="check"><input type="checkbox" name="agree" required> <span><a href="/terms" target="_blank">이용약관</a>과 <a href="/privacy" target="_blank">개인정보 수집·이용</a>에 동의합니다. (필수)</span></label>
<label class="check"><input type="checkbox" name="age" required> 만 14세 이상입니다. (필수)</label>
<label class="check"><input type="checkbox" name="marketing"> 시즌 행사와 혜택 소식을 이메일로 받겠습니다. (선택)</label>
<button class="btn lg">가입하기</button></form><p class="mute small">구글·카카오로 계속하면 이용약관과 개인정보 수집·이용에 동의하고 만 14세 이상임을 확인한 것으로 봅니다.</p><p class="mute center">이미 회원이신가요? <a href="/login"><b>로그인</b></a></p></div></div></section>` });
  page('me.html', { path: '/me', page: 'me', robots: 'noindex,follow', title: '내 정보 | 아웃테이블', desc: '내 점수, 등급, 배지, 모임',
    main: `<section class="sec"><div class="wrap"><div id="me-gate" class="card gate" hidden><p>로그인이 필요합니다.</p><a class="btn" href="/login?next=/me">로그인 · 가입</a></div>
<div id="me-box" hidden><div class="me-top card"><div class="me-avatar" id="me-avatar">🙂</div><div class="me-main"><h1 id="me-nick"></h1><p id="me-level" class="lv-line"></p><div class="bar"><i id="me-bar"></i></div><p class="mute small" id="me-next"></p></div>
<div class="me-nums"><div><b id="me-points">0</b><span>점수</span></div><div><b id="me-rank">–</b><span>순위</span></div><div><b id="me-streak">0</b><span>연속 출석</span></div></div><button class="btn" data-attend>출석 체크</button></div>
<div class="two mt"><div>
<section class="card"><div class="sec-head"><h2>내 테이블</h2><a href="/register">모임 등록 →</a></div><div id="me-clubs"></div></section>
<section class="card"><h2>배지</h2><div id="me-badges" class="badge-row"></div><p class="mute small"><a href="/levels">배지 전체 보기 →</a></p></section>
<section class="card"><h2>최근 점수</h2><ul id="me-log" class="log"></ul><p class="mute small">오늘 쌓은 점수 <b id="me-today">0</b>점</p></section>
</div><div>
<section class="card"><h2>프로필</h2><form id="me-form" class="form"><label>별명<input name="nick" minlength="2" maxlength="16" required></label><label>아바타<div class="avatar-pick" id="avatar-pick"></div><input type="hidden" name="avatar"></label><label>활동 지역<input name="region" maxlength="30" placeholder="예: 서울 마포구"></label><label>관심 분야<input name="interest" maxlength="60" placeholder="예: 러닝, 독서"></label><label>한 줄 소개<textarea name="bio" rows="2" maxlength="200"></textarea></label><label>대표 모임 <span class="hint">내 점수가 함께 쌓이는 모임</span><select name="club_id"><option value="">없음</option></select></label><label class="check"><input type="checkbox" name="marketing"> 소식을 이메일로 받기</label><button class="btn">저장</button><p class="hint">지역과 소개를 채우면 20점을 드립니다.</p></form></section>
<section class="card" id="pw-card" hidden><h2>비밀번호 바꾸기</h2><form id="pw-form" class="form"><label>지금 비밀번호<input type="password" name="old" required></label><label>새 비밀번호<input type="password" name="pw" minlength="8" required></label><button class="btn line">바꾸기</button></form></section>
<section class="card"><h2>계정</h2><p class="mute small" id="me-account"></p><div class="btns"><button class="btn line" id="logout-btn">로그아웃</button><button class="btn line danger" id="leave-btn">탈퇴</button></div></section>
</div></div></div></div></section>` });
  page('search.html', { path: '/search', page: 'search', robots: 'noindex,follow', title: '검색 | 아웃테이블', desc: '아웃테이블 통합 검색',
    main: `<section class="sec"><div class="wrap narrow"><h1 class="h-page">검색</h1><form id="search-form" class="filters slim"><input type="search" name="q" placeholder="모임, 글, 가이드, 낱말" aria-label="검색어" autofocus><button class="btn">찾기</button></form><div id="search-out"></div></div></section>` });
}

/* ───────── 약관·방침·404·템플릿 ───────── */
{
  const doc = (t, html) => `<section class="sec"><div class="wrap narrow prose doc"><h1 class="h-page">${t}</h1>${html}<p class="mute">시행일: 2026년 12월 19일 (이전 판: 2026년 12월 8일)</p></div></section>`;
  page('terms.html', { path: '/terms', page: 'doc', pri: 0.2, title: '이용약관 | 아웃테이블', desc: '아웃테이블 이용약관', main: doc('이용약관', `
<h2>1. 서비스</h2><p>아웃테이블(이하 "서비스")은 모임을 이끄는 사람들이 모임을 소개하고, 서로 교류하고, 제휴 혜택을 확인하는 커뮤니티이며, 단체가 행사를 운영하도록 돕는 도구(이하 "행사 운영")를 함께 제공합니다. 가입과 커뮤니티 기능은 무료입니다. 행사 운영의 요금은 제7조를 따릅니다.</p>
<h2>2. 가입과 계정</h2><p>만 14세 이상이면 가입할 수 있습니다. 계정은 본인만 쓰고, 다른 사람에게 넘기거나 빌려주지 않습니다. 회원은 언제든 내 정보에서 탈퇴할 수 있습니다.</p>
<h2>3. 모임 등록</h2><p>실제로 활동하는 모임만 등록합니다. 운영팀은 등록 내용을 확인해 인증 표시를 붙이거나, 사실과 다른 모임을 숨길 수 있습니다. 다단계, 대출, 종교 포교, 정치 활동, 불법 행위가 목적인 모임은 등록할 수 없습니다.</p>
<h2>4. 게시물</h2><p>게시물의 권리와 책임은 쓴 사람에게 있습니다. 서비스는 게시물을 서비스 안에서 보여 주고 소개하는 데 쓸 수 있습니다. 다른 사람의 권리를 침해하거나, 개인정보를 동의 없이 담거나, 광고·도배·혐오 표현에 해당하는 게시물은 알리지 않고 숨길 수 있습니다.</p>
<h2>5. 점수·등급·배지</h2><p>점수, 등급, 배지는 서비스 안의 활동을 나타내는 표시이며 재산적 가치가 없습니다. 현금으로 바꾸거나 양도할 수 없습니다. 부정한 방법으로 쌓은 점수는 조정될 수 있고, 규칙은 사전에 안내한 뒤 바뀔 수 있습니다.</p>
<h2>6. 혜택과 제휴</h2><p>혜택관의 혜택은 각 제휴 브랜드가 제공합니다. 혜택의 내용과 조건, 이용 중 생긴 문제는 해당 브랜드의 기준을 따르며, 서비스는 연결을 돕습니다. 콜라보 게시판에서 모임끼리 맺는 약속의 당사자는 해당 모임들입니다.</p>
<h2>7. 행사 운영</h2><p>① 행사 페이지에서 파는 티켓과 굿즈의 판매자는 행사를 연 단체(이하 "주최 측")입니다. 행사의 내용, 진행, 굿즈의 제작·배송·교환, 취소와 환불은 주최 측이 책임지고, 주최 측이 행사 페이지에 적은 규정을 따릅니다.</p>
<p>② 구매자는 주최 측이 정한 계좌로 직접 입금합니다. 서비스는 대금을 받거나 맡아 두거나 대신 지급하지 않으며, 신청 접수, 입금 대조, 입장·수령 확인, 정산 집계를 돕는 도구를 제공합니다.</p>
<p>③ 베타 기간에는 티켓·굿즈 판매 수수료를 받지 않습니다. 요금을 정하거나 바꾸면 적어도 30일 전에 알리고, 이미 판매를 연 행사에는 소급하지 않습니다.</p>
<p>④ 견적·단체구매는 견적서마다 공급가와 서비스 수수료를 나눠 적습니다. 견적을 고른 경우에만 적힌 수수료가 생깁니다.</p>
<p>⑤ 주최 측은 구매자 정보를 행사 운영 목적으로만 쓰고, 행사가 끝나면 다른 곳에 옮겨 두지 않습니다. 주류 판매와 주류 협찬, 사행성 경품, 법령상 허가가 필요한데 허가 없는 판매는 할 수 없습니다.</p>
<p>⑥ 사실과 다른 행사, 입금 후 진행하지 않는 행사, 신고가 이어지는 행사는 숨기고 운영자의 이용을 제한할 수 있습니다.</p>
<h2>8. 이용 제한</h2><p>약관을 어기거나 다른 회원에게 피해를 준 경우 글 숨김, 점수 조정, 이용 제한을 할 수 있습니다.</p>
<h2>9. 책임</h2><p>서비스는 회원이 올린 정보의 정확성을 보증하지 않습니다. 회원 사이, 주최 측과 구매자 사이, 회원과 제휴 브랜드 사이에서 생긴 분쟁의 당사자는 해당 회원들이며, 신고가 접수되면 확인하고 필요한 조치를 합니다.</p>
<h2>10. 문의</h2><p>${S.email}</p>`) });
  page('privacy.html', { path: '/privacy', page: 'doc', pri: 0.2, title: '개인정보처리방침 | 아웃테이블', desc: '아웃테이블 개인정보처리방침', main: doc('개인정보처리방침', `
<h2>1. 수집하는 정보와 목적</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>언제</th><th>무엇을</th><th>왜</th></tr></thead><tbody>
<tr><td>이메일 가입</td><td>이메일, 비밀번호(암호화해 저장), 별명</td><td>회원 식별, 로그인</td></tr>
<tr><td>구글·카카오 가입</td><td>해당 서비스의 회원 번호, 이메일(제공에 동의한 경우), 이름 또는 별명</td><td>회원 식별, 로그인</td></tr>
<tr><td>프로필 입력(선택)</td><td>활동 지역, 관심 분야, 소개</td><td>프로필 표시</td></tr>
<tr><td>제휴·혜택·시즌 신청, 문의</td><td>이름, 소속, 연락처(이메일 또는 전화), 신청 내용</td><td>상담과 안내</td></tr>
<tr><td>행사 신청(티켓·굿즈)</td><td>이름, 휴대폰 번호, 입금자명. 주최 측이 요청한 경우 학번·학과, 이메일</td><td>신청 확인, 입금 대조, 입장·수령 확인</td></tr>
<tr><td>행사 명단(주최 측이 올림)</td><td>학번, 이름</td><td>납부자 등 명단 전용 티켓·할인 확인</td></tr>
<tr><td>견적 요청</td><td>단체 이름, 담당자 이름, 연락처, 요청 내용</td><td>견적 안내</td></tr>
<tr><td>협찬 제안</td><td>브랜드 이름, 담당자 이름, 연락처, 제안 내용</td><td>협찬 연결</td></tr>
<tr><td>서비스 이용</td><td>접속 일시, 방문한 페이지, 유입 경로, 기기 종류</td><td>통계, 부정 이용 방지</td></tr></tbody></table></div>
<p>방문 통계는 접속 주소(IP)를 그대로 저장하지 않고, 알아볼 수 없게 바꾼 값을 하루 단위로만 씁니다. 광고용 추적 쿠키는 쓰지 않습니다. 로그인 상태를 유지하기 위한 쿠키 하나만 씁니다.</p>
<h2>2. 보관 기간</h2><p>회원 정보는 탈퇴하면 바로 지웁니다. 이메일과 로그인 정보는 즉시 삭제하고, 남긴 글은 "떠난 회원" 이름으로 남습니다. 신청·문의와 견적 요청은 처리 후 1년 동안 보관한 뒤 지웁니다. 행사 신청 정보는 행사가 끝나고 180일이 지나면 휴대폰 번호, 이메일, 학번·학과, 입금자명을 지우고 이름은 첫 글자만 남깁니다. 주최 측이 올린 명단도 이때 함께 지웁니다. 방문 통계는 2년 동안 보관합니다.</p>
<h2>3. 제3자 제공</h2><p>동의 없이 외부에 제공하지 않습니다. 혜택을 신청한 경우에 한해, 신청 내용과 연락처를 해당 제휴 브랜드 담당자에게 전달합니다. 행사를 신청하면 신청 내용은 그 행사의 주최 측 운영자가 확인합니다. 견적을 요청하면 견적에 필요한 범위(인원, 날짜, 지역, 요청 내용)를 제휴 업체에 전달하고, 연락처는 견적을 고른 뒤에만 전달합니다. 협찬 제안의 연락처는 행사 측이 제안을 수락한 경우에만 행사 측에 보입니다.</p>
<h2>4. 처리 위탁</h2><p>서비스는 Cloudflare, Inc.의 서버와 데이터베이스에서 운영됩니다.</p>
<h2>5. 만 14세 미만</h2><p>만 14세 미만은 가입할 수 없습니다.</p>
<h2>6. 권리</h2><p>회원은 내 정보에서 자신의 정보를 확인하고 고치거나 탈퇴할 수 있습니다. 그 밖의 열람·정정·삭제 요청은 아래 연락처로 보내 주세요.</p>
<h2>7. 개인정보 보호 책임자</h2><p>최시준 · ${S.email}</p>`) });
  write('404.html', shell(S, { V, path: '/404', page: '404', robots: 'noindex,follow', title: '페이지를 찾을 수 없습니다 | 아웃테이블', desc: '찾는 페이지가 없습니다.', main: `<section class="sec"><div class="wrap narrow center">${char('shy')}<h1 class="h-page">이 자리는 비어 있네요</h1><p class="lead">주소가 바뀌었거나 없는 페이지입니다.</p><div class="btns center"><a class="btn" href="/">홈으로</a><a class="btn line" href="/tables">모임 찾기</a><a class="btn line" href="/search">검색</a></div></div></section>` }));
  buildEv({ page, S, crumb, hero, faqHtml, faqLd, esc, EV, E });
  buildPlus({ page, S, crumb, faqHtml, faqLd, esc, C, E, EV });
  buildForms({ page, write, S, crumb, hero, faqHtml, faqLd, esc, C, forms, FDATE: MORE_DATE });
  buildMeta({ page, S, crumb, hero, esc, out });
  write('tpl.html', shell(S, { V, tpl: true }));
  write('admin.html', fs.readFileSync(path.join(ROOT, 'tools/admin.tpl.html'), 'utf8').replaceAll('{{V}}', V));
}

/* ───────── 설정·검색·SEO 파일 ───────── */
write('assets/js/config.js', `window.OT=${JSON.stringify({ ev: { kinds: EV.kinds, templates: EV.templates, needs: EV.needs, slots: EV.slots, wants: EV.wants }, site: S.site, cats: C.cats, boards: C.boards, regions: C.regions, rules: RULES, test: C.test, icebreak: C.icebreak, prompts: C.prompts, nameParts: C.nameParts, v: V })};`);
write('search.json', JSON.stringify([
  ...out.map((p) => ({ t: p.title.split(' | ')[0].split(' — ')[0], d: p.desc, u: p.path, k: 'page' })),
  ...C.words.map(([w, d], i) => ({ t: w, d, u: '/words#w' + (i + 1), k: 'word' })),
  ...C.faq.map(([q, a]) => ({ t: q, d: a, u: '/faq', k: 'faq' })),
]));
const AIMG = (ids) => ids.map((id) => ({ loc: `${S.site}/assets/img/archive/${id}.jpg`, cap: AR.photos[id].alt }));
const pageImages = { '/': AIMG(['party-room', 'partners-group', 'party-wide', 'long-table']), '/about': AIMG(['party-room', 'partners-group', 'long-table']), '/archive': AIMG(Object.keys(AR.photos)) };
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemap.map((s) => `<url><loc>${S.site}${s.path === '/' ? '/' : s.path}</loc><lastmod>${s.mod}</lastmod><priority>${s.pri}</priority>${(pageImages[s.path] || []).map((i) => `<image:image><image:loc>${i.loc}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
write('sitemap-index.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${S.site}/sitemap.xml</loc><lastmod>${TODAY}</lastmod></sitemap>\n<sitemap><loc>${S.site}/sitemap-live.xml</loc></sitemap>\n</sitemapindex>\n`);
const NOPE = ['/admin', '/api/', '/me', '/write', '/tpl', '/studio', '/ticket', '/scan', '/data/', '/tools/'];
const rule = `Allow: /\n${NOPE.map((p) => 'Disallow: ' + p).join('\n')}\n`;
const SEARCH = ['Googlebot', 'Googlebot-Image', 'Bingbot', 'Yeti', 'Daum', 'Daumoa', 'DuckDuckBot', 'Applebot'];
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User', 'CCBot'];
write('robots.txt', `${S.verify.daum ? S.verify.daum + '\n\n' : ''}# 검색 로봇\n${SEARCH.map((b) => 'User-agent: ' + b).join('\n')}\n${rule}\n# AI 검색·비서 (읽고 인용해도 됩니다)\n${AI.map((b) => 'User-agent: ' + b).join('\n')}\n${rule}\nUser-agent: *\n${rule}\nSitemap: ${S.site}/sitemap-index.xml\nSitemap: ${S.site}/sitemap.xml\nSitemap: ${S.site}/sitemap-live.xml\n`);
{
  const cd = (h) => `<![CDATA[${h.replaceAll(']]>', ']]&gt;')}]]>`;
  const gItems = C.guides.map((g) => ({ d: g.updated || g.date, p: g.date, t: g.title, u: `/guide/${g.id}`, c: g.cat, a: g.answer, h: `<p>${esc(g.answer)}</p>${g.steps ? `<ol>${g.steps.map(([n, t]) => `<li><b>${esc(n)}</b> ${esc(t)}</li>`).join('')}</ol>` : ''}${g.sections.map(([h, p, l]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>${l ? `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`).join('')}` }));
  const fItems = forms.map((f) => ({ d: MORE_DATE, p: MORE_DATE, t: f.title, u: `/forms/${f.id}`, c: '양식 자료실', a: f.answer, h: `<p>${esc(f.answer)}</p><pre>${esc(f.body)}</pre>${f.tips.map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p)}</p>`).join('')}` }));
  const items = [...fItems, ...gItems].sort((x, y) => y.d.localeCompare(x.d));
  write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>아웃테이블 — 모임·행사 운영 가이드와 양식</title><link>${S.site}/guide</link><description>모임과 행사를 이끄는 사람을 위한 운영 가이드와 양식</description><language>ko</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate><atom:link href="${S.site}/rss.xml" rel="self" type="application/rss+xml"/>\n${items.map((i) => `<item><title>${esc(i.t)}</title><link>${S.site}${i.u}</link><guid isPermaLink="true">${S.site}${i.u}</guid><pubDate>${new Date(i.p + 'T09:00:00+09:00').toUTCString()}</pubDate><category>${esc(i.c)}</category><description>${esc(i.a)}</description><content:encoded>${cd(i.h)}</content:encoded></item>`).join('\n')}\n</channel></rss>\n`);
}
write(`${S.indexNowKey}.txt`, S.indexNowKey);
write('manifest.webmanifest', JSON.stringify({ name: '아웃테이블 OUTABLE', short_name: '아웃테이블', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#1E9D97', lang: 'ko', icons: [{ src: '/assets/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/img/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
write('llms.txt', `# 아웃테이블 (OUTABLE)

> ${S.desc} 2014년 대학생 연합동아리 네트워크로 시작해 2026년 12월 모임장 커뮤니티와 학생회·동아리 행사 운영 도구로 다시 열었습니다. 가입과 커뮤니티는 무료이고, 행사 운영은 베타 기간 판매 수수료 0원입니다.

## 핵심 정보
- 이름의 뜻: OUT + TABLE(책상 밖으로 나와 같은 테이블에), OUT + ABLE(밖에서 할 수 있는 모든 것)
- 대상: 동아리 회장, 동호회 운영진, 러닝크루 크루장, 독서모임·소모임·소셜링 호스트, 모임을 찾는 사람
- 용어: 모임 하나를 "테이블", 모임을 이끄는 사람을 "테이블장"이라고 부릅니다
- 행사 운영: 학생회·동아리·연합동아리의 축제, 새터, MT, 공연, 굿즈 공동구매를 위한 티켓·굿즈 판매 페이지, 납부자 명단 전용 티켓, 입금 알림 대조, 20초마다 바뀌는 QR 입장권, 스태프 입장 확인 링크, 정산과 결산 공개, 행사 견적(숙소·버스·식음료·공간), 협찬 매칭. 구매자는 주최 측 계좌로 직접 입금합니다.
- 요금: 가입·모임 등록·커뮤니티 무료. 티켓·굿즈 판매 수수료는 베타 기간 0원이며 요금이 생기면 30일 전에 알립니다. 견적은 고른 견적에 한해 견적서에 적힌 수수료만 받습니다. 협찬 매칭은 무료입니다.
- 지원하지 않는 것: 카드 결제(준비 중), 좌석 번호 지정, 주류 판매와 주류 협찬 중개
- 기능: 모임 등록과 소개 페이지, 커뮤니티 게시판, 콜라보(함께할 모임 찾기), 점수·등급·배지·랭킹, 제휴 혜택관, 시즌 행사, 모임 도구(놀이터)
- 가입: 이메일
- 공식 주소: ${S.site}
- 문의: ${S.email}

## 주요 페이지
${out.filter((p) => !/^\/(guide|play|organize|for|forms)\//.test(p.path) && p.path !== '/all').map((p) => `- [${p.title.split(' | ')[0]}](${S.site}${p.path}): ${p.desc}`).join('\n')}

## 행사 종류별 안내
${Object.entries(E.kindPages).map(([k, p]) => `- [${EV.kinds[k][0]}](${S.site}/organize/${p.slug}): ${p.answer}`).join('\n')}

## 대상별 안내
${E.forPages.map((p) => `- [${p.h1}](${S.site}/for/${p.slug}): ${p.answer}`).join('\n')}

## 행사 운영 가이드
${C.guides.filter((g) => g.cat === '행사 운영').map((g) => `- [${g.title}](${S.site}/guide/${g.id}.md): ${g.answer}`).join('\n')}

## 모임 운영 가이드
${C.guides.filter((g) => g.cat !== '행사 운영').map((g) => `- [${g.title}](${S.site}/guide/${g.id}.md): ${g.answer}`).join('\n')}

## 양식 자료실(복사해서 쓰는 문서)
${forms.map((f) => `- [${f.name} 양식](${S.site}/forms/${f.id}.md): ${f.answer}`).join('\n')}

## 놀이터(모임 도구)
${out.filter((p) => p.path.startsWith('/play/')).map((p) => `- [${p.title.split(' | ')[0]}](${S.site}${p.path}): ${p.desc}`).join('\n')}

## 더 보기
- [전체 본문](${S.site}/llms-full.txt)
- [사이트맵](${S.site}/sitemap-index.xml)
`);
write('llms-full.txt', `# 아웃테이블 (OUTABLE) 전체 안내\n\n${S.desc}\n\n## 자주 묻는 것\n${C0.faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}\n\n## 점수 규칙\n${Object.values(RULES.actions).filter((a) => a.points).map((a) => `- ${a.label}: ${a.points}점 (하루 ${a.daily}회)`).join('\n')}\n\n## 개인 등급\n${RULES.levels.map((l) => `- Lv.${l.lv} ${l.name}: ${l.min}점부터`).join('\n')}\n\n## 테이블 등급\n${RULES.clubTiers.map((l) => `- ${l.name}: ${l.min}점부터`).join('\n')}\n\n## 함께하는 브랜드\n${brands.map((b) => `- ${b.name}(${b.kind}): ${b.line}. ${b.desc}${b.url ? ' ' + b.url : ''}`).join('\n')}\n\n## 시즌 행사\n${seasons.map((s) => `- ${s.month} ${s.name}: ${s.desc}`).join('\n')}\n\n## 모임 운영 가이드\n${C.guides.map((g) => `### ${g.title}\n${S.site}/guide/${g.id}\n\n${g.answer}\n\n${g.sections.map(([h, p]) => `**${h}** ${p}`).join('\n\n')}\n\n${g.faq.map(([q, a]) => `Q. ${q}\nA. ${a}`).join('\n')}`).join('\n\n')}\n\n## 모임 사전\n${C.words.map(([w, d]) => `- ${w}: ${d}`).join('\n')}\n\n\n## 행사 운영 자주 묻는 것\n${E.evFaq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}\n\n## 행사 종류별 안내\n${Object.entries(E.kindPages).map(([k, p]) => `### ${EV.kinds[k][0]} (${S.site}/organize/${p.slug})\n${p.answer}\n쓰는 순서: ${p.how.map(([n, t], x) => `${x + 1}) ${n} — ${t}`).join(' ')}\n${p.faq.map(([q, a]) => `Q. ${q}\nA. ${a}`).join('\n')}`).join('\n\n')}\n\n## 운영 가이드 전문\n${C.guides.map((g) => `### ${g.title} (${S.site}/guide/${g.id})\n분류: ${g.cat} · 고친 날: ${g.updated || g.date}\n요약: ${g.answer}${g.points ? '\n핵심: ' + g.points.join(' / ') : ''}${g.steps ? '\n순서: ' + g.steps.map(([n, t], x) => `${x + 1}) ${n} — ${t}`).join(' ') : ''}\n${g.sections.map(([h, p]) => `#### ${h}\n${p}`).join('\n')}\n${g.faq.map(([q, a]) => `Q. ${q}\nA. ${a}`).join('\n')}`).join('\n\n')}\n\n## 양식 자료실\n${forms.map((f) => `### ${f.name} 양식 (${S.site}/forms/${f.id})\n${f.answer}\n\n${f.body}`).join('\n\n')}\n\n## 모임 사전\n${C.words.map(([w, d]) => `- ${w}: ${d}`).join('\n')}\n`);
write('_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()

/studio
  ! Permissions-Policy
  Permissions-Policy: geolocation=(), microphone=(), camera=(self)
  X-Robots-Tag: noindex

/scan
  ! Permissions-Policy
  Permissions-Policy: geolocation=(), microphone=(), camera=(self)
  X-Robots-Tag: noindex, nofollow
  Referrer-Policy: no-referrer

/ticket
  X-Robots-Tag: noindex
  Referrer-Policy: no-referrer
  Cache-Control: no-store

/assets/*
  Cache-Control: public, max-age=604800

/assets/js/*
  Cache-Control: public, max-age=3600

/assets/css/*
  Cache-Control: public, max-age=3600

/api/*
  Cache-Control: no-store

/admin
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store

/tpl
  X-Robots-Tag: noindex

/data/*
  X-Robots-Tag: noindex

/tools/*
  X-Robots-Tag: noindex

/guide/*.md
  Content-Type: text/markdown; charset=utf-8
  Link: <${S.site}/guide/:splat>; rel="canonical"

/forms/*.md
  Content-Type: text/markdown; charset=utf-8
  Link: <${S.site}/forms/:splat>; rel="canonical"

/forms/*.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex

/rss.xml
  Content-Type: application/rss+xml; charset=utf-8

/llms.txt
  Content-Type: text/plain; charset=utf-8

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
`);
write('_redirects', `/home / 301\n/table/* /t/:splat 301\n/post/* /p/:splat 301\n/guides /guide 301\n/board /community 301\n/rank /ranking 301\n/signup /join 301\n/form /forms 301\n/templates /forms 301\n/sitemap /all 301\n`);
write(LM_FILE, JSON.stringify(LM2, null, 0).replaceAll('},', '},\n') + '\n');
write('data/og.json', JSON.stringify(ogList));
console.log(`생성 완료 — ${count}개 파일, 사이트맵 ${sitemap.length}개 주소 (${S.site})`);
