import {relationshipDay} from './resident-relations.ts'
import type {Hobby} from '../life/resident-life.ts'
type EventId='S01'|'B01'|'H01'|'K01'
type Entry={step:number,at:number,choice?:string,when?:string}
type State=Record<string,Entry>
type Offer={event:EventId,step:number,title:string,line:string,choices:readonly {id:string,label:string}[],completed:boolean}
const ids:Record<string,EventId>={min:'S01','park-pup':'B01',hyoseon:'H01',kang:'K01'}
const choice=(id:string,label:string)=>({id,label})
const actorValid=(actor:string)=>/^[0-3]$/.test(actor)
const validTime=(n:number)=>Number.isFinite(n)&&n>=0
const fresh=(at:number,now:number)=>now>=at&&now-at<=7*86_400_000
const finish=(event:EventId,step:number,title:string,line:string):Offer=>({event,step,title,line,choices:[],completed:true})
function view(event:EventId,entry:Entry|undefined,hobby:Hobby|undefined,now:number):Offer|undefined{
 let step=entry?.step??0
 const offer=(title:string,line:string,choices:Offer['choices']):Offer=>({event,step,title,line,choices,completed:false})
 if(event==='S01'){
  if(step===2)return finish(event,step,'소풍 계획',(entry?.choice==='shore'?'바닷가':'광장')+'에서 '+(entry?.when==='weekend'?'주말':'내일')+'을 생각해 보기로 했어. 날짜 맞으면 같이 나가자!')
  return step===0?offer('소풍 계획','우리 만나자~ 어디서 소풍 계획을 세울까?',[choice('plaza','광장'),choice('shore','바닷가')]):
   offer('소풍 계획','좋아! 그럼 언제가 좋을까?',[choice('tomorrow','내일 생각해 보기'),choice('weekend','주말 생각해 보기')])
 }
 if(event==='B01'){
  if(hobby!=='journal')return
  if(step===2)return finish(event,step,'작은 공부 시간','오늘은 할 일 하나를 정리했네. 수고했어!')
  return step===0?offer('작은 공부 시간','이 메모 정리부터 같이 해 줄래?',[choice('outline','할 일 세 가지로 나누기')]):
   offer('작은 공부 시간','하나만 먼저 하려구. 나머지는 쉬고 나서 보면 되겠지?',[choice('review','우선순위 하나를 정리하기')])
 }
 if(event==='K01'){
  if(step===2)return finish(event,step,'쉬어 가는 날','오늘은 같이 한 잔 마셨네. 편했다.')
  return step===0?offer('쉬어 가는 날','오늘은 휴식의 날! 잠깐 쉬었다 가실래요?',[choice('relax','좋아, 쉬자')]):
   offer('쉬어 가는 날','그럼 같이 차 한 잔 마시자. 아래 차 마시기를 눌러 줘.',[])
 }
 if(step===2)return finish(event,step,'작은 걱정',entry?.choice==='soldout'?'옆에 거도 맛있던데. 그거 먹어바.':'구래구래 잘했네.')
 if(step===1&&entry){
  if(!fresh(entry.at,now))step=0
  else if(relationshipDay(now)<=relationshipDay(entry.at))return
  else return offer('작은 걱정',(relationshipDay(now)-relationshipDay(entry.at)===1?'어제':'저번에')+' 케이크 그거 머래? 남아 있대?',[choice('success','예약했어!'),choice('soldout','품절이었어')])
 }
 return offer('작은 걱정','머야, 고민 있으면 말해 봐. 그냥 같이 생각하자.',[choice('worry','한정 케이크 예약할까 고민돼')])
}
export function residentEventState(raw:unknown={}){
 const records:State={}
 // Fixed four actors and four known event keys: no names, chat or arbitrary payload.
 if(raw&&typeof raw==='object')for(const actor of ['0','1','2','3'])for(const event of Object.values(ids)){
  const key=actor+'/'+event,v=(raw as State)[key]
  if(v&&Number.isInteger(v.step)&&v.step>=1&&v.step<=2&&validTime(v.at)&&(event!=='H01'||(v.step===1?v.choice==='worry':['success','soldout'].includes(v.choice??''))))
   records[key]={step:v.step,at:v.at,...(event==='S01'&&['plaza','shore'].includes(v.choice??'')?{choice:v.choice,...(['tomorrow','weekend'].includes(v.when??'')?{when:v.when}:{})}:event==='H01'?{choice:v.choice}:{})}
 }
 const key=(actor:string,event:EventId)=>actor+'/'+event
 const offer=(actor:string,resident:string,hobby:Hobby|undefined,now:number)=>{
  const event=ids[resident];return actorValid(actor)&&event&&validTime(now)?view(event,records[key(actor,event)],hobby,now):undefined
 }
 return {
  offer,
  choose(actor:string,event:EventId,pick:string,now:number,hobby?:Hobby){
   if(!actorValid(actor)||!validTime(now)||!Object.values(ids).includes(event))return false
   const k=key(actor,event),current=view(event,records[k],hobby,now)
   if(!current||!current.choices.some(c=>c.id===pick))return false
   records[k]={step:current.step+1,at:now,...(event==='S01'?{choice:current.step===0?pick:records[k]?.choice,...(current.step===1?{when:pick}:{})}:event==='H01'?{choice:pick}:{})}
   return true
  },
  sharedTea(actor:string,resident:string,now:number){
   const k=key(actor,'K01')
   if(resident!=='kang'||!actorValid(actor)||!validTime(now)||records[k]?.step!==1)return false
   records[k]={step:2,at:now};return true
  },
  snapshot(){return Object.fromEntries(Object.entries(records).map(([k,v])=>[k,{...v}]))}
 }
}
