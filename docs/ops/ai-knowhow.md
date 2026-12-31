# AI 노하우: 이 게임에서 겪고 배운 것

[작업 표준](work-standard.md)은 일하는 순서를, 이 문서는 **이 저장소에서만 통하는 요령과 함정**을 적는다. 새로 맡은 AI는 시작할 때 "먼저 볼 것"만 읽고, 나머지는 해당하는 일을 할 때 찾아본다. 새로 알게 된 함정은 여기 한 줄로 더한다. 코드를 보면 바로 알 수 있는 것은 적지 않는다.

## 먼저 볼 것

- 파일 찾기: `node tools/repo-map.mjs --tree`, 이름으로 찾기는 `node tools/repo-map.mjs <낱말>`. 생성된 큰 자료 파일(`.rgignore` 목록)은 열지 않는다.
- 새 파일은 `src/render/<주제>/`, `src/world/<주제>/` 안에 만든다. 두 폴더 바로 아래에는 여러 주제가 함께 쓰는 것만 둔다(검사가 막는다).
- 규칙은 `src/world`(그림·저장·시간에 기대지 않음), 그림은 `src/render`, 연결은 `src/app`.
- 작은 계산은 새로 쓰지 않는다. 0과 1 사이로 자르기와 부드러운 시작·끝은 `src/world/smooth.ts`(`unit`, `eased`, `smooth`), 씨앗이 정해진 주사위는 `src/world/land/chance.ts`, 길·선·점까지의 거리는 `src/world/land/near.ts`. 식을 `Math.sqrt`로 바꾸는 것처럼 마지막 자리만 달라져도 땅 높이 검사가 실패한다.
- 큰 파일은 주제별 하위 폴더로 나누고, 원래 파일에는 조립만 남긴다(예: `src/render/park/park-rides.ts`와 `park/rides/`). 타입을 다시 내보낼 때는 `export {type 이름}`으로 쓴다. 타입 검사는 통과해도 테스트에서 불러올 때 멈춘다.
- 이미 있는 부품부터 쓴다.

| 필요한 것 | 쓰는 것 |
|---|---|
| 판자·돌·지붕을 쌓아 한 덩어리로 굽기 | `joiner().bake()` (`src/render/parts/house-kit.ts`) |
| 큰 모형을 화면에 보이는 만큼만 그리기 | `joinParts` (`src/render/draw/detail-tiles.ts`), 넓은 땅은 `tileGeometry` |
| 다 만든 모양의 메모리 줄이기 | `slimGeometry` (`src/render/draw/slim-geometry.ts`) |
| 사람·펫·작은 물건을 묶어 그리기 | `src/render/crowd-batch/` (장면에 넣기만 하면 된다) |
| 오래 걸리는 계산을 프레임마다 나누기 | `src/world/slow-work.ts` |
| 재질과 표면 결 | `src/render/parts/material-grain.ts`, `src/render/parts/finishes.ts` |

## 저장을 깨지 않는 법

- 옷, 펫 옷, 가구, 나무, 물고기는 **번호나 이름으로 저장**된다. 새것은 목록 **맨 끝**에만 더한다. 중간에 끼우거나 순서를 바꾸면 남의 물건이 바뀐다.
- 새 항목을 더하면 `server/profile-state.js`의 허용 범위도 올린다. 안 올리면 그 물건을 가진 사람의 저장이 거절된다.
- 저장에 새 값이 들어가는 배포는 되돌릴 수 없다. 옛 서버가 새 저장을 거절하기 때문이다. 문제가 생기면 앞으로 고친다.
- `src/world`의 땅·길·농사 규칙이나 그 파일 위치를 바꾸면 서버용 사본을 다시 만든다: `node tools/farm-runtime.mjs`, `node tools/account-ground-runtime.mjs`, `node tools/card-runtime.mjs`.
- `server/resource-catalog-v1.json`은 SQL과 함께 고정된 자료다. 다시 만들지 않는다.

## 가볍게 유지하는 법

- 느낌이 아니라 숫자로 비교한다. `npm run build` 뒤에 `node tools/frame-cost.mjs [plaza|islet|hunt] [phone|pc]`를 고치기 전과 후에 잰다. 클라우드에는 그래픽 카드가 없으므로 이 숫자는 두 판을 비교하는 값이지 휴대폰의 실제 속도가 아니다.
- 가장 무거운 것은 그리기가 아니라 **모양 자료**다. 화면에는 81MB가 필요한데 페이지는 300MB를 쥐고 있던 적이 있다.
- 정점의 법선과 색은 2바이트면 충분하다. 단, 줄인 모양은 다른 모양과 합치거나 배열을 직접 고치면 안 된다. 합칠 것이 남았으면 다 합친 뒤에 줄인다.
- 색은 1보다 밝을 수 있다. 1에서 자르면 흰 돌이 어두워진다.
- 첫 다운로드는 기준보다 20%를 넘으면 빌드가 멈춘다. 나중에 쓰는 화면과 그림은 `import()`로 늦게 부른다. 기준값을 올려서 통과시키지 않는다.
- 여행 섬에서만 쓰는 코드(`raise-island.ts`가 부르는 것 전부, `retreat-panel.ts`)는 `src/render/travel/island-parts.ts`를 거쳐 시작 뒤에 받는다. `main.ts`나 본섬 코드에서 이 파일들을 바로 `import`하면 다시 첫 다운로드로 돌아온다(`tests/meta/first-download.test.mjs`가 막는다). 글씨 자리에 까는 그림판은 `src/render/icons/sheets.ts`에 이름을 등록해 쓴다.
- 주민이 다니는 길은 미리 찾아 `src/world/residents/life/surveyed-legs.ts`에 적어 둔다. 정류장, 달리기 길, 언덕 장식을 옮기면 `node tools/surveyed-walks.mjs`를 다시 돌린다. 잊으면 `tests/surveyed-walks.test.mjs`가 알려 준다.
- 주민들이 섬 곳곳에서 만나는 자리와 그 사이 길은 `node tools/resident-ways.mjs`(30초)가 땅을 재서 `src/world/residents/roam/ways-book.ts`에 적는다. 건물·연못·나무·철길을 옮기면 다시 돌린다. 잊으면 `tests/unit/world/residents/roam.test.mjs`가 알려 준다. 그 시각의 화면은 `node tools/resident-days-check.mjs`로 찍는다.
- 여행 섬 여덟 곳의 길도 미리 찾아 `src/world/land/surveyed-path-legs.ts`에 적어 둔다. 섬의 땅, 나무, 집, 시설, 길을 바꾸면 `node --experimental-strip-types tools/surveyed-island-paths.mjs`를 다시 돌린다. 새 길 찾기는 `route`를 바로 부르지 말고 `lane`(`surveyed-paths.ts`)을 거친다. 그러지 않으면 섬에 도착할 때마다 최대 0.3초 멈춘다.
- 바다 밑바닥과 땅 밑의 바다는 같은 격자라 서로 가린다. `land.ts`가 보이지 않는 면을 뺀다. 파도 높이나 물 높이를 바꾸면 그 여유(-1.1, -.25)도 다시 본다.
- 여행 섬은 `src/render/atlas/raise-island.ts`가 여러 프레임에 나눠 짓는다. 지도에서는 프레임마다 14ms, 선착장까지 걷고 배를 타는 동안에는 5ms만 쓴다. 새로 짓는 것은 여기에 넣고, 5ms쯤마다 `yield`를 둔다. 한꺼번에 필요할 때는 `landscape`, `community`처럼 `finish`로 감싼 이름을 부른다.
- 숨은 물건의 자리는 매 프레임 계산하지 않는다(`src/render/crowd-batch/place-shown.ts`). 숨은 물건의 `matrixWorld`를 읽어야 하면 먼저 `updateWorldMatrix(true,true)`를 부른다.
- 섬을 떠날 때 놓아 주는 모양에는 `userData.ownGeometry`가 있다. 합치거나 복사할 때 이 표시를 옮긴다. `tools/island-leak-check.mjs`가 여러 바퀴를 돌며 확인한다.

## 여행 섬 랜드마크와 땅

- 여덟 랜드마크는 `src/render/sky/landmarks/`에 섬마다 한 파일이다. `mason.ts`의 도구(벽돌, 기둥, 깃털, 찰흙)로 쌓으면 전부 한 번에 그려진다. 한 채는 삼각형 2만 개, 그리기 4번 안쪽이다. 터 넓이와 자리는 `src/world/sky/skyline.ts`가 정하니 건드리지 않는다.
- 땅바닥 무늬는 모양이 아니라 셰이더다: 풀밭은 `land/meadow-shading.ts`, 맨땅은 `land/ground-finish.ts`, 흐르는 용암은 `land/molten-shading.ts`. 용암이 부풀고 터지는 것은 `land/lava-bursts.ts` 한 장이 시계만 보고 움직인다.
- `node tools/landmark-studio.mjs 이름 섬 시각 보는곳`으로 바로 찍어 본다. `MOVIE=36`이면 움직임도 남긴다.

## 그림이 이상해지는 흔한 원인

- `hud/sight.ts`는 랜드마크 재질의 `onBeforeCompile`을 감싼다. 덮어쓰면 이끼, 물, 불 셰이더가 사라진다.
- `BatchedMesh`는 자리의 모양을 바꿔도 그리기 목록을 새로 만들지 않는다. 껐다 켜야 새 모양이 나온다. 펫이 부풀어 보이던 원인이었다.
- 셰이더를 고친 재질은 `shareShader` 표시가 있어야 묶어 그린다.
- 물체를 두 면이 같은 높이로 겹치면 깜빡인다. 살짝 띄우거나 한쪽을 뺀다.
- 앉는 자세는 엉덩이 기준점이 방석 윗면보다 0.42 아래다.
- 단국섬 같은 외부 섬의 사람은 다른 three 사본에서 온다. 묶어 그리는 코드에서 `instanceof`를 쓰지 않는다.

## 검사할 때의 함정

- 브라우저 검사 전에 `npm run build`를 다시 한다. 옛 빌드를 보면 결과가 거짓이다.
- 약 16개 검사가 `src/main.ts`의 `renderer.setAnimationLoop(...)` 줄을 글자로 찾는다. 그 줄을 고치면 검사도 함께 고친다.
- 클라우드에서 크로미움 버전이 다르면 `CHROMIUM_PATH`에 `chrome-headless-shell` 경로를 준다.
- 검사 여러 개를 한꺼번에 돌리면 시간 제한이 짧은 검사(낚시 박자 등)가 느려서 실패한다. 게임을 의심하기 전에 하나만 다시 돌린다. 그래도 실패하면 진짜 버그로 본다.
- 폴더를 훑는 검사는 하위 폴더까지 훑게 쓴다. 윗 폴더만 보던 "접기 금지" 검사가 규칙을 어긴 화면을 놓친 적이 있다.
- 버튼 배치는 1280×720, 1024×600, 390×844, 360×640, 844×390에서 메뉴를 **열고** 본다. 닫힌 화면만 보면 겹침을 놓친다.
- `verify:ai`에는 `tools/check.mjs`의 화면 검사가 들어 있지 않다. 글자나 시간이 바뀌면 그 부분을 따로 돌린다.

## 여럿이 함께 일할 때

- 같은 파일을 고칠 것 같으면 먼저 어느 파일을 만질지 알린다. 파일 옮기기는 다른 작업이 올라간 뒤에 한다.
- 파일을 많이 옮길 때는 손으로 고치지 않고 스크립트로 옮긴다. 옮긴 뒤 타입 검사, 전체 테스트, 빌드 크기가 전과 같은지 본다. 이름은 그대로 두어야 찾기와 병합이 쉽다.
- 옮긴 커밋에는 내용 변경을 섞지 않는다. 섞이면 무엇이 달라졌는지 아무도 볼 수 없다.
- 클라우드 사본은 main만 받아 둘 수 있다. 새 커밋이 없다고 말하기 전에 작업 브랜치 이름으로 받아 본다.
- 저장소는 공개되어 있다. 비밀번호, 실제 저장 내용, SQL의 비밀값을 커밋하거나 붙여 넣지 않는다.
- 새 땅을 바다에 붙일 때: 홈 섬들이 처음 있던 바다(`firstCape`)와 겹치는 자리는 저장 좌표가 겹친다. `isle-frame.ts`처럼 빈 바다 번호로 옮겨 저장하고 `tests/unit/world/isle-frame.test.mjs`로 확인한다.
