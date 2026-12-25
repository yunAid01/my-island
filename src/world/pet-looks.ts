import {validPetRack,type PetRack} from './new-town-save.js'
import type {PetJewels} from './pet-shop.ts'
import type {BoksulLook} from './boksul.ts'

// The three white pups use the same model but have independent wardrobes.
// Each player's YongYong uses that player's own outfit and walking trail.
export const rosters=[['boksul','tiger','curl','plaza','dragon'],['park','wawa','dragon']] as const
export type PetId=typeof rosters[number][number]
export const petLooks=['base','sheep','bunny','acorn','star'] as const
export type PetLook=typeof petLooks[number]
export type PetOutfits=Partial<Record<PetId,PetLook>>
export type WornLook=PetLook|`shop-${number}`
export type PetWear=Partial<Record<PetId,number>>
export type PetState={role:number,boksul?:BoksulLook,petOutfits?:PetOutfits,companionLooks?:PetOutfits,companionJewels?:PetJewels,companionWear?:PetWear,companionTrail?:number}
export const petNames:Record<PetId,string>={
 boksul:'복슬이',tiger:'아기 호랑이',curl:'곱슬이',plaza:'광장 복슬이',
 park:'복슬이',wawa:'와와',dragon:'용용이'
}
export function caresFor(role:number,id:string):id is PetId{
 return (role===0||role===1)&&rosters[role].some(p=>id===p)
}
export const isPetLook=(look:unknown):look is PetLook=>petLooks.some(id=>id===look)
export function validOutfits(data:unknown,role:number):data is PetOutfits{
 return !!data&&typeof data==='object'&&Object.getPrototypeOf(data)===Object.prototype&&
  Object.entries(data).every(([id,look])=>caresFor(role,id)&&isPetLook(look))
}
export function outfitFor(state:PetState,id:PetId):PetLook{
 return (state.petOutfits??state.companionLooks)?.[id]??(id==='boksul'&&state.boksul!=='pajamas'?'sheep':'base')
}

export const rackOf=(s:{petRack?:PetRack}):PetRack=>validPetRack(s.petRack)?structuredClone(s.petRack):{owned:[],trails:[],wearing:{},trail:-1}
export const validPetTrail=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<4
export function validPetWear(value:unknown,seat:number):value is PetWear{
 return !!value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype&&Object.entries(value).every(([pet,n])=>caresFor(seat,pet)&&Number.isInteger(n)&&n>=0&&n<46)
}
export const wornLook=(state:PetState,id:PetId):WornLook=>state.companionWear?.[id]===undefined?outfitFor(state,id):`shop-${state.companionWear[id]}`
export function visibleWear(r:PetRack|undefined,seat:number):PetWear{
 return validPetRack(r)?Object.fromEntries(Object.entries(r.wearing).filter(([pet,n])=>caresFor(seat,pet)&&n>=0&&n<46)):{}
}
export function wearPetClothes(s:{petRack?:PetRack},seat:number,id:PetId,n?:number){
 if(!caresFor(seat,id))return false
 const rack=rackOf(s)
 if(n===undefined){if(rack.wearing[id]===undefined)return false;delete rack.wearing[id]}
 else{if(!Number.isInteger(n)||n<0||n>=46||!rack.owned.includes(n))return false;rack.wearing[id]=n}
 s.petRack=rack;return true
}
