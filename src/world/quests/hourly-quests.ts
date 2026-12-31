import {lastFelled} from '../timber/felling.ts'
import {validDaily,type Daily} from './daily.ts'
import {regrowth,type Settlement} from '../land/settlement.ts'
import {residentName} from '../talk/community.ts'
import {ids} from '../land/terrain.ts'
import {insects} from '../nature/insects.ts'
import {questRecipient,questSender as sender,questTimestamp as timestamp,type Quest,type Quests} from './quest-save.js'
export {validQuests,type Quests} from './quest-save.js'

const hour=3600000
// Mushrooms grow everywhere, so that errand pays only a little.
export const questReward=(kind:number)=>kind===6?8:30
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
// Old saves keep their exact original kind/topic/base semantics.
export function migrateQuests(home:Settlement,daily:Daily|undefined,now:number):Quests{
 const legacy=validDaily(daily)?daily:{from:home.letter,kind:0,base:0,topic:0}
 const {from,kind,base,topic}=legacy
 return sender(from)&&timestamp(now)?[{from,accepted:now,kind,base,topic,done:false}]:[]
}
const requests=[
 ['소풍 초대장을 다른 주민에게 전해 줘!','다른 주민에게 내 비밀 요리법을 보내 줘.','고마운 마음을 편지에 썼어. 다른 주민에게 전해 줄래?'],
 ['오늘은 어떤 물고기가 잡힐까? 한 마리 낚아 봐 줘.','낚시 일기를 쓰고 있어. 물고기 한 마리만 잡아 줄래?','찌가 잠길 때 손맛이 궁금해. 물고기를 한 마리 낚아 봐!'],
 ['제철 채소로 도시락을 싸려고 해. 본섬 밭에서 한 번 수확해 줘.','씨앗이 잘 자랐나 궁금해. 본섬 작물을 수확해 볼래?','우리 텃밭에 뭐가 열렸을까? 본섬 밭에서 하나 따 와 줘.'],
 ['새집 지붕을 고치려고 해. 본섬 나무 한 그루만 베어 줘.','작은 배를 만들어 볼까 해. 본섬에서 한 그루만 벌목해 줘!','모닥불 피울 장작이 필요해. 본섬에서 한 그루만 베어 줘.']
]
const homeVoices=['오늘도 고생 많았어!','하, 이번 주도 바쁘다아.','여왕님의 부탁이야~','나 이거 하고 나면 간식 먹을래!','헐, 생각만 해도 귀엽다!']
const islandVoices=[
 ['','','',''],
 ['따뜻한 돌 옆에서 쉬다 갈래?','불빛이 반짝이는 날이야.','불꽃만큼 신나는 일이 필요해!','잿빛 바닥도 자세히 보면 예쁘더라.'],
 ['구름이 오늘은 폭신해 보여.','바람이랑 한 바퀴 돌고 왔어!','노을이 지기 전에 좋은 추억 하나 어때?','이른 아침에 본 풍경을 아직 기억해.'],
 ['눈 위에 발자국이 생겼어.','따뜻한 차 한 잔 생각난다.','차분한 겨울 오후야.','눈꽃 세는 건 오늘도 즐거워!'],
 ['꽃잎에 작은 친구가 앉았어.','초록빛 숲길을 걸었어.','두리두리 신나는 하루야!','새콤한 과일 향이 퍼지네.'],
 ['물결 소리를 들으면 마음이 편해.','산호 옆에 앉아 쉬고 싶어.','조개껍데기처럼 소중한 순간이야.','해초 사이 작은 생명들이 궁금해.'],
 ['햇볕 아래 그늘이 반갑네.','오아시스에서 한참 쉬었어.','모래 언덕 너머가 궁금해.','노을빛 모래를 기억하고 싶어.'],
 ['도토리를 모아 놓고 쉬고 있었어.','꼬리 살랑살랑, 신나는 날!','작은 나무 그늘이 좋아.','호두처럼 단단한 추억을 만들자.'],
 ['달빛이 고요한 밤이야.','보름달처럼 반짝이는 기분!','은하수에 작은 소원을 빌었어.','별 하나하나가 궁금해.']
]
const voice=(who:number)=>Math.floor(who/10)===0?homeVoices[who%10]!:islandVoices[Math.floor(who/10)]![who%10]!
const resident=(who:number)=>residentName(ids[Math.floor(who/10)]!,who%10)??'친구'
function objective(kind:number,topic:number,from:number){
 const to=questRecipient(kind,topic)
 let target='any',goal=1,action='',description=''
 if(kind===0){
  target=to===undefined?'any':'resident:'+to
  action=to===undefined?'다른 주민에게 말을 걸어 ‘편지 전달’':resident(to)+'에게 말을 걸어 ‘편지 전달’'
  description=to===undefined?requests[0]![topic]!:resident(to)+'에게 안부 편지를 전해 줄래? 직접 만나면 돼.'
 }else if(kind===1||kind===2){
  goal=topic<=2?1:topic-1
  action=kind===1?'물가에서 새 물고기 '+goal+'마리 낚기':'꾸익 섬에서 작물 '+goal+'번 수확하기'
  description=topic<=2?requests[kind]![topic]!:kind===1?'낚시 일기에 새 기록 '+goal+'마리를 더하고 싶어. 직접 낚아 봐!':'작물이 자라는 모습을 함께 보고 싶어. 새로 '+goal+'번 수확해 볼래?'
 }else if(kind===3){
  action='꾸익 섬에서 도끼로 나무 한 그루 베기'
  description=requests[3]![topic]!
 }else if(kind===4){
  goal=topic<6?1:topic-5
  target=topic<6?'bug:'+topic:'any'
  action=topic<6?'본섬에서 잠자리채로 '+insects[topic]!.name+' 잡기':'본섬에서 잠자리채로 곤충 '+goal+'마리 잡기'
  description=topic<6?insects[topic]!.place+'에서 '+insects[topic]!.name+'를 잡아 볼래? 도감에 새 기록을 남겨 줘.':'잠자리채로 곤충 '+goal+'마리를 새로 만나 봐. 종류는 자유야.'
 }else{
  goal=topic+1
  target=kind===5?'flower':'mushroom'
  const item=kind===5?'들꽃':'숲버섯'
  action='본섬에서 '+item+' '+goal+'개 주워 보관한 뒤 돌아오기'
  description=item+'을 새로 '+goal+'개 주워 줘. 보상받기 전까지 배낭에 보관해 줘.'
 }
 return {kind,topic,target,goal,action,description:voice(from)+' '+description,recipient:to}
}
export function questPool(home:Settlement,who:number,now:number){
 if(!sender(who))return []
 const region=Math.floor(who/10),near=Array.from({length:region===0?5:4},(_,i)=>region*10+i).filter(i=>i!==who)
 const topics:{kind:number,topics:number[]}[]=[
  {kind:1,topics:[0,1,2,3,4,5,6,7]},
  {kind:0,topics:[0,1,2,...near.map(i=>3+i)]},
  {kind:4,topics:[0,1,2,3,4,5,6,7,8]},
  {kind:5,topics:[0,1,2]},
  {kind:6,topics:[0,1,2]}
 ]
 if(home.can)topics.push({kind:2,topics:[0,1,2,3,4,5,6,7]})
 if(home.axe&&(home.cut.some(t=>t<=now)||home.orchard?.trees.some(t=>t&&t.grown<=now)))topics.push({kind:3,topics:[0,1,2]})
 return topics.flatMap(({kind,topics})=>topics.map(topic=>objective(kind,topic,who)))
}
function count(home:Settlement,kind:number,topic:number){
 if(kind===3)return lastFelled(home)
 if(kind===4)return topic<6?home.insects?.total[topic]??0:Math.min(Number.MAX_SAFE_INTEGER,home.insects?.total.reduce((a,b)=>a+b,0)??0)
 if(kind===5)return home.forage?.flower??0
 if(kind===6)return home.forage?.mushroom??0
 return kind===1?home.caught:kind===2?home.harvested:0
}
function detail(home:Settlement,q:Quest){
 const {from,kind,topic,accepted,done}=q,goal=objective(kind,topic,from)
 const current=done?goal.goal:kind===0?0:kind===3?Number(count(home,kind,topic)>q.base):Math.max(0,Math.min(goal.goal,count(home,kind,topic)-q.base))
 const ready=!done&&kind!==0&&current===goal.goal
 return {...goal,from,accepted,done,ready,next:accepted+hour,reward:questReward(kind),current}
}
export function questProgress(home:Settlement,quests:Quests,now:number){
 return quests.filter(q=>!q.done||q.accepted+hour>now).map(q=>detail(home,q))
}
function accept(home:Settlement,quests:Quests,who:number,now:number,random:()=>number):Quest{
 const pool=questPool(home,who,now),previous=quests.find(q=>q.from===who)
 const pick=(length:number)=>Math.min(length-1,Math.max(0,Math.floor(random()*length)))
 const options=[...new Set(pool.map(q=>q.kind))].filter(k=>k!==previous?.kind)
 const kind=quests.length?options[pick(options.length)]!:0
 const variants=pool.filter(q=>q.kind===kind&&(quests.length>0||q.topic<3))
 const topic=variants[pick(variants.length)]!.topic
 const base=kind===3?Math.max(count(home,kind,topic),now+regrowth-1):count(home,kind,topic)
 return {from:who,accepted:now,kind,topic,base,done:false}
}

type Result={message:string,quests?:Quests}
export function hourlyQuest(home:Settlement,quests:Quests,who:number,now:number){
 if(!sender(who)||!timestamp(now))return
 const own=quests.find(q=>q.from===who)
 const letter=quests.find(q=>q.kind===0&&!q.done&&q.from!==who&&(q.topic<3||questRecipient(q.kind,q.topic)===who))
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
  const reward=questReward(active.kind)
  if(!natural(home.miles+reward))return {message:'마일을 더 받을 수 없어.'}
  used=true
  home.miles+=reward
  if(home.letter===active.from)home.letter=-1
  return {quests:quests.map(q=>q===active?{...q,done:true}:q),
   message:(letter?'편지를 잘 전했어!':'부탁을 들어줘서 고마워!')+' +'+reward+'마일'}
 }
 return {text,run}
}
