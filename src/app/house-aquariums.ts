import type * as T from 'three'
import {interior} from '../render/room.ts'
import {otherHouseAquarium,personalAquariums} from '../render/home-aquarium.ts'
import type {Profile} from '../render/profile.ts'
import type {connect} from '../render/live.ts'
import {worldNames} from '../render/island-storage.ts'
import {decorationBook} from '../render/room-book.ts'
import {doorCard,visitQuestion} from '../render/visit-cards.ts'
import {housePlan} from '../world/house-plan.ts'
import {roomPieces} from '../world/furniture.ts'
import type {Settlement} from '../world/settlement.ts'
import {houseCalls} from './network/house-calls.ts'

export type HouseHost={reset:()=>void,active:()=>number,inventory:()=>Settlement,save:()=>boolean,locked:()=>boolean,profile:Profile|null,role:()=>number,
 live:ReturnType<typeof connect>|null,actor:()=>T.Group,notice:(text:string)=>void,free:()=>boolean}

export function houseAquariums(scene:T.Scene,{reset,active,inventory,save,locked,profile,role,live,actor,notice,free}:HouseHost){
 const tanks=personalAquariums({profile,role,peer:live?.get,reset}),room=interior(scene,reset,active,inventory,save,locked,tanks)
 const name=(owner:number)=>worldNames[owner]??'친구',book=decorationBook()
 function mine(){
  const home=inventory(),seat=role()%2,level=Math.max(0,Math.min(3,home.levels[seat]??0)),owned=home.furniture??[]
  return Array.from({length:level+1},(_,i)=>{
   const plan=housePlan(level,i),look=book.read(seat,seat,plan,owned),placed=home.furnitureRooms?.[seat+'.'+i]
   return home.furnitureRooms?{...look,pieces:roomPieces(placed,plan,owned)}:look
  })
 }
 const calls=houseCalls({role,name,notice,mine,question:visitQuestion,send:(to,mail)=>live?.visit(to,mail)??false,
  welcome(owner,rooms){
   const p=actor().position
   if(!free()||room.inside()||document.querySelector('dialog[open]')||otherHouseAquarium(role(),p.x,p.z)!==owner){notice(name(owner)+'의 허락을 받았어요! 문 앞에서 다시 두드리면 들어갈 수 있어요.');return}
   reset();room.visit(actor(),owner,rooms);notice(name(owner)+'의 집에 놀러 왔어요!')
  }})
 live?.visits(calls.hear)
 if(live)setInterval(calls.tick,500)
 const nearby=(x:number,z:number)=>{
  const owner=otherHouseAquarium(role(),x,z)
  if(owner===undefined)return
  if(!live?.get(owner))return tanks.nearby(x,z)
  if(calls.waiting()===owner)return {label:'대답 기다리는 중…',run:()=>notice(name(owner)+'의 대답을 기다리고 있어요.')}
  return {label:name(owner)+'의 집 방문하기',run:()=>{reset();doorCard(name(owner),()=>{if(!calls.ask(owner))notice('지금은 연결이 어려워요. 잠시 뒤 다시 해 봐요.')},()=>tanks.show(owner))}}
 }
 return {aquariums:{...tanks,nearby},room}
}
