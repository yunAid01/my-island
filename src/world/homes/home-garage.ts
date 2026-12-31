import {nearCapeTree} from '../homestead/cape-trees.ts'
import {homeAngle} from '../homestead/sites.ts'
import {nearYardFence} from '../homestead/yard-fence.ts'
import {hillLot,nearWay,plotHome} from '../build/plots.ts'
import {hidden,onFloor,toHouse,type Spot} from '../pet-home/spot.ts'
import {ownsVehicle,type Vehicle} from '../vehicles/garage.ts'

// Beside every home: a garage for one vehicle with a dressing corner on its
// right, both open to the front. Metres from the middle of the garage floor.
export const garageSize={half:1.62,back:-2.05,front:2.05,nook:3.72,nookBack:.45} as const
const {half,back,front,nook,nookBack}=garageSize,apron=4.7
// Outwards from the middle of the home, then towards the front; the nearest that fits is taken.
const places=[8.6,-8.8,10.5,-10.5,12.5,-12.5,14.5,17,19.5,22].flatMap(u=>[1,3.4,-1.4,6,9,12,-4,15].map(v=>[u,v] as const)).sort((a,b)=>cost(a)-cost(b))
const hillPlaces=[[8,-1],[8.5,2],[-8,-1.4],[-9,-4],[8,-5],[10,-8],[5,-10],[0,-11],[-5,-11],[11,3]] as const
function cost([u,v]:readonly [number,number]){return Math.abs(u)+Math.abs(v-2)*.8+(u<0?1.5:0)}
export function garageSpots(role:number):Spot[]{
 const h=plotHome(role);if(!h)return []
 const hill=role===hillLot,side=hill?1:Math.sign(h.x),angle=hill?0:homeAngle(h.x)
 return (hill?hillPlaces:places).map(([u,v])=>({x:h.x+side*u,z:h.z+v,angle}))
}
type Taken=(x:number,z:number)=>boolean
const across=[-half-.45,-.8,.4,half,2.7,nook+.4],along=[back-.4,-1,0,1,front,3.4,apron]
/** The first level, empty place for the walls, the dressing corner and the way in. */
export function garageSpot(role:number,ground:(x:number,z:number)=>number|null,taken:Taken):Spot|undefined{
 let spare:Spot|undefined
 for(const s of garageSpots(role)){
  const y=ground(s.x,s.z);if(y===null)continue
  const fits=across.every(u=>along.every(v=>{
   const p=onFloor(s,u,v),h=ground(p.x,p.z)
   return h!==null&&Math.abs(h-y)<.13&&!taken(p.x,p.z)&&!nearWay(role,p.x,p.z,v>front?.5:1.1)&&!nearCapeTree(p.x,p.z,.1)&&!nearYardFence(p.x,p.z,.35)
  }))
  if(!fits)continue
  if(!hidden(s,4,14,t=>t.kind==='willow'))return s
  spare??=s
 }
 return spare
}
/** Walls, vehicle and wardrobe, a body's width away. */
export function garageSolid(s:Spot,x:number,z:number,grow=.34){
 if(Math.abs(x-s.x)>7||Math.abs(z-s.z)>7)return false
 const {u,v}=toHouse(s,x,z)
 return Math.abs(u)<half+grow&&v>back-grow&&v<front-.3+grow||u>half-.1&&u<nook+grow&&v>nookBack-grow&&v<nookBack+.75+grow
}
/** All that has to stay free for driving in and out and for dressing. */
export function garageReserved(s:Spot,x:number,z:number,margin=.3){
 if(Math.abs(x-s.x)>8||Math.abs(z-s.z)>8)return false
 const {u,v}=toHouse(s,x,z);return u>-half-margin&&u<nook+margin&&v>back-margin&&v<apron-.4
}
/** What one can open from here. */
export function garageDoor(s:Spot,x:number,z:number):'garage'|'wardrobe'|undefined{
 const {u,v}=toHouse(s,x,z)
 if(v<nookBack+.7||v>4.6)return undefined
 return u>-half-.4&&u<=half+.1&&v>front-.4?'garage':u>half+.1&&u<nook+.5&&v<3.4?'wardrobe':undefined
}
/** Far enough out of the door to sit down in anything. */
export const pullOut=(s:Spot)=>onFloor(s,0,3.75)
// The dragon sleeps under the sky; nothing with a roof would hold it.
const rank:readonly Vehicle[]=['car','tank','motorbike','bike']
export function parkedHere(state:{miles:number,garage?:Vehicle[]},last?:Vehicle):Exclude<Vehicle,'dragon'>{
 if(last&&last!=='dragon'&&ownsVehicle(state,last))return last
 return rank.find(id=>ownsVehicle(state,id)) as Exclude<Vehicle,'dragon'>
}
