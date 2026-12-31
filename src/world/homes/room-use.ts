import {validRoomKey,type RoomKey} from './indoor-presence.ts'

// What is switched on in a room, so that everyone inside sees the same lamps,
// music and fire. It lasts as long as somebody is there and is never saved.
export type RoomUse={on:number[],cold:boolean,stars:boolean}
export type RoomUseMail={kind:'room-ask',room:RoomKey}|{kind:'room-use',room:RoomKey,on:number[],cold:boolean,stars:boolean,pour?:number}
const mostKeys=70,topKey=99*mostKeys
const keyed=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<topKey
export function readRoomUse(raw:unknown):RoomUseMail|undefined{
 if(!raw||typeof raw!=='object')return
 const {kind,room,on,cold,stars,pour}=raw as Record<string,unknown>
 if(!validRoomKey(room))return
 if(kind==='room-ask')return {kind,room}
 if(kind!=='room-use'||!Array.isArray(on)||on.length>mostKeys||!on.every(keyed)||typeof cold!=='boolean'||typeof stars!=='boolean'||pour!==undefined&&!keyed(pour))return
 return {kind,room,on:[...new Set(on)],cold,stars,...pour===undefined?{}:{pour}}
}
