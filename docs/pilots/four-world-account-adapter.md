# 네 월드 개인 계정 — 실제 서버 어댑터 (명시적 프리뷰 전용)

기존 `/api/game`, 기존 커플/게스트 암호, `w1` 프로필 토큰, 운영 저장 및 Supabase 프로젝트는 바꾸지 않았다.
`/api/world`의 기존 GET/renew/release 응답도 기본 상태에서 동일하다. 추가 계정 런타임은 아래 조건을 **전부**
충족하기 전에는 잠겨 있으며 프로덕션에서는 무조건 거부한다. 독자 계정 토큰은 `aw1.`이며 기존 API의 토큰이 아니다.

## 승인 후 필요한 실제 설정 (현재 미설정, 사용자 비밀 미수집)

1. **기존 운영 프로젝트와 다른 격리된 무료 프리뷰 데이터베이스**에만 별도 승인된 초안을 준비한다.
   초안은 자동 migrations 폴더 밖 `tools/pilots/account-admission/postgres/{schema,lease,progress,auth-rate}.sql`에
   있다. 현재 실제 서버에 적용하지 않았다. 비용 발생, 무료 프로젝트 한도 초과 시 실행하지 않는다.
2. 계정 UUID/member_key, 실제 로그인 ID(소문자 ASCII, 1~24글자), 개인별 서로 다른 16~128바이트
   암호의 salt+scrypt64 해시를 전용 보안 절차로 등록한다. 운영 역할/게스트와 기존 저장 기록의 연결은
   별도 무손실 마이그레이션 및 사용자 승인 대상. 원문 암호, 실제 계정 목록·서비스 키를 코드·채팅·로그에
   넣지 않는다.
3. Vercel 프리뷰 전용 환경변수: `ISLAND_ACCOUNT_PREVIEW=1`,
   `ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY=1`, `ISLAND_ACCOUNT_PREVIEW_URL`(정확한 격리 프로젝트 HTTPS
   주소), `ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY`(격리 프로젝트의 서버 전용 sb_secret),
   `ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY`(별도 무작위 64자리 hex).
   자동 `VERCEL=1`, `VERCEL_ENV=preview`도 확인한다. 기존 프로젝트 호스트 또는 기존 서명키 재사용
   및 익명/공개 API 키는 거부한다. 네 월드/9개 계정/15개 가입 관계가 모두 준비된 DB readiness만 허용한다.
   이 설정은 호스트 권한/비용/기본 정책 검토 없이 수행해서는 안 된다.
4. 새 secret key는 Supabase 공식 API 규격에 따라 `apikey` 헤더로만 보낸다
   ([Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)).
   Vercel의 신뢰 경계에서 지정해 주는 단일 `x-vercel-forwarded-for` IP만 사용한다
   ([Vercel request headers](https://vercel.com/docs/headers/request-headers)).
   브라우저가 보내는 IP 필드 또는 일반 X-Forwarded-For로 대체하지 않는다. 실제 프록시/호스팅 경로에서
   이 헤더의 위조 방지 확인이 완료되지 않았으므로 trust 플래그는 기본 비활성이다.

## 기존 API에 추가된 계약

- GET /api/world: 기본 `{pilot:...}`. 위 조건 및 DB 준비 상태가 확인되었을 때만
  `accounts:{available:true,gameReady:false,worlds:[{id,label,theme},...]}` 추가.
  개인 이름/로그인 ID/가입 인원·계정 UUID 목록을 노출하지 않는다.
- POST /api/world: 정확한 JSON `{op:"account-login",worldId,loginId,password}`만 처리.
  durable DB rate gate 통과 → 실제 서버 scrypt(존재하지 않는 ID는 동형 dummy 해시 연산) →
  DB가 membership에서 자리 도출 → 새 nonce와 45초 active lease → 15분 이하의 프로젝트에 바인딩된
  HMAC aw1 토큰 발급. 200은 계정의 권한/lease 확인일 뿐. `{ok:true,token,worldId,role,expires,generation,gameReady:false}`.
  잘못된 계정/월드/암호는 공통 401; 이미 다른 기기/월드 점유 409; 제한 429 및 Retry-After; 미준비/장애는 503.
- POST renew/release: 정확한 `{op:"account-renew"}` / `{op:"account-release"}`와 Authorization: Bearer aw1...
  서명·월드·account UUID·자리·nonce·만료·세대 검증 후 DB 세션 갱신/퇴장. 발급받은 토큰은 브라우저
  세션 메모리에만 보관하고 선택 해제 시 release. 기존 게임 코드나 토큰 헤더는 반환하지 않는다.
- 반환된 토큰을 이후 신규 표준 API에 쓸 때 서명 확인 외 매번 DB active lease 및 DB identity를 검증해야
  한다. 기존 역할별 API에 그대로 전달하지 않는다. 미활성 회원·월드 전부 거부.
- SQL durable hashing rate: 5분 윈도우당 계정 5회, 신뢰된 클라이언트 20회, 전체 120회 상한.
  단일 global row 잠금으로 서버리스 프로세스 간 동일한 예산. IP 원문·알 수 없는 로그인 문자열은 기록하지
  않고 HMAC 식별자 및 고정 unknown bucket을 쓴다. 정상적인 9키+미등록 1 bucket에서 전체 실제
  최대 허용 수는 더 적다. 무제한 DB 요청/분산 DoS를 완전히 방어하지는 않으므로 실제 플랫폼 보안과
  무료 한도를 별도 검증한다. 5분 제한은 의도적으로 보수적; 사용자 오입력/공유 NAT 고려 후 조정.

## 검수

`node --experimental-strip-types --test tests/account-preview-adapter.test.mjs tests/world-api.test.mjs tests/access.test.mjs tests/account-admission-pilot.test.mjs`

`node tools/pilots/account-admission/postgres/check-adapter.mjs .local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js`

PGlite 0.6.4 실제 local PostgreSQL WASM 테스트: 9개 합성 무작위 독립 암호의 scrypt(record),
DKRC 5인 계정 승인, 동시 다른 월드 거부, 퇴장 후 동일 계정 이동/이전 nonce 거부, DB 재열기 전후
계정 rate limit, 동일 클라이언트 예산, unknown/IP 원문 비저장, 직접 익명 RPC 거부.
기존 001~008과 legacy 데이터의 동일성은 별도 SQL draft check에서 이전에 확인했다.
새 HTTP 경로도 네트워크 차단 가짜 RPC로 확인했다. 실제 hosted API/프록시 보안/동시 DB 물리 연결/
사용자 디바이스/게임 입장 및 세계 상태 동기화 미검증. `gameReady:false`를 true로 바꾸지 않는다.
