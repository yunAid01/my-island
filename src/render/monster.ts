import {finishMesh} from './finishes.ts'
import {anatomy,groundForms,airForms} from './anatomy.ts'
import {carve} from './carvings.ts'
import * as T from 'three'
import {batch,group,shape} from './toys.ts'
import type {Region} from '../world/terrain.ts'

// Order follows each island's ground and air entries in the resident roster.
const habitat={
 moon:     [0x746599,0x95fff8,0x695aad,0xfaff9e,3.5,5],
 home:     [0x99532e,0x86bc47,0x248c77,0x9ed857,6,11],
 lava:     [0x573947,0xff702d,0x663455,0xff9a42,4,7],
 sky:      [0x7873c9,0xffdb4e,0x65a8e8,0xe3fbff,5,3],
 ice:      [0x8ccee9,0x505cae,0xe2faff,0x6795c7,5.6,4],
 amazon:   [0x45895c,0x8bd14f,0x623e93,0xffcb43,7,19],
 deep:     [0xff967b,0xffde84,0x4fcbcd,0xf9b2db,3.8,5],
 desert:   [0xd57c48,0x9b363e,0x3f9ead,0xacece3,8,16],
 squirrel: [0x985139,0xf2a63d,0xe46231,0xffc041,6.6,8]
} as const
const ink=0x302035,cream=0xfff3da
const sides=[-1,1] as const

function crown(g:T.Group,id:Region,air:boolean,c:number,a:number){
 if(air){
  if(id==='sky'||id==='lava'){
   carve('pin',g,c,0,0,-.82,.084,.095,.77)
   carve('spark',g,a,0,.018,-1.53,.13,.11,.2)
  }else if(id==='deep'){
   carve('head',g,c,0,.37,.17,.35,.34,.36)
   carve('chest',g,a,0,-.31,-.23,.18,.22,.36)
   carve('tail',g,c,0,-.22,-.54,.136,.194,.13)
  }else if(id==='amazon'){
   for(let i=0;i<3;i++)carve('shell',g,a,0,0,-.12-i*.18,.386-i*.05,.34-i*.04,.064)
   carve('crest',g,ink,0,0,-.73,.089,.23,.09).rotation.x=-Math.PI/2
  }
  for(const s of sides){
   if(id==='lava'||id==='ice')
    carve('ear',g,c,.25*s,.38,0,.14,.225,.15).rotation.z=-s*.29
   else if(id!=='sky'&&id!=='deep'){
    carve('pin',g,a,s*.18,.383,0,.039,.25,.04).rotation.z=-.46*s
    carve('spark',g,a,s*.285,.59,0,.067)
   }
  }
  return
 }
 switch(id){
  case 'home':
  case 'deep':
   for(let i=0;i<9;i++){
    const angle=i*.71
    carve('crest',g,a,.51*Math.cos(angle),.29,.51*Math.sin(angle),.132,.23,.14)
     .rotation.set(.85*Math.sin(angle),0,-.85*Math.cos(angle))
   }
   if(id==='deep')carve('wing',g,a,0,0,-.68,.12,.31,.28)
   break
  case 'moon':
   for(let k=-2;k<=2;k++)carve('pin',g,a,k*.17,.466,0,.116,.41-.071*Math.abs(k),.134).rotation.z=-k*.34
   break
  case 'lava':
   for(let i=0;i<3;i++)
    carve('flame',g,i===1?0xffcf55:a,(i-1)*.23,.51,0,.24,i===1?.55:.315,.22).rotation.z=.29*(1-i)
   break
  case 'sky':
   carve('crest',g,a,0,.68,0,.23,.455,.22)
   for(const s of sides)carve('wing',g,cream,s*.47,.03,0,.28,.32,.35)
   break
  case 'ice':
   for(const s of sides){
    carve('ear',g,c,s*.37,.41,0,.17,.2,.164)
    carve('ear',g,a,s*.42,.47,0,.092,.1,.102)
    carve('streak',g,cream,s*.31,-.13,.35,.25,.12,.143)
   }
   break
  case 'amazon':
   carve('cap',g,a,0,.26,0,.61,.28,.57)
   for(const s of sides)carve('leaf',g,0xff8e63,s*.235,.55,0,.14,.14,.1).rotation.z=-s*.5
   break
  case 'desert':
   for(const s of sides){
    carve('ear',g,c,s*.38,.51,0,.219,.52,.177).rotation.z=-s*.45
    carve('ear',g,a,s*.38,.51,.106,.117,.36,.094).rotation.z=-s*.45
   }
   break
  case 'squirrel':
   carve('cap',g,a,0,.34,0,.63,.231,.63)
   carve('pin',g,ink,.035,.596,0,.069,.17,.076).rotation.z=-.28
   carve('tail',g,c,0,.1,-.67,.35,.41,.32)
   carve('tail',g,a,0,.48,-.8,.37,.32,.29)
 }
}

function wing(parent:T.Group,id:Region,s:number,color:number,trim:number){
 const hinge=group(parent,s*.273,.02,-.06)
 const width=id==='sky'?1.39:id==='deep'?.34:id==='amazon'?.52:.84
 const fan=id==='squirrel'||id==='desert'||id==='amazon'
 const count=fan?2:4
 for(let j=0;j<count;j++){
  const r=width*(1-j*.12)
  const feather=carve('wing',hinge,j===0?color:trim,s*r*.47,0,.21-j*(fan?.42:.184),r*.62,fan?.246:.156,.066)
  // Rotate instead of mirroring a batched instance, keeping faces outward.
  feather.rotation.set(s*Math.PI/2,(s<0?Math.PI:0)+s*(j-(count-1)*.5)*.29,0,'YXZ')
 }
 if(fan)carve('spark',hinge,cream,s*.62*width,.058,.19,.096,.021,.092)
 hinge.traverse(m=>{if(m instanceof T.Mesh&&m.geometry.name==='wing')finishMesh(m,'feather')})
 batch(hinge)
 return hinge
}

// The encounter owns damage and loot. The rig only receives a visual cue,
// using its last sampled scene time (shared online, session-local offline).
const reactions=new WeakMap<T.Group,()=>void>()
export function braceMonster(model:T.Group){reactions.get(model)?.()}

export function monster(model:T.Group,id:Region,variant:number){
 const [coat,accent,flight,trim,pace,beat]=habitat[id]
 const air=variant===1,c=air?flight:coat,a=air?trim:accent
 const body=group(model),shell=group(body),eyes=group(body,0,.061,.56)
 const flat=air&&id==='sky'
 const h=flat?.194:air?.37:.48
 const form=(air?airForms:groundForms)[id]
 const w=flat?.64:air?.41:id==='lava'?.65:id==='sky'?.45:id==='amazon'?.62:.54
 const torso=shape(body,anatomy(form),c,0,0,0,w,h,.54)
 torso.name='torso'
 finishMesh(torso,id==='lava'?'coal':id==='ice'||id==='deep'?'glaze':air?'feather':'fur')
 carve('chest',shell,cream,0,-.29*h,.346,w*.79,h*.64,.214)
 crown(shell,id,air,c,a)
 for(const s of sides){
  carve('eye',eyes,ink,s*.17,0,0,.059,.076,.049)
  carve('spark',eyes,cream,s*.17-.01,.029,.05,.019)
  carve('streak',shell,0xff967a,s*w*.55,-.03,.484,.061,.033,.054)
 }
 carve('beak',shell,air?0xffbe46:ink,0,-.04,.581,.069,.044,air?.095:.027)
 shell.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  if(m.geometry.name==='flame')finishMesh(m,'flame')
  else if(m.geometry.name==='chest'||m.geometry.name==='ear')finishMesh(m,'fur')
  else if(m.geometry.name==='wing'||m.geometry.name==='crest')finishMesh(m,'feather')
 })
 batch(shell);batch(eyes)
 const impact=group(body,0,.13,.68)
 for(const s of sides){
  carve('spark',impact,0xffdb63,s*.34,.23,0,.082,.168,.042).rotation.z=-s*.58
  carve('streak',impact,cream,s*.47,.05,0,.14,.041,.038).rotation.z=s*.16
 }
 batch(impact);impact.visible=false
 let last=0,start=-Infinity
 reactions.set(model,()=>{start=last})
 // The attack cycle plays at 2.1x and the first hammer stroke lands at .53.
 const contact=.53/2.1
 function react(t:number,phase:number){
  last=t
  const age=t-start
  const smooth=(a:number,b:number)=>T.MathUtils.smoothstep(age,a,b)
  const tell=smooth(0,.17)*(1-smooth(.19,contact+.035))
  const hit=smooth(contact-.016,contact+.077)*(1-smooth(.36,.62))
  const settle=smooth(.41,.55)*(1-smooth(.55,.74))
  const blink=T.MathUtils.smoothstep(Math.cos(phase*2.93),.986,1)
  eyes.scale.y=1-.9*Math.max(blink,hit)
  impact.visible=age>=contact&&age<.52
  if(impact.visible){
   impact.scale.setScalar(.45+.81*smooth(contact,.34)-1.26*smooth(.34,.52))
   impact.position.y=.13+.19*smooth(contact,.52)
  }
  const recoil=id==='lava'&&!air?.108:air?.266:.184
  body.position.z=.072*tell-recoil*hit+.036*settle
  return {tell,hit,settle}
 }
 if(air){
  const wings=sides.map(s=>wing(body,id,s,c,a))
  const insect=id==='amazon'||id==='desert'
  const glide=flat?.21:insect?.45:id==='ice'?.46:.66
  return (t:number,phase:number)=>{
   const {tell,hit,settle}=react(t,phase)
   const cycle=t*beat+phase
   // Rays flex slowly, insects scull fore and aft. Broad wings feather
   // on the upstroke and briefly arrest their beat when startled.
   const flap=Math.sin(cycle+.17*Math.sin(cycle))*(1-.68*hit)
   const bank=.081*Math.sin(phase*2.4)
   wings.forEach((joint,i)=>{
    const sign=i?1:-1
    joint.rotation.z=sign*(.14+glide*flap+.23*tell-.14*hit+.116*settle)
    joint.rotation.y=sign*((insect?.46:flat?.04:.14)*Math.cos(cycle-.46)+.15*hit)
    joint.rotation.x=(flat?.14:.085)*Math.sin(cycle-1.14)
   })
   body.rotation.x=.072*Math.sin(cycle-.65)+.21*tell-.31*hit+.083*settle
   body.rotation.z=bank+.104*hit
   return 1.49+.18*Math.sin(phase*3)-.041*flap-.091*tell+.144*hit-.024*settle
  }
 }
 const stance=id==='lava'?.346:id==='sky'?.168:id==='amazon'?.31:.246
 const feet=sides.map(s=>{
  const paw=carve('paw',model,a,s*stance,.128,0,stance*.67,.128,id==='ice'?.299:.224)
  paw.name='monster-paw'
  const leg=carve('paw',model,c,s*stance,.24,0,stance*.48,.13,.11)
  return {paw,leg,s}
 })
 const spring=id==='moon'||id==='sky'||id==='squirrel'
 const lift=id==='ice'?.062:spring?.154:.106
 const reach=Math.min(.236,1.34/(pace+.55))
 return (t:number,phase:number)=>{
  const cycle=t*pace+phase
  const {tell,hit,settle}=react(t,phase)
  const stride=1-.57*tell-.83*hit
  const shift=Math.cos(cycle)*stride,push=Math.sin(cycle)*stride
  body.position.y=.601+.042*shift*shift+(spring?.065:0)*Math.max(0,push)+.085*hit-.023*tell
  body.position.x=-(id==='lava'?.084:.058)*shift
  body.rotation.z=.089*shift+.067*hit
  body.rotation.x=.046*Math.sin(2*cycle)-.062*Math.max(0,push)+.085*tell-.226*hit+.064*settle
  // The supporting sole stays on the surface while the other swings.
  // Each ankle is joined to the pelvis, including during the recoil.
  for(const {paw,leg,s} of feet){
   const up=Math.max(0,s*shift)
   paw.position.z=.052+s*reach*push
   paw.position.y=.128+lift*up*up
   const z=body.position.z-paw.position.z
   const y=body.position.y-.207-paw.position.y
   leg.position.y=paw.position.y+y*.5
   leg.position.z=paw.position.z+z*.5
   leg.rotation.x=Math.atan2(z,y)
   leg.scale.y=.5*Math.hypot(z,y)+.035
  }
  return 0
 }
}
