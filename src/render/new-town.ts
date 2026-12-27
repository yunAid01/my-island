import {westStationLayout,stationTreeMap} from '../world/city.ts'
import {westStationApproach,westStationReserved} from '../world/homestead/west-station.ts'
import {staffMotion} from './staff/work-motions.ts'
import type * as T from 'three'
import {town,townKeys,type TownKey} from '../world/new-town.ts'
import type {Settlement} from '../world/settlement.ts'
import {span,rise} from '../world/harbor.ts'
import {ground} from '../world/journey.ts'
import {group} from './toys.ts'
import {joinLateAnimals} from './town-animals.ts'
import {animalFigure,sculptAhead,type LateAnimal} from './animal-crew.ts'
import {townFront} from './town-fronts.ts'
import {exchangeRoom} from './exchange-room.ts'
import {exchangeMenu} from './exchange-menu.ts'
import {mineRoom,mineShopRoom,type MineScene} from './mine-room.ts'
import {mineMenu} from './mine-menu.ts'
import {mining} from './mining.ts'
import {petShopRoom,windowSets} from './pet-shop-room.ts'
import {petMenu,type PetFamily} from './pet-menu.ts'
import {petPictures} from './pet-pictures.ts'
import {sewPetSuit} from './pet-sewing.ts'
import {petSparkles} from './pet-sparkle.ts'
import {openSewingRoom} from './pet-model.ts'
import {aquariumRoom,type AquariumLink} from './harbor-town/aquarium-room.ts'
import {gardenRoomScene} from './plaza-gardens/garden-room.ts'
import {insectRoomScene} from './plaza-gardens/insect-room.ts'
import {hallNote} from '../world/harbor-town/aquarium-hall.ts'
import {caseNote,gardenHelpers,gardenNote,gardenTales,insectHelpers} from '../world/plaza-gardens.ts'
import {grandStation} from './grand-station/index.ts'
import {flowerCottage} from './flowers/flower-shop.ts'
import {familyClerks} from './residents/family/clerks.ts'
import {openHill} from './highland/index.ts'
import {seaBridge} from './highland/bridge.ts'
import {lighthouse} from './highland/lighthouse.ts'
import {seaHaven,type Mail} from './highland/haven.ts'
import {friendsGreen} from './residents/couple/green.ts'
import {clubHouses} from './residents/club/houses.ts'
import {marketSquare} from './market-square/index.ts'
import {harborTown} from './harbor-town/index.ts'
import {wideIsland} from './island-wide/index.ts'
import {petClothes} from '../world/pet-clothes.ts'
import type {ShopScene} from './shop-goods.ts'

// Everything about the exchange, the pet shop, the mine and its shop. The file
// is fetched after the island is up; the game walks on without it until then.
type Actor={root:T.Group,work:(action:string,t:number)=>void}
type Context={home:T.Object3D,state:()=>Settlement,save:()=>unknown,locked:()=>boolean,now:()=>number,notice:(text:string)=>void,say:(text:string)=>void,scene:T.Scene,warm:(piece:T.Object3D)=>void,family:PetFamily,tank:AquariumLink,place:()=>T.Vector3,mail:Mail}
const keepers:readonly {key:TownKey,animal:LateAnimal,dx:number,dz:number,y:number,hello:readonly string[]}[]=[
 {key:'exchange',animal:'owl',dx:3.6,dz:5.0,y:.05,hello:['어서 와! 숫자는 내가 두 번씩 세 뒀어.','생생전자가 오르면 내 깃털도 서더라.','쌀 때 사서 비쌀 때 파는 거야. 말은 쉽지!']},
 {key:'pets',animal:'rabbit',dx:-1.35,dz:2.15,y:.05,hello:['어서 와! 오늘은 누구 옷을 고를까?','털이 눌리지 않게 넉넉히 재단했어.','꼬리 구멍은 꼭 두 번씩 확인해!']},
 {key:'mineshop',animal:'badger',dx:1.55,dz:2.25,y:.05,hello:['왔구나! 헬멧은 챙겼어?','땅속은 겨울에도 따뜻해.','좋은 곡괭이는 소리부터 달라.']},
 {key:'aquarium',animal:'otter',dx:3.9,dz:5.95,y:.02,hello:['어서 와! 오늘은 누굴 데려왔어?','물고기 이름은 내가 다 외웠어. 아마도!','고래상어는 밥때를 나보다 잘 알아.']},
 {key:'garden',animal:'fawn',dx:3.1,dz:6.9,y:.02,hello:gardenTales},
 {key:'insectarium',animal:'frog',dx:-3.1,dz:6.9,y:.02,hello:['어서 와! 곤충 친구들 보러 왔구나.','살금살금 걸어 줘. 나비가 자고 있거든.','새 곤충을 잡으면 나한테 데려와!']}
]
export function newTown(ctx:Context){
 joinLateAnimals()
 const scenes=new Map<TownKey,ShopScene>(),waiting=[...townKeys],visits=new Map<TownKey,number>()
 let unseen:T.Object3D[]|undefined
 const shares=exchangeMenu(ctx),gear=mineMenu(ctx)
 const pictures=petPictures(),rack=petMenu(ctx,pictures),sparkles=petSparkles(ctx.scene)
 openSewingRoom(sewPetSuit,n=>({name:petClothes[n]!.name,picture:()=>pictures.outfit(n)}),petSparkles)
 const harbor=harborTown(ctx.home),wide=wideIsland(ctx.home,ctx.notice)
 const clerks=familyClerks(ctx.home),later=[marketSquare,flowerCottage,clubHouses,friendsGreen,(home:T.Object3D)=>openHill(home,westStationLayout()?{lanes:[westStationApproach],reserved:westStationReserved,treeMap:stationTreeMap}:undefined,wide.tide),seaBridge,(home:T.Object3D)=>{beacon=lighthouse(home)}]
 let beacon:ReturnType<typeof lighthouse>|undefined
 const haven=seaHaven(ctx.home,ctx.mail),train=wide.ride
 // The train and the seats over the sea both hold a traveller still.
 const ride:typeof train={...train,riding:()=>train.riding()||haven.sitting(),nearby:(x,z,before)=>train.nearby(x,z,before)??haven.nearby(x,z,before),carry(trip){train.carry(trip);haven.carry(trip)},frame(lens){train.frame(lens);haven.frame(lens)}}
 let station:ReturnType<typeof grandStation>|undefined
 let digging:ReturnType<typeof mining>|undefined
 const figures=keepers.map(k=>{const s=town[k.key],x=s.x+k.dx,z=s.z+k.dz,at=group(ctx.home,x/span,(ground('home',0,x,z)??0)/rise+k.y/rise,z/span);at.scale.set(1/span,1/rise,1/span);at.name='shop-keeper-'+k.key;return {...k,x,z,at,figure:undefined as ReturnType<typeof animalFigure>|undefined}})
 let t0=0
 const hello=(key:TownKey)=>{const k=keepers.find(k=>k.key===key)!,n=visits.get(key)??0;visits.set(key,n+1);return k.hello[n%k.hello.length]!}
 function scene(key:TownKey){
  let s=scenes.get(key)
  if(!s){
   s=key==='exchange'?exchangeRoom():key==='mine'?mineRoom():key==='mineshop'?mineShopRoom():key==='aquarium'?aquariumRoom(ctx.tank,()=>ctx.place().z):key==='garden'?gardenRoomScene():key==='insectarium'?insectRoomScene(ctx.tank.bugs):petShopRoom(ctx.now())
   scenes.set(key,s)
   if(key==='mine')digging=mining(s as MineScene,ctx)
  }
  return s
 }
 return {scene,clerk:clerks.nearby,ride,aboard:()=>train.riding(),open:()=>shares.open()||gear.open()||rack.open(),
  desk:{
   exchange:(item:string)=>{if(item==='pig')return ['쓰담쓰담. 황금 꾸익이가 코를 찡긋했어. 오늘은 왠지 부자가 될 것 같아!','꾸익! 저금통 속 동전이 짤랑 소리를 냈어.','코를 만지면 수익률이 오른대. …소문이지만!'][Math.floor(t0++%3)];shares.show(item==='keeper'?hello('exchange'):undefined)},
   mineshop:(item:string)=>{if(item==='keeper')gear.show(1);else gear.show(0,item==='lamp'?'h0':'p'+item.slice(4))},
   mine:(item:string)=>digging?.begin(Number(item.slice(4))),
   pets:(item:string)=>{rack.show(item==='gem'?40:item==='keeper'?undefined:windowSets(ctx.now())[Number(item.slice(4))],item==='keeper'?hello('pets'):undefined)}
   ,aquarium:(item:string)=>{if(item==='main')ctx.tank.tour();else if(item==='keeper')ctx.tank.open();else return hallNote(item)},
   garden:(item:string)=>item==='keeper'?'새순이: '+hello('garden'):gardenNote(item,gardenHelpers),
   insectarium:(item:string)=>{if(item==='keeper')ctx.tank.hall();else if(item.startsWith('case')){const i=Number(item.slice(4));return caseNote(i,ctx.tank.bugs().includes(i))}else return gardenNote(item,insectHelpers)}
  } satisfies Record<TownKey,(item:string)=>string|void>,
  // One building a frame as it loads, then only the keepers move.
  tick(t:number,p:{x:number,y:number,z:number},actor:Actor,seconds=t){
   digging?.leave(actor);wide.tick(t,seconds,p)
   const next=waiting.shift();if(next){townFront(ctx.home,next);return}
   const more=later.shift();if(more){more(ctx.home);return}
   if(!station){station=grandStation(ctx.home);return}
   if(wide.build()||harbor.build())return
   // Hand over the shaders of far pieces early, one a frame, not on first sight.
   unseen??=['wide-island','white-harbor'].flatMap(name=>[...ctx.home.getObjectByName(name)?.children??[]])
   const piece=unseen.pop();if(piece){ctx.warm(piece);return}
   harbor.tick(t,p);station.tick(t,p);beacon?.(t,p);clerks.tick(t,p)
   let sculpting=false
   figures.forEach((k,i)=>{
    const d=Math.hypot(p.x-k.x,p.z-k.z);k.at.visible=d<27;if(d>=27)return
    if(!k.figure){if(sculpting)return;sculpting=true;if(!sculptAhead(k.animal))return;k.figure=animalFigure(k.at,k.animal);k.figure.model.scale.setScalar(.72)}
    const {model}=k.figure,phase=t+i*1.7,near=d<4.4
    model.rotation.y=near?Math.max(-.62,Math.min(.62,Math.atan2(p.x-k.x,p.z-k.z))):.08*Math.sin(phase*.6)
    if(k.key!=='mine')staffMotion(k.figure,k.key,phase,near)
   })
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
