export const catchSeconds=3.6
const smooth=(t:number)=>{
 const v=Math.max(0,Math.min(1,t))
 return v*v*(3-2*v)
}
// A fish that got away: a close look at the angler hanging their head.
export const missSeconds=2.1
export const disappointment=(t:number)=>.5*smooth((t-.1)/.4)*smooth((missSeconds-t)/.4)
export function celebrate(t:number){
 const jump=Math.max(0,Math.min(1,(t-.68)/.56))
 const focus=smooth((t-.24)/.62)*smooth((catchSeconds-t)/.5)
 const lift=1.8*jump*(1-jump)
 const pose=smooth((t-.48)/.39)*smooth((catchSeconds-t)/.29)
 return {focus,lift,pose}
}
