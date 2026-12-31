import type * as T from 'three'
import {indoorPose,type IndoorView} from '../../render/people/roommates.ts'
import {chosenRare} from '../../world/forge/rare-weapons.ts'
import type {Tool} from '../../world/forge/equipment.ts'
import type {connect} from '../../render/online/live.ts'
import type {avatarChoices} from '../../render/people/player-avatar.ts'
import type {haircuts} from '../../render/people/hair-cut.ts'
import type {tailorMenu} from '../../render/wardrobe/tailor-menu.ts'
import type {petTeams} from '../../render/pets/pet-teams.ts'
import type {yardVisitors} from '../../render/homes/yard-visitors.ts'
import type {islandChat} from '../../render/talk/chat.ts'
import type {movementInput} from '../movement-input.ts'
import type {Profile} from '../../render/online/profile.ts'
import type {workshop} from '../../render/workshop/workshop.ts'
import type {roommates} from '../../render/people/roommates.ts'
import type {neighbors} from '../../render/residents/neighbors.ts'
import type {WalkInShops} from '../../render/shops/walk-in-shops.ts'
import type {friend} from '../../render/people/friends.ts'
import type {interior} from '../../render/room/room.ts'
import type {highStreet} from '../../render/plaza/high-street.ts'
import type {newTown} from '../../render/plaza/new-town.ts'
import type {laterRoom} from '../later-room.ts'
type InteriorContext={
 renderer:T.WebGLRenderer,role:number,players:readonly [ReturnType<typeof friend>,ReturnType<typeof friend>],
 live:ReturnType<typeof connect>|null,choices:ReturnType<typeof avatarChoices>,hairs:ReturnType<typeof haircuts>,tailor:ReturnType<typeof tailorMenu>,
 companions:ReturnType<typeof petTeams>,school:ReturnType<typeof yardVisitors>,profile:Profile|null,
 studio:ReturnType<typeof workshop>,company:ReturnType<typeof roommates>,indoorHud:HTMLElement,
 residents:ReturnType<typeof neighbors>,gearShop:WalkInShops,room:ReturnType<typeof interior>,
 street:ReturnType<typeof highStreet>,tools:Tool[],chat:ReturnType<typeof islandChat>,movement:ReturnType<typeof movementInput>,
 newTown:ReturnType<typeof laterRoom<ReturnType<typeof newTown>>>,gallery:(renderer:T.WebGLRenderer,t:number)=>boolean
}

// Interior scenes share an authenticated pose publication and roommate view.
export function interiorFrame({renderer,role,players,live,choices,hairs,tailor,companions,school,profile,studio,company,indoorHud,residents,gearShop,room,street,tools,chat,movement,newTown,gallery}:InteriorContext){
 return function frame(active:0|1,t:number,dt:number,elapsed:number){
  function syncRoom(view:IndoorView,work?:{action:string,age:number}){
   if(!live)return
   live.update({role,avatar:choices.get(active),hair:hairs.hair(active),wearing:tailor.wearing(active),hat:tailor.hat(active),yard:profile?.state.yard,fireUntil:profile?.state.home.fireUntil,decor:studio.decor.packet(),...companions.packet(active),...school.packet(active),...indoorPose(view),...work})
   const seats=company.draw(view,live.others(),t,dt,role)
   if(indoorHud.dataset.roomKey!==view.key)indoorHud.dataset.roomKey=view.key
   if(indoorHud.dataset.roommates!==seats)indoorHud.dataset.roommates=seats
  }
  if(residents.cottage.draw(renderer,t,dt,active,syncRoom)){chat.draw();return true}
  if(gearShop.inside()){
   street.tick(t,false)
   const {x,z}=movement.axes(),moved=gearShop.update(x,z,dt)
   const pick=gearShop.shop()==='mine'&&tools[active]==='pick'?'pick':''
   players[active].animate(t,moved>.001?1:0,false,moved,pick,undefined,undefined,studio.equippedRelicRank(pick))
   if(live)syncRoom(gearShop.view(),newTown.ready()?.packet(gearShop.shop()))
   players[active].snack(gearShop.snack());newTown.ready()?.inside(gearShop.shop(),players[active],dt,moved>.001)
   if(gallery(renderer,t))return true
   gearShop.draw(renderer,t);chat.draw(gearShop.view().camera,company.root);return true
  }
  if(room.inside()){
   const {x,z}=movement.axes()
   const moved=room.update(x,z,dt,elapsed)
   players[active].animate(room.sleeping()?0:t,moved>.001?1:0,false,moved,room.busy()?'':tools[active],chosenRare(studio.state(),tools[active]),undefined,studio.equippedRelicRank(tools[active]!))
   room.pose()
   players[active].snack(room.snack())
   if(live)syncRoom(room.viewFor(role))
   renderer.render(room.room,room.camera);chat.draw(room.camera,company.root);return true
  }
  return false
 }
}
