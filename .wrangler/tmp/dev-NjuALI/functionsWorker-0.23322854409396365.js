var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// .wrangler/tmp/pages-9SJbrw/functionsWorker-0.23322854409396365.mjs
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var rules_default = {
  actions: {
    join: { label: "\uAC00\uC785 \uD658\uC601", points: 50, daily: 1 },
    profile: { label: "\uD504\uB85C\uD544 \uC644\uC131", points: 20, daily: 1 },
    attend: { label: "\uCD9C\uC11D \uCCB4\uD06C", points: 10, daily: 1 },
    streak7: { label: "7\uC77C \uC5F0\uC18D \uCD9C\uC11D \uBCF4\uB108\uC2A4", points: 30, daily: 1 },
    post: { label: "\uAE00 \uC791\uC131", points: 15, daily: 3 },
    comment: { label: "\uB313\uAE00 \uC791\uC131", points: 5, daily: 10 },
    liked: { label: "\uACF5\uAC10 \uBC1B\uC74C", points: 2, daily: 30 },
    collab: { label: "\uCF5C\uB77C\uBCF4 \uBAA8\uC9D1\uAE00 \uC791\uC131", points: 20, daily: 2 },
    club_register: { label: "\uBAA8\uC784 \uB4F1\uB85D", points: 100, daily: 2 },
    club_verified: { label: "\uBAA8\uC784 \uC778\uC99D \uC644\uB8CC", points: 300, daily: 5 },
    club_join: { label: "\uBAA8\uC784 \uD569\uB958", points: 20, daily: 3 },
    apply: { label: "\uD61C\uD0DD\xB7\uC2DC\uC98C \uC2E0\uCCAD", points: 10, daily: 3 },
    test: { label: "\uBAA8\uC784 \uC720\uD615 \uD14C\uC2A4\uD2B8 \uC644\uB8CC", points: 10, daily: 1 },
    today: { label: "\uC624\uB298\uC758 \uC9C8\uBB38 \uB2F5\uBCC0", points: 8, daily: 1 },
    admin: { label: "\uC6B4\uC601\uD300 \uC9C0\uAE09", points: 0, daily: 999 }
  },
  levels: [
    { lv: 1, name: "\uD0D1\uC2B9 \uB300\uAE30", min: 0, icon: "\u{1F3AB}", desc: "\uB9C9 \uB3C4\uCC29\uD588\uC5B4\uC694. \uB458\uB7EC\uBCF4\uB294 \uC911." },
    { lv: 2, name: "\uC774\uB959", min: 100, icon: "\u{1F680}", desc: "\uAE00\uB3C4 \uC4F0\uACE0 \uCD9C\uC11D\uB3C4 \uD558\uAE30 \uC2DC\uC791\uD588\uC5B4\uC694." },
    { lv: 3, name: "\uAD6C\uB984 \uC704", min: 300, icon: "\u2601\uFE0F", desc: "\uAFB8\uC900\uD788 \uB4DC\uB098\uB4DC\uB294 \uC0AC\uB78C." },
    { lv: 4, name: "\uC131\uCE35\uAD8C", min: 800, icon: "\u{1F324}\uFE0F", desc: "\uAC8C\uC2DC\uD310\uC5D0\uC11C \uC774\uB984\uC774 \uC775\uC219\uD574\uC84C\uC5B4\uC694." },
    { lv: 5, name: "\uADA4\uB3C4 \uC9C4\uC785", min: 2e3, icon: "\u{1F6F0}\uFE0F", desc: "\uB2E4\uB978 \uBAA8\uC784\uC7A5\uC774 \uBA3C\uC800 \uB9D0\uC744 \uAC78\uC5B4\uC624\uB294 \uB2E8\uACC4." },
    { lv: 6, name: "\uB2EC \uCC29\uB959", min: 5e3, icon: "\u{1F319}", desc: "\uC544\uC6C3\uD14C\uC774\uBE14\uC744 \uD568\uAED8 \uB9CC\uB4E4\uC5B4 \uAC00\uB294 \uC0AC\uB78C." },
    { lv: 7, name: "\uC740\uD558 \uD56D\uD574", min: 1e4, icon: "\u{1F30C}", desc: "\uB354 \uC62C\uB77C\uAC08 \uACF3\uC774 \uC5C6\uC5B4\uC694." }
  ],
  clubTiers: [
    { tier: 1, name: "\uC0C8\uC2F9 \uD14C\uC774\uBE14", min: 0, icon: "\u{1F331}", desc: "\uB9C9 \uB4F1\uB85D\uD55C \uBAA8\uC784." },
    { tier: 2, name: "\uB2E8\uACE8 \uD14C\uC774\uBE14", min: 500, icon: "\u2615", desc: "\uBA64\uBC84\uB4E4\uC774 \uAFB8\uC900\uD788 \uD65C\uB3D9\uD558\uB294 \uBAA8\uC784." },
    { tier: 3, name: "\uC73C\uB738 \uD14C\uC774\uBE14", min: 2e3, icon: "\u2B50", desc: "\uAC8C\uC2DC\uD310\uACFC \uCF5C\uB77C\uBCF4\uC5D0\uC11C \uC790\uC8FC \uBCF4\uC774\uB294 \uBAA8\uC784." },
    { tier: 4, name: "\uBCC4\uC790\uB9AC \uD14C\uC774\uBE14", min: 6e3, icon: "\u2728", desc: "\uB2E4\uB978 \uBAA8\uC784\uC774 \uD568\uAED8\uD558\uACE0 \uC2F6\uC5B4 \uD558\uB294 \uBAA8\uC784." },
    { tier: 5, name: "\uC804\uC124 \uD14C\uC774\uBE14", min: 15e3, icon: "\u{1F3C6}", desc: "\uC544\uC6C3\uD14C\uC774\uBE14\uC744 \uB300\uD45C\uD558\uB294 \uBAA8\uC784." }
  ],
  badges: {
    welcome: { name: "\uCCAB \uD0D1\uC2B9", icon: "\u{1F3AB}", desc: "\uC544\uC6C3\uD14C\uC774\uBE14\uC5D0 \uAC00\uC785\uD588\uC5B4\uC694.", for: "member" },
    first_post: { name: "\uCCAB \uAE00", icon: "\u270F\uFE0F", desc: "\uCCAB \uAE00\uC744 \uB0A8\uACBC\uC5B4\uC694.", for: "member" },
    post10: { name: "\uC774\uC57C\uAE30\uAFBC", icon: "\u{1F4DA}", desc: "\uAE00 10\uD3B8\uC744 \uC37C\uC5B4\uC694.", for: "member" },
    post50: { name: "\uC5F0\uC7AC \uC791\uAC00", icon: "\u{1F58B}\uFE0F", desc: "\uAE00 50\uD3B8\uC744 \uC37C\uC5B4\uC694.", for: "member" },
    comment30: { name: "\uB9DE\uC7A5\uAD6C \uC7A5\uC778", icon: "\u{1F4AC}", desc: "\uB313\uAE00 30\uAC1C\uB97C \uB2EC\uC558\uC5B4\uC694.", for: "member" },
    liked50: { name: "\uACF5\uAC10 \uC218\uC9D1\uAC00", icon: "\u{1F49B}", desc: "\uACF5\uAC10\uC744 50\uBC88 \uBC1B\uC558\uC5B4\uC694.", for: "member" },
    streak7: { name: "\uC77C\uC8FC\uC77C \uAC1C\uADFC", icon: "\u{1F525}", desc: "7\uC77C \uC5F0\uC18D \uCD9C\uC11D\uD588\uC5B4\uC694.", for: "member" },
    streak30: { name: "\uD55C \uB2EC \uAC1C\uADFC", icon: "\u{1F30B}", desc: "30\uC77C \uC5F0\uC18D \uCD9C\uC11D\uD588\uC5B4\uC694.", for: "member" },
    founder: { name: "\uD14C\uC774\uBE14\uC7A5", icon: "\u{1FA91}", desc: "\uBAA8\uC784\uC744 \uB4F1\uB85D\uD588\uC5B4\uC694.", for: "member" },
    collab_starter: { name: "\uBA3C\uC800 \uC190 \uB0B4\uBBFC \uC0AC\uB78C", icon: "\u{1F91D}", desc: "\uCF5C\uB77C\uBCF4 \uBAA8\uC9D1\uAE00\uC744 \uC62C\uB838\uC5B4\uC694.", for: "member" },
    tester: { name: "\uC720\uD615 \uD0D0\uD5D8\uAC00", icon: "\u{1F9ED}", desc: "\uBAA8\uC784 \uC720\uD615 \uD14C\uC2A4\uD2B8\uB97C \uB9C8\uCCE4\uC5B4\uC694.", for: "member" },
    early: { name: "\uC5BC\uB9AC \uD06C\uB8E8", icon: "\u{1F305}", desc: "\uC815\uC2DD \uC624\uD508 \uC804\uC5D0 \uD569\uB958\uD588\uC5B4\uC694.", for: "member" },
    ob: { name: "2014 OB", icon: "\u{1F393}", desc: "2014~2016\uB144 \uC544\uC6C3\uD14C\uC774\uBE14\uC5D0 \uD568\uAED8\uD588\uB358 \uBD84. \uC6B4\uC601\uD300\uC774 \uD655\uC778 \uD6C4 \uB4DC\uB9BD\uB2C8\uB2E4.", for: "member" },
    season: { name: "\uC2DC\uC98C \uCC38\uAC00", icon: "\u{1F338}", desc: "\uC544\uC6C3\uD14C\uC774\uBE14 \uC2DC\uC98C \uD589\uC0AC\uC5D0 \uCC38\uAC00\uD588\uC5B4\uC694. \uC6B4\uC601\uD300\uC774 \uB4DC\uB9BD\uB2C8\uB2E4.", for: "member" },
    c_verified: { name: "\uC778\uC99D \uD14C\uC774\uBE14", icon: "\u2705", desc: "\uC2E4\uC81C\uB85C \uD65C\uB3D9\uD558\uB294 \uBAA8\uC784\uC784\uC744 \uD655\uC778\uD588\uC5B4\uC694.", for: "club" },
    c_founding: { name: "\uD30C\uC6B4\uB529 \uD14C\uC774\uBE14", icon: "\u{1F6A9}", desc: "\uCC98\uC74C 100\uACF3 \uC548\uC5D0 \uB4E0 \uBAA8\uC784. \uB2E4\uC2DC \uB4DC\uB9AC\uC9C0 \uC54A\uB294 \uBC30\uC9C0\uC785\uB2C8\uB2E4.", for: "club" },
    c_crew10: { name: "\uC5F4 \uBA85\uC758 \uC2DD\uD0C1", icon: "\u{1F465}", desc: "\uC544\uC6C3\uD14C\uC774\uBE14 \uD68C\uC6D0 10\uBA85\uC774 \uD569\uB958\uD55C \uBAA8\uC784.", for: "club" },
    c_collab: { name: "\uCF5C\uB77C\uBCF4 \uD14C\uC774\uBE14", icon: "\u{1F9E9}", desc: "\uB2E4\uB978 \uBAA8\uC784\uACFC \uD611\uC5C5\uC744 \uC5F0 \uBAA8\uC784.", for: "club" },
    c_season: { name: "\uC2DC\uC98C \uD14C\uC774\uBE14", icon: "\u{1F3C5}", desc: "\uC2DC\uC98C \uD589\uC0AC\uC5D0 \uCC38\uAC00\uD55C \uBAA8\uC784. \uC6B4\uC601\uD300\uC774 \uB4DC\uB9BD\uB2C8\uB2E4.", for: "club" }
  },
  earlyUntil: "2027-04-30",
  foundingLimit: 100
};
var json = /* @__PURE__ */ __name2((data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } }), "json");
var bad = /* @__PURE__ */ __name2((msg, status = 400) => json({ error: msg }, status), "bad");
var now = /* @__PURE__ */ __name2(() => (/* @__PURE__ */ new Date()).toISOString(), "now");
var uid = /* @__PURE__ */ __name2((p = "") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), "uid");
var clean = /* @__PURE__ */ __name2((s, max = 200) => String(s ?? "").replace(/\r/g, "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max), "clean");
var esc = /* @__PURE__ */ __name2((s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "esc");
var kst = /* @__PURE__ */ __name2((d = /* @__PURE__ */ new Date()) => {
  const k = new Date(d.getTime() + 9 * 3600 * 1e3);
  return { day: k.toISOString().slice(0, 10), hour: k.getUTCHours() };
}, "kst");
var dayAgo = /* @__PURE__ */ __name2((n) => kst(new Date(Date.now() - n * 864e5)).day, "dayAgo");
var enc = new TextEncoder();
var hex = /* @__PURE__ */ __name2((buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join(""), "hex");
var sha256 = /* @__PURE__ */ __name2(async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s))), "sha256");
function randomToken(n = 32) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return hex(b);
}
__name(randomToken, "randomToken");
__name2(randomToken, "randomToken");
var ITER = 1e5;
async function pbkdf2(password, saltHex, iter) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256));
}
__name(pbkdf2, "pbkdf2");
__name2(pbkdf2, "pbkdf2");
async function hashPassword(password) {
  const salt = randomToken(16);
  return `pbkdf2$${ITER}$${salt}$${await pbkdf2(password, salt, ITER)}`;
}
__name(hashPassword, "hashPassword");
__name2(hashPassword, "hashPassword");
async function checkPassword(password, stored) {
  const [alg, iter, salt, h] = String(stored || "").split("$");
  if (alg !== "pbkdf2" || !salt || !h) return false;
  const got = await pbkdf2(password, salt, parseInt(iter, 10) || ITER);
  let diff = got.length ^ h.length;
  for (let i = 0; i < Math.min(got.length, h.length); i++) diff |= got.charCodeAt(i) ^ h.charCodeAt(i);
  return diff === 0;
}
__name(checkPassword, "checkPassword");
__name2(checkPassword, "checkPassword");
async function ipHash(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
  return (await sha256((env.IP_SALT || "outable") + ":" + ip)).slice(0, 24);
}
__name(ipHash, "ipHash");
__name2(ipHash, "ipHash");
var BOTS = /bot|crawl|spider|slurp|yeti|daumoa|bingpreview|headless|lighthouse|facebookexternalhit|embedly|preview|monitor|uptime|curl|wget|python|go-http|java\/|node-fetch|axios|gptbot|claude|perplexity/i;
var isBot = /* @__PURE__ */ __name2((request) => {
  const ua = request.headers.get("User-Agent") || "";
  return !ua || BOTS.test(ua);
}, "isBot");
var COOKIE = "ot_s";
var DAYS = 60;
var cookieOf = /* @__PURE__ */ __name2((request, name) => {
  const m = (request.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : "";
}, "cookieOf");
var setCookie = /* @__PURE__ */ __name2((name, value, maxAge) => `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`, "setCookie");
async function startSession(env, memberId) {
  const token = randomToken(32);
  await env.DB.prepare("INSERT INTO sessions (token_hash, member_id, expires_at, created_at) VALUES (?,?,?,?)").bind(await sha256(token), memberId, new Date(Date.now() + DAYS * 864e5).toISOString(), now()).run();
  await env.DB.prepare("UPDATE members SET last_login = ? WHERE id = ?").bind(now(), memberId).run();
  return setCookie(COOKIE, token, DAYS * 86400);
}
__name(startSession, "startSession");
__name2(startSession, "startSession");
async function currentMember(request, env) {
  const token = cookieOf(request, COOKIE);
  if (!token || !env.DB) return null;
  const row = await env.DB.prepare(
    `SELECT m.* FROM sessions s JOIN members m ON m.id = s.member_id WHERE s.token_hash = ? AND s.expires_at > ? AND m.status = 'active'`
  ).bind(await sha256(token), now()).first();
  return row || null;
}
__name(currentMember, "currentMember");
__name2(currentMember, "currentMember");
async function endSession(request, env) {
  const token = cookieOf(request, COOKIE);
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return setCookie(COOKIE, "", 0);
}
__name(endSession, "endSession");
__name2(endSession, "endSession");
var levelOf = /* @__PURE__ */ __name2((points) => {
  const L = rules_default.levels;
  let cur = L[0];
  for (const l of L) if (points >= l.min) cur = l;
  const next = L.find((l) => l.min > points) || null;
  return { ...cur, next: next ? { name: next.name, min: next.min, left: next.min - points } : null };
}, "levelOf");
var tierOf = /* @__PURE__ */ __name2((score) => {
  const T = rules_default.clubTiers;
  let cur = T[0];
  for (const t of T) if (score >= t.min) cur = t;
  const next = T.find((t) => t.min > score) || null;
  return { ...cur, next: next ? { name: next.name, min: next.min, left: next.min - score } : null };
}, "tierOf");
async function award(env, member, action, ref = "", custom = null) {
  const rule = rules_default.actions[action];
  if (!rule || !member) return 0;
  const pts = custom ?? rule.points;
  if (!pts) return 0;
  const { day } = kst();
  if (action !== "admin") {
    const used = await env.DB.prepare("SELECT COUNT(*) AS n FROM point_log WHERE member_id = ? AND day = ? AND action = ?").bind(member.id, day, action).first();
    if ((used?.n || 0) >= rule.daily) return 0;
  }
  const stmts = [
    env.DB.prepare("INSERT INTO point_log (member_id, club_id, action, points, ref, day, created_at) VALUES (?,?,?,?,?,?,?)").bind(member.id, member.club_id || null, action, pts, ref, day, now()),
    env.DB.prepare("UPDATE members SET points = MAX(0, points + ?) WHERE id = ?").bind(pts, member.id)
  ];
  if (member.club_id) stmts.push(env.DB.prepare("UPDATE clubs SET score = MAX(0, score + ?) WHERE id = ?").bind(pts, member.club_id));
  await env.DB.batch(stmts);
  member.points = Math.max(0, (member.points || 0) + pts);
  return pts;
}
__name(award, "award");
__name2(award, "award");
async function giveBadge(env, owner, badge) {
  if (!rules_default.badges[badge]) return false;
  const r = await env.DB.prepare("INSERT OR IGNORE INTO badges (owner, badge, created_at) VALUES (?,?,?)").bind(owner, badge, now()).run();
  return (r.meta?.changes || 0) > 0;
}
__name(giveBadge, "giveBadge");
__name2(giveBadge, "giveBadge");
async function checkBadges(env, memberId) {
  const m = await env.DB.prepare("SELECT * FROM members WHERE id = ?").bind(memberId).first();
  if (!m) return [];
  const want = ["welcome"];
  if (m.posts >= 1) want.push("first_post");
  if (m.posts >= 10) want.push("post10");
  if (m.posts >= 50) want.push("post50");
  if (m.comments >= 30) want.push("comment30");
  if (m.liked >= 50) want.push("liked50");
  if (m.streak >= 7) want.push("streak7");
  if (m.streak >= 30) want.push("streak30");
  if (m.created_at.slice(0, 10) <= rules_default.earlyUntil) want.push("early");
  const got = [];
  for (const b of want) if (await giveBadge(env, "m:" + m.id, b)) got.push(b);
  return got.map((b) => ({ id: b, ...rules_default.badges[b] }));
}
__name(checkBadges, "checkBadges");
__name2(checkBadges, "checkBadges");
async function badgesOf(env, owner) {
  const rs = await env.DB.prepare("SELECT badge, created_at FROM badges WHERE owner = ? ORDER BY created_at").bind(owner).all();
  return (rs.results || []).filter((r) => rules_default.badges[r.badge]).map((r) => ({ id: r.badge, at: r.created_at, ...rules_default.badges[r.badge] }));
}
__name(badgesOf, "badgesOf");
__name2(badgesOf, "badgesOf");
var publicMember = /* @__PURE__ */ __name2((m) => m && { id: m.id, nick: m.nick, avatar: m.avatar || "\u{1F642}", bio: m.bio, region: m.region, points: m.points, level: levelOf(m.points), club_id: m.club_id }, "publicMember");
var SPAM = [/카지노|바카라|토토|대출\s*상담|성인\s*용품|비아그라/i];
var looksSpam = /* @__PURE__ */ __name2((s) => SPAM.some((r) => r.test(s)), "looksSpam");
var isAdmin = /* @__PURE__ */ __name2((request, env) => {
  const key = request.headers.get("X-Admin-Key") || "";
  return !!env.ADMIN_KEY && key.length > 0 && key === env.ADMIN_KEY;
}, "isAdmin");
var CATS = {
  run: "\uB7EC\uB2DD\xB7\uC6B4\uB3D9",
  book: "\uB3C5\uC11C\xB7\uAE00\uC4F0\uAE30",
  culture: "\uBB38\uD654\xB7\uC608\uC220",
  food: "\uB9DB\uC9D1\xB7\uC694\uB9AC",
  study: "\uC2A4\uD130\uB514\xB7\uCEE4\uB9AC\uC5B4",
  travel: "\uC5EC\uD589\xB7\uC544\uC6C3\uB3C4\uC5B4",
  game: "\uAC8C\uC784\xB7\uBCF4\uB4DC\uAC8C\uC784",
  music: "\uC74C\uC545\xB7\uACF5\uC5F0",
  volunteer: "\uBD09\uC0AC\xB7\uC0AC\uD68C\uCC38\uC5EC",
  campus: "\uB300\uD559 \uC5F0\uD569\uB3D9\uC544\uB9AC",
  social: "\uC18C\uC15C\uB9C1\xB7\uCE5C\uBAA9",
  hobby: "\uCDE8\uBBF8\xB7\uACF5\uC608",
  pet: "\uBC18\uB824\uB3D9\uBB3C",
  family: "\uAC00\uC871\xB7\uC721\uC544",
  etc: "\uADF8 \uBC16\uC758 \uBAA8\uC784"
};
var BOARDS = {
  notice: "\uACF5\uC9C0",
  free: "\uC790\uC720 \uC774\uC57C\uAE30",
  promo: "\uBAA8\uC784 \uD64D\uBCF4",
  knowhow: "\uC6B4\uC601 \uB178\uD558\uC6B0",
  ask: "\uC9C8\uBB38\uACFC \uB2F5",
  review: "\uD65C\uB3D9 \uD6C4\uAE30",
  today: "\uC624\uB298\uC758 \uC9C8\uBB38",
  collab: "\uCF5C\uB77C\uBCF4"
};
var tpl = null;
var at = 0;
async function render(env, request, { title, desc, path, jsonld, main, page, noindex }) {
  const origin = new URL(request.url).origin;
  if (!tpl || Date.now() - at > 3e5) {
    const r = await env.ASSETS.fetch(new Request(origin + "/tpl"));
    tpl = await r.text();
    at = Date.now();
  }
  const site = (tpl.match(/data-site="([^"]+)"/) || [])[1] || origin;
  const html = tpl.replaceAll("{{TITLE}}", esc(title)).replaceAll("{{DESC}}", esc(desc)).replaceAll("{{URL}}", site + path).replace("{{ROBOTS}}", noindex ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1").replace("{{JSONLD}}", jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}<\/script>` : "").replace("{{PAGE}}", page).replace("{{MAIN}}", main);
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60" } });
}
__name(render, "render");
__name2(render, "render");
var notFound = /* @__PURE__ */ __name2(async (env, request) => {
  const r = await env.ASSETS.fetch(new Request(new URL("/404", request.url)));
  return new Response(await r.text(), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
}, "notFound");
var para = /* @__PURE__ */ __name2((s) => esc(s).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join(""), "para");
async function onRequestGet({ request, env, params }) {
  if (!env.DB) return notFound(env, request);
  const p = await env.DB.prepare(`SELECT p.*, c.name AS club_name FROM posts p LEFT JOIN clubs c ON c.id=p.club_id WHERE p.id=? AND p.status!='hidden'`).bind(params.id).first();
  if (!p) return notFound(env, request);
  const board = BOARDS[p.board] || "\uAC8C\uC2DC\uD310";
  const origin = new URL(request.url).origin;
  const listUrl = p.board === "collab" ? "/collab" : `/community?board=${p.board}`;
  const title = `${p.title} \u2014 ${board} | \uC544\uC6C3\uD14C\uC774\uBE14`;
  const desc = p.body.replace(/\s+/g, " ").slice(0, 150);
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    headline: p.title,
    text: p.body.slice(0, 2e3),
    datePublished: p.created_at,
    ...p.updated_at ? { dateModified: p.updated_at } : {},
    url: `${origin}/p/${p.id}`,
    author: { "@type": p.member_id ? "Person" : "Organization", name: p.author },
    interactionStatistic: [{ "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: p.likes }, { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: p.comments }]
  };
  const main = `
<nav class="crumb wrap"><a href="/">\uD648</a> \u203A <a href="${listUrl}">${esc(board)}</a> \u203A <span>${esc(p.title)}</span></nav>
<article class="wrap narrow post-page" data-post="${esc(p.id)}">
  <header><p class="chips"><span class="chip">${esc(board)}</span>${p.club_name ? `<a class="chip teal" href="/t/${esc(p.club_id)}">${esc(p.club_name)}</a>` : ""}<span id="post-state"></span></p>
    <h1>${esc(p.title)}</h1>
    <p class="mute"><span id="post-author">${esc(p.author)}</span> \xB7 <time datetime="${esc(p.created_at)}">${esc(p.created_at.slice(0, 10))}</time> \xB7 \uC870\uD68C ${p.views}</p></header>
  <div class="post-body">${para(p.body)}</div>
  <div class="post-actions"><button class="btn line" id="post-like">\u{1F49B} \uACF5\uAC10 <span id="like-n">${p.likes}</span></button><button class="btn line" data-share>\uACF5\uC720</button><span id="post-own"></span><a href="#" class="mute small" data-report="post:${esc(p.id)}">\uC2E0\uACE0</a></div>
  <section class="comments"><h2>\uB313\uAE00 <span id="comment-n">${p.comments}</span></h2><div id="comment-list"></div>
    <form id="comment-form" class="comment-form"><textarea name="body" rows="3" maxlength="1000" placeholder="\uB85C\uADF8\uC778\uD558\uBA74 \uB313\uAE00\uC744 \uB0A8\uAE38 \uC218 \uC788\uC5B4\uC694." required></textarea><button class="btn">\uB313\uAE00 \uB0A8\uAE30\uAE30</button></form></section>
  <p><a class="btn line" href="${listUrl}">\u2190 \uBAA9\uB85D\uC73C\uB85C</a></p>
</article>`;
  return render(env, request, { title, desc, path: `/p/${p.id}`, jsonld, main, page: "post", noindex: p.body.length < 60 });
}
__name(onRequestGet, "onRequestGet");
__name2(onRequestGet, "onRequestGet");
async function onRequestGet2({ request, env, params }) {
  if (!env.DB) return notFound(env, request);
  const c = await env.DB.prepare(`SELECT * FROM clubs WHERE id=? AND status!='hidden'`).bind(params.id).first();
  if (!c) return notFound(env, request);
  env.DB.prepare("UPDATE clubs SET views = views + 1 WHERE id=?").bind(c.id).run().catch(() => {
  });
  const cat = CATS[c.category] || "\uBAA8\uC784";
  const tier = tierOf(c.score);
  const title = `${c.name} \u2014 ${c.region} ${cat} \uBAA8\uC784 | \uC544\uC6C3\uD14C\uC774\uBE14`;
  const desc = `${c.intro} ${c.region}\uC5D0\uC11C \uD65C\uB3D9\uD558\uB294 ${cat} \uBAA8\uC784 ${c.name}\uC758 \uC18C\uAC1C, \uD65C\uB3D9 \uC810\uC218, \uBA64\uBC84, \uCD5C\uADFC \uAE00\uC744 \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4.`.slice(0, 155);
  const origin = new URL(request.url).origin;
  const jsonld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: c.name, description: c.intro, areaServed: c.region, url: `${origin}/t/${c.id}`, keywords: [cat, c.region, c.kind].filter(Boolean).join(", "), ...c.channel && /^https?:\/\//.test(c.channel) ? { sameAs: [c.channel] } : {} },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "\uD648", item: origin + "/" }, { "@type": "ListItem", position: 2, name: "\uBAA8\uC784 \uCC3E\uAE30", item: origin + "/tables" }, { "@type": "ListItem", position: 3, name: c.name }] }
    ]
  };
  const facts = [["\uBD84\uC57C", cat], ["\uC9C0\uC5ED", c.region], ["\uD615\uD0DC", c.kind], ["\uC778\uC6D0", c.size_band], ["\uBAA8\uC784 \uC8FC\uAE30", c.freq], ["\uC8FC\uC694 \uC5F0\uB839\uB300", c.age_band]].filter((f) => f[1]);
  const main = `
<nav class="crumb wrap"><a href="/">\uD648</a> \u203A <a href="/tables">\uBAA8\uC784 \uCC3E\uAE30</a> \u203A <span>${esc(c.name)}</span></nav>
<article class="wrap club-page" data-club="${esc(c.id)}">
  <header class="club-head">
    <div class="club-emoji" style="background:${esc(c.color)}1f;border-color:${esc(c.color)}">${esc(c.emoji)}</div>
    <div>
      <p class="chips"><span class="chip">${esc(cat)}</span><span class="chip">${esc(c.region)}</span>${c.status === "verified" ? '<span class="chip ok">\u2705 \uC778\uC99D \uD14C\uC774\uBE14</span>' : '<span class="chip mute">\uC778\uC99D \uC900\uBE44 \uC911</span>'}${c.founding ? '<span class="chip gold">\u{1F6A9} \uD30C\uC6B4\uB529</span>' : ""}${c.recruiting ? '<span class="chip teal">\uBA64\uBC84 \uBAA8\uC9D1 \uC911</span>' : ""}</p>
      <h1>${esc(c.name)}</h1>
      <p class="lead">${esc(c.intro)}</p>
    </div>
  </header>
  <div class="club-grid">
    <div>
      <section class="card"><h2>\uBAA8\uC784 \uC18C\uAC1C</h2>${c.story ? para(c.story) : '<p class="mute">\uC544\uC9C1 \uC790\uC138\uD55C \uC18C\uAC1C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.</p>'}</section>
      ${c.want ? `<section class="card"><h2>\uC774\uB7F0 \uD611\uC5C5\xB7\uD61C\uD0DD\uC744 \uCC3E\uACE0 \uC788\uC5B4\uC694</h2>${para(c.want)}</section>` : ""}
      <section class="card"><h2>\uC774 \uBAA8\uC784\uC758 \uCD5C\uADFC \uAE00</h2><div id="club-posts"><p class="mute">\uBD88\uB7EC\uC624\uB294 \uC911\u2026</p></div></section>
    </div>
    <aside>
      <section class="card score-card"><p class="mute">${esc(tier.icon)} ${esc(tier.name)}</p><p class="big"><b>${c.score.toLocaleString("ko-KR")}</b>\uC810</p><p class="mute" id="club-rank"></p>
        <div class="btns"><button class="btn" id="club-join">\uC774 \uBAA8\uC784\uC5D0 \uD569\uB958</button><button class="btn line" id="club-cheer">\u{1F44F} \uC751\uC6D0 <span id="cheer-n">${c.cheers}</span></button></div></section>
      <section class="card"><h2>\uD55C\uB208\uC5D0 \uBCF4\uAE30</h2><dl class="facts">${facts.map((f) => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join("")}<dt>\uC544\uC6C3\uD14C\uC774\uBE14 \uD68C\uC6D0</dt><dd>${c.members}\uBA85</dd></dl>
        ${c.channel ? `<p class="chan">\uBAA8\uC784 \uCC44\uB110: ${/^https?:\/\//.test(c.channel) ? `<a href="${esc(c.channel)}" rel="nofollow noopener ugc" target="_blank">${esc(c.channel.replace(/^https?:\/\//, "").slice(0, 40))}</a>` : esc(c.channel)}</p>` : ""}</section>
      <section class="card"><h2>\uBC30\uC9C0</h2><div id="club-badges" class="badge-row"><p class="mute">\uBD88\uB7EC\uC624\uB294 \uC911\u2026</p></div></section>
      <section class="card"><h2>\uD568\uAED8\uD558\uB294 \uC0AC\uB78C</h2><div id="club-members" class="people"></div></section>
      <p class="mute small"><a href="#" data-report="club:${esc(c.id)}">\uC774 \uBAA8\uC784 \uC2E0\uACE0\uD558\uAE30</a> <span id="club-edit"></span></p>
    </aside>
  </div>
</article>`;
  return render(env, request, { title, desc, path: `/t/${c.id}`, jsonld, main, page: "club" });
}
__name(onRequestGet2, "onRequestGet2");
__name2(onRequestGet2, "onRequestGet");
var body = /* @__PURE__ */ __name2(async (request) => {
  try {
    return await request.json();
  } catch {
    return {};
  }
}, "body");
var all = /* @__PURE__ */ __name2(async (stmt) => (await stmt.all()).results || [], "all");
async function adminRoute({ request, env, seg, method }) {
  if (!env.ADMIN_KEY) return bad("ADMIN_KEY \uD658\uACBD \uBCC0\uC218\uAC00 \uC544\uC9C1 \uC5C6\uC2B5\uB2C8\uB2E4.", 503);
  if (!isAdmin(request, env)) return bad("\uAD00\uB9AC\uC790 \uD0A4\uAC00 \uB9DE\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", 401);
  const r = seg.slice(1).join("/");
  const u = new URL(request.url).searchParams;
  const D = env.DB;
  if (r === "ping") return json({ ok: true });
  if (r === "kpi") {
    const days = Math.min(180, Math.max(1, parseInt(u.get("days"), 10) || 30));
    const from = dayAgo(days - 1), prevFrom = dayAgo(days * 2 - 1), prevTo = dayAgo(days);
    const fromIso = new Date(Date.now() - days * 864e5).toISOString();
    const prevIso = new Date(Date.now() - days * 2 * 864e5).toISOString();
    const one = /* @__PURE__ */ __name2(async (sql, ...a) => await D.prepare(sql).bind(...a).first() || {}, "one");
    const pair = /* @__PURE__ */ __name2(async (table, cond = "1=1") => {
      const cur = await one(`SELECT COUNT(*) n FROM ${table} WHERE created_at >= ? AND ${cond}`, fromIso);
      const prev = await one(`SELECT COUNT(*) n FROM ${table} WHERE created_at >= ? AND created_at < ? AND ${cond}`, prevIso, fromIso);
      return { now: cur.n || 0, prev: prev.n || 0 };
    }, "pair");
    const traffic = /* @__PURE__ */ __name2(async (a, b) => one(
      `SELECT COUNT(*) pv, COUNT(DISTINCT day || visitor) uv, COUNT(DISTINCT CASE WHEN is_new=1 THEN visitor END) fresh, COUNT(DISTINCT CASE WHEN member=1 THEN day || visitor END) member_uv FROM pv WHERE day >= ? AND day <= ?`,
      a,
      b
    ), "traffic");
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
      all(D.prepare(`SELECT p.path, COUNT(*) pv, c.name FROM pv p LEFT JOIN clubs c ON c.id = substr(p.path, 4) WHERE p.day >= ? AND p.path LIKE '/t/%' GROUP BY p.path ORDER BY pv DESC LIMIT 10`).bind(from))
    ]);
    const [signups, clubsNew, postsNew, commentsNew, applNew] = await Promise.all([pair("members"), pair("clubs"), pair("posts", `status='open'`), pair("comments"), pair("applications")]);
    const totals = await one(`SELECT (SELECT COUNT(*) FROM members WHERE status='active') members, (SELECT COUNT(*) FROM clubs WHERE status!='hidden') clubs, (SELECT COUNT(*) FROM clubs WHERE status='verified') verified,
      (SELECT COUNT(*) FROM clubs WHERE status='pending') pending, (SELECT COUNT(*) FROM posts WHERE status='open') posts, (SELECT COUNT(*) FROM applications WHERE status='new') appl_new, (SELECT COUNT(*) FROM reports WHERE status='new') reports_new`);
    const active = await one(`SELECT COUNT(DISTINCT member_id) n FROM point_log WHERE day >= ?`, dayAgo(6));
    const attend = await one(`SELECT COUNT(*) n FROM point_log WHERE day = ? AND action='attend'`, today);
    const joinView = await one(`SELECT COUNT(DISTINCT day || visitor) n FROM pv WHERE day >= ? AND path IN ('/join','/login')`, from);
    const verifiedNew = await one(`SELECT COUNT(*) n FROM clubs WHERE verified_at >= ?`, fromIso);
    const map = /* @__PURE__ */ __name2((rows) => Object.fromEntries(rows.map((x) => [x.day, x.n])), "map");
    const sMap = map(signSeries), pMap = map(postSeries), tMap = Object.fromEntries(series.map((x) => [x.day, x]));
    const daily = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = dayAgo(i);
      daily.push({ day: d, pv: tMap[d]?.pv || 0, uv: tMap[d]?.uv || 0, signups: sMap[d] || 0, posts: pMap[d] || 0 });
    }
    return json({
      days,
      today: { pv: tToday.pv || 0, uv: tToday.uv || 0, attend: attend.n || 0 },
      traffic: { pv: { now: tNow.pv || 0, prev: tPrev.pv || 0 }, uv: { now: tNow.uv || 0, prev: tPrev.uv || 0 }, fresh: { now: tNow.fresh || 0, prev: tPrev.fresh || 0 }, memberUv: tNow.member_uv || 0, perVisit: tNow.uv ? Math.round(tNow.pv / tNow.uv * 10) / 10 : 0 },
      growth: { signups, clubs: clubsNew, posts: postsNew, comments: commentsNew, applications: applNew },
      totals: { ...totals, active7: active.n || 0 },
      funnel: [
        { name: "\uBC29\uBB38\uC790", n: tNow.uv || 0 },
        { name: "\uAC00\uC785\xB7\uB85C\uADF8\uC778 \uD654\uBA74", n: joinView.n || 0 },
        { name: "\uD68C\uC6D0 \uAC00\uC785", n: signups.now },
        { name: "\uBAA8\uC784 \uB4F1\uB85D", n: clubsNew.now },
        { name: "\uBAA8\uC784 \uC778\uC99D", n: verifiedNew.n || 0 }
      ],
      daily,
      pages,
      refs,
      srcs,
      devices,
      hours,
      providers,
      applications: appl,
      events,
      keywords,
      benefitClicks,
      brandClicks,
      guideTop,
      clubTop
    });
  }
  if (r === "list") {
    const what = u.get("what");
    const q = clean(u.get("q"), 30);
    const like = "%" + q + "%";
    const page = Math.max(1, parseInt(u.get("page"), 10) || 1);
    const off = (page - 1) * 50;
    const status = clean(u.get("status"), 12);
    let rows = [];
    if (what === "members") {
      rows = await all(D.prepare(`SELECT m.id,m.email,m.nick,m.provider,m.points,m.streak,m.posts,m.comments,m.status,m.marketing,m.created_at,m.last_login,c.name AS club_name FROM members m LEFT JOIN clubs c ON c.id=m.club_id
        WHERE (m.nick LIKE ? OR IFNULL(m.email,'') LIKE ?) ${status ? "AND m.status = ?" : ""} ORDER BY m.created_at DESC LIMIT 50 OFFSET ?`).bind(...[like, like, ...status ? [status] : [], off]));
      rows = rows.map((m) => ({ ...m, level: levelOf(m.points).name }));
    } else if (what === "clubs") {
      rows = await all(D.prepare(`SELECT c.*, m.nick AS owner_nick, m.email AS owner_email FROM clubs c LEFT JOIN members m ON m.id=c.owner_id WHERE c.name LIKE ? ${status ? "AND c.status = ?" : ""}
        ORDER BY CASE c.status WHEN 'pending' THEN 0 ELSE 1 END, c.created_at DESC LIMIT 50 OFFSET ?`).bind(...[like, ...status ? [status] : [], off]));
      rows = rows.map((c) => ({ ...c, cat: CATS[c.category], tier: tierOf(c.score).name }));
    } else if (what === "posts") {
      rows = await all(D.prepare(`SELECT id,board,title,author,views,likes,comments,pinned,status,created_at,substr(body,1,200) excerpt FROM posts WHERE (title LIKE ? OR body LIKE ?) ${status ? "AND status = ?" : ""} ORDER BY created_at DESC LIMIT 50 OFFSET ?`).bind(...[like, like, ...status ? [status] : [], off]));
      rows = rows.map((p) => ({ ...p, boardName: BOARDS[p.board] }));
    } else if (what === "comments") {
      rows = await all(D.prepare(`SELECT id,post_id,author,body,status,created_at FROM comments WHERE body LIKE ? ORDER BY created_at DESC LIMIT 50 OFFSET ?`).bind(like, off));
    } else if (what === "applications") {
      const type = clean(u.get("type"), 12);
      rows = await all(D.prepare(`SELECT a.*, c.name AS club_name, m.nick FROM applications a LEFT JOIN clubs c ON c.id=a.club_id LEFT JOIN members m ON m.id=a.member_id
        WHERE (a.name LIKE ? OR a.org LIKE ? OR a.body LIKE ?) ${type ? "AND a.type = ?" : ""} ${status ? "AND a.status = ?" : ""} ORDER BY a.created_at DESC LIMIT 50 OFFSET ?`).bind(...[like, like, like, ...type ? [type] : [], ...status ? [status] : [], off]));
    } else if (what === "reports") {
      rows = await all(D.prepare(`SELECT r.*, m.nick FROM reports r LEFT JOIN members m ON m.id=r.member_id ORDER BY CASE r.status WHEN 'new' THEN 0 ELSE 1 END, r.id DESC LIMIT 50 OFFSET ?`).bind(off));
    } else if (what === "points") {
      rows = await all(D.prepare(`SELECT l.id,l.action,l.points,l.day,l.created_at,m.nick FROM point_log l LEFT JOIN members m ON m.id=l.member_id ORDER BY l.id DESC LIMIT 50 OFFSET ?`).bind(off));
      rows = rows.map((l) => ({ ...l, label: rules_default.actions[l.action]?.label || l.action }));
    } else return bad("\uBAA9\uB85D \uC885\uB958\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    return json({ rows, page, more: rows.length === 50 });
  }
  if (r === "act" && method === "POST") {
    const b = await body(request);
    const { what, id, action } = b;
    const value = b.value;
    if (what === "member") {
      const m = await D.prepare("SELECT * FROM members WHERE id=?").bind(id).first();
      if (!m) return bad("\uD68C\uC6D0\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", 404);
      if (action === "block") {
        await D.batch([D.prepare(`UPDATE members SET status='blocked' WHERE id=?`).bind(id), D.prepare("DELETE FROM sessions WHERE member_id=?").bind(id)]);
      } else if (action === "unblock") await D.prepare(`UPDATE members SET status='active' WHERE id=?`).bind(id).run();
      else if (action === "points") {
        const n = parseInt(value, 10);
        if (!n || Math.abs(n) > 1e5) return bad("\uC810\uC218\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        await award(env, m, "admin", clean(b.memo, 60), n);
      } else if (action === "badge") {
        if (!rules_default.badges[value] || rules_default.badges[value].for !== "member") return bad("\uBC30\uC9C0\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        await giveBadge(env, "m:" + id, value);
      } else if (action === "unbadge") await D.prepare("DELETE FROM badges WHERE owner=? AND badge=?").bind("m:" + id, value).run();
      else return bad("\uC54C \uC218 \uC5C6\uB294 \uC791\uC5C5\uC785\uB2C8\uB2E4.");
    } else if (what === "club") {
      const c = await D.prepare("SELECT * FROM clubs WHERE id=?").bind(id).first();
      if (!c) return bad("\uBAA8\uC784\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", 404);
      if (action === "verify") {
        await D.prepare(`UPDATE clubs SET status='verified', verified_at=? WHERE id=?`).bind(now(), id).run();
        await giveBadge(env, "c:" + id, "c_verified");
        if (!c.verified_at) {
          const owner = await D.prepare("SELECT * FROM members WHERE id=?").bind(c.owner_id).first();
          if (owner) await award(env, { ...owner, club_id: id }, "club_verified", id);
        }
      } else if (action === "unverify") {
        await D.prepare(`UPDATE clubs SET status='pending' WHERE id=?`).bind(id).run();
        await D.prepare(`DELETE FROM badges WHERE owner=? AND badge='c_verified'`).bind("c:" + id).run();
      } else if (action === "hide") await D.prepare(`UPDATE clubs SET status='hidden' WHERE id=?`).bind(id).run();
      else if (action === "show") await D.prepare(`UPDATE clubs SET status=? WHERE id=?`).bind(c.verified_at ? "verified" : "pending", id).run();
      else if (action === "score") {
        const n = parseInt(value, 10);
        if (!n) return bad("\uC810\uC218\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        await D.prepare("UPDATE clubs SET score = MAX(0, score + ?) WHERE id=?").bind(n, id).run();
      } else if (action === "badge") {
        if (!rules_default.badges[value] || rules_default.badges[value].for !== "club") return bad("\uBC30\uC9C0\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        await giveBadge(env, "c:" + id, value);
      } else if (action === "unbadge") await D.prepare("DELETE FROM badges WHERE owner=? AND badge=?").bind("c:" + id, value).run();
      else if (action === "owner") {
        const m = await D.prepare(`SELECT id FROM members WHERE nick=? AND status='active'`).bind(clean(value, 16)).first();
        if (!m) return bad("\uADF8 \uBCC4\uBA85\uC758 \uD68C\uC6D0\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.");
        await D.batch([
          D.prepare("UPDATE clubs SET owner_id=? WHERE id=?").bind(m.id, id),
          D.prepare(`UPDATE club_members SET role='member' WHERE club_id=? AND role='owner'`).bind(id),
          D.prepare(`INSERT INTO club_members (club_id, member_id, role, joined_at) VALUES (?,?, 'owner', ?) ON CONFLICT(club_id, member_id) DO UPDATE SET role='owner'`).bind(id, m.id, now())
        ]);
      } else return bad("\uC54C \uC218 \uC5C6\uB294 \uC791\uC5C5\uC785\uB2C8\uB2E4.");
    } else if (what === "post") {
      const sql = { hide: `UPDATE posts SET status='hidden' WHERE id=?`, show: `UPDATE posts SET status='open' WHERE id=?`, pin: "UPDATE posts SET pinned=1 WHERE id=?", unpin: "UPDATE posts SET pinned=0 WHERE id=?" }[action];
      if (!sql) return bad("\uC54C \uC218 \uC5C6\uB294 \uC791\uC5C5\uC785\uB2C8\uB2E4.");
      await D.prepare(sql).bind(id).run();
    } else if (what === "comment") {
      const c = await D.prepare("SELECT * FROM comments WHERE id=?").bind(id).first();
      if (c && c.status === "open" && action === "hide") await D.batch([D.prepare(`UPDATE comments SET status='hidden' WHERE id=?`).bind(id), D.prepare("UPDATE posts SET comments = MAX(0, comments-1) WHERE id=?").bind(c.post_id)]);
    } else if (what === "application") {
      if (!["new", "doing", "done", "hold"].includes(action)) return bad("\uC0C1\uD0DC\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
      await D.prepare("UPDATE applications SET status=?, memo=? WHERE id=?").bind(action, clean(b.memo, 500), id).run();
    } else if (what === "report") {
      await D.prepare(`UPDATE reports SET status='done' WHERE id=?`).bind(id).run();
    } else return bad("\uB300\uC0C1\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    return json({ ok: true });
  }
  if (r === "notice" && method === "POST") {
    const b = await body(request);
    const title = clean(b.title, 80), text = clean(b.body, 6e3);
    if (title.length < 2 || text.length < 5) return bad("\uC81C\uBAA9\uACFC \uB0B4\uC6A9\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.");
    const id = uid("n");
    await D.prepare(`INSERT INTO posts (id,board,author,title,body,pinned,created_at) VALUES (?,?,?,?,?,?,?)`).bind(id, BOARDS[b.board] ? b.board : "notice", "\uC544\uC6C3\uD14C\uC774\uBE14 \uC6B4\uC601\uD300", title, text, b.pinned ? 1 : 0, now()).run();
    return json({ ok: true, id });
  }
  if (r === "indexnow" && method === "POST") {
    const b = await body(request);
    const origin = new URL(request.url).origin;
    let seo = {};
    try {
      seo = await (await env.ASSETS.fetch(new Request(origin + "/data/site.json"))).json();
    } catch {
    }
    const key = seo.indexNowKey;
    const site = seo.site || origin;
    if (!key) return bad("data/site.json \uC5D0 indexNowKey \uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.");
    let urls = Array.isArray(b.urls) ? b.urls.slice(0, 500) : [];
    if (!urls.length) {
      const xml = await (await env.ASSETS.fetch(new Request(origin + "/sitemap.xml"))).text();
      urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).slice(0, 500);
    }
    const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: urls }) });
    return json({ ok: res.ok, status: res.status, sent: urls.length });
  }
  return bad("\uC5C6\uB294 \uC8FC\uC18C\uC785\uB2C8\uB2E4.", 404);
}
__name(adminRoute, "adminRoute");
__name2(adminRoute, "adminRoute");
var AVATARS = ["\u{1F642}", "\u{1F60E}", "\u{1F913}", "\u{1F98A}", "\u{1F43B}", "\u{1F430}", "\u{1F42F}", "\u{1F427}", "\u{1F989}", "\u{1F433}", "\u{1F335}", "\u{1F340}", "\u{1F680}", "\u{1F319}", "\u2B50", "\u{1F525}", "\u{1F3A7}", "\u{1F4DA}", "\u{1F3C3}", "\u{1F3B2}", "\u{1F3B8}", "\u2615", "\u{1F35C}", "\u{1F3A8}"];
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var body2 = /* @__PURE__ */ __name2(async (request) => {
  try {
    return await request.json();
  } catch {
    return {};
  }
}, "body");
var need = /* @__PURE__ */ __name2((m) => m ? null : bad("\uB85C\uADF8\uC778\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.", 401), "need");
async function onRequest({ request, env, params }) {
  const seg = [].concat(params.path || []);
  const route = seg.join("/");
  const method = request.method;
  if (!env.DB) return bad("\uB370\uC774\uD130\uBCA0\uC774\uC2A4\uAC00 \uC544\uC9C1 \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4. README \uC758 D1 \uC5F0\uACB0 \uC808\uCC28\uB97C \uD655\uC778\uD558\uC138\uC694.", 503);
  try {
    if (seg[0] === "admin") return await adminRoute({ request, env, seg, method });
    if (seg[0] === "auth") return await auth({ request, env, seg, method });
    const me = await currentMember(request, env);
    if (route === "t" && method === "POST") return await track(request, env, me);
    if (route === "e" && method === "POST") {
      if (isBot(request)) return json({ ok: true });
      const b = await body2(request);
      const { day } = kst();
      const visitor = (await sha256(await ipHash(request, env) + (request.headers.get("User-Agent") || "") + day)).slice(0, 16);
      await env.DB.prepare("INSERT INTO events (day, name, label, visitor, created_at) VALUES (?,?,?,?,?)").bind(day, clean(b.name, 40), clean(b.label, 120), visitor, now()).run();
      return json({ ok: true });
    }
    if (route === "stats") {
      const [m, c, v, p, top, latest, collab] = await env.DB.batch([
        env.DB.prepare(`SELECT COUNT(*) n FROM members WHERE status='active'`),
        env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE status!='hidden'`),
        env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE status='verified'`),
        env.DB.prepare(`SELECT COUNT(*) n FROM posts WHERE status='open'`),
        env.DB.prepare(`SELECT id,name,category,region,emoji,color,score,members,status,founding,intro FROM clubs WHERE status!='hidden' ORDER BY score DESC, created_at LIMIT 6`),
        env.DB.prepare(`SELECT id,board,title,author,likes,comments,created_at FROM posts WHERE status='open' AND board!='collab' ORDER BY pinned DESC, created_at DESC LIMIT 6`),
        env.DB.prepare(`SELECT id,title,author,meta,created_at FROM posts WHERE status='open' AND board='collab' ORDER BY created_at DESC LIMIT 4`)
      ]);
      return json({
        members: m.results[0].n,
        clubs: c.results[0].n,
        verified: v.results[0].n,
        posts: p.results[0].n,
        foundingLeft: Math.max(0, rules_default.foundingLimit - c.results[0].n),
        top: top.results.map(clubOut),
        latest: latest.results,
        collab: collab.results.map(postOut)
      }, 200, { "Cache-Control": "public, max-age=60" });
    }
    if (route === "me" && method === "GET") {
      if (!me) return json({ member: null });
      const [badges, clubs, log, today] = await Promise.all([
        badgesOf(env, "m:" + me.id),
        env.DB.prepare(`SELECT c.id,c.name,c.emoji,c.color,c.status,c.score,c.category,c.region,cm.role FROM club_members cm JOIN clubs c ON c.id=cm.club_id WHERE cm.member_id=? ORDER BY cm.joined_at`).bind(me.id).all(),
        env.DB.prepare(`SELECT action,points,created_at FROM point_log WHERE member_id=? ORDER BY id DESC LIMIT 15`).bind(me.id).all(),
        env.DB.prepare(`SELECT COALESCE(SUM(points),0) s FROM point_log WHERE member_id=? AND day=?`).bind(me.id, kst().day).first()
      ]);
      const rank = await env.DB.prepare(`SELECT COUNT(*)+1 r FROM members WHERE status='active' AND points > ?`).bind(me.points).first();
      return json({
        member: { ...publicMember(me), email: me.email, provider: me.provider, interest: me.interest, streak: me.streak, last_attend: me.last_attend, posts: me.posts, comments: me.comments, liked: me.liked, marketing: me.marketing, created_at: me.created_at },
        attended: me.last_attend === kst().day,
        badges,
        clubs: clubs.results.map((c) => ({ ...c, tier: tierOf(c.score) })),
        log: log.results.map((l) => ({ ...l, label: rules_default.actions[l.action]?.label || l.action })),
        todayPoints: today.s,
        rank: rank.r
      });
    }
    if (route === "me" && method === "POST") {
      const e = need(me);
      if (e) return e;
      const b = await body2(request);
      const nick = clean(b.nick, 16);
      if (nick.length < 2) return bad("\uBCC4\uBA85\uC740 2\uC790 \uC774\uC0C1\uC73C\uB85C \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (nick !== me.nick) {
        const dup = await env.DB.prepare("SELECT 1 FROM members WHERE nick=? AND id!=?").bind(nick, me.id).first();
        if (dup) return bad("\uC774\uBBF8 \uC4F0\uACE0 \uC788\uB294 \uBCC4\uBA85\uC785\uB2C8\uB2E4.");
      }
      let clubId = b.club_id || null;
      if (clubId) {
        const ok = await env.DB.prepare("SELECT 1 FROM club_members WHERE club_id=? AND member_id=?").bind(clubId, me.id).first();
        if (!ok) clubId = me.club_id;
      }
      const avatar = AVATARS.includes(b.avatar) ? b.avatar : me.avatar;
      await env.DB.prepare("UPDATE members SET nick=?, bio=?, region=?, interest=?, avatar=?, club_id=?, marketing=? WHERE id=?").bind(nick, clean(b.bio, 200), clean(b.region, 30), clean(b.interest, 60), avatar, clubId, b.marketing ? 1 : 0, me.id).run();
      let got = 0;
      if (clean(b.bio, 200) && clean(b.region, 30)) got = await award(env, me, "profile", "once:" + me.id, await once(env, me.id, "profile") ? 0 : null);
      return json({ ok: true, points: got });
    }
    if (route === "me/leave" && method === "POST") {
      const e = need(me);
      if (e) return e;
      const own = await env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE owner_id=? AND status!='hidden'`).bind(me.id).first();
      if (own.n > 0) return bad("\uC6B4\uC601 \uC911\uC778 \uBAA8\uC784\uC774 \uC788\uC2B5\uB2C8\uB2E4. \uBAA8\uC784\uC744 \uBA3C\uC800 \uB2EB\uAC70\uB098 \uC6B4\uC601\uD300\uC5D0 \uC704\uC784\uC744 \uC694\uCCAD\uD574 \uC8FC\uC138\uC694.");
      await env.DB.batch([
        env.DB.prepare(`UPDATE members SET status='left', email=NULL, pw=NULL, provider_id=NULL, nick=?, bio='', region='', interest='' WHERE id=?`).bind("\uB5A0\uB09C\uD68C\uC6D0-" + me.id.slice(-5), me.id),
        env.DB.prepare("DELETE FROM sessions WHERE member_id=?").bind(me.id),
        env.DB.prepare("DELETE FROM club_members WHERE member_id=?").bind(me.id)
      ]);
      return json({ ok: true }, 200, { "Set-Cookie": setCookie(COOKIE, "", 0) });
    }
    if (route === "attend" && method === "POST") {
      const e = need(me);
      if (e) return e;
      const { day } = kst();
      if (me.last_attend === day) return json({ ok: true, already: true, streak: me.streak });
      const streak = me.last_attend === dayAgo(1) ? me.streak + 1 : 1;
      await env.DB.prepare("UPDATE members SET streak=?, last_attend=? WHERE id=?").bind(streak, day, me.id).run();
      let pts = await award(env, me, "attend");
      if (streak % 7 === 0) pts += await award(env, me, "streak7");
      const badges = await checkBadges(env, me.id);
      return json({ ok: true, streak, points: pts, total: me.points, level: levelOf(me.points), badges });
    }
    if (route === "play/done" && method === "POST") {
      const e = need(me);
      if (e) return e;
      const b = await body2(request);
      if (b.kind !== "test") return bad("\uC54C \uC218 \uC5C6\uB294 \uD65C\uB3D9\uC785\uB2C8\uB2E4.");
      const pts = await award(env, me, "test");
      const fresh = await giveBadge(env, "m:" + me.id, "tester");
      return json({ ok: true, points: pts, badges: fresh ? [{ id: "tester", ...rules_default.badges.tester }] : [] });
    }
    if (route === "clubs" && method === "GET") {
      const u = new URL(request.url).searchParams;
      const where = [`status != 'hidden'`];
      const args = [];
      if (CATS[u.get("cat")]) {
        where.push("category = ?");
        args.push(u.get("cat"));
      }
      if (u.get("region")) {
        where.push("region LIKE ?");
        args.push(clean(u.get("region"), 20) + "%");
      }
      if (u.get("q")) {
        where.push("(name LIKE ? OR intro LIKE ?)");
        const q = "%" + clean(u.get("q"), 30) + "%";
        args.push(q, q);
      }
      if (u.get("recruiting") === "1") where.push("recruiting = 1");
      if (u.get("verified") === "1") where.push(`status = 'verified'`);
      const sort = { score: "score DESC, created_at", new: "created_at DESC", members: "members DESC, score DESC", cheer: "cheers DESC, score DESC" }[u.get("sort")] || "score DESC, created_at";
      const page = Math.max(1, parseInt(u.get("page"), 10) || 1);
      const rs = await env.DB.prepare(`SELECT * FROM clubs WHERE ${where.join(" AND ")} ORDER BY ${sort} LIMIT 25 OFFSET ?`).bind(...args, (page - 1) * 24).all();
      const list = rs.results || [];
      return json({ clubs: list.slice(0, 24).map(clubOut), more: list.length > 24, page });
    }
    if (route === "clubs" && method === "POST") {
      const e = need(me);
      if (e) return e;
      const b = await body2(request);
      const name = clean(b.name, 30);
      if (name.length < 2) return bad("\uBAA8\uC784 \uC774\uB984\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (!CATS[b.category]) return bad("\uBD84\uC57C\uB97C \uACE8\uB77C \uC8FC\uC138\uC694.");
      if (!clean(b.region, 30)) return bad("\uC8FC\uB85C \uD65C\uB3D9\uD558\uB294 \uC9C0\uC5ED\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (clean(b.intro, 120).length < 10) return bad("\uD55C \uC904 \uC18C\uAC1C\uB97C 10\uC790 \uC774\uC0C1 \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (looksSpam(name + b.intro + b.story)) return bad("\uB4F1\uB85D\uD560 \uC218 \uC5C6\uB294 \uB0B4\uC6A9\uC774 \uB4E4\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.");
      const mine = await env.DB.prepare(`SELECT COUNT(*) n FROM clubs WHERE owner_id=?`).bind(me.id).first();
      if (mine.n >= 5) return bad("\uD55C \uC0AC\uB78C\uC774 \uB4F1\uB85D\uD560 \uC218 \uC788\uB294 \uBAA8\uC784\uC740 \uB2E4\uC12F \uACF3\uAE4C\uC9C0\uC785\uB2C8\uB2E4.");
      const dup = await env.DB.prepare("SELECT 1 FROM clubs WHERE name=?").bind(name).first();
      if (dup) return bad("\uAC19\uC740 \uC774\uB984\uC758 \uBAA8\uC784\uC774 \uC774\uBBF8 \uC788\uC2B5\uB2C8\uB2E4. \uC9C0\uC5ED\uC774\uB098 \uAE30\uC218\uB97C \uBD99\uC5EC \uAD6C\uBD84\uD574 \uC8FC\uC138\uC694.");
      const total = await env.DB.prepare("SELECT COUNT(*) n FROM clubs").first();
      const id = "t" + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);
      const founding = total.n < rules_default.foundingLimit ? 1 : 0;
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO clubs (id,name,category,region,size_band,freq,age_band,kind,intro,story,channel,emoji,color,recruiting,want,owner_id,founding,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
          id,
          name,
          b.category,
          clean(b.region, 30),
          clean(b.size_band, 20),
          clean(b.freq, 20),
          clean(b.age_band, 20),
          clean(b.kind, 12),
          clean(b.intro, 120),
          clean(b.story, 3e3),
          clean(b.channel, 200),
          clean(b.emoji, 4) || "\u{1FA91}",
          /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : "#1E9D97",
          b.recruiting === false ? 0 : 1,
          clean(b.want, 300),
          me.id,
          founding,
          now()
        ),
        env.DB.prepare(`INSERT INTO club_members (club_id, member_id, role, joined_at) VALUES (?,?, 'owner', ?)`).bind(id, me.id, now()),
        env.DB.prepare("UPDATE members SET club_id = COALESCE(club_id, ?) WHERE id=?").bind(id, me.id)
      ]);
      if (!me.club_id) me.club_id = id;
      const pts = await award(env, me, "club_register", id);
      await giveBadge(env, "m:" + me.id, "founder");
      if (founding) await giveBadge(env, "c:" + id, "c_founding");
      return json({ ok: true, id, points: pts, founding: !!founding });
    }
    if (seg[0] === "clubs" && seg[1]) {
      const club = await env.DB.prepare("SELECT * FROM clubs WHERE id=?").bind(seg[1]).first();
      if (!club || club.status === "hidden" && club.owner_id !== me?.id) return bad("\uBAA8\uC784\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", 404);
      if (!seg[2] && method === "GET") {
        const [mem, badges, posts, mine, cheered] = await Promise.all([
          env.DB.prepare(`SELECT m.id,m.nick,m.avatar,m.points,cm.role FROM club_members cm JOIN members m ON m.id=cm.member_id WHERE cm.club_id=? AND m.status='active' ORDER BY CASE cm.role WHEN 'owner' THEN 0 WHEN 'staff' THEN 1 ELSE 2 END, m.points DESC LIMIT 30`).bind(club.id).all(),
          badgesOf(env, "c:" + club.id),
          env.DB.prepare(`SELECT id,board,title,author,likes,comments,created_at,meta FROM posts WHERE club_id=? AND status='open' ORDER BY created_at DESC LIMIT 8`).bind(club.id).all(),
          me ? env.DB.prepare("SELECT role FROM club_members WHERE club_id=? AND member_id=?").bind(club.id, me.id).first() : null,
          me ? env.DB.prepare("SELECT 1 x FROM likes WHERE target=? AND member_id=?").bind("club:" + club.id, me.id).first() : null
        ]);
        const rank = await env.DB.prepare(`SELECT COUNT(*)+1 r FROM clubs WHERE status!='hidden' AND score > ?`).bind(club.score).first();
        return json({
          club: { ...clubOut(club), story: club.story, channel: club.channel, want: club.want, size_band: club.size_band, freq: club.freq, age_band: club.age_band, kind: club.kind, views: club.views },
          members: mem.results.map((m) => ({ ...m, level: levelOf(m.points).name })),
          badges,
          posts: posts.results.map(postOut),
          my: mine ? mine.role : null,
          cheered: !!cheered,
          rank: rank.r
        });
      }
      const e = need(me);
      if (e) return e;
      if (!seg[2] && method === "POST") {
        if (club.owner_id !== me.id) return bad("\uBAA8\uC784\uC744 \uB4F1\uB85D\uD55C \uC0AC\uB78C\uB9CC \uACE0\uCE60 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", 403);
        const b = await body2(request);
        if (clean(b.intro, 120).length < 10) return bad("\uD55C \uC904 \uC18C\uAC1C\uB97C 10\uC790 \uC774\uC0C1 \uC801\uC5B4 \uC8FC\uC138\uC694.");
        await env.DB.prepare(`UPDATE clubs SET category=?, region=?, size_band=?, freq=?, age_band=?, kind=?, intro=?, story=?, channel=?, emoji=?, color=?, recruiting=?, want=? WHERE id=?`).bind(
          CATS[b.category] ? b.category : club.category,
          clean(b.region, 30) || club.region,
          clean(b.size_band, 20),
          clean(b.freq, 20),
          clean(b.age_band, 20),
          clean(b.kind, 12),
          clean(b.intro, 120),
          clean(b.story, 3e3),
          clean(b.channel, 200),
          clean(b.emoji, 4) || club.emoji,
          /^#[0-9a-fA-F]{6}$/.test(b.color) ? b.color : club.color,
          b.recruiting === false ? 0 : 1,
          clean(b.want, 300),
          club.id
        ).run();
        return json({ ok: true });
      }
      if (seg[2] === "join" && method === "POST") {
        const r = await env.DB.prepare(`INSERT OR IGNORE INTO club_members (club_id, member_id, role, joined_at) VALUES (?,?, 'member', ?)`).bind(club.id, me.id, now()).run();
        let pts = 0;
        if (r.meta.changes) {
          await env.DB.batch([
            env.DB.prepare("UPDATE clubs SET members = members + 1 WHERE id=?").bind(club.id),
            env.DB.prepare("UPDATE members SET club_id = COALESCE(club_id, ?) WHERE id=?").bind(club.id, me.id)
          ]);
          if (!me.club_id) me.club_id = club.id;
          pts = await award(env, me, "club_join", club.id);
          if (club.members + 1 >= 10) await giveBadge(env, "c:" + club.id, "c_crew10");
        }
        return json({ ok: true, points: pts });
      }
      if (seg[2] === "leave" && method === "POST") {
        if (club.owner_id === me.id) return bad("\uBAA8\uC784\uC744 \uB4F1\uB85D\uD55C \uC0AC\uB78C\uC740 \uB098\uAC08 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.");
        const r = await env.DB.prepare("DELETE FROM club_members WHERE club_id=? AND member_id=?").bind(club.id, me.id).run();
        if (r.meta.changes) await env.DB.batch([
          env.DB.prepare("UPDATE clubs SET members = MAX(1, members - 1) WHERE id=?").bind(club.id),
          env.DB.prepare("UPDATE members SET club_id = NULL WHERE id=? AND club_id=?").bind(me.id, club.id)
        ]);
        return json({ ok: true });
      }
      if (seg[2] === "cheer" && method === "POST") {
        const r = await env.DB.prepare("INSERT OR IGNORE INTO likes (target, member_id, created_at) VALUES (?,?,?)").bind("club:" + club.id, me.id, now()).run();
        if (r.meta.changes) await env.DB.prepare("UPDATE clubs SET cheers = cheers + 1, score = score + 1 WHERE id=?").bind(club.id).run();
        return json({ ok: true, cheers: club.cheers + (r.meta.changes ? 1 : 0) });
      }
    }
    if (route === "posts" && method === "GET") {
      const u = new URL(request.url).searchParams;
      const where = [`p.status = 'open'`];
      const args = [];
      const board = u.get("board");
      if (BOARDS[board]) {
        where.push("p.board = ?");
        args.push(board);
      } else where.push(`p.board != 'collab'`);
      if (u.get("club")) {
        where.push("p.club_id = ?");
        args.push(u.get("club"));
      }
      if (u.get("q")) {
        where.push("(p.title LIKE ? OR p.body LIKE ?)");
        const q = "%" + clean(u.get("q"), 30) + "%";
        args.push(q, q);
      }
      const sort = u.get("sort") === "hot" ? "p.pinned DESC, (p.likes*3 + p.comments*2 + p.views/10) DESC, p.created_at DESC" : "p.pinned DESC, p.created_at DESC";
      const page = Math.max(1, parseInt(u.get("page"), 10) || 1);
      const rs = await env.DB.prepare(
        `SELECT p.id,p.board,p.title,p.author,p.member_id,p.club_id,p.views,p.likes,p.comments,p.pinned,p.created_at,p.meta,substr(p.body,1,140) AS excerpt,c.name AS club_name,c.emoji AS club_emoji,m.avatar,m.points
         FROM posts p LEFT JOIN clubs c ON c.id=p.club_id LEFT JOIN members m ON m.id=p.member_id WHERE ${where.join(" AND ")} ORDER BY ${sort} LIMIT 21 OFFSET ?`
      ).bind(...args, (page - 1) * 20).all();
      const list = rs.results || [];
      return json({ posts: list.slice(0, 20).map(postOut), more: list.length > 20, page });
    }
    if (route === "posts" && method === "POST") {
      const e = need(me);
      if (e) return e;
      const b = await body2(request);
      const board = b.board;
      if (!BOARDS[board] || board === "notice") return bad("\uAC8C\uC2DC\uD310\uC744 \uACE8\uB77C \uC8FC\uC138\uC694.");
      const title = clean(b.title, 80), text = clean(b.body, 6e3);
      if (title.length < 2) return bad("\uC81C\uBAA9\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (text.length < 5) return bad("\uB0B4\uC6A9\uC744 \uC870\uAE08 \uB354 \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (looksSpam(title + text)) return bad("\uC62C\uB9B4 \uC218 \uC5C6\uB294 \uB0B4\uC6A9\uC774 \uB4E4\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.");
      const last = await env.DB.prepare("SELECT created_at FROM posts WHERE member_id=? ORDER BY created_at DESC LIMIT 1").bind(me.id).first();
      if (last && Date.now() - Date.parse(last.created_at) < 2e4) return bad("\uAE00\uC740 20\uCD08\uC5D0 \uD558\uB098\uC529 \uC62C\uB9B4 \uC218 \uC788\uC2B5\uB2C8\uB2E4.");
      let clubId = null;
      if (b.club_id) {
        const ok = await env.DB.prepare("SELECT 1 FROM club_members WHERE club_id=? AND member_id=?").bind(b.club_id, me.id).first();
        if (ok) clubId = b.club_id;
      }
      if ((board === "promo" || board === "collab") && !clubId) return bad("\uC774 \uAC8C\uC2DC\uD310\uC740 \uBAA8\uC784 \uC774\uB984\uC73C\uB85C \uC62C\uB9BD\uB2C8\uB2E4. \uBA3C\uC800 \uBAA8\uC784\uC744 \uB4F1\uB85D\uD558\uAC70\uB098 \uD569\uB958\uD574 \uC8FC\uC138\uC694.");
      const meta = board === "collab" ? { kind: clean(b.meta?.kind, 20), region: clean(b.meta?.region, 20), when: clean(b.meta?.when, 30), state: "open" } : {};
      const id = uid("p");
      await env.DB.batch([
        env.DB.prepare("INSERT INTO posts (id,board,club_id,member_id,author,title,body,meta,created_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(id, board, clubId, me.id, me.nick, title, text, JSON.stringify(meta), now()),
        env.DB.prepare("UPDATE members SET posts = posts + 1 WHERE id=?").bind(me.id)
      ]);
      const pts = await award(env, me, board === "collab" ? "collab" : board === "today" ? "today" : "post", id);
      if (board === "collab") {
        await giveBadge(env, "m:" + me.id, "collab_starter");
        await giveBadge(env, "c:" + clubId, "c_collab");
      }
      const badges = await checkBadges(env, me.id);
      return json({ ok: true, id, points: pts, badges });
    }
    if (seg[0] === "posts" && seg[1]) {
      const post = await env.DB.prepare(`SELECT p.*, c.name AS club_name, c.emoji AS club_emoji, m.avatar, m.points FROM posts p LEFT JOIN clubs c ON c.id=p.club_id LEFT JOIN members m ON m.id=p.member_id WHERE p.id=?`).bind(seg[1]).first();
      if (!post || post.status === "hidden") return bad("\uAE00\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", 404);
      if (!seg[2] && method === "GET") {
        const [cs, liked] = await Promise.all([
          env.DB.prepare(`SELECT c.id,c.author,c.member_id,c.body,c.created_at,m.avatar,m.points FROM comments c LEFT JOIN members m ON m.id=c.member_id WHERE c.post_id=? AND c.status='open' ORDER BY c.created_at LIMIT 200`).bind(post.id).all(),
          me ? env.DB.prepare("SELECT 1 x FROM likes WHERE target=? AND member_id=?").bind("post:" + post.id, me.id).first() : null
        ]);
        if (!isBot(request)) await env.DB.prepare("UPDATE posts SET views = views + 1 WHERE id=?").bind(post.id).run();
        return json({
          post: { ...postOut(post), body: post.body, mine: me?.id === post.member_id, liked: !!liked },
          comments: cs.results.map((c) => ({ ...c, level: c.points != null ? levelOf(c.points).name : "", mine: me?.id === c.member_id }))
        });
      }
      const e = need(me);
      if (e) return e;
      if (!seg[2] && method === "POST") {
        if (post.member_id !== me.id) return bad("\uC4F4 \uC0AC\uB78C\uB9CC \uACE0\uCE60 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", 403);
        const b = await body2(request);
        const title = clean(b.title, 80), text = clean(b.body, 6e3);
        if (title.length < 2 || text.length < 5) return bad("\uC81C\uBAA9\uACFC \uB0B4\uC6A9\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
        let meta = post.meta;
        if (post.board === "collab") {
          const m0 = safe(post.meta);
          meta = JSON.stringify({ ...m0, state: b.meta?.state === "done" ? "done" : "open", kind: clean(b.meta?.kind, 20) || m0.kind, region: clean(b.meta?.region, 20) || m0.region, when: clean(b.meta?.when, 30) || m0.when });
        }
        await env.DB.prepare("UPDATE posts SET title=?, body=?, meta=?, updated_at=? WHERE id=?").bind(title, text, meta, now(), post.id).run();
        return json({ ok: true });
      }
      if (!seg[2] && method === "DELETE") {
        if (post.member_id !== me.id) return bad("\uC4F4 \uC0AC\uB78C\uB9CC \uC9C0\uC6B8 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", 403);
        await env.DB.prepare(`UPDATE posts SET status='hidden' WHERE id=?`).bind(post.id).run();
        return json({ ok: true });
      }
      if (seg[2] === "like" && method === "POST") {
        const r = await env.DB.prepare("INSERT OR IGNORE INTO likes (target, member_id, created_at) VALUES (?,?,?)").bind("post:" + post.id, me.id, now()).run();
        if (r.meta.changes) {
          await env.DB.prepare("UPDATE posts SET likes = likes + 1 WHERE id=?").bind(post.id).run();
          if (post.member_id && post.member_id !== me.id) {
            const author = await env.DB.prepare("SELECT * FROM members WHERE id=?").bind(post.member_id).first();
            if (author) {
              await env.DB.prepare("UPDATE members SET liked = liked + 1 WHERE id=?").bind(author.id).run();
              await award(env, author, "liked", post.id + ":" + me.id);
              await checkBadges(env, author.id);
            }
          }
        }
        return json({ ok: true, likes: post.likes + (r.meta.changes ? 1 : 0) });
      }
      if (seg[2] === "comments" && method === "POST") {
        const b = await body2(request);
        const text = clean(b.body, 1e3);
        if (text.length < 2) return bad("\uB313\uAE00\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.");
        if (looksSpam(text)) return bad("\uC62C\uB9B4 \uC218 \uC5C6\uB294 \uB0B4\uC6A9\uC774 \uB4E4\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.");
        const id = uid("c");
        await env.DB.batch([
          env.DB.prepare("INSERT INTO comments (id,post_id,member_id,author,body,created_at) VALUES (?,?,?,?,?,?)").bind(id, post.id, me.id, me.nick, text, now()),
          env.DB.prepare("UPDATE posts SET comments = comments + 1 WHERE id=?").bind(post.id),
          env.DB.prepare("UPDATE members SET comments = comments + 1 WHERE id=?").bind(me.id)
        ]);
        const pts = await award(env, me, "comment", id);
        const badges = await checkBadges(env, me.id);
        return json({ ok: true, id, points: pts, badges });
      }
    }
    if (seg[0] === "comments" && seg[1] && method === "DELETE") {
      const e = need(me);
      if (e) return e;
      const c = await env.DB.prepare("SELECT * FROM comments WHERE id=?").bind(seg[1]).first();
      if (!c || c.member_id !== me.id) return bad("\uC4F4 \uC0AC\uB78C\uB9CC \uC9C0\uC6B8 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", 403);
      if (c.status === "open") await env.DB.batch([
        env.DB.prepare(`UPDATE comments SET status='hidden' WHERE id=?`).bind(c.id),
        env.DB.prepare("UPDATE posts SET comments = MAX(0, comments - 1) WHERE id=?").bind(c.post_id)
      ]);
      return json({ ok: true });
    }
    if (route === "rank") {
      const u = new URL(request.url).searchParams;
      const type = u.get("type") === "member" ? "member" : "club";
      const range = { week: 7, month: 30 }[u.get("range")] || 0;
      let rows;
      if (type === "club") {
        rows = range ? (await env.DB.prepare(`SELECT c.id,c.name,c.emoji,c.color,c.category,c.region,c.status,c.founding,c.members,c.score AS total,SUM(l.points) AS score FROM point_log l JOIN clubs c ON c.id=l.club_id WHERE l.day >= ? AND c.status!='hidden' GROUP BY c.id ORDER BY score DESC LIMIT 50`).bind(dayAgo(range - 1)).all()).results : (await env.DB.prepare(`SELECT id,name,emoji,color,category,region,status,founding,members,score,score AS total FROM clubs WHERE status!='hidden' ORDER BY score DESC, created_at LIMIT 50`).all()).results;
        rows = rows.map((c) => ({ ...c, cat: CATS[c.category], tier: tierOf(c.total) }));
      } else {
        rows = range ? (await env.DB.prepare(`SELECT m.id,m.nick,m.avatar,m.points AS total,SUM(l.points) AS score,c.name AS club_name FROM point_log l JOIN members m ON m.id=l.member_id LEFT JOIN clubs c ON c.id=m.club_id WHERE l.day >= ? AND m.status='active' GROUP BY m.id ORDER BY score DESC LIMIT 50`).bind(dayAgo(range - 1)).all()).results : (await env.DB.prepare(`SELECT m.id,m.nick,m.avatar,m.points AS score,m.points AS total,c.name AS club_name FROM members m LEFT JOIN clubs c ON c.id=m.club_id WHERE m.status='active' ORDER BY m.points DESC, m.created_at LIMIT 50`).all()).results;
        rows = rows.map((m) => ({ ...m, level: levelOf(m.total) }));
      }
      return json({ type, range: u.get("range") || "all", rows }, 200, { "Cache-Control": "public, max-age=120" });
    }
    if (route === "apply" && method === "POST") {
      const b = await body2(request);
      const type = ["partner", "benefit", "season", "contact"].includes(b.type) ? b.type : null;
      if (!type) return bad("\uC2E0\uCCAD \uC885\uB958\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
      const name = clean(b.name, 30), contact = clean(b.contact, 80);
      if (!name || contact.length < 5) return bad("\uC774\uB984\uACFC \uC5F0\uB77D\uCC98(\uC774\uBA54\uC77C \uB610\uB294 \uC804\uD654)\uB97C \uC801\uC5B4 \uC8FC\uC138\uC694.");
      if (!b.agree) return bad("\uAC1C\uC778\uC815\uBCF4 \uC218\uC9D1\xB7\uC774\uC6A9\uC5D0 \uB3D9\uC758\uD574 \uC8FC\uC138\uC694.");
      const h = await ipHash(request, env);
      const recent = await env.DB.prepare("SELECT COUNT(*) n FROM applications WHERE ip_hash=? AND created_at > ?").bind(h, new Date(Date.now() - 6e5).toISOString()).first();
      if (recent.n >= 5) return bad("\uC7A0\uC2DC \uB4A4\uC5D0 \uB2E4\uC2DC \uC2E0\uCCAD\uD574 \uC8FC\uC138\uC694.", 429);
      const id = uid("a");
      await env.DB.prepare("INSERT INTO applications (id,type,ref,member_id,club_id,name,org,contact,body,ip_hash,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(id, type, clean(b.ref, 60), me?.id || null, clean(b.club_id, 20) || me?.club_id || null, name, clean(b.org, 60), contact, clean(b.body, 2e3), h, now()).run();
      let pts = 0;
      if (me && type !== "contact" && type !== "partner") pts = await award(env, me, "apply", id);
      return json({ ok: true, id, points: pts });
    }
    if (route === "report" && method === "POST") {
      const b = await body2(request);
      await env.DB.prepare("INSERT INTO reports (target, member_id, reason, created_at) VALUES (?,?,?,?)").bind(clean(b.target, 60), me?.id || null, clean(b.reason, 300) || "\uC0AC\uC720 \uC5C6\uC74C", now()).run();
      return json({ ok: true });
    }
    if (route === "search") {
      const q = clean(new URL(request.url).searchParams.get("q"), 30);
      if (q.length < 2) return json({ clubs: [], posts: [] });
      const like = "%" + q + "%";
      const [c, p] = await env.DB.batch([
        env.DB.prepare(`SELECT * FROM clubs WHERE status!='hidden' AND (name LIKE ? OR intro LIKE ? OR region LIKE ?) ORDER BY score DESC LIMIT 12`).bind(like, like, like),
        env.DB.prepare(`SELECT id,board,title,author,likes,comments,created_at,meta FROM posts WHERE status='open' AND (title LIKE ? OR body LIKE ?) ORDER BY created_at DESC LIMIT 20`).bind(like, like)
      ]);
      return json({ clubs: c.results.map(clubOut), posts: p.results.map(postOut) });
    }
    if (route === "health") return json({ ok: true, at: now() });
    return bad("\uC5C6\uB294 \uC8FC\uC18C\uC785\uB2C8\uB2E4.", 404);
  } catch (err) {
    return bad("\uCC98\uB9AC \uC911 \uBB38\uC81C\uAC00 \uC0DD\uACBC\uC2B5\uB2C8\uB2E4: " + (err?.message || err), 500);
  }
}
__name(onRequest, "onRequest");
__name2(onRequest, "onRequest");
var safe = /* @__PURE__ */ __name2((s) => {
  try {
    return JSON.parse(s || "{}");
  } catch {
    return {};
  }
}, "safe");
var clubOut = /* @__PURE__ */ __name2((c) => ({
  id: c.id,
  name: c.name,
  category: c.category,
  cat: CATS[c.category] || "",
  region: c.region,
  emoji: c.emoji,
  color: c.color,
  intro: c.intro,
  score: c.score,
  members: c.members,
  cheers: c.cheers,
  status: c.status,
  founding: !!c.founding,
  recruiting: !!c.recruiting,
  tier: tierOf(c.score || 0),
  created_at: c.created_at
}), "clubOut");
var postOut = /* @__PURE__ */ __name2((p) => ({
  id: p.id,
  board: p.board,
  boardName: BOARDS[p.board],
  title: p.title,
  author: p.author,
  member_id: p.member_id,
  club_id: p.club_id,
  club_name: p.club_name,
  club_emoji: p.club_emoji,
  avatar: p.avatar || "\u{1F642}",
  level: p.points != null ? levelOf(p.points).name : "",
  views: p.views,
  likes: p.likes,
  comments: p.comments,
  pinned: !!p.pinned,
  created_at: p.created_at,
  excerpt: p.excerpt,
  meta: safe(p.meta)
}), "postOut");
async function once(env, memberId, action) {
  const r = await env.DB.prepare("SELECT 1 x FROM point_log WHERE member_id=? AND action=? LIMIT 1").bind(memberId, action).first();
  return !!r;
}
__name(once, "once");
__name2(once, "once");
async function track(request, env, me) {
  if (isBot(request)) return json({ ok: true });
  const b = await body2(request);
  const path = clean(b.path, 120).split("?")[0] || "/";
  if (path.startsWith("/admin")) return json({ ok: true });
  const { day, hour } = kst();
  const ua = request.headers.get("User-Agent") || "";
  const visitor = (await sha256(await ipHash(request, env) + ua + day)).slice(0, 16);
  let ref = "", src = "direct";
  try {
    if (b.ref) {
      const h = new URL(b.ref).hostname.replace(/^www\./, "");
      if (h && h !== new URL(request.url).hostname) {
        ref = h;
        src = /naver|google|daum|bing|zum|yahoo|duckduckgo/.test(h) ? "search" : /chatgpt|openai|perplexity|claude|gemini|copilot|wrtn/.test(h) ? "ai" : /instagram|facebook|kakao|t\.co|twitter|x\.com|threads|youtube|band\.us|tiktok/.test(h) ? "social" : "link";
      }
    }
  } catch {
  }
  if (b.utm) {
    src = clean(b.utm, 20);
  }
  const device = /Mobi|Android|iPhone/i.test(ua) ? "mobile" : /iPad|Tablet/i.test(ua) ? "tablet" : "desktop";
  await env.DB.prepare("INSERT INTO pv (day,hour,path,visitor,ref,src,device,is_new,member,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(day, hour, path, visitor, ref, src, device, b.first ? 1 : 0, me ? 1 : 0, now()).run();
  return json({ ok: true });
}
__name(track, "track");
__name2(track, "track");
async function auth({ request, env, seg, method }) {
  const url = new URL(request.url);
  const origin = url.origin;
  const r = seg.slice(1).join("/");
  if (r === "config") return json({ google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), kakao: !!env.KAKAO_REST_KEY });
  if (r === "join" && method === "POST") {
    const b = await body2(request);
    const email = clean(b.email, 80).toLowerCase(), nick = clean(b.nick, 16), pw = String(b.pw || "");
    if (!EMAIL.test(email)) return bad("\uC774\uBA54\uC77C \uC8FC\uC18C\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    if (pw.length < 8) return bad("\uBE44\uBC00\uBC88\uD638\uB294 8\uC790 \uC774\uC0C1\uC73C\uB85C \uC815\uD574 \uC8FC\uC138\uC694.");
    if (nick.length < 2) return bad("\uBCC4\uBA85\uC740 2\uC790 \uC774\uC0C1\uC73C\uB85C \uC801\uC5B4 \uC8FC\uC138\uC694.");
    if (!b.agree || !b.age) return bad("\uC57D\uAD00 \uB3D9\uC758\uC640 \uB9CC 14\uC138 \uC774\uC0C1 \uD655\uC778\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.");
    if (await env.DB.prepare("SELECT 1 FROM members WHERE email=?").bind(email).first()) return bad("\uC774\uBBF8 \uAC00\uC785\uD55C \uC774\uBA54\uC77C\uC785\uB2C8\uB2E4. \uB85C\uADF8\uC778\uD574 \uC8FC\uC138\uC694.");
    if (await env.DB.prepare("SELECT 1 FROM members WHERE nick=?").bind(nick).first()) return bad("\uC774\uBBF8 \uC4F0\uACE0 \uC788\uB294 \uBCC4\uBA85\uC785\uB2C8\uB2E4.");
    const id = await createMember(env, { email, pw: await hashPassword(pw), nick, provider: "email", marketing: b.marketing ? 1 : 0 });
    return json({ ok: true, welcome: rules_default.actions.join.points }, 200, { "Set-Cookie": await startSession(env, id) });
  }
  if (r === "login" && method === "POST") {
    const b = await body2(request);
    const email = clean(b.email, 80).toLowerCase();
    const m = await env.DB.prepare(`SELECT * FROM members WHERE email=? AND provider='email'`).bind(email).first();
    if (!m || !await checkPassword(String(b.pw || ""), m.pw)) return bad("\uC774\uBA54\uC77C\uC774\uB098 \uBE44\uBC00\uBC88\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", 401);
    if (m.status !== "active") return bad("\uC774\uC6A9\uC774 \uC81C\uD55C\uB41C \uACC4\uC815\uC785\uB2C8\uB2E4. \uC6B4\uC601\uD300\uC5D0 \uBB38\uC758\uD574 \uC8FC\uC138\uC694.", 403);
    return json({ ok: true }, 200, { "Set-Cookie": await startSession(env, m.id) });
  }
  if (r === "logout" && method === "POST") return json({ ok: true }, 200, { "Set-Cookie": await endSession(request, env) });
  if (r === "password" && method === "POST") {
    const me = await currentMember(request, env);
    if (!me) return bad("\uB85C\uADF8\uC778\uC774 \uD544\uC694\uD569\uB2C8\uB2E4.", 401);
    const b = await body2(request);
    if (me.provider !== "email") return bad("\uC18C\uC15C \uB85C\uADF8\uC778 \uACC4\uC815\uC740 \uBE44\uBC00\uBC88\uD638\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.");
    if (!await checkPassword(String(b.old || ""), me.pw)) return bad("\uC9C0\uAE08 \uBE44\uBC00\uBC88\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
    if (String(b.pw || "").length < 8) return bad("\uC0C8 \uBE44\uBC00\uBC88\uD638\uB294 8\uC790 \uC774\uC0C1\uC73C\uB85C \uC815\uD574 \uC8FC\uC138\uC694.");
    await env.DB.prepare("UPDATE members SET pw=? WHERE id=?").bind(await hashPassword(String(b.pw)), me.id).run();
    return json({ ok: true });
  }
  const P = {
    google: {
      on: env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET,
      authorize: /* @__PURE__ */ __name2((state, cb) => "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: cb, response_type: "code", scope: "openid email profile", state, prompt: "select_account" }), "authorize"),
      token: /* @__PURE__ */ __name2((code, cb) => fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: cb, grant_type: "authorization_code" }) }), "token"),
      profile: /* @__PURE__ */ __name2(async (tok) => {
        const u = await (await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: "Bearer " + tok } })).json();
        return { pid: u.sub, email: u.email_verified ? u.email : null, name: u.given_name || u.name };
      }, "profile")
    },
    kakao: {
      on: env.KAKAO_REST_KEY,
      authorize: /* @__PURE__ */ __name2((state, cb) => "https://kauth.kakao.com/oauth/authorize?" + new URLSearchParams({ client_id: env.KAKAO_REST_KEY, redirect_uri: cb, response_type: "code", state }), "authorize"),
      token: /* @__PURE__ */ __name2((code, cb) => fetch("https://kauth.kakao.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: env.KAKAO_REST_KEY, redirect_uri: cb, code, ...env.KAKAO_CLIENT_SECRET ? { client_secret: env.KAKAO_CLIENT_SECRET } : {} }) }), "token"),
      profile: /* @__PURE__ */ __name2(async (tok) => {
        const u = await (await fetch("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: "Bearer " + tok } })).json();
        const a = u.kakao_account || {};
        return { pid: String(u.id), email: a.is_email_valid && a.is_email_verified ? a.email : null, name: a.profile?.nickname || u.properties?.nickname };
      }, "profile")
    }
  };
  const prov = P[seg[1]];
  if (prov) {
    if (!prov.on) return Response.redirect(origin + "/login?err=" + encodeURIComponent("\uC544\uC9C1 \uC900\uBE44 \uC911\uC778 \uB85C\uADF8\uC778 \uBC29\uBC95\uC785\uB2C8\uB2E4."), 302);
    const cb = `${origin}/api/auth/${seg[1]}/callback`;
    if (!seg[2]) {
      const state = randomToken(16);
      return new Response(null, { status: 302, headers: { Location: prov.authorize(state, cb), "Set-Cookie": setCookie("ot_state", state, 600) } });
    }
    if (seg[2] === "callback") {
      const fail = /* @__PURE__ */ __name2((msg) => Response.redirect(origin + "/login?err=" + encodeURIComponent(msg), 302), "fail");
      if (!url.searchParams.get("code") || url.searchParams.get("state") !== cookieOf(request, "ot_state")) return fail("\uB85C\uADF8\uC778\uC744 \uB05D\uB0B4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.");
      const tr = await prov.token(url.searchParams.get("code"), cb);
      const tok = await tr.json();
      if (!tok.access_token) return fail("\uB85C\uADF8\uC778 \uD655\uC778\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4.");
      const pf = await prov.profile(tok.access_token);
      if (!pf.pid) return fail("\uACC4\uC815 \uC815\uBCF4\uB97C \uBC1B\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
      let m = await env.DB.prepare("SELECT * FROM members WHERE provider=? AND provider_id=?").bind(seg[1], pf.pid).first();
      let fresh = false;
      if (!m) {
        let email = pf.email ? pf.email.toLowerCase() : null;
        if (email && await env.DB.prepare("SELECT 1 FROM members WHERE email=?").bind(email).first()) email = null;
        let nick = clean(pf.name, 12).replace(/\s+/g, "") || "\uD14C\uC774\uBE14\uB7EC";
        if (nick.length < 2) nick = "\uD14C\uC774\uBE14\uB7EC";
        while (await env.DB.prepare("SELECT 1 FROM members WHERE nick=?").bind(nick).first()) nick = nick.slice(0, 11) + Math.floor(Math.random() * 9e3 + 1e3);
        const id = await createMember(env, { email, pw: null, nick, provider: seg[1], provider_id: pf.pid, marketing: 0 });
        m = { id };
        fresh = true;
      } else if (m.status !== "active") return fail("\uC774\uC6A9\uC774 \uC81C\uD55C\uB41C \uACC4\uC815\uC785\uB2C8\uB2E4.");
      const headers = new Headers({ Location: origin + (fresh ? "/me?welcome=1" : "/me") });
      headers.append("Set-Cookie", await startSession(env, m.id));
      headers.append("Set-Cookie", setCookie("ot_state", "", 0));
      return new Response(null, { status: 302, headers });
    }
  }
  return bad("\uC5C6\uB294 \uC8FC\uC18C\uC785\uB2C8\uB2E4.", 404);
}
__name(auth, "auth");
__name2(auth, "auth");
async function createMember(env, { email, pw, nick, provider, provider_id = null, marketing }) {
  const id = uid("m");
  const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
  await env.DB.prepare("INSERT INTO members (id,email,pw,nick,provider,provider_id,avatar,marketing,created_at) VALUES (?,?,?,?,?,?,?,?,?)").bind(id, email, pw, nick, provider, provider_id, avatar, marketing, now()).run();
  const m = { id, club_id: null, points: 0 };
  await award(env, m, "join");
  await checkBadges(env, id);
  return id;
}
__name(createMember, "createMember");
__name2(createMember, "createMember");
async function onRequestGet3({ request, env }) {
  const origin = new URL(request.url).origin;
  let site = origin;
  try {
    site = (await (await env.ASSETS.fetch(new Request(origin + "/data/site.json"))).json()).site || origin;
  } catch {
  }
  let urls = [];
  if (env.DB) {
    const [c, p] = await env.DB.batch([
      env.DB.prepare(`SELECT id, COALESCE(verified_at, created_at) d FROM clubs WHERE status!='hidden' ORDER BY score DESC LIMIT 2000`),
      env.DB.prepare(`SELECT id, COALESCE(updated_at, created_at) d FROM posts WHERE status='open' AND length(body) >= 60 ORDER BY created_at DESC LIMIT 3000`)
    ]);
    urls = [...c.results.map((r) => [`/t/${r.id}`, r.d]), ...p.results.map((r) => [`/p/${r.id}`, r.d])];
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `<url><loc>${site}${u}</loc><lastmod>${String(d).slice(0, 10)}</lastmod></url>`).join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=1800" } });
}
__name(onRequestGet3, "onRequestGet3");
__name2(onRequestGet3, "onRequestGet");
var routes = [
  {
    routePath: "/p/:id",
    mountPath: "/p",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet]
  },
  {
    routePath: "/t/:id",
    mountPath: "/t",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet2]
  },
  {
    routePath: "/api/:path*",
    mountPath: "/api",
    method: "",
    middlewares: [],
    modules: [onRequest]
  },
  {
    routePath: "/sitemap-live.xml",
    mountPath: "/",
    method: "GET",
    middlewares: [],
    modules: [onRequestGet3]
  }
];
function lexer(str) {
  var tokens = [];
  var i = 0;
  while (i < str.length) {
    var char = str[i];
    if (char === "*" || char === "+" || char === "?") {
      tokens.push({ type: "MODIFIER", index: i, value: str[i++] });
      continue;
    }
    if (char === "\\") {
      tokens.push({ type: "ESCAPED_CHAR", index: i++, value: str[i++] });
      continue;
    }
    if (char === "{") {
      tokens.push({ type: "OPEN", index: i, value: str[i++] });
      continue;
    }
    if (char === "}") {
      tokens.push({ type: "CLOSE", index: i, value: str[i++] });
      continue;
    }
    if (char === ":") {
      var name = "";
      var j = i + 1;
      while (j < str.length) {
        var code = str.charCodeAt(j);
        if (
          // `0-9`
          code >= 48 && code <= 57 || // `A-Z`
          code >= 65 && code <= 90 || // `a-z`
          code >= 97 && code <= 122 || // `_`
          code === 95
        ) {
          name += str[j++];
          continue;
        }
        break;
      }
      if (!name)
        throw new TypeError("Missing parameter name at ".concat(i));
      tokens.push({ type: "NAME", index: i, value: name });
      i = j;
      continue;
    }
    if (char === "(") {
      var count = 1;
      var pattern = "";
      var j = i + 1;
      if (str[j] === "?") {
        throw new TypeError('Pattern cannot start with "?" at '.concat(j));
      }
      while (j < str.length) {
        if (str[j] === "\\") {
          pattern += str[j++] + str[j++];
          continue;
        }
        if (str[j] === ")") {
          count--;
          if (count === 0) {
            j++;
            break;
          }
        } else if (str[j] === "(") {
          count++;
          if (str[j + 1] !== "?") {
            throw new TypeError("Capturing groups are not allowed at ".concat(j));
          }
        }
        pattern += str[j++];
      }
      if (count)
        throw new TypeError("Unbalanced pattern at ".concat(i));
      if (!pattern)
        throw new TypeError("Missing pattern at ".concat(i));
      tokens.push({ type: "PATTERN", index: i, value: pattern });
      i = j;
      continue;
    }
    tokens.push({ type: "CHAR", index: i, value: str[i++] });
  }
  tokens.push({ type: "END", index: i, value: "" });
  return tokens;
}
__name(lexer, "lexer");
__name2(lexer, "lexer");
function parse(str, options) {
  if (options === void 0) {
    options = {};
  }
  var tokens = lexer(str);
  var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
  var result = [];
  var key = 0;
  var i = 0;
  var path = "";
  var tryConsume = /* @__PURE__ */ __name2(function(type) {
    if (i < tokens.length && tokens[i].type === type)
      return tokens[i++].value;
  }, "tryConsume");
  var mustConsume = /* @__PURE__ */ __name2(function(type) {
    var value2 = tryConsume(type);
    if (value2 !== void 0)
      return value2;
    var _a2 = tokens[i], nextType = _a2.type, index = _a2.index;
    throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
  }, "mustConsume");
  var consumeText = /* @__PURE__ */ __name2(function() {
    var result2 = "";
    var value2;
    while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
      result2 += value2;
    }
    return result2;
  }, "consumeText");
  var isSafe = /* @__PURE__ */ __name2(function(value2) {
    for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
      var char2 = delimiter_1[_i];
      if (value2.indexOf(char2) > -1)
        return true;
    }
    return false;
  }, "isSafe");
  var safePattern = /* @__PURE__ */ __name2(function(prefix2) {
    var prev = result[result.length - 1];
    var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
    if (prev && !prevText) {
      throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
    }
    if (!prevText || isSafe(prevText))
      return "[^".concat(escapeString(delimiter), "]+?");
    return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
  }, "safePattern");
  while (i < tokens.length) {
    var char = tryConsume("CHAR");
    var name = tryConsume("NAME");
    var pattern = tryConsume("PATTERN");
    if (name || pattern) {
      var prefix = char || "";
      if (prefixes.indexOf(prefix) === -1) {
        path += prefix;
        prefix = "";
      }
      if (path) {
        result.push(path);
        path = "";
      }
      result.push({
        name: name || key++,
        prefix,
        suffix: "",
        pattern: pattern || safePattern(prefix),
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    var value = char || tryConsume("ESCAPED_CHAR");
    if (value) {
      path += value;
      continue;
    }
    if (path) {
      result.push(path);
      path = "";
    }
    var open = tryConsume("OPEN");
    if (open) {
      var prefix = consumeText();
      var name_1 = tryConsume("NAME") || "";
      var pattern_1 = tryConsume("PATTERN") || "";
      var suffix = consumeText();
      mustConsume("CLOSE");
      result.push({
        name: name_1 || (pattern_1 ? key++ : ""),
        pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
        prefix,
        suffix,
        modifier: tryConsume("MODIFIER") || ""
      });
      continue;
    }
    mustConsume("END");
  }
  return result;
}
__name(parse, "parse");
__name2(parse, "parse");
function match(str, options) {
  var keys = [];
  var re = pathToRegexp(str, keys, options);
  return regexpToFunction(re, keys, options);
}
__name(match, "match");
__name2(match, "match");
function regexpToFunction(re, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.decode, decode = _a === void 0 ? function(x) {
    return x;
  } : _a;
  return function(pathname) {
    var m = re.exec(pathname);
    if (!m)
      return false;
    var path = m[0], index = m.index;
    var params = /* @__PURE__ */ Object.create(null);
    var _loop_1 = /* @__PURE__ */ __name2(function(i2) {
      if (m[i2] === void 0)
        return "continue";
      var key = keys[i2 - 1];
      if (key.modifier === "*" || key.modifier === "+") {
        params[key.name] = m[i2].split(key.prefix + key.suffix).map(function(value) {
          return decode(value, key);
        });
      } else {
        params[key.name] = decode(m[i2], key);
      }
    }, "_loop_1");
    for (var i = 1; i < m.length; i++) {
      _loop_1(i);
    }
    return { path, index, params };
  };
}
__name(regexpToFunction, "regexpToFunction");
__name2(regexpToFunction, "regexpToFunction");
function escapeString(str) {
  return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
}
__name(escapeString, "escapeString");
__name2(escapeString, "escapeString");
function flags(options) {
  return options && options.sensitive ? "" : "i";
}
__name(flags, "flags");
__name2(flags, "flags");
function regexpToRegexp(path, keys) {
  if (!keys)
    return path;
  var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
  var index = 0;
  var execResult = groupsRegex.exec(path.source);
  while (execResult) {
    keys.push({
      // Use parenthesized substring match if available, index otherwise
      name: execResult[1] || index++,
      prefix: "",
      suffix: "",
      modifier: "",
      pattern: ""
    });
    execResult = groupsRegex.exec(path.source);
  }
  return path;
}
__name(regexpToRegexp, "regexpToRegexp");
__name2(regexpToRegexp, "regexpToRegexp");
function arrayToRegexp(paths, keys, options) {
  var parts = paths.map(function(path) {
    return pathToRegexp(path, keys, options).source;
  });
  return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
}
__name(arrayToRegexp, "arrayToRegexp");
__name2(arrayToRegexp, "arrayToRegexp");
function stringToRegexp(path, keys, options) {
  return tokensToRegexp(parse(path, options), keys, options);
}
__name(stringToRegexp, "stringToRegexp");
__name2(stringToRegexp, "stringToRegexp");
function tokensToRegexp(tokens, keys, options) {
  if (options === void 0) {
    options = {};
  }
  var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x) {
    return x;
  } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
  var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
  var delimiterRe = "[".concat(escapeString(delimiter), "]");
  var route = start ? "^" : "";
  for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
    var token = tokens_1[_i];
    if (typeof token === "string") {
      route += escapeString(encode(token));
    } else {
      var prefix = escapeString(encode(token.prefix));
      var suffix = escapeString(encode(token.suffix));
      if (token.pattern) {
        if (keys)
          keys.push(token);
        if (prefix || suffix) {
          if (token.modifier === "+" || token.modifier === "*") {
            var mod = token.modifier === "*" ? "?" : "";
            route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
          } else {
            route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
          }
        } else {
          if (token.modifier === "+" || token.modifier === "*") {
            throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
          }
          route += "(".concat(token.pattern, ")").concat(token.modifier);
        }
      } else {
        route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
      }
    }
  }
  if (end) {
    if (!strict)
      route += "".concat(delimiterRe, "?");
    route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
  } else {
    var endToken = tokens[tokens.length - 1];
    var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
    if (!strict) {
      route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
    }
    if (!isEndDelimited) {
      route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
    }
  }
  return new RegExp(route, flags(options));
}
__name(tokensToRegexp, "tokensToRegexp");
__name2(tokensToRegexp, "tokensToRegexp");
function pathToRegexp(path, keys, options) {
  if (path instanceof RegExp)
    return regexpToRegexp(path, keys);
  if (Array.isArray(path))
    return arrayToRegexp(path, keys, options);
  return stringToRegexp(path, keys, options);
}
__name(pathToRegexp, "pathToRegexp");
__name2(pathToRegexp, "pathToRegexp");
var escapeRegex = /[.+?^${}()|[\]\\]/g;
function getOriginalPathPrefix(requestPath, normalizedPrefix) {
  let end = 0;
  for (let index = 0; index < normalizedPrefix.length; index++) {
    end++;
    if (normalizedPrefix[index] === "/") {
      while (requestPath[end] === "/") {
        end++;
      }
    }
  }
  return requestPath.slice(0, end);
}
__name(getOriginalPathPrefix, "getOriginalPathPrefix");
__name2(getOriginalPathPrefix, "getOriginalPathPrefix");
function* executeRequest(request) {
  const requestPath = new URL(request.url).pathname;
  const normalizedRequestPath = requestPath.replace(/\/+/g, "/");
  for (const route of [...routes].reverse()) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath) || routeMatcher(normalizedRequestPath);
    const originalMountMatch = mountMatcher(requestPath);
    const mountMatchResult = originalMountMatch || mountMatcher(normalizedRequestPath);
    if (matchResult && mountMatchResult) {
      const path = originalMountMatch ? originalMountMatch.path : getOriginalPathPrefix(requestPath, mountMatchResult.path);
      for (const handler of route.middlewares.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path
        };
      }
    }
  }
  for (const route of routes) {
    if (route.method && route.method !== request.method) {
      continue;
    }
    const routeMatcher = match(route.routePath.replace(escapeRegex, "\\$&"), {
      end: true
    });
    const mountMatcher = match(route.mountPath.replace(escapeRegex, "\\$&"), {
      end: false
    });
    const matchResult = routeMatcher(requestPath);
    const mountMatchResult = mountMatcher(requestPath);
    if (matchResult && mountMatchResult && route.modules.length) {
      for (const handler of route.modules.flat()) {
        yield {
          handler,
          params: matchResult.params,
          path: matchResult.path
        };
      }
      break;
    }
  }
}
__name(executeRequest, "executeRequest");
__name2(executeRequest, "executeRequest");
var pages_template_worker_default = {
  async fetch(originalRequest, env, workerContext) {
    let request = originalRequest;
    const handlerIterator = executeRequest(request);
    let data = {};
    let isFailOpen = false;
    const next = /* @__PURE__ */ __name2(async (input, init) => {
      if (input !== void 0) {
        let url = input;
        if (typeof input === "string") {
          url = new URL(input, request.url).toString();
        }
        request = new Request(url, init);
      }
      const result = handlerIterator.next();
      if (result.done === false) {
        const { handler, params, path } = result.value;
        const context = {
          request: new Request(request.clone()),
          functionPath: path,
          next,
          params,
          get data() {
            return data;
          },
          set data(value) {
            if (typeof value !== "object" || value === null) {
              throw new Error("context.data must be an object");
            }
            data = value;
          },
          env,
          waitUntil: workerContext.waitUntil.bind(workerContext),
          passThroughOnException: /* @__PURE__ */ __name2(() => {
            isFailOpen = true;
          }, "passThroughOnException")
        };
        const response = await handler(context);
        if (!(response instanceof Response)) {
          throw new Error("Your Pages function should return a Response");
        }
        return cloneResponse(response);
      } else if ("ASSETS") {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      } else {
        const response = await fetch(request);
        return cloneResponse(response);
      }
    }, "next");
    try {
      return await next();
    } catch (error) {
      if (isFailOpen) {
        const response = await env["ASSETS"].fetch(request);
        return cloneResponse(response);
      }
      throw error;
    }
  }
};
var cloneResponse = /* @__PURE__ */ __name2((response) => (
  // https://fetch.spec.whatwg.org/#null-body-status
  new Response(
    [101, 204, 205, 304].includes(response.status) ? null : response.body,
    response
  )
), "cloneResponse");
var drainBody = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
__name2(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name2(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body3 = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body3);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body3, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_template_worker_default;
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
__name2(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
__name2(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");
__name2(__facade_invoke__, "__facade_invoke__");
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  static {
    __name(this, "___Facade_ScheduledController__");
  }
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name2(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name2(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name2(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
__name2(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name2((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name2((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
__name2(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;

// ../wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default2 = drainBody2;

// ../wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError2(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError2(e.cause)
  };
}
__name(reduceError2, "reduceError");
var jsonError2 = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError2(e);
    const body3 = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body3);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body3, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default2 = jsonError2;

// .wrangler/tmp/bundle-QLk0Jx/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__2 = [
  middleware_ensure_req_body_drained_default2,
  middleware_miniflare3_json_error_default2
];
var middleware_insertion_facade_default2 = middleware_loader_entry_default;

// ../wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__2 = [];
function __facade_register__2(...args) {
  __facade_middleware__2.push(...args.flat());
}
__name(__facade_register__2, "__facade_register__");
function __facade_invokeChain__2(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__2(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__2, "__facade_invokeChain__");
function __facade_invoke__2(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__2(request, env, ctx, dispatch, [
    ...__facade_middleware__2,
    finalMiddleware
  ]);
}
__name(__facade_invoke__2, "__facade_invoke__");

// .wrangler/tmp/bundle-QLk0Jx/middleware-loader.entry.ts
var __Facade_ScheduledController__2 = class ___Facade_ScheduledController__2 {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__2)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler2(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__2(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__2(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler2, "wrapExportedHandler");
function wrapWorkerEntrypoint2(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__2 === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__2.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__2) {
    __facade_register__2(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__2(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__2(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint2, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY2;
if (typeof middleware_insertion_facade_default2 === "object") {
  WRAPPED_ENTRY2 = wrapExportedHandler2(middleware_insertion_facade_default2);
} else if (typeof middleware_insertion_facade_default2 === "function") {
  WRAPPED_ENTRY2 = wrapWorkerEntrypoint2(middleware_insertion_facade_default2);
}
var middleware_loader_entry_default2 = WRAPPED_ENTRY2;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__2 as __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default2 as default
};
//# sourceMappingURL=functionsWorker-0.23322854409396365.js.map
