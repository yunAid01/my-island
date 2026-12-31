import {carriedOn} from '../../world/combat/beat.ts'
import * as T from 'three'
import {drive} from '../../world/city/driving.ts'
import {advance,walkingGround} from '../../world/travel/journey.ts'
import {impact} from '../../render/combat/impact.ts'
import {wrapHeading} from '../../world/land/stride.ts'
import {isPlay} from '../../world/fair/play.ts'
import {isWeapon,type Tool,type Weapon} from '../../world/forge/equipment.ts'
import {peerLift,type Pose} from '../../world/talk/pair.ts'
import {jumpHeight} from '../../world/land/moon.ts'
import {chosenRare} from '../../world/forge/rare-weapons.ts'
import {advanceSnack,type Snack} from '../../world/plaza/snack.ts'
import {riverFlow} from '../../world/waterpark/waterpark-west.ts'
import {inSwimPose,inSlidePose,waterparkPools,type waterparkRide} from '../../world/waterpark/waterpark.ts'
import {waterparkFrame} from '../../render/waterpark/waterpark.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import type {phenomenon} from '../../world/talk/community.ts'
import type {friend} from '../../render/people/friends.ts'
import type {petTeams} from '../../render/pets/pet-teams.ts'
import type {autoWalk} from '../../render/hud/autowalk.ts'
import type {garage} from '../../render/vehicles/garage.ts'
import type {carpool} from '../../render/vehicles/carpool.ts'
import type {fishing} from '../../render/fishing/angling/fishing.ts'
import type {workshop} from '../../render/workshop/workshop.ts'
import type {playMenu} from '../../render/hud/play-menu.ts'
import type {hammerControls} from '../../render/pets/toy-hammer.ts'
import type {neighbors} from '../../render/residents/neighbors.ts'
import type {mount} from '../../render/wildlife/mount.ts'
import type {contactShade} from '../../render/sky/daylight.ts'
import type {onlineVisitors} from '../../render/people/online-visitors.ts'
import type {newTown} from '../../render/plaza/new-town.ts'
import {stepAside,trainBlocks} from '../../world/island-rail/footing.ts'
import {raftCarry} from './raft-carry.ts'
import {heightOver} from '../../world/vehicles/dragon-flight.ts'
import type {DragonSky} from './dragon-sky.ts'
type Context={
 players:readonly [ReturnType<typeof friend>,ReturnType<typeof friend>],
 walks:ReturnType<typeof autoWalk>,rides:ReturnType<typeof garage>,
 convoy:ReturnType<typeof carpool>,flume:ReturnType<typeof waterparkRide>,angler:ReturnType<typeof fishing>,
 studio:ReturnType<typeof workshop>,fun:ReturnType<typeof playMenu>,hammer:ReturnType<typeof hammerControls>,
 residents:ReturnType<typeof neighbors>,mounts:ReturnType<typeof mount>[],footprints:ReturnType<typeof contactShade>[],
 portraitBodies:T.Object3D[],jumps:number[],tools:Tool[],visitors:ReturnType<typeof onlineVisitors>|null,
 scenery:(x:number,z:number)=>boolean,bridgeFloor?:(region:Region,x:number,z:number)=>number|null,live:boolean,role:number,newTown:{ready:()=>ReturnType<typeof newTown>|undefined},sky:DragonSky
}
type Frame={
 p:T.Object3D,active:0|1,id:Region,seed:number,solo:number,dt:number,elapsed:number,t:number,x:number,z:number,rooted:boolean,
 effect:ReturnType<typeof phenomenon>&{hold?:boolean},vehicle:Vehicle|undefined,peer:Pose|null|undefined,nearbyPeer:Pose|null,
 walked:number[],wave:number,peerAction:string,remoteAge:number,sampleAge:number,task:ReturnType<ReturnType<typeof workshop>['tick']>,
 attack:number,strike:Weapon|undefined,bite:Snack|undefined,sharedSeconds:number,hits:ReturnType<ReturnType<typeof hammerControls>['tick']>
}

// Motion, collision, pose and water animation share one result for camera and pet systems.
export function playerMotion({players,walks,rides,convoy,flume,angler,studio,fun,hammer,residents,mounts,footprints,portraitBodies,jumps,tools,visitors,scenery,bridgeFloor,live,role,newTown,sky}:Context){
 const rafts=raftCarry()
 return function frame({p,active,id,seed,solo,dt,elapsed,t,x,z,rooted,effect,vehicle,peer,nearbyPeer,walked,wave,peerAction,remoteAge,sampleAge,task,attack,strike,bite,sharedSeconds,hits}:Frame){
  const ride=id==='home'?newTown.ready()?.ride:undefined,daze=ride?.daze
  if(daze)({x,z}=daze.steer(x,z,t));if(effect.hold)x=z=0
  rafts(id,seed,sharedSeconds,live?[players[active]]:players,live?(visitors?.ordered??players).filter(a=>a!==players[active]):[])
  const beforeX=p.position.x,beforeZ=p.position.z
  // Wind and the river only reach whoever is down on the ground.
  const bear=!live&&rides.variant(active)==='king-bear',flown=bear?undefined:sky.step(active,vehicle,rooted?0:x,rooted?0:z,dt)
  const flow=id==='home'?riverFlow(beforeX,beforeZ):{x:0,z:0}
  const vx=rooted?0:x+effect.x+flow.x*.36,vz=rooted?0:z+effect.z+flow.z*.36
  const barred=id==='home'?(a:number,b:number)=>scenery(a,b)||trainBlocks(a,b):scenery
  const next=flown??(vehicle?drive(id,seed,beforeX,beforeZ,vx,vz,dt,vehicle,barred,bear?.68:1):
   advance(id,seed,beforeX,beforeZ,vx,vz,dt,barred,(x,z)=>bridgeFloor?.(id,x,z)??null))
  for(const actor of players){
   const fallen=actor.root===p?effect.fall:nearbyPeer?.fall
   actor.root.rotation.z=T.MathUtils.damp(actor.root.rotation.z,fallen?1.25:actor.root.userData.bank??0,12,dt)
  }
  const other=players[active===0?1:0].root.position
  const key=id+'/'+seed
  // The walking step already uses the shared scenery predicate on both axes.
  const blocked=!!vehicle&&!flown&&scenery(next.x,next.z)&&!scenery(beforeX,beforeZ)
  if(!walks.busy()&&!blocked&&(live||sky.aloft(active)||convoy.driving()||solo>=0||Math.hypot(next.x-other.x,next.z-other.z)>1.16))p.position.set(next.x,next.y,next.z)
  const aside=ride&&!sky.aloft(active)&&!ride.riding()&&!daze!.toss(p.position,t)?stepAside(p.position.x,p.position.z,(a,b)=>!scenery(a,b)&&walkingGround(id,seed,a,b)!==null):undefined,safe=aside&&walkingGround(id,seed,aside.x,aside.z)
  if(aside&&typeof safe==='number'){if(aside.speed>1.2){walks.cancel();daze!.hit(p.position,aside,safe,t)}else p.position.set(aside.x,safe,aside.z)}
  const slidePoint=id==='home'?flume.step(t,active):undefined
  if(slidePoint){p.position.set(slidePoint.x,slidePoint.y,slidePoint.z);p.rotation.y=slidePoint.yaw}
  const speed=rooted?0:Math.min(1,Math.hypot(x,z))
  const moved=Math.hypot(p.position.x-beforeX,p.position.z-beforeZ)
  if(!slidePoint&&speed>.04&&moved>.0001){
   const turn=Math.atan2(x,z)-p.rotation.y
   p.rotation.y+=wrapHeading(turn)*(1-Math.exp(-elapsed*26))
  }
  players.forEach((actor,i)=>{
   const distance=walked[i]!+(i===active?moved+(ride?.stride()??0):0)
   const tool=live&&i!==active?(nearbyPeer?.fishing?'':peerAction==='fish'?'rod':nearbyPeer?.tool):i===active&&angler.casting()?'':tools[i]
   actor.animate(t+i*.46,distance>.001?1:0,live&&i!==active?!!peer?.wave:t<wave,distance,(live&&i!==active?nearbyPeer?.vehicle:rides.current(i))?'':tool,live&&i!==active?nearbyPeer?.relic:chosenRare(studio.state(),tool),live&&i!==active?nearbyPeer?.gear:angler.gear(),i===active?studio.equippedRelicRank(tool??''):1)
  })
  const joy=angler.joy()
  players.forEach((actor,i)=>actor.work(i===active?task.action:'',task.action?task.dt:attack,task.crop??(id==='home'?undefined:id)))
  const partner=players[active===0?1:0]
  if(nearbyPeer&&peerAction&&!isPlay(peerAction)&&peerAction!=='fish'&&!isWeapon(peerAction))partner.work(peerAction,remoteAge,id==='home'?nearbyPeer.crop:id)
  players[active].cast(angler.packet())
  partner.cast(nearbyPeer?.fishing,sampleAge)
  if(live)impact.friend?.(partner.root,nearbyPeer?.fight)
  if(strike)players[active].strike(strike,attack)
  if(nearbyPeer&&isWeapon(peerAction))partner.strike(peerAction,carriedOn(remoteAge,sampleAge))
  if(id==='moon')players.forEach((actor,i)=>{
   const lift=i!==active&&nearbyPeer?peerLift(nearbyPeer,sampleAge):jumpHeight(t-jumps[i]!)
   const body=portraitBodies[i]!
   body.position.y+=lift
   body.rotation.x-=.095*lift
   footprints[i]!(lift)
  })
  players[active].cheer(t,joy.lift,joy.pose)
  const remoteJoy=angler.peer(partner.root,nearbyPeer?.fishing,sampleAge,nearbyPeer?.gear)
  if(remoteJoy)partner.cheer(t,remoteJoy.lift,remoteJoy.pose)
  fun.draw(t,nearbyPeer,!!live,sharedSeconds,hits,hammer.directions(),hammer.pressures())
  players[active].snack(residents.snack()??bite)
  if(nearbyPeer)partner.snack(advanceSnack(nearbyPeer.snack,sampleAge))
  mounts.forEach((draw,i)=>draw(live&&i!==active?nearbyPeer?.vehicle:rides.current(i),t,walked[i]!+(i===active?moved:0),live?undefined:rides.variant(i),live&&i!==active?nearbyPeer?.vehicle==='dragon'?heightOver(id,seed,players[i]!.root.position):0:sky.over(i)))
  players.forEach((a,i)=>{const drop=a.root.userData.drop as number|undefined;if(drop)footprints[i]!(0,true,drop)})
  convoy.draw(t)
  if(id==='home'){
   players.forEach((actor,i)=>{const q=actor.root.position;if(i===active&&slidePoint&&!slidePoint.climb)actor.slide(t);else if(inSwimPose(q.x,q.y,q.z))actor.swim(t,i===active?moved>.001:walked[i]!>.001,q.x>waterparkPools[1].left);else if(inSlidePose(q.x,q.y,q.z))actor.slide(t)})
   waterparkFrame(t,(visitors?.ordered??players).map(a=>({x:a.root.position.x,y:a.root.position.y,z:a.root.position.z,visible:a.root.visible})),sharedSeconds)
  }
  players.forEach((a,i)=>{a.root.userData.dizzy=i===active?ride&&daze!.on():nearbyPeer?.dizzy});daze?.draw((visitors?.ordered??players).map(a=>a.root),t)
  newTown.ready()?.ride.carry({players,active,role,live,peer:nearbyPeer,free:id==='home'&&!vehicle&&!walks.busy(),seconds:sharedSeconds,t,x,z})
  return {key,partner,joy}
 }
}
