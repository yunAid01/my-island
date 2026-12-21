import {regrowth,type Settlement} from './settlement.ts'

// The sender number matches errands (region index * 10 + resident index).
export type Daily={day:number,done:number,kind:number,from:number,base:number,topic:number}
export function validDaily(v:unknown):v is Daily{
 if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==6)return false
 const {day,done,kind,from,base,topic}=v as Daily
 return [day,done,kind,base,topic,from].every(Number.isSafeInteger)&&day>=0&&base>=0&&
  done>=0&&done<=2&&kind>=0&&kind<=3&&topic>=0&&topic<3&&
  (from===-1?done>0:done<2&&from>=0&&from<=83&&(from===4||from%10<4))
}
const requests=[
 ['소풍 초대장을 다른 주민에게 전해 줘!','다른 주민에게 내 비밀 요리법을 보내 줘.','고마운 마음을 편지에 썼어. 다른 주민에게 전해 줄래?'],
 ['오늘은 어떤 물고기가 잡힐까? 한 마리 낚아 봐 줘.','낚시 일기를 쓰고 있어. 한 마리만 잡아 줄래?','찌가 잠길 때 손맛이 궁금해. 물고기를 한 마리 낚아 봐!'],
 ['제철 채소로 도시락을 싸려고 해. 본섬 밭에서 한 번 수확해 줘.','씨앗이 잘 자랐나 궁금해. 본섬 작물을 수확해 볼래?','우리 텃밭에 뭐가 열렸을까? 본섬 밭에서 하나 따 와 줘.'],
 ['새집 지붕을 고치려고 해. 본섬 나무 한 그루만 베어 줘.','작은 배를 만들어 볼까 해. 본섬에서 한 그루만 벌목해 줘!','모닥불 피울 장작이 필요해. 본섬 나무 한 그루만 베어 줘.']
]
const dayAt=(now:number)=>Math.floor((now+9*3600000)/86400000)
function progress(s:Settlement,kind:number){
 if(kind===3)return Math.max(...s.cut,...(s.orchard?.trees.map(t=>t?.felled?t.grown:0)??[]))
 return kind===1?s.caught:kind===2?s.harvested:0
}
type Result={message:string,daily?:Daily}
export function dailyQuest(home:Settlement,saved:Daily|undefined,who:number,now:number){
 const day=dayAt(now)
 if(saved&&(saved.day>day||saved.day===day&&saved.done===2))return
 const today=saved?.day===day?saved:undefined
 const done=today?.done??0,from=today?.from??(saved?-1:home.letter),kind=today?.kind??0
 if(from===who&&kind===0)return
 const ready=from<0
 const complete=()=>kind===0||progress(home,kind)>(today?.base??0)
 const text=ready?'부탁 받기':kind===0?'편지 전달':complete()?'보상 받기':'부탁 확인'
 function run(random=Math.random):Result{
  if(ready){
   // Teach delivery once. Later requests choose a different activity the player can do.
   const pool=[0,1]
   if(home.can)pool.push(2)
   if(home.axe&&(home.cut.some(t=>t<=now)||home.orchard?.trees.some(t=>t&&t.grown<=now)))pool.push(3)
   const options=pool.filter(k=>k!==today?.kind)
   const chosen=saved?options[Math.floor(random()*options.length)]!:0
   const topic=Math.floor(random()*3)
   const base=chosen===3?now+regrowth-1:progress(home,chosen)
   return {daily:{day,done,from:who,kind:chosen,topic,base},
    message:'오늘 '+(done+1)+'/2 · '+requests[chosen]![topic]!+(chosen?' 끝나면 주민에게 알려 줘.':'')}
  }
  if(!complete())return {message:requests[kind]![today!.topic]!}
  if(!Number.isSafeInteger(home.miles+30))return {message:'마일을 더 받을 수 없어.'}
  home.miles+=30
  home.letter=-1
  return {daily:{day,done:done+1,from:-1,kind,base:0,topic:0},
   message:done?'오늘의 부탁 두 가지를 모두 마쳤어! +30마일':'첫 번째 부탁을 마쳤어! +30마일'}
 }
 return {text,run}
}
