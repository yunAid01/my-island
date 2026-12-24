# 꾸익 섬 작업 경로 안내

현재 운영 저장소는 yunAid01/my-island만 사용한다. 기존 ISLAND·kkuik-island는 별개의 프로젝트다.

## 검수 루프 (무료 로컬)

- Node 22.20 이상, npm ci로 의존성을 설치한 상태에서 `npm run verify`: 타입 → 순수 규칙 테스트 → 렌더 테스트 → 빌드. 단계가 실패하면 중단.
- `npm run verify:browser`: 기존 실제 게임 경로 및 두 격리 세션 테스트. Chromium 설치 필요 (`npx playwright install chromium --only-shell`). 기존 GitHub Actions의 전체 게이트를 생략하는 대체 수단은 아니다.
- `npm run verify:visual -- baseline` 후 변경본에서 `npm run verify:visual -- candidate baseline`: PC 1280×720/모바일 390×844, 낮/밤 광장과 도감 화면의 실제 게임 픽셀 차이와 결함 후보 이미지 비교. 기준 시간, 난수, 애니메이션 프레임, 화질을 고정한다. 기준과 후보는 같은 컴퓨터·브라우저로 찍고 변경을 직접 검토한다. 결과는 .local-only/visual-review이며 저장소나 운영 서버에 보내지 않는다. 차이 >0.5%는 리뷰 표시, 의도된 변경도 있을 수 있으므로 자동으로 기준 업데이트하지 않는다.
- `npm run verify:work`: 실제 게임의 테스트 전용 격리 진입점으로 가까운 작업 위치·낚시 방향·가구 수량 UI를 검사한다. 테스트 번들은 운영에 쓰지 않는다.
- 작업 브랜치 push와 PR의 중복 CI를 없애고 main push 및 PR 검수는 유지한다.
- `npm run verify:park`: 꾸버랜드 주민 대화와 근접 벌목을 PC/모바일에서 검사한다.
- 실제 두 기기 운영 계정, 네트워크나 장기 FPS 확인은 격리 검수와 구별한다.
- 무료 한도를 넘는 CI, 서버, 배포 및 모델 API는 사용하지 않는다. 로컬 검수 뒤 한 번에 검수판을 올리고 비용이 발생할 수 있으면 중단한다.

## 기능별 경로

| 기능 | 규칙 | 렌더·UI | 검수 |
|---|---|---|---|
| 낚시 | src/world/{fishing,fish-guide,waters,cast-quick,mileage}.ts | src/render/{fishing,angling,fish-journal,aquarium-view}.ts | tests/{fishing,fish-guide,mileage-rewards}.test.mjs |
| 농사·벌목·제작 | src/world/{fields,settlement,farm-motion,work-stance,workbench,orchard,meadow}.ts | src/render/{workshop,settlement-view,garden-sync,orchard-view}.ts | tests/{farm-plots,farm-motion,work-stance}.test.mjs, tests/render/farm-action.test.mjs |
| 가구 | src/world/{furniture,room-decor,house-plan}.ts, furniture-stock.js | src/render/{room-editor,room-shelf,furniture-ledger,room-furnishings,indoor-play,appliances}.ts | tests/furniture.test.mjs, tests/render/{room-decor,room-shelf,room-activities}.test.mjs |
| 주민·보따 | src/world/{resident-life,neighbor-walk,botta-village,park-social}.ts | src/render/{neighbors,botta,park-parade,park-festival}.ts | tests/{resident-life,botta-village,park-social}.test.mjs |
| 꾸버랜드 | src/world/{theme-park,park-social,park-pet-play}.ts | src/render/{theme-park,park-festival,park-parade,park-panel}.ts | tools/fair-check.mjs, tools/ride-check.mjs |
| 원정·몬스터 | src/world/{islands,terrain,journey,field-monsters,field-spawns}.ts | src/render/{atlas,land,monster,errands}.ts | tests/field-monsters.test.mjs, tools/portal-check.mjs |
| 시간대·화질·모델 | src/world/sunlight.ts | src/render/{daylight,graphics-quality,scenery-pass,binary-mesh,atelier}.ts | tests/render/, tools/atelier/export.py |
| 멀티플레이·저장 | src/world/pair.ts, api/, server/ | src/render/{profile,garden-sync}.ts | tools/check.mjs |

공용 진입점 src/main.ts 및 web/index.html의 변경은 작게 유지하고, 여러 작업자가 동일 파일을 수정할 경우 먼저 담당 경로를 조정한다. 대규모 리팩터링이나 포맷 변경은 기능 변경과 분리한다.

## 다음 품질 개선

도메인별 E2E를 기존 전체 검사와 분리된 선택 검증으로 먼저 만든다. 전체 검사 자체는 유지한다. GPU 비교는 고정 시간·화면 크기·카메라에서 실제 A/B를 실행한 뒤 조명/후처리별 성능 수치를 결정한다. 작은 반복 메시 인라인 포맷 유지, 큰 랜드마크 한 개로 GLB 지연 로딩을 실험하며 비공개 게임 로딩/저장 호환성 확인. 유료 멀티모달 API·유료 러너·컨테이너 서비스는 도입하지 않는다.
