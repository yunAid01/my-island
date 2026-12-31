type Spot={x:number,y:number,z:number}
const left=new WeakMap<Spot,Spot>()
/** Pets cannot fly after 왕용용이: they wait where it took off until their owner is back on the ground. */
export function petsStay(owner:Spot,flying:boolean){
 if(!flying)left.delete(owner)
 else if(!left.has(owner))left.set(owner,{x:owner.x,y:owner.y,z:owner.z})
}
export const waitingAt=(owner:Spot)=>left.get(owner)
