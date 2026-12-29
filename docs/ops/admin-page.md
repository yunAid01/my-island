# 관리실 (`/admin`)

소유자 한 명만 보는 상태 화면이다. 접속자, 오류, 서버 상태, 기록, 백업과 되돌리기를 다룬다.

- 입장: 소유자의 개인 로그인. 서버가 매 요청 서명된 쿠키를 확인한다(12시간). 게임 접속은 끊지 않는다.
- 코드: `server/admin/handler.js`(요청, `api/world.js`가 넘겨 줌), `server/admin/`(규칙), `web/admin/`(화면, 빌드 때 `private/admin.html` 하나로 합침), `web/error-report.js`(게임 화면의 오류 알림).
- 저장소: `tools/admin/schema.sql`을 Supabase SQL Editor에서 한 번 실행한다. 다시 실행해도 안전하다. 실행 전에는 게임이 그대로 동작하고 관리실은 "설치되지 않았어요"를 보여 준다.
- 자동 백업: 그날 처음 누가 접속하면 만든다. 자동 14개, 직접·되돌리기 직전 10개씩 남는다. 네 월드만 담고 옛 섬 저장은 담지 않는다.
- 되돌리기: 확인 글자, 지금 게임이 열 수 있는지 검사, 직전 백업, 해당 접속 종료를 거친 뒤 바꾼다. 운영 저장으로 시험하지 않는다.
- 오류 기록에는 따옴표 안의 글, 한글, 긴 문자열, 토큰을 지운 뒤 남긴다. 한 사람당 한 시간 60번까지만 받는다. 편지 내용은 내려받는 파일에서 뺀다.
- Vercel 무료 요금제는 배포 하나에 함수 12개까지라 새 함수를 만들지 않았다. `vercel.json`이 `/admin`과 `/api/admin`을 `api/world.js`로 보낸다.
- 검사: `npm run build` 뒤 `PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/admin/check.mjs`. `SERVE=4599`를 붙이면 연습용 화면이 열린다.
