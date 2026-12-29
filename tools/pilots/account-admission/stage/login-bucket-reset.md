# 검수 DB 로그인 제한 함수 교체와 복구

대상은 `mlmbhuvndgqysjeqlehm`의 기존 `public.island_account_login_attempt_draft(text,text)` 하나다.
[검수 전용 SQL](login-bucket-reset.sql)은 자동 배포 경로 밖에 있다. 파일 그대로 실행하면 교체를 시험한 뒤 **롤백**한다.
[신규 설치 원본](../postgres/auth-rate.sql)을 기존 DB에 다시 실행하지 않는다.

## 변경 이유

5분 창이 만료되면 이전 함수가 조건 없이 버킷을 삭제했다. 검수 게이트웨이의 HTTP 400 및 SQLSTATE 21000과 해당 문장이 일치했다.
수정본은 현재 테이블이 허용하는 두 종류에 한해 만료된 창을 초기화한다. 시간 기준, 단일 행 잠금, 계정 5회·클라이언트 20회·전체 120회 제한, 재시도 시간과 응답 형식은 유지한다.
기존 보호 규칙과 DB 설정을 변경하지 않는다.

## 검수 담당자 절차

1. 별도 승인을 받은 뒤 해당 무료 검수 프로젝트와 커밋을 확인한다. 합성 계정이 모두 정리된 상태에서 로그인 검수를 중지한다. 다른 관리자가 동시에 함수나 스키마를 변경하지 않는 시간에 진행한다.
2. 기존 검수 프로젝트의 SQL 편집기에서 다른 트랜잭션이 없는 세션을 쓴다. 매번 **파일 전체**를 실행한다. 일부만 실행하거나 오류 후 같은 트랜잭션을 이어서 사용하지 않는다.
3. 아래 표 순서대로 원본 파일의 실행용 사본만 조정한다. `operation` 상수는 선언부 한 곳만 바꾼다. 원본의 마지막 `ROLLBACK;`을 유지한다. 변경을 확정할 때만 승인된 사본의 마지막 한 줄을 `COMMIT;`으로 교체한다. 실행용 사본은 커밋하지 않는다.
4. 오류가 나오면 세션에 남은 트랜잭션을 `ROLLBACK;`으로 종료하고 멈춘다. 지문이나 권한 조건을 수정하거나 기존 키·제한 기록을 삭제해서 통과시키지 않는다.

| 순서 | operation | 마지막 문장 | 확인할 결과 |
| --- | --- | --- | --- |
| 원본 확인 | `verify-original` | `ROLLBACK;` | 원본 함수와 검수 전제조건 확인, DDL 없음 |
| 시험 교체 | `repair` | `ROLLBACK;` | 한 문장만 바뀐 함수와 전체 메타데이터 확인 후 취소 |
| 승인된 교체 | `repair` | `COMMIT;` | 교체 직후 모든 검증이 성공한 경우만 확정 |
| 확정 후 새 세션 | `verify` | `ROLLBACK;` | 저장된 수정본 확인, DDL 없음 |

각 단계는 조건 불일치 시 예외로 중단된다. NOTICE를 지원하는 화면에는 `PASS login bucket function checks`와 모드가 표시된다.
교체가 이미 적용된 경우 `repair` 재실행은 거부된다. 확정 결과가 불분명하면 새 세션에서 `verify` 또는 `verify-original`로 먼저 판별한다.

## 중단 조건과 보존 범위

- 기존 클러스터 지문, DB와 실행 역할, 서명과 단일 함수, 본문 SHA-256, 소유자, PL/pgSQL, SECURITY DEFINER, 빈 search_path, 함수 속성과 실행 권한을 확인한다. 본문은 CRLF만 LF로 정규화해 대조한다.
- 함수의 실행 권한은 소유자와 service_role에만 있어야 한다. 직접 테이블·열 권한, RLS, 버킷 종류 제약을 검사한다. 교체에는 [PostgreSQL의 CREATE OR REPLACE FUNCTION](https://www.postgresql.org/docs/current/sql-createfunction.html)을 쓰고 OID를 포함해 본문 이외의 모든 pg_proc 속성이 기존 값과 같은지 대조한다.
- 기존 preview 범위 키 1개는 존재 여부와 범위만 검사한다. 프로필·Auth 사용자·Storage 버킷이 비어 있고 정적 명단 9명과 15좌석, 비활성 월드 4개, 초기 월드 상태 4개, 실시간 비활성, 빈 계정·가입·세션·점유·자산·영수증·권한·버킷과 제한 카운터 0이 필요하다.
- 검수 준비 작업과 같은 트랜잭션 잠금 및 관련 테이블 공유 잠금을 사용한다. 충돌하면 중단한다. 검증은 제한 함수를 호출하지 않으며 로그인 시도나 키를 생성하지 않는다.

## 재검수와 복구

교체 확인 후 승인된 합성 계정 절차로 검수한다. 기존 preview 키를 보존하는 별도 승인 절차가 필요하다.
[진단 안내](../../../../docs/ops/account-login-diagnostics.md)에 따라 새 창의 첫 DKRC 요청을 실제 프리뷰 화면에서 제출한다. 만료 분기를 거친 서비스 역할 RPC의 HTTP 성공, 계정 확인, 점유 반환, 게임·실시간 비활성을 대조한다. SQL 편집기 호출만으로 게이트웨이 통과를 판정하지 않는다. 로그에는 상태와 고정 코드만 남긴다.

복구가 필요하면 계정 검수를 중지하고 원래의 빈 상태와 별도 복구 승인을 확인한다.
`restore` 모드로 먼저 롤백 시험하고 동일한 검사를 통과한 경우에만 복구를 확정한다. 새 세션에서 `verify-original`로 확인한다.
복구하면 이전 조건 없는 삭제문도 돌아오므로 새 검수는 보류한다. 로그인 후 제한 기록이 남아 있으면 복구 가드가 거부한다. 시간 경과만으로 행 삭제를 가정하지 말고 보존한 채 담당자에게 알린다.

## 로컬 재현

```sh
node --test tests/account-login-reset.test.mjs
node --experimental-strip-types tools/pilots/account-admission/stage/check-login-bucket-reset.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types tools/pilots/account-admission/postgres/check-adapter.mjs /path/to/pglite/dist/index.js
```

로컬 검사는 폐기 가능한 PostgreSQL/WASM에서 기존 함수 설치, 지문 불일치 거부, 교체·롤백·복원과 실제 역할별 호출을 검사한다. 로컬 DB 지문 대입은 메모리 안에서만 수행한다.
합성 계정 9개로는 계정별 제한 때문에 전체 120회에 도달할 수 없어 전역 경계 검사는 로컬 카운터를 119로 준비한다. 원격 보호 확장과 API 게이트웨이는 별도 검수 대상이다.
