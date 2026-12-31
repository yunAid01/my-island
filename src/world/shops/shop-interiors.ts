import {clothes} from '../wardrobe/player-clothes.ts'
import {gradeSizes,seasonClothes,clothingSeason} from '../wardrobe/season-clothes.ts'
import {furnishings} from '../furniture/furniture.ts'
import {vehicles} from '../vehicles/garage.ts'
import {watercraft} from '../boats/watercraft.js'
import {price} from '../plaza/high-street.ts'
import {hammerShop} from './hammer-shop.ts'
import type {TownKey} from '../plaza/new-town.ts'
import {harbourHall} from '../homestead/harbour-hall.ts'
import {aquariumHall} from '../harbor-town/aquarium-hall.ts'
import {bughouse,greenhouse} from '../halls/own-rooms.ts'
import {gardenRoom,insectRoom} from '../plaza/plaza-gardens.ts'

// Every shop is a room you walk into. x runs along the back wall, z towards
// the open front where you come in. A stand is something solid; one with a
// label can be used from beside it, and `keeper` opens the shop's whole list.
export type Stand={id:string,label?:string,cost?:number,x:number,z:number,w:number,d:number}
export type Interior={name:string,keeper:string,x:number,z:number,stands:readonly Stand[]}
const stand=(id:string,label:string|undefined,x:number,z:number,w:number,d:number,cost?:number):Stand=>({id,x,z,w,d,...(label?{label}:{}),...(cost===undefined?{}:{cost})})

// A counter and the floor behind it, back to the wall, belong to the keeper.
const bar=(id:string,label:string,x:number,front:number,back:number,w:number,cost?:number)=>stand(id,label,x,(front+back)/2,w,(front-back)/2,cost)

const pieces:readonly (readonly [number,number,number])[]=[
 [12,-6.2,-4.3],[11,-4.0,-4.35],[18,2.6,-4.45],[4,4.8,-4.3],[2,6.8,-4.2],
 [8,-5.8,0],[0,-2.85,-1.5],[5,-2.75,1.75],[3,1.95,-1.5],[1,6.6,3.0],
 [10,2.9,.75],[7,5.95,-.6]
]
const rail:readonly (readonly [number,number])[]=[
 [-2.1,-3.2],[-3.25,-3.2],[-4.4,-3.2],[-5.25,-1.5],[-5.25,-.4],[-5.25,.7],
 [2.1,-3.2],[3.25,-3.2],[4.4,-3.2],[5.25,-1.5],[5.25,-.4],[5.25,.7],
 [-2.4,-.2],[2.4,-.2],[-5.25,1.8],[5.25,1.8],[0,.1]
]
// Ore grows along the cave walls and on two islands of rock in the middle.
const veins:readonly (readonly [number,number])[]=[
 [-7.9,-3.6],[-5.2,-5.3],[-2,-5.4],[1.3,-5.3],[4.9,-5.3],[7.9,-3.5],[8,-.2],[-8.1,-.2],[-4.4,-1.9],[5.3,-1.8],[-7.8,3.3],[7.8,3.2]
]
export const interiors={
 fishing:{name:'파도 낚시용품점',keeper:'모래',x:4.5,z:3.7,stands:[
  bar('keeper','모래에게 말 걸기',0,-1.53,-3.7,1.55),
  stand('rod','낚싯대 고르기',-2.75,-2.9,1.02,.3),stand('net','뜰채 고르기',2.75,-2.9,1.02,.3),
  stand('float','찌와 미끼 고르기',-3.8,.46,.3,1.28),stand('reel','릴과 줄 고르기',3.8,.46,.3,1.28)]},
 cafe:{name:'별콩 커피',keeper:'모카',x:5,z:4.1,stands:[
  bar('tea','별콩 라테 사기',-1.55,-1.58,-4.1,.72,price.tea),bar('keeper','모카에게 말 걸기',0,-1.58,-4.1,.8),bar('cookie','별 쿠키 사기',1.55,-1.58,-4.1,.72,price.cookie),
  stand('table',undefined,-3.3,.7,.95,.5),stand('table',undefined,3.3,.7,.95,.5),stand('beans',undefined,-4.15,-2.75,.6,.9),stand('plant',undefined,4.2,-3.1,.42,.42)]},
 furniture:{name:'나뭇결 가구점',keeper:'또각',x:8,z:5.1,stands:[
  bar('keeper','또각에게 말 걸기',0,-3.33,-5.1,1),
  ...pieces.map(([i,x,z])=>stand(String(i),furnishings[i]!.name+' 보기',x,z,furnishings[i]!.w/2,furnishings[i]!.d/2,furnishings[i]!.price))]},
 tailor:{name:'바늘꽃 옷집',keeper:'바늘이',x:6,z:4,stands:[
  bar('keeper','바늘이에게 말 걸기',0,-2.2,-4,.95),
  ...rail.map(([x,z],i)=>stand(String(i+1),clothes[i+1]!.name+' 보기',x,z,.36,.36,clothes[i+1]!.miles||undefined))]},
 supplies:{name:'섬 매점',keeper:'도토',x:5,z:3.9,stands:[
  bar('keeper','도토에게 말 걸기',0,-1.58,-3.9,1.15),
  stand('apple','사과 고르기',-3.9,-1.5,.52,.5),stand('orange','오렌지 고르기',-3.9,-.3,.52,.5),stand('peach','복숭아 고르기',-3.9,.9,.52,.5),
  stand('worm','지렁이 고르기',3.95,-1.5,.5,.5),stand('bait','특별 미끼 고르기',3.95,-.2,.5,.6),stand('tea','따뜻한 차 마시기',3.95,1.2,.5,.55),
  stand('rod','낚시 장비 고르기',2.75,-2.95,.9,.32),stand('shelf',undefined,-2.75,-3.05,1.02,.32)]},
 garage:{name:'탈것 차고',keeper:'고글',x:8.4,z:5.4,stands:[
  stand('bike',vehicles.bike.name+' 보기',-6.9,-2.3,.6,1.25,vehicles.bike.price),stand('motorbike',vehicles.motorbike.name+' 보기',-4.7,-2.3,.7,1.3,vehicles.motorbike.price),
  stand('car',vehicles.car.name+' 보기',-1.9,-2.3,1.05,1.5,vehicles.car.price),stand('tank',vehicles.tank.name+' 보기',1.4,-2.3,1.1,1.75,vehicles.tank.price),
  stand('dragon',vehicles.dragon.name+' 보기',5.4,-1.9,1.5,2.2,vehicles.dragon.price),
  stand('keeper','고글에게 말 걸기',-6.6,1.5,.95,.85)]},
 boats:{name:'파도 보트 클럽',keeper:'물결',x:7.6,z:4.8,stands:[
  stand('raft',watercraft.raft.name+' 보기',-5.7,-1.9,1,1.05,watercraft.raft.price),stand('banana',watercraft.banana.name+' 보기',-2.5,-1.7,.6,1.95,watercraft.banana.price),
  stand('motorboat',watercraft.motorboat.name+' 보기',.9,-1.8,.8,1.55,watercraft.motorboat.price),stand('yacht',watercraft.yacht.name+' 보기',4.9,-1.7,1,1.95,watercraft.yacht.price),
  stand('keeper','물결에게 말 걸기',-5.7,1.5,.95,.85)]},
 market:{name:'수산시장',keeper:'파도',x:5,z:3.9,stands:[
  bar('keeper','생선 팔기',0,-1,-3.9,2.55),stand('tank',undefined,-4.1,-.2,.5,1.2),stand('crates',undefined,4.1,-.2,.5,1.1)]},
 flowers:{name:'송이송이 꽃집',keeper:'송이',x:5,z:3.9,stands:[
  bar('keeper','송이에게 말 걸기',0,-1.55,-3.9,1.3),stand('display',undefined,-3.6,-.5,.58,1.55),stand('display',undefined,3.6,-.5,.58,1.55)]},
 exchange:{name:'꾸익 거래소',keeper:'셈이',x:11.4,z:8.4,stands:[
  bar('keeper','셈이에게 주식 물어보기',0,-4.7,-8.4,2.1),
  stand('news','섬 신문 읽기',-6.8,2.6,.62,.5),stand('desk','시세 보기',6.8,2.4,.75,.62),
  stand('rope',undefined,-2.55,-2.6,.18,.72),stand('rope',undefined,2.55,-2.6,.18,.72),
  stand('acorn',undefined,-9,-6,.75,.75),stand('plant',undefined,9.2,-6.4,.45,.45),
  stand('pig','황금 꾸익이 쓰다듬기',0,1.7,1.35,1.35),stand('rise','오르는 종목 보기',-9.7,-1.2,.7,1.5),stand('fall','내리는 종목 보기',9.7,-1.2,.7,1.5),stand('sofa',undefined,-8.4,6.6,1.5,.5),stand('sofa',undefined,8.4,6.6,1.5,.5)]},
 pets:{name:'몽실 펫 숍',keeper:'몽실이',x:5.6,z:4.1,stands:[
  bar('keeper','몽실이에게 말 걸기',0,-2.05,-4.1,1.1),
  ...([[-4.3,-2.1],[-4.3,-.5],[-4.3,1.1],[4.3,-2.1],[4.3,-.5]] as const).map(([x,z],i)=>stand('look'+i,'펫 옷 고르기',x,z,.5,.5)),
  stand('gem','루비 진열장 보기',4.3,1.2,.55,.6)]},
 mineshop:{name:'곡괭이 상회',keeper:'우직이',x:5,z:3.9,stands:[
  bar('keeper','우직이에게 광물 팔기',0,-1.6,-3.9,1.25),
  ...([[-3.9,-1.7],[-3.9,-.35],[-3.9,1],[3.9,-1.7]] as const).map(([x,z],i)=>stand('pick'+(i+1),'곡괭이 고르기',x,z,.5,.42)),
  stand('lamp','헬멧 등불 고르기',3.9,-.35,.5,.42),stand('ore',undefined,3.9,1.05,.55,.55)]},
 hammers:hammerShop,harbour:harbourHall,
 aquarium:aquariumHall,
 garden:gardenRoom,insectarium:insectRoom,greenhouse,bughouse,
 mine:{name:'반짝이 광산',keeper:'',x:9.4,z:6.6,stands:veins.map(([x,z],i)=>stand('vein'+i,'곡괭이로 캐기',x,z,.62,.55)).concat(
  stand('cart',undefined,2.6,.2,.62,.95),stand('prop',undefined,-3.1,-1.1,.22,.22),stand('prop',undefined,3.1,-3.6,.22,.22))}
} as const satisfies Record<string,Interior>
export type InteriorKey=keyof typeof interiors
// These four arrive with the later part of the game (src/render/plaza/new-town.ts).
export type LateRoom=TownKey|'harbour'|OwnRoom
export type OwnRoom='greenhouse'|'bughouse'
export const isOwnRoom=(key:string|undefined):key is OwnRoom=>key==='greenhouse'||key==='bughouse'
export type CoreShop=Exclude<InteriorKey,LateRoom>
export const interiorKeys=Object.keys(interiors) as InteriorKey[]
// The boutique changes its mannequins with the season, finest set on the
// plinth in the middle. Everything else hangs in the catalogue at the counter.
export function tailorRail(season:number){
 const first=clothes.findIndex(o=>o.id===seasonClothes[0]!.id)+season*25,[plain,out]=gradeSizes
 const fine=Array.from({length:25-plain-out},(_,i)=>first+24-i),everyday=[0,2,4,5].map(i=>first+plain+i)
 const order=[...fine,...everyday]
 return [...order.slice(1,rail.length),order[0]!]
}
const seasonal=new Map<number,Interior>()
export function boutique(now=Date.now()):Interior{
 const season=clothingSeason(now)
 let room=seasonal.get(season)
 if(!room){
  const {stands,...shop}=interiors.tailor
  const sample=['kd_dkrc_blue','kd_dkrc_black'].map((id,n)=>{const i=clothes.findIndex(o=>o.id===id),look=clothes[i]!;return stand(String(i),look.name+' 보기',n?3.85:-3.85,1.8,.36,.36,look.miles)})
  seasonal.set(season,room={...shop,stands:[stands[0]!,...sample,...tailorRail(season).map((i,n)=>{
   const [x,z]=rail[n]!,look=clothes[i]!
   return stand(String(i),look.name+' 보기',x,z,.36,.36,look.miles||undefined)
  })]})
 }
 return room
}
export const interior=(key:InteriorKey,now?:number):Interior=>key==='tailor'?boutique(now):interiors[key]
export const entrance=(key:InteriorKey)=>({x:0,z:interiors[key].z-1.05})

export const atDoor=(key:InteriorKey,x:number,z:number)=>Math.hypot(x,z-entrance(key).z)<1.1

const body=.42
export function interiorClear(key:InteriorKey,x:number,z:number){
 const room=interior(key)
 return Math.abs(x)<=room.x-.65&&z<=room.z-.7&&z>=-room.z+.75&&
  !room.stands.some(s=>Math.abs(x-s.x)<s.w+body&&Math.abs(z-s.z)<s.d+body)
}
// Slide along whichever axis stays open, so a corner never holds you.
export function stepInterior(key:InteriorKey,x:number,z:number,dx:number,dz:number){
 if(interiorClear(key,x+dx,z+dz))return {x:x+dx,z:z+dz}
 if(dx&&interiorClear(key,x+dx,z))return {x:x+dx,z}
 if(dz&&interiorClear(key,x,z+dz))return {x,z:z+dz}
 return {x,z}
}
export function nearestStand(key:InteriorKey,x:number,z:number,now?:number):Stand|undefined{
 let best:Stand|undefined,least=1.05
 for(const s of interior(key,now).stands){
  if(!s.label)continue
  const far=Math.hypot(Math.max(0,Math.abs(x-s.x)-s.w),Math.max(0,Math.abs(z-s.z)-s.d))
  if(far<least){least=far;best=s}
 }
 return best
}
// The fishing shop keeps the room name that saved builds already share.
export type ShopRoom='fishing-store'|`shop:${Exclude<InteriorKey,'fishing'>}`
export const shopRoom=(key:InteriorKey):ShopRoom=>key==='fishing'?'fishing-store':`shop:${key}`
// Everybody lays out a greenhouse and an insect house of their own, so friends
// see each other there only in the same one.
export type OwnHall=`shop:${OwnRoom}:${0|1|2|3|4}`
export const ownHall=(room:OwnRoom,role:number)=>`shop:${room}:${role}` as OwnHall
const ownHalls=(['greenhouse','bughouse'] as const).flatMap(room=>[0,1,2,3,4].map(role=>({key:ownHall(room,role),room})))
export const shopRooms:readonly (ShopRoom|OwnHall)[]=[...interiorKeys.map(shopRoom),...ownHalls.map(h=>h.key)]
export function shopName(room:unknown){
 const key=interiorKeys.find(k=>shopRoom(k)===room)??ownHalls.find(h=>h.key===room)?.room
 return key&&interiors[key].name
}
