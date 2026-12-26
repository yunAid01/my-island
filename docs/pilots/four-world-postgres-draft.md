# 4월드 개인 계정·임대 세션 PostgreSQL 초안 (운영 연결 금지)

`tools/pilots/account-admission/postgres/{schema,lease,progress}.sql`은 자동 마이그레이션 폴더가 아니다.
실제 운영 데이터베이스/인증/API/Realtime 설정, 기존 마이그레이션 001~008과 비밀키는 수정하지 않았다.
세 파일은 한 트랜잭션 내에서 순서대로 설치하는 **초안**이다. 지금은 계정 0건, 활성 월드 0건으로
기본 설치되며, 소스의 승인된 회원 키와 자리 관계만 등록한다. 운영 이전이나 배포 승인으로 간주하면 안 된다.

## 보안·스토리지 계약

- 기존 catalog의 9명과 15개 월드 가입 관계: DKRC 5, 장호원 4, 힐링 4, 복슬 2. 지원·예진만
  모든 월드에 소속, 나머지 7명은 하나씩. private roster 고정 FK 및 계정 member_key unique,
  membership(world,account), (world,seat) unique, world capacity FK와 seat 범위 체크.
  5번째 자리=seat4를 실제 DB에서 인정하며 기존 pair/role0~3과 연결하지 않는다.
- 로그인 ID는 member_key와 분리. 계정 UUID가 전역 소유권이다. salt 16바이트/hash 64바이트만
  저장할 수 있고 원문은 넣지 않는다. 실제 비밀번호 발급/해시 등록/변경은 하지 않았다.
  `island_account_session_draft`는 **서버가 실제 인증을 끝낸 뒤에만** 호출해 새 nonce를 만들
  계약이며 비밀번호 검사 자체를 담당하지 않는다. 실제 trusted server adapter와 지속적인 로그인
  시도 제한, 토큰 HMAC 검증 및 키 관리가 아직 필수다.
- 세션 만료 15분. 계정 행 잠금 뒤 원자 lease claim/renew/release(45초, 권장 15초 갱신), 하나의
  계정이 한 월드에만 동시에 접속. 현재 nonce 외 세션은 거부, 만료/퇴장 구 nonce 폐기,
  새 점유마다 증가하는 generation. 역할/월드는 서버 nonce의 실제 가입 관계에서 결정한다.
  session issue도 seat를 인자로 받지 않는다. 이전 토큰이 새 lease를 흉내 내거나 과거 멤버십에
  접근할 수 없다. 기존 온라인 API가 이 nonce나 새 세션을 인정하지 않는다.
- 전역 personal_progress는 계정 PK, estate는 월드+계정 FK, world_state는 월드 PK. 각각
  revision CAS. 하나의 trusted 요청에서 필요한 상태쌍만 원자적으로 쓰고, 세계 자원과 개인
  보상이 함께 실패/성공할 수 있게 한다. stale revision 거부, operation UUID 및 요청 hash로
  재시도 중복 지급/다른 요청을 동일 ID로 위장하는 행위 차단. 실제 자산/농사/채집/몬스터
  JSON의 의미 검증 및 권한별 reducer 실행은 서버에서 먼저 해야 한다. 이 범용 CAS가 클라이언트
  직접 저장 API가 되어서는 안 된다.
- 전용 스키마 11개 테이블 RLS 활성, 직접 권한 제거. `anon`, `authenticated` 및 서비스 역할도
  private 스키마·원본 테이블 직접 접근 금지. 5개 public RPC는 service_role만 실행 가능.
  SECURITY DEFINER search_path 빈 값, 완전 수식 private 테이블. production service key를
  브라우저에 보내지 말 것. 실제 호스트의 역할/소유자/기본 권한을 별도로 확인하고 전용 최소
  권한 서버 역할로 좁혀야 한다. readiness는 진입 전 공개 API가 아니라 관리자용 권한 검사:
  counts 9/15/4 활성일 때 provisioned=true, **gameReady 항상 false**. 공개 목록에 이름/로그인
  ID/계정 UUID/가입 자리/인원 정보를 추가하지 않는다.

## 실제 로컬 PostgreSQL 검수

프로젝트 의존성 없이 일회성 PGlite 0.6.4 설치:

```sh
npm install --prefix .local-only/db-pilot @electric-sql/pglite@0.6.4 --ignore-scripts --no-audit --no-fund
node tools/pilots/account-admission/postgres/check.mjs .local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js
```

실행한 검사: 실제 PostgreSQL WASM 엔진에 기존 001~008 원본 설치, 합성 생산/검수판 기존 프로필·
텃밭 sentinel 등록, 모든 private 기존 테이블의 JSON 스냅샷 보존, 11개 새 테이블 RLS/5개 RPC
실행 권한 검사, 합성 random salt/hash 길이만 가진 계정 9/15 등록, 6번째 자리 및 비회원/중복 계정
거절, 모든 회원 관계 확인, 최대 9개 실제 계정 점유, 지원 계정 타 월드 중복 차단 및 퇴장 후 전역
진척/개별 집 상태 보존, 두 계정의 동일 월드 공용 상태/서로 다른 집·재화, 타 월드 데이터 격리,
stale CAS/재전송/ID 위조, receipt insert 직전 강제 실패 롤백, lease 만료·폐기/세대, DB 종료·재열기,
기존 행 재검사. 모두 통과. auth/realtime 기존 마이그레이션의 외부 함수는 로컬 stub이며, 실제 호스트/
물리적 동시 DB 연결/사용자 브라우저/최종 게임 기능 검증은 아님. 합성 임시 DB는 검수 후 삭제.

## 출시 전 차단 항목

1. 운영 schema·권한·현실 무료 한도(용량/실시간/egress) 검증, 별도 승인된 롤백 가능한 데이터 매핑.
   기존 계정/게스트 저장은 건드리지 않았으므로 가져오기·중복 방지·리비전/건수·백업은 별도 승인.
2. 실제 로그인, 안정적 세션 발급/갱신/정지와 지속적인 rate limit; 원시 로그인 또는 토큰을 로그에
   저장하지 않고 전역 계정 동시성 정책 유지. 불필요한 RPC 결과·private roster 미노출.
3. 기존 4자리 API·게임 UI·공개 pose·카드/농사/채집/사냥·방 권한을 5자리+개인 계정으로 옮겨
   검증. 새 Supabase topic은 가입/lease뿐 아니라 **개별 패킷 발신자 자리**도 서버에서 인증해야 함.
   이 초안은 Realtime RLS를 추가하지 않는다. topic RLS만으로 발신자 조작을 막았다고 주장 금지.
4. 실제 별도 DB 연결의 경합·재시도·복구, 세션/receipt 보존·만료 정리(만료/재시도 보장 전에
   일괄 삭제 금지), 최대 크기·부하, 5/4/2 브라우저·모바일, 운영판 완전 검수 후 별도 배포 승인.
