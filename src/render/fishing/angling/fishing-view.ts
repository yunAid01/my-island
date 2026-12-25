import * as T from 'three'

// Over-the-shoulder shot for the wait and the tug-of-war. fishing.ts says where the angler
// and the fish are; the last step of the island camera eases into this view and
// reports where the fish's lane falls on screen, so the timing spots sit on it.
export type FishingShot={x:number,y:number,z:number,yaw:number,water:number,distance:number,scene?:T.Object3D}
export type Lane={left:number,right:number,y:number,half:number}
const eye=new T.Vector3(),look=new T.Vector3(),spot=new T.Vector3(),rotation=new T.Quaternion()
const settled=new T.Camera()
let shot:FishingShot|undefined,held:FishingShot|undefined,blend=0,stance=1,near:number|undefined,fresh=false
let lane:Lane={left:.18,right:.82,y:.45,half:2}
export const watchFight=(next?:FishingShot)=>{if(next&&!shot)fresh=true;shot=next;if(next)held=next}
export const fightLane=()=>lane
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches

// Look over one shoulder: the head stays off the rod, the line and the fish.
// `side` is 1 for the rod hand and -1 for the other shoulder; beyond that the
// camera climbs. It always faces straight out, so the fish's lane stays level. A tall phone steps further back so the lane still fits.
export function fightCamera(s:FishingShot,aspect:number,at:T.Vector3,aim:T.Vector3,side=1){
 const back=aspect<1?7.6:5.8,up=(aspect<1?7.1:6.3)+(Math.abs(side)-1)*2.5
 const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw)
 const across=Math.sign(side)*(aspect<1?.8:1.6)
 at.set(s.x-fx*back-fz*across,s.y+up,s.z-fz*back+fx*across)
 aim.set(s.x+fx*s.distance*.62-fz*across,(s.y+s.water)/2+.1,s.z+fz*s.distance*.62+fx*across)
}
// Which shoulder has the clearer view? Rays through the picture count what
// hides the water; anything nearer the camera than the angler is not drawn. Asked once as each shot begins.
const clipBefore=2.1,stances=[1,1.8,-1] as const,ray=new T.Raycaster(),ndc=new T.Vector2(),sphere=new T.Sphere()
export function clearestStance(s:FishingShot,lens:T.PerspectiveCamera){
 if(!s.scene)return 1
 const parts:T.Mesh[]=[],eyeAt=new T.Vector3(),aimAt=new T.Vector3(),centre=new T.Vector3(s.x,s.y+4,s.z)
 s.scene.traverseVisible(o=>{
  if(!(o instanceof T.Mesh)||(o.material as T.Material).transparent)return
  if(!(o instanceof T.InstancedMesh)){
   if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
   sphere.copy(o.geometry.boundingSphere!).applyMatrix4(o.matrixWorld)
   if(sphere.center.distanceTo(centre)>sphere.radius+11)return
  }
  parts.push(o)
 })
 const probe=lens.clone();let best=1,least=Infinity
 for(const side of stances){
  fightCamera(s,lens.aspect,eyeAt,aimAt,side)
  probe.position.copy(eyeAt);probe.lookAt(aimAt);probe.updateMatrixWorld()
  // The other shoulder hides the rod, so it has to be much clearer.
  let hits=side<0?3:0
  const clip=eyeAt.distanceTo(centre.set(s.x,s.y+1.2,s.z))-clipBefore
  for(const x of [-.75,-.4,0,.4,.75])for(const y of [-.35,.05,.45]){
   ray.setFromCamera(ndc.set(x,y),probe);ray.near=clip;ray.far=eyeAt.distanceTo(aimAt)*.8
   if(ray.intersectObjects(parts,false).length)hits++
  }
  if(hits<least){least=hits;best=side}
  if(!hits)break
 }
 return best
}
export function frameFight(lens:T.PerspectiveCamera|T.OrthographicCamera,dt:number){
 const goal=shot?1:0
 blend=reduced()?goal:T.MathUtils.damp(blend,goal,shot?5:7,dt)
 if(blend<.002||!held){
  if(near!==undefined){lens.near=near;near=undefined;lens.updateProjectionMatrix()}
  return
 }
 if(fresh&&lens instanceof T.PerspectiveCamera){fresh=false;stance=clearestStance(held,lens)}
 const aspect=lens instanceof T.PerspectiveCamera?lens.aspect:(lens.right-lens.left)/(lens.top-lens.bottom)
 fightCamera(held,aspect,eye,look,stance)
 rotation.copy(lens.quaternion)
 lens.position.lerp(eye,blend)
 lens.lookAt(look)
 lens.quaternion.slerp(rotation,1-blend)
 // Whatever is still left between the camera and the angler is not drawn.
 near??=lens.near
 lens.getWorldDirection(spot)
 const reach=(held.x-lens.position.x)*spot.x+(held.y+1.2-lens.position.y)*spot.y+(held.z-lens.position.z)*spot.z
 lens.near=T.MathUtils.lerp(near,Math.max(near,reach-clipBefore),blend*blend);lens.updateProjectionMatrix()
 // Place the lane for the finished shot, or the spots would sweep across the
 // screen while the camera is still travelling.
 settled.position.copy(eye)
 settled.up.copy(lens.up)
 settled.lookAt(look)
 settled.updateMatrixWorld()
 settled.projectionMatrix.copy(lens.projectionMatrix)
 const fx=Math.sin(held.yaw),fz=Math.cos(held.yaw)
 const project=(side:number)=>spot.set(held!.x+fx*held!.distance-fz*side,held!.water+.14,held!.z+fz*held!.distance+fx*side).project(settled)
 const middle=project(0).x,unit=Math.abs(project(1).x-middle)
 // Leave room for the fish itself at either end.
 const half=T.MathUtils.clamp(((aspect<1?.92:.88)-Math.abs(middle))/Math.max(.05,unit),1,5.6)
 const a=project(-half).x,b=project(half)
 lane={left:(a+1)/2,right:(b.x+1)/2,y:(1-b.y)/2,half}
}
