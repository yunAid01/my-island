import {nearPoints} from '../land/near.ts'
// The big square in the middle of the island: an oval court that takes in the
// fir. Everyone's day turns round it.
export const plaza={x:0,z:-6,rx:13,rz:11} as const
// The star in the paving shares the middle of the rings with the fir, wide
// enough for its points to reach out round the trunk. `rim` is its outer edge.
export const compass={x:plaza.x,z:plaza.z,rim:7.1} as const
export const inPlaza=(x:number,z:number,margin=0)=>Math.hypot((x-plaza.x)/(plaza.rx+margin),(z-plaza.z)/(plaza.rz+margin))<1
// A point `out` metres beyond the rim, at an angle from the middle.
export const plazaRim=(a:number,out=0)=>({x:plaza.x+(plaza.rx+out)*Math.cos(a),z:plaza.z+(plaza.rz+out)*Math.sin(a)})
// Benches look in over the court from between the lanes.
export const plazaBenches=[-.62,-1.02,-2.12,-2.52,.5,Math.PI-.5].map(a=>{const p=plazaRim(a,-1.15);return {...p,yaw:Math.atan2(plaza.x-p.x,plaza.z-p.z)}})
export const plazaPlanters=[-.8,-2.34,.24,Math.PI-.24].map(a=>plazaRim(a,-1.1))
const nearPlanter=nearPoints(plazaPlanters.map(p=>[p.x,p.z]))
export const plazaBlocked=(x:number,z:number)=>Math.abs(x)<15&&Math.abs(z-plaza.z)<plaza.rz+2&&(nearPlanter(x,z,1.02)||plazaBenches.some(b=>{
 const s=Math.sin(b.yaw),c=Math.cos(b.yaw),u=x-b.x,v=z-b.z
 return Math.abs(u*c-v*s)<1.12&&Math.abs(u*s+v*c)<.5
}))
