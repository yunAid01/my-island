export type Profile=(x:number)=>number
const grade=.31
export function approachHeight(x:number){
 const d=Math.max(0,Math.abs(x)-3)
 return grade*(d<10?d*d/20:d-5)
}
export function galaxyHeight(x:number){
 const k=Math.PI/118
 return grade*Math.sin(x*k)/k
}
// Fit the chassis to the front and rear axle span, splitting the
// curvature error between the inner and outer wheel pairs.
export function trainPose(profile:Profile,x:number){
 const center=x-.21
 const pitch=Math.atan((profile(center+1.95)-profile(center-1.95))/3.9)
 const cos=Math.cos(pitch)
 let y=0
 for(const axle of [-2.16,-.86,.44,1.74])
  y+=(profile(x+axle*cos)-axle*Math.sin(pitch))/4
 return {pitch,y}
}

// Integrate rail length once, so wheel rotation follows the slope at every frame.
function odometer(profile:Profile,end:number){
 const lengths=[0]
 for(let i=1;i<=end*8;i++){
  const x=i/8
  lengths.push(lengths[i-1]!+Math.hypot(.125,profile(x)-profile(x-.125)))
 }
 return (x:number)=>{
  const p=Math.min(end*8,8*Math.abs(x)),i=Math.floor(p)
  return Math.sign(x)*(lengths[i]!+(p-i)*((lengths[i+1]??lengths[i]!)-lengths[i]!))
 }
}
const ramp=odometer(approachHeight,13.5),sky=odometer(galaxyHeight,118)
export function railDistance(x:number,crossing:boolean,arrival:boolean){
 if(crossing)return ramp(13.5)+sky(x)
 return ramp(x)+(arrival?2*ramp(13.5)+sky(118):0)
}
