import {freeSeat,roomSeats,type RoomSeat} from '../../world/homes/room-seats.ts'
import type {RoomPiece} from '../../world/furniture/furniture.ts'
import {themedSeat} from './indoor-play.ts'

// Who sits where in this room. The friends' side is filled in by whoever draws
// them; this player only ever takes a place that is still free.
export type Company={seats:()=>readonly RoomSeat[],held:Map<number,RoomSeat>,typing:(s:RoomSeat)=>boolean}
export function roomCompany(typing:Company['typing']){
 let seats:readonly RoomSeat[]=[]
 const held:Company['held']=new Map()
 const taken=()=>[...held.values()]
 return {
  view:{seats:()=>seats,held,typing} satisfies Company,
  lay(pieces:RoomPiece[],bed?:{x:number,z:number}){seats=roomSeats(pieces,bed,themedSeat);held.clear()},
  has:(key:number)=>seats.some(s=>s.key===key),
  free:(key:number,p:{x:number,z:number})=>freeSeat(seats,key,taken(),p),
  used:():ReadonlySet<number>=>new Set(taken().map(s=>s.key)),
  // Two who sat down in the same moment: the later seat number moves over, or
  // gets up again where there is room for one.
  yield(role:number,mine:RoomSeat|undefined,slide:(at:RoomSeat)=>void,rise:()=>void){
   if(!mine||![...held].some(([other,s])=>other<role&&s.x===mine.x&&s.z===mine.z))return
   const next=freeSeat(seats,mine.key,taken(),mine)
   if(next)slide(next);else rise()
  }
 }
}
