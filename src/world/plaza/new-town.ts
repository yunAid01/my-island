import type {Settlement} from '../land/settlement.ts'
import {districtLane,exchangeSite,petSite,hammerShopSite,mineSite,mineShopSite} from '../harbor/harbor-district.ts'
import {squareBlocked,squareReserved} from '../farming/produce-market.ts'
import {clerkBlocked} from '../residents/family/clerks.ts'
import {clubBlocked,clubReserved,clubTaken} from '../residents/club/homes.ts'
import {flowerShopBlocked,flowerShopReserved} from '../shops/flower-shop.ts'
import {stationReserved,westStationLayout} from '../city/city.ts'
import {hillHamletMode,hillHamletConflicts} from '../residents/club/hill-hamlet.ts'
import {westStationConflicts} from '../homestead/west-station-geometry.js'
import {quayReserved} from '../harbor-town/quay.ts'
import {capeHallsBlocked,capeHallsReserved} from '../harbor-town/cape-halls.ts'
import {studioSite} from '../photos/studio.ts'
import {wideBlocked,wideReserved} from '../homestead/reserved.ts'
import {bathBlocked,bathHouse,bathReserved} from '../bathhouse/site.ts'
import {inPlaza} from './plaza.ts'
import {walkingGround} from '../travel/journey.ts'
import {freeGround} from './village-decor.ts'
import {toWorld} from '../homestead/isle-frame.ts'
import {storeBlocked} from './high-street.ts'
import {tailorReserved} from '../shops/tailor-shop.ts'
import {bottaReserved} from '../residents/botta/botta-village.ts'
import {garageReserved} from '../vehicles/village-garage.ts'
import {officeBlocked,officeReserved} from '../build/office.ts'

// The exchange stands behind the plaza. The mine and tool shop stand below the falls.
// w and d are half sizes of the solid footprint; everyone enters from the south.
export type TownKey='exchange'|'pets'|'mineshop'|'mine'|'aquarium'|'garden'|'insectarium'|'studio'|'hammers'|'sauna'
export type Site={x:number,z:number,w:number,d:number,name:string,enter:string}
export const town:Record<TownKey,Site>={
 exchange:{...exchangeSite,w:9.6,d:4.1,name:'꾸익 거래소',enter:'꾸익 거래소 들어가기'},
 pets:{...petSite,w:2.05,d:1.8,name:'몽실 펫 숍',enter:'몽실 펫 숍 들어가기'},
 mineshop:{...mineShopSite,w:2.25,d:1.8,name:'곡괭이 상회',enter:'곡괭이 상회 들어가기'},
 mine:{...mineSite,name:'반짝이 광산',enter:'광산 들어가기'},
 aquarium:{x:24,z:106.2,w:10,d:4.9,name:'꾸익 아쿠아리움',enter:'아쿠아리움 들어가기'},
 // On the arm east of the harbour, behind the road along its shore.
 garden:{x:88.6,z:115,w:7.6,d:4.72,name:'꾸익 식물원',enter:'식물원 들어가기'},
 insectarium:{x:81.8,z:137,w:7.2,d:4.72,name:'꾸익 곤충원',enter:'곤충원 들어가기'},
 studio:studioSite,
 hammers:{...hammerShopSite,w:2.2,d:1.8,name:'뿅뿅 망치 가게',enter:'뿅뿅 망치 가게 들어가기'},
 // On the far northern cape, before the open-air bath.
 sauna:{...bathHouse,name:'꾸익 온천 찜질방',enter:'찜질방 들어가기'}
}
export const townKeys=Object.keys(town) as TownKey[]
export const isTown=(key:string):key is TownKey=>Object.hasOwn(town,key)
export const townDoor=(key:TownKey)=>{const s=town[key];return {x:s.x,z:s.z+s.d+1.05}}
export const townBlocked=(x:number,z:number)=>wideBlocked(x,z)||capeHallsBlocked(x,z)||squareBlocked(x,z)||flowerShopBlocked(x,z)||clerkBlocked(x,z)||clubBlocked(x,z)||bathBlocked(x,z)||officeBlocked(x,z)||townKeys.some(k=>{const s=town[k];return Math.abs(x-s.x)<s.w&&Math.abs(z-s.z)<s.d})
export const townReserved=(x:number,z:number,margin=0)=>clubReserved(x,z,margin)||townTaken(x,z,margin)
/** Ground no player may dig or furnish. */
export function townTaken(x:number,z:number,margin=0){
 return quayReserved(x,z,margin)||capeHallsReserved(x,z,margin)||squareReserved(x,z,margin)||flowerShopReserved(x,z,margin)||clubTaken(x,z,margin)||officeReserved(x,z,margin)||bathReserved(x,z,margin)||townKeys.some(k=>{
  const s=town[k],front=z-s.z
  // Leave the forage patches beside the approaches of the mine and the hammer shop intact.
  const width=k==='mine'&&front>s.d+.55+margin?2.2:k==='hammers'&&front>s.d+.3+margin?1.2:s.w+.5
  return Math.abs(x-s.x)<width+margin&&front>-s.d-.55-margin&&front<s.d+2.4+margin
 })
}
export function nearTown(x:number,z:number){
 return townKeys.find(k=>{const s=town[k],front=z-s.z-s.d;return Math.abs(x-s.x)<Math.min(2,s.w-.2)&&front>=0&&front<2.1})
}
// Anything a player had placed or planted here before goes back to its owner:
// ornaments into the bag, a planted bed as the seed that went into it.
// So does whatever stood where the railway, a new home or a moved shop is now.
const newLane=(x:number,z:number)=>inPlaza(x,z,.9)||districtLane(x,z,1.5)||wideReserved(x,z,.9)||stationReserved(x,z)||storeBlocked(x,z,.9)||tailorReserved(x,z)||bottaReserved(x,z,.9)||garageReserved(x,z,.9)
// The straits round the four homes run where there used to be land.
const sunk=(x:number,z:number)=>{const y=walkingGround('home',0,x,z);return y===null||y<-.4}
export function clearTownGround(s:Pick<Settlement,'decor'|'freePlots'|'seeds'>){
 // A stale/missed rollout preflight cannot turn a placed crop into a seed.
 if(westStationLayout()){const c=westStationConflicts(s);if(c.decor.length||c.plots.length)return 0}
 if(hillHamletMode()===4&&!hillHamletConflicts(s).ok)return 0
 let moved=0
 const gone=(saved:{x:number,z:number})=>{const p=toWorld(saved.x,saved.z);return townTaken(p.x,p.z,1.2)||newLane(p.x,p.z)||sunk(p.x,p.z)}
 s.decor?.forEach((item,i)=>{
  if(item.length!==4)return
  const {x,z}=toWorld(item[1],item[2])
  if(townTaken(x,z,.9)||newLane(x,z)||!freeGround(x,z)){s.decor![i]=[item[0]];moved++}
 })
 if(s.freePlots?.some(p=>p.region==='home'&&gone(p))){
  s.freePlots=s.freePlots.filter(p=>{
   if(p.region!=='home'||!gone(p))return true
   if(p.crop>=0){const seeds=s.seeds??[0,0,0];while(seeds.length<=p.crop)seeds.push(0);seeds[p.crop]!++;s.seeds=seeds}
   moved++
   return false
  })
 }
 return moved
}
