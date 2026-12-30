export const railSite={x:-45,z:-43}
export const railGoal={x:railSite.x,z:railSite.z+8.5}
export const railDuration=22,railRadius=5.7
export function railBlocked(x:number,z:number){return Math.hypot(x-railSite.x,z-railSite.z)<7.4}
export function railPose(seconds:number){
 const t=Math.max(0,Math.min(1,seconds/railDuration)),a=2*Math.PI*(t*t*(3-2*t))
 return {x:railSite.x+Math.sin(a)*railRadius,z:railSite.z+Math.cos(a)*railRadius,yaw:Math.PI/2+a}
}