import type {PlayId} from '../world/station-lines.ts'
import {laterRoom} from './later-room.ts'

// The departure board and the trips behind it arrive just after the island.
export function farIslands(reset:()=>void,notice:(text:string)=>void){
 const ticket=document.body.dataset.visit??'';delete document.body.dataset.visit
 const room=laterRoom(async()=>{
  const [{stationChoice},{islandTrip}]=await Promise.all([import('../render/station-choice.ts'),import('../render/island-trip.ts')])
  return {board:stationChoice(reset),trip:islandTrip(ticket,reset,notice)}
 },notice)
 return {
  away:()=>!!room.ready()?.trip.open(),
  open:()=>!!room.ready()?.board.open()||!!room.ready()?.trip.open(),
  offer(play:(id:PlayId)=>void,ready:()=>boolean){
   room.use(({board,trip})=>{if(ready())board.offer(id=>{if(id==='park'||id==='city')play(id);else trip.go(id)})})
  }
 }
}
