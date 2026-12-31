import * as T from 'three'
import type {TravelPetVisitor} from '../../world/pets/travel-pet-visitors.ts'
import {friend} from '../people/friends.ts'
import {guestStyle} from '../people/guest-style.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {dressPlayer} from '../player-clothes.ts'
import {travelBasics,type Act} from './basics.ts'
import {letGo} from './let-go.ts'
import {travelPetFollowers} from '../travel/travel-pet-follow.ts'
import type {FishingPose} from '../../world/talk/pair.ts'
import type {Snack} from '../../world/plaza/snack.ts'
import {isWeapon,type Tool} from '../../world/forge/equipment.ts'

export type Traveller={role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,pets:()=>readonly TravelPetVisitor[],tool?:()=>Tool}
/** What the traveller is busy with: fishing, swinging, eating, cheering or at the wheel. */
export type Doing={cast?:FishingPose,strike?:number,tool?:Tool,snack?:Snack,cheer?:number,woozy?:boolean,flinched?:number,cue?:'hurt'|'fall',hidden?:boolean,ride?:{pose:'bike'|'motorbike'|'car',seat:number,phase:number,steer:number,tilt:number}}
/** One step on the island, told by the island's own page. */
export type Step={t:number,dt:number,x:number,y:number,z:number,yaw:number,moved:number,wave:boolean,act?:Act,clear:(x:number,z:number)=>boolean,floor:(x:number,z:number)=>number|null,doing?:Doing|null}
// As big as on 꾸익섬, where a door is about as tall as its owner. The train on
// the sea is a model, so its passenger is smaller by the same measure.
export const islandSize=1,seatSize=.57
// The player and their pets, dressed as they are at home. The same figures sit
// in the train and then walk the island, whose page draws them in its own scene.
export function travelParty(who:Traveller){
 const root=new T.Group(),role=who.role(),actor=friend(root as unknown as T.Scene,role%2===1),pets=travelPetFollowers(root as unknown as T.Scene,islandSize*.85)
 root.name='island-party';if(role===2||role===3)guestStyle(actor.root,role)
 const dress=()=>{applyAvatar(actor.root,who.avatar());dressPlayer(actor.root,who.wearing(),who.hat())}
 const basics=travelBasics(actor,pets,who)
 return {root,basics,tool:who.tool?.()??'' as Tool,
  sit(seat:T.Object3D,t:number,wave:boolean,moved=0){
   if(actor.root.parent!==seat){seat.add(actor.root);actor.root.position.set(0,.17,-.08);actor.root.scale.setScalar(seatSize);actor.root.rotation.set(0,.45,0);actor.play('',t,0,0)}
   pets.aboard(seat,who.pets(),t,true,moved);dress();actor.animate(t,moved>.0005?1:0,wave,moved)
  },
  walk({t,dt,x,y,z,yaw,moved,wave,act,clear,floor,doing:now}:Step){
   if(actor.root.parent!==root){root.add(actor.root);actor.root.scale.setScalar(islandSize)}
   const doing=now??{},{ride,strike=-1,cheer=0}=doing,arm=doing.tool||(strike>=0?'sword':'')
   actor.root.position.set(x,y,z);actor.root.rotation.set(ride?-ride.tilt:0,yaw,0,'YXZ');actor.root.visible=!doing.hidden
   // The fight stage draws the flinch and the dizzy spell from what is left on the figure.
   Object.assign(actor.root.userData,{woozy:!!doing.woozy},doing.flinched&&{flinched:doing.flinched},doing.cue&&{cue:doing.cue})
   dress()
   if(ride)actor.play('',t,0,0)
   if(ride)actor.landPose(ride.pose,{seat:ride.seat,phase:()=>ride.phase},t,ride.steer)
   else{
    actor.animate(t,moved>.0005?1:0,wave,moved/islandSize,arm)
    if(strike>=0)actor.strike(isWeapon(arm)?arm:'sword',strike)
    if(doing.cast)actor.cast(doing.cast)
    if(doing.snack)actor.snack(doing.snack)
    if(cheer>0)actor.cheer(t,.16*Math.abs(Math.sin(t*6))*cheer,cheer)
   }
   // Pets wait where their owner got in and catch up when the wheels stop.
   pets.walk([{root:actor.root,pets:ride||doing.hidden?[]:who.pets()}],dt,t,clear,floor)
   if(act&&!ride)basics.draw(t,act)
  },
  figure:actor.root,
  release(){letGo(root);pets.detach()}
 }
}
