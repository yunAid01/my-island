import * as T from 'three'

// Over-the-shoulder shot for the wait and the tug-of-war. fishing.ts says where the angler
// and the fish are; the last step of the island camera eases into this view and
// reports where the fish's lane falls on screen, so the timing spots sit on it.
export type FishingShot={x:number,y:number,z:number,yaw:number,water:number,distance:number}
export type Lane={left:number,right:number,y:number,half:number}
const eye=new T.Vector3(),look=new T.Vector3(),spot=new T.Vector3(),rotation=new T.Quaternion()
const settled=new T.Camera()
let shot:FishingShot|undefined,held:FishingShot|undefined,blend=0
let lane:Lane={left:.18,right:.82,y:.45,half:2}
export const watchFight=(next?:FishingShot)=>{shot=next;if(next)held=next}
export const fightLane=()=>lane
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches

// A tall phone steps further back so the whole lane still fits.
export function fightCamera(s:FishingShot,aspect:number,at:T.Vector3,aim:T.Vector3){
 const back=aspect<1?7.6:5.8,up=aspect<1?6.7:5.3
 const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw)
 // Half a step to the right keeps the head off the middle of the lane.
 at.set(s.x-fx*back-fz*.75,s.y+up,s.z-fz*back+fx*.75)
 aim.set(s.x+fx*s.distance*.62,(s.y+s.water)/2+.1,s.z+fz*s.distance*.62)
}
export function frameFight(lens:T.PerspectiveCamera|T.OrthographicCamera,dt:number){
 const goal=shot?1:0
 blend=reduced()?goal:T.MathUtils.damp(blend,goal,shot?5:7,dt)
 if(blend<.002||!held)return
 const aspect=lens instanceof T.PerspectiveCamera?lens.aspect:(lens.right-lens.left)/(lens.top-lens.bottom)
 fightCamera(held,aspect,eye,look)
 rotation.copy(lens.quaternion)
 lens.position.lerp(eye,blend)
 lens.lookAt(look)
 lens.quaternion.slerp(rotation,1-blend)
 // Place the lane for the finished shot, or the spots would sweep across the
 // screen while the camera is still travelling.
 settled.position.copy(eye)
 settled.up.copy(lens.up)
 settled.lookAt(look)
 settled.updateMatrixWorld()
 settled.projectionMatrix.copy(lens.projectionMatrix)
 const fx=Math.sin(held.yaw),fz=Math.cos(held.yaw)
 const project=(side:number)=>spot.set(held!.x+fx*held!.distance-fz*side,held!.water+.05,held!.z+fz*held!.distance+fx*side).project(settled)
 const middle=project(0).x,unit=Math.abs(project(1).x-middle)
 // Leave room for the fish itself at either end.
 const half=T.MathUtils.clamp((aspect<1?.88:.74)/Math.max(.05,unit),1,5.6)
 const a=project(-half).x,b=project(half)
 lane={left:(a+1)/2,right:(b.x+1)/2,y:(1-b.y)/2,half}
}
