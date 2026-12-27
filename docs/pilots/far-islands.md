# 꾸익역에서 가는 세 섬

꾸익역에서 단국섬, 꾸버랜드, 미래도시를 고르면 블렌더로 만든 새 섬이 게임 위에 열린다. 하늘에서 보기와 걸어보기, 실제 시각과 날씨를 지원한다. 농사·저장·친구 동행은 아직 없다. 놀이기구와 자동차 임무가 있는 기존 꾸버랜드·미래도시는 같은 화면의 아래쪽 단추로 간다.

## 흐름

| 단계 | 파일 |
|---|---|
| 섬 만들기 | `tools/atelier/<섬>/` → `.local-only/<섬>/<섬>.glb` |
| 줄여서 저장소에 넣기 | `node tools/atelier/pack/pack.mjs <섬>` → `assets/islands/<섬>.<번호>.br` |
| 빌드 | `tools/island-visits.mjs` → `private/islands/` (공개 폴더 `dist/`에는 넣지 않는다) |
| 받기 | `api/islands.js`, 입장권 `server/visit-ticket.js` (입장한 사람에게 하루 동안) |
| 화면 | `src/app/far-islands.ts`, `src/render/station-choice.ts`, `src/render/island-trip.ts` |

- 섬을 다시 만들면 **반드시 pack을 다시 돌려** 함께 커밋한다. 안 하면 게임에는 이전 모습이 남는다.
- 한 조각은 4 MB 이하다. 호스트가 4.5 MB보다 큰 응답을 보내지 않는다.
- 섬은 별도 iframe에서 열린다. 돌아오면 iframe을 없애 메모리를 모두 돌려준다. 섬에 있는 동안 본섬은 그리지 않는다.
- 휴대폰은 해상도와 그림자를 낮추고(`viewer/cargo.js`의 `light`), 먼 나무와 꽃은 단순한 모양으로 바꾼다(`viewer/distant.js`).

## 검사

```bash
npm run build && node tools/islands-check.mjs dankook 390
```

섬 이름과 화면 너비를 바꿔 여섯 번 돌린다. 실제 서버 코드로 입장, 끊긴 연결 다시 받기, 도착, 걷기, 복귀를 확인한다.

지도: © OpenStreetMap contributors, Overture Maps · 지형: AWS Terrain Tiles · 날씨: Open-Meteo
