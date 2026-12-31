import {forgeSite,forgeBlocked} from '../../world/forge/forge-site.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import {islandTrees,treeBlocked} from '../../world/land/island-trees.ts'
import type {Group} from 'three'
import {skylineSite,skylineBlocked} from '../../world/sky/skyline.ts'
import {route,stride,checkedStride,bufferedRoute} from '../../world/land/footpath.ts'
import {stageSeats} from '../../world/plaza/concert.ts'
import {walkingGround,landing} from '../../world/travel/journey.ts'
import {waitsForTrain} from '../../world/island-rail/footing.ts'
import {addresses} from '../../world/residents/roster/isle-homes.ts'
import {retreatSites,retreatBlocked} from '../../world/travel/retreat-sites.ts'
import type {Region} from '../../world/land/terrain.ts'

export type Walk=(x:number,z:number,arrive:()=>void)=>void
export function autoWalk(actors:Group[],pets:Group[],active:()=>number,reset:()=>void,notice:(message:string)=>void,
 region:()=>Region,seed:()=>number,blocked:(x:number,z:number)=>boolean,online=false,guestRow:boolean|number=false,sharedBlocked?:(x:number,z:number)=>boolean){
 const hud=document.getElementById('game')!,stop=document.getElementById('stopWalk')!
 let paths:ReturnType<typeof route>[]=[],done:(()=>void)|undefined
 const busy=()=>!!done
 function clear(){
  done=undefined;paths=[]
  hud.classList.remove('walking')
  reset()
 }
 function cancel(){if(done){clear();notice('여기서 멈췄어.')}}
 stop.onclick=cancel
 function begin(goals:({x:number,z:number}|null)[],arrive:()=>void,stuck?:()=>void){
  if(done)return
  const id=region(),variant=seed(),homes=sharedBlocked?[]:addresses(id,variant),home=id==='home'
  const sites=home||sharedBlocked?null:retreatSites(id,variant),landmark=home||sharedBlocked?null:skylineSite(id,variant)
  const forge=home||sharedBlocked?null:forgeSite(id,variant)
  const trees=home||sharedBlocked?[]:islandTrees(id,variant)
  const fallback=(x:number,z:number)=>!treeBlocked(trees,x,z)&&
   !(forge&&forgeBlocked(forge,x,z))&&!(sites&&retreatBlocked(sites,x,z))&&!(landmark&&skylineBlocked(landmark,x,z))&&
   !homes.some(h=>Math.abs(h.x-x)<(home?2.04:1.67)&&Math.abs(h.z-1.45-z)<(home?1.86:1.42))&&
   !(home&&blocked(x,z))
  const pass=(x:number,z:number)=>walkingGround(id,variant,x,z)!==null&&(sharedBlocked?!sharedBlocked(x,z):fallback(x,z))&&
   !(home&&pets.some(p=>Math.hypot(p.position.x-x,p.position.z-z)<.93))
  paths=actors.map(({position},i)=>{
   const goal=goals[i],other=actors[1-i]!.position
   if(!goal)return []
   // Match manual online walking, including the single working position at a bed.
   const ok=(x:number,z:number)=>pass(x,z)&&(online||!!goals[1-i]||!actors[1-i]!.visible||Math.hypot(other.x-x,other.z-z)>1.16)
   if(id!=='home'){
    const trail=islandPaths(id,variant).follow(position,goal,ok)
    if(trail.length)return trail
   }
   for(const dx of [0,-1.26,1.26]){
    const end={x:goal.x+dx,z:goal.z}
    if(!ok(end.x,end.z))continue
    const path=bufferedRoute(position,end,ok)
    if(path.length)return path
   }
   return []
  })
  if(goals.some((g,i)=>g&&!paths[i]!.length)){
   clear();if(stuck)stuck();else notice('길이 막혔어. 조금 옮겨서 다시 시도해 줘.');return
  }
  reset();done=arrive
  hud.classList.add('walking')
 }
 const walk:Walk=(x,z,arrive)=>begin(actors.map((_,i)=>i===active()?{x,z}:null),arrive)
 function dock(arrive:()=>void,alone:boolean){
  // Nobody is stranded on a travel island: without a path the ride home leaves at once.
  begin([...landing(region(),seed(),guestRow)].reverse().map((p,i)=>alone&&i!==active()?null:p),arrive,region()==='home'?undefined:arrive)
 }
 function stage(arrive:()=>void){
  if(region()!=='home')return
  begin(stageSeats.map((p,i)=>online&&i!==active()?null:p),arrive)
 }
 function step(elapsed:number){
  const distances=[0,0]
  if(!done)return distances
  if(paths.every(path=>!path.length)){
   const arrive=done;clear();arrive()
   return distances
  }
  paths.forEach((path,i)=>{
   if(!path.length)return
   const a=actors[i]!,p=a.position
   const id=region(),variant=seed(),distance=Math.min(elapsed,1)*6.6
   // Recheck each actual route leg, not the diagonal joining its endpoints.
   const rest=path.slice(),q=sharedBlocked?checkedStride(p,rest,distance,(x,z)=>!sharedBlocked(x,z)&&walkingGround(id,variant,x,z)!==null):stride(p,rest,distance)
   if(q===null){cancel();return}
   // Wait at a closed crossing and carry on once the train has gone.
   if(id==='home'&&waitsForTrain(p,q))return
   path.splice(0,path.length-rest.length)
   const y=walkingGround(id,variant,q.x,q.z)
   if(y===null){cancel();return}
   const dx=q.x-p.x,dz=q.z-p.z
   distances[i]=Math.hypot(dx,dz)
   if(distances[i]!>.001){
    const delta=Math.atan2(dx,dz)-a.rotation.y
    a.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-elapsed*16))
   }
   p.set(q.x,y,q.z)
  })
  return distances
 }
 return {walk,busy,dock,stage,step,cancel,path:()=>paths[active()]??[]}
}
