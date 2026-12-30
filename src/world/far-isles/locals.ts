import type {IsleId} from '../travel/station-lines.ts'

// Who you meet on the far islands: our own friends, out for the day, and the
// people who live there. Nobody else. Places are the island's own metres,
// east and north, and the island's page finds the nearest open ground.
export type FriendId='jiwon'|'yejin'|'jinju'|'kang'|'park-pup'|'min'|'hyoseon'|'hyerin'
export type HostId='host-0'|'host-1'|'host-2'|'host-3'
export type CityId='station'|'market'|'garden'|'seaside'|'archive'|'barber'
export type LocalId=FriendId|HostId|CityId|'professor'|'beomjin'|'taeyoung'|'seoyeon'
export type Act='observe'|'stretch'|'nap'|'run'
/** roam: how far from their place they stroll, in metres. */
export type Local={id:LocalId,name:string,at:readonly [number,number],act:Act,roam:number,line:string,lives?:true}
const friends:Record<FriendId,string>={jiwon:'지원',yejin:'예진',jinju:'진주',kang:'경민','park-pup':'수빈',min:'서영',hyoseon:'효선',hyerin:'혜린'}
const friend=(id:FriendId,x:number,y:number,act:Act,line:string,roam=6):Local=>({id,name:friends[id],at:[x,y],act,roam,line})
const local=(id:LocalId,name:string,x:number,y:number,act:Act,line:string,roam=6):Local=>({id,name,at:[x,y],act,roam,line,lives:true})
const isles:Record<IsleId,readonly Local[]>={
 dankook:[
  friend('jiwon',-284,432,'observe','왔구나! 여기까지 기차로 오니까 진짜 여행 같다.|정문은 이 길로 쭉 올라가면 나와.'),
  friend('yejin',-280,424,'stretch','바다 건너에 이런 캠퍼스가 있었다니!|곰상 앞에서 꼭 사진 찍자.'),
  friend('kang',-72,168,'observe','도서관 앞은 공기부터 조용하지?|여기 앉아 있기만 해도 공부한 기분이야.'),
  friend('park-pup',204,112,'observe','폭포 소리 들으니까 이번 주 피로가 다 씻겨 내려간다.|…조금만 더 있다 갈래.'),
  friend('min',212,44,'stretch','베어토피아! 이름부터 마음에 들어.|곰보다 내가 더 귀엽지만.'),
  friend('hyoseon',66,8,'observe','이 곰, 나랑 눈 마주쳤어!|배고프다는 뜻인 것 같아.'),
  friend('hyerin',150,-34,'observe','언덕이 많아서 시루 데려오면 신나게 뛰겠다!|나는 천천히 갈래.'),
  friend('jinju',-7,70,'stretch','오르막 조금 걸었다고 벌써 지쳤어?|언니 뒤만 따라와. 지름길 알아.'),
  local('professor','박학다 교수',-262,410,'observe','공부는 발로 하는 거라네. 이 섬 전체가 강의실이지!|모르면 걸어 보게. 걷다 보면 대개 알게 돼.',3),
  local('beomjin','범진',372,72,'run','단국섬에 온 걸 환영한다!|대운동장 한 바퀴, 몸풀기로 딱이지.',16),
  local('taeyoung','태영',-233,306,'nap','어, 왔어? 자던 거 아니야. 잔디를 연구하고 있었어.|정문은 바로 저 위야.',0),
  local('seoyeon','서연',-104,84,'stretch','들샘길은 바람이 좋아서 뛰기 딱 좋아.|언덕은 걸어도 돼. 나도 가끔 그래.',9)
 ],
 'kkuber-land':[
  friend('jiwon',440,233,'observe','드디어 도착! 오늘은 다 타고 갈 거야.|언덕 위에 정문이 있어.',2),
  friend('yejin',453,238,'stretch','입구부터 색깔이 너무 예뻐!|나 오늘 그릴 거 엄청 많겠다.',2),
  friend('kang',150,128,'observe','휴식의 날에는 놀이공원이지!|줄 서는 시간도 추억이래.'),
  friend('park-pup',-206,-186,'observe','회전목마 앞에 있으면 아무 생각이 안 나서 좋아.|한 바퀴만 더 보고 갈게.'),
  friend('min',-306,-262,'stretch','장미 정원은 내 자리야!|여왕님이랑 장미, 완벽하지?'),
  friend('hyoseon',212,-302,'observe','알프스 마을에서 고소한 냄새가 나.|나만 배고픈 거 아니지?'),
  friend('hyerin',246,-196,'observe','동물 마을 봤어? 헐, 너무 귀여워!|시루한테 다 말해 줘야지.'),
  friend('jinju',62,-352,'stretch','나무 코스터 무서우면 언니 손 잡아.|소리는 네가 지르고.'),
  local('host-0','조현덕',200,160,'observe','꾸버랜드에 온 걸 환영해! 오늘 영상 주인공은 너야.'),
  local('host-1','김호빈',98,86,'observe','빛나무 광장에서는 천천히 걸어. 그래야 다 보여.',8),
  local('host-2','김원식',-176,-116,'observe','대관람차 꼭대기에서 게임하면 전파가 더 잘 잡힐까?'),
  local('host-3','조다현',-96,-270,'stretch','큰 무대에서 오늘의 실험을 발표할 거야. 제목은 아직 비밀!',8)
 ],
 'future-city':[
  friend('jiwon',62,-34,'observe','역이 이렇게 크다니! 나도 한 번 헤맸어.|하천 쪽으로 걸으면 시원해.'),
  friend('yejin',68,-30,'stretch','건물마다 색이 다 달라서 그리고 싶은 게 너무 많아!|카페거리 먼저 가 볼래?'),
  friend('kang',-172,102,'observe','초록타워, 유리에 하늘이 비치는 것 좀 봐.|이런 건 그냥 서서 보는 거야.'),
  friend('park-pup',232,-268,'observe','카페거리다! 커피 한 잔이면 다시 살아날 수 있어.|두 잔이면 달릴 수도 있고.'),
  friend('min',74,131,'stretch','백화점 구경은 체력 싸움이야.|나는 이미 준비 운동 끝!'),
  friend('hyoseon',236,-318,'observe','빵 냄새 따라왔는데 여기가 어디지?|괜찮아, 맛있으면 맞는 길이야.'),
  friend('hyerin',60,-88,'observe','하천에 오리 있을 것 같지 않아?|찾으면 나 꼭 불러 줘!'),
  friend('jinju',-148,276,'stretch','스포츠파크 왔으면 한 판 해야지.|지는 사람이 간식 사기. 나? 안 져.'),
  local('station','역무원 로봇 띠리',56,-22,'observe','띠리리! 미래도시 중앙역 앞입니다.|열차는 언제나 제시간에 돌아와요.',3),
  local('market','꿈 상인 모아',236,-292,'observe','오늘 꿈은 어떤 맛으로 드릴까요?|카페거리에서는 달콤한 꿈이 제일 잘 나가요.',3),
  local('garden','정원사 로로',56,-96,'observe','여기 꽃들은 하천 물소리를 듣고 자라.|물은 꼭 낮에 줘야 하고.',5),
  local('seaside','등대지기 해미',-450,-34,'observe','저기 수평선에 콩알만 한 게 꾸익섬이에요.|맑은 날엔 손도 흔들어 줘요.',3),
  local('archive','기록관장 부엉',-180,94,'observe','부엉… 섬들이 다 붙어 있던 시절 이야기를 아니?|천천히 들려주마.',2),
  local('barber','이발사 싹둑',858,-566,'observe','언덕마을에 온 김에 앞머리 다듬고 갈래요?|싹둑, 금방 끝나요!',3)
 ]
}
const played=['jiwon','yejin','hyoseon','hyerin'] as const
const faces:Partial<Record<string,LocalId>>={kyungmin:'kang',seoyoung:'min',subin:'park-pup'}
/** Everyone out on this island today, except whoever you came as. */
export function localsOn(isle:IsleId,role:number,avatar?:string){
 const me=avatar?faces[avatar]??avatar:played[role]
 return isles[isle].filter(p=>p.id!==me&&p.id!==played[role])
}
