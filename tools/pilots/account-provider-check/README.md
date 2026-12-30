# 검수 프로젝트 전용 3인 실시간 연결 검사

[기존 검수판](../account-handoff/README.md)은 공급자 검증 뒤에 열리는 경로다. 이 도구는 신뢰할 수 있는 운영자 컴퓨터에서 직접 실행한다. 로컬 서버를 띄우지 않고 계정·이동 판정과 서명은 Node 프로세스 안에서만 처리한다. 공개 API, 기존 브라우저, 환경 변수나 배포물을 변경하지 않는다. 검증 완료 표시를 미리 요구하지 않는다.

검수 대상은 **my-island-preview** (`mlmbhuvndgqysjeqlehm`) 하나다. 호출 주소를 인자로 받지 않는다. 실행 전후에 호스팅 환경용 PROVEN, VERIFIED, 합성 모드를 사용하지 않는다. 출력 `ok`는 이 도구가 확인한 연결 과정과 종료만 의미한다. 게임 준비, 실제 플레이 화면, 5인 동시 접속, 청구 반영 완료를 뜻하지 않는다.

## 한 번에 확인할 승인 범위

- 기존 폐쇄 설치안과 3인 시험 범위에 **임시 서비스 전용 함수 1개**를 추가한다. 새 함수는 정확한 합성 세트와 신선한 예산으로 한 번만 시작하고, 닫거나 종료 여부를 확인한다. 시험 뒤 이 함수를 제거한다. 익명·일반 사용자 실행 권한, 계정 삭제, 저장 변경, 임의 SQL 실행, 잔액 재충전 권한은 부여하지 않는다. 신규 스키마를 자동 배포하지 않는다.
- 합성 계정 9개와 가입·집 각 15개를 지정한 빈 검수 DB에만 일시 준비하고, DKRC 좌석 0·1과 장호원 좌석 2만 사용한 뒤 동일 세트만 정리한다. 이전 검수의 계정이나 암호는 재사용하지 않는다. 세 계정만 생성하면 기존 입장 판정이 닫힌다.
- [검수 프로젝트 Realtime 설정](https://supabase.com/dashboard/project/mlmbhuvndgqysjeqlehm/realtime/settings)에서 공개 채널 허용을 끄는 작업과 시험 후 유지 또는 복구 범위를 정한다. 설정 저장은 해당 프로젝트의 접속을 끊는다. 테스트 전 다른 검수 사용자·외부 소비자가 없는 시간을 확인한다. 코드의 기존 일반 연결은 운영과 이전 프리뷰 모두 별도 프로젝트를 사용한다. [기존 연결](../../../src/render/online/live.ts)은 월드 여부에 따라 공개 채널도 쓴다. 운영 프로젝트에서 이 옵션을 변경하지 않는다. [검수 연결](../../../src/app/network/account-realtime-transport.mjs)은 비공개 가입을 요청한다. 저장소 밖 사용처는 이 코드로 확인할 수 없다. [공식 설정 설명](https://supabase.com/docs/guides/realtime/settings)
- 운영자가 이미 보유한 검수용 자료의 일시적 사용을 확인한다. 별도 키 발급·가져오기·회전, 운영 설정, Vercel 설정 변경, 푸시, 배포, 결제는 이 절차에 포함하지 않는다. 기존 호환 자료가 없으면 설치 전에 중단한다.

## UI와 인증 자료

1. Supabase에서 프로젝트 이름과 참조를 모두 확인한다. Realtime의 연결 현황에서 다른 사용자가 있으면 보류한다. 해당 설정 변경 승인 후 Realtime 서비스는 켜 둔 상태에서 **Allow public access to channels**만 끄고 저장한다. 새 화면에서 해제 상태를 재확인한다. 실행 도구는 빈 공개 채널 하나의 가입이 명시적으로 거절되는지 먼저 확인한다. 이 단계에서 메시지나 JWT를 보내지 않는다. 공개 가입 성공·응답 불명·시간 초과는 즉시 중지한다.
2. Project Settings의 API Keys와 JWT Keys에서 검수 프로젝트에 필요한 키 종류, 서명 알고리즘, 활성 상태와 운영자 보관 여부만 확인한다. 값을 펼치거나 채팅에 입력하지 않는다. [API 키 구분](https://supabase.com/docs/guides/getting-started/api-keys), [서명키 관리](https://supabase.com/docs/guides/auth/signing-keys), [자체 발급 JWT](https://supabase.com/docs/guides/auth/jwts)
3. 아래 이름은 격리된 운영자 프로세스에만 기존 보안 저장소를 통해 일시 제공한다. 명령 인자, 환경 파일, 셸 기록, 저장소, 웹 브라우저, SQL 문, Vercel 환경 내려받기를 사용하지 않는다. 계정 로그인 서명키는 이 도구에 필요 없다. 현재 검수판의 이름이 등록돼 있어도 로컬에서 안전하게 사용할 수 있는지는 별도로 확인한다.

| 필요 자료 | 운영자 프로세스의 변수 이름과 조건 |
|---|---|
| 검수 프로젝트의 서버 키 | `ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY`를 RPC와 정상 서버 발신의 apikey 헤더에만 사용한다. |
| 검수 프로젝트의 공개 연결 키 | `ISLAND_ACCOUNT_SCENE_PUBLISHABLE_KEY`를 실시간 연결과 일반 권한 거부 확인에만 쓴다. |
| 독립 이동 알림 서명키 | `ISLAND_ACCOUNT_HINT_SIGNER_PKCS8`에 기존 P-256 PKCS#8 DER base64를 사용한다. 다른 서명키와 공유하지 않는다. |
| JWT 방식 A | 프로젝트가 이미 신뢰하고 운영자 보관소에 있는 가져온 ES256 서명키를 `ISLAND_OPERATOR_JWT_PKCS8`에, 일치하는 식별자를 `ISLAND_OPERATOR_JWT_KID`에 제공한다. Supabase에서 자체 생성한 비공개 키를 추출할 수 있다고 가정하지 않는다. |
| JWT 방식 B | 호환이 확인된 기존 HS256 방식만 `ISLAND_ACCOUNT_REALTIME_JWT_SECRET`을 사용한다. 공개 키나 서버 API 키를 이 자리에 넣지 않는다. 두 가지 JWT 방식을 동시에 지정할 수 없다. |

검수판 후보의 [기존 발급 구현](../../../server/account-realtime-preview.js)은 HS256 전용이다. ES256으로 운영자 시험을 통과해도 해당 프리뷰의 JWT 호환성은 별도로 검토해야 한다. 발급은 검수 DB에서 확인한 좌석·월드·세대·만료·발급 ID만 허용하며, JWT는 최장 20초다. [공급자 인증 검사](https://github.com/supabase/realtime/blob/main/lib/realtime_web/channels/auth/channels_authorization.ex)

## 승인 후 준비

Windows에서는 [전용 실행 도우미](windows.ps1)가 키 없이 먼저 합성 검수 자료를 준비한다. 아래 prepare 명령을 따로 실행하지 않는다. 현재 사용자만 접근할 수 있는 LocalAppData의 이번 IslandStage 디렉터리 아래 trial 폴더를 사용한다.

정책·SQL·예산 확인 후 같은 창에 START를 입력한다. 먼저 로컬에서 대상·합성 세트·남은 시간·이미 실행했는지 여부를 확인한다. 이 검사는 네트워크에 연결하거나 시작 기록을 남기지 않는다. 준비가 끝나지 않았으면 키를 묻지 않고 대기한다.

화면 공유와 클립보드 동기화를 확인한 뒤 PowerShell 숨김 입력란에 검수판의 공개 키, 서버 키, 기존 HS256 서명 자료를 차례로 입력한다. 채팅·파일·명령 인자에 적지 않는다. **세 번째 입력의 Enter로 한 번 실행한다.** 실행 직전 예산과 사용 여부를 다시 검사한다. 독립적인 P-256 이동 알림 서명키와 입력값은 프로세스 메모리에서만 취급한다. 키를 교체하거나 배포 설정을 바꾸지 않는다. 종료할 때 임시 자료 정리와 공개 채널 원상 복구를 확인한다.

Node 22.20 이상에서 저장소 루트를 기준으로 실행한다. 아래 경로는 사전에 접근 권한을 확인한 비동기화 개인 디스크의 새 폴더 절대 경로로 바꾼다. Windows에서는 상위 폴더의 개인 ACL을 먼저 확인한다. 디버그 출력과 원격 디버깅을 사용하지 않는다. 준비 명령은 실제 연결 없이 새 일회성 세트와 SQL 파일만 작성한다. 임시 암호가 있는 manifest와 검증용 SQL을 공유하거나 공개 쿼리 기록에 남기지 않는다.

```sh
node --experimental-strip-types tools/pilots/account-provider-check/run.mjs prepare mlmbhuvndgqysjeqlehm "<private-absolute-directory>"
```

인증된 전용 관리자 연결에서 각 파일 전체를 실행한다. SQL은 모두 기본 ROLLBACK이다. 변경 단계마다 먼저 롤백 결과를 확인하고 승인된 파일의 맨 마지막 ROLLBACK만 COMMIT으로 바꿔 실행한다. 별도 연결에서 검증 파일을 실행한다. 예상과 다르면 즉시 중지하고 원문·개인 행을 출력하지 않는다.

| 단계 | 변경 파일 | 별도 확인 |
|---|---|---|
| 초기 상태 | 없음 | `empty.sql`에서 검수 키 1개, 빈 월드 4개, 사용자·세션·트래픽 0, 준비·실시간 비활성 |
| 닫힌 설치 | `install.sql` 한 번 | `verify.sql`로 객체·권한·정책·함수 일치와 게이트 닫힘 확인. 이미 설치됐다면 verify만 사용. 단독 정책과 겹쳐 설치 금지 |
| 합성 세트 | `seed.sql` | `seeded.sql`에서 계정 9개, 가입과 집이 5·4·4·2개씩, 비활성 |
| 로그인 준비 | `enable.sql` | `ready.sql`에서 활성 9·15·4, 점유와 세션 0 |
| 일회성 제어 | `arm.sql` | `armed.sql`로 정확한 함수 본문과 권한, 남은 시간, 실시간 닫힘 확인. 15분 안에 시작하고 종료한다. |

## 이전 실행을 보존하는 일회성 절차

첫 검수에서 이동 두 번째 예약 전에 중단된 경우에만 사용한다. 기본 설치와 검수 창은 사용량이 남은 상태에서 계속 거부된다. 이 절차는 별도 변경 승인이 있어야 한다. 로컬 도우미는 파일만 작성하며 자동 실행하지 않는다.

1. 종료 한 시간 뒤 조직 사용량을 다시 확인한다. 공개 채널 복구, 임시 제어 함수 제거 및 `empty.sql` 확인이 먼저다. 집계 지연, 운영 예상 사용량과 10만 건 여유를 포함한 다음 시험 예산을 별도로 확인한다.
2. `archive.sql`은 첫 실행 종료 시각, 마감, 4회 조회·5회 이동·3회 발급·14건 권한·24건 예약 및 기존 한도를 대조한다. 지문·역할·정책·빈 데이터·닫힌 게이트가 일치해야 한다. 전용 비공개 스키마 `island_probe_history`에 테이블 한 개를 만들고 원장 한 행 전체를 원본과 대조한 뒤 현재 할당만 닫힌 초기 상태로 바꾼다. 서비스 역할을 포함해 앱에서는 과거 원장을 읽거나 갱신할 수 없다. 같은 보관소가 있으면 재실행이 거부된다.
3. 기본 롤백 결과가 보관 24·현재 0·열림 두 항목 false일 때만 별도 승인한 변경을 확정한다. 별도 연결로 `archived.sql`과 `verify.sql`을 확인한다. 이후에도 합성 세트 준비, 공개 채널 변경과 시험 시작은 각각 원래의 승인과 최신 예산이 필요하다.
4. 새 검수를 열기 전 취소한다면 임시 함수와 합성 세트를 먼저 정리한다. `restore.sql`은 새 시험의 기한·관측·지출이 모두 없을 때만 닫힌 상태를 과거 원장으로 되돌린다. 복구 후 보관 24·현재 24, 게이트 비활성 및 `empty.sql`을 확인한다. 보관소는 유지한다. 새 시험을 시작한 뒤에는 복구로 새 지출 기록을 덮을 수 없다. 정리 절차만 진행한다.

## 한 번 실행

Supabase 조직 전체 Usage의 Free 한도, 초기화 시각, 메시지 외 연결·로그·전송량·DB와 Vercel 팀 Hobby 여유를 새로 확인한다. 생성된 `usage.json`에서 프로젝트를 유지하고 비공개 전용·사용자 격리·무료 조건을 확인한 경우에만 `privateOnly`, `isolated`, `free`, `hobby`를 true로 기록한다. 관측 시각 `observed`와 실제 초기화 시각 `reset`은 UTC Unix 밀리초 정수다. 표시 잔여 메시지 `remaining`에서 운영 예상량 `forecast`와 아직 반영되지 않은 지연분 `delayed`를 뺀 수가 100,040건 이상이어야 한다. 불명확한 수치에 임의로 0을 쓰지 않는다. 관측 후 10분, 초기화, 제어 함수 준비 후 15분 중 가장 이른 시각 전에 종료한다.

```sh
node --experimental-strip-types tools/pilots/account-provider-check/run.mjs run-once mlmbhuvndgqysjeqlehm "<same-private-absolute-directory>"
```

- `started.json`을 한 번만 만든다. 승인된 세트별로 DB 시작도 한 번뿐이다. 자동 재접속·전송 재시도가 없다. 실제 권한 거부와 네트워크 실패를 구분한다. 임시 SQL 함수는 관측 시각과 예산을 확인하고 해당 검수 기간에만 게이트를 연다. SQL의 verified-preview는 할당 방식 이름이다. 외부 공급자 검증 완료 플래그를 설정하지 않는다.
- 세 합성 암호와 회원 ID를 확인한 뒤 세션과 점유를 생성한다. 기존 자산·집만 읽고 이동 이외의 쓰기 RPC를 사용하지 않는다. 가입 확인은 공개 1회와 비공개 6회 이내다. 권한 발급 3회, 권한 검사 배정 14건, 조회 5회, 이동 예약 6회, 메시지 29건을 한도로 둔다. 시작 3회에 14건, 쓰기 거부 시험에 5건, 이동 두 번에 각 5건을 선차감한다. 승인된 40건 중 여유 11건은 추가 실행에 사용하지 않는다. 실제 공급자 계량은 별도다.
- [WebSocket 규격](https://supabase.com/docs/guides/realtime/protocol)에 따라 공개 가입 거부와 비공개 가입, 타 월드 가입 거부를 확인한다. 일반 권한으로 자기 채널에 고정된 무해한 거부 확인 요청을 한 번만 한다. [공식 응답 매핑](https://github.com/supabase/realtime/blob/main/lib/realtime_web/broadcast_http_errors.ex)에 맞는 403과 Unauthorized 메시지가 모두 필요하다. 허용되면 즉시 중단한다. 서버만 [비공개 Broadcast REST](https://supabase.com/docs/guides/realtime/broadcast)로 서명된 알림을 한 번 발신한다. [수락 응답](https://github.com/supabase/realtime/blob/main/lib/realtime_web/controllers/broadcast_single_controller.ex)과 같은 월드의 실제 수신, 서명, 재조회 결과, 타 월드 격리, 같은 예약의 재사용 거부, 두 번째 알림을 생략한 뒤 기준 조회 복구, 한도 차단을 각각 확인한다.
- 반환·만료 확인은 새 소켓에서 수행한다. [기존 연결의 권한 캐시](https://supabase.com/docs/guides/realtime/authorization)까지 즉시 무효화됐다고 판단하지 않는다. 예상하지 못한 응답·시간 초과·연결 해제는 실패다. `result.json`에는 단계, 성공 여부, 합계와 재확인 시각만 남긴다.

최초 위치 대조 뒤 비공개 채널 권한을 발급하기 직전에 세 명의 기존 점유를 한 번씩 갱신한다. 이전 기한이 지났거나 같은 월드·좌석·세대가 확인되지 않으면 발급 전에 중단한다. 만료된 세션 재발급과 자동 재시도는 없다. 서로 독립적인 참가자의 요청은 동시에 실행하고, 한 건이 거절돼도 나머지 응답까지 기다린 뒤 정리한다.

## 중단, 정리와 비용 확인

1. Ctrl+C 또는 실패 때 연결과 발신을 중단하고 게이트를 닫은 다음 세션을 반환한다. 도구는 DB에서 점유 0, 세션 반환과 시도 수 일치, 게이트 닫힘과 할당량을 대조한다. 강제 종료, 네트워크 단절, `closed` 또는 `released` 미확인 시 **다시 실행하지 않는다**. `emergency.sql`로 승인된 동일 함수만 확인해 세 게이트를 닫고 별도로 확인한다. 시간 제한은 실제 DB 정리를 대체하지 않는다.
2. 종료 직후 사용량과 시각을 기록한다. 마지막 권한 만료 후 2초, 예약과 로그인 제한 창 만료를 확인한다. 성공하면 `released.sql`로 반환된 세션 3개와 점유 0건을 대조한다. 중단됐으면 발급된 세션과 점유 만료를 기다리고 정확한 세트 일치가 안 되면 강제 삭제하지 않는다.
3. `remove.sql`로 보안·함수 해시·게이트·점유를 대조한 후 이번 임시 함수만 제거한다. [기존 정리 절차](../account-admission/stage/estates/README.md)에 따라 `close.sql` → `closed.sql` → `cleanup.sql` → `empty.sql` 순서로 확인한다. 계정·자산·집·월드가 바뀌었으면 정리를 멈춘다. 사용량 원장은 지우지 않는다. 원장 지출 후 `revert.sql`이 차단되면 강제로 재설치하거나 초기화하지 않는다.
4. 별도 승인한 설정 복구 범위를 지키고 임시 접근을 종료한다. 한 시간 뒤 조직 사용량을 다시 읽고 운영분과 집계 지연을 함께 기록한다. 수치가 반영되기 전 재실행하지 않는다. 암호 자료는 동일 세트 정리가 확인될 때까지 보호한다.

## 집중 검사

```sh
node --experimental-strip-types --test tools/pilots/account-provider-check/*.test.mjs
node --experimental-strip-types tools/pilots/account-provider-check/window-check.mjs <local-pglite-dist-index.js>
node --experimental-strip-types tools/pilots/account-provider-check/window-check.mjs <local-pglite-dist-index.js> --slow
node --experimental-strip-types tools/pilots/account-provider-check/window-check.mjs <local-pglite-dist-index.js> --history
```

두 번째 검사는 메모리 DB에 한해 지문을 치환한다. 실제 권한 역할과 SQL, 서명, 검수 절차를 쓰며 HTTP 전송과 소켓 응답은 로컬 대역으로 제한한다. 세 번째는 준비 29초와 두 번째 이동 직전 16.2초의 지연을 추가해 첫 점유의 45초가 지난 뒤에도 복구되는지 확인한다. 운영자 자료를 읽지 않는다. 실제 공급자 연결 및 계량 확인은 별도다.
