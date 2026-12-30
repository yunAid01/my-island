// Distances in island units. The stance length is fixed by the model's leg reach.
const smooth=(x:number)=>x*x*(3-2*x)
const unit=(x:number)=>Math.max(0,Math.min(1,x))
export function pace(run:number){
 const support=.50-.215*unit(run)
 return {support,length:.52/support}
}
export function footTrack(cycle:number,run:number){
 const u=cycle-Math.floor(cycle),{length,support}=pace(run)
 if(u<=support)return {z:.26-u*length,y:0,pitch:0}
 // Match the slope of the stance on both sides of toe-off and heel strike.
 const v=(u-support)/(1-support),arc=16*v*v*(1-v)*(1-v)
 const z=.52*(smooth(v)-.5)-length*(1-support)*v*(1-v)*(1-2*v)
 const pitch=arc*(.48+.24*run-1.04*v)
 return {z,y:arc*(.112+.074*run)*(1.18-.36*v),pitch}
}

// Each row marks contact, compression, passing, lift and the intervening beats.
// Exported control keys are also used in the Blender walk study.
export const controls=[
 [0,     0,    .03,  .92,  .77],
 [.085, -.042, .44,  .68,  .96],
 [.205, -.003, .97,  .18,  .57],
 [.325, .047,  .76, -.51, -.13],
 [.435, .025,  .31, -.85, -.54],
 [.5,    0,   -.03, -.92, -.77],
 [.585, -.042,-.44, -.68, -.96],
 [.705, -.003,-.97, -.18, -.57],
 [.825, .047, -.76,  .51,  .13],
 [.935, .025, -.31,  .85,  .54]
] as const
export function channels(phase:number){
 const u=phase-Math.floor(phase),n=controls.length
 let i=0
 while(i<n-1&&controls[i+1]![0]<=u)i++
 const a=controls[(i+n-1)%n]!,b=controls[i]!,c=controls[(i+1)%n]!,d=controls[(i+2)%n]!
 const end=c[0]||1
 const f=(u-b[0])/(end-b[0]),q=f*(1-f)
 function cubic(k:1|2|3|4){
  return b[k]+(c[k]-b[k])*smooth(f)+.5*q*((1-f)*(c[k]-a[k])-f*(d[k]-b[k]))
 }
 return {rise:cubic(1),shift:cubic(2),torso:cubic(3),arms:cubic(4)}
}

export function playerCycle(){
 let last=-1,phase=0,weight=0,run=0
 return (t:number,distance:number,moving:boolean)=>{
  const first=last<0||t<last
  const dt=first?(t>0&&t<=.05?t:1/60):Math.min(.3,Math.max(0,t-last))
  last=t
  const walking=moving&&distance>0&&distance<2.6
  if(walking){
   const target=smooth(unit((distance/Math.max(dt,1/240)-2)/3.1))
   run=first||weight===0?target:target+(run-target)*Math.exp(-dt*12)
   phase=(phase+distance/pace(run).length)%1
  }
  const goal=walking?1:0
  weight=goal+(weight-goal)*Math.exp(-(walking?28:22)*dt)
  if(Math.abs(weight-goal)<.003)weight=goal
  const pose=channels(phase)
  return {phase,weight,run,rise:weight*pose.rise*(1+.55*run),shift:weight*pose.shift,
   torso:weight*pose.torso,arms:weight*pose.arms}
 }
}

export const wrapHeading=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle))
