import type {Floor} from '../park/parade.ts'
import type {Toy} from './data.ts'

export type Point={x:number,z:number}
export type Spot=Point&{y:number}
/** One throw. `first` is the place in line of the pet that gets the toy; it is
 * sent along, so every page sees the same pet win. */
export type Throw={toy:Toy,start:number,from:Spot,to:Spot,first:number}
export type Phase='chase'|'grab'|'back'|'give'|'done'
export type Chase={phase:Phase,since:number}
const {sin,cos,PI}=Math
export const ramp=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u)}
export const release=.42,longest=20
const reach={ball:7,disc:9.5},hand=1.2,mouthful={ball:.17,disc:.06}
export const flight=({toy,from,to}:Throw)=>{const d=Math.hypot(to.x-from.x,to.z-from.z);return toy==='ball'?.55+d*.09:.55+d*.13}

/** The farthest open spot ahead. The way there has to be walkable all along,
 * since the pets run it, and in view. Near a wall the owner turns to where there is room. */
export function landing(owner:Point&{yaw:number},toy:Toy,floor:Floor,seen:(p:Spot)=>boolean=()=>true):Spot|undefined{
 const ground=floor(owner.x,owner.z)
 if(ground===null)return
 let best:{d:number,at:Spot}|undefined
 for(const turn of [0,.4,-.4,.9,-.9,1.6,-1.6,2.4,-2.4,PI]){
  const s=sin(owner.yaw+turn),c=cos(owner.yaw+turn)
  let y=ground,d=0
  for(let n=.4;n<=reach[toy]+.8;n+=.4){
   const next=floor(owner.x+s*n,owner.z+c*n)
   if(next===null||Math.abs(next-y)>.35)break
   y=next
   if(n>.8&&seen({x:owner.x+s*(n-.8),y,z:owner.z+c*(n-.8)}))d=n-.8
  }
  if(d>(best?.d??2.4)+.01){
   const x=owner.x+s*d,z=owner.z+c*d
   best={d,at:{x,y:floor(x,z)??y,z}}
  }
  if(best&&best.d>=reach[toy]*(turn?.55:.7))break
 }
 return best?.at
}
/** Where the loose toy is. A ball bounces twice and rolls out; a disc floats
 * on a gentle curve at a height a leaping pet can reach, then settles. */
export function toyAt(t:Throw,now:number):Spot&{turn:number,tilt:number,landed:boolean}{
 const {toy,from,to}=t,age=now-t.start-release,length=flight(t),u=Math.max(0,Math.min(1,age/length))
 const x=from.x+(to.x-from.x)*u,z=from.z+(to.z-from.z)*u,base=from.y+(to.y-from.y)*u,low=mouthful[toy]
 if(toy==='disc'){
  const d=Math.hypot(to.x-from.x,to.z-from.z)||1,bend=.11*d*sin(PI*u),fall=Math.max(0,age-length)
  const y=base+Math.max(low,hand+.55*sin(PI*u)-2.6*fall*fall)
  return {x:x+bend*(to.z-from.z)/d,y,z:z-bend*(to.x-from.x)/d,turn:Math.max(0,Math.min(age,length+.6))*17,tilt:.2*sin(PI*u),landed:y<=base+low+.001}
 }
 // Horizontal speed eases out over the bounces, so the ball does not stop dead.
 const run=1-(1-u)**1.5,arc=(a:number,b:number,h:number)=>u>=a&&u<b?h*4*(u-a)*(b-u)/(b-a)**2:0
 const drop=u<.6?(hand-low)*(1-(u/.6)**2)+.9*4*(u/.6)*(1-u/.6):0
 return {x:from.x+(to.x-from.x)*run,y:base+low+drop+arc(.6,.83,.5)+arc(.83,.96,.16),z:from.z+(to.z-from.z)*run,turn:run*9,tilt:0,landed:u>=1}
}
export const grabTime=.42,giveTime=1.7
/** What happens next, judged from where the winner really is. */
export function advance(c:Chase,t:Throw,winner:Point,owner:Point,now:number):Chase{
 const since=now-c.since,age=now-t.start,next=(phase:Phase):Chase=>({phase,since:now})
 if(age<0||age>longest||Math.hypot(owner.x-winner.x,owner.z-winner.z)>18)return next('done')
 if(c.phase==='chase'){
  const at=toyAt(t,now),near=Math.hypot(at.x-winner.x,at.z-winner.z)
  if(t.toy==='disc'&&age>=release+flight(t)-.02&&!at.landed&&near<.75)return next('back')
  if(at.landed&&near<.62)return next('grab')
 }
 if(c.phase==='grab'&&since>=grabTime)return next('back')
 if(c.phase==='back'&&since>.2&&Math.hypot(owner.x-winner.x,owner.z-winner.z)<1.45)return next('give')
 if(c.phase==='give'&&since>=giveTime)return next('done')
 return c
}
/** The leap for a disc, timed so its top meets the catch. */
export function leap(t:Throw,now:number){
 const u=(now-t.start-release-flight(t)+.34)/.68
 return t.toy==='disc'&&u>0&&u<1?.62*4*u*(1-u):0
}
