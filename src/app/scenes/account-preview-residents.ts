import type * as T from 'three'
import type {Lease} from '../network/world-presence-client.ts'
import {validatedWorldRoster,worldHousePlan,worldResidentVisible} from '../../world/residents/club/world-roster.ts'
import {lanes,walkAt} from '../../world/residents/life/neighbor-walk.ts'
import {clubModel} from '../../render/residents/club/model.ts'
import {heroModel} from '../../render/residents/couple/couple.ts'
import {sisterModel} from '../../render/residents/sister/model.ts'
import {sister} from '../../world/residents/sister/day.ts'
import {neighborModel} from '../../render/residents/visual/neighbor-model.ts'
import {mainLook} from '../../world/residents/roster/neighbors.ts'

// No legacy resident controller, storage, wardrobe writes or interactions.
// These are member understudies, not the world's unrelated resident cast.
const rigFor=(scene:T.Object3D,id:string)=>{
 switch(id){
  case 'jiwon':case 'yejin':return heroModel(scene,id)
  case 'beomjin':case 'seoyeon':case 'taeyoung':return clubModel(scene,id)
  case 'jinju':return sisterModel(scene,sister)
  case 'hyoseon':case 'hyerin':case 'kyungmin':return neighborModel(scene,mainLook(id))
  default:throw Error('Unknown preview member')
 }
}
export function accountPreviewResidents(scene:T.Object3D,initial:Lease){
 const actors=new Map<string,ReturnType<typeof rigFor>>()
 let plan:ReturnType<typeof worldHousePlan>,visible=new Set<string>(),expiry=0
 function clear(){
  expiry=0;plan=undefined;visible.clear()
  for(const actor of actors.values())actor.root.visible=false
 }
 // Caller must supply a trusted provider roster AND its current lease and
 // freshness deadline. Peer poses are never a source of presence authority.
 function setRoster(value:unknown,lease:Lease,until:number,now=Date.now()){
  clear()
  if(lease.worldId!==initial.worldId||lease.role!==initial.role||lease.generation!==initial.generation||lease.capacity!==initial.capacity||!Number.isFinite(now)||!Number.isFinite(until)||!Number.isFinite(lease.until)||until<=now||until>lease.until)return false
  const roster=validatedWorldRoster(value)
  if(!roster||roster.worldId!==lease.worldId||roster.capacity!==lease.capacity||!roster.activeRoles.includes(lease.role))return false
  plan=worldHousePlan(roster)
  if(!plan)return false
  visible=new Set(plan.filter(p=>worldResidentVisible(p.ownerAccountId,roster)).map(p=>p.ownerAccountId))
  expiry=until
  return true
 }
 function draw(t:number,now=Date.now()){
  if(!plan||!Number.isFinite(t)||!Number.isFinite(now)||now>=expiry){clear();return}
  for(const p of plan){
   const id=p.ownerAccountId
   if(!visible.has(id))continue
   let actor=actors.get(id)
   if(!actor){actor=rigFor(scene,id);actor.root.name='account-understudy-'+id;actors.set(id,actor)}
   const {x,y,z,yaw,speed}=walkAt(lanes[p.lot]!,t)
   actor.root.position.set(x,y,z);actor.root.rotation.y=yaw;actor.root.visible=true
   actor.animate(t,speed,false,false)
  }
 }
 return {setRoster,draw,clear,actors}
}
