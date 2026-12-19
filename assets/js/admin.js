/* 아웃테이블 관리자 화면 */
(() => {
  const OT = window.OT || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n || 0).toLocaleString('ko-KR');
  const dt = (s) => (s ? new Date(s).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  let KEY = sessionStorage.getItem('ot_admin') || '';
  const view = $('#view');
  let toastT; const toast = (m) => { const t = $('#toast'); t.textContent = m; t.className = 'show'; clearTimeout(toastT); toastT = setTimeout(() => (t.className = ''), 2600); };
  async function api(path, body) {
    const r = await fetch('/api/admin/' + path, { method: body ? 'POST' : 'GET', headers: { 'X-Admin-Key': KEY, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const d = await r.json().catch(() => ({ error: '응답을 읽지 못했습니다.' }));
    if (!r.ok) throw new Error(d.error || '실패했습니다.');
    return d;
  }
  async function enter() { await api('ping'); sessionStorage.setItem('ot_admin', KEY); $('#gate').hidden = true; $('#app').hidden = false; show('kpi'); }
  $('#gate-form').onsubmit = async (e) => { e.preventDefault(); KEY = e.target.key.value.trim(); try { await enter(); } catch (err) { const el = $('#gate-err'); el.hidden = false; el.textContent = err.message; } };
  if (KEY) enter().catch(() => {});
  $('#adm-out').onclick = (e) => { e.preventDefault(); sessionStorage.removeItem('ot_admin'); location.reload(); };
  $$('#adm-nav button').forEach((b) => (b.onclick = () => show(b.dataset.tab)));
  function show(tab) { $$('#adm-nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab)); (T[tab] || T.kpi)().catch((e) => (view.innerHTML = `<p class="err">${esc(e.message)}</p>`)); }

  const delta = (o) => { if (!o.prev) return o.now ? '<em class="up">새로 생김</em>' : '<em class="flat">–</em>'; const p = Math.round(((o.now - o.prev) / o.prev) * 100); return `<em class="${p > 0 ? 'up' : p < 0 ? 'down' : 'flat'}">${p > 0 ? '▲' : p < 0 ? '▼' : ''} ${Math.abs(p)}% <span class="flat">(이전 ${num(o.prev)})</span></em>`; };
  const kpi = (label, val, extra = '') => `<div class="kpi"><span>${label}</span><b>${val}</b>${extra}</div>`;
  const bars = (rows, lk, vk, cls = '') => { const max = Math.max(1, ...rows.map((r) => r[vk])); return rows.length ? `<div class="bars ${cls}">${rows.map((r) => `<div><span title="${esc(r[lk])}">${esc(r[lk] || '(없음)')}</span><u style="width:${(r[vk] / max) * 100}%"></u><b>${num(r[vk])}</b></div>`).join('')}</div>` : '<p class="mute small">아직 기록이 없습니다.</p>'; };
  function lineChart(daily) {
    const W = 800, H = 200, pad = 28, n = daily.length; const max = Math.max(5, ...daily.map((d) => d.pv));
    const x = (i) => pad + (i * (W - pad * 2)) / Math.max(1, n - 1), y = (v) => H - pad - (v / max) * (H - pad * 2);
    const line = (k) => daily.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[k]).toFixed(1)}`).join(' ');
    const ticks = [0, Math.floor(n / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="일별 방문 추이">
      ${[0, 0.5, 1].map((t) => `<line x1="${pad}" x2="${W - pad}" y1="${y(max * t)}" y2="${y(max * t)}" stroke="#E4E9EC"/><text x="2" y="${y(max * t) + 4}" font-size="10" fill="#8A959E">${Math.round(max * t)}</text>`).join('')}
      <path d="${line('pv')}" fill="none" stroke="#1E9D97" stroke-width="2.5"/><path d="${line('uv')}" fill="none" stroke="#F6CE5F" stroke-width="2.5"/>
      ${daily.map((d, i) => (d.signups ? `<circle cx="${x(i)}" cy="${y(0) - 4}" r="${Math.min(8, 3 + d.signups)}" fill="#EC6B40"><title>${d.day} 가입 ${d.signups}</title></circle>` : '')).join('')}
      ${ticks.map((i) => `<text x="${x(i)}" y="${H - 6}" font-size="10" fill="#8A959E" text-anchor="middle">${daily[i].day.slice(5)}</text>`).join('')}</svg>
      <p class="legend"><span><i style="background:#1E9D97"></i>페이지뷰</span><span><i style="background:#F6CE5F"></i>방문자</span><span><i style="background:#EC6B40"></i>가입</span></p>`;
  }
  const csv = (name, rows) => { if (!rows.length) return toast('내려받을 내용이 없습니다.'); const keys = Object.keys(rows[0]); const text = '﻿' + [keys.join(','), ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name + '.csv'; a.click(); };

  const T = {};
  let kpiDays = 30;
  T.kpi = async () => {
    view.innerHTML = '<p class="mute">불러오는 중…</p>';
    const d = await api('kpi?days=' + kpiDays);
    evBadges(); $('#n-pending').textContent = d.totals.pending || ''; $('#n-appl').textContent = d.totals.appl_new || ''; $('#n-report').textContent = d.totals.reports_new || '';
    const SRC = { direct: '직접 방문', search: '검색', social: 'SNS', ai: 'AI 검색', link: '다른 사이트' };
    const DEV = { mobile: '휴대폰', desktop: '컴퓨터', tablet: '태블릿' };
    const PRV = { email: '이메일', google: '구글', kakao: '카카오' };
    const APT = { partner: '제휴·협업', benefit: '혜택 신청', season: '시즌 참가', contact: '문의', consult: '행사 운영 상담' };
    const apl = {}; d.applications.forEach((a) => { apl[a.type] = apl[a.type] || { type: APT[a.type] || a.type, n: 0, open: 0 }; apl[a.type].n += a.n; if (a.status === 'new') apl[a.type].open += a.n; });
    const EV = { cta: '주요 버튼 클릭', brand_click: '브랜드 사이트로 이동', benefit_view: '혜택 신청 창 열기', apply: '신청 완료', search: '검색', share: '공유', signup: '가입 완료', signup_start: '소셜 가입 시작', club_register: '모임 등록', test_done: '유형 테스트 완료', icebreak: '질문 뽑기', split: 'N빵 계산', team: '조 편성', name_gen: '이름 짓기' };
    const f0 = d.funnel[0].n || 1; const hmax = Math.max(1, ...d.hours.map((h) => h.pv)); const hmap = Object.fromEntries(d.hours.map((h) => [h.hour, h.pv]));
    view.innerHTML = `<h1>KPI 대시보드</h1><p class="mute">검색 로봇을 뺀 실제 방문만 셉니다. 방문자는 하루 단위로 구분합니다.</p>
      <div class="adm-bar"><select id="kpi-days">${[7, 14, 30, 90, 180].map((n) => `<option value="${n}"${n === kpiDays ? ' selected' : ''}>최근 ${n}일</option>`).join('')}</select><button class="btn sm line" id="kpi-csv">일별 수치 내려받기</button><button class="btn sm line" id="kpi-re">새로 고침</button></div>
      ${d.totals.pending || d.totals.appl_new || d.totals.reports_new ? `<div class="todo">${d.totals.pending ? `<a href="#" data-go="clubs">인증 기다리는 모임 ${d.totals.pending}곳</a>` : ''}${d.totals.appl_new ? `<a href="#" data-go="applications">새 신청·문의 ${d.totals.appl_new}건</a>` : ''}${d.totals.reports_new ? `<a href="#" data-go="reports">새 신고 ${d.totals.reports_new}건</a>` : ''}</div>` : ''}
      <h2 class="sec-title sm">오늘</h2><div class="kpis">${kpi('오늘 방문자', num(d.today.uv))}${kpi('오늘 페이지뷰', num(d.today.pv))}${kpi('오늘 출석', num(d.today.attend))}${kpi('최근 7일 활동 회원', num(d.totals.active7))}</div>
      <h2 class="sec-title sm">방문 <small class="mute">최근 ${d.days}일</small></h2><div class="kpis">${kpi('방문자 수', num(d.traffic.uv.now), delta(d.traffic.uv))}${kpi('페이지뷰', num(d.traffic.pv.now), delta(d.traffic.pv))}${kpi('처음 온 방문자', num(d.traffic.fresh.now), delta(d.traffic.fresh))}${kpi('방문당 본 페이지', d.traffic.perVisit)}${kpi('로그인 방문자', num(d.traffic.memberUv))}</div>
      <h2 class="sec-title sm">성장 <small class="mute">최근 ${d.days}일</small></h2><div class="kpis">${kpi('회원 가입', num(d.growth.signups.now), delta(d.growth.signups))}${kpi('모임 등록', num(d.growth.clubs.now), delta(d.growth.clubs))}${kpi('새 글', num(d.growth.posts.now), delta(d.growth.posts))}${kpi('새 댓글', num(d.growth.comments.now), delta(d.growth.comments))}${kpi('신청·문의', num(d.growth.applications.now), delta(d.growth.applications))}</div>
      <h2 class="sec-title sm">누적</h2><div class="kpis">${kpi('전체 회원', num(d.totals.members))}${kpi('등록 모임', num(d.totals.clubs))}${kpi('인증 모임', num(d.totals.verified))}${kpi('게시글', num(d.totals.posts))}</div>
      <div class="panels">
        <div class="panel wide"><h2>일별 방문 추이</h2>${lineChart(d.daily)}</div>
        <div class="panel wide"><h2>가입까지의 길 <small>방문자 가운데 몇 명이 다음 단계로 갔는지</small></h2><div class="bars funnel">${d.funnel.map((s) => `<div><span>${s.name}</span><u style="width:${Math.max(1, (s.n / f0) * 100)}%"></u><b>${num(s.n)} <span class="flat small">(${((s.n / f0) * 100).toFixed(1)}%)</span></b></div>`).join('')}</div></div>
        <div class="panel"><h2>많이 본 페이지</h2>${bars(d.pages, 'path', 'pv')}</div>
        <div class="panel"><h2>어디서 왔나 <small>유입 경로</small></h2>${bars(d.srcs.map((s) => ({ ...s, src: SRC[s.src] || s.src })), 'src', 'uv')}<h2 style="margin-top:18px">들어온 사이트</h2>${bars(d.refs, 'ref', 'uv')}</div>
        <div class="panel"><h2>신청·예약 현황 <small>종류별 접수, 괄호는 아직 안 본 것</small></h2>${bars(Object.values(apl).map((a) => ({ label: `${a.type} (새 ${a.open})`, n: a.n })), 'label', 'n')}<h2 style="margin-top:18px">혜택 관심도 <small>신청 창을 연 횟수</small></h2>${bars(d.benefitClicks, 'label', 'n')}<h2 style="margin-top:18px">브랜드 사이트로 이동</h2>${bars(d.brandClicks, 'label', 'n')}</div>
        <div class="panel"><h2>기능 사용 <small>횟수</small></h2>${bars(d.events.map((e) => ({ ...e, name: EV[e.name] || e.name })), 'name', 'n')}</div>
        <div class="panel"><h2>사이트 안 검색어</h2>${bars(d.keywords, 'label', 'n')}</div>
        <div class="panel"><h2>읽을거리·놀이터 조회</h2>${bars(d.guideTop, 'path', 'pv')}</div>
        <div class="panel"><h2>많이 본 모임 페이지</h2>${bars(d.clubTop.map((c) => ({ ...c, name: c.name || c.path })), 'name', 'pv')}</div>
        <div class="panel"><h2>가입 방법</h2>${bars(d.providers.map((p) => ({ ...p, provider: PRV[p.provider] || p.provider })), 'provider', 'n')}<h2 style="margin-top:18px">기기</h2>${bars(d.devices.map((v) => ({ ...v, device: DEV[v.device] || v.device })), 'device', 'uv')}</div>
        <div class="panel wide"><h2>시간대별 페이지뷰 <small>한국 시간</small></h2><div class="hours" style="margin-bottom:22px">${Array.from({ length: 24 }, (_, h) => `<div style="height:${((hmap[h] || 0) / hmax) * 100}%" title="${h}시 ${hmap[h] || 0}">${h % 3 === 0 ? `<span>${h}</span>` : ''}</div>`).join('')}</div></div>
      </div>`;
    $('#kpi-days').onchange = (e) => { kpiDays = +e.target.value; T.kpi(); }; $('#kpi-re').onclick = () => T.kpi(); $('#kpi-csv').onclick = () => csv('outable-kpi-' + d.days + 'days', d.daily);
    $$('[data-go]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); show(a.dataset.go); }));
  };

  /* 목록 화면 공통 */
  async function list(what, title, help, cols, rowHtml, filters = '') {
    let page = 1; const state = {};
    view.innerHTML = `<h1>${title}</h1><p class="mute">${help}</p><div class="adm-bar"><input type="search" id="l-q" placeholder="찾기">${filters}<button class="btn sm line" id="l-csv">엑셀용 파일 내려받기</button></div><div class="tbl-wrap"><table class="adm-tbl"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody id="l-body"></tbody></table></div><p class="center mt"><button class="btn line sm" id="l-prev">← 이전</button> <span id="l-page" class="mute small"></span> <button class="btn line sm" id="l-next">다음 →</button></p>`;
    let rows = [];
    const load = async () => {
      const p = new URLSearchParams({ what, page, q: $('#l-q').value }); $$('.adm-bar select').forEach((s) => s.value && p.set(s.name, s.value));
      const d = await api('list?' + p); rows = d.rows;
      $('#l-body').innerHTML = rows.map(rowHtml).join('') || `<tr><td colspan="${cols.length}" class="mute">내용이 없습니다.</td></tr>`;
      $('#l-page').textContent = page + '쪽'; $('#l-prev').disabled = page === 1; $('#l-next').disabled = !d.more;
      $$('[data-act]', view).forEach((b) => (b.onclick = async () => {
        const o = { what: b.dataset.what, id: b.dataset.id, action: b.dataset.act };
        if (b.dataset.ask) { const v = prompt(b.dataset.ask, b.dataset.def || ''); if (v === null) return; if (b.dataset.field === 'memo') o.memo = v; else o.value = v; }
        if (b.dataset.sel) { const v = $(`[data-sel-for="${b.dataset.id}"]`).value; if (!v) return; o.value = v; }
        try { await api('act', o); toast('반영했습니다.'); load(); } catch (e) { toast(e.message); }
      }));
    };
    let t; $('#l-q').oninput = () => { clearTimeout(t); t = setTimeout(() => { page = 1; load(); }, 350); };
    $$('.adm-bar select').forEach((s) => (s.onchange = () => { page = 1; load(); }));
    $('#l-prev').onclick = () => { page--; load(); }; $('#l-next').onclick = () => { page++; load(); }; $('#l-csv').onclick = () => csv('outable-' + what, rows);
    await load();
  }
  const act = (what, id, action, label, cls = 'line', extra = '') => `<button class="btn sm ${cls}" data-what="${what}" data-id="${esc(id)}" data-act="${action}" ${extra}>${label}</button>`;
  const st = (s, map = {}) => `<span class="st ${s}">${map[s] || s}</span>`;
  const badgeSel = (id, kind) => `<select data-sel-for="${esc(id)}" style="max-width:120px;padding:4px"><option value="">배지 고르기</option>${Object.entries(OT.rules.badges).filter(([, b]) => b.for === kind).map(([k, b]) => `<option value="${k}">${b.icon} ${b.name}</option>`).join('')}</select>`;

  T.clubs = () => list('clubs', '모임', '등록된 모임을 확인하고 인증합니다. 모임 채널을 열어 실제로 활동하는지 본 뒤 인증을 눌러 주세요. 인증하면 배지와 300점이 지급됩니다.',
    ['모임', '분야·지역', '소개', '테이블장', '점수', '상태', '등록', '작업'],
    (c) => `<tr><td><a href="/t/${c.id}" target="_blank"><b>${esc(c.emoji)} ${esc(c.name)}</b></a>${c.founding ? ' 🚩' : ''}<br><span class="mute small">${esc(c.kind || '')} · 회원 ${c.members} · 조회 ${c.views}</span></td><td>${esc(c.cat || '')}<br>${esc(c.region)}</td><td class="x">${esc(c.intro)}${c.channel ? `<br><a href="${/^https?:/.test(c.channel) ? esc(c.channel) : '#'}" target="_blank" rel="noopener">${esc(c.channel.slice(0, 50))}</a>` : '<br><span class="mute">채널 없음</span>'}</td><td>${esc(c.owner_nick || '')}<br><span class="mute small">${esc(c.owner_email || '')}</span></td><td>${num(c.score)}<br><span class="mute small">${esc(c.tier)}</span></td><td>${st(c.status, { pending: '확인 전', verified: '인증', hidden: '숨김' })}</td><td>${dt(c.created_at)}</td>
      <td>${c.status === 'pending' ? act('club', c.id, 'verify', '인증', '') : ''}${c.status === 'verified' ? act('club', c.id, 'unverify', '인증 취소') : ''}${c.status !== 'hidden' ? act('club', c.id, 'hide', '숨김', 'line danger') : act('club', c.id, 'show', '다시 보이기')}${act('club', c.id, 'score', '점수 조정', 'line', 'data-ask="더하거나 뺄 점수 (예: 100, -50)"')}${act('club', c.id, 'owner', '테이블장 바꾸기', 'line', 'data-ask="새 테이블장의 별명"')}<br>${badgeSel(c.id, 'club')}${act('club', c.id, 'badge', '배지 주기', 'line', 'data-sel="1"')}</td></tr>`,
    `<select name="status"><option value="">모든 상태</option><option value="pending">확인 전</option><option value="verified">인증</option><option value="hidden">숨김</option></select>`);
  T.members = () => list('members', '회원', '회원 목록입니다. 점수를 조정하거나 배지를 주고, 문제가 있는 계정은 이용을 막을 수 있습니다.',
    ['회원', '가입 방법', '점수·등급', '활동', '대표 모임', '상태', '가입', '최근 접속', '작업'],
    (m) => `<tr><td><b>${esc(m.nick)}</b><br><span class="mute small">${esc(m.email || '')}</span></td><td>${{ email: '이메일', google: '구글', kakao: '카카오' }[m.provider]}${m.marketing ? '<br><span class="mute small">소식 수신</span>' : ''}</td><td>${num(m.points)}<br><span class="mute small">${esc(m.level)}</span></td><td>글 ${m.posts} · 댓글 ${m.comments}<br>연속 ${m.streak}일</td><td>${esc(m.club_name || '')}</td><td>${st(m.status, { active: '정상', blocked: '이용 제한', left: '탈퇴' })}</td><td>${dt(m.created_at)}</td><td>${dt(m.last_login)}</td>
      <td>${act('member', m.id, 'points', '점수 조정', 'line', 'data-ask="더하거나 뺄 점수 (예: 100, -50)"')}${m.status === 'active' ? act('member', m.id, 'block', '이용 제한', 'line danger') : m.status === 'blocked' ? act('member', m.id, 'unblock', '제한 풀기') : ''}<br>${badgeSel(m.id, 'member')}${act('member', m.id, 'badge', '배지 주기', 'line', 'data-sel="1"')}</td></tr>`,
    `<select name="status"><option value="">모든 상태</option><option value="active">정상</option><option value="blocked">이용 제한</option><option value="left">탈퇴</option></select>`);
  T.posts = () => list('posts', '게시글', '글을 숨기거나 맨 위에 고정합니다.', ['게시판', '제목', '글쓴이', '반응', '상태', '작성', '작업'],
    (p) => `<tr><td>${esc(p.boardName || p.board)}</td><td class="x"><a href="/p/${p.id}" target="_blank"><b>${p.pinned ? '📌 ' : ''}${esc(p.title)}</b></a><br>${esc(p.excerpt)}</td><td>${esc(p.author)}</td><td>조회 ${p.views}<br>💛 ${p.likes} 💬 ${p.comments}</td><td>${st(p.status, { open: '공개', hidden: '숨김' })}</td><td>${dt(p.created_at)}</td><td>${p.status === 'open' ? act('post', p.id, 'hide', '숨김', 'line danger') : act('post', p.id, 'show', '다시 보이기')}${p.pinned ? act('post', p.id, 'unpin', '고정 풀기') : act('post', p.id, 'pin', '맨 위 고정')}</td></tr>`,
    `<select name="status"><option value="">모든 상태</option><option value="open">공개</option><option value="hidden">숨김</option></select>`);
  T.comments = () => list('comments', '댓글', '문제가 되는 댓글을 숨깁니다.', ['댓글', '글쓴이', '상태', '작성', '작업'],
    (c) => `<tr><td class="x">${esc(c.body)}<br><a href="/p/${c.post_id}" target="_blank" class="small">글 보기 ↗</a></td><td>${esc(c.author)}</td><td>${st(c.status, { open: '공개', hidden: '숨김' })}</td><td>${dt(c.created_at)}</td><td>${c.status === 'open' ? act('comment', c.id, 'hide', '숨김', 'line danger') : ''}</td></tr>`);
  T.applications = () => list('applications', '신청·문의', '제휴·협업 신청, 혜택 신청, 시즌 참가 의향, 문의가 모입니다. 연락한 뒤 상태를 바꾸고 메모를 남겨 두세요.',
    ['종류', '신청한 사람', '연락처', '내용', '상태', '접수', '작업'],
    (a) => `<tr><td><b>${{ partner: '제휴·협업', benefit: '혜택', season: '시즌', contact: '문의', consult: '행사 상담' }[a.type]}</b><br><span class="mute small">${esc(a.ref || '')}</span></td><td>${esc(a.name)}<br><span class="mute small">${esc(a.org || a.club_name || '')}${a.nick ? ' · 회원 ' + esc(a.nick) : ''}</span></td><td>${esc(a.contact)}</td><td class="x">${esc(a.body)}${a.memo ? `<br><span class="st doing">메모</span> ${esc(a.memo)}` : ''}</td><td>${st(a.status, { new: '새 신청', doing: '진행 중', done: '완료', hold: '보류' })}</td><td>${dt(a.created_at)}</td>
      <td>${['doing', 'done', 'hold'].filter((s) => s !== a.status).map((s) => act('application', a.id, s, { doing: '진행 중', done: '완료', hold: '보류' }[s], 'line', `data-ask="메모 (비워도 됩니다)" data-field="memo" data-def="${esc(a.memo || '')}"`)).join('')}</td></tr>`,
    `<select name="type"><option value="">모든 종류</option><option value="partner">제휴·협업</option><option value="benefit">혜택</option><option value="season">시즌</option><option value="contact">문의</option><option value="consult">행사 상담</option></select><select name="status"><option value="">모든 상태</option><option value="new">새 신청</option><option value="doing">진행 중</option><option value="done">완료</option><option value="hold">보류</option></select>`);
  T.reports = () => list('reports', '신고', '회원이 신고한 글과 모임입니다. 확인하고 필요하면 게시글·모임 화면에서 숨긴 뒤 처리 완료를 눌러 주세요.', ['대상', '사유', '신고한 사람', '상태', '접수', '작업'],
    (r) => { const [k, id] = String(r.target).split(':'); return `<tr><td><a href="${k === 'club' ? '/t/' : '/p/'}${esc(id)}" target="_blank">${k === 'club' ? '모임' : '글'} 보기 ↗</a></td><td class="x">${esc(r.reason)}</td><td>${esc(r.nick || '비회원')}</td><td>${st(r.status, { new: '새 신고', done: '처리 완료' })}</td><td>${dt(r.created_at)}</td><td>${r.status === 'new' ? act('report', r.id, 'done', '처리 완료') : ''}</td></tr>`; });
  T.points = () => list('points', '점수 기록', '점수가 쌓인 기록입니다. 한 사람이 짧은 시간에 지나치게 많이 쌓았는지 볼 때 씁니다.', ['회원', '활동', '점수', '시각'],
    (l) => `<tr><td>${esc(l.nick || '')}</td><td>${esc(l.label)}</td><td>${l.points > 0 ? '+' : ''}${l.points}</td><td>${dt(l.created_at)}</td></tr>`);

  /* ───── 행사 운영 ───── */
  const won = (n) => num(n) + '원';
  const evBadges = async () => { try { const o = await api('ev/overview'); $('#n-quote').textContent = o.totals.quotes_new || ''; $('#n-sp').textContent = (o.totals.offers_pending || 0) + (o.totals.matches_req || 0) || ''; return o; } catch { return null; } };
  T.ev = async () => {
    view.innerHTML = '<p class="mute">불러오는 중…</p>';
    const o = await evBadges(); const t = o.totals;
    view.innerHTML = `<h1>행사 운영</h1><p class="mute">학생회·동아리가 연 행사와 판매 현황입니다. 거래액은 주최 측 계좌로 바로 들어간 금액의 합계이며, 아웃테이블이 받은 돈이 아닙니다.</p>
      <div class="kpis">${kpi('전체 행사', num(t.events))}${kpi('판매 중', num(t.open_n))}${kpi('입금 완료 주문', num(t.paid))}${kpi('누적 거래액', won(t.gmv))}${kpi('30일 거래액', won(t.gmv30))}${kpi('30일 주문', num(t.orders30))}${kpi('입장·수령 확인', num(t.checkins) + ' / ' + num(t.passes))}${kpi('새 견적 요청', num(t.quotes_new))}${kpi('확인 기다리는 협찬 제안', num(t.offers_pending))}${kpi('성사된 협찬', num(t.matches_ok))}</div>
      ${o.purged ? `<p class="mute small">끝난 지 180일 지난 행사 ${o.purged}건의 구매자 연락처를 지웠습니다.</p>` : ''}
      <div class="panels"><div class="panel"><h2>행사 종류</h2>${bars(o.kinds, 'name', 'n')}</div><div class="panel"><h2>바로 가기</h2><ul><li><a href="/organize" target="_blank">행사 운영 소개 페이지</a></li><li><a href="/events" target="_blank">공개 행사 목록</a></li><li><a href="/sponsor" target="_blank">협찬 보드</a></li><li><a href="/studio" target="_blank">스튜디오</a></li></ul></div></div>
      <div class="adm-bar"><input type="search" id="ev-q" placeholder="행사·단체 찾기"></div><div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>행사</th><th>운영자</th><th>상태</th><th>판매</th><th>입장</th><th>만든 날</th><th>작업</th></tr></thead><tbody id="ev-body"></tbody></table></div>`;
    const load = async () => {
      const d = await api('ev/events?q=' + encodeURIComponent($('#ev-q').value));
      $('#ev-body').innerHTML = d.rows.map((e) => `<tr><td><a href="/e/${e.id}" target="_blank"><b>${esc(e.title)}</b></a><br><span class="mute small">${esc(e.org)} · ${esc(e.kindName)}${e.start_at ? ' · ' + dt(e.start_at) : ''}</span></td><td>${esc(e.owner_nick || '')}</td><td>${st(e.status, { draft: '준비 중', open: '판매 중', closed: '마감' })}${e.hidden ? ' ' + st('hidden', { hidden: '숨김' }) : ''}${e.featured ? ' ⭐' : ''}${e.visibility === 'link' ? '<br><span class="mute small">링크 공개</span>' : ''}</td><td>${num(e.paid_n)}건<br><span class="mute small">${won(e.revenue)}</span></td><td>${num(e.used_n)}</td><td>${dt(e.created_at)}</td>
        <td>${e.featured ? `<button class="btn sm line" data-e="${e.id}" data-a="unfeature">추천 해제</button>` : `<button class="btn sm line" data-e="${e.id}" data-a="feature">추천</button>`}${e.hidden ? `<button class="btn sm line" data-e="${e.id}" data-a="show">다시 보이기</button>` : `<button class="btn sm line danger" data-e="${e.id}" data-a="hide">숨김</button>`}${e.status === 'open' ? `<button class="btn sm line" data-e="${e.id}" data-a="close">판매 마감</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="mute">아직 행사가 없습니다.</td></tr>';
      $$('[data-a]', view).forEach((b) => (b.onclick = async () => { try { await api('ev/events/' + b.dataset.e, { action: b.dataset.a }); toast('반영했습니다.'); load(); } catch (e) { toast(e.message); } }));
    };
    let tm; $('#ev-q').oninput = () => { clearTimeout(tm); tm = setTimeout(load, 300); };
    await load();
  };
  T.evq = async () => {
    view.innerHTML = '<p class="mute">불러오는 중…</p>'; evBadges();
    const QS = { new: '새 요청', sent: '견적 보냄', chosen: '고름', done: '완료', cancelled: '취소' };
    const d = await api('ev/quotes');
    view.innerHTML = `<h1>견적 요청</h1><p class="mute">요청마다 업체 견적을 넣으면 요청한 사람 화면에 바로 보입니다. 공급가와 수수료를 나눠 적어 주세요. 연락처는 견적을 고른 뒤에만 업체에 넘깁니다.</p>
      ${d.rows.map((q) => `<div class="panel" style="margin-bottom:14px"><h2>${esc(q.org)} · ${esc(q.kindName)} ${num(q.people)}명 ${st(q.status, QS)}</h2>
        <p class="small">${esc(q.name)} · ${esc(q.contact)} · ${dt(q.created_at)}${q.date_from ? ` · 날짜 ${esc(q.date_from)}${q.date_to ? '~' + esc(q.date_to) : ''}` : ''}${q.region ? ' · ' + esc(q.region) : ''}${q.budget ? ' · 예산 ' + esc(q.budget) : ''}</p>
        <p><b>필요한 것</b> ${q.needNames.map(esc).join(', ')}</p>${q.body ? `<p class="small" style="white-space:pre-line">${esc(q.body)}</p>` : ''}${q.memo ? `<p class="mute small">메모: ${esc(q.memo)}</p>` : ''}
        ${q.options.length ? `<table class="adm-tbl"><thead><tr><th>업체</th><th>내용</th><th>공급가</th><th>수수료</th><th>합계</th><th></th></tr></thead><tbody>${q.options.map((o) => `<tr><td><b>${esc(o.vendor)}</b>${q.chosen === o.id ? ' ✅' : ''}<br><span class="mute small">${esc(o.title)}</span></td><td class="x" style="white-space:pre-line">${esc(o.items)}${o.note ? '<br>' + esc(o.note) : ''}</td><td>${won(o.supply)}</td><td>${won(o.fee)}</td><td><b>${won(o.supply + o.fee)}</b></td><td><button class="btn sm line danger" data-rmopt="${o.id}" data-q="${q.id}">빼기</button></td></tr>`).join('')}</tbody></table>` : ''}
        <details style="margin-top:10px"><summary>견적 넣기</summary><form class="form" data-addopt="${q.id}" style="margin-top:10px"><div class="row2"><label>업체<input name="vendor" required></label><label>제목<input name="title" placeholder="예: 가평 펜션 2동 + 45인승 왕복"></label></div><label>내용<textarea name="items" rows="3"></textarea></label><div class="row3"><label>공급가(원)<input name="supply" inputmode="numeric" required></label><label>수수료(원)<input name="fee" inputmode="numeric" value="0"></label><label>유효 기간<input type="date" name="valid_until"></label></div><label>비고<input name="note"></label><button class="btn sm">넣기</button></form></details>
        <div class="adm-bar">${Object.entries(QS).filter(([k]) => k !== q.status).map(([k, n]) => `<button class="btn sm line" data-qst="${k}" data-q="${q.id}" data-memo="${esc(q.memo || '')}">${n}(으)로</button>`).join('')}</div></div>`).join('') || '<p class="mute">아직 견적 요청이 없습니다.</p>'}`;
    $$('[data-addopt]', view).forEach((f) => (f.onsubmit = async (e) => { e.preventDefault(); const o = {}; new FormData(f).forEach((v, k) => (o[k] = v)); try { await api(`ev/quotes/${f.dataset.addopt}/options`, o); toast('견적을 넣었습니다.'); T.evq(); } catch (err) { toast(err.message); } }));
    $$('[data-rmopt]', view).forEach((b) => (b.onclick = async () => { if (!confirm('이 견적을 뺄까요?')) return; try { await api(`ev/quotes/${b.dataset.q}/options`, { remove: b.dataset.rmopt }); T.evq(); } catch (err) { toast(err.message); } }));
    $$('[data-qst]', view).forEach((b) => (b.onclick = async () => { const memo = prompt('메모 (비워도 됩니다)', b.dataset.memo); if (memo === null) return; try { await api(`ev/quotes/${b.dataset.q}`, { status: b.dataset.qst, memo }); toast('반영했습니다.'); T.evq(); } catch (err) { toast(err.message); } }));
  };
  T.evs = async () => {
    view.innerHTML = '<p class="mute">불러오는 중…</p>'; evBadges();
    const d = await api('ev/sponsor');
    const OS = { pending: '확인 전', open: '공개', closed: '마감', hidden: '숨김' }, MS = { requested: '답 기다림', accepted: '수락', declined: '거절', done: '완료' };
    view.innerHTML = `<h1>협찬</h1><p class="mute">브랜드가 올린 협찬 제안은 확인 뒤 공개해야 보드에 나옵니다. 아래 매칭 목록에서 진행 상황을 함께 챙겨 주세요.</p>
      <h2 class="sec-title sm">브랜드 제안</h2><div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>브랜드</th><th>제안</th><th>연락처</th><th>상태</th><th>접수</th><th>작업</th></tr></thead><tbody>${d.offers.map((o) => `<tr><td><b>${esc(o.brand)}</b><br><span class="mute small">${esc(d.wants[o.kind] || o.kind)}${o.region ? ' · ' + esc(o.region) : ''}</span>${o.url ? `<br><a href="${esc(o.url)}" target="_blank" rel="noopener">사이트 ↗</a>` : ''}</td><td class="x"><b>${esc(o.title)}</b><br>${esc(o.offer)}${o.want ? '<br>바라는 것: ' + esc(o.want) : ''}${o.target ? '<br>찾는 행사: ' + esc(o.target) : ''}</td><td>${esc(o.contact_name)}<br>${esc(o.contact)}</td><td>${st(o.status, OS)}</td><td>${dt(o.created_at)}</td><td>${o.status !== 'open' ? `<button class="btn sm" data-of="${o.id}" data-a="approve">공개</button>` : `<button class="btn sm line" data-of="${o.id}" data-a="close">마감</button>`}${o.status !== 'hidden' ? `<button class="btn sm line danger" data-of="${o.id}" data-a="hide">숨김</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="mute">아직 없습니다.</td></tr>'}</tbody></table></div>
      <h2 class="sec-title sm" style="margin-top:22px">매칭</h2><div class="tbl-wrap"><table class="adm-tbl"><thead><tr><th>행사</th><th>방향</th><th>브랜드</th><th>내용</th><th>상태</th><th>작업</th></tr></thead><tbody>${d.matches.map((m) => `<tr><td><a href="/e/${m.event_id}" target="_blank">${esc(m.event_title || '')}</a><br><span class="mute small">${esc(m.event_org || '')} · ${esc(m.owner_nick || '')} ${esc(m.owner_email || '')}</span></td><td>${m.side === 'brand' ? '브랜드 → 행사' : '행사 → 브랜드'}</td><td>${esc(m.brand)}${m.contact ? `<br><span class="mute small">${esc(m.contact_name || '')} ${esc(m.contact)}</span>` : ''}</td><td class="x">${esc(m.message)}${m.result ? '<br>결과: ' + esc(m.result) : ''}${m.memo ? '<br><i>메모: ' + esc(m.memo) + '</i>' : ''}</td><td>${st(m.status, MS)}<br><span class="mute small">${dt(m.created_at)}</span></td><td>${Object.entries(MS).filter(([k]) => k !== m.status).map(([k, n]) => `<button class="btn sm line" data-m="${m.id}" data-s="${k}" data-memo="${esc(m.memo || '')}">${n}</button>`).join('')}</td></tr>`).join('') || '<tr><td colspan="6" class="mute">아직 없습니다.</td></tr>'}</tbody></table></div>`;
    $$('[data-of]', view).forEach((b) => (b.onclick = async () => { try { await api('ev/offers/' + b.dataset.of, { action: b.dataset.a }); toast('반영했습니다.'); T.evs(); } catch (e) { toast(e.message); } }));
    $$('[data-m]', view).forEach((b) => (b.onclick = async () => { const memo = prompt('메모 (비워도 됩니다)', b.dataset.memo); if (memo === null) return; try { await api('ev/matches/' + b.dataset.m, { status: b.dataset.s, memo }); toast('반영했습니다.'); T.evs(); } catch (e) { toast(e.message); } }));
  };
  T.notice = async () => {
    view.innerHTML = `<h1>공지 쓰기</h1><p class="mute">운영팀 이름으로 글을 올립니다.</p><form class="form card" id="n-form" style="max-width:720px"><div class="row2"><label>게시판<select name="board">${Object.entries(OT.boards).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select></label><label class="check" style="align-self:end"><input type="checkbox" name="pinned" checked> 맨 위에 고정</label></div><label>제목<input name="title" maxlength="80" required></label><label>내용<textarea name="body" rows="12" maxlength="6000" required></textarea></label><button class="btn">올리기</button></form>`;
    $('#n-form').onsubmit = async (e) => { e.preventDefault(); const f = e.target; try { const r = await api('notice', { board: f.board.value, title: f.title.value, body: f.body.value, pinned: f.pinned.checked }); toast('올렸습니다.'); f.reset(); window.open('/p/' + r.id); } catch (err) { toast(err.message); } };
  };
  T.seo = async () => {
    view.innerHTML = `<h1>검색 노출</h1><p class="mute">검색엔진이 사이트를 빨리 알아보게 하는 도구입니다.</p>
      <div class="panels"><div class="panel"><h2>바뀐 주소 바로 알리기</h2><p>빙과 네이버에 사이트맵의 주소를 한꺼번에 알립니다(IndexNow). 글을 고치거나 새 가이드를 올린 뒤 눌러 주세요.</p><button class="btn" id="inow">지금 알리기</button><p id="inow-out" class="mute small"></p></div>
      <div class="panel"><h2>확인용 파일</h2><ul><li><a href="/sitemap-index.xml" target="_blank">사이트맵 묶음</a> · <a href="/sitemap.xml" target="_blank">고정 페이지</a> · <a href="/sitemap-live.xml" target="_blank">모임·게시글</a></li><li><a href="/robots.txt" target="_blank">robots.txt</a></li><li><a href="/llms.txt" target="_blank">llms.txt</a> · <a href="/llms-full.txt" target="_blank">llms-full.txt</a> (AI 검색용 요약)</li><li><a href="/rss.xml" target="_blank">RSS</a></li></ul></div>
      <div class="panel wide"><h2>처음 한 번 해 둘 일</h2><ol><li><b>구글 서치콘솔</b> — 사이트 주소를 추가하고, 받은 확인 코드를 <code>data/site.json</code> 의 <code>verify.google</code> 에 넣은 뒤 사이트맵 <code>sitemap-index.xml</code> 을 제출합니다.</li><li><b>네이버 서치어드바이저</b> — 같은 방법으로 <code>verify.naver</code> 에 코드를 넣고, 사이트맵과 RSS 를 제출합니다.</li><li><b>빙 웹마스터 도구</b> — 구글 서치콘솔에서 가져오기를 누르면 끝납니다.</li><li>코드를 넣은 뒤에는 저장소에서 빌드(<code>node tools/build.mjs</code>)를 한 번 돌려야 페이지에 반영됩니다.</li></ol></div></div>`;
    $('#inow').onclick = async () => { try { const r = await api('indexnow', {}); $('#inow-out').textContent = r.ok ? `${r.sent}개 주소를 알렸습니다.` : `전송은 했지만 응답이 ${r.status} 입니다. 잠시 뒤 다시 시도해 주세요.`; } catch (e) { $('#inow-out').textContent = e.message; } };
  };
})();
