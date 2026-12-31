import {ready,type HammerActor} from '../monsters/toy-hammer.ts'
import {eased as ramp} from '../smooth.ts'
import type {Floor} from '../park/parade.ts'
import {still,type Act,type Owner} from './acts.ts'

// "물어!": Boksul throws snow at a friend. Nothing is lost, and only people who
// allow the toy hammer can be picked, by the hammer's own rule.
export const tricks=['snowman','volley'] as const
export type Trick=typeof tricks[number]
/** `first` is the place in line of the pet that leads, `target` the friend's seat. */
export type Bite={trick:Trick,target:number,first:number}
export type Shot={place:number,at:number,big:boolean}
type Point={x:number,z:number}
const {sin,cos,abs,max,min,PI}=Math
export const biteReach=7,flight={snowman:.72,volley:.5}
/** Snowman: seconds at which it is rolled, lifted and let go. */
export const build={roll:1,lift:2.3,go:2.9},snowed=3.4

type Someone=Pick<HammerActor,'role'|'x'|'y'|'z'|'hammerOff'|'vehicle'|'carpool'|'fall'>
export function biteTarget(people:readonly Someone[],role:number){
 const me=people.find(p=>p.role===role)
 if(!me||!ready(me))return
 const far=(p:Someone)=>Math.hypot(p.x-me.x,p.z-me.z)
 return people.filter(p=>p!==me&&ready(p)&&abs(p.y-me.y)<.9&&far(p)<=biteReach).sort((a,b)=>far(a)-far(b)||a.role-b.role)[0]
}
/** Who throws when. In a volley every pet joins in, Boksul again and again. */
export function shots({trick,first}:Bite,places:readonly number[]):Shot[]{
 if(trick==='snowman')return [{place:first,at:build.go,big:true}]
 const others=places.filter(p=>p!==first)
 return [1.2,2.1,3].map(at=>({place:first,at,big:false})).concat(others.map((place,i)=>({place,at:1.5+i*.33,big:false}))).sort((a,b)=>a.at-b.at)
}
export const hitTime=(trick:Trick,s:Shot)=>s.at+flight[trick]
export const lastHit=(b:Bite,list:readonly Shot[])=>max(...list.map(s=>hitTime(b.trick,s)))
/** The pets are done a little before the friend has shaken the snow off. */
export const petsDone=(b:Bite,list:readonly Shot[])=>lastHit(b,list)+1.7
export const biteOver=(b:Bite,list:readonly Shot[])=>lastHit(b,list)+snowed

/** The friend under the snow: how much lies on them, how far they reel and how hard they shake. */
export function snowOn(b:Bite,list:readonly Shot[],age:number){
 const end=lastHit(b,list)+snowed-.7
 let cover=0,reel=0
 for(const s of list){
  const v=age-hitTime(b.trick,s)
  if(v<0)continue
  cover+=s.big?1:.17
  reel=max(reel,(s.big?.62:.24)*ramp(v/.09)*(1-ramp((v-.12)/(s.big?.75:.4))))
 }
 const shake=ramp((age-end)/.1)*ramp((end+.7-age)/.15)
 return {cover:min(1,cover)*(1-ramp((age-end-.2)/.4)),reel,shake}
}

const aim=(a:Point,b:Point)=>Math.atan2(b.x-a.x,b.z-a.z)
// Sideways and forwards from the owner, looking at the friend. The leader goes first.
const stands=[[1.3,.45],[-1.3,.25],[2.35,-.1],[-2.35,-.3],[1.75,-1.15]] as const
export function stand(owner:Point,target:Point,order:number,floor:Floor):Point|undefined{
 // The leader takes the side nearer the camera, where the owner does not hide them.
 const way=aim(owner,target),front=sin(way)>0?-1:1,side=stands[order]![0]*front,ahead=stands[order]![1]
 for(const s of [side,-side]){
  const p={x:owner.x+s*cos(way)+ahead*sin(way),z:owner.z-s*sin(way)+ahead*cos(way)}
  if(floor(p.x,p.z)!==null&&Math.hypot(p.x-target.x,p.z-target.z)>1.1)return p
 }
}
/** Arms up with the load, then the whole body follows the throw. `v` is seconds from letting go. */
function hurl(v:number,windup:number,heavy:boolean){
 const up=ramp((v+windup)/(windup*.6)),go=ramp((v+.06)/.12),rest=1-ramp((v-.25)/.3),strain=heavy?.05*sin(v*34)*up*(1-go):0
 return still(.25+2.1*up*(1-go)*rest,.2+(.5*up+1.2*go)*rest,{nod:(-.24*up*(1-go)+.5*go)*rest,lean:strain,bob:-.12*sin(PI*ramp((v+windup)/windup)),hop:(heavy?.42:.26)*sin(PI*max(0,min(1,(v+.12)/.36)))})
}
export function biteAct(b:Bite,list:readonly Shot[],place:number,order:number,pos:Point,owner:Owner,target:Point,age:number,floor:Floor):Act{
 const own=stand(owner,target,order,floor)??pos,yaw=aim(own,target),hit=lastHit(b,list)
 const act:Act={...own,yaw,run:false,roll:0,hop:0,speed:6,lead:place===b.first}
 // Bull's-eye: everyone jumps for joy.
 if(age>hit){const joy=abs(sin((age-hit)*PI*2+place));return {...act,pose:still(.4+1.8*joy,.2,{hop:.4*joy,nod:-.1})}}
 if(b.trick==='snowman'){
  if(place!==b.first)return {...act,pose:still(.35+.5*abs(sin(age*5+place)),.25,{hop:.08*abs(sin(age*5+place)),nod:.05})}
  if(age<build.roll)return {...act,pose:still(.3,.3)}
  if(age<build.lift){const push=sin(age*13);return {...act,pose:still(.2,1.05+.35*push,{nod:.3+.05*push,bob:-.16,lean:.05*push})}}
  return {...act,pose:hurl(age-build.go,build.go-build.lift,true)}
 }
 // Scoop up snow, throw, scoop up more.
 const next=list.find(s=>s.place===place&&age<s.at+.35)
 if(!next)return {...act,pose:still(.5+.6*abs(sin(age*6)),.2,{hop:.1*abs(sin(age*6))})}
 const v=age-next.at
 if(v<-.4){const pat=sin(age*17);return {...act,pose:still(.12,.8+.2*pat,{nod:.42,bob:-.22})}}
 return {...act,pose:hurl(v,.4,false)}
}
