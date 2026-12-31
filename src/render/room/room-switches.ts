import type {RoomKey} from '../../world/homes/indoor-presence.ts'
import type {RoomUse} from '../../world/homes/room-use.ts'
import type {indoorPlay} from './indoor-play.ts'

// The fire, the starlight and everything with a switch, as one thing that
// friends in the same room share. Each hearth is remembered by its own number.
export function roomSwitches(play:ReturnType<typeof indoorPlay>,hearth:()=>number,room:()=>RoomKey|undefined){
 const cold=new Set<number>()
 let stars=false,told:(pour?:number)=>void=()=>{}
 play.onSwitch(pour=>told(pour))
 return {
  lit:()=>!cold.has(hearth()),stars:()=>stars,
  fire(){if(!cold.delete(hearth()))cold.add(hearth());told()},
  starlight(){stars=!stars;told()},
  dim(){stars=false},
  shared:{room,use:():RoomUse=>({on:play.switched(),cold:cold.has(hearth()),stars}),onChange(next:typeof told){told=next},
   adopt(u:RoomUse,pour?:number){play.adopt(u.on,pour);stars=u.stars;if(u.cold)cold.add(hearth());else cold.delete(hearth())}}
 }
}
