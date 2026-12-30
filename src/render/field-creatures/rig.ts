import type * as T from 'three'
import type {FieldSpecies} from '../../world/monsters/field-species.ts'
import {group} from '../pets/toys.ts'
import {casting} from '../monsters/monster-sculpt.ts'
import {sides,ivory,gold} from '../monsters/monster-species.ts'
import {shapeOf} from './profiles.ts'
import {skull,eyes} from './head.ts'
import {trunk,train} from './mantle.ts'
import {spread} from './flight.ts'
import {steps} from './steps.ts'

const {sin,cos}=Math
export function speciesRig(model:T.Group,k:FieldSpecies,air:boolean){
 const m=shapeOf(k),{w,len,y,neck,rate,c,a,d}=m
 const body=group(model)
 body.name='monster-body'
 const shell=k==='crab'||k==='hermit',arms=shell||k==='mantis'||k==='morel'||k==='lunar'
 const tendril=k==='jelly'||k==='squid',ring=k==='orbit'
 const rough=tendril||shell||k==='comet'||k==='angler'?.49:.83
 casting(body,k,'hide',p=>trunk(p,m),rough).name='torso'
 const head=group(body,0,neck,ring?.107:k==='morel'?.182:len*.797)
 head.scale.setScalar(k==='angler'||ring||shell?1.09:k==='morel'?1.18:1.255)
 head.name='monster-head'
 casting(head,k,'mask',p=>skull(p,m),rough)
 const gaze=casting(head,k,'eyes',p=>eyes(p,m),.26)
 const trainable=!tendril&&!ring&&k!=='cobra'&&k!=='morel'&&k!=='lunar'&&k!=='hermit'
 const tail=trainable?casting(body,k,'tail',p=>train(p,m),rough):null
 if(tail)tail.position.z=-len*.741
 const jointed=air||arms?sides.map(s=>{
  const part=casting(body,k,(air?'wing-':'hand-')+(s>0?'r':'l'),p=>{
   if(air)return spread(p,m,s)
   if(shell){
    p.stroke(d,[[0,0,0,.066],[s*.177,-.048,.159,.058],[s*.181,.076,.358,.083]])
    for(const j of sides)p.stroke(c,[[s*.181,.076,.327,.107],[s*(.187+j*.106),.092,.474,.073],[s*.181,.151,.612,.028]],ivory)
   }else if(k==='mantis'){
    p.stroke(d,[[0,0,0,.061],[s*.217,-.119,.054,.052],[s*.26,.179,.278,.067],[s*.271,.394,.382,.038],[s*.259,.149,.426,.021]],a)
    for(let j=0;j<4;j++)p.part('crystal',ivory,s*.263,.184+j*.047,.291+j*.021,.016,.056,.016,0,1.8)
   }else{
    p.stroke(d,[[0,0,0,.074],[s*.171,-.112,0,.063],[s*.222,-.336,.149,.046]],c)
    p.part(k==='lunar'?'crystal':'claw',a,s*.222,-.311,.127,.091,.139,.104)
   }
  },rough)
  part.position.set(ring||tendril?0:s*w*.708,air?.009:k==='mantis'?.191:.034,air?0:len*.361)
  return {s,part}
 }):[]
 const feet=air?null:steps(model,m)
 const impact=casting(body,'contact','impact',p=>{
  for(const s of sides){p.star(gold,s*.361,.178,0,.136);p.star(ivory,s*.506,.021,0,.067)}
 })
 impact.position.set(0,.118,.829)
 impact.visible=false
 let last=0,start=-Infinity
 return {brace:()=>{start=last},pose:(time:number,phase:number)=>{
  last=time
  const t=time*rate+phase,age=time-start
  const hit=Math.max(0,1-Math.abs(age-.338)/.171)
  const tell=Math.max(0,1-Math.abs(age-.136)/.127)
  impact.visible=age>.25&&age<.49
  impact.scale.setScalar(.32+.73*hit)
  gaze.scale.y=1-.91*Math.max(hit,Math.max(0,cos(time*2.32+phase))**96)
  body.position.set(.025*sin(t),y+(air?0:.028*sin(t)**2)+.041*hit,.046*tell-.121*hit)
  body.rotation.x=.033*cos(t)-.123*hit
  body.rotation.z=(air?.092:.039)*sin(phase*1.94)
  head.rotation.set(-.094+.054*sin(3*time+phase),.159*sin(1.75*time+phase),0)
  if(tail){
   tail.rotation.y=(k==='comet'?.53:.282)*sin(t-.42)
   tail.rotation.x=.105*cos(t-.891)
  }
  for(const {part,s} of jointed){
   part.rotation.x=ring?s*.32*sin(t):air?.084*sin(t-.6):.237*cos(t)*s+.25*hit
   part.rotation.z=s*(ring?.39*cos(t):tendril?.21*sin(t):air?.048+.452*sin(t):.117+.151*sin(t))
   part.rotation.y=ring?t*s:s*.112*cos(t)
  }
  feet?.(t)
  return air?1.448+.148*sin(phase*3)-.032*sin(t)+.099*hit:0
 }}
}
