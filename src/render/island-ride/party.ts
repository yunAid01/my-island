import * as T from 'three'
import type {TravelPetVisitor} from '../../world/travel-pet-visitors.ts'
import {friend} from '../friends.ts'
import {guestStyle} from '../guest-style.ts'
import {applyAvatar} from '../player-avatar.ts'
import {dressPlayer} from '../player-clothes.ts'
import {travelPetFollowers} from '../travel-pet-follow.ts'

export type Traveller={role:()=>number,avatar:()=>string|undefined,wearing:()=>number,hat:()=>number|undefined,pets:()=>readonly TravelPetVisitor[]}
/** One step on the island, told by the island's own page. */
export type Step={t:number,dt:number,x:number,y:number,z:number,yaw:number,moved:number,wave:boolean,clear:(x:number,z:number)=>boolean,floor:(x:number,z:number)=>number|null}
// As big as on 꾸익섬, where a door is about as tall as its owner. The train on
// the sea is a model, so its passenger is smaller by the same measure.
export const islandSize=1,seatSize=.57
// The player and their pets, dressed as they are at home. The same figures sit
// in the train and then walk the island, whose page draws them in its own scene.
export function travelParty(who:Traveller){
 const root=new T.Group(),role=who.role(),actor=friend(root as unknown as T.Scene,role%2===1),pets=travelPetFollowers(root as unknown as T.Scene,islandSize*.85)
 root.name='island-party';if(role===2||role===3)guestStyle(actor.root,role)
 const dress=()=>{applyAvatar(actor.root,who.avatar());dressPlayer(actor.root,who.wearing(),who.hat())}
 return {root,
  sit(seat:T.Object3D,t:number,wave:boolean){
   if(actor.root.parent!==seat){seat.add(actor.root);actor.root.position.set(0,.17,-.08);actor.root.scale.setScalar(seatSize);actor.root.rotation.set(0,.45,0)}
   pets.aboard(seat,who.pets(),t,true);dress();actor.animate(t,0,wave,0)
  },
  walk({t,dt,x,y,z,yaw,moved,wave,clear,floor}:Step){
   if(actor.root.parent!==root){root.add(actor.root);actor.root.scale.setScalar(islandSize)}
   actor.root.position.set(x,y,z);actor.root.rotation.set(0,yaw,0)
   dress();actor.animate(t,moved>.0005?1:0,wave,moved/islandSize)
   pets.walk([{root:actor.root,pets:who.pets()}],dt,t,clear,floor)
  },
  /** Let go of a picture-maker that is about to disappear: the figures upload themselves again next time. */
  release(){
   root.traverse(o=>{const m=o as T.Mesh;if(!m.isMesh)return;m.geometry.dispose();for(const q of [m.material].flat()){for(const v of Object.values(q))if((v as T.Texture|null)?.isTexture)(v as T.Texture).dispose();q.dispose()}})
   pets.detach();root.removeFromParent()
  }
 }
}
