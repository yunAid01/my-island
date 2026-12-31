import {memberWorld} from '../../world/homes/house-lots.ts'
import {hillHamletMode,hillHamletHomes} from '../../world/residents/club/hill-hamlet.ts'
import {station,stationDoor,canBoardCity} from '../../world/city/city.ts'
import {islandPaths} from '../../world/land/island-paths.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {plazaTree} from '../../world/land/walk.ts'
import {marketWell} from '../../world/farming/produce-market.ts'
import {flowerDoor,flowerShop} from '../../world/shops/flower-shop.ts'
import {bottaCenter,bottaSpot} from '../../world/botta-village.ts'
import {garageCenter,garageSpot} from '../../world/vehicles/village-garage.ts'
import type {Region} from '../../world/land/terrain.ts'
import {mainHomes} from '../../world/homes/main-homes.ts'
import {stageCenter} from '../../world/plaza/concert.ts'
import {skylineSite} from '../../world/sky/skyline.ts'
import {barbecueCenter,barbecueSpot} from '../../world/plaza/barbecue.ts'
import {shops} from '../../world/plaza/high-street.ts'
import {fishingStoreSite,fishingStoreDoor} from '../../world/fishing/market/fishing-store.ts'
import {waterparkGoal} from '../../world/waterpark/waterpark.ts'
import {hillFishingGoal} from '../../world/homestead/hill-park.ts'
import {parkFountain,parkGoal} from '../../world/homestead/park-plan.ts'
import {watercraftSite} from '../../world/boats/watercraft-site.ts'
import {tailorCenter,tailorSpot} from '../../world/shops/tailor-shop.ts'
import {yardCenter,yardSpot} from '../../world/homes/boksul-yard.ts'
import {retreatSites} from '../../world/travel/retreat-sites.ts'
import {stops,stopPoint} from '../../world/island-rail/stops.ts'
import type {StopId} from '../../world/island-rail/route.ts'
import {frontPort,hillPort} from '../../world/shops/port-names.ts'
import {hall as busHall} from '../../world/island-bus/lines/depot.ts'
import {inks,type Point} from './shared.ts'

import {mileageShopSite,mileageShopDoor} from '../../world/shops/mileage-shop.ts'
import {officeSite} from '../../world/build/office.ts'
import {town,townDoor} from '../../world/plaza/new-town.ts'
const places={
 exchange:{label:town.exchange.name,ink:'#1f7560'},pets:{label:town.pets.name,ink:'#b4527c'},aquarium:{label:town.aquarium.name,ink:'#23508a'},garden:{label:town.garden.name,ink:'#2f7a62'},insectarium:{label:town.insectarium.name,ink:'#b8452f'},sauna:{label:'온천 찜질방',ink:'#34507f'},studio:{label:town.studio.name,ink:'#2b5f9e'},hammers:{label:'망치 가게',ink:'#c23c46'},mineshop:{label:town.mineshop.name,ink:'#7a5a3a'},mine:{label:town.mine.name,ink:'#5d4f8a'},
 station:{label:canBoardCity()?hillPort:hillPort+'(공사중)',ink:canBoardCity()?'#367f82':'#a35e26'},
 frontPort:{label:frontPort,ink:'#2a6f9a'},
 busTerminal:{label:'버스터미널',ink:'#9a6a12'},
 stage:{label:'공연장',ink:'#b63263'},
 market:{label:'시장',ink:'#2f7a86'},
 mileageShop:{label:'꾸익 상점',ink:'#367c6b'},
 florist:{label:'꽃집',ink:'#b04d6b'},
 works:{label:'꾸익 건설',ink:'#9a6a12'},
 friends:{label:'친구 동네',ink:'#8a5a36'},
 taeyoung:{label:'태영의 집',ink:'#786691'},beomjin:{label:'범진의 집',ink:'#786691'},seoyeon:{label:'서연의 집',ink:'#786691'},
 myHome:{label:'우리 집',ink:'#8c5630'},
 fir:{label:'크리스마스 트리',ink:'#186146'},
 barbecue:{label:'바비큐장',ink:'#ae4834'},
 waterpark:{label:'바다 워터파크',ink:'#267a8d'},
 boatclub:{label:'파도 보트 클럽',ink:'#245f81'},
 hillPark:{label:'언덕 공원',ink:'#5b7a3a'},
 hillPier:{label:'북쪽 바다 낚시터',ink:'#376f81'},
 fishingStore:{label:'파도 낚시용품점',ink:'#306f77'},
 cafe:{label:shops[0].name,ink:'#874326'},
 furniture:{label:shops[1].name,ink:'#346751'},
 tailor:{label:'바늘꽃 옷집',ink:'#a33e6b'},
 botta:{label:'보따 마을',ink:'#a74838'},
 landmark:{label:'명소',ink:'#625195'},
 garage:{label:'차고',ink:'#186681'},
 nursery:{label:'유치원',ink:'#236b54'},
 house:{label:'별장',ink:'#9c5933'},
 plot:{label:'텃밭',ink:'#236b54'},
 arena:{label:'던전 포털',ink:'#675199'}
}
export type Guide={key:keyof typeof places|`rail-${StopId}`|'forge'|'port'|'angler'|'raft0'|'raft1'|`resident${number}`,label:string,ink:string,marker:Point,goal:Point}
export function mainHomeGuide(role:number):Guide{
 const h=mainHomes[role]!
 return {key:'myHome',...places.myHome,ink:role>=2?inks[role]!:places.myHome.ink,marker:h,goal:h.door}
}
export function mapGuides(id:Region,seed:number):Guide[]{
 if(id==='home')return [
  {key:'station',...places.station,marker:station,goal:stationDoor},
  {key:'frontPort',...places.frontPort,marker:{x:0,z:132},goal:{x:0,z:139.6}},
  {key:'busTerminal',...places.busTerminal,marker:busHall,goal:{x:busHall.x+2.2,z:busHall.z+3.6}},
  {key:'fishingStore',...places.fishingStore,marker:fishingStoreSite,goal:fishingStoreDoor},
  {key:'waterpark',...places.waterpark,marker:waterparkGoal,goal:waterparkGoal},
  {key:'boatclub',...places.boatclub,marker:watercraftSite,goal:watercraftSite},
  {key:'hillPark',...places.hillPark,marker:parkFountain,goal:parkGoal},
  {key:'hillPier',...places.hillPier,marker:hillFishingGoal,goal:hillFishingGoal},
  {key:'stage',...places.stage,marker:stageCenter,goal:{x:stageCenter.x,z:stageCenter.z+2.9}},
  {key:'market',...places.market,marker:marketWell,goal:{x:marketWell.x-1.8,z:marketWell.z+2.7}},
  {key:'florist',...places.florist,marker:flowerShop,goal:flowerDoor},
  {key:'works',...places.works,marker:officeSite,goal:{x:officeSite.x,z:officeSite.z+officeSite.d+1.4}},
  {key:'friends',...places.friends,marker:hillHamletMode()?{x:68.8,z:78.9}:{x:54,z:83.2},goal:hillHamletMode()?{x:68.8,z:82.5}:{x:51,z:83.6}},
  ...(hillHamletMode()&&memberWorld()!=='dkrc'?hillHamletHomes.map(h=>({key:h.id,...places[h.id],marker:h,goal:h.door})):[]),
  {key:'barbecue',...places.barbecue,marker:barbecueCenter,goal:barbecueSpot},
  {key:'cafe',...places.cafe,marker:shops[0],goal:shops[0].door},
  {key:'mileageShop',...places.mileageShop,marker:mileageShopSite,goal:mileageShopDoor},
  {key:'furniture',...places.furniture,marker:shops[1],goal:shops[1].door},
  {key:'tailor',...places.tailor,marker:tailorCenter,goal:tailorSpot},
  ...(['pets','exchange','mine','mineshop','hammers','aquarium','garden','insectarium','studio','sauna'] as const).map(key=>({key,...places[key],marker:town[key],goal:townDoor(key)})),
  {key:'nursery',...places.nursery,marker:yardCenter,goal:yardSpot},
  {key:'garage',...places.garage,marker:garageCenter,goal:garageSpot},
  {key:'botta',...places.botta,marker:bottaCenter,goal:bottaSpot},
  ...stops.map(s=>({key:`rail-${s.id}` as const,label:s.name,ink:'#7a4a35',marker:s,goal:stopPoint(s,1,-1.4)})),
  {key:'fir',...places.fir,marker:plazaTree,goal:{x:plazaTree.x,z:plazaTree.z+2.1}}
 ]
 const sites=retreatSites(id,seed),site=skylineSite(id,seed)
 const list:Guide[]=(['house','plot','arena'] as const).map(key=>{
  const marker=sites[key]
  return {key,...places[key],marker,goal:{x:marker.x,z:marker.z+2.6}}
 })
 list.push({key:'landmark',ink:places.landmark.ink,label:site.name,marker:site,goal:site.goal})
 return list
}
export function expeditionGuides(id:IslandId,seed:number,homes:boolean):Guide[]{
 const guides:Guide[]=homes?[]:mapGuides(id,seed)
 for(const stop of islandPaths(id,seed).stops){
  if(stop.key==='port')guides.push({...stop,ink:'#27647d'})
  else if(stop.key==='angler')guides.splice(homes?4:3,0,{...stop,ink:'#087472'})
  else if(!homes&&(stop.key==='forge'||stop.key==='raft0'||stop.key==='raft1'))guides.push({...stop,ink:stop.key==='forge'?'#aa4129':'#1f7a5c'})
  else if(homes&&stop.key.startsWith('resident'))guides.push({...stop,ink:'#994536'})
 }
 return guides
}
