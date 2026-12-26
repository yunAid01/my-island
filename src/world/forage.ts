import {habitatPlacement,habitatAnchor} from './placement.ts'
import {districtLane} from './harbor-district.ts'
import {nearStage} from './concert.ts'
import {constructionReserved} from './construction-site.ts'
import {stationReserved} from './city.ts'
import {habitat} from './biome.ts'
import {nurseryReserved} from './boksul-yard.ts'
import {fishMarketReserved} from './fish-market.ts'
import {townReserved} from './new-town.ts'
import {fishingStoreReserved} from './fishing-store.ts'
import {barbecueReserved} from './barbecue.ts'
import {tailorReserved} from './tailor-shop.ts'
import {garageReserved} from './village-garage.ts'
import {wideReserved} from './homestead/reserved.ts'
import {marketReserved,storeBlocked} from './high-street.ts'
import {bottaReserved} from './botta-village.ts'
import type {Settlement} from './settlement.ts'
import type {IslandId} from './islands.ts'
import {habitatLimit,type Forage} from './forage-save.js'

export const finds={flower:{name:'들꽃',price:12},mushroom:{name:'숲버섯',price:4}}
type Find=keyof typeof finds
type Point={x:number,z:number}
type Site=Point&{slot:number,kind:Find}
export const regrow=15*60*1000
const reach=1.85

// Keep planted scenery and interactive targets on the same footprint.
export function homeReserved(x:number,z:number){
 return wideReserved(x,z)||districtLane(x,z)||nearStage(x,z)||constructionReserved(x,z)||stationReserved(x,z)||marketReserved(x,z,.25)||storeBlocked(x,z,.7)||nurseryReserved(x,z,.55)||fishMarketReserved(x,z)||fishingStoreReserved(x,z)||barbecueReserved(x,z)||tailorReserved(x,z)||townReserved(x,z)||garageReserved(x,z)||bottaReserved(x,z)
}
export function forageSites(){
 const sites:Site[]=[]
 habitat('home',0).forEach(({index,x:originalX,z:originalZ},slot)=>{
  const {x,z}=habitatAnchor('home',0,slot,originalX,originalZ)
  if((index===3||index===5)&&!homeReserved(x,z)&&habitatPlacement('home',0,x,z))sites.push({x,z,slot,kind:index===3?'flower':'mushroom'})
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
