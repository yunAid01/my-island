import type {BoksulLook} from './boksul.ts'
import type {PetJewels} from './pet-shop.ts'
import {dressedPets,petClothesKinds,petGemKinds,petTrailKinds,type PetRack} from './new-town-save.js'

// The three white pups use the same model but have independent wardrobes.
// Each player's YongYong uses that player's own outfit and walking trail.
export const rosters=[['boksul','tiger','curl','plaza','dragon'],['park','wawa','dragon']] as const
export type PetId=typeof rosters[number][number]
// 혜린's 시루 has no rack of his own but wears what the shop sells.
export type DressId=PetId|'siru'
export const petLooks=['base','sheep','bunny','acorn','star'] as const
export type PetLook=typeof petLooks[number]
export type PetOutfits=Partial<Record<PetId,PetLook>>
// Sets from the pet shop are numbered and lie over the original looks, so the
// old choice is still there when a set comes off.
export type WornLook=PetLook|`shop-${number}`
export type PetWear=Partial<Record<PetId,number>>
export type PetState={role:number,boksul?:BoksulLook,petOutfits?:PetOutfits,companionLooks?:PetOutfits,companionWear?:PetWear,companionTrail?:number,companionJewels?:PetJewels,siru?:number}
export const petNames:Record<DressId,string>={
 siru:'시루',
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
export const shopLook=(look:string)=>look.startsWith('shop-')?Number(look.slice(5)):undefined
export function validPetWear(data:unknown,role:number):data is PetWear{
 return !!data&&typeof data==='object'&&Object.getPrototypeOf(data)===Object.prototype&&
  Object.entries(data).every(([id,n])=>caresFor(role,id)&&Number.isInteger(n)&&n>=0&&n<petClothesKinds+petGemKinds)
}
export const emptyRack=():PetRack=>({owned:[],trails:[],wearing:{},trail:-1})
export const rackOf=(s:{petRack?:PetRack}):PetRack=>s.petRack??emptyRack()
// One set can be lent to every friend at once; undefined takes it off.
export function wearPetClothes(s:{petRack?:PetRack},id:string,n?:number){
 const rack=rackOf(s);if(!dressedPets.includes(id)||n!==undefined&&!rack.owned.includes(n))return false
 if(n===undefined)delete rack.wearing[id];else rack.wearing[id]=n
 s.petRack=rack;return true
}
export const validPetTrail=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<petTrailKinds
export const validSiruSet=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<petClothesKinds+petGemKinds
export const siruLook=(n:number|undefined):WornLook=>n===undefined?'base':`shop-${n}`
export function outfitFor(state:PetState,id:PetId):WornLook{
 const n=state.companionWear?.[id]
 return n===undefined?classicLook(state,id):`shop-${n}`
}
export function classicLook(state:PetState,id:PetId):PetLook{
 return (state.petOutfits??state.companionLooks)?.[id]??(id==='boksul'&&state.boksul!=='pajamas'?'sheep':'base')
}
