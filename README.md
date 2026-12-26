# 어서와요 죽전의 숲

윤꾸익과 박꾸익의 공유 섬인 꾸익섬에서 시작합니다. 복슬이와 용용이를 돌보고, 섬을 꾸미고, 함께 원정과 놀이를 즐기는 두 사람의 3D 생활 게임.

**작업 전:** [AGENTS.md](AGENTS.md) · [문서 목차](docs/README.md) · [기능별 코드 지도](docs/architecture-map.md) · [배포·복구](docs/ops/release-runbook.md)

## 프로젝트 구조

아래는 현재 정리된 주요 구현 폴더입니다. 기존 루트 파일 중 호환용 진입점은 짧은 re-export이며, 아직 분리되지 않은 구현은 순차적으로 정리합니다.

```text
my-island/
├─ src/
│  ├─ main.ts                 앱 통합 진입점
│  ├─ app/
│  │  ├─ session/             입장·세션
│  │  ├─ scenes/              본섬 조립
│  │  ├─ input/               키보드·조작
│  │  ├─ camera/              시점·작업 카메라
│  │  ├─ frame/               이동지·실내 프레임
│  │  ├─ interaction/         근접 상호작용 우선순위
│  │  ├─ motion/              플레이어 이동·모션
│  │  └─ network/             상대 동기화 관찰
│  ├─ world/                  순수 게임 규칙·상태
│  │  ├─ fishing/             catalog, gear, encounter, market, aquarium
│  │  ├─ farming/             밭·과수원·수확·작업
│  │  ├─ cards/               rules, deck, rooms
│  │  └─ residents/           roster, life, dialogue, home, botta
│  └─ render/                 Three.js 장면·재질·UI
│     ├─ fishing/             angling, gear, catalog, market, aquarium
│     ├─ farming/             작물·밭·과수원 표현
│     ├─ cards/               art, table, rooms
│     ├─ residents/           visual, life, dialogue, home, botta
│     ├─ isle-map/            지도·번호·목록·미니맵
│     ├─ theme-park/          공원 씬·탑승·방문객·페리
│     ├─ workshop/            작업장 패널·밭·과수원 제어
│     ├─ voyage-vistas/       섬별 항해 조형
│     └─ player-clothes/      의복 조형·계절 옷·착용
├─ api/                       Vercel API 진입점 (경로 유지)
├─ server/                    인증·저장·실시간 서버
├─ web/                       공개 입장 화면
├─ supabase/migrations/       DB 스키마 이력
├─ tests/                     규칙/API/렌더 및 구조 회귀 검사
│  ├─ meta/                   구조·공통규칙·문서·크기 검사
│  ├─ unit/world/             fishing, farming, cards, residents
│  └─ render/                 fishing, farming, cards, residents 등
├─ tools/                     빌드·검수·작업 도구
│  ├─ test-plan/              재귀 탐색·의존성 그래프·검사 선택
│  └─ atelier/                Blender 에셋 제작·내보내기
└─ docs/
   ├─ README.md               문서 목차
   ├─ architecture-map.md     코드 탐색·협업·검수
   ├─ ops/                    저장·운영·배포
   ├─ art/                    아트·그래픽·최적화 원칙
   ├─ design/                 기획·규칙
   ├─ pilots/                 미배포 실험
   └─ reviews/
      └─ assets/              검수 이미지 원본
```

## 빠른 개발·검수

- `node tools/repo-map.mjs --tree` — 실재하는 폴더 구조와 파일 수
- `node tools/repo-map.mjs fishing` (또는 farming/cards/residents/maps/app) — 기능별 실제 구현·검수 경로
- `node tools/repo-map.mjs <기능> --check` — 해당 기능의 집중 테스트만 실행
- `node tools/repo-map.mjs --file <정확한 경로>` — 파일 역할, export·import와 호환용 진입점 여부
- `npm run test:changed -- --list` — 변경된 파일의 관련 검사 목록, 불명확하면 전체로 안전 복귀
- `npm run test:changed -- --concurrency 2` — 반복 수정용 집중 검사
- `npm run test:fast` / `npm run test:meta` — 순수 로직 / 구조 검사
- `npm run test:audit` — 중복 콜백 후보만 보고, 다른 계약·환경·픽스처는 수동 판단
- `node tools/source-budget.mjs --check` — 150줄 목표와 기존 예외 상한 확인
- `npm run verify:ai` — 배포 전 누락·중복 없는 전체 재귀 테스트, 린트·타입·빌드

일반 로직 파일은 가능한 150줄 안에서 한 책임을 맡습니다. 새 기능은 world/규칙, render/표현, app/연결, 해당 테스트를 분리합니다. 기존 긴 파일의 분리와 실제 동작 검증은 단계적으로 진행하며, 생성 데이터는 편집 대상과 구별합니다.

모델별 작업·통합·운영·백업 브랜치 역할은 [공통 작업 규칙](AGENTS.md) 한 곳에서 관리합니다. 운영 배포는 무료 한도 안에서 정확한 검수본을 확인한 후 진행합니다.
