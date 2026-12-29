type Point={x:number,z:number}
const tolerance=.12
export const angleDelta=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export const atWorkReach=(actor:Point,target:Point,reach:number)=>
 Math.abs(Math.hypot(actor.x-target.x,actor.z-target.z)-reach)<tolerance

// Keep the actor on the side from which they approached a nearby resource.
// Remote menu actions retain the established south approach and path.
export function workStance(actor:Point,target:Point,reach:number,blocked?:(x:number,z:number)=>boolean){
 const dx=actor.x-target.x,dz=actor.z-target.z,d=Math.hypot(dx,dz)
 if(d>.001&&d<=reach+1.25){
  if(atWorkReach(actor,target,reach))return {x:actor.x,z:actor.z,yaw:Math.atan2(-dx,-dz),inPlace:true}
  // A hedge or rail may stand right there: step round the target to the
  // nearest free side instead of giving up.
  for(const turn of blocked?[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2.2,-2.2,Math.PI]:[0]){
   const a=Math.atan2(dx,dz)+turn,x=target.x+reach*Math.sin(a),z=target.z+reach*Math.cos(a)
   if(!blocked?.(x,z))return {x,z,yaw:Math.atan2(target.x-x,target.z-z),inPlace:false}
  }
 }
 return {x:target.x,z:target.z+reach,yaw:Math.PI,inPlace:false}
}

// Prefer the current camera angle; when it would show the actor's back,
// limit it to a three-quarter front view, not a fixed world direction.
export function frontWorkView(actorYaw:number,cameraYaw:number){
 const delta=angleDelta(cameraYaw,actorYaw)
 return actorYaw+Math.max(-.9,Math.min(.9,delta))
}
