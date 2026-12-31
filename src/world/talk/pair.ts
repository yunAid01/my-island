import {worldReach} from '../homes/home-bounds.js'
import {validBoating,type Boating} from '../boats/boating.ts';import {publicFight,validFight,type FightPose} from '../combat/fight-pose.ts';import {isSeat} from '../homes/house-lots.ts'
import {publicGame,validPlay,type Game} from '../social/game-pose.ts'
import {validTank} from '../homes/home-tank.ts';import {validGoing,type Going} from '../social/walk-forecast.ts'
import {validMineMotion} from '../forge/mine-motion.ts'
import {cityClear} from '../city/city.ts'
import {validGear} from '../fishing/gear/fishing-gear.ts'
import {fits} from '../forge/rare-weapons.ts'
import {concessions} from '../park/theme-park.ts'
import {validRide,type RidePack} from '../park/ride-party.ts'
import {validTable,type TablePacket} from '../fair/fair-table.ts'
import {validCarpool,type CarpoolPacket} from '../vehicles/carpool.ts'
import {validAvatar,type Avatar} from '../wardrobe/avatar.ts';import {validHair,type Hair} from '../wardrobe/hair.ts'
import {validEnrollment} from '../accounts/enrollment.ts'
import {isFruit,validSnack,type Snack} from '../plaza/snack.ts'
import {workDuration,validHarvestCrop} from '../farming/farm-motion.ts'
import {isVehicle,type Vehicle} from '../vehicles/garage.ts'
import {validOutfit} from '../wardrobe/player-clothes.ts'
import {validDecor,type Decor} from '../plaza/village-decor.ts'
import {validYard,type Yard} from '../homes/yard.ts'
import {validPetJewels,type PetJewels} from '../pets/pet-shop.ts'
import {validOutfits,validPetTrail,validPetWear,validSiruSet,type PetId,type PetOutfits,type PetWear} from '../pets/pet-looks.ts'
import {isBoksulLook,type BoksulLook} from './boksul.ts'
import {residents} from '../residents/roster/neighbors.ts'
import {validRoomKey,type RoomKey} from '../homes/indoor-presence.ts'
import {validLooks,type Looks} from '../wardrobe/wardrobe.ts'
import {isTackle,isWeapon,isTool,type Tool} from '../forge/equipment.ts'
import {fish} from '../fishing/catalog/fishing.ts'
import {insects,bugSpec} from '../nature/insects.ts'
import {validLoose} from '../pet-home/loose.ts'
import {airtime,jumpHeight} from '../land/moon.ts'
import {isPlay} from '../fair/play.ts'
import {ids,type Region} from '../land/terrain.ts'
/** Somebody on foot aboard a cruise ship: place and heading in her own frame
 *  and which ship; -1 for the harbours, where the pose itself says it all. */
export type Deck=readonly [x:number,z:number,yaw:number,ship:number]
const validDeck=(v:unknown):v is Deck=>Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)&&Math.abs(v[0])<4.5&&Math.abs(v[1])<17&&Math.abs(v[2])<4&&[-1,0,1].includes(v[3])
export type FishingPose={phase:'cast'|'wait'|'bite'|'caught'|'miss',seconds:number,distance:number,level:number,net:boolean,species?:number,insect?:number}
export type Pose={fight?:FightPose,boat?:Boating,go?:Going,homeTank?:string[],gear?:string,relic?:Exclude<Region,'home'>,fair?:RidePack,table?:TablePacket,carpool?:CarpoolPacket,hammerOff?:true,hammerTarget?:number,hammerPower?:number,hammerKind?:number,game?:Game,
 rail?:true,deck?:Deck,tubes?:true,dizzy?:true,room?:RoomKey,park?:boolean,city?:boolean,avatar?:Avatar,hair?:Hair,snack?:Snack,daycare?:PetId[],loose?:number,crop?:number,wearing?:number,hat?:number,vehicle?:Vehicle,fireUntil?:number,decor?:Decor,yard?:Yard,boksul?:BoksulLook,companionLooks?:PetOutfits,companionJewels?:PetJewels,petOutfits?:PetOutfits,companionWear?:PetWear,companionTrail?:number,siru?:number,visiting?:number,looks?:Looks,jump?:number,fall?:boolean,fishing?:FishingPose,garden?:number,plot?:number,tool?:Tool,trip?:Trip,role:number,zone:Region|'room'|'travel',seed:number,x:number,y:number,z:number,yaw:number,wave:boolean,action:string,age:number}
export const isRole=(n:number)=>isSeat(n)
const canSnack=(p:Pose)=>p.zone==='travel'?p.park&&!p.fair&&!p.table&&concessions.some(f=>f.kind===p.snack?.kind):
 p.zone==='room'||p.zone==='home'||isFruit(p.snack?.kind)||p.snack?.kind==='tea'
const roomFields=new Set(['fight','go','boat','carpool','role','zone','room','park','avatar','hair','snack','daycare','loose','crop','seed','x','y','z','yaw','wave','action','age','jump','fall','tool','vehicle','wearing','fishing','trip','session','revision','serial','relic','gear','hat','table','fair','city','hammerOff','hammerTarget','hammerPower','hammerKind','game','companionLooks','rail','deck','tubes','dizzy','homeTank','companionJewels','companionWear','companionTrail','siru'] )
// Deliberately list public keys, including nested packets. Adding a field to
// the saved profile must never silently publish it to the guest room.
export function publicPose(p:Pose):Pose{
 const {role,zone,seed,x,y,z,yaw,wave,action,age,jump,fall,tool,fishing:f,trip:t}=p
 const fishing=f&&{phase:f.phase,net:f.net,level:f.level,seconds:f.seconds,distance:f.distance,species:f.species,
  ...(f.insect!==undefined&&Number.isInteger(f.insect)&&insects[f.insect]?{insect:f.insect}:{})}
 const trip=t&&{id:t.id,index:t.index,variant:t.variant,stage:t.stage,host:t.host,members:t.members}
 return {role,zone,seed,x,y,z,yaw,wave,action,age,jump,fall,tool,fishing,trip,
  ...(validTank(p.homeTank)?{homeTank:[...p.homeTank]}:{}),...(validGoing(p.go)?{go:p.go}:{}),...(validFight(p.fight)?{fight:publicFight(p.fight)}:{}),
  ...(fits(p.relic,tool)?{relic:p.relic}:{}),
  ...(isTackle(tool)&&validGear(p.gear)?{gear:p.gear}:{}),
  ...(p.carpool&&validCarpool(p.carpool,p)?{carpool:structuredClone(p.carpool)}:{}),
  ...(zone==='room'&&validRoomKey(p.room)?{room:p.room}:{}),
  ...(zone==='home'&&validBoating(p.boat)?{boat:structuredClone(p.boat)}:{}),...(zone==='home'&&p.rail===true?{rail:true,...(validDeck(p.deck)?{deck:[...p.deck] as unknown as Deck}:{})}:{}),...(zone==='home'&&p.tubes===true?{tubes:true}:{}),...(zone==='home'&&p.dizzy===true?{dizzy:true}:{}),
  ...(zone==='travel'&&p.park===true?{park:true}:{}),
  ...(zone==='travel'&&!p.park&&p.city===true&&cityClear(x,z)?{city:true}:{}),
  ...(validAvatar(p.avatar)?{avatar:p.avatar}:{}),...(validHair(p.hair)?{hair:p.hair}:{}),
  ...(canSnack(p)&&validSnack(p.snack)?{snack:{kind:p.snack.kind,age:p.snack.age}}:{}),
  ...(action==='harvest'&&validHarvestCrop(p.crop)?{crop:p.crop}:{}),
  ...(validRide(p.fair,p)?{fair:structuredClone(p.fair)}:{}),
  ...(validTable(p.table,p)?{table:structuredClone(p.table)}:{}),
  ...publicGame(p),
  ...(validOutfits(p.petOutfits??p.companionLooks,role%2)?{companionLooks:{...(p.petOutfits??p.companionLooks)}}:{}),
  ...(validPetJewels(p.companionJewels,role%2)?{companionJewels:{...p.companionJewels}}:{}),
  ...(validPetWear(p.companionWear,role%2)?{companionWear:{...p.companionWear}}:{}),...(validPetTrail(p.companionTrail)?{companionTrail:p.companionTrail}:{}),...(validSiruSet(p.siru)?{siru:p.siru}:{}),
  ...(validEnrollment(p.daycare,role)?{daycare:[...p.daycare]}:{}),...(validLoose(p.loose)?{loose:p.loose}:{}),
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
 if(p.homeTank!==undefined&&!validTank(p.homeTank)||p.go!==undefined&&!validGoing(p.go)||p.fight!==undefined&&!validFight(p.fight))return null
 if(p.relic!==undefined&&!fits(p.relic,p.tool))return null
 if(p.gear!==undefined&&(!isTackle(p.tool)||!validGear(p.gear)))return null
 if(p.carpool!==undefined&&!validCarpool(p.carpool,p))return null
 if(p.room!==undefined&&(p.zone!=='room'||!validRoomKey(p.room))||p.action==='mine'&&!validMineMotion(p.zone,p.room,p.age))return null
 if(p.tubes!==undefined&&(p.zone!=='home'||p.tubes!==true)||p.boat!==undefined&&(p.zone!=='home'||!validBoating(p.boat)||p.boat.on&&(p.vehicle!==undefined||p.rail)))return null
 if(p.rail!==undefined&&(p.zone!=='home'||p.rail!==true||p.vehicle!==undefined))return null
 if(p.deck!==undefined&&(p.rail!==true||!validDeck(p.deck)))return null
 if(p.dizzy!==undefined&&(p.zone!=='home'||p.dizzy!==true))return null
 if(p.park!==undefined&&(p.zone!=='travel'||p.park!==true))return null
 if(p.city!==undefined&&(p.zone!=='travel'||p.park||p.city!==true||!cityClear(p.x,p.z)))return null
 if(p.avatar!==undefined&&!validAvatar(p.avatar))return null
 if(p.fair!==undefined&&!validRide(p.fair,p))return null
 if(p.table!==undefined&&!validTable(p.table,p))return null
 if(!validPlay(p))return null
 if(p.snack!==undefined&&(!canSnack(p)||!validSnack(p.snack)))return null
 if(p.crop!==undefined&&(p.action!=='harvest'||!validHarvestCrop(p.crop)))return null
 if(p.daycare!==undefined&&!validEnrollment(p.daycare,p.role)||p.loose!==undefined&&!validLoose(p.loose))return null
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
  (p.fishing!==undefined&&(p.action!=='fish'||!validFishing(p.fishing)||p.fishing.insect!==undefined&&p.zone!==(bugSpec(p.fishing.insect)?.region??'home')))||
  (p.garden!==undefined&&(!Number.isSafeInteger(p.garden)||p.garden<0))||
  (p.plot!==undefined&&(!Number.isInteger(p.plot)||p.plot<0||p.plot>3))||
  (p.tool!==undefined&&!isTool(p.tool))||(p.trip!==undefined&&!validTrip(p.trip,p.role))||![...ids,'room','travel'].includes(p.zone)||!Number.isInteger(p.seed)||p.seed<0||p.seed>=100||
  ![p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<worldReach)||!Number.isFinite(p.yaw)||typeof p.wave!=='boolean'||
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
  if(host===undefined||!isRole(host)||!Array.isArray(members)||members.length<2||members.length>5||
   !members.every((role,i)=>isRole(role)&&(i===0||role>members[i-1]!))||
   !members.includes(host)||!members.includes(sender)||(trip.stage==='offer'&&sender!==host))return false
 }
 return !!trip&&typeof trip.id==='string'&&/^[a-zA-Z0-9-]{1,40}$/.test(trip.id)&&
  Number.isInteger(trip.index)&&trip.index>0&&trip.index<ids.length&&
  Number.isInteger(trip.variant)&&trip.variant>=0&&trip.variant<100&&
  ['offer','accept','decline','walk','ready','sail'].includes(trip.stage)
}
export const matches=(a:Trip,b?:Trip)=>a.id===b?.id&&a.index===b.index&&a.variant===b.variant
