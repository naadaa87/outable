# 아웃테이블 OUTABLE — 운영 안내

모임장이 모이는 커뮤니티 **아웃테이블**의 홈페이지 소스입니다.
2014~2016년 대학생 연합동아리 네트워크였던 아웃테이블을, 동아리·동호회·크루·소모임·소셜링을 이끄는 사람들의 커뮤니티로 다시 엽니다.

- 저장소: https://github.com/naadaa87/outable
- 사이트: https://outable.pages.dev (도메인을 연결하면 `data/site.json` 의 `site` 를 바꾸고 빌드)
- 관리자: `/admin` (환경 변수 `ADMIN_KEY` 로 들어갑니다)

아웃테이블은 수익 사업이 아닙니다. 이용료, 수수료, 결제 기능이 없습니다. 모임을 서로 잇고, 운영진이 하는 공간·모임 관련 브랜드를 소개하고, 제휴와 협업의 길을 여는 곳입니다.

---

## 1. 무엇이 들어 있나

| 화면 | 주소 | 내용 |
|---|---|---|
| 홈 | `/` | 현황 숫자, 분야별 모임, 점수 높은 테이블, 새 글, 콜라보, 놀이터, 함께하는 브랜드 |
| 모임 찾기 | `/tables`, `/t/<id>` | 분야·지역·검색·정렬. 모임 페이지는 서버에서 완성해 내보내 검색에 그대로 잡힙니다 |
| 모임 등록 | `/register` | 로그인한 회원이 테이블을 등록. 처음 100곳은 파운딩 배지 |
| 커뮤니티 | `/community`, `/p/<id>`, `/write` | 공지·자유·모임 홍보·운영 노하우·질문·후기·오늘의 질문. 댓글, 공감, 신고 |
| 콜라보 | `/collab` | 연합 행사·교류전을 함께할 모임 찾기. 성사 표시 |
| 랭킹 | `/ranking` | 테이블/개인 × 이번 주/30일/전체 |
| 등급·점수·배지 | `/levels` | 점수 규칙, 개인 등급 7단계, 테이블 등급 5단계, 배지 19종 |
| 혜택관 | `/benefits` | 함께하는 브랜드 소개와 혜택 신청 |
| 제휴·협업 | `/partner` | 브랜드·공간·기관의 신청 접수 |
| 시즌 | `/season` | 벚꽃 앤딩, 맛 vs 맛 리그, 테이블 대항전, 테이블 어워즈 참가 의향 접수 |
| 놀이터 | `/play/*` | 모임 유형 테스트, 아이스브레이킹 질문 뽑기, N빵 계산기, 조 편성기, 이름 짓기, 출석 |
| 가이드·사전·FAQ | `/guide/*`, `/words`, `/faq` | 운영 가이드 14편, 모임 사전 32개 낱말 |
| 회원 | `/join`, `/login`, `/me` | 이메일·구글·카카오 가입, 프로필, 점수 기록, 배지, 탈퇴 |
| 관리자 | `/admin` | KPI 대시보드, 모임 인증, 회원, 게시글, 댓글, 신청·문의, 신고, 점수 기록, 공지, 검색 노출 |

## 2. 폴더 구조

```
data/site.json      사이트 주소, 소개 문구, 검색엔진 확인 코드
data/brands.json    혜택관에 나오는 브랜드 (offer 에 혜택 조건을 적으면 그대로 표시)
data/seasons.json   시즌 행사
data/rules.json     점수 규칙·등급·배지 (화면과 서버가 같이 씁니다)
data/content.mjs    가이드 글, 모임 사전, 자주 묻는 것, 놀이터 문항
tools/build.mjs     페이지 생성기
tools/shell.mjs     공통 머리·바닥
assets/             디자인(css), 화면 스크립트(js), 로고와 캐릭터(img)
functions/          Cloudflare Pages Functions (회원·게시판·점수·관리자 API, 모임·글 페이지)
schema.sql          D1 테이블
wrangler.toml       Cloudflare Pages 설정 (D1 연결)
```

로고(`assets/img/logo-full.png`, `emblem.png`)와 캐릭터(`char-*.png`)는 구글드라이브 `003. 아웃테이블 > Design` 의 2015년 원본입니다. 색은 로고에서 그대로 가져왔습니다: 청록 `#1E9D97`, 노랑 `#F6CE5F`, 주황 `#EC6B40`.

## 3. 내용을 고치는 법

1. `data/` 안의 파일을 고칩니다. (깃허브 화면에서 바로 고쳐도 됩니다)
2. `node tools/build.mjs` 를 돌려 HTML 을 다시 만듭니다.
3. 바뀐 파일을 커밋하면 Cloudflare Pages 가 1~2분 안에 배포합니다.

- **혜택 조건 넣기**: `data/brands.json` 에서 해당 브랜드의 `offer` 에 문장을 적습니다. 예: `"offer": "테이블 인증 모임 평일 낮 20% 할인"`
- **가이드 글 더하기**: `data/content.mjs` 의 `guides` 에 같은 모양으로 하나 더 넣습니다. 사이트맵·RSS·llms.txt 에 자동으로 들어갑니다.
- **점수 규칙 바꾸기**: `data/rules.json` 의 `actions` 에서 점수와 하루 한도를 고칩니다.

## 4. Cloudflare 설정

### D1 (데이터베이스)
1. Cloudflare → Workers & Pages → D1 → `outable-db` 만들기
2. Console 에 `schema.sql` 전체를 붙여 넣고 실행
3. `wrangler.toml` 의 `database_id` 에 그 데이터베이스의 ID 를 넣습니다

### 환경 변수 (Pages 프로젝트 → 설정 → 변수 및 비밀)

| 이름 | 필수 | 설명 |
|---|---|---|
| `ADMIN_KEY` | 필수 | 관리자 화면에 들어가는 키. 길고 어렵게 |
| `IP_SALT` | 권장 | 방문 통계에서 접속 주소를 알아볼 수 없게 바꿀 때 섞는 값. 아무 문장이나 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | 구글 로그인 | 아래 5번 |
| `KAKAO_REST_KEY`, `KAKAO_CLIENT_SECRET`(선택) | 카카오 로그인 | 아래 5번 |

값을 넣지 않은 로그인 방법은 버튼이 "준비 중"으로 흐리게 보이고, 이메일 가입은 그대로 됩니다.

## 5. 구글·카카오 로그인 켜기

**구글**
1. https://console.cloud.google.com → API 및 서비스 → 사용자 인증 정보 → OAuth 클라이언트 ID(웹 애플리케이션)
2. 승인된 리디렉션 URI: `https://<사이트 주소>/api/auth/google/callback`
3. 클라이언트 ID 와 보안 비밀을 환경 변수에 넣고 다시 배포

**카카오**
1. https://developers.kakao.com → 내 애플리케이션 → 앱 추가
2. 플랫폼 → Web 에 사이트 주소 등록
3. 카카오 로그인 활성화 → Redirect URI: `https://<사이트 주소>/api/auth/kakao/callback`
4. 동의 항목에서 닉네임(필수), 이메일(선택)을 켭니다
5. 앱 키의 **REST API 키**를 `KAKAO_REST_KEY` 에 넣고 다시 배포

## 6. 관리자 화면

- **KPI 대시보드**: 오늘/기간별 방문자·페이지뷰·처음 온 방문자, 가입·모임 등록·글·댓글·신청 수와 이전 기간 대비 증감, 가입까지의 단계별 전환, 많이 본 페이지, 유입 경로(검색·SNS·AI 검색·직접), 들어온 사이트, 신청 현황, 혜택 관심도, 브랜드 사이트 이동 수, 기능 사용, 사이트 안 검색어, 기기, 시간대. 일별 수치는 파일로 내려받을 수 있습니다.
- **모임**: 등록된 모임의 채널을 열어 보고 인증합니다. 인증하면 배지와 300점이 지급됩니다. 숨김, 점수 조정, 배지 주기, 테이블장 바꾸기.
- **회원**: 점수 조정, 배지 주기(2014 OB, 시즌 참가 등), 이용 제한.
- **신청·문의**: 제휴·협업, 혜택, 시즌, 문의를 한곳에서 보고 상태와 메모를 남깁니다.
- **검색 노출**: 바뀐 주소를 빙·네이버에 바로 알리는 버튼과 확인용 파일 모음.

방문 통계는 검색 로봇을 빼고, 접속 주소를 저장하지 않으며, 광고용 쿠키를 쓰지 않습니다.

## 7. 검색·AI 검색 노출

- 모든 페이지에 제목·설명·대표 주소(canonical)·공유 미리보기(OG)가 들어갑니다.
- 구조화 데이터: Organization, WebSite(검색창), FAQPage, Article, BreadcrumbList, ItemList, DefinedTermSet, WebApplication, DiscussionForumPosting.
- 가이드 글마다 맨 위에 질문에 바로 답하는 "한눈에 보기" 문단과 자주 묻는 것을 둡니다.
- `sitemap-index.xml` (고정 페이지 + 모임·게시글 실시간), `rss.xml`, `robots.txt`(AI 검색 로봇 허용), `llms.txt`, `llms-full.txt`, IndexNow.
- 처음 한 번: 구글 서치콘솔·네이버 서치어드바이저에 사이트를 등록하고 확인 코드를 `data/site.json` 의 `verify` 에 넣은 뒤 빌드합니다. (관리자 → 검색 노출에 순서가 있습니다)

## 8. 내 컴퓨터에서 돌려 보기 (선택)

```
npm i -g wrangler
wrangler d1 execute outable-db --local --file schema.sql
wrangler pages dev --binding ADMIN_KEY=test
```
