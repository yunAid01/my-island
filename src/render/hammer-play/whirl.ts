import * as T from 'three'
import {contact,whirlDelay,whirlFull} from '../../world/monsters/toy-hammer.ts'
import {topOf} from './crush.ts'
import {headHalf,windArc,type malletModel,type pangEffects} from './models.ts'

const {smoothstep,lerp,clamp}=T.MathUtils
type Parts={body:T.Group,arms:T.Group[],legs:T.Group[],tool:ReturnType<typeof malletModel>,fx:ReturnType<typeof pangEffects>}
const span=whirlFull-whirlDelay,stages=3,stageSize=.4
const down=new T.Vector3(0,-1,0),grip=new T.Vector3(),aim=new T.Vector3(),turn=new T.Euler(0,0,0,'YXZ')
export const whirlLevel=(held:number)=>clamp((held-whirlDelay)/span,0,1)
/** The head swells in three clear pops, each settling before the next. */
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
const reachUp=(size:number)=>1.5+.5*(size-1)
// Both mittens close on one grip in front of the chest, wherever the body leans.
function hold({body,arms}:Parts,y:number,z:number){
 arms.forEach((arm,i)=>{
  const s=i?1:-1
  arm.position.set(s*.3,y-.09,z-.31)
  aim.set(s*.05,y+(i?.05:-.03),z).sub(arm.position).normalize()
  arm.quaternion.setFromUnitVectors(down,aim)
 })
 body.updateMatrix()
 return grip.set(0,y,z).applyMatrix4(body.matrix)
}
function place({tool}:Parts,at:T.Vector3,yaw:number,pitch:number,length:number,size:number,press=1){
 tool.mallet.visible=true
 tool.mallet.position.copy(at)
 tool.mallet.quaternion.setFromEuler(turn.set(pitch,yaw,0,'YXZ'))
 tool.handle.scale.set(.75+.25*size,length,.75+.25*size)
 tool.head.position.y=length
 const bulge=size*(1.5-.5*press)
 tool.head.scale.set(bulge,bulge,size*press)
}

export function whirlPose(parts:Parts,held:number){
 const {body,legs,fx}=parts,level=whirlLevel(held),size=whirlSize(held)
 const yaw=whirlTurn(held),ease=smoothstep(held,0,.25),beat=yaw*2
 // The heavier the hammer, the further the body leans out against it.
 body.position.set(0,.03*Math.abs(Math.sin(beat)),0)
 body.quaternion.setFromEuler(turn.set(-(.07+.17*level)*ease,yaw,.035*level*Math.sin(held*11),'YXZ'))
 legs.forEach((leg,i)=>leg.rotation.set((.16+.2*level)*Math.sin(beat+i*Math.PI),0,(i?1:-1)*(.07+.13*level)))
 // Steep and long enough for the head to pass above a friend standing close.
 const pitch=lerp(.13,.19,level),length=reachUp(size)
 const at=hold(parts,1.04,.68)
 place(parts,at,yaw,pitch,length,size*(1+(level===1?.035*Math.sin(held*24):0)))
 // Wind ribbon behind the head, dust at the heels as each stage pops.
 const radius=Math.hypot(at.x,at.z)+Math.sin(pitch)*length
 fx.trail.visible=level>.04
 fx.trail.position.set(0,at.y+Math.cos(pitch)*length,0)
 fx.trail.rotation.y=yaw-Math.PI/2-windArc-.3*size/radius
 fx.trail.scale.set(radius,.7+size,radius)
 const pop=(held-whirlDelay)/span*stages,u=(Math.min(pop,stages)%1+(pop>stages?pop-stages:0))*span/stages
 if(pop>=1&&(u<.3||pop>=stages)){
  const v=pop>=stages?(held*2.6)%1:u/.3
  fx.puffs.visible=true
  fx.puffs.position.set(0,-.3*v*v,0);fx.puffs.rotation.y=held*3
  fx.puffs.scale.set(.6+.7*v,1.2,.6+.7*v)
 }
 if(level===1){
  fx.burst.visible=true
  fx.burst.position.copy(fx.trail.position);fx.burst.position.y+=.1
  fx.burst.rotation.y=-held*4;fx.burst.scale.setScalar(.85+.12*Math.sin(held*15))
 }
}

/** One last turn, a leap, the slam at `contact`, then the weight comes off. */
export function slamPose(parts:Parts,age:number,power:number,reach:number){
 const {body,legs,fx}=parts,size=strikeSize(power),after=age-contact
 const leap=clamp(age/contact,0,1),back=smoothstep(age,.02,.17)*(1-smoothstep(age,.2,contact)),land=smoothstep(age,.22,contact+.03)
 const recover=smoothstep(age,.66,.95),hit=land*(1-recover)
 // Stand off far enough that the head, not the handle, meets the friend.
 const step=clamp(reach-1.95,-1.4,0)*smoothstep(age,.03,.28)*(1-recover)
 const knee=.09*hit*Math.exp(-7*Math.max(0,after))
 body.position.set(0,(.42+.3*power)*Math.sin(Math.PI*leap)-knee,step)
 const yaw=-Math.PI*2*(1-smoothstep(age,0,.17))
 body.quaternion.setFromEuler(turn.set(-.42*back+.2*hit,yaw,0,'YXZ'))
 legs.forEach((leg,i)=>leg.rotation.set((i?-.62:.5)*Math.sin(Math.PI*leap)+(i?-.2:.24)*hit,0,(i?1:-1)*.14*hit))
 const at=hold(parts,1.04,.68)
 // The bellows stay pressed under the weight and only fill again on the way up.
 const press=after<0?1:1-(.44-.12*Math.exp(-9*after)*Math.cos(30*after))*(1-Math.exp(-40*after))*(1-recover)
 const far=Math.max(.72,reach-at.z),height=topOf(power,Math.max(.06,after))+headHalf*size*press
 const flat=Math.PI/2-Math.atan2(height-at.y,far)
 const raised=lerp(.19,-.22,smoothstep(age,0,.17)),swing=lerp(raised,flat,land**1.3)
 const length=lerp(reachUp(size),Math.hypot(far,height-at.y),land)
 // Rising, it swings back up and shrinks to nothing in the mittens.
 const away=smoothstep(age,.8,.99)
 place(parts,at,yaw,lerp(swing,.25,recover),lerp(length,.8,recover),lerp(size,.95,recover)*(1-away)+.001,press)
 parts.tool.handle.scale.multiplyScalar(1-away+.001)
 if(after<0||after>.6)return
 const out=1-Math.exp(-7*after),fade=1-smoothstep(after,.2,.6),wide=(.75+.85*power)
 for(const g of [fx.puffs,fx.wave,fx.burst,fx.spikes]){g.visible=true;g.position.set(0,.05,Math.max(reach,.72))}
 fx.puffs.position.y=.35*Math.sin(Math.PI*Math.min(1,after/.45))-.6*smoothstep(after,.3,.6)
 fx.puffs.rotation.y=0;fx.puffs.scale.set(wide*(.6+out),1.25*wide,wide*(.6+out))
 fx.wave.scale.set(wide*(.4+1.7*out),fade+.01,wide*(.4+1.7*out))
 fx.burst.rotation.y=after*2;fx.burst.position.y=.3+2.2*after-3*after*after
 fx.burst.scale.setScalar(wide*(.6+1.1*out)*fade+.001)
 fx.spikes.visible=after<.2
 fx.spikes.scale.setScalar(wide*(.8+3*after)*(1-smoothstep(after,.11,.2))+.001)
}
