import {residents} from './neighbors.ts'
import type {Pose} from './pair.ts'

const houses=['house:0','house:1','house:2','house:3'] as const
export type RoomKey=typeof houses[number]|'annex'|`cottage:${string}`
const keys=new Set<string>([...houses,'annex',...residents.map(([first])=>'cottage:'+first!.id)])

export function validRoomKey(value:unknown):value is RoomKey{
 return typeof value==='string'&&keys.has(value)
}

// Houses use the same two local indices in both pairs of player seats.
export function houseKey(id:number,role:number):RoomKey{
 if(id===2)return 'annex'
 if(id!==0&&id!==1)throw new RangeError('Unknown house')
 return houses[(role>=2?2:0)+id]!
}

export function cottageKey(id:string):RoomKey{
 const key='cottage:'+id
 if(!validRoomKey(key))throw new RangeError('Unknown resident')
 return key
}

export function sameRoom(p:Pose|null|undefined,key:RoomKey):p is Pose{
 return p?.zone==='room'&&p.room===key&&validRoomKey(key)
}
