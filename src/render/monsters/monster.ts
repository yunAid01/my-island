import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import type {fieldMonster} from '../../world/monsters/field-monsters.ts'
import type {Newcomer,Wild} from '../../world/monsters/roster.ts'
import {group} from '../pets/toys.ts'
import {casting} from './monster-sculpt.ts'
import {species,stone,dragon,hare,sides,gold,ivory} from './monster-species.ts'
import {bodies,hide,guardianHide} from './monster-hide.ts'
import {frames,quadruped,finned,furred,plated} from './monster-frame.ts'
import {mask,crown,gaze} from './monster-mask.ts'
import {armour} from './monster-body.ts'
import {fist,tail,flukes} from './monster-limbs.ts'
import {wing} from './monster-wings.ts'
import {speciesRig} from '../field-creatures/rig.ts'
import {stride} from './monster-stride.ts'

const {sin,cos}=Math
const rhythm={moon:[3.5,5],home:[6,11],lava:[4,7],sky:[5,3],ice:[5.6,4],
 amazon:[7,19],deep:[3.8,5],desert:[8,16],squirrel:[6.6,8]} as const

// Damage belongs to the encounter. Reactions use its last sampled scene clock.
const reactions=new WeakMap<T.Group,()=>void>()
export function braceMonster(model:T.Group){reactions.get(model)?.()}

// The kinds that came later are fetched when an island first needs them; until then their place stays empty.
let arrivals:typeof import('../field-creatures/newcomers/rig.ts')|undefined,coming:Promise<void>|undefined
export const newcomersReady=()=>coming??=import('../field-creatures/newcomers/rig.ts').then(m=>{arrivals=m},()=>{coming=undefined})
function newcomer(model:T.Group,kind:Newcomer,air:boolean){
 let pose:((t:number,phase:number)=>number)|undefined,asked=-Infinity
 return (t:number,phase:number)=>{
  if(!pose){
   if(!arrivals){if(!(t-asked<5)){asked=t;void newcomersReady()}return air?1.448:0}
   const rig=arrivals.newcomerRig(model,kind);reactions.set(model,rig.brace);pose=rig.pose
  }
  return pose(t,phase)
 }
}
export function fieldRig(model:T.Group,id:Region,rank:Pick<Wild,'variant'|'tempo'|'tier'|'species'|'kind'>){
 if(rank.kind)return newcomer(model,rank.kind,rank.variant===1)
 if(!rank.species)return monster(model,id,rank.variant,rank.tempo,rank.tier)
 const rig=speciesRig(model,rank.species,rank.variant===1)
 reactions.set(model,rig.brace)
 return rig.pose
}

export function monster(model:T.Group,id:Region,variant:number,tempo=1,tier?:ReturnType<typeof fieldMonster>['tier']){
 const air=variant===1,chief=variant===2
 const entry=species(id,variant,tier==='heavy')
 const [kind,c,,d]=entry,[pace,beat]=rhythm[id]
 const rock=stone(kind),drake=dragon(kind),ray=kind==='ray',whale=kind==='whale'
 const insect=kind==='glass'||kind==='wasp',frog=kind==='frog',swim=finned(kind)
 const [height,neck,snout,scale]=frames[kind]
 const rough=rock?.88:swim||frog||plated(kind)?.57:id==='ice'?.69:furred(kind)?.94:.76
 const body=group(model)
 body.name='monster-body'
 const profile=kind==='spring'?'hare':kind==='finch'?'maple':kind
 const torso=casting(body,kind,'hide',p=>{
  if(profile in bodies){
   const rings=bodies[profile as keyof typeof bodies]
   hide(p,rings,c,rock||plated(kind)||insect?d:ivory,rock?.42:plated(kind)?.64:.92)
  }else guardianHide(p,entry)
  armour(p,entry,air)
 },rough)
 torso.name='torso'
 const head=group(body,0,neck,snout)
 head.name='monster-head'
 head.scale.setScalar(scale*(rock?1.12:swim||ray||frog?1.04:1.154))
 casting(head,kind,'mask',p=>mask(p,entry),rough)
 const eyes=casting(head,kind,'eyes',p=>gaze(p,entry),.26)
 eyes.position.y=frog?.156:ray?.069:.012
 if(chief){
  const circlet=casting(head,kind,'circlet',p=>crown(p,entry),.34)
  circlet.position.set(0,frog?.23:whale?.28:.295,.043)
 }
 const plume=air?null:casting(body,kind,'tail',p=>tail(p,entry),rough)
 const fluke=plume&&whale?casting(body,kind,'fluke',p=>flukes(p,entry),rough):null
 if(fluke&&plume){plume.add(fluke);fluke.position.set(0,.21,-.495)}
 if(plume)plume.position.set(0,0,whale?-.69:drake?-.55:quadruped(kind)?-.5:kind==='dune'?-.49:-.34)
 const wings=air||drake?sides.map(s=>{
  const m=casting(body,kind,'wing-'+(s>0?'r':'l'),p=>wing(p,s,entry),insect?.31:.74)
  m.position.set(s*(ray?.38:drake?.24:insect?.115:kind==='horse'?.105:.185),drake?.18:.041,drake?-.075:-.034)
  return {m,s}
 }):[]
 const hands=air||quadruped(kind)?[]:sides.map(s=>{
  const m=casting(body,kind,'hand-'+(s>0?'r':'l'),p=>fist(p,s,entry),rough)
  m.position.set((rock?frames[kind][4]*1.91:swim?frames[kind][4]*1.28:drake?.28:.305)*s,
   rock?.108:swim?-.021:.052,plated(kind)?.34:rock?.08:.17)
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
 const feet=air?undefined:stride(model,body,entry)
 const spring=hare(kind)||frog||kind==='hazel'
 const anchored=plated(kind)||frog||swim
 return (t:number,phase:number)=>{
  last=t
  const age=t-start
  const smooth=(a:number,b:number)=>T.MathUtils.smoothstep(age,a,b)
  const tell=smooth(0,.17)*(1-smooth(.19,contact+.035))
  const hit=smooth(contact-.016,contact+.077)*(1-smooth(.36,.62))
  const settle=smooth(.41,.55)*(1-smooth(.55,.74))
  eyes.scale.y=1-.9*Math.max(T.MathUtils.smoothstep(cos(phase*2.93),.986,1),hit)
  impact.visible=age>=contact&&age<.52
  if(impact.visible){
   impact.scale.setScalar(.45+.81*smooth(contact,.34)-1.26*smooth(.34,.52))
   impact.position.y=.13+.19*smooth(contact,.52)
  }
  body.position.z=.072*tell-(rock?.114:air?.266:.154)*hit+.036*settle
  const watch=phase*2.1+t*1.46
  head.rotation.y=(kind==='owl'?.46:rock||swim||ray?.052:.146)*sin(watch)
  head.rotation.z=(rock||swim?.031:.078)*cos(watch-.23)-.093*hit
  head.rotation.x=-.094+.043*sin(watch*1.37)+.18*tell-.21*hit+.057*settle
  const cycle=t*(drake?5.33:beat)+phase
  const flap=sin(cycle+.17*sin(cycle))*(1-.68*hit)
  const glide=ray?.21:insect?.45:drake?.248:kind==='owl'?.432:.538
  for(const {m,s} of wings){
   m.rotation.z=s*((drake?.335:.135)+glide*flap+.23*tell-.14*hit+.116*settle)
   m.rotation.y=s*((insect?.46:ray?.04:.14)*cos(cycle-.46)+.15*hit)
   m.rotation.x=.142*sin(cycle-1.14)
  }
  if(air){
   body.rotation.x=.072*sin(cycle-.65)+.21*tell-.31*hit+.083*settle
   body.rotation.z=.081*sin(phase*2.4)+.104*hit
   return 1.49+.18*sin(phase*3)-.041*flap-.091*tell+.144*hit-.024*settle
  }
  const step=t*pace*(chief?.866:1)*tempo+phase,weight=1-.57*tell-.83*hit
  const shift=cos(step)*weight,push=sin(step)*weight
  body.position.y=height+(anchored?.016:.041)*shift*shift+(spring?.056:0)*Math.max(0,push)+.073*hit-.018*tell
  body.position.x=-(rock?.058:.024)*shift
  body.rotation.z=(anchored?.025:.057)*shift+.04*hit
  body.rotation.x=.032*sin(2*step)+.062*tell-(anchored?.077:.159)*hit+.044*settle
  for(const {m,s} of hands){
   m.rotation.x=(rock?.43:swim?.18:.32)*s*push-.25*tell+.39*hit-.12*settle
   m.rotation.z=s*((swim?.18:.071)*sin(step+.46)+.06+.2*tell+.22*hit)
   m.rotation.y=-s*(.075+.124*shift)
  }
  if(fluke)fluke.rotation.x=.32*sin(step-1.37)
  if(plume){
   plume.rotation.y=(drake?.39:whale?.084:kind==='dune'?.15:.238)*sin(step-.76)+.14*hit
   plume.rotation.x=(whale?.28:.095)*cos(step-.39)+.092*tell
  }
  feet?.(shift,push)
  return 0
 }
}
