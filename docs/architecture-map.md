# 꾸익 섬 작업 경로 안내

현재 운영 저장소는 yunAid01/my-island만 사용한다. 기존 ISLAND·kkuik-island는 별개의 프로젝트다.

생활 기능 확대는 [2026-12-25 생활 기획 통합 검토](reviews/life-design-review-2026-12-25.md)를 따른다. 기존 꾸익섬 규칙을 우선하며, 가구 추천은 `src/world/furniture-recommendations.ts`, 가구점 매장은 다른 상점과 같은 `src/world/shop-interiors.ts`·`src/render/walk-in-shops.ts`·`src/render/shop-goods.ts`이다. 이전 여섯 진열대 쇼룸(`src/world/furniture-showroom.ts`·`src/render/furniture-showroom.ts`)은 게임에 연결하지 않고 남겨 두었으며, 창밖 풍경(`src/render/showroom-art.ts`)은 집 안 창에 쓴다. 구매 검수는 `tools/furniture-showroom-check.mjs`·`tools/furniture-showroom-profile-check.mjs`·`tools/shop-crew-check.mjs`를 참고한다.

## 실제 구현 폴더 (우선 탐색)

[README 폴더 트리](../README.md)와 [문서 목차](README.md). 브라우저 검수는 tools/check.mjs → tools/browser-check/의 fixture·paired·solo 모듈. [효율화·동기화 인계](ops/efficiency-handoff.md). `node tools/repo-map.mjs --tree`로 현재 전체 폴더를 확인한다. 도메인 검색은 같은 구현을 가리키는 호환 re-export를 기본 숨긴다(`--all-paths`으로 포함). `--file`은 export/re-export와 import만 출력한다.

| 기능 | canonical 구현 | 세부 책임 |
|---|---|---|
| 앱 조립 | `src/app/` | session/scenes/input/camera/frame/interaction/motion/network; main은 조립·전체 순서 |
| 낚시·수산시장·수족관 | `src/world/fishing/`, `src/render/fishing/` | catalog/gear/encounter/market/aquarium, angling/gear/catalog/market/aquarium |
| 농사·과수원 | `src/world/farming/`, `src/render/farming/`, `src/render/workshop/` | 순수 밭, 모션·저장 규칙 / 작물 표현 / 패널·밭·과수원 조작 |
| 온라인·오프라인 카드 | `src/world/cards/`, `src/render/cards/` | rules/deck/rooms, art/table/rooms; 공용 미니게임 fair-table 유지 |
| 장기·체스 | `src/world/strategy/`, `src/render/strategy/` | 규칙·상대·두 기기 약속 / 판·말·움직임·로비; [설명](design/strategy-boards.md) |
| 주민·보따·집 | `src/world/residents/`, `src/render/residents/` | roster/life/dialogue/home/botta, visual/life/dialogue/home/botta |
| 지도 | `src/render/isle-map/` | background/guides/live-map/menu + 공유 타입·스타일 |
| 언덕 공원 | `src/world/homestead/hill-park.ts`, `park-seats.ts`, `src/render/highland/park/`, 광장 모닥불 `src/render/island-wide/campfire*.ts`, `src/world/homestead/rest-seats.ts` | 충돌·배치(첫 번들), 앉는 자리·그네 / 조형·분수·달리기 길·앉기(new-town과 함께 나중에 로드). 태영 집터와 기존 예약 잔디 밖으로 나가지 않는다 |
| 꾸버랜드 | `src/render/theme-park/` | scene/boarding/ferry/party/visitors; 기존 controller는 단계적 분리 |
| 항해·의상 | `src/render/voyage-vistas/`, `src/render/player-clothes/` | 섬별 조형·공용 geometry / 계절 의복·착용 |
| 운영·데이터 | `api/`, `server/`, `web/`, `supabase/migrations/` | 공개 입장과 비공개 번들, API/인증·저장 경계는 변경 금지 |

기존 공개 import는 필요한 경우에만 얇은 facade로 호환한다. 같은 도메인 안에서는 실제 구현을 직접 import한다. 기존 평면 파일은 단계적으로 이동하며 아직 이동하지 않은 코드를 아래 상세 경로표에서 찾는다. 일반 로직 150줄 목표를 지키며 타입·상수, 순수 규칙, 재사용 파츠·머티리얼, 장면/화면, 상태 연결을 책임별로 나눈다. 공용 모듈 승격은 실제 중복 사용이 있을 때만 한다. 새로운 기능과 리팩터링은 작은 목적별 커밋으로 관리한다.
## 탐색 범위 (AI 공통)

- 이 지도를 먼저 읽고 기능 규칙·UI·검수 파일만 좁혀 읽는다. 생성 모델·압축 데이터 및 서버 런타임 17개는 `.rgignore`(ripgrep), `.geminiignore`(Gemini CLI), `.cursorindexingignore`(Agents Window 색인 호환용)에서만 제외한다. 파일명은 세 파일에서 동일하게 유지한다. 기존 `.gitignore`는 별도로 공유되므로 `dist/`, `private/`, `.local-only/`, `node_modules/` 등을 중복 등록하지 않는다.
- 제외는 검색 비용을 줄이는 힌트이며 보안 경계가 아니다. 설치 버전·설정에 따라 도구 지원이 달라질 수 있다. Claude 등에서는 `.rgignore` 목록을 탐색 지침으로 사용한다(별도 `.claudeignore`를 가정하지 않는다). 생성 원본 도구 및 소비 코드는 제외하지 않는다. 필요한 데이터는 명시적 경로로 읽고, Gemini에서 자동 공유가 차단된 경우 허용된 로컬 파일 읽기 도구를 사용한다.
- 문법 근거: [ripgrep](https://github.com/BurntSushi/ripgrep), [Gemini CLI](https://geminicli.com/docs/cli/gemini-ignore/), [Agents Window](https://cursor.com/docs/context/ignore-files). 실제 설치된 도구에서 색인·토큰 소비량 자체를 측정한 것은 아니다.

## 모델 간 협업 순서

브랜치 역할과 배포 상태는 [AGENTS.md](../AGENTS.md)만 따른다.

1. 최신 통합 SHA와 담당 경로를 확인하고 각자의 작업 브랜치에서 시작한다. 공용 진입점은 통합 담당자만 변경한다.
2. 기능별로 별도 로컬 git worktree를 사용한다. 상대 모델이 작업 중인 경로는 피한다.
3. 집중 검사와 전체 검사를 통과한 작은 커밋, 수정 경로, 검수 증거, 미검증 항목을 전달한다. 작업 브랜치는 일반 push로만 갱신한다.
4. 통합 담당자는 두 모델 작업 브랜치의 검수된 변경을 최신 통합 브랜치에 정상 병합하거나 cherry-pick하고 재검사한다. SHA·브랜치와 코드 경계부터 확인하고 충돌을 숨기지 않는다.
5. 통합이 끝나면 다음 작업 시작 전 두 작업 브랜치를 최신 통합본으로 정상 병합해 기준을 맞춘다. 작업 중인 상대 브랜치를 강제로 갱신하지 않는다. 운영 PR·백업·복구는 배포 절차를 따른다.

CLAUDE.md와 GEMINI.md는 AGENTS.md를 import만 한다. 공식 문법: [Claude Code imports](https://code.claude.com/docs/en/memory#share-one-file-with-other-coding-tools), [Gemini CLI imports](https://geminicli.com/docs/cli/gemini-md/#modularize-context-with-imports).

## 검수 루프 (무료 로컬)

- Node 22.20 이상, npm ci로 의존성을 설치한 상태에서 `npm run verify`: 린트 → 타입 → 순수 규칙 테스트 → 렌더 테스트 → 빌드. 단계가 실패하면 중단.
- `npm run verify:ai`: 같은 다섯 단계를 실행하면서 통과한 테스트 줄은 숨기고 총 테스트·성공·실패·스킵·취소·종료 상태를 표시한다. 단계별 전체 로그는 `.local-only/ai-verify-*`에 저장한다. 실패 시 전체 실패 로그의 경로와 오류 내용을 확인한다. 린트·타입·두 테스트 묶음은 동시에 돌고, 모두 통과해야 빌드한다. 원래 `npm run verify`는 그대로 유지한다.
- `npm run verify:fast`: 작업 중 확인용. 타입과 저장·인증·구조 핵심 테스트(`tools/verify-core.mjs`)만 돌리며 push 전 검수를 대신하지 않는다.
- `npm run ship -- --dry-run`: 커밋 확인 → `verify:ai`만 실행. `-- --approve <정확한 SHA>`는 배포 상태 허용과 작업 브랜치 명시 승인 후 일반 push. main 직접 푸시 금지; 정확한 PR의 프리뷰·CI·API 확인 후 승인된 PR만 병합.
- `.node-version`은 CI와 같은 22.20.0을 고정한다. `engines`는 호환되는 상위 Node도 허용한다. `tools/bundle-budget.mjs`는 정상 로컬·프리뷰·운영 빌드에서 기존 비공개 ESM 단일 번들의 원본 바이트 및 gzip 레벨 9 크기를 측정한다. 둘 중 하나라도 기준보다 10% 이상 증가하면 경고하고 27% 초과하면 실패한다. 기준은 9bc8f13의 실측 원본 3,571,995 / gzip 1,713,937바이트다. 의도된 빌드를 실측하고 두 증가량 및 변경 사유를 검토한 경우에만 기준을 명시적으로 갱신하며, 실패를 무시하기 위해 올리지 않는다. `tools/public-admission.mjs`는 공개 출력에 입장 화면만 있는지 검증하고 비공개 번들을 이동·복제하지 않는다. 기존 빌드 경로에서 검사하므로 추가 빌드·배포 작업을 실행하지 않는다.
- Bundle budget exception #48 (owner approved 2026-12-26): original baseline unchanged, +27% cap for this integrated release after measured raw 4,509,548 B (+26.25%) / gzip 2,147,702 B (+25.31%); the 10% warning remains. Future increases require separate approval. This is not a billing change.
- `npm run verify:browser`: 기존 실제 게임 경로 및 두 격리 세션 테스트. Chromium 설치 필요 (`npx playwright install chromium --only-shell`). 기존 GitHub Actions의 전체 게이트를 생략하는 대체 수단은 아니다.
- `npm run verify:visual -- baseline` 후 변경본에서 `npm run verify:visual -- candidate baseline`: PC 1280×720/모바일 390×844, 낮/밤 광장과 도감 화면의 실제 게임 픽셀 차이와 결함 후보 이미지 비교. 기준 시간, 난수, 애니메이션 프레임, 화질을 고정한다. 기준과 후보는 같은 컴퓨터·브라우저로 찍고 변경을 직접 검토한다. 결과는 .local-only/visual-review이며 저장소나 운영 서버에 보내지 않는다. 차이 >0.5%는 리뷰 표시, 의도된 변경도 있을 수 있으므로 자동으로 기준 업데이트하지 않는다.
- `npm run verify:work`: 실제 게임의 테스트 전용 격리 진입점으로 가까운 작업 위치·낚시 방향·가구 수량 UI를 검사한다. 테스트 번들은 운영에 쓰지 않는다.
- 작업 브랜치 push와 PR의 중복 CI를 없애고 main push 및 PR 검수는 유지한다.
- `npm run verify:park`: 꾸버랜드 주민 대화와 근접 벌목을 PC/모바일에서 검사한다.
- 실제 두 기기 운영 계정, 네트워크나 장기 FPS 확인은 격리 검수와 구별한다.
- 무료 한도를 넘는 CI, 서버, 배포 및 모델 API는 사용하지 않는다. 로컬 검수 뒤 한 번에 검수판을 올리고 비용이 발생할 수 있으면 중단한다.

### 빠른 반복 vs 전체 릴리스 검사

- `npm run test:changed -- --list`: 현재 로컬 origin/main에 대한 커밋·작업 트리·미추적 변경과 실제 테스트 import/re-export 의존성을 찾아 목록만 출력. 필요 시 `--base HEAD`로 미커밋 수정만 선택한다. 자동 네트워크 fetch는 하지 않는다.
- `npm run test:changed -- --concurrency 2`: 연결된 검사와 필수 구조 검사 실행. 변경 경로 추적 불가·공유 설정·생성 코드·정적 분석 불확실 시 전체로 돌아간다. 문서만 바뀌면 구조·문서 검사만 한다. 실제 브라우저 검수나 전체 gate의 대체가 아니다.
- `npm run test:fast`는 순수 로직 위주, `npm run test:meta`는 구조·문서·규칙 중심. `npm test`는 tests/render/ 밖의 모든 하위 테스트, `npm run test:render`는 tests/render/ 모든 하위 테스트를 재귀 탐색한다. 두 집합은 빠짐·중복 없이 전체 테스트를 구성하며 CI와 `verify:ai`도 동일한 탐색 경로를 사용한다.
- `node tools/source-budget.mjs --check`: 150줄 기본 목표, 현재 초과 파일의 상한을 저장한 `tools/source-size-budget.json`으로 재성장을 차단한다. 새 일반 파일은 150줄 이하, 오래된 파일은 실제로 분리할 때 예외를 낮추거나 제거한다. 자동 생성 페이로드는 기존 명시 목록만 제외한다.
- `npm run test:audit`: 정적 테스트 콜백이 완전히 동일한 후보만 표시한다. 서로 다른 픽스처·환경을 확인하기 전 삭제하거나 합치지 않는다. 매개변수화와 의미상 중복은 별도 리뷰한다.
- 래퍼/폴더 이동만으로 테스트가 저절로 빨라지는 것은 아니다. 탑승 규칙 단일 파일 변경 실측(Windows): 450개 중 18개 선택, 탐색 2.66초/실행 4.98초, 56 검사 통과. 이는 전체 릴리스 검사와 동일 범위의 속도 비교가 아니다.
## 기능별 경로

| 기능 | 규칙 | 렌더·UI | 검수 |
|---|---|---|---|
| 펫 명령 (F 버튼 위 모음, 늦게 받음; 친구에게는 `visit` 메시지로 명령 이름만 보냄) | src/world/pet-commands/{data,acts}.ts, 공·원반 던지기 {fetch,fetch-acts}.ts, 가만히 있을 때 놀기 {idle-plan,idle-acts,idle-gags}.ts (섬 시계로 정해 메시지 없음) | src/render/pet-commands/{bar,stage,index,fetching,toy-form,idling,idle-props}.ts, src/render/toy-toss.ts | tests/pet-commands/, tools/pet-commands-{check,sync-check,studio}.mjs, tools/pet-{fetch,idle}-studio.mjs |
| 복슬 미니버스 (다리 넷은 가장 가까운 철도역까지, 언덕은 태영 집에서 언덕항구에 들러 비탈길로 깜깜끝역까지; 늦게 받음) | src/world/island-bus/ (station-bay 역 정류장 자리, road 길, lane 차선·회전, trip 속도, crossing 건널목 대기, stand 서는 자리, call 언덕항구 중간 정류장, friends 친구 버스, terminal 깜깜끝역 앞 버스터미널 자리·벽·의자), src/world/homestead/{gate-lanes,hill-bus-lane,hill-slope}.ts(절벽에 기댄 비탈길, 땅 모양은 안 바꿈), hill-shoulder.ts(터널 위 언덕 가장자리: 땅·난간·걷는 끝). 자세의 `rail`은 버스 길에서는 버스, 철길에서는 기차라는 뜻 | src/render/island-bus/ (model, driver, sign, fleet, ride, call, fit, passersby, terminal·route-map 버스터미널), src/render/highland/slope.ts | tests/island-bus/{ride,terminal}.test.mjs, tests/hill-{slope,shoulder}.test.mjs, tools/island-bus-{studio,check}.mjs, tools/bus-terminal-check.mjs |
| 펫 집·펫 풀어두기·유치원 버스 (늦게 받음; 자세의 `loose`에 풀어둔 시각만 보내고 놀이·버스는 섬 시계로 정해 메시지 없음) | src/world/pet-home/ (spot 자리, roam 놀이 계획, school-road 길(언덕 집은 비탈길로), school-run 시간표, lessons 유치원 놀이), src/world/homestead/yard-fence.ts | src/render/pet-home/ (freedom 기기 저장·따라다니는 펫 숨김, index 조립, cast 펫 모형, play 놀이, outing 버스, pupils 등하원, house, bag) | tests/pet-home/, tools/pet-{home,school}-check.mjs, tools/pet-home-{friends,studio}.mjs |
| 업무 모드 (표처럼 보이는 화면, ` 키, 늦게 받음; 열려 있는 동안 그리기·소리 멈춤) | src/world/office/{ledger,queue,plain}.ts | src/render/office/ (index 조립, grid 표, stock 밭, letters 편지, notes 대화), src/app/office-desk.ts, src/app/render-context.ts의 still | tests/office/, tools/office-check.mjs |
| 여행 동행 | src/world/{travel-companion,travel-pet-follow}.ts | src/render/{crew,travel-pet-follow,city,theme-park}.ts | tests/travel-companion.test.mjs, tests/travel-pet-follow.test.mjs, tools/travel-pet-check.mjs |
| 첫 접속·프레임 | src/app/later-room.ts | src/render/{shadow-beat,warm-shaders,bake-paint,graphics-quality}.ts, web/index.html, tools/{island-pack,build}.mjs, api/game.js | tests/island-pack.test.mjs, tests/render/{frame-pacing,graphics-quality}.test.mjs |
| 그리기 비용(캐릭터·펫 묶어 그리기, 큰 모형의 구역·잔부품, 주민 길을 나눠 계산) | src/world/slow-work.ts, src/world/footpath.ts(routing) | src/render/crowd-batch/, src/render/{draw-savings,detail-tiles}.ts. 셰이더를 고친 재질은 crowd-batch/shared-shader.ts의 shareShader로 표시해야 묶인다. boxed()를 쓰는 모형은 bake(이름,true) | tests/render/{crowd-batch,detail-tiles,draw-savings}.test.mjs, tests/unit/world/slow-work.test.mjs, tests/render/paving-patches.test.mjs, tools/frame-cost/five.mjs(다섯 명), tools/{frame-cost,crowd-batch-check,island-leak-check}.mjs, tools/crowd-change-check.mjs(옷·펫·자세를 바꾼 첫 프레임), tools/islands-draw-check.mjs(세 섬) |
| 옷가게·계절 옷 | src/world/{player-clothes,season-clothes}.ts | src/render/{season-motifs,season-cuts,player-clothes,tailor-menu,shop-goods}.ts | tests/{season-clothes,player-clothes}.test.mjs, tests/render/{player-clothes,tailor-menu}.test.mjs, tools/shop-crew-check.mjs |
| 꾸익 거래소·광산·펫 숍 (늦게 도착하는 새 거리) | src/world/{new-town,stock-market,mine,pet-clothes,pet-looks}.ts, new-town-save.js (저장 형태, 서버 공용) | src/render/new-town.ts (조립), town-{fronts,animals}.ts, exchange-{room,menu}.ts, mine-{gear,room,menu}.ts, mining.ts, pet-{shop-room,menu,pictures,sewing,sparkle}.ts (펫 숍·재단·발자취) | tests/{new-town,stock-market,mine,pet-clothes}.test.mjs, tests/render/pet-sewing.test.mjs, tools/new-town-check.mjs |
| 선물 보관함 (물고기 통·과일 궤짝·농작물 통·들꽃 바구니) | src/world/gifts/{gift-store.js (서버 공용 규칙), gift-bag.ts} | src/render/gifts/{barrel-models,gift-heaps,barrel-photo,good-photo,gift-menu,gift-room}.ts, src/app/{gift-barrels,gift-post}.ts, server/village-gifts.js | tests/gift-{store,bag,api}.test.mjs, tools/gift-barrel-check.mjs |
| 숨은 선물 다섯 개 (다 찾으면 100마일, 8시간 뒤 새로; 지급과 시간은 서버 시계로 정함) | src/world/presents/present-round.js (서버 공용 규칙), 자리는 src/world/walk.ts의 places | src/app/{present-hunt,present-post}.ts, src/app/frame/gift-hunt.ts, server/village-presents.js | tests/presents/, tests/gift-api.test.mjs, tools/present-check.mjs |
| 여행 공통 메뉴·대화 | src/world/chat.ts | src/render/{travel-menu,chat,quest-pages}.ts, src/render/fishing/catalog/fish-journal.ts | tools/travel-social-check.mjs, tests/chat-delivery.test.mjs |
| 뿅망치 (톡·꾹) | src/world/toy-hammer.ts (`age`>1 = 도는 중) | src/render/toy-hammer.ts, src/render/hammer-play/{rig,whirl,crush,models}.ts (시작 뒤 도착) | tests/toy-hammer.test.mjs, tests/render/{toy-hammer,hammer-play/motion}.test.mjs, tools/{hammer-browser-check,hammer-sync-check}.mjs |
| 이동 입력 | src/world/view.ts, src/app/movement-input.ts | src/app/input/island-keyboard.ts, src/app/motion/player-motion.ts | tests/movement-input.test.mjs, tests/app-module-wiring.test.mjs, tools/harbor-terrace-check.mjs, tools/interaction-keys-check.mjs |
| 낚시·미끼·장비 | src/world/fishing/{catalog,gear,encounter}/; waters.ts, whale-sightings.js, whale-site.ts | src/render/fishing/{angling,gear,catalog,aquarium}/; whale-view.ts, whale-collection.ts, island-provisions.ts, retail-display.ts | tests/unit/world/fishing/, tests/{fishing-rods,fishing-kit,bait,mileage-rewards}.test.mjs, tools/fishing-combined-check.mjs |
| 수산시장·요리 | src/world/fishing/market/ | src/render/fishing/market/ | tests/unit/world/fishing/fish-market-cooking.test.mjs, tools/fish-market-check.mjs |
| 섬별 자유 농사 (내 섬은 48칸, home-beds.ts가 따로 센다; 가까운 12칸만 움직이고 나머지는 crop-batches.ts로 묶어 그림; 내 섬 건축물과는 build/rules.ts의 beds와 build/room.ts의 covers로 서로 피한다) | src/world/farming/{free-farm.ts,free-farm-save.js,home-beds.ts} | src/render/farming/{free-farm-view,crop-batches}.ts, src/render/workshop/free-plot-controls.ts | tests/{free-farm,farming/islet-beds}.test.mjs, tests/render/farming/crop-batches.test.mjs, tools/{free-farm-check,islet-farm-check}.mjs |
| 항구·날씨 | src/world/{harbor,harbor-terrace,island-weather}.ts | src/render/{harbor-terrace,route-weather,weather}.ts | tests/{harbor-terrace,island-weather}.test.mjs, tools/harbor-terrace-check.mjs |
| 고스톱 | src/world/cards/rules/gostop.ts | src/render/cards/rooms/flower-turn.ts | tests/unit/world/cards/gostop.test.mjs |
| 카드 테이블 방 (9종, 펫·한 기기·온라인) | src/world/cards/rooms/online-cards.ts, api/cards.js, server/village-rows.js, server/online-cards-runtime.js (생성), tools/card-runtime.mjs, tools/card-stake-check.mjs | src/render/cards/rooms/online-card-room.ts | tests/{online-cards,village,server-runtime}.test.mjs, tools/online-card-check.mjs |
| 공용 1인칭 3D 카드 테이블 (모든 카드게임) | src/world/cards/deck/card-gesture.ts | src/render/cards/{table,art,rooms}/ | tests/unit/world/cards/card-gesture.test.mjs, tests/render/cards/card-layout.test.mjs, tests/render/cards/gem-scene.test.mjs, tools/online-card-check.mjs |
| 농사·벌목·제작 | src/world/farming/; src/world/{settlement,work-stance,workbench}.ts | src/render/workshop.ts, src/render/workshop/, src/render/farming/, settlement-view.ts | tests/unit/world/farming/, tests/{farm-plots,work-stance}.test.mjs, tests/render/farming/farm-action.test.mjs |
| 가구 | src/world/{furniture,room-decor,house-plan}.ts, furniture-stock.js | src/render/{room-editor,room-shelf,furniture-ledger,room-furnishings,indoor-play,appliances}.ts | tests/{furniture,furniture-free}.test.mjs, tools/room-hand-check.mjs, tests/render/{room-decor,room-shelf,room-activities}.test.mjs |
| 주민·보따 | src/world/residents/; src/world/park-social.ts | src/render/residents/; park-parade.ts, park-festival.ts | tests/unit/world/residents/, tests/render/residents/, tests/park-social.test.mjs |
| 여행 섬 원래 주민 4명(모두 사람), 고양이 안내원 | src/world/{island-guide,harbor-tour}.ts | src/render/{island-folk,island-folk-faces,folk-body,folk-headwear,folk-spec,sand-forest-folk,guide-cat,harbor-guide,community}.ts; 하늘·심해·달·다람쥐섬은 src/render/residents/townsfolk/ | tests/island-guide.test.mjs, tests/render/{island-folk,guide-cat}.test.mjs, tests/render/residents/home-residents.test.mjs |
| 꾸버랜드 | src/world/{theme-park,park-social,park-pet-play,ride-bonk}.ts | src/render/theme-park/, src/render/{theme-park,park-festival,park-parade,park-panel}.ts | tests/render/ride-eyes.test.mjs, tests/unit/world/ride-bonk.test.mjs, tools/fair-check.mjs, tools/ride-check.mjs |
| 미래도시·교통 | src/world/{city,city-district,city-traffic,city-signals,city-walkers}.ts; 놀이·운전: src/world/city-{rides,physics,jobs,play,route,props,camera,flight}.ts | src/render/city.ts; src/app/city-visit.ts (늦게 도착), src/render/city-{tour,scene,hud,stick,job-view,play,flight}.ts, 거리 모형 city-{kit,finish,facades,nature,district,streets,buildings,walls,landmarks,frontage,vehicles,vehicle-build,vehicle-models,vehicle-working,walkers,metro,sky,train,journey}.ts | tests/{city,city-traffic,city-play,city-physics,city-jobs,city-flight}.test.mjs, tests/render/{city-district,city-streets}.test.mjs, tools/city-{renewal,flight}-check.mjs |
| 이발소·머리 | src/world/hair.ts | src/render/{hair-cut,hair-drawn,barber-salon}.ts | tests/hair*.test.mjs, tools/city-renewal-check.mjs |
| 밤낮(여행 장면) | src/world/sunlight.ts (nightfall) | src/render/{nightfall,park-night}.ts, city.ts·theme-park.ts에서 호출 | tests/sunlight.test.mjs, tests/render/{city-streets,park-night}.test.mjs |
| 메뉴 서랍·가방·도구 고리 | src/world/bag.ts | src/render/{hud-tray,island-hud,miles-purse,pocket,hand-tools,equip-menu,ui-feel,tool-photo,prop-photo}.ts, 생성 {tool,prop}-atlas.ts | tests/render/{menu-feel,miles-purse}.test.mjs, tools/tool-icon-studio.mjs (사진 다시 찍기), tools/pinned-menu.mjs |
| 꾸익섬·꾸버랜드 돌길 | src/world/{community,harbor-district,high-street}.ts | src/render/{stone-path,garden-walk,park-paths,plaza-material}.ts | tests/render/{stone-path,village-lanes,town-arrangement,park-landscape-detail}.test.mjs |
| 섬 주민 집·상점·노점 | src/world/{community,high-street,shop-interiors}.ts | src/render/{house-kit,dwellings,village,high-street,port-stall,walk-in-shops,shop-room,shop-goods}.ts, src/render/fishing/market/fishing-store.ts | tests/shop-interiors.test.mjs, tests/render/{dwellings,port-stall}.test.mjs, tests/render/residents/neighbor-cottage.test.mjs, tools/{shop-crew,retail-scene,fishing-store}-check.mjs |
| 섬 길·용암 다리·창문 빛 | src/world/{island-paths,footpath,lava-flow}.ts | src/render/{island-roads,lava-bridge,window-glow}.ts | tests/lava-roads.test.mjs, tests/render/window-glow.test.mjs |
| 여행 섬 길가 식물·길 테두리·섬별 큰 구조물 | src/world/island-verge.ts | src/render/{island-verge,verge-plants,footing,island-monuments}.ts | tests/island-verge.test.mjs, tests/render/island-verge.test.mjs, tools/finish-look-review.mjs |
| 낚시 장비 모델 | src/world/fishing/gear/fishing-gear.ts | src/render/fishing/gear/; tool-photo.ts, gear-atlas.ts | tests/unit/world/fishing/fishing-gear.test.mjs, tests/render/rod-blank.test.mjs (사진: `node tools/tool-icon-studio.mjs`) |
| 매장 동물 직원 | src/world/shop-interiors.ts | src/render/{soft-form,animal-crew,walk-in-shops}.ts | tests/render/soft-form.test.mjs, tools/shop-crew-check.mjs |
| 동물원 동물 (꾸버랜드 섬·놀이공원 공용) | src/world/zoo/habits.ts, src/world/park-zones.ts | src/render/zoo/, src/render/park-zoo.ts, tools/atelier/kkuber-land/viewer/zoo.js | tests/zoo-animals.test.mjs, tools/park-contact-check.mjs |
| 승차권·매표소 | src/world/travel-fares.ts | src/render/fare-window.ts | tests/travel-fares.test.mjs, tests/render/park-tickets.test.mjs, tools/station-check.mjs |
| 언덕항구에서 배로 원래 꾸버랜드 가기(지도에서 누르기, 항구까지 걷기, 항해 장면, 꾸버랜드항 도착) | src/world/station-lines.ts (여닫는 곳), src/world/cruise/voyage.ts | src/app/{station-actions,far-islands}.ts, src/render/{park-express,park-harbour,chart,station-choice}.ts, src/render/cruise/{voyage,coast}.ts, src/render/theme-park/ferry.ts | tests/station-lines.test.mjs, tools/station-check.mjs |
| 언덕항구(예전 꾸익역)에서 세 섬 여행 (지금은 닫힘) | src/world/island-ride.ts, src/world/far-isles/ | src/render/island-trip.ts, src/render/island-ride/, tools/atelier/explore/ | tests/unit/world/island-ride.test.mjs, tests/unit/world/far-isle-locals.test.mjs, tests/render/{island-explore,island-locals,island-ride-scene}.test.mjs, tools/islands-check.mjs |
| 먼 섬 할 거리(퀘스트·낚시·몬스터·탈것·상점, 자세히는 docs/pilots/far-islands.md) | src/world/far-isles/life/, src/world/far-isles/wares.ts | src/render/island-ride/life/, tools/atelier/explore/life/, src/render/furniture-sets/{islands,islands-more}.ts, src/render/residents/visual/isle-hair.ts | tests/far-isles-life.test.mjs, tools/islands-check.mjs |
| 열매 따기·나무 베기 | src/world/timber/(home-trees·felling·mail), src/world/farming/fruit-picking.ts, src/world/island-trees.ts | src/render/workshop/tree-controls.ts, orchard-controls.ts, src/render/timber/(stand·falls·friends) | tests/timber/woods.test.mjs, tests/fruit-picking.test.mjs, tools/fruit-tree-check.mjs |
| 과수원·밭 구역 경계 | src/world/farming/growing-grounds.ts | src/render/farming/growing-grounds.ts | tests/farming/growing-grounds.test.mjs |
| 나무 조형 | src/world/tree-footprint.ts | src/render/trees/(sculpt·woods·fruits·palm·repaint) | tests/render/woodland-crowns.test.mjs, tests/render/farming/canopies.test.mjs, tools/tree-studio.mjs |
| 대화창·주민 대화 엿듣기 | src/world/residents/{dialogue,life}/ | src/render/travel-dialogue.ts, src/render/residents/dialogue/; talk-look.ts, talk-text.ts | tests/unit/world/residents/{resident-outings,resident-relations}.test.mjs, tools/resident-chat-check.mjs |
| 매번 달라지는 대화(대사집은 접속 뒤 이어받음) | src/world/{travel-talk,isle-talk,botta-talk,botta-scenes}.ts, src/world/residents/dialogue/{home-talk,home-scenes,island-news}.ts | src/render/travel-talk-now.ts, src/render/residents/dialogue/resident-connections.ts | tests/unit/world/residents/talk-weave.test.mjs, tests/{travel-talk,botta-day}.test.mjs, tools/{island-talk,botta-day}-check.mjs |
| 여행 섬 주민의 하루, 꾸익섬 나들이(낚시·수영·소풍) | src/world/{day-plan,island-life,island-life-data}.ts, src/world/residents/life/{resident-outings,resident-ground,resident-life}.ts | src/render/{community,travel-walk,folk-acts,folk-rod}.ts, src/render/residents/life/{picnic,everyday-act}.ts | tests/island-life.test.mjs, tests/unit/world/residents/resident-outings.test.mjs |
| 여행 섬 새 주민(섬마다 6명, 기존 4명과 합쳐 10명; 접속 뒤 이어받음, 저장 없음) | src/world/residents/newcomers/{day,talk/}.ts | src/render/residents/newcomers/ (arrive만 처음에 받음; cast-*는 인물, kit·clay·face는 조형, sight는 휴대폰 표시 수), src/render/folk-rig.ts | tests/newcomers.test.mjs, tests/render/newcomers.test.mjs, tools/{newcomers-check,newcomers-island-check}.mjs |
| 새 이웃 '진주'·'태영'·'범진'(저장 없이 시계로만 삶, 자리는 sister/day.ts와 club/days.ts의 stops 표) | src/world/residents/sister/{day,talk}.ts, src/world/residents/club/{people,days,talk,homes}.ts, src/world/residents/life/wander.ts | src/render/residents/sister/, src/render/residents/club/ (arrive만 처음에 받음; model·ink·wear 모습, houses 집, hobby 방 안), src/render/residents/life/clock-resident.ts |
| 리모델링한 차고·낚시용품점·가구점 지붕 | src/world/village-garage.ts, src/world/fishing/market/fishing-store.ts, src/world/high-street.ts | src/render/garage/car-front.ts, src/render/fishing/market/boat-roof.ts, src/render/furniture-roof.ts |
| 섬을 도는 유람선 (언덕항구 ↔ 리스항구, 2분 30초마다, 두 척이 번갈아; 서버 메시지 없이 공유 시계로 움직임) | src/world/cruise/ (route 물길, timetable 시간표, ports 기다리고 내리는 자리, quay 리스항구 대기 자리, track 물살, pier 부두 치수), src/world/port-names.ts (항구 이름) | src/render/cruise/ (liner·decks·fittings 배, fleet, wake 물살, ride 타기, quay 대기 자리, quay-view 화면) | tests/cruise.test.mjs, tools/{cruise,cruise-social}-check.mjs |
| 언덕항구 문과 대합실 (문이 열리고 걸어 들어가 배를 골라 탐; 정원 문은 부두로 바로 감) | src/world/homestead/{harbour-hall,harbour-doors}.ts, src/app/station-actions.ts | src/render/hill-harbour/{entering,waiting-hall,sea-gate,sailing-board,sea-chart}.ts, src/render/grand-station/doors.ts, src/render/curtain.ts | tests/cruise.test.mjs, tools/{station,cruise}-check.mjs |
| 배에서 우리 섬 바라보기 (먼 풍경에서는 `distantView`로 작은 조각을 그리지 않음) | src/world/cruise/island-bearing.ts | src/render/cruise/island-view.ts, src/render/distant-view.ts, src/render/draw-savings.ts | tests/cruise.test.mjs, tools/cruise-check.mjs |
| 언덕항구 부두와 벽돌 길 (땅 모양은 그대로) | src/world/homestead/{harbour-walks.ts,harbour-dress.js} | src/render/hill-harbour/ (pier 부두, crown 정자와 등대, walks 길, dress 화단과 등불) | tests/cruise.test.mjs, tests/west-station-pilot.test.mjs |
| 언덕항구 건물, 예전 꾸익역 (광산 옆, 거리 뒤에 늦게 지음) | src/world/{city,harbor-district}.ts | src/render/grand-station/ (kit 부품·hall 중앙·wings 날개와 승강장·index 조립) | tests/harbor-district.test.mjs, tools/{station-check,building-studio}.mjs |
| 시장 광장(수산·농산물·과수원)과 가족 점원 | src/world/farming/produce-market.ts, src/world/residents/family/{clerks,talk}.ts | src/render/market-square/, src/render/residents/family/ (원화 좌표 얼굴 ink·머리 hair·옷 people·대화 clerks) | tests/unit/world/residents/family.test.mjs, tests/render/residents/family.test.mjs, tools/building-studio.mjs |
| 플레이어 캐릭터 고르기(예진 원화 25명) | src/world/avatar.ts (목록은 뒤에만 추가) | src/render/{player-avatar,avatar-roster,avatar-picker}.ts, avatar-picker/{mirror,style}.ts, src/render/avatar/ (원화 인물은 늦게 받음) | tests/render/player-avatar.test.mjs, tests/main-homes.test.mjs |
| 꽃집·꽃 장식 | src/world/{flower-shop,flower-decor}.ts, flower-kinds.js (서버 공용) | src/render/flowers/ | tests/village-decor.test.mjs, tests/render/residents/family.test.mjs |
| 내 섬 자유 꾸미기 (울타리·성벽) | src/world/build/ (save.js 서버 공용, site·rules 물리 규칙, session 되돌리기, mail 친구 전송) | src/render/yard-studio.ts, src/render/build/ (지연 로딩) | tests/{isle-build,isle-session}.test.mjs, tools/{isle-build,isle-share}-check.mjs |
| 꾸익 건설 (주문·데크·타워·그네·노천탕·놀이기구) | src/world/build/{works,works-play,rides,shoreline,places,lay,waiting,office}.ts (상품 자료, 공용 시계로 도는 놀이기구, 펫이 기다릴 자리, 해안 데크 위치, 바닥·좌석 등록, 상점 자리). 주문 수는 home.isles의 `build.*`, 배치는 home.build 코드 320+ | src/render/build/{works,office}/, src/render/build/{sit,sway,living}.ts | tests/isle-works.test.mjs, tools/isle-works-check.mjs, tools/works-studio/ |
| 친구 세계 이웃 5명 | src/world/residents/roster/friend-residents.ts | src/render/residents/visual/{friend-resident-model,neighbor-stance}.ts, src/render/residents/townsfolk/friends.ts | tests/unit/world/residents/friend-residents.test.mjs, tests/render/residents/friend-resident-model.test.mjs, tools/friend-residents-check.mjs |
| 뗏목·보트·요트 | src/world/watercraft-site.ts, watercraft.js | src/render/{boat-form,watercraft-model,watercraft-mooring,watercraft-photo,watercraft-ride}.ts | tests/watercraft-site.test.mjs, tools/watercraft-check.mjs, tools/watercraft-game-check.mjs |
| 테마 가구 (번호 21부터 뒤에만 추가) | src/world/theme-furniture.ts, furniture-stock.js의 furnitureKinds | src/render/theme-furniture.ts | tests/render/theme-furniture.test.mjs (사진: `node tools/tool-icon-studio.mjs`) |
| 가구 세트 44종·러그 (번호 37부터 뒤에만 추가) | src/world/furniture-sets.ts (`isRug`는 겹쳐 놓을 수 있음) | src/render/furniture-sets/{kit,forest,hanok,sweets,ocean,space,play,index}.ts, 아이콘은 prop-photo.ts의 livePhoto | tests/render/theme-furniture.test.mjs |
| 위치 저장·전송 절약 | src/world/{safe-spot,pose-budget,resume}.ts | src/app/session/resume-capture.ts, src/render/{profile,profile-online,live}.ts (`stroll`은 기기만, `change`는 서버까지) | tests/{walk-save,pose-budget,profile-sync}.test.mjs |
| 본섬 남북으로 늘린 땅·북쪽 나무길·전망 벤치(남동쪽 끝 큰 바다 벤치는 sea-bench.ts), 넓힌 집 섬 네 곳, 소품 놓을 수 있는 한계 | src/world/homestead/{long-shore,capes,wild-shore}.ts, 저장 좌표와 섬 위치 변환 src/world/homestead/isle-frame.ts, src/world/home-bounds.js | src/render/highland/{long-shore,shore-dressing}.ts | tests/unit/world/{long-shore,isle-frame}.test.mjs, tools/long-shore-preview.mjs |
| 항구 친구 동네(매립지·부두·집 여덟 채) | src/world/homestead/harbor-green.ts, src/world/residents/club/homes.ts | src/render/residents/couple/{green,houses}.ts | tests/unit/world/residents/couple.test.mjs |
| 접속하면 사라지는 주민(지원·예진·효선·혜린) | src/world/residents/couple/{presence,days,talk}.ts | src/render/residents/couple/couple.ts | tests/unit/world/residents/couple.test.mjs |
| 보따 하우스 (네모난 2층집·티볼리) | src/world/residents/botta/botta-village.ts | src/render/residents/botta/{botta-house,botta-car,botta-village}.ts | tests/render의 botta 검사 |
| 원정·몬스터 | src/world/{islands,terrain,journey,field-monsters,field-spawns}.ts | src/render/{atlas,land,monster,errands}.ts | tests/field-monsters.test.mjs, tools/portal-check.mjs |
| 전투 동작·하트 | src/world/combat/{moves,beat,swing,reel,temper,hearts}.ts | src/render/combat/ (무기를 들거나 원정 섬에 닿을 때 load.ts가 늦게 받음; 바깥과는 impact.ts로만 연결. field-strike.ts는 꾸익섬·여행섬에서 누르기→타격→보상, spoils.ts는 떨어지는 보상) | tests/render/combat-{moves,duel}.test.mjs, tests/unit/world/combat-hearts.test.mjs |
| 시간대·화질·모델 | src/world/sunlight.ts, src/app/render-context.ts | src/render/{daylight,graphics-quality,scenery-pass,binary-mesh,atelier}.ts | tests/render/, tools/atelier/export.py |
| 독립 월드 검수 | server/world-{membership,storage,access,realtime,entry}.js, api/world.js, supabase/migrations/20261225000{3,4}_*.sql (미적용) | web/index.html, src/render/{island-storage,live}.ts, src/world/pose-budget.ts | tests/world-*.test.mjs, tests/pose-budget.test.mjs, tools/{world-pilot,world-sql}-check.mjs; [파일럿 계약](pilots/world-isolation-pilot.md) |
| 상대 이동 보간 | src/world/social/peer-motion.ts (전송 간격 적응형 보간), src/world/park-walker.ts (호환 진입점) | src/main.ts, src/render/{online-visitors,roommates}.ts, src/render/social/city-peer-visitors.ts, src/render/theme-park/visitors.ts | tests/park-walker.test.mjs, tools/peer-motion-check.mjs (PC/모바일 모의 패킷), tests/pose-budget.test.mjs (전송량) |
| 멀티플레이·저장 | src/world/pair.ts, api/{profile,garden}.js, server/{profile-state,profile-token,village-rows}.js | src/render/profile.ts, src/render/farming/garden-sync.ts | tests/{profile-api,server-runtime,village}.test.mjs, tools/check.mjs |
| 장기 스토리·출석 | src/world/{island-chronicle,hourly-quests}.ts, attendance.js, life-calendar.js, quest-save.js | src/render/{tale-book,life-calendar,quest-book}.ts | tests/{island-chronicle,quest-variety}.test.mjs, tools/{chronicle-check,life-calendar-check}.mjs |
| 배포·운영 | .github/workflows/island.yml, vercel.json, tools/{build,production-smoke,deployed-api-check}.mjs | 공개 입장 web/index.html / 인증 api/game.js | docs/ops/release-runbook.md, tests/{production-smoke,server-runtime,ai-rules}.test.mjs, 배포 전후 API 상태 확인 |
| 관리실 | server/admin/ (api/world.js 경유) | web/admin/, web/error-report.js, tools/admin/schema.sql | docs/ops/admin-page.md, tests/admin-page.test.mjs, tools/admin/check.mjs |

공용 진입점 src/main.ts 및 web/index.html의 변경은 작게 유지하고, 여러 작업자가 동일 파일을 수정할 경우 먼저 담당 경로를 조정한다. 대규모 리팩터링이나 포맷 변경은 기능 변경과 분리한다.

## 다음 품질 개선

도메인별 E2E를 기존 전체 검사와 분리된 선택 검증으로 먼저 만든다. 전체 검사 자체는 유지한다. GPU 비교는 고정 시간·화면 크기·카메라에서 실제 A/B를 실행한 뒤 조명/후처리별 성능 수치를 결정한다. 작은 반복 메시 인라인 포맷 유지, 큰 랜드마크 한 개로 GLB 지연 로딩을 실험하며 비공개 게임 로딩/저장 호환성 확인. 유료 멀티모달 API·유료 러너·컨테이너 서비스는 도입하지 않는다.

- 전망대 지붕 native 모델: src/render/park-roof-native.ts, 생성 park-roof-native-data.ts, 소스 tools/atelier/park-roof-glb.py, 압축 tools/atelier/pack-native-park-roof.mjs, 검사 tests/render/park-roof-native.test.mjs. 상세 수치는 docs/pilots/garden-roof-native-pilot.md 참고.

## 기능 추가 전 3분 점검 — 실제 파일 지도와 이름 규칙

- `node tools/repo-map.mjs --summary`는 현재 파일 수와 큰 비생성 파일을 읽지 않고 표시한다. `node tools/repo-map.mjs fishing` (또는 `낚시`, `cards`, `주민`, `saves`, `graphics`, `operations`)은 현재 파일 이름으로 레이어별 실제 경로를 조회한다. `--file src/world/online-cards.ts`는 해당 파일의 export/import와 역할을 출력한다. 생성 파일은 내용을 펼치지 않고 생성 표시만 한다. 이름 기반 매칭은 탐색 보조이며 모든 종속 테스트를 자동 보장하지 않는다.
- `node tools/repo-map.mjs cards --check`는 해당 이름의 집중 테스트만 실행하고 전체 상세 로그를 `.local-only/domain-check-*`에 보존한다. 빨리 반복할 때 사용하지만 통합 전 `verify:ai` 및 해당 실제 브라우저 검사 필수. 다른 기능의 교차 회귀 검사 생략 금지.
- 신규 코드 폴더/파일은 영문 소문자 kebab-case, 기능명 중심. 접미어 `-save`는 저장 구조, `-view`/`-menu`는 UI, `-data`/`-runtime`는 생성 페이로드, `-check.mjs`는 실제 검수 도구, `.test.mjs`는 자동 테스트로 쓴다. 기존 파일명은 역할이 명확할 때 보존하며 대규모 일괄 이동·이름 변경 금지. `tests/meta/repo-map.test.mjs`가 코드 경로를 자동 확인한다. 루트 AGENTS/CLAUDE/GEMINI, CI·도구 관례명, Blender 내부 MAT_/COL_/SOCK_/ANIM_ 이름은 별도 계약이므로 예외다.
- 레이어 의존: `src/world` 순수 도메인 → `src/render` 시각/상호작용 → `src/app` 기능 조립 → `src/main.ts` 얇은 시작점. `api`는 인증·요청 검증→`server` 저장/동시성→공유 순수 규칙; 런타임 JS가 추적되지 않는 raw TS를 직접 import하면 실패. `server/online-cards-runtime.js`는 도구로만 재생성, 생성 일치 검사로 두 구현의 분기를 막는다. 원본 생성 스크립트, 참조하는 소비 코드, 테스트는 검색 제외하지 않는다.

## 운영 안정성 및 확장 순서

- PR: 린트·타입·월드·렌더·빌드·Blender·격리 E2E + 실제 Vercel 검수판 입장 및 API 시작/인증 확인. 운영 main: 기존 CI 작업의 `production-smoke`가 정확한 main SHA에 대한 Vercel 성공을 최대 2분 기다리고 실제 운영 저장·농사·카드 API에 인증 없는 읽기만 보낸다(401 정상, 5xx/잘못된 인증 상태 실패). main이 바뀌면 다른 배포를 검사하지 않는다. 운영 빌드의 실저장 읽기 전용 검증과 새 기기 복구 회귀를 유지하고 실제 사용자 계정 저장 여부와 구별한다. 검사 실패 시 운영 완료라고 보고하지 않고 [배포·되돌리기 절차](ops/release-runbook.md)를 따른다. 새 유료 러너/API/별도 서버 없음.
- 과거 실측 #39 기준: src 524개 약 4.14MB, src/main.ts 961줄(렌더러 조립 추출 전), tools/check.mjs 619줄. 우선순위는 main.ts에서 부트스트랩·HUD·입력·씬 전환·프레임을 안전한 단위로 추출, 기존 E2E를 도메인별로 독립화, 반복 에셋 공유와 지연 초기화/메모리·번들 실측이다. 기존 전체 게임의 경로·저장 ID·입장 인증·그림자·저사양 티어를 변경 없이 보존한다. 안전한 조립 분리와 새로운 기능은 같은 커밋에서 섞지 않는다.
- 그래픽 작업 도구: Blender와 Material Maker는 원본/재질 제작, Three.js는 실행 렌더, glTF Transform은 GLB 검사·필요한 압축 선택, 기존 native/인라인 포맷과 실측 비교. 새 그림자/후처리/텍스처는 성능과 화면 증거를 먼저 확보한다. 자세한 에셋 기준은 `docs/art/art-direction.md` 단일 원본을 따른다.

- Seasonal boutique: append-only outfit indices in `src/world/player-clothes.ts`, seasonal entries/costs in `src/world/season-clothes*.ts`, geometry in `src/render/season-*.ts`, and fitting UI in `src/render/tailor-*.ts`. Keep profile wardrobe bounds in sync with catalog tests.
- 거래소·광산: `src/world/{stock-market,mine,new-town-save}.` 규칙·저장 검증, `src/render/{exchange-room,exchange-menu,mine-room,mine-menu}.ts` 실내 씬, `src/app/town-room.ts` 지연 초기화. 공개 광장 기존 길 위 출입 안내만 제공하며, 기존 밭·장식·작물 데이터를 변환하거나 제거하지 않는다. `tools/new-town-check.mjs` 로컬 합성 계정으로 거래·곡괭이·채광·판매 검수.
