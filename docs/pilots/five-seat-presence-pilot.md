# 5인 독립 월드 공개 위치/행동 프로토콜 — 로컬 전용

이 시안은 `four-world-accounts-pilot.md`의 실제 요구 명단(9명, 15월드 가입 관계)을 그대로 사용한다. DKRC 5자리, 장호원 4자리, 힐링 4자리, 복슬 2자리의 합성 계정으로만 시험했다. `api/`, 실제 게임 진입, 기존 역할 0~3, 저장 DB, 실제 Supabase 연결은 **전혀 수정하지 않았다**. 5번째 자리는 아직 게임에서 조작할 수 없으며 모든 catalog의 gameReady는 false다.

## 합성 프로토콜

- `tools/pilots/account-admission/presence.mjs`: 기존 local1 HMAC 세션을 서버 측에서 재검증하고 가입 관계로 world/seat를 결정한다. 클라이언트 패킷에 계정이나 역할을 쓰지 않는다. 월드+자리별 45초 lease, 중복 기기 점유 거부, 같은 살아 있는 세션만 갱신, 만료·퇴장한 토큰 nonce 재사용 거부, 다시 로그인 시 세대 번호 증가. 만료 전에 갱신(권장 15초); 유효 토큰 만료보다 긴 lease는 금지.
- `public-pose.mjs`: 기존 순수 readPose/publicPose 값 검사를 좌석 독립 필드에만 재사용한다. 기존 0/1 짝짓기 타입, 2/3 손님 권한을 재사용하지 않는다. 역할·가정 장식·농지·개인 재화·펫 소유권·그룹 행동·우편과 같은 데이터는 이 패킷에 넣을 수 없다. 위치, 얼굴/옷, 공개 낚시·작업 동작, 도시/공원·탈것 표시만 입력 검증한다. 채팅/낚시 결과/몬스터 체력/농사 결과는 별도 실제 서버 업무다.
- `claim(header)`, `renew(header)`, `release(header)`, `publish(header,{serial,body})`, `snapshot(header)`. snapshot은 요청 토큰 월드의 살아 있는 다른 자리만 돌려주고 역할/세대/serial/body를 복사한다. 다른 월드 토큰으로 임의 월드나 역할을 지정하는 인자는 없다. 8.5초 초과 위치만 숨긴다. 재사용에 실패했거나 유효하지 않은 패킷은 serial을 소모하지 않는다.
- 동일 동작은 500ms 간격, 새 공개 동작은 최소 90ms부터 허용한다. 동일 월드 수신자에게만 전달할 가정으로 5/4/4/2 동시 자리의 이론량은 122 이벤트/초(보낸 1회+수신자 전달, 2Hz), 실제 측정/무료 쿼터 검증이 아니다. 같은 전역 계정이 여러 월드에 동시에 들어가는 15자리 스트레스 시나리오는 **가상 부하 상한**이며 실제 계정의 동시 세션 정책은 별도 영속 계정 계약에서 정해야 한다.
- 메모리 Map은 여러 서버/서버 재시작/네트워크와 멀티 클라이언트 경쟁을 보장하지 못한다. 누구나 접근 가능한 데모 HTTP/웹소켓 경로로 붙이지 않는다. 프로덕션 환경에서 생성 차단.

## 실제 게임 5인 전환의 미해결 경계

| 범위 | 현재 막힌 원인 및 필요한 다음 작업 |
| --- | --- |
| 입장/세션 | server/world-membership.js의 과거 3월드, w1 역할 숫자 0~3, 기존 SQL/RPC/Realtime RLS와 연결. 신규 계정/가입 관계/lease는 별도 DB 구조와 원자 갱신, 실제 인증/역할 스푸핑 방어 필요. |
| 실시간 조립 | src/render/online/live.ts는 connect의 isRole 및 roles=[0,1,2,3], private pair role^1 및 세션 local nonce. private broadcast topic만 신뢰하면 한 참가자가 다른 자리의 payload를 흉내 낼 수 있으므로 서버에서 실제 발신자와 역할을 바인딩해야 한다. 5인 client adapter, 보간, reconnect, 지도/주민 표시를 실제 5브라우저로 검수. |
| 공개 행동 | src/world/talk/pair.ts의 역할 검사/owner pair 필드, hammerTarget, trip, carpool, fair/table, 펫/유치원 role%2. 이 합성 프로토콜은 위치/개별 모션만 처리한다. |
| 집/텃밭/자원/상점 | 실제 4인 fixed garden, 기존 profile 2자리 구조, 우편, 공동 밭/채집 권한, 광산/몬스터의 공유 결과. 계정 재화+월드별 자원/소유권의 영속 권한과 원자 CAS, 기존 행 무손실 매핑 필요. |
| 그룹 플레이 | 기존 카드·보드게임 4자리 제한 자체는 규칙일 수 있으므로 월드 입장 인원과 분리하고 5번째 관전자/대기자를 설계. 여행/탑승 인원 검증·재접속 상태·좌석 미배정 검수. |
| 배포 | 실제 5인/4인/2인 별도 월드, 서로 보지 못해야 하는 데이터, 세션 만료/재전송/서버 재시작, 모바일, 무료 서버 한도와 실제 환경 검수. 현재 시안은 배포 승인이나 hosted 테스트가 아니다. |

검수: `node --experimental-strip-types --test tests/five-seat-presence-pilot.test.mjs tests/world-membership.test.mjs tests/world-realtime.test.mjs tests/account-admission-pilot.test.mjs`. 기존 4자리 API·토큰은 바뀌지 않았다.
