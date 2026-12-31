import {worldNames} from "../online/island-storage.ts"
import type {Trip,Pose} from '../../world/talk/pair.ts'
import {answerTime,copy,invited,lastSeen,same,standing,voting,walkTime,without,type Standing} from '../../world/social/trip-vote.ts'
import {togetherWindow,type WaitingTalk} from './together-window.ts'
import {ids,names} from '../../world/land/terrain.ts'
import {outbound,type Stop,type partyFare} from '../../world/travel/travel-fares.ts'

export type Passenger=Pick<Pose,'role'|'avatar'|'hair'>
const players=worldNames
const fareMissing='각자 차표를 살 마일리지와 정상 저장이 필요해.'
const farewell:Partial<Record<Standing,string>>={no:'이번에는 함께 떠나지 않기로 했어.',gone:'친구가 본섬을 떠났거나 연결이 끊겼어.',changed:'초대가 취소됐어. 다시 시도해 줘.'}

export function together(peer:()=>Pose|null,canJoin:()=>boolean,
 dock:(index:number,variant:number,arrived:()=>void)=>void,walking:()=>boolean,
 cancelWalk:()=>void,sail:(passengers:Passenger[])=>void,reset:()=>void,role?:number,others?:()=>Pose[],fixedSeed?:number,fare?:ReturnType<typeof partyFare>,talk?:WaitingTalk){
 let local:Trip|undefined,incoming:Trip|undefined,deadline=0
 let host=-1,roster:number[]=[]
 const seen=new Set<string>(),friends=lastSeen()
 const affordable=(index:number)=>!fare||fare.canPay(ids[index]!)
 const leads=()=>host===(role??-1),called=(roles:number[])=>roles.map(r=>players[r]??'친구').join(' · ')
 function online(){
  const p=others?null:peer()
  return others?others().filter(o=>o.role!==role):p?[p]:[]
 }
 const {dialog,yes,no,write,raise,up,show,shut}=togetherWindow(reset,()=>{
  const plan=local??incoming
  return plan&&plan.stage!=='decline'?names[plan.index]+' · '+(roster.length+1)+'인':'같이 가기'
 },()=>!!incoming,talk)
 function cancel(message=''){
  const plan=local??incoming
  if(plan?.stage==='walk')cancelWalk()
  incoming=undefined
  shut()
  if(plan&&plan.stage!=='sail'&&plan.stage!=='decline'){
   local={...plan,stage:'decline'}
   deadline=Date.now()+3500
  }
  if(message)show(message,'','닫기')
 }
 no.onclick=()=>cancel()
 dialog.oncancel=e=>{e.preventDefault();cancel()}
 function ask(index:number,variant:number){
  if(fixedSeed!==undefined&&variant!==fixedSeed)return
  if(dialog.open||incoming||local&&local.stage!=='decline'||!canJoin())return
  if(!Number.isInteger(index)||index<1||!ids[index]||!Number.isInteger(variant)||variant<0||variant>=100)return
  if(!affordable(index)){show(fareMissing,'','닫기');return}
  roster=online().filter(p=>p.zone==='home').map(p=>p.role)
  if(!roster.length){show('친구가 본섬에 돌아오면 다시 시도해 줘.','','닫기');return}
  host=role??-1
  local={index,variant,id:crypto.randomUUID(),stage:'offer'}
  if(role!==undefined){
   local.host=role
   local.members=[role,...roster].sort((a,b)=>a-b)
  }
  friends.clear();friends.hear(online(),Date.now())
  deadline=Date.now()+answerTime
  show('친구들의 수락을 기다리고 있어.')
 }
 yes.onclick=()=>{
  if(local?.stage==='walk'){march(local);return}
  if(local&&leads()){hurry();return}
  if(!incoming)return
  if(!affordable(incoming.index)){cancel(fareMissing);return}
  if(!canJoin()||!voting(incoming,online(),host,deadline,Date.now())){cancel('초대가 만료됐어.');return}
  local={...incoming,stage:'accept'}
  incoming=undefined
  deadline=Date.now()+2*answerTime
  show('함께 출발할 준비 중이야.')
 }
 function begin(plan:Trip){
  local={...plan,stage:'walk'}
  // The host decides who is late, so the others wait a little longer.
  deadline=Date.now()+walkTime+(leads()?0:answerTime)
  march(local)
 }
 function march(plan:Trip){
  shut()
  dock(plan.index,plan.variant,()=>{
   if(local?.stage!=='walk'||!same(plan,local))return
   if(!affordable(plan.index)){cancel(fareMissing);return}
   local.stage='ready'
   show('부두에서 친구를 기다리고 있어.')
  })
 }
 function depart(plan:Trip,now:number){
  if(fare&&!fare.pay(plan.id,ids[plan.index]!)){cancel(fareMissing);return}
  local={...plan,stage:'sail'}
  deadline=now+12000
  shut()
  // Snapshot the accepted roles before the invitation expires mid-crossing.
  sail(roster.flatMap(r=>{const p=friends.get(r,now);return p?[{role:r,avatar:p.avatar,...(p.hair?{hair:p.hair}:{})}]:[]}))
 }
 const stands=(plan:Trip,r:number,now:number)=>standing(plan,friends.get(r,now),ids[plan.index]!)
 const here=(plan:Trip,now:number)=>roster.filter(r=>{const s=stands(plan,r,now);return s==='ready'||plan.stage==='offer'&&s==='yes'})
 function drop(r:number){roster=roster.filter(o=>o!==r);local=without(local!,r)}
 // The host stops waiting: whoever is here goes, the rest are let go.
 function hurry(){
  if(local?.stage!=='offer'&&local?.stage!=='ready')return
  const now=Date.now(),with_=here(local,now)
  if(!with_.length)return
  for(const r of roster)if(!with_.includes(r))drop(r)
  if(local.stage==='offer')begin(local);else depart(local,now)
 }
 function lead(now:number){
  for(const r of roster){
   const why=farewell[stands(local!,r,now)]
   if(!why)continue
   if(roster.length>1)drop(r)
   else return cancel(why)
  }
  const plan=local!;if(plan.stage==='walk')return
  const waiting=roster.length-here(plan,now).length,count=(roster.length+1-waiting)+'/'+(roster.length+1)
  if(!waiting){if(plan.stage==='offer')begin(plan);else depart(plan,now);return}
  // Answers sent just now are still on their way, so leaving early is not offered at once.
  const go=waiting<roster.length&&(plan.stage!=='offer'||deadline-now<answerTime-8000)?'모인 친구끼리 출발':''
  if(plan.stage==='offer')write(called(roster)+'의 수락을 기다리고 있어. ('+count+')',go)
  else write('부두에 모인 친구들 · '+count,go)
 }
 function follow(now:number){
  const plan=local!,leader=friends.get(host,now),state=standing(plan,leader,ids[plan.index]!),trip=leader?.trip
  if(state==='gone'||state==='changed'||state==='no'){cancel(state==='no'?'초대한 친구가 여행을 취소했어.':farewell[state]);return}
  if(trip?.members&&role!==undefined){
   if(!trip.members.includes(role)){cancel('모인 친구들이 먼저 출발했어. 다음에 같이 가자!');return}
   roster=trip.members.filter(r=>r!==role)
   if(plan.members?.length!==trip.members.length)local={...plan,members:[...trip.members]}
  }
  if(plan.stage==='accept'){if(trip!.stage!=='offer')begin(local!)}
  else if(plan.stage==='ready'){
   // Only the host commits a group departure.
   if(trip!.stage==='sail'||!plan.members&&state==='ready')depart(local!,now)
   else write('부두에 모인 친구들 · '+(here(plan,now).length+1)+'/'+(roster.length+1))
  }
 }
 function listen(all:Pose[],now:number){
  const plan=canJoin()?invited(all,role,seen,fixedSeed):undefined
  if(!plan)return
  host=plan.host;roster=plan.roster;incoming=copy(plan.trip)
  deadline=now+answerTime
  seen.add(incoming.id)
  if(seen.size>32)seen.delete(seen.values().next().value!)
  if(!affordable(incoming.index)){cancel(fareMissing);return}
  show(called([host])+'의 초대야. '+(incoming.members?called(incoming.members)+' 중에 수락한 친구끼리 출발해. ':'')+'표는 '+outbound[ids[incoming.index] as Exclude<Stop,'home'>]+'마일리지야. 각자 내고 같이 갈까?','같이 가기','다음에')
 }
 function tick(){
  const now=Date.now(),all=online(),available=all.some(p=>p.zone==='home')
  friends.hear(all,now);raise()
  for(const id of ['depart','board']){
   const b=document.getElementById(id)!
   if(b.style.display!==(available?'':'none'))b.style.display=available?'':'none'
  }
  if(local?.stage==='sail'||local?.stage==='decline'){
   if(now>deadline)local=undefined
   return
  }
  const leading=!!local&&leads()
  if((local||incoming)&&now>deadline){
   if(leading&&local!.stage!=='walk'&&here(local!,now).length)hurry()
   else cancel(leading&&local!.stage==='offer'?'아직 아무도 답하지 못했어. 친구가 하던 일을 마치면 다시 불러 줘.':'시간이 지나 초대가 끝났어.')
   return
  }
  // Simultaneous invitations with the same group elect one proposer. The
  // losing proposer still sees the final itinerary and must explicitly agree.
  const vote=incoming??local
  if(vote?.members&&(vote.stage==='offer'||vote.stage==='accept')&&all.some(p=>
   p.zone==='home'&&p.role<host&&p.trip?.host===p.role&&p.trip.stage==='offer'&&
   p.trip.members?.join()===vote.members!.join()&&!seen.has(p.trip.id))){
   local=incoming=undefined
   shut()
  }
  if(incoming){
   if(!voting(incoming,all,host,deadline,now))cancel()
   return
  }
  if(!local){
   if(available&&!up())listen(all,now)
   return
  }
  if(!affordable(local.index)){cancel(fareMissing);return}
  if((local.stage==='offer'||local.stage==='accept')&&!canJoin()){cancel();return}
  if(local.stage==='walk'&&!walking()&&!up())show('부두로 가다가 멈췄어. 이어서 갈까?','이어서 가기')
  if(leading)lead(now);else follow(now)
 }
 return {ask,tick,blocked:()=>dialog.open,packet:()=>local?copy(local):undefined}
}
