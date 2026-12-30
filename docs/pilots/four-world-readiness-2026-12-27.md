# 4개 월드 / 5인 동기화 통합 준비도 (2026-12-27)
기준: #55 후보 71a7553, 운영 main f97d698. 로컬 코드와 테스트만 확인했다. 실제 계정, 운영 데이터, Vercel 설정, Supabase 마이그레이션 실행은 하지 않았다. [기존 4인 계약](../ops/four-player-verification.md)을 5인으로 확장하되 저장과 보안보다 먼저 활성화하지 않는다.

## 준비도
| 책임 | 현재 근거 | 4/5인·4월드 전환 차단점 |
| --- | --- | --- |
| 입장/계정 | tools/pilots/account-admission의 9계정, 15가입 관계, 개인 해시, 비인증 목록에 이름 없음, tests/account-admission-pilot | local1 합성 토큰, gameReady:false, 실제 계정 등록/영속 분산 제한/암호 회복/실제 월드 암호 추가 필요. 서비스에 이름·비밀번호 원문 공개 금지. |
| 세션/Realtime | 003 world lease 45초, 004 private JWT/RLS 30초, tests/world-membership, world-api, world-realtime, world-storage | 예전 개발 ID gang-park-park-min, hyoseon-hyerin에 한정. 0–3 자리; 새 4월드 및 4번 자리 지원 없음. 기존 공개 legacy 채널 그대로. |
| 프로필 | 001/002, legacy 4인 owner/visitor 두 물리행, tests/profile-api, profile-sync, guest-progress | profile role%2: 4번 자리가 0번/2번 저장에 별칭됨. 전역 account_id + 월드별 estate 키 새로 필요. 옛 4인 기록 자동 병합 금지. |
| 이동/모션 | src/world/talk/pair.ts isRole<4, src/app/session/admission.ts role=2/3만 guest, tests/pose-budget, pose-cadence | 4번 자리 profile/connect 누락. 모든 역할 배열·패킷 검증·방문자·펫·대화·동행·카드·택승을 펼쳐 검수. 모션과 결과는 별개. |
| 농지 | 002 공동 고정밭 legacy, 005 자유 공용, 006 정규 고정 장부 preview, tests/garden-api, garden-sync 및 farm tests | 새 월드 identity는 /api/common-farm에서 거부. 005/006 Kkuik 전용, 기존 작물/receipt 이관·보존과 격리된 월드 키 필요. |
| 개인 밭 표시 | /api/personal-farm projection, tests/personal farm observer 계열 | flag가 preview/production 허용이어도 실제 설정 확인 안 됨. member 거부, 네 seat/두 행에 의존. 소유권은 변경 금지, 공개 작물만. |
| 벌목/채집 | 007 preview scope singleton, api/resources의 real-catalog/receipt CAS, tests/resource-preview, shared-resource-client, shared-resources-actual | member 거부, 4자리, 본섬/원정 시드0, 클라이언트 저장 위치는 신뢰할 수 없음. 아래 local SQLite proof만 5자리/4월드/전역 자산 검증. |
| 사냥 | 008 preview singleton, roles 0–3, API/client pending receipt, tests/hunt-preview | new-world identity 거부, seed0, client-authored position. 월드/원정 시드별 HP/세대/부활/보상 원자성, 신뢰 이동, 물리 기기 검사 필요. |
| 집 동기화 | room-visit-grants, room-design-pilot, tests/room-visit-grants/room-sync-pilot | preview 한정, 명시적으로 new-world member 거부, 네 자리. 집 변경/동의/권한/캐시 분리. |
| 카드·메일·선물 | legacy archive 두 행, tests/online-cards, mail-privacy, mailbox | 새 계정별 사서함·world-scoped 카드, 5인 방, 권한과 외부 월드 접근 차단. 이메일/우편 보존/실시간 대화 단기 기록 분리. |
| 운영 | 001–008가 저장소에 있음 | SQL 파일 존재는 실제 DB 적용/설정/실기기 검증을 뜻하지 않는다. 003/004의 예전 ID와 005–008의 다른 키를 그대로 활성화하면 안 됨. |
원본 장호원 4인 저장의 별칭/소유자 대응을 확인하지 않고 새 ID에 자동 복사하지 않는다. DKRC=5, 장호원=4, 힐링=4, 복슬=2. 공용 월드 데이터는 월드 ID 별도; 지원/예진 전역 개인 자산은 계정 하나로 유지.

## 이번 검증: 독립 영속 합성 저장
- tools/pilots/account-admission/durable-*는 node:sqlite 전용 로컬 증명, 프로덕션에서 생성 거부. Supabase 대체 엔진이 아니며 API나 게임에서 참조되지 않는다.
- 합성 local1 토큰의 실제 가입 관계로 world/account/seat/nonce를 도출. 계정 단일 활성 월드 lease 45초를 **안전한 제안**으로 시험한다. 다른 월드 전환 시 먼저 해제/만료. 같은 계정 동시 다중 월드가 필요하면 별개 정책 검증. 로컬 해제는 nonce 만료까지 폐기, 기존 hosted JWT와 연동하지 않음.
- 기존 실제 고정 resource catalog와 resource-rules propose/redeem을 재사용한다. 5번째 장부는 이 격리 어댑터에만 추가. 공용 자원 세대·쿨다운 + 개인 전역 wood/miles/forage + 1회 receipt가 하나의 SQLite 트랜잭션에서 commit/rollback. 다른 월드의 같은 resource ID는 독립. poseFor는 신뢰된 합성 주입(네트워크 위치 증명이 아님).
- 기존 실계정 자산 스키마 전체가 아니다. 초깃값은 합성 wood=0, miles=0, axe=true. 개인 집/밭은 합성 house/field 값만, 실제 장식/작물 규칙 미연결. 이전 계정 sentinel 불변, 다른 연결/재개, 5/4/4/2 자리, 5번째 개인 보상, 동일 요청 재생, 경합 순서, 강제 실패 후 롤백, 위조/만료/타 월드 차단 검수.
- SQLite 직렬 트랜잭션/여러 연결은 실제 Supabase나 네 기기의 동시 브로드캐스트 증거가 아님. Postgres/PGlite는 현재 실행환경에 설치되어 있지 않아 새 패키지 설치하지 않았다. 별도 검수 환경에서 PostgreSQL 재검증 필요.

## 다음 순서 (중간 단계 운영 연결 금지)
1. 계정/가입 비밀 해시, 분산 원자 로그인 제한, 개인/월드 암호 선택 계약 확정. 외부에 가입 명단/인원 미노출, 본인 계정만 인증. 5인 프로토콜과 전세계 상태를 단일 자리 번호가 아니라 인증된 account_id + world_id로 식별한다.
2. PostgreSQL에 별도 v2 테이블 추가(기존 001–008 테이블 ALTER/DELETE 금지): private accounts, world_members(world_id,account_id,seat UNIQUE), scoped active sessions, global assets(account_id,revision), estate(world_id,account_id,revision), shared world/region/seed ledger, idempotency receipts(world/account/action/generation). 재전송 보존기간 설계; 레코드 크기·DB 비용 상한 측정. SQL 함수는 key+lease/identity 검증, DB clock, 고정 lock 순서, 원자적 다중행 CAS, RLS/revoke. production write는 초기 금지.
3. 기존 저장의 필드별 global vs estate vs shared 분류, read-only 이관 계획(역할별 mapping은 사용자 확인 후), 백업 원본 보존, revision/receipt/합계/개수/해시 대조, 재실행 idempotent, 롤백. 구·신 저장에 동시에 임의 쓰기 금지.
4. 새 API/클라이언트 경계에서 5인 role/pose/appearance/room/yard/school/card/fishing/mount/travel 전체 검증. 우선 합성 2/4/5 세션과 4월드 격리, 그 다음 신뢰 위치 기반 실제 농지/채집/사냥/집 승인. 실패 시 개인 보상 지급 금지; 비공개 번들 인증 유지. 기존 legacy 기능은 차단하지 않는다.
5. 실제 preview Postgres를 변경하려면 별도 승인, 테스트 DB/합성 계정만. 5대 가능하면 물리 기기와 PC/mobile 실제 브라우저, 교차 월드 방문, 재접속/중복 요청/동시 수확/사냥/낚시/카드/우편, 무료 한도 측정. 최종 전체 검수 한 번, 운영 DB/배포/활성화 승인. 비용과 권한 안전 전까지 기존 운영 그대로.
