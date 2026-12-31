# 꾸익역에서 가는 세 섬

> **지금은 닫혀 있다 (2026-12-29, 소유자 결정).** 꾸익역은 언덕항구로 바뀌었고 원래 꾸버랜드에는 유람선으로 간다. 단국섬, 에버랜드를 본뜬 꾸버랜드, 미래도시, 예전 미래도시 화면은 게임에 나오지 않고, 꾸익역에서는 원래 꾸버랜드(놀이공원)로만 간다. 코드와 섬 파일은 그대로 있다.
> 여닫는 곳은 `src/world/travel/station-lines.ts`의 `openLines` 한 줄이다. 이름을 넣고 다시 빌드하면 행선지, 섬 파일 내려받기, 친구 따라가기, 이발소 안내가 함께 돌아온다. 닫힌 섬의 파일은 `private/islands/`에 넣지 않고, `api/islands.js`는 404로 답한다.
> 섬에서 산 옷·가구·장비와 `home.isles` 기록은 저장과 검사 규칙에 그대로 있어 계속 쓸 수 있다. 섬 검사 도구는 닫혀 있으면 `NOT RUN`을 알리고 끝난다.

꾸익역에서 단국섬, 꾸버랜드, 미래도시를 고르면 열차가 들판과 바다를 건너는 동안 블렌더로 만든 새 섬을 불러온다. 섬의 역에 내리면 내 캐릭터(옷·머리·모자 그대로)와 펫으로 꾸익섬처럼 걸어 다닌다. 하늘에서 보기, 실제 시각과 날씨도 지원한다. 농사·저장·친구 동행은 아직 없다. 놀이기구와 자동차 임무가 있는 기존 꾸버랜드·미래도시는 같은 화면의 아래쪽 단추로 간다.

## 흐름

| 단계 | 파일 |
|---|---|
| 섬 만들기 | `tools/atelier/<섬>/` → `.local-only/<섬>/<섬>.glb` |
| 줄여서 저장소에 넣기 | `node tools/atelier/pack/pack.mjs <섬>` → `assets/islands/<섬>.<번호>.br` |
| 빌드 | `tools/island-visits.mjs` → `private/islands/` (공개 폴더 `dist/`에는 넣지 않는다) |
| 받기 | `api/islands.js`, 입장권 `server/visit-ticket.js` (입장한 사람에게 하루 동안) |
| 화면 | `src/app/far-islands.ts`, `src/render/city/station-choice.ts`, `src/render/travel/island-trip.ts` |
| 기차 여행 | 순수 규칙 `src/world/travel/island-ride.ts`, 장면·안내·일행·내려받기 `src/render/island-ride/` |
| 도착과 산책 | `tools/atelier/explore/` (세 섬이 함께 쓴다) |

- 섬을 다시 만들면 **반드시 pack을 다시 돌려** 함께 커밋한다. 안 하면 게임에는 이전 모습이 남는다.
- 한 조각은 4 MB 이하다(미래도시만 4.3 MB). 호스트가 4.5 MB보다 큰 응답을 보내지 않는다.
- 섬은 별도 iframe에서 열린다. 돌아오면 iframe을 없애 메모리를 모두 돌려준다. 섬에 있는 동안 본섬은 그리지 않는다.
- 캐릭터와 펫은 본게임이 만든 것을 섬 창으로 그대로 넘긴다(`Handover.party`). 섬 창은 다른 창에서 온 숫자 배열을 알아보도록 준비하고(`explore/party.js`), 돌아갈 때 본게임이 정리한다.
- 단국섬과 꾸버랜드의 바다역은 코드로 짓는다(`explore/sea-stop.js`). 미래도시는 도시의 실제 열차 시간표를 맞춰 승강장에 세운다(`explore/city-stop.js`). 미래도시 승강장 계단은 걸을 수 없어 역 앞 광장에서 내린다.
- 걷기는 `explore/follow.js`, 발밑과 벽은 `explore/near.js`, 시야를 가린 건물·나무를 뚫어 보이는 것은 `explore/cut.js`가 맡는다. 섬 그림자는 한 번만 그리므로 움직이는 캐릭터는 둥근 그림자를 따로 쓴다.
- 둘러본 곳 수는 그 여행 동안만 센다. 저장하지 않는다.
- 섬 페이지만 따로 열면(일행이 없으면) 예전처럼 눈높이로 걷는다.
- 휴대폰은 해상도와 그림자를 낮추고(`viewer/cargo.js`의 `light`), 먼 나무와 꽃은 단순한 모양으로 바꾼다(`viewer/distant.js`).

## 크기와 사람 기준 (세 섬 공통)

섬은 실제 미터로 만들고, 캐릭터는 꾸익섬과 같은 크기(배율 1, 키 약 2.06)로 세운다. 배율은 `island-ride/party.ts`의 `islandSize` 한 곳에서만 정한다.

| 물건 | 크기 (m) |
|---|---|
| 문 | 높이 2.2~2.4 (캐릭터보다 한 뼘 높게), 한 짝 폭 0.95 이상, 큰 현관은 두 짝 이상 |
| 층 높이 | 3.6~4.5, 1층 현관은 더 높아도 된다 |
| 의자 앉는 높이 | 0.43~0.48 |
| 난간 | 1.05~1.15 |
| 계단 한 칸 | 높이 0.15~0.18, 깊이 0.26~0.34 |
| 자동차 | 4.4 × 1.8 × 1.45 |
| 바다역 열차 | 본섬 열차 모형의 1.75배 (문 높이 약 2.9, 승강장과 바닥이 같은 높이) |

- 건물의 바닥 넓이와 층수는 지도 값을 지킨다. 캐릭터에 맞추려고 건물을 줄이거나 늘리지 않는다.
- 이름 없는 사람 모형은 블렌더에서 만들지 않는다. 섬에는 게임의 캐릭터와 그 섬의 주민만 있고, 게임이 직접 세운다. 단국섬 조각상은 작품이라 남긴다.
- 누가 어느 섬 어디에 있고 무슨 말을 하는지는 `src/world/far-isles/`, 모습과 몸짓은 `src/render/island-ride/{locals,figures}.ts`, 섬에서 세우고 산책시키고 말을 거는 것은 `tools/atelier/explore/{locals,talk}.js`가 맡는다. 단국섬 주민은 DKRC 범진·태영·서연, 꾸버랜드는 조현덕·김호빈·김원식·조다현, 미래도시는 띠리·모아·로로·해미·부엉·싹둑이다. 우리 캐릭터는 세 섬 모두에 있고, 지금 플레이하는 캐릭터만 빠진다.
- 크기 검사는 각 섬의 `scale.py`가 한다.

## 검사

```bash
npm run build && node tools/islands-check.mjs dankook 390
```

섬 이름과 화면 너비를 바꿔 여섯 번 돌린다. 실제 서버 코드로 입장, 끊긴 연결 다시 받기, 도착, 걷기, 하늘에서 보기, 돌아오는 열차를 확인한다.

지도: © OpenStreetMap contributors, Overture Maps · 지형: AWS Terrain Tiles · 날씨: Open-Meteo

## 그래픽 부담 (휴대폰 기준)

`tools/islands-check.mjs`가 도착 직후 한 장면을 재고, 그리기 요청 1,250번 또는 삼각형 130만 개를 넘으면 실패한다. 가장 무거운 단국섬이 약 1,010번·106만 개(2026-12-28)이고, 남은 몫은 퀘스트·러닝 같은 콘텐츠 자리다. 실제 휴대폰의 속도는 아직 재지 못했다.

- 걷는 동안 사람·펫과 건물의 잔부품은 본섬과 같은 방식으로 묶어 그린다(`tools/atelier/explore/crowd.js`). 도착 장면의 그리기 요청이 단국섬 1,129→695, 미래도시 1,118→721, 꾸버랜드 861→422번이 됐다(2026-12-29). 하늘에서 볼 때는 겹친 바닥의 순서가 바뀌지 않게 하나씩 그린다. 새 재질 처리는 `looks.js`의 `USE_BATCHING` 줄을 지키고, `node tools/islands-draw-check.mjs dankook`으로 묶기 전후 그림을 비교한다.
- 무게의 절반 이상은 나무다. 가까운 나무만 온전히 그리고(`viewer/crowd.js`), 멀수록 잎 수를 줄인다(`viewer/distant.js`).
- 드문 나무는 240m 칸으로 묶어 요청 수를 줄인다(`viewer/placement.js`).
- 새 물건은 재질을 새로 만들지 말고, 되풀이되는 것은 같은 모양을 나눠 쓴다(인스턴스).

## 꾸익섬의 기본 놀이 (세 섬 공통)

- **뿅망치**(H, 꾹 누르면 힘이 모임): 2.2m 안의 주민을 친다. 톡 치면 넘어지고, 힘껏 치면 납작해졌다가 일어난다. 시간과 모양은 꾸익섬과 같다. 꾸익섬에서 뿅망치를 끈 사람에게는 단추가 나오지 않는다.
- **펫 안기**(C): 따라오는 펫 가운데 가장 가까운 펫을 안고 걷는다.
- **놀이**(P): 놀잇감 여섯, 춤 셋, 표정 여섯. 땅에 놓는 놀잇감은 평평하고 트인 곳에서만 나와서, 떠 있거나 벽에 박히지 않는다.
- 캐릭터의 동작은 게임 쪽 `src/render/island-ride/basics.ts`, 단추와 규칙은 섬 쪽 `tools/atelier/explore/basics/`. `#explore`에 `busy`가 붙은 동안(낚시, 운전 등)에는 단추를 숨긴다.

## 섬에서 할 거리

단국섬과 미래도시에만 있다. 꾸버랜드는 놀이공원 형식을 그대로 둔다. 규칙·값·보상은 게임 쪽이 정하고, 섬 화면은 부탁만 한다.

| 무엇 | 규칙 (`src/world/far-isles/life/`) | 섬 화면 (`tools/atelier/explore/life/`) |
| --- | --- | --- |
| 퀘스트·수첩 | quest-list, more-quests, quests | guide, book |
| 낚시 (흔한·희귀·전설, 연못마다 다른 물고기) | fish, pond-fish, purse | waters, ponds (연못 위치), angle |
| 섬 낚시 장비 (낚싯대·찌·릴·미끼) | gear | tackle-box, 모형은 `src/render/island-ride/life/isle-tackle.ts` |
| 몬스터·보스 (잡으면 종이별) | foes | hunt, duel, foe-shapes, foe-shapes-more, foe-parts |
| 탈것·거리의 차·술래잡기·배달·태우기 | rides, drive | wheels, garage, street, patrol, jobs |
| 지하철 | | subway, cabin |
| DKRC 러닝, 학식, 추억, 지각 달리기 | track, meals, memories | crew-run, campus |
| 상점 (옷·펫 옷·가구·머리) | ../wares, `src/world/wardrobe/hair.ts` isleCuts, `furniture-sets.ts` islandStart 이후 | shop, shop-shapes |

- 저장은 집 기록의 `isles` 한 칸(짧은 이름과 정수의 목록, 최대 420개)이다. 이름은 바꾸지 않고 더하기만 한다. 고치면 `node tools/farm-runtime.mjs`로 서버 묶음을 다시 만든다.
- 보상과 결제는 `src/render/island-ride/life/keeper.ts`, 상점은 `counter.ts`가 꾸익섬 가게와 같은 함수로 처리한다. 입어 보기(`fitting.ts`)는 저장하지 않는다.
- 섬 옷은 옷장과 펫 옷장의 '먼 섬' 줄에 가진 것만 보인다. 섬 가구 모형은 섬이 뜬 뒤에 받는다(첫 묶음 용량 때문).
- 종이별(`star.all`)은 몬스터를 잡으면 늘고 특별한 낚시 장비 값으로 쓴다. 섬 장비를 벗으면 꾸익섬 장비로 돌아간다.
- 과잠은 몸 `varsity`와 무늬 `dee`(D 글자)를 쓰고, 소매는 `trim` 색이다. 옷을 더하면 `server/profile-state.js`의 옷 수도 함께 올린다. 올리지 않으면 저장이 거절된다.
- 물건은 다가갈 때 한 프레임에 하나씩 만들고 멀어지면 그리지 않는다. 새 물건은 `props.add`로 놓으면 이 규칙을 따른다.
- 열쇠: E 가까운 일, 스페이스(칼·창을 들었을 때)와 R 휘두르기, Q 칼·창 들기·바꾸기·넣기, V 탈것, B 수첩, 운전 중 H 경적·J 할 일·스페이스 브레이크.
- 전투는 꾸익섬 원정과 같은 것을 쓴다(`src/world/combat/`, `src/render/combat/`). 칼·창 동작이 각 5가지이고 누를 때마다 다음 동작으로 넘어간다. 날 끝이 몸에 닿는 프레임에 인물이 몬스터의 `userData.blow`에 남기고, `hunt.js`가 그 프레임에 피해와 밀림을 넣는다. 0.14초가 지나도 남긴 것이 없으면 거리로 판정한다.
- 휘두르는 박자는 꾸익섬과 섬이 같다(`world/combat/swing.ts`, `beat.ts`): 누르고 0.12초에 닿고 0.44초마다 이어지며, 휘두르는 중에 누른 한 번은 기억했다가 바로 잇는다. 스페이스를 꾹 눌러도 이어진다.
- 꾸익섬과 여행섬에서는 F가 손에 든 것(도구, 칼·창 휘두르기)이고, 문·대화 같은 가까운 일과 인사, 달섬 높이뛰기는 스페이스다(`app/input/island-keyboard.ts`).
- 함께 사냥할 때 때린 만큼 내 화면의 체력바가 바로 줄고(`render/hunt-sync.ts`의 `hit`), 타격은 `hunt-blows.ts`가 차례로 보낸다. 답을 기다리는 사이 쌓인 타격은 한 요청에 `hits`(최대 5)로 묶는다. 서버가 거절하면 바가 서버 값으로 돌아온다. 4월드 서버의 최소 간격은 한 번에 300ms.
- 전투를 고치면 `node tools/four-worlds/monster-sweep.mjs [섬]`으로 여행섬 몬스터 110마리를 칼·창으로 한 번씩 잡아 본다(타격 수, 서버 체력, 동전 자리까지 확인, 전체 약 10분). 단국섬·미래도시는 `tests/render/isle-hunt.test.mjs`가 다시 나타난 몬스터까지 본다.
- 잡은 보상은 먼저 가방에 저장하고 나서 동전과 상자로 떨어뜨려 보여 준다(`render/combat/spoils.ts`). 줍지 않고 떠나도 잃지 않고, 주워도 두 번 받지 않는다. 금액은 서버가 보상을 적은 순간 쓰러진 자리에 뜨고(`render/combat/reward-label.ts`), 동전은 따라다니는 펫이 주워 온다(`render/pet-commands/gathering.ts`). 펫이 없으면 스스로 날아온다.
- 하트 5개(`duel.js`, 숫자는 `world/combat/hearts.ts`). 사나운 몬스터와 먼저 맞은 몬스터는 바닥에 원을 그린 뒤 덮치고(`temper.ts`), 원이 붉어지면 더 따라오지 않으니 비켜서면 된다. 하트가 다하면 10초 어질어질, 친구가 곁에 오면 바로 일어난다. 싸움이 끝나고 6초 뒤나 무언가 먹으면 돌아온다. 저장하지 않으며 마일·물건·옷은 잃지 않는다.
