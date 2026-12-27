# 계정 월드 공동 사냥 (로컬 전용)

기존 Kkuik 4인 사냥/농사/API는 그대로 유지한다. 새 reducer 및 adapter는 /api/hunt에서 호출하지 않으며 preview 환경과 별도 플래그를 모두 요구한다. 실제 계정·DB·비밀키를 설정하지 않는다.

- accountHuntPilot은 verifyAccountPreview(header, config, now)와 accountPreviewRpc(config)를 주입받아 사용한다. read/commit RPC는 활성 계정 lease를 강제한다. read가 돌려주는 정식 accountId/worldId/role을 서명과 비교한다.
- validateProfile은 joinAccountProfile(assets, estate, accountWireSlot(role)) !== null로 연결한다. 기존 마이그레이션과 저장 기본값을 건드리지 않는다. position은 인증된 **서버 측 이동 위치**가 필요하다. 실제 프레임 브로드캐스트, 클라이언트 저장 위치의 재사용은 허용하지 않는다. 이 공급자가 없어 라이브 경로는 아직 연결하지 않는다.
- 몬스터 생명·세대·기여자는 월드 전체 ledger에, 진행 순번·보상 대기는 계정 UUID별로 기록한다(월드별 2~5석). 같은 월드 참가자에게 같은 체력/세대를 보여주되 타인의 보상/계정 UUID는 반환하지 않는다.
- 사망 시 기존 몬스터 보상 규칙 및 서버 HMAC으로 기여자 전원의 보상을 결정한다. 보상은 월드의 개인 대기 ledger로 보존한다. 각 계정이 자신의 대기 내역을 수령할 때 동일 트랜잭션으로 월드 ledger와 글로벌 마일/장비를 변경한다. 다른 계정의 자산이나 현지 집/밭은 변경하지 않는다. 재접속/중복 요청은 한 번만 반영하고 기존 세대 재요청은 최신 HP로 응답한다.
- 기존 SQL CAS의 제약 때문에 공격마다 장비 snapshot의 revision도 검사하도록 변경 없는 자산 state를 같은 commit에 넣는다. revision 증가 비용을 없애려면 향후 atomic assert-only 지원을 추가해야 한다(이 파일럿에서는 저장 규격을 변경하지 않음).

실제 5인 클라이언트, 이동 권위 소스, 전투 UI, 실서비스 DB migration이 별도 검수될 때까지 비활성화한다.

## 검수

빠른 합성 테스트는 tests/account-hunt-pilot.test.mjs를 실행한다. 실제 로컬 PostgreSQL(PGlite) SQL draft 검수는 tools/pilots/account-hunt/postgres-check.mjs를 사용한다. 첫 인수는 기존 PGlite 모듈 경로, 선택 인수 두 개는 통합 전 프로필/인증 작업 폴더다. 통합 뒤 경로는 현재 저장소가 기본값이다. 네트워크 fetch는 전체를 로컬 DB 호출로 가로채며 실제 계정 자료나 원격 DB를 사용하지 않는다. 5개 signed lease로 동시 공격 및 수령, CAS 경쟁, 타 월드 독립, 이동 전후 글로벌 마일/장비 보존, 폐기 lease 거절을 검증했다.
