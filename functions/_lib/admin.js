/* 관리자 API — 요청 헤더 X-Admin-Key 가 환경 변수 ADMIN_KEY 와 같아야 합니다 */
import { evAdmin } from './ev.js';
import { RULES, json, bad, now, uid, clean, kst, dayAgo, isAdmin, award, giveBadge, levelOf, tierOf, CATS, BOARDS } from './core.js';

const body = async (request) => { try { return await request.json(); } catch { return {}; } };
const all = async (stmt) => (await stmt.all()).results || [];

export async function adminRoute({ request, env, seg, method }) {
  if (!env.ADMIN_KEY) return bad('ADMIN_KEY 환경 변수가 아직 없습니다.', 503);
  if (!isAdmin(request, env)) return bad('관리자 키가 맞지 않습니다.', 401);
  const r = seg.slice(1).join('/');
  const u = new URL(request.url).searchParams;
  const D = env.DB;

  if (r === 'ping') return json({ ok: true });
  if (seg[1] === 'ev') return evAdmin({ request, env, seg: seg.slice(2), method });

  if (r === 'kpi') {
    const days = Math.min(180, Math.max(1, parseInt(u.get('days'), 10) || 30));
    const from = dayAgo(days - 1), prevFrom = dayAgo(days * 2 - 1), prevTo = dayAgo(days);
    const fromIso = new Date(Date.now() - days * 86400000).toISOString();
    const prevIso = new Date(Date.now() - days * 2 * 86400000).toISOString();
    const one = async (sql, ...a) => (await D.prepare(sql).bind(...a).first()) || {};
    const pair = async (table, cond = '1=1') => {
      const cur = await one(`SELECT COUNT(*) n FROM ${table} WHERE created_at >= ? AND ${cond}`, fromIso);
      const prev = await one(`SELECT COUNT(*) n FROM ${table} WHERE created_at >= ? AND created_at < ? AND ${cond}`, prevIso, fromIso);
      return { now: cur.n || 0, prev: prev.n || 0 };
    };
    const traffic = async (a, b) => one(
      `SELECT COUNT(*) pv, COUNT(DISTINCT day || visitor) uv, COUNT(DISTINCT CASE WHEN is_new=1 THEN visitor END) fresh, COUNT(DISTINCT CASE WHEN member=1 THEN day || visitor END) member_uv FROM pv WHERE day >= ? AND day <= ?`, a, b);
    const today = kst().day;
    const [tNow, tPrev, tToday] = await Promise.all([traffic(from, today), traffic(prevFrom, prevTo), traffic(today, today)]);
    const [series, signSeries, postSeries, pages, refs, srcs, devices, hours, providers, appl, events, keywords, benefitClicks, brandClicks, guideTop, clubTop] = await Promise.all([
      all(D.prepare(`SELECT day, COUNT(*) pv, COUNT(DISTINCT visitor) uv FROM pv WHERE day >= ? GROUP BY day ORDER BY day`).bind(from)),
      all(D.prepare(`SELECT substr(datetime(created_at, '+9 hours'),1,10) day, COUNT(*) n FROM members WHERE created_at >= ? GROUP BY 1`).bind(fromIso)),
      all(D.prepare(`SELECT substr(datetime(created_at, '+9 hours'),1,10) day, COUNT(*) n FROM posts WHERE created_at >= ? GROUP BY 1`).bind(fromIso)),
      all(D.prepare(`SELECT path, COUNT(*) pv, COUNT(DISTINCT day || visitor) uv FROM pv WHERE day >= ? GROUP BY path ORDER BY pv DESC LIMIT 20`).bind(from)),
      all(D.prepare(`SELECT ref, COUNT(DISTINCT day || visitor) uv FROM pv WHERE day >= ? AND ref != '' GROUP BY ref ORDER BY uv DESC LIMIT 12`).bind(from)),
      all(D.prepare(`SELECT src, COUNT(DISTINCT day || visitor) uv FROM pv WHERE day >= ? GROUP BY src ORDER BY uv DESC`).bind(from)),
      all(D.prepare(`SELECT device, COUNT(DISTINCT day || visitor) uv FROM pv WHERE day >= ? GROUP BY device ORDER BY uv DESC`).bind(from)),
      all(D.prepare(`SELECT hour, COUNT(*) pv FROM pv WHERE day >= ? GROUP BY hour ORDER BY hour`).bind(from)),
      all(D.prepare(`SELECT provider, COUNT(*) n FROM members WHERE created_at >= ? GROUP BY provider`).bind(fromIso)),
      all(D.prepare(`SELECT type, status, COUNT(*) n FROM applications WHERE created_at >= ? GROUP BY type, status`).bind(fromIso)),
      all(D.prepare(`SELECT name, COUNT(*) n, COUNT(DISTINCT visitor) uv FROM events WHERE day >= ? GROUP BY name ORDER BY n DESC LIMIT 20`).bind(from)),
      all(D.prepare(`SELECT label, COUNT(*) n FROM events WHERE day >= ? AND name='search' AND label != '' GROUP BY label ORDER BY n DESC LIMIT 15`).bind(from)),
      all(D.prepare(`SELECT label, COUNT(*) n FROM events WHERE day >= ? AND name='benefit_view' GROUP BY label ORDER BY n DESC LIMIT 12`).bind(from)),
      all(D.prepare(`SELECT label, COUNT(*) n FROM events WHERE day >= ? AND name='brand_click' GROUP BY label ORDER BY n DESC LIMIT 12`).bind(from)),
      all(D.prepare(`SELECT path, COUNT(*) pv FROM pv WHERE day >= ? AND (path LIKE '/guide/%' OR path LIKE '/words%' OR path LIKE '/play%') GROUP BY path ORDER BY pv DESC LIMIT 10`).bind(from)),
      all(D.prepare(`SELECT p.path, COUNT(*) pv, c.name FROM pv p LEFT JOIN clubs c ON c.id = substr(p.path, 4) WHERE p.day >= ? AND p.path LIKE '/t/%' GROUP BY p.path ORDER BY pv DESC LIMIT 10`).bind(from)),
    ]);
    const [signups, clubsNew, postsNew, commentsNew, applNew] = await Promise.all([pair('members'), pair('clubs'), pair('posts', `status='open'`), pair('comments'), pair('applications')]);
    const totals = await one(`SELECT (SELECT COUNT(*) FROM members WHERE status='active') members, (SELECT COUNT(*) FROM clubs WHERE status!='hidden') clubs, (SELECT COUNT(*) FROM clubs WHERE status='verified') verified,
      (SELECT COUNT(*) FROM clubs WHERE status='pending') pending, (SELECT COUNT(*) FROM posts WHERE status='open') posts, (SELECT COUNT(*) FROM applications WHERE status='new') appl_new, (SELECT COUNT(*) FROM reports WHERE status='new') reports_new`);
    const active = await one(`SELECT COUNT(DISTINCT member_id) n FROM point_log WHERE day >= ?`, dayAgo(6));
    const attend = await one(`SELECT COUNT(*) n FROM point_log WHERE day = ? AND action='attend'`, today);
    const joinView = await one(`SELECT COUNT(DISTINCT day || visitor) n FROM pv WHERE day >= ? AND path IN ('/join','/login')`, from);
    const verifiedNew = await one(`SELECT COUNT(*) n FROM clubs WHERE verified_at >= ?`, fromIso);
    const map = (rows) => Object.fromEntries(rows.map((x) => [x.day, x.n]));
    const sMap = map(signSeries), pMap = map(postSeries), tMap = Object.fromEntries(series.map((x) => [x.day, x]));
    const daily = [];
    for (let i = days - 1; i >= 0; i--) { const d = dayAgo(i); daily.push({ day: d, pv: tMap[d]?.pv || 0, uv: tMap[d]?.uv || 0, signups: sMap[d] || 0, posts: pMap[d] || 0 }); }
    return json({
      days, today: { pv: tToday.pv || 0, uv: tToday.uv || 0, attend: attend.n || 0 },
      traffic: { pv: { now: tNow.pv || 0, prev: tPrev.pv || 0 }, uv: { now: tNow.uv || 0, prev: tPrev.uv || 0 }, fresh: { now: tNow.fresh || 0, prev: tPrev.fresh || 0 }, memberUv: tNow.member_uv || 0, perVisit: tNow.uv ? Math.round((tNow.pv / tNow.uv) * 10) / 10 : 0 },
      growth: { signups, clubs: clubsNew, posts: postsNew, comments: commentsNew, applications: applNew },
      totals: { ...totals, active7: active.n || 0 },
      funnel: [
        { name: '방문자', n: tNow.uv || 0 }, { name: '가입·로그인 화면', n: joinView.n || 0 }, { name: '회원 가입', n: signups.now },
        { name: '모임 등록', n: clubsNew.now }, { name: '모임 인증', n: verifiedNew.n || 0 },
      ],
      daily, pages, refs, srcs, devices, hours, providers, applications: appl, events, keywords, benefitClicks, brandClicks, guideTop, clubTop,
    });
  }

  if (r === 'list') {
    const what = u.get('what'); const q = clean(u.get('q'), 30); const like = '%' + q + '%';
    const page = Math.max(1, parseInt(u.get('page'), 10) || 1); const off = (page - 1) * 50;
    const status = clean(u.get('status'), 12);
    let rows = [];
    if (what === 'members') {
      rows = await all(D.prepare(`SELECT m.id,m.email,m.nick,m.provider,m.points,m.streak,m.posts,m.comments,m.status,m.marketing,m.created_at,m.last_login,c.name AS club_name FROM members m LEFT JOIN clubs c ON c.id=m.club_id
        WHERE (m.nick LIKE ? OR IFNULL(m.email,'') LIKE ?) ${status ? 'AND m.status = ?' : ''} ORDER BY m.created_at DESC LIMIT 50 OFFSET ?`).bind(...[like, like, ...(status ? [status] : []), off]));
      rows = rows.map((m) => ({ ...m, level: levelOf(m.points).name }));
    } else if (what === 'clubs') {
      rows = await all(D.prepare(`SELECT c.*, m.nick AS owner_nick, m.email AS owner_email FROM clubs c LEFT JOIN members m ON m.id=c.owner_id WHERE c.name LIKE ? ${status ? 'AND c.status = ?' : ''}
        ORDER BY CASE c.status WHEN 'pending' THEN 0 ELSE 1 END, c.created_at DESC LIMIT 50 OFFSET ?`).bind(...[like, ...(status ? [status] : []), off]));
      rows = rows.map((c) => ({ ...c, cat: CATS[c.category], tier: tierOf(c.score).name }));
    } else if (what === 'posts') {
      rows = await all(D.prepare(`SELECT id,board,title,author,views,likes,comments,pinned,status,created_at,substr(body,1,200) excerpt FROM posts WHERE (title LIKE ? OR body LIKE ?) ${status ? 'AND status = ?' : ''} ORDER BY created_at DESC LIMIT 50 OFFSET ?`)
        .bind(...[like, like, ...(status ? [status] : []), off]));
      rows = rows.map((p) => ({ ...p, boardName: BOARDS[p.board] }));
    } else if (what === 'comments') {
      rows = await all(D.prepare(`SELECT id,post_id,author,body,status,created_at FROM comments WHERE body LIKE ? ORDER BY created_at DESC LIMIT 50 OFFSET ?`).bind(like, off));
    } else if (what === 'applications') {
      const type = clean(u.get('type'), 12);
      rows = await all(D.prepare(`SELECT a.*, c.name AS club_name, m.nick FROM applications a LEFT JOIN clubs c ON c.id=a.club_id LEFT JOIN members m ON m.id=a.member_id
        WHERE (a.name LIKE ? OR a.org LIKE ? OR a.body LIKE ?) ${type ? 'AND a.type = ?' : ''} ${status ? 'AND a.status = ?' : ''} ORDER BY a.created_at DESC LIMIT 50 OFFSET ?`)
        .bind(...[like, like, like, ...(type ? [type] : []), ...(status ? [status] : []), off]));
    } else if (what === 'reports') {
      rows = await all(D.prepare(`SELECT r.*, m.nick FROM reports r LEFT JOIN members m ON m.id=r.member_id ORDER BY CASE r.status WHEN 'new' THEN 0 ELSE 1 END, r.id DESC LIMIT 50 OFFSET ?`).bind(off));
    } else if (what === 'points') {
      rows = await all(D.prepare(`SELECT l.id,l.action,l.points,l.day,l.created_at,m.nick FROM point_log l LEFT JOIN members m ON m.id=l.member_id ORDER BY l.id DESC LIMIT 50 OFFSET ?`).bind(off));
      rows = rows.map((l) => ({ ...l, label: RULES.actions[l.action]?.label || l.action }));
    } else return bad('목록 종류를 확인해 주세요.');
    return json({ rows, page, more: rows.length === 50 });
  }

  if (r === 'act' && method === 'POST') {
    const b = await body(request);
    const { what, id, action } = b; const value = b.value;
    if (what === 'member') {
      const m = await D.prepare('SELECT * FROM members WHERE id=?').bind(id).first();
      if (!m) return bad('회원을 찾을 수 없습니다.', 404);
      if (action === 'block') { await D.batch([D.prepare(`UPDATE members SET status='blocked' WHERE id=?`).bind(id), D.prepare('DELETE FROM sessions WHERE member_id=?').bind(id)]); }
      else if (action === 'unblock') await D.prepare(`UPDATE members SET status='active' WHERE id=?`).bind(id).run();
      else if (action === 'points') { const n = parseInt(value, 10); if (!n || Math.abs(n) > 100000) return bad('점수를 확인해 주세요.'); await award(env, m, 'admin', clean(b.memo, 60), n); }
      else if (action === 'badge') { if (!RULES.badges[value] || RULES.badges[value].for !== 'member') return bad('배지를 확인해 주세요.'); await giveBadge(env, 'm:' + id, value); }
      else if (action === 'unbadge') await D.prepare('DELETE FROM badges WHERE owner=? AND badge=?').bind('m:' + id, value).run();
      else return bad('알 수 없는 작업입니다.');
    } else if (what === 'club') {
      const c = await D.prepare('SELECT * FROM clubs WHERE id=?').bind(id).first();
      if (!c) return bad('모임을 찾을 수 없습니다.', 404);
      if (action === 'verify') {
        await D.prepare(`UPDATE clubs SET status='verified', verified_at=? WHERE id=?`).bind(now(), id).run();
        await giveBadge(env, 'c:' + id, 'c_verified');
        if (!c.verified_at) { const owner = await D.prepare('SELECT * FROM members WHERE id=?').bind(c.owner_id).first(); if (owner) await award(env, { ...owner, club_id: id }, 'club_verified', id); }
      }
      else if (action === 'unverify') { await D.prepare(`UPDATE clubs SET status='pending' WHERE id=?`).bind(id).run(); await D.prepare(`DELETE FROM badges WHERE owner=? AND badge='c_verified'`).bind('c:' + id).run(); }
      else if (action === 'hide') await D.prepare(`UPDATE clubs SET status='hidden' WHERE id=?`).bind(id).run();
      else if (action === 'show') await D.prepare(`UPDATE clubs SET status=? WHERE id=?`).bind(c.verified_at ? 'verified' : 'pending', id).run();
      else if (action === 'score') { const n = parseInt(value, 10); if (!n) return bad('점수를 확인해 주세요.'); await D.prepare('UPDATE clubs SET score = MAX(0, score + ?) WHERE id=?').bind(n, id).run(); }
      else if (action === 'badge') { if (!RULES.badges[value] || RULES.badges[value].for !== 'club') return bad('배지를 확인해 주세요.'); await giveBadge(env, 'c:' + id, value); }
      else if (action === 'unbadge') await D.prepare('DELETE FROM badges WHERE owner=? AND badge=?').bind('c:' + id, value).run();
      else if (action === 'owner') { const m = await D.prepare(`SELECT id FROM members WHERE nick=? AND status='active'`).bind(clean(value, 16)).first(); if (!m) return bad('그 별명의 회원이 없습니다.');
        await D.batch([D.prepare('UPDATE clubs SET owner_id=? WHERE id=?').bind(m.id, id), D.prepare(`UPDATE club_members SET role='member' WHERE club_id=? AND role='owner'`).bind(id),
          D.prepare(`INSERT INTO club_members (club_id, member_id, role, joined_at) VALUES (?,?, 'owner', ?) ON CONFLICT(club_id, member_id) DO UPDATE SET role='owner'`).bind(id, m.id, now())]); }
      else return bad('알 수 없는 작업입니다.');
    } else if (what === 'post') {
      const sql = { hide: `UPDATE posts SET status='hidden' WHERE id=?`, show: `UPDATE posts SET status='open' WHERE id=?`, pin: 'UPDATE posts SET pinned=1 WHERE id=?', unpin: 'UPDATE posts SET pinned=0 WHERE id=?' }[action];
      if (!sql) return bad('알 수 없는 작업입니다.');
      await D.prepare(sql).bind(id).run();
    } else if (what === 'comment') {
      const c = await D.prepare('SELECT * FROM comments WHERE id=?').bind(id).first();
      if (c && c.status === 'open' && action === 'hide') await D.batch([D.prepare(`UPDATE comments SET status='hidden' WHERE id=?`).bind(id), D.prepare('UPDATE posts SET comments = MAX(0, comments-1) WHERE id=?').bind(c.post_id)]);
    } else if (what === 'application') {
      if (!['new', 'doing', 'done', 'hold'].includes(action)) return bad('상태를 확인해 주세요.');
      await D.prepare('UPDATE applications SET status=?, memo=? WHERE id=?').bind(action, clean(b.memo, 500), id).run();
    } else if (what === 'report') {
      await D.prepare(`UPDATE reports SET status='done' WHERE id=?`).bind(id).run();
    } else return bad('대상을 확인해 주세요.');
    return json({ ok: true });
  }

  if (r === 'notice' && method === 'POST') {
    const b = await body(request);
    const title = clean(b.title, 80), text = clean(b.body, 6000);
    if (title.length < 2 || text.length < 5) return bad('제목과 내용을 적어 주세요.');
    const id = uid('n');
    await D.prepare(`INSERT INTO posts (id,board,author,title,body,pinned,created_at) VALUES (?,?,?,?,?,?,?)`).bind(id, BOARDS[b.board] ? b.board : 'notice', '아웃테이블 운영팀', title, text, b.pinned ? 1 : 0, now()).run();
    return json({ ok: true, id });
  }

  /* 바뀐 주소를 빙·네이버에 바로 알립니다 (IndexNow) */
  if (r === 'indexnow' && method === 'POST') {
    const b = await body(request);
    const origin = new URL(request.url).origin;
    let seo = {};
    try { seo = await (await env.ASSETS.fetch(new Request(origin + '/data/site.json'))).json(); } catch {}
    const key = seo.indexNowKey; const site = seo.site || origin;
    if (!key) return bad('data/site.json 에 indexNowKey 가 없습니다.');
    let urls = Array.isArray(b.urls) ? b.urls.slice(0, 500) : [];
    if (!urls.length) {
      const xml = await (await env.ASSETS.fetch(new Request(origin + '/sitemap.xml'))).text();
      urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 500);
    }
    const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: urls }) });
    return json({ ok: res.ok, status: res.status, sent: urls.length });
  }
  return bad('없는 주소입니다.', 404);
}
