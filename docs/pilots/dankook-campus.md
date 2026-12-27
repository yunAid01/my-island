# 단국대 죽전캠퍼스 맵 (작업 중)

`tools/atelier/dankook/`이 실제 지도 자료에서 캠퍼스 전체를 Blender로 만들고, three.js로 둘러보는 HTML을 만든다. 아직 게임 입구에는 연결하지 않았다.

## 다시 만들기

```bash
pip install bpy==5.3.1 shapely numpy pillow
python3 tools/atelier/dankook/build.py --render overview bears
node tools/atelier/dankook/view.mjs
```

결과는 `.local-only/dankook/`(git 제외)에 `dankook.blend`, `dankook.glb`, 컷 이미지, `dankook-campus.html`로 나온다. 단위는 1 = 1 m, 원점은 북위 37.3200 / 동경 127.1282.

## 자료와 표기

- 건물 윤곽·층수·도로·계단·시설: OpenStreetMap(ODbL), Overture Maps 배포본. **화면에 `© OpenStreetMap contributors, Overture Maps` 표기가 필요하다.**
- 땅 높이: AWS Terrain Tiles. 해상도가 약 30 m이고 캠퍼스 공사 전 지형이라 터 높이는 건물 층수와 사진으로 보정했다.
- 외관: 오너가 준 사진을 눈으로 보고 만들었다. 사진은 저작권이 있어 저장소에 넣지 않는다.

## 사실과 추정

- 사실: 건물 위치와 크기, 정문 32×7.8 m, 상징탑 14 m, 곰상 전체 6 m, 들샘길 219단.
- 추정: 웅비홀·진리관·집현재·어린이집·부속 건물의 외벽(사진 없음), 사진에 안 나온 면, 정확한 땅 높이, 나무 위치와 수종.

## 남은 일

- 게임 연결 전: 거리별 단순 모델, 용량 축소(GLB 약 21 MB), 충돌 영역. 입구와 공통 구조는 통합 담당이 맡는다.
