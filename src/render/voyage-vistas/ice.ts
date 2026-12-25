import {sin,cos,PI,tau,signs,honey,lemon,cream,red,night,blue,sky,mint,snow,gem,platform,arch,type Part,type Builder,type Stop} from './geometry.ts'

function floe(p:Part){
 platform(p,0x518acd,sky,snow)
 for(const s of signs)for(let i=0;i<3;i++)p.add(gem,i%2?sky:mint,s*(3.5+i*.68),.83+i*.33,0,.95,1.65+i*.58,.91,-s*(.09+i*.13))
}
const igloo:Builder=(p,move)=>{
 floe(p)
 p.orb(0xb1e7ff,0,.12,0,3.7,3.84,2.79)
 for(let j=0;j<5;j++){
  const a=.26+j*.28,r=3.59*cos(a),n=15-j*2
  for(let i=0;i<n;i++){
   const b=tau*(i+j*.5)/n
   p.box(i%3?snow:0xddf9ff,r*sin(b),3.67*sin(a),r*cos(b)*.76,tau*r/n*.95,.97,.43,0,-a,b)
  }
 }
 arch(p,0x8aceee,0,.25,2.51,1.52,2.52,2)
 arch(p,blue,0,.26,3.53,1.19,2.23,.12)
 arch(p,lemon,0,.32,3.63,.85,1.97,.14)
 p.beam(blue,.12,[1.54,.3,0],[1.54,7.38,0])
 const flag=move('expedition pennant',1.54,7.09,0,(o,t)=>o.rotation.y=.44*sin(2*t))
 flag.plate(red,0,0,0,.12,[[0,0],[1.4,.27],[3,-.13],[2.12,-.88],[2.8,-1.64],[1.4,-1.37],[0,-1.58]])
 flag.star(cream,.95,-.65,.1,.54)
}
const frost:Builder=(p,move)=>{
 floe(p)
 for(let i=0;i<=14;i++){
  const a=PI*i/14
  p.rock(i%3?sky:0xb7feff,3.24*cos(a),.31+5.65*sin(a),0,1.17,1.38,1.63,a)
  if(i%2)p.add(gem,snow,3.18*cos(a),5.46*sin(a),1.45,.26,1.38,.31)
 }
 p.beam(cream,.053,[0,4.9,0],[0,3,0])
 const flake=move('snowflake',0,3,0,(o,t)=>o.rotation.y=t*.95)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  flake.add(gem,snow,sin(a)*1.04,cos(a)*1.04,0,.33,.99,.26,-a)
  flake.orb(mint,sin(a)*1.88,cos(a)*1.88,0,.23)
 }
 flake.orb(blue,0,0,0,.61)
}
const palace:Builder=(p,move)=>{
 floe(p)
 for(let i=-1;i<=1;i++){
  const x=i*2.75,y=i?4.46:7.31
  p.lathe(0x94e2ff,x,0,0,[[1.36,.1],[1.08,y],[1.49,y+.21],[0,y+.21]],8)
  p.lathe(blue,x,y,0,[[1.59,0],[.91,.73],[.02,2.75]],8)
  p.orb(lemon,x,y+2.74,0,.28)
  for(let j=1;j<3;j++)arch(p,j%2?blue:snow,x,.14+j*1.25,1.18,.42,1.07,.15)
  p.ring(snow,x,y,0,1.54,PI/2)
 }
 p.ring(blue,0,5.4,1.23,1.13)
 p.orb(cream,0,5.4,1.15,1.07,1.07,.23)
 const clock=move('clock hands',0,5.4,1.51,(o,t)=>o.rotation.z=-t*.81)
 clock.box(night,0,.43,0,.14,.95,.14)
 clock.box(blue,.3,0,0,.6,.16,.11)
 clock.orb(honey,0,0,.08,.21)
}

export const iceStops:[Stop,Stop,Stop]=[['polar station',igloo],['frost bridge',frost],['aurora palace',palace]]
