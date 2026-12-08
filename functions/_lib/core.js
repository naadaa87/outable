/* 아웃테이블 API 공통: 응답, 암호, 세션, 점수·등급·배지 */
import RULES from '../../data/rules.json';
export { RULES };

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
export const bad = (msg, status = 400) => json({ error: msg }, status);
export const now = () => new Date().toISOString();
export const uid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const clean = (s, max = 200) => String(s ?? '').replace(/\r/g, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const kst = (d = new Date()) => {
  const k = new Date(d.getTime() + 9 * 3600 * 1000);
  return { day: k.toISOString().slice(0, 10), hour: k.getUTCHours() };
};
export const dayAgo = (n) => kst(new Date(Date.now() - n * 86400000)).day;

const enc = new TextEncoder();
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
export const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export function randomToken(n = 32) { const b = new Uint8Array(n); crypto.getRandomValues(b); return hex(b); }

const ITER = 100000;
async function pbkdf2(password, saltHex, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256));
}
export async function hashPassword(password) {
  const salt = randomToken(16);
  return `pbkdf2$${ITER}$${salt}$${await pbkdf2(password, salt, ITER)}`;
}
export async function checkPassword(password, stored) {
  const [alg, iter, salt, h] = String(stored || '').split('$');
  if (alg !== 'pbkdf2' || !salt || !h) return false;
  const got = await pbkdf2(password, salt, parseInt(iter, 10) || ITER);
  let diff = got.length ^ h.length;
  for (let i = 0; i < Math.min(got.length, h.length); i++) diff |= got.charCodeAt(i) ^ h.charCodeAt(i);
  return diff === 0;
}

export async function ipHash(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  return (await sha256((env.IP_SALT || 'outable') + ':' + ip)).slice(0, 24);
}
const BOTS = /bot|crawl|spider|slurp|yeti|daumoa|bingpreview|headless|lighthouse|facebookexternalhit|embedly|preview|monitor|uptime|curl|wget|python|go-http|java\/|node-fetch|axios|gptbot|claude|perplexity/i;
export const isBot = (request) => { const ua = request.headers.get('User-Agent') || ''; return !ua || BOTS.test(ua); };

/* ── 세션 ── */
export const COOKIE = 'ot_s';
const DAYS = 60;
export const cookieOf = (request, name) => {
  const m = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : '';
};
export const setCookie = (name, value, maxAge) => `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export async function startSession(env, memberId) {
  const token = randomToken(32);
  await env.DB.prepare('INSERT INTO sessions (token_hash, member_id, expires_at, created_at) VALUES (?,?,?,?)')
    .bind(await sha256(token), memberId, new Date(Date.now() + DAYS * 86400000).toISOString(), now()).run();
  await env.DB.prepare('UPDATE members SET last_login = ? WHERE id = ?').bind(now(), memberId).run();
  return setCookie(COOKIE, token, DAYS * 86400);
}
export async function currentMember(request, env) {
  const token = cookieOf(request, COOKIE);
  if (!token || !env.DB) return null;
  const row = await env.DB.prepare(
    `SELECT m.* FROM sessions s JOIN members m ON m.id = s.member_id WHERE s.token_hash = ? AND s.expires_at > ? AND m.status = 'active'`
  ).bind(await sha256(token), now()).first();
  return row || null;
}
export async function endSession(request, env) {
  const token = cookieOf(request, COOKIE);
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return setCookie(COOKIE, '', 0);
}

/* ── 등급 ── */
export const levelOf = (points) => {
  const L = RULES.levels; let cur = L[0];
  for (const l of L) if (points >= l.min) cur = l;
  const next = L.find((l) => l.min > points) || null;
  return { ...cur, next: next ? { name: next.name, min: next.min, left: next.min - points } : null };
};
export const tierOf = (score) => {
  const T = RULES.clubTiers; let cur = T[0];
  for (const t of T) if (score >= t.min) cur = t;
  const next = T.find((t) => t.min > score) || null;
  return { ...cur, next: next ? { name: next.name, min: next.min, left: next.min - score } : null };
};

/* ── 점수: 하루 한도 안에서만 쌓입니다. 대표 모임이 있으면 모임 점수도 같이 오릅니다 ── */
export async function award(env, member, action, ref = '', custom = null) {
  const rule = RULES.actions[action];
  if (!rule || !member) return 0;
  const pts = custom ?? rule.points;
  if (!pts) return 0;
  const { day } = kst();
  if (action !== 'admin') {
    const used = await env.DB.prepare('SELECT COUNT(*) AS n FROM point_log WHERE member_id = ? AND day = ? AND action = ?').bind(member.id, day, action).first();
    if ((used?.n || 0) >= rule.daily) return 0;
  }
  const stmts = [
    env.DB.prepare('INSERT INTO point_log (member_id, club_id, action, points, ref, day, created_at) VALUES (?,?,?,?,?,?,?)').bind(member.id, member.club_id || null, action, pts, ref, day, now()),
    env.DB.prepare('UPDATE members SET points = MAX(0, points + ?) WHERE id = ?').bind(pts, member.id),
  ];
  if (member.club_id) stmts.push(env.DB.prepare('UPDATE clubs SET score = MAX(0, score + ?) WHERE id = ?').bind(pts, member.club_id));
  await env.DB.batch(stmts);
  member.points = Math.max(0, (member.points || 0) + pts);
  return pts;
}
export async function giveBadge(env, owner, badge) {
  if (!RULES.badges[badge]) return false;
  const r = await env.DB.prepare('INSERT OR IGNORE INTO badges (owner, badge, created_at) VALUES (?,?,?)').bind(owner, badge, now()).run();
  return (r.meta?.changes || 0) > 0;
}
/* 활동 뒤에 조건을 채운 배지를 줍니다. 새로 받은 배지 목록을 돌려줍니다 */
export async function checkBadges(env, memberId) {
  const m = await env.DB.prepare('SELECT * FROM members WHERE id = ?').bind(memberId).first();
  if (!m) return [];
  const want = ['welcome'];
  if (m.posts >= 1) want.push('first_post');
  if (m.posts >= 10) want.push('post10');
  if (m.posts >= 50) want.push('post50');
  if (m.comments >= 30) want.push('comment30');
  if (m.liked >= 50) want.push('liked50');
  if (m.streak >= 7) want.push('streak7');
  if (m.streak >= 30) want.push('streak30');
  if (m.created_at.slice(0, 10) <= RULES.earlyUntil) want.push('early');
  const got = [];
  for (const b of want) if (await giveBadge(env, 'm:' + m.id, b)) got.push(b);
  return got.map((b) => ({ id: b, ...RULES.badges[b] }));
}
export async function badgesOf(env, owner) {
  const rs = await env.DB.prepare('SELECT badge, created_at FROM badges WHERE owner = ? ORDER BY created_at').bind(owner).all();
  return (rs.results || []).filter((r) => RULES.badges[r.badge]).map((r) => ({ id: r.badge, at: r.created_at, ...RULES.badges[r.badge] }));
}

export const publicMember = (m) => m && ({ id: m.id, nick: m.nick, avatar: m.avatar || '🙂', bio: m.bio, region: m.region, points: m.points, level: levelOf(m.points), club_id: m.club_id });

/* 연락처·광고성 패턴 */
const SPAM = [/카지노|바카라|토토|대출\s*상담|성인\s*용품|비아그라/i];
export const looksSpam = (s) => SPAM.some((r) => r.test(s));

export const isAdmin = (request, env) => {
  const key = request.headers.get('X-Admin-Key') || '';
  return !!env.ADMIN_KEY && key.length > 0 && key === env.ADMIN_KEY;
};

export const CATS = {
  run: '러닝·운동', book: '독서·글쓰기', culture: '문화·예술', food: '맛집·요리', study: '스터디·커리어',
  travel: '여행·아웃도어', game: '게임·보드게임', music: '음악·공연', volunteer: '봉사·사회참여', campus: '대학 연합동아리',
  social: '소셜링·친목', hobby: '취미·공예', pet: '반려동물', family: '가족·육아', etc: '그 밖의 모임',
};
export const BOARDS = {
  notice: '공지', free: '자유 이야기', promo: '모임 홍보', knowhow: '운영 노하우', ask: '질문과 답', review: '활동 후기', today: '오늘의 질문', collab: '콜라보',
};
