// Two friends can sit down in the same place before either has heard of it.
export type Spot={x:number,y?:number,z:number,role?:number}
/** How long after sitting down news of a friend may still be on its way. */
export const seatNews=4
/** Every phone decides alike: whoever has the lower seat number stays. */
export const givesWay=(sat:number,me:number,friends:readonly Spot[],here:(p:Spot)=>boolean)=>
 sat<seatNews&&friends.some(p=>p.role!==undefined&&p.role<me&&here(p))
