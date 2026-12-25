import {sin,cos,PI,tau,signs,honey,cream,wood,coral,teal,night,mint,snow,ball,platform,type Part,type Builder,type Stop} from './geometry.ts'

function reef(p:Part){
 platform(p,0x242d65,0x3b5173,teal)
 for(const s of signs)for(let i=0;i<3;i++){
  const x=s*(3.18+i*.74),h=2.4+.88*i+.63*s
  const c=[coral,0xe77eb3,mint][i]!
  p.pipe(c,.19,[[x,.3,.54],[x+s*.3,h*.46,.63],[x,h,.45]])
  for(const sign of signs)p.pipe(c,.13,[[x,h*.53,.61],[x+sign*.46,h*.68,.6],[x+sign*.61,h*.88,.75]])
  p.orb(cream,x,h,.5,.24)
 }
}
const jelly:Builder=(p,move)=>{
 reef(p)
 const hood=move('moon jelly',-.38,6,0,(o,t)=>{
  o.position.y=6+.67*sin(t*1.73)
  const w=1+.09*cos(t*1.73)
  o.scale.set(w,1/w,w)
 })
 hood.lathe(0xae8ff9,0,0,0,[[0,-.31],[2.88,-.31],[2.83,.63],[2.34,1.62],[1.56,2.23],[.83,2.49],[0,2.53]],18)
 for(let i=0;i<14;i++){
  const a=i*tau/14,x=sin(a),z=cos(a)
  hood.orb(i%2?mint:0xf2b3fd,2.63*x,-.27,2.63*z,.55,.47,.55)
  if(i%2)hood.pipe(i%3?0xf09edf:mint,.124,[[1.87*x,-.38,1.91*z],[1.53*x-.48,-1.79,1.42*z],[1.61*x+.41,-2.68,1.76*z],[1.58*x,-3.32-.98*sin(2*a),1.76*z]])
 }
 for(const s of signs)hood.orb(cream,s*1.1,1.44,1.97,.37)
}
const pearl:Builder=(p,move)=>{
 reef(p)
 p.orb(0xae507e,0,1.18,0,3.66,1.31,3.24)
 p.orb(0xffb8a3,0,1.72,0,3.56,1.04,3.21)
 p.orb(0xfff8cf,0,3.32,.61,1.67)
 p.orb(snow,-.51,4.19,1.92,.34)
 const fan=move('scallop hinge',0,1.79,-2.14,(o,t)=>o.rotation.x=.19+.19*sin(t*1.4))
 for(let i=-5;i<=5;i++){
  const a=i*.209
  fan.add(ball,i%2?0xf99f8b:0xe9779f,2.95*sin(a),2.95*cos(a),0,.83,3.21-.11*Math.abs(i),.61,-a)
  fan.add(ball,0xffd2a4,2.94*sin(a),2.94*cos(a),.49,.14,2.65-.09*Math.abs(i),.19,-a)
 }
}
const wreck:Builder=(p,move)=>{
 reef(p)
 p.plate(wood,0,1.45,0,3.51,[[-5.27,2.28],[-2.88,-1.12],[2.3,-1.18],[4.98,1.2],[3.11,2.08],[2.24,1.61],[.57,1.21],[-2.28,1.22]])
 p.pipe(honey,.16,[[-4.97,3.64,1.89],[-2.46,2.81,1.89],[.88,2.69,1.89],[3.36,3.61,1.89]])
 for(const x of [-2.56,-1.04,.48,2]){p.orb(night,x,1.84,1.8,.46,.46,.17);p.ring(honey,x,1.84,1.93,.49)}
 p.beam(wood,.23,[-1.07,1.96,0],[.76,9.31,0],true)
 p.box(wood,-.27,7.92,0,6.91,.31,.33,-.24)
 p.plate(0x82c6ac,-.32,7.68,.27,.18,[[-3,.81],[2.65,-.56],[1.95,-3.04],[.85,-2.37],[.3,-3.79],[-.33,-2.77],[-1.72,-3.11]])
 p.star(cream,-.78,6.31,.48,.73)
 const drift=move('rising bubbles',2.6,4.2,0,(o,t)=>{o.position.y=4.2+(t*.97)%4.5;o.scale.setScalar(.06+.91*Math.abs(sin(t*.97*PI/4.5)))})
 for(let i=0;i<4;i++)drift.ring(mint,sin(i*1.9),i*.96,.35*i,.28+.06*i)
}

export const deepStops:[Stop,Stop,Stop]=[['moon jelly',jelly],['pearl garden',pearl],['coral wreck',wreck]]
