import {furnitureBlocks,type RoomPiece} from '../../world/furniture/furniture.ts'
import type {HousePlan} from '../../world/homes/house-plan.ts'
export function roomRefreshPosition(plan:HousePlan,pieces:RoomPiece[],x:number,z:number){
 const clear=(u:number,v:number)=>plan.clear(u,v)&&!furnitureBlocks(pieces,u,v)
 if(clear(x,z))return {x,z}
 // The smallest unblocked point on a half-metre lattice. No silent return
 // to the doorway just because a homeowner moves a chair under a visitor.
 let best:{x:number,z:number}|undefined,distance=Infinity
 for(let u=Math.ceil(plan.left*2)/2;u<=-plan.left;u+=.5)for(let v=Math.ceil(plan.far*2)/2;v<=plan.near;v+=.5){
  const d=(u-x)**2+(v-z)**2
  if(d<distance&&clear(u,v)){best={x:u,z:v};distance=d}
 }
 return best
}
