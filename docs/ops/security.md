# 보안 규칙

새 기능도 아래를 지킨다. `tests/security.test.mjs`가 입장 제한, 이상한 입력, 페이지 규칙, 헤더, CI 설정을 검사한다.

| 영역 | 지키는 것 | 위치 |
| --- | --- | --- |
| 입력 | 서버가 형식·길이·범위를 다시 검사한다. 허용 목록에 없는 키는 거절한다 | `api/`, `server/`, `src/world/**/`의 공용 규칙 |
| SQL | 값은 함수 인자로만 넘긴다. 표 이름처럼 바뀌는 부분은 정해진 목록에서만 고른다 | `tools/four-worlds/schema.sql`, `tools/admin/manage.sql` |
| DB 권한 | 모든 표는 RLS를 켜고 공개 역할의 권한을 뺀다. 함수는 서버 열쇠를 확인한 뒤에만 일한다 | 위 SQL 파일 |
| 로그인 | 암호는 scrypt와 사람마다 다른 솔트로 보관한다. 한 곳에서 틀린 암호가 이어지면 잠시 입장을 막는다 | `server/account-preview-password.js`, `server/entry-guard.js` |
| 본인 확인 | 누구의 저장인지는 서명한 접속표에서만 읽고 요청 본문에서는 받지 않는다 | `server/four-worlds/token.js` |
| 사람이 쓴 글 | `textContent`로만 보여 준다. `innerHTML`에는 코드에 적힌 글만 넣는다 | 화면 코드 |
| 게임 페이지 | 정해진 스크립트만 실행하고 정해진 곳과만 통신한다. 새 외부 주소나 태그 안 `on…=`는 막힌다 | `tools/page-policy.mjs`, `vercel.json` |
| 사진 | JPEG만, 크기 제한, 이름 대신 난수 번호 | `src/world/photos/album.js` |
| 패키지 | 설치 스크립트를 실행하지 않는다. 심각한 취약점이 있으면 CI가 멈춘다. 빌려 쓰는 CI 단계는 커밋 번호로 고정한다 | `vercel.json`, `.github/workflows/island.yml` |
| 비밀 | 열쇠는 Vercel 환경변수에만 둔다. 오류 화면과 기록에 내부 정보를 남기지 않는다 | `server/admin/scrub.js` |

입장 제한은 서버가 떠 있는 동안 메모리에서 센다. 주소는 저장하거나 기록하지 않는다. 계정별 제한은 데이터베이스가 따로 센다.
