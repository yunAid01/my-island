// Which rides take passengers. Places and seats are survey metres (x east, y north, z up), like the model code in ../../*.py.
//   at: where you queue · reach: how near that counts · car: the moving part and which copy · seat, face: inside that part, face along the ground
//   round: radius of a turning ride, watched from one fixed side
//   from: where the outside view stands, as an angle from the way the rider looks · chase: it turns along with the rider · tilt: how high
//   peek: metres to lean sideways and up in first person, past whatever rides in front
//   size: how small a rider must be to fit · lap: gets off by itself after one round · far: the other station
const HORSE = [-0.05, 0, 1.5], ROUND = [[-236, -66, 8.6, 1], [-268, -91, 11.8, -1], [-236, -99, 6.8, 1], [-212, -105, 6.8, -1], [-235, -165, 6, 1]];

export const RIDES = [
  { id: 'timber', name: '나무 코스터', at: [100.5, -399.5], reach: 26, car: ['car-timber', 0], seat: [0, -0.95, 0.72], face: [0, -1], size: 0.62, lap: 'car-timber', chase: true, from: 0.8, tilt: 0.38 },
  { id: 'steel', name: '강철 코스터', at: [-54, -55], reach: 26, car: ['car-steel', 0], seat: [0, 0.2, 0.62], face: [0, -1], size: 0.58, lap: 'car-steel', chase: true, from: 0.8, tilt: 0.38 },
  { id: 'junior', name: '꼬마 코스터', at: [-137, 26], reach: 20, car: ['car-junior', 0], seat: [0, 0.2, 0.62], face: [0, -1], size: 0.58, lap: 'car-junior', chase: true, from: 0.8, tilt: 0.38, peek: [0, 0.6] },
  { id: 'garden', name: '정원 열차', at: [-203.4, -242], reach: 20, car: ['car-garden', 0], seat: [0, 0, 0.82], face: [0, -1], size: 0.56, lap: 'car-garden', chase: true, from: 0.8, tilt: 0.38, peek: [0.95, 0.1] },
  { id: 'flume', name: '통나무 물길', at: [-303, 33.7], reach: 22, car: ['car-log', 0], seat: [0, 0.2, 1.2], face: [0, -1], size: 0.62, lap: 'car-log', chase: true, from: 0.8, tilt: 0.38 },
  { id: 'wheel', name: '대관람차', at: [-184.5, -79], reach: 27, car: ['wheel-cabin', 'lowest'], seat: [0, 0, -2.0], face: [0, -1], size: 0.52, away: 13, from: 0.5 },
  { id: 'carousel', name: '회전목마', at: [-214.6, -195.6], reach: 20, car: ['horse', 'nearest'], seat: HORSE, face: [1, 0], size: 0.6, away: 8, round: 11, tilt: 0.1 },
  { id: 'pirate', name: '바이킹 배', at: [-237, 112], reach: 28, car: ['swing-ship', 0], seat: [-4.3, 0.55, -15.5], face: [1, 0], size: 0.62, away: 22, from: 1.1, tilt: 0.6 },
  { id: 'hammer', name: '망치 그네', at: [28, -84], reach: 15, car: ['swing-hammer', 0], seat: [0.42, 0, -9.9], face: [1, 0], size: 0.62, away: 16, from: 0.5 },
  { id: 'crown', name: '왕관 회전 놀이기구', at: [12, -62], reach: 15, car: ['spin-crown', 0], seat: [5.7, 0, 1.25], face: [0, 1], size: 0.58, away: 9, round: 6 },
  { id: 'boats', name: '꼬마 배', at: [-252, -130], reach: 18, car: ['spin-boats', 0], seat: [8.6, 0, 0.95], face: [0, 1], size: 0.6, away: 6, round: 10, tilt: 0.3 },
  ...ROUND.map(([x, y, r, way], i) => ({ id: `table-${i}`, name: ['민트 회전 컵', '빨간 지붕 회전 컵', '라일락 회전 컵', '하늘 회전 컵', '숲 회전 컵'][i], at: [x, y], reach: r + 6, car: [`spin-table-${i}`, 0], seat: [r - 2.7, 0, 0.95], face: [0, way], size: 0.6, away: 6, round: r, tilt: 0.12 })),
  { id: 'cable-0', name: '하늘 곤돌라', at: [26, -10], far: [-146, -166], reach: 16, car: ['car-cable-0', 'nearest'], seat: [0, 0, -2.75], face: [0, -1], size: 0.5, away: 8, chase: true, from: 0.9 },
  { id: 'cable-1', name: '광장 곤돌라', at: [40, -247], far: [-8.5, -102], reach: 16, car: ['car-cable-1', 'nearest'], seat: [0, 0, -2.75], face: [0, -1], size: 0.5, away: 8, chase: true, from: 0.9 },
  { id: 'cable-2', name: '동물 마을 곤돌라', at: [95, 18], far: [205, -47], reach: 16, car: ['car-cable-2', 'nearest'], seat: [0, 0, -2.75], face: [0, -1], size: 0.5, away: 8, chase: true, from: 0.9 },
  { id: 'incline', name: '절벽 열차', at: [327, 212], far: [419, 228], reach: 16, car: ['incline-red', 0], seat: [0, 0, 1.0], face: [1, 0], size: 0.5, away: 10, shuttle: true, from: 1.4 },
];
