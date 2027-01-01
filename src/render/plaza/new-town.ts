import {westStationLayout} from '../../world/city/city.ts'
import {westStationApproach,westStationReserved} from '../../world/homestead/west-station-geometry.js'
import {prepareKeepers} from '../people/shop-crew.ts'
import type * as T from 'three'
import {town,townKeys,type TownKey} from '../../world/plaza/new-town.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import {joinLateAnimals} from './town-animals.ts'
import {keepers} from './town-keepers.ts'
import {hammerShopRoom} from '../hammer-shop/room.ts'
import {hammerMenu} from '../hammer-shop/menu.ts'
import {townFront} from '../town-fronts/town-fronts.ts'
import {tickAquariumWindows} from '../harbor-town/aquarium-window-school.ts'
import {exchangeRoom} from '../shops/exchange-room.ts'
import {exchangeMenu} from '../shops/exchange-menu.ts'
import {mineRoom,mineShopRoom,type MineScene} from '../forge/mine-room.ts'
import {mineMenu} from '../forge/mine-menu.ts'
import {mining} from '../forge/mining.ts'
import {petShopRoom,windowSets} from '../pets/pet-shop-room.ts'
import {petMenu,type PetFamily} from '../pets/pet-menu.ts'
import {petPictures} from '../pets/pet-pictures.ts'
import {sewPetSuit} from '../pets/pet-sewing.ts'
import {petSparkles} from '../pets/pet-sparkle.ts'
import {openSewingRoom} from '../pets/pet-model.ts'
import {aquariumRoom,type AquariumLink} from '../harbor-town/aquarium-room.ts'
import {capeHalls} from '../harbor-town/cape-halls.ts'
import {gardenRoomScene} from '../plaza-gardens/garden-room.ts'
import type {GardenLink} from '../plaza-gardens/garden-interior-control.ts'
import {studioScene} from '../photo-house/room.ts'
import {displayAt,setTalk} from '../../world/photos/studio.ts'
import type {IslandPhotos} from '../../app/photos/index.ts'
import {insectRoomScene} from '../plaza-gardens/insect-room.ts'
import {ownHalls,type Rooms} from '../halls/index.ts'
import {ornamentStalls} from '../halls/stalls.ts'
import type {Wire} from '../build/share.ts'
import {isOwnRoom} from '../../world/shops/shop-interiors.ts'
import {museumCase} from '../plaza-gardens/insect-museum-motion.ts'
import {insects} from '../../world/nature/insects.ts'
import {hallNote} from '../../world/harbor-town/aquarium-hall.ts'
import {caseNote,gardenHelpers,gardenNote,insectHelpers} from '../../world/plaza/plaza-gardens.ts'
import {grandStation} from '../grand-station/index.ts'
import {railClock} from '../../world/island-rail/footing.ts'
import {harbourDress} from '../hill-harbour/dress.ts'
import {harbourEntrance} from '../hill-harbour/entering.ts'
import {waitingHall} from '../hill-harbour/waiting-hall.ts'
import type {LateRoom} from '../../world/shops/shop-interiors.ts'
import {cruise} from '../cruise/index.ts'
import {boatRide} from '../boats/boat-ride.ts'
import type {Crew} from '../boats/boat-fleet.ts'
import type {PersonalCraft} from '../../world/boats/personal-fleet.ts'
import {flowerCottage} from '../flowers/flower-shop.ts'
import {familyClerks} from '../residents/family/clerks.ts'
import {openHill} from '../highland/index.ts'
import {hillPark} from '../highland/park/index.ts'
import {sportsCourts} from '../sports/index.ts'
import {parkRest} from '../highland/park/rest.ts'
import {builtRest} from '../build/sit.ts'
import {longShoreWalks} from '../highland/long-shore.ts'
import {seaBridge} from '../highland/bridge.ts'
import {lighthouse,towerView} from '../highland/lighthouse.ts'
import {seaHaven,type Mail} from '../highland/haven.ts'
import {friendsGreen} from '../residents/couple/green.ts'
import {clubHouses} from '../residents/club/houses.ts'
import {marketSquare} from '../market-square/index.ts'
import {harborTown} from '../harbor-town/index.ts'
import {wideIsland} from '../island-wide/index.ts'
import {busRide,type Folk} from '../island-bus/ride.ts'
import {petClothes} from '../../world/pets/pet-clothes.ts'
import {bathGarden,saunaDesk,saunaScene} from '../bathhouse/index.ts'
import type {SnackKind} from '../../world/plaza/snack.ts'
import type {ShopScene} from '../shops/shop-goods.ts'

// Everything about the exchange, the pet shop, the mine and its shop. The file
// is fetched after the island is up; the game walks on without it until then.
type Actor={root:T.Group,work:(action:string,t:number)=>void}
type Context={specialtyPick?:()=>import('../../world/gear-dungeon/specialty-craft.ts').Specialty|undefined,home:T.Object3D,folk:Folk,state:()=>Settlement,save:()=>unknown,locked:()=>boolean,now:()=>number,notice:(text:string)=>void,say:(text:string)=>void,eat:(kind:SnackKind)=>unknown,scene:T.Scene,warm:(piece:T.Object3D)=>void,family:PetFamily,tank:AquariumLink,garden?:GardenLink,place:()=>T.Vector3,photos?:()=>IslandPhotos|undefined,mail:Mail&Crew,crowd:Pick<Parameters<typeof sportsCourts>[0],'live'|'me'|'actors'>,blocked:(x:number,z:number)=>boolean,boatLook:()=>PersonalCraft,wire:Wire|null,rooms:()=>Rooms}
export function newTown(ctx:Context){
 joinLateAnimals()
 const scenes=new Map<LateRoom,ShopScene>(),waiting=[...townKeys],visits=new Map<TownKey,number>()
 let unseen:T.Object3D[]|undefined,aquariumExterior:T.Group|undefined
 const shares=exchangeMenu(ctx),gear=mineMenu(ctx),hammers=hammerMenu(ctx)
 const halls=ownHalls({...ctx,me:ctx.mail.me,names:()=>ctx.mail.names}),stands=ornamentStalls(ctx.home)
 const pictures=petPictures(),rack=petMenu(ctx,pictures),sparkles=petSparkles(ctx.scene)
 openSewingRoom(sewPetSuit,n=>({name:petClothes[n]!.name,picture:()=>pictures.outfit(n)}),petSparkles)
 const harbor=harborTown(ctx.home),wide=wideIsland(ctx.home,ctx.notice)
 const clerks=familyClerks(ctx.home),later=[marketSquare,flowerCottage,clubHouses,friendsGreen,(home:T.Object3D)=>openHill(home,westStationLayout()?{lanes:[westStationApproach],reserved:westStationReserved}:undefined,wide.tide),(home:T.Object3D)=>{park=hillPark(home)},seaBridge,longShoreWalks,capeHalls,(home:T.Object3D)=>{bath=bathGarden(home)},(home:T.Object3D)=>{beacon=lighthouse(home)}]
 let bath:ReturnType<typeof bathGarden>|undefined
 let beacon:ReturnType<typeof lighthouse>|undefined,park:ReturnType<typeof hillPark>|undefined
 const haven=seaHaven(ctx.home,ctx.mail),lawn=parkRest(ctx.home,ctx.mail.friends,()=>park?.swings??[],ctx.mail.me),built=builtRest(ctx.mail.friends,ctx.mail.me),train=wide.ride,bus=busRide(ctx.home,ctx.notice,ctx.folk,()=>ctx.crowd.live?ctx.crowd.actors():[]),sea=cruise(ctx.home,ctx.notice),boat=boatRide(ctx.home,ctx),courts=sportsCourts({...ctx.crowd,home:ctx.home,scene:ctx.scene,now:ctx.now,notice:ctx.notice})
 // The train and the seats over the sea both hold a traveller still.
 const entrance=harbourEntrance(),light=towerView(),framing=()=>!!ctx.photos?.()?.framing(),ride={...train,daze:{...train.daze,steer(x:number,z:number,t:number){const s=sea.ride.steer(x,z),p=train.daze.steer(s.x,s.z,t),q=courts.steer(p.x,p.z);return framing()?q:light.steer(q.x,q.z)}},stride:()=>sea.ride.riding()?sea.ride.stride():0,riding:()=>entrance.riding()||train.riding()||bus.riding()||sea.ride.riding()||boat.riding()||haven.sitting()||lawn.sitting()||built.sitting(),nearby:(x:number,z:number,before:()=>void)=>entrance.riding()?undefined:boat.riding()?boat.nearby(x,z,before):sea.ride.nearby(x,z,before)??bus.nearby(x,z,before)??train.nearby(x,z,before)??haven.nearby(x,z,before)??lawn.nearby(x,z,before)??built.nearby(x,z,before)??boat.nearby(x,z,before)??courts.nearby(x,z,before),carry(trip:Parameters<typeof train.carry>[0]){entrance.carry(trip);train.carry(trip);bus.carry(trip);sea.ride.carry(trip);haven.carry(trip);lawn.carry(trip);built.carry(trip);boat.carry(trip);courts.carry(trip);light.follow(trip.players[trip.active]!.root.position,trip.t)},pets:(teams:Parameters<typeof train.pets>[0],t:number,dt:number,away:Parameters<typeof train.pets>[3])=>courts.pets(teams,t,dt,boat.pets(teams,t,dt,sea.ride.pets(teams,t,dt,bus.pets(teams,t,dt,lawn.pets(teams,t,dt,train.pets(teams,t,dt,away)))))),frame(lens:T.Camera,look?:{yaw:number,pitch:number}){if(!framing())light.frame(lens);entrance.frame(lens);sea.ride.frame(lens,look);train.frame(lens);bus.frame(lens);haven.frame(lens);lawn.frame(lens);built.frame(lens);boat.frame(lens);courts.frame(lens)}}
 let station:ReturnType<typeof grandStation>|undefined
 let digging:ReturnType<typeof mining>|undefined
 const indoor=prepareKeepers(keepers.map(({key,animal})=>({x:town[key].x,z:town[key].z,animal})))
 let t0=0
 const hello=(key:TownKey)=>{const k=keepers.find(k=>k.key===key)!,n=visits.get(key)??0;visits.set(key,n+1);return k.hello[n%k.hello.length]!}
 function scene(key:LateRoom){
  if(isOwnRoom(key))return halls.scene(key)
  let s=scenes.get(key)
  if(!s){
   s=key==='harbour'?waitingHall():key==='sauna'?saunaScene(ctx.say):key==='exchange'?exchangeRoom():key==='mine'?mineRoom():key==='mineshop'?mineShopRoom():key==='hammers'?hammerShopRoom():key==='aquarium'?aquariumRoom(ctx.tank,()=>ctx.place().z):key==='garden'?gardenRoomScene(ctx.garden,ctx.notice):key==='insectarium'?insectRoomScene(ctx.tank.bugs):key==='studio'?studioScene(ctx.photos,ctx.mail.names):petShopRoom(ctx.now())
   scenes.set(key,s)
   if(key==='mine')digging=mining(s as MineScene,ctx)
  }
  return s
 }
 return {scene,clerk:(x:number,z:number,buy:Parameters<typeof clerks.nearby>[2],reset:()=>void)=>stands.nearby(x,z,(hall,hello)=>{reset();halls.show(hall,'shop',hello)})??clerks.nearby(x,z,buy,reset),ride,sail:sea.ride.embark,deck:sea.ride.deck,approach:entrance.begin,boat:boat.packet,sailing:boat.riding,aboard:()=>train.riding()||bus.aboard()||sea.ride.riding(),open:()=>bus.choosing()||shares.open()||gear.open()||hammers.open()||rack.open()||halls.open(),
  desk:{
   exchange:(item:string)=>{if(item==='pig')return ['쓰담쓰담. 황금 꾸익이가 코를 찡긋했어. 오늘은 왠지 부자가 될 것 같아!','꾸익! 저금통 속 동전이 짤랑 소리를 냈어.','코를 만지면 수익률이 오른대. …소문이지만!'][Math.floor(t0++%3)];shares.show(item==='keeper'?hello('exchange'):undefined)},
   mineshop:(item:string)=>{if(item==='keeper')gear.show(1);else gear.show(0,item==='lamp'?'h0':'p'+item.slice(4))},
   hammers:(item:string)=>hammers.show(item==='keeper'?undefined:Number(item.slice(6))),
   mine:(item:string)=>digging?.begin(Number(item.slice(4))),
   pets:(item:string)=>{rack.show(item==='gem'?40:item==='keeper'?undefined:windowSets(ctx.now())[Number(item.slice(4))],item==='keeper'?hello('pets'):undefined)}
   ,aquarium:(item:string)=>{if(item==='main')ctx.tank.tour();else if(item==='keeper')ctx.tank.open();else if(item==='horses'||item==='deep')return '기증한 물고기는 유리 터널과 메인 수조에서 만날 수 있어.';else return hallNote(item)},
   greenhouse:()=>halls.show('garden','bag'),bughouse:()=>halls.show('bugs','bag'),
   garden:(item:string)=>{if(item==='wing'){halls.enter('garden');return}if(item==='keeper'&&ctx.garden){scene('garden').openGarden?.();return}if(item==='keeper'){halls.show('garden','guide','새순이: '+hello('garden'));return}return gardenNote(item,gardenHelpers)},
   sauna:(item:string)=>saunaDesk(item,ctx,()=>hello('sauna')),
   insectarium:(item:string)=>{if(item==='wing')halls.enter('bugs');else if(item==='keeper')halls.show('bugs','guide','퐁이: '+hello('insectarium'));else if(item.startsWith('case')){const i=Number(item.slice(4));const displayed=ctx.tank.bugs().filter(id=>museumCase(id)===i&&insects[id]);return displayed.length?'내가 기증한 곤충: '+displayed.map(id=>insects[id]!.name).join(', '):caseNote(i,false)}else return gardenNote(item,insectHelpers)},
   studio:(item:string)=>{
    if(item==='set')return '찰칵이: '+setTalk
    const photos=ctx.photos?.();if(!photos)return '사진첩을 여는 중이야. 잠깐만!'
    if(item==='wall')photos.wall(displayAt(ctx.place().x,ctx.mail.names.length));else if(item==='keeper')void photos.counter(hello('studio'));else void photos.album(true)
   }
  } satisfies Record<TownKey|'greenhouse'|'bughouse',(item:string)=>string|void>,
  // One building a frame as it loads, then prepare nearby interiors.
  tick(t:number,p:{x:number,y:number,z:number},actor:Actor,seconds=t){
   digging?.leave(actor);wide.tick(t,seconds,p)
   // Paving must be visible before the aquarium facade; its walkable deck already exists.
   if(harbor.buildQuay())return
   if(aquariumExterior)tickAquariumWindows(aquariumExterior,t,ctx.home.visible&&Math.hypot(p.x-town.aquarium.x,p.z-town.aquarium.z)<48)
   stands.tick(t,p);halls.tick()
   const next=waiting.shift();if(next){const front=townFront(ctx.home,next);if(next==='aquarium')aquariumExterior=front;return}
   const more=later.shift();if(more){more(ctx.home);return}
   if(!station){station=grandStation(ctx.home);if(westStationLayout())harbourDress(ctx.home);return}
   if(wide.build()||harbor.build()||bus.build()||sea.build()||courts.build())return
   // Hand over the shaders of far pieces early, one a frame, not on first sight.
   unseen??=['wide-island','white-harbor'].flatMap(name=>[...ctx.home.getObjectByName(name)?.children??[]])
   const piece=unseen.pop();if(piece){ctx.warm(piece);return}
   harbor.tick(t,p);station.tick(t,p);station.door(entrance.open());sea.tick(railClock()??seconds,station.gates);beacon?.(t,p);bath?.(t,p);park?.tick(t,p);courts.tick(p);clerks.tick(t,p)
   indoor.tick(t,p)
  },
  // Ruby trails follow both players' pets wherever they walk on an island.
  trails(dt:number,teams:readonly {trail:number,pets:readonly T.Object3D[]}[]){for(const v of teams)sparkles.leave(v.trail,v.pets,dt);sparkles.tick(dt)},
  // Inside the cave the pickaxe takes over the arms until you walk off.
  inside(key:string|undefined,actor:Actor,dt:number,moving:boolean){if(key==='mine')digging?.step(actor,dt,moving)},
  busy:()=>!!digging?.busy(),
  // What friends in the same cave see of your swing.
  packet:(key:string|undefined)=>key==='mine'?digging?.packet():undefined
 }
}
