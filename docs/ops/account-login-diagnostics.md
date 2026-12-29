# 검수판 계정 로그인 실패 확인

[계정 프리뷰 계약](../pilots/four-world-account-adapter.md)과 [렌더러 제한](account-private-renderer-gate.md)을 유지한다.
이 절차는 기존 안전 검사를 통과한 무료 검수판에서 합성 계정 사용을 승인받은 담당자용이다. 설정이나 데이터 변경을 수행하지 않는다.

## 확인 순서

1. 같은 커밋의 고정 프리뷰 URL과 해당 배포의 함수 로그를 준비한다. 검수 DB와 계정 준비 상태를 승인된 절차로 확인한다. 활성 계정 9개, 가입 15건, 월드 4개, `provisioned=true`, `gameReady=false`, 실시간 비활성이 조건이다. 기존 저장 키는 보존한다.
2. 첫 화면의 네 카드가 표시되면 DKRC를 선택하고 합성 계정으로 한 번 제출한다. 같은 시간대의 `POST /api/world` HTTP 상태와 아래 고정 코드만 대조한다. IP, 계정, 헤더, 요청·응답 내용, 토큰, 스크린샷, 네트워크 덤프를 남기지 않는다.
3. GET의 목록 표시는 그 시점의 준비 상태만 증명한다. POST에서는 설정, 입력 형식, 전달 주소를 검사한 뒤 준비 상태를 다시 읽고 로그인 시도 RPC를 호출한다. SQL 편집기에서 롤백한 호출은 서비스 권한과 HTTP 전달 경로를 확인해 주지 않는다.
4. 화면의 일반 오류는 HTTP 상태를 특정하지 못한다. 프리뷰 보호 화면, 리다이렉트, 함수 진입 전 오류와 앱의 503을 구분한다. 직접 헤더를 보태거나 반복 로그인하지 않는다. 함수 로그는 검수판에서만 `[island-account-preview]` 접두사로 코드마다 프로세스당 한 번 출력된다. 이전 로그도 함께 살핀다. 로그 부재만으로 요청 도착 여부를 단정할 수 없다.

## 코드 해석

| 코드 | 확인할 범위 |
| --- | --- |
| `gate-closed`, `proxy-trust-closed`, `signing-key-invalid`, `service-key-invalid`, `url-invalid` | 기존 프리뷰 설정 검사에서 거부됐다. 설정값은 출력하지 않는다. |
| `login-post` | 로그인 작업을 식별하고 검수 설정 검사를 통과했다. 입력과 자격 검증은 아직 진행 전이다. |
| `login-ip-missing`, `login-ip-multiple`, `login-ip-invalid` | Vercel 전용 헤더 누락, 배열·쉼표가 있는 값, 단일 주소 형식 위반이다. 두 RPC 모두 호출하지 않는다. |
| `login-readiness-closed` | 응답을 읽었으나 준비 조건을 충족하지 못했다. GET에서 대응하는 코드는 `fixture-closed`다. |
| `login-readiness-…`, `login-attempt-…` | 각각 준비 상태, 로그인 시도 RPC의 HTTP 실패다. 아래 접미사를 대조한다. |
| `login-attempt-invalid` | 로그인 시도 응답에서 허용 여부나 재시도 시간을 판정할 수 없다. |
| `login-unavailable` | 그 밖의 내부 처리 문제다. 계정별 검증·세션·점유·서명 세부 결과는 노출하지 않는다. |

- `network`는 통신 또는 스트림 실패, `timeout`은 제한 시간 경과, `json`은 성공 응답의 JSON 해석 실패다.
- `auth`는 상류 401, `forbidden`은 403이다. 검수 프로젝트의 서비스 인증과 해당 함수 실행 권한을 구분해 확인한다. 상태 코드만으로 세부 원인을 단정하지 않는다.
- `missing`은 404, `limited`는 429, `upstream`은 5xx, `request`는 그 밖의 HTTP 오류다.
- 상류 HTTP 429는 앱의 503으로 닫힌다. SQL 제한기가 정상 응답으로 지정한 대기 시간은 앱의 429와 `Retry-After`로 전달된다. 앱의 401과 409는 각각 일반 거부와 기존 접속 충돌이다.
- 성공한 입장 화면은 계정을 확인한 뒤 점유를 반환한다. 종료 후 점유가 0이어도 정상일 수 있다. 전체 플레이와 실제 실시간 통신은 별도 검수 대상이다.

## 로컬 재현

`node --experimental-strip-types --test tests/account-login-diagnostic.test.mjs tests/account-preview-adapter.test.mjs tests/account-preview-diagnostic.test.mjs tests/world-api.test.mjs`

실제 라우트에 합성 요청을 전달하고 외부 HTTP 응답을 테스트 안에서 대체한다. 상류 응답·예외 내용은 로그에 전달하지 않는다.
[Vercel 요청 헤더](https://vercel.com/docs/headers/request-headers)와 [Supabase API 키](https://supabase.com/docs/guides/getting-started/api-keys)의 서버 측 계약을 따른다.
