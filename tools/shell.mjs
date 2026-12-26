/* 공통 <head>·헤더·푸터 */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NAV = [['/organize', '행사 운영'], ['/tables', '모임 찾기'], ['/community', '커뮤니티'], ['/collab', '콜라보'], ['/ranking', '랭킹'], ['/benefits', '혜택'], ['/season', '시즌'], ['/play', '놀이터'], ['/guide', '가이드']];

export function shell(S, { title, desc, path, page, main, jsonld = [], robots, ogType = 'website', V, tpl = false, image, mod, published, md }) {
  const url = tpl ? '{{URL}}' : S.site + path;
  const t = tpl ? '{{TITLE}}' : esc(title);
  const d = tpl ? '{{DESC}}' : esc(desc);
  const ld = tpl ? '{{JSONLD}}' : jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  const img = image || '/assets/img/og.png';
  const abouts = tpl || robots ? '' : `<script type="application/ld+json">${JSON.stringify(siteGraph(S, { title, desc, url, img, mod, published, page, has: jsonld })).replace(/</g, '\\u003c')}</script>`;
  const verify = [S.verify.google && `<meta name="google-site-verification" content="${esc(S.verify.google)}">`, S.verify.naver && `<meta name="naver-site-verification" content="${esc(S.verify.naver)}">`, S.verify.bing && `<meta name="msvalidate.01" content="${esc(S.verify.bing)}">`].filter(Boolean).join('\n');
  return `<!doctype html>
<html lang="ko" data-site="${S.site}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t}</title>
<meta name="description" content="${d}">
<meta name="robots" content="${tpl ? '{{ROBOTS}}' : robots || 'index,follow,max-image-preview:large,max-snippet:-1'}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="아웃테이블 OUTABLE">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${S.site}${img}">
${/\/og[./]/.test(img) ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' : ''}<meta property="og:image:alt" content="${t}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${S.site}${img}">${published ? `\n<meta property="article:published_time" content="${published}">\n<meta property="article:modified_time" content="${mod}">` : ''}
<meta name="theme-color" content="#1E9D97">
${verify}
<link rel="icon" href="/assets/img/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="application/rss+xml" title="아웃테이블 모임 운영 가이드" href="/rss.xml">
${md ? `<link rel="alternate" type="text/markdown" href="${md}">\n` : ''}<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/app.css?v=${V}">
${abouts}
${ld}
</head>
<body data-page="${tpl ? '{{PAGE}}' : page}">
<!--email_off-->
<a class="skip" href="#main">본문으로 건너뛰기</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="/" aria-label="아웃테이블 홈"><img src="/assets/img/emblem.png" width="40" height="40" alt=""><span class="wordmark">OUTABLE</span></a>
    <nav class="gnb" aria-label="주 메뉴">${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}</nav>
    <div class="top-right">
      <a class="icon-btn" href="/search" aria-label="검색">🔍</a>
      <span id="auth-slot"><a class="btn sm" href="/login">로그인</a></span>
      <button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false">☰</button>
    </div>
  </div>
  <nav class="drawer" aria-label="모바일 메뉴">${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="/about">아웃테이블 이야기</a><a href="/forms">양식 자료실</a><a href="/archive">사진첩</a><a href="/levels">등급·점수</a><a href="/partner">제휴·협업</a></nav>
</header>
<main id="main">
${tpl ? '{{MAIN}}' : main}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <p class="wordmark">OUTABLE</p>
      <p><b>OUT + TABLE</b> 책상 밖, 같은 테이블로<br><b>OUT + ABLE</b> 밖에서 할 수 있는 모든 것</p>
      <p class="mute">2014년 대학생 연합동아리 네트워크로 시작했습니다.</p>
    </div>
    <nav aria-label="바닥 메뉴">
      <div><h3>아웃테이블</h3><a href="/about">이야기</a><a href="/archive">사진첩</a><a href="/levels">등급·점수·배지</a><a href="/season">시즌 행사</a><a href="/faq">자주 묻는 것</a></div>
      <div><h3>모임</h3><a href="/tables">모임 찾기</a><a href="/register">모임 등록</a><a href="/collab">콜라보</a><a href="/ranking">랭킹</a></div>
      <div><h3>읽을거리</h3><a href="/guide">모임 운영 가이드</a><a href="/forms">양식 자료실</a><a href="/words">모임 사전</a><a href="/play">놀이터</a><a href="/community">커뮤니티</a></div>
      <div><h3>행사 운영</h3><a href="/organize">행사 운영 안내</a><a href="/events">행사 찾기</a><a href="/studio">행사 스튜디오</a><a href="/quote">견적 요청</a><a href="/sponsor">협찬 매칭</a><a href="/ticket">내 티켓</a></div>
      <div><h3>함께하기</h3><a href="/for/student-council">학생회용 안내</a><a href="/for/club">동아리용 안내</a><a href="/for/brand">브랜드용 안내</a><a href="/benefits">혜택관</a><a href="/partner">제휴·협업 신청</a><a href="mailto:${S.email}">${S.email}</a></div>
    </nav>
  </div>
  <div class="wrap foot-low"><span>© 2014–2026 OUTABLE</span><span><a href="/terms">이용약관</a> · <a href="/privacy"><b>개인정보처리방침</b></a> · <a href="/editorial">콘텐츠 원칙</a> · <a href="/all">전체 페이지</a> · <a href="/rss.xml">RSS</a></span></div>
</footer>
<!--/email_off-->
<div id="toast" role="status" aria-live="polite"></div>
<div id="modal" class="modal" hidden><div class="modal-box" role="dialog" aria-modal="true"><button class="modal-x" aria-label="닫기">×</button><div id="modal-body"></div></div></div>
<script src="/assets/js/config.js?v=${V}"></script>
<script src="/assets/js/app.js?v=${V}" defer></script>
<script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body>
</html>
`;
}

export const crumb = (S, items) => ({
  html: `<nav class="crumb wrap" aria-label="현재 위치">${items.map(([n, h], i) => (h && i < items.length - 1 ? `<a href="${h}">${esc(n)}</a>` : `<span>${esc(n)}</span>`)).join(' › ')}</nav>`,
  ld: { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, ...(h ? { item: S.site + h } : {}) })) },
});
export const faqLd = (pairs) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pairs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
export const faqHtml = (pairs) => `<div class="faq">${pairs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
export const hero = (kicker, h1, lead, extra = '') => `<section class="page-hero"><div class="wrap"><p class="kicker">${kicker}</p><h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div></section>`;

/* 모든 공개 페이지에 붙는 기본 구조화 데이터: 이 페이지 → 사이트 → 운영 주체 */
function siteGraph(S, { title, desc, url, img, mod, published, page, has }) {
  const org = S.site + '/#org', site = S.site + '/#site';
  const ids = has.map((j) => j['@id']);
  const g = [{ '@type': 'WebPage', '@id': url + '#webpage', url, name: title.split(' | ')[0], description: desc, inLanguage: 'ko', isPartOf: { '@id': site }, publisher: { '@id': org }, primaryImageOfPage: { '@type': 'ImageObject', url: S.site + img }, ...(published ? { datePublished: published } : {}), ...(mod ? { dateModified: mod } : {}), ...(page === 'home' ? { about: { '@id': org } } : {}) }];
  if (!ids.includes(site)) g.push({ '@type': 'WebSite', '@id': site, url: S.site + '/', name: S.name, alternateName: S.nameEn, inLanguage: 'ko', publisher: { '@id': org } });
  if (!ids.includes(org)) g.push({ '@type': 'Organization', '@id': org, name: S.name, alternateName: S.nameEn, url: S.site + '/', logo: S.site + '/assets/img/icon-512.png', email: S.email, foundingDate: S.since });
  return { '@context': 'https://schema.org', '@graph': g };
}
