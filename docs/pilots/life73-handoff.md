# #64 생활 저장과 #73 통합 검수

이 문서를 포함하는 커밋 한 건이 취합 대상이다. `git log -1 --format='%H %P' -- docs/pilots/life73-handoff.md`로 SHA와 부모를 확인한다. 첫 부모는 work/gpt `50be0cbf557917c3b3ab119e9d9437f9e7e65b7f`, 두 번째는 main `acf7a95ab8b464ca310fcbac2f01dc9eee97ccda` (#73)이다. 별도 work/motion-studio `3086a87`의 four-worlds 요청·저장 최적화는 포함하지 않았다. 취합 직전 최신 main을 확인하고 두 번째 부모와 비교한다.

## 충돌과 저장 경계

- `src/main.ts`, `src/render/land/island-wood.ts, src/render/plants/woodland.ts, src/render/workshop/{workshop,contracts}.ts, src/render/talk/errands.ts`에서 #73의 단일 숲·나무 상호작용과 300ms 전투를 유지했다. 이전 벌목·전투 보상을 이중 호출하지 않는다. #64 전용 전리품과 여러 모델은 실계정 경로에 연결되지 않았다. `server/account-movement/peer-ground-runtime.mjs`, `server/common-farm-runtime.js`는 각 생성기로 다시 만들었다.
- 어종 302개, 곤충 6/24칸, 과일과 과수원 씨앗 3/8칸, 과수원 나무 6/12칸, 펫 옷 58–60, 의상 130–153, 외섬 기록을 유지한다. 계정 자산과 구역별 home.woods·나무·집·배치를 섞지 않는다. 176m 배치와 기존 build 문자열도 저장 왕복 대상이다. 새 ID를 거부하는 과거 서버로 되돌리기 전에 쓰기를 차단하고 양쪽 형식을 읽는 빌드를 검증한다. 필드 삭제·좌표 일괄 이동·빈 저장 대체 금지.
- 생활공방의 구매·배치·증축·수조·곤충·식물은 서버 명령과 두 버전 번호로 처리한다. 로그인 세션의 소유자와 구역을 재검사한다. 사진은 전용 경로에서 세션별로 분리한다. 계정과 구역당 12장, 원본 JPEG 합계 최대 2,303,784바이트다. 기존 프로필 48KiB 요청 제한은 그대로 둔다.

## 로컬 재현

Node 24, Linux, Chromium, ImageMagick convert 기준이다. 일반 배포와 분리된 로컬 합성 DB와 루프백 호스트만 사용한다. 실제 인증 설정이나 서비스 키를 주입하지 않는다.

```sh
npm ci
npm run verify:ai
npm install --prefix .local-only/db-pilot --ignore-scripts --no-audit --no-fund --no-save @electric-sql/pglite@0.4.5
npx playwright install chromium --only-shell
PG=.local-only/db-pilot/node_modules/@electric-sql/pglite/dist/index.js
node tools/pilots/content-save/boundary.mjs "$PG"
node tools/pilots/content-save/play-life.mjs "$PG"
```

검수 결과 lint·타입 검사·월드 1,661개·렌더 1,023개·빌드 통과. 번들은 원본 4,173,386바이트(+16.84%), gzip 1,928,467바이트(+12.52%)로 경고가 남았다. 실제 게임의 로그인 화면과 서버 세션 발급·프로필·렌더러를 거쳐 PC→390×844 터치 화면→다른 계정→PC 재로그인에 성공했다. 합성 잔액은 130→30→130(다른 계정)→30이었다. 증축 시간만 합성 시계로 진행했다. 별도 HTTP 시험에서 신규 어종 입출고, 계정 사칭 거부, 종료된 세션 거부, 동시 요청 200/409, 사진 12장과 액자 복구, 13번째 거부를 확인했다.

## 운영 전 남은 일

`tools/pilots/content-save/local-life.sql`은 메모리 DB 전용이다. 운영 마이그레이션으로 실행하지 않는다. 실제 검수 DB에서는 별도의 축소 함수로 두 연결 경쟁과 롤백, 비공개 버킷 JPEG 원본 비교만 확인하고 객체를 정리했다. 실기기·운영 인증·호스팅된 게임에서 스토리지까지 이어지는 시험과 전체 3D 시각 검수는 남았다. 현재 생활공방은 재접속으로 상태를 다시 읽는다. 기존 게임 내 모든 화면의 즉시 갱신은 보장하지 않는다.

운영에는 검증된 영구 계정 ID와 월드 멤버십 매핑, 기존 지갑·집과 같은 트랜잭션의 생활 상태, 비공개 사진 메타데이터와 버전·소유권 제약, 전용 비공개 버킷 및 서버 전용 최소 권한이 필요하다. 서버가 세션에서 파일 경로를 결정하고 크기·실제 JPEG 형식·저장량·변경 충돌을 검사해야 한다. 기존 저장 백업, 복원 연습, 호환 롤백, 실제 사용량과 별도 운영 승인을 거친다. 신규 4월드·공동 펀딩·운영 배포는 이번 범위에 없다.
