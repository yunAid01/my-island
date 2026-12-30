import {mileageShopApron} from '../shops/mileage-shop.ts'
import {habitatPlacement,habitatAnchor} from '../plaza/placement.ts'
import {districtLane} from '../harbor/harbor-district.ts'
import {nearStage} from '../plaza/concert.ts'
import {stationReserved} from '../city/city.ts'
import {habitat} from '../land/biome.ts'
import {nurseryReserved} from '../homes/boksul-yard.ts'
import {fishMarketReserved} from '../fishing/market/fish-market.ts'
import {townReserved} from '../plaza/new-town.ts'
import {fishingStoreReserved} from '../fishing/market/fishing-store.ts'
import {barbecueReserved} from '../plaza/barbecue.ts'
import {tailorReserved} from '../shops/tailor-shop.ts'
import {garageReserved} from '../vehicles/village-garage.ts'
import {wideReserved} from '../homestead/reserved.ts'
import {marketReserved,storeBlocked} from '../plaza/high-street.ts'
import {bottaReserved} from '../botta-village.ts'
import type {Settlement} from '../land/settlement.ts'
import type {IslandId} from '../land/islands.ts'
import {habitatLimit,type Forage} from './forage-save.js'

export const finds={flower:{name:'들꽃',price:12},mushroom:{name:'숲버섯',price:4}}
type Find=keyof typeof finds
type Point={x:number,z:number}
type Site=Point&{slot:number,kind:Find}
export const regrow=15*60*1000
const reach=1.85

// Only the original pickup slots have server identities (resource-catalog-v1).
// Moving tracks frees old ground without creating new collectible IDs.
const published=new Set([
 5,6,8,13,16,17,25,26,28,32,33,34,36,43,48,50,51,54,57,59,60,64,
 65,67,74,75,77,78,84,85,89,90,93,98,100,103,105,107,108,111,114,115,122,127,
 129,130,142,148,150,156,157,160,167,174,176,177,185,191,194,197,201,210,213,219,225,227,
 237,243,244,246,249,253,256,257,262,265,269,270,272,274,276,277,279,281,282,286,289,294,
 296,297,301,302,304,308,310,317,318,322,328,338,340,344,345,349,355,361,363,364,366,367,
 371,377,379,382,386,388,397,400,401,407,408,415,417,431,432
])
export const homeFind=(slot:number)=>published.has(slot)

// Keep planted scenery and interactive targets on the same footprint.
export function homeReserved(x:number,z:number){
 return wideReserved(x,z)||districtLane(x,z)||nearStage(x,z)||fishingStoreReserved(x,z)||stationReserved(x,z)||marketReserved(x,z,.25)||storeBlocked(x,z,.7)||mileageShopApron(x,z)||nurseryReserved(x,z,.55)||fishMarketReserved(x,z)||fishingStoreReserved(x,z)||barbecueReserved(x,z)||tailorReserved(x,z)||townReserved(x,z)||garageReserved(x,z)||bottaReserved(x,z)
}
export function forageSites(){
 const sites:Site[]=[]
 habitat('home',0).forEach(({index,x:originalX,z:originalZ},slot)=>{
  const {x,z}=habitatAnchor('home',0,slot,originalX,originalZ)
  if((index===3||index===5)&&homeFind(slot)&&!homeReserved(x,z)&&habitatPlacement('home',0,x,z))sites.push({x,z,slot,kind:index===3?'flower':'mushroom'})
 })
 return sites
}
export function remaining(pouch:Forage|undefined,slot:number,now:number){
 const dt=(pouch?.picked[slot]??0)-now
 return dt>0&&dt<=regrow?dt:0
}
export function nearFind(sites:Site[],s:Settlement,p:Point,now:number){
 let close:Site|undefined,d=reach**2
 for(const site of sites){
  const r=(site.x-p.x)**2+(site.z-p.z)**2
  if(r<d&&!remaining(s.forage,site.slot,now)){close=site;d=r}
 }
 return close
}
export const emptyForage=():Forage=>({flower:0,mushroom:0,picked:{},timber:logBook.map(()=>0)})
function pouch(s:Pick<Settlement,'forage'>):Forage{
 return s.forage??=emptyForage()
}
export function gather(s:Settlement,spot:Site,p:Point,now:number){
 const {slot,kind}=spot
 if(!Number.isInteger(slot)||slot<0||slot>=habitatLimit||!Number.isSafeInteger(now+regrow)||now<0||
  !Number.isSafeInteger((s.forage?.[kind]??0)+1)||nearFind([spot],s,p,now)!==spot)return false
 const bag=pouch(s)
 for(const key of Object.keys(bag.picked))if(!remaining(bag,+key,now))delete bag.picked[+key]
 bag.picked[slot]=now+regrow
 bag[kind]++
 return true
}
export function sellFind(s:Settlement,kind:Find,n:number){
 const bag=s.forage
 if(!bag||!Number.isSafeInteger(n)||n<=0||n>bag[kind])return 0
 const price=finds[kind].price*n
 if(!Number.isSafeInteger(s.miles+price))return 0
 bag[kind]-=n
 s.miles+=price
 return price
}

// Append-only inventory order. Use normal wood for buildings, and these
// regional offcuts with a flower to craft a placeable village keepsake.
export const logBook=[
 {id:'lava',name:'불씨단풍목',kind:'bench'},
 {id:'sky',name:'구름버들목',kind:'mill'},
 {id:'ice',name:'눈꽃솔목',kind:'fir'},
 {id:'amazon',name:'정글야자목',kind:'bloom'},
 {id:'deep',name:'산호버들목',kind:'light'},
 {id:'desert',name:'노을야자목',kind:'table'},
 {id:'squirrel',name:'도토리목',kind:'post'},
 {id:'moon',name:'달빛자작목',kind:'wreath'}
] as const
export function takeLog(s:Pick<Settlement,'forage'>,id:IslandId){
 const i=logBook.findIndex(p=>p.id===id)
 if(i<0||!Number.isSafeInteger((s.forage?.timber[i]??0)+1))return false
 pouch(s).timber[i]!++
 return true
}
export function buildKeepsake(s:Settlement,i:number){
 const recipe=logBook[i],bag=s.forage
 if(!Number.isInteger(i)||!recipe||!bag?.timber[i])return '섬에서 나무를 베어 원목을 모아 줘.'
 if(!bag.flower)return '본섬에서 들꽃 한 송이를 주워 줘.'
 if((s.decor?.length??0)>=60)return '마을 소품이 이미 60개야.'
 bag.flower--;bag.timber[i]!--
 s.decor=[...s.decor??[],[recipe.kind]]
 return ''
}
