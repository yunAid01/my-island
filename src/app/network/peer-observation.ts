import {samePlace,type Pose} from '../../world/talk/pair.ts'
import {workDuration} from '../../world/farming/farm-motion.ts'
import {farmAction} from '../../render/farming/garden-sync.ts'
import type {yardVisitors} from '../../render/homes/yard-visitors.ts'
import type {petTeams} from '../../render/pets/pet-teams.ts'
import type {workshop} from '../../render/workshop/workshop.ts'
type Context={school:ReturnType<typeof yardVisitors>,companions:ReturnType<typeof petTeams>,studio:ReturnType<typeof workshop>,
 guest:boolean,live:boolean,badge:HTMLElement}
export const workingLabels:Record<string,string>={dig:'삽질 중',plant:'씨앗 심는 중',water:'물 주는 중',harvest:'수확 중',chop:'벌목 중',build:'망치질 중',sword:'검 휘두르는 중',spear:'창 쓰는 중'}

// A sample carries motion age and shared save metadata; only new samples update observers.
export function peerObservation({school,companions,studio,guest,live,badge}:Context){
 let sampleTime=0
 let lastPeer:Pose|null|undefined
 function describePeer(p:Pose|null|undefined,action:string){
  const details={avatar:p?.avatar??'',wearing:String(p?.wearing??0),yard:String(p?.yard?.filter(Array.isArray).length??0),outfits:JSON.stringify({...p?.petOutfits,...p?.companionWear,...(p?.siru===undefined?{}:{siru:p.siru})}),boksul:p?.boksul??'',zone:p?.zone??'',tool:p?.tool??'',action,plot:action&&p?.plot!==undefined?String(p.plot):'',
   x:p?.x.toFixed(1)??'',z:p?.z.toFixed(1)??''}
  for(const [key,value] of Object.entries(details))if(badge.dataset[key]!==value)badge.dataset[key]=value
 }
 return function observe(peer:Pose|null|undefined,t:number,farmHint=false,friends:readonly Pose[]=[]){
  const sampled=peer!==lastPeer
  if(sampled){
   lastPeer=peer;sampleTime=t
   school.observe(peer)
   if(peer){
    const housemate=guest?{...peer,role:peer.role%2}:peer
    companions.observe(housemate);studio.book.observe(housemate);studio.decor.observe(peer.decor,peer.role)
   }
  }
  for(const p of friends)if(p.role!==peer?.role)studio.decor.observe(p.decor,p.role)
  const sampleAge=t-sampleTime
  const here=peer&&samePlace(peer,'home',0)?peer:null
  studio.observe(here,farmHint)
  const remoteAge=peer&&!here&&farmAction(peer.action)?peer.age+sampleAge:peer?studio.peerAge(peer):0
  const peerAction=peer&&!(farmAction(peer.action)&&remoteAge>=workDuration(peer.action))?peer.action:''
  if(live&&(sampled||badge.dataset.action!==peerAction))describePeer(peer,peerAction)
  return {sampled,sampleAge,here,remoteAge,peerAction}
 }
}

export {personalFarmVisibility} from './farm-publication.ts'
