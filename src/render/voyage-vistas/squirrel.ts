import {sin,cos,PI,tau,signs,honey,lemon,cream,wood,red,coral,teal,gem,platform,arch,lantern,type Part,type Builder,type Stop} from './geometry.ts'

function autumn(p:Part){
 platform(p,wood,0xb46433,0xee8a25)
 for(let i=-3;i<=3;i++)p.rock(i%2?red:honey,i*1.32,.32,1.46+.5*cos(i*2.3),1.2,.69,1.05)
}
function tree(p:Part,x:number,z:number,h:number){
 p.beam(wood,.62,[x,0,z],[x,h,z],true)
 for(let i=-1;i<=1;i++){
  const a=x+i*1.23,y=h-Math.abs(i)*1.17
  p.beam(wood,.31,[x,h*.41,z],[a,y,z+.61],true)
  p.rock([red,honey,0xe3651f][i+1]!,a,y,z+.62*i,1.66,1.97,1.76,.36*i)
  p.rock(i?coral:lemon,a+.45,y+.81,z+.96,1.12,.99,1.12)
 }
}
const pulley:Builder=(p,move)=>{
 autumn(p)
 for(const s of signs){
  tree(p,s*3.77,-.31,7.62+.51*s)
  p.ring(wood,s*3.77,5.83+s*.51,1.65,.72)
  p.orb(honey,s*3.77,5.83+s*.51,1.57,.58)
 }
 p.beam(wood,.089,[-3.8,5.31,1.61],[3.8,6.34,1.61])
 const basket=move('acorn cable car',0,5.82,1.65,(o,t)=>{
  o.position.x=2.59*sin(t*.83)
  o.position.y=5.82+.35*sin(t*.83)
  o.rotation.z=.16*cos(t*.83)
 })
 basket.orb(honey,0,0,0,.3)
 for(const s of signs)basket.beam(wood,.061,[0,0,0],[1.12*s,-1.44,0])
 basket.lathe(0xcd6428,0,-1.34,0,[[0,-1.37],[.98,-.91],[1.12,-.4],[1.15,0],[0,0]])
 basket.ring(cream,0,-1.41,0,1.18,PI/2)
 for(let i=-1;i<=1;i++)basket.orb(i?red:lemon,i*.62,-1.41+.28*cos(i),.19,.51)
}
const acorn:Builder=(p,move)=>{
 autumn(p)
 p.lathe(0xe88e35,0,0,0,[[1.1,0],[2.17,.97],[2.84,2.61],[2.91,4.86],[2.42,6.41],[0,6.74]])
 p.lathe(wood,0,5.44,0,[[2.72,0],[3.38,.28],[3.36,.91],[2.76,1.79],[1.46,2.53],[0,2.71]])
 p.pipe(wood,.26,[[0,8,0],[.07,8.79,0],[.62,9.14,0]])
 for(let i=0;i<16;i++)p.add(gem,0xaa5835,sin(i*tau/16)*3.26,6.36,cos(i*tau/16)*3.26,.46,.63,.39)
 arch(p,wood,0,.31,2.59,1.07,2.62,.72)
 arch(p,teal,0,.46,2.99,.72,2.19,.19)
 for(const s of signs){
  p.orb(lemon,s*1.56,4.09,2.42,.67,.67,.39)
  p.ring(wood,s*1.56,4.09,2.68,.69)
 }
 lantern(move('porch lamp',0,5.43,3.01,(o,t)=>o.rotation.z=.27*sin(t*2)))
}
const nest:Builder=(p,move)=>{
 autumn(p)
 tree(p,-1.86,-.63,8.11)
 tree(p,2.56,-1.12,6.83)
 p.beam(wood,1.21,[0,.3,0],[0,7.46,0],true)
 for(let i=0;i<10;i++){
  const a=.39*i-1.86
  p.box(0xc66b2c,1.68*sin(a),.81+i*.36,1.68*cos(a),.97,.22,1.56,0,0,a)
 }
 p.box(wood,.94,4.32,.43,5.68,.44,3.91)
 p.box(0xf1a03a,1,5.71,.61,3.29,2.51,2.84)
 p.plate(red,1,6.97,.62,3.67,[[-2.76,0],[0,2.27],[2.76,0]])
 p.orb(lemon,1,5.79,2,.79,.79,.21)
 p.ring(wood,1,5.79,2.16,.81)
 p.box(wood,1,5.81,2.2,.14,1.54,.19)
 p.box(wood,1,5.81,2.2,1.54,.14,.19)
 const vane=move('weather vane',1,9.57,.55,(o,t)=>o.rotation.y=.84*sin(1.66*t))
 p.beam(wood,.11,[1,8.27,.55],[1,9.71,.55])
 vane.plate(honey,0,0,0,.18,[[-1.42,0],[-.65,.45],[-.65,.12],[.83,.12],[1.29,.46],[1.29,-.46],[.83,-.12],[-.65,-.12],[-.65,-.45]])
}

export const squirrelStops:[Stop,Stop,Stop]=[['hazelnut lift',pulley],['acorn lodge',acorn],['spiral treehouse',nest]]
