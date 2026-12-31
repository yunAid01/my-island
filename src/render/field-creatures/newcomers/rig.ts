import type * as T from 'three'
import type {Newcomer} from '../../../world/monsters/roster.ts'
import {group} from '../../pets/toys.ts'
import {casting} from '../../monsters/monster-sculpt.ts'
import {gold,ivory,sides} from '../../monsters/monster-species.ts'
import type {Plan} from './kit.ts'
import {lava} from './lava.ts'
import {sky} from './sky.ts'
import {ice} from './ice.ts'
import {amazon} from './amazon.ts'
import {deep} from './deep.ts'
import {desert} from './desert.ts'
import {squirrel} from './squirrel.ts'
import {moon} from './moon.ts'
import {heights} from './more/heights.ts'
import {wilds} from './more/wilds.ts'
import {depths} from './more/depths.ts'
import {woods} from './more/woods.ts'

const {sin,cos,max}=Math
export const plans:Record<Newcomer,Plan>={...lava,...sky,...ice,...amazon,...deep,...desert,...squirrel,...moon,...heights,...wilds,...depths,...woods}
export function newcomerRig(model:T.Group,kind:Newcomer){
 const m=plans[kind],{air=false,y,rate}=m,rough=m.rough??.83,key='new-'+kind
 const body=group(model);body.name='monster-body'
 casting(body,key,'hide',m.torso,rough).name='torso'
 const head=group(body,...m.head.at);head.name='monster-head';head.scale.setScalar(m.head.scale??1)
 casting(head,key,'mask',m.head.draw,rough)
 const gaze=casting(head,key,'eyes',m.head.eyes,.26)
 // The lids close about the middle of the eyes, wherever they sit on the head.
 gaze.geometry.computeBoundingBox()
 const lid=(gaze.geometry.boundingBox!.min.y+gaze.geometry.boundingBox!.max.y)/2
 const joints=m.joints.map((j,i)=>{
  const part=casting(j.on==='ground'?model:j.on==='head'?head:body,key,j.name,j.draw,j.rough??rough);part.position.set(...j.at)
  let base=j.at[1]
  if(j.on==='ground'){part.geometry.computeBoundingBox();base=part.position.y=-part.geometry.boundingBox!.min.y+j.at[1]}
  return {part,base,s:j.s??1,i,...j}
 })
 const impact=casting(body,'contact','impact',p=>{for(const s of sides){p.star(gold,s*.361,.178,0,.136);p.star(ivory,s*.506,.021,0,.067)}})
 impact.position.set(0,.118,.829);impact.visible=false
 let last=0,start=-Infinity
 return {brace:()=>{start=last},pose:(time:number,phase:number)=>{
  last=time
  const t=time*rate+phase,age=time-start,hit=max(0,1-Math.abs(age-.338)/.171),tell=max(0,1-Math.abs(age-.136)/.127)
  impact.visible=age>.25&&age<.49;impact.scale.setScalar(.32+.73*hit)
  const shut=.91*max(hit,max(0,cos(time*2.32+phase))**96);gaze.scale.y=1-shut;gaze.position.y=lid*shut
  body.position.set((m.sway??.025)*sin(t),y+(air?0:.026*sin(t)**2)+.041*hit,.046*tell-.121*hit)
  body.rotation.x=.033*cos(t)-.123*hit;body.rotation.z=(air?.092:.039)*sin(phase*1.94)
  head.rotation.set(-.05+.054*sin(3*time+phase),.159*sin(1.75*time+phase),0)
  for(const {part,move,s,sign=1,at,base,i} of joints){
   if(move==='leg'){
    const lift=max(0,sin(t)*sign)
    part.position.y=base+lift*.08;part.position.z=at[2]+cos(t)*sign*.09;part.rotation.x=-.18*lift
   }else if(move==='arm'){part.rotation.x=.24*cos(t)*s-.5*tell+.3*hit;part.rotation.z=s*(.06+.12*sin(t*.8)+.35*tell)}
   else if(move==='wing'){part.rotation.z=s*(.08+.46*sin(t+i*.12));part.rotation.y=s*.12*cos(t);part.rotation.x=.08*sin(t-.6)}
   else if(move==='tail'){part.rotation.y=.26*sin(t-.42);part.rotation.x=s*(.1*cos(t-.89)-.3*tell+.2*hit)}
   else if(move==='trunk'){part.rotation.x=.1*sin(time*1.7+phase)-.7*tell;part.rotation.y=.16*sin(time*1.3+phase)}
   else if(move==='jaw')part.rotation.x=-.12-.14*max(0,sin(time*2.1+phase))-.55*tell+.1*hit
   else if(move==='sweep')part.rotation.y=.15*sin(t*.9+i*1.3)+s*.12*tell
   else if(move==='spin')part.rotation.y=time*3.1+phase
   else if(move==='roll')part.rotation.x=time*2.6+phase
  }
  return air?1.448+.148*sin(phase*3)-.032*sin(t)+.099*hit:0
 }}
}
