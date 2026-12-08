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
    $('#n-pending').textContent = d.totals.pending || ''; $('#n-appl').textContent = d.totals.appl_new || ''; $('#n-report').textContent = d.totals.reports_new || '';
    const SRC = { direct: '직접 방문', search: '검색', social: 'SNS', ai: 'AI 검색', link: '다른 사이트' };
    const DEV = { mobile: '휴대폰', desktop: '컴퓨터', tablet: '태블릿' };
    const PRV = { email: '이메일', google: '구글', kakao: '카카오' };
    const APT = { partner: '제휴·협업', benefit: '혜택 신청', season: '시즌 참가', contact: '문의' };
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
    (a) => `<tr><td><b>${{ partner: '제휴·협업', benefit: '혜택', season: '시즌', contact: '문의' }[a.type]}</b><br><span class="mute small">${esc(a.ref || '')}</span></td><td>${esc(a.name)}<br><span class="mute small">${esc(a.org || a.club_name || '')}${a.nick ? ' · 회원 ' + esc(a.nick) : ''}</span></td><td>${esc(a.contact)}</td><td class="x">${esc(a.body)}${a.memo ? `<br><span class="st doing">메모</span> ${esc(a.memo)}` : ''}</td><td>${st(a.status, { new: '새 신청', doing: '진행 중', done: '완료', hold: '보류' })}</td><td>${dt(a.created_at)}</td>
      <td>${['doing', 'done', 'hold'].filter((s) => s !== a.status).map((s) => act('application', a.id, s, { doing: '진행 중', done: '완료', hold: '보류' }[s], 'line', `data-ask="메모 (비워도 됩니다)" data-field="memo" data-def="${esc(a.memo || '')}"`)).join('')}</td></tr>`,
    `<select name="type"><option value="">모든 종류</option><option value="partner">제휴·협업</option><option value="benefit">혜택</option><option value="season">시즌</option><option value="contact">문의</option></select><select name="status"><option value="">모든 상태</option><option value="new">새 신청</option><option value="doing">진행 중</option><option value="done">완료</option><option value="hold">보류</option></select>`);
  T.reports = () => list('reports', '신고', '회원이 신고한 글과 모임입니다. 확인하고 필요하면 게시글·모임 화면에서 숨긴 뒤 처리 완료를 눌러 주세요.', ['대상', '사유', '신고한 사람', '상태', '접수', '작업'],
    (r) => { const [k, id] = String(r.target).split(':'); return `<tr><td><a href="${k === 'club' ? '/t/' : '/p/'}${esc(id)}" target="_blank">${k === 'club' ? '모임' : '글'} 보기 ↗</a></td><td class="x">${esc(r.reason)}</td><td>${esc(r.nick || '비회원')}</td><td>${st(r.status, { new: '새 신고', done: '처리 완료' })}</td><td>${dt(r.created_at)}</td><td>${r.status === 'new' ? act('report', r.id, 'done', '처리 완료') : ''}</td></tr>`; });
  T.points = () => list('points', '점수 기록', '점수가 쌓인 기록입니다. 한 사람이 짧은 시간에 지나치게 많이 쌓았는지 볼 때 씁니다.', ['회원', '활동', '점수', '시각'],
    (l) => `<tr><td>${esc(l.nick || '')}</td><td>${esc(l.label)}</td><td>${l.points > 0 ? '+' : ''}${l.points}</td><td>${dt(l.created_at)}</td></tr>`);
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
