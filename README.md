# 아웃테이블 OUTABLE — 운영 안내

모임장이 모이는 커뮤니티 **아웃테이블**의 홈페이지 소스입니다.
2014~2016년 대학생 연합동아리 네트워크였던 아웃테이블을, 동아리·동호회·크루·소모임·소셜링을 이끄는 사람들의 커뮤니티로 다시 엽니다.

- 저장소: https://github.com/naadaa87/outable
- 사이트: https://outable.life (www 와 outable.pages.dev 는 Cloudflare Bulk Redirects 로 301 이동)
- 관리자: `/admin` (환경 변수 `ADMIN_KEY` 로 들어갑니다)

아웃테이블은 두 가지를 합니다. 하나는 모임장 커뮤니티(모임 등록, 게시판, 콜라보, 랭킹, 혜택관)이고, 다른 하나는 학생회·동아리·연합동아리를 위한 **행사 운영**(티켓·굿즈 판매, 입금 대조, QR 입장 확인, 정산·결산 공개, 행사 견적, 협찬 매칭)입니다. 커뮤니티는 무료이고, 행사 운영은 베타 기간 판매 수수료 0원입니다. 구매자는 주최 측 계좌로 바로 입금하며 아웃테이블은 돈을 거쳐 보내지 않습니다.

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
| `TICKET_SECRET` | 권장 | 티켓 QR 서명에 쓰는 값. 비워 두면 `ADMIN_KEY` 를 씁니다. 한 번 정하면 바꾸지 마세요(바꾸면 열려 있는 티켓 화면이 새로 고침 전까지 무효) |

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

- **🎫 행사 운영**: 전체 행사, 판매 중 행사, 입금 완료 주문, 거래액(주최 측 계좌로 들어간 금액의 합계), 입장 확인 수. 행사 추천·숨김·판매 마감. 이 화면을 열면 끝난 지 180일 지난 행사의 구매자 연락처·학번을 지웁니다.
- **🧾 견적**: 견적 요청마다 업체 견적(공급가·수수료 나눠서)을 넣으면 요청한 사람 화면에 바로 보입니다.
- **🤝 협찬**: 브랜드가 올린 협찬 제안을 확인해 공개하고, 행사↔브랜드 매칭 진행을 챙깁니다.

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


## 9. 행사 운영 기능

주소: `/organize`(소개) · `/events`(행사 목록) · `/e/<id>`(행사 페이지) · `/studio`(운영자 화면) · `/ticket`(내 티켓) · `/scan`(스태프 입장 확인) · `/quote`(견적) · `/sponsor`(협찬 보드) · `/report?e=<id>`(결산 공개)

- 표(`ev_*`, `sp_*`)는 첫 요청 때 `functions/_lib/ev.js` 가 스스로 만듭니다. D1 콘솔에서 따로 실행할 것은 없습니다.
- 행사 틀(축제·새터·MT·굿즈 등)과 연간 캘린더 문구는 `data/ev.json` 에서 고칩니다. 화면 문구는 `tools/build-ev.mjs`.
- 흐름: 행사 만들기(준비 중) → 티켓·굿즈와 계좌 입력 → 판매 열기 → 구매자 신청(입금 대기, 기한 지나면 자동 취소·재고 복구) → 은행 입금 알림 붙여넣기로 대조 → 입금 확인되면 티켓 QR 발급 → 당일 스태프 링크로 입장·수령 확인 → 장부 입력 → 결산 공개.
- 티켓 QR은 20초마다 바뀌는 서명 값입니다. 캡처한 화면은 약 1분 뒤 "캡처한 화면"으로 걸러집니다. 휴대폰을 못 여는 사람은 주문 코드 6자리로 확인합니다.
- 납부자 명단: 운영자가 "학번 이름"을 붙여 넣으면, 학번·이름이 같은 구매자에게만 명단 전용 티켓과 명단 할인가가 적용됩니다.
- 남용 막기: 같은 행사에 같은 곳(IP)에서 10분에 60건, 같은 번호로 입금 대기 3건까지 신청할 수 있습니다.
- QR 만들기·읽기는 `assets/js/vendor/` 의 qrcode-generator(MIT), jsQR(Apache-2.0)을 씁니다.


## 10. 사진첩과 2014~2016 기록

주소: `/archive`(사진첩). 홈 첫 화면, '그때의 테이블', 이야기(`/about`)에도 같은 사진을 씁니다.

- 사진은 `assets/img/archive/`, 영상은 `assets/video/` 에 있습니다. 사진마다 큰 것(가로 1600)과 작은 것(`-800`) 두 장을 둡니다.
- 사진 설명(대체 글, 날짜 캡션), 참여 단체 이름, 연혁은 `data/archive.json` 에서 고칩니다. 고친 뒤 `node tools/build.mjs`.
- 사진을 더하려면 두 크기로 저장해 `assets/img/archive/` 에 넣고, `data/archive.json` 의 `photos` 에 이름·가로세로·설명을 적은 뒤 `tools/build.mjs` 의 사진첩 부분에 이름을 넣습니다.
- 사진 속 본인이 내려 달라고 하면 파일을 지우고 `photos` 항목과 쓰인 곳을 뺀 뒤 다시 빌드합니다. 사진첩 아래에 요청 받을 메일 주소가 적혀 있습니다.
- 연락처·이름이 적힌 포스터는 제목 부분만 잘라 실었습니다. 원본을 그대로 올리지 마세요.


## 11. 읽을거리·안내 페이지·도구(검색 노출용 콘텐츠)

- **행사 운영 가이드, 사전, 질문**: `data/content-ev.mjs`. 가이드 한 편은 `answer`(맨 위 요약), `points`(핵심), `steps`(순서), `sections`, `table`, `faq`, `links` 로 이뤄집니다. 기존 모임 운영 가이드는 `data/content.mjs`, 거기에 더하는 핵심·질문·링크는 `content-ev.mjs` 의 `guideExtras`.
- **행사 종류별 안내** `/organize/<종류>`(축제·새터·MT·공연·굿즈·파티·체육대회·정기모임)와 **대상별 안내** `/for/student-council`, `/for/club`, `/for/brand`: `content-ev.mjs` 의 `kindPages`, `forPages`. 화면 틀은 `tools/build-plus.mjs`.
- **도구**: `/play/budget`(예산·참가비 계산기), `/play/checklist`(준비 체크리스트, 내용은 `checklists`), `/play/sponsor-mail`(협찬 제안 메일). 화면은 `tools/build-plus.mjs`, 동작은 `assets/js/ev.js`. 입력값은 서버로 보내지 않습니다.
- **검색·AI 노출 파일**(빌드 때 자동 생성): `sitemap.xml`(사진 포함), `rss.xml`, `llms.txt`(요약), `llms-full.txt`(가이드 전문·사전·질문), `robots.txt`, 페이지마다 구조화 데이터(Article, FAQPage, HowTo, Service, DefinedTermSet, ItemList, BreadcrumbList).
- 글을 더하거나 고친 뒤에는 `node tools/build.mjs` → 커밋·푸시. 배포 뒤 관리자 화면의 IndexNow 버튼을 누르면 네이버·빙에 바뀐 주소를 알립니다.
- 사이트 전체에서 **행사 날짜는 적지 않습니다**(사진 설명, 사진첩, 시즌 행사). 연혁은 연도까지만 적습니다.
- 검색 등록에 필요한 값: `data/site.json` 의 `verify.google`, `verify.naver`, `verify.bing` 에 각 검색 도구가 주는 확인 값을 넣고 빌드합니다.

## 12. 양식 자료실·검색 노출 구조
- 양식은 `data/content-forms.mjs`(12종), 기존 가이드 보강분은 `data/content-more.mjs`. 고친 뒤 `node tools/build.mjs`.
- `/forms/<id>` 마다 복사·텍스트 받기·인쇄 버튼, `.md`(AI용)와 `.txt` 가 함께 만들어집니다.
- 공유 이미지는 `python3 tools/og.py <Pretendard otf 폴더>` 로 새 페이지 것만 그린 뒤 다시 빌드합니다. 제목을 바꿨다면 `--all`.
- 사이트맵의 고친 날은 본문이 실제로 바뀐 페이지만 바뀝니다(`data/lastmod.json`, 손대지 마세요).
- 검색 로봇·AI 로봇 규칙은 `tools/build.mjs` 의 SEARCH·AI 목록. 다음 웹마스터 확인 줄은 `data/site.json` 의 `verify.daum` 에 넣으면 robots.txt 맨 위에 들어갑니다.
- `/all` 전체 페이지, `/editorial` 콘텐츠 원칙.
