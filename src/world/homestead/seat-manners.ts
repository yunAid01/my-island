// Two friends can sit down in the same place before either has heard of it.
export type Spot={x:number,y?:number,z:number,role?:number}
/** How long after sitting down news of a friend may still be on its way. */
export const seatNews=4
/** Every phone decides alike: whoever has the lower seat number stays. The answer
 *  is how many are ahead of me, so that five at once spread out in a single move. */
export const givesWay=(sat:number,me:number,friends:readonly Spot[],here:(p:Spot)=>boolean)=>
 sat<seatNews?friends.filter(p=>p.role!==undefined&&p.role<me&&here(p)).length:0
