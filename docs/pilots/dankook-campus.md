# 단국섬: 단국대 죽전캠퍼스 맵 (작업 중)

`tools/atelier/dankook/`이 실제 지도 자료에서 캠퍼스 전체를 Blender로 만들고, three.js로 둘러보는 HTML을 만든다. 아직 게임 입구에는 연결하지 않았다.

## 다시 만들기

```bash
pip install bpy==5.3.1 shapely numpy pillow
python3 tools/atelier/dankook/build.py --render overview bears
python3 tools/atelier/dankook/check.py
node tools/atelier/dankook/view.mjs
```

결과는 `.local-only/dankook/`(git 제외)에 `dankook.blend`, `dankook.glb`, 컷 이미지, `dankook-campus.html`로 나온다. 단위는 1 = 1 m, 원점은 북위 37.3200 / 동경 127.1282.

`check.py`는 떠 있는 물건, 흙에 묻히거나 벽에 가린 창문, 겹친 창문, 길을 막는 건물, 계단을 뚫고 나온 땅을 찾는다. 하나라도 있으면 실패로 끝난다.

## 섬, 바다, 날씨

- 섬 해안과 절벽, 부두는 상상으로 더했다(`terrain.py`, `landmarks.py`). 캠퍼스 안쪽 배치는 실제 지도를 따른다.
- 해와 달은 죽전 좌표의 실제 위치를 계산한다(`viewer/heaven.js`). 시간은 한국 시각이다.
- 날씨는 Open-Meteo의 현재값을 10분마다 읽는다. 키가 없고 좌표만 보낸다. **화면에 `날씨: Open-Meteo` 표기가 필요하다.** 무료 이용은 비상업용 조건이므로 게임에 넣기 전에 다시 확인한다.
- 연결이 안 되면 화면에 `날씨 연결 안 됨`을 표시하고 맑은 하늘을 보여준다.

## 자료와 표기

- 건물 윤곽·층수·도로·계단·시설: OpenStreetMap(ODbL), Overture Maps 배포본. **화면에 `© OpenStreetMap contributors, Overture Maps` 표기가 필요하다.**
- 땅 높이: AWS Terrain Tiles. 해상도가 약 30 m이고 캠퍼스 공사 전 지형이라 터 높이는 건물 층수와 사진으로 보정했다.
- 외관: 오너가 준 사진과 드론 영상을 눈으로 보고 만들었다. 사진은 저작권이 있어 저장소에 넣지 않는다.

## 사실과 추정

- 사실: 건물 위치와 크기, 정문 32×7.8 m, 상징탑 14 m, 곰상 전체 6 m, 들샘길 219단.
- 추정: 웅비홀·진리관·집현재·어린이집·부속 건물의 외벽(사진 없음), 사진에 안 나온 면, 정확한 땅 높이, 나무 위치와 수종.

## 남은 일

- 나뭇잎 색은 드론 영상의 여름을 따른다. 계절 변화는 아직 없다.
- 게임 연결 전: 거리별 단순 모델, 용량 축소(HTML 약 14 MB), 충돌 영역. 입구와 공통 구조는 통합 담당이 맡는다.
