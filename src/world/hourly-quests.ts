import {validDaily,type Daily} from './daily.ts'
import {regrowth,type Settlement} from './settlement.ts'

// One row per resident, indexed the same way as errands (island * 10 + resident).
type Quest={from:number,accepted:number,kind:number,topic:number,base:number,done:boolean}
export type Quests=Quest[]
const hour=3600000,reward=30
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
const sender=(n:number)=>natural(n)&&n<=83&&(n===4||n%10<4)
const timestamp=(n:number)=>natural(n)&&natural(n+hour)
export function validQuests(raw:unknown):raw is Quests{
 if(!Array.isArray(raw)||raw.length>37||Object.keys(raw).length!==raw.length)return false
 const seen=new Set<number>()
 for(const item of raw){
  if(!item||typeof item!=='object'||Object.getPrototypeOf(item)!==Object.prototype||
   Object.keys(item).length!==6)return false
  const {from,accepted,kind,topic,base,done}=item as Quest
  if(!sender(from)||seen.has(from)||!timestamp(accepted)||!natural(kind)||kind>3||
   !natural(topic)||topic>2||!natural(base)||typeof done!=='boolean')return false
  seen.add(from)
 }
 return true
}

// Old saves did not record an acceptance time. Start the clock on import, keeping
// the original baseline even across midnight. A completed daily supersedes letter.
export function migrateQuests(home:Settlement,daily:Daily|undefined,now:number):Quests{
 const legacy=validDaily(daily)?daily:{from:home.letter,kind:0,base:0,topic:0}
 const {from,kind,base,topic}=legacy
 return sender(from)&&timestamp(now)?[{from,accepted:now,kind,base,topic,done:false}]:[]
}

const requests=[
 ['소풍 초대장을 다른 주민에게 전해 줘!','다른 주민에게 내 비밀 요리법을 보내 줘.','고마운 마음을 편지에 썼어. 다른 주민에게 전해 줄래?'],
 ['오늘은 어떤 물고기가 잡힐까? 한 마리 낚아 봐 줘.','낚시 일기를 쓰고 있어. 한 마리만 잡아 줄래?','찌가 잠길 때 손맛이 궁금해. 물고기를 한 마리 낚아 봐!'],
 ['제철 채소로 도시락을 싸려고 해. 본섬 밭에서 한 번 수확해 줘.','씨앗이 잘 자랐나 궁금해. 본섬 작물을 수확해 볼래?','우리 텃밭에 뭐가 열렸을까? 본섬 밭에서 하나 따 와 줘.'],
 ['새집 지붕을 고치려고 해. 본섬 나무 한 그루만 베어 줘.','작은 배를 만들어 볼까 해. 본섬에서 한 그루만 벌목해 줘!','모닥불 피울 장작이 필요해. 본섬 나무 한 그루만 베어 줘.']
]
function count(home:Settlement,kind:number){
 if(kind===3)return Math.max(...home.cut,...(home.orchard?.trees.map(t=>t?.felled?t.grown:0)??[]))
 return kind===1?home.caught:kind===2?home.harvested:0
}
function detail(home:Settlement,q:Quest){
 const {from,kind,topic,accepted,done}=q
 const ready=!done&&kind!==0&&count(home,kind)>q.base
 return {from,kind,accepted,done,ready,next:accepted+hour,reward,current:done||ready?1:0,goal:1,
  description:requests[kind]![topic]!}
}
export function questProgress(home:Settlement,quests:Quests,now:number){
 return quests.filter(q=>!q.done||q.accepted+hour>now).map(q=>detail(home,q))
}
function accept(home:Settlement,quests:Quests,who:number,now:number,random:()=>number):Quest{
 const pool=[1,0]
 if(home.can)pool.push(2)
 if(home.axe&&(home.cut.some(t=>t<=now)||home.orchard?.trees.some(t=>t&&t.grown<=now)))pool.push(3)
 const previous=quests.find(q=>q.from===who)
 const options=pool.filter(k=>k!==previous?.kind)
 const pick=(length:number)=>Math.min(length-1,Math.floor(random()*length))
 const kind=quests.length?options[pick(options.length)]!:0
 // A chop stores the next regrowth time. Ignore all prior stumps, including
 // any made in the same millisecond as this request.
 const base=kind===3?Math.max(count(home,kind),now+regrowth-1):count(home,kind)
 return {from:who,accepted:now,kind,base,topic:pick(3),done:false}
}

type Result={message:string,quests?:Quests}
export function hourlyQuest(home:Settlement,quests:Quests,who:number,now:number){
 if(!sender(who)||!timestamp(now))return
 const own=quests.find(q=>q.from===who)
 const letter=quests.find(q=>q.kind===0&&!q.done&&q.from!==who)
 if(!letter&&own?.done&&now<own.accepted+hour)return
 const active=letter??(own?.done?undefined:own)
 const info=active&&detail(home,active)
 const text=!info?'부탁 받기':letter?'편지 전달':info.ready?'보상 받기':'부탁 확인'
 let used=false
 function run(random=Math.random):Result{
  if(used)return {message:'이미 처리한 부탁이야.'}
  if(!active){
   const row=accept(home,quests,who,now,random)
   used=true
   return {quests:[...quests.filter(q=>q.from!==who),row],
    message:detail(home,row).description+(row.kind?' 끝나면 나한테 알려 줘.':'')}
  }
  const current=detail(home,active)
  if(!letter&&!current.ready)return {message:current.description}
  if(!natural(home.miles+reward))return {message:'마일을 더 받을 수 없어.'}
  used=true
  home.miles+=reward
  if(home.letter===active.from)home.letter=-1
  return {quests:quests.map(q=>q===active?{...q,done:true}:q),
   message:(letter?'편지를 잘 전했어!':'부탁을 들어줘서 고마워!')+' +'+reward+'마일'}
 }
 return {text,run}
}
