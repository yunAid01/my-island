import * as T from 'three'
import {walkingGround} from '../../world/travel/journey.ts'
import {bearing} from '../../world/cruise/island-bearing.ts'
import type {Afoot} from './on-foot.ts'
import {distantView} from '../draw/distant-view.ts'

export type Look={yaw:number,pitch:number}
type Spot={x:number,y:number,z:number}
const {lerp}=T.MathUtils,soft=(k:number)=>k*k*(3-2*k)
// On board one always looks across the rail at our own island: as the ship
// goes round, the lens turns with it, slowly, like the beam of a lighthouse.
// Dragging looks elsewhere; the island stays the middle of that.
// `outside` glides out over the water until the whole ship is in the picture,
// seen from astern, where the passengers sit, with the island still beyond
// her; there a drag goes most of the way round.
export function islandView(){
 const eye=new T.Vector3(),aim=new T.Vector3(),turn=new T.Quaternion();let mix=0,out=0,foot=0,steep=0,before=0,far:number|undefined,heading:number|undefined
 return (lens:T.Camera,seat:Spot,ship:{x:number,z:number,yaw:number}|undefined,seconds:number,look:Look,outside=false,afoot?:Afoot)=>{
  if(!(lens instanceof T.PerspectiveCamera))return
  const dt=Math.min(.2,Math.max(0,seconds-before));before=seconds
  mix=ship?Math.min(1,mix+dt*.8):0
  // The far shore lies past the usual end of the picture.
  far??=lens.far;const reach=ship?720:far
  if(lens.far!==reach){lens.far=reach;lens.updateProjectionMatrix()}
  // Out here the island is small, so its smallest parts stay undrawn.
  distantView.coarse=ship?3:1
  if(!ship){heading=undefined;out=outside?1:0;return}
  out=Math.max(0,Math.min(1,out+(outside?dt:-dt)*.9))
  // On foot one is seen a little smaller and lower down the deck; behind a
  // parasol or a funnel the lens climbs until it looks down over it.
  foot+=((afoot?1:0)-foot)*Math.min(1,dt*2.6)
  const goal=bearing(seat.x,seat.z);heading??=goal
  heading+=Math.atan2(Math.sin(goal-heading),Math.cos(goal-heading))*Math.min(1,dt*1.6)
  const tall=lens.aspect<1,o=soft(out),k=soft(mix),a=heading+look.yaw*(1+1.5*o)+.7*Math.sin(ship.yaw-heading)*o,s=Math.sin(a),c=Math.cos(a)
  steep+=((afoot?.hidden(-s,-c,.43)?1:0)-steep)*Math.min(1,dt*3)
  const back=lerp(lerp(lerp(tall?9:7,tall?10.5:9,foot),tall?6:5,steep),tall?43:32,o),side=lerp(tall?.4:1.6,0,o),up=lerp(lerp(lerp(tall?5.6:4.9,tall?6:5.2,foot),tall?14:11.5,steep),tall?14:9,o)+look.pitch*lerp(7,26,o)
  // Between the passengers and the middle of the ship.
  const w=(tall?.25:.5)*o,x=lerp(seat.x,ship.x,w),z=lerp(seat.z,ship.z,w)
  eye.set(x-s*back-c*side,seat.y+up,z-c*back+s*side)
  if(o)eye.y=Math.max(eye.y,(walkingGround('home',0,eye.x,eye.z)??-9)+5*o)
  const ahead=30*(1-o)*(1-steep),low=lerp(lerp(tall?-3:-2.2,-5.2,foot),1,steep)
  aim.set(x+s*ahead,seat.y+lerp(low,tall?0:1,o)-look.pitch*10*(1-o),z+c*ahead)
  lens.position.lerp(eye,k);turn.copy(lens.quaternion);lens.lookAt(aim);lens.quaternion.slerpQuaternions(turn,lens.quaternion.clone(),k)
 }
}
