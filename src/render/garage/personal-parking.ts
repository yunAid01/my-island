import * as T from 'three'
import {span,rise} from '../../world/harbor/harbor.ts'
import {homeSites,homeSolid} from '../../world/homestead/sites.ts'
import {landVariants,parkedVariant,transportEnabled,type Wallet,type LandVariant} from '../../world/vehicles/local-transport.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import {landVehicle} from '../vehicles/land-vehicles.ts'
import {box,batch} from '../pets/toys.ts'
export type ParkingSpot={x:number,y:number,z:number}
const halfX=.9,halfZ=1.64
export function chooseParking(role:number,ground:(x:number,z:number)=>number|null,clear:(x:number,z:number)=>boolean):ParkingSpot|undefined{
 const h=homeSites[role];if(!h)return
 for(const dx of [6.4,-6.4,7.8,-7.8])for(const dz of [-1.8,.35,2.1]){
  const x=h.x+dx,z=h.z+dz,y=ground(x,z);if(y===null)continue
  const valid=[-halfX,0,halfX].every(a=>[-halfZ,0,halfZ].every(b=>{const g=ground(x+a,z+b);return g!==null&&Math.abs(g-y)<.06&&!homeSolid(x+a,z+b,.15)&&clear(x+a,z+b)}))
  if(valid)return {x,y,z}
 }
}
/** Physical per-home parking display in verified dry vacant space. No land/paths are carved out. */
export function personalParking(home:T.Object3D,state:()=>Wallet,ground:(x:number,z:number)=>number|null,clear:(x:number,z:number)=>boolean){
 const root=new T.Group();root.name='personal-parking';root.scale.set(1/span,1/rise,1/span);home.add(root)
 const placed=new Map<number,{spot:ParkingSpot,id:LandVariant,rig:ReturnType<typeof landVehicle>,bay:T.Group}>(),cache=new Map<string,ReturnType<typeof landVehicle>>(),bays=new Map<number,T.Group>()
 function carport(spot:ParkingSpot,role:number){
  const cached=bays.get(role);if(cached){cached.position.set(spot.x,spot.y,spot.z);return cached}
  const g=new T.Group();bays.set(role,g);g.name='personal-garage-'+role;g.position.set(spot.x,spot.y,spot.z);root.add(g)
  box(g,0xb6b9aa,0,.015,0,1.77,.045,3.19)
  for(const x of [-.77,.77])for(const z of [-1.44,1.44]){
   box(g,0xb6b8b1,x,.095,z,.17,.19,.17);box(g,0xa66f43,x,1.03,z,.11,1.92,.12)
  }
  for(const x of [-.77,.77])box(g,0x855939,x,1.94,0,.15,.12,3.05)
  for(const z of [-1.45,1.45])box(g,0xc8a16c,0,1.94,z,1.70,.12,.15)
  const roof=box(g,role===0?0x6faaa5:0xe2a968,0,2.07,0,1.78,.12,3.19);roof.rotation.x=.025
  batch(g,true);return g
 }
 function blocked(x:number,z:number){return [...placed.values()].some(({spot})=>Math.abs(x-spot.x)<halfX&&Math.abs(z-spot.z)<halfZ)}
 function tick(player:{x:number,z:number},riding:(role:number)=>Vehicle|undefined){
  const s=state()
  for(const role of [0,1]){
   const id=transportEnabled(s)?parkedVariant(s,role):undefined,old=placed.get(role),h=homeSites[role]!
   if(!id||Math.hypot(player.x-h.x,player.z-h.z)>28){if(old){old.rig.root.visible=false;old.bay.visible=false;placed.delete(role)}continue}
   const parked=riding(role)!==landVariants[id]
   if(old?.id===id){old.rig.root.visible=parked;continue}
   if(old){old.rig.root.visible=false;old.bay.visible=false;placed.delete(role)}
   const spot=old?.spot??chooseParking(role,ground,(x,z)=>clear(x,z)&&Math.hypot(x-player.x,z-player.z)>1.45)
   if(!spot)continue
   const key=role+':'+id,kind=landVariants[id];if(kind!=='bike'&&kind!=='motorbike')continue;let rig=cache.get(key)
   if(!rig){rig=landVehicle(kind,id);cache.set(key,rig);root.add(rig.root)}
   const bay=old?.bay??carport(spot,role);bay.visible=true;rig.root.position.set(spot.x,spot.y+.04,spot.z);rig.root.visible=parked;placed.set(role,{spot,id,rig,bay})
  }
 }
 return {tick,blocked}
}
