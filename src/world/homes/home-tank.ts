import {fish,type Journal} from '../fishing/catalog/fishing.ts'
import {tankCapacity,validHomeTank,validTankJournal} from './home-tank-save.js'
export {tankCapacity}
const species=new Set(fish.map(f=>f.name))
export const knownTankFish=(name:string)=>species.has(name)
export const validTank=(value:unknown):value is string[]=>validHomeTank(value,knownTankFish)
export const validTankFor=(value:unknown,book:unknown):value is string[]=>validTankJournal(value,book,knownTankFish)
type TankProfile={fish:Journal,homeTank?:string[]}
export function transferTank(state:TankProfile,action:'deposit'|'retrieve',name:string){
 const tank=state.homeTank??[],entry=state.fish[name]
 if(!entry||!Number.isSafeInteger(entry.count)||entry.count<0||!Number.isSafeInteger(entry.total)||entry.count+Number(!!entry.donated)>entry.total||!validTankFor(tank,state.fish)||!knownTankFish(name))return false
 if(action==='deposit'){if(tank.length>=tankCapacity||entry.count<1)return false;entry.count--;state.homeTank=[...tank,name]}
 else if(action==='retrieve'){const index=tank.indexOf(name);if(index<0)return false;entry.count++;state.homeTank=tank.filter((_,i)=>i!==index)}
 else return false
 return true
}
