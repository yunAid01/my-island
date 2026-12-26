import {residents} from './neighbors.ts'
import {club} from './residents/club/people.ts'
import type {Pose} from './pair.ts'
import {shopRooms,type ShopRoom} from './shop-interiors.ts'

const houses=['house:0','house:1','house:2','house:3'] as const
export type RoomKey=typeof houses[number]|`${typeof houses[number]}:${1|2|3}`|'annex'|ShopRoom|'furniture-store'|`cottage:${string}`
const keys=new Set<string>([...houses,...houses.flatMap(key=>[1,2,3].map(n=>key+':'+n)),'annex',...shopRooms,'furniture-store',...residents.map(([first])=>'cottage:'+first!.id),...Object.keys(club).map(id=>'cottage:'+id)])

export function validRoomKey(value:unknown):value is RoomKey{
 return typeof value==='string'&&keys.has(value)
}

// Houses use the same two local indices in both pairs of player seats.
export function houseKey(id:number,role:number,room=0):RoomKey{
 if(id===2&&!room)return 'annex'
 if(id!==0&&id!==1)throw new RangeError('Unknown house')
 const key=houses[(role>=2?2:0)+id]!+(room?':'+room:'')
 if(!validRoomKey(key))throw new RangeError('Unknown room')
 return key
}

export function cottageKey(id:string):RoomKey{
 const key='cottage:'+id
 if(!validRoomKey(key))throw new RangeError('Unknown resident')
 return key
}

export function sameRoom(p:Pose|null|undefined,key:RoomKey):p is Pose{
 return p?.zone==='room'&&p.room===key&&validRoomKey(key)
}
