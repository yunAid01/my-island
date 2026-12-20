import * as T from 'three'
import {group,box,oval,batch,shape} from './toys.ts'
import {carve} from './carvings.ts'

const wood=0xa45730,grip=0x643d36,brass=0xffc14b,steel=0x577389
const edge=0xdaf5fc,jade=0x129d94,leaf=0x79c952
const pipe=new T.CylinderGeometry(1,1,1,10)

export function handTools(anchor:T.Group){
 const chop=group(anchor),build=group(anchor),dig=group(anchor),water=group(anchor)
 for(const tool of [chop,build,dig]){
  const length=tool===build?.77:1.02
  shape(tool,pipe,wood,0,0,length*.5-.13,.049,length,.049).rotation.x=Math.PI/2
  shape(tool,pipe,grip,0,0,0,.06,.31,.06).rotation.x=Math.PI/2
  for(const z of [-.15,.15,length-.21])
   shape(tool,pipe,brass,0,0,z,.066,.038,.066).rotation.x=Math.PI/2
 }
 // The axe's cutting edge follows the swing in the local YZ plane.
 box(chop,steel,0,.009,.889,.183,.263,.195)
 for(const [color,y,w] of [[steel,-.13,.199],[edge,-.241,.22]] as const){
  const blade=carve('chest',chop,color,0,y,.894,w,.135,.059)
  blade.rotation.y=Math.PI/2
  blade.rotation.z=Math.PI
 }
 box(build,steel,0,0,.622,.22,.434,.241)
 for(const s of [-1,1])box(build,brass,0,s*.215,.622,.234,.077,.255)
 carve('chest',dig,steel,0,0,.997,.219,.243,.058).rotation.x=-Math.PI/2
 box(dig,edge,0,.029,.918,.053,.08,.294)
 // The bail passes directly through the mitten. The spout rises along +Z.
 box(water,brass,0,0,0,.085,.073,.421)
 for(const s of [-1,1])box(water,jade,0,-.126,s*.18,.063,.287,.068)
 shape(water,pipe,jade,0,-.364,0,.246,.326,.246)
 for(const y of [-.205,-.504])shape(water,pipe,brass,0,y,0,.256,.037,.256)
 for(const s of [-1,1])carve('spark',water,edge,s*.245,-.346,0,.086,.091,.017).rotation.y=Math.PI/2
 shape(water,pipe,jade,0,-.24,.441,.063,.676,.063).rotation.x=1.047
 shape(water,pipe,brass,0,-.067,.743,.127,.085,.127).rotation.x=1.047
 const tools={chop,build,dig,water}
 for(const tool of Object.values(tools))batch(tool)
 return tools
}

export function labor(actor:T.Group,body:T.Group,head:T.Group,arms:T.Group[],legs:T.Group[]){
 const set=group(actor),anchor=group(set),tools=handTools(anchor)
 const right=arms[0]!,left=arms[1]!
 const pod=group(set)
 oval(pod,0xf48e3d,0,0,0,.134,.151,.133)
 for(const s of [-1,1])carve('leaf',pod,leaf,s*.069,.158,0,.077,.124,.042).rotation.z=-s*.49
 batch(pod)
 const drops=Array.from({length:12},()=>oval(set,0x83eaff,0,0,0,.029,.052,.029))
 const origin=new T.Vector3(),inverse=new T.Quaternion()
 set.visible=false
 return (action:string,t:number)=>{
  // Called after normal gait sampling. Undo only fields that gait doesn't own.
  body.rotation.x=body.rotation.z=body.position.z=0
  legs.forEach((leg,i)=>{
   leg.rotation.y=leg.rotation.z=leg.position.z=0
   leg.position.x=i?.18:-.18
  })
  set.visible=!!action
  if(!action)return
  const pulse=(a:number,b:number)=>T.MathUtils.smoothstep(t,a,b)
  const ready=pulse(0,.26)*(1-pulse(1.31,1.65))
  const crouch=pulse(.19,.76)*(1-pulse(.99,1.46))
  const strike=(at:number)=>pulse(at-.235,at)*(1-pulse(at,at+.231))
  const hit=action==='build'?strike(.53)+strike(.92)+strike(1.31):strike(.92)
  const chop=action==='chop',build=action==='build',dig=action==='dig'
  const water=action==='water',plant=action==='plant',harvest=action==='harvest'
  const raise=chop?pulse(.21,.667)*(1-pulse(.68,.92)):0
  const tilt=water?.106*crouch:chop||build?.22*hit-.134*raise:dig?.344*crouch:.65*crouch
  const sink=(plant||harvest?.163:.063)*crouch
  body.rotation.set(tilt,chop?.55*raise-.33*hit:build?-.19*hit:.066*crouch,-.063*crouch)
  body.position.y=.4*(1-Math.cos(tilt))-sink
  body.position.z=-.4*Math.sin(tilt)
  head.rotation.x=.14*ready-.29*tilt
  head.rotation.y=-body.rotation.y*.76
  // Counter-rotate at the hips to keep both soles locked during the bend.
  inverse.copy(body.quaternion).invert()
  legs.forEach((leg,i)=>{
   leg.position.set(i?.18:-.18,.4-body.position.y,-body.position.z).applyQuaternion(inverse)
   leg.quaternion.copy(inverse)
  })
  const lift=chop?1.52+.41*raise:build?1.59-.53*hit:water?1.67:dig?1.31-.45*hit:1.2-.33*crouch
  right.rotation.x=-lift*ready
  right.rotation.z=-.25-.53*raise
  left.rotation.x=-(plant||harvest?lift:dig?1.05:chop?.43+.79*hit:.55)*ready
  left.rotation.z=.25+ready*(plant||harvest?-.73:.25)
  if(plant||harvest)right.rotation.z+=.73*ready
  right.updateMatrix();body.updateMatrix()
  anchor.position.set(0,-.291,0).applyMatrix4(right.matrix).applyMatrix4(body.matrix)
  anchor.scale.setScalar(ready)
  tools.chop.visible=chop;tools.build.visible=build;tools.dig.visible=dig;tools.water.visible=water
  const pitch=chop?-.4-.77*raise+.25*hit:build?-.58+1.061*hit:dig?.194+.298*hit:-.14+.81*crouch
  anchor.rotation.set(pitch,chop?.36-.99*raise:.36,0,'YXZ')
  pod.visible=plant||harvest
  if(pod.visible){
   const hand=plant?1-pulse(.56,.913):pulse(.74,1.12)
   pod.position.set(0,.113,.869).lerp(origin.set(0,anchor.position.y,anchor.position.z+.074),hand)
   pod.scale.setScalar(ready*(plant?.55*hand:pulse(.678,.978)))
   pod.rotation.z=.19*Math.sin(t*9)
  }
  if(water){
   anchor.updateMatrix()
   origin.set(0,-.045,.784).applyMatrix4(anchor.matrix)
  }
  drops.forEach((drop,i)=>{
   const age=(t*2.65+i/12)%1
   const release=t-age/2.65
   drop.visible=water&&release>.558&&release<1.086
   if(!drop.visible)return
   drop.position.copy(origin)
   drop.position.x+=age*(.17+.143*Math.sin(i*3.82))
   drop.position.y*=1-age*age
   drop.position.z+=age*(.474+.12*Math.cos(i*2.4))
   drop.rotation.x=-.69*(1-age)
  })
 }
}
