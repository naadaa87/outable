/* 행사 종류별 안내(/organize/<kind>), 대상별 안내(/for/<who>), 가이드 본문 틀 — build.mjs 에서 불러 씁니다 */

/* 가이드 본문과 구조화 데이터 */
export function guideParts(g, { S, esc, faqHtml, faqLd, all }) {
  const text = [g.answer, ...(g.points || []), ...(g.steps || []).flat(), ...g.sections.flatMap(([h, p, l]) => [h, p, ...(l || [])]), ...g.faq.flat()].join(' ');
  const mins = Math.max(2, Math.round(text.length / 500));
  const sid = (i) => 's' + (i + 1);
  const toc = g.sections.length >= 4 ? `<nav class="toc" aria-label="이 글의 차례"><b>차례</b><ol>${g.steps ? '<li><a href="#steps">순서</a></li>' : ''}${g.sections.map(([h], i) => `<li><a href="#${sid(i)}">${esc(h)}</a></li>`).join('')}${g.table ? `<li><a href="#tbl">${esc(g.table.cap)}</a></li>` : ''}<li><a href="#faq">자주 묻는 것</a></li></ol></nav>` : '';
  const html = `<div class="answer"><b>한눈에 보기</b><p>${esc(g.answer)}</p></div>
${g.points ? `<div class="points"><b>핵심만</b><ul>${g.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
${toc}
${g.steps ? `<h2 id="steps">순서</h2><ol class="steps guide-steps">${g.steps.map(([n, t]) => `<li><b>${esc(n)}</b> ${esc(t)}</li>`).join('')}</ol>` : ''}
${g.sections.map(([h, p, l], i) => `<h2 id="${sid(i)}">${esc(h)}</h2><p>${esc(p)}</p>${l ? `<ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`).join('')}
${g.table ? `<h2 id="tbl">${esc(g.table.cap)}</h2><div class="table-wrap"><table class="tbl"><thead><tr>${g.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
<h2 id="faq">자주 묻는 것</h2>${faqHtml(g.faq)}
${g.links ? `<div class="card rel"><b>바로 써 보기</b><ul class="link-list">${g.links.map(([l, h]) => `<li><a href="${h}">${esc(l)} →</a></li>`).join('')}</ul></div>` : ''}`;
  const ld = [{
    '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.desc, datePublished: g.date, dateModified: g.updated || g.date, inLanguage: 'ko',
    mainEntityOfPage: `${S.site}/guide/${g.id}`, image: S.site + `/assets/img/og/guide-${g.id}.jpg`, wordCount: text.split(/\s+/).length, timeRequired: `PT${mins}M`, articleSection: g.cat, abstract: g.answer,
    author: { '@type': 'Organization', name: '아웃테이블 운영팀', url: S.site + '/about' }, publisher: { '@id': S.site + '/#org' }, isPartOf: { '@id': S.site + '/#site' },
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.answer', '.points'] },
  }, faqLd(g.faq)];
  if (g.steps) ld.push({ '@context': 'https://schema.org', '@type': 'HowTo', name: g.title, description: g.answer, inLanguage: 'ko', step: g.steps.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t, url: `${S.site}/guide/${g.id}#steps` })) });
  return { html, ld, mins };
}

export function buildPlus({ page, S, crumb, faqHtml, faqLd, esc, C, E, EV }) {
  const G = Object.fromEntries(C.guides.map((g) => [g.id, g]));
  const guideList = (ids) => `<ul class="link-list">${ids.filter((i) => G[i]).map((i) => `<li><a href="/guide/${i}"><span class="chip">${esc(G[i].cat)}</span>${esc(G[i].title)}</a></li>`).join('')}</ul>`;
  const K = EV.kinds;

  /* ───────── 행사 종류별 ───────── */
  for (const [kind, p] of Object.entries(E.kindPages)) {
    const [kn, ke] = K[kind]; const T = EV.templates[kind];
    const cr = crumb(S, [['홈', '/'], ['행사 운영', '/organize'], [kn]]);
    const others = Object.entries(E.kindPages).filter(([k]) => k !== kind);
    const won = (n) => (n ? n.toLocaleString('ko-KR') + '원' : '무료');
    const main = `${cr.html}
<section class="page-hero kind-hero"><div class="wrap"><p class="kicker">${ke} ${esc(kn)}</p><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.desc)}</p>
  <div class="btns"><a class="btn lg" href="/studio#/new?tpl=${kind}" data-cta="kind_${kind}_start">이 틀로 행사 만들기</a><a class="btn lg line" href="/organize">행사 운영 전체 보기</a></div>
  <p class="hero-note">베타 기간 판매 수수료 0원 · 구매자는 주최 측 계좌로 바로 입금합니다</p></div></section>
<section class="sec"><div class="wrap narrow prose">
  <div class="answer"><b>한눈에 보기</b><p>${esc(p.answer)}</p></div>
  <h2>이런 일이 줄어듭니다</h2><ul class="pain-list">${p.pains.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  <h2>이렇게 씁니다</h2><ol class="steps guide-steps">${p.how.map(([n, t]) => `<li><b>${esc(n)}</b> ${esc(t)}</li>`).join('')}</ol>
  <h2>처음에 들어 있는 티켓·굿즈</h2>
  <div class="table-wrap"><table class="tbl"><thead><tr><th>구분</th><th>이름</th><th>기본 가격</th><th>조건</th></tr></thead><tbody>${T.items.map((i) => `<tr><td>${i.type === 'goods' ? '굿즈' : '티켓'}</td><td>${esc(i.name)}</td><td>${won(i.price)}</td><td>${[i.roster_only ? '명단 전용' : '', i.roster_price != null ? `명단 가격 ${won(i.roster_price)}` : '', i.options ? `옵션 ${esc(i.options)}` : '', i.stock ? `수량 ${i.stock}` : '', `1인 ${i.per_max || 1}개`].filter(Boolean).join(' · ')}</td></tr>`).join('')}</tbody></table></div>
  <p class="mute small">가격과 수량, 이름은 예시이며 만든 뒤 모두 고칠 수 있습니다.</p>
  <h2>함께 쓰는 기능</h2>
  <ul><li><b>입금 대조</b> 은행 입금 알림을 붙여 넣으면 금액과 입금자명으로 주문을 찾습니다.</li><li><b>QR 확인</b> 20초마다 바뀌는 QR을 스태프 링크로 찍습니다.</li><li><b>견적</b> 숙소, 버스, 공간, 단체복을 <a href="/quote">한 번에 요청</a>합니다.</li><li><b>협찬</b> 행사 카드를 <a href="/sponsor">협찬 보드</a>에 올립니다.</li><li><b>결산 공개</b> 지출만 적으면 결산 페이지가 만들어집니다.</li></ul>
  <h2>자주 묻는 것</h2>${faqHtml(p.faq)}
  <h2>읽어 두면 좋은 가이드</h2>${guideList(p.guides)}
  <div class="card cta-inline"><p><b>${esc(kn)}, 지금 만들어 보세요.</b><br>틀을 고르고 날짜와 계좌만 적으면 됩니다.</p><div class="btns"><a class="btn" href="/studio#/new?tpl=${kind}">행사 만들기</a><a class="btn line" href="/play/checklist">준비 체크리스트</a><button class="btn line" data-apply="consult" data-title="행사 운영 무료 상담">무료 상담</button></div></div>
  <h2>다른 행사</h2><p class="chips kind-chips">${others.map(([k, o]) => `<a class="chip" href="/organize/${o.slug}">${K[k][1]} ${esc(K[k][0])}</a>`).join('')}</p>
</div></section>`;
    page(`organize/${p.slug}.html`, { path: `/organize/${p.slug}`, page: 'kind', pri: 0.8, title: `${p.title} | 아웃테이블`, desc: p.desc, main,
      jsonld: [cr.ld, faqLd(p.faq),
        { '@context': 'https://schema.org', '@type': 'HowTo', name: p.h1, description: p.answer, inLanguage: 'ko', step: p.how.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t })) },
        { '@context': 'https://schema.org', '@type': 'Service', name: `아웃테이블 ${kn} 운영`, serviceType: `${kn} 티켓·신청·입장 확인`, provider: { '@id': S.site + '/#org' }, areaServed: 'KR', url: `${S.site}/organize/${p.slug}`, description: p.answer, offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW', description: '베타 기간 판매 수수료 0원' } }] });
  }

  /* ───────── 대상별 ───────── */
  for (const p of E.forPages) {
    const cr = crumb(S, [['홈', '/'], [p.h1]]);
    const brand = p.slug === 'brand';
    const main = `${cr.html}
<section class="page-hero kind-hero"><div class="wrap"><p class="kicker">FOR ${esc(p.name)}</p><h1>${esc(p.h1)}</h1><p class="lead">${esc(p.desc)}</p>
  <div class="btns">${brand ? '<a class="btn lg" href="/sponsor" data-cta="for_brand_board">협찬 보드 보기</a><a class="btn lg line" href="/partner">제휴 문의</a>' : `<a class="btn lg" href="/studio#/new" data-cta="for_${p.slug}_start">행사 만들기</a><a class="btn lg line" href="/register">모임 등록하기</a>`}</div></div></section>
<section class="sec"><div class="wrap">
  <div class="narrow prose"><div class="answer"><b>한눈에 보기</b><p>${esc(p.answer)}</p></div></div>
  <div class="grid3 feature">${p.blocks.map(([t, d]) => `<div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>
<section class="sec tint"><div class="wrap">
  <h2 class="sec-title">${brand ? '이런 행사와 만납니다' : '행사 종류별로 시작하기'}</h2>
  <div class="grid3">${p.kinds.map((k) => { const o = E.kindPages[k]; return `<a class="card guide-card" href="/organize/${o.slug}"><h3>${K[k][1]} ${esc(K[k][0])}</h3><p>${esc(o.h1)}</p></a>`; }).join('')}</div>
</div></section>
<section class="sec"><div class="wrap two">
  <div><h2 class="sec-title sm">자주 묻는 것</h2>${faqHtml(p.faq)}</div>
  <div><h2 class="sec-title sm">읽어 두면 좋은 가이드</h2>${guideList(p.guides)}<p><a href="/guide">가이드 전체 보기 →</a></p></div>
</div></section>
<section class="cta-band"><div class="wrap"><h2>${brand ? '함께할 행사를 찾아보세요' : '다음 행사부터 써 보세요'}</h2><p>${brand ? '제안과 수락 모두 무료입니다.' : '베타 기간 판매 수수료 0원입니다.'}</p>${brand ? '<a class="btn lg white" href="/sponsor">협찬 보드 보기</a>' : '<button class="btn lg white" data-apply="consult" data-title="행사 운영 무료 상담">무료로 상담받기</button>'}</div></section>`;
    page(`for/${p.slug}.html`, { path: `/for/${p.slug}`, page: 'for', pri: 0.8, title: `${p.title} | 아웃테이블`, desc: p.desc, main,
      jsonld: [cr.ld, faqLd(p.faq), { '@context': 'https://schema.org', '@type': 'WebPage', name: p.h1, url: `${S.site}/for/${p.slug}`, description: p.answer, audience: { '@type': 'Audience', audienceType: p.name }, isPartOf: { '@id': S.site + '/#site' }, about: { '@id': S.site + '/#org' } }] });
  }
}

/* 놀이터에 더하는 행사 도구 세 가지 */
export function plusTools({ esc, E, EV }) {
  const tools = [
    ['budget', '🧮', '행사 예산·참가비 계산기', 'MT, 새터, 공연의 비용을 넣으면 1인 참가비와 인원이 줄었을 때 모자라는 돈을 계산합니다.', '행사 예산·참가비 계산기 — MT·새터·OT 1인 참가비 계산'],
    ['checklist', '✅', '행사 준비 체크리스트', '새터, 축제, MT, 공연, 공동구매, 파티를 시기별로 무엇을 해야 하는지 체크하며 준비합니다.', '행사 준비 체크리스트 — 새터·축제·MT·공연·과잠 공동구매 준비 순서'],
    ['sponsor-mail', '✉️', '협찬 제안 메일 만들기', '행사 정보와 브랜드에 줄 수 있는 것을 넣으면 협찬 제안 메일 초안을 만들어 드립니다.', '협찬 제안 메일 만들기 — 대학 축제·동아리 행사 협찬 제안서 초안'],
  ];
  const body = {
    budget: `<div class="card tool"><form id="budget-form" class="form">
<div class="row2"><label>예상 인원<input name="people" type="number" min="1" value="40" required></label><label>지원금·협찬금(원) <span class="hint">학생회비, 학교 지원 등</span><input name="support" inputmode="numeric" placeholder="예: 300000"></label></div>
<fieldset><legend>인원과 상관없이 드는 돈(고정비)</legend><div class="row2"><label>숙소·대관<input name="f_place" inputmode="numeric" placeholder="예: 900000"></label><label>버스·교통<input name="f_bus" inputmode="numeric" placeholder="예: 700000"></label></div><div class="row2"><label>장비·물품·인쇄<input name="f_etc" inputmode="numeric" placeholder="예: 150000"></label><label>그 밖의 고정비<input name="f_more" inputmode="numeric"></label></div></fieldset>
<fieldset><legend>한 사람마다 드는 돈</legend><div class="row2"><label>식비·간식(1인)<input name="p_food" inputmode="numeric" placeholder="예: 18000"></label><label>보험·기념품 등(1인)<input name="p_etc" inputmode="numeric" placeholder="예: 3000"></label></div></fieldset>
<div class="row2"><label>예비비<select name="reserve"><option value="0">두지 않음</option><option value="5">5%</option><option value="10" selected>10%</option><option value="15">15%</option></select></label><label>올림 단위<select name="unit"><option value="100">100원</option><option value="1000" selected>1,000원</option><option value="5000">5,000원</option></select></label></div>
<button class="btn lg">계산하기</button></form><div id="budget-out" class="result" hidden></div></div>
<div class="prose"><h2>이렇게 계산합니다</h2><p>고정비와 1인당 비용에 인원을 곱한 값을 더하고, 예비비를 얹은 뒤 지원금을 뺀 금액을 인원으로 나눕니다. 숙소와 버스처럼 인원이 줄어도 그대로 나가는 돈이 있어서, 실제 인원이 예상보다 적으면 그만큼 돈이 모자랍니다. 계산 결과에서 인원이 10%, 20% 줄었을 때의 부족분을 함께 보여 드립니다.</p>
<h2>참가비를 정할 때</h2><ul><li>예상 인원은 지난 행사 실제 참석 인원을 기준으로 조금 적게 잡습니다.</li><li>남은 돈을 돌려줄지 다음 행사로 넘길지 미리 알립니다.</li><li>학생회비 납부자 할인을 둔다면 그 차액도 지원금에서 나간다고 보고 계산합니다.</li></ul>
<p>자세한 방법은 <a href="/guide/event-budget">행사 예산 짜고 참가비 정하는 법</a>, 숙소와 버스는 <a href="/guide/quote-compare">견적 비교하는 법</a>을 읽어 보세요. 입력한 숫자는 저장되지 않습니다.</p></div>`,
    checklist: `<div class="card tool"><div class="seg sm" id="ck-kind">${Object.entries(E.checklists).map(([k, v], i) => `<button data-v="${k}"${i ? '' : ' class="on"'}>${EV.kinds[k][1]} ${esc(v.name)}</button>`).join('')}</div><p class="mute small" id="ck-prog"></p><div class="btns"><button class="btn sm line" id="ck-print">인쇄</button><button class="btn sm line" id="ck-reset">체크 지우기</button></div></div>
${Object.entries(E.checklists).map(([k, v]) => `<section class="ck" data-ck="${k}"><h2>${EV.kinds[k][1]} ${esc(v.name)} 준비 체크리스트</h2>${v.groups.map(([when, items], gi) => `<h3>${esc(when)}</h3><ul class="ck-list">${items.map((t, ii) => `<li><label><input type="checkbox" data-id="${k}-${gi}-${ii}"> <span>${esc(t)}</span></label></li>`).join('')}</ul>`).join('')}<p><a class="btn sm" href="/studio#/new?tpl=${k}">${esc(v.name)} 페이지 만들기</a> <a class="btn sm line" href="/organize/${k}">${esc(v.name)} 안내</a></p></section>`).join('')}
<div class="prose"><h2>쓰는 법</h2><p>행사 종류를 고르고, 끝낸 일에 표시하세요. 표시는 지금 쓰는 기기에만 저장되고 서버로 보내지 않습니다. 인쇄해서 운영진 회의에 가져가도 좋습니다. 시기는 일반적인 기준이며, 규모가 큰 행사는 더 일찍 시작하세요.</p></div>`,
    'sponsor-mail': `<div class="card tool"><form id="sm-form" class="form">
<div class="row2"><label>단체 이름<input name="org" maxlength="40" required placeholder="예: OO대 경영대학 학생회"></label><label>행사 이름<input name="event" maxlength="60" required placeholder="예: 새내기 새로배움터"></label></div>
<div class="row2"><label>행사 시기·장소<input name="when" maxlength="60" placeholder="예: 2월 넷째 주, 가평"></label><label>예상 인원<input name="people" inputmode="numeric" required placeholder="예: 250"></label></div>
<label>참가자는 어떤 사람들인가요<input name="audience" maxlength="120" placeholder="예: 경영대 새내기와 재학생, 20~23세"></label>
<label>지난 행사 실적 <span class="hint">있다면</span><input name="record" maxlength="120" placeholder="예: 지난해 220명 참가"></label>
<div class="row2"><label>받는 브랜드<input name="brand" maxlength="40" placeholder="예: OO음료"></label><label>받고 싶은 것<input name="want" maxlength="120" placeholder="예: 음료 300캔"></label></div>
<fieldset><legend>브랜드에 드릴 수 있는 것</legend><div class="need-grid">${Object.entries(EV.slots).map(([k, n]) => `<label class="need"><input type="checkbox" name="slots" value="${esc(n)}"><span>${esc(n)}</span></label>`).join('')}</div></fieldset>
<div class="row2"><label>담당자 이름·직책<input name="name" maxlength="40" placeholder="예: 대외협력국장 김민지"></label><label>연락처<input name="contact" maxlength="80" placeholder="메일 또는 전화"></label></div>
<button class="btn lg">메일 초안 만들기</button></form>
<div id="sm-out" hidden><label class="sm-label">제목<input id="sm-subject" readonly></label><textarea id="sm-body" rows="18" readonly></textarea><div class="btns"><button class="btn" id="sm-copy">본문 복사</button><button class="btn line" id="sm-copy-s">제목 복사</button></div></div></div>
<div class="prose"><h2>보내기 전에</h2><ul><li>숫자는 실제 기록에 맞게 고치세요. 부풀린 숫자는 한 번만 통합니다.</li><li>브랜드가 얻는 장면을 한 문장 더 구체적으로 적어 보세요.</li><li>현금 협찬은 증빙 방법을 학교에 먼저 확인하세요.</li><li>협찬을 받고 올리는 게시물에는 협찬 사실을 표시합니다.</li></ul>
<p>제안하는 순서는 <a href="/guide/event-sponsorship">대학 축제·행사 협찬 받는 법</a>에, 표시 방법은 <a href="/guide/sponsorship-disclosure">협찬 받았을 때 표시하는 법</a>에 있습니다. 행사 카드를 <a href="/sponsor">협찬 보드</a>에 올리면 브랜드가 먼저 제안할 수도 있습니다. 입력한 내용은 저장되지 않습니다.</p></div>`,
  };
  return { tools, body };
}
