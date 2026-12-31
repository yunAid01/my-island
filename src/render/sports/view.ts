import * as T from 'three'
import {courts,local,onMap,type Sport} from '../../world/sports/courts.ts'
import {highlandLevel} from '../../world/homestead/highland.ts'
import type {Side} from '../../world/sports/rules.ts'

type Seen={court:Sport,side:Side,me:{x:number,z:number},ball:{u:number,v:number,h:number}}
/** Tennis is seen from behind the player on every screen. The other two are
 * seen from the side, and from behind only on an upright phone. */
export function courtView(){
 const eye=new T.Vector3(),aim=new T.Vector3(),toEye=new T.Vector3(),toAim=new T.Vector3(),turn=new T.Quaternion()
 let mix=0,last=0,on=false,upright=typeof innerWidth==='number'&&innerWidth<innerHeight
 const turned=(court:Sport)=>court==='tennis'||upright
 return {turned,frame(lens:T.Camera,seen:Seen|undefined,t:number){
  if(!(lens instanceof T.PerspectiveCamera))return
  const dt=Math.min(.1,Math.max(0,t-last));last=t;upright=lens.aspect<1
  mix=Math.max(0,Math.min(1,mix+(seen?dt:-dt)*1.6))
  if(seen){
   const c=courts[seen.court],{u,v}=local(c,seen.me),s=seen.side,b=seen.ball,y=highlandLevel
   if(turned(seen.court)){
    const tennis=seen.court==='tennis'
    const back=upright?9.6:7.2,high=upright?7.4:tennis?6.3:5.4
    // In front of the own basket, never behind its board.
    const far=(tennis?Math.max(6,u*s):u*s)+back,over=seen.court==='hoops'?Math.max(0,far-7.2):0
    const e=onMap(c,s*(far-over),v*.72),a=onMap(c,tennis?s*.9:u-s*(3.4-over*.45),v*.42+b.v*.12)
    toEye.set(e.x,y+high+over*.75,e.z);toAim.set(a.x,y+.7,a.z)
   }else{
    const at=u*.62+Math.max(-3,Math.min(3,b.u-u))*.35;const wide=c.d-5.9,e=onMap(c,at,v*.4+11.9+wide),a=onMap(c,at,v*.4-.4);toEye.set(e.x,y+8.8+wide*.4,e.z);toAim.set(a.x,y+1.1,a.z)
   }
   if(!on){eye.copy(toEye);aim.copy(toAim)}
   const f=1-Math.exp(-dt*5);eye.lerp(toEye,f);aim.lerp(toAim,f);on=true
  }else if(mix===0)on=false
  if(mix===0||!on)return
  const w=mix*mix*(3-2*mix);turn.copy(lens.quaternion);lens.position.lerp(eye,w);lens.lookAt(aim);lens.quaternion.copy(turn.slerp(lens.quaternion,w))
 }}
}
