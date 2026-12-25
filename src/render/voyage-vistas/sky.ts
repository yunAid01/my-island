import {sin,cos,PI,signs,honey,lemon,cream,wood,red,coral,teal,sky,mint,snow,gem,platform,arch,type Part,type Builder,type Stop} from './geometry.ts'

function cloud(p:Part){
 platform(p,0x6d6595,0x7b909b,0x83bd71)
 for(let i=-3;i<=3;i++){
  p.rock(0x5d7596,i*1.26,-1.68,.2,.92,1.62+(3-Math.abs(i))*.72,1.54)
  p.orb(i%2?snow:0xe1f8fa,i*1.56,-1.23+.31*sin(i*6.1),1.78,.96+.7*cos(i*1.8)**2,.81,1.22)
  if(i%2)p.add(gem,mint,i*1.26,-4.05,1.38,.26,.77,.26)
 }
}
const mill:Builder=(p,move)=>{
 cloud(p)
 p.lathe(cream,0,0,0,[[2.1,.1],[1.51,5.43],[0,5.43]])
 p.lathe(teal,0,0,0,[[0,5.18],[2.31,5.23],[1.71,5.97],[.27,7.19],[0,7.19]])
 p.orb(honey,0,7.32,0,.38)
 arch(p,wood,0,.14,1.86,.68,1.87,.43)
 for(const s of signs){
  p.rock(0xff92ad,s*3.3,1,0,1.6,1.3,1.6)
  p.orb(cream,s*3.7,1.64,.74,.4)
 }
 const wind=move('four canvas sails',0,4.81,2.41,(o,t)=>o.rotation.z=-.9*t)
 for(let i=0;i<4;i++){
  const a=i*PI/2
  wind.box(wood,-sin(a)*1.89,cos(a)*1.89,0,.16,3.76,.2,a)
  wind.plate(i%2?coral:cream,0,0,.09,.13,[[.12,.7],[.96,1.5],[.96,3.62],[.12,3.62]],a)
  wind.box(honey,-sin(a)*2.89+.52*cos(a),cos(a)*2.89+.52*sin(a),.23,.92,.18,.17,a)
 }
 wind.orb(honey,0,0,.25,.58)
}
const harp:Builder=(p,move)=>{
 cloud(p)
 p.pipe(honey,.4,[[-3.46,.4,0],[-3.35,5.84,0],[-1.89,7.41,0],[.43,6.86,0],[2.89,7.87,0],[3.57,6.25,0],[1.26,.24,0]])
 for(let i=0;i<7;i++){
  const x=i*.76-2.42,h=6.75+.64*Math.cos(i*1.16)
  p.beam(cream,.065,[x,.4,0],[x,h,0])
  p.add(gem,i%2?sky:coral,x,h*.61+.46*sin(i),0,.21,.55,.21)
 }
 const music=move('rising notes',0,0,0,(o,t)=>o.position.y=.37*sin(t*1.73))
 for(let i=-1;i<=1;i++){
  const x=i*3.65,y=5.26+3.21*(1-i*i)
  music.orb(teal,x,y,.9,.47,.32,.27)
  music.box(teal,x+.34,y+.61,.9,.18,1.26,.18)
  music.box(teal,x+.57,y+1.13,.9,.5,.23,.18,-.34)
 }
}
const bells:Builder=(p,move)=>{
 cloud(p)
 for(const s of signs){
  p.box(cream,s*2.35,3.58,0,.6,6.9,1.5)
  for(const y of [.72,6.27])p.box(coral,s*2.35,y,0,.99,.61,1.96)
  for(let i=0;i<3;i++)p.rock(snow,s*(3.6+.61*i),4.6+.48*i,0,1.05,.42,.65,.33*s)
 }
 p.box(wood,0,6.78,0,6.6,.56,2.12)
 p.plate(teal,0,6.74,0,3.14,[[-3.92,0],[-2.41,1.05],[0,2.55],[2.41,1.05],[3.92,0]])
 p.star(lemon,0,7.88,1.69,.77)
 const bell=move('belfry',0,6.67,0,(o,t)=>o.rotation.z=.45*sin(1.81*t))
 bell.lathe(honey,0,-.27,0,[[1.88,-3.34],[1.91,-3.03],[1.44,-2.77],[1.15,-1.04],[.7,-.62],[.27,-.48],[.21,.2],[0,.24]])
 bell.ring(lemon,0,-2.95,0,1.46,PI/2)
 bell.orb(red,0,-3.51,0,.67)
}

export const skyStops:[Stop,Stop,Stop]=[['cloud windmill',mill],['wind harp',harp],['bell garden',bells]]
