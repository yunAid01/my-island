import * as T from 'three'
import {whirlDelay,whirlFull,whirlStages as stages} from '../../world/monsters/toy-hammer.ts'
import {hold,place,pose,reachOver,type Parts} from './grip.ts'
import {windArc} from './models.ts'
import type {Style} from './styles.ts'

const {smoothstep,clamp}=T.MathUtils
const span=whirlFull-whirlDelay,stageSize=.5
export const whirlLevel=(held:number)=>clamp((held-whirlDelay)/span,0,1)
/** The head swells in clear pops, each settling before the next. */
export function whirlSize(held:number){
 let size=1
 for(let i=1;i<=stages;i++){
  const u=held-whirlDelay-span*i/stages
  if(u>=0)size+=stageSize*(1-Math.exp(-9*u)*Math.cos(19*u))
 }
 return size
}
export const strikeSize=(power:number)=>1+stageSize*Math.floor(power*stages+.001)
/** Slow and heavy at first, a blur by the last stage. */
export function whirlTurn(held:number){
 const u=Math.max(0,held-whirlDelay),grown=Math.min(u,span)
 return 5*u+6*grown*grown/span+12*(u-grown)
}

export function whirlPose(parts:Parts,style:Style,held:number){
 const {body,legs,fx}=parts,level=whirlLevel(held),size=whirlSize(held)*(level===1?1+.03*Math.sin(held*24):1)
 const s=style.whirl({held,turn:whirlTurn(held),level,ease:smoothstep(held,0,.25)})
 body.position.set(0,s.y,0)
 pose(body,s.lean,s.yaw,s.roll)
 legs.forEach((leg,i)=>{const [back,out]=s.legs[i]!;leg.rotation.set(back,0,(i?1:-1)*out)})
 const at=hold(parts),length=reachOver(size,at.y,s.y,s.pitch,s.tilt)
 place(parts,at,{...s,length,size})
 // Wind ribbon behind the head of whoever spins, dust at the heels at each pop.
 const radius=Math.hypot(at.x,at.z)+Math.sin(s.pitch)*length,high=at.y+Math.cos(s.pitch)*Math.cos(s.tilt)*length
 fx.trail.visible=!!s.trail&&level>.02
 fx.trail.position.set(0,high,0)
 fx.trail.rotation.y=s.yaw-Math.PI/2-windArc-.3*size/radius
 fx.trail.scale.set(radius,.7+size,radius)
 const pop=(held-whirlDelay)/span*stages,u=(Math.min(pop,stages)%1+(pop>stages?pop-stages:0))*span/stages
 if(pop>=1&&(u<.3||pop>=stages)){
  const v=pop>=stages?(held*2.6)%1:u/.3,wide=.6+.7*v+.12*size
  fx.puffs.visible=true
  fx.puffs.position.set(0,-.3*v*v,0);fx.puffs.rotation.y=held*3
  fx.puffs.scale.set(wide,1.2,wide)
 }
 // The island's own bits circle the head once it has grown a little.
 const near=fx.early?smoothstep(level,.01,.12):smoothstep(level,.2,.45)
 if(near>0){
  fx.burst.visible=true
  fx.burst.position.copy(parts.tool.head.position).applyQuaternion(parts.tool.mallet.quaternion).add(at)
  fx.burst.rotation.y=-held*4;fx.burst.scale.setScalar(near*(.5+.32*size+.06*Math.sin(held*15)))
 }
}
