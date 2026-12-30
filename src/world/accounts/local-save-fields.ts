import type {Settlement} from '../land/settlement.ts'
// Tools, quests and shops share the same settlement even after another tab saves.
// Drop absent optional upgrades as well as replacing the saved resources.
export function refreshSettlement(current:Settlement,next:Settlement){
 for(const key of Object.keys(current))if(!Object.hasOwn(next,key))Reflect.deleteProperty(current,key)
 Object.defineProperties(current,Object.getOwnPropertyDescriptors(next))
}
export function splitLocalSave(data:string){
 const {localYards,localFires,localBuilds,localWoodlandCuts,localMonsterLoot,localTransport,...home}=JSON.parse(data)
 return {home,localYards,localFires,localBuilds,localWoodlandCuts,localMonsterLoot,localTransport}
}
