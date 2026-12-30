import type * as T from 'three'
import type {Lease} from '../network/world-presence-client.ts'
import {validatedWorldRoster,worldHousePlan,worldResidentVisible,canRunDkrc} from '../../world/residents/club/world-roster.ts'
import {accountPresentationRoster} from '../../world/residents/club/account-presentation-roster.ts'
import {lanes,walkAt} from '../../world/residents/life/neighbor-walk.ts'
import {clubModel} from '../../render/residents/club/model.ts'
import {heroModel} from '../../render/residents/couple/couple.ts'
import {sisterModel} from '../../render/residents/sister/model.ts'
import {sister} from '../../world/residents/sister/day.ts'
import {neighborModel} from '../../render/residents/visual/neighbor-model.ts'
import {clubGroupRun,runners} from '../../world/residents/club/group-run.ts'
import {clubStay} from '../../world/residents/club/days.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {runningJacket} from '../../render/residents/club/running-jacket.ts'
import {runningFlag} from '../../render/residents/club/running-flag.ts'
import {runningShades} from '../../render/residents/club/wear.ts'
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
 let plan:ReturnType<typeof worldHousePlan>,visible=new Set<string>(),expiry=0,run=false
 function clear(){
  expiry=0;plan=undefined;visible.clear();run=false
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
  run=canRunDkrc(roster);expiry=until
  return true
 }
 function draw(t:number,now=Date.now(),renderedRoles:readonly number[]=[]){
  if(!plan||!Number.isFinite(t)||!Number.isFinite(now)||now>=expiry){clear();return}
  const group=run&&!plan.some(p=>runners.some(id=>id===p.ownerAccountId)&&renderedRoles.includes(p.admissionRole))
  for(const p of plan){
   const id=p.ownerAccountId
   if(!visible.has(id)||renderedRoles.includes(p.admissionRole)){const actor=actors.get(id);if(actor)actor.root.visible=false;continue}
   let actor=actors.get(id)
   if(!actor){actor=rigFor(scene,id);actor.root.name='account-understudy-'+id;actors.set(id,actor)}
   const runner=runners.find(r=>r===id)
   const routine=group&&runner?clubGroupRun(runner,now/1000,clubStay*3):undefined
   const at=routine?{...routine,y:walkingGround('home',0,routine.x,routine.z)}:walkAt(lanes[p.lot]!,now/1000)
   if(at.y===null){actor.root.visible=false;continue}
   actor.root.position.set(at.x,at.y,at.z);actor.root.rotation.y=at.yaw;actor.root.visible=true
   actor.animate(t,at.speed,false,false)
   if(runner){const running=routine?.groupRun==='run';runningJacket(actor,runner,running)
    if(runner==='beomjin'){runningFlag(actor,t,running,at.speed);runningShades(actor.head,running)}
   }
  }
 }
 function setSeatSnapshot(snapshot:unknown,lease:Lease,now=Date.now()){
  const result=accountPresentationRoster(snapshot,lease,now)
  if(!result){clear();return false}
  return setRoster(result.roster,lease,result.until,now)
 }
 return {setRoster,setSeatSnapshot,draw,clear,actors,plan:()=>plan,group:()=>run}
}
