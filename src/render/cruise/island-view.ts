import * as T from 'three'
import {bearing} from '../../world/cruise/island-bearing.ts'
import {distantView} from '../draw/distant-view.ts'

export type Look={yaw:number,pitch:number}
// On board one always looks across the rail at our own island: as the ship
// goes round, the lens turns with it, slowly, like the beam of a lighthouse.
// Dragging looks elsewhere; the island stays the middle of that.
export function islandView(){
 const eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion();let mix=0,before=0,far:number|undefined,heading:number|undefined
 return (lens:T.Camera,seat:{x:number,y:number,z:number},aboard:boolean,seconds:number,look:Look)=>{
  if(!(lens instanceof T.PerspectiveCamera))return
  const dt=Math.min(.2,Math.max(0,seconds-before));before=seconds
  mix=aboard?Math.min(1,mix+dt*.8):0
  // The far shore lies past the usual end of the picture.
  far??=lens.far;const reach=aboard?720:far
  if(lens.far!==reach){lens.far=reach;lens.updateProjectionMatrix()}
  // Out here the island is small, so its smallest parts stay undrawn.
  distantView.coarse=aboard?3:1
  if(!mix){heading=undefined;return}
  const goal=bearing(seat.x,seat.z);heading??=goal
  heading+=Math.atan2(Math.sin(goal-heading),Math.cos(goal-heading))*Math.min(1,dt*1.6)
  const tall=lens.aspect<1,a=heading+look.yaw,back=tall?9:7,side=tall?.4:1.6,k=mix*mix*(3-2*mix),s=Math.sin(a),c=Math.cos(a)
  eye.set(seat.x-s*back-c*side,seat.y+(tall?5.6:4.9)+look.pitch*7,seat.z-c*back+s*side)
  aim.set(seat.x+s*30,seat.y+(tall?-3:-2.2)-look.pitch*10,seat.z+c*30)
  lens.position.lerp(eye,k);turn.copy(lens.quaternion);lens.lookAt(aim);lens.quaternion.slerpQuaternions(turn,lens.quaternion.clone(),k)
 }
}
