// Where the place buttons look from and at (x east, y north, z up), and what a tap says. (추정) marks shapes no source confirms.
export const PLACES = [
  ['섬 전체', [-640, -900, 470], [70, -60, 10]],
  ['항구', [560, 330, 40], [400, 225, 18]],
  ['정문', [252, 196, 73], [204, 164, 68]],
  ['입구 거리', [262, 262, 111], [110, 90, 71]],
  ['빛나무 광장', [150, 152, 69], [100, 78, 77]],
  ['우화 마을', [-140, -40, 104], [-205, 15, 54]],
  ['통나무 물길', [-270, -40, 71], [-350, 12, 57]],
  ['강철 코스터', [20, 60, 102], [-75, -30, 68]],
  ['바이킹 배', [-190, 118, 83], [-237, 112, 76]],
  ['대관람차', [-150, -190, 60], [-184, -79, 62]],
  ['회전목마', [-192, -218, 33], [-214, -196, 31]],
  ['마법 놀이터', [-190, -190, 67], [-250, -105, 36]],
  ['장미 정원', [-420, -281, 84], [-318, -281, 24]],
  ['사계 정원', [-262, -281, 82], [-120, -282, 27]],
  ['큰 무대', [-172, -283, 30], [-92, -283, 30]],
  ['알프스 마을', [90, -290, 61], [215, -330, 22]],
  ['나무 코스터', [-30, -300, 85], [55, -400, 35]],
  ['썰매 언덕', [190, -470, 104], [300, -420, 30]],
  ['동물 마을', [195, -290, 71], [250, -215, 16]],
  ['초원 골짜기', [420, -420, 90], [380, -260, 11]],
  ['사파리', [600, -420, 79], [580, -270, 10]],
  ['물놀이장', [30, 330, 132], [-90, 440, 73]],
  ['언덕 숲길', [-40, 100, 116], [-110, 190, 90]],
];

const NAMES = [
  ['place-charm', '꽃과 화분'], ['place-sign', '가게 간판 (이름은 지어낸 것)'],
  ['place-street-station', '입구 거리 시계탑 역'], ['place-street-gate', '정문'], ['place-street-palace', '터키석 돔 궁전'], ['place-street-bazaar', '돔 시장'], ['place-street-castle', '작은 성'], ['place-street', '입구 거리 건물'],
  ['place-light-tree', '빛나무'], ['place-onion-tower', '줄무늬 양파 탑'], ['place-gable-row', '박공집 줄'], ['place-grand-stage', '큰 무대'], ['place-stage-wing', '무대 옆 건물'], ['place-brown-inn', '갈색 여관 (추정)'],
  ['place-rose-hall', '장미 온실 식당'], ['place-octagon', '팔각 전망 집'], ['place-garden', '정원 식당'], ['place-alpine', '알프스 마을'], ['place-panda-hall', '판다 집'], ['place-seal-pool', '물범 연못'], ['place-thatched-ring', '초가 동물 마을'],
  ['place-valley', '초원 골짜기 바위 집 (추정)'], ['place-magic-halls', '마법 놀이터 실내관'], ['place-space-halls', '우주 놀이관 (추정)'], ['place-fable-houses', '우화 마을 집'], ['place-play-garden', '놀이 정원'], ['place-round-rides', '작은 회전 놀이기구'],
  ['place-carnival-hall', '카니발 광장 건물 (추정)'], ['place-corner-cafe', '모퉁이 카페'], ['place-water', '물놀이장'], ['place-timber-station', '나무 코스터 승강장'], ['place-steel-station', '강철 코스터 승강장'], ['place-flume-station', '통나무 물길 승강장'],
  ['place-incline-stations', '절벽 열차 역 (섬으로 만들며 더함)'], ['place-hill-pavilions', '언덕 정자 (추정)'], ['place-spiral-garden', '달팽이 언덕'], ['place-service-halls', '부속 건물 (겉모습 추정)'], ['place-story-halls', '실내 놀이관 (겉모습 추정)'],
  ['ride-timber', '나무 코스터'], ['car-timber', '나무 코스터 열차'], ['ride-steel', '강철 코스터'], ['car-steel', '강철 코스터 열차'], ['ride-junior', '꼬마 코스터'], ['car-junior', '꼬마 코스터 열차'], ['ride-garden', '정원 열차 길'], ['car-garden', '정원 열차'],
  ['ride-flume', '통나무 물길'], ['car-log', '통나무 배'], ['ride-cable', '곤돌라'], ['car-cable', '곤돌라'], ['wheel', '대관람차'], ['ride-wheel', '대관람차'], ['campus-wheel', '대관람차'], ['horse', '회전목마'], ['spin-carousel', '회전목마'], ['campus-carousel', '회전목마'],
  ['ride-pirate', '바이킹 배'], ['swing-ship', '바이킹 배'], ['campus-pirate', '바이킹 배'], ['swing-hammer', '망치 그네 (추정)'], ['ride-hammer', '망치 그네 (추정)'], ['spin-crown', '왕관 회전 놀이기구'], ['campus-crown', '왕관 회전 놀이기구'], ['spin', '회전 놀이기구'],
  ['campus-pier', '꾸버랜드 항구 (섬으로 만들며 더함)'], ['ferry', '연락선 (섬으로 만들며 더함)'], ['campus-incline', '절벽 계단과 열차 길 (섬으로 만들며 더함)'], ['incline', '절벽 열차'], ['campus-sled', '썰매 언덕'], ['campus-rose', '장미 정원'], ['campus-season', '사계 정원'],
  ['campus-valley', '초원 골짜기'], ['campus-boat-pool', '꼬마 배 연못'], ['road-bays', '주차장'], ['place', '건물 (겉모습 추정)'],
];

export const title = (name) => NAMES.find(([start]) => name.startsWith(start))?.[1] ?? '';
