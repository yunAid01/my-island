export type {GiftLog} from '../gifts/gift-store.js'
export const shareKinds:30
export const shareLimit:99
export const oreKinds:6
export const pickKinds:5
export const petClothesKinds:40
export const petGemKinds:6
export const petTrailKinds:4
export const petCharmKinds:3
export const petIsleKinds:9
export const petTeamKinds:3
export function isPetSet(n:unknown):n is number
export const dressedPets:readonly string[]
export type Shares={held:number[],spent:number[]}
export type MineBag={ores:number[],picks:number[],pick:number,lamp:boolean,veins:number[],swings:number}
export type PetRack={owned:number[],trails:number[],wearing:Record<string,number>,trail:number,jewels?:Record<string,number>}
export function validShares(value:unknown):value is Shares
export function validMine(value:unknown):value is MineBag
export function validPetRack(value:unknown):value is PetRack

export function validTownFields(s:Record<string,unknown>,keys:string[]):boolean
export function stripInvalidTownFields(s:{shares?:unknown,mine?:unknown,petRack?:unknown,giftLog?:unknown,defeated?:unknown,isles?:unknown,presents?:unknown}):void
