export type Visitor={x:number,z:number}
export const resting={near:0,side:0,front:0}

// Coordinates arrive in world units. Project onto the animal's own axes before
// it is scaled into island space. The soft centre avoids a flip at zero range.
export function approach(x:number,z:number,yaw:number,radius:number){
 const limit=radius*radius
 const reaction={...resting}
 return (p?:Visitor,at?:Visitor&{yaw:number})=>{
  if(!p)return resting
  const dx=p.x-(at?.x??x),dz=p.z-(at?.z??z),r2=dx*dx+dz*dz
  if(!(r2<limit))return resting
  const u=Math.min(1,(1-r2/limit)/.86)
  const near=u*u*(3-2*u),weight=near/Math.sqrt(r2+limit*.017)
  const c=Math.cos(at?.yaw??yaw),s=Math.sin(at?.yaw??yaw)
  reaction.near=near
  reaction.side=(dx*c-dz*s)*weight
  reaction.front=(dx*s+dz*c)*weight
  return reaction
 }
}
