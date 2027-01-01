import type * as T from 'three'
import {samePlace,type Pose} from '../../world/talk/pair.ts'
import {petsWaitAt} from '../../world/build/waiting.ts'
import {waitingAt} from '../../world/pets/ground-wait.ts'
import {siruOwner,travelPetVisitors} from '../../world/pets/travel-pet-visitors.ts'
import type {Region} from '../../world/land/terrain.ts'
import {travelPetFollowers} from '../../render/travel/travel-pet-follow.ts'
import {afloat as boats,petSeat} from '../../render/island-wide/passengers.ts'
import {tubeSeat} from '../../render/waterpark/tube-pets.ts'
import {siruWorn} from '../../render/vehicles/siru-rail.ts'
import type {onlineVisitors} from '../../render/people/online-visitors.ts'

export {travelPetVisitors}
export function additionalCompanions(scene:T.Scene,role:number,world:string,visitors:ReturnType<typeof onlineVisitors>|null,siruHome=()=>false){
 const followers=travelPetFollowers(scene,.85)
 function walk(local:T.Object3D,peers:readonly Pose[],zone:Region,seed:number,dt:number,time:number,floor:(x:number,z:number)=>number|null,riding=false,afloat=false,seconds=time){
  const owners:{root:T.Object3D,pets:ReturnType<typeof travelPetVisitors>,seat?:(index:number,place:number)=>ReturnType<typeof petSeat>}[]=peers.filter(peer=>samePlace(peer,zone,seed)).flatMap(peer=>{
   const actor=visitors?.ordered[peer.role]
   if(!actor?.root.visible)return []
   const isPair=peer.role===(role^1)
   return [{root:actor.root,pets:travelPetVisitors(peer,world).filter(v=>!isPair||v.id==='siru'),...(peer.rail?{seat:(n:number)=>petSeat(peer.role,n)}:peer.boat?.on?{seat:(n:number)=>boats.pet?.(peer.role,n)??petSeat(peer.role,n)}:peer.tubes?{seat:(_:number,n:number)=>tubeSeat(peer.role,n,seconds)}:actor.root.userData.sideline?{seat:(_:number,n:number)=>actor.root.userData.sideline(n) as ReturnType<typeof petSeat>}:{})}]
  })
  if(siruOwner(world,role)&&!siruHome())owners.push({root:local,pets:[{role,id:'siru',look:siruWorn()}],...(riding?{seat:(n:number)=>boats.pet?.(role,n+2)??petSeat(role,n)}:afloat?{seat:(_:number,n:number)=>tubeSeat(role,n,seconds)}:{})})
  followers.walk(owners,dt,time,(x,z)=>floor(x,z)!==null,floor,p=>zone==='home'?petsWaitAt(p,seconds,floor):waitingAt(p)??p)
 }
 return {walk,clear:followers.clear,pet:followers.pet,model:followers.model,animate:followers.animate}
}
