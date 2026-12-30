const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const ease=(v:number)=>clamp(v)**2*(3-2*clamp(v))
export function passage(seconds:number){
 const t=20*clamp(seconds/20),crossing=t>=3.5&&t<16.5
 const u=clamp((t-3.5)/13)
 const fade=1-ease(Math.min(Math.abs(t-3.5),Math.abs(t-16.5))/.54)
 const angle=-1.23*Math.cos(3*Math.PI*u)
 const elevation=.14*Math.sin(Math.PI*u)**2
 return {crossing,u,fade,angle,elevation,distance:118*u,done:t>=20,
  approach:ease(Math.min(t,20-t)/3.5),arrival:t>=16.5,progress:t/20}
}
