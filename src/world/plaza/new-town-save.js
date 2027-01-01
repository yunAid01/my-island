// Save shapes shared by the browser and the server: exchange shares, the mine
// bag and the pet wardrobe. Lists are append-only; old saves simply lack them.
import {validGiftLog} from '../gifts/gift-store.js'
import {validIsles} from '../far-isles/life/log.js'
export const shareKinds=30, shareLimit=99
export const oreKinds=6, pickKinds=5
export const petClothesKinds=40, petGemKinds=6, petTrailKinds=4, petCharmKinds=3, petIsleKinds=9, petTeamKinds=3
export const dressedPets=['boksul','tiger','curl','plaza','dragon','park','wawa','siru','nyang','tosil','mongsil']
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
const shape=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const count=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
const row=(v,n,check)=>Array.isArray(v)&&v.length===n&&Object.keys(v).length===n&&v.every(check)
const once=(v,max)=>Array.isArray(v)&&v.length<=max&&Object.keys(v).length===v.length&&new Set(v).size===v.length&&v.every(n=>count(n,max-1))

export function validShares(v){
 // A shorter row is from before some companies were listed.
 return shape(v,['held','spent'])&&Array.isArray(v.held)&&v.held.length<=shareKinds&&row(v.held,v.held.length,n=>count(n,shareLimit))&&row(v.spent,v.held.length,n=>count(n))&&
  v.held.every((n,i)=>n>0||v.spent[i]===0)
}
// `spent` marks each vein with the time it can be worked again.
export function validMine(v){
 return shape(v,['ores','picks','pick','lamp','veins','swings'])&&row(v.ores,oreKinds,n=>count(n))&&
  once(v.picks,pickKinds)&&v.picks.includes(0)&&v.picks.includes(v.pick)&&typeof v.lamp==='boolean'&&
  Array.isArray(v.veins)&&v.veins.length<=16&&Object.keys(v.veins).length===v.veins.length&&v.veins.every(n=>count(n))&&count(v.swings)
}
// Sets, then charms, then the sets of the far islands and the T1 kits: numbers only ever grow.
const petSets=petClothesKinds+petGemKinds,petAll=petSets+petCharmKinds+petIsleKinds+petTeamKinds
export const isPetSet=n=>Number.isInteger(n)&&n>=0&&(n<petSets||n>=petSets+petCharmKinds&&n<petAll)
export function validPetRack(v){
 return (shape(v,['owned','trails','wearing','trail'])||shape(v,['owned','trails','wearing','trail','jewels']))&&once(v.owned,petAll)&&once(v.trails,petTrailKinds)&&
  plain(v.wearing)&&Object.entries(v.wearing).every(([id,n])=>dressedPets.includes(id)&&v.owned.includes(n)&&isPetSet(n))&&
  (v.jewels===undefined||plain(v.jewels)&&Object.entries(v.jewels).every(([id,n])=>dressedPets.includes(id)&&v.owned.includes(n)&&!isPetSet(n)))&&
  (v.trail===-1||v.trails.includes(v.trail))
}

// Two independent field guides share a local homestead. No entry means unseen.
const validDefeated=v=>row(v,2,seat=>once(seat,128))
export function validTownFields(s,keys){
 for(const [k,valid] of [['shares',validShares],['mine',validMine],['petRack',validPetRack],['giftLog',validGiftLog],['defeated',validDefeated],['isles',validIsles],['presents',count]]){if(Object.hasOwn(s,k)){if(!valid(s[k]))return false;keys.push(k)}}
 return true
}
export function stripInvalidTownFields(s){if(!count(s.presents))delete s.presents;if(!validIsles(s.isles))delete s.isles;if(!validDefeated(s.defeated))delete s.defeated;if(!validShares(s.shares))delete s.shares;if(!validMine(s.mine))delete s.mine;if(!validPetRack(s.petRack))delete s.petRack;if(!validGiftLog(s.giftLog))delete s.giftLog}
