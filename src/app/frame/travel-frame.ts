import type * as T from 'three'
import type {watercraftRide} from '../../render/boats/watercraft-ride.ts'
import type {cityVisit} from '../city-visit.ts'
import type {themePark} from '../../render/theme-park/theme-park.ts'
import type {connect} from '../../render/online/live.ts'
import type {avatarChoices} from '../../render/people/player-avatar.ts'
import type {haircuts} from '../../render/people/hair-cut.ts'
import type {tailorMenu} from '../../render/wardrobe/tailor-menu.ts'
import type {petTeams} from '../../render/pets/pet-teams.ts'
import type {yardVisitors} from '../../render/homes/yard-visitors.ts'
import type {crew} from '../../render/people/crew.ts'
import type {carpool} from '../../render/vehicles/carpool.ts'
import type {fairTable} from '../../render/fair/fair-table.ts'
import type {fishing} from '../../render/fishing/angling/fishing.ts'
import type {islandChat} from '../../render/talk/chat.ts'
import type {movementInput} from '../movement-input.ts'
type TravelContext={
 renderer:T.WebGLRenderer,role:number,players:readonly [{root:T.Object3D},{root:T.Object3D}],
 boats:ReturnType<typeof watercraftRide>,city:ReturnType<typeof cityVisit>,fair:ReturnType<typeof themePark>,
 live:ReturnType<typeof connect>|null,choices:ReturnType<typeof avatarChoices>,hairs:ReturnType<typeof haircuts>,tailor:ReturnType<typeof tailorMenu>,
 companions:ReturnType<typeof petTeams>,school:ReturnType<typeof yardVisitors>,roster:ReturnType<typeof crew>|null,
 convoy:ReturnType<typeof carpool>,tables:ReturnType<typeof fairTable>,angler:ReturnType<typeof fishing>,
 chat:ReturnType<typeof islandChat>,movement:ReturnType<typeof movementInput>,farAway:()=>boolean,farRide?:(renderer:T.WebGLRenderer,dt:number,clock:number)=>void
}

// A visited scene owns the frame; preserve each zone's distinct pose and pet packet.
export function travelFrame({renderer,role,players,boats,city,fair,live,choices,hairs,tailor,companions,school,roster,convoy,tables,angler,chat,movement,farAway,farRide}:TravelContext){
 return function frame(active:0|1,dt:number,t:number,elapsed:number,sharedSeconds:number){
  // The island's own frame draws itself; only the train ride is drawn here. Publish an ordinary away
  // pose so other players never see a frozen avatar or stale work at the station.
  if(farAway()){
   farRide?.(renderer,elapsed,sharedSeconds)
   const p=players[active].root
   if(live)live.update({role,avatar:choices.get(active),hair:hairs.hair(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,x:p.position.x,y:p.position.y,z:p.position.z,yaw:p.rotation.y,action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
   return true
  }
  if(boats.inside()){
   const input=movement.axes(),p=players[active].root
   if(live)live.update({role,avatar:choices.get(active),hair:hairs.hair(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,x:p.position.x,y:p.position.y,z:p.position.z,yaw:p.rotation.y,action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
   boats.frame(renderer,input.x,input.z,dt,t);chat.draw();return true
  }
  // Local-only campus preview never publishes a city pose or a home save.
  if(city.campusOpen()){city.campusFrame(renderer,dt,sharedSeconds);return true}
  if(city.open()){
   roster?.tick()
   city.frame(renderer,elapsed,sharedSeconds,live?.others()??[])
   angler.gallery(renderer,t)
   chat.draw(city.walking()?city.chatView():undefined,city.speaker,true)
   if(live&&city.open())live.update({role,avatar:choices.get(active),hair:hairs.hair(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,
    ...(city.walking()?{city:true}:{}),...city.point(),action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
   return true
  }
  if(fair.open()){
   roster?.tick()
   convoy.stop()
   const nearby=live?.others()??[]
   tables.tick(nearby)
   fair.frame(renderer,elapsed,nearby)
   angler.gallery(renderer,t)
   chat.draw(fair.chatView(),fair.speaker,true)
   if(live){
    const a=fair.point(),pos=a.position
    live.update({role,avatar:choices.get(active),hair:hairs.hair(active),wearing:tailor.wearing(active),hat:tailor.hat(active),zone:'travel',seed:0,
     ...(fair.walking()?{park:true,table:tables.packet(),fair:fair.packet(),snack:fair.snack()}:{}),x:pos.x,y:pos.y,z:pos.z,yaw:a.rotation.y,action:'',age:0,wave:false,...companions.packet(active),...school.packet(active)})
   }
   return true
  }
  return false
 }
}
