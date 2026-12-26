// Distinct fictional residents for the two friend worlds. Slot numbers stay
// aligned with the five existing garden paths and wardrobe save reservations.
export type FriendWorld='gang-park-park-min'|'hyoseon-hyerin'
export type FriendResident={
 id:string,name:string,bio:string,
 stories:readonly (readonly string[])[],treats:readonly [string,string]
}
export const friendWorld=(id:unknown):id is FriendWorld=>id==='gang-park-park-min'||id==='hyoseon-hyerin'
const village={
 'gang-park-park-min':[
 {id:'acorn-fox',name:'도담',bio:'노을 산책을 사랑하는 지도 제작자',stories:[['안녕! 오늘도 지도에 새 산책길 하나를 그렸어.','모퉁이마다 네가 웃었던 자리를 표시해 둘까?'],['바람에 지도 한 장이 날아갔어!','덕분에 처음 가 보는 산책길을 발견했지.'],['노을이 들어오면 연못에 두 개의 섬이 생겨.','하나는 우리 섬이고, 하나는 물에 비친 섬이야.']],treats:['바삭한 소리가 지도 펼치는 소리 같네!','따뜻한 차에 노을 한 장이 녹았어.']},
 {id:'acorn-bear',name:'보리',bio:'빵 냄새가 나는 다정한 제빵사',stories:[['빵 반죽이 일어나기를 기다리는 중이야.','너도 서두르지 말고 여기서 잠깐 쉬어.'],['아침에 빵을 구웠는데 모양이 구름 같았어.','오늘의 이름은 폭신구름빵!'],['꿀단지를 비웠더니 작은 꽃무늬가 보였어.','이제 작은 화분으로 바꿀 거야.']],treats:['내 다음 빵에도 이 별 모양을 넣을까?','따뜻해서 밀가루 묻은 손끝까지 포근해졌어.']},
 {id:'acorn-raccoon',name:'마루',bio:'주운 조각으로 소품을 만드는 손재주꾼',stories:[['반짝이는 단추 하나를 주웠어.','주인을 찾으면 작은 편지와 함께 돌려줄래.'],['조개와 솔방울을 이어서 작은 풍경을 만들었어.','바람이 불면 너도 들을 수 있을 거야.'],['낡은 상자에도 새 손잡이를 달면 근사하지!','오늘은 어디에 무엇을 꾸밀지 고민 중이야.']],treats:['별 쿠키는 먹기 전에 모양부터 관찰해야 해!','찻잔 손잡이, 마음에 쏙 들어.']},
 {id:'acorn-owl',name:'루루',bio:'별과 책을 모으는 섬 기록가',stories:[['후후, 밤하늘을 보려고 밤마다 책을 덮어.','오늘 발견한 별자리에는 이름이 없더라.'],['조용한 페이지를 넘기는 소리 좋아해?','우리 섬의 이야기도 한 장씩 적고 있어.'],['달이 동그랗다고 매일 같은 건 아니야.','빛이 닿는 곳이 달라지는 걸 보는 재미가 있지.']],treats:['오늘의 책갈피는 별 쿠키로 정했어.','책 읽기 좋은 온도다, 후후.']},
 {id:'acorn-dog',name:'호두',bio:'친구와 바닷가를 뜀박질하는 달리기 선수',stories:[['반가워서 손부터 흔들어 버렸네!','오늘은 같이 바닷가까지 걸어갈까?'],['파도가 지워도 다시 모래에 발자국을 남겼어.','친구랑 걸으면 줄이 두 개라 더 좋아.'],['저기 나뭇잎이 움직였어!','바람이라고? 나랑 숨바꼭질하는 줄 알았지.']],treats:['우와, 한 입씩 나눠 먹으니까 두 배로 맛있어!','산책 뒤에 마시는 차는 최고야.']}
 ],
 'hyoseon-hyerin':[
 {id:'blossom-rabbit',name:'모모',bio:'꽃씨와 리본을 모으는 느긋한 꽃집 주인',stories:[['오늘은 분홍 꽃씨를 심었어.','꽃이 피면 가장 먼저 너한테 알려 줄게!'],['리본이 바람에 팔랑거려서 나비인 줄 알았어.','나비도 가끔 우리 섬을 놀러 와.'],['작은 화분 세 개를 나란히 두었어.','색이 다 달라서 함께 보니 더 예쁘더라.']],treats:['구름 모양 접시에 쿠키를 담으면 예쁘겠어!','꽃향기 담긴 찻잔 같다.']},
 {id:'blossom-cat',name:'냥콩',bio:'낮잠과 햇살을 좋아하는 뜨개질쟁이',stories:[['햇빛이 딱 좋은 자리야. 같이 앉을래?','담요를 동그랗게 말고 한숨 돌리자.'],['창가에서 낮잠을 자는데 꽃잎이 코에 앉았어.','간질간질해서 깨어났지.'],['바구니에 모아 둔 털실을 바람이 굴렸어.','오늘은 그걸 따라 섬을 한 바퀴 돌았지.']],treats:['바삭바삭! 낮잠 뒤 간식이라 더 맛있어.','따끈해, 발끝까지 녹을 것 같아.']},
 {id:'blossom-deer',name:'새봄',bio:'비 온 뒤의 숲을 살피는 숲 산책가',stories:[['풀잎에 맺힌 물방울을 세다가 네가 왔어.','반가워! 같이 천천히 걸을까?'],['나무 사이로 햇살이 내려오면 숲이 금빛이 돼.','그때야말로 내가 제일 좋아하는 시간이야.'],['숲길에 새로 난 작은 버섯을 발견했어.','잘 자라라고 발걸음을 조금 옮겼지.']],treats:['솔잎 옆에서 먹으면 더 맛있을 것 같아.','마음까지 따뜻해졌어.']},
 {id:'blossom-duck',name:'몽이',bio:'물웅덩이를 탐험하는 발랄한 꼬마',stories:[['첨벙! 저 연못에 구름이 퐁당 빠져 있었어.','나도 따라 들어갈 뻔했지 뭐야.'],['물웅덩이 사이를 통통 뛰다가 장화를 잃어버렸어.','장화 대신 개구리 한 마리를 만나고 왔지!'],['오늘의 목표는 재미있는 물소리 세 개 찾기야.','파도 소리는 벌써 찾았어.']],treats:['좋아, 별 쿠키 하나면 오늘 탐험 준비 끝!','연못 옆에서 마시는 따뜻한 차 최고!']},
 {id:'blossom-squirrel',name:'밤비',bio:'도토리와 작은 손편지를 모으는 우체부',stories:[['도토리 하나를 발견해서 예쁜 편지지에 그려 놨어.','너도 좋아하는 물건 하나 그려 볼래?'],['작은 주머니를 하나 만들었어.','기쁘거나 슬플 때 꺼낼 좋은 기억을 넣을 거야.'],['바람에 편지가 날아가면 어떡하지?','그래서 귀퉁이에 작은 돌을 올려 놨어.']],treats:['도토리만큼 작고 예쁜 쿠키야!','따뜻한 차와 편지라니, 잘 어울리네.']}
 ]
} as const satisfies Record<FriendWorld,readonly FriendResident[]>
export function friendResidents(world:unknown):readonly FriendResident[]|undefined{
 return friendWorld(world)?village[world]:undefined
}
export function friendDialogue(resident:FriendResident){
 let visit=0
 return ()=>resident.stories[visit++%resident.stories.length]!
}