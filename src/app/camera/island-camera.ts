import {focusWalker} from '../../render/people/walker-window.ts'
import * as T from 'three'
import {clearWorkView} from '../../render/quests/work-view.ts'
import {landmarkView} from '../../render/quests/landmark-view.ts'
import {frameExpansion} from '../../render/farming/meadow.ts'
import {frameConstruction} from '../../render/homes/construction.ts'
import {frameFir,type plazaFir} from '../../render/plants/plaza-fir.ts'
import {viewYaw} from '../../world/land/view.ts'
import {wrapHeading} from '../../world/land/stride.ts'
import {angleDelta,frontWorkView} from '../../world/forge/work-stance.ts'
import {tastingFocus} from '../../render/plaza/snack-motion.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import type {Snack} from '../../world/plaza/snack.ts'
import type {skylineSite} from '../../world/sky/skyline.ts'
import type {workshop} from '../../render/workshop/workshop.ts'
import type {neighbors} from '../../render/residents/neighbors.ts'
import type {fishing} from '../../render/fishing/angling/fishing.ts'
import type {petSkills} from '../../render/pets/pet-skills.ts'
import type {walkCamera} from '../../render/hud/walk-camera.ts'
import type {concertStage} from '../../render/plaza/concert-stage.ts'
import type {nursery} from '../../render/homes/nursery.ts'
import type {yardVisitors} from '../../render/homes/yard-visitors.ts'

type Rig={
 scene:T.Scene,camera:T.OrthographicCamera,walkLens:T.PerspectiveCamera,target:T.Vector3,
 orbit:ReturnType<typeof walkCamera>,stage:ReturnType<typeof concertStage>,daycare:ReturnType<typeof nursery>,
 school:ReturnType<typeof yardVisitors>,fir:ReturnType<typeof plazaFir>
}
type Frame={
 p:T.Object3D,shot:ReturnType<ReturnType<typeof neighbors>['shot']>,task:ReturnType<ReturnType<typeof workshop>['tick']>,
 joy:ReturnType<ReturnType<typeof fishing>['joy']>,trick:ReturnType<ReturnType<typeof petSkills>['view']>,
 bite:Snack|undefined,skewerAtGrill:boolean,vehicle:Vehicle|undefined,site:ReturnType<typeof skylineSite>|undefined,
 t:number,dt:number,elapsed:number,worldTime:number,wallTime:number,zoom:number,id:Region,
 firPortrait:boolean,watching:ReturnType<ReturnType<typeof yardVisitors>['focus']>,inYard:boolean,walking:boolean,casting:boolean,fishingBusy:boolean,
 onStage:unknown,yardCamera:T.Camera|undefined,homeVisible:boolean
}

// Own all mutable camera framing state here; application loop supplies the current scene intent.
export function islandCamera({scene,camera,walkLens,target,orbit,stage,daycare,school,fir}:Rig){
 let conversation=0,groupFraming=0,firBlend=0,yardFocus=0,workViewMix=0,workViewAngle=0,workOpen:number|undefined
 const visitEye=new T.Vector3(),visitAim=new T.Vector3(),closeView=new T.Vector3(),farView=new T.Vector3(0,18,20)
 const scratchFocus=new T.Vector3(),scratchA=new T.Vector3(),scratchB=new T.Vector3(),scratchC=new T.Vector3()
 function frame({p,shot,task,joy,trick,bite,skewerAtGrill,vehicle,site,t,dt,elapsed,worldTime,wallTime,zoom,id,firPortrait,watching,inYard,walking,casting,fishingBusy,onStage,yardCamera,homeVisible}:Frame){
  conversation=T.MathUtils.damp(conversation,shot?1:0,9,elapsed)
  groupFraming=T.MathUtils.damp(groupFraming,shot?.groupShot?1:0,9,elapsed)
  firBlend=T.MathUtils.damp(firBlend,firPortrait?1:0,6,elapsed)
  const close=firBlend>.001||zoom===1||joy.focus>0||conversation>.001||!!bite||!!watching||!!trick
  const lens=close?walkLens:camera
  const focus=scratchFocus.copy(p.position)
  if(close)focus.y+=vehicle==='dragon'?2.3:vehicle?1.62:1.26
  else focus.z-=.92
  target.lerp(focus,1-Math.exp(-(walking?elapsed:dt)*5))
  lens.position.copy(target)
  const offset=orbit.angles()
  const workingView=!!task.action&&task.construction===undefined&&!task.expanding&&!task.orchardExpansion||casting
  // Normal walking keeps the original fixed bearing; only explicit orbit and work framing turn the lens.
  const baseYaw=(close?viewYaw:0)+offset.yaw
  if(workingView){
   workOpen??=clearWorkView(scene,p,baseYaw,close?{distance:Math.max(15.6,12.6/walkLens.aspect),rise:Math.tan(Math.PI/6)}:{distance:27,rise:.9})
   const goal=frontWorkView(p.rotation.y,baseYaw)+workOpen
   if(workViewMix<.001)workViewAngle=goal
   else workViewAngle+=angleDelta(goal,workViewAngle)*(1-Math.exp(-7*elapsed))
  }
  workViewMix=T.MathUtils.damp(workViewMix,workingView?1:0,5,elapsed)
  if(!workingView)workOpen=undefined
  const workTurn=angleDelta(workViewAngle,baseYaw)*workViewMix
  const closeYaw=viewYaw+offset.yaw+workTurn,farYaw=offset.yaw+workTurn
  closeView.set(Math.sin(closeYaw),Math.tan(Math.PI/6+offset.pitch),Math.cos(closeYaw)).normalize()
  farView.set(Math.sin(farYaw),Math.tan(Math.atan2(18,20)+offset.pitch),Math.cos(farYaw)).setLength(Math.hypot(18,20))
  if(close)lens.position.addScaledVector(closeView,Math.max(15.6,12.6/walkLens.aspect)*(vehicle==='dragon'?1.26:1))
  else lens.position.add(farView)
  let aim=target
  if(task.construction!==undefined)aim=frameConstruction(lens,target,task.construction,walkLens.aspect)

  if(shot){
   const {point,view}=shot,wide='wide' in shot
   // Arc around the speaker as the second visitor arrives, keeping a steady focal distance.
   const side=1-groupFraming
   const azimuth=Math.atan2(view.x,view.z)*side
   const radius=side*Math.max(6.65,6.25/walkLens.aspect)*(wide?1.12:1)+groupFraming*Math.max(7.4,7.55/walkLens.aspect)
   visitAim.copy(point).lerp(p.position,(wide?.14:.46)*side)
   visitAim.z+=.62*groupFraming
   visitAim.y+=.76
   visitEye.set(Math.sin(azimuth),.36,Math.cos(azimuth)).multiplyScalar(radius).add(visitAim)
   const angle=Math.atan2(point.x-p.position.x,point.z-p.position.z)
   p.rotation.y+=wrapHeading(angle-p.rotation.y)*(1-Math.exp(-elapsed*10))
  }
  if(conversation>.001){
   lens.position.lerp(visitEye,conversation)
   lens.lookAt(scratchA.copy(target).lerp(visitAim,conversation))
  }else if(bite){
   // Cut from the grill straight to the diner, then pull back after the bite.
   const u=tastingFocus(skewerAtGrill?Math.max(.64,bite.age):bite.age)
   const face=scratchA.set(p.position.x,p.position.y+1.11,p.position.z+.18)
   const eye=scratchB.set(Math.sin(viewYaw),.22,Math.cos(viewYaw))
   lens.position.lerp(scratchC.copy(face).addScaledVector(eye,Math.max(4.85,3.49/walkLens.aspect)),u)
   lens.lookAt(scratchB.copy(target).lerp(face,u))
  }else if(joy.focus>0){
   const eye=scratchA.set(p.position.x,p.position.y+1.24+joy.lift*.42,p.position.z)
   const focusAim=scratchB.copy(target).lerp(eye,joy.focus)
   const distance=Math.max(5.4,4.3/walkLens.aspect)*joy.room
   const facing=frontWorkView(p.rotation.y,viewYaw+offset.yaw)
   const from=scratchC.set(eye.x+Math.sin(facing)*distance,eye.y+.23*distance,eye.z+Math.cos(facing)*distance)
   lens.position.lerp(from,joy.focus)
   lens.lookAt(focusAim)
  }else if(trick&&!task.action&&!fishingBusy){
   const eye=scratchA.copy(trick.aim).addScaledVector(scratchB.set(0,.29,1),Math.max(7.8,5.9/walkLens.aspect))
   lens.position.lerp(eye,trick.weight)
   lens.lookAt(scratchB.copy(target).lerp(trick.aim,trick.weight))
  }else if(site&&!task.action&&!fishingBusy)lens.lookAt(landmarkView(lens,site,p.position,aim,walkLens.aspect))
  else lens.lookAt(aim)
  stage.frame(lens,elapsed,!!onStage&&!shot)
  if(task.expanding)frameExpansion(lens,task.siteTime)
  if(task.orchardExpansion){
   const mix=T.MathUtils.smoothstep(task.siteTime,0,.58)*(1-T.MathUtils.smoothstep(task.siteTime,2.68,3.3))
   const orchardAim=scratchA.set(-32,.55,-4)
   const offset=scratchB.set(0,.75,.66).multiplyScalar(Math.max(17,18/walkLens.aspect))
   lens.position.lerp(scratchC.copy(orchardAim).add(offset),mix)
   lens.lookAt(scratchB.copy(target).lerp(orchardAim,mix))
  }
  yardFocus=T.MathUtils.damp(yardFocus,inYard&&(watching||daycare.greeting(t))&&close&&!shot&&!task.action?1:0,5,elapsed)
  if(yardFocus>.001&&close)school.frame(lens,yardFocus,target,walkLens.aspect)
  if(firBlend>.001&&id==='home'&&!shot&&!bite&&!task.action)frameFir(walkLens,p.position,firBlend)
  if(homeVisible)fir.frame(yardCamera??lens,p.position,worldTime,wallTime)
  if(homeVisible&&!yardCamera&&!firPortrait&&task.construction===undefined&&!task.expanding&&!task.orchardExpansion)focusWalker(lens,p.position)
  return lens
 }
 return Object.assign(frame,{workViewMix:()=>workViewMix})
}
