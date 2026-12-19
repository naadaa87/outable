-- 아웃테이블 D1 스키마 (새 데이터베이스용). D1 Console 에 통째로 붙여 넣어 실행합니다.

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  email TEXT,
  pw TEXT,
  nick TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'email',      -- email | google | kakao
  provider_id TEXT,
  avatar TEXT,                                  -- 이모지 한 글자
  bio TEXT DEFAULT '',
  region TEXT DEFAULT '',
  interest TEXT DEFAULT '',
  club_id TEXT,                                 -- 대표 모임
  points INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  last_attend TEXT,
  posts INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  liked INTEGER NOT NULL DEFAULT 0,
  marketing INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',        -- active | blocked | left
  created_at TEXT NOT NULL,
  last_login TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_members_email ON members(email) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ux_members_provider ON members(provider, provider_id) WHERE provider_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ux_members_nick ON members(nick);
CREATE INDEX IF NOT EXISTS ix_members_points ON members(points DESC);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clubs (
  id TEXT PRIMARY KEY,                          -- 주소에 쓰는 짧은 영문·숫자
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  region TEXT NOT NULL,
  size_band TEXT DEFAULT '',
  freq TEXT DEFAULT '',
  age_band TEXT DEFAULT '',
  kind TEXT DEFAULT '',                         -- 동아리 | 동호회 | 크루 | 소모임 | 소셜링 | 단체
  intro TEXT DEFAULT '',
  story TEXT DEFAULT '',
  channel TEXT DEFAULT '',
  emoji TEXT DEFAULT '🪑',
  color TEXT DEFAULT '#1E9D97',
  recruiting INTEGER NOT NULL DEFAULT 1,
  want TEXT DEFAULT '',                         -- 원하는 협업·혜택
  owner_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',       -- pending | verified | hidden
  founding INTEGER NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 0,
  members INTEGER NOT NULL DEFAULT 1,
  cheers INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  verified_at TEXT
);
CREATE INDEX IF NOT EXISTS ix_clubs_score ON clubs(score DESC);
CREATE INDEX IF NOT EXISTS ix_clubs_cat ON clubs(category, region);

CREATE TABLE IF NOT EXISTS club_members (
  club_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',          -- owner | staff | member
  joined_at TEXT NOT NULL,
  PRIMARY KEY (club_id, member_id)
);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  board TEXT NOT NULL,                          -- notice | free | promo | knowhow | ask | review | today | collab
  club_id TEXT,
  member_id TEXT,
  author TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  meta TEXT DEFAULT '{}',
  views INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  pinned INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',          -- open | hidden | closed
  created_at TEXT NOT NULL,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS ix_posts_board ON posts(board, status, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_posts_club ON posts(club_id, created_at DESC);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_comments_post ON comments(post_id, created_at);

CREATE TABLE IF NOT EXISTS likes (
  target TEXT NOT NULL,                         -- post:<id> | club:<id>
  member_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (target, member_id)
);

CREATE TABLE IF NOT EXISTS point_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id TEXT NOT NULL,
  club_id TEXT,
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  ref TEXT,
  day TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_pl_member ON point_log(member_id, day, action);
CREATE INDEX IF NOT EXISTS ix_pl_day ON point_log(day);

CREATE TABLE IF NOT EXISTS badges (
  owner TEXT NOT NULL,                          -- m:<member id> | c:<club id>
  badge TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (owner, badge)
);

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,                           -- partner | benefit | season | contact
  ref TEXT,
  member_id TEXT,
  club_id TEXT,
  name TEXT NOT NULL,
  org TEXT DEFAULT '',
  contact TEXT NOT NULL,
  body TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',           -- new | doing | done | hold
  memo TEXT DEFAULT '',
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_app_type ON applications(type, status, created_at DESC);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target TEXT NOT NULL,
  member_id TEXT,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL
);

-- 방문 통계: 하루·방문자·경로 단위
CREATE TABLE IF NOT EXISTS pv (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  hour INTEGER NOT NULL,
  path TEXT NOT NULL,
  visitor TEXT NOT NULL,
  ref TEXT DEFAULT '',
  src TEXT DEFAULT '',                          -- direct | search | social | ai | link
  device TEXT DEFAULT '',
  is_new INTEGER NOT NULL DEFAULT 0,
  member INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_pv_day ON pv(day);
CREATE INDEX IF NOT EXISTS ix_pv_path ON pv(path, day);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  name TEXT NOT NULL,
  label TEXT DEFAULT '',
  visitor TEXT DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_ev_day ON events(day, name);

CREATE TABLE IF NOT EXISTS settings (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);

-- 운영팀 첫 글
INSERT OR IGNORE INTO posts (id, board, author, title, body, pinned, created_at) VALUES
('notice-open', 'notice', '아웃테이블 운영팀', '아웃테이블이 다시 문을 엽니다',
 '2014년에 대학생 연합동아리 스물다섯 곳이 한 테이블에 모였습니다. 그때의 이름으로 다시 시작합니다.

이번에는 대학 동아리만이 아니라 동호회, 러닝크루, 독서모임, 소모임, 소셜링까지 모임을 이끄는 분이라면 누구나 함께할 수 있습니다.

지금 할 수 있는 일
1. 회원으로 가입하고 출석 체크하기
2. 우리 모임을 테이블로 등록하기
3. 게시판에서 다른 모임장과 이야기하기
4. 콜라보 게시판에서 함께할 모임 찾기

처음 등록하는 100곳에는 파운딩 테이블 배지를 드립니다. 다시 드리지 않는 배지입니다.', 1, '2026-12-08T09:00:00.000Z'),
('notice-rule', 'notice', '아웃테이블 운영팀', '게시판 이용 약속 다섯 가지',
 '1. 모임 홍보는 모임 홍보 게시판에, 협업 제안은 콜라보 게시판에 올려 주세요.
2. 다른 모임과 사람을 깎아내리는 글은 숨김 처리합니다.
3. 멤버 개인의 연락처나 사진은 본인 동의 없이 올리지 않습니다.
4. 다단계, 대출, 종교 포교, 정치 활동 홍보는 받지 않습니다.
5. 불편한 글은 신고 버튼으로 알려 주세요. 운영팀이 확인합니다.', 1, '2026-12-08T09:05:00.000Z');

-- 행사 운영 표(ev_events, ev_managers, ev_items, ev_orders, ev_lines, ev_passes, ev_roster, ev_ledger, ev_scans,
-- ev_quotes, ev_quote_opts, sp_offers, sp_matches)는 functions/_lib/ev.js 의 DDL 로 첫 요청 때 자동으로 만들어집니다.
