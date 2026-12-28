# 꾸익역에서 가는 세 섬

꾸익역에서 단국섬, 꾸버랜드, 미래도시를 고르면 열차가 들판과 바다를 건너는 동안 블렌더로 만든 새 섬을 불러온다. 섬의 역에 내리면 내 캐릭터(옷·머리·모자 그대로)와 펫으로 꾸익섬처럼 걸어 다닌다. 하늘에서 보기, 실제 시각과 날씨도 지원한다. 농사·저장·친구 동행은 아직 없다. 놀이기구와 자동차 임무가 있는 기존 꾸버랜드·미래도시는 같은 화면의 아래쪽 단추로 간다.

## 흐름

| 단계 | 파일 |
|---|---|
| 섬 만들기 | `tools/atelier/<섬>/` → `.local-only/<섬>/<섬>.glb` |
| 줄여서 저장소에 넣기 | `node tools/atelier/pack/pack.mjs <섬>` → `assets/islands/<섬>.<번호>.br` |
| 빌드 | `tools/island-visits.mjs` → `private/islands/` (공개 폴더 `dist/`에는 넣지 않는다) |
| 받기 | `api/islands.js`, 입장권 `server/visit-ticket.js` (입장한 사람에게 하루 동안) |
| 화면 | `src/app/far-islands.ts`, `src/render/station-choice.ts`, `src/render/island-trip.ts` |
| 기차 여행 | 순수 규칙 `src/world/island-ride.ts`, 장면·안내·일행·내려받기 `src/render/island-ride/` |
| 도착과 산책 | `tools/atelier/explore/` (세 섬이 함께 쓴다) |

- 섬을 다시 만들면 **반드시 pack을 다시 돌려** 함께 커밋한다. 안 하면 게임에는 이전 모습이 남는다.
- 한 조각은 4 MB 이하다. 호스트가 4.5 MB보다 큰 응답을 보내지 않는다.
- 섬은 별도 iframe에서 열린다. 돌아오면 iframe을 없애 메모리를 모두 돌려준다. 섬에 있는 동안 본섬은 그리지 않는다.
- 캐릭터와 펫은 본게임이 만든 것을 섬 창으로 그대로 넘긴다(`Handover.party`). 섬 창은 다른 창에서 온 숫자 배열을 알아보도록 준비하고(`explore/party.js`), 돌아갈 때 본게임이 정리한다.
- 단국섬과 꾸버랜드의 바다역은 코드로 짓는다(`explore/sea-stop.js`). 미래도시는 도시의 실제 열차 시간표를 맞춰 승강장에 세운다(`explore/city-stop.js`). 미래도시 승강장 계단은 걸을 수 없어 역 앞 광장에서 내린다.
- 걷기는 `explore/follow.js`, 발밑과 벽은 `explore/near.js`, 시야를 가린 건물·나무를 뚫어 보이는 것은 `explore/cut.js`가 맡는다. 섬 그림자는 한 번만 그리므로 움직이는 캐릭터는 둥근 그림자를 따로 쓴다.
- 둘러본 곳 수는 그 여행 동안만 센다. 저장하지 않는다.
- 섬 페이지만 따로 열면(일행이 없으면) 예전처럼 눈높이로 걷는다.
- 휴대폰은 해상도와 그림자를 낮추고(`viewer/cargo.js`의 `light`), 먼 나무와 꽃은 단순한 모양으로 바꾼다(`viewer/distant.js`).

## 검사

```bash
npm run build && node tools/islands-check.mjs dankook 390
```

섬 이름과 화면 너비를 바꿔 여섯 번 돌린다. 실제 서버 코드로 입장, 끊긴 연결 다시 받기, 도착, 걷기, 하늘에서 보기, 돌아오는 열차를 확인한다.

지도: © OpenStreetMap contributors, Overture Maps · 지형: AWS Terrain Tiles · 날씨: Open-Meteo
