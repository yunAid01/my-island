import {sameRoom,type RoomKey} from '../../world/homes/indoor-presence.ts'
import {readRoomUse,type RoomUse,type RoomUseMail} from '../../world/homes/room-use.ts'
import type {Pose} from '../../world/talk/pair.ts'

type Wire={visit:(to:number,mail:object)=>boolean,visits:(hear:(from:number,mail:unknown)=>void)=>void,others:()=>readonly Pose[]}
export type RoomSwitches={room:()=>RoomKey|undefined,use:()=>RoomUse,adopt:(use:RoomUse,pour?:number)=>void,onChange:(told:(pour?:number)=>void)=>void}
// Tells friends in the same room what was just switched, and asks whoever is
// already there on the way in. Pages that do not know the letter ignore it.
export function roomUseWire(wire:Wire,here:RoomSwitches){
 let room:RoomKey|undefined,known=false,asked=0
 const mates=()=>room?wire.others().filter(p=>sameRoom(p,room!)).map(p=>p.role):[]
 const letter=(pour?:number):RoomUseMail=>({kind:'room-use',room:room!,...here.use(),...pour===undefined?{}:{pour}})
 here.onChange(pour=>{
  tick()
  if(!room)return
  known=true
  for(const role of mates())wire.visit(role,letter(pour))
 })
 wire.visits((from,raw)=>{
  const m=readRoomUse(raw)
  if(!m||m.room!==here.room())return
  tick()
  if(m.kind==='room-use'){known=true;here.adopt(m,m.pour);return}
  // Somebody who has only just come in has nothing to tell yet.
  if(known)wire.visit(from,letter())
 })
 function tick(){
  const next=here.room()
  if(next!==room){room=next;known=false;asked=0}
  if(!room||known)return
  const others=mates()
  if(!others.length||asked>=3){known=true;return}
  asked++
  for(const role of others)wire.visit(role,{kind:'room-ask',room})
 }
 return tick
}
