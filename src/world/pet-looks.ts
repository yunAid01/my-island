import type {BoksulLook} from './boksul.ts'

// The three white pups use the same model but have independent wardrobes.
// Each player's YongYong uses that player's own outfit and walking trail.
export const rosters=[['boksul','tiger','curl','plaza','dragon'],['park','wawa','dragon']] as const
export type PetId=typeof rosters[number][number]
export const petLooks=['base','sheep','bunny','acorn','star'] as const
export type PetLook=typeof petLooks[number]
export type PetOutfits=Partial<Record<PetId,PetLook>>
export type PetState={role:number,boksul?:BoksulLook,petOutfits?:PetOutfits,companionLooks?:PetOutfits}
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
