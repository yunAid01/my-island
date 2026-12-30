import * as T from 'three'
import {frontBerth} from '../../world/cruise/route.ts'
import {shipAt} from '../../world/cruise/timetable.ts'

const {smoothstep}=T.MathUtils
// The usual lens looks in from the sea, which is where the ship lies at
// 리스항구. While one is alongside, whoever walks near it is seen from above;
// whoever sits and waits looks out to sea, to watch her come in.
export function quayView(){
 const eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion();let steep=0,sit=0,before=0
 return (lens:T.Camera,p:{x:number,y:number,z:number},waiting:boolean,seconds:number)=>{
  const dt=Math.min(.2,Math.max(0,seconds-before));before=seconds
  const close=Math.max(...[0,1].map(i=>{const s=shipAt(i,seconds);return smoothstep(58-Math.hypot(s.x-frontBerth.x,s.z-frontBerth.z),0,24)}))
  const zone=p.y<3&&p.z<144?smoothstep(p.z,126,131)*smoothstep(24-Math.abs(p.x),0,5):0,ease=Math.min(1,dt*3.2)
  steep+=((waiting?0:zone*close)-steep)*ease;sit+=((waiting?1:0)-sit)*ease
  if(steep<.003&&sit<.003)return
  const wide=lens instanceof T.PerspectiveCamera&&lens.aspect<1?1.3:1
  const mix=(k:number)=>{lens.position.lerp(eye,k);turn.copy(lens.quaternion);lens.lookAt(aim);lens.quaternion.slerpQuaternions(turn,lens.quaternion.clone(),k)}
  if(steep>=.003){aim.set(p.x,p.y+.9,p.z);eye.set(p.x*.9,p.y+15*wide,p.z+1.9);mix(steep)}
  if(sit>=.003){aim.set(p.x+.6,p.y+1.7,p.z+4);eye.set(p.x+3.4,p.y+3.1*wide,p.z-7.4*wide);mix(sit)}
 }
}
