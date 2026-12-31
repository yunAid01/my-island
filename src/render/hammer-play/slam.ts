import * as T from 'three'
import {contact} from '../../world/monsters/toy-hammer.ts'
import {topOf} from './crush.ts'
import {hold,place,pose,reachOver,type Parts} from './grip.ts'
import {headHalf} from './forms.ts'
import type {Style} from './styles.ts'
import {strikeSize} from './whirl.ts'

const {smoothstep,lerp,clamp}=T.MathUtils
/** The island's last flourish, a leap, the slam at `contact`, then the weight comes off. */
export function slamPose(parts:Parts,{slam,burst}:Style,age:number,power:number,reach:number){
 const {body,legs,fx}=parts,size=strikeSize(power),after=age-contact
 const leap=clamp(age/contact,0,1),back=smoothstep(age,.02,.17)*(1-smoothstep(age,.2,contact)),land=smoothstep(age,.22,contact+.03)
 const recover=smoothstep(age,.66,.95),hit=land*(1-recover)
 // Stand off far enough that the head, not the handle, meets the friend.
 const step=clamp(reach-1.95-.2*Math.max(0,size-3),-1.9,0)*smoothstep(age,.03,.28)*(1-recover)
 const knee=.09*hit*Math.exp(-7*Math.max(0,after)),air=Math.abs(Math.sin(Math.PI*leap*slam.hops))
 body.position.set(0,(.42+(slam.leap-.25)*power)*air-knee,step)
 const yaw=-Math.PI*2*slam.turns*(1-smoothstep(age,0,slam.turns>1?.27:.17))
 pose(body,-.42*back+.2*hit,yaw,.3*Math.sign(slam.side)*back)
 legs.forEach((leg,i)=>leg.rotation.set((i?-.62:.5)*air+(i?-.2:.24)*hit,0,(i?1:-1)*.14*hit))
 const at=hold(parts)
 // The bellows stay pressed under the weight and only fill again on the way up.
 const press=after<0?1:1-(.44-.12*Math.exp(-9*after)*Math.cos(30*after))*(1-Math.exp(-40*after))*(1-recover)
 const far=Math.max(.72,reach-at.z),height=topOf(power,Math.max(.06,after))+headHalf*size*press
 const flat=Math.PI/2-Math.atan2(height-at.y,far)
 const raised=lerp(.19,-slam.back,smoothstep(age,0,.17)),fall=land**1.3
 const tilt=slam.side*smoothstep(age,0,.2)*(1-fall)
 const length=lerp(reachOver(size,at.y,body.position.y,raised,tilt),Math.hypot(far,height-at.y),land)
 // Rising, it swings back up and shrinks to nothing in the mittens.
 const away=smoothstep(age,.8,.99)
 place(parts,at,{yaw,tilt,pitch:lerp(lerp(raised,flat,fall),.25,recover),length:lerp(length,.8,recover),size:lerp(size,.95,recover)*(1-away)+.001,press,level:hit})
 parts.tool.handle.scale.multiplyScalar(1-away+.001)
 if(after<0||after>.6)return
 const out=1-Math.exp(-7*after),fade=1-smoothstep(after,.2,.6),wide=.75+1.6*power
 for(const g of [fx.puffs,fx.wave,fx.burst,fx.spikes]){g.visible=true;g.position.set(0,.05,Math.max(reach,.72))}
 const dust=wide*burst.puff,bits=wide*burst.bits
 fx.puffs.position.y=.35*Math.sin(Math.PI*Math.min(1,after/.45))-.8*wide*smoothstep(after,.3,.6)
 fx.puffs.rotation.y=0;fx.puffs.scale.set(dust*(.6+out),1.25*dust,dust*(.6+out))
 fx.wave.scale.set(wide*(.4+1.7*out),fade+.01,wide*(.4+1.7*out))
 fx.burst.rotation.y=after*2;fx.burst.position.y=.3+burst.up*(2.2*after-3*after*after)*(1+power)
 fx.burst.scale.setScalar(bits*(.6+1.1*out)*fade+.001)
 fx.spikes.visible=after<.2
 fx.spikes.scale.setScalar(wide*burst.spike*(.8+3*after)*(1-smoothstep(after,.11,.2))+.001)
}
