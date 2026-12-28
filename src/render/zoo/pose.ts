import type {Plan} from './plan.ts'

/** How a body is held, on top of the standing pose. Angles in radians: pitch above 0 tips the nose down, yaw above 0 turns left. */
export type Hold={x:number,y:number,z:number,w:number}
export type Pose={drop:number,ahead:number,pitch:number,roll:number,spine:number,arch:number,neck:number,neckYaw:number,head:number,headYaw:number,headRoll:number,
 ear:number,tail:number,tailUp:number,wing:number,trunk:number[],lids:number,feet:Hold[]}
export const rest=(plan:Plan):Pose=>({drop:0,ahead:0,pitch:0,roll:0,spine:0,arch:0,neck:0,neckYaw:0,head:0,headYaw:0,headRoll:0,ear:0,tail:0,tailUp:0,wing:0,trunk:[0,0,0,0],lids:0,feet:plan.legs.map(({foot:[x,y,z]})=>({x,y,z,w:0}))})
const slow=['drop','ahead','pitch','roll','spine','arch','neck','neckYaw','head','headYaw','headRoll'] as const,quick=['ear','tail','tailUp','wing','lids'] as const
/** Eases every joint towards the wanted pose; heavy parts take longer than ears and tails. */
export function ease(now:Pose,want:Pose,dt:number,haste=1){
 const a=1-Math.exp(-dt*3.1*haste),b=1-Math.exp(-dt*13),c=1-Math.exp(-dt*6.5*haste)
 for(const k of slow)now[k]+=(want[k]-now[k])*a
 for(const k of quick)now[k]+=(want[k]-now[k])*b
 for(let i=0;i<4;i++)now.trunk[i]!+=(want.trunk[i]!-now.trunk[i]!)*a*1.2
 now.feet.forEach((f,i)=>{const g=want.feet[i]!;if(f.w<.01&&g.w>0){f.x=g.x;f.y=g.y;f.z=g.z}
  if(g.w>0){f.x+=(g.x-f.x)*c;f.y+=(g.y-f.y)*c;f.z+=(g.z-f.z)*c}
  f.w+=(g.w-f.w)*a})
}
