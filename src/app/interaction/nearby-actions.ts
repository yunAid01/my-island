import {touch} from '../../render/hud/key-label.ts'
import {hillPort} from '../../world/shops/port-names.ts'
import {nearTown,town} from '../../world/plaza/new-town.ts'
import type * as T from 'three'
import {nearGarage,garageSpot} from '../../world/vehicles/village-garage.ts'
import {nearPierGate,nearStation,canBoardCity} from '../../world/city/city.ts'
import {nearTailor} from '../../world/shops/tailor-shop.ts'
import {nearNursery} from '../../world/homes/boksul-yard.ts'
import {nearBarbecue} from '../../world/plaza/barbecue.ts'
import {waterparkReserved,nearWaterparkSlide,waterparkSlideAt,type waterparkRide} from '../../world/waterpark/waterpark.ts'
import {nearHarborBoatShop} from '../../world/harbor-town/boat-shop.ts'
import {nearBoatClubDoor} from '../../world/boats/watercraft-site.ts'
import {nearFishingStore} from '../../world/fishing/market/fishing-store.ts'
import {nearFishMarket} from '../../world/fishing/market/fish-market.ts'
import {nearFlowerShop} from '../../world/shops/flower-shop.ts'
import {nearSupplies} from '../../world/shops/shop-crew.ts'
import {plazaTree} from '../../world/land/walk.ts'
import {isTackle,isWeapon,type Tool} from '../../world/forge/equipment.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {workshop} from '../../render/workshop/workshop.ts'
import type {fishing} from '../../render/fishing/angling/fishing.ts'
import type {Retreats} from '../../render/travel/retreat-late.ts'
import type {yardVisitors} from '../../render/homes/yard-visitors.ts'
import type {autoWalk} from '../../render/hud/autowalk.ts'
import type {garage} from '../../render/vehicles/garage.ts'
import type {nursery} from '../../render/homes/nursery.ts'
import type {playMenu} from '../../render/hud/play-menu.ts'
import type {WalkInShops} from '../../render/shops/walk-in-shops.ts'
import type {mailWalk} from '../../render/mail/mail-walk.ts'
import type {highStreet} from '../../render/plaza/high-street.ts'
import type {newTown} from '../../render/plaza/new-town.ts'
import type {giftRoom} from '../../render/gifts/gift-room.ts'
import type {homeGarages} from '../../render/homes/home-garage.ts'
import type {petLife} from '../../render/pet-home/index.ts'
import type {tubePets} from '../../render/waterpark/tube-pets.ts'
import type {laterRoom} from '../later-room.ts'
import type {InteractionAction} from '../input/island-keyboard.ts'

type Context={
 tubes:Pick<ReturnType<typeof tubePets>,'nearby'>,
 aquariums:{nearby:(x:number,z:number)=>InteractionAction|undefined},
 studio:ReturnType<typeof workshop>,angler:ReturnType<typeof fishing>,away:Retreats,
 school:ReturnType<typeof yardVisitors>,walks:ReturnType<typeof autoWalk>,rides:ReturnType<typeof garage>,
 daycare:ReturnType<typeof nursery>,fun:ReturnType<typeof playMenu>,flume:ReturnType<typeof waterparkRide>,
 mailbox:ReturnType<typeof mailWalk>,street:ReturnType<typeof highStreet>,
 reset:()=>void,walk:(x:number,z:number,arrive:()=>void)=>void,enterShop:(key:Parameters<WalkInShops['enter']>[0])=>void,
 enterHarbour:()=>void,harbourDesk:(item:string)=>string|void,picnic:()=>void,greet:()=>void,now:()=>number,vehicleBusy:()=>boolean,setFir:(show:boolean)=>void,
 quick:HTMLElement,use:HTMLElement,swing:()=>void,newTown:ReturnType<typeof laterRoom<ReturnType<typeof newTown>>>,gifts:ReturnType<typeof laterRoom<ReturnType<typeof giftRoom>>>,petHome:{ready:()=>ReturnType<typeof petLife>|undefined},lots:{ready:()=>ReturnType<typeof homeGarages>|undefined}
}
type Frame={
 id:Region,p:T.Object3D,active:0|1,t:number,x:number,z:number,equipped:Tool,unavailable:boolean,striking:boolean,sailing:boolean,
 tourVisible:boolean,firPortrait:boolean,portAction:InteractionAction|undefined,residentAction:InteractionAction|undefined,nearby:InteractionAction|undefined
}

// One ordered interaction resolver for every island. Waterpark and modal exclusions
// are evaluated before offering facilities, residents, tools or ordinary gathering.
export function nearbyActions({tubes,aquariums,studio,angler,away,school,walks,rides,daycare,fun,flume,mailbox,street,reset,walk,enterShop,enterHarbour,harbourDesk,picnic,greet,now,vehicleBusy,setFir,quick,use,swing,newTown,gifts,petHome,lots}:Context){
 const hit:InteractionAction={label:'휘두르기',run:swing,swing:true},say=(el:HTMLElement,key:string,a?:InteractionAction)=>{
  el.hidden=!a
  if(a){const label=(touch?'':key+' · ')+a.label;if(el.textContent!==label)el.textContent=label}
 }
 let was:{shortcut?:InteractionAction,action?:InteractionAction,inYard:boolean,watching:ReturnType<Context['school']['focus']>}|undefined
 return function resolve({id,p,active,t,x,z,equipped,unavailable,striking,sailing,tourVisible,firPortrait,portAction,residentAction,nearby}:Frame){
  // The buttons stay where they are during a swing, so that the next press finds them.
  if(striking&&was){
   if(was.action?.swing&&nearby?.swing)say(use,'F',was.action=nearby)
   return {...was,action:was.action?.swing?was.action:undefined}
  }
  const onWaterpark=id==='home'&&waterparkReserved(p.position.x,p.position.z)
  const ride=id==='home'?newTown.ready()?.ride:undefined,riding=!!ride?.riding()
  let shortcut:InteractionAction|undefined=unavailable||onWaterpark||riding?undefined:isTackle(equipped)?angler.quick(equipped):studio.quick(equipped)
  const siteAction=away.nearby(p.position.x,p.position.z,!unavailable&&!sailing&&!tourVisible)
  const inYard=id==='home'&&nearNursery(p.position.x,p.position.z)
  const watching=school.focus(t,inYard&&!walks.busy()&&Math.hypot(x,z)<.1)
  const pups=inYard?{label:watching?'구경 마치기':'복슬이 유치원',run:()=>{
   reset();rides.dismount()
   school.open(active,now,()=>{greet();daycare.call(now())})
  }}:undefined
  const garageAction=id==='home'&&nearGarage(p.position.x,p.position.z)?{label:'탈것 판매장 들어가기',run:()=>{
   reset()
   if(Math.hypot(p.position.x-garageSpot.x,p.position.z-garageSpot.z)<.35||rides.current())enterShop('garage')
   else walk(garageSpot.x,garageSpot.z,()=>enterShop('garage'))
  }}:undefined
  const trainAction=id==='home'&&nearStation(p.position.x,p.position.z)?{label:canBoardCity()?hillPort+' 들어가기':'공사 안내 보기',run:enterHarbour}:id==='home'&&nearPierGate(p.position.x,p.position.z)?{label:'부두로 나가 배 타기',run:()=>void harbourDesk('lap')}:undefined
  const boutique=id==='home'&&nearTailor(p.position.x,p.position.z)?{label:'바늘꽃 옷집 들어가기',run:()=>enterShop('tailor')}:undefined
  const door=id==='home'?nearTown(p.position.x,p.position.z):undefined
  const townAction=door?{label:town[door].enter,run:()=>newTown.use(()=>{if(nearTown(p.position.x,p.position.z)===door)enterShop(door)})}:undefined
  const clerk=id==='home'?newTown.ready()?.clerk(p.position.x,p.position.z,{fish:angler.openMarket,produce:()=>studio.markets.show('produce'),orchard:()=>studio.markets.show('fruit')},reset):undefined
  const seafood=id==='home'&&nearFishMarket(p.position.x,p.position.z)?{label:'수산시장 · 물고기 팔기',run:angler.openMarket}:undefined
  const florist=id==='home'&&nearFlowerShop(p.position.x,p.position.z)?{label:'송이송이 꽃집 들어가기',run:()=>enterShop('flowers')}:undefined
  const grill=id==='home'&&nearBarbecue(p.position.x,p.position.z)?{label:'바비큐 굽기',run:picnic}:undefined
  const boatAction=id==='home'&&nearHarborBoatShop(p.position.x,p.position.z)?{label:'꾸익 선박 구매점 들어가기',run:()=>enterShop('boats')}:id==='home'&&nearBoatClubDoor(p.position.x,p.position.z)?{label:'파도 보트 클럽 들어가기',run:()=>enterShop('boats')}:undefined
  const waterparkAction=onWaterpark&&nearWaterparkSlide(p.position.x,p.position.z)?{label:waterparkSlideAt(p.position.x,p.position.z)!.name+' 타기',run:()=>{reset();rides.dismount();fun.clear();flume.begin(p.position.x,p.position.z,t,active)}}:undefined
  let action:InteractionAction|undefined=unavailable?undefined:onWaterpark?(waterparkAction??boatAction??tubes.nearby(p.position.x,p.position.z,active)):
   siteAction??(id==='home'?mailbox.nearby():undefined)??(id==='home'?street.nearby(p.position.x,p.position.z):undefined)??trainAction??garageAction??boutique??townAction??clerk??seafood??florist??(id==='home'?studio.yard.nearby(p.position.x,p.position.z):undefined)??(id==='home'?gifts.ready()?.nearby(p.position.x,p.position.z):undefined)??pups??(id==='home'?lots.ready()?.nearby(p.position.x,p.position.z)??petHome.ready()?.nearby(p.position.x,p.position.z):undefined)??grill??(id==='home'&&nearFishingStore(p.position.x,p.position.z)?{label:'파도 낚시용품점 들어가기',run:()=>enterShop('fishing')}:undefined)??(id==='home'&&nearSupplies(p.position.x,p.position.z)?{label:'섬 매점 들어가기',run:()=>enterShop('supplies')}:undefined)??boatAction??portAction??residentAction??(id==='home'?aquariums.nearby(p.position.x,p.position.z):undefined)??studio.nearby()??(id==='home'&&!vehicleBusy()?studio.gather():undefined)??nearby??(angler.near()?{label:angler.shallows()?'뜰채로 잡기':'낚시',run:angler.press}:undefined)
  const platform=unavailable?undefined:ride?.nearby(p.position.x,p.position.z,()=>{reset();rides.dismount();fun.clear()})
  if(riding||platform)action=platform
  const underFir=id==='home'&&Math.hypot(p.position.x-plazaTree.x,p.position.z-plazaTree.z)<7.25
  if(firPortrait&&(!underFir||unavailable||Math.hypot(x,z)>.12)){setFir(false);firPortrait=false}
  if(underFir&&!unavailable&&!action&&!firPortrait)action={label:'트리 한눈에 보기',run:()=>{reset();setFir(true)}}
  const armed=isWeapon(equipped)&&!unavailable&&!onWaterpark&&!riding&&!rides.current()
  if(armed||action?.swing){
   if(action?.swing)shortcut=undefined
   else{action??=shortcut;shortcut=hit}
  }
  // On every island: F uses what is in the hand, Space is for people, doors and everything else nearby.
  studio.offerClearing(!unavailable&&!onWaterpark&&!riding&&!rides.current())
  say(quick,'F',shortcut);say(use,action?.swing?'F':'Space',action)
  return was={shortcut,action,inYard,watching}
 }
}
