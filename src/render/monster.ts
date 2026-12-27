import * as T from 'three'
import type {Region} from '../world/terrain.ts'
import {group,shape} from './toys.ts'
import {finishMesh} from './finishes.ts'
import {anatomy,groundForms,airForms} from './anatomy.ts'
import {casting,form} from './monster-sculpt.ts'
import {species,chiefs,stone,dragon,hare,sides,gold,ivory} from './monster-species.ts'
import {guardianHide} from './monster-hide.ts'
import {mask,crown,gaze} from './monster-mask.ts'
import {armour,fist,tail} from './monster-body.ts'
import {wing} from './monster-wings.ts'

const {sin,cos}=Math
// One pair per island, walking frequency and air stroke frequency (rad/s).
const rhythm={moon:[3.5,5],home:[6,11],lava:[4,7],sky:[5,3],ice:[5.6,4],
 amazon:[7,19],deep:[3.8,5],desert:[8,16],squirrel:[6.6,8]} as const

// The encounter owns damage and loot. The rig receives a visual cue using
// its last sampled scene time (shared online, session-local offline).
const reactions=new WeakMap<T.Group,()=>void>()
export function braceMonster(model:T.Group){reactions.get(model)?.()}

export function monster(model:T.Group,id:Region,variant:number,tempo=1,tier?:'normal'|'heavy'|'chief'){
 const air=variant===1,chief=variant===2,heavy=tier==='heavy'&&id!=='home'
 const entry=species(id,variant,heavy)
 const [kind,c,a,d]=entry
 const [pace,beat]=rhythm[id]
 const rock=stone(kind),drake=dragon(kind),flat=kind==='ray',whale=kind==='whale'
 const insect=kind==='glass'||kind==='wasp',frog=kind==='frog'
 const body=group(model)
 body.name='monster-body'
 const h=flat?.178:air?.347:whale?.381:rock?.434:.427
 const w=flat?.634:air?.361:rock?.607:whale||frog||kind==='moss'?.589:.469
 const depth=flat?.655:whale?.743:drake?.548:.492
 const volume=chief?form(chiefs[id]):anatomy((air?airForms:groundForms)[id])
 const torso=heavy?casting(body,kind,'hide',p=>guardianHide(p,entry)):shape(body,volume,c,0,0,0,w,h,depth)
 torso.name='torso'
 if(!heavy)finishMesh(torso,id==='lava'?'coal':id==='ice'||id==='deep'?'glaze':air?'feather':'fur')
 casting(body,kind,'armour',p=>armour(p,entry,air))
 const head=group(body,0,flat?.037:whale?.081:air?.176:rock?.288:chief?.371:.303,
  flat?.373:whale?.543:drake?.362:air?.257:.236)
 head.name='monster-head'
 const size=flat?.88:air?kind==='owl'?1:.851:whale?1.146:frog?1.155:1
 head.scale.set(size,size*(flat?.718:whale?.82:1),size)
 casting(head,kind,'mask',p=>mask(p,entry))
 const eyes=casting(head,kind,'eyes',p=>gaze(p,entry))
 eyes.position.y=frog?.163:.027
 if(chief){
  const circlet=casting(head,'royal','circlet',crown)
  const ears=hare(kind)
  circlet.position.set(0,ears?.306:frog?.263:.359,ears?.192:.042)
  circlet.rotation.set(.082,0,ears?.194:-.084)
  circlet.scale.setScalar(ears?.64:frog?.831:1)
 }
 const plume=air?null:casting(body,kind,'tail',p=>tail(p,entry))
 if(plume)plume.position.set(0,-.018,-depth*.78)
 const wings=air||drake?sides.map(s=>{
  const m=casting(body,kind,'wing-'+(s>0?'r':'l'),p=>wing(p,s,entry))
  m.position.set(s*(flat?.374:drake?.347:.248),drake?.183:.053,drake?-.18:-.034)
  return {m,s}
 }):[]
 const hands=air?[]:sides.map(s=>{
  const m=casting(body,kind,'hand-'+(s>0?'r':'l'),p=>fist(p,s,entry))
  m.position.set((rock?.629:whale?.541:w*.893)*s,rock?.115:whale?-.052:.019,rock?.053:whale?.178:.196)
  return {m,s}
 })
 const impact=casting(body,'contact','impact',p=>{
  for(const s of sides){
   p.star(gold,s*.361,.178,0,.136)
   p.star(ivory,s*.506,.021,0,.067)
  }
 })
 impact.position.set(0,.12,.829)
 impact.visible=false
 let last=0,start=-Infinity
 reactions.set(model,()=>{start=last})
 const contact=.53/2.1
 function react(t:number,phase:number){
  last=t
  const age=t-start
  const smooth=(a:number,b:number)=>T.MathUtils.smoothstep(age,a,b)
  const tell=smooth(0,.17)*(1-smooth(.19,contact+.035))
  const hit=smooth(contact-.016,contact+.077)*(1-smooth(.36,.62))
  const settle=smooth(.41,.55)*(1-smooth(.55,.74))
  const blink=T.MathUtils.smoothstep(cos(phase*2.93),.986,1)
  eyes.scale.y=1-.9*Math.max(blink,hit)
  impact.visible=age>=contact&&age<.52
  if(impact.visible){
   impact.scale.setScalar(.45+.81*smooth(contact,.34)-1.26*smooth(.34,.52))
   impact.position.y=.13+.19*smooth(contact,.52)
  }
  const recoil=rock?.114:air?.266:.184
  body.position.z=.072*tell-recoil*hit+.036*settle
  const watch=phase*2.1+t*1.46
  head.rotation.y=(kind==='owl'?.46:rock?.072:.146)*sin(watch)
  head.rotation.z=(rock?.031:.078)*cos(watch-.23)-.093*hit
  head.rotation.x=(flat?-.229:-.06)+.043*sin(watch*1.37)+.18*tell-.21*hit+.057*settle
  // Flight feathers flex on the upstroke. Beetles scull, rays glide and
  // grounded dragons open their mantles again as the recoil subsides.
  const cycle=t*(drake?id==='sky'?5.75:5.33:beat)+phase
  const flap=sin(cycle+.17*sin(cycle))*(1-.68*hit)
  const glide=flat?.21:insect?.45:drake?.248:kind==='owl'?.432:.538
  for(const {m,s} of wings){
   m.rotation.z=s*((drake?.335:.135)+glide*flap+.23*tell-.14*hit+.116*settle)
   m.rotation.y=s*((insect?.46:flat?.04:.14)*cos(cycle-.46)+.15*hit)
   m.rotation.x=(flat?.14:.142)*sin(cycle-1.14)
  }
  return {tell,hit,settle,flap,cycle}
 }
 if(air)return (t:number,phase:number)=>{
  const {tell,hit,settle,flap,cycle}=react(t,phase)
  body.rotation.x=.072*sin(cycle-.65)+.21*tell-.31*hit+.083*settle
  body.rotation.z=.081*sin(phase*2.4)+.104*hit
  return 1.49+.18*sin(phase*3)-.041*flap-.091*tell+.144*hit-.024*settle
 }
 const stance=rock?.325:whale||frog?.34:kind==='ram'?.177:.236
 const feet=sides.map(s=>{
  const paw=shape(model,form('claw'),rock?d:drake?c:a,s*stance,.128,0,stance*.648,.128,id==='ice'||hare(kind)?.286:.208)
  paw.name='monster-paw'
  finishMesh(paw,rock?'coal':'fur')
  const leg=shape(model,form('claw'),c,s*stance,.24,0,stance*.472,.13,.121)
  return {paw,leg,s}
 })
 const spring=hare(kind)||frog||kind==='ram'||kind==='hazel'
 const lift=whale?.044:spring?.154:rock?.083:.106
 const reach=Math.min(.236,1.34/(pace+.55))
 return (t:number,phase:number)=>{
  const {tell,hit,settle}=react(t,phase)
  const cycle=t*pace*(chief?.866:1)*tempo+phase
  const stride=1-.57*tell-.83*hit
  const shift=cos(cycle)*stride,push=sin(cycle)*stride
  body.position.y=.614+.042*shift*shift+(spring?.085:0)*Math.max(0,push)+.085*hit-.023*tell
  body.position.x=-(rock?.084:.052)*shift
  body.rotation.z=.089*shift+.067*hit
  body.rotation.x=.046*sin(2*cycle)-.062*Math.max(0,push)+.085*tell-.226*hit+.064*settle
  for(const {m,s} of hands){
   m.rotation.x=(rock?.527:.38)*s*push-.47*tell+.629*hit-.143*settle
   m.rotation.z=s*((whale?.18:.086)*sin(cycle+.46)+.109+.35*tell+.31*hit)
   m.rotation.y=-s*(.115+.193*shift)
  }
  if(plume){
   plume.rotation.y=(drake?.456:whale?.084:.277)*sin(cycle-.761)+.21*hit
   plume.rotation.x=(whale?.386:.101)*cos(cycle-.386)+.193*tell
  }
  for(const {paw,leg,s} of feet){
   const up=Math.max(0,s*shift)
   paw.position.z=.053+s*reach*push
   paw.position.y=.128+lift*up*up
   // Place each ankle between a planted sole and a rolling hip.
   const x=body.position.x*.7,z=body.position.z-paw.position.z
   const y=body.position.y-.207-paw.position.y
   leg.position.set(paw.position.x+x*.5,paw.position.y+y*.5,paw.position.z+z*.5)
   leg.rotation.set(Math.atan2(z,y),0,-Math.atan2(x,y))
   leg.scale.y=.5*Math.hypot(x,y,z)+.035
  }
  return 0
 }
}
