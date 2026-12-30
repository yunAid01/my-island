export const puppyLooks=['sheep','base','bunny','acorn','star'] as const

function smooth(s:number){
 const u=Math.max(0,Math.min(1,s))
 return u*u*(3-2*u)
}

// Five playmates weave back and forth, then line up by the gate for a greeting.
export function puppyAt(i:number,t:number,sinceCall:number){
 const {sin,cos,PI}=Math
 const delay=.12*Math.abs(i-2)
 const gather=smooth((sinceCall-delay)/2.1)*(1-smooth((sinceCall-9)/2.6))
 const phase=t*.89+i*2.12+.52*sin(1.33*t+i)
 const lane=(i-2)*1.44
 const x=lane+.88*sin(.87*t)+.28*sin(phase*1.1)
 const z=2.36*cos(phase)+.27*sin(.59*t+i)
 const beat=(sinceCall-2.4-delay)/.74
 const jump=beat<0||beat>3?0:beat%1
 const skip=Math.max(0,sin(phase*2.7))**2
 return {x:x+(lane*.84-x)*gather,z:z+(1.94+.15*Math.abs(i-2)-z)*gather,
  y:.105*skip*(1-gather)+1.65*jump*(1-jump),gather}
}
