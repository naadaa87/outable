/* 행사 운영 페이지 — build.mjs 에서 불러 씁니다 */
export function buildEv({ page, S, crumb, hero, faqHtml, faqLd, esc, EV, E }) {
  const K = EV.kinds;
  const kindChips = (base) => Object.entries(K).map(([k, [n, e]]) => `<a class="cat-chip" href="${base}?kind=${k}" data-kind="${k}"><span>${e}</span>${n}</a>`).join('');

  /* ───────── 행사 운영 소개 (/organize) ───────── */
  {
    const cr = crumb(S, [['홈', '/'], ['행사 운영']]);
    const faq = [
      ['어떤 단체가 쓸 수 있나요?', '총학생회, 단과대·학과 학생회, 총동아리연합회, 교내 동아리, 대학생 연합동아리, 직장인 동호회와 크루까지 행사를 여는 단체라면 누구나 쓸 수 있습니다. 사업자등록이 없어도 됩니다.'],
      ['수수료는 얼마인가요?', '베타 기간에는 티켓·굿즈 판매 수수료를 받지 않습니다. 정식 요금을 정하게 되면 적어도 한 달 전에 공지하고, 이미 열어 둔 행사에는 소급하지 않습니다. 견적·단체구매는 견적서마다 공급가와 아웃테이블 수수료를 나눠 적어 드립니다.'],
      ['돈은 어디로 들어오나요?', '구매자는 주최 측이 정한 계좌로 바로 입금합니다. 아웃테이블은 돈을 거쳐 보내지 않습니다. 입금 알림을 붙여 넣으면 누가 입금했는지 자동으로 찾아 표시합니다.'],
      ['학생회비 낸 학생만 먼저 받게 할 수 있나요?', '네. 납부자 명단(학번과 이름)을 붙여 넣고, 티켓을 "명단 전용"으로 만들거나 명단 할인가를 정하면 됩니다. 구매자가 적은 학번·이름이 명단과 같을 때만 그 조건이 적용됩니다.'],
      ['티켓을 캡처해서 넘기면 어떻게 되나요?', '티켓의 QR은 20초마다 바뀝니다. 캡처한 화면은 1분 남짓 지나면 입장 확인에서 "캡처한 화면"으로 걸러집니다. 휴대폰을 못 여는 사람은 주문 코드로 확인할 수 있습니다.'],
      ['입장 확인은 누가 하나요?', '운영진은 스튜디오에서, 그날만 돕는 스태프는 로그인 없이 "스태프 링크"로 휴대폰 카메라를 켜고 확인합니다. 링크는 언제든 새로 바꿔 이전 링크를 막을 수 있습니다.'],
      ['결산은 어떻게 공개하나요?', '판매와 입장 숫자는 시스템이 자동으로 모으고, 그 밖의 수입·지출만 직접 적으면 결산표가 만들어집니다. "결산 공개"를 켜면 학생들에게 링크 하나로 보여 줄 수 있습니다.'],
      ['다음 집행부에 어떻게 넘기나요?', '행사를 통째로 복사해 날짜와 가격만 고치면 됩니다. 새 집행부를 공동 운영자로 넣어 두면 같은 화면을 함께 봅니다.'],
    ];
    const pains = [
      ['🧾', '견적이 흩어져 있어요', '숙소, 버스, 식음료, 굿즈를 업체마다 따로 묻고 따로 송금합니다.'],
      ['🔍', '입금 대조에 밤을 새요', '구글폼 응답과 통장 입금 내역을 한 줄씩 맞춰 봅니다.'],
      ['📮', '협찬은 메일 수백 통', '어느 학생회는 협찬 열다섯 곳을 얻으려고 메일을 400~500통 보냈다고 합니다.'],
      ['🎟️', '학생증 빌려 주고 캡처 돌리고', '재학생 확인을 피해 가는 방법이 매년 새로 나옵니다.'],
      ['📊', '결산을 보여 달래요', '학생회비가 어디에 쓰였는지 묻는 목소리가 커졌습니다.'],
      ['🔁', '내년엔 처음부터 다시', '집행부가 바뀌면 업체 연락처도, 정산 방식도 같이 사라집니다.'],
    ];
    const feats = [
      ['🎫', '티켓 · 입장', '무료·유료 티켓, 명단 전용·명단 할인, 1인 수량 제한, 20초마다 바뀌는 QR, 스태프 링크로 입장 확인'],
      ['👕', '굿즈 · 공동구매', '사이즈·색상 옵션, 수량 한정, 미리 주문, 사이즈별 발주표 내려받기, 현장 수령 교환권'],
      ['🧾', '행사 견적 · 단체구매', 'MT·새터·파티에 필요한 숙소·버스·식음료·공간을 한 번에 요청하고 비교 견적을 받습니다'],
      ['🤝', '협찬 매칭', '우리 행사의 협찬 자산 카드를 올리면 브랜드가 먼저 제안합니다. 지난 행사의 실제 입장 숫자가 함께 붙습니다'],
      ['📊', '정산 · 결산 공개', '판매·입장 자동 집계, 수입·지출 장부, 공동 주최 단체별 나눔, 학생에게 보여 줄 결산 페이지'],
      ['🔁', '인수인계 · 공동 운영', '작년 행사 그대로 복사, 공동 운영자 초대, 주문·발주 기록 내려받기'],
    ];
    const compare = [
      ['판매 페이지', '구글폼 + 공지글', '행사 페이지 하나에 티켓·굿즈·안내를 모읍니다'],
      ['입금 확인', '통장 내역과 한 줄씩 대조', '입금 알림을 붙여 넣으면 금액·이름으로 자동 대조'],
      ['재학생·납부자 확인', '학생증 사진 받기', '명단과 학번·이름이 같을 때만 전용 티켓·할인가'],
      ['캡처 티켓', '막기 어려움', 'QR이 20초마다 바뀌고, 지난 화면은 입장 때 걸러짐'],
      ['굿즈 사이즈 집계', '엑셀로 직접 세기', '사이즈별 수량을 발주표로 바로 내려받기'],
      ['견적', '업체마다 따로', '한 번 요청해 비교 견적. 공급가와 수수료를 나눠 표기'],
      ['협찬', '메일 수백 통', '협찬 자산 카드 + 실제 입장 숫자로 제안 받기'],
      ['결산', '엑셀 캡처해서 공지', '결산 공개 링크 하나'],
      ['내년 준비', '처음부터 다시', '행사 복사 + 공동 운영자'],
    ];
    const uses = [
      ['festival', '대학 축제', '재학생 입장권은 납부자 명단 전용 무료, 외부인은 유료로. 공식 굿즈는 티켓 옆에서 함께 팝니다.'],
      ['ot', '새터 · OT', '참가비를 받고, 납부자는 할인가로. 숙소·버스·보험은 견적 요청 한 번으로 비교합니다.'],
      ['mt', 'MT · 수련회', '정원을 정해 참가비를 받고, 장보기·숙소는 견적으로. 끝나면 남은 돈까지 결산합니다.'],
      ['goods', '과잠 · 굿즈 공동구매', '사이즈를 고르게 하고 마감 뒤 사이즈별 발주표를 내려받습니다. 수령 날엔 교환권 QR로 확인.'],
      ['show', '동아리 공연', '좌석 수만큼만 팔고, 공연 날 스태프 링크로 입장 확인. 굿즈도 같이.'],
      ['party', '연합동아리 파티 · 정기모임', '학교 밖 모임도 똑같이 씁니다. 장소가 필요하면 파티룸 견적까지 한 번에.'],
    ];
    const main = `${cr.html}
<section class="hero ev-hero">
  <div class="wrap hero-in">
    <div class="hero-text">
      <p class="kicker">학생회 · 동아리 · 연합동아리 행사 운영</p>
      <h1>티켓부터 굿즈, 견적, 협찬, 결산까지<br><em>행사 하나를 한 테이블에서</em></h1>
      <p class="lead">축제·새터·MT·공연을 준비하는 단체가 쓰는 행사 운영 도구입니다. 판매 페이지는 3분이면 만들고, 입금 확인과 입장 확인, 정산은 아웃테이블이 같이 합니다.</p>
      <div class="btns"><a class="btn lg" href="/studio#/new" data-cta="org_hero_start">행사 만들기 · 무료</a><button class="btn lg line" data-apply="consult" data-title="행사 운영 무료 상담" data-cta="org_hero_consult">무료로 상담받기</button></div>
      <p class="hero-note">베타 기간 판매 수수료 0원 · 견적은 공급가와 수수료를 나눠 적습니다 · 사업자 없는 단체도 됩니다</p>
    </div>
    <div class="hero-art ev-phone" aria-hidden="true"><div class="ev-mock"><p class="mute small">2027 새내기 새로배움터</p><b>새내기 참가비</b><p class="ev-mock-price">60,000원 <s>45,000원 납부자</s></p><div class="ev-mock-qr"></div><p class="small">QR은 20초마다 바뀝니다</p></div></div>
  </div>
  <div class="wrap"><ul class="counters ev-counters"><li><b>3분</b><span>판매 페이지 만들기</span></li><li><b>20초</b><span>QR이 바뀌는 간격</span></li><li><b>0원</b><span>베타 기간 판매 수수료</span></li><li><b>1장</b><span>공개용 결산표</span></li></ul></div>
</section>

<section class="sec"><div class="wrap">
  <h2 class="sec-title">총무가 매년 겪는 일</h2>
  <div class="grid3">${pains.map(([e, t, d]) => `<div class="card pain"><span class="f-ico">${e}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="sec tint"><div class="wrap">
  <h2 class="sec-title">아웃테이블에서 하는 일</h2>
  <div class="grid3 feature">${feats.map(([e, t, d]) => `<div class="card"><span class="f-ico">${e}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
</div></section>

<section class="sec"><div class="wrap narrow">
  <h2 class="sec-title">지금 방식과 비교하면</h2>
  <div class="table-wrap"><table class="tbl compare"><thead><tr><th></th><th>구글폼 + 계좌이체</th><th>아웃테이블</th></tr></thead><tbody>${compare.map(([a, b, c]) => `<tr><th>${a}</th><td>${b}</td><td><b>${c}</b></td></tr>`).join('')}</tbody></table></div>
</div></section>

<section class="sec tint"><div class="wrap">
  <h2 class="sec-title">이런 행사에 씁니다</h2>
  <div class="grid3">${uses.map(([k, t, d]) => `<div class="card use"><span class="f-ico">${K[k][1]}</span><h3>${t}</h3><p>${d}</p><div class="btns"><a class="btn sm line" href="/studio#/new?tpl=${k}" data-cta="org_tpl_${k}">이 틀로 시작하기</a><a class="btn sm line" href="/organize/${k}">자세히 보기</a></div></div>`).join('')}</div>
  <p class="chips kind-chips center-chips">${Object.entries(E.kindPages).map(([k, o]) => `<a class="chip" href="/organize/${o.slug}">${K[k][1]} ${K[k][0]}</a>`).join('')}</p>
  <p class="center">${E.forPages.map((o) => `<a class="btn sm line" href="/for/${o.slug}">${o.name}용 안내</a>`).join(' ')}</p>
</div></section>

<section class="sec"><div class="wrap">
  <h2 class="sec-title">학생회의 1년, 아웃테이블의 1년</h2>
  <ol class="ev-cal">${EV.calendar.map(([m, t, d]) => `<li><time>${m}</time><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
</div></section>

<section class="sec tint"><div class="wrap two">
  <div class="prose">
    <h2>요금은 숨기지 않습니다</h2>
    <div class="table-wrap"><table class="tbl"><tbody>
      <tr><th>티켓·굿즈 판매</th><td>베타 기간 수수료 0원. 바뀌면 한 달 전 공지, 이미 연 행사에는 적용하지 않음</td></tr>
      <tr><th>무료 행사</th><td>0원</td></tr>
      <tr><th>견적·단체구매</th><td>요청과 비교는 무료. 고른 견적에 한해 견적서에 적힌 수수료만 받습니다</td></tr>
      <tr><th>협찬 매칭</th><td>등록·제안·수락 모두 무료</td></tr>
      <tr><th>입금</th><td>구매자가 주최 측 계좌로 바로 보냅니다. 카드 결제는 준비 중</td></tr>
    </tbody></table></div>
  </div>
  <div class="prose">
    <h2>시작하는 순서</h2>
    <ol class="steps"><li><b>행사 만들기</b> 틀을 고르고 날짜·장소·계좌를 적습니다.</li><li><b>티켓·굿즈 정하기</b> 가격, 수량, 명단 전용, 옵션을 정합니다.</li><li><b>링크 올리기</b> 단톡방·인스타·에브리타임에 행사 링크를 붙입니다.</li><li><b>입금·입장 확인</b> 입금 알림 붙여넣기로 대조하고, 당일엔 스태프 링크로 확인합니다.</li><li><b>결산 공개</b> 지출만 적으면 결산표가 나옵니다.</li></ol>
    <div class="btns"><a class="btn" href="/studio#/new">행사 만들기</a><a class="btn line" href="/quote">견적 먼저 받아 보기</a></div>
  </div>
</div></section>

<section class="sec"><div class="wrap narrow"><h2 class="sec-title">자주 묻는 것</h2>${faqHtml(faq)}</div></section>
<section class="cta-band"><div class="wrap"><h2>다음 학기 행사, 지금 같이 짜요</h2><p>학교와 행사 종류만 남기면 운영안을 보내 드립니다.</p><button class="btn lg white" data-apply="consult" data-title="행사 운영 무료 상담" data-cta="org_bottom_consult">무료로 상담받기</button></div></section>`;
    page('organize.html', { path: '/organize', page: 'organize', pri: 0.9, title: '행사 운영 — 학생회·동아리 축제·새터·MT 티켓, 굿즈, 견적, 협찬, 결산 | 아웃테이블',
      desc: '학생회·동아리·연합동아리가 축제, 새터, MT, 공연을 여는 행사 운영 도구. 명단 전용 티켓, 20초마다 바뀌는 QR, 굿즈 공동구매, 비교 견적, 협찬 매칭, 결산 공개까지. 베타 기간 판매 수수료 0원.',
      main, jsonld: [cr.ld, faqLd(faq), { '@context': 'https://schema.org', '@type': 'WebApplication', name: '아웃테이블 행사 운영', url: S.site + '/organize', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW', description: '베타 기간 판매 수수료 0원' } }] });
  }

  /* ───────── 행사 찾기 (/events) ───────── */
  {
    const cr = crumb(S, [['홈', '/'], ['행사']]);
    const main = `${cr.html}
${hero('EVENTS', '행사', '지금 신청을 받는 축제, 공연, MT, 파티, 굿즈 공동구매.', '<a class="btn" href="/studio#/new">우리 행사 열기</a> <a class="btn line" href="/organize">행사 운영 안내</a>')}
<section class="sec"><div class="wrap">
  <form class="filters slim" id="ev-filter"><input type="search" name="q" placeholder="행사 이름, 단체, 장소" aria-label="행사 검색"><input type="hidden" name="kind"></form>
  <div class="cat-row sm" id="ev-kinds">${kindChips('/events')}</div>
  <div class="grid3" id="ev-list"><p class="mute">불러오는 중…</p></div>
</div></section>`;
    page('events.html', { path: '/events', page: 'events', pri: 0.8, title: '행사 — 대학 축제·동아리 공연·MT·굿즈 공동구매 신청 | 아웃테이블', desc: '학생회와 동아리, 연합동아리가 여는 축제, 공연, MT, 파티, 굿즈 공동구매를 한곳에서 찾고 신청하세요.', main, jsonld: [cr.ld] });
  }

  /* ───────── 견적 요청 (/quote) ───────── */
  {
    const cr = crumb(S, [['홈', '/'], ['행사 운영', '/organize'], ['견적 요청']]);
    const faq = [
      ['견적은 누가 보내나요?', '아웃테이블과 제휴한 업체에서 받은 견적을 아웃테이블 운영팀이 정리해 보냅니다. 업체를 직접 알아보고 싶으면 견적서에 적힌 업체 이름으로 확인할 수 있습니다.'],
      ['수수료는 어디에 적혀 있나요?', '견적마다 공급가(업체가 받는 돈)와 아웃테이블 수수료를 따로 적습니다. 견적을 받고 고르지 않으면 비용은 없습니다.'],
      ['얼마나 걸리나요?', '보통 영업일 2~3일 안에 견적을 정리해 이 화면과 연락처로 알려 드립니다. 날짜가 급하면 요청 내용에 적어 주세요.'],
    ];
    const main = `${cr.html}
${hero('QUOTE', '행사 견적 요청', 'MT, 새터, 파티, 축제에 필요한 숙소·버스·식음료·공간을 한 번에 요청하세요. 비교 견적을 한 화면에 모아 드립니다.')}
<section class="sec"><div class="wrap two">
  <div>
    <div id="quote-view" hidden></div>
    <form class="form card" id="quote-form">
      <h2>무엇이 필요한가요?</h2>
      <div class="need-grid">${Object.entries(EV.needs).map(([k, n]) => `<label class="need"><input type="checkbox" name="needs" value="${k}"><span>${n}</span></label>`).join('')}</div>
      <div class="row2"><label>행사 종류<select name="kind">${Object.entries(K).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label>예상 인원<input name="people" inputmode="numeric" required placeholder="예: 45"></label></div>
      <div class="row2"><label>시작일<input type="date" name="date_from"></label><label>종료일<input type="date" name="date_to"></label></div>
      <div class="row2"><label>지역 <span class="hint">출발지나 행사 장소</span><input name="region" maxlength="40" placeholder="예: 신촌 출발, 가평"></label><label>예산 <span class="hint">선택</span><input name="budget" maxlength="60" placeholder="예: 1인 6만 원 안쪽"></label></div>
      <label>자세한 내용<textarea name="body" rows="5" maxlength="2000" placeholder="예: 1박 2일, 45인승 버스 왕복, 바비큐 가능한 숙소, 둘째 날 점심까지"></textarea></label>
      <div class="row2"><label>단체 이름<input name="org" maxlength="60" required placeholder="예: OO대 경영학과 학생회"></label><label>담당자 이름<input name="name" maxlength="30" required></label></div>
      <label>연락처 <span class="hint">이메일 또는 전화</span><input name="contact" maxlength="80" required></label>
      <label class="check"><input type="checkbox" name="agree" required> <span>견적 안내를 위한 개인정보 수집·이용에 동의합니다. 처리 뒤 1년 동안 보관합니다. <a href="/privacy" target="_blank">내용 보기</a></span></label>
      <button class="btn lg">견적 요청하기</button>
    </form>
  </div>
  <aside class="prose">
    <div class="card"><h2>이렇게 진행됩니다</h2><ol class="steps"><li><b>요청</b> 필요한 것과 인원, 날짜를 적습니다.</li><li><b>비교 견적</b> 업체 두세 곳의 견적을 한 화면에 모아 드립니다.</li><li><b>고르기</b> 마음에 드는 견적을 고르면 예약과 결제를 같이 챙깁니다.</li></ol></div>
    <div class="card"><h2>모임 공간이 필요하다면</h2><p>뒤풀이, 종강 파티, 신입 OT 장소는 전국 무인 파티룸 쏘플파티룸과 게임파티룸 플레이션도 함께 알아봐 드립니다.</p></div>
    <h2>자주 묻는 것</h2>${faqHtml(faq)}
  </aside>
</div></section>`;
    page('quote.html', { path: '/quote', page: 'quote', pri: 0.7, title: '행사 견적 요청 — MT·새터·파티 숙소·버스·식음료 비교 견적 | 아웃테이블', desc: 'MT, 새터, 종강 파티, 축제에 필요한 숙소, 버스, 식음료, 모임 공간, 단체복을 한 번에 요청하고 비교 견적을 받으세요. 공급가와 수수료를 나눠 적습니다.', main, jsonld: [cr.ld, faqLd(faq)] });
  }

  /* ───────── 협찬 보드 (/sponsor) ───────── */
  {
    const cr = crumb(S, [['홈', '/'], ['행사 운영', '/organize'], ['협찬 매칭']]);
    const faq = [
      ['협찬 자산 카드가 뭔가요?', '우리 행사가 브랜드에 줄 수 있는 것(예상 인원, 참가자 특징, 부스·SNS·굿즈 로고 같은 노출 자리)과 받고 싶은 것(현물, 할인, 장소 등)을 한 장으로 정리한 것입니다. 스튜디오의 협찬 탭에서 켜면 이 보드에 올라갑니다.'],
      ['"아웃테이블 집계"는 무슨 숫자인가요?', '같은 단체가 아웃테이블로 연 지난 행사에서 실제로 발급된 티켓 수와 입장 확인 수입니다. 단체가 직접 적은 숫자가 아니라 시스템이 센 숫자라서 브랜드가 믿고 볼 수 있습니다.'],
      ['브랜드는 어떻게 참여하나요?', '로그인 없이 협찬 제안을 올리거나, 보드에 올라온 행사에 바로 제안을 보낼 수 있습니다. 행사 측이 수락하면 서로의 연락처가 열립니다.'],
      ['주류 협찬도 되나요?', '아웃테이블은 주류 판매와 주류 협찬 중개를 하지 않습니다. 학교 안 주류 판매는 면허 문제가 있어 각 학교와 관련 기관의 기준을 따라 주세요.'],
    ];
    const main = `${cr.html}
${hero('SPONSOR', '협찬 매칭', '협찬처를 하나씩 찾는 대신, 우리 행사를 카드로 올리고 브랜드의 제안을 받으세요.', '<a class="btn" href="/studio">우리 행사 카드 올리기</a> <button class="btn line" id="offer-new">브랜드: 협찬 제안 올리기</button>')}
<section class="sec"><div class="wrap">
  <div class="seg" id="sp-tab"><button data-v="events" class="on">협찬 받는 행사</button><button data-v="offers">브랜드 협찬 제안</button></div>
  <div class="grid2" id="sp-list"><p class="mute">불러오는 중…</p></div>
</div></section>
<section class="sec tint"><div class="wrap two">
  <div class="prose"><h2>행사 쪽이라면</h2><ol class="steps"><li>스튜디오에서 행사를 만들고 '협찬' 탭에서 카드를 채웁니다.</li><li>보드에 올라가면 브랜드가 먼저 제안을 보냅니다. 마음에 드는 제안을 수락하면 연락처가 열립니다.</li><li>브랜드 제안에 직접 신청할 수도 있습니다.</li><li>행사가 끝나면 입장 숫자가 담긴 결과 보고 링크를 브랜드에 보내세요.</li></ol></div>
  <div class="prose"><h2>브랜드 쪽이라면</h2><ol class="steps"><li>대학생·청년 모임에 주고 싶은 혜택을 '협찬 제안'으로 올립니다. 운영팀이 확인한 뒤 보드에 공개합니다.</li><li>행사 카드를 보고 바로 제안할 수도 있습니다.</li><li>행사가 끝나면 시스템이 센 입장 숫자로 결과를 받습니다.</li></ol></div>
</div></section>
<section class="sec"><div class="wrap narrow"><h2 class="sec-title">자주 묻는 것</h2>${faqHtml(faq)}</div></section>`;
    page('sponsor.html', { path: '/sponsor', page: 'sponsor', pri: 0.8, title: '협찬 매칭 — 대학 축제·동아리 행사 협찬 받기, 브랜드 대학생 마케팅 | 아웃테이블', desc: '학생회·동아리 행사가 협찬 자산 카드를 올리면 브랜드가 먼저 제안합니다. 지난 행사의 실제 입장 숫자가 함께 붙어 믿을 수 있는 협찬 매칭.', main, jsonld: [cr.ld, faqLd(faq)] });
  }

  /* ───────── 스튜디오·티켓·스캔·결산 (검색 제외) ───────── */
  page('studio.html', { path: '/studio', page: 'studio', robots: 'noindex,follow', title: '행사 스튜디오 | 아웃테이블', desc: '행사 운영자 화면',
    main: `<section class="sec studio"><div class="wrap"><div id="studio-gate" class="card gate" hidden><p>행사를 만들고 운영하려면 먼저 로그인해 주세요. 가입은 30초면 끝납니다.</p><a class="btn" href="/login?next=/studio">로그인 · 가입</a></div><div id="studio"><p class="mute">불러오는 중…</p></div></div></section>` });
  page('ticket.html', { path: '/ticket', page: 'ticket', robots: 'noindex,follow', title: '내 티켓 | 아웃테이블', desc: '신청한 티켓과 굿즈 교환권',
    main: `<section class="sec"><div class="wrap narrow"><div id="ticket"><h1 class="h-page">내 티켓 찾기</h1><form class="form card" id="ticket-find"><p class="mute">신청할 때 받은 주문 코드와 휴대폰 번호를 적어 주세요.</p><div class="row2"><label>주문 코드<input name="code" maxlength="6" required placeholder="예: K7M2QX" style="text-transform:uppercase"></label><label>휴대폰<input name="phone" inputmode="tel" required></label></div><button class="btn lg">티켓 열기</button></form></div></div></section>` });
  page('scan.html', { path: '/scan', page: 'scan', robots: 'noindex,nofollow', title: '입장 확인 | 아웃테이블', desc: '스태프 입장 확인 화면',
    main: `<section class="sec scan-page"><div class="wrap narrow"><div id="scan"><p class="mute">불러오는 중…</p></div></div></section>` });
  page('report.html', { path: '/report', page: 'report', robots: 'noindex,follow', title: '행사 결산 | 아웃테이블', desc: '행사 결산 공개',
    main: `<section class="sec"><div class="wrap narrow"><div id="report"><p class="mute">불러오는 중…</p></div></div></section>` });
}
