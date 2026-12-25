import * as T from 'three'
import {farmContact as contact,workBeats,workDuration} from '../world/farm-motion.ts'
import {harvestAnimation,type Harvest} from './harvest.ts'
import {group,shape} from './toys.ts'
import {carve} from './carvings.ts'
import {handTools,sowingPacket,harvestBasket} from './labor-tools.ts'

export {handTools}
const bedZ=1.34,soilY=.18,beats=[.53,.92,1.31]
const seed=new T.OctahedronGeometry(1),dirt=new T.DodecahedronGeometry(1)
const chip=new T.TetrahedronGeometry(1)
const bead=new T.LatheGeometry([[0,-1],[.71,-.75],[.93,-.29],[.86,.1],[0,1.3]]
 .map(([r,y])=>new T.Vector2(r,y)),7)
const smooth=T.MathUtils.smoothstep
function mitten(v:T.Vector3,arm:T.Group,body:T.Group){
 arm.updateMatrix()
 return v.set(0,-.291,0).applyMatrix4(arm.matrix).applyMatrix4(body.matrix)
}

// Evaluate any frame independently so a late partner packet gets the same contact
// and recoil without having to run the previous frames. The hips stay over both boots.
function pose(action:string,t:number,body:T.Group,right:T.Group,left:T.Group,anchor:T.Group,steady=false){
 const ramp=(a:number,b:number)=>smooth(t,a,b)
 const duration=workDuration(action)
 const ready=steady?1:ramp(0,.25)*(1-ramp(duration-.29,duration))
 const hold=(a:number,b:number,c:number,d:number)=>ramp(a,b)*(1-ramp(c,d))
 const strike=(at:number)=>hold(at-.163,at,at+.024,at+.224)
 let lean=0,yaw=0,roll=0,sink=0,reach=0,shift=0
 let lift=1.38,reachArm=.52,flare=-.25,open=.25,pitch=0,aim=0,twist=0
 const pulse=(a:number,b:number,c:number,d:number)=>workBeats.reduce((sum,at)=>
  sum+hold(at+a,at+b,at+c,at+d),0)
 const trough=action==='dig'?pulse(-.42,-.147,.074,.386):hold(.19,.75,1,1.49)
 const target=action==='dig'?(.158*hold(1.31,1.46,2.11,2.28)-.159*hold(2.23,2.45,2.91,3.25)):0
 if(action==='chop'){
  const draw=hold(.14,.56,.708,contact),hit=hold(.775,contact,.93,1.134)
  const check=hold(.93,1.134,1.15,1.33)
  const settle=hold(1.04,1.24,1.25,1.59)
  yaw=-.63*draw+.395*hit+.28*check-.09*settle
  lean=-.142*draw+.236*hit+.143*check-.043*settle
  roll=-.139*draw+.095*hit
  shift=-.103*draw+.084*hit
  reach=.039*hit+.024*check
  sink=.059*draw+.094*hit
  lift=1.32+.73*draw+.385*hit+.19*check
  flare=-.21-.66*draw+.46*hit
  reachArm=.62+.72*draw-.33*hit
  open=.42+.46*hit
  pitch=-.36-.79*draw+.18*hit+.122*check-.11*settle
  aim=.1-.97*draw+.123*hit+.07*check
  twist=.18*draw
 }else if(action==='mine'){
  // Up beside the helmet, then down over the front foot into the rock.
  const draw=hold(.18,.6,.7,contact),hit=hold(.73,contact,.98,1.4)
  lean=-.17*draw+.31*hit
  yaw=-.52*draw+.33*hit
  roll=-.1*draw
  sink=.05*draw+.11*hit
  reach=.07*hit
  lift=1.3+1.05*draw+.08*hit
  flare=-.25-.82*draw+.3*hit
  reachArm=.95+.62*draw+.2*hit
  open=.2-.35*hit
  pitch=.02-1.12*draw+.4*hit
  aim=-.12-1.02*draw+.3*hit
 }else if(action==='build'){
  const hit=strike(beats[0]!)+strike(beats[1]!)+strike(beats[2]!)
  const coil=hold(.12,.31,.34,.53)+hold(.57,.71,.76,.92)+hold(.97,1.1,1.15,1.31)
  lean=.19*hit-.054*coil
  yaw=.235*hit-.132*coil
  roll=-.058*hit
  reach=.073*hit
  sink=.08*hit
  lift=1.53+.43*coil-.44*hit
  reachArm=.87-.42*hit
  pitch=-.32-.45*coil+.28*hit
  aim=.32+.056*Math.sin(t*8)
 }else if(action==='dig'){
  const coil=pulse(-.69,-.444,-.37,-.121),scoop=pulse(.01,.22,.25,.48)
  lean=.345*trough-.139*coil-.13*scoop
  yaw=-.159*coil+.14*scoop
  sink=.083*trough
  lift=1.49+.48*trough-.45*pulse(-.31,0,.07,.41)
  reachArm=lift-.16
  open=.25-.74*trough
  twist=.62*scoop
 }else if(action==='water'){
  const bend=hold(.18,.56,1.55,1.91),sweep=Math.sin((t-.79)*5.1)*bend
  lean=.095*bend
  sink=.063*bend
  roll=-.061*bend
  shift=.065*sweep
  yaw=.07*sweep
  lift=1.705+.058*sweep
  reachArm=.58+.59*bend
  pitch=-.14+.46*bend+.04*sweep
  twist=-.1*bend
  aim=.31*sweep
 }else if(action==='plant'){
  const cast=hold(.33,.607,.74,1.04),press=hold(.82,1.026,1.1,1.405)+hold(1.32,1.59,1.68,1.93)
  sink=.151*trough
  lean=.445*trough+.171*press
  yaw=.21*cast-.087*press
  reach=.134*trough
  roll=.065*cast-.04*press
  lift=1.194+.61*cast+.174*press
  reachArm=1.47+.151*trough
  flare=.39-.27*cast
  open=.056+.28*cast
 }else if(action==='harvest'){
  const pull=pulse(-.01,.272,.31,.59)
  const brace=pulse(-.5,-.15,.03,.31)
  lean=.647*brace+.035*pull
  reach=.165*brace+.122*pull
  sink=.163*brace+.064*pulse(.345,.461,.49,.66)
  yaw=.06*brace*Math.sin(t*17)
  lift=1.55+.576*pull
  reachArm=1.55+.576*hold(.89,1.172,3.03,3.3)
  flare=.545
  open=-.545
 }
 body.rotation.set(lean,yaw,roll)
 body.position.set(shift,.4*(1-Math.cos(lean))-sink,-.4*Math.sin(lean)+reach)
 body.updateMatrix()
 right.rotation.set(-lift*ready,0,-.255+(flare+.255)*ready)
 left.rotation.set(-reachArm*ready,0,.255+(open-.255)*ready)
 mitten(anchor.position,right,body)
 const {x,y,z}=anchor.position
 if(action==='water'||action==='dig')aim+=Math.atan2(target-x,bedZ-z)
 if(action==='dig'){
  const down=Math.atan2(y-soilY+.035,Math.hypot(x-target,bedZ-z))
  pitch=T.MathUtils.lerp(-.26,down,pulse(-.31,0,.07,.41))
 }
 anchor.scale.setScalar(ready)
 anchor.rotation.set(pitch,aim,twist,'YXZ')
 anchor.updateMatrix()
 return ready
}

// Freeze each launch point in actor space, independent of subsequent wrist movement.
function launches(){
 const body=new T.Group(),right=new T.Group(),left=new T.Group(),anchor=new T.Group()
 right.position.set(-.377,.81,0)
 left.position.set(.377,.81,0)
 function start(action:string,t:number,x:number,y:number,z:number){
  pose(action,t,body,right,left,anchor)
  return new T.Vector3(x,y,z).applyMatrix4(anchor.matrix)
 }
 return {
  chips:start('chop',contact,0,-.33,.91),
  hammer:beats.map(t=>start('build',t,0,-.238,.622)),
  drops:Array.from({length:21},(_,i)=>{
   const time=i<14?.6+i*.032:1.43+(i-14)*.032
   return {time,point:start('water',time,0,-.045,.784)}
  }),
  seeds:Array.from({length:3},(_,i)=>start('plant',.6+i*.032,0,0,.085))
 }
}
const origin=launches()
export function labor(actor:T.Group,body:T.Group,head:T.Group,arms:T.Group[],legs:T.Group[]){
 const set=group(actor),anchor=group(set),tools=handTools(anchor)
 tools.dig.position.z=-.11
 tools.dig.name='working-shovel'
 const right=arms[0]!,left=arms[1]!
 const pod=group(set),packet=sowingPacket(set),basket=harvestBasket(pod)
 const picking=harvestAnimation(set,pod)
 anchor.name='farm-grip'
 pod.name='farm-pod'
 const drops=origin.drops.map(()=>{
  const d=shape(set,bead,0x8ef0fa,0,0,0,.027,.057,.027)
  d.name='watering-drop'
  return d
 })
 const seeds=origin.seeds.map((_,i)=>{
  const p=shape(i?set:pod,seed,0xffc256,0,0,0,.051,.061,.034)
  p.name='sowing-seed'
  return p
 })
 const clods=Array.from({length:6},(_,i)=>{
  const m=shape(set,dirt,i%2?0x975534:0x643528,0,0,0)
  m.name='soil-clod'
  return m
 })
 const chips=Array.from({length:7},(_,i)=>{
  const m=shape(set,chip,[0xffcf80,0xb35f29,0xf99b50][i%3]!,0,0,0)
  m.name='wood-splinter'
  return m
 })
 const glints=Array.from({length:4},()=>{
  const m=carve('spark',set,0xffda66,0,0,0,1)
  m.name='hammer-glint'
  return m
 })
 const palm=new T.Vector3(),inverse=new T.Quaternion()
 set.visible=false
 return (action:string,t:number,crop?:Harvest)=>{
  set.visible=!!action
  if(!action)return
   // A pickaxe goes on swinging until the vein breaks.
  const mining=action==='mine',pick=actor.userData.pick as T.Object3D|undefined
  if(mining&&pick&&pick.parent!==anchor)anchor.add(pick)
  if(pick)pick.visible=mining
  const ready=pose(action,t,body,right,left,anchor,mining)
  head.rotation.set(-.22+.35*ready-.42*body.rotation.x,-body.rotation.y*.78,-.56*body.rotation.z)
  inverse.copy(body.quaternion).invert()
  legs.forEach((leg,i)=>{
   leg.position.set((i?.18:-.18)-body.position.x,.4-body.position.y,-body.position.z).applyQuaternion(inverse)
   leg.quaternion.copy(inverse)
  })
  const plant=action==='plant',harvest=action==='harvest',dig=action==='dig'
  tools.chop.visible=action==='chop'
  tools.build.visible=action==='build'
  tools.dig.visible=dig
  tools.water.visible=action==='water'
  pod.visible=plant||harvest
  basket.visible=harvest
  packet.visible=plant
  if(plant||harvest)mitten(palm,left,body)
  if(plant){
   packet.position.copy(palm)
   packet.position.x+=.079*ready
   packet.position.z+=.111*ready
   packet.position.y-=.043*ready
   packet.rotation.set(.21+.21*Math.sin(6*t),-.31,.36)
   packet.scale.setScalar(ready)
   pod.rotation.set(0,0,0)
   pod.scale.setScalar(ready*(1-smooth(t,contact,.968)))
   pod.position.copy(anchor.position)
  }
  seeds.forEach((m,i)=>{
   const u=(t-.6-i*.032)/.3
   m.visible=plant&&u>=-1e-6&&u<=1.000001
   if(!m.visible)return
   const start=origin.seeds[i]!
   const p=i?m.position:pod.position
   p.set((i===1?.414:i===2?-.414:0),soilY,bedZ+.11*i).lerp(start,1-u)
   p.y+=.54*u*(1-u)
   m.rotation.z=7*u+i
  })
  if(harvest){
   const lift=smooth(t,contact,1.236)
   pod.position.set(0,soilY+.141,bedZ).lerp(palm,lift)
   pod.position.y+=.51*lift*(1-lift)-.137*lift
   pod.position.z+=.241*lift
   pod.scale.setScalar(ready*smooth(t,.857,contact))
   pod.rotation.z=.214*Math.sin(8*lift)*lift
  }
  picking(harvest,t,crop)
  drops.forEach((drop,i)=>{
   const {point:start,time}=origin.drops[i]!
   const u=(t-time)/.3
   drop.visible=tools.water.visible&&u>=-1e-6&&u<=1.000001
   if(!drop.visible)return
   const spread=i===0?0:.401
   const dx=spread*Math.sin(i*3.82)-start.x,dz=bedZ+spread*Math.cos(i*2.4)-start.z
   const dy=soilY-start.y
   drop.position.set(start.x+dx*u,start.y+dy*u+.44*u*(1-u),start.z+dz*u)
   drop.rotation.set(-Math.atan2(Math.hypot(dx,dz),.88*u-.44-dy),Math.atan2(dx,dz),0,'YXZ')
  })
  const stroke=t>=workBeats[2]!?2:t>=workBeats[1]!?1:0
  clods.forEach((clod,i)=>{
   const u=(t-workBeats[stroke]!)/(.323+.014*i)
   clod.visible=(dig||harvest)&&u>=0&&u<1
   if(!clod.visible)return
   const a=i*2.4+stroke,offset=stroke===0?0:stroke===1?1:-1
   clod.position.set((dig?.158:-.416)*offset+.53*u*Math.sin(a),soilY+u*(1-u)*(1.23+.13*i),bedZ+.46*u*Math.cos(a))
   clod.scale.setScalar((dig?.071:.042)*(1-u*u))
   clod.rotation.set(i+9*u,3*u,i)
  })
  chips.forEach((m,i)=>{
   const u=(t-contact)/(.443+.025*i)
   m.visible=(tools.chop.visible||mining)&&u>=0&&u<1
   if(!m.visible)return
   const size=1-u*u,start=origin.chips
   m.position.set(start.x+u*(i%2?-1:1)*(.54+.099*i),
    start.y*(1-u)+(1.03+.142*i)*u*(1-u),start.z-u*(.33+.24*Math.sin(i*1.55)))
   m.rotation.set(6*u+i,11*u,4*u-i)
   m.scale.set(.121*size,.034*size,.047*size)
  })
  const beat=t>=1.31?2:t>=.92?1:0
  glints.forEach((m,i)=>{
   const u=(t-beats[beat]!)/.212
   m.visible=tools.build.visible&&u>=0&&u<1
   if(!m.visible)return
   const a=i*2.4+beat,r=.1+.296*u
   m.position.copy(origin.hammer[beat]!)
   m.position.x+=r*Math.sin(a)
   m.position.y+=r*Math.cos(a)+.14*u
   m.rotation.z=a+u
   m.scale.set(.054,.105,.049).multiplyScalar(1-u*u)
  })
 }
}
