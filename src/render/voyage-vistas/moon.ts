import {sin,cos,PI,signs,honey,lemon,cream,red,coral,teal,night,blue,sky,mint,snow,hoop,reed,platform,type Part,type Builder,type Stop} from './geometry.ts'

function moonrock(p:Part){
 platform(p,night,0x72658f,0xa9a4ce)
 for(const s of signs){
  p.ring(0x7e73ae,s*3.41,.49,.61,1.04,PI/2)
  p.rock(0x7e73ae,s*3.41,.36,.65,1.07,.21,1.01)
 }
}
const planet:Builder=(p,move)=>{
 p.orb(0xe67361,0,0,0,3.74)
 for(const [y,r,c] of [[-.96,3.64,honey],[.12,3.77,0xffb882],[1.34,3.51,coral],[2.16,3.09,0xffce79]] as const)
  p.ring(c,0,y,0,r,PI/2)
 p.add(hoop,lemon,0,0,0,5.64,4.19,3.46,.06,1.31,.75)
 const orbit=move('satellite',0,0,0,(o,t)=>o.rotation.z=t*.69)
 orbit.orb(mint,5.81,0,0,.84)
 orbit.ring(teal,5.81,0,0,.88,1.14)
 orbit.star(cream,-5.2,-.35,.2,.66)
}
const observatory:Builder=(p,move)=>{
 moonrock(p)
 p.lathe(cream,0,0,0,[[3.51,0],[2.68,1.43],[2.68,4.5],[0,4.51]])
 for(const y of [1.61,4.18])p.ring(blue,0,y,0,2.78,PI/2)
 for(let i=-2;i<=2;i++)p.orb(teal,2.61*sin(i*.54),2.93,2.61*cos(i*.54),.46,.48,.41)
 p.orb(night,0,4.43,0,2.89,2.77,2.89)
 const scope=move('observatory telescope',0,5.22,.73,(o,t)=>o.rotation.z=-.86+.19*sin(t*1.14))
 scope.add(reed,blue,0,2.8,0,.82,5.76,.82)
 scope.add(reed,honey,0,5.41,0,.99,.81,.99)
 scope.orb(mint,0,5.76,0,.81,.38,.81)
 scope.ring(cream,0,3.71,0,.88,PI/2)
 p.star(lemon,-.64,5.43,2.82,.85)
}
const rocket:Builder=(p,move)=>{
 moonrock(p)
 p.lathe(snow,-1.14,0,0,[[1.48,.33],[1.11,1.23],[1.61,3.41],[1.54,5.43],[1.22,6.66],[0,6.68]])
 p.lathe(red,-1.14,6.57,0,[[1.29,0],[.94,1.18],[0,2.61]])
 p.orb(sky,-1.14,4.47,1.43,.69,.69,.44)
 p.ring(night,-1.14,4.47,1.68,.81)
 for(const s of signs)p.plate(red,-1.14,0,0,.71,[[1.16*s,1.53],[2.96*s,.49],[2.53*s,2.45],[1.23*s,3.42]])
 p.beam(blue,.26,[3.16,0,0],[3.16,4.12,0])
 const radar=move('tracking dish',3.16,3.83,0,(o,t)=>{o.rotation.y=t*.89;o.rotation.z=-.76})
 radar.lathe(0x9ccaea,0,0,0,[[.09,0],[.94,.29],[1.71,.75],[1.91,1.17],[1.79,1.21],[.86,.49],[.04,.23]])
 radar.add(reed,night,0,1,0,.11,1.7,.11)
 radar.orb(honey,0,1.85,0,.28)
}

export const moonStops:[Stop,Stop,Stop]=[['apricot planet',planet],['lunar telescope',observatory],['rocket outpost',rocket]]
