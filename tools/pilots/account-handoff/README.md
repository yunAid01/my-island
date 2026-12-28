# 검수판 계정 입장부터 서버 확정 이동까지

모든 새 경로는 기본적으로 닫혀 있다. 기존 운영 입장·저장·렌더러와 분리한다. 이 후보에는 실제 공급자 검수 권한을 부여하거나 외부 DB에 접속하는 도구가 없다.

로컬 일반 게임의 별도 [정원별 원정·공동 사냥 검수](voyage.md)는 메모리 DB와 루프백만 사용한다. 아래 호스팅 검수판의 권한이나 예산은 유지한다.

## 확인한 연결

- 공개 `web/island-loader.js`는 네 월드 선택과 기존 입장을 유지한다. 새 검수 화면은 서버가 정확한 커밋과 설정, SQL 검수 창을 승인했을 때만 `server-hints-v1`을 받는다. 기존 계정 확인 모드는 안내 후 세션을 반환한다.
- 검수 화면은 같은 로그인 세션으로 `/api/profile`의 `load-existing`과 `/api/world`의 `account-renderer`를 호출한다. 기존 기록 없는 경우 생성하지 않는다. 모듈 응답은 비공개·캐시 금지이며 브라우저의 임시 모듈 URL은 즉시 해제한다. 확인 실패, 종료, 탭 이탈은 세션 반환 경로를 공유한다. 계정 토큰을 기존 게임에 넘기지 않는다.
- 비공개 모듈의 `openScene`은 기존 `accountWorldScene`의 본섬과 플레이어 모델을 사용한다. 기존 공개 위치 전송기의 ACK나 퀘스트·아이템 쓰기를 대신하지 않는다. 스냅샷에는 권한이 확인된 좌석, 세대, 리비전과 위치만 포함된다. 개인 외형·장비를 상대에게 보내거나 실제 집 안에 들어가는 동작은 포함하지 않는다.
- 시작 시 서버 확정 좌표, 첫 스냅샷, 모든 읽기 전용 채널 구독 확인을 기다린다. 이동 묶음의 HTTP 응답에서 순서와 체크포인트 리비전이 각각 하나 증가해야 한다. 메시지에는 서명된 짧은 만료와 리비전만 담고 위치는 인증된 조회로만 읽는다. 소켓 메시지는 이동 성공의 근거가 될 수 없다. 마지막 화면에는 현재성 기한이 지난 위치를 ‘최근 위치’로 구분한다. 직접 발신과 연결 실패 시 자동 재접속을 막는다.
- 일반 브라우저는 서버 RPC를 선택하지 못한다. `server/account-scene/preview.mjs`가 이동 시작과 묶음만 허용하며 자산 변경, 월드 전환, 임의 좌표를 전달하지 않는다. 기존 실시간·상대 조회 분기로 우회하지 않는다. 로컬 검수판의 1.1초 조회 루프는 이 경로에서 사용하지 않는다.

## 집중 검사

```sh
node --experimental-strip-types tools/pilots/account-handoff/check.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types tools/pilots/account-handoff/worlds-check.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types tools/pilots/account-handoff/db-check.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types --test tests/account-scene-preview.test.mjs tests/account-renderer-preview.test.mjs
```

첫 검사는 기존 로그인 HTML과 로더, 실제 빌드한 비공개 모듈, 임시 PGlite, 독립 Chrome 두 창, 루프백 소켓을 사용한다. 원격 설정과 HTTP 진입부는 로컬 의존성으로 교체한다. 실제 공급자 REST 발신은 메모리에서 모의한다. 프레임 요청만 1.2초 간격으로 줄인다. 정상 입장 외에 기존 확인 화면, 기록 거부, 서명된 알림 직후 다음 기준 조회 전 위치 갱신, 실제 상대 모델 좌표와 서버 리비전 일치, 종료와 연결 단절을 검증한다. 세 번째 검사는 별도 메모리 DB에서 아래 SQL과 거부 사례를 검증한다.

네 월드 검사는 `worlds-check.mjs`에서 로컬 합성 계정과 가상 전송을 사용해 좌석을 넓힌다. 운영 및 호스팅된 검수판은 이 설정을 받지 않는다. 먼저 각 월드 한 명씩 동시 입장해 다른 월드와의 격리, 중복 접속 및 비회원 거부를 확인한다. 별도 메모리 DB에서 DKRC 5명, 장호원 4명, 힐링 4명, 복슬 2명씩 정원을 채운다. 처음 권한을 받은 한 명을 보내는 사람으로 고르고 나머지 창에서 확정 위치가 실제 모델까지 반영되는지 대조한다. 마지막 인자에 `isolated`, `dkrc`, `janghowon`, `healing`, `boksul` 중 하나를 지정해 해당 조건만 검사할 수 있다. 이 결과만으로 모든 방향의 동시 이동, 장시간 유지, 실제 공급자 권한이나 본 게임 저장을 보장하지 않는다.

## 승인할 DB 변경 범위

대상은 검수 프로젝트 `mlmbhuvndgqysjeqlehm`뿐이다. 모든 SQL은 로컬 검토 초안이다. [오프라인 구성기](closed-plan.mjs)의 `fullPlan.install`, `verify`, `revert`는 ROLLBACK으로 끝난다. 기존 계정 검수 설치와 로그인 함수 수정이 완료된 상태를 전제로 한다.

1. [기존 단독 정책](../account-server-hints/boundary/README.md)을 추가 설치하지 않는다. 같은 이름이 이미 있으면 전체 설치가 중단된다. 단독 정책이 시험된 경우 그 정책의 소유 표식과 본문을 확인해 승인된 복구를 마친 뒤 진행한다.
2. 클러스터 지문, 사용자·저장·트래픽·세션이 비어 있음, 검수 키 1개와 빈 공유 월드 4개, 권한·함수·RLS, 닫힌 실시간 상태를 잠금 아래 검사한다. 제안은 이동 체크포인트, 사용량 가드, 서버 발신 게이트와 일회성 예약 테이블 4개를 추가한다. 기존 이동 초안에서 도메인 작업 RPC와 자산 쓰기는 제외한다.
3. 이동 읽기·쓰기, 상대 조회, 사용량 상태·예약·검사, 서버 발신 예약·확인과 [검수 창 접근](scene-access.sql)을 위한 함수 11개를 추가한다. 기존 실시간 권한 판정 함수 하나를 서버 발신 전용으로 교체하고 브라우저의 v2 직접 INSERT 차단 정책 한 개를 설치한다. 설치로 어떤 게이트도 열리지 않는다.
4. 승인 후 설치 롤백 → 동일 변경만 확정 → 별도 verify 순으로 진행한다. 검수 창에는 정확한 9계정·15가입·15집, 한 합성 세트, 지정된 세 좌석, 미변경 자산·집, 신선한 무료 예산이 필요하다. 승인된 실행 전에는 어떤 키나 플래그도 바꾸지 않는다.
5. 실패하면 신규 발급·발신·이동을 중단하고 실시간·발신·할당량 게이트를 닫는다. 세션을 반환하고 예약·권한·제한 창 만료를 기다린다. [기존 일회성 세트](../account-admission/stage/estates/README.md)와 정확히 일치할 때만 비활성화와 정리 롤백을 거쳐 해당 세트만 정리한다. 복구는 설치 표식·정책·함수 해시·빈 상태가 모두 일치해야 하며, 추가 객체만 제거하고 기존 판정 함수를 복원한다. CASCADE를 사용하지 않는다. 지출 카운터가 남으면 자동으로 초기화하지 않는다. 게이트를 닫은 상태로 수치를 보존하고 별도 검토 및 승인을 거쳐야 복구할 수 있다.

## 프리뷰 설정 목록

Vercel 환경 변수 목록에서 대상 프로젝트와 Preview 및 정확한 브랜치 범위를 대조하고 **이름과 존재 여부만** 기록한다. 값 보기, 복사, 환경 내려받기, 전체 환경 출력은 사용하지 않는다. 이름이 있더라도 호환성이나 실검증을 뜻하지 않는다.

| 용도 | 이름 |
|---|---|
| Vercel 기본 정보 | `VERCEL`, `VERCEL_ENV`, `VERCEL_GIT_COMMIT_SHA` |
| 검수판 고정 | `ISLAND_ACCOUNT_SCENE_PREVIEW`, `ISLAND_ACCOUNT_SCENE_SHA` |
| 계정 및 프록시 확인 | `ISLAND_ACCOUNT_PREVIEW`, `ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY`, `ISLAND_ACCOUNT_PREVIEW_URL` |
| 서버 전용 | `ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY`, `ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY`, `ISLAND_ACCOUNT_REALTIME_JWT_SECRET`, `ISLAND_ACCOUNT_HINT_SIGNER_PKCS8` |
| 공개 검증 자료 | `ISLAND_ACCOUNT_SCENE_PUBLISHABLE_KEY`, 서버에서 독립 P-256 서명키로부터 만든 공개 JWK |
| 비공개 번들 | `ISLAND_ACCOUNT_RENDERER_PREVIEW`, `ISLAND_ACCOUNT_RENDERER_ADAPTER_PROVEN` |
| 실제 공급자 검증 | `ISLAND_ACCOUNT_REALTIME_PREVIEW`, `ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN`, `ISLAND_ACCOUNT_QUOTA_PROVIDER_VERIFIED` |
| 서버 이동·발신 | `ISLAND_ACCOUNT_CHECKPOINT_PILOT`, `ISLAND_ACCOUNT_BATCH_MOVEMENT_PILOT`, `ISLAND_ACCOUNT_CHECKPOINT_PROOF_PILOT`, `ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT`, `ISLAND_ACCOUNT_QUOTA_PILOT`, `ISLAND_ACCOUNT_SERVER_HINT_PILOT` |

서명키는 별도 P-256 PKCS#8 DER의 base64 형식이다. 기존 저장·계정·JWT 키와 공유하지 않는다. 합성 전용 로컬 옵션 `ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT`은 호스팅 환경에서 허용하지 않는다. 공급자 검증 증거 없이 PROVEN 또는 VERIFIED를 켜서 검증을 시작하지 않는다.

## 실제 공급자 단계

이 후보 자체는 공급자 증거가 생긴 뒤의 프리뷰다. 먼저 별도 승인된 운영자 전용 경로에서 [검수 순서와 중단 조건](../account-server-hints/boundary/README.md)을 따른다. 아직 그 경로의 실제 공급자 연결을 검증하지 않았다. 과거 사용량으로 실행을 허용하지 않는다.

- 조직 전체의 무료 한도, 집계 시각, 초기화 시각, 운영 예상 사용량과 지연분을 확인한다. 잔여량에서 운영분·지연분과 검수 40건을 뺀 뒤 여유 100,000건 이상을 유지한다. 관측 시작 후 10분 이내에 종료하며 실제 초기화 시각을 넘기지 않는다. 수치가 불명확하면 중단한다.
- DKRC 두 명과 장호원 한 명만 참여한다. 발급 6회, 권한 검사 배정 30건, 조회 10회, 이동 예약 8회, 메시지 배정 총 40건을 넘기지 않는다. 시작도 이동 예약을 소비한다. 정원으로 선차감하며 실패 시 환불하거나 재시도하지 않는다. 실제 공급자 계량과 예약 수치는 다를 수 있다.
- 비공개 채널 가입 및 다른 월드 거부, 직접 쓰기 거부, 서버 발신 1회와 같은 월드만 재조회, 유실 후 기준 조회, 반환·만료 후 차단, 한도 차단을 검증한다. 종료 직후와 한 시간 뒤 사용량을 대조한다. 별도 검수 창과 승인 없이 이 프리뷰나 운영을 열지 않는다.
