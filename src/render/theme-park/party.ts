import type {rideParty,Attraction,RidePack} from '../../world/ride-party.ts'
import type {Pose} from '../../world/pair.ts'
import {rideNames} from '../../world/theme-park.ts'
import {seatRole,worldNames as mailNames} from '../island-storage.ts'
import {applyAvatar} from '../player-avatar.ts'
import {lookOf} from '../../world/hair.ts'
import {dressPlayer} from '../player-clothes.ts'
import type {friend} from '../friends.ts'
import type {parkPanel} from '../park-panel.ts'
import type {ParkScene} from './scene.ts'

type Actor=ReturnType<typeof friend>
type RidePartyContext={
 ui:ReturnType<typeof parkPanel>,seat:()=>0|1,mode:()=>string,elapsed:()=>number,
 actor:()=>Actor,world:()=>ParkScene,party:()=>ReturnType<typeof rideParty>,
 target:()=>number,setTarget:(i:number)=>void,state:(next:'wait')=>void,stand:(i:number)=>void,
 atTable:()=>boolean,message:(text:string)=>void,launch:(kind:Attraction,people:Actor[])=>void
}
export function rideGroup(ctx:RidePartyContext){
 const {ui,atTable}=ctx
 let inviteKey=''
 function canSwitch(){
  const r=ctx.party().packet()
  return ctx.mode()==='walk'||ctx.mode()==='wait'&&r&&!r.start&&r.members.length===1&&r.host===seatRole(ctx.seat())
 }
 function invitations(peers:readonly Pose[]){
   const hosts=!canSwitch()||ui.card.open||atTable()?[]:peers.filter(p=>p.fair&&p.role===p.fair.host&&!p.fair.start&&p.fair.members.length<p.fair.count)
   const key=hosts.map(p=>p.role+'-'+p.fair!.id).join()
   if(inviteKey===key)return
   inviteKey=key;ui.invite.replaceChildren()
   for(const p of hosts){
    const r=p.fair!,b=document.createElement('button')
    const name=r.kind==='bumper'?'범퍼카':r.kind==='coaster'?'롤러코스터':rideNames[r.kind]
    b.textContent=mailNames[p.role]+' · '+name+' '+r.count+'인 합류'
    b.dataset.joinRide=String(p.role)
    b.onclick=()=>{
     if(!canSwitch()||ui.card.open||atTable())return
     ctx.party().join(r);ctx.setTarget(r.site);ctx.state('wait')
    }
    ui.invite.append(b)
   }
 }
 function boarding(peers:readonly Pose[],now:number){
  if(ctx.mode()==='walk')return invitations(peers)
  if(!ctx.party().packet())return
  ctx.party().tick(peers,now)
  const r=ctx.party().packet()
  if(!r){
   ctx.stand(ctx.target());ctx.message('모집이 끝났거나 방장이 먼저 내렸어요.');return
  }
  if(ctx.mode()!=='wait')return
  invitations(peers)
  if(!r.start&&ctx.elapsed()>60){
   ctx.stand(ctx.target());ctx.message('1분 동안 인원이 모이지 않아 대기를 마쳤어요.');return
  }
  if(!r.start||r.start>now){
   const hosts=peers.find(p=>p.role===r.host)?.fair
   const waiting=r.start?Math.ceil((r.start-now)/1000)+'초 뒤 출발!':
    mailNames[r.host]+' 팀 · '+(hosts??r).members.length+' / '+r.count+'명 · '+Math.ceil(60-ctx.elapsed())+'초 남음'
   if(ui.hint.textContent!==waiting)ui.hint.textContent=waiting
   return
  }
  const people=r.members.map(id=>{
   if(id===seatRole(ctx.seat()))return ctx.actor()
   const other=ctx.world().player(id),pose=peers.find(p=>p.role===id)
   other.root.visible=true
   applyAvatar(other.root,lookOf(pose))
   dressPlayer(other.root,pose?.wearing,pose?.hat)
   return other
  })
  ctx.launch(r.kind,people)
 }
 function packet():RidePack|undefined{
  const active=ctx.party().packet()
  return active&&ctx.mode()==='race'?{...active,bumper:ctx.world().rink.packet()}:active
 }
 return {boarding,packet,resetInvitations:()=>{inviteKey=''}}
}
