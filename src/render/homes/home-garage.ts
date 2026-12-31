import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {memberCount} from '../../world/homes/house-lots.ts'
import {garageDoor,garageReserved,garageSolid,garageSpot,parkedHere,pullOut} from '../../world/homes/home-garage.ts'
import {plotHome} from '../../world/build/plots.ts'
import {onFloor,type Spot} from '../../world/pet-home/spot.ts'
import {selectedLand,type LandVariant,type Wallet} from '../../world/vehicles/local-transport.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {landVehicle} from '../vehicles/land-vehicles.ts'
import {garageHouse} from './garage-house.ts'

type Kind=Exclude<Vehicle,'dragon'>
type Context={home:T.Object3D,names:readonly string[],me:()=>number,live:boolean,state:()=>Wallet,friends:()=>readonly Pose[],
 ground:(x:number,z:number)=>number|null,taken:(x:number,z:number)=>boolean,ready:()=>boolean,
 riding:(seat:number)=>Vehicle|undefined,last:(seat:number)=>Vehicle|undefined,
 walk:(x:number,z:number,arrive:()=>void)=>void,garage:()=>void,wardrobe:()=>void}
type Lot={spot?:Spot,looked:number,since?:number,house?:T.Group,parked?:string,rig?:T.Object3D,seen?:Vehicle}
const sight=78,rest=25
/** Everybody's own garage and wardrobe, standing beside their home from the start. */
export function homeGarages(ctx:Context){
 const yard=new T.Group();yard.name='home-garages';yard.scale.set(1/span,1/rise,1/span);ctx.home.add(yard)
 const lots:Lot[]=[],rigs=new Map<string,T.Object3D>()
 const free=(s:Spot)=>[-1.2,0,1.2,2.8].every(u=>[-1.6,0,1.5].every(v=>{const p=onFloor(s,u,v);return !ctx.taken(p.x,p.z)}))
 function vehicle(role:number,lot:Lot):{kind:Kind,look?:LandVariant,out:boolean}{
  const me=ctx.me(),seat=ctx.live?role===me?role%2:-1:role<2?role:-1
  if(seat>=0){
   const s=ctx.state(),kind=parkedHere(s,ctx.last(seat)),look=selectedLand(s,role,kind)
   return {kind,...(look?{look}:{}),out:ctx.riding(seat)===kind}
  }
  const now=ctx.friends().find(p=>p.role===role)?.vehicle
  if(now&&now!=='dragon')lot.seen=now
  return {kind:(lot.seen??'bike') as Kind,out:!!now&&now!=='dragon'}
 }
 function settle(lot:Lot){
  const {x,z,angle}=lot.spot!,y=ctx.ground(x,z)??0
  for(const o of [lot.house,lot.rig])if(o){const p=o===lot.rig?onFloor(lot.spot!,0,-.12):{x,z};o.position.set(p.x,y+(o===lot.rig?.08:0),p.z);o.rotation.y=angle}
 }
 return {
  tick(t:number,at:{x:number,z:number}){
   if(!ctx.ready())return
   let room=1
   for(let role=0;role<memberCount();role++){
    const h=plotHome(role);if(!h)continue
    const lot=lots[role]??={looked:-rest},near=Math.hypot(h.x-at.x,h.z-at.z)<sight
    if(lot.house)lot.house.visible=near&&!!lot.spot
    if(lot.rig)lot.rig.visible=false
    if(!near){lot.since=undefined;continue}
    // The pets' house and what the owner built come first; one survey a frame.
    lot.since??=t
    if(t-lot.since>2.5&&t-lot.looked>(lot.spot?rest:3)&&room){
     room--;lot.looked=t
     const s=lot.spot
     if(!s||!free(s)){lot.spot=undefined;const next=garageSpot(role,ctx.ground,(x,z)=>ctx.taken(x,z)||Math.hypot(x-at.x,z-at.z)<1.3)??(s&&lot.house?s:undefined);if(next)lot.spot=next;if(lot.spot&&lot.house)settle(lot)}
     continue
    }
    if(!lot.spot)continue
    if(!lot.house){if(!room)continue;room--;lot.house=garageHouse(role,ctx.names[role]??'');yard.add(lot.house);settle(lot);continue}
    const {kind,look,out}=vehicle(role,lot),key=role+':'+(look??kind)
    if(lot.parked!==key){
     if(!room)continue
     room--;if(!rigs.has(key)){const rig=landVehicle(kind,look).root;yard.add(rig);rigs.set(key,rig)}
     lot.rig=rigs.get(key)!;lot.parked=key;settle(lot)
    }
    lot.rig!.visible=!out
   }
  },
  blocked:(x:number,z:number)=>lots.some(l=>!!l?.spot&&garageSolid(l.spot,x,z)),
  /** Kept free by the building table and the farm. */
  reserved:(x:number,z:number)=>lots.some(l=>!!l?.spot&&garageReserved(l.spot,x,z)),
  spot:(role:number)=>lots[role]?.spot,
  nearby(x:number,z:number){
   const s=lots[ctx.me()]?.spot,door=s&&garageDoor(s,x,z)
   if(!door)return undefined
   if(door==='wardrobe')return {label:'내 옷장 열기',run:ctx.wardrobe}
   const p=pullOut(s);return {label:'내 차고 열기',run:()=>ctx.walk(p.x,p.z,ctx.garage)}
  }
 }
}
