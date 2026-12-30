/** Between nothing and all of it. */
export const unit=(t:number)=>Math.max(0,Math.min(1,t))
/** Sets off gently and comes to rest gently, over 0 to 1. */
export function eased(t:number){
 const p=unit(t)
 return p*p*(3-2*p)
}
export const smooth=(a:number,b:number,x:number)=>eased((x-a)/(b-a))
