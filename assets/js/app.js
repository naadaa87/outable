/* 아웃테이블 화면 스크립트 */
(() => {
  const OT = window.OT || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const page = document.body.dataset.page;
  const qs = new URLSearchParams(location.search);
  const num = (n) => Number(n || 0).toLocaleString('ko-KR');
  const ago = (iso) => {
    const s = (Date.now() - Date.parse(iso)) / 1000;
    if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전';
    if (s < 86400 * 7) return Math.floor(s / 86400) + '일 전'; return iso.slice(0, 10);
  };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  async function api(path, opt = {}) {
    const o = { method: opt.method || (opt.body ? 'POST' : 'GET'), headers: {}, credentials: 'same-origin' };
    if (opt.body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(opt.body); }
    let r, data;
    try { r = await fetch('/api/' + path, o); data = await r.json(); } catch { throw new Error('연결이 원활하지 않습니다. 잠시 뒤에 다시 시도해 주세요.'); }
    if (!r.ok) { const e = new Error(data.error || '요청을 처리하지 못했습니다.'); e.status = r.status; throw e; }
    return data;
  }
  let toastT;
  function toast(msg, cls = '') { const t = $('#toast'); t.textContent = msg; t.className = 'show ' + cls; clearTimeout(toastT); toastT = setTimeout(() => (t.className = ''), 2800); }
  function modal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; return $('#modal-body'); }
  const closeModal = () => ($('#modal').hidden = true);
  $('.modal-x').onclick = closeModal;
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  function reward(r, okMsg) {
    if (r.badges && r.badges.length) {
      const b = r.badges[0];
      modal(`<div class="badge-pop"><p class="emo">${b.icon}</p><h2>새 배지: ${esc(b.name)}</h2><p>${esc(b.desc)}</p>${r.points ? `<p><b>+${r.points}점</b></p>` : ''}<button class="btn" onclick="document.getElementById('modal').hidden=true">좋아요</button></div>`);
    } else if (r.points) toast(`${okMsg || '완료'} · +${r.points}점`, 'pts'); else if (okMsg) toast(okMsg);
  }
  const event = (name, label = '') => { try { navigator.sendBeacon('/api/e', new Blob([JSON.stringify({ name, label })], { type: 'application/json' })); } catch {} };
  const formData = (f) => { const o = {}; new FormData(f).forEach((v, k) => (o[k] = v)); $$('input[type=checkbox]', f).forEach((c) => (o[c.name] = c.checked)); return o; };
  const busy = async (btn, fn) => { if (btn) btn.disabled = true; try { await fn(); } catch (e) { toast(e.message); } finally { if (btn) btn.disabled = false; } };

  /* ── 공통: 메뉴, 방문 기록, 로그인 상태 ── */
  $$('.gnb a, .drawer a').forEach((a) => { if (location.pathname === a.getAttribute('href') || (a.getAttribute('href') !== '/' && location.pathname.startsWith(a.getAttribute('href') + '/'))) a.classList.add('on'); });
  $('.menu-btn').onclick = (e) => { const d = $('.drawer'); d.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', d.classList.contains('open')); };
  if (!location.pathname.startsWith('/admin')) {
    const first = !store.get('ot_seen'); store.set('ot_seen', '1');
    const send = () => { try { navigator.sendBeacon('/api/t', new Blob([JSON.stringify({ path: location.pathname, ref: document.referrer, first, utm: qs.get('utm_source') || '' })], { type: 'application/json' })); } catch {} };
    if (document.visibilityState === 'visible') send(); else document.addEventListener('visibilitychange', send, { once: true });
  }
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cta]'); if (c) event('cta', c.dataset.cta);
    const b = e.target.closest('[data-brand]'); if (b) event('brand_click', b.dataset.brand);
    const s = e.target.closest('[data-share]'); if (s) { e.preventDefault(); share(); }
    const cf = e.target.closest('[data-copy-from]'); if (cf) { const el = $(cf.dataset.copyFrom); navigator.clipboard.writeText(el.textContent).then(() => { toast('양식을 복사했습니다. 문서에 붙여 넣으세요.'); event('form_copy', location.pathname); }).catch(() => { const r = document.createRange(); r.selectNodeContents(el); const g = getSelection(); g.removeAllRanges(); g.addRange(r); toast('양식을 골라 두었습니다. 복사 키를 눌러 주세요.'); }); }
    if (e.target.closest('[data-print]')) window.print();
    const r = e.target.closest('[data-report]'); if (r) { e.preventDefault(); report(r.dataset.report); }
    const a = e.target.closest('[data-attend]'); if (a) { e.preventDefault(); attend(a); }
    const ap = e.target.closest('[data-apply]'); if (ap) { e.preventDefault(); applyModal(ap.dataset.apply, ap.dataset.ref, ap.dataset.title); }
  });
  async function share() {
    const d = { title: document.title, url: location.href };
    try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); toast('주소를 복사했습니다.'); } event('share', location.pathname); } catch {}
  }
  function report(target) {
    const m = modal(`<h2>신고하기</h2><form class="form"><label>어떤 점이 문제인가요?<textarea name="reason" rows="3" maxlength="300" required></textarea></label><button class="btn">보내기</button></form>`);
    $('form', m).onsubmit = async (e) => { e.preventDefault(); await api('report', { body: { target, reason: e.target.reason.value } }).catch(() => {}); closeModal(); toast('신고를 접수했습니다. 운영팀이 확인하겠습니다.'); };
  }

  let ME = null;
  const meReady = api('me').then((d) => { ME = d.member ? d : null; paintAuth(); return ME; }).catch(() => null);
  function paintAuth() {
    const slot = $('#auth-slot'); if (!slot) return;
    slot.innerHTML = ME ? `<a class="user-chip" href="/me"><i>${esc(ME.member.avatar)}</i>${esc(ME.member.nick)}<em>${num(ME.member.points)}점</em></a>` : `<a class="btn sm" href="/login?next=${encodeURIComponent(location.pathname + location.search)}">로그인</a>`;
    if (ME && ME.attended) $$('[data-attend]').forEach((b) => { b.textContent = `출석 완료 · ${ME.member.streak}일째`; b.disabled = true; });
  }
  async function attend(btn) {
    await meReady;
    if (!ME) return (location.href = '/login?next=' + encodeURIComponent(location.pathname));
    busy(btn, async () => {
      const r = await api('attend', { method: 'POST' });
      if (r.already) toast('오늘은 이미 출석했어요.'); else reward(r, `${r.streak}일 연속 출석`);
      $$('[data-attend]').forEach((b) => { b.textContent = `출석 완료 · ${r.streak}일째`; b.disabled = true; });
      const st = $('#attend-streak'); if (st) { st.textContent = r.streak + '일째'; $('#attend-msg').textContent = '내일 또 만나요.'; }
      if (ME) { ME.attended = true; ME.member.streak = r.streak; if (r.total) ME.member.points = r.total; paintAuth(); if (page === 'me') location.reload(); }
    });
  }
  async function applyModal(type, ref, title) {
    await meReady;
    if (type === 'benefit') event('benefit_view', ref);
    const clubs = ME ? ME.clubs : [];
    const m = modal(`<h2>${esc(title || '신청')}</h2><form class="form">
      <div class="row2"><label>이름<input name="name" maxlength="30" required value="${ME ? esc(ME.member.nick) : ''}"></label><label>연락처 <span class="hint">이메일 또는 전화</span><input name="contact" maxlength="80" required value="${ME && ME.member.email ? esc(ME.member.email) : ''}"></label></div>
      ${type !== 'contact' ? `<label>모임<select name="club_id">${clubs.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}<option value="">${clubs.length ? '직접 입력' : '아직 등록 전이에요'}</option></select></label><label>${type === 'consult' ? '단체 이름' : '모임 이름'} <span class="hint">등록 전이라면</span><input name="org" maxlength="60"></label>` : ''}
      <label>${type === 'contact' ? '문의 내용' : '하고 싶은 말'}<textarea name="body" rows="4" maxlength="2000" placeholder="${type === 'benefit' ? '예: 매달 둘째 토요일 저녁, 15명 정기 모임 장소를 찾습니다.' : type === 'consult' ? '예: OO대 총학생회, 3월 새터(250명) 참가비와 숙소·버스까지 한 번에 하고 싶어요.' : ''}"></textarea></label>
      <label class="check"><input type="checkbox" name="agree" required> <span>안내를 위한 개인정보 수집·이용에 동의합니다. <a href="/privacy" target="_blank">내용 보기</a></span></label>
      <button class="btn lg">보내기</button></form>`);
    $('form', m).onsubmit = (e) => { e.preventDefault(); busy($('button', e.target), async () => { const r = await api('apply', { body: { ...formData(e.target), type, ref } }); closeModal(); reward(r, '신청을 접수했습니다. 확인 후 연락드릴게요'); event('apply', type + ':' + (ref || '')); }); };
  }
  $$('[data-apply-form]').forEach((f) => (f.onsubmit = (e) => { e.preventDefault(); busy($('button[type=submit]', f), async () => { await api('apply', { body: { ...formData(f), type: f.dataset.applyForm } }); f.reset(); toast('신청을 접수했습니다. 확인 후 연락드릴게요.'); event('apply', f.dataset.applyForm); }); }));

  /* ── 그리기 도우미 ── */
  const clubCard = (c) => `<a class="card club-card" href="/t/${c.id}"><div class="head"><div class="club-ico" style="background:${esc(c.color)}1f;border-color:${esc(c.color)}">${esc(c.emoji)}</div><div><h3>${esc(c.name)}</h3><p class="chips" style="margin:4px 0 0"><span class="chip">${esc(c.cat)}</span><span class="chip">${esc(c.region)}</span></p></div></div>
    <p class="intro">${esc(c.intro)}</p><p class="chips" style="margin:0">${c.status === 'verified' ? '<span class="chip ok">✅ 인증</span>' : ''}${c.founding ? '<span class="chip gold">🚩 파운딩</span>' : ''}${c.recruiting ? '<span class="chip teal">모집 중</span>' : ''}</p>
    <div class="meta"><span>${c.tier.icon} ${esc(c.tier.name)}</span><span>회원 ${c.members} · <b>${num(c.score)}점</b></span></div></a>`;
  const postRow = (p) => `<li><a href="/p/${p.id}"><span class="chip${p.board === 'notice' ? ' fire' : ''}">${esc(p.boardName || '')}</span><span class="t">${p.pinned ? '<span class="pin">📌 </span>' : ''}${esc(p.title)}</span><span class="m">${p.comments ? '💬' + p.comments + ' ' : ''}${ago(p.created_at)}</span></a></li>`;
  const postBig = (p) => `<li><a href="/p/${p.id}"><span class="chip${p.board === 'notice' ? ' fire' : ''}">${esc(p.boardName)}</span>${p.club_name ? `<span class="chip teal">${esc(p.club_emoji || '')} ${esc(p.club_name)}</span>` : ''}<span class="t">${p.pinned ? '<span class="pin">📌 </span>' : ''}${esc(p.title)}</span><p class="x">${esc(p.excerpt || '')}</p>
    <span class="m"><span>${esc(p.avatar)} ${esc(p.author)}${p.level ? ' · ' + esc(p.level) : ''}</span><span>${ago(p.created_at)}</span><span>조회 ${p.views}</span><span>💛 ${p.likes}</span><span>💬 ${p.comments}</span></span></a></li>`;
  const collabCard = (p) => `<a class="card collab-card" href="/p/${p.id}"><p class="chips">${p.meta.state === 'done' ? '<span class="chip ok">성사</span>' : '<span class="chip fire">모집 중</span>'}${p.meta.kind ? `<span class="chip">${esc(p.meta.kind)}</span>` : ''}${p.meta.region ? `<span class="chip">${esc(p.meta.region)}</span>` : ''}${p.meta.when ? `<span class="chip">${esc(p.meta.when)}</span>` : ''}</p><h3>${esc(p.title)}</h3><p class="x">${esc(p.excerpt || '')}</p><p class="mute small">${esc(p.club_emoji || '🪑')} ${esc(p.club_name || p.author)} · ${ago(p.created_at)} · 💬 ${p.comments}</p></a>`;
  const empty = (msg, btn = '') => `<div class="empty"><img class="char" src="/assets/img/char-shy.png" alt=""><p>${msg}</p>${btn}</div>`;
  const badgeChip = (b) => `<span class="badge" title="${esc(b.desc)}">${b.icon} ${esc(b.name)}</span>`;
  function pager(listEl, moreBtn, load) {
    let pg = 1;
    const run = async (reset) => { if (reset) pg = 1; const d = await load(pg).catch((e) => ({ err: e.message })); if (d.err) { listEl.innerHTML = `<p class="mute">${esc(d.err)}</p>`; return; } if (reset) listEl.innerHTML = ''; listEl.insertAdjacentHTML('beforeend', d.html || (reset ? d.empty : '')); moreBtn.hidden = !d.more; };
    moreBtn.onclick = () => { pg++; run(false); };
    return run;
  }

  /* ── 화면별 ── */
  const P = {};
  P.home = async () => {
    api('ev/events').then((x) => { const el = $('#home-events'); if (!el) return; const dt = (s) => new Date(Date.parse(s) + 9 * 3600000).toISOString().slice(5, 16).replace('T', ' ').replace('-', '/');
      el.innerHTML = x.events.length ? x.events.slice(0, 4).map((e) => `<a class="ev-mini-row" href="/e/${e.id}"><span>${esc(e.emoji)}</span><div><b>${esc(e.title)}</b><small>${esc(e.org)}${e.start_at ? ' · ' + dt(e.start_at) : ''}</small></div></a>`).join('') : '<div class="ev-mini-empty"><p>첫 행사를 열어 보세요. 새터 참가비, 축제 굿즈, MT 신청 모두 됩니다.</p><a class="btn sm" href="/studio#/new">행사 만들기</a></div>'; }).catch(() => {});
    const d = await api('stats').catch(() => null); if (!d) return;
    $$('#counters [data-n]').forEach((b) => (b.textContent = num(d[b.dataset.n])));
    if (d.foundingLeft > 0) $('#founding-note').innerHTML = `파운딩 테이블 자리가 <b>${d.foundingLeft}곳</b> 남았습니다. 처음 100곳에만 드리는 배지입니다.`;
    if (d.top.length) $('#home-clubs').innerHTML = d.top.map(clubCard).join('');
    $('#home-posts').innerHTML = d.latest.map((p) => postRow({ ...p, boardName: (OT.boards[p.board] || [''])[0] })).join('') || '<li class="mute">첫 글을 기다리고 있어요.</li>';
    $('#home-collab').innerHTML = d.collab.map((p) => postRow({ ...p, boardName: p.meta.kind || '콜라보' })).join('') || '<li><a href="/write?board=collab"><span class="t mute">아직 모집글이 없습니다. 첫 콜라보를 열어 보세요 →</span></a></li>';
  };
  P.tables = () => {
    const f = $('#club-filter');
    ['cat', 'region', 'q', 'sort'].forEach((k) => { if (qs.get(k)) f[k].value = qs.get(k); });
    const mark = () => $$('.cat-row .cat-chip').forEach((a) => a.classList.toggle('on', a.href.endsWith('cat=' + f.cat.value)));
    const run = pager($('#club-list'), $('#club-more'), async (pg) => {
      const o = formData(f); const p = new URLSearchParams({ page: pg }); ['q', 'cat', 'region', 'sort'].forEach((k) => o[k] && p.set(k, o[k])); if (o.recruiting) p.set('recruiting', 1); if (o.verified) p.set('verified', 1);
      const d = await api('clubs?' + p); return { html: d.clubs.map(clubCard).join(''), more: d.more, empty: empty('조건에 맞는 테이블이 아직 없습니다.<br>첫 테이블을 등록해 보세요.', '<a class="btn" href="/register">모임 등록하기</a>') };
    });
    let t; f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { mark(); run(true); if (f.q.value.length > 1) event('search', f.q.value); }, 350); });
    f.onsubmit = (e) => e.preventDefault();
    $$('.cat-row .cat-chip').forEach((a) => (a.onclick = (e) => { e.preventDefault(); const k = new URL(a.href).searchParams.get('cat'); f.cat.value = f.cat.value === k ? '' : k; mark(); run(true); }));
    mark(); run(true);
  };
  P.register = async () => {
    const f = $('#club-form'); await meReady;
    if (!ME) { $('#reg-gate').hidden = false; f.hidden = true; return; }
    const editId = qs.get('edit');
    if (editId) {
      const d = await api('clubs/' + editId).catch(() => null);
      if (d && d.my === 'owner') { const c = d.club; f.id.value = c.id; ['name', 'kind', 'category', 'region', 'size_band', 'freq', 'age_band', 'intro', 'story', 'want', 'channel', 'emoji', 'color'].forEach((k) => { if (f[k] && c[k] != null) f[k].value = c[k]; }); f.recruiting.checked = c.recruiting; f.name.readOnly = true; $('.h-page, .page-hero h1').textContent = '모임 정보 고치기'; $('button[type=submit]', f).textContent = '저장하기'; }
    }
    f.onsubmit = (e) => { e.preventDefault(); busy($('button[type=submit]', f), async () => {
      const o = formData(f); const r = await api(o.id ? 'clubs/' + o.id : 'clubs', { body: o });
      if (o.id) { toast('저장했습니다.'); setTimeout(() => (location.href = '/t/' + o.id), 600); return; }
      event('club_register', o.category);
      const m = modal(`<div class="badge-pop"><p class="emo">${r.founding ? '🚩' : '🪑'}</p><h2>테이블이 생겼습니다</h2><p>${r.founding ? '<b>파운딩 테이블</b> 배지를 받았어요. ' : ''}+${r.points}점이 쌓였습니다.<br>운영팀이 확인하면 인증 테이블 배지와 300점이 더해집니다.</p><a class="btn" href="/t/${r.id}">우리 테이블 보러 가기</a></div>`);
      $('.modal-x').onclick = () => (location.href = '/t/' + r.id);
    }); };
  };
  P.club = async () => {
    const id = $('.club-page').dataset.club;
    const d = await api('clubs/' + id).catch(() => null); if (!d) return;
    $('#club-rank').textContent = `전체 ${d.rank}위 · 응원 ${d.club.cheers}`;
    $('#club-badges').innerHTML = d.badges.map(badgeChip).join('') || '<p class="mute small">아직 받은 배지가 없습니다.</p>';
    $('#club-members').innerHTML = d.members.map((m) => `<span class="person${m.role === 'owner' ? ' owner' : ''}" title="${esc(m.level)}"><i>${esc(m.avatar || '🙂')}</i>${esc(m.nick)}${m.role === 'owner' ? ' · 테이블장' : ''}</span>`).join('');
    $('#club-posts').innerHTML = d.posts.length ? `<ul class="post-list">${d.posts.map(postRow).join('')}</ul>` : '<p class="mute">아직 이 모임 이름으로 올라온 글이 없습니다.</p>';
    const j = $('#club-join'), c = $('#club-cheer');
    if (d.my === 'owner') { j.textContent = '모임 정보 고치기'; j.onclick = () => (location.href = '/register?edit=' + id); $('#club-edit').innerHTML = ` · <a href="/write?board=promo">모임 홍보글 쓰기</a>`; }
    else if (d.my) { j.textContent = '합류한 모임 ✓'; j.classList.add('line'); j.onclick = () => { const m = modal('<h2>이 모임에서 나갈까요?</h2><div class="btns"><button class="btn danger line" id="lv-y">나가기</button></div>'); $('#lv-y', m).onclick = () => api(`clubs/${id}/leave`, { method: 'POST' }).then(() => location.reload()).catch((e) => { closeModal(); toast(e.message); }); }; }
    else j.onclick = () => { if (!ME) return (location.href = '/login?next=/t/' + id); busy(j, async () => { const r = await api(`clubs/${id}/join`, { method: 'POST' }); reward(r, '합류했습니다'); setTimeout(() => location.reload(), 900); }); };
    if (d.cheered) c.disabled = true;
    c.onclick = () => { if (!ME) return (location.href = '/login?next=/t/' + id); busy(c, async () => { const r = await api(`clubs/${id}/cheer`, { method: 'POST' }); $('#cheer-n').textContent = r.cheers; toast('응원을 보냈습니다. 모임 점수 +1'); c.disabled = true; }); };
  };
  P.community = () => {
    const f = $('#post-filter'); let board = qs.get('board') || '';
    const mark = () => $$('#board-tabs a').forEach((a) => a.classList.toggle('on', a.dataset.board === board));
    const prompts = OT.prompts; const day = Math.floor(Date.now() / 86400000);
    $('#today-q-text').textContent = prompts[day % prompts.length];
    const run = pager($('#post-list'), $('#post-more'), async (pg) => {
      const p = new URLSearchParams({ page: pg, sort: f.sort.value }); if (board) p.set('board', board); if (f.q.value) p.set('q', f.q.value);
      const d = await api('posts?' + p); return { html: d.posts.map(postBig).join(''), more: d.more, empty: '<li>' + empty('아직 글이 없습니다. 첫 글의 주인공이 되어 보세요.', '<a class="btn" href="/write' + (board ? '?board=' + board : '') + '">글쓰기</a>') + '</li>' };
    });
    $$('#board-tabs a').forEach((a) => (a.onclick = (e) => { e.preventDefault(); board = a.dataset.board; history.replaceState(null, '', board ? '/community?board=' + board : '/community'); mark(); run(true); }));
    let t; f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { run(true); if (f.q.value.length > 1) event('search', f.q.value); }, 350); }); f.onsubmit = (e) => e.preventDefault();
    mark(); run(true);
    api('rank?type=member&range=week').then((d) => ($('#side-rank').innerHTML = d.rows.slice(0, 5).map((m) => `<li>${esc(m.avatar || '🙂')} ${esc(m.nick)} <b>${num(m.score)}</b></li>`).join('') || '<li class="mute">이번 주 첫 활동을 기다려요.</li>')).catch(() => {});
  };
  P.collab = () => {
    const f = $('#collab-filter');
    const run = pager($('#collab-list'), $('#collab-more'), async (pg) => { const p = new URLSearchParams({ page: pg, board: 'collab' }); if (f.q.value) p.set('q', f.q.value); const d = await api('posts?' + p); return { html: d.posts.map(collabCard).join(''), more: d.more, empty: empty('아직 모집글이 없습니다.<br>같이 일 벌일 모임을 먼저 찾아보세요.', '<a class="btn" href="/write?board=collab">모집글 올리기</a>') }; });
    let t; f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => run(true), 350); }); f.onsubmit = (e) => e.preventDefault(); run(true);
  };
  P.write = async () => {
    const f = $('#post-form'); await meReady;
    if (!ME) { $('#write-gate').hidden = false; f.hidden = true; return; }
    f.club_id.insertAdjacentHTML('beforeend', ME.clubs.map((c) => `<option value="${c.id}">${esc(c.emoji)} ${esc(c.name)}</option>`).join(''));
    if (qs.get('board')) f.board.value = qs.get('board');
    const sync = () => { const b = f.board.value; $('#collab-fields').hidden = b !== 'collab'; if ((b === 'collab' || b === 'promo') && !f.club_id.value && ME.clubs[0]) f.club_id.value = ME.clubs[0].id;
      const th = $('#write-today'); th.hidden = b !== 'today'; if (b === 'today') { const q = OT.prompts[Math.floor(Date.now() / 86400000) % OT.prompts.length]; th.textContent = '오늘의 질문: ' + q; if (!f.title.value) f.title.value = q; } };
    f.board.onchange = sync; sync();
    const editId = qs.get('edit');
    if (editId) { const d = await api('posts/' + editId).catch(() => null); if (d && d.post.mine) { f.id.value = editId; f.board.value = d.post.board; f.board.disabled = true; f.club_id.disabled = true; f.title.value = d.post.title; f.body.value = d.post.body; if (d.post.board === 'collab') { $('#collab-fields').hidden = false; f.kind.value = d.post.meta.kind || f.kind.value; f.region.value = d.post.meta.region || ''; f.when.value = d.post.meta.when || ''; } } }
    f.onsubmit = (e) => { e.preventDefault(); busy($('button[type=submit]', f), async () => {
      const o = formData(f); const bodyData = { board: f.board.value, club_id: f.club_id.value, title: o.title, body: o.body, meta: { kind: o.kind, region: o.region, when: o.when } };
      const r = await api(o.id ? 'posts/' + o.id : 'posts', { body: bodyData }); const id = o.id || r.id; reward(r, '글을 올렸습니다'); setTimeout(() => (location.href = '/p/' + id), r.badges && r.badges.length ? 1800 : 800);
    }); };
  };
  P.post = async () => {
    const id = $('.post-page').dataset.post;
    const paint = async () => {
      const d = await api('posts/' + id).catch(() => null); if (!d) return;
      const p = d.post;
      $('#post-author').textContent = `${p.avatar} ${p.author}${p.level ? ' · ' + p.level : ''}`;
      $('#like-n').textContent = p.likes; if (p.liked) $('#post-like').disabled = true;
      if (p.board === 'collab') $('#post-state').innerHTML = p.meta.state === 'done' ? '<span class="chip ok">성사</span>' : '<span class="chip fire">모집 중</span>';
      if (p.mine) { $('#post-own').innerHTML = `<a class="btn line sm" href="/write?edit=${id}">고치기</a> ${p.board === 'collab' && p.meta.state !== 'done' ? '<button class="btn line sm" id="post-done">성사로 바꾸기</button> ' : ''}<button class="btn line sm danger" id="post-del">지우기</button>`;
        $('#post-del').onclick = () => { const m = modal('<h2>이 글을 지울까요?</h2><div class="btns"><button class="btn danger line" id="y">지우기</button></div>'); $('#y', m).onclick = async () => { await api('posts/' + id, { method: 'DELETE' }).catch((e) => toast(e.message)); location.href = p.board === 'collab' ? '/collab' : '/community'; }; };
        const dn = $('#post-done'); if (dn) dn.onclick = async () => { await api('posts/' + id, { body: { title: p.title, body: p.body, meta: { state: 'done' } } }); toast('성사로 바꿨습니다. 축하합니다!'); paint(); }; }
      $('#comment-n').textContent = d.comments.length;
      $('#comment-list').innerHTML = d.comments.map((c) => `<div class="comment"><p class="who">${esc(c.avatar || '🙂')} ${esc(c.author)}<span>${esc(c.level || '')} · ${ago(c.created_at)}</span>${c.mine ? ` <a href="#" class="mute small" data-del="${c.id}">지우기</a>` : ''}</p><p>${esc(c.body)}</p></div>`).join('') || '<p class="mute">첫 댓글을 남겨 보세요.</p>';
      $$('[data-del]').forEach((a) => (a.onclick = async (e) => { e.preventDefault(); await api('comments/' + a.dataset.del, { method: 'DELETE' }).catch(() => {}); paint(); }));
    };
    await meReady; paint();
    $('#post-like').onclick = (e) => { if (!ME) return (location.href = '/login?next=/p/' + id); busy(e.currentTarget, async () => { const r = await api(`posts/${id}/like`, { method: 'POST' }); $('#like-n').textContent = r.likes; e.target.closest('button').disabled = true; }); };
    const cf = $('#comment-form');
    cf.onsubmit = (e) => { e.preventDefault(); if (!ME) return (location.href = '/login?next=/p/' + id); busy($('button', cf), async () => { const r = await api(`posts/${id}/comments`, { body: { body: cf.body.value } }); cf.reset(); reward(r, '댓글을 남겼습니다'); paint(); }); };
  };
  P.ranking = async () => {
    let type = qs.get('type') === 'member' ? 'member' : 'club', range = ['week', 'month', 'all'].includes(qs.get('range')) ? qs.get('range') : 'week';
    const seg = (el, cur, set) => { $$('button', el).forEach((b) => { b.classList.toggle('on', b.dataset.v === cur); b.onclick = () => { set(b.dataset.v); $$('button', el).forEach((x) => x.classList.toggle('on', x === b)); load(); }; }); };
    const row = (r, i) => type === 'club'
      ? `<li><a href="/t/${r.id}"><span class="n">${i + 1}</span><span class="ico">${esc(r.emoji)}</span><span class="name"><b>${esc(r.name)}${r.status === 'verified' ? ' ✅' : ''}${r.founding ? ' 🚩' : ''}</b><span>${esc(r.cat || '')} · ${esc(r.region)} · ${r.tier.icon} ${esc(r.tier.name)}</span></span><span class="s">${num(r.score)}점</span></a></li>`
      : `<li><div><span class="n">${i + 1}</span><span class="ico">${esc(r.avatar || '🙂')}</span><span class="name"><b>${esc(r.nick)}</b><span>${r.level.icon} Lv.${r.level.lv} ${esc(r.level.name)}${r.club_name ? ' · ' + esc(r.club_name) : ''}</span></span><span class="s">${num(r.score)}점</span></div></li>`;
    async function load() {
      history.replaceState(null, '', `/ranking?type=${type}&range=${range}`);
      const d = await api(`rank?type=${type}&range=${range}`).catch(() => ({ rows: [] }));
      const top = d.rows.slice(0, 3), medals = ['🥇', '🥈', '🥉'];
      $('#rank-podium').innerHTML = top.length === 3 ? top.map((r, i) => `<${type === 'club' ? `a href="/t/${r.id}"` : 'div'} class="p p${i + 1}"><span class="medal">${medals[i]}</span><span class="ico">${esc(type === 'club' ? r.emoji : r.avatar || '🙂')}</span><b>${esc(type === 'club' ? r.name : r.nick)}</b><small>${num(r.score)}점</small></${type === 'club' ? 'a' : 'div'}>`).join('') : '';
      $('#rank-list').innerHTML = (top.length === 3 ? d.rows.slice(3).map((r, i) => row(r, i + 3)) : d.rows.map(row)).join('') || (d.rows.length ? '' : `<li>${empty(range === 'all' ? '아직 순위가 없습니다.' : '이 기간에는 아직 활동이 없습니다. 지금 출석하면 1위입니다.', '<button class="btn" data-attend>출석 체크</button>')}</li>`);
    }
    seg($('#rank-type'), type, (v) => (type = v)); seg($('#rank-range'), range, (v) => (range = v)); load();
    await meReady; if (ME) { const b = $('#my-rank'); b.hidden = false; b.innerHTML = `<b>${esc(ME.member.avatar)} ${esc(ME.member.nick)}</b> 님은 전체 <b>${ME.rank}위</b>, ${num(ME.member.points)}점 · ${ME.member.level.icon} ${esc(ME.member.level.name)}${ME.member.level.next ? ` · 다음 등급까지 ${num(ME.member.level.next.left)}점` : ''}`; }
  };
  const authPage = (formId, path, after) => async () => {
    const cfg = await api('auth/config').catch(() => ({}));
    $$('[data-social]').forEach((a) => { if (!cfg[a.dataset.social]) { a.classList.add('off'); a.insertAdjacentHTML('beforeend', ' <small>(준비 중)</small>'); } a.addEventListener('click', () => { store.set('ot_next', qs.get('next') || ''); event('signup_start', a.dataset.social); }); });
    if (qs.get('err')) { const e = $('#auth-err'); e.hidden = false; e.textContent = qs.get('err'); }
    await meReady; if (ME) return (location.href = '/me');
    const f = $('#' + formId);
    f.onsubmit = (e) => { e.preventDefault(); busy($('button', f), async () => { const r = await api(path, { body: formData(f) }); if (after) event('signup', 'email'); location.href = qs.get('next') || (r.welcome ? '/me?welcome=1' : '/me'); }); };
  };
  P.login = authPage('login-form', 'auth/login');
  P.join = authPage('join-form', 'auth/join', true);
  P.me = async () => {
    await meReady;
    if (!ME) { $('#me-gate').hidden = false; return; }
    const nx = store.get('ot_next'); if (nx) { store.set('ot_next', ''); if (nx.startsWith('/') && nx !== '/me') return (location.href = nx); }
    const m = ME.member; $('#me-box').hidden = false;
    $('#me-avatar').textContent = m.avatar; $('#me-nick').textContent = m.nick;
    $('#me-level').textContent = `${m.level.icon} Lv.${m.level.lv} ${m.level.name}`;
    const next = m.level.next; $('#me-next').textContent = next ? `다음 등급 "${next.name}"까지 ${num(next.left)}점` : '가장 높은 등급입니다.';
    setTimeout(() => ($('#me-bar').style.width = (next ? Math.min(100, ((m.points - m.level.min) / (next.min - m.level.min)) * 100) : 100) + '%'), 100);
    $('#me-points').textContent = num(m.points); $('#me-rank').textContent = ME.rank + '위'; $('#me-streak').textContent = m.streak + '일'; $('#me-today').textContent = ME.todayPoints;
    $('#me-clubs').innerHTML = ME.clubs.map((c) => `<a class="my-club" href="/t/${c.id}"><span class="club-ico" style="width:42px;height:42px;font-size:20px;background:${esc(c.color)}1f;border-color:${esc(c.color)}">${esc(c.emoji)}</span><span class="name"><b>${esc(c.name)}</b><br><span class="mute small">${c.role === 'owner' ? '테이블장' : '멤버'} · ${c.tier.icon} ${esc(c.tier.name)} · ${num(c.score)}점${c.status === 'pending' ? ' · 인증 확인 중' : ''}</span></span></a>`).join('') || `<p class="mute">아직 함께하는 테이블이 없습니다. <a href="/register">모임을 등록</a>하거나 <a href="/tables">마음에 드는 모임에 합류</a>해 보세요.</p>`;
    $('#me-badges').innerHTML = ME.badges.map(badgeChip).join('');
    $('#me-log').innerHTML = ME.log.map((l) => `<li><span>${esc(l.label)} <span class="mute small">${ago(l.created_at)}</span></span><b>${l.points > 0 ? '+' : ''}${l.points}</b></li>`).join('');
    const f = $('#me-form'); ['nick', 'region', 'interest', 'bio'].forEach((k) => (f[k].value = m[k] || '')); f.marketing.checked = !!m.marketing; f.avatar.value = m.avatar;
    f.club_id.insertAdjacentHTML('beforeend', ME.clubs.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')); f.club_id.value = m.club_id || '';
    const AV = ['🙂', '😎', '🤓', '🦊', '🐻', '🐰', '🐯', '🐧', '🦉', '🐳', '🌵', '🍀', '🚀', '🌙', '⭐', '🔥', '🎧', '📚', '🏃', '🎲', '🎸', '☕', '🍜', '🎨'];
    $('#avatar-pick').innerHTML = AV.map((a) => `<button type="button" class="${a === m.avatar ? 'on' : ''}">${a}</button>`).join('');
    $$('#avatar-pick button').forEach((b) => (b.onclick = () => { f.avatar.value = b.textContent; $$('#avatar-pick button').forEach((x) => x.classList.toggle('on', x === b)); }));
    f.onsubmit = (e) => { e.preventDefault(); busy($('button', f), async () => { const r = await api('me', { body: formData(f) }); reward(r, '저장했습니다'); setTimeout(() => location.reload(), 900); }); };
    $('#me-account').textContent = `${{ email: '이메일', google: '구글', kakao: '카카오' }[m.provider]} 계정${m.email ? ' · ' + m.email : ''} · ${m.created_at.slice(0, 10)} 가입`;
    if (m.provider === 'email') { $('#pw-card').hidden = false; const pf = $('#pw-form'); pf.onsubmit = (e) => { e.preventDefault(); busy($('button', pf), async () => { await api('auth/password', { body: formData(pf) }); pf.reset(); toast('비밀번호를 바꿨습니다.'); }); }; }
    $('#logout-btn').onclick = async () => { await api('auth/logout', { method: 'POST' }).catch(() => {}); location.href = '/'; };
    $('#leave-btn').onclick = () => { const md = modal('<h2>정말 탈퇴할까요?</h2><p>이메일과 로그인 정보는 바로 지워지고, 점수와 배지는 되돌릴 수 없습니다. 남긴 글은 "떠난 회원" 이름으로 남습니다.</p><div class="btns"><button class="btn danger line" id="y">탈퇴하기</button></div>'); $('#y', md).onclick = async () => { try { await api('me/leave', { method: 'POST' }); location.href = '/'; } catch (e) { closeModal(); toast(e.message); } }; };
    if (qs.get('welcome')) { modal(`<div class="badge-pop"><p class="emo">🎫</p><h2>탑승을 환영합니다</h2><p>가입 선물로 <b>50점</b>과 첫 탑승 배지를 드렸어요.<br>오늘 출석하고, 우리 모임을 테이블로 등록해 보세요.</p><div class="btns center"><a class="btn" href="/register">모임 등록하기</a><a class="btn line" href="/tables">둘러보기</a></div></div>`); history.replaceState(null, '', '/me'); event('signup', m.provider); }
  };
  P.search = () => {
    const f = $('#search-form'), out = $('#search-out'); let idx = null;
    const run = async () => {
      const q = f.q.value.trim(); if (q.length < 2) { out.innerHTML = '<p class="mute">두 글자 이상 적어 주세요.</p>'; return; }
      history.replaceState(null, '', '/search?q=' + encodeURIComponent(q)); event('search', q);
      if (!idx) idx = await fetch('/search.json').then((r) => r.json()).catch(() => []);
      const st = idx.filter((x) => (x.t + ' ' + x.d).toLowerCase().includes(q.toLowerCase())).slice(0, 12);
      const d = await api('search?q=' + encodeURIComponent(q)).catch(() => ({ clubs: [], posts: [] }));
      out.innerHTML = (d.clubs.length ? `<h2 class="sec-title sm">테이블</h2><div class="grid2">${d.clubs.map(clubCard).join('')}</div>` : '') + (d.posts.length ? `<h2 class="sec-title sm">게시글</h2><ul class="post-list">${d.posts.map(postRow).join('')}</ul>` : '')
        + (st.length ? `<h2 class="sec-title sm">가이드·사전·안내</h2><ul class="link-list">${st.map((x) => `<li><a href="${x.u}"><span class="chip">${{ page: '안내', word: '사전', faq: '질문' }[x.k]}</span>${esc(x.t)}</a></li>`).join('')}</ul>` : '') || empty('찾는 내용이 없습니다. 다른 낱말로 찾아보세요.');
    };
    f.onsubmit = (e) => { e.preventDefault(); run(); }; if (qs.get('q')) { f.q.value = qs.get('q'); run(); }
  };
  P.words = () => { const q = $('#word-q'); q.oninput = () => $$('#word-list > div').forEach((d) => (d.hidden = !d.textContent.includes(q.value.trim()))); };

  /* 놀이터 */
  P['play-test'] = () => {
    const T = OT.test, stage = $('#test-stage'); let i = 0; const score = {};
    const show = () => { const q = T.questions[i]; stage.innerHTML = `<p class="mute small">${i + 1} / ${T.questions.length}</p><div class="bar"><i style="width:${(i / T.questions.length) * 100}%"></i></div><p class="test-q">${esc(q.q)}</p><div class="test-opts">${q.a.map((a, k) => `<button data-k="${k}">${esc(a[0])}</button>`).join('')}</div>`;
      $$('.test-opts button', stage).forEach((b) => (b.onclick = () => { const t = q.a[b.dataset.k][1]; score[t] = (score[t] || 0) + 1; i++; i < T.questions.length ? show() : done(); })); };
    const done = async () => { const key = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0]; const r = T.types[key], mt = T.types[r.match];
      stage.innerHTML = `<div class="test-result"><p class="emo">${r.emoji}</p><p class="mute">우리 모임은</p><h2>${esc(r.name)}</h2><p class="lead sm" style="margin:0 auto 14px">${esc(r.line)}</p><p>${esc(r.desc)}</p><div class="answer" style="text-align:left"><b>운영 팁</b><p>${esc(r.tip)}</p></div><p class="mute">잘 맞는 모임: ${mt.emoji} ${esc(mt.name)}</p><div class="btns center"><button class="btn" data-share>결과 공유</button><button class="btn line" id="test-again">다시 하기</button><a class="btn line" href="/register">이 모임 등록하기</a></div></div>`;
      $('#test-again').onclick = () => { i = 0; Object.keys(score).forEach((k) => delete score[k]); show(); }; event('test_done', key);
      await meReady; if (ME) api('play/done', { body: { kind: 'test' } }).then((x) => reward(x)).catch(() => {}); };
    $('#test-start').onclick = show;
  };
  P['play-icebreak'] = () => { let cat = Object.keys(OT.icebreak)[0], last = '';
    $$('#ice-cat button').forEach((b) => (b.onclick = () => { cat = b.dataset.v; $$('#ice-cat button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    const draw = () => { const a = OT.icebreak[cat]; let q; do { q = a[Math.floor(Math.random() * a.length)]; } while (q === last && a.length > 1); last = q; $('#ice-q').textContent = q; event('icebreak', cat); };
    $('#ice-draw').onclick = draw; $('#ice-copy').onclick = () => navigator.clipboard.writeText($('#ice-q').textContent).then(() => toast('복사했습니다.')).catch(() => {}); };
  P['play-split'] = () => { const f = $('#split-form'), out = $('#split-out'); const n = (v) => parseInt(String(v).replace(/[^\d]/g, ''), 10) || 0;
    f.onsubmit = (e) => { e.preventDefault(); const total = n(f.total.value), people = n(f.people.value), extra = Math.min(n(f.extra.value), total), ep = Math.min(n(f.extraPeople.value), people), unit = n(f.unit.value) || 1;
      if (!total || !people) return toast('금액과 인원을 확인해 주세요.'); const up = (v) => Math.ceil(v / unit) * unit;
      const base = up((total - (ep ? extra : 0)) / people), add = ep ? up(extra / ep) : 0; const collected = base * people + add * ep;
      out.hidden = false; out.innerHTML = `<p class="bigline">한 사람 ${num(base)}원</p>${ep ? `<p>따로 나누는 ${ep}명은 <b>${num(base + add)}원</b> (기본 ${num(base)}원 + ${num(add)}원)</p>` : ''}<p class="mute">모두 걷으면 ${num(collected)}원, 남는 돈 ${num(collected - total)}원</p><button class="btn line sm" id="split-copy">결과 복사</button>`;
      $('#split-copy').onclick = () => navigator.clipboard.writeText(`[정산] 총 ${num(total)}원 / ${people}명 → 1인 ${num(base)}원${ep ? `, ${ep}명은 ${num(base + add)}원` : ''}`).then(() => toast('복사했습니다.')).catch(() => {}); event('split'); }; };
  P['play-team'] = () => { const f = $('#team-form'), out = $('#team-out');
    f.onsubmit = (e) => { e.preventDefault(); const names = f.names.value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean); const k = Math.max(2, Math.min(20, parseInt(f.n.value, 10) || 2));
      if (names.length < k) return toast('이름이 조 개수보다 적습니다.'); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
      const teams = Array.from({ length: k }, () => []); names.forEach((nm, i) => teams[i % k].push(nm));
      out.hidden = false; out.innerHTML = `<div class="teams">${teams.map((t, i) => `<div><b>${i + 1}조 (${t.length}명)</b><ul>${t.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`; event('team'); }; };
  P['play-name'] = () => { const N = OT.nameParts; $('#name-go').onclick = () => { const cat = $('#name-cat').value, w = $('#name-word').value.trim(); const back = N.back[cat] || N.back.social; const set = new Set();
      while (set.size < 8) { const b = back[Math.floor(Math.random() * back.length)]; const fr = w && Math.random() < 0.6 ? w : N.front[Math.floor(Math.random() * N.front.length)]; set.add(`${fr} ${b}`); }
      $('#name-out').innerHTML = [...set].map((x) => `<li>${esc(x)}</li>`).join(''); event('name_gen', cat); }; };
  P['play-attend'] = async () => { await meReady; if (ME) { $('#attend-streak').textContent = (ME.member.streak || 0) + '일째'; $('#attend-msg').textContent = ME.attended ? '오늘 출석을 마쳤어요. 내일 또 만나요.' : '오늘 출석 전이에요.'; } };
  P.benefits = () => { if (location.hash) event('benefit_view', location.hash.slice(1)); };

  if (P[page]) Promise.resolve().then(P[page]).catch((e) => console.error(e));

  /* ── 사진 크게 보기, 화면에 들어온 영상만 재생 ── */
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-zoom]'); if (!f) return;
    const img = $('img', f), cap = $('figcaption', f);
    let box = $('#zoom');
    if (!box) { box = document.createElement('div'); box.id = 'zoom'; box.className = 'zoom'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.innerHTML = '<button class="zoom-x" aria-label="닫기">×</button><figure><img alt=""><figcaption></figcaption></figure>'; document.body.appendChild(box); box.addEventListener('click', (ev) => { if (ev.target === box || ev.target.closest('.zoom-x')) box.hidden = true; }); }
    $('img', box).src = f.dataset.zoom; $('img', box).alt = img ? img.alt : ''; $('figcaption', box).textContent = cap ? cap.textContent : ''; box.hidden = false; $('.zoom-x', box).focus();
    event('zoom', f.dataset.zoom.split('/').pop());
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const z = $('#zoom'); if (z) z.hidden = true; } });
  const vids = $$('video[data-autoplay]');
  if (vids.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) x.target.play().catch(() => {}); else x.target.pause(); }), { threshold: 0.4 });
    vids.forEach((v) => io.observe(v));
  } else vids.forEach((v) => (v.controls = true));

  /* ── 행사 운영 화면은 ev.js 가 맡습니다 ── */
  window.OTK = { $, $$, esc, num, ago, qs, store, api, toast, modal, closeModal, reward, event, formData, busy, meReady, me: () => ME };
  if (['event', 'events', 'ticket', 'studio', 'scan', 'quote', 'sponsor', 'report', 'organize', 'play-budget', 'play-checklist', 'play-sponsor-mail'].includes(page)) {
    const s = document.createElement('script'); s.src = '/assets/js/ev.js?v=' + (OT.v || ''); s.defer = true; document.body.appendChild(s);
  }
})();
