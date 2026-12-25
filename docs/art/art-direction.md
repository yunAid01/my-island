# 꾸익섬 아트 방향 · 공통 검수 기준

목표는 독자적인 꾸익섬의 따뜻하고 입체적인 생활 게임이다. 컨셉 이미지나 다른 게임은 분위기·가독성 참고용이며, 실제 플레이 화면과 원화의 정체성을 기준으로 판단한다.

최종 그래픽 목표와 장면별 비교는 [그래픽 목표](graphics-goal.md)에 있다.

## 조형: 세 번의 작은 검수
1. **실루엣·비례**: 무채색, 기준 꾸익씨와 정면·측면·45도·실제 카메라 비교. 실제 문·난간·보행 높이와 기존 충돌 좌표를 보존한다.
2. **구조**: 주춧돌·이음새·지지대·경첩·손잡이가 실제 연결되고 접지되는지 확인한다. `tools/atelier/shapes.py`의 공용 skin/lathe/tube/rail/mesh를 먼저 재사용한다. 원시 형상은 필요한 경우만; 같은 덩어리에 색만 바꿔 다른 종으로 보이게 하지 않는다.
3. **표면**: 작은 베벨·재질별 거칠기·명도와 채도의 미세한 변화·정적 접촉 음영. 기본 수치는 각 물체의 실제 크기에 비례하며 예외를 허용한다. 작은 소품부터 실험하고 전체 색이나 파이프라인을 일괄 교체하지 않는다.

비교 대상: 정적 생활 소품은 기존 차/벤치(`tools/atelier/tea.py`), 자연물은 `tools/atelier/woodland.py`, 항구 조형은 실제 인게임 기존 전망대. 원화는 `references/characters/kkuik-sheet.webp`, 섬별 물성은 `references/terrain.md`를 따른다. 박꾸익은 검은 눈 외곽선과 눈동자 없는 흰 안쪽을 유지한다. 생물은 골격·등선·복부·관절·접지점, 장비는 손잡이·지지대·체결부를 실제 비례와 동작에서 확인한다. 기준 에셋의 파일·버전·렌더를 기록하고 새 기준은 직접 검수 후 확정한다.

## 테크니컬 아트 규격 (꾸익섬 적용판)

### 반드시 지킬 호환성 계약
- 좌표: 게임은 Y-up, +Z 전방. glTF를 사용하는 경우 미터 단위·Y-up/+Z forward 규격을 따른다. Blender의 Z-up과 기존 `shapes.py` 변환/내보내기에서 축 변환은 정확히 한 번만 적용. 기존 모델 스케일·월드 위치·보행/충돌·저장 ID를 보존한다.
- 원점: 지면 고정 에셋 **전체의** 접지 기준은 바닥 중심. 지붕·손잡이·부유물·애니메이션 관절은 실제 부착점·회전축을 사용한다. 정적 메시 변환은 필요시 적용하되 리깅/애니메이션에 임의 Apply 금지. 지면 접지 오차 목표 ±0.005m는 실제 지면 기준이며 장면 스케일·경사에 맞춰 판단한다.
- 색 공간: 색 정보를 담은 BaseColor/Emissive 텍스처는 sRGB, normal·roughness·metalness·AO는 Linear 데이터. 텍스처를 쓰는 경우 UV 방향·반복·normal +Y를 검수한다. ORM 채널 사용 시 R=AO, G=roughness, B=metallic; 별도 텍스처가 필요 없는 객체에는 강제하지 않는다.
- 신규 제작 파일 이름은 MAT_<material>_<tone>, COL_<name>, SOCK_<part>, ANIM_<action> 등을 권장한다. 기존 이름/스크립트/바인딩은 유지. 충돌은 실제 게임의 월드 규칙을 기준으로 검증하고 이름만으로 자동 적용된다고 가정하지 않는다.

### 권장 예산 (절대 상한 아님)
| 유형 | 시작점 삼각형 | 텍스처 선택 |
|---|---:|---|
| 반복 식생·울타리·돌 | 400 이하 | 무텍스처 또는 공유 128–256px |
| 소품·가구·어류 | 1,200 이하 | 무텍스처 또는 공유 256–512px |
| 플레이어·주요 펫 | 3,500 전후 | 기존 리깅·표정과 피부 우선, 필요시 512px |
| 큰 랜드마크·놀이기구 | 8,000 전후 | 필요시 1024px 이하, 공유 재질·반복 파츠·LOD |

재질 해상도는 화면 내 차지하는 픽셀과 타일링 기준으로 판단한다. 256px/m를 참고하되 작은 자산·멀리 있는 물체·큰 지형은 예외. 베벨 초기값 목재 0.015m, 석재 0.03m, 금속 0.008m, 1–2 segments는 사람 크기의 소품에서만 참고; 부품 치수·틈새·실루엣에 비례해 조절하고 작은 디테일을 잠식하지 않도록 한다. 거칠기 시작 범위 wood 0.65–0.85, stone 0.80–0.95, fabric 0.85–0.98, metal 0.25–0.45. 젖은 바위·유약·물·거울 등 의도된 예외 허용.
예산 초과는 자동 실패가 아니라 **근거 있는 검토 대상**. 화면과 반복 개수·draw call·전체 장면 GPU 메모리·번들·실제 측정값을 함께 확인. 실제 전망대 10,120 tris는 외관 유지·native 17,952B·draw 감소 근거로 통과했다.

### 제작·최적화 선택
- 재질 공용화: wood warm/dark, stone, grass, roof, fabric, brass, plaster 등 필요한 재질부터 원본 `.ptex`나 Blender 그래프를 만든다. 원본과 내보내기 명령을 보존하고, 해상도·재질·시각 차이 없으면 기존 아틀라스/색 팔레트/정적 접촉 음영을 사용한다. Vertex AO는 지원하는 포맷에만 실제 값으로 저장; 조명이 이미 어두운 부분을 이중으로 과장하지 않는다.
- static/skinned 경로 분리. GLB는 선택적 교환 포맷으로 inspect → 비파괴 dedup/prune → 필요한 경우 weld/quantize/압축 → 크기·바운드·재질·시각 검수. skinned는 관절·이름·키프레임·표정·hard edge를 지키며 자동 simplify 금지. 기존 atlas/zlib/native PBR 포맷이 더 가벼우면 사용.
- 인증 경계: `api/game.js`를 거치는 기존 비공개 `private/game.txt` 서빙 불변. 원본/중간 GLB와 텍스처를 공개 `dist/` 또는 `public/assets/`에 무단 노출하지 않는다. 새 공개 청크/런타임 자산 로더나 서버 변경은 별도 검토.
- 조명: 기존 시간대와 접촉 음영, shadow snap, 품질 티어를 보존한다. ACES 톤매핑·IBL·색 그림자·후처리는 동일 장면 낮/노을/밤 A/B 및 저사양 측정 결과에 따라 도입/보류. 색상 수치는 고정 조명 계약이 아니다.
- 체크: 지면 고정 자산만 접지·비례·회전축, 사용한 UV·정점·텍스처 유효성, 불필요 렌더/숨김 메시, 정적/애니메이션 구분; 교환 포맷 검증과 실제 인게임 PC 낮·노을·모바일·45도 근접 비교. 렌더 오류 및 게임 규칙 회귀 0, 실패는 실제 근거로 수정.

참고: [glTF 공식 규격](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html), [glTF Transform CLI](https://gltf-transform.dev/cli). 이 규격은 신규/수정 자산에 적용하며 기존 게임 전체를 불필요하게 다시 내보내거나 포맷을 일괄 변경하지 않는다.

## 충돌과 씬의 실제 물성
- 고체 물체의 실제 지면 footprint와 캐릭터 이동 여유를 같은 기준으로 측정한다. 나무 꼭대기의 넓이·장식 외곽·전체 bounding box로 빈 통로를 막지 않는다. 낮은 꽃과 잔디·평평한 바닥은 통과 가능, 물체 줄기·화분·기둥·담장 등 실제 고체는 통과 금지. 움직이는 놀이기구는 안전 범위 예외.
- 렌더와 월드에서 공유하는 footprint와 상태를 사용하고, 수동/자동 이동의 장애물 판정은 동일하게 유지한다. 벤 나무·그루터기·재성장 상태의 시각 변화에 충돌도 맞춘다. 기존 seed/저장 ID·해안/강/교량·입구/상호작용 목적지 보존. 프레임이 느릴 때도 얇은 물체·모서리를 통과하지 않도록 경로를 작은 간격으로 검사한다.
- 변경 전/후 실제 PC 키보드와 모바일 터치로 고체에 가까이 접근→접촉 지점에서 정지→옆 통로 및 자동 이동으로 우회 가능한지 확인. 바위·건물·움직이는 놀이기구·멀티플레이 충돌을 검수하지 않은 경우 별도 표시한다.

## 인터페이스
- 산책 중 HUD는 최소화. 가까운 물체만 행동 안내, 관련 기능을 상황별 메뉴로 묶는다. 버튼을 화면 가장자리에 끝없이 추가하지 않는다.
- 배낭은 수납칸, 도감은 책, 항해는 지도처럼 기능에 맞는 물성을 갖되 색상·테두리·타이포·자체 아이콘의 공통 언어를 유지한다. 이모지나 유리 카드만 반복하지 않는다.
- 대사는 짧게, 캐릭터별 말투·표정·동작·이름표를 구별한다. 원작 UI를 복제하지 않는다. 주관적인 과도한 기울기·탄성 대신 명확한 상태 변화와 간결한 연출을 사용한다.
- 터치 대상은 가급적 44px 이상, 내부 여백 확보. 390×844 및 1280×720에서 겹침·잘림·가로 스크롤·안전 여백 검수. 키보드/터치/ESC 닫기, 포커스 복귀, 같은 단축키 토글 유지. 감소된 모션 설정 존중.

## 성능·도구
- Blender와 기존 Three.js 경량 메시를 기본으로 유지. glTF Transform은 큰 정적 에셋부터 원본/압축본 파일 크기·정점/삼각형·재질·시각 보존을 검증한다. 텍스처는 Material Maker/Blender에서 저해상도·타일링·재사용을 우선한다. 외부 에셋은 라이선스 확인.
- 기존 저사양/표준/고화질 자동 조절을 보존. 무거운 후처리는 기본값에 추가하지 않고 동일 장면의 측정값과 실제 시각 이득이 확인된 경우 고화질 선택 기능으로만 실험한다.
- 고정 카메라/시간/시드/화질/기기에서 전후 비교. 삼각형·draw call·번들 용량·FPS/프레임 시간 중 가능한 지표를 기록하고 대체 지표를 실제 FPS로 부르지 않는다.
- 새 도구는 공식 무료 배포본, 로컬에서만 사용한다. 비용·유료 API·별도 서버·결제 정보 등록은 금지.

## 시각 검수 기록
가능하면 한 에셋을 2×2로 기록: (1) 회색 실루엣+기준 캐릭터, (2) 45도 근접 이음새, (3) 인게임 낮/저녁 화면, (4) 와이어/삼각형·크기 수치. 전체 구현 후에는 PC/모바일 실제 게임에서 전후를 확인한다. 명확한 문제만 골라 최대 2~3회의 가벼운 수정, 실패/미검증 상태도 표시한다. 같은 카메라에서 봤을 때 차이가 없거나 저사양 성능이 나빠지면 보류한다. 검수 스크린샷과 대용량 중간 산출물은 기본 로컬에 두고 배포에 포함하지 않는다.

## 역할별 도구 선택
- 그래픽 모델러: Blender 공용 파츠·기준 캐릭터·3패스 검수. 재질 담당: Material Maker 또는 Blender, 실제 게임의 작은 아틀라스와 색·음영 비교.
- 에셋 최적화: glTF Transform inspect/압축 후 기존 native 포맷과 전체 번들·draw call 비교, 선택적 사용. 렌더 담당: Three.js로 시간·조명·애니메이션 및 저사양 모드 유지.
- UX·대화: 기존 DOM/CSS와 상황형 Three.js 상호작용 유지, 기능별 UI·통일된 색/아이콘·접근성. 월드·서버: TypeScript/API 순수 규칙, 저장 호환·중복 방지·격리 두 세션.
- 검수·통합: `verify:ai`와 실제 화면/입력 검수. 디자인과 코드 품질이 시니어의 검수에 견딜 만큼 의도 있고 일관되도록 한다. 도구를 모두 사용할 필요는 없고 작업에 맞는 가장 작은 무료 조합을 선택한다.
- 공유 지침: https://github.com/yunAid01/my-island/issues/37 (원격 코드 반영 전 협업용).


### Reference: small, coherent, playable 3D scenes
- [Skai Generated — The Last Delivery tutorial](https://www.youtube.com/watch?v=Blu9ZDyThY4) (creator's video description, not a frame-by-frame review): use visual references to establish a cohesive scene first, then validate every milestone through a playable local build and real controls. Do not copy its assets or depend on paid generation services.
- Apply this to Kkuik Island as one short route or viewpoint at a time. `node tools/park-night-review.mjs` checks the existing entrance-to-teacups route with the real park controller, captures matched night before/after frames at desktop and mobile viewport sizes, verifies the destination and unchanged daytime rendering, and measures draw calls and triangles. A viewport simulation does not establish handset FPS. For real device A/B, record graphics tier/mode and frame intervals on the same warmed route.


### 최종 그래픽 지향점 (지원의 2026-12-25 레퍼런스)
- [모동숲 ASMR: 주민 대표 집 주변 꾸미기, 36:07](https://www.youtube.com/watch?v=LSntRj8UTSs&t=2167s). 영상 링크는 최종 분위기 참고용이며 원본 에셋·음악·화면을 복제하지 않는다. 공식 20초 간격 정지 스토리보드 486장(320×180)을 검토했다. 원본 영상 연속 동작·음향·고해상도 질감은 미검증이다. 관찰 타임스탬프와 적용 순서는 [reference-review-2026-12-25.md](../reviews/reference-review-2026-12-25.md)를 참고한다.
- 그래픽 성공 기준은 입체적인 지형과 나무·건물의 정교한 실루엣, 자연스러운 정원 배치와 생활 소품, 시간대별 부드러운 빛·그림자, 통일된 스타일과 실제 플레이 카메라에서의 깊이감. 이 레퍼런스는 기능 또는 스토리 추가 지시가 아니다. 먼저 본섬의 기존 주택과 골목 한 구역을 실제 카메라로 검수하며 장식 밀도·높이 차·재질·접지·이동 동선을 통일한다. 이동 가능한 길과 접근성을 유지하고 소품을 무리하게 늘리지 않는다.
- 낮·노을·밤 동일 위치의 PC/모바일 크기에서 비교하고, 장식과 HUD가 캐릭터 및 주요 경로를 가리는지 따로 확인한다. 성능이나 저장 호환을 희생하는 전면 재설계보다 기존 구역을 작은 단위로 완성한다.
