/* 아웃테이블 행사 운영 화면 — 행사 페이지, 티켓, 입장 확인, 스튜디오, 견적, 협찬, 결산 */
(() => {
  const K = window.OTK; if (!K) return;
  const { $, $$, esc, num, qs, store, api, toast, modal, closeModal, event, busy } = K;
  const OT = window.OT || {}; const EV = OT.ev || { kinds: {}, templates: {}, needs: {}, slots: {}, wants: {} };
  const page = document.body.dataset.page;
  const won = (n) => (Number(n) ? num(n) + '원' : '무료');
  const kst = (s) => (s ? new Date(Date.parse(s) + 9 * 3600000).toISOString() : '');
  const dt = (s) => (s ? kst(s).slice(0, 16).replace('T', ' ').replace(/-/g, '.') : '');
  const md = (s) => (s ? kst(s).slice(5, 16).replace('T', ' ').replace('-', '/') : '');
  const local = (s) => (s ? kst(s).slice(0, 16) : '');
  const kindName = (k) => (EV.kinds[k] || EV.kinds.etc || ['행사', '🎫']);
  const form = (f) => { const o = {}; new FormData(f).forEach((v, k) => { if (o[k] !== undefined) { o[k] = [].concat(o[k], v); } else o[k] = v; }); $$('input[type=checkbox]:not([value])', f).forEach((c) => (o[c.name] = c.checked)); $$('input[type=checkbox][value]', f).forEach((c) => { if (!(c.name in o)) o[c.name] = []; else if (!Array.isArray(o[c.name])) o[c.name] = [o[c.name]]; }); return o; };
  const copy = (t, msg = '복사했습니다.') => navigator.clipboard.writeText(t).then(() => toast(msg)).catch(() => prompt('복사해서 쓰세요', t));
  const STATUS = { draft: ['준비 중', 'mute'], open: ['신청 받는 중', 'ok'], closed: ['마감', ''] };
  const OST = { pending: ['입금 대기', 'gold'], paid: ['입금 완료', 'ok'], cancelled: ['취소', 'mute'] };
  const mine = (key) => { try { return JSON.parse(store.get(key) || '[]'); } catch { return []; } };
  const remember = (key, item, id) => { const a = mine(key).filter((x) => x[id] !== item[id]); a.unshift(item); store.set(key, JSON.stringify(a.slice(0, 20))); };

  /* ── 외부 스크립트 (QR 만들기·읽기) ── */
  const loaded = {};
  const load = (src) => (loaded[src] = loaded[src] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('스크립트를 불러오지 못했습니다.')); document.head.appendChild(s); }));
  async function qrSvg(text, ecc = 'M') {
    await load('/assets/js/vendor/qrcode.js');
    const q = window.qrcode(0, ecc); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  const P = {};

  /* ══════════ 행사 페이지 /e/<id> ══════════ */
  P.event = async () => {
    const root = $('.ev-page'); if (!root) return;
    const id = root.dataset.event; const f = $('#ev-buy');
    let d; try { d = await api('ev/events/' + id); } catch { return; }
    const items = Object.fromEntries(d.items.map((i) => [i.id, i]));
    const qty = {};
    if (d.manage) root.insertAdjacentHTML('afterbegin', `<p class="note-box ev-mgr">이 행사의 운영자입니다. <a class="btn sm" href="/studio#/e/${id}">운영 화면 열기</a></p>`);
    const label = d.event.roster_label || '명단';
    $$('.ev-item', f).forEach((li) => {
      const it = items[li.dataset.item]; if (!it) return;
      const ctl = $('.ev-item-ctl', li);
      if (it.state !== 'on') { ctl.innerHTML = `<span class="chip ${it.state === 'soldout' ? 'fire' : ''}">${{ soldout: '매진', soon: '판매 전' + (it.sale_start ? ` · ${md(it.sale_start)}부터` : ''), ended: '판매 끝', off: '판매 안 함' }[it.state]}</span>`; return; }
      qty[it.id] = 0;
      const span = $('[data-qty]', li);
      const max = Math.min(it.per_max || 4, it.left ?? 99);
      $('[data-plus]', li).onclick = () => { if (qty[it.id] >= max) return toast(`한 사람이 ${max}개까지 신청할 수 있습니다.`); qty[it.id]++; span.textContent = qty[it.id]; sum(); };
      $('[data-minus]', li).onclick = () => { if (qty[it.id] <= 0) return; qty[it.id]--; span.textContent = qty[it.id]; sum(); };
    });
    function sum() {
      let t = 0, n = 0, rosterNote = false;
      for (const [iid, q] of Object.entries(qty)) { if (!q) continue; const it = items[iid]; t += it.price * q; n += q; if (it.roster_price != null || it.roster_only) rosterNote = true; }
      $('#ev-total').innerHTML = n ? `${won(t)}${rosterNote ? `<small class="mute"> · ${esc(label)}면 확인 뒤 바뀔 수 있어요</small>` : ''}` : '0원';
      $('#ev-buyer').hidden = !n; $('#payer-row').hidden = !t;
    }
    if (d.event.ask_sid && d.hasRoster) $('#ev-buyer').insertAdjacentHTML('afterbegin', `<p class="note-box small">${esc(label)} 명단과 학번·이름이 같으면 ${esc(label)} 전용 티켓과 할인가가 적용됩니다.</p>`);
    f.onsubmit = (e) => {
      e.preventDefault();
      const lines = [];
      for (const li of $$('.ev-item', f)) { const iid = li.dataset.item; if (!qty[iid]) continue; const sel = $('[data-opt]', li); if (sel && !sel.value) return toast(`${items[iid].name}: 옵션을 골라 주세요.`); lines.push({ item_id: iid, option: sel ? sel.value : '', qty: qty[iid] }); }
      if (!lines.length) return toast('티켓이나 상품을 골라 주세요.');
      const b = form(f);
      busy($('#ev-go'), async () => {
        const r = await api(`ev/events/${id}/order`, { body: { ...b, lines } });
        remember('ot_tickets', { c: r.code, k: r.k, t: d.event.title, at: Date.now() }, 'c');
        event('ev_order', id);
        const url = `/ticket?c=${r.code}&k=${r.k}`;
        if (r.status === 'paid') { location.href = url; return; }
        modal(`<div class="ev-done"><p class="emo">🧾</p><h2>신청을 받았습니다</h2>${r.roster_ok ? `<p class="chip ok">${esc(label)} 확인됨</p>` : ''}
          <p>아래 계좌로 <b>${dt(r.expires_at)}</b>까지 입금해 주세요. 기한이 지나면 자동으로 취소됩니다.</p>
          <dl class="facts ev-bank"><dt>금액</dt><dd><b>${num(r.total)}원</b></dd><dt>은행</dt><dd>${esc(r.bank)}</dd><dt>계좌</dt><dd>${esc(r.account)} <button class="btn sm line" id="cp-acc" type="button">복사</button></dd><dt>예금주</dt><dd>${esc(r.holder || '')}</dd><dt>입금자명</dt><dd><b>${esc(r.payer)}</b></dd></dl>
          <p class="mute small">주문 코드 <b>${r.code}</b> · 입금이 확인되면 티켓 화면에 QR이 열립니다. 아래 주소를 꼭 저장해 두세요.</p>
          <div class="btns center"><a class="btn lg" href="${url}">내 티켓 화면 열기</a><button class="btn line" id="cp-url" type="button">티켓 주소 복사</button></div></div>`);
        $('#cp-acc').onclick = () => copy(`${r.bank} ${r.account}`, '계좌를 복사했습니다.');
        $('#cp-url').onclick = () => copy(location.origin + url, '티켓 주소를 복사했습니다.');
      });
    };
  };

  /* ══════════ 행사 목록 /events ══════════ */
  P.events = () => {
    const f = $('#ev-filter'), list = $('#ev-list');
    f.kind.value = qs.get('kind') || ''; f.q.value = qs.get('q') || '';
    $$('#ev-kinds a').forEach((a) => { a.classList.toggle('on', a.dataset.kind === f.kind.value); a.onclick = (e) => { e.preventDefault(); f.kind.value = f.kind.value === a.dataset.kind ? '' : a.dataset.kind; $$('#ev-kinds a').forEach((x) => x.classList.toggle('on', x.dataset.kind === f.kind.value)); load(); }; });
    let t; f.q.oninput = () => { clearTimeout(t); t = setTimeout(load, 300); }; f.onsubmit = (e) => { e.preventDefault(); load(); };
    async function load() {
      const p = new URLSearchParams(); if (f.kind.value) p.set('kind', f.kind.value); if (f.q.value.trim()) p.set('q', f.q.value.trim());
      history.replaceState(null, '', '/events' + (p.toString() ? '?' + p : ''));
      const d = await api('ev/events?' + p).catch(() => ({ events: [] }));
      list.innerHTML = d.events.length ? d.events.map(card).join('') : `<div class="empty"><p>지금 신청을 받는 행사가 없습니다.</p><p><a class="btn" href="/studio#/new">우리 행사 열기</a></p></div>`;
    }
    load();
  };
  const card = (e) => `<a class="card ev-card" href="/e/${e.id}" style="--c:${esc(e.color)}"><span class="ev-card-emo">${esc(e.emoji)}</span><div><p class="chips"><span class="chip">${esc(e.kindName || kindName(e.kind)[0])}</span>${e.featured ? '<span class="chip gold">추천</span>' : ''}</p><h3>${esc(e.title)}</h3><p class="mute small">${esc(e.org)}${e.start_at ? ' · ' + dt(e.start_at) : ''}${e.place ? ' · ' + esc(e.place) : ''}</p>${e.min_price != null ? `<p class="ev-price">${e.min_price ? num(e.min_price) + '원부터' : '무료 티켓'}${e.goods_n ? ' · 굿즈 ' + e.goods_n + '종' : ''}</p>` : e.goods_n ? `<p class="ev-price">굿즈 ${e.goods_n}종</p>` : ''}</div></a>`;

  /* ══════════ 내 티켓 /ticket ══════════ */
  P.ticket = async () => {
    const root = $('#ticket');
    const c = qs.get('c'), k = qs.get('k');
    if (!c || !k) {
      const f = $('#ticket-find');
      f.onsubmit = (e) => { e.preventDefault(); busy($('button', f), async () => { const r = await api('ev/ticket/find', { body: form(f) }); location.href = `/ticket?c=${r.code}&k=${r.k}`; }); };
      const saved = mine('ot_tickets');
      if (saved.length) root.insertAdjacentHTML('beforeend', `<div class="card"><h2>이 기기에서 신청한 티켓</h2><ul class="link-list">${saved.map((x) => `<li><a href="/ticket?c=${esc(x.c)}&k=${esc(x.k)}">${esc(x.t)} <span class="mute small">· ${esc(x.c)}</span></a></li>`).join('')}</ul></div>`);
      return;
    }
    let d, offset = 0, timer = null;
    async function fetchIt() { d = await api(`ev/ticket?c=${encodeURIComponent(c)}&k=${encodeURIComponent(k)}`); offset = d.serverNow - Date.now(); }
    try { await fetchIt(); } catch (e) { root.innerHTML = `<div class="card"><h1 class="h-page">티켓을 찾을 수 없습니다</h1><p>${esc(e.message)}</p><a class="btn" href="/ticket">주문 코드로 찾기</a></div>`; return; }
    remember('ot_tickets', { c: d.order.code, k, t: d.event.title, at: Date.now() }, 'c');
    async function paint() {
      const o = d.order, e = d.event;
      const head = `<header class="tk-head" style="--c:${esc(e.color)}"><span class="ev-card-emo">${esc(e.emoji)}</span><div><p class="mute small">${esc(e.org)}</p><h1>${esc(e.title)}</h1><p class="small">${e.start_at ? dt(e.start_at) : ''}${e.place ? ' · ' + esc(e.place) : ''}</p></div></header>`;
      const lines = `<ul class="tk-lines">${d.lines.map((l) => `<li><span>${esc(l.name)}${l.option ? ` · ${esc(l.option)}` : ''} × ${l.qty}</span><b>${won(l.price * l.qty)}</b></li>`).join('')}<li class="sum"><span>합계</span><b>${won(o.total)}</b></li></ul>`;
      let bodyH = '';
      if (o.status === 'pending') bodyH = `<div class="card tk-pay"><p class="chip gold">입금 대기</p><h2>${dt(o.expires_at)}까지 입금해 주세요</h2><dl class="facts ev-bank"><dt>금액</dt><dd><b>${num(o.total)}원</b></dd><dt>은행</dt><dd>${esc(e.bank)}</dd><dt>계좌</dt><dd>${esc(e.account)} <button class="btn sm line" id="cp-acc">복사</button></dd><dt>예금주</dt><dd>${esc(e.holder || '')}</dd><dt>입금자명</dt><dd><b>${esc(o.payer)}</b></dd></dl><p class="mute small">주최 측이 입금을 확인하면 이 화면에 QR이 열립니다. 이 주소를 저장해 두세요.</p><div class="btns"><button class="btn line sm" id="tk-reload">입금 확인됐는지 다시 보기</button><button class="btn line sm danger" id="tk-cancel">신청 취소</button></div></div>`;
      else if (o.status === 'cancelled') bodyH = `<div class="card"><p class="chip mute">취소된 주문</p><p>입금 기한이 지났거나 취소된 주문입니다. 다시 신청하려면 행사 페이지로 가 주세요.</p><a class="btn" href="/e/${e.id}">행사 페이지</a></div>`;
      else bodyH = `${o.refund_req ? '<p class="note-box">환불 요청을 보냈습니다. 주최 측이 확인한 뒤 처리합니다.</p>' : ''}<div class="tk-passes">${d.passes.map((p) => `<div class="tk-pass ${p.used_at ? 'used' : ''}" data-pass="${p.id}"><p class="chip ${p.kind === 'goods' ? 'gold' : 'teal'}">${p.kind === 'goods' ? '굿즈 교환권' : '입장권'}</p><h2>${esc(p.label)}</h2>${p.used_at ? `<div class="tk-used">✓ ${p.kind === 'goods' ? '수령' : '입장'} 완료<br><small>${dt(p.used_at)}</small></div>` : '<div class="tk-qr" aria-label="입장 QR"></div><div class="tk-bar"><i></i></div><p class="mute small">QR은 20초마다 바뀝니다. 캡처한 화면은 쓸 수 없어요.</p>'}</div>`).join('')}</div>
        <p class="center small">휴대폰을 열 수 없으면 주문 코드 <b class="tk-code">${o.code}</b> 를 스태프에게 말해 주세요.</p>
        ${o.refund_req ? '' : `<p class="center"><button class="btn line sm" id="tk-cancel">환불 요청</button></p>`}`;
      root.innerHTML = `${head}<div class="tk-who"><span>${esc(o.name)}</span><span class="chip ${OST[o.status][1]}">${OST[o.status][0]}</span>${o.roster_ok ? `<span class="chip teal">${esc(e.roster_label || '명단')} 확인</span>` : ''}</div>${bodyH}<details class="card"><summary>주문 내역 · ${o.code}</summary>${lines}${e.refund ? `<h3>취소·환불 안내</h3><p class="small">${esc(e.refund)}</p>` : ''}</details><p class="center small"><a href="/e/${e.id}">행사 페이지</a> · <a href="/ticket">다른 티켓 찾기</a></p>`;
      const ca = $('#cp-acc'); if (ca) ca.onclick = () => copy(`${e.bank} ${e.account}`, '계좌를 복사했습니다.');
      const rl = $('#tk-reload'); if (rl) rl.onclick = () => busy(rl, async () => { await fetchIt(); paint(); if (d.order.status === 'pending') toast('아직 입금 확인 전입니다.'); });
      const cn = $('#tk-cancel'); if (cn) cn.onclick = () => { if (!confirm(o.status === 'pending' ? '신청을 취소할까요?' : '주최 측에 환불을 요청할까요? 환불은 주최 측이 직접 처리합니다.')) return; busy(cn, async () => { await api('ev/ticket/cancel', { body: { code: c, k } }); await fetchIt(); paint(); toast('처리했습니다.'); }); };
      if (o.status === 'paid' && d.passes.some((p) => !p.used_at)) spin();
    }
    async function spin() {
      clearInterval(timer);
      const draw = async () => {
        const t = Date.now() + offset, w = Math.floor(t / 1000 / d.winSec), idx = w - d.win;
        if (idx > 4 || idx < 0) { clearInterval(timer); try { await fetchIt(); } catch {} return paint(); }
        for (const p of d.passes) {
          if (p.used_at || !p.tokens) continue;
          const box = $(`.tk-pass[data-pass="${p.id}"] .tk-qr`); if (!box) continue;
          if (box.dataset.w !== String(w)) { box.innerHTML = await qrSvg(p.tokens[idx], 'L'); box.dataset.w = w; }
          const bar = $(`.tk-pass[data-pass="${p.id}"] .tk-bar i`); if (bar) bar.style.width = (100 - ((t / 1000) % d.winSec) / d.winSec * 100) + '%';
        }
      };
      await draw(); timer = setInterval(draw, 500);
    }
    try { await navigator.wakeLock?.request('screen'); } catch {}
    paint();
  };

  /* ══════════ 입장·수령 확인 (스캐너) ══════════ */
  function scanner(box, auth, onDone) {
    box.innerHTML = `<div class="sc-cam"><video playsinline muted></video><div class="sc-frame"></div><div class="sc-res" hidden></div><button class="btn lg sc-start">카메라 켜기</button></div>
      <form class="sc-manual"><input name="code" placeholder="주문 코드 6자리 또는 QR 내용" autocomplete="off" autocapitalize="characters"><button class="btn">확인</button></form><div class="sc-order"></div><ul class="sc-log"></ul>`;
    const video = $('video', box), res = $('.sc-res', box), logEl = $('.sc-log', box), ordEl = $('.sc-order', box);
    let stream = null, busyScan = false, last = '', lastAt = 0, detector = null, canvas = null, ctx = null, stop = false;
    const show = (r) => {
      const good = r.result === 'ok', warn = r.result === 'already';
      res.hidden = false; res.className = 'sc-res ' + (good ? 'ok' : warn ? 'warn' : 'bad');
      res.innerHTML = `<b>${good ? '✓ ' : warn ? '! ' : '✕ '}${esc(r.msg || '')}</b>${r.label ? `<span>${esc(r.label)}</span>` : ''}${r.name ? `<span>${esc(r.name)} ${esc(r.sid || '')}${r.roster_ok ? ' · 명단 확인' : ''}</span>` : ''}${r.count ? `<small>${r.count.used} / ${r.count.n}</small>` : ''}${r.at ? `<small>${dt(r.at)} · ${esc(r.by || '')}</small>` : ''}`;
      try { navigator.vibrate?.(good ? 80 : [60, 60, 60]); } catch {}
      logEl.insertAdjacentHTML('afterbegin', `<li class="${good ? 'ok' : warn ? 'warn' : 'bad'}"><time>${new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time> ${esc(r.msg || '')} ${r.label ? '· ' + esc(r.label) : ''} ${r.name ? '· ' + esc(r.name) : ''}</li>`);
      clearTimeout(show.t); show.t = setTimeout(() => (res.hidden = true), 2600);
      if (onDone) onDone(r);
    };
    async function send(payload, manual = false) {
      if (busyScan) return; busyScan = true;
      try {
        const r = await api('ev/scan', { body: { ...auth, payload, manual } });
        if (r.result === 'order') {
          ordEl.innerHTML = `<div class="card"><p><b>${esc(r.order.name)}</b> ${esc(r.order.sid)} · 주문 ${esc(r.order.code)} <span class="chip ${OST[r.order.status][1]}">${OST[r.order.status][0]}</span></p>${r.passes.length ? `<ul class="sc-passes">${r.passes.map((p) => `<li><span>${esc(p.label)}</span>${p.used_at ? `<span class="chip mute">${p.kind === 'goods' ? '수령' : '입장'} ${md(p.used_at)}</span>` : `<button class="btn sm" data-pass="${p.id}">${p.kind === 'goods' ? '수령 처리' : '입장 처리'}</button>`}</li>`).join('')}</ul>` : '<p class="mute">발급된 티켓이 없습니다. 입금 확인 전일 수 있어요.</p>'}</div>`;
          $$('[data-pass]', ordEl).forEach((b) => (b.onclick = async () => { busyScan = false; await send(b.dataset.pass, true); b.replaceWith(Object.assign(document.createElement('span'), { className: 'chip ok', textContent: '처리됨' })); }));
        } else show(r);
      } catch (e) { show({ result: 'bad', msg: e.message }); }
      finally { setTimeout(() => (busyScan = false), 700); }
    }
    $('.sc-manual', box).onsubmit = (e) => { e.preventDefault(); const v = e.target.code.value.trim(); if (!v) return; send(/^[a-z0-9]{6}$/i.test(v) ? v.toUpperCase() : v); e.target.reset(); };
    async function tick() {
      if (stop || !stream) return;
      if (video.readyState >= 2 && !busyScan) {
        let val = null;
        try {
          if (detector) { const c = await detector.detect(video); val = c[0]?.rawValue || null; }
          else { const w = video.videoWidth, h = video.videoHeight; if (w) { const s = Math.min(1, 640 / w); canvas.width = w * s; canvas.height = h * s; ctx.drawImage(video, 0, 0, canvas.width, canvas.height); const img = ctx.getImageData(0, 0, canvas.width, canvas.height); const q = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' }); val = q?.data || null; } }
        } catch {}
        if (val && !(val === last && Date.now() - lastAt < 4000)) { last = val; lastAt = Date.now(); send(val); }
      }
      requestAnimationFrame(() => setTimeout(tick, 120));
    }
    $('.sc-start', box).onclick = async (e) => {
      const b = e.currentTarget;
      try {
        if ('BarcodeDetector' in window) { try { const f = await window.BarcodeDetector.getSupportedFormats(); if (f.includes('qr_code')) detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch {} }
        if (!detector) { await load('/assets/js/vendor/jsqr.js'); canvas = document.createElement('canvas'); ctx = canvas.getContext('2d', { willReadFrequently: true }); }
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        video.srcObject = stream; await video.play(); b.hidden = true; box.classList.add('on'); tick();
      } catch (err) { toast(err.name === 'NotAllowedError' ? '카메라 권한을 허용해 주세요. 주문 코드로도 확인할 수 있습니다.' : '카메라를 켜지 못했습니다. 주문 코드로 확인해 주세요.'); }
    };
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); };
  }

  P.scan = async () => {
    const root = $('#scan'); const e = qs.get('e'), k = qs.get('k');
    if (!e) { root.innerHTML = '<div class="card"><p>운영자에게 받은 스태프 링크로 들어와 주세요.</p></div>'; return; }
    let info; try { info = await api('ev/scan/info', { body: { e, k } }); } catch (err) { root.innerHTML = `<div class="card"><h1 class="h-page">들어갈 수 없습니다</h1><p>${esc(err.message)}</p></div>`; return; }
    const cnt = (c) => c.map((x) => `<span>${x.kind === 'goods' ? '굿즈 수령' : '입장'} <b>${num(x.used)}</b> / ${num(x.n)}</span>`).join('');
    root.innerHTML = `<header class="sc-head"><span class="ev-card-emo">${esc(info.event.emoji)}</span><div><p class="mute small">${esc(info.event.org)} · 스태프 화면</p><h1>${esc(info.event.title)}</h1><p class="sc-cnt">${cnt(info.counts)}</p></div></header><div id="sc-box"></div><p class="mute small">이 화면 주소를 다른 사람에게 넘기지 마세요. 운영자가 링크를 바꾸면 이 화면은 더 쓸 수 없습니다.</p>`;
    scanner($('#sc-box'), { e, k }, async (r) => { if (r.result === 'ok') { const x = await api('ev/scan/info', { body: { e, k } }).catch(() => null); if (x) $('.sc-cnt').innerHTML = cnt(x.counts); } });
  };

  /* ══════════ 견적 /quote ══════════ */
  P.quote = async () => {
    const f = $('#quote-form'), view = $('#quote-view');
    const q = qs.get('q'), k = qs.get('k');
    const need = qs.get('need'); if (need) $$(`[name=needs][value="${need}"]`, f).forEach((c) => (c.checked = true));
    const saved = mine('ot_quotes');
    if (saved.length && !q) f.insertAdjacentHTML('beforebegin', `<div class="card"><h2>이 기기에서 요청한 견적</h2><ul class="link-list">${saved.map((x) => `<li><a href="/quote?q=${esc(x.id)}&k=${esc(x.k)}">${esc(x.org)} <span class="mute small">· ${esc(x.at)}</span></a></li>`).join('')}</ul></div>`);
    f.onsubmit = (e) => {
      e.preventDefault(); const b = form(f);
      if (!b.needs.length) return toast('필요한 것을 하나 이상 골라 주세요.');
      busy($('button.btn', f), async () => { const r = await api('ev/quote', { body: b }); remember('ot_quotes', { id: r.id, k: r.key, org: b.org, at: new Date().toLocaleDateString('ko-KR') }, 'id'); event('quote', b.kind); location.href = `/quote?q=${r.id}&k=${r.key}`; });
    };
    if (!q) return;
    f.hidden = true; view.hidden = false;
    const QS = { new: ['접수됨 · 견적을 모으는 중', 'gold'], sent: ['견적 도착', 'teal'], chosen: ['견적을 골랐습니다', 'ok'], done: ['진행 완료', 'ok'], cancelled: ['취소됨', 'mute'] };
    async function paint() {
      let d; try { d = await api(`ev/quote/${q}?k=${encodeURIComponent(k || '')}`); } catch (err) { view.innerHTML = `<div class="card"><p>${esc(err.message)}</p></div>`; return; }
      const x = d.quote, st = QS[x.status] || [x.status, ''];
      view.innerHTML = `<div class="card"><p class="chip ${st[1]}">${st[0]}</p><h2>${esc(x.org)} · ${esc(kindName(x.kind)[0])} ${num(x.people)}명</h2><dl class="facts"><dt>필요한 것</dt><dd>${x.needNames.map(esc).join(', ')}</dd>${x.date_from ? `<dt>날짜</dt><dd>${esc(x.date_from)}${x.date_to ? ' ~ ' + esc(x.date_to) : ''}</dd>` : ''}${x.region ? `<dt>지역</dt><dd>${esc(x.region)}</dd>` : ''}${x.budget ? `<dt>예산</dt><dd>${esc(x.budget)}</dd>` : ''}</dl>${x.body ? `<p class="small">${esc(x.body)}</p>` : ''}<p class="mute small">이 화면 주소를 저장해 두면 언제든 견적을 다시 볼 수 있습니다.</p></div>
      ${d.options.length ? `<h2 class="sec-title sm">받은 견적 ${d.options.length}건</h2><div class="qo-list">${d.options.map((o) => `<div class="card qo ${x.chosen === o.id ? 'on' : ''}"><div class="qo-head"><h3>${esc(o.vendor)}</h3>${o.title ? `<p class="mute small">${esc(o.title)}</p>` : ''}</div>${o.items ? `<p class="small pre">${esc(o.items)}</p>` : ''}<dl class="qo-money"><dt>공급가</dt><dd>${num(o.supply)}원</dd><dt>아웃테이블 수수료</dt><dd>${num(o.fee)}원</dd><dt>합계</dt><dd><b>${num(o.total)}원</b>${x.people ? `<small> · 1인 ${num(Math.ceil(o.total / x.people))}원</small>` : ''}</dd></dl>${o.note ? `<p class="mute small">${esc(o.note)}</p>` : ''}${o.valid_until ? `<p class="mute small">${esc(o.valid_until)}까지 유효</p>` : ''}${['sent', 'new'].includes(x.status) ? `<button class="btn" data-choose="${o.id}">이 견적으로 진행</button>` : x.chosen === o.id ? '<p class="chip ok">고른 견적</p>' : ''}</div>`).join('')}</div>` : '<div class="card"><p>견적을 모으고 있습니다. 보통 영업일 2~3일 안에 이 화면과 남긴 연락처로 알려 드립니다.</p></div>'}
      ${['new', 'sent'].includes(x.status) ? '<p class="center"><button class="btn line sm danger" id="q-cancel">요청 취소</button></p>' : ''}<p class="center"><a href="/quote">새 견적 요청</a></p>`;
      $$('[data-choose]', view).forEach((b) => (b.onclick = () => { if (!confirm('이 견적으로 진행할까요? 운영팀이 예약과 결제를 안내해 드립니다.')) return; busy(b, async () => { await api(`ev/quote/${q}/choose`, { body: { option_id: b.dataset.choose, k } }); toast('견적을 골랐습니다. 곧 연락드릴게요.'); paint(); }); }));
      const c = $('#q-cancel'); if (c) c.onclick = () => { if (confirm('견적 요청을 취소할까요?')) busy(c, async () => { await api(`ev/quote/${q}/cancel`, { body: { k } }); paint(); }); };
    }
    paint();
  };

  /* ══════════ 협찬 보드 /sponsor ══════════ */
  P.sponsor = async () => {
    const list = $('#sp-list'); let d, tab = location.hash === '#offers' ? 'offers' : 'events';
    try { d = await api('ev/sponsor'); } catch { list.innerHTML = '<p class="mute">불러오지 못했습니다.</p>'; return; }
    const chips = (arr, map) => (arr || []).map((s) => `<span class="chip">${esc(map[s] || s)}</span>`).join('');
    const evCard = (e) => { const s = e.sponsor || {}; return `<div class="card sp-card"><div class="sp-top"><span class="ev-card-emo">${esc(e.emoji)}</span><div><p class="chips"><span class="chip">${esc(e.kindName)}</span>${e.status === 'draft' ? '<span class="chip mute">준비 중</span>' : ''}</p><h3>${esc(e.title)}</h3><p class="mute small">${esc(e.org)}${e.start_at ? ' · ' + dt(e.start_at) : ''}${e.place ? ' · ' + esc(e.place) : ''}</p></div></div>
      <dl class="facts">${s.people ? `<dt>예상 인원</dt><dd>${num(s.people)}명</dd>` : ''}${s.audience ? `<dt>참가자</dt><dd>${esc(s.audience)}</dd>` : ''}${s.channels ? `<dt>알리는 곳</dt><dd>${esc(s.channels)}</dd>` : ''}</dl>
      ${s.slots?.length ? `<p class="small"><b>드릴 수 있는 것</b></p><p class="chips">${chips(s.slots, d.slots)}</p>` : ''}${s.wants?.length ? `<p class="small"><b>받고 싶은 것</b></p><p class="chips">${chips(s.wants, d.wants)}</p>` : ''}${s.note ? `<p class="small">${esc(s.note)}</p>` : ''}
      <div class="sp-record"><span>아웃테이블 집계</span>${e.record.events ? `<b>지난 행사 ${e.record.events}회 · 티켓 ${num(e.record.tickets)}장 · 실제 입장 ${num(e.record.checkins)}명</b>` : '<b>첫 행사입니다</b>'}</div>
      <div class="btns"><button class="btn sm" data-propose="${e.id}">협찬 제안하기</button>${e.status === 'open' ? `<a class="btn sm line" href="/e/${e.id}">행사 페이지</a>` : ''}</div></div>`; };
    const ofCard = (o) => `<div class="card sp-card"><p class="chips"><span class="chip gold">${esc(d.wants[o.kind] || '협찬')}</span>${o.region ? `<span class="chip">${esc(o.region)}</span>` : ''}</p><h3>${esc(o.title)}</h3><p class="mute small">${esc(o.brand)}${o.url ? ` · <a href="${esc(o.url)}" target="_blank" rel="noopener nofollow">사이트</a>` : ''}</p>${o.offer ? `<p class="small"><b>드리는 것</b> ${esc(o.offer)}</p>` : ''}${o.want ? `<p class="small"><b>바라는 것</b> ${esc(o.want)}</p>` : ''}${o.target ? `<p class="small"><b>찾는 행사</b> ${esc(o.target)}</p>` : ''}<button class="btn sm" data-apply-offer="${o.id}">우리 행사로 신청</button></div>`;
    function paint() {
      $$('#sp-tab button').forEach((b) => b.classList.toggle('on', b.dataset.v === tab));
      const arr = tab === 'events' ? d.events : d.offers;
      list.innerHTML = arr.length ? arr.map(tab === 'events' ? evCard : ofCard).join('') : `<div class="empty">${tab === 'events' ? '<p>아직 협찬을 받는 행사가 없습니다.</p><p><a class="btn" href="/studio">우리 행사 카드 올리기</a></p>' : '<p>아직 올라온 브랜드 제안이 없습니다.</p>'}</div>`;
      $$('[data-propose]', list).forEach((b) => (b.onclick = () => propose(d.events.find((x) => x.id === b.dataset.propose))));
      $$('[data-apply-offer]', list).forEach((b) => (b.onclick = () => applyOffer(d.offers.find((x) => x.id === b.dataset.applyOffer))));
    }
    $$('#sp-tab button').forEach((b) => (b.onclick = () => { tab = b.dataset.v; history.replaceState(null, '', tab === 'offers' ? '#offers' : location.pathname); paint(); }));
    paint();
    const agree = '<label class="check"><input type="checkbox" name="agree" required> <span>제안 전달을 위한 개인정보 수집·이용에 동의합니다. <a href="/privacy" target="_blank">내용 보기</a></span></label>';
    function propose(e) {
      const m = modal(`<h2>${esc(e.title)}에 협찬 제안</h2><form class="form"><div class="row2"><label>브랜드·회사<input name="brand" maxlength="40" required></label><label>담당자<input name="contact_name" maxlength="30"></label></div><label>연락처 <span class="hint">행사 측이 수락하면 전달됩니다</span><input name="contact" maxlength="80" required></label><label>제안 내용<textarea name="message" rows="5" maxlength="1500" required placeholder="예: 참가자 200명에게 음료 1캔씩, 부스 운영과 SNS 게시물 1회를 바랍니다."></textarea></label>${agree}<button class="btn lg">제안 보내기</button></form>`);
      $('form', m).onsubmit = (ev) => { ev.preventDefault(); busy($('button', ev.target), async () => { await api('ev/sponsor/propose', { body: { ...form(ev.target), event_id: e.id } }); closeModal(); toast('제안을 보냈습니다. 행사 측이 수락하면 연락이 갑니다.'); event('sp_propose', e.id); }); };
    }
    async function applyOffer(o) {
      await K.meReady; if (!K.me()) { location.href = '/login?next=' + encodeURIComponent('/sponsor#offers'); return; }
      const my = await api('ev/my').catch(() => ({ events: [] }));
      const evs = my.events.filter((x) => x.status !== 'closed');
      if (!evs.length) { modal(`<h2>먼저 행사를 만들어 주세요</h2><p>브랜드 제안에 신청하려면 신청할 행사가 있어야 합니다.</p><a class="btn" href="/studio#/new">행사 만들기</a>`); return; }
      const m = modal(`<h2>${esc(o.brand)} · ${esc(o.title)}</h2><form class="form"><label>신청할 행사<select name="event_id">${evs.map((x) => `<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select></label><label>하고 싶은 말<textarea name="message" rows="4" maxlength="1500" placeholder="예: 3월 새터 250명, 1박 2일. 레크리에이션 시간에 샘플링 가능합니다."></textarea></label><p class="mute small">행사의 협찬 카드와 아웃테이블 집계 숫자가 브랜드에 함께 전달됩니다.</p><button class="btn lg">신청하기</button></form>`);
      $('form', m).onsubmit = (ev) => { ev.preventDefault(); busy($('button', ev.target), async () => { await api('ev/sponsor/apply', { body: { ...form(ev.target), offer_id: o.id } }); closeModal(); toast('신청했습니다. 운영팀이 브랜드에 전달합니다.'); }); };
    }
    $('#offer-new').onclick = () => {
      const m = modal(`<h2>브랜드 협찬 제안 올리기</h2><form class="form"><div class="row2"><label>브랜드·회사<input name="brand" maxlength="40" required></label><label>제안 종류<select name="kind">${Object.entries(d.wants).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label></div><label>제안 제목<input name="title" maxlength="80" required placeholder="예: 봄 축제 음료 1,000캔 협찬"></label><label>드리는 것<textarea name="offer" rows="3" maxlength="1500"></textarea></label><label>바라는 것<textarea name="want" rows="2" maxlength="600" placeholder="예: 부스 운영, SNS 게시물 1회, 참가자 설문"></textarea></label><div class="row2"><label>찾는 행사<input name="target" maxlength="200" placeholder="예: 수도권 대학 축제, 300명 이상"></label><label>지역<input name="region" maxlength="40"></label></div><label>사이트 <span class="hint">선택</span><input name="url" type="url" maxlength="200"></label><div class="row2"><label>담당자<input name="contact_name" maxlength="30"></label><label>연락처<input name="contact" maxlength="80" required></label></div>${agree}<p class="mute small">운영팀이 확인한 뒤 보드에 공개합니다. 연락처는 공개하지 않습니다.</p><button class="btn lg">올리기</button></form>`);
      $('form', m).onsubmit = (ev) => { ev.preventDefault(); busy($('button', ev.target), async () => { await api('ev/sponsor/offer', { body: form(ev.target) }); closeModal(); toast('접수했습니다. 확인 뒤 보드에 올라갑니다.'); event('sp_offer'); }); };
    };
  };

  /* ══════════ 결산 공개 /report ══════════ */
  const reportHtml = (r, opts = {}) => {
    const t = r.totals, e = r.event;
    const ins = r.ledger.filter((x) => x.kind === 'in'), outs = r.ledger.filter((x) => x.kind === 'out');
    const rows = (a, del) => a.map((x) => `<tr><td>${esc(x.cat || '')}</td><td>${esc(x.label)}${x.memo ? `<br><small class="mute">${esc(x.memo)}</small>` : ''}</td><td class="r">${num(x.amount)}원</td>${del ? `<td><button class="btn sm line danger" data-led="${x.id}">지우기</button></td>` : ''}</tr>`).join('');
    return `<div class="rp">
      <div class="kpis4"><div><span>총수입</span><b>${num(t.income)}원</b></div><div><span>총지출</span><b>${num(t.out)}원</b></div><div class="${t.net < 0 ? 'neg' : ''}"><span>남은 돈</span><b>${num(t.net)}원</b></div><div><span>입장률</span><b>${r.tickets.rate}%</b><small>${num(r.tickets.checkedIn)} / ${num(r.tickets.issued)}</small></div></div>
      <h3>판매 <small class="mute">시스템 집계</small></h3><div class="table-wrap"><table class="tbl"><thead><tr><th>상품</th><th class="r">수량</th><th class="r">금액</th></tr></thead><tbody>${r.sales.map((s) => `<tr><td>${s.type === 'goods' ? '👕' : '🎫'} ${esc(s.name)}</td><td class="r">${num(s.qty)}</td><td class="r">${num(s.amount)}원</td></tr>`).join('') || '<tr><td colspan="3" class="mute">판매 기록이 없습니다.</td></tr>'}<tr class="sum"><td>판매 합계</td><td></td><td class="r">${num(t.salesIn)}원</td></tr></tbody></table></div>
      <h3>그 밖의 수입</h3><div class="table-wrap"><table class="tbl"><tbody>${rows(ins, opts.edit) || `<tr><td class="mute" colspan="3">없음</td></tr>`}<tr class="sum"><td></td><td>합계</td><td class="r">${num(t.otherIn)}원</td>${opts.edit ? '<td></td>' : ''}</tr></tbody></table></div>
      <h3>지출</h3><div class="table-wrap"><table class="tbl"><tbody>${rows(outs, opts.edit) || `<tr><td class="mute" colspan="3">없음</td></tr>`}<tr class="sum"><td></td><td>합계</td><td class="r">${num(t.out)}원</td>${opts.edit ? '<td></td>' : ''}</tr></tbody></table></div>
      ${r.goods.issued ? `<p class="small">굿즈 교환권 ${num(r.goods.issued)}건 중 ${num(r.goods.picked)}건 수령</p>` : ''}
      ${r.sponsors.length ? `<h3>함께한 협찬</h3><ul class="link-list">${r.sponsors.map((s) => `<li><b>${esc(s.brand)}</b>${s.offer ? ' · ' + esc(s.offer) : ''}${s.result ? `<br><span class="small">${esc(s.result)}</span>` : ''}</li>`).join('')}</ul>` : ''}
      ${r.split.length ? `<h3>공동 주최 나눔</h3><div class="table-wrap"><table class="tbl"><tbody>${r.split.map((s) => `<tr><td>${esc(s.name)}</td><td class="r">${s.share}</td><td class="r">${num(s.amount)}원</td></tr>`).join('')}</tbody></table></div>` : ''}
      <p class="mute small">${esc(r.note)} · ${dt(r.generatedAt)} 기준</p></div>`;
  };
  P.report = async () => {
    const root = $('#report'); const id = qs.get('e');
    let r; try { r = await api('ev/report/' + encodeURIComponent(id || '')); } catch (e) { root.innerHTML = `<div class="card"><h1 class="h-page">결산을 볼 수 없습니다</h1><p>${esc(e.message)}</p></div>`; return; }
    document.title = `${r.event.title} 결산 | 아웃테이블`;
    root.innerHTML = `<header class="tk-head" style="--c:${esc(r.event.color)}"><span class="ev-card-emo">${esc(r.event.emoji)}</span><div><p class="mute small">${esc(r.event.org)} · 결산 공개</p><h1>${esc(r.event.title)}</h1><p class="small">${r.event.start_at ? dt(r.event.start_at) : ''}${r.event.place ? ' · ' + esc(r.event.place) : ''}</p></div></header>${reportHtml(r)}<div class="btns center noprint"><button class="btn line" onclick="window.print()">인쇄·PDF로 저장</button><a class="btn line" href="#" data-share>공유</a></div>`;
  };

  /* ══════════ 행사 운영 소개 /organize ══════════ */
  P.organize = async () => { const b = $('.ev-mock-qr'); if (b) b.innerHTML = await qrSvg(location.origin + '/organize', 'L').catch(() => ''); };

  /* ══════════ 스튜디오 /studio ══════════ */
  P.studio = async () => {
    const root = $('#studio');
    await K.meReady;
    if (!K.me()) { root.hidden = true; $('#studio-gate').hidden = false; return; }
    const ME = K.me();
    let stopScan = null;
    window.addEventListener('hashchange', route);
    route();
    function route() {
      if (stopScan) { stopScan(); stopScan = null; }
      const h = location.hash.replace(/^#/, '') || '/';
      const [p, q] = h.split('?'); const parts = p.split('/').filter(Boolean); const hq = new URLSearchParams(q || '');
      window.scrollTo(0, 0);
      const run = parts[0] === 'new' ? newEvent(hq) : parts[0] === 'e' && parts[1] ? manage(parts[1], parts[2] || 'home') : home();
      run.catch((e) => (root.innerHTML = `<div class="card"><p class="err">${esc(e.message)}</p><a class="btn" href="#/">처음으로</a></div>`));
    }

    /* ── 내 행사 목록 ── */
    async function home() {
      root.innerHTML = '<p class="mute">불러오는 중…</p>';
      const d = await api('ev/my');
      const QS = { new: '접수', sent: '견적 도착', chosen: '진행 중', done: '완료', cancelled: '취소' };
      const req = d.matches.filter((m) => m.status === 'requested' && m.side === 'brand');
      root.innerHTML = `<div class="st-top"><div><p class="kicker">STUDIO</p><h1 class="h-page">행사 스튜디오</h1><p class="mute">${esc(ME.member.nick)} 님이 운영하는 행사</p></div><div class="btns"><a class="btn" href="#/new">＋ 새 행사</a><a class="btn line" href="/quote">견적 요청</a></div></div>
        ${req.length ? `<p class="note-box">브랜드 협찬 제안 ${req.length}건이 답을 기다립니다. ${req.slice(0, 3).map((m) => `<a href="#/e/${m.event_id}/sponsor">${esc(m.brand)} → ${esc(m.event_title)}</a>`).join(', ')}</p>` : ''}
        <div class="st-list">${d.events.length ? d.events.map((e) => `<a class="card st-ev" href="#/e/${e.id}" style="--c:${esc(e.color)}"><span class="ev-card-emo">${esc(e.emoji)}</span><div><p class="chips"><span class="chip ${STATUS[e.status][1]}">${STATUS[e.status][0]}</span><span class="chip">${esc(e.kindName)}</span>${e.owner ? '' : '<span class="chip teal">공동 운영</span>'}</p><h3>${esc(e.title)}</h3><p class="mute small">${esc(e.org)}${e.start_at ? ' · ' + dt(e.start_at) : ''}</p></div><dl class="st-nums"><div><dt>입금 완료</dt><dd>${num(e.paid_n)}</dd></div><div><dt>입금 대기</dt><dd>${num(e.pending_n)}</dd></div><div><dt>매출</dt><dd>${num(e.revenue)}원</dd></div></dl></a>`).join('') : `<div class="empty"><p>아직 만든 행사가 없습니다.</p><p><a class="btn" href="#/new">첫 행사 만들기</a></p></div>`}</div>
        ${d.quotes.length ? `<h2 class="sec-title sm">내 견적 요청</h2><ul class="link-list card">${d.quotes.map((x) => `<li><a href="/quote?q=${x.id}&k=${x.qkey}">${esc(x.org)} · ${esc(kindName(x.kind)[0])} ${num(x.people)}명</a> <span class="chip">${QS[x.status] || x.status}${x.opt_n ? ' · 견적 ' + x.opt_n : ''}</span></li>`).join('')}</ul>` : ''}`;
    }

    /* ── 새 행사 ── */
    async function newEvent(hq) {
      const tpl = EV.templates[hq.get('tpl')] ? hq.get('tpl') : '';
      if (!tpl) {
        root.innerHTML = `<p><a href="#/">← 내 행사</a></p><h1 class="h-page">어떤 행사인가요?</h1><p class="mute">틀을 고르면 자주 쓰는 티켓·굿즈가 미리 들어갑니다. 나중에 얼마든지 고칠 수 있어요.</p><div class="grid3 st-tpls">${Object.entries(EV.kinds).map(([k, [n, e]]) => `<a class="card" href="#/new?tpl=${k}"><span class="f-ico">${e}</span><h3>${esc(n)}</h3><p class="mute small">${esc(EV.templates[k]?.summary || '')}</p><p class="small">${(EV.templates[k]?.items || []).map((i) => esc(i.name)).join(' · ')}</p></a>`).join('')}</div>`;
        return;
      }
      const T = EV.templates[tpl]; const [kn, ke] = kindName(tpl);
      const clubs = (ME.clubs || []).filter((c) => ['owner', 'staff'].includes(c.role || 'owner'));
      root.innerHTML = `<p><a href="#/new">← 다른 틀 고르기</a></p><h1 class="h-page">${ke} ${esc(kn)} 만들기</h1>
        <form class="form card st-new"><div class="row2"><label>행사 이름<input name="title" maxlength="60" required placeholder="예: 2027 경영대 새내기 새로배움터"></label><label>주최 단체<input name="org" maxlength="40" required placeholder="예: OO대 경영대학 학생회"></label></div>
        ${clubs.length ? `<label>연결할 모임 <span class="hint">선택 · 모임 페이지와 협찬 실적이 이어집니다</span><select name="club_id"><option value="">연결하지 않음</option>${clubs.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>` : ''}
        <div class="row2"><label>시작<input type="datetime-local" name="start_at"></label><label>끝<input type="datetime-local" name="end_at"></label></div>
        <label>장소<input name="place" maxlength="80"></label><label>한 줄 소개<input name="summary" maxlength="160" value="${esc(T.summary || '')}"></label>
        <h3>미리 들어갈 티켓·굿즈</h3><ul class="st-tpl-items">${T.items.map((i, n) => `<li><label class="check"><input type="checkbox" data-i="${n}" checked> <span>${i.type === 'goods' ? '👕' : '🎫'} ${esc(i.name)} · ${won(i.price)}${i.roster_only ? ' · 명단 전용' : ''}${i.roster_price != null ? ` · 명단 ${won(i.roster_price)}` : ''}${i.options ? ` · ${esc(i.options)}` : ''}</span></label></li>`).join('')}</ul>
        <button class="btn lg">만들기</button><p class="mute small">만든 뒤에는 '준비 중' 상태입니다. 계좌와 상품을 확인하고 판매를 열면 공개됩니다.</p></form>`;
      const f = $('form', root);
      f.onsubmit = (e) => { e.preventDefault(); const b = form(f); const items = T.items.filter((_, n) => $(`[data-i="${n}"]`, f).checked);
        busy($('button.btn', f), async () => { const r = await api('ev/events', { body: { ...b, kind: tpl, items, ask_sid: T.ask_sid } }); event('ev_create', tpl); location.hash = `#/e/${r.id}`; }); };
    }

    /* ── 행사 운영 ── */
    async function manage(id, tab) {
      root.innerHTML = '<p class="mute">불러오는 중…</p>';
      const d = await api(`ev/events/${id}/manage`);
      const e = d.event, url = `${location.origin}/e/${e.id}`;
      const TABS = [['home', '개요'], ['items', '티켓·굿즈'], ['orders', `주문·입금${d.stats.pending ? ` <i>${d.stats.pending}</i>` : ''}`], ['roster', '명단'], ['scan', '입장 확인'], ['settle', '정산·결산'], ['sponsor', `협찬${d.matches.some((m) => m.status === 'requested' && m.side === 'brand') ? ' <i>N</i>' : ''}`], ['settings', '설정']];
      root.innerHTML = `<p><a href="#/">← 내 행사</a></p><header class="st-head" style="--c:${esc(e.color)}"><span class="ev-card-emo">${esc(e.emoji)}</span><div><p class="chips"><span class="chip ${STATUS[e.status][1]}">${STATUS[e.status][0]}</span><span class="chip">${esc(e.kindName)}</span>${e.visibility === 'link' ? '<span class="chip">링크로만 공개</span>' : ''}</p><h1>${esc(e.title)}</h1><p class="mute small">${esc(e.org)}${e.start_at ? ' · ' + dt(e.start_at) : ''}</p></div><div class="btns"><a class="btn sm line" href="/e/${e.id}" target="_blank">행사 페이지 ↗</a></div></header>
        <nav class="tabs st-tabs">${TABS.map(([k, n]) => `<a href="#/e/${id}/${k}" class="${k === tab ? 'on' : ''}">${n}</a>`).join('')}</nav><div id="st-view"></div>`;
      const v = $('#st-view');
      const save = async (b, msg = '저장했습니다.') => { await api('ev/events/' + id, { body: b }); toast(msg); };
      const reload = () => manage(id, tab);
      const V = {};

      V.home = () => {
        const s = d.stats; const tickets = d.items.filter((i) => i.type === 'ticket'), goods = d.items.filter((i) => i.type === 'goods');
        const paid = d.items.some((i) => i.price > 0);
        const checks = [[d.items.length > 0, '티켓이나 굿즈 만들기', 'items'], [!paid || (e.bank && e.account), '입금 계좌 적기', 'settings'], [!!e.start_at && !!e.place, '날짜와 장소 적기', 'settings'], [!!(e.body || e.summary), '행사 안내 쓰기', 'settings']];
        const prog = (i) => `<li><div><b>${esc(i.name)}</b>${i.options.length ? ` <span class="mute small">${i.options.map(esc).join('·')}</span>` : ''}<p class="mute small">${won(i.price)}${i.roster_price != null ? ` · 명단 ${won(i.roster_price)}` : ''}${i.roster_only ? ' · 명단 전용' : ''}</p></div><div class="st-prog"><span>입금 ${num(i.paid_qty)}${i.stock ? ' / ' + num(i.stock) : ''}</span>${i.stock ? `<u><i style="width:${Math.min(100, (i.sold / i.stock) * 100)}%"></i></u>` : ''}<span class="mute small">${i.type === 'goods' ? '수령' : '입장'} ${num(i.used_n)} / ${num(i.pass_n)}</span></div></li>`;
        v.innerHTML = `${e.status === 'draft' ? `<div class="card st-launch"><h2>공개 전 확인</h2><ul class="st-checks">${checks.map(([ok, t, k]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} <a href="#/e/${id}/${k}">${t}</a></li>`).join('')}</ul><div class="btns"><button class="btn lg" id="st-open">판매 열기</button><a class="btn line" href="/e/${e.id}" target="_blank">미리 보기</a></div></div>` : ''}
          <div class="kpis4"><div><span>입금 완료</span><b>${num(s.paid)}건</b></div><div><span>매출</span><b>${num(s.revenue)}원</b></div><div><span>입금 대기</span><b>${num(s.pending)}건</b><small>${num(s.waiting)}원</small></div><div class="${s.refund_req ? 'neg' : ''}"><span>환불 요청</span><b>${num(s.refund_req)}건</b></div></div>
          <div class="two st-two"><div>
            <div class="card"><h2>공유 링크</h2><div class="st-link"><input readonly value="${esc(url)}"><button class="btn sm" id="cp-link">복사</button></div><div class="btns"><button class="btn sm line" id="st-poster">QR 포스터 만들기</button>${e.status === 'open' ? '<button class="btn sm line danger" id="st-close">판매 마감</button>' : e.status === 'closed' ? '<button class="btn sm line" id="st-reopen">판매 다시 열기</button>' : ''}</div><p class="mute small">단톡방, 인스타 프로필, 에브리타임 글에 이 링크를 붙이세요.</p></div>
            ${tickets.length ? `<div class="card"><h2>티켓</h2><ul class="st-items">${tickets.map(prog).join('')}</ul></div>` : ''}${goods.length ? `<div class="card"><h2>굿즈</h2><ul class="st-items">${goods.map(prog).join('')}</ul><a class="btn sm line" href="/api/ev/events/${id}/csv?type=goods">사이즈별 발주표 내려받기</a></div>` : ''}
          </div><div>
            <div class="card"><h2>최근 입장·수령</h2>${d.scans.length ? `<ul class="sc-log">${d.scans.map((x) => `<li class="${x.result === 'ok' ? 'ok' : x.result === 'already' ? 'warn' : 'bad'}"><time>${md(x.created_at)}</time> ${esc({ ok: '확인', already: '중복', expired: '캡처 의심', invalid: '잘못된 QR', notfound: '없음', unpaid: '미입금', other: '다른 행사' }[x.result] || x.result)} ${x.label ? '· ' + esc(x.label) : ''} <span class="mute">${esc(x.by || '')}</span></li>`).join('')}</ul>` : '<p class="mute small">아직 기록이 없습니다.</p>'}<a class="btn sm" href="#/e/${id}/scan">입장 확인 열기</a></div>
            <div class="card"><h2>운영진</h2><p class="small">${esc(e.owner_nick || '')} (만든 사람)${d.managers.map((m) => `, ${esc(m.avatar)} ${esc(m.nick)}`).join('')}</p><a href="#/e/${id}/settings">공동 운영자 정하기 →</a></div>
            <div class="card"><h2>다음 행사 준비</h2><p class="small">날짜와 가격만 바꿔 쓰도록 행사를 통째로 복사합니다. 내년 집행부에 넘길 때 좋아요.</p><button class="btn sm line" id="st-copy">이 행사 복사하기</button></div>
          </div></div>`;
        $('#cp-link').onclick = () => copy(url, '행사 링크를 복사했습니다.');
        $('#st-poster').onclick = poster;
        const op = $('#st-open'); if (op) op.onclick = () => busy(op, async () => { await save({ status: 'open' }, '판매를 열었습니다. 링크를 공유해 보세요.'); reload(); });
        const cl = $('#st-close'); if (cl) cl.onclick = () => confirm('판매를 마감할까요? 이미 받은 티켓은 그대로 쓸 수 있습니다.') && busy(cl, async () => { await save({ status: 'closed' }, '마감했습니다.'); reload(); });
        const ro = $('#st-reopen'); if (ro) ro.onclick = () => busy(ro, async () => { await save({ status: 'open' }, '다시 열었습니다.'); reload(); });
        $('#st-copy').onclick = (ev) => busy(ev.currentTarget, async () => { const r = await api(`ev/events/${id}/copy`, { method: 'POST' }); toast('복사본을 만들었습니다.'); location.hash = `#/e/${r.id}/settings`; });
      };
      async function poster() {
        const svg = await qrSvg(url, 'M');
        const w = window.open('', '_blank'); if (!w) return toast('팝업이 막혀 있습니다. 팝업을 허용해 주세요.');
        w.document.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${esc(e.title)} QR 포스터</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>@page{size:A4;margin:0}body{margin:0;font-family:'Pretendard Variable',sans-serif;color:#1F2A33}.p{width:210mm;height:297mm;box-sizing:border-box;padding:22mm 18mm;display:flex;flex-direction:column;align-items:center;text-align:center;border-top:14mm solid ${esc(e.color)}}.e{font-size:64px;margin:6mm 0 2mm}.o{font-size:20px;color:#5B6873;margin:0}.t{font-size:44px;font-weight:800;line-height:1.25;margin:4mm 0}.w{font-size:20px;margin:0 0 8mm}.q{width:110mm;height:110mm;margin:4mm 0}.q svg{width:100%;height:100%}.c{font-size:24px;font-weight:700;margin:4mm 0 0}.u{font-size:15px;color:#5B6873}.f{margin-top:auto;font-size:14px;color:#8A959E}.btn{position:fixed;top:10px;right:10px;padding:10px 16px;font-size:15px}@media print{.btn{display:none}}</style></head><body><button class="btn" onclick="print()">인쇄</button><div class="p"><div class="e">${esc(e.emoji)}</div><p class="o">${esc(e.org)}</p><h1 class="t">${esc(e.title)}</h1><p class="w">${e.start_at ? dt(e.start_at) : ''}${e.place ? ' · ' + esc(e.place) : ''}</p><div class="q">${svg}</div><p class="c">카메라로 찍고 바로 신청하세요</p><p class="u">${esc(url)}</p><p class="f">OUTABLE · 아웃테이블 행사 운영</p></div></body></html>`);
        w.document.close();
      }

      V.items = () => {
        const label = e.roster_label || '명단';
        const row = (i) => `<li class="card st-item"><div><p class="chips"><span class="chip ${i.type === 'goods' ? 'gold' : 'teal'}">${i.type === 'goods' ? '굿즈' : '티켓'}</span>${i.state !== 'on' ? `<span class="chip mute">${{ soldout: '매진', soon: '판매 전', ended: '판매 끝', off: '판매 안 함' }[i.state]}</span>` : ''}${i.roster_only ? `<span class="chip">${esc(label)} 전용</span>` : ''}</p><h3>${esc(i.name)}</h3><p class="small">${won(i.price)}${i.roster_price != null ? ` · ${esc(label)} ${won(i.roster_price)}` : ''} · 1인 ${i.per_max}개 · ${i.stock ? `${num(i.sold)} / ${num(i.stock)}` : `${num(i.sold)}개 신청 (수량 제한 없음)`}${i.options.length ? ' · ' + i.options.map(esc).join(', ') : ''}</p>${i.descr ? `<p class="mute small">${esc(i.descr)}</p>` : ''}</div><div class="btns"><button class="btn sm line" data-edit="${i.id}">고치기</button><button class="btn sm line danger" data-del="${i.id}">${i.sold ? '판매 중지' : '지우기'}</button></div></li>`;
        v.innerHTML = `<div class="st-top"><p class="mute">티켓은 입장권 QR이, 굿즈는 수령 교환권 QR이 발급됩니다.</p><div class="btns"><button class="btn" data-new="ticket">＋ 티켓</button><button class="btn line" data-new="goods">＋ 굿즈</button></div></div><ul class="st-itemlist">${d.items.map(row).join('') || '<li class="empty">아직 티켓이나 굿즈가 없습니다.</li>'}</ul>`;
        $$('[data-new]', v).forEach((b) => (b.onclick = () => edit({ type: b.dataset.new })));
        $$('[data-edit]', v).forEach((b) => (b.onclick = () => edit(d.items.find((x) => x.id === b.dataset.edit))));
        $$('[data-del]', v).forEach((b) => (b.onclick = () => { if (!confirm('이 상품을 내릴까요? 이미 신청된 주문은 그대로 남습니다.')) return; busy(b, async () => { await api(`ev/events/${id}/items/${b.dataset.del}`, { method: 'DELETE' }); toast('처리했습니다.'); reload(); }); }));
        function edit(i) {
          const g = i.type === 'goods';
          const m = modal(`<h2>${i.id ? '고치기' : g ? '굿즈 만들기' : '티켓 만들기'}</h2><form class="form"><input type="hidden" name="type" value="${g ? 'goods' : 'ticket'}">
            <label>이름<input name="name" maxlength="40" required value="${esc(i.name || '')}" placeholder="${g ? '예: 과잠, 축제 티셔츠' : '예: 재학생 입장권, 1박 2일 참가비'}"></label>
            <label>설명 <span class="hint">선택</span><input name="descr" maxlength="200" value="${esc(i.descr || '')}"></label>
            <div class="row2"><label>가격(원) <span class="hint">0이면 무료</span><input name="price" inputmode="numeric" value="${i.price ?? 0}"></label><label>${esc(label)} 가격 <span class="hint">비우면 할인 없음</span><input name="roster_price" inputmode="numeric" value="${i.roster_price ?? ''}"></label></div>
            <label class="check"><input type="checkbox" name="roster_only" ${i.roster_only ? 'checked' : ''}> <span>${esc(label)} 명단에 있는 사람만 살 수 있게 하기</span></label>
            <div class="row2"><label>전체 수량 <span class="hint">0이면 제한 없음</span><input name="stock" inputmode="numeric" value="${i.stock ?? 0}"></label><label>1인 최대<input name="per_max" inputmode="numeric" value="${i.per_max ?? (g ? 3 : 1)}"></label></div>
            <label>옵션 <span class="hint">쉼표로 나눠 적기 · 예: S,M,L,XL</span><input name="options" maxlength="300" value="${esc((i.options || []).join(','))}"></label>
            <div class="row2"><label>판매 시작 <span class="hint">선택</span><input type="datetime-local" name="sale_start" value="${local(i.sale_start)}"></label><label>판매 끝 <span class="hint">선택</span><input type="datetime-local" name="sale_end" value="${local(i.sale_end)}"></label></div>
            <button class="btn lg">저장</button></form>`);
          $('form', m).onsubmit = (ev) => { ev.preventDefault(); const b = form(ev.target); if (i.id) b.id = i.id; if (!e.ask_sid && (b.roster_only || b.roster_price !== '')) toast('명단 확인을 쓰려면 설정에서 "학번 받기"를 켜 주세요.');
            busy($('button', ev.target), async () => { await api(`ev/events/${id}/items`, { body: b }); closeModal(); toast('저장했습니다.'); reload(); }); };
        }
      };

      V.orders = async () => {
        let status = '', q = '';
        v.innerHTML = `<div class="card st-match"><h2>입금 알림으로 한 번에 확인</h2><p class="small mute">은행 앱의 입금 내역이나 문자 알림을 그대로 복사해 붙여 넣으세요. 금액과 입금자명이 맞는 주문을 찾아 드립니다. 이 글은 저장하지 않습니다.</p><textarea rows="4" id="bank-text" placeholder="예) [입금] 45,000원 김민지 12/19 14:02&#10;12/19 14:05 입금 60,000원 박서준"></textarea><div class="btns"><button class="btn sm" id="bank-try">대조해 보기</button></div><div id="bank-out"></div></div>
          <div class="st-top"><div class="seg sm" id="o-seg">${[['', '전체'], ['pending', '입금 대기'], ['paid', '입금 완료'], ['refund', '환불 요청'], ['cancelled', '취소']].map(([k, n]) => `<button data-v="${k}" class="${k === status ? 'on' : ''}">${n}</button>`).join('')}</div><div class="btns"><input type="search" id="o-q" placeholder="이름·입금자·코드·학번" class="st-search"><a class="btn sm line" href="/api/ev/events/${id}/csv?type=orders">주문 내려받기</a></div></div><div id="o-list"></div>`;
        const list = $('#o-list');
        async function paint() {
          list.innerHTML = '<p class="mute">불러오는 중…</p>';
          const r = await api(`ev/events/${id}/orders?status=${status}&q=${encodeURIComponent(q)}`);
          list.innerHTML = r.orders.length ? `<div class="table-wrap"><table class="tbl st-orders"><thead><tr><th>코드</th><th>신청자</th><th>내역</th><th class="r">금액</th><th>상태</th><th></th></tr></thead><tbody>${r.orders.map((o) => `<tr><td><b>${o.code}</b><br><small class="mute">${md(o.created_at)}</small></td><td>${esc(o.name)}${o.roster_ok ? ' <span class="chip teal">명단</span>' : ''}<br><small class="mute">${esc(String(o.phone || '').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3'))}${o.sid ? ' · ' + esc(o.sid) : ''}${o.payer && o.payer !== o.name ? ' · 입금자 ' + esc(o.payer) : ''}</small></td><td class="small">${o.lines.map((l) => `${esc(l.name)}${l.option ? `(${esc(l.option)})` : ''}×${l.qty}`).join('<br>')}</td><td class="r">${num(o.total)}원</td><td><span class="chip ${OST[o.status][1]}">${OST[o.status][0]}</span>${o.refund_req && o.status === 'paid' ? '<br><span class="chip fire">환불 요청</span>' : ''}${o.status === 'pending' ? `<br><small class="mute">~${md(o.expires_at)}</small>` : ''}${o.passes ? `<br><small class="mute">사용 ${o.used}/${o.passes}</small>` : ''}${o.memo ? `<br><small class="mute">${esc(o.memo)}</small>` : ''}</td><td><div class="st-acts">${o.status === 'pending' ? `<button class="btn sm" data-act="paid" data-o="${o.id}">입금 확인</button><button class="btn sm line" data-act="extend" data-o="${o.id}">기한 +1일</button><button class="btn sm line danger" data-act="cancel" data-o="${o.id}">취소</button>` : o.status === 'paid' ? `<button class="btn sm line danger" data-act="${o.total ? 'refund' : 'cancel'}" data-o="${o.id}">${o.total ? '환불 처리' : '취소'}</button>` : ''}<button class="btn sm line" data-act="memo" data-o="${o.id}">메모</button></div></td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">해당하는 주문이 없습니다.</p>';
          $$('[data-act]', list).forEach((b) => (b.onclick = () => {
            const a = b.dataset.act; let memo;
            if (a === 'memo') { memo = prompt('메모'); if (memo === null) return; }
            if (a === 'cancel' && !confirm('이 주문을 취소할까요?')) return;
            if (a === 'refund' && !confirm('환불했나요? 환불 처리하면 티켓이 사라지고 수량이 되돌아갑니다. 돈은 직접 돌려 보내 주세요.')) return;
            busy(b, async () => { await api(`ev/events/${id}/orders/${b.dataset.o}`, { body: { action: a, memo } }); toast('처리했습니다.'); paint(); });
          }));
        }
        $$('#o-seg button').forEach((b) => (b.onclick = () => { status = b.dataset.v; $$('#o-seg button').forEach((x) => x.classList.toggle('on', x === b)); paint(); }));
        let t; $('#o-q').oninput = (ev) => { clearTimeout(t); t = setTimeout(() => { q = ev.target.value.trim(); paint(); }, 300); };
        const bank = async (apply) => {
          const r = await api(`ev/events/${id}/match`, { body: { text: $('#bank-text').value, apply } });
          const hit = r.rows.filter((x) => x.order).length;
          $('#bank-out').innerHTML = `<p class="small">${r.rows.length}줄에서 입금을 찾았고, <b>${hit}건</b>이 주문과 맞습니다. 입금 대기 주문 ${r.pending}건.</p><ul class="st-bank">${r.rows.map((x) => `<li class="${x.order ? 'ok' : ''}"><span>${num(x.amount)}원 ${esc(x.name)}</span>${x.order ? `<b>→ ${esc(x.order.code)} ${esc(x.order.name)}</b>` : x.candidates.length ? `<span class="mute">후보: ${x.candidates.map((c) => `${esc(c.code)} ${esc(c.payer || c.name)}`).join(', ')}</span>` : '<span class="mute">맞는 주문 없음</span>'}</li>`).join('')}</ul>${apply ? `<p class="chip ok">${r.applied}건 입금 확인 완료</p>` : hit ? `<button class="btn sm" id="bank-apply">맞는 ${hit}건 입금 확인하기</button>` : ''}`;
          const ap = $('#bank-apply'); if (ap) ap.onclick = () => busy(ap, async () => { await bank(true); paint(); });
        };
        $('#bank-try').onclick = (ev) => { if (!$('#bank-text').value.trim()) return toast('입금 내역을 붙여 넣어 주세요.'); busy(ev.currentTarget, () => bank(false)); };
        paint();
      };

      V.roster = () => {
        const label = e.roster_label || '학생회비 납부자';
        v.innerHTML = `<div class="two st-two"><div class="card"><h2>${esc(label)} 명단</h2><p class="bigline">${num(d.roster)}명</p><p class="small">명단은 구매자가 적은 학번·이름과 맞춰 보는 데만 씁니다. 행사가 끝나고 180일 뒤 자동으로 지웁니다.</p>${!e.ask_sid ? '<p class="note-box small">지금은 신청할 때 학번을 받지 않습니다. 명단 확인을 쓰려면 아래에서 켜 주세요.</p>' : ''}
          <form class="form" id="r-set"><label>명단 이름<input name="roster_label" maxlength="30" value="${esc(label)}"></label><label class="check"><input type="checkbox" name="ask_sid" ${e.ask_sid ? 'checked' : ''}> <span>신청할 때 학번 받기</span></label><button class="btn sm line">저장</button></form>
          ${d.roster ? '<button class="btn sm line danger" id="r-del">명단 모두 지우기</button>' : ''}</div>
          <div class="card"><h2>명단 붙여 넣기</h2><p class="small mute">엑셀이나 구글 시트에서 학번과 이름 두 칸을 복사해 붙여 넣으세요. 한 줄에 한 사람입니다.</p><form class="form" id="r-add"><textarea name="text" rows="10" placeholder="20231234 김민지&#10;20235678	박서준"></textarea><div class="seg sm" id="r-mode"><button type="button" data-v="add" class="on">더하기</button><button type="button" data-v="replace">새로 바꾸기</button></div><button class="btn">올리기</button></form></div></div>`;
        let mode = 'add'; $$('#r-mode button').forEach((b) => (b.onclick = () => { mode = b.dataset.v; $$('#r-mode button').forEach((x) => x.classList.toggle('on', x === b)); }));
        $('#r-add').onsubmit = (ev) => { ev.preventDefault(); busy($('button.btn', ev.target), async () => { const r = await api(`ev/events/${id}/roster`, { body: { text: ev.target.text.value, mode } }); toast(`${r.added}명을 올렸습니다. 지금 ${r.n}명`); reload(); }); };
        $('#r-set').onsubmit = (ev) => { ev.preventDefault(); const b = form(ev.target); busy($('button', ev.target), async () => { await save(b); reload(); }); };
        const del = $('#r-del'); if (del) del.onclick = () => confirm('명단을 모두 지울까요?') && busy(del, async () => { await api(`ev/events/${id}/roster`, { method: 'DELETE' }); reload(); });
      };

      V.scan = () => {
        const staff = `${location.origin}/scan?e=${e.id}&k=${e.staff_key}`;
        v.innerHTML = `<div class="two st-two"><div><div id="sc-box"></div></div><div><div class="card"><h2>스태프 링크</h2><p class="small">입장을 도와줄 사람에게 이 링크를 보내면 로그인 없이 휴대폰으로 확인할 수 있습니다. 행사가 끝나면 링크를 바꿔 막아 두세요.</p><div class="st-link"><input readonly value="${esc(staff)}"><button class="btn sm" id="cp-staff">복사</button></div><button class="btn sm line" id="new-staff">링크 새로 만들기</button></div><div class="card"><h2>이렇게 확인합니다</h2><ul class="small"><li>초록: 입장·수령 확인 완료</li><li>노랑: 이미 쓴 티켓 (언제, 누가 확인했는지 보여 줍니다)</li><li>빨강: 캡처한 화면, 다른 행사, 입금 전 주문</li><li>휴대폰을 못 여는 사람은 주문 코드 6자리를 넣으면 됩니다.</li></ul></div></div></div>`;
        stopScan = scanner($('#sc-box'), { e: e.id });
        $('#cp-staff').onclick = () => copy(staff, '스태프 링크를 복사했습니다.');
        $('#new-staff').onclick = (ev) => confirm('링크를 새로 만들면 이전 링크는 바로 막힙니다.') && busy(ev.currentTarget, async () => { await api(`ev/events/${id}/staffkey`, { method: 'POST' }); reload(); });
      };

      V.settle = async () => {
        const r = await api(`ev/events/${id}/settle`);
        const co = e.co_orgs || [];
        v.innerHTML = `<div class="card"><div class="st-top"><h2>결산</h2><label class="check"><input type="checkbox" id="rp-pub" ${e.report_public ? 'checked' : ''}> <span>결산 공개하기</span></label></div>${e.report_public ? `<div class="st-link"><input readonly value="${esc(location.origin + '/report?e=' + e.id)}"><button class="btn sm" id="cp-rp">복사</button></div>` : '<p class="small mute">켜면 학생들에게 링크 하나로 결산을 보여 줄 수 있습니다. 구매자 이름이나 연락처는 나오지 않습니다.</p>'}${reportHtml(r, { edit: true })}</div>
          <div class="two st-two"><form class="card form" id="led"><h2>수입·지출 적기</h2><div class="seg sm" id="led-k"><button type="button" data-v="out" class="on">지출</button><button type="button" data-v="in">수입</button></div><div class="row2"><label>분류<input name="cat" maxlength="20" list="led-cats" placeholder="숙소, 식비, 학생회비 지원"></label><label>금액(원)<input name="amount" inputmode="numeric" required></label></div><datalist id="led-cats">${['숙소', '교통', '식비', '음향·무대', '인쇄·홍보', '굿즈 제작', '보험', '대관', '학교 지원금', '학생회비', '협찬금'].map((x) => `<option>${x}</option>`).join('')}</datalist><label>항목<input name="label" maxlength="60" required placeholder="예: 가평 OO펜션 2동"></label><label>메모 <span class="hint">공개 결산에는 나오지 않음</span><input name="memo" maxlength="200"></label><button class="btn">더하기</button></form>
          <form class="card form" id="co"><h2>공동 주최 나눔</h2><p class="small mute">여러 단체가 함께 연 행사라면 남은 돈을 비율대로 나눠 보여 줍니다.</p><div id="co-rows">${(co.length ? co : [{ name: '', share: '' }]).map((c) => `<div class="row2 co-row"><input name="n" placeholder="단체 이름" value="${esc(c.name)}"><input name="s" inputmode="numeric" placeholder="비율 (예: 50)" value="${c.share ?? ''}"></div>`).join('')}</div><div class="btns"><button type="button" class="btn sm line" id="co-add">＋ 단체</button><button class="btn sm">저장</button></div></form></div>`;
        let kind = 'out'; $$('#led-k button').forEach((b) => (b.onclick = () => { kind = b.dataset.v; $$('#led-k button').forEach((x) => x.classList.toggle('on', x === b)); }));
        $('#led').onsubmit = (ev) => { ev.preventDefault(); busy($('button.btn', ev.target), async () => { await api(`ev/events/${id}/ledger`, { body: { ...form(ev.target), kind } }); toast('적었습니다.'); V.settle(); }); };
        $$('[data-led]', v).forEach((b) => (b.onclick = () => confirm('이 항목을 지울까요?') && busy(b, async () => { await api(`ev/events/${id}/ledger/${b.dataset.led}`, { method: 'DELETE' }); V.settle(); })));
        $('#rp-pub').onchange = async (ev) => { await save({ report_public: ev.target.checked }, ev.target.checked ? '결산을 공개했습니다.' : '결산을 비공개로 바꿨습니다.'); e.report_public = ev.target.checked; V.settle(); };
        const cr = $('#cp-rp'); if (cr) cr.onclick = () => copy(location.origin + '/report?e=' + e.id);
        $('#co-add').onclick = () => $('#co-rows').insertAdjacentHTML('beforeend', '<div class="row2 co-row"><input name="n" placeholder="단체 이름"><input name="s" inputmode="numeric" placeholder="비율"></div>');
        $('#co').onsubmit = (ev) => { ev.preventDefault(); const list = $$('.co-row', ev.target).map((r) => ({ name: $('[name=n]', r).value.trim(), share: $('[name=s]', r).value })).filter((x) => x.name); busy($('button.btn:not(.line)', ev.target), async () => { await save({ co_orgs: list }); e.co_orgs = list; V.settle(); }); };
      };

      V.sponsor = () => {
        const s = e.sponsor || {}; const rec = d.record;
        const MS = { requested: ['답을 기다림', 'gold'], accepted: ['수락', 'ok'], declined: ['거절', 'mute'], done: ['진행 완료', 'teal'] };
        v.innerHTML = `<div class="two st-two"><form class="card form" id="sp-form"><h2>협찬 자산 카드</h2><label class="check"><input type="checkbox" name="sponsor_open" ${e.sponsor_open ? 'checked' : ''}> <span>협찬 보드에 올리기</span></label>
          <div class="row2"><label>예상 인원<input name="people" inputmode="numeric" value="${s.people || ''}"></label><label>알리는 곳<input name="channels" maxlength="300" value="${esc(s.channels || '')}" placeholder="예: 인스타 팔로워 2,300명, 학과 단톡방"></label></div>
          <label>참가자 특징<input name="audience" maxlength="200" value="${esc(s.audience || '')}" placeholder="예: 경영대 새내기와 재학생, 20~23세"></label>
          <fieldset><legend>드릴 수 있는 것</legend><div class="need-grid">${Object.entries(d.slots).map(([k, n]) => `<label class="need"><input type="checkbox" name="slots" value="${k}" ${(s.slots || []).includes(k) ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>
          <fieldset><legend>받고 싶은 것</legend><div class="need-grid">${Object.entries(d.wants).map(([k, n]) => `<label class="need"><input type="checkbox" name="wants" value="${k}" ${(s.wants || []).includes(k) ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>
          <label>하고 싶은 말<textarea name="note" rows="3" maxlength="600">${esc(s.note || '')}</textarea></label><button class="btn">저장</button></form>
          <div><div class="card sp-record-card"><h2>아웃테이블 집계</h2><p class="small">브랜드는 이 숫자를 함께 봅니다. 단체가 직접 적는 숫자가 아니라 지난 행사에서 실제로 발급·확인된 티켓 수입니다.</p><dl class="st-nums"><div><dt>지난 행사</dt><dd>${num(rec.events)}회</dd></div><div><dt>발급 티켓</dt><dd>${num(rec.tickets)}장</dd></div><div><dt>실제 입장</dt><dd>${num(rec.checkins)}명</dd></div></dl></div>
          <div class="card"><h2>받은 제안·보낸 신청</h2>${d.matches.length ? `<ul class="st-matches">${d.matches.map((m) => `<li><p><b>${esc(m.brand)}</b> <span class="chip ${MS[m.status][1]}">${MS[m.status][0]}</span><span class="chip">${m.side === 'brand' ? '받은 제안' : '보낸 신청'}</span></p>${m.message ? `<p class="small">${esc(m.message)}</p>` : ''}${m.contact ? `<p class="small">연락처: <b>${esc(m.contact_name || '')} ${esc(m.contact)}</b></p>` : ''}${m.result ? `<p class="small mute">결과: ${esc(m.result)}</p>` : ''}<div class="btns">${m.side === 'brand' && m.status === 'requested' ? `<button class="btn sm" data-m="accept" data-id="${m.id}">수락하고 연락처 보기</button>` : ''}${m.status === 'requested' ? `<button class="btn sm line" data-m="decline" data-id="${m.id}">거절</button>` : ''}${m.status === 'accepted' ? `<button class="btn sm line" data-m="done" data-id="${m.id}">진행 완료로 적기</button>` : ''}</div></li>`).join('')}</ul>` : '<p class="mute small">아직 없습니다.</p>'}<a class="btn sm line" href="/sponsor#offers">브랜드 제안 보러 가기</a></div></div></div>`;
        $('#sp-form').onsubmit = (ev) => { ev.preventDefault(); const b = form(ev.target); busy($('button.btn', ev.target), async () => { await save({ sponsor_open: b.sponsor_open, sponsor: { people: b.people, audience: b.audience, channels: b.channels, slots: b.slots, wants: b.wants, note: b.note } }, b.sponsor_open ? '저장했습니다. 협찬 보드에 올라갔어요.' : '저장했습니다.'); reload(); }); };
        $$('[data-m]', v).forEach((b) => (b.onclick = () => { let result; if (b.dataset.m === 'done') { result = prompt('어떻게 진행됐는지 적어 주세요. 결산 페이지에 나옵니다. (예: 음료 300캔, 부스 1일 운영)'); if (result === null) return; }
          busy(b, async () => { await api(`ev/events/${id}/matches/${b.dataset.id}`, { body: { action: b.dataset.m, result } }); toast('처리했습니다.'); reload(); }); }));
      };

      V.settings = () => {
        const kinds = Object.entries(EV.kinds).map(([k, [n]]) => `<option value="${k}" ${k === e.kind ? 'selected' : ''}>${esc(n)}</option>`).join('');
        v.innerHTML = `<form class="card form" id="set"><h2>기본 정보</h2><div class="row2"><label>행사 이름<input name="title" maxlength="60" required value="${esc(e.title)}"></label><label>주최 단체<input name="org" maxlength="40" required value="${esc(e.org)}"></label></div>
          <div class="row3"><label>종류<select name="kind">${kinds}</select></label><label>이모지<input name="emoji" maxlength="4" value="${esc(e.emoji)}"></label><label>대표 색<input type="color" name="color" value="${esc(e.color)}"></label></div>
          <div class="row2"><label>시작<input type="datetime-local" name="start_at" value="${local(e.start_at)}"></label><label>끝<input type="datetime-local" name="end_at" value="${local(e.end_at)}"></label></div>
          <label>장소<input name="place" maxlength="80" value="${esc(e.place || '')}"></label><label>한 줄 소개<input name="summary" maxlength="160" value="${esc(e.summary || '')}"></label>
          <label>행사 안내<textarea name="body" rows="6" maxlength="5000" placeholder="일정, 준비물, 오시는 길">${esc(e.body || '')}</textarea></label>
          <label>꼭 읽어 주세요 <span class="hint">선택</span><textarea name="notice" rows="3" maxlength="2000">${esc(e.notice || '')}</textarea></label>
          <label>취소·환불 규정<textarea name="refund" rows="3" maxlength="1000" placeholder="예: 행사 7일 전까지 전액 환불, 3일 전까지 50%, 그 뒤에는 환불이 어렵습니다.">${esc(e.refund || '')}</textarea></label>
          <h2>입금 받을 계좌</h2><p class="small mute">구매자는 이 계좌로 바로 입금합니다. 아웃테이블은 돈을 거쳐 보내지 않습니다. 단체 명의 계좌를 권합니다.</p>
          <div class="row3"><label>은행<input name="bank" maxlength="30" value="${esc(e.bank || '')}"></label><label>계좌번호<input name="account" maxlength="40" value="${esc(e.account || '')}"></label><label>예금주<input name="holder" maxlength="30" value="${esc(e.holder || '')}"></label></div>
          <label>입금 기한<select name="pay_hours">${[1, 3, 6, 12, 24, 48, 72].map((h) => `<option value="${h}" ${h === e.pay_hours ? 'selected' : ''}>신청 뒤 ${h}시간</option>`).join('')}</select></label>
          <h2>신청서</h2><label class="check"><input type="checkbox" name="ask_sid" ${e.ask_sid ? 'checked' : ''}> <span>학번·학과 받기</span></label><label class="check"><input type="checkbox" name="ask_email" ${e.ask_email ? 'checked' : ''}> <span>이메일 받기</span></label>
          <label>공개 범위<select name="visibility"><option value="public" ${e.visibility === 'public' ? 'selected' : ''}>전체 공개 (행사 목록·검색에 나옴)</option><option value="link" ${e.visibility === 'link' ? 'selected' : ''}>링크를 아는 사람만</option></select></label>
          <button class="btn lg">저장</button></form>
          <div class="two st-two"><div class="card"><h2>공동 운영자</h2><p class="small">함께 운영할 사람의 아웃테이블 별명을 적으세요. 주문, 입장 확인, 정산을 같이 볼 수 있습니다.</p><ul class="link-list">${d.managers.map((m) => `<li>${esc(m.avatar)} ${esc(m.nick)} ${d.isOwner ? `<button class="btn sm line danger" data-rm="${m.id}">빼기</button>` : ''}</li>`).join('') || '<li class="mute small">아직 없습니다.</li>'}</ul>${d.isOwner ? '<form class="st-link" id="mg"><input name="nick" maxlength="16" placeholder="별명"><button class="btn sm">더하기</button></form>' : ''}</div>
          <div class="card"><h2>행사 정리</h2><p class="small">신청이 들어온 행사는 지울 수 없습니다. 판매를 마감으로 바꿔 주세요.</p>${d.isOwner ? '<button class="btn sm line danger" id="ev-del">행사 지우기</button>' : ''}</div></div>`;
        $('#set').onsubmit = (ev) => { ev.preventDefault(); busy($('button.btn.lg', ev.target), async () => { await save(form(ev.target)); reload(); }); };
        const mg = $('#mg'); if (mg) mg.onsubmit = (ev) => { ev.preventDefault(); busy($('button', mg), async () => { await api(`ev/events/${id}/managers`, { body: { nick: mg.nick.value.trim() } }); toast('공동 운영자를 더했습니다.'); reload(); }); };
        $$('[data-rm]', v).forEach((b) => (b.onclick = () => busy(b, async () => { await api(`ev/events/${id}/managers`, { body: { remove: b.dataset.rm } }); reload(); })));
        const del = $('#ev-del'); if (del) del.onclick = () => confirm('행사를 지울까요?') && busy(del, async () => { await api('ev/events/' + id, { method: 'DELETE' }); toast('지웠습니다.'); location.hash = '#/'; });
      };

      await (V[tab] || V.home)();
    }
  };

  /* ══════════ 행사 예산·참가비 계산기 ══════════ */
  P['play-budget'] = () => {
    const f = $('#budget-form'), out = $('#budget-out'); const n = (v) => parseInt(String(v || '').replace(/[^\d]/g, ''), 10) || 0;
    f.onsubmit = (e) => {
      e.preventDefault(); const b = form(f);
      const people = Math.max(1, n(b.people)), fixed = n(b.f_place) + n(b.f_bus) + n(b.f_etc) + n(b.f_more), per = n(b.p_food) + n(b.p_etc), support = n(b.support), rate = n(b.reserve) / 100, unit = n(b.unit) || 1000;
      if (!fixed && !per) return toast('비용을 하나 이상 적어 주세요.');
      const cost = (p) => Math.round((fixed + per * p) * (1 + rate));
      const need = Math.max(0, cost(people) - support);
      const fee = Math.ceil(need / people / unit) * unit;
      const row = (p) => { const short = cost(p) - support - fee * p; return `<tr><td>${num(p)}명</td><td class="r">${num(cost(p))}원</td><td class="r">${num(fee * p)}원</td><td class="r ${short > 0 ? 'neg' : ''}">${short > 0 ? num(short) + '원 모자람' : num(-short) + '원 남음'}</td></tr>`; };
      const p90 = Math.max(1, Math.round(people * 0.9)), p80 = Math.max(1, Math.round(people * 0.8));
      out.hidden = false;
      out.innerHTML = `<p class="big-num">1인 참가비 <b>${num(fee)}원</b></p><p class="mute small">전체 비용 ${num(cost(people))}원(예비비 ${num(cost(people) - (fixed + per * people))}원 포함)에서 지원금 ${num(support)}원을 뺀 ${num(need)}원을 ${num(people)}명으로 나누고 ${num(unit)}원 단위로 올렸습니다.</p>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>실제 인원</th><th class="r">전체 비용</th><th class="r">걷히는 참가비</th><th class="r">차이</th></tr></thead><tbody>${row(people)}${row(p90)}${row(p80)}</tbody></table></div>
        <p class="small">고정비가 ${num(fixed)}원이라 인원이 줄어도 그만큼은 그대로 나갑니다. 차이가 크면 예상 인원을 줄여 다시 계산해 보세요.</p>
        <div class="btns"><a class="btn sm" href="/studio#/new">이 참가비로 신청 받기</a><a class="btn sm line" href="/quote">숙소·버스 견적 받기</a></div>`;
      event('tool_budget'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
  };

  /* ══════════ 행사 준비 체크리스트 ══════════ */
  P['play-checklist'] = () => {
    const KEY = 'ot_checklist'; let saved = {}; try { saved = JSON.parse(store.get(KEY) || '{}'); } catch {}
    const secs = $$('.ck'); let kind = qs.get('kind') && $(`.ck[data-ck="${qs.get('kind')}"]`) ? qs.get('kind') : secs[0].dataset.ck;
    const paint = () => {
      secs.forEach((s) => (s.hidden = s.dataset.ck !== kind)); $$('#ck-kind button').forEach((b) => b.classList.toggle('on', b.dataset.v === kind));
      const boxes = $$(`.ck[data-ck="${kind}"] input`); const done = boxes.filter((b) => b.checked).length;
      $('#ck-prog').textContent = `${boxes.length}가지 가운데 ${done}가지를 마쳤습니다.`;
    };
    $$('.ck input').forEach((b) => { b.checked = !!saved[b.dataset.id]; b.onchange = () => { if (b.checked) saved[b.dataset.id] = 1; else delete saved[b.dataset.id]; store.set(KEY, JSON.stringify(saved)); paint(); }; });
    $$('#ck-kind button').forEach((b) => (b.onclick = () => { kind = b.dataset.v; history.replaceState(null, '', '?kind=' + kind); paint(); }));
    $('#ck-print').onclick = () => window.print();
    $('#ck-reset').onclick = () => { if (!confirm('이 행사의 체크 표시를 모두 지울까요?')) return; $$(`.ck[data-ck="${kind}"] input`).forEach((b) => { b.checked = false; delete saved[b.dataset.id]; }); store.set(KEY, JSON.stringify(saved)); paint(); };
    paint();
  };

  /* ══════════ 협찬 제안 메일 만들기 ══════════ */
  P['play-sponsor-mail'] = () => {
    const f = $('#sm-form'), out = $('#sm-out');
    f.onsubmit = (e) => {
      e.preventDefault(); const b = form(f); const slots = [].concat(b.slots || []);
      const brand = (b.brand || '').trim() || '귀사'; const greet = (b.brand || '').trim() ? `${b.brand.trim()} 담당자님께` : '담당자님께';
      const L = [];
      L.push(`안녕하세요, ${greet}.`);
      L.push(`${b.org}${b.name ? ' ' + b.name : ''}입니다. ${b.when ? b.when + '에 열리는 ' : ''}「${b.event}」에 ${brand}와 함께할 수 있을지 여쭙고자 연락드립니다.`);
      L.push('');
      L.push('1. 어떤 행사인가요');
      L.push(`- 참가 인원: 약 ${num(parseInt(String(b.people).replace(/[^\d]/g, ''), 10) || 0)}명${b.audience ? `\n- 참가자: ${b.audience}` : ''}${b.record ? `\n- 지난 실적: ${b.record}` : ''}`);
      L.push('');
      L.push(`2. ${brand}에 드릴 수 있는 것`);
      L.push(slots.length ? slots.map((x) => `- ${x}`).join('\n') : '- (행사에서 브랜드가 노출되는 자리를 적어 주세요)');
      L.push('');
      L.push('3. 부탁드리고 싶은 것');
      L.push(`- ${b.want || '(받고 싶은 물품이나 지원을 적어 주세요)'}`);
      L.push('');
      L.push('행사가 끝나면 실제 참가 인원과 노출 사진을 정리해 결과를 보내 드리겠습니다. 검토해 보시고 편하실 때 회신 부탁드립니다. 조건은 맞춰 조정할 수 있습니다.');
      L.push('');
      L.push('감사합니다.');
      L.push(`${b.org}${b.name ? ' ' + b.name : ''}${b.contact ? '\n' + b.contact : ''}`);
      $('#sm-subject').value = `[협찬 제안] ${b.org} 「${b.event}」 · 약 ${b.people}명`;
      $('#sm-body').value = L.join('\n'); out.hidden = false; event('tool_sponsor_mail'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('#sm-copy').onclick = () => copy($('#sm-body').value, '본문을 복사했습니다.');
    $('#sm-copy-s').onclick = () => copy($('#sm-subject').value, '제목을 복사했습니다.');
  };

  if (P[page]) Promise.resolve().then(P[page]).catch((e) => console.error(e));
})();
