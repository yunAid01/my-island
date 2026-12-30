import {worldNames} from "../online/island-storage.ts"
import type {Trip,Pose} from '../../world/talk/pair.ts'
import {same,copy,voting} from '../../world/social/trip-vote.ts'
import {ids,names} from '../../world/land/terrain.ts'
import {outbound,type Stop,type partyFare} from '../../world/travel/travel-fares.ts'

export type Passenger=Pick<Pose,'role'|'avatar'|'hair'>
const players=worldNames

export function together(peer:()=>Pose|null,canJoin:()=>boolean,
 dock:(index:number,variant:number,arrived:()=>void)=>void,walking:()=>boolean,
 cancelWalk:()=>void,sail:(passengers:Passenger[])=>void,reset:()=>void,role?:number,others?:()=>Pose[],fixedSeed?:number,fare?:ReturnType<typeof partyFare>){
 const dialog=document.createElement('dialog')
 dialog.id='together'
 dialog.innerHTML='<b></b><p></p><button>같이 가기</button> <button>취소</button>'
 document.body.append(dialog)
 const yes=dialog.querySelector('button')!,no=dialog.querySelectorAll('button')[1]!
 const label=dialog.querySelector('p')!
 function message(text:string){if(label.textContent!==text)label.textContent=text}
 let local:Trip|undefined,incoming:Trip|undefined,deadline=0
 let host=-1,roster:number[]=[]
 const seen=new Set<string>()
 const affordable=(index:number)=>!fare||fare.canPay(ids[index]!)
 const fareMissing='각자 차표를 살 마일리지와 정상 저장이 필요해.'
 function online(){
  if(others)return others().filter(p=>p.role!==role)
  const p=peer()
  return p?[p]:[]
 }
 function show(message:string,choice=false){
  reset()
  const plan=local??incoming
  const head=dialog.querySelector('b')!
  head.textContent=plan&&plan.stage!=='decline'?names[plan.index]+' · '+(roster.length+1)+'인':'같이 가기'
  label.textContent=message
  yes.hidden=!choice
  no.textContent=choice?'다음에':local&&local.stage!=='decline'?'취소':'닫기'
  if(!dialog.open)dialog.showModal()
 }
 function cancel(message=''){
  const plan=local??incoming
  if(plan?.stage==='walk')cancelWalk()
  incoming=undefined
  dialog.close()
  if(plan&&plan.stage!=='sail'&&plan.stage!=='decline'){
   local={...plan,stage:'decline'}
   deadline=Date.now()+3500
  }
  if(message)show(message)
 }
 no.onclick=()=>cancel()
 dialog.oncancel=e=>{e.preventDefault();cancel()}
 function ask(index:number,variant:number){
  if(fixedSeed!==undefined&&variant!==fixedSeed)return
  if(dialog.open||incoming||local&&local.stage!=='decline'||!canJoin())return
  if(!Number.isInteger(index)||index<1||!ids[index]||!Number.isInteger(variant)||variant<0||variant>=100)return
  if(!affordable(index)){show(fareMissing);return}
  roster=online().filter(p=>p.zone==='home').map(p=>p.role)
  if(!roster.length){show('친구가 본섬에 돌아오면 다시 시도해 줘.');return}
  host=role??-1
  local={index,variant,id:crypto.randomUUID(),stage:'offer'}
  if(role!==undefined){
   local.host=role
   local.members=[role,...roster].sort((a,b)=>a-b)
  }
  deadline=Date.now()+30000
  show('친구들의 수락을 기다리고 있어.')
 }
 yes.onclick=()=>{
  if(!incoming)return
  if(!affordable(incoming.index)){cancel(fareMissing);return}
  if(!canJoin()||!voting(incoming,online(),host,roster,deadline,Date.now())){cancel('초대가 만료됐어.');return}
  local={...incoming,stage:'accept'}
  incoming=undefined
  show('함께 출발할 준비 중이야.')
 }
 function begin(plan:Trip){
  dialog.close()
  local={...plan,stage:'walk'}
  deadline=Date.now()+90000
  dock(plan.index,plan.variant,()=>{
   if(local?.stage!=='walk'||!same(plan,local))return
   if(!affordable(plan.index)){cancel(fareMissing);return}
   local.stage='ready'
   show('부두에서 친구를 기다리고 있어.')
  })
 }
 function tick(){
  const all=online(),available=all.some(p=>p.zone==='home')
  for(const id of ['depart','board']){
   const b=document.getElementById(id)!
   if(b.style.display!==(available?'':'none'))b.style.display=available?'':'none'
  }
  if(local?.stage==='sail'||local?.stage==='decline'){
   if(Date.now()>deadline)local=undefined
   return
  }
  if((local||incoming)&&Date.now()>deadline){cancel('시간이 지나 초대가 끝났어.');return}
  // Simultaneous invitations with the same group elect one proposer. The
  // losing proposer still sees the final itinerary and must explicitly agree.
  const vote=incoming??local
  if(vote?.members&&(vote.stage==='offer'||vote.stage==='accept')&&all.some(p=>
   p.zone==='home'&&p.role<host&&p.trip?.host===p.role&&p.trip.stage==='offer'&&
   p.trip.members?.join()===vote.members!.join()&&!seen.has(p.trip.id))){
   local=incoming=undefined
   dialog.close()
  }
  if(incoming){
   if(!voting(incoming,all,host,roster,deadline,Date.now()))cancel()
   return
  }
  if(!local){
   if(!available||dialog.open)return
   for(const sender of all.sort((a,b)=>a.role-b.role)){
    const plan=sender.trip
    if(sender.zone!=='home'||plan?.stage!=='offer'||seen.has(plan.id))continue
    if(fixedSeed!==undefined&&plan.variant!==fixedSeed)continue
    if(plan.members){
     if(role===undefined||!plan.members.includes(role)||plan.host!==sender.role)continue
     roster=plan.members.filter(r=>r!==role)
    }else{
     // Old pair clients do not include a roster. Their invitation is ambiguous
     // when more than one peer is present.
     if(all.length!==1)continue
     roster=[sender.role]
    }
    host=sender.role
    deadline=Date.now()+30000
    if(!voting(plan,all,host,roster,deadline,Date.now())||!canJoin())continue
    seen.add(plan.id)
    if(seen.size>32)seen.delete(seen.values().next().value!)
    incoming=copy(plan)
    if(!affordable(plan.index)){cancel(fareMissing);return}
    show((players[host]??'친구')+'의 초대야. '+(plan.members?plan.members.map(r=>players[r]).join(' · ')+' 모두 수락하면 출발해. ':'')+'표는 '+outbound[ids[plan.index] as Exclude<Stop,'home'>]+'마일리지야. 각자 내고 같이 갈까?',true)
    break
   }
   return
  }

  const plan=local,leader=host===(role??-1)
  if(!affordable(plan.index)){cancel(fareMissing);return}
  if((plan.stage==='offer'||plan.stage==='accept')&&!canJoin()){cancel();return}
  if(plan.stage==='walk'&&!walking()){cancel();return}
  let accepted=0,ready=0,owner:Trip['stage']|undefined
  for(const r of roster){
   const p=all.find(o=>o.role===r),trip=p?.trip
   const aligned=same(plan,trip)
   const underway=aligned&&trip?.stage==='sail'&&
    (p?.zone==='travel'||p?.zone===ids[plan.index]&&p?.seed===plan.variant)
   if(!p||p.zone!=='home'&&!underway){cancel('친구가 본섬을 떠났거나 연결이 끊겼어.');return}
   if(!aligned||!trip){
    if(trip?.stage==='offer'&&trip.host===r&&host<r&&plan.members&&
     trip.members?.join()===plan.members.join()&&(plan.stage==='offer'||plan.stage==='accept'))continue
    // Guest notifications can lag one frame behind the host's walk packet.
    if(r===host||trip?.stage==='offer'||trip?.id===plan.id||leader&&plan.stage!=='offer'){
     cancel('초대가 취소됐어. 다시 시도해 줘.');return
    }
    continue
   }
   if(trip.stage==='decline'){cancel('이번에는 함께 떠나지 않기로 했어.');return}
   if(r===host)owner=trip.stage
   if(trip.stage==='accept')accepted++
   if(trip.stage==='ready'||trip.stage==='sail')ready++
  }
  if(plan.stage==='offer'){
   if(accepted===roster.length)begin(plan)
   else message(roster.map(r=>players[r]).join(' · ')+'의 수락을 기다리고 있어. ('+(accepted+1)+'/'+(roster.length+1)+')')
  }else if(plan.stage==='accept'&&(owner==='walk'||owner==='ready')){
   begin(plan)
  }else if(plan.stage==='ready'){
   // Only the host commits a group departure. Guests require that commit
   // and their own view of every seat at the dock.
   if(ready===roster.length&&(leader||owner==='sail'||!plan.members)){
    if(fare&&!fare.pay(plan.id,ids[plan.index]!)){cancel(fareMissing);return}
    local.stage='sail'
    deadline=Date.now()+12000
    dialog.close()
    // Snapshot the accepted roles before the invitation expires mid-crossing.
    sail(roster.map(role=>{const {avatar,hair}=all.find(p=>p.role===role)!;return {role,avatar,...(hair?{hair}:{})}}))
   }else message('부두에 모인 친구들 · '+(ready+1)+'/'+(roster.length+1))
  }
 }
 return {ask,tick,blocked:()=>dialog.open,packet:()=>local?copy(local):undefined}
}
