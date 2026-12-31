import {insectCount,legacyInsectCount} from '../src/world/nature/insect-count.js'
import {validProfile} from './profile-state.js'
const record=v=>!!v&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
const has=(o,k)=>Object.hasOwn(o,k)
const globalHome=new Set(['badges','worms','rest','gear','miles','wood','axe','can','stock','caught','harvested',
 'attendance','starlight','bait','isleBait','aquarium','cupboard','dishes','seeds','fruit','rodRack','fishingKit','whaleSightings','defeated',
 'watercraft','garage','relics','forged','shares','petRack','isles','halls'])
const estateHome=new Set(['letter','built','levels','plots','cut','furniture','furnitureRooms','roomFinishes',
 'freePlots','meadow','eastFarm','picked','woods','decor','build','fireUntil','giftLog','presents'])
const globalTop=new Set(['fish','homeTank','wardrobe','tool','petOutfits','boksul'])
const estateTop=new Set(['gifts','spot','journey','daily','quests','retreats','yard','looks','receipts'])
// Split physical counts from local cooldown/sites at the validated boundary.
const nested={
 forage:{assets:['flower','mushroom','timber'],estate:['picked'],fallback:{flower:0,mushroom:0,timber:Array(8).fill(0),picked:{}}},
 insects:{assets:['counts','total','donated'],estate:['ready'],fallback:{counts:Array(6).fill(0),total:Array(6).fill(0),donated:[],ready:Array(6).fill(0)}},
 orchard:{assets:['seeds'],estate:['trees'],fallback:{seeds:[0,0,0],trees:Array(6).fill(null)}},
 mine:{assets:['ores','picks','pick','lamp','swings'],estate:['veins'],fallback:{ores:Array(6).fill(0),picks:[0],pick:0,lamp:false,veins:[],swings:0}}
}
const pick=(o,keys)=>Object.fromEntries(keys.filter(k=>has(o,k)).map(k=>[k,structuredClone(o[k])]))
const emptyPlot=()=>({crop:-1,watered:-1,dug:false})
export function initialAccountProfile(slot){
 return {version:1,role:slot,home:{badges:[],worms:0,letter:-1,rest:0,gear:[0,0,0],miles:130,wood:0,axe:false,can:false,
  built:false,levels:[0,0],stock:[0,0,0],plots:Array.from({length:12},emptyPlot),cut:Array(10).fill(0),caught:0,harvested:0},
  fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:slot?.86:-.86,z:1.6,yaw:0},looks:[0,0,0,0,0,0],receipts:[0,0,0]}
}
// Wire role=0/1 is compatibility ONLY; never use it as a storage key.
export const accountWireSlot=role=>Number.isInteger(role)&&role>=0&&role<=4?role%2:null
export function splitAccountProfile(profile,slot){
 if(!validProfile(profile,slot)||has(profile,'post'))return null
 const assets={version:1,home:{}},estate={version:1,home:{}}
 for(const [k,v] of Object.entries(profile)){
  if(['version','role','home'].includes(k))continue
  const target=globalTop.has(k)?assets:estateTop.has(k)?estate:null
  if(!target)return null
  target[k]=structuredClone(v)
 }
 for(const [k,v] of Object.entries(profile.home)){
  if(globalHome.has(k))assets.home[k]=structuredClone(v)
  else if(estateHome.has(k))estate.home[k]=structuredClone(v)
  else if(has(nested,k)){
   assets.home[k]=pick(v,nested[k].assets);estate.home[k]=pick(v,nested[k].estate)
  }else return null
 }
 return {assets,estate}
}
function validPartition(part,kind){
 if(!record(part)||part.version!==1||!record(part.home))return false
 const top=kind==='assets'?globalTop:estateTop,home=kind==='assets'?globalHome:estateHome
 if(Object.keys(part).some(k=>k!=='version'&&k!=='home'&&!top.has(k)))return false
 return Object.entries(part.home).every(([k,v])=>home.has(k)||has(nested,k)&&record(v)&&
  Object.keys(v).length===nested[k][kind].length&&nested[k][kind].every(key=>has(v,key)))
}
// Missing local estate is a fresh house, never another world's house. A
// missing global row is fresh only at first account initialization; caller
// commits it before delivering a profile, avoiding old device-save auto-import.
export function joinAccountProfile(assets,estate,slot){
 if(slot!==0&&slot!==1||assets!==null&&!validPartition(assets,'assets')||estate!==null&&!validPartition(estate,'estate'))return null
 const defaults=splitAccountProfile(initialAccountProfile(slot),slot),a=assets??defaults.assets,e=estate??defaults.estate
 // Omitted mandatory fields are corruption, not a fresh wallet or erased house.
 if(Object.keys(defaults.assets.home).some(k=>!has(a.home,k))||Object.keys(defaults.estate.home).some(k=>!has(e.home,k))||
  ['fish','tool'].some(k=>!has(a,k))||['gifts','spot'].some(k=>!has(e,k)))return null
 const home={...structuredClone(a.home),...structuredClone(e.home)}
 for(const [k,v] of Object.entries(nested))if(has(a.home,k)||has(e.home,k)){
  if(!has(a.home,k))return null
  home[k]={...structuredClone(v.fallback),...structuredClone(a.home[k]),...structuredClone(e.home[k]??{})}
  // A second estate may predate the account's expanded insect collection.
  if(k==='insects'&&home[k].total?.length===insectCount&&Array.isArray(home[k].ready)&&home[k].ready.length===legacyInsectCount)
   home[k].ready.push(...Array(insectCount-legacyInsectCount).fill(0))
 }
 const profile={version:1,role:slot,...pick(a,[...globalTop]),...pick(e,[...estateTop]),home}
 return validProfile(profile,slot)?profile:null
}
