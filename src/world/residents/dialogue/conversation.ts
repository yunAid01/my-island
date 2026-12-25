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
  ['휴식의 날을 선포합니다!','근데 저 지금 또 산책 중입니다.'],
  ['노을 볼 때는 아무 말 안 해도 좋더라.','너도 가끔은 그냥 쉬어도 돼.'],
  ['사진 찍을 때 제일 어려운 게 뭔지 알아?','내가 먼저 웃음을 참는 거. ㅋㅋㅋ'],
  ['오늘의 추천곡은… 파도 소리입니다.','무료 공연이니까 자리 잡으세요!'],
  ['구구… 구.','죄송합니다. 잠깐 비둘기 성대모사였습니다.'],
  ['영화 마지막에 조용한 장면 나오면 좋더라.','기억에 오래 남는 건 별거 아닌 순간 같아.']
 ],
 'park-pup':[
  ['ㅎㅇㅎㅇ~','나 커피 한 잔 마시면 좀 정신이 들어.'],
  ['나 오늘은 좀 천천히 하고 싶어.','해야 할 거 정리하면 마음이 놓이더라.'],
  ['책갈피 예쁜 거 보면 왜 사고 싶지?','책보다 책갈피가 더 많아질 기세야 ㅋㅋㅋ.'],
  ['어어 안뇽.','이렇게 조용한 데 있으면 좀 살 것 같다.'],
  ['도비는 자유야~~','아… 그래도 쉬는 시간은 꼭 지켜야지.'],
  ['글 쓸 때 첫 문장이 제일 어렵더라.','그래서 일단 메모부터 해보려고.']
 ],
 min:[
  ['우리 언제 놀까?','아니 잠깐만, 오늘도 괜찮은데?!'],
  ['잠만 이거 한 판만.','게임에서 지면 다시 해야 직성이 풀린다니까.'],
  ['옷 구경하는 건 좋은데 고민이 길어져.','이거랑 비슷한 거 있지 않나 싶고.'],
  ['내가 다음 모임 장소 후보 세 개 골라 놓을게.','너는 날짜만 알려 줘~'],
  ['흥! 나 책도 좋아한다구.','재밌는 건 밤새 읽고 싶어지잖아.'],
  ['오늘 같이 놀 사람 구합니다!','모집 마감은 내가 집에 가기 직전 ㅋㅋㅋ.']
 ],
 hyoseon:[
  ['머야 왔어?','귀여운 거 구경하러 같이 갈래?'],
  ['나 바다 보는 거 좋아해.','근데 물에 들어가기 전엔 준비운동 해야댕.'],
  ['예쁜 디저트는 먹기 아깝잖아.','그래도 한 입 먹으면 마음이 바뀌어 ㅋㅋㅋ.'],
  ['분홍색이랑 크림색 같이 두면 너무 귀엽지 않앙?','내 방도 그렇게 꾸미고 싶어.'],
  ['너 요즘 무리하지는 않지?','말 안 해도 괜찮아. 같이 앉아 있자.'],
  ['간식 고를 때는 오래 고민해.','결국 둘 다 먹고 싶어지거든.']
 ],
 hyerin:[
  ['헐!! 실 색깔 고르는 거 진짜 재밌어.','뜨개질은 한 코만 더 하다가 시간이 훅 간다?'],
  ['인형에 눈 붙이면 갑자기 친구 같아져.','이름 붙여 주는 게 제일 재밌엉!'],
  ['도넛 와랄라 사 두고 싶어.','냉동고 열 때 기분 좋잖앙.'],
  ['시루랑 산책 가면 구경할 게 많아.','조그만 발걸음으로 다 조사한다구!'],
  ['나 작은 인형 만들 때 색 조합이 너무 고민돼.','귀여운 거 다 넣으면 안 되나?!'],
  ['아 깜짝이야!!!!! 너였어??','나 가끔 내 발소리에도 놀라자나.']
 ]
}
// Context is an actual reached hobby stop, never merely an intended activity.
const hobbies:Record<string,Partial<Record<Hobby,readonly string[][]>>>={
 kang:{photo:[['이 빛 너무 예쁘다. 사진 찍기 딱 좋은데!'],['사진 찍으면 그냥 지나칠 뻔한 풍경도 다시 보게 돼.']],journal:[['오늘 떠오르는 문장 하나 적어 볼까?'],['오늘의 작은 행복을 기록해 보겠습니다!']]},
 'park-pup':{journal:[['나 할 일 정리하는 중이야. 쉬는 시간도 써 놔야지.'],['근데… 이제 시작해 ㅋㅋㅋㅋ.']],inspect:[['이 잎 모양 좀 특이하다.'],['이렇게 조용히 구경하는 건 좋네.']]},
 min:{journal:[['잠만, 다음에 같이 놀 곳 정리 중이야.'],['모임 날짜부터 정해야겠다.']],photo:[['이거 각도 어때? 좀 더 오른쪽?'],['사진 찍기 좋은 자리 발견!']]},
 hyoseon:{inspect:[['예쁜 잎이당. 작은 하트 같지 않아?'],['이 색 우리 집에 잘 어울릴 거 같앙.']],journal:[['예쁜 소품 색 조합을 적어 두려구.'],['디저트 목록도 적어 볼까?']]},
 hyerin:{'pet-talk':[['시루야, 무슨 냄새 나?'],['헉 시루 너무 귀엽다!!']],photo:[['시루야 여기 봐 봐!'],['잠만, 이 각도가 더 귀여워!']]}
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
