import {placeReach,worldReach} from '../homes/home-bounds.js'
import type {FreePlot} from '../farming/free-farm-save.js'
import {districtLane} from '../harbor/harbor-district.ts'
import {stationReserved,westStationLayout} from '../city/city.ts'
import {westStationPlacementReserved} from '../homestead/west-station-geometry.js'
import {hillHamletMode} from '../residents/club/hill-hamlet.ts'
import {mileageShopApron} from '../shops/mileage-shop.ts'
import {storeBlocked,marketReserved,laneSign} from './high-street.ts'
import {bottaReserved} from '../botta-village.ts'
import {townReserved} from './new-town.ts'
import {garageReserved} from '../vehicles/village-garage.ts'
import {nurseryReserved} from '../homes/boksul-yard.ts'
import {tailorReserved} from '../shops/tailor-shop.ts'
import {fishMarketReserved} from '../fishing/market/fish-market.ts'
import {fishingStoreReserved} from '../fishing/market/fishing-store.ts'
import {waterparkReserved} from '../waterpark/waterpark.ts'
import {barbecueReserved} from './barbecue.ts'
import {flowerKinds} from '../nature/flower-kinds.js'
import {flowerRadius,flowerShelf,isFlower,type FlowerKind} from '../nature/flower-decor.ts'
import {barrelKinds,type BarrelKind} from '../gifts/gift-store.js'
import {recipes,nearYard,type YardKind,type Placement} from '../homes/yard.ts'
import {fields} from '../farming/fields.ts'
import {nearOrchard} from '../farming/orchard.ts'
import {nearMeadow} from '../farming/meadow.ts'
import {wideReserved} from '../homestead/reserved.ts'
import {nearStage} from './concert.ts'
import {homeLots,nearGardenLane} from '../talk/community.ts'
import {ground,span} from '../travel/journey.ts'
import {depthAt} from '../land/basins.ts'
import {toSaved,toWorld} from '../homestead/isle-frame.ts'
import {inPlaza} from './plaza.ts'
import {bridge,groves} from '../homes/home.ts'
import {places,trees,plazaTree} from '../land/walk.ts'

// Bags stay in the profile. Only [kind,x,z,turn] travels to a friend.
export type DecorKind=YardKind|BarrelKind|FlowerKind
export type Placed=[DecorKind,number,number,number]
export type Decor=([DecorKind]|Placed)[]
type Stock={miles:number,decor?:Decor,freePlots?:FreePlot[]}
type People=readonly {x:number,z:number}[]
const limit=60,longest=120 // the shop's limit in one world; a home islet joins what stands there
const props=new Set(recipes.map(r=>r.kind))
props.delete('brazier')
const kinds=new Set<DecorKind>([...props,...barrelKinds,...flowerKinds])
// Each barrel takes one sort of gift, and everybody owns at most one of a kind.
export const isBarrel=(kind:DecorKind):kind is BarrelKind=>(barrelKinds as readonly string[]).includes(kind)
const barrels=[['fishtub','물고기 통',180],['fruitcrate','과일 궤짝',120],['cropbarrel','농작물 통나무 통',150],['fieldbasket','들꽃 버섯 바구니',90]] as const
export const decorShop:{kind:DecorKind,name:string,price:number}[]=[...Array.from(props,kind=>{
 const {name,miles,wood}=recipes.find(r=>r.kind===kind&&r.miles>0)!
 return {kind,name,price:miles+wood*5}
}),...barrels.map(([kind,name,price])=>({kind,name,price})),...flowerShelf]
function legal(x:number,z:number,turn:number){
 return Number.isInteger(x)&&Math.abs(x)<=placeReach&&Number.isInteger(z)&&Math.abs(z)<=placeReach&&
  Number.isInteger(turn)&&turn>=0&&turn<4
}
export function validDecor(value:unknown):value is Decor{
 if(!Array.isArray(value)||value.length>longest)return false
 const used=new Set<number>()
 for(const item of value){
  if(!Array.isArray(item)||!kinds.has(item[0]))return false
  if(item.length===1)continue
  if(item.length!==4||!legal(item[1],item[2],item[3]))return false
  const key=item[1]*1000+item[2]
  if(used.has(key))return false
  used.add(key)
 }
 return true
}
export function buyDecor(s:Stock,i:number){
 const offer=decorShop[i]
 if(!Number.isInteger(i)||!offer)return '소품을 골라 줘.'
 if((s.decor?.length??0)>=limit)return '마을 소품은 60개까지 살 수 있어.'
 if(isBarrel(offer.kind)&&s.decor?.some(([kind])=>kind===offer.kind))return '선물 보관함은 종류마다 하나씩 가질 수 있어.'
 if(s.miles<offer.price)return '마일이 조금 더 필요해.'
 s.miles-=offer.price
 s.decor=[...s.decor??[],[offer.kind]]
 return ''
}

// Preserve the routes to both homes, the dock and all interactive sites.
const points=[...[...places,...trees,...groves].map(([x,z])=>[x*span,z*span] as const),[laneSign.x,laneSign.z] as const]
function reserved(x:number,z:number){
 const a=Math.abs(x)
 return waterparkReserved(x,z)||districtLane(x,z,1.5)||stationReserved(x,z)||marketReserved(x,z)||storeBlocked(x,z,2.1)||mileageShopApron(x,z)||nearGardenLane(x,z,1.3)||nearYard(x,z)||nearOrchard(x,z)||nearMeadow(x,z)||nearStage(x,z)||fishMarketReserved(x,z)||fishingStoreReserved(x,z)||barbecueReserved(x,z)||tailorReserved(x,z)||townReserved(x,z,.9)||garageReserved(x,z)||bottaReserved(x,z)||nurseryReserved(x,z)||
  bridge(x/span,z/span)||(a<1.95&&z>plazaTree.z)||Math.hypot(x-plazaTree.x,z-plazaTree.z)<2.85||(a<8&&z>92)||inPlaza(x,z,.6)||
  wideReserved(x,z,.6)||
  (Math.abs(x-10)<4&&Math.abs(z-7.4)<5)||Math.hypot(x+7.6,z-12.8)<2.4||
  fields.some(f=>Math.abs(x-f.x)<4&&Math.abs(z-f.z)<4.3)||
  points.some(([px,pz])=>Math.hypot(x-px,z-pz)<2.85)||
  homeLots.some(([px,pz])=>Math.abs(x-px)<3.15&&Math.abs(z-pz-1.2)<4.3)
}
const footprint=[[0,0],[-.88,-.88],[-.88,.88],[.88,-.88],[.88,.88]] as const
export const groundLayoutKey=()=>westStationLayout()+'/'+hillHamletMode()
export function freeGround(x:number,z:number){
 if(!Number.isInteger(x)||!Number.isInteger(z)||Math.max(Math.abs(x),Math.abs(z))>worldReach||westStationLayout()&&westStationPlacementReserved(x,z))return false
 const y=ground('home',0,x,z)
 if(y===null||y<-.4)return false
 return footprint.every(([dx,dz])=>{
  const u=x+dx,v=z+dz
  if(reserved(u,v)||depthAt('home',u,v))return false
  const h=ground('home',0,u,v)
  return h!==null&&Math.abs(y-h)<.11
 })
}
export function canDecorate(s:Stock,i:number,at:Placement|'bag',peer:Decor=[],people:People=[]){
 const slot=s.decor?.[i]
 if(!Number.isInteger(i)||!slot)return '소품을 골라 줘.'
 if(at==='bag')return slot.length===1?'이미 가방에 있어.':''
 const [x,z,turn]=at,spot=toWorld(x,z)
 if(!legal(x,z,turn)||!freeGround(spot.x,spot.z))return '길과 건물을 피해 평평한 땅을 골라 줘.'
 if(people.some(p=>Math.abs(p.x-spot.x)<1.3&&Math.abs(p.z-spot.z)<1.3))return '누군가 있는 자리야. 한 칸만 더 옮겨 봐.'
 if(s.freePlots?.some(p=>p.region==='home'&&p.seed===0&&Math.abs(p.x-x)<2.5&&Math.abs(p.z-z)<2.5))return '개인 농지와 너무 가까워.'
 const close=(v:Decor[number])=>v.length===4&&Math.abs(x-v[1])<2&&Math.abs(z-v[2])<2
 if(s.decor!.some((v,j)=>j!==i&&close(v))||peer.some(close))return '다른 소품과 너무 가까워.'
 return ''
}
export function changeDecor(s:Stock,i:number,at:Placement|'bag',peer?:Decor,people?:People){
 const error=canDecorate(s,i,at,peer,people)
 if(error)return error
 const next=s.decor!.slice(),kind=next[i]![0]
 next[i]=at==='bag'?[kind]:[kind,...at]
 s.decor=next
 return ''
}
// Asked in world metres, unlike the saved places it is held against.
export function blocksDecor(items:Decor|undefined,u:number,v:number){
 const at=items?.length?toSaved(u,v):undefined
 if(!at)return false
 const {x,z}=at
 return !!items?.some(item=>{
  if(item.length!==4)return false
  const [kind,u,v,turn]=item,a=Math.abs(u-x),b=Math.abs(v-z)
  if(isFlower(kind))return Math.hypot(a,b)<flowerRadius(kind)
  if(kind==='bench'||kind==='bloom')return turn%2?a<.75&&b<1.09:a<1.09&&b<.75
  return Math.hypot(a,b)<(kind==='table'||kind==='fir'?.94:.76)
 })
}
