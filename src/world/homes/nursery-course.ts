import type {DanceStep} from '../quests/dance.ts'

const {sin,cos,PI}=Math
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
const ease=(t:number)=>clamp(t)**2*(3-2*clamp(t))
const loop=(t:number,period:number)=>t-period*Math.floor(t/period)
const mix=(a:number,b:number,u:number)=>a+(b-a)*u
export type Pose={x:number,y:number,z:number,yaw:number,pitch:number,gather:number,paws?:DanceStep}
function paws(reach:number,open:number,kick=0,step=0,nod=0):DanceStep{
 const limb=(side:number)=>({reach:reach-side*step*.56,open,out:0,lift:Math.max(0,side*step)*.26+kick*.28,kick:kick+.16*side*step})
 return {spin:0,turn:0,lean:step*.036,shift:0,hop:0,bob:-kick*.32,nod,limbs:[limb(-1),limb(1)]}
}

// A lap includes the trip back uphill. A pause at the foot only changes the
// local clock. The snow mesh, runners and the pup's feet all use this slope.
export function snowHeight(z:number){return 1.4-1.32*ease((z+2)/3.8)}
function grade(z:number){
 const u=clamp((z+2)/3.8)
 return Math.atan(1.32*6*u*(1-u)/3.8)
}
export const sledLap=11,slideLap=11,gymLap=14
export function sledAt(t:number){
 const s=loop(t,sledLap),down=clamp((s-.57)/2.38)**2
 const z=-2.29+4.24*(down*(2-down)-ease((s-5.68)/3.98))
 return {x:-7.22,z,y:snowHeight(z),pitch:grade(z),yaw:0}
}
function seated(u:number,reach:number,open:number,nod:number){
 const pose=paws(reach,open,.53*u,0,nod)
 pose.bob=-.196*u
 for(const foot of pose.limbs)foot.lift=.059*u
 return pose
}
function sledder(t:number):Pose{
 const {x,y,z,pitch}=sledAt(t)
 return {x,y:y+.182*cos(pitch),z:z+.182*sin(pitch),yaw:0,pitch:pitch*.77-.052,gather:0,
  paws:seated(1,.92,.36,-pitch*.32)}
}
export function snowRun(t:number):Pose{
 const s=loop(t,sledLap)
 if(s<3.14)return sledder(t)
 const {x,y,z}=sledAt(t)
 // Hop to the right, walk around the runner and take the tow line.
 if(s<4.03){
  const u=clamp((s-3.14)/.89),v=ease(u)
  return {x:x+.59*v,y:y+.182*(1-v)+1.3*u*(1-u),z,yaw:PI*v,pitch:-.052*(1-v),gather:0,
   paws:seated(1-v,.92-.63*v,.36+.9*sin(PI*u),.13*sin(PI*u))}
 }
 if(s<5.68){
  const v=ease((s-4.03)/1.44),pz=z-.92*ease((s-4.03)/.97)
  return {x:x+.59*(1-ease((s-4.66)/.81)),y:snowHeight(pz),z:pz,yaw:PI+.94*sin(PI*v),
   pitch:.12*sin(PI*v),gather:0}
 }
 if(s<9.66){
  const u=(s-5.68)/3.98,pz=z-.92+.17*ease((s-8.38)/1.28)
  const load=sin(PI*u)
  const pull=paws(-.3,.16,0,sin(PI*18*ease(u)),.06*load)
  pull.limbs[0]!.reach=-1.04
  return {x,y:snowHeight(pz),z:pz,yaw:PI,pitch:-.85*grade(pz)+.15*load,gather:0,paws:pull}
 }
 const u=clamp((s-9.66)/1.34),v=ease(u)
 return {x,y:y+.182*v+.84*sin(PI*u)**2,z:z-.75*(1-v),yaw:PI*(1+v),
  pitch:-.052*v,gather:0,paws:seated(v,.92*v,.36+.78*sin(PI*u),-.044*sin(PI*u))}
}

export const stepRise=1.3265/6
export function slideHeight(z:number){return 1.366-.59*(1-cos(PI*clamp((z+.88)/2.24)))}
function slide(t:number):Pose{
 const s=loop(t,slideLap),x=5.14
 const at=(z:number,y:number,pitch:number,motion?:DanceStep):Pose=>({x,y,z,yaw:0,pitch,paws:motion,gather:0})
 if(s<2.8){
  // One foot stays planted on its tread until the other clears the next lip.
  // The last half-step brings both heels onto the landing.
  const beat=s/.4,k=Math.floor(beat),u=beat-k
  const from=Math.max(0,k-1),to=Math.min(6,k+1)
  const swing=mix(from,to,ease((u-.21)/.73))
  const height=mix(from,to,ease(u/.78))+.24*sin(PI*u)**2
  const step=(k+swing)/2,y=(height+k)*stepRise/2
  const motion=paws(.58+.26*sin(PI*u),.64,0,.34*cos(PI*beat),.015)
  for(const i of [0,1]){
   const foot=motion.limbs[i]!,moving=i===k%2
   foot.kick=((moving?swing:k)-step)*.23/(.58*.68)
   foot.lift=((moving?height:k)*stepRise-y)/(.65*.68)
  }
  return at(-3.16+.23*step,y,.04*sin(PI*u),motion)
 }
 if(s<3.76){
  const u=ease((s-2.8)/.96),sit=ease((s-3.18)/.56)
  return at(mix(-1.78,-.88,u),mix(1.3265,1.366,u),-.128*sit,seated(sit,.58,.65+.5*sit,-.075*sit))
 }
 if(s<5.13){
  const u=(s-3.76)/1.37,z=-.88+2.52*u*u*(2.1-1.1*u),slope=sin(PI*clamp((z+.88)/2.24))
  return at(z,slideHeight(z),.55*slope-.128,seated(1,.58,1.15+.47*sin(PI*u),-.075-.13*slope))
 }
 if(s<5.85){
  const u=clamp((s-5.13)/.51),sit=1-ease(u)
  const land=sin(PI*clamp((s-5.53)/.32))
  const pose=seated(sit,.58-.45*u,1.15-.83*u,.14*land-.075*sit)
  pose.bob-=.108*land
  return at(1.64+.69*u*(1.27+.46*u-.73*u*u),.186*sit+.55*u*(1-u),-.128*sit+.13*land,pose)
 }
 // Keep the empty return lane to the left of the steps.
 const a=ease((s-5.95)/1.03),b=ease((s-9.79)/1.15)
 const turn=ease((s-5.85)/.49)+ease((s-6.66)/.48)+ease((s-9.62)/.5)+ease((s-10.54)/.46)
 return {x:x-1.13*(a-b),y:0,z:2.33-5.49*ease((s-6.81)/3.14),yaw:-PI*.5*turn,pitch:0,gather:0}
}
export function gymHeight(z:number){return 1.68-1.64*clamp((Math.abs(z)-.64)/1.94)}
function climber(t:number):Pose{
 const s=loop(t,gymLap),u=loop(s,7),direction=s<7?1:-1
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
// Shuffle each pair of catches. Nobody misses a turn for more than two throws.
function receiver(t:number,seed:number){
 const pass=Math.floor(t/(passTime*2))
 const reverse=sin(seed*.71+Math.floor(pass/2)*4.34)<0
 return (pass%2===0)!==reverse?3:4
}
export function ballAt(t:number,sinceCall:number,seed=0){
 const gather=gatherAt(sinceCall),s=loop(t/passTime,4)
 const u=loop(s,1),v=loop(s,2)<1?u:1-u
 const teacher=lawn(5,t,gather),dog=lawn(receiver(t,seed),t,gather)
 return {x:mix(teacher.x,dog.x,.85*v)*(1-gather),y:mix(.58-.18*v+4.28*u*(1-u),.58,gather),z:mix(teacher.z+.46,mix(teacher.z,dog.z,.85),v*(1-gather))}
}
function passer(i:number,t:number,since:number,seed:number):Pose{
 const gather=gatherAt(since),teacher=i===5
 const {x,z}=lawn(i,t,gather),target=lawn(5,t,gather)
 const dog=receiver(t,seed)
 const wind=Math.abs(sin(PI*t/passTime/2))
 const look=teacher?(dog===3?-.76:.76)*wind:Math.atan2(target.x-x,target.z-z)
 const turn=mix(look,Math.atan2(-x*.42,2),gather)
 const reach=teacher?Math.abs(cos(PI*t/passTime/2))**6:i===dog?wind**12:0
 const hop=clamp((since-2.4-(i-3)*.14)/2.16)*3
 const y=teacher?0:.12*reach*(1-gather)+.36*sin(PI*hop)**2
 return {x,y,z,yaw:turn,pitch:.13*reach,gather,paws:paws(mix(.39+.94*reach,teacher?1.04:.86,gather),.51+.78*gather,0,.25*sin(t*7+i),-.15+.25*reach)}
}
export function courseAt(index:number,t:number,sinceCall:number,seed=0):Pose{
 if(index===0)return sledder(t)
 if(index===1)return slide(t)
 if(index===2)return climber(t)
 return passer(index,t,sinceCall,seed)
}
