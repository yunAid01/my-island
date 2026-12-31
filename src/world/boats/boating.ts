import {isPersonalCraft,type PersonalCraft} from './personal-fleet.ts'
// What friends hear of somebody's boat: which one it is, whether they are
// sailing it, and where it lies when it was left away from its own mooring.
export type Boating={id:PersonalCraft,on?:true,at?:readonly [x:number,z:number,yaw:number]}
export function validBoating(v:unknown):v is Boating{
 if(!v||typeof v!=='object'||Array.isArray(v))return false
 const b=v as Boating
 return Object.keys(b).every(k=>k==='id'||k==='on'||k==='at')&&isPersonalCraft(b.id)&&(b.on===undefined||b.on===true&&b.at===undefined)&&
  (b.at===undefined||Array.isArray(b.at)&&b.at.length===3&&b.at.every(n=>Number.isFinite(n)&&Math.abs(n)<315))
}
