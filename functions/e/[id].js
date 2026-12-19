/* 행사 페이지 /e/<id> — 서버에서 완성해 내보냅니다 (검색·공유 미리보기용) */
import { esc, currentMember } from '../_lib/core.js';
import { render, notFound, para } from '../_lib/ssr.js';
import { ensure, KINDS } from '../_lib/ev.js';

const won = (n) => (n ? Number(n).toLocaleString('ko-KR') + '원' : '무료');
const when = (s) => (s ? new Date(new Date(s).getTime() + 9 * 3600000).toISOString().replace('T', ' ').slice(0, 16).replace(/-/g, '.') : '');

export async function onRequestGet({ request, env, params }) {
  if (!env.DB) return notFound(env, request);
  await ensure(env);
  const e = await env.DB.prepare('SELECT * FROM ev_events WHERE id=? AND hidden=0').bind(params.id).first();
  if (!e) return notFound(env, request);
  const items = (await env.DB.prepare('SELECT * FROM ev_items WHERE event_id=? AND active=1 ORDER BY type DESC, sort, created_at').bind(e.id).all()).results || [];
  // 준비 중인 행사는 검색에 내보내지 않고, 운영자 미리보기로만 씁니다
  if (e.status === 'draft') {
    const me = await currentMember(request, env);
    const mgr = me && (e.owner_id === me.id || (await env.DB.prepare('SELECT 1 x FROM ev_managers WHERE event_id=? AND member_id=?').bind(e.id, me.id).first()));
    if (!mgr) return notFound(env, request);
    return render(env, request, { title: `${e.title} (준비 중) | 아웃테이블`, desc: '아직 공개 전인 행사입니다.', path: `/e/${e.id}`, main: shell(e, items, true), page: 'event', noindex: true });
  }
  env.DB.prepare('UPDATE ev_events SET views = views + 1 WHERE id=?').bind(e.id).run().catch(() => {});
  const kind = (KINDS[e.kind] || KINDS.etc)[0];
  const origin = new URL(request.url).origin;
  const title = `${e.title} — ${e.org} ${kind} | 아웃테이블`;
  const desc = `${e.summary || e.title} ${e.place ? e.place + ', ' : ''}${when(e.start_at)}. ${items.filter((i) => i.type === 'ticket').length ? '티켓' : ''}${items.some((i) => i.type === 'goods') ? '·굿즈' : ''} 신청은 아웃테이블에서.`.slice(0, 155);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Event', name: e.title, description: e.summary || e.title, url: `${origin}/e/${e.id}`,
    ...(e.start_at ? { startDate: e.start_at } : {}), ...(e.end_at ? { endDate: e.end_at } : {}),
    eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.place || '추후 안내', address: e.place || '대한민국' },
    organizer: { '@type': 'Organization', name: e.org },
    ...(items.length ? { offers: items.filter((i) => i.type === 'ticket').map((i) => ({ '@type': 'Offer', name: i.name, price: i.price, priceCurrency: 'KRW', url: `${origin}/e/${e.id}`, availability: i.stock && i.sold >= i.stock ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock' })) } : {}),
  };
  return render(env, request, { title, desc, path: `/e/${e.id}`, jsonld: ld, main: shell(e, items, false), page: 'event', noindex: e.visibility === 'link' });
}

function shell(e, items, draft) {
  const kind = KINDS[e.kind] || KINDS.etc;
  const tickets = items.filter((i) => i.type === 'ticket'), goods = items.filter((i) => i.type === 'goods');
  const row = (i) => {
    const left = i.stock ? Math.max(0, i.stock - i.sold) : null;
    const opts = i.options ? i.options.split(',').map((s) => s.trim()).filter(Boolean) : [];
    return `<li class="ev-item" data-item="${esc(i.id)}">
      <div class="ev-item-main"><b>${esc(i.name)}</b>${i.roster_only ? ` <span class="chip teal">${esc(e.roster_label || '명단')} 전용</span>` : ''}${i.roster_price != null && !i.roster_only ? ` <span class="chip gold">${esc(e.roster_label || '명단')} ${won(i.roster_price)}</span>` : ''}
        ${i.descr ? `<p class="mute small">${esc(i.descr)}</p>` : ''}<p class="ev-price">${won(i.price)}${left !== null ? ` <span class="mute small">· 남은 수량 ${left}</span>` : ''}</p></div>
      <div class="ev-item-ctl" data-state="">${opts.length ? `<select aria-label="${esc(i.name)} 옵션" data-opt><option value="">옵션 선택</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
        <div class="qty"><button type="button" data-minus aria-label="빼기">−</button><span data-qty>0</span><button type="button" data-plus aria-label="더하기">＋</button></div></div>
    </li>`;
  };
  return `
<nav class="crumb wrap"><a href="/">홈</a> › <a href="/events">행사</a> › <span>${esc(e.title)}</span></nav>
<article class="wrap ev-page" data-event="${esc(e.id)}">
  ${draft ? '<p class="note-box">아직 공개하지 않은 행사입니다. 운영자만 볼 수 있습니다.</p>' : ''}
  <header class="ev-head" style="--c:${esc(e.color)}">
    <div class="ev-emoji">${esc(e.emoji || kind[1])}</div>
    <div><p class="chips"><span class="chip">${esc(kind[0])}</span>${e.status === 'closed' ? '<span class="chip">판매 마감</span>' : e.status === 'open' ? '<span class="chip ok">신청 받는 중</span>' : ''}</p>
      <h1>${esc(e.title)}</h1><p class="lead">${esc(e.summary || '')}</p>
      <dl class="facts ev-facts"><dt>주최</dt><dd>${esc(e.org)}</dd>${e.start_at ? `<dt>일시</dt><dd>${when(e.start_at)}${e.end_at ? ' ~ ' + when(e.end_at) : ''}</dd>` : ''}${e.place ? `<dt>장소</dt><dd>${esc(e.place)}</dd>` : ''}</dl></div>
  </header>
  <div class="ev-grid">
    <div>
      ${e.body ? `<section class="card"><h2>행사 안내</h2>${para(e.body)}</section>` : ''}
      ${e.notice ? `<section class="card"><h2>꼭 읽어 주세요</h2>${para(e.notice)}</section>` : ''}
      ${e.refund ? `<section class="card"><h2>취소·환불</h2>${para(e.refund)}</section>` : ''}
      <section class="card"><h2>안심하고 신청하세요</h2><ul class="ev-trust"><li>입금 계좌는 주최 측이 정한 계좌이며, 신청 뒤 화면과 티켓 페이지에서 다시 확인할 수 있습니다.</li><li>티켓 QR은 20초마다 바뀌어 캡처해서 넘길 수 없습니다.</li><li>문제가 생기면 <a href="mailto:outable@naver.com">outable@naver.com</a> 으로 알려 주세요.</li></ul></section>
    </div>
    <aside>
      <form class="card ev-buy" id="ev-buy">
        ${tickets.length ? `<h2>티켓</h2><ul class="ev-items">${tickets.map(row).join('')}</ul>` : ''}
        ${goods.length ? `<h2>굿즈</h2><ul class="ev-items">${goods.map(row).join('')}</ul>` : ''}
        ${!items.length ? '<p class="mute">아직 신청할 수 있는 티켓이 없습니다.</p>' : ''}
        <div id="ev-buyer" hidden>
          <div class="row2"><label>이름<input name="name" maxlength="20" required autocomplete="name"></label><label>휴대폰<input name="phone" inputmode="tel" maxlength="13" required autocomplete="tel" placeholder="010-0000-0000"></label></div>
          ${e.ask_sid ? '<div class="row2"><label>학번<input name="sid" maxlength="20" required></label><label>학과<input name="dept" maxlength="30" placeholder="선택"></label></div>' : '<input type="hidden" name="sid"><input type="hidden" name="dept">'}
          ${e.ask_email ? '<label>이메일<input type="email" name="email" maxlength="80" required></label>' : ''}
          <label id="payer-row">입금자명<input name="payer" maxlength="20" placeholder="이름과 다르면 적어 주세요"></label>
          <label class="check"><input type="checkbox" name="agree" required> <span>신청과 입장 확인을 위한 개인정보 수집·이용에 동의합니다. 행사가 끝나고 180일 뒤 연락처와 학번은 지웁니다. <a href="/privacy" target="_blank">내용 보기</a></span></label>
        </div>
        <div class="ev-sum"><span>합계</span><b id="ev-total">0원</b></div>
        <button class="btn lg" id="ev-go" type="submit" ${e.status !== 'open' ? 'disabled' : ''}>${e.status === 'open' ? '신청하기' : e.status === 'closed' ? '판매가 끝났습니다' : '공개 전입니다'}</button>
        <p class="mute small center"><a href="/ticket">이미 신청했나요? 내 티켓 찾기</a></p>
      </form>
      ${e.report_public ? `<p class="center"><a class="btn line" href="/report?e=${esc(e.id)}">이 행사의 결산 보기</a></p>` : ''}
      <p class="mute small"><a href="#" data-share>공유하기</a> · <a href="#" data-report="event:${esc(e.id)}">신고하기</a></p>
    </aside>
  </div>
</article>`;
}
