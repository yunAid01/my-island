import {isSeat} from '../homes/house-lots.ts'
import {sortPets,type Companion} from '../pet-home/stay.ts'
import type {CharmId} from './pet-shop.ts'
import {outfitFor,siruLook,rosters,type PetId,type WornLook,type PetState,type PetOutfits} from './pet-looks.ts'
export type TravelPetVisitor={role:number,id:PetId|'siru',look:WornLook,jewel?:CharmId,trail?:number}
type State=PetState&{daycare?:readonly PetId[],loose?:number,stay?:readonly string[],companionLooks?:PetOutfits}
// Ownership follows the admitted character, never the local two-seat rig or cosmetic skin.
export function siruOwner(world:string,role:number){return world==='kkuik'||world==='janghowon'?role===3:world==='hyoseon-hyerin'&&role===1}
/** The pets that walk along with their owner. */
export const travelPetVisitors=(state:State,world='kkuik')=>visitors(state,world,'along')
/** Those that stay at the pet house beside the home. */
export const homePets=(state:State,world='kkuik')=>visitors(state,world,'home')
function visitors(state:State,world:string,where:'along'|'home'):TravelPetVisitor[]{
 const role=state.role
 if(!isSeat(role))return []
 const family:Companion[]=[...rosters[role%2]!,...(siruOwner(world,role)?['siru' as const]:[])]
 return sortPets(state,family)[where].map(id=>id==='siru'?{role,id,look:siruLook(state.siru)}:({role,id,look:outfitFor({...state,petOutfits:state.petOutfits??state.companionLooks},id),...(state.companionJewels?.[id]!==undefined?{jewel:state.companionJewels[id]}:{}),...(state.companionTrail!==undefined?{trail:state.companionTrail}:{})}))
}
export function travelPetSlot(role:number,id:TravelPetVisitor['id']){
 if(!isSeat(role))return -1
 const index=id==='siru'?4:rosters[role%2]!.findIndex(p=>p===id)
 return index<0?-1:role*5+index
}
