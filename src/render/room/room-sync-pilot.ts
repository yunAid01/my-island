import type {Settlement} from '../../world/land/settlement.ts'
import {deskItems,roomDecor,roomKey,roomOptions,roomParts} from '../../world/homes/room-decor.ts'
import {validRoomFinish,type RoomFinish,type RoomFinishes} from '../../world/homes/room-finish-save.js'
import {housePlan} from '../../world/homes/house-plan.ts'
import {roomPieces} from '../../world/furniture/furniture.ts'
import {storeFurniture} from '../furniture/furniture-ledger.ts'
import type {RoomDesign} from './room-book.ts'
import type {Profile} from '../online/profile.ts'

// Explicit preview owner editor supplies the actual authenticated seat.
type Store=Pick<Storage,'getItem'>
const ownerSeat=(role:number)=>Number.isInteger(role)&&role>=0&&role<5?role%2:undefined
function finish(d:RoomDesign):RoomFinish{
 return {...Object.fromEntries(roomParts.map(k=>[k,d[k]])),desk:d.desk??1} as RoomFinish
}
export function migrateOwnerFinishes(home:Settlement,role:number,store:Store){
 const seat=ownerSeat(role)
 if(seat===undefined||home.roomFinishes!==undefined)return false
 const level=home.levels[seat]??0,rooms:RoomFinishes={}
 for(let room=0;room<=level;room++)try{
  const raw=store.getItem(roomKey(role,seat,room))
  if(!raw)continue
  const d=JSON.parse(raw)
  if(!d||typeof d!=='object'||Array.isArray(d)||!roomParts.some(k=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<roomOptions[k].length)&&!(Number.isInteger(d.desk)&&deskItems[d.desk]))continue
  rooms[room]=finish({...roomDecor(raw,seat,role>=2,room),desk:Number.isInteger(d.desk)&&deskItems[d.desk]?d.desk:1})
 }catch{ /* Old device data remains untouched. */ }
 if(!Object.keys(rooms).length)return false
 home.roomFinishes=rooms
 return true
}
export function ownerRoomDesign(home:Settlement,role:number,room:number):RoomDesign|undefined{
 const seat=ownerSeat(role)
 if(seat===undefined||!Number.isInteger(room)||room<0||room>home.levels[seat]!)return
 const plan=housePlan(home.levels[seat]!,room)
 return {...roomDecor(null,seat,role>=2,room),desk:1,...home.roomFinishes?.[room],pieces:roomPieces(home.furnitureRooms?.[seat+'.'+room],plan,home.furniture??[])}
}
// Stage only the owner's own room as one profile change. Never import another
// house's local copy or grant inventory. Existing room ledger and CAS stay in place.
export function stageOwnerRoom(home:Settlement,role:number,house:number,room:number,draft:RoomDesign){
 const seat=ownerSeat(role)
 if(seat===undefined||seat!==house||home.furnitureRooms===undefined||!Number.isInteger(room)||room<0||room>home.levels[seat]!)return false
 const next=finish(draft),pieces=draft.pieces??[]
 if(!validRoomFinish(next))return false
 const plan=housePlan(home.levels[seat]!,room),approved=roomPieces(pieces,plan,home.furniture??[])
 if(approved.length!==pieces.length||approved.some((piece,i)=>['index','x','z','turn'].some(k=>piece[k as keyof typeof piece]!==pieces[i]?.[k as keyof typeof piece])))return false
 if(!storeFurniture(home,seat+'.'+room,approved))return false
 home.roomFinishes={...home.roomFinishes,[room]:next}
 return true
}
export type DesignNotice={world:string,owner:number,revision:number}
// A local cache write alone is not a committed revision. Send only a small
// invalidation after the profile transport actually confirms it; visitors
// obtain a narrow server projection later, never the draft or full profile.
export async function designNoticeAfterCommit(profile:Pick<Profile,'flush'|'ready'|'locked'|'pending'|'revision'>,world:string,owner:number,before:number):Promise<DesignNotice|undefined>{
 if(ownerSeat(owner)===undefined||!world||!Number.isSafeInteger(before)||before<0)return
 try{await profile.flush()}catch{return}
 const revision=profile.revision()
 if(profile.ready()&&!profile.locked()&&!profile.pending()&&Number.isSafeInteger(revision)&&revision>before)return {world,owner,revision}
}
export function newerDesignNotice(active:{world:string,owner:number,revision:number},notice:DesignNotice){
 return active.world===notice.world&&active.owner===notice.owner&&Number.isSafeInteger(notice.revision)&&notice.revision>active.revision
}
