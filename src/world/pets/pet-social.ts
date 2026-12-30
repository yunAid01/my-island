import type {DanceStep} from '../quests/dance.ts'
import type {Floor} from '../park/parade.ts'

type Point={x:number,y:number,z:number}
type SocialPet=Point&{index:number,dragon:boolean}
type Cue={index:number,yaw:number,pose?:DanceStep}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const fade=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u)}
const pulse=(v:number)=>Math.max(0,1-v*v)**2
export const socialDelay=4.2,socialPeriod=5.7

// Stops are measured in accepted world-space movement, not wall time or a
// particular frame rate. Changing islands or regaining a visible party resets it.
export function petIdleClock(){
 let region='',previous:Point|undefined,idle=0
 function reset(){region='';previous=undefined;idle=0}
 function advance(key:string,owner:Point,dt:number,allowed:boolean){
  const step=Number.isFinite(dt)?Math.max(0,Math.min(.125,dt)):0
  const moving=previous&&(gap(previous,owner)>Math.max(.008,step*.12)||Math.abs(previous.y-owner.y)>.025)
  if(!allowed||region!==key||!previous||moving)idle=0
  else idle+=step
  region=key;previous={x:owner.x,y:owner.y,z:owner.z};return idle
 }
 return {advance,reset}
}
function clearBetween(a:Point,b:Point,floor:Floor){
 if(Math.abs(a.y-b.y)>.38)return false
 for(const u of [.14,.5,.86]){
  const y=floor(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u)
  if(y===null||Math.abs(y-(a.y+(b.y-a.y)*u))>.37)return false
 }
 return true
}
function gesture(age:number,reply:boolean,dragon:boolean,side:number):DanceStep|undefined{
 // Conversation sides overlap only in attention: the answering paw gesture
 // happens after the original greeting, not simultaneous jumping or spinning.
 const local=age-(reply?1.15:.32)
 if(local<0||local>1.18)return undefined
 const weight=fade(local/.20)*fade((1.18-local)/.21)
 const dip=pulse((local-.24)/.24),wave=pulse((local-.63)/.42)
 const paw=wave*(dragon?.54:.84),nod=(dragon?.21:.30)*dip
 const limb=(s:number)=>({open:.26+(s===side?paw:.15*weight),reach:.1+(s===side?paw:.06*weight),out:0,lift:0,kick:0})
 return {spin:0,turn:.08*weight*side,lean:.085*weight*side,shift:0,hop:0,bob:-.075*dip,nod,limbs:[limb(-1),limb(1)]}
}
/** One quiet, non-displacing exchange per idle window: a pet greets a
 * nearby companion (with a delayed reply), or acknowledges its owner.
 * Neither collision radii nor authoritative trail coordinates are changed. */
export function petSocialCues(owner:Point,pets:readonly SocialPet[],age:number,floor:Floor):Cue[]{
 if(!Number.isFinite(age)||age<socialDelay||!pets.length)return []
 const elapsed=age-socialDelay,slot=Math.floor(elapsed/socialPeriod),phase=elapsed-slot*socialPeriod
 if(phase>2.65)return []
 const actor=pets[slot%pets.length]!
 const nearby=pets.filter(p=>p!==actor&&gap(actor,p)>=.8&&gap(actor,p)<=2.95&&clearBetween(actor,p,floor))
 nearby.sort((a,b)=>gap(a,actor)-gap(b,actor)||a.index-b.index)
 const peer=nearby[0],target=peer??owner
 if(gap(actor,target)<.8||gap(actor,target)>3.5||!clearBetween(actor,target,floor))return []
 const yaw=(a:Point,b:Point)=>Math.atan2(b.x-a.x,b.z-a.z)
 const side=slot%2?1:-1
 const primary={index:actor.index,yaw:yaw(actor,target),pose:gesture(phase,false,actor.dragon,side)}
 return peer?[primary,{index:peer.index,yaw:yaw(peer,actor),pose:gesture(phase,true,peer.dragon,-side)}]:[primary]
}
