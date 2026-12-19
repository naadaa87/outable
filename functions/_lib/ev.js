/* 아웃테이블 행사 운영 — 티켓·굿즈 판매, 입금 확인, QR 입장, 정산, 견적, 협찬
   표는 첫 요청 때 스스로 만듭니다. D1 콘솔에서 따로 실행할 것이 없습니다. */
import { json, bad, now, clean, sha256, randomToken, ipHash, looksSpam, esc } from './core.js';

/* ── 설정 ── */
export const KINDS = {
  festival: ['대학 축제', '🎪'], ot: ['새터·OT', '🎒'], mt: ['MT·수련회', '🏕️'], show: ['공연·전시', '🎤'], goods: ['굿즈·과잠 공동구매', '👕'],
  party: ['파티·뒤풀이', '🥂'], sports: ['체육대회·대항전', '🏆'], meetup: ['정기모임·세미나', '🪑'], etc: ['그 밖의 행사', '🎫'],
};
export const NEEDS = {
  space: '모임 공간·파티룸', stay: '숙소', bus: '버스·교통', food: '식음료·케이터링', goods: '단체복·굿즈 제작', insurance: '행사·여행자 보험',
  sound: '무대·음향·조명', photo: '포토부스', print: '인쇄물·현수막', staff: '진행 인력', etc: '그 밖',
};
export const SLOTS = { booth: '현장 부스', goods_logo: '굿즈·단체복 로고', sns: 'SNS 게시물', mission: '현장 미션·샘플링', survey: '참가자 설문', stage: '무대 언급·영상', space: '장소 협찬 표기' };
export const WANTS = { goods: '현물(음료·간식·생활용품)', cash: '현금 후원', discount: '할인·쿠폰', space: '장소·대관', prize: '경품' };
const PAY_HOURS = [1, 3, 6, 12, 24, 48, 72];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const WIN = 20; // QR 이 바뀌는 간격(초)

const body = async (request) => { try { return await request.json(); } catch { return {}; } };
const all = async (stmt) => (await stmt.all()).results || [];
const int = (v, d = 0, min = 0, max = 100000000) => { const n = parseInt(String(v ?? '').replace(/[^\d-]/g, ''), 10); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };
const rid = (p, n = 8) => { const b = new Uint8Array(n); crypto.getRandomValues(b); return p + Array.from(b, (x) => '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36]).join(''); };
const code6 = () => { const b = new Uint8Array(6); crypto.getRandomValues(b); return Array.from(b, (x) => CODE_CHARS[x % CODE_CHARS.length]).join(''); };
const phoneOf = (s) => String(s || '').replace(/[^\d]/g, '').slice(0, 13);
const maskPhone = (p) => (p && p.length >= 8 ? p.slice(0, 3) + '-****-' + p.slice(-4) : p || '');
const maskName = (n) => { const s = String(n || ''); return s.length <= 1 ? s : s[0] + '*'.repeat(Math.max(1, s.length - 2)) + (s.length > 2 ? s.slice(-1) : ''); };
const safe = (s, d) => { try { const v = JSON.parse(s); return v ?? d; } catch { return d; } };
const opts = (s) => clean(s, 300).split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 20);
const isoOrNull = (s) => { const v = clean(s, 30); if (!v) return null; const t = Date.parse(v.length === 16 ? v + ':00+09:00' : v); return Number.isFinite(t) ? new Date(t).toISOString() : null; };

/* ── 표 만들기 (한 번만) ── */
let READY = false;
const DDL = [
  `CREATE TABLE IF NOT EXISTS ev_events (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, club_id TEXT, org TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'etc', title TEXT NOT NULL, summary TEXT DEFAULT '', body TEXT DEFAULT '', place TEXT DEFAULT '', start_at TEXT, end_at TEXT, emoji TEXT DEFAULT '🎫', color TEXT DEFAULT '#1E9D97', status TEXT NOT NULL DEFAULT 'draft', visibility TEXT NOT NULL DEFAULT 'public', bank TEXT DEFAULT '', account TEXT DEFAULT '', holder TEXT DEFAULT '', pay_hours INTEGER NOT NULL DEFAULT 24, notice TEXT DEFAULT '', refund TEXT DEFAULT '', ask_sid INTEGER NOT NULL DEFAULT 0, ask_email INTEGER NOT NULL DEFAULT 0, roster_label TEXT DEFAULT '학생회비 납부자', staff_key TEXT, report_public INTEGER NOT NULL DEFAULT 0, sponsor_open INTEGER NOT NULL DEFAULT 0, sponsor TEXT DEFAULT '{}', co_orgs TEXT DEFAULT '[]', featured INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0, views INTEGER NOT NULL DEFAULT 0, copied_from TEXT, purged INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_owner ON ev_events(owner_id)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_status ON ev_events(status, start_at)`,
  `CREATE TABLE IF NOT EXISTS ev_managers (event_id TEXT NOT NULL, member_id TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (event_id, member_id))`,
  `CREATE TABLE IF NOT EXISTS ev_items (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'ticket', name TEXT NOT NULL, descr TEXT DEFAULT '', price INTEGER NOT NULL DEFAULT 0, roster_price INTEGER, roster_only INTEGER NOT NULL DEFAULT 0, stock INTEGER NOT NULL DEFAULT 0, sold INTEGER NOT NULL DEFAULT 0, per_max INTEGER NOT NULL DEFAULT 4, options TEXT DEFAULT '', sale_start TEXT, sale_end TEXT, sort INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_items ON ev_items(event_id)`,
  `CREATE TABLE IF NOT EXISTS ev_orders (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, code TEXT NOT NULL, okey TEXT NOT NULL, member_id TEXT, name TEXT, phone TEXT, email TEXT, sid TEXT, dept TEXT, roster_ok INTEGER NOT NULL DEFAULT 0, payer TEXT, total INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending', refund_req INTEGER NOT NULL DEFAULT 0, memo TEXT DEFAULT '', ip_hash TEXT, expires_at TEXT, created_at TEXT NOT NULL, paid_at TEXT, cancelled_at TEXT)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ux_ev_orders_code ON ev_orders(code)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_orders_ev ON ev_orders(event_id, status)`,
  `CREATE TABLE IF NOT EXISTS ev_lines (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL, item_id TEXT NOT NULL, option TEXT DEFAULT '', qty INTEGER NOT NULL, price INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_lines ON ev_lines(order_id)`,
  `CREATE TABLE IF NOT EXISTS ev_passes (id TEXT PRIMARY KEY, order_id TEXT NOT NULL, event_id TEXT NOT NULL, item_id TEXT NOT NULL, kind TEXT NOT NULL, label TEXT NOT NULL, used_at TEXT, used_by TEXT)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_passes_o ON ev_passes(order_id)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_passes_e ON ev_passes(event_id)`,
  `CREATE TABLE IF NOT EXISTS ev_roster (event_id TEXT NOT NULL, sid TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY (event_id, sid))`,
  `CREATE TABLE IF NOT EXISTS ev_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id TEXT NOT NULL, kind TEXT NOT NULL, cat TEXT DEFAULT '', label TEXT NOT NULL, amount INTEGER NOT NULL, memo TEXT DEFAULT '', created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_ledger ON ev_ledger(event_id)`,
  `CREATE TABLE IF NOT EXISTS ev_scans (id INTEGER PRIMARY KEY AUTOINCREMENT, event_id TEXT NOT NULL, pass_id TEXT, result TEXT NOT NULL, by TEXT, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_scans ON ev_scans(event_id, id)`,
  `CREATE TABLE IF NOT EXISTS ev_quotes (id TEXT PRIMARY KEY, qkey TEXT NOT NULL, member_id TEXT, club_id TEXT, event_id TEXT, org TEXT NOT NULL, name TEXT NOT NULL, contact TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'etc', people INTEGER NOT NULL DEFAULT 0, date_from TEXT, date_to TEXT, region TEXT DEFAULT '', needs TEXT DEFAULT '[]', budget TEXT DEFAULT '', body TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'new', memo TEXT DEFAULT '', chosen TEXT, ip_hash TEXT, created_at TEXT NOT NULL, updated_at TEXT)`,
  `CREATE TABLE IF NOT EXISTS ev_quote_opts (id TEXT PRIMARY KEY, quote_id TEXT NOT NULL, vendor TEXT NOT NULL, title TEXT DEFAULT '', items TEXT DEFAULT '', supply INTEGER NOT NULL DEFAULT 0, fee INTEGER NOT NULL DEFAULT 0, note TEXT DEFAULT '', valid_until TEXT, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ix_ev_quote_opts ON ev_quote_opts(quote_id)`,
  `CREATE TABLE IF NOT EXISTS sp_offers (id TEXT PRIMARY KEY, okey TEXT NOT NULL, brand TEXT NOT NULL, kind TEXT DEFAULT 'goods', title TEXT NOT NULL, offer TEXT DEFAULT '', want TEXT DEFAULT '', target TEXT DEFAULT '', region TEXT DEFAULT '', url TEXT DEFAULT '', contact_name TEXT DEFAULT '', contact TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'pending', ip_hash TEXT, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sp_matches (id TEXT PRIMARY KEY, offer_id TEXT, event_id TEXT, side TEXT NOT NULL, brand TEXT DEFAULT '', contact_name TEXT DEFAULT '', contact TEXT DEFAULT '', message TEXT DEFAULT '', status TEXT NOT NULL DEFAULT 'requested', memo TEXT DEFAULT '', result TEXT DEFAULT '', ip_hash TEXT, created_at TEXT NOT NULL, updated_at TEXT)`,
  `CREATE INDEX IF NOT EXISTS ix_sp_matches_e ON sp_matches(event_id)`,
];
export async function ensure(env) {
  if (READY) return;
  await env.DB.batch(DDL.map((s) => env.DB.prepare(s)));
  READY = true;
}

/* ── 공통 계산 ── */
async function expire(env, eventId) {
  const D = env.DB;
  const rows = await all(D.prepare(`SELECT id FROM ev_orders WHERE status='pending' AND expires_at < ? ${eventId ? 'AND event_id=?' : ''} LIMIT 200`).bind(...[now(), ...(eventId ? [eventId] : [])]));
  for (const o of rows) await cancelOrder(env, o.id, '입금 기한이 지나 자동 취소');
}
async function cancelOrder(env, orderId, memo = '') {
  const D = env.DB;
  const r = await D.prepare(`UPDATE ev_orders SET status='cancelled', cancelled_at=?, memo=TRIM(IFNULL(memo,'') || ' ' || ?) WHERE id=? AND status IN ('pending','paid')`).bind(now(), memo, orderId).run();
  if (!r.meta.changes) return false;
  const lines = await all(D.prepare('SELECT item_id, qty FROM ev_lines WHERE order_id=?').bind(orderId));
  await D.batch([...lines.map((l) => D.prepare('UPDATE ev_items SET sold = MAX(0, sold - ?) WHERE id=?').bind(l.qty, l.item_id)), D.prepare('DELETE FROM ev_passes WHERE order_id=? AND used_at IS NULL').bind(orderId)]);
  return true;
}
async function markPaid(env, order, by = '') {
  const D = env.DB;
  const r = await D.prepare(`UPDATE ev_orders SET status='paid', paid_at=?, memo=TRIM(IFNULL(memo,'') || ' ' || ?) WHERE id=? AND status='pending'`).bind(now(), by, order.id).run();
  if (!r.meta.changes) return false;
  await issuePasses(env, order.id);
  return true;
}
async function issuePasses(env, orderId) {
  const D = env.DB;
  const has = await D.prepare('SELECT COUNT(*) n FROM ev_passes WHERE order_id=?').bind(orderId).first();
  if (has.n) return;
  const o = await D.prepare('SELECT * FROM ev_orders WHERE id=?').bind(orderId).first();
  const lines = await all(D.prepare('SELECT l.*, i.name, i.type FROM ev_lines l JOIN ev_items i ON i.id=l.item_id WHERE l.order_id=?').bind(orderId));
  const stmts = [];
  for (const l of lines) {
    const label = l.name + (l.option ? ` · ${l.option}` : '');
    if (l.type === 'ticket') for (let i = 0; i < l.qty; i++) stmts.push(D.prepare('INSERT INTO ev_passes (id,order_id,event_id,item_id,kind,label) VALUES (?,?,?,?,?,?)').bind(rid('p', 10), orderId, o.event_id, l.item_id, 'ticket', label + (l.qty > 1 ? ` (${i + 1}/${l.qty})` : '')));
    else stmts.push(D.prepare('INSERT INTO ev_passes (id,order_id,event_id,item_id,kind,label) VALUES (?,?,?,?,?,?)').bind(rid('p', 10), orderId, o.event_id, l.item_id, 'goods', label + ` × ${l.qty}`));
  }
  if (stmts.length) await D.batch(stmts);
}
const secret = (env) => env.TICKET_SECRET || env.ADMIN_KEY || 'outable-dev-secret';
async function qrToken(env, passId, win) { return `OT:${passId}:${win}:${(await sha256(secret(env) + ':' + passId + ':' + win)).slice(0, 12)}`; }
const curWin = () => Math.floor(Date.now() / 1000 / WIN);

async function loadEvent(env, id) { return env.DB.prepare('SELECT * FROM ev_events WHERE id=?').bind(id).first(); }
async function canManage(env, ev, me) {
  if (!ev || !me) return false;
  if (ev.owner_id === me.id) return true;
  return !!(await env.DB.prepare('SELECT 1 x FROM ev_managers WHERE event_id=? AND member_id=?').bind(ev.id, me.id).first());
}
const evPublic = (e) => ({
  id: e.id, org: e.org, kind: e.kind, kindName: (KINDS[e.kind] || KINDS.etc)[0], title: e.title, summary: e.summary, body: e.body, place: e.place, start_at: e.start_at, end_at: e.end_at,
  emoji: e.emoji, color: e.color, status: e.status, club_id: e.club_id, ask_sid: !!e.ask_sid, ask_email: !!e.ask_email, roster_label: e.roster_label, notice: e.notice, refund: e.refund,
  pay_hours: e.pay_hours, report_public: !!e.report_public, sponsor_open: !!e.sponsor_open, featured: !!e.featured,
});
const itemOut = (i) => ({
  id: i.id, type: i.type, name: i.name, descr: i.descr, price: i.price, roster_price: i.roster_price, roster_only: !!i.roster_only, stock: i.stock, sold: i.sold,
  left: i.stock ? Math.max(0, i.stock - i.sold) : null, per_max: i.per_max, options: i.options ? i.options.split(',').map((s) => s.trim()).filter(Boolean) : [],
  sale_start: i.sale_start, sale_end: i.sale_end, sort: i.sort, active: !!i.active,
});
const saleState = (i, t = Date.now()) => {
  if (!i.active) return 'off';
  if (i.sale_start && Date.parse(i.sale_start) > t) return 'soon';
  if (i.sale_end && Date.parse(i.sale_end) < t) return 'ended';
  if (i.stock && i.sold >= i.stock) return 'soldout';
  return 'on';
};
async function rosterMatch(env, eventId, sid, name) {
  if (!sid || !name) return false;
  const r = await env.DB.prepare('SELECT name FROM ev_roster WHERE event_id=? AND sid=?').bind(eventId, sid).first();
  return !!r && r.name.replace(/\s/g, '') === name.replace(/\s/g, '');
}
/* 같은 단체가 지난 행사에서 실제로 모은 숫자 — 협찬 카드의 '검증된 실적' */
async function trackRecord(env, ownerId, clubId) {
  const D = env.DB;
  const r = await D.prepare(`SELECT COUNT(DISTINCT e.id) events,
      (SELECT COUNT(*) FROM ev_passes p JOIN ev_events e2 ON e2.id=p.event_id WHERE (e2.owner_id=? OR (? IS NOT NULL AND e2.club_id=?)) AND p.kind='ticket') tickets,
      (SELECT COUNT(*) FROM ev_passes p JOIN ev_events e2 ON e2.id=p.event_id WHERE (e2.owner_id=? OR (? IS NOT NULL AND e2.club_id=?)) AND p.kind='ticket' AND p.used_at IS NOT NULL) checkins
    FROM ev_events e WHERE (e.owner_id=? OR (? IS NOT NULL AND e.club_id=?)) AND e.status IN ('open','closed')`).bind(ownerId, clubId, clubId, ownerId, clubId, clubId, ownerId, clubId, clubId).first();
  return { events: r?.events || 0, tickets: r?.tickets || 0, checkins: r?.checkins || 0 };
}
/* 행사가 끝나고 180일이 지나면 구매자 연락처·학번을 지웁니다 */
export async function purge(env) {
  const D = env.DB;
  const old = await all(D.prepare(`SELECT id FROM ev_events WHERE purged=0 AND COALESCE(end_at,start_at,created_at) < ? LIMIT 20`).bind(new Date(Date.now() - 180 * 86400000).toISOString()));
  for (const e of old) await D.batch([
    D.prepare(`UPDATE ev_orders SET name=substr(name,1,1)||'**', phone=NULL, email=NULL, sid=NULL, dept=NULL, payer=NULL WHERE event_id=?`).bind(e.id),
    D.prepare('DELETE FROM ev_roster WHERE event_id=?').bind(e.id),
    D.prepare('UPDATE ev_events SET purged=1 WHERE id=?').bind(e.id),
  ]);
  return old.length;
}

/* 은행 입금 알림 붙여넣기 → 금액·이름 찾기 */
const STOP = /(입금|출금|이체|잔액|원|일시|승인|알림|농협|국민|신한|우리|하나|기업|카카오뱅크|카카오|토스|케이뱅크|새마을|우체국|수협|부산|대구|경남|광주|전북|제주|SC|씨티|체크|계좌|보통예금|님|으로|에서|받음|보냄)/g;
export function parseBank(text) {
  return String(text || '').split(/\n+/).map((l) => l.trim()).filter(Boolean).slice(0, 300).map((line) => {
    const nums = [...line.matchAll(/(\d{1,3}(?:,\d{3})+|\d{3,9})\s*원/g)].map((m) => parseInt(m[1].replace(/,/g, ''), 10));
    const amount = nums.length ? nums[0] : (() => { const m = line.match(/\d{1,3}(?:,\d{3})+/); return m ? parseInt(m[0].replace(/,/g, ''), 10) : 0; })();
    const rest = line.replace(/[\d,:./\-[\]()*]+/g, ' ').replace(STOP, ' ');
    const names = (rest.match(/[가-힣A-Za-z]{2,12}/g) || []).filter((w) => !/^(KB|NH|IBK|BNK|DGB)$/i.test(w));
    return { line, amount, name: names[0] || '', names };
  }).filter((x) => x.amount > 0);
}

/* ══════════ 회원·공개 API: /api/ev/* ══════════ */
export async function evRoute({ request, env, seg, method, me }) {
  await ensure(env);
  const D = env.DB;
  const route = seg.join('/');
  const u = new URL(request.url).searchParams;
  const need = () => (me ? null : bad('로그인이 필요합니다.', 401));

  /* ── 공개 행사 목록 ── */
  if (route === 'events' && method === 'GET') {
    const where = [`e.status='open'`, `e.visibility='public'`, 'e.hidden=0', `(e.end_at IS NULL OR e.end_at >= ?)`]; const args = [new Date(Date.now() - 86400000).toISOString()];
    if (KINDS[u.get('kind')]) { where.push('e.kind=?'); args.push(u.get('kind')); }
    if (u.get('q')) { where.push('(e.title LIKE ? OR e.org LIKE ? OR e.place LIKE ?)'); const q = '%' + clean(u.get('q'), 30) + '%'; args.push(q, q, q); }
    if (u.get('sponsor') === '1') where.push('e.sponsor_open=1');
    const rows = await all(D.prepare(`SELECT e.*, (SELECT MIN(price) FROM ev_items i WHERE i.event_id=e.id AND i.active=1 AND i.type='ticket') min_price, (SELECT COUNT(*) FROM ev_items i WHERE i.event_id=e.id AND i.active=1 AND i.type='goods') goods_n
      FROM ev_events e WHERE ${where.join(' AND ')} ORDER BY e.featured DESC, COALESCE(e.start_at, e.created_at) LIMIT 60`).bind(...args));
    return json({ events: rows.map((e) => ({ ...evPublic(e), min_price: e.min_price, goods_n: e.goods_n })) }, 200, { 'Cache-Control': 'public, max-age=30' });
  }

  /* ── 협찬 보드 ── */
  if (route === 'sponsor' && method === 'GET') {
    const evs = await all(D.prepare(`SELECT * FROM ev_events WHERE sponsor_open=1 AND hidden=0 AND status IN ('open','draft') AND visibility='public' AND (end_at IS NULL OR end_at >= ?) ORDER BY COALESCE(start_at, created_at) LIMIT 60`).bind(now()));
    const cards = [];
    for (const e of evs) cards.push({ ...evPublic(e), sponsor: safe(e.sponsor, {}), record: await trackRecord(env, e.owner_id, e.club_id) });
    const offers = await all(D.prepare(`SELECT id,brand,kind,title,offer,want,target,region,url,created_at FROM sp_offers WHERE status='open' ORDER BY created_at DESC LIMIT 60`));
    return json({ events: cards, offers, slots: SLOTS, wants: WANTS });
  }
  if (route === 'sponsor/offer' && method === 'POST') {
    const b = await body(request);
    const brand = clean(b.brand, 40), title = clean(b.title, 80), contact = clean(b.contact, 80);
    if (!brand || title.length < 4 || contact.length < 5) return bad('브랜드 이름, 제안 제목, 연락처를 적어 주세요.');
    if (!b.agree) return bad('개인정보 수집·이용에 동의해 주세요.');
    if (looksSpam(brand + title + b.offer)) return bad('올릴 수 없는 내용이 들어 있습니다.');
    const h = await ipHash(request, env);
    const n = await D.prepare('SELECT COUNT(*) n FROM sp_offers WHERE ip_hash=? AND created_at > ?').bind(h, new Date(Date.now() - 3600000).toISOString()).first();
    if (n.n >= 5) return bad('잠시 뒤에 다시 올려 주세요.', 429);
    const id = rid('o', 7);
    await D.prepare('INSERT INTO sp_offers (id,okey,brand,kind,title,offer,want,target,region,url,contact_name,contact,status,ip_hash,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, randomToken(10), brand, WANTS[b.kind] ? b.kind : 'goods', title, clean(b.offer, 1500), clean(b.want, 600), clean(b.target, 200), clean(b.region, 40), /^https?:\/\//.test(b.url || '') ? clean(b.url, 200) : '', clean(b.contact_name, 30), contact, 'pending', h, now()).run();
    return json({ ok: true, id });
  }
  if (route === 'sponsor/propose' && method === 'POST') { // 브랜드 → 행사
    const b = await body(request);
    const ev = await loadEvent(env, clean(b.event_id, 20));
    if (!ev || !ev.sponsor_open || ev.hidden) return bad('협찬을 받고 있는 행사가 아닙니다.', 404);
    const brand = clean(b.brand, 40), contact = clean(b.contact, 80), msg = clean(b.message, 1500);
    if (!brand || contact.length < 5 || msg.length < 10) return bad('브랜드 이름, 연락처, 제안 내용을 적어 주세요.');
    if (!b.agree) return bad('개인정보 수집·이용에 동의해 주세요.');
    const h = await ipHash(request, env);
    const n = await D.prepare('SELECT COUNT(*) n FROM sp_matches WHERE ip_hash=? AND created_at > ?').bind(h, new Date(Date.now() - 3600000).toISOString()).first();
    if (n.n >= 8) return bad('잠시 뒤에 다시 보내 주세요.', 429);
    await D.prepare('INSERT INTO sp_matches (id,offer_id,event_id,side,brand,contact_name,contact,message,status,ip_hash,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
      .bind(rid('x', 8), null, ev.id, 'brand', brand, clean(b.contact_name, 30), contact, msg, 'requested', h, now()).run();
    return json({ ok: true });
  }
  if (route === 'sponsor/apply' && method === 'POST') { // 단체 → 브랜드 제안
    const e = need(); if (e) return e;
    const b = await body(request);
    const ev = await loadEvent(env, clean(b.event_id, 20));
    if (!(await canManage(env, ev, me))) return bad('내가 운영하는 행사를 골라 주세요.', 403);
    const of = await D.prepare(`SELECT * FROM sp_offers WHERE id=? AND status='open'`).bind(clean(b.offer_id, 20)).first();
    if (!of) return bad('마감되었거나 없는 제안입니다.', 404);
    const dup = await D.prepare(`SELECT 1 x FROM sp_matches WHERE offer_id=? AND event_id=? AND status NOT IN ('declined')`).bind(of.id, ev.id).first();
    if (dup) return bad('이미 신청한 제안입니다.');
    await D.prepare('INSERT INTO sp_matches (id,offer_id,event_id,side,brand,message,status,created_at) VALUES (?,?,?,?,?,?,?,?)')
      .bind(rid('x', 8), of.id, ev.id, 'org', of.brand, clean(b.message, 1500), 'requested', now()).run();
    return json({ ok: true });
  }

  /* ── 견적 요청 ── */
  if (route === 'quote' && method === 'POST') {
    const b = await body(request);
    const org = clean(b.org, 60), name = clean(b.name, 30), contact = clean(b.contact, 80);
    if (!org || !name || contact.length < 5) return bad('단체 이름, 담당자 이름, 연락처를 적어 주세요.');
    const needs = (Array.isArray(b.needs) ? b.needs : []).filter((k) => NEEDS[k]);
    if (!needs.length) return bad('필요한 것을 하나 이상 골라 주세요.');
    const people = int(b.people, 0, 1, 20000);
    if (!people) return bad('예상 인원을 적어 주세요.');
    if (!b.agree) return bad('개인정보 수집·이용에 동의해 주세요.');
    const h = await ipHash(request, env);
    const n = await D.prepare('SELECT COUNT(*) n FROM ev_quotes WHERE ip_hash=? AND created_at > ?').bind(h, new Date(Date.now() - 3600000).toISOString()).first();
    if (n.n >= 6) return bad('잠시 뒤에 다시 요청해 주세요.', 429);
    let evId = null;
    if (me && b.event_id) { const ev = await loadEvent(env, clean(b.event_id, 20)); if (await canManage(env, ev, me)) evId = ev.id; }
    const id = 'q' + code6().toLowerCase() + Math.random().toString(36).slice(2, 5), key = randomToken(10);
    await D.prepare('INSERT INTO ev_quotes (id,qkey,member_id,club_id,event_id,org,name,contact,kind,people,date_from,date_to,region,needs,budget,body,status,ip_hash,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, key, me?.id || null, me?.club_id || null, evId, org, name, contact, KINDS[b.kind] ? b.kind : 'etc', people, clean(b.date_from, 10) || null, clean(b.date_to, 10) || null, clean(b.region, 40), JSON.stringify(needs), clean(b.budget, 60), clean(b.body, 2000), 'new', h, now()).run();
    return json({ ok: true, id, key });
  }
  if (seg[0] === 'quote' && seg[1]) {
    const q = await D.prepare('SELECT * FROM ev_quotes WHERE id=?').bind(seg[1]).first();
    const okey = u.get('k') || (await body(request.clone())).k;
    if (!q || !(okey === q.qkey || (me && q.member_id === me.id))) return bad('견적 요청을 찾을 수 없습니다.', 404);
    const optsRows = await all(D.prepare('SELECT * FROM ev_quote_opts WHERE quote_id=? ORDER BY supply + fee').bind(q.id));
    if (!seg[2] && method === 'GET') return json({ quote: { ...q, qkey: undefined, ip_hash: undefined, needs: safe(q.needs, []), needNames: safe(q.needs, []).map((k) => NEEDS[k]) }, options: optsRows.map((o) => ({ ...o, total: o.supply + o.fee })) });
    if (seg[2] === 'choose' && method === 'POST') {
      const b = await body(request);
      const op = optsRows.find((o) => o.id === b.option_id);
      if (!op) return bad('고를 견적을 확인해 주세요.');
      await D.prepare(`UPDATE ev_quotes SET status='chosen', chosen=?, updated_at=? WHERE id=?`).bind(op.id, now(), q.id).run();
      return json({ ok: true });
    }
    if (seg[2] === 'cancel' && method === 'POST') { await D.prepare(`UPDATE ev_quotes SET status='cancelled', updated_at=? WHERE id=?`).bind(now(), q.id).run(); return json({ ok: true }); }
  }

  /* ── 티켓 보기 (주문 코드 + 비밀 키) ── */
  if (route === 'ticket/find' && method === 'POST') {
    const b = await body(request);
    const o = await D.prepare('SELECT code, okey, phone FROM ev_orders WHERE code=?').bind(clean(b.code, 8).toUpperCase()).first();
    if (!o || !o.phone || o.phone !== phoneOf(b.phone)) return bad('주문 코드와 휴대폰 번호가 맞지 않습니다.', 404);
    return json({ code: o.code, k: o.okey });
  }
  if (route === 'ticket' || route === 'ticket/cancel') {
    const src = method === 'GET' ? { code: u.get('c'), k: u.get('k') } : await body(request);
    const o = await D.prepare('SELECT * FROM ev_orders WHERE code=?').bind(clean(src.code, 8).toUpperCase()).first();
    if (!o || o.okey !== src.k) return bad('티켓을 찾을 수 없습니다. 주소를 다시 확인해 주세요.', 404);
    if (o.status === 'pending' && o.expires_at < now()) { await cancelOrder(env, o.id, '입금 기한이 지나 자동 취소'); o.status = 'cancelled'; }
    const ev = await loadEvent(env, o.event_id);
    if (route === 'ticket/cancel' && method === 'POST') {
      if (o.status === 'pending') { await cancelOrder(env, o.id, '구매자가 취소'); return json({ ok: true, status: 'cancelled' }); }
      if (o.status === 'paid') { await D.prepare('UPDATE ev_orders SET refund_req=1 WHERE id=?').bind(o.id).run(); return json({ ok: true, status: 'refund_requested' }); }
      return bad('이미 취소된 주문입니다.');
    }
    const lines = await all(D.prepare('SELECT l.option, l.qty, l.price, i.name, i.type FROM ev_lines l JOIN ev_items i ON i.id=l.item_id WHERE l.order_id=?').bind(o.id));
    const passes = o.status === 'paid' ? await all(D.prepare('SELECT id, kind, label, used_at FROM ev_passes WHERE order_id=? ORDER BY kind DESC, label').bind(o.id)) : [];
    const w = curWin();
    for (const p of passes) if (!p.used_at) p.tokens = await Promise.all([0, 1, 2, 3, 4].map((i) => qrToken(env, p.id, w + i)));
    return json({
      order: { code: o.code, name: o.name, status: o.status, total: o.total, payer: o.payer, expires_at: o.expires_at, created_at: o.created_at, paid_at: o.paid_at, refund_req: !!o.refund_req, roster_ok: !!o.roster_ok },
      event: { ...evPublic(ev), bank: o.status === 'pending' ? ev.bank : undefined, account: o.status === 'pending' ? ev.account : undefined, holder: o.status === 'pending' ? ev.holder : undefined },
      lines, passes, win: w, winSec: WIN, serverNow: Date.now(),
    });
  }

  /* ── 결산 공개 ── */
  if (seg[0] === 'report' && seg[1] && method === 'GET') {
    const ev = await loadEvent(env, seg[1]);
    if (!ev || ev.hidden) return bad('행사를 찾을 수 없습니다.', 404);
    if (!ev.report_public && !(await canManage(env, ev, me))) return bad('결산을 공개하지 않은 행사입니다.', 403);
    return json(await settlement(env, ev, { publicView: true }));
  }

  /* ── 공개 행사 한 건 + 주문 ── */
  if (seg[0] === 'events' && seg[1] && !seg[2] && method === 'GET') {
    const ev = await loadEvent(env, seg[1]);
    const manage = await canManage(env, ev, me);
    if (!ev || ev.hidden || (ev.status === 'draft' && !manage)) return bad('행사를 찾을 수 없습니다.', 404);
    await expire(env, ev.id);
    const items = await all(D.prepare('SELECT * FROM ev_items WHERE event_id=? AND active=1 ORDER BY type DESC, sort, created_at').bind(ev.id));
    return json({ event: evPublic(ev), items: items.map((i) => ({ ...itemOut(i), state: saleState(i) })), manage, paid: items.some((i) => i.price > 0), hasRoster: !!(await D.prepare('SELECT 1 x FROM ev_roster WHERE event_id=? LIMIT 1').bind(ev.id).first()) });
  }
  if (seg[0] === 'events' && seg[1] && seg[2] === 'order' && method === 'POST') {
    const ev = await loadEvent(env, seg[1]);
    if (!ev || ev.hidden || ev.status !== 'open') return bad('지금은 신청을 받지 않는 행사입니다.', 409);
    const b = await body(request);
    const name = clean(b.name, 20), phone = phoneOf(b.phone);
    if (name.length < 2) return bad('이름을 적어 주세요.');
    if (phone.length < 10) return bad('휴대폰 번호를 확인해 주세요.');
    if (!b.agree) return bad('개인정보 수집·이용에 동의해 주세요.');
    const email = clean(b.email, 80); if (ev.ask_email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad('이메일을 확인해 주세요.');
    const sid = clean(b.sid, 20).replace(/\s/g, ''); if (ev.ask_sid && !sid) return bad('학번을 적어 주세요.');
    const h = await ipHash(request, env);
    // 같은 학교 와이파이에서 여러 명이 신청하는 경우를 생각해 행사별로 넉넉하게 막고, 같은 번호의 반복 신청은 따로 막습니다
    const since = new Date(Date.now() - 600000).toISOString();
    const recent = await D.prepare('SELECT COUNT(*) n FROM ev_orders WHERE event_id=? AND ip_hash=? AND created_at > ?').bind(ev.id, h, since).first();
    if (recent.n >= 60) return bad('같은 곳에서 신청이 너무 많이 들어오고 있습니다. 잠시 뒤에 다시 시도해 주세요.', 429);
    const samePhone = await D.prepare(`SELECT COUNT(*) n FROM ev_orders WHERE event_id=? AND phone=? AND status='pending'`).bind(ev.id, phone).first();
    if (samePhone.n >= 3) return bad('입금하지 않은 신청이 이미 세 건 있습니다. 먼저 입금하거나 취소해 주세요.', 429);
    await expire(env, ev.id);
    const want = (Array.isArray(b.lines) ? b.lines : []).map((l) => ({ item_id: clean(l.item_id, 20), option: clean(l.option, 30), qty: int(l.qty, 0, 0, 50) })).filter((l) => l.qty > 0).slice(0, 20);
    if (!want.length) return bad('티켓이나 상품을 하나 이상 골라 주세요.');
    const items = Object.fromEntries((await all(D.prepare('SELECT * FROM ev_items WHERE event_id=? AND active=1').bind(ev.id))).map((i) => [i.id, i]));
    const rosterOk = await rosterMatch(env, ev.id, sid, name);
    let total = 0; const priced = [];
    const qtyBy = {};
    for (const l of want) {
      const it = items[l.item_id]; if (!it) return bad('없는 상품이 들어 있습니다. 화면을 새로 고쳐 주세요.');
      const st = saleState(it); if (st !== 'on') return bad(`${it.name}: ${{ soon: '아직 판매 전입니다.', ended: '판매가 끝났습니다.', soldout: '매진되었습니다.', off: '판매하지 않습니다.' }[st]}`);
      const op = it.options ? it.options.split(',').map((s) => s.trim()).filter(Boolean) : [];
      if (op.length && !op.includes(l.option)) return bad(`${it.name}: 옵션을 골라 주세요.`);
      if (it.roster_only && !rosterOk) return bad(`${it.name}: ${ev.roster_label || '명단'} 확인이 필요합니다. 학번과 이름을 명단과 같게 적어 주세요.`);
      qtyBy[it.id] = (qtyBy[it.id] || 0) + l.qty;
      const price = rosterOk && it.roster_price != null ? it.roster_price : it.price;
      total += price * l.qty; priced.push({ ...l, price, it });
    }
    for (const [iid, q] of Object.entries(qtyBy)) {
      const it = items[iid];
      const prev = await D.prepare(`SELECT COALESCE(SUM(l.qty),0) n FROM ev_lines l JOIN ev_orders o ON o.id=l.order_id WHERE l.item_id=? AND o.status IN ('pending','paid') AND (o.phone=? ${sid ? 'OR o.sid=?' : ''})`).bind(...[iid, phone, ...(sid ? [sid] : [])]).first();
      if (q + prev.n > it.per_max) return bad(`${it.name}: 한 사람이 ${it.per_max}개까지 신청할 수 있습니다.${prev.n ? ` (이미 ${prev.n}개 신청)` : ''}`);
    }
    if (total > 0 && !(ev.bank && ev.account)) return bad('주최 측이 입금 계좌를 아직 정하지 않았습니다.', 409);
    // 재고 잡기: 하나라도 모자라면 되돌립니다
    const taken = [];
    for (const [iid, q] of Object.entries(qtyBy)) {
      const r = await D.prepare('UPDATE ev_items SET sold = sold + ? WHERE id=? AND (stock=0 OR sold + ? <= stock)').bind(q, iid, q).run();
      if (!r.meta.changes) { for (const [tid, tq] of taken) await D.prepare('UPDATE ev_items SET sold = MAX(0, sold - ?) WHERE id=?').bind(tq, tid).run(); return bad(`${items[iid].name}: 남은 수량이 모자랍니다.`, 409); }
      taken.push([iid, q]);
    }
    let code; for (let i = 0; i < 6; i++) { code = code6(); if (!(await D.prepare('SELECT 1 x FROM ev_orders WHERE code=?').bind(code).first())) break; }
    const id = rid('r', 10), okey = randomToken(12);
    const payer = clean(b.payer, 20) || name;
    const expires = new Date(Date.now() + (ev.pay_hours || 24) * 3600000).toISOString();
    await D.batch([
      D.prepare('INSERT INTO ev_orders (id,event_id,code,okey,member_id,name,phone,email,sid,dept,roster_ok,payer,total,status,ip_hash,expires_at,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, ev.id, code, okey, me?.id || null, name, phone, email || null, sid || null, clean(b.dept, 30) || null, rosterOk ? 1 : 0, payer, total, total ? 'pending' : 'paid', h, expires, now()),
      ...priced.map((l) => D.prepare('INSERT INTO ev_lines (order_id,item_id,option,qty,price) VALUES (?,?,?,?,?)').bind(id, l.item_id, l.option, l.qty, l.price)),
    ]);
    if (!total) { await D.prepare('UPDATE ev_orders SET paid_at=? WHERE id=?').bind(now(), id).run(); await issuePasses(env, id); }
    return json({ ok: true, code, k: okey, total, status: total ? 'pending' : 'paid', roster_ok: rosterOk, expires_at: expires, bank: total ? ev.bank : null, account: total ? ev.account : null, holder: total ? ev.holder : null, payer });
  }

  /* ══ 여기부터 운영자(로그인) ══ */
  if (route === 'my' && method === 'GET') {
    const e = need(); if (e) return e;
    const evs = await all(D.prepare(`SELECT e.*, (SELECT COUNT(*) FROM ev_orders o WHERE o.event_id=e.id AND o.status='paid') paid_n, (SELECT COUNT(*) FROM ev_orders o WHERE o.event_id=e.id AND o.status='pending') pending_n,
        (SELECT COALESCE(SUM(total),0) FROM ev_orders o WHERE o.event_id=e.id AND o.status='paid') revenue
      FROM ev_events e WHERE e.hidden=0 AND (e.owner_id=? OR e.id IN (SELECT event_id FROM ev_managers WHERE member_id=?)) ORDER BY COALESCE(e.start_at, e.created_at) DESC LIMIT 100`).bind(me.id, me.id));
    const quotes = await all(D.prepare(`SELECT id,qkey,org,kind,people,date_from,status,created_at,(SELECT COUNT(*) FROM ev_quote_opts WHERE quote_id=ev_quotes.id) opt_n FROM ev_quotes WHERE member_id=? ORDER BY created_at DESC LIMIT 30`).bind(me.id));
    const ids = evs.map((x) => x.id);
    const matches = ids.length ? await all(D.prepare(`SELECT m.*, e.title AS event_title FROM sp_matches m JOIN ev_events e ON e.id=m.event_id WHERE m.event_id IN (${ids.map(() => '?').join(',')}) ORDER BY m.created_at DESC LIMIT 50`).bind(...ids)) : [];
    return json({
      events: evs.map((x) => ({ ...evPublic(x), owner: x.owner_id === me.id, paid_n: x.paid_n, pending_n: x.pending_n, revenue: x.revenue })),
      quotes, matches: matches.map((m) => ({ ...m, ip_hash: undefined, contact: m.side === 'brand' && ['accepted', 'done'].includes(m.status) ? m.contact : undefined, contact_name: m.side === 'brand' && ['accepted', 'done'].includes(m.status) ? m.contact_name : undefined })),
      kinds: KINDS,
    });
  }
  if (route === 'events' && method === 'POST') {
    const e = need(); if (e) return e;
    const b = await body(request);
    const title = clean(b.title, 60), org = clean(b.org, 40);
    if (title.length < 2) return bad('행사 이름을 적어 주세요.');
    if (!org) return bad('주최 단체 이름을 적어 주세요.');
    const mine = await D.prepare('SELECT COUNT(*) n FROM ev_events WHERE owner_id=? AND created_at > ?').bind(me.id, new Date(Date.now() - 86400000).toISOString()).first();
    if (mine.n >= 20) return bad('하루에 만들 수 있는 행사는 스무 개까지입니다.');
    let clubId = null;
    if (b.club_id) { const ok = await D.prepare(`SELECT 1 x FROM club_members WHERE club_id=? AND member_id=? AND role IN ('owner','staff')`).bind(b.club_id, me.id).first(); if (ok) clubId = b.club_id; }
    const id = rid('e', 7);
    const kind = KINDS[b.kind] ? b.kind : 'etc';
    await D.prepare('INSERT INTO ev_events (id,owner_id,club_id,org,kind,title,summary,place,start_at,end_at,emoji,color,status,staff_key,ask_sid,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(id, me.id, clubId, org, kind, title, clean(b.summary, 160), clean(b.place, 80), isoOrNull(b.start_at), isoOrNull(b.end_at), clean(b.emoji, 4) || KINDS[kind][1], /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : '#1E9D97', 'draft', randomToken(8), b.ask_sid ? 1 : 0, now()).run();
    const tpl = Array.isArray(b.items) ? b.items.slice(0, 12) : [];
    if (tpl.length) await D.batch(tpl.map((it, i) => D.prepare('INSERT INTO ev_items (id,event_id,type,name,descr,price,roster_price,roster_only,stock,per_max,options,sort,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(rid('i', 7), id, it.type === 'goods' ? 'goods' : 'ticket', clean(it.name, 40) || '참가권', clean(it.descr, 200), int(it.price), it.roster_price === '' || it.roster_price == null ? null : int(it.roster_price), it.roster_only ? 1 : 0, int(it.stock), int(it.per_max, 4, 1, 50) || 4, opts(it.options).join(','), i, now())));
    return json({ ok: true, id });
  }

  if (seg[0] === 'events' && seg[1]) {
    const e0 = need(); if (e0) return e0;
    const ev = await loadEvent(env, seg[1]);
    if (!ev || ev.hidden) return bad('행사를 찾을 수 없습니다.', 404);
    if (!(await canManage(env, ev, me))) return bad('이 행사를 운영하는 사람만 볼 수 있습니다.', 403);
    const isOwner = ev.owner_id === me.id;
    const sub = seg.slice(2).join('/');

    if (sub === 'manage' && method === 'GET') {
      await expire(env, ev.id);
      const [items, st, scans, rosterN, mgrs, ledger, matches] = await Promise.all([
        all(D.prepare(`SELECT i.*, (SELECT COALESCE(SUM(l.qty),0) FROM ev_lines l JOIN ev_orders o ON o.id=l.order_id WHERE l.item_id=i.id AND o.status='paid') paid_qty,
            (SELECT COUNT(*) FROM ev_passes p WHERE p.item_id=i.id AND p.used_at IS NOT NULL) used_n, (SELECT COUNT(*) FROM ev_passes p WHERE p.item_id=i.id) pass_n FROM ev_items i WHERE i.event_id=? ORDER BY i.type DESC, i.sort, i.created_at`).bind(ev.id)),
        D.prepare(`SELECT SUM(CASE WHEN status='paid' THEN 1 ELSE 0 END) paid, SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) pending, SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) cancelled,
            COALESCE(SUM(CASE WHEN status='paid' THEN total END),0) revenue, COALESCE(SUM(CASE WHEN status='pending' THEN total END),0) waiting, SUM(CASE WHEN refund_req=1 AND status='paid' THEN 1 ELSE 0 END) refund_req FROM ev_orders WHERE event_id=?`).bind(ev.id).first(),
        all(D.prepare('SELECT s.result, s.by, s.created_at, p.label FROM ev_scans s LEFT JOIN ev_passes p ON p.id=s.pass_id WHERE s.event_id=? ORDER BY s.id DESC LIMIT 12').bind(ev.id)),
        D.prepare('SELECT COUNT(*) n FROM ev_roster WHERE event_id=?').bind(ev.id).first(),
        all(D.prepare('SELECT m.id, m.nick, m.avatar FROM ev_managers g JOIN members m ON m.id=g.member_id WHERE g.event_id=?').bind(ev.id)),
        all(D.prepare('SELECT * FROM ev_ledger WHERE event_id=? ORDER BY id').bind(ev.id)),
        all(D.prepare('SELECT * FROM sp_matches WHERE event_id=? ORDER BY created_at DESC').bind(ev.id)),
      ]);
      const owner = await D.prepare('SELECT nick FROM members WHERE id=?').bind(ev.owner_id).first();
      return json({
        event: { ...evPublic(ev), visibility: ev.visibility, bank: ev.bank, account: ev.account, holder: ev.holder, staff_key: ev.staff_key, sponsor: safe(ev.sponsor, {}), co_orgs: safe(ev.co_orgs, []), owner_nick: owner?.nick, copied_from: ev.copied_from },
        items: items.map((i) => ({ ...itemOut(i), paid_qty: i.paid_qty, used_n: i.used_n, pass_n: i.pass_n, state: saleState(i) })),
        stats: { paid: st?.paid || 0, pending: st?.pending || 0, cancelled: st?.cancelled || 0, revenue: st?.revenue || 0, waiting: st?.waiting || 0, refund_req: st?.refund_req || 0 },
        scans, roster: rosterN.n, managers: mgrs, isOwner, ledger, record: await trackRecord(env, ev.owner_id, ev.club_id),
        matches: matches.map((m) => ({ ...m, ip_hash: undefined, contact: m.side === 'brand' && ['accepted', 'done'].includes(m.status) ? m.contact : undefined, contact_name: m.side === 'brand' && ['accepted', 'done'].includes(m.status) ? m.contact_name : undefined })),
        kinds: KINDS, slots: SLOTS, wants: WANTS,
      });
    }
    if (!sub && method === 'POST') { // 행사 정보 고치기
      const b = await body(request);
      const status = ['draft', 'open', 'closed'].includes(b.status) ? b.status : ev.status;
      if (status === 'open') {
        const paidItem = await D.prepare('SELECT 1 x FROM ev_items WHERE event_id=? AND active=1 AND price > 0 LIMIT 1').bind(ev.id).first();
        const anyItem = await D.prepare('SELECT 1 x FROM ev_items WHERE event_id=? AND active=1 LIMIT 1').bind(ev.id).first();
        if (!anyItem) return bad('티켓이나 상품을 하나 이상 만든 뒤에 열어 주세요.');
        const bank = clean(b.bank ?? ev.bank, 30), account = clean(b.account ?? ev.account, 40);
        if (paidItem && !(bank && account)) return bad('유료 상품이 있으면 입금 받을 은행과 계좌를 먼저 적어 주세요.');
      }
      const sponsor = b.sponsor && typeof b.sponsor === 'object' ? {
        people: int(b.sponsor.people, 0, 0, 1000000), audience: clean(b.sponsor.audience, 200), channels: clean(b.sponsor.channels, 300),
        slots: (b.sponsor.slots || []).filter((k) => SLOTS[k]), wants: (b.sponsor.wants || []).filter((k) => WANTS[k]), note: clean(b.sponsor.note, 600),
      } : safe(ev.sponsor, {});
      const co = Array.isArray(b.co_orgs) ? b.co_orgs.slice(0, 8).map((c) => ({ name: clean(c.name, 30), share: int(c.share, 0, 0, 100) })).filter((c) => c.name) : safe(ev.co_orgs, []);
      const pick = (k, max) => (b[k] !== undefined ? clean(b[k], max) : ev[k]);
      await D.prepare(`UPDATE ev_events SET org=?, kind=?, title=?, summary=?, body=?, place=?, start_at=?, end_at=?, emoji=?, color=?, status=?, visibility=?, bank=?, account=?, holder=?, pay_hours=?, notice=?, refund=?, ask_sid=?, ask_email=?, roster_label=?, report_public=?, sponsor_open=?, sponsor=?, co_orgs=?, updated_at=? WHERE id=?`)
        .bind(pick('org', 40) || ev.org, KINDS[b.kind] ? b.kind : ev.kind, pick('title', 60) || ev.title, pick('summary', 160), pick('body', 5000), pick('place', 80),
          b.start_at !== undefined ? isoOrNull(b.start_at) : ev.start_at, b.end_at !== undefined ? isoOrNull(b.end_at) : ev.end_at, pick('emoji', 4) || ev.emoji, /^#[0-9a-fA-F]{6}$/.test(b.color || '') ? b.color : ev.color,
          status, b.visibility === 'link' ? 'link' : b.visibility === 'public' ? 'public' : ev.visibility, pick('bank', 30), pick('account', 40), pick('holder', 30),
          PAY_HOURS.includes(int(b.pay_hours)) ? int(b.pay_hours) : ev.pay_hours, pick('notice', 2000), pick('refund', 1000),
          b.ask_sid !== undefined ? (b.ask_sid ? 1 : 0) : ev.ask_sid, b.ask_email !== undefined ? (b.ask_email ? 1 : 0) : ev.ask_email, pick('roster_label', 30) || '학생회비 납부자',
          b.report_public !== undefined ? (b.report_public ? 1 : 0) : ev.report_public, b.sponsor_open !== undefined ? (b.sponsor_open ? 1 : 0) : ev.sponsor_open, JSON.stringify(sponsor), JSON.stringify(co), now(), ev.id).run();
      return json({ ok: true, status });
    }
    if (sub === 'copy' && method === 'POST') { // 작년 행사 그대로 복사 (인수인계)
      const id = rid('e', 7);
      await D.prepare(`INSERT INTO ev_events (id,owner_id,club_id,org,kind,title,summary,body,place,emoji,color,status,visibility,bank,account,holder,pay_hours,notice,refund,ask_sid,ask_email,roster_label,staff_key,sponsor,co_orgs,copied_from,created_at)
        SELECT ?,?,club_id,org,kind,title || ' (복사본)',summary,body,place,emoji,color,'draft',visibility,bank,account,holder,pay_hours,notice,refund,ask_sid,ask_email,roster_label,?,sponsor,co_orgs,id,? FROM ev_events WHERE id=?`).bind(id, me.id, randomToken(8), now(), ev.id).run();
      const its = await all(D.prepare('SELECT * FROM ev_items WHERE event_id=? AND active=1').bind(ev.id));
      if (its.length) await D.batch(its.map((i) => D.prepare('INSERT INTO ev_items (id,event_id,type,name,descr,price,roster_price,roster_only,stock,per_max,options,sort,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(rid('i', 7), id, i.type, i.name, i.descr, i.price, i.roster_price, i.roster_only, i.stock, i.per_max, i.options, i.sort, now())));
      return json({ ok: true, id });
    }
    if (sub === 'items' && method === 'POST') {
      const b = await body(request);
      const name = clean(b.name, 40); if (!name) return bad('상품 이름을 적어 주세요.');
      const vals = [b.type === 'goods' ? 'goods' : 'ticket', name, clean(b.descr, 200), int(b.price), b.roster_price === '' || b.roster_price == null ? null : int(b.roster_price), b.roster_only ? 1 : 0, int(b.stock), int(b.per_max, 4, 1, 50) || 4, opts(b.options).join(','), isoOrNull(b.sale_start), isoOrNull(b.sale_end), int(b.sort)];
      if (b.id) {
        const it = await D.prepare('SELECT * FROM ev_items WHERE id=? AND event_id=?').bind(b.id, ev.id).first(); if (!it) return bad('상품을 찾을 수 없습니다.', 404);
        if (vals[6] && vals[6] < it.sold) return bad(`이미 ${it.sold}개가 신청되어 수량을 그보다 줄일 수 없습니다.`);
        await D.prepare('UPDATE ev_items SET type=?, name=?, descr=?, price=?, roster_price=?, roster_only=?, stock=?, per_max=?, options=?, sale_start=?, sale_end=?, sort=?, active=1 WHERE id=?').bind(...vals, it.id).run();
        return json({ ok: true, id: it.id });
      }
      const n = await D.prepare('SELECT COUNT(*) n FROM ev_items WHERE event_id=?').bind(ev.id).first(); if (n.n >= 30) return bad('상품은 서른 개까지 만들 수 있습니다.');
      const id = rid('i', 7);
      await D.prepare('INSERT INTO ev_items (type,name,descr,price,roster_price,roster_only,stock,per_max,options,sale_start,sale_end,sort,id,event_id,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(...vals, id, ev.id, now()).run();
      return json({ ok: true, id });
    }
    if (seg[2] === 'items' && seg[3] && method === 'DELETE') {
      const it = await D.prepare('SELECT * FROM ev_items WHERE id=? AND event_id=?').bind(seg[3], ev.id).first(); if (!it) return bad('상품을 찾을 수 없습니다.', 404);
      if (it.sold > 0) await D.prepare('UPDATE ev_items SET active=0 WHERE id=?').bind(it.id).run(); else await D.prepare('DELETE FROM ev_items WHERE id=?').bind(it.id).run();
      return json({ ok: true, kept: it.sold > 0 });
    }
    if (sub === 'orders' && method === 'GET') {
      await expire(env, ev.id);
      const where = ['o.event_id=?']; const args = [ev.id];
      const status = u.get('status'); if (['paid', 'pending', 'cancelled'].includes(status)) { where.push('o.status=?'); args.push(status); } else if (status === 'refund') where.push(`o.refund_req=1 AND o.status='paid'`);
      if (u.get('q')) { const q = '%' + clean(u.get('q'), 30) + '%'; where.push('(o.name LIKE ? OR o.payer LIKE ? OR o.code LIKE ? OR o.phone LIKE ? OR o.sid LIKE ?)'); args.push(q, q, q, q, q); }
      const rows = await all(D.prepare(`SELECT o.* FROM ev_orders o WHERE ${where.join(' AND ')} ORDER BY o.created_at DESC LIMIT 300`).bind(...args));
      const ids = rows.map((r) => r.id);
      const lines = ids.length ? await all(D.prepare(`SELECT l.*, i.name FROM ev_lines l JOIN ev_items i ON i.id=l.item_id WHERE l.order_id IN (${ids.map(() => '?').join(',')})`).bind(...ids)) : [];
      const used = ids.length ? await all(D.prepare(`SELECT order_id, COUNT(*) n, SUM(CASE WHEN used_at IS NOT NULL THEN 1 ELSE 0 END) used FROM ev_passes WHERE order_id IN (${ids.map(() => '?').join(',')}) GROUP BY order_id`).bind(...ids)) : [];
      const um = Object.fromEntries(used.map((x) => [x.order_id, x]));
      return json({ orders: rows.map((o) => ({ id: o.id, code: o.code, name: o.name, phone: o.phone, email: o.email, sid: o.sid, dept: o.dept, roster_ok: !!o.roster_ok, payer: o.payer, total: o.total, status: o.status, refund_req: !!o.refund_req, memo: o.memo, created_at: o.created_at, paid_at: o.paid_at, expires_at: o.expires_at,
        lines: lines.filter((l) => l.order_id === o.id).map((l) => ({ name: l.name, option: l.option, qty: l.qty, price: l.price })), passes: um[o.id]?.n || 0, used: um[o.id]?.used || 0 })) });
    }
    if (seg[2] === 'orders' && seg[3] && method === 'POST') {
      const o = await D.prepare('SELECT * FROM ev_orders WHERE id=? AND event_id=?').bind(seg[3], ev.id).first(); if (!o) return bad('주문을 찾을 수 없습니다.', 404);
      const b = await body(request);
      if (b.action === 'paid') { if (!(await markPaid(env, o, `입금 확인(${me.nick})`))) return bad('입금 대기 중인 주문만 확인할 수 있습니다.'); }
      else if (b.action === 'cancel' || b.action === 'refund') { if (!(await cancelOrder(env, o.id, b.action === 'refund' ? `환불 처리(${me.nick})` : `주최 측 취소(${me.nick})`))) return bad('이미 취소된 주문입니다.'); await D.prepare('UPDATE ev_orders SET refund_req=0 WHERE id=?').bind(o.id).run(); }
      else if (b.action === 'memo') await D.prepare('UPDATE ev_orders SET memo=? WHERE id=?').bind(clean(b.memo, 300), o.id).run();
      else if (b.action === 'extend') await D.prepare(`UPDATE ev_orders SET expires_at=? WHERE id=? AND status='pending'`).bind(new Date(Date.now() + 24 * 3600000).toISOString(), o.id).run();
      else return bad('알 수 없는 작업입니다.');
      return json({ ok: true });
    }
    if (sub === 'match' && method === 'POST') { // 입금 알림 붙여넣기
      await expire(env, ev.id);
      const b = await body(request);
      const rows = parseBank(b.text);
      const pend = await all(D.prepare(`SELECT id, code, name, payer, total FROM ev_orders WHERE event_id=? AND status='pending'`).bind(ev.id));
      const usedIds = new Set();
      const out = rows.map((r) => {
        const cands = pend.filter((o) => !usedIds.has(o.id) && o.total === r.amount);
        const byName = cands.filter((o) => r.names.some((n) => n && (o.payer === n || o.name === n || (o.payer && (o.payer.includes(n) || n.includes(o.payer))) || n.includes(o.code))));
        const pickOne = byName.length === 1 ? byName[0] : null;
        if (pickOne) usedIds.add(pickOne.id);
        return { line: r.line, amount: r.amount, name: r.name, order: pickOne ? { id: pickOne.id, code: pickOne.code, name: pickOne.name, payer: pickOne.payer } : null, candidates: pickOne ? [] : (byName.length ? byName : cands).slice(0, 5).map((o) => ({ id: o.id, code: o.code, name: o.name, payer: o.payer })) };
      });
      let applied = 0;
      if (b.apply) for (const x of out) if (x.order && (await markPaid(env, x.order, `입금 대조(${me.nick})`))) applied++;
      return json({ rows: out, applied, pending: pend.length });
    }
    if (sub === 'roster') {
      if (method === 'GET') return json({ n: (await D.prepare('SELECT COUNT(*) n FROM ev_roster WHERE event_id=?').bind(ev.id).first()).n });
      if (method === 'DELETE') { await D.prepare('DELETE FROM ev_roster WHERE event_id=?').bind(ev.id).run(); return json({ ok: true, n: 0 }); }
      if (method === 'POST') {
        const b = await body(request);
        const list = String(b.text || '').split(/\n+/).slice(0, 20000).map((l) => { const p = l.split(/[\t,;\s]+/).map((x) => x.trim()).filter(Boolean); const sid = p.find((x) => /\d{4,}/.test(x)); const nm = p.find((x) => /^[가-힣A-Za-z]{2,20}$/.test(x)); return sid && nm ? [sid.replace(/[^\dA-Za-z-]/g, ''), nm] : null; }).filter(Boolean);
        if (!list.length) return bad('"학번 이름" 모양의 줄을 찾지 못했습니다. 한 줄에 한 사람씩 붙여 넣어 주세요.');
        const stmts = []; if (b.mode === 'replace') stmts.push(D.prepare('DELETE FROM ev_roster WHERE event_id=?').bind(ev.id));
        for (const [sid, nm] of list) stmts.push(D.prepare('INSERT OR REPLACE INTO ev_roster (event_id, sid, name) VALUES (?,?,?)').bind(ev.id, sid, nm));
        for (let i = 0; i < stmts.length; i += 400) await D.batch(stmts.slice(i, i + 400));
        return json({ ok: true, added: list.length, n: (await D.prepare('SELECT COUNT(*) n FROM ev_roster WHERE event_id=?').bind(ev.id).first()).n });
      }
    }
    if (sub === 'ledger') {
      if (method === 'POST') {
        const b = await body(request); const amount = int(b.amount, 0, 1, 1000000000), label = clean(b.label, 60);
        if (!label || !amount) return bad('항목과 금액을 적어 주세요.');
        await D.prepare('INSERT INTO ev_ledger (event_id, kind, cat, label, amount, memo, created_at) VALUES (?,?,?,?,?,?,?)').bind(ev.id, b.kind === 'in' ? 'in' : 'out', clean(b.cat, 20), label, amount, clean(b.memo, 200), now()).run();
        return json({ ok: true });
      }
    }
    if (seg[2] === 'ledger' && seg[3] && method === 'DELETE') { await D.prepare('DELETE FROM ev_ledger WHERE id=? AND event_id=?').bind(int(seg[3]), ev.id).run(); return json({ ok: true }); }
    if (sub === 'settle' && method === 'GET') return json(await settlement(env, ev, { publicView: false }));
    if (sub === 'csv' && method === 'GET') {
      const type = u.get('type');
      let rows;
      if (type === 'goods') {
        rows = [['상품', '옵션', '수량(입금 완료)', '수령 완료']];
        const g = await all(D.prepare(`SELECT i.name, l.option, SUM(l.qty) qty FROM ev_lines l JOIN ev_orders o ON o.id=l.order_id JOIN ev_items i ON i.id=l.item_id WHERE o.event_id=? AND o.status='paid' AND i.type='goods' GROUP BY i.name, l.option ORDER BY i.name, l.option`).bind(ev.id));
        const p = await all(D.prepare(`SELECT label, used_at FROM ev_passes WHERE event_id=? AND kind='goods'`).bind(ev.id));
        for (const x of g) rows.push([x.name, x.option || '-', x.qty, p.filter((pp) => pp.used_at && pp.label.startsWith(x.name + (x.option ? ` · ${x.option}` : ''))).length + '건']);
      } else {
        rows = [['주문코드', '상태', '이름', '휴대폰', '이메일', '학번', '학과', '명단 확인', '입금자명', '금액', '내역', '신청 시각', '입금 확인 시각', '메모']];
        const os = await all(D.prepare('SELECT * FROM ev_orders WHERE event_id=? ORDER BY created_at').bind(ev.id));
        const ls = await all(D.prepare('SELECT l.order_id, l.option, l.qty, i.name FROM ev_lines l JOIN ev_items i ON i.id=l.item_id JOIN ev_orders o ON o.id=l.order_id WHERE o.event_id=?').bind(ev.id));
        const st = { paid: '입금 완료', pending: '입금 대기', cancelled: '취소' };
        for (const o of os) rows.push([o.code, st[o.status] || o.status, o.name, o.phone, o.email, o.sid, o.dept, o.roster_ok ? 'O' : '', o.payer, o.total, ls.filter((l) => l.order_id === o.id).map((l) => `${l.name}${l.option ? '(' + l.option + ')' : ''}×${l.qty}`).join(' / '), o.created_at, o.paid_at, o.memo]);
      }
      const csv = '\ufeff' + rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
      return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${ev.id}-${type === 'goods' ? 'goods' : 'orders'}.csv"`, 'Cache-Control': 'no-store' } });
    }
    if (sub === 'staffkey' && method === 'POST') { const k = randomToken(8); await D.prepare('UPDATE ev_events SET staff_key=? WHERE id=?').bind(k, ev.id).run(); return json({ ok: true, staff_key: k }); }
    if (sub === 'managers' && method === 'POST') {
      if (!isOwner) return bad('행사를 만든 사람만 공동 운영자를 정할 수 있습니다.', 403);
      const b = await body(request);
      if (b.remove) { await D.prepare('DELETE FROM ev_managers WHERE event_id=? AND member_id=?').bind(ev.id, clean(b.remove, 20)).run(); return json({ ok: true }); }
      const m = await D.prepare(`SELECT id FROM members WHERE nick=? AND status='active'`).bind(clean(b.nick, 16)).first();
      if (!m) return bad('그 별명의 회원이 없습니다. 먼저 아웃테이블에 가입해 달라고 해 주세요.');
      if (m.id === ev.owner_id) return bad('행사를 만든 사람은 이미 운영자입니다.');
      await D.prepare('INSERT OR IGNORE INTO ev_managers (event_id, member_id, created_at) VALUES (?,?,?)').bind(ev.id, m.id, now()).run();
      return json({ ok: true });
    }
    if (seg[2] === 'matches' && seg[3] && method === 'POST') {
      const m = await D.prepare('SELECT * FROM sp_matches WHERE id=? AND event_id=?').bind(seg[3], ev.id).first(); if (!m) return bad('제안을 찾을 수 없습니다.', 404);
      const b = await body(request);
      if (b.action === 'accept' && m.side === 'brand' && m.status === 'requested') await D.prepare(`UPDATE sp_matches SET status='accepted', updated_at=? WHERE id=?`).bind(now(), m.id).run();
      else if (b.action === 'decline' && m.status === 'requested') await D.prepare(`UPDATE sp_matches SET status='declined', updated_at=? WHERE id=?`).bind(now(), m.id).run();
      else if (b.action === 'done' && ['accepted'].includes(m.status)) await D.prepare(`UPDATE sp_matches SET status='done', result=?, updated_at=? WHERE id=?`).bind(clean(b.result, 600), now(), m.id).run();
      else return bad('지금 상태에서는 할 수 없는 작업입니다.');
      return json({ ok: true });
    }
    if (method === 'DELETE' && !sub) {
      if (!isOwner) return bad('행사를 만든 사람만 지울 수 있습니다.', 403);
      const paid = await D.prepare(`SELECT COUNT(*) n FROM ev_orders WHERE event_id=? AND status IN ('paid','pending')`).bind(ev.id).first();
      if (paid.n) return bad('신청이 들어온 행사는 지울 수 없습니다. 판매를 마감으로 바꿔 주세요.');
      await D.prepare('UPDATE ev_events SET hidden=1 WHERE id=?').bind(ev.id).run();
      return json({ ok: true });
    }
    return bad('없는 주소입니다.', 404);
  }

  /* ── 입장·수령 확인 (운영자 로그인 또는 스태프 링크) ── */
  if (route === 'scan' && method === 'POST') {
    const b = await body(request);
    let ev = b.e ? await loadEvent(env, clean(b.e, 20)) : null;
    let by = '';
    if (ev && b.k && b.k === ev.staff_key) by = '스태프 링크';
    else if (ev && (await canManage(env, ev, me))) by = me.nick;
    else return bad('이 행사의 운영자이거나 스태프 링크로 들어와야 확인할 수 있습니다.', 403);
    const log = (pass, result) => D.prepare('INSERT INTO ev_scans (event_id, pass_id, result, by, created_at) VALUES (?,?,?,?,?)').bind(ev.id, pass, result, by, now()).run();
    const raw = clean(b.payload, 120);
    // 주문 코드로 찾기 (휴대폰을 못 여는 경우)
    if (/^[A-Z0-9]{6}$/i.test(raw)) {
      const o = await D.prepare('SELECT * FROM ev_orders WHERE code=? AND event_id=?').bind(raw.toUpperCase(), ev.id).first();
      if (!o) { await log(null, 'notfound'); return json({ result: 'notfound', msg: '이 행사의 주문 코드가 아닙니다.' }); }
      const ps = await all(D.prepare('SELECT id, kind, label, used_at FROM ev_passes WHERE order_id=?').bind(o.id));
      return json({ result: 'order', order: { code: o.code, name: o.name, status: o.status, sid: o.sid ? '***' + o.sid.slice(-3) : '' }, passes: ps });
    }
    let passId = null;
    if (b.manual && /^p[a-z0-9]{10}$/.test(raw)) passId = raw;
    else {
      const m = raw.match(/^OT:(p[a-z0-9]{10}):(\d+):([0-9a-f]{12})$/);
      if (!m) { await log(null, 'invalid'); return json({ result: 'invalid', msg: '아웃테이블 티켓 QR이 아닙니다.' }); }
      const w = parseInt(m[2], 10), cw = curWin();
      if ((await qrToken(env, m[1], w)) !== raw) { await log(m[1], 'invalid'); return json({ result: 'invalid', msg: '위조되었거나 손상된 QR입니다.' }); }
      if (w < cw - 3 || w > cw + 5) { await log(m[1], 'expired'); return json({ result: 'expired', msg: '캡처한 화면으로 보입니다. 티켓 화면을 새로 열어 달라고 해 주세요.' }); }
      passId = m[1];
    }
    const p = await D.prepare('SELECT p.*, o.status AS ostatus, o.name, o.sid, o.roster_ok FROM ev_passes p JOIN ev_orders o ON o.id=p.order_id WHERE p.id=?').bind(passId).first();
    if (!p) { await log(passId, 'notfound'); return json({ result: 'notfound', msg: '취소되었거나 없는 티켓입니다.' }); }
    if (p.event_id !== ev.id) { await log(passId, 'other'); return json({ result: 'other', msg: '다른 행사의 티켓입니다.' }); }
    if (p.ostatus !== 'paid') { await log(passId, 'unpaid'); return json({ result: 'unpaid', msg: '입금이 확인되지 않은 주문입니다.' }); }
    const info = { label: p.label, kind: p.kind, name: p.name, sid: p.sid ? '***' + p.sid.slice(-3) : '', roster_ok: !!p.roster_ok };
    if (p.used_at) { await log(passId, 'already'); return json({ result: 'already', msg: `이미 ${p.kind === 'goods' ? '수령' : '입장'}했습니다.`, at: p.used_at, by: p.used_by, ...info }); }
    const r = await D.prepare('UPDATE ev_passes SET used_at=?, used_by=? WHERE id=? AND used_at IS NULL').bind(now(), by, passId).run();
    if (!r.meta.changes) return json({ result: 'already', msg: '방금 다른 곳에서 확인했습니다.', ...info });
    await log(passId, 'ok');
    const cnt = await D.prepare(`SELECT SUM(CASE WHEN used_at IS NOT NULL THEN 1 ELSE 0 END) used, COUNT(*) n FROM ev_passes WHERE event_id=? AND kind=?`).bind(ev.id, p.kind).first();
    return json({ result: 'ok', msg: p.kind === 'goods' ? '수령 확인' : '입장 확인', ...info, count: { used: cnt.used || 0, n: cnt.n || 0 } });
  }
  if (route === 'scan/info' && method === 'POST') { // 스태프 화면 머리글
    const b = await body(request);
    const ev = await loadEvent(env, clean(b.e, 20));
    if (!ev || !((b.k && b.k === ev.staff_key) || (await canManage(env, ev, me)))) return bad('스태프 링크가 맞지 않습니다. 운영자에게 새 링크를 받아 주세요.', 403);
    const c = await all(D.prepare(`SELECT kind, SUM(CASE WHEN used_at IS NOT NULL THEN 1 ELSE 0 END) used, COUNT(*) n FROM ev_passes WHERE event_id=? GROUP BY kind`).bind(ev.id));
    return json({ event: { id: ev.id, title: ev.title, org: ev.org, emoji: ev.emoji }, counts: c });
  }
  return bad('없는 주소입니다.', 404);
}

/* ── 정산·결산 ── */
async function settlement(env, ev, { publicView }) {
  const D = env.DB;
  const sales = await all(D.prepare(`SELECT i.id, i.type, i.name, COALESCE(SUM(CASE WHEN o.status='paid' THEN l.qty END),0) qty, COALESCE(SUM(CASE WHEN o.status='paid' THEN l.qty*l.price END),0) amount
    FROM ev_items i LEFT JOIN ev_lines l ON l.item_id=i.id LEFT JOIN ev_orders o ON o.id=l.order_id WHERE i.event_id=? GROUP BY i.id ORDER BY i.type DESC, i.sort`).bind(ev.id));
  const passes = await all(D.prepare(`SELECT kind, COUNT(*) n, SUM(CASE WHEN used_at IS NOT NULL THEN 1 ELSE 0 END) used FROM ev_passes WHERE event_id=? GROUP BY kind`).bind(ev.id));
  const ledger = await all(D.prepare('SELECT id, kind, cat, label, amount, memo, created_at FROM ev_ledger WHERE event_id=? ORDER BY kind DESC, id').bind(ev.id));
  const sponsors = await all(D.prepare(`SELECT m.brand, m.status, m.result, m.message, o.title AS offer_title FROM sp_matches m LEFT JOIN sp_offers o ON o.id=m.offer_id WHERE m.event_id=? AND m.status IN ('accepted','done')`).bind(ev.id));
  const salesIn = sales.reduce((s, x) => s + x.amount, 0);
  const otherIn = ledger.filter((x) => x.kind === 'in').reduce((s, x) => s + x.amount, 0);
  const out = ledger.filter((x) => x.kind === 'out').reduce((s, x) => s + x.amount, 0);
  const net = salesIn + otherIn - out;
  const co = safe(ev.co_orgs, []);
  const shareSum = co.reduce((s, c) => s + c.share, 0);
  const split = co.length && shareSum ? co.map((c) => ({ name: c.name, share: c.share, amount: Math.floor((net * c.share) / shareSum) })) : [];
  const tk = passes.find((p) => p.kind === 'ticket') || { n: 0, used: 0 }, gd = passes.find((p) => p.kind === 'goods') || { n: 0, used: 0 };
  return {
    event: evPublic(ev), sales, ledger: publicView ? ledger.map(({ memo, ...x }) => x) : ledger,
    totals: { salesIn, otherIn, income: salesIn + otherIn, out, net },
    tickets: { issued: tk.n || 0, checkedIn: tk.used || 0, rate: tk.n ? Math.round(((tk.used || 0) / tk.n) * 100) : 0 }, goods: { issued: gd.n || 0, picked: gd.used || 0 },
    sponsors: sponsors.map((s) => ({ brand: s.brand, offer: s.offer_title || '', result: s.result, status: s.status })),
    split, generatedAt: now(), note: '판매·입장 숫자는 아웃테이블 시스템이 자동으로 집계했고, 기타 수입·지출은 주최 측이 직접 적었습니다.',
  };
}

/* ══════════ 관리자: /api/admin/ev/* ══════════ */
export async function evAdmin({ request, env, seg, method }) {
  await ensure(env);
  const D = env.DB;
  const r = seg.join('/');
  const u = new URL(request.url).searchParams;
  if (r === 'overview') {
    const purged = await purge(env);
    const one = async (sql, ...a) => (await D.prepare(sql).bind(...a).first()) || {};
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const t = await one(`SELECT (SELECT COUNT(*) FROM ev_events WHERE hidden=0) events, (SELECT COUNT(*) FROM ev_events WHERE status='open' AND hidden=0) open_n,
      (SELECT COUNT(*) FROM ev_orders WHERE status='paid') paid, (SELECT COALESCE(SUM(total),0) FROM ev_orders WHERE status='paid') gmv,
      (SELECT COALESCE(SUM(total),0) FROM ev_orders WHERE status='paid' AND paid_at >= ?) gmv30, (SELECT COUNT(*) FROM ev_orders WHERE created_at >= ?) orders30,
      (SELECT COUNT(*) FROM ev_passes WHERE used_at IS NOT NULL) checkins, (SELECT COUNT(*) FROM ev_passes) passes,
      (SELECT COUNT(*) FROM ev_quotes WHERE status='new') quotes_new, (SELECT COUNT(*) FROM ev_quotes) quotes,
      (SELECT COUNT(*) FROM sp_offers WHERE status='pending') offers_pending, (SELECT COUNT(*) FROM sp_matches WHERE status='requested') matches_req, (SELECT COUNT(*) FROM sp_matches WHERE status IN ('accepted','done')) matches_ok`, since, since);
    const kinds = await all(D.prepare('SELECT kind, COUNT(*) n FROM ev_events WHERE hidden=0 GROUP BY kind ORDER BY n DESC'));
    return json({ totals: t, kinds: kinds.map((k) => ({ ...k, name: (KINDS[k.kind] || KINDS.etc)[0] })), purged });
  }
  if (r === 'events' && method === 'GET') {
    const q = '%' + clean(u.get('q'), 30) + '%';
    const rows = await all(D.prepare(`SELECT e.id,e.title,e.org,e.kind,e.status,e.visibility,e.start_at,e.featured,e.hidden,e.sponsor_open,e.report_public,e.created_at,m.nick owner_nick,
      (SELECT COUNT(*) FROM ev_orders o WHERE o.event_id=e.id AND o.status='paid') paid_n, (SELECT COALESCE(SUM(total),0) FROM ev_orders o WHERE o.event_id=e.id AND o.status='paid') revenue,
      (SELECT COUNT(*) FROM ev_passes p WHERE p.event_id=e.id AND p.used_at IS NOT NULL) used_n
      FROM ev_events e LEFT JOIN members m ON m.id=e.owner_id WHERE (e.title LIKE ? OR e.org LIKE ?) ORDER BY e.created_at DESC LIMIT 100`).bind(q, q));
    return json({ rows: rows.map((x) => ({ ...x, kindName: (KINDS[x.kind] || KINDS.etc)[0] })) });
  }
  if (seg[0] === 'events' && seg[1] && method === 'POST') {
    const b = await body(request);
    const sql = { hide: 'UPDATE ev_events SET hidden=1 WHERE id=?', show: 'UPDATE ev_events SET hidden=0 WHERE id=?', feature: 'UPDATE ev_events SET featured=1 WHERE id=?', unfeature: 'UPDATE ev_events SET featured=0 WHERE id=?', close: `UPDATE ev_events SET status='closed' WHERE id=?` }[b.action];
    if (!sql) return bad('알 수 없는 작업입니다.');
    await D.prepare(sql).bind(seg[1]).run(); return json({ ok: true });
  }
  if (r === 'quotes' && method === 'GET') {
    const st = clean(u.get('status'), 12);
    const rows = await all(D.prepare(`SELECT q.*, (SELECT COUNT(*) FROM ev_quote_opts WHERE quote_id=q.id) opt_n FROM ev_quotes q ${st ? 'WHERE q.status=?' : ''} ORDER BY CASE q.status WHEN 'new' THEN 0 WHEN 'chosen' THEN 1 ELSE 2 END, q.created_at DESC LIMIT 100`).bind(...(st ? [st] : [])));
    const ids = rows.map((x) => x.id);
    const op = ids.length ? await all(D.prepare(`SELECT * FROM ev_quote_opts WHERE quote_id IN (${ids.map(() => '?').join(',')}) ORDER BY created_at`).bind(...ids)) : [];
    return json({ rows: rows.map((q) => ({ ...q, ip_hash: undefined, needNames: safe(q.needs, []).map((k) => NEEDS[k]), kindName: (KINDS[q.kind] || KINDS.etc)[0], options: op.filter((o) => o.quote_id === q.id) })), needs: NEEDS });
  }
  if (seg[0] === 'quotes' && seg[1] && method === 'POST') {
    const q = await D.prepare('SELECT * FROM ev_quotes WHERE id=?').bind(seg[1]).first(); if (!q) return bad('견적 요청을 찾을 수 없습니다.', 404);
    const b = await body(request);
    if (seg[2] === 'options') {
      if (b.remove) { await D.prepare('DELETE FROM ev_quote_opts WHERE id=? AND quote_id=?').bind(clean(b.remove, 20), q.id).run(); return json({ ok: true }); }
      const vendor = clean(b.vendor, 40); if (!vendor) return bad('업체 이름을 적어 주세요.');
      await D.prepare('INSERT INTO ev_quote_opts (id, quote_id, vendor, title, items, supply, fee, note, valid_until, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .bind(rid('qo', 6), q.id, vendor, clean(b.title, 60), clean(b.items, 1500), int(b.supply), int(b.fee), clean(b.note, 600), clean(b.valid_until, 10) || null, now()).run();
      await D.prepare(`UPDATE ev_quotes SET status=CASE WHEN status='new' THEN 'sent' ELSE status END, updated_at=? WHERE id=?`).bind(now(), q.id).run();
      return json({ ok: true });
    }
    if (!['new', 'sent', 'chosen', 'done', 'cancelled'].includes(b.status)) return bad('상태를 확인해 주세요.');
    await D.prepare('UPDATE ev_quotes SET status=?, memo=?, updated_at=? WHERE id=?').bind(b.status, clean(b.memo, 600), now(), q.id).run();
    return json({ ok: true });
  }
  if (r === 'sponsor' && method === 'GET') {
    const offers = await all(D.prepare(`SELECT * FROM sp_offers ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'open' THEN 1 ELSE 2 END, created_at DESC LIMIT 100`));
    const matches = await all(D.prepare(`SELECT m.*, e.title event_title, e.org event_org, mb.nick owner_nick, mb.email owner_email FROM sp_matches m LEFT JOIN ev_events e ON e.id=m.event_id LEFT JOIN members mb ON mb.id=e.owner_id ORDER BY CASE m.status WHEN 'requested' THEN 0 ELSE 1 END, m.created_at DESC LIMIT 150`));
    return json({ offers: offers.map((o) => ({ ...o, ip_hash: undefined, okey: undefined })), matches: matches.map((m) => ({ ...m, ip_hash: undefined })), wants: WANTS });
  }
  if (seg[0] === 'offers' && seg[1] && method === 'POST') {
    const b = await body(request);
    const st = { approve: 'open', close: 'closed', hide: 'hidden', pending: 'pending' }[b.action]; if (!st) return bad('알 수 없는 작업입니다.');
    await D.prepare('UPDATE sp_offers SET status=? WHERE id=?').bind(st, seg[1]).run(); return json({ ok: true });
  }
  if (seg[0] === 'matches' && seg[1] && method === 'POST') {
    const b = await body(request);
    if (!['requested', 'accepted', 'declined', 'done'].includes(b.status)) return bad('상태를 확인해 주세요.');
    await D.prepare('UPDATE sp_matches SET status=?, memo=?, updated_at=? WHERE id=?').bind(b.status, clean(b.memo, 600), now(), seg[1]).run(); return json({ ok: true });
  }
  return bad('없는 주소입니다.', 404);
}

/* 행사 페이지 서버 렌더링에 쓰는 도우미 */
export const evHelpers = { KINDS, esc, safe };
