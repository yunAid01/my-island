import type {DanceStep} from './dance.ts'

const {sin,cos,PI}=Math
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
const ease=(t:number)=>clamp(t)**2*(3-2*clamp(t))
const loop=(t:number,period:number)=>t-period*Math.floor(t/period)
const mix=(a:number,b:number,u:number)=>a+(b-a)*u
type Pose={x:number,y:number,z:number,yaw:number,pitch:number,gather:number,paws?:DanceStep}
function paws(reach:number,open:number,kick=0,step=0,nod=0):DanceStep{
 const limb=(side:number)=>({reach:reach-side*step*.56,open,out:0,lift:Math.max(0,side*step)*.26+kick*.28,kick:kick+.16*side*step})
 return {spin:0,turn:0,lean:step*.036,shift:0,hop:0,bob:-kick*.32,nod,limbs:[limb(-1),limb(1)]}
}

// The snow mesh and runners use the same height field and slope.
export function snowHeight(z:number){return 1.4-1.32*ease((z+2)/3.8)}
export function sledAt(t:number){
 const s=loop(t,7.5),down=clamp((s-.52)/2.1)**2
 const z=-2.31+4.36*(down*(2-down)-ease((s-3.04)/4.31))
 const u=clamp((z+2)/3.8)
 const pitch=Math.atan(1.32*6*u*(1-u)/3.8)
 return {x:-7.22,z,y:snowHeight(z),pitch,yaw:0}
}
function sledder(t:number):Pose{
 const {x,y,z,pitch}=sledAt(t)
 return {x,y:y+.18*cos(pitch),z:z+.18*sin(pitch),yaw:0,pitch:pitch*.48-.07,gather:0,paws:paws(1.09,.31,.29,0,-pitch*.25)}
}

// Match the five stair treads, landing and chute in boksul-yard.
function slide(t:number):Pose{
 const s=loop(t,11),x=5.14
 const at=(z:number,y:number,pitch:number,motion:DanceStep):Pose=>({x,y,z,yaw:0,pitch,paws:motion,gather:0})
 if(s<2.4){
  const n=s/.4,i=Math.floor(n),a=n-i
  const tread=(k:number)=>k===0?0:k===6?1.3265:.3075+.213*(k-1)
  const z=-3.16+.23*(i+ease(a))
  const y=mix(tread(i),tread(i+1),ease(a/.72))+.044*sin(PI*a)
  return at(z,y,.08,paws(1.03,.48,0,sin(PI*n)))
 }
 if(s<3.8){const u=ease((s-2.4)/1.4);return at(mix(-1.78,-.88,u),mix(1.3265,1.366,u),-.12*u,paws(.58,.87,.28*u))}
 if(s<5.08){const u=(s-3.8)/1.28,z=-.88+2.52*u*u,a=PI*clamp((z+.88)/2.24);return at(z,1.366-.59*(1-cos(a)),.23*sin(a)-.12,paws(.51,1.58,.28))}
 if(s<5.52){const u=(s-5.08)/.44;return at(1.64+.62*(1-(1-u)**2),.186*(1-u)+.45*u*(1-u),-.12*(1-u),paws(.56,1.45,.28*(1-u)))}
 const a=ease((s-5.52)/.9),b=ease(s-10)
 return {x:x-1.12*(a-b),y:0,z:2.26-5.42*ease((s-6.42)/3.58),yaw:-PI*(a+b),pitch:0,gather:0}
}
export function gymHeight(z:number){return 1.68-1.64*clamp((Math.abs(z)-.64)/1.94)}
function climber(t:number):Pose{
 const s=loop(t,14),u=loop(s,7),direction=s<7?1:-1
 const along=-2.58+1.94*ease(u/2.54)+1.28*ease((u-2.54)/1.13)+1.94*ease((u-3.67)/2.54)
 const z=direction*along,angle=(s<7?0:PI)+PI*ease((u-6.21)/.79)
 const rungs=7*clamp((along+2.58)/1.94)+7*clamp((along-.64)/1.94)
 const step=sin(PI*rungs),climb=ease((Math.abs(z)-.64)/.5)*ease((2.58-Math.abs(z))/.27)
 return {x:7.22,y:gymHeight(z),z,yaw:angle,pitch:-.18*climb*Math.sign(along),gather:0,paws:paws(.53+.81*climb,1.17-.66*climb,0,step,-.12*climb)}
}
const gatherAt=(since:number)=>ease(since/2.1)*(1-ease((since-9)/2.6))
const passTime=1.34
function lawn(i:number,t:number,gather:number){
 if(i===5)return {x:.18*sin(t*1.6)*(1-gather),z:mix(-1.18,.5,gather)}
 const side=i===3?-1:1
 return {x:side*mix(1.72+.31*sin(t*1.88+side),1.04,gather),z:mix(.93+.44*cos(t*2.1+side),1.94,gather)}
}
export function ballAt(t:number,sinceCall:number){
 const gather=gatherAt(sinceCall),s=loop(t/passTime,4)
 const u=loop(s,1),v=loop(s,2)<1?u:1-u
 const teacher=lawn(5,t,gather),dog=lawn(s<2?3:4,t,gather)
 return {x:mix(teacher.x,dog.x,.85*v)*(1-gather),y:mix(.58-.18*v+4.28*u*(1-u),.58,gather),z:mix(teacher.z+.46,mix(teacher.z,dog.z,.85),v*(1-gather))}
}
function passer(i:number,t:number,since:number):Pose{
 const gather=gatherAt(since),teacher=i===5
 const {x,z}=lawn(i,t,gather),target=lawn(5,t,gather)
 const look=teacher?-sin(PI*t/passTime/2)*.76:Math.atan2(target.x-x,target.z-z)
 const turn=mix(look,Math.atan2(-x*.42,2),gather)
 const reach=teacher?Math.abs(cos(PI*t/passTime))**6:Math.max(0,(i===3?1:-1)*sin(PI*t/passTime/2))**12
 const hop=clamp((since-2.4-(i-3)*.14)/2.16)*3
 const y=teacher?0:.12*reach*(1-gather)+.36*sin(PI*hop)**2
 return {x,y,z,yaw:turn,pitch:.13*reach,gather,paws:paws(mix(.39+.94*reach,teacher?1.04:.86,gather),.51+.78*gather,0,.25*sin(t*7+i),-.15+.25*reach)}
}
export function courseAt(index:number,t:number,sinceCall:number):Pose{
 if(index===0)return sledder(t)
 if(index===1)return slide(t)
 if(index===2)return climber(t)
 return passer(index,t,sinceCall)
}
