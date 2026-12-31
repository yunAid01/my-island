import * as T from 'three'
import {blocked,nearbyTriangles} from './sightline.ts'

// Shot over the shoulder for the wait and the plunge. fishing.ts says where the angler
// and the float are; the last step of the island camera eases into this view.
export type FishingShot={x:number,y:number,z:number,yaw:number,water:number,distance:number,scene?:T.Object3D}
const eye=new T.Vector3(),look=new T.Vector3(),spot=new T.Vector3(),way=new T.Vector3(),pivot=new T.Vector3(),rotation=new T.Quaternion()
let shot:FishingShot|undefined,held:FishingShot|undefined,blend=0,stance=1,near:number|undefined,fresh=false
export const watchCast=(next?:FishingShot)=>{if(next&&!shot)fresh=true;shot=next;if(next)held=next}
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches

// Stand high beside one shoulder and look down past it: the big head stays off the
// float, and so does the shadow swimming up to it. `side` is 1 for the rod hand and -1
// for the other shoulder; beyond that the camera climbs. A tall phone has no room
// beside the head, so there it looks down from almost straight above.
export function castCamera(s:FishingShot,aspect:number,at:T.Vector3,aim:T.Vector3,side=1){
 const tall=aspect<1,back=tall?.6:1.4,up=(tall?9:6.4)+(Math.abs(side)-1)*2.5,ahead=s.distance*.66
 const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),across=Math.sign(side)*(tall?.4:2.6)
 at.set(s.x-fx*back-fz*across,s.y+up,s.z-fz*back+fx*across)
 aim.set(s.x+fx*ahead,s.water+.1,s.z+fz*ahead)
}
// Which shoulder has the clearer view? Rays through the picture count what
// hides the water; anything nearer the camera than the angler is not drawn. Asked once as each shot begins.
const clipBefore=3.1,stances=[1,1.8,-1] as const,ray=new T.Raycaster(),ndc=new T.Vector2()
export function clearestStance(s:FishingShot,lens:T.PerspectiveCamera){
 if(!s.scene)return 1
 const eyeAt=new T.Vector3(),aimAt=new T.Vector3(),centre=new T.Vector3(s.x,s.y+4,s.z),parts=nearbyTriangles(s.scene,centre,13)
 const probe=lens.clone();let best=1,least=Infinity
 for(const side of stances){
  castCamera(s,lens.aspect,eyeAt,aimAt,side)
  probe.position.copy(eyeAt);probe.lookAt(aimAt);probe.updateMatrixWorld()
  // The other shoulder hides the rod, so it has to be much clearer.
  let hits=side<0?3:0
  const clip=eyeAt.distanceTo(centre.set(s.x,s.y+1.2,s.z))-clipBefore
  for(const x of [-.75,-.4,0,.4,.75])for(const y of [-.35,.05,.45]){
   ray.setFromCamera(ndc.set(x,y),probe)
   if(blocked(parts,ray.ray.origin,ray.ray.direction,clip,eyeAt.distanceTo(aimAt)*.8))hits++
  }
  if(hits<least){least=hits;best=side}
  if(!hits)break
 }
 return best
}
export function frameCast(lens:T.PerspectiveCamera|T.OrthographicCamera,dt:number){
 const goal=shot?1:0
 blend=reduced()?goal:T.MathUtils.damp(blend,goal,shot?5:7,dt)
 if(blend<.002||!held){
  if(near!==undefined){lens.near=near;near=undefined;lens.updateProjectionMatrix()}
  return
 }
 if(fresh&&lens instanceof T.PerspectiveCamera){fresh=false;stance=clearestStance(held,lens)}
 const aspect=lens instanceof T.PerspectiveCamera?lens.aspect:(lens.right-lens.left)/(lens.top-lens.bottom)
 castCamera(held,aspect,eye,look,stance)
 // Swing round the spot being looked at. Seen from almost straight above, aiming from a
 // point halfway there would spin the picture and throw the float off a narrow screen.
 const from=Math.max(1,lens.getWorldDirection(spot).dot(way.copy(look).sub(lens.position)))
 pivot.copy(lens.position).addScaledVector(spot,from).lerp(look,blend)
 const range=T.MathUtils.lerp(from,eye.distanceTo(look),blend)
 rotation.copy(lens.quaternion)
 lens.position.copy(eye);lens.lookAt(look)
 lens.quaternion.slerp(rotation,1-blend)
 lens.position.copy(pivot).addScaledVector(spot.set(0,0,-1).applyQuaternion(lens.quaternion),-range)
 // Whatever is still left between the camera and the angler is not drawn.
 near??=lens.near
 lens.getWorldDirection(spot)
 const reach=(held.x-lens.position.x)*spot.x+(held.y+1.2-lens.position.y)*spot.y+(held.z-lens.position.z)*spot.z
 lens.near=T.MathUtils.lerp(near,Math.max(near,reach-clipBefore),blend*blend);lens.updateProjectionMatrix()
}
