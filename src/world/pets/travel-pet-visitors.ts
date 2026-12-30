import {isSeat} from '../homes/house-lots.ts'
import type {CharmId} from './pet-shop.ts'
import {outfitFor,siruLook,rosters,type PetId,type WornLook,type PetState,type PetOutfits} from './pet-looks.ts'
export type TravelPetVisitor={role:number,id:PetId|'siru',look:WornLook,jewel?:CharmId,trail?:number}
type State=PetState&{daycare?:readonly PetId[],loose?:number,companionLooks?:PetOutfits}
// Ownership follows the admitted character, never the local two-seat rig or cosmetic skin.
export function siruOwner(world:string,role:number){return world==='kkuik'||world==='janghowon'?role===3:world==='hyoseon-hyerin'&&role===1}
export function travelPetVisitors(state:State,world='kkuik'):TravelPetVisitor[]{
 const role=state.role
 // Pets let loose stay at home.
 if(!isSeat(role)||state.loose!==undefined)return []
 const seat=role%2
 const visible:TravelPetVisitor[]=rosters[seat]!.filter(id=>id!=='plaza'&&!state.daycare?.includes(id)).map(id=>({role,id,look:outfitFor({...state,petOutfits:state.petOutfits??state.companionLooks},id),...(state.companionJewels?.[id]!==undefined?{jewel:state.companionJewels[id]}:{}),...(state.companionTrail!==undefined?{trail:state.companionTrail}:{})}))
 if(siruOwner(world,role))visible.push({role,id:'siru',look:siruLook(state.siru)})
 return visible
}
export function travelPetSlot(role:number,id:TravelPetVisitor['id']){
 if(!isSeat(role))return -1
 const index=id==='siru'?4:rosters[role%2]!.filter(p=>p!=='plaza').findIndex(p=>p===id)
 return index<0?-1:role*5+index
}
