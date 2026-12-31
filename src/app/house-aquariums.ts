import type * as T from 'three'
import {interior} from '../render/room/room.ts'
import {otherHouseAquarium,personalAquariums,type LocalTankLink} from '../render/homes/home-aquarium.ts'
import type {Profile} from '../render/online/profile.ts'
import type {connect} from '../render/online/live.ts'
import {islandStorage,worldNames} from '../render/online/island-storage.ts'
import {decorationBook} from '../render/room/room-book.ts'
import {doorCard,visitQuestion} from '../render/talk/visit-cards.ts'
import {housePlan} from '../world/homes/house-plan.ts'
import {roomPieces} from '../world/furniture/furniture.ts'
import type {Settlement} from '../world/land/settlement.ts'
import {houseCalls} from './network/house-calls.ts'
import {roomUseWire} from './network/room-use-wire.ts'
import {roomSyncCalls} from './network/room-sync-calls.ts'
import {migrateOwnerFinishes} from '../render/room/room-sync-pilot.ts'
import {mainHomes,atHomeDoor} from '../world/homes/main-homes.ts'

export type HouseHost={localTank?:()=>LocalTankLink|undefined,reset:()=>void,active:()=>number,inventory:()=>Settlement,save:()=>boolean,locked:()=>boolean,profile:Profile|null,role:()=>number,
 live:ReturnType<typeof connect>|null,actor:()=>T.Group,notice:(text:string)=>void,free:()=>boolean}

export function houseAquariums(scene:T.Scene,{localTank,reset,active,inventory,save,locked,profile,role,live,actor,notice,free}:HouseHost){
 const sync=live?profile?.roomSync:undefined
 const tanks=personalAquariums({local:localTank,profile,role,peer:live?.get,reset}),room=interior(scene,reset,active,inventory,save,sync?()=>locked()||!profile?.ready():locked,tanks,sync?role:undefined)
 const name=(owner:number)=>worldNames[owner]??'친구',book=decorationBook()
 function mine(){
  const home=inventory(),seat=role()%2,level=Math.max(0,Math.min(3,home.levels[seat]??0)),owned=home.furniture??[]
  return Array.from({length:level+1},(_,i)=>{
   const plan=housePlan(level,i),look=book.read(seat,seat,plan,owned),placed=home.furnitureRooms?.[seat+'.'+i]
   return home.furnitureRooms?{...look,pieces:roomPieces(placed,plan,owned)}:look
  })
 }
 const otherDoor=(x:number,z:number)=>sync?mainHomes.find(h=>h.role!==role()&&worldNames[h.role]&&atHomeDoor(h.role,x,z))?.role:otherHouseAquarium(role(),x,z)
 const calls=sync?roomSyncCalls(sync,{role,name,notice,question:visitQuestion,send:(to,mail)=>live?.visit(to,mail)??false,
  async prepare(){
   if(!profile?.ready()||profile.locked()||!inventory().furnitureRooms)return false
   if(migrateOwnerFinishes(inventory(),role(),islandStorage))save()
   await profile.flush();return profile.ready()&&!profile.locked()&&!profile.pending()&&profile.revision()>0
  },inside:owner=>room.visitor()===owner,visible:()=>!document.hidden,refresh:snapshot=>room.refreshVisit(snapshot.owner,snapshot.rooms),
  welcome(snapshot){
   const {owner,rooms}=snapshot,p=actor().position
   if(!free()||room.inside()||document.querySelector('dialog[open]')||otherDoor(p.x,p.z)!==owner)return false
   reset();room.visit(actor(),owner,rooms);notice(name(owner)+'의 집에 놀러 왔어요!');return true
  }
 }):houseCalls({role,name,notice,mine,question:visitQuestion,send:(to,mail)=>live?.visit(to,mail)??false,
  welcome(owner,rooms){
   const p=actor().position
   if(!free()||room.inside()||document.querySelector('dialog[open]')||otherHouseAquarium(role(),p.x,p.z)!==owner){notice(name(owner)+'의 허락을 받았어요! 문 앞에서 다시 두드리면 들어갈 수 있어요.');return}
   reset();room.visit(actor(),owner,rooms);notice(name(owner)+'의 집에 놀러 왔어요!')
  }})
 live?.visits(calls.hear)
 if(live){setInterval(calls.tick,500);setInterval(roomUseWire(live,room.switches),700)}
 const nearby=(x:number,z:number)=>{
  const owner=otherDoor(x,z)
  if(owner===undefined)return
  if(!live?.get(owner))return sync?{label:name(owner)+'의 집 · 방문 불가',run:()=>notice('친구가 접속하면 문을 두드려 주세요.')}:tanks.nearby(x,z)
  if(calls.waiting()===owner)return {label:'대답 기다리는 중…',run:()=>notice(name(owner)+'의 대답을 기다리고 있어요.')}
  return {label:name(owner)+'의 집 방문하기',run:()=>{reset();doorCard(name(owner),()=>{if(!calls.ask(owner))notice('지금은 연결이 어려워요. 잠시 뒤 다시 해 봐요.')},()=>tanks.show(owner))}}
 }
 return {aquariums:{...tanks,nearby},room}
}
