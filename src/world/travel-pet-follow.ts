type Owner={x:number,z:number,yaw:number}
/** `stuck` is how long something has kept it from getting any closer. */
type Position={x:number,z:number,yaw:number,distance:number,stuck?:number}
const patience=1.2
type Clear=(x:number,z:number)=>boolean

// Keep the pets behind their owner in a two-by-two formation. If the
// formation would clip a building, look for a nearby clear spot instead.
function destination(owner:Owner,slot:number,clear:Clear){
 const side=(slot%2===0?-.75:.75),back=1.55+Math.floor(slot/2)*1.1
 const c=Math.cos(owner.yaw),s=Math.sin(owner.yaw)
 for(const angle of [0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI]){
  const a=Math.cos(angle),b=Math.sin(angle)
  for(const scale of [1,.7,.45]){
   const x=scale*(side*a-back*b),z=scale*(-back*a-side*b)
   const q={x:owner.x+x*c+z*s,z:owner.z-x*s+z*c}
   if(clear(q.x,q.z))return q
  }
 }
 return {x:owner.x,z:owner.z}
}
export function travelPetPose(owner:Owner,slot:number,dt:number,clear:Clear,previous?:Position):Position{
 const goal=destination(owner,slot,clear)
 if(!previous||!clear(previous.x,previous.z)||Math.hypot(previous.x-owner.x,previous.z-owner.z)>8)
  return {...goal,yaw:owner.yaw,distance:0}
 const dx=goal.x-previous.x,dz=goal.z-previous.z
 const far=Math.hypot(previous.x-owner.x,previous.z-owner.z),beat=Math.max(0,Math.min(.05,dt))
 const n=Math.hypot(dx,dz),step=Math.min(n,beat*Math.max(8,(far-3.2)*8))
 if(step<.005)return {...previous,distance:0,stuck:0}
 const nx=previous.x+dx/n*step,nz=previous.z+dz/n*step
 const x=clear(nx,previous.z)?nx:previous.x,z=clear(x,nz)?nz:previous.z
 const distance=Math.hypot(x-previous.x,z-previous.z)
 // A wall or a fence in between: after a moment it is simply there again.
 const held=n>1.5&&n-Math.hypot(goal.x-x,goal.z-z)<step*.4,stuck=held?(previous.stuck??0)+beat:0
 if(stuck>patience)return {...goal,yaw:owner.yaw,distance:0}
 return {x,z,distance,stuck,yaw:distance>.003?Math.atan2(x-previous.x,z-previous.z):previous.yaw}
}
