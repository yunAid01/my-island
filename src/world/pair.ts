import {validTank} from './home-tank.ts'
import {validMineMotion} from './mine-motion.ts'
import {cityClear} from './city.ts'
import {validGear} from './fishing-gear.ts'
import {fits} from './rare-weapons.ts'
import {concessions} from './theme-park.ts'
import {validRide,type RidePack} from './ride-party.ts'
import {validTable,type TablePacket} from './fair-table.ts'
import {validCarpool,type CarpoolPacket} from './carpool.ts'
import {validAvatar,type Avatar} from './avatar.ts';import {validHair,type Hair} from './hair.ts'
import {validEnrollment} from './enrollment.ts'
import {isFruit,validSnack,type Snack} from './snack.ts'
import {workDuration,validHarvestCrop} from './farm-motion.ts'
import {isVehicle,type Vehicle} from './garage.ts'
import {validOutfit} from './player-clothes.ts'
import {validDecor,type Decor} from './village-decor.ts'
import {validYard,type Yard} from './yard.ts'
import {validPetJewels,type PetJewels} from './pet-shop.ts'
import {validOutfits,validPetTrail,validPetWear,validSiruSet,type PetId,type PetOutfits,type PetWear} from './pet-looks.ts'
import {isBoksulLook,type BoksulLook} from './boksul.ts'
import {residents} from './neighbors.ts'
import {validRoomKey,type RoomKey} from './indoor-presence.ts'
import {validLooks,type Looks} from './wardrobe.ts'
import {isWeapon,isTool,type Tool} from './equipment.ts'
import {fish} from './fishing.ts'
import {insects} from './insects.ts'
import {airtime,jumpHeight} from './moon.ts'
import {isPlay} from './play.ts'
import {ids,type Region} from './terrain.ts'
export type FishingPose={phase:'cast'|'wait'|'bite'|'caught'|'miss',seconds:number,distance:number,level:number,net:boolean,species?:number,insect?:number}
export type Pose={homeTank?:string[],gear?:string,relic?:Exclude<Region,'home'>,fair?:RidePack,table?:TablePacket,carpool?:CarpoolPacket,hammerOff?:true,hammerTarget?:number,hammerPower?:number,
 rail?:true,tubes?:true,dizzy?:true,room?:RoomKey,park?:boolean,city?:boolean,avatar?:Avatar,hair?:Hair,snack?:Snack,daycare?:PetId[],crop?:number,wearing?:number,hat?:number,vehicle?:Vehicle,fireUntil?:number,decor?:Decor,yard?:Yard,boksul?:BoksulLook,companionLooks?:PetOutfits,companionJewels?:PetJewels,petOutfits?:PetOutfits,companionWear?:PetWear,companionTrail?:number,siru?:number,visiting?:number,looks?:Looks,jump?:number,fall?:boolean,fishing?:FishingPose,garden?:number,plot?:number,tool?:Tool,trip?:Trip,role:number,zone:Region|'room'|'travel',seed:number,x:number,y:number,z:number,yaw:number,wave:boolean,action:string,age:number}
export const isRole=(n:number)=>Number.isInteger(n)&&n>=0&&n<4
const canSnack=(p:Pose)=>p.zone==='travel'?p.park&&!p.fair&&!p.table&&concessions.some(f=>f.kind===p.snack?.kind):
 p.zone==='room'||p.zone==='home'||isFruit(p.snack?.kind)||p.snack?.kind==='tea'
const validPower=(n:number)=>Number.isInteger(n)&&n>0&&n<=100
const roomFields=new Set(['carpool','role','zone','room','park','avatar','hair','snack','daycare','crop','seed','x','y','z','yaw','wave','action','age','jump','fall','tool','vehicle','wearing','fishing','trip','session','revision','serial','relic','gear','hat','table','fair','city','hammerOff','hammerTarget','hammerPower','companionLooks','rail','tubes','dizzy','homeTank','companionJewels','companionWear','companionTrail','siru'] )
// Deliberately list public keys, including nested packets. Adding a field to
// the saved profile must never silently publish it to the guest room.
export function publicPose(p:Pose):Pose{
 const {role,zone,seed,x,y,z,yaw,wave,action,age,jump,fall,tool,fishing:f,trip:t}=p
 const fishing=f&&{phase:f.phase,net:f.net,level:f.level,seconds:f.seconds,distance:f.distance,species:f.species,
  ...(f.insect!==undefined&&Number.isInteger(f.insect)&&insects[f.insect]?{insect:f.insect}:{})}
 const trip=t&&{id:t.id,index:t.index,variant:t.variant,stage:t.stage,host:t.host,members:t.members}
 return {role,zone,seed,x,y,z,yaw,wave,action,age,jump,fall,tool,fishing,trip,
  ...(validTank(p.homeTank)?{homeTank:[...p.homeTank]}:{}),
  ...(fits(p.relic,tool)?{relic:p.relic}:{}),
  ...((tool==='rod'||tool==='net')&&validGear(p.gear)?{gear:p.gear}:{}),
  ...(p.carpool&&validCarpool(p.carpool,p)?{carpool:structuredClone(p.carpool)}:{}),
  ...(zone==='room'&&validRoomKey(p.room)?{room:p.room}:{}),
  ...(zone==='home'&&p.rail===true?{rail:true}:{}),...(zone==='home'&&p.tubes===true?{tubes:true}:{}),...(zone==='home'&&p.dizzy===true?{dizzy:true}:{}),
  ...(zone==='travel'&&p.park===true?{park:true}:{}),
  ...(zone==='travel'&&!p.park&&p.city===true&&cityClear(x,z)?{city:true}:{}),
  ...(validAvatar(p.avatar)?{avatar:p.avatar}:{}),...(validHair(p.hair)?{hair:p.hair}:{}),
  ...(canSnack(p)&&validSnack(p.snack)?{snack:{kind:p.snack.kind,age:p.snack.age}}:{}),
  ...(action==='harvest'&&validHarvestCrop(p.crop)?{crop:p.crop}:{}),
  ...(validRide(p.fair,p)?{fair:structuredClone(p.fair)}:{}),
  ...(validTable(p.table,p)?{table:structuredClone(p.table)}:{}),
  ...(p.hammerOff===true?{hammerOff:true}:{}),
  ...(action==='hammer'&&p.hammerTarget!==undefined&&isRole(p.hammerTarget)&&p.hammerTarget!==role?{hammerTarget:p.hammerTarget,...(p.hammerPower&&validPower(p.hammerPower)?{hammerPower:p.hammerPower}:{})}:{}),
  ...(validOutfits(p.petOutfits??p.companionLooks,role%2)?{companionLooks:{...(p.petOutfits??p.companionLooks)}}:{}),
  ...(validPetJewels(p.companionJewels,role%2)?{companionJewels:{...p.companionJewels}}:{}),
  ...(validPetWear(p.companionWear,role%2)?{companionWear:{...p.companionWear}}:{}),...(validPetTrail(p.companionTrail)?{companionTrail:p.companionTrail}:{}),...(validSiruSet(p.siru)?{siru:p.siru}:{}),
  ...(validEnrollment(p.daycare,role)?{daycare:[...p.daycare]}:{}),
  ...(validOutfit(p.hat)?{hat:p.hat}:{}),
  ...(p.vehicle?{vehicle:p.vehicle}:{}),...(p.wearing&&validOutfit(p.wearing)?{wearing:p.wearing}:{})}
}
function validFishing(p:FishingPose){
 return !!p&&['cast','wait','bite','caught','miss'].includes(p.phase)&&
  Number.isFinite(p.seconds)&&p.seconds>=0&&p.seconds<=6&&Number.isFinite(p.distance)&&p.distance>=0&&p.distance<=20&&
  Number.isFinite(p.level)&&Math.abs(p.level)<220&&typeof p.net==='boolean'&&
  (p.insect!==undefined?p.net&&p.phase==='caught'&&p.species===undefined&&Number.isInteger(p.insect)&&!!insects[p.insect]:
   p.phase==='caught'?p.species!==undefined&&Number.isInteger(p.species)&&!!fish[p.species]:p.species===undefined)
}
export function readPose(value:unknown,role:number,paired=false):Pose|null{
 if(!value||typeof value!=='object')return null
 const p=value as Pose
 if(!isRole(role)||!isRole(p.role)||role===p.role)return null
 if(p.role>=2&&!(paired&&p.role===(role^1))&&Object.keys(p).some(key=>!roomFields.has(key)))return null
 if(p.homeTank!==undefined&&!validTank(p.homeTank))return null
 if(p.relic!==undefined&&!fits(p.relic,p.tool))return null
 if(p.gear!==undefined&&(p.tool!=='rod'&&p.tool!=='net'||!validGear(p.gear)))return null
 if(p.carpool!==undefined&&!validCarpool(p.carpool,p))return null
 if(p.room!==undefined&&(p.zone!=='room'||!validRoomKey(p.room))||p.action==='mine'&&!validMineMotion(p.zone,p.room,p.age))return null
 if(p.tubes!==undefined&&(p.zone!=='home'||p.tubes!==true))return null
 if(p.rail!==undefined&&(p.zone!=='home'||p.rail!==true||p.vehicle!==undefined))return null
 if(p.dizzy!==undefined&&(p.zone!=='home'||p.dizzy!==true))return null
 if(p.park!==undefined&&(p.zone!=='travel'||p.park!==true))return null
 if(p.city!==undefined&&(p.zone!=='travel'||p.park||p.city!==true||!cityClear(p.x,p.z)))return null
 if(p.avatar!==undefined&&!validAvatar(p.avatar))return null
 if(p.fair!==undefined&&!validRide(p.fair,p))return null
 if(p.table!==undefined&&!validTable(p.table,p))return null
 if(p.hammerOff!==undefined&&(p.hammerOff!==true||p.action==='hammer'))return null
 if(p.hammerPower!==undefined&&(p.hammerTarget===undefined||!validPower(p.hammerPower)))return null
 if(p.hammerTarget!==undefined&&(p.action!=='hammer'||!isRole(p.hammerTarget)||p.hammerTarget===p.role||p.zone==='travel'||p.zone==='room'))return null
 if(p.snack!==undefined&&(!canSnack(p)||!validSnack(p.snack)))return null
 if(p.crop!==undefined&&(p.action!=='harvest'||!validHarvestCrop(p.crop)))return null
 if(p.daycare!==undefined&&!validEnrollment(p.daycare,p.role))return null
 if(p.companionLooks!==undefined&&!validOutfits(p.companionLooks,p.role%2))return null
 if(p.companionJewels!==undefined&&!validPetJewels(p.companionJewels,p.role%2)||p.companionWear!==undefined&&!validPetWear(p.companionWear,p.role%2)||p.companionTrail!==undefined&&!validPetTrail(p.companionTrail))return null
 if((p.visiting!==undefined&&(p.zone!=='home'||!Number.isInteger(p.visiting)||p.visiting<0||p.visiting>=residents.length))||
  (p.hat!==undefined&&!validOutfit(p.hat))||(p.wearing!==undefined&&!validOutfit(p.wearing))||
  (p.vehicle!==undefined&&(!isVehicle(p.vehicle)||p.zone==='room'||p.zone==='travel'||p.action!==''))||
  (p.fireUntil!==undefined&&(!Number.isSafeInteger(p.fireUntil)||p.fireUntil<0))||
  (p.decor!==undefined&&(!validDecor(p.decor)||p.decor.some(piece=>piece.length!==4)))||
  (p.yard!==undefined&&!validYard(p.yard))||
  (p.petOutfits!==undefined&&!validOutfits(p.petOutfits,p.role%2))||
  (p.boksul!==undefined&&(p.role%2!==0||!isBoksulLook(p.boksul)))||
  (p.looks!==undefined&&!validLooks(p.looks))||
  (p.jump!==undefined&&(p.zone!=='moon'||!Number.isFinite(p.jump)||p.jump<0||p.jump>=airtime))||
  (p.fall!==undefined&&typeof p.fall!=='boolean')||
  (p.fishing!==undefined&&(p.action!=='fish'||!validFishing(p.fishing)||p.fishing.insect!==undefined&&p.zone!=='home'))||
  (p.garden!==undefined&&(!Number.isSafeInteger(p.garden)||p.garden<0))||
  (p.plot!==undefined&&(!Number.isInteger(p.plot)||p.plot<0||p.plot>3))||
  (p.tool!==undefined&&!isTool(p.tool))||(p.trip!==undefined&&!validTrip(p.trip,p.role))||![...ids,'room','travel'].includes(p.zone)||!Number.isInteger(p.seed)||p.seed<0||p.seed>=100||
  ![p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<220)||!Number.isFinite(p.yaw)||typeof p.wave!=='boolean'||
  (isWeapon(p.action)?p.tool!==p.action:!isPlay(p.action)&&!['','dig','plant','water','harvest','chop','build','fish','mine'].includes(p.action))||!Number.isFinite(p.age)||p.age<0||p.age>Math.max(2,workDuration(p.action)))return null
 if(p.siru!==undefined&&!validSiruSet(p.siru))return null
 // A cut this client has never heard of shows as the character's own hair.
 return p.hair!==undefined&&!validHair(p.hair)?{...p,hair:undefined}:p
}
export const peerLift=(p:Pose,elapsed:number)=>p.zone==='moon'&&p.jump!==undefined?jumpHeight(p.jump+elapsed):0
// Align online weather and moving scenery independently of each page's start time.
// Slew small clock corrections so a fresh round-trip sample doesn't jerk motion.
export function islandClock(){
 let offset:number|undefined,last=0
 return (local:number,serverMs?:number)=>{
  if(serverMs===undefined)return local
  const desired=serverMs/1000-local,limit=Math.max(0,local-last)*.1
  last=local
  if(offset===undefined||Math.abs(desired-offset)>2)offset=desired
  else offset+=Math.max(-limit,Math.min(limit,desired-offset))
  return local+offset
 }
}
export const samePlace=(p:Pose,id:Region,seed:number)=>p.zone===id&&(id==='home'||p.seed===seed)
export type Trip={id:string,index:number,variant:number,stage:'offer'|'accept'|'decline'|'walk'|'ready'|'sail',host?:number,members?:number[]}
function validTrip(trip:Trip,sender:number){
 if(trip&&(trip.host!==undefined||trip.members!==undefined)){
  const {host,members}=trip
  if(host===undefined||!isRole(host)||!Array.isArray(members)||members.length<2||members.length>4||
   !members.every((role,i)=>isRole(role)&&(i===0||role>members[i-1]!))||
   !members.includes(host)||!members.includes(sender)||(trip.stage==='offer'&&sender!==host))return false
 }
 return !!trip&&typeof trip.id==='string'&&/^[a-zA-Z0-9-]{1,40}$/.test(trip.id)&&
  Number.isInteger(trip.index)&&trip.index>0&&trip.index<ids.length&&
  Number.isInteger(trip.variant)&&trip.variant>=0&&trip.variant<100&&
  ['offer','accept','decline','walk','ready','sail'].includes(trip.stage)
}
export const matches=(a:Trip,b?:Trip)=>a.id===b?.id&&a.index===b.index&&a.variant===b.variant
