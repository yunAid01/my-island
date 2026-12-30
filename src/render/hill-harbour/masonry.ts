import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {arch,brick,cream,trim} from '../grand-station/kit.ts'
import {pier} from '../../world/cruise/pier.ts'

export const oldBrick=0xc96a50,soot=0xa8503f
/** One span of the brick viaduct along local x: two half piers and the arch
 *  they carry, going down through the water into the sea bed. */
export function span(k:Joiner,width:number,half:number,radius:number,spring:number,floor=pier.bed){
 const w=width/2,s=new T.Shape()
 s.moveTo(-w,0);s.lineTo(-w,floor);s.lineTo(-radius,floor);s.lineTo(-radius,spring)
 s.absarc(0,spring,radius,Math.PI,0,true)
 s.lineTo(radius,floor);s.lineTo(w,floor);s.lineTo(w,0);s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:half*2,bevelEnabled:false,curveSegments:14})
 k.put(g,oldBrick,0,0,-half,undefined,.03);g.dispose()
 const leg=w-radius
 for(const side of [-1,1]){
  const z=side*(half+.03)
  k.within(0,0,z,{},()=>{
   arch(k,cream,0,spring,0,radius+.18,.42,15,oldBrick,.18)
   k.box(trim,0,-.62,0,width,.16,.2);k.box(cream,0,spring+radius+.24,.03*side,.62,.72,.26)
   // Quoins on the piers and a scatter of darker bricks.
   for(const e of [-1,1]){
    const x=e*(w-leg/2)
    k.box(trim,x,spring,0,leg+.14,.26,.24)
    for(let y=spring-1;y>floor&&y>pier.sea-1.2;y-=1.35)k.box(cream,x,y,0,leg+.06,.2,.14)
    for(let i=0;i<9;i++)k.box(i%3?soot:brick,x+(k.roll()-.5)*(leg-.6),-1+(spring-1.6)*k.roll()*1.1,0,.46,.17,.07)
   }
  })
 }
 // Cutwaters where the piers meet the sea.
 if(floor<pier.sea)for(const e of [-1,1])k.box(trim,e*(w-leg/2),pier.sea-.1,0,leg+.34,.9,half*2+.5)
}
/** Railing panels of teal iron with brass caps, along local x. */
export function railing(k:Joiner,from:number,to:number,z:number,y:number=pier.floor){
 const n=Math.max(1,Math.round((to-from)/2.1)),step=(to-from)/n,iron=0x2b6d68,brass=0xe3ae58
 for(let i=0;i<=n;i++){k.box(iron,from+i*step,y+.55,z,.12,1.1,.12);k.ball(brass,from+i*step,y+1.18,z,.1)}
 for(const [h,t] of [[1,.08],[.18,.06]] as const)k.box(iron,(from+to)/2,y+h,z,to-from,t,t)
 for(let i=0;i<n;i++){
  const x=from+(i+.5)*step
  // A hoop and two uprights in every panel.
  k.put(hoop,iron,x,y+.59,z);for(const e of [-1,1])k.box(iron,x+e*step*.36,y+.59,z,.045,.78,.045)
 }
}
const hoop=new T.TorusGeometry(.36,.028,4,16)
/** Oak planks across the way, held by stone kerbs. */
export function planks(k:Joiner,from:number,to:number,half:number,y:number=pier.floor){
 const n=Math.round((to-from)/.52),step=(to-from)/n,oak=[0xc9925c,0xbd8450,0xd3a06b]
 k.box(trim,(from+to)/2,y-.2,0,to-from,.24,half*2+.24)
 for(let i=0;i<n;i++)k.box(oak[Math.floor(k.roll()*3)]!,from+(i+.5)*step,y-.05,0,step-.035,.1,half*2-.34)
 for(const s of [-1,1])k.box(cream,(from+to)/2,y+.01,s*(half-.06),to-from,.2,.26)
}
