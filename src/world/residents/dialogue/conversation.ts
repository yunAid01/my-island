import type {Neighbor} from '../roster/neighbors.ts'
import type {Hobby} from '../life/resident-life.ts'

export type Treat='cookie'|'tea'
export type Friendship=(id:string,event:'talk'|Treat)=>string|undefined
const thanks:Record<string,[string,string]>={
 kang:['진짜 바삭하다! 이 소리까지 사진에 담고 싶어.','한 모금 마시니까 노을이 생각나. 조금만 더 같이 있을래?'],
 'park-pup':['아, 이 맛에 쉬는 거구나. 딱 5분만 더 쉬자!','후우… 이제 한 페이지 더 읽을 힘이 난다.'],
 min:['여왕님이 인정한 쿠키야. 마지막 별은 네 거!','오늘의 티 파티는 대성공! 다음엔 내가 초대할게.'],
 hyoseon:['바삭! 내 배에서 나던 파도 소리가 멈췄당.','따뜻하다아. 내 볼도 찻잔처럼 분홍색 됐지?'],
 hyerin:['별 하나 먹었더니 눈앞에 별이 또 떴엉!','후우… 시루도 기지개 켠다. 다 같이 낮잠 잘까?']
}
export function tasteLine(id:string,kind:Treat){
 return thanks[id]![kind==='cookie'?0:1]
}

const stories:Record<string,string[][]>={
 kang:[
  ['해 질 때 부두 끝에 서 봤어?','바다에 난 길이 꼭 내 발밑에서 시작하더라.'],
  ['바람 때문에 사진이 흔들렸거든.','그런데 네가 제일 크게 웃은 사진이라 그냥 간직하려고.'],
  ['케이크 끝에 딸기가 두 개 남았어.','하나씩 나눠 먹자. 큰 쪽은 네 거야!'],
  ['사과나무 아래서 낮잠을 잤어.','눈을 뜨니까 빨간 사과가 세 개나 날 내려다보는 거야.'],
  ['나 오늘 파도 소리를 녹음했는데…','들어 보니까 내가 자꾸 조용히 하라고 하더라.']
 ],
 'park-pup':[
  ['발자국 두 줄을 따라 바닷가까지 갔어.','돌아보니 하나는 내 거고 하나는 강아지 거였어.'],
  ['낚싯찌가 꼼짝도 안 하길래 하품을 했어.','옆에서 강아지도 똑같이 하품하더라!'],
  ['조그만 장화 네 짝을 샀는데 한 짝이 없어.','어쩐지 아침부터 화분에서 고무 냄새가 나더라.'],
  ['산책 가자는 말을 작게 속삭여 봤어.','저 멀리서 꼬리부터 흔들리는 거 있지?'],
  ['같이 달리면 가끔 뒤를 돌아보는 녀석이 있어.','내가 느릴 땐 꼭 기다려 줘. 좋은 친구지?']
 ],
 min:[
  ['어제는 바닷가에 모래 성을 쌓았어.','아침에 가 보니까 게 한 마리가 왕이 돼 있더라.'],
  ['내가 그린 섬 지도를 볼래?','길은 하나도 없고 간식 먹기 좋은 자리만 표시했어.'],
  ['가게 앞에서 주운 단추가 참 예쁘거든.','주인을 찾을 때까지 내 주머니에 잘 모셔 두려고.'],
  ['오늘은 산책할 때 오른쪽으로만 돌아 봤어.','세 바퀴째부터는 집 앞 꽃도 나를 알아보더라.'],
  ['구름으로 만든 왕관이 있다면 좋겠어.','근데 비가 오면 머리부터 젖겠지?']
 ],
 hyoseon:[
  ['집에 분홍 커튼을 달았더니 아침마다 방이 딸기 우유 빛이야.','다음엔 너랑 창가에 앉아서 진짜 딸기 우유 마실래.'],
  ['파란 조개랑 분홍 조개를 나란히 놓아 봤어.','각자 있을 때보다 둘이 있을 때 더 예쁘더라.'],
  ['엽서에 오늘 본 노을을 그렸어.','분홍색 연필만 반 토막이 났지 뭐야.'],
  ['가끔은 배를 안 타고도 부두에 가.','멀리 떠났던 친구가 돌아오는 걸 제일 먼저 보고 싶거든.'],
  ['정원에 작은 꽃이 한 송이 피었어.','꺾어 오고 싶었는데, 내일 네 손 잡고 같이 보러 가려고.'],
  ['수영 끝나고 먹으려고 주먹밥을 두 개 싸 왔어.','어라… 바다에 도착하기도 전에 하나가 사라졌네?']
 ],
 hyerin:[
  ['시루가 자꾸 같은 나무에서 멈추길래 나도 같이 들여다봤어.','도토리 하나가 나뭇가지에 딱 끼어 있더라!'],
  ['풀밭에서 한 바퀴만 구르려고 했거든?','근데 언덕이라서 멈출 수가 없었엉.'],
  ['시루 발자국 찍으려다가 말이야.','사진이 전부 시루 코야. 헐, 이거 봐!'],
  ['동그란 조약돌이 세 개나 나란히 있어!','왠지 낮잠 자는 가족 같아서 그냥 두고 왔엉.'],
  ['어제 시루랑 별똥별을 봤어.','내 소원은 산책 한 번 더! 시루도 아마 같았을걸?']
 ]
}
// These are short, personal stories, not quest hints or item rewards.
// They only appear while the resident has actually reached a hobby stop.
const hobbies:Record<string,Partial<Record<Hobby,readonly string[][]>>>={
 kang:{
  photo:[['이쪽 빛이 참 예쁘더라. 나무 그림자까지 같이 찍고 싶었어.'],['사진을 찍다 보면 그냥 지나쳤던 꽃도 새삼 예뻐 보여.']],
  journal:[['산책하면서 떠오른 문장이 있어서 잠깐 적는 중이야.'],['오늘의 작은 행복! 네가 지나가다 인사해 준 것도 적어 둬야지.']]
 },
 'park-pup':{
  journal:[['이번 주 할 일을 정리하는 중이었어. 쉬는 시간도 꼭 적어야지!'],['오늘은 빈 페이지가 많아서 마음이 조금 편하다.']],
  inspect:[['잎을 보니까 강아지 발바닥처럼 동그랗더라.'],['한참 봤더니 머릿속 복잡한 생각이 잠깐 멈췄어.']]
 },
 min:{
  journal:[['여왕님의 비밀 수첩이야! 오늘은 같이 놀 곳을 고르는 중이지.'],['다음 티 파티의 메뉴를 고르는데 간식만 세 페이지야!']],
  photo:[['이 풍경은 여왕님이 직접 담아야겠어. 바람아, 잠깐 멈춰 봐!'],['사진 아래에 우리 다음 모임 날짜를 써 놓을 거야.']]
 },
 hyoseon:{
  inspect:[['예쁜 잎이당. 작은 하트 같지 않아?'],['바람 때문에 잎이 손에서 휙 날아갈 뻔했엉.']],
  journal:[['오늘 예뻤던 색을 하나씩 적어 놔야징. 분홍색이 제일 많다!'],['산책하고 나서 먹을 간식도 수첩에 그렸어. 배고프당…']]
 },
 hyerin:{
  'pet-talk':[['시루한테 오늘 어땠냐고 물어봤는데 꼬리부터 흔들더라!'],['시루야, 비밀 이야기 중인데 지나가는 친구한테는 말하면 안 돼!']],
  photo:[['시루랑 찍은 사진을 모으는 중이야. 이번에는 코 말고 얼굴!'],['헐, 사진 찍으려는데 시루가 나보다 먼저 포즈 잡았어!']]
 }
}
// New outfits get their introduction first. Shuffle whole exchanges, never individual lines.
export function conversation(id:string,random=Math.random){
 const seen=new Set<Neighbor>()
 const pool=stories[id]!
 let deck:string[][]=[],last:string[]|undefined
 const usedHobby=new Map<Hobby,number>()
 let lastHobby:Hobby|undefined
 return (spec:Neighbor,activity?:Hobby)=>{
  if(!seen.has(spec)){seen.add(spec);return spec.lines}
  const moments=activity&&hobbies[id]?.[activity]
  if(activity&&moments?.length&&lastHobby!==activity){
   const index=usedHobby.get(activity)??0
   usedHobby.set(activity,index+1);lastHobby=activity
   return moments[index%moments.length]!
  }
  // A repeated greeting at the same hobby moves into the regular shuffled
  // deck instead of repeating the same contextual line every time.
  lastHobby=activity
  if(!deck.length){
   deck=pool.slice()
   for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    const pick=deck[j]!
    deck[j]=deck[i]!
    deck[i]=pick
   }
   if(deck.at(-1)===last)deck.unshift(deck.pop()!)
  }
  last=deck.pop()!
  return last
 }
}
