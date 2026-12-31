import {caresFor,knowsPet,type PetId} from './pet-looks.ts'
import {validPetRack,type PetRack} from '../plaza/new-town-save.js'
export const charms={
 46:{name:'\ud558\ub298\ube5b \uc6d0\uc11d',price:90,color:0x72d6d1},
 47:{name:'\ubcf5\uc22d\uc544 \ub9ac\ubcf8',price:130,color:0xf296b1},
 48:{name:'\ubcc4\ube5b \ud3ab \ud0dc\uadf8',price:180,color:0xffca55}
} as const
export type CharmId=keyof typeof charms
export type PetJewels=Partial<Record<PetId,CharmId>>
type Wallet={miles:number,petRack?:PetRack}
export function isCharm(id:unknown):id is CharmId{return typeof id==='number'&&Object.hasOwn(charms,id)}
const rack=(s:Wallet):PetRack=>validPetRack(s.petRack)?structuredClone(s.petRack):{owned:[],trails:[],wearing:{},trail:-1}
export function buyCharm(s:Wallet,id:number){
 if(!isCharm(id)||!Number.isSafeInteger(s.miles)||s.miles<charms[id].price)return false
 const r=rack(s)
 if(r.owned.includes(id))return false
 r.owned.push(id);s.miles-=charms[id].price;s.petRack=r
 return true
}
export function equipCharm(s:Wallet,seat:number,pet:string,id:number){
 if(!caresFor(seat,pet))return false
 const r=rack(s)
 r.jewels??={}
 if(id===-1){
  if(!isCharm(r.jewels![pet]))return false
  delete r.jewels![pet]
 }else{
  if(!isCharm(id)||!r.owned.includes(id)||r.jewels![pet]===id)return false
  for(const key of Object.keys(r.jewels!))if(r.jewels![key]===id)delete r.jewels![key]
  r.jewels![pet]=id
 }
 s.petRack=r;return true
}
export function validPetJewels(v:unknown,seat:number):v is PetJewels{
 return !!v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype&&Object.entries(v).every(([pet,id])=>knowsPet(seat,pet)&&isCharm(id))
}
export function visibleCharms(r:PetRack|undefined,seat:number):PetJewels{
 const visible:PetJewels={}
 if(validPetRack(r))for(const [pet,id] of Object.entries(r.jewels??{}))if(caresFor(seat,pet)&&isCharm(id))visible[pet]=id
 return visible
}
