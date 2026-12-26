import type * as T from 'three'
import {interior} from '../render/room.ts'
import {personalAquariums} from '../render/home-aquarium.ts'
import type {Profile} from '../render/profile.ts'
import type {Pose} from '../world/pair.ts'
import type {Settlement} from '../world/settlement.ts'
export function houseAquariums(scene:T.Scene,reset:()=>void,active:()=>number,inventory:()=>Settlement,save:()=>boolean,locked:()=>boolean,profile:Profile|null,role:()=>number,peer?:(role:number)=>Pose|null|undefined){
 const aquariums=personalAquariums({profile,role,peer,reset})
 return {aquariums,room:interior(scene,reset,active,inventory,save,locked,aquariums)}
}
