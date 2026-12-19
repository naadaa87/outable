/* 아웃테이블 API — 모든 /api/* 요청이 여기로 옵니다 */
import {
  RULES, json, bad, now, uid, clean, kst, dayAgo, sha256, randomToken, hashPassword, checkPassword, ipHash, isBot,
  COOKIE, cookieOf, setCookie, startSession, currentMember, endSession, levelOf, tierOf, award, giveBadge, checkBadges, badgesOf,
  publicMember, looksSpam, isAdmin, CATS, BOARDS,
} from '../_lib/core.js';
import { adminRoute } from '../_lib/admin.js';
import { evRoute } from '../_lib/ev.js';

const AVATARS = ['🙂', '😎', '🤓', '🦊', '🐻', '🐰', '🐯', '🐧', '🦉', '🐳', '🌵', '🍀', '🚀', '🌙', '⭐', '🔥', '🎧', '📚', '🏃', '🎲', '🎸', '☕', '🍜', '🎨'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const body = async (request) => { try { return await request.json(); } catch { return {}; } };
const need = (m) => (m ? null : bad('로그인이 필요합니다.', 401));

export async function onRequest({ request, env, params }) {
  const seg = [].concat(params.path || []);
  const route = seg.join('/');
  const method = request.method;
  if (!env.DB) return bad('데이터베이스가 아직 연결되지 않았습니다. README 의 D1 연결 절차를 확인하세요.', 503);
  try {
    if (seg[0] === 'admin') return await adminRoute({ request, env, seg, method });
    if (seg[0] === 'auth') return await auth({ request, env, seg, method });

    const me = await currentMember(request, env);
    if (seg[0] === 'ev') return await evRoute({ request, env, seg: seg.slice(1), method, me });

    /* ── 방문 기록 ── */
    if (route === 't' && method === 'POST') return await track(request, env, me);
    if (route === 'e' && method === 'POST') {
      if (isBot(request)) return json({ ok: true });
      const b = await body(request);
      const { day } = kst();
      const visitor = (await sha256((await ipHash(request, env)) + (request.headers.get('User-Agent') || '') + day)).slice(0, 16);
      await env.DB.prepare('INSERT INTO events (day, name, label, visitor, created_at) VALUES (?,?,?,?,?)').bind(day, clean(b.name, 40), clean(b.label, 120), visitor, now()).run();
      return json({ ok: true });
    }

    /* ── 홈 숫자 ── */
    if (route === 'stats') {
      const [m, c, v, p, top, latest, collab] = await env.DB.batch([
        env.DB.prepare(`SELECT COUNT(*) n FROM members WHERE status='active'`),
        env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE status!='hidden'`),
        env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE status='verified'`),
        env.DB.prepare(`SELECT COUNT(*) n FROM posts WHERE status='open'`),
        env.DB.prepare(`SELECT id,name,category,region,emoji,color,score,members,status,founding,intro FROM clubs WHERE status!='hidden' ORDER BY score DESC, created_at LIMIT 6`),
        env.DB.prepare(`SELECT id,board,title,author,likes,comments,created_at FROM posts WHERE status='open' AND board!='collab' ORDER BY pinned DESC, created_at DESC LIMIT 6`),
        env.DB.prepare(`SELECT id,title,author,meta,created_at FROM posts WHERE status='open' AND board='collab' ORDER BY created_at DESC LIMIT 4`),
      ]);
      return json({
        members: m.results[0].n, clubs: c.results[0].n, verified: v.results[0].n, posts: p.results[0].n,
        foundingLeft: Math.max(0, RULES.foundingLimit - c.results[0].n),
        top: top.results.map(clubOut), latest: latest.results, collab: collab.results.map(postOut),
      }, 200, { 'Cache-Control': 'public, max-age=60' });
    }

    /* ── 내 정보 ── */
    if (route === 'me' && method === 'GET') {
      if (!me) return json({ member: null });
      const [badges, clubs, log, today] = await Promise.all([
        badgesOf(env, 'm:' + me.id),
        env.DB.prepare(`SELECT c.id,c.name,c.emoji,c.color,c.status,c.score,c.category,c.region,cm.role FROM club_members cm JOIN clubs c ON c.id=cm.club_id WHERE cm.member_id=? ORDER BY cm.joined_at`).bind(me.id).all(),
        env.DB.prepare(`SELECT action,points,created_at FROM point_log WHERE member_id=? ORDER BY id DESC LIMIT 15`).bind(me.id).all(),
        env.DB.prepare(`SELECT COALESCE(SUM(points),0) s FROM point_log WHERE member_id=? AND day=?`).bind(me.id, kst().day).first(),
      ]);
      const rank = await env.DB.prepare(`SELECT COUNT(*)+1 r FROM members WHERE status='active' AND points > ?`).bind(me.points).first();
      return json({
        member: { ...publicMember(me), email: me.email, provider: me.provider, interest: me.interest, streak: me.streak, last_attend: me.last_attend, posts: me.posts, comments: me.comments, liked: me.liked, marketing: me.marketing, created_at: me.created_at },
        attended: me.last_attend === kst().day, badges, clubs: clubs.results.map((c) => ({ ...c, tier: tierOf(c.score) })),
        log: log.results.map((l) => ({ ...l, label: RULES.actions[l.action]?.label || l.action })), todayPoints: today.s, rank: rank.r,
      });
    }
    if (route === 'me' && method === 'POST') {
      const e = need(me); if (e) return e;
      const b = await body(request);
      const nick = clean(b.nick, 16);
      if (nick.length < 2) return bad('별명은 2자 이상으로 적어 주세요.');
      if (nick !== me.nick) {
        const dup = await env.DB.prepare('SELECT 1 FROM members WHERE nick=? AND id!=?').bind(nick, me.id).first();
        if (dup) return bad('이미 쓰고 있는 별명입니다.');
      }
      let clubId = b.club_id || null;
      if (clubId) {
        const ok = await env.DB.prepare('SELECT 1 FROM club_members WHERE club_id=? AND member_id=?').bind(clubId, me.id).first();
        if (!ok) clubId = me.club_id;
      }
      const avatar = AVATARS.includes(b.avatar) ? b.avatar : me.avatar;
      await env.DB.prepare('UPDATE members SET nick=?, bio=?, region=?, interest=?, avatar=?, club_id=?, marketing=? WHERE id=?')
        .bind(nick, clean(b.bio, 200), clean(b.region, 30), clean(b.interest, 60), avatar, clubId, b.marketing ? 1 : 0, me.id).run();
      let got = 0;
      if (clean(b.bio, 200) && clean(b.region, 30)) got = await award(env, me, 'profile', 'once:' + me.id, await once(env, me.id, 'profile') ? 0 : null);
      return json({ ok: true, points: got });
    }
    if (route === 'me/leave' && method === 'POST') {
      const e = need(me); if (e) return e;
      const own = await env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE owner_id=? AND status!='hidden'`).bind(me.id).first();
      if (own.n > 0) return bad('운영 중인 모임이 있습니다. 모임을 먼저 닫거나 운영팀에 위임을 요청해 주세요.');
      await env.DB.batch([
        env.DB.prepare(`UPDATE members SET status='left', email=NULL, pw=NULL, provider_id=NULL, nick=?, bio='', region='', interest='' WHERE id=?`).bind('떠난회원-' + me.id.slice(-5), me.id),
        env.DB.prepare('DELETE FROM sessions WHERE member_id=?').bind(me.id),
        env.DB.prepare('DELETE FROM club_members WHERE member_id=?').bind(me.id),
      ]);
      return json({ ok: true }, 200, { 'Set-Cookie': setCookie(COOKIE, '', 0) });
    }
    if (route === 'attend' && method === 'POST') {
      const e = need(me); if (e) return e;
      const { day } = kst();
      if (me.last_attend === day) return json({ ok: true, already: true, streak: me.streak });
      const streak = me.last_attend === dayAgo(1) ? me.streak + 1 : 1;
      await env.DB.prepare('UPDATE members SET streak=?, last_attend=? WHERE id=?').bind(streak, day, me.id).run();
      let pts = await award(env, me, 'attend');
      if (streak % 7 === 0) pts += await award(env, me, 'streak7');
      const badges = await checkBadges(env, me.id);
      return json({ ok: true, streak, points: pts, total: me.points, level: levelOf(me.points), badges });
    }
    if (route === 'play/done' && method === 'POST') {
      const e = need(me); if (e) return e;
      const b = await body(request);
      if (b.kind !== 'test') return bad('알 수 없는 활동입니다.');
      const pts = await award(env, me, 'test');
      const fresh = await giveBadge(env, 'm:' + me.id, 'tester');
      return json({ ok: true, points: pts, badges: fresh ? [{ id: 'tester', ...RULES.badges.tester }] : [] });
    }

    /* ── 모임(테이블) ── */
    if (route === 'clubs' && method === 'GET') {
      const u = new URL(request.url).searchParams;
      const where = [`status != 'hidden'`]; const args = [];
      if (CATS[u.get('cat')]) { where.push('category = ?'); args.push(u.get('cat')); }
      if (u.get('region')) { where.push('region LIKE ?'); args.push(clean(u.get('region'), 20) + '%'); }
      if (u.get('q')) { where.push('(name LIKE ? OR intro LIKE ?)'); const q = '%' + clean(u.get('q'), 30) + '%'; args.push(q, q); }
      if (u.get('recruiting') === '1') where.push('recruiting = 1');
      if (u.get('verified') === '1') where.push(`status = 'verified'`);
      const sort = { score: 'score DESC, created_at', new: 'created_at DESC', members: 'members DESC, score DESC', cheer: 'cheers DESC, score DESC' }[u.get('sort')] || 'score DESC, created_at';
      const page = Math.max(1, parseInt(u.get('page'), 10) || 1);
      const rs = await env.DB.prepare(`SELECT * FROM clubs WHERE ${where.join(' AND ')} ORDER BY ${sort} LIMIT 25 OFFSET ?`).bind(...args, (page - 1) * 24).all();
      const list = rs.results || [];
      return json({ clubs: list.slice(0, 24).map(clubOut), more: list.length > 24, page });
    }
    if (route === 'clubs' && method === 'POST') {
      const e = need(me); if (e) return e;
      const b = await body(request);
      const name = clean(b.name, 30);
      if (name.length < 2) return bad('모임 이름을 적어 주세요.');
      if (!CATS[b.category]) return bad('분야를 골라 주세요.');
      if (!clean(b.region, 30)) return bad('주로 활동하는 지역을 적어 주세요.');
      if (clean(b.intro, 120).length < 10) return bad('한 줄 소개를 10자 이상 적어 주세요.');
      if (looksSpam(name + b.intro + b.story)) return bad('등록할 수 없는 내용이 들어 있습니다.');
      const mine = await env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE owner_id=?`).bind(me.id).first();
      if (mine.n >= 5) return bad('한 사람이 등록할 수 있는 모임은 다섯 곳까지입니다.');
      const dup = await env.DB.prepare('SELECT 1 FROM clubs WHERE name=?').bind(name).first();
      if (dup) return bad('같은 이름의 모임이 이미 있습니다. 지역이나 기수를 붙여 구분해 주세요.');
      const total = await env.DB.prepare('SELECT COUNT(*) n FROM clubs').first();
      const id = 't' + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);
      const founding = total.n < RULES.foundingLimit ? 1 : 0;
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO clubs (id,name,category,region,size_band,freq,age_band,kind,intro,story,channel,emoji,color,recruiting,want,owner_id,founding,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
          .bind(id, name, b.category, clean(b.region, 30), clean(b.size_band, 20), clean(b.freq, 20), clean(b.age_band, 20), clean(b.kind, 12), clean(b.intro, 120), clean(b.story, 3000), clean(b.channel, 200),
            clean(b.emoji, 4) || '🪑', /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : '#1E9D97', b.recruiting === false ? 0 : 1, clean(b.want, 300), me.id, founding, now()),
        env.DB.prepare(`INSERT INTO club_members (club_id, member_id, role, joined_at) VALUES (?,?, 'owner', ?)`).bind(id, me.id, now()),
        env.DB.prepare('UPDATE members SET club_id = COALESCE(club_id, ?) WHERE id=?').bind(id, me.id),
      ]);
      if (!me.club_id) me.club_id = id;
      const pts = await award(env, me, 'club_register', id);
      await giveBadge(env, 'm:' + me.id, 'founder');
      if (founding) await giveBadge(env, 'c:' + id, 'c_founding');
      return json({ ok: true, id, points: pts, founding: !!founding });
    }
    if (seg[0] === 'clubs' && seg[1]) {
      const club = await env.DB.prepare('SELECT * FROM clubs WHERE id=?').bind(seg[1]).first();
      if (!club || (club.status === 'hidden' && club.owner_id !== me?.id)) return bad('모임을 찾을 수 없습니다.', 404);
      if (!seg[2] && method === 'GET') {
        const [mem, badges, posts, mine, cheered] = await Promise.all([
          env.DB.prepare(`SELECT m.id,m.nick,m.avatar,m.points,cm.role FROM club_members cm JOIN members m ON m.id=cm.member_id WHERE cm.club_id=? AND m.status='active' ORDER BY CASE cm.role WHEN 'owner' THEN 0 WHEN 'staff' THEN 1 ELSE 2 END, m.points DESC LIMIT 30`).bind(club.id).all(),
          badgesOf(env, 'c:' + club.id),
          env.DB.prepare(`SELECT id,board,title,author,likes,comments,created_at,meta FROM posts WHERE club_id=? AND status='open' ORDER BY created_at DESC LIMIT 8`).bind(club.id).all(),
          me ? env.DB.prepare('SELECT role FROM club_members WHERE club_id=? AND member_id=?').bind(club.id, me.id).first() : null,
          me ? env.DB.prepare('SELECT 1 x FROM likes WHERE target=? AND member_id=?').bind('club:' + club.id, me.id).first() : null,
        ]);
        const rank = await env.DB.prepare(`SELECT COUNT(*)+1 r FROM clubs WHERE status!='hidden' AND score > ?`).bind(club.score).first();
        return json({
          club: { ...clubOut(club), story: club.story, channel: club.channel, want: club.want, size_band: club.size_band, freq: club.freq, age_band: club.age_band, kind: club.kind, views: club.views },
          members: mem.results.map((m) => ({ ...m, level: levelOf(m.points).name })), badges, posts: posts.results.map(postOut),
          my: mine ? mine.role : null, cheered: !!cheered, rank: rank.r,
        });
      }
      const e = need(me); if (e) return e;
      if (!seg[2] && method === 'POST') {
        if (club.owner_id !== me.id) return bad('모임을 등록한 사람만 고칠 수 있습니다.', 403);
        const b = await body(request);
        if (clean(b.intro, 120).length < 10) return bad('한 줄 소개를 10자 이상 적어 주세요.');
        await env.DB.prepare(`UPDATE clubs SET category=?, region=?, size_band=?, freq=?, age_band=?, kind=?, intro=?, story=?, channel=?, emoji=?, color=?, recruiting=?, want=? WHERE id=?`)
          .bind(CATS[b.category] ? b.category : club.category, clean(b.region, 30) || club.region, clean(b.size_band, 20), clean(b.freq, 20), clean(b.age_band, 20), clean(b.kind, 12), clean(b.intro, 120), clean(b.story, 3000),
            clean(b.channel, 200), clean(b.emoji, 4) || club.emoji, /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : club.color, b.recruiting === false ? 0 : 1, clean(b.want, 300), club.id).run();
        return json({ ok: true });
      }
      if (seg[2] === 'join' && method === 'POST') {
        const r = await env.DB.prepare(`INSERT OR IGNORE INTO club_members (club_id, member_id, role, joined_at) VALUES (?,?, 'member', ?)`).bind(club.id, me.id, now()).run();
        let pts = 0;
        if (r.meta.changes) {
          await env.DB.batch([
            env.DB.prepare('UPDATE clubs SET members = members + 1 WHERE id=?').bind(club.id),
            env.DB.prepare('UPDATE members SET club_id = COALESCE(club_id, ?) WHERE id=?').bind(club.id, me.id),
          ]);
          if (!me.club_id) me.club_id = club.id;
          pts = await award(env, me, 'club_join', club.id);
          if (club.members + 1 >= 10) await giveBadge(env, 'c:' + club.id, 'c_crew10');
        }
        return json({ ok: true, points: pts });
      }
      if (seg[2] === 'leave' && method === 'POST') {
        if (club.owner_id === me.id) return bad('모임을 등록한 사람은 나갈 수 없습니다.');
        const r = await env.DB.prepare('DELETE FROM club_members WHERE club_id=? AND member_id=?').bind(club.id, me.id).run();
        if (r.meta.changes) await env.DB.batch([
          env.DB.prepare('UPDATE clubs SET members = MAX(1, members - 1) WHERE id=?').bind(club.id),
          env.DB.prepare('UPDATE members SET club_id = NULL WHERE id=? AND club_id=?').bind(me.id, club.id),
        ]);
        return json({ ok: true });
      }
      if (seg[2] === 'cheer' && method === 'POST') {
        const r = await env.DB.prepare('INSERT OR IGNORE INTO likes (target, member_id, created_at) VALUES (?,?,?)').bind('club:' + club.id, me.id, now()).run();
        if (r.meta.changes) await env.DB.prepare('UPDATE clubs SET cheers = cheers + 1, score = score + 1 WHERE id=?').bind(club.id).run();
        return json({ ok: true, cheers: club.cheers + (r.meta.changes ? 1 : 0) });
      }
    }

    /* ── 게시판 ── */
    if (route === 'posts' && method === 'GET') {
      const u = new URL(request.url).searchParams;
      const where = [`p.status = 'open'`]; const args = [];
      const board = u.get('board');
      if (BOARDS[board]) { where.push('p.board = ?'); args.push(board); } else where.push(`p.board != 'collab'`);
      if (u.get('club')) { where.push('p.club_id = ?'); args.push(u.get('club')); }
      if (u.get('q')) { where.push('(p.title LIKE ? OR p.body LIKE ?)'); const q = '%' + clean(u.get('q'), 30) + '%'; args.push(q, q); }
      const sort = u.get('sort') === 'hot' ? 'p.pinned DESC, (p.likes*3 + p.comments*2 + p.views/10) DESC, p.created_at DESC' : 'p.pinned DESC, p.created_at DESC';
      const page = Math.max(1, parseInt(u.get('page'), 10) || 1);
      const rs = await env.DB.prepare(
        `SELECT p.id,p.board,p.title,p.author,p.member_id,p.club_id,p.views,p.likes,p.comments,p.pinned,p.created_at,p.meta,substr(p.body,1,140) AS excerpt,c.name AS club_name,c.emoji AS club_emoji,m.avatar,m.points
         FROM posts p LEFT JOIN clubs c ON c.id=p.club_id LEFT JOIN members m ON m.id=p.member_id WHERE ${where.join(' AND ')} ORDER BY ${sort} LIMIT 21 OFFSET ?`
      ).bind(...args, (page - 1) * 20).all();
      const list = rs.results || [];
      return json({ posts: list.slice(0, 20).map(postOut), more: list.length > 20, page });
    }
    if (route === 'posts' && method === 'POST') {
      const e = need(me); if (e) return e;
      const b = await body(request);
      const board = b.board;
      if (!BOARDS[board] || board === 'notice') return bad('게시판을 골라 주세요.');
      const title = clean(b.title, 80), text = clean(b.body, 6000);
      if (title.length < 2) return bad('제목을 적어 주세요.');
      if (text.length < 5) return bad('내용을 조금 더 적어 주세요.');
      if (looksSpam(title + text)) return bad('올릴 수 없는 내용이 들어 있습니다.');
      const last = await env.DB.prepare('SELECT created_at FROM posts WHERE member_id=? ORDER BY created_at DESC LIMIT 1').bind(me.id).first();
      if (last && Date.now() - Date.parse(last.created_at) < 20000) return bad('글은 20초에 하나씩 올릴 수 있습니다.');
      let clubId = null;
      if (b.club_id) { const ok = await env.DB.prepare('SELECT 1 FROM club_members WHERE club_id=? AND member_id=?').bind(b.club_id, me.id).first(); if (ok) clubId = b.club_id; }
      if ((board === 'promo' || board === 'collab') && !clubId) return bad('이 게시판은 모임 이름으로 올립니다. 먼저 모임을 등록하거나 합류해 주세요.');
      const meta = board === 'collab' ? { kind: clean(b.meta?.kind, 20), region: clean(b.meta?.region, 20), when: clean(b.meta?.when, 30), state: 'open' } : {};
      const id = uid('p');
      await env.DB.batch([
        env.DB.prepare('INSERT INTO posts (id,board,club_id,member_id,author,title,body,meta,created_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(id, board, clubId, me.id, me.nick, title, text, JSON.stringify(meta), now()),
        env.DB.prepare('UPDATE members SET posts = posts + 1 WHERE id=?').bind(me.id),
      ]);
      const pts = await award(env, me, board === 'collab' ? 'collab' : board === 'today' ? 'today' : 'post', id);
      if (board === 'collab') { await giveBadge(env, 'm:' + me.id, 'collab_starter'); await giveBadge(env, 'c:' + clubId, 'c_collab'); }
      const badges = await checkBadges(env, me.id);
      return json({ ok: true, id, points: pts, badges });
    }
    if (seg[0] === 'posts' && seg[1]) {
      const post = await env.DB.prepare(`SELECT p.*, c.name AS club_name, c.emoji AS club_emoji, m.avatar, m.points FROM posts p LEFT JOIN clubs c ON c.id=p.club_id LEFT JOIN members m ON m.id=p.member_id WHERE p.id=?`).bind(seg[1]).first();
      if (!post || post.status === 'hidden') return bad('글을 찾을 수 없습니다.', 404);
      if (!seg[2] && method === 'GET') {
        const [cs, liked] = await Promise.all([
          env.DB.prepare(`SELECT c.id,c.author,c.member_id,c.body,c.created_at,m.avatar,m.points FROM comments c LEFT JOIN members m ON m.id=c.member_id WHERE c.post_id=? AND c.status='open' ORDER BY c.created_at LIMIT 200`).bind(post.id).all(),
          me ? env.DB.prepare('SELECT 1 x FROM likes WHERE target=? AND member_id=?').bind('post:' + post.id, me.id).first() : null,
        ]);
        if (!isBot(request)) await env.DB.prepare('UPDATE posts SET views = views + 1 WHERE id=?').bind(post.id).run();
        return json({
          post: { ...postOut(post), body: post.body, mine: me?.id === post.member_id, liked: !!liked },
          comments: cs.results.map((c) => ({ ...c, level: c.points != null ? levelOf(c.points).name : '', mine: me?.id === c.member_id })),
        });
      }
      const e = need(me); if (e) return e;
      if (!seg[2] && method === 'POST') {
        if (post.member_id !== me.id) return bad('쓴 사람만 고칠 수 있습니다.', 403);
        const b = await body(request);
        const title = clean(b.title, 80), text = clean(b.body, 6000);
        if (title.length < 2 || text.length < 5) return bad('제목과 내용을 확인해 주세요.');
        let meta = post.meta;
        if (post.board === 'collab') { const m0 = safe(post.meta); meta = JSON.stringify({ ...m0, state: b.meta?.state === 'done' ? 'done' : 'open', kind: clean(b.meta?.kind, 20) || m0.kind, region: clean(b.meta?.region, 20) || m0.region, when: clean(b.meta?.when, 30) || m0.when }); }
        await env.DB.prepare('UPDATE posts SET title=?, body=?, meta=?, updated_at=? WHERE id=?').bind(title, text, meta, now(), post.id).run();
        return json({ ok: true });
      }
      if (!seg[2] && method === 'DELETE') {
        if (post.member_id !== me.id) return bad('쓴 사람만 지울 수 있습니다.', 403);
        await env.DB.prepare(`UPDATE posts SET status='hidden' WHERE id=?`).bind(post.id).run();
        return json({ ok: true });
      }
      if (seg[2] === 'like' && method === 'POST') {
        const r = await env.DB.prepare('INSERT OR IGNORE INTO likes (target, member_id, created_at) VALUES (?,?,?)').bind('post:' + post.id, me.id, now()).run();
        if (r.meta.changes) {
          await env.DB.prepare('UPDATE posts SET likes = likes + 1 WHERE id=?').bind(post.id).run();
          if (post.member_id && post.member_id !== me.id) {
            const author = await env.DB.prepare('SELECT * FROM members WHERE id=?').bind(post.member_id).first();
            if (author) { await env.DB.prepare('UPDATE members SET liked = liked + 1 WHERE id=?').bind(author.id).run(); await award(env, author, 'liked', post.id + ':' + me.id); await checkBadges(env, author.id); }
          }
        }
        return json({ ok: true, likes: post.likes + (r.meta.changes ? 1 : 0) });
      }
      if (seg[2] === 'comments' && method === 'POST') {
        const b = await body(request);
        const text = clean(b.body, 1000);
        if (text.length < 2) return bad('댓글을 적어 주세요.');
        if (looksSpam(text)) return bad('올릴 수 없는 내용이 들어 있습니다.');
        const id = uid('c');
        await env.DB.batch([
          env.DB.prepare('INSERT INTO comments (id,post_id,member_id,author,body,created_at) VALUES (?,?,?,?,?,?)').bind(id, post.id, me.id, me.nick, text, now()),
          env.DB.prepare('UPDATE posts SET comments = comments + 1 WHERE id=?').bind(post.id),
          env.DB.prepare('UPDATE members SET comments = comments + 1 WHERE id=?').bind(me.id),
        ]);
        const pts = await award(env, me, 'comment', id);
        const badges = await checkBadges(env, me.id);
        return json({ ok: true, id, points: pts, badges });
      }
    }
    if (seg[0] === 'comments' && seg[1] && method === 'DELETE') {
      const e = need(me); if (e) return e;
      const c = await env.DB.prepare('SELECT * FROM comments WHERE id=?').bind(seg[1]).first();
      if (!c || c.member_id !== me.id) return bad('쓴 사람만 지울 수 있습니다.', 403);
      if (c.status === 'open') await env.DB.batch([
        env.DB.prepare(`UPDATE comments SET status='hidden' WHERE id=?`).bind(c.id),
        env.DB.prepare('UPDATE posts SET comments = MAX(0, comments - 1) WHERE id=?').bind(c.post_id),
      ]);
      return json({ ok: true });
    }

    /* ── 랭킹 ── */
    if (route === 'rank') {
      const u = new URL(request.url).searchParams;
      const type = u.get('type') === 'member' ? 'member' : 'club';
      const range = { week: 7, month: 30 }[u.get('range')] || 0;
      let rows;
      if (type === 'club') {
        rows = range
          ? (await env.DB.prepare(`SELECT c.id,c.name,c.emoji,c.color,c.category,c.region,c.status,c.founding,c.members,c.score AS total,SUM(l.points) AS score FROM point_log l JOIN clubs c ON c.id=l.club_id WHERE l.day >= ? AND c.status!='hidden' GROUP BY c.id ORDER BY score DESC LIMIT 50`).bind(dayAgo(range - 1)).all()).results
          : (await env.DB.prepare(`SELECT id,name,emoji,color,category,region,status,founding,members,score,score AS total FROM clubs WHERE status!='hidden' ORDER BY score DESC, created_at LIMIT 50`).all()).results;
        rows = rows.map((c) => ({ ...c, cat: CATS[c.category], tier: tierOf(c.total) }));
      } else {
        rows = range
          ? (await env.DB.prepare(`SELECT m.id,m.nick,m.avatar,m.points AS total,SUM(l.points) AS score,c.name AS club_name FROM point_log l JOIN members m ON m.id=l.member_id LEFT JOIN clubs c ON c.id=m.club_id WHERE l.day >= ? AND m.status='active' GROUP BY m.id ORDER BY score DESC LIMIT 50`).bind(dayAgo(range - 1)).all()).results
          : (await env.DB.prepare(`SELECT m.id,m.nick,m.avatar,m.points AS score,m.points AS total,c.name AS club_name FROM members m LEFT JOIN clubs c ON c.id=m.club_id WHERE m.status='active' ORDER BY m.points DESC, m.created_at LIMIT 50`).all()).results;
        rows = rows.map((m) => ({ ...m, level: levelOf(m.total) }));
      }
      return json({ type, range: u.get('range') || 'all', rows }, 200, { 'Cache-Control': 'public, max-age=120' });
    }

    /* ── 신청(제휴·혜택·시즌·문의) ── */
    if (route === 'apply' && method === 'POST') {
      const b = await body(request);
      const type = ['partner', 'benefit', 'season', 'contact', 'consult'].includes(b.type) ? b.type : null;
      if (!type) return bad('신청 종류를 확인해 주세요.');
      const name = clean(b.name, 30), contact = clean(b.contact, 80);
      if (!name || contact.length < 5) return bad('이름과 연락처(이메일 또는 전화)를 적어 주세요.');
      if (!b.agree) return bad('개인정보 수집·이용에 동의해 주세요.');
      const h = await ipHash(request, env);
      const recent = await env.DB.prepare('SELECT COUNT(*) n FROM applications WHERE ip_hash=? AND created_at > ?').bind(h, new Date(Date.now() - 600000).toISOString()).first();
      if (recent.n >= 5) return bad('잠시 뒤에 다시 신청해 주세요.', 429);
      const id = uid('a');
      await env.DB.prepare('INSERT INTO applications (id,type,ref,member_id,club_id,name,org,contact,body,ip_hash,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, type, clean(b.ref, 60), me?.id || null, clean(b.club_id, 20) || me?.club_id || null, name, clean(b.org, 60), contact, clean(b.body, 2000), h, now()).run();
      let pts = 0;
      if (me && !['contact', 'partner', 'consult'].includes(type)) pts = await award(env, me, 'apply', id);
      return json({ ok: true, id, points: pts });
    }
    if (route === 'report' && method === 'POST') {
      const b = await body(request);
      await env.DB.prepare('INSERT INTO reports (target, member_id, reason, created_at) VALUES (?,?,?,?)').bind(clean(b.target, 60), me?.id || null, clean(b.reason, 300) || '사유 없음', now()).run();
      return json({ ok: true });
    }

    /* ── 통합 검색 ── */
    if (route === 'search') {
      const q = clean(new URL(request.url).searchParams.get('q'), 30);
      if (q.length < 2) return json({ clubs: [], posts: [] });
      const like = '%' + q + '%';
      const [c, p] = await env.DB.batch([
        env.DB.prepare(`SELECT * FROM clubs WHERE status!='hidden' AND (name LIKE ? OR intro LIKE ? OR region LIKE ?) ORDER BY score DESC LIMIT 12`).bind(like, like, like),
        env.DB.prepare(`SELECT id,board,title,author,likes,comments,created_at,meta FROM posts WHERE status='open' AND (title LIKE ? OR body LIKE ?) ORDER BY created_at DESC LIMIT 20`).bind(like, like),
      ]);
      return json({ clubs: c.results.map(clubOut), posts: p.results.map(postOut) });
    }

    if (route === 'health') return json({ ok: true, at: now() });
    return bad('없는 주소입니다.', 404);
  } catch (err) {
    return bad('처리 중 문제가 생겼습니다: ' + (err?.message || err), 500);
  }
}

const safe = (s) => { try { return JSON.parse(s || '{}'); } catch { return {}; } };
const clubOut = (c) => ({
  id: c.id, name: c.name, category: c.category, cat: CATS[c.category] || '', region: c.region, emoji: c.emoji, color: c.color, intro: c.intro,
  score: c.score, members: c.members, cheers: c.cheers, status: c.status, founding: !!c.founding, recruiting: !!c.recruiting, tier: tierOf(c.score || 0), created_at: c.created_at,
});
const postOut = (p) => ({
  id: p.id, board: p.board, boardName: BOARDS[p.board], title: p.title, author: p.author, member_id: p.member_id, club_id: p.club_id, club_name: p.club_name, club_emoji: p.club_emoji,
  avatar: p.avatar || '🙂', level: p.points != null ? levelOf(p.points).name : '', views: p.views, likes: p.likes, comments: p.comments, pinned: !!p.pinned,
  created_at: p.created_at, excerpt: p.excerpt, meta: safe(p.meta),
});
async function once(env, memberId, action) {
  const r = await env.DB.prepare('SELECT 1 x FROM point_log WHERE member_id=? AND action=? LIMIT 1').bind(memberId, action).first();
  return !!r;
}

/* ── 방문 기록: 쿠키 없이 하루 단위로 방문자를 셉니다 ── */
async function track(request, env, me) {
  if (isBot(request)) return json({ ok: true });
  const b = await body(request);
  const path = clean(b.path, 120).split('?')[0] || '/';
  if (path.startsWith('/admin')) return json({ ok: true });
  const { day, hour } = kst();
  const ua = request.headers.get('User-Agent') || '';
  const visitor = (await sha256((await ipHash(request, env)) + ua + day)).slice(0, 16);
  let ref = '', src = 'direct';
  try {
    if (b.ref) {
      const h = new URL(b.ref).hostname.replace(/^www\./, '');
      if (h && h !== new URL(request.url).hostname) {
        ref = h;
        src = /naver|google|daum|bing|zum|yahoo|duckduckgo/.test(h) ? 'search' : /chatgpt|openai|perplexity|claude|gemini|copilot|wrtn/.test(h) ? 'ai'
          : /instagram|facebook|kakao|t\.co|twitter|x\.com|threads|youtube|band\.us|tiktok/.test(h) ? 'social' : 'link';
      }
    }
  } catch {}
  if (b.utm) { src = clean(b.utm, 20); }
  const device = /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : /iPad|Tablet/i.test(ua) ? 'tablet' : 'desktop';
  await env.DB.prepare('INSERT INTO pv (day,hour,path,visitor,ref,src,device,is_new,member,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(day, hour, path, visitor, ref, src, device, b.first ? 1 : 0, me ? 1 : 0, now()).run();
  return json({ ok: true });
}

/* ── 가입·로그인 (이메일, 구글, 카카오) ── */
async function auth({ request, env, seg, method }) {
  const url = new URL(request.url);
  const origin = url.origin;
  const r = seg.slice(1).join('/');
  if (r === 'config') return json({ google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), kakao: !!env.KAKAO_REST_KEY });

  if (r === 'join' && method === 'POST') {
    const b = await body(request);
    const email = clean(b.email, 80).toLowerCase(), nick = clean(b.nick, 16), pw = String(b.pw || '');
    if (!EMAIL.test(email)) return bad('이메일 주소를 확인해 주세요.');
    if (pw.length < 8) return bad('비밀번호는 8자 이상으로 정해 주세요.');
    if (nick.length < 2) return bad('별명은 2자 이상으로 적어 주세요.');
    if (!b.agree || !b.age) return bad('약관 동의와 만 14세 이상 확인이 필요합니다.');
    if (await env.DB.prepare('SELECT 1 FROM members WHERE email=?').bind(email).first()) return bad('이미 가입한 이메일입니다. 로그인해 주세요.');
    if (await env.DB.prepare('SELECT 1 FROM members WHERE nick=?').bind(nick).first()) return bad('이미 쓰고 있는 별명입니다.');
    const id = await createMember(env, { email, pw: await hashPassword(pw), nick, provider: 'email', marketing: b.marketing ? 1 : 0 });
    return json({ ok: true, welcome: RULES.actions.join.points }, 200, { 'Set-Cookie': await startSession(env, id) });
  }
  if (r === 'login' && method === 'POST') {
    const b = await body(request);
    const email = clean(b.email, 80).toLowerCase();
    const m = await env.DB.prepare(`SELECT * FROM members WHERE email=? AND provider='email'`).bind(email).first();
    if (!m || !(await checkPassword(String(b.pw || ''), m.pw))) return bad('이메일이나 비밀번호가 맞지 않습니다.', 401);
    if (m.status !== 'active') return bad('이용이 제한된 계정입니다. 운영팀에 문의해 주세요.', 403);
    return json({ ok: true }, 200, { 'Set-Cookie': await startSession(env, m.id) });
  }
  if (r === 'logout' && method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': await endSession(request, env) });
  if (r === 'password' && method === 'POST') {
    const me = await currentMember(request, env);
    if (!me) return bad('로그인이 필요합니다.', 401);
    const b = await body(request);
    if (me.provider !== 'email') return bad('소셜 로그인 계정은 비밀번호가 없습니다.');
    if (!(await checkPassword(String(b.old || ''), me.pw))) return bad('지금 비밀번호가 맞지 않습니다.');
    if (String(b.pw || '').length < 8) return bad('새 비밀번호는 8자 이상으로 정해 주세요.');
    await env.DB.prepare('UPDATE members SET pw=? WHERE id=?').bind(await hashPassword(String(b.pw)), me.id).run();
    return json({ ok: true });
  }

  /* 소셜 로그인: 시작 → 동의 화면 → 돌아오기 */
  const P = {
    google: {
      on: env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET,
      authorize: (state, cb) => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: cb, response_type: 'code', scope: 'openid email profile', state, prompt: 'select_account' }),
      token: (code, cb) => fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: cb, grant_type: 'authorization_code' }) }),
      profile: async (tok) => { const u = await (await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + tok } })).json(); return { pid: u.sub, email: u.email_verified ? u.email : null, name: u.given_name || u.name }; },
    },
    kakao: {
      on: env.KAKAO_REST_KEY,
      authorize: (state, cb) => 'https://kauth.kakao.com/oauth/authorize?' + new URLSearchParams({ client_id: env.KAKAO_REST_KEY, redirect_uri: cb, response_type: 'code', state }),
      token: (code, cb) => fetch('https://kauth.kakao.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' }, body: new URLSearchParams({ grant_type: 'authorization_code', client_id: env.KAKAO_REST_KEY, redirect_uri: cb, code, ...(env.KAKAO_CLIENT_SECRET ? { client_secret: env.KAKAO_CLIENT_SECRET } : {}) }) }),
      profile: async (tok) => { const u = await (await fetch('https://kapi.kakao.com/v2/user/me', { headers: { Authorization: 'Bearer ' + tok } })).json(); const a = u.kakao_account || {}; return { pid: String(u.id), email: a.is_email_valid && a.is_email_verified ? a.email : null, name: a.profile?.nickname || u.properties?.nickname }; },
    },
  };
  const prov = P[seg[1]];
  if (prov) {
    if (!prov.on) return Response.redirect(origin + '/login?err=' + encodeURIComponent('아직 준비 중인 로그인 방법입니다.'), 302);
    const cb = `${origin}/api/auth/${seg[1]}/callback`;
    if (!seg[2]) {
      const state = randomToken(16);
      return new Response(null, { status: 302, headers: { Location: prov.authorize(state, cb), 'Set-Cookie': setCookie('ot_state', state, 600) } });
    }
    if (seg[2] === 'callback') {
      const fail = (msg) => Response.redirect(origin + '/login?err=' + encodeURIComponent(msg), 302);
      if (!url.searchParams.get('code') || url.searchParams.get('state') !== cookieOf(request, 'ot_state')) return fail('로그인을 끝내지 못했습니다. 다시 시도해 주세요.');
      const tr = await prov.token(url.searchParams.get('code'), cb);
      const tok = await tr.json();
      if (!tok.access_token) return fail('로그인 확인에 실패했습니다.');
      const pf = await prov.profile(tok.access_token);
      if (!pf.pid) return fail('계정 정보를 받지 못했습니다.');
      let m = await env.DB.prepare('SELECT * FROM members WHERE provider=? AND provider_id=?').bind(seg[1], pf.pid).first();
      let fresh = false;
      if (!m) {
        let email = pf.email ? pf.email.toLowerCase() : null;
        if (email && (await env.DB.prepare('SELECT 1 FROM members WHERE email=?').bind(email).first())) email = null; // 같은 메일의 다른 계정이 있으면 메일은 비워 둡니다
        let nick = clean(pf.name, 12).replace(/\s+/g, '') || '테이블러';
        if (nick.length < 2) nick = '테이블러';
        while (await env.DB.prepare('SELECT 1 FROM members WHERE nick=?').bind(nick).first()) nick = nick.slice(0, 11) + Math.floor(Math.random() * 9000 + 1000);
        const id = await createMember(env, { email, pw: null, nick, provider: seg[1], provider_id: pf.pid, marketing: 0 });
        m = { id }; fresh = true;
      } else if (m.status !== 'active') return fail('이용이 제한된 계정입니다.');
      const headers = new Headers({ Location: origin + (fresh ? '/me?welcome=1' : '/me') });
      headers.append('Set-Cookie', await startSession(env, m.id));
      headers.append('Set-Cookie', setCookie('ot_state', '', 0));
      return new Response(null, { status: 302, headers });
    }
  }
  return bad('없는 주소입니다.', 404);
}

async function createMember(env, { email, pw, nick, provider, provider_id = null, marketing }) {
  const id = uid('m');
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  await env.DB.prepare('INSERT INTO members (id,email,pw,nick,provider,provider_id,avatar,marketing,created_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(id, email, pw, nick, provider, provider_id, avatar, marketing, now()).run();
  const m = { id, club_id: null, points: 0 };
  await award(env, m, 'join');
  await checkBadges(env, id);
  return id;
}
