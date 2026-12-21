import type {Neighbor} from './neighbors.ts'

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
  ['정원에 작은 꽃이 한 송이 피었어.','꺾어 오고 싶었는데, 내일 네 손 잡고 같이 보러 가려고.']
 ]
}
// New outfits get their introduction first. Shuffle whole exchanges, never individual lines.
export function conversation(id:string,random=Math.random){
 const seen=new Set<Neighbor>()
 const pool=stories[id]!
 let deck:string[][]=[],last:string[]|undefined
 return (spec:Neighbor)=>{
  if(!seen.has(spec)){seen.add(spec);return spec.lines}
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
