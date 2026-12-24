export const hauntedSite={x:-29,z:-39}
export const hauntedGoal={x:hauntedSite.x,z:hauntedSite.z+5.8}
export const hauntDuration=18
export function hauntedBlocked(x:number,z:number){return Math.abs(x-hauntedSite.x)<4.45&&Math.abs(z-hauntedSite.z)<4.9}
// A gentle guided walk: no camera jumps, shake, flicker or violent imagery.
export function hauntView(seconds:number):[number,number,number]{
 const t=Math.max(0,Math.min(hauntDuration,seconds))
 return [.22*Math.sin(t*.52),1.48+.018*Math.sin(t*6),7-t*1.21]
}
