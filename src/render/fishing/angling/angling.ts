import {baitModel,floatModel,gripModel,lineLooks,lineOutlet,reelModel,rodLooks} from '../gear/fishing-gear-look.ts'
import {starterGear,type Gear} from '../../../world/fishing/gear/fishing-gear.ts'
import {rodBlank} from '../gear/rod-blank.ts'
import {trophy} from '../../shops/trophy.ts'
import {mysteryFish} from '../catalog/mystery-fish.ts'
import {castAction} from './cast-action.ts'
import {scoopNet} from './cast-net.ts'
import {bugModel} from '../../wildlife/insect-model.ts'
import * as T from 'three'
import {group,oval} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {fish as speciesCatalog,fishRequirement} from '../../../world/fishing/catalog/fishing.ts'
const bigScale=new Map(speciesCatalog.filter(f=>fishRequirement(f.name)).map(f=>[f.name,Math.min(1.9,1.18+f.size*.0011)]))
const fishScale=(name:string)=>bigScale.get(name)??1

type Phase='idle'|'cast'|'wait'|'bite'|'caught'|'miss'
// The local tug-of-war: how far the hooked fish is across the water (m), which
// way it swims, how hard it pulls, and seconds since a good strike (-1 if none).
export type Fight={lateral:number,heading:number,speed:number,submerged:boolean,burst:boolean,strike:number,size?:number}
// The hooked fish runs a little further out than the float landed.
export const fightReach=1.3
const gravity=9.8,leap=.55,gold=0xffbf48
const ease=(t:number)=>T.MathUtils.smoothstep(t,0,1)

export function angling(scene:T.Scene){
 const root=group(scene),grip=group(root)
 grip.name='rod-handle'
 root.visible=false
 const tube=new T.CylinderGeometry(1,1,1,10)
 // One model per part worn so far; changing gear only swaps which one shows.
 const wear=(parent:T.Object3D,make:(i:number)=>T.Object3D)=>{
  const made=new Map<number,T.Object3D>()
  return (i:number)=>{
   if(!made.has(i)){const model=make(i);made.set(i,model);parent.add(model)}
   made.forEach((model,k)=>model.visible=k===i)
  }
 }
 const wearGrip=wear(grip,gripModel),wearReel=wear(grip,reelModel)
 const scoop=scoopNet(root),sample=castAction()
 const float=group(root)
 float.name='cast-float'
 const lure=group(float,0,-.34,0)
 lure.name='cast-bait'
 const wearFloat=wear(float,floatModel),wearBait=wear(lure,baitModel)
 const fish=group(root),display=trophy(fish)
 fish.name='cast-catch'
 const unknown=mysteryFish()
 root.add(unknown)
 const specimen=group(root)
 specimen.name='net-insect'
 const specimens=new Map<number,ReturnType<typeof bugModel>>()
 // A dark fish outline just under the surface shows where the line is going.
 const outline=new T.Shape()
 outline.moveTo(.26,0);outline.quadraticCurveTo(.2,.085,0,.09);outline.quadraticCurveTo(-.17,.075,-.25,.02)
 outline.lineTo(-.37,.08);outline.lineTo(-.33,0);outline.lineTo(-.37,-.08);outline.lineTo(-.25,-.02)
 outline.quadraticCurveTo(-.17,-.075,0,-.09);outline.quadraticCurveTo(.2,-.085,.26,0)
 const silhouette=new T.ShapeGeometry(outline,6)
 silhouette.rotateX(-Math.PI/2)
 const shadow=new T.Mesh(silhouette,new T.MeshBasicMaterial({color:0x0d3a44,transparent:true,opacity:.42,depthWrite:false}))
 shadow.name='fight-shadow'
 shadow.renderOrder=2
 root.add(shadow)
 const trail=Array.from({length:6},()=>new T.Vector3())
 const stars=Array.from({length:7},()=>carve('spark',root,gold,0,0,0,.12,.15,.075))
 const pool=group(root,0,0,3.45)
 pool.name='cast-ripples'
 const ring=new T.RingGeometry(.942,1,40)
 ring.rotateX(-Math.PI/2)
 const ripples=Array.from({length:3},()=>new T.Mesh(ring,new T.MeshBasicMaterial({
  color:0xf2ffff,transparent:true,depthWrite:false,side:T.DoubleSide
 })))
 pool.add(...ripples)
 const wake=Array.from({length:4},()=>new T.Mesh(ring,new T.MeshBasicMaterial({
  color:0xf2ffff,transparent:true,depthWrite:false,side:T.DoubleSide
 })))
 for(const w of wake){w.name='fight-wake';root.add(w)}
 const spray=Array.from({length:7},()=>oval(pool,0xd8faff,0,0,0,.039,.089,.039))

 // The rod is solved as eight joints; the bamboo itself is one skin over them
 // and the joints stay hidden inside it. The free line shares their buffer. Solve each
 // segment in local space so the grip, tip and hook remain coincident.
 const count=8,cord=10
 const rig=new T.InstancedMesh(tube,new T.MeshStandardMaterial(),count+cord)
 rig.name='rod-line'
 rig.frustumCulled=false
 for(let i=0;i<rig.count;i++)rig.setColorAt(i,new T.Color(gold))
 root.add(rig)
 const blank=rodBlank(root,rodLooks[0]!),joints=Array.from({length:count+1},()=>new T.Vector3()),right=new T.Vector3()
 const segment=new T.Object3D(),axis=new T.Vector3(0,1,0),delta=new T.Vector3()
 const end=new T.Vector3(),tip=new T.Vector3(),point=new T.Vector3()
 function link(i:number,r:number){
  delta.subVectors(point,end)
  segment.position.lerpVectors(end,point,.5)
  segment.scale.set(r,delta.length()+.004,r)
  segment.quaternion.setFromUnitVectors(axis,delta.normalize())
  segment.updateMatrix()
  rig.setMatrixAt(i,segment.matrix)
  end.copy(point)
 }
 const wetPoint=new T.Vector3()
 let last:Phase='idle',strikeYaw=0,worn:Gear|undefined,lineWidth=1,lastT=0,turn=0
 const thread=new T.Color()
 function equip(gear:Gear){
  wearGrip(gear.rod);wearReel(gear.reel);wearFloat(gear.float);wearBait(gear.bait)
  scoop.tint(gear.net)
  const line=lineLooks[gear.line]!
  blank.restyle(rodLooks[gear.rod]!,line,lineOutlet(gear.reel));lineWidth=line.width
  for(let i=0;i<cord;i++)rig.setColorAt(count+i,thread.setHex(line.colors[i%line.colors.length]!))
  rig.instanceColor!.needsUpdate=true
  worn={...gear}
 }
 const same=(a:Gear,b:Gear)=>a.rod===b.rod&&a.reel===b.reel&&a.line===b.line&&a.float===b.float&&a.bait===b.bait&&a.net===b.net
 return (actor:T.Group,phase:Phase,seconds:number,waterY:number,color:number,distance=3.45,name="",net=false,insect?:number,gear:Gear=starterGear,fight?:Fight)=>{
  root.visible=phase!=='idle'&&actor.visible
  if(phase==='idle'||!actor.visible){last='idle';lastT=0;turn=0;shadow.visible=false;for(const w of wake)w.visible=false;for(const p of trail)p.set(0,0,0);return}
  if(!worn||!same(worn,gear))equip(gear)
  root.position.copy(actor.position)
  root.quaternion.copy(actor.quaternion)
  const t=Math.max(0,seconds),water=waterY-root.position.y
  const frame=sample(phase,t,net)
  const {flight,bite,pitch,yaw,spring,pull,tug,hand}=frame
  const landed=phase==='caught',miss=phase==='miss'
  const reel=landed||miss?ease((t-.056)/.723):0
  if(last!==phase)strikeYaw=actor.rotation.y
  last=phase
  // Ripples stay at the strike, even as the player turns towards the camera.
  const bearing=landed?strikeYaw-actor.rotation.y:0
  const reach=net?T.MathUtils.clamp(distance,1.49,1.85):distance
  wetPoint.set(Math.sin(bearing)*reach,water+.042,Math.cos(bearing)*reach)
  grip.visible=rig.visible=blank.mesh.visible=blank.eyes.visible=!net&&(!landed||t<.8)
  float.visible=!net&&!landed
  // The bait hangs under the float until something takes it.
  lure.visible=phase==='cast'||phase==='wait'
  scoop.handle.visible=net&&t<.815
  const hoop=net?scoop.swing(frame,t,water,distance):undefined
  const hook=float.position
  const bobTime=phase==='cast'?t-.7:t
  hook.copy(wetPoint)
  hook.y+=.042*Math.sin(bobTime*5)-.297*(bite+tug)
  const fighting=!!fight&&phase==='bite'&&!net
  const step=T.MathUtils.clamp(t-lastT,0,.1),big=fight?.size??.7
  unknown.scale.setScalar(big)
  lastT=t
  // Line tension: a fish swimming fast or bolting loads the rod hardest.
  let tension=0,leapAge=-1
  if(fight&&fighting){
   tension=.35+.55*fight.speed+(fight.burst?.35:0)
   turn+=(fight.heading-turn)*(1-Math.exp(-6*step))
   // The line runs to the mouth; the body is centred on the timing lane.
   hook.set(fight.lateral+.6*turn*big,water+(fight.submerged?-.55:.2),reach+fightReach)
   leapAge=fight.strike>=0&&fight.strike<leap+.2?fight.strike:-1
  }
  // The line can disappear one frame before the hands support the fish.
  // Keep solving the catch arc on late packets during that hand-off.
  if(!net&&(landed||miss)){
   const arc=Math.sin(Math.PI*reel)
   hook.lerp(point.set(landed?-.37:-1.18,landed?1.582:1.495,.817),reel)
   hook.x+=.177*arc*Math.sin(17*t)
   hook.y+=(landed?1.583:.456)*arc
  }
  if(grip.visible){
   grip.position.copy(hand)
   grip.rotation.set(-pitch,yaw,0,'YXZ')
   end.copy(hand);joints[0]!.copy(hand)
   const rebound=.309*spring+.161*pull*Math.sin(25*t)
   for(let i=0;i<count;i++){
    const u=(i+1)/count
    const bend=pitch-u*u*(.19+.661*bite*(fighting?.4:1)+.733*tug+rebound+.469*pull+.9*tension)
    const trail=yaw-.37*u*spring+(fighting?.55*u*u*Math.atan2(hook.x,reach):0)
    point.set(Math.sin(trail)*Math.cos(bend),Math.sin(bend),Math.cos(trail)*Math.cos(bend))
    point.multiplyScalar(1.99/count).add(end)
    link(i,.004);joints[i+1]!.copy(end)
   }
   blank.bend(joints,right.set(Math.cos(yaw),0,-Math.sin(yaw)))
   tip.copy(end)
   if(phase==='cast'){
    hook.lerp(point.copy(tip).add(delta.set(-.084,-.649,.121)),1-flight)
    hook.y+=1.134*Math.sin(Math.PI*flight)
   }
   float.rotation.z=.11*Math.sin(bobTime*4)+bite*.48
   for(let j=1;j<=cord;j++){
    const u=j/cord
    point.lerpVectors(tip,hook,u)
    if(landed)point.y-=.025*u*(1-u)
    else if(fighting)point.y+=.006*tension*Math.sin(40*t+9*u)*Math.sin(Math.PI*u)
    else{
     point.x-=.31*Math.sin(float.rotation.z)*u
     point.y+=.31*Math.cos(float.rotation.z)*u-(.088+.129*(1-flight))*(1-bite)*4*u*(1-u)
    }
    link(count+j-1,.009*lineWidth)
   }
   rig.instanceMatrix.needsUpdate=true
  }
  const leaping=leapAge>=0&&leapAge<=leap
  const swimming=fighting&&!leaping&&!fight!.submerged
  fish.visible=insect===undefined&&landed&&(!net||t>=.236)
  unknown.visible=leaping||swimming
  shadow.visible=fighting&&!leaping
  if(fight&&fighting){
   shadow.position.set(fight.lateral,water+.012,hook.z)
   shadow.rotation.y=turn>=0?0:Math.PI
   shadow.scale.set(2.1*big,1,(1.6+.5*Math.abs(turn))*big)
   // Wake rings fall behind the fish as it crosses the water.
   if(!fight.submerged&&step>0){trail.pop();trail.unshift(new T.Vector3(fight.lateral,0,hook.z))}
   wake.forEach((w,i)=>{
    const p=trail[i+1]!
    w.visible=!fight.submerged&&p.lengthSq()>0
    w.position.set(p.x,water+.03,p.z)
    w.scale.setScalar((.2+.13*i+.2*fight.speed)*big)
    ;(w.material as T.MeshBasicMaterial).opacity=.5*(1-i/wake.length)
   })
  }else{for(const w of wake)w.visible=false;for(const p of trail)p.set(0,0,0)}
  if(fight&&leaping){
   float.visible=false
   // Ballistic jump: up at g·T/2, back to the surface after the hang time.
   const v0=gravity*leap/2,vy=v0-gravity*leapAge
   unknown.position.set(fight.lateral,water+v0*leapAge-gravity*leapAge*leapAge/2,hook.z)
   unknown.rotation.set(0,fight.heading>0?0:Math.PI,Math.atan2(vy,.9)+.25*Math.sin(30*leapAge))
  }
  if(fight&&swimming){
   float.visible=false
   // Back and fins above the water; the body yaws round instead of flipping.
   unknown.position.set(fight.lateral,water+.2+.05*Math.sin(t*5),hook.z)
   unknown.rotation.set(0,(1-turn)*Math.PI/2+.13*Math.sin(t*(8+9*fight.speed)),.07*Math.sin(t*5+1))
  }
  specimen.visible=insect!==undefined
  if(insect!==undefined&&hoop){
   let bug=specimens.get(insect)
   if(!bug){
    bug=bugModel(insect)
    specimens.set(insect,bug)
    specimen.add(bug.root)
   }
   for(const child of specimen.children)child.visible=child===bug.root
   const raise=ease((t-.48)/.48)
   specimen.position.lerpVectors(wetPoint,hoop,ease(t/.21)).lerp(frame.palms,raise)
   specimen.position.y+=.14+.17*raise
   specimen.rotation.x=.46*raise
   specimen.scale.setScalar(1+.56*raise)
   bug.flap(t)
  }
  if(fish.visible){
   const mouth=display(name,color,t+.46*reel)
   const take=net?ease((t-.54)/.353):ease((t-.8)/.23)
   const impulse=Math.exp(-3.7*Math.max(0,t-.46))
   const flick=.052+.305*impulse
   const follow=.052*Math.sin(t*3.4)
   fish.rotation.set(follow+.19*impulse*Math.cos(17*t),-.16*take+.21*impulse*Math.sin(18*t),
    (net?0:-Math.PI/2*(1-take))+flick*Math.sin(23*t))
   if(hoop){
    fish.position.copy(hoop)
    fish.position.y+=-.091-.115*frame.pull+.37*Math.sin(Math.PI*take)
    fish.scale.setScalar(.68+.32*take)
   }else{
    const scale=fishScale(name)
    fish.scale.setScalar(scale)
    fish.position.copy(hook).sub(mouth.multiplyScalar(scale).applyQuaternion(fish.quaternion))
   }
   fish.position.lerp(frame.palms,take)
  }
  stars.forEach((star,i)=>{
   star.visible=landed&&t>.65&&t<2.7
   if(!star.visible)return
   const u=(t-.65)/2.05,a=i*2.4
   star.position.set(Math.cos(a)*(1+u),1.3+Math.sin(a)*.78+u,.24)
   star.rotation.z=t*3+i
   star.scale.setScalar(.17*Math.sin(Math.PI*u))
  })
  pool.position.copy(fighting?hook:wetPoint)
  if(fight&&fighting)pool.position.set(fight.lateral,wetPoint.y,hook.z)
  const impact=net?t-.181:phase==='cast'?t-.69:phase==='wait'?t+.01:t
  const fade=landed||miss?1-ease(impact/.689):1
  pool.visible=insect===undefined&&impact>=0&&fade>0
  if(!pool.visible)return
  ripples.forEach((r,i)=>{
   const age=(impact*(phase==='bite'?1.54:.71)+i/3)%1
   r.scale.setScalar(.16+age*(.65+.45*bite))
   r.material.opacity=.84*(1-age)*fade
  })
  const burst=leapAge>=0?(leapAge<leap?leapAge:leapAge-leap)/.41:fighting?((t*(fight!.burst?3.2:1.4))%1)*(fight!.submerged?0:1):phase==='bite'?(t*2.4)%1:impact/(net?.45:.41)
  spray.forEach((drop,i)=>{
   drop.visible=burst>0&&burst<1
   if(!drop.visible)return
   const a=i*Math.PI*2/spray.length,r=(fighting?.72:.138)+burst*.53
   drop.position.set(Math.sin(a)*r,(1.37+i%3*.49)*burst*(1-burst),Math.cos(a)*r)
   drop.rotation.z=-Math.sin(a)*burst
   drop.scale.set(.04,.109-.063*burst,.04)
  })
 }
}
