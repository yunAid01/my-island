import type {BoksulLook} from './boksul.ts'

// The three white pups use the same model but have independent wardrobes.
// One caretaker per plaza friend keeps simultaneous edits unambiguous.
export const rosters=[['boksul','tiger','curl','plaza'],['park','wawa','dragon']] as const
export type PetId=typeof rosters[number][number]
export type PetLook='base'|'sheep'|'bunny'
export type PetOutfits=Partial<Record<PetId,PetLook>>
export type PetState={role:number,boksul?:BoksulLook,petOutfits?:PetOutfits}
export const petNames:Record<PetId,string>={
 boksul:'복슬이',tiger:'아기 호랑이',curl:'곱슬이',plaza:'광장 복슬이',
 park:'복슬이',wawa:'와와',dragon:'용용이'
}
export function caresFor(role:number,id:string):id is PetId{
 return (role===0||role===1)&&rosters[role].some(p=>id===p)
}
export const isPetLook=(look:unknown):look is PetLook=>look==='base'||look==='sheep'||look==='bunny'
export function validOutfits(data:unknown,role:number):data is PetOutfits{
 return !!data&&typeof data==='object'&&Object.getPrototypeOf(data)===Object.prototype&&
  Object.entries(data).every(([id,look])=>caresFor(role,id)&&isPetLook(look))
}
export function outfitFor(state:PetState,id:PetId):PetLook{
 return state.petOutfits?.[id]??(id==='boksul'&&state.boksul!=='pajamas'?'sheep':'base')
}
