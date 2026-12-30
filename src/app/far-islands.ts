import {islesOpen,lineOpen,type LapId,type PlayId} from '../world/travel/station-lines.ts'
import type {WebGLRenderer} from 'three'
import type {Traveller} from '../render/island-ride/party.ts'
import type {Till} from '../render/island-ride/life/counter.ts'
import type {Terminal} from '../render/park/park-express.ts'
import {laterRoom} from './later-room.ts'

// The departure board and the trips behind it arrive just after the island.
// Islands that are closed (world/station-lines.ts) are never loaded.
export function farIslands(reset:()=>void,notice:(text:string)=>void,who:Traveller,till:Till){
 const ticket=document.body.dataset.visit??'';delete document.body.dataset.visit
 const room=laterRoom(async()=>{
  const [{stationChoice},{parkExpress},far]=await Promise.all([import('../render/city/station-choice.ts'),import('../render/park/park-express.ts'),islesOpen()?import('../render/travel/island-trip.ts'):undefined])
  return {board:stationChoice(reset),express:parkExpress(who,reset,notice),trip:far?.islandTrip(ticket,reset,notice,who,till)}
 },notice)
 return {
  // The trip there and back is drawn with the game's own picture-maker.
  frame(renderer:WebGLRenderer,dt:number,clock:number){
   const now=room.ready()
   if(now?.express.open())now.express.frame(renderer,dt,clock);else now?.trip?.frame(renderer,dt,clock)
  },
  away:()=>!!room.ready()?.trip?.open()||!!room.ready()?.express.open(),
  open:()=>!!room.ready()?.board.open()||!!room.ready()?.trip?.open()||!!room.ready()?.express.open(),
  offer(play:(id:PlayId|LapId)=>void,ready:()=>boolean){
   room.use(({board,trip})=>{if(ready())board.offer(id=>{if(id==='lap')return play(id);if(!lineOpen(id))return;if(id==='park'||id==='city')play(id);else trip?.go(id)})})
  },
  toPark(park:Terminal,ready:()=>boolean,leave:()=>void){room.use(({express})=>{if(ready()){leave();express.go(park)}})},
  fromPark(){room.use(({express})=>express.home())}
 }
}
