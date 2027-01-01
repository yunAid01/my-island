import {ridePose,type RideId} from './rides.ts'
import {isMore,moreRides} from './rides-more.ts'

// Floors and seats that players built. The home islands' building room fills
// this in; walking, fishing and sitting only read it, so the server and the
// first download know nothing of buildings.
export type BuiltSeat={x:number,z:number,y:number,yaw:number,floor:number,label:string,built:true,swing?:0|1,view?:1|-1,lawn?:true,
 // A moving seat: the ride's middle and heading, and which of its places this is.
 ride?:{id:RideId,i:number,x:number,z:number,yaw:number}}
export type BuiltFloors=(x:number,z:number)=>number|undefined
let floors:BuiltFloors|undefined,seats:readonly BuiltSeat[]=[],placed:readonly BuiltSeat[]=[]
const loose=new Map<string,readonly BuiltSeat[]>()
const gather=()=>{seats=[...placed,...[...loose.values()].flat()]}
export function layPlaces(f:BuiltFloors|undefined,s:readonly BuiltSeat[]){floors=f;placed=s;gather()}
// Benches of the older tables, set down in the village or on the yard squares.
export function layLoose(from:string,s:readonly BuiltSeat[]){if(s.length||loose.get(from)?.length){loose.set(from,s);gather()}}
export const builtFloor:BuiltFloors=(x,z)=>floors?.(x,z)
export const builtSeats=()=>seats
// Where a seat is this moment: feet, heading and lean.
export function seatNow(s:BuiltSeat,seconds:number,ridden=1){
 if(!s.ride)return {x:s.x,y:s.y,z:s.z,yaw:s.yaw,rx:0}
 const {id,i,x,z,yaw}=s.ride,p=ridePose(id,i,seconds,ridden),c=Math.cos(yaw),n=Math.sin(yaw),a=yaw+p.turn*Math.PI/180
 return {x:x+p.u*c+p.v*n,y:s.floor+p.y,z:z-p.u*n+p.v*c,yaw:Math.atan2(Math.sin(a),Math.cos(a)),rx:p.rx}
}
// A friend on a seat is known by the spot alone; a swing also moves to and fro.
// On a ride they are on whichever place is nearest: news of them comes late.
type Spot={x:number,y?:number,z:number}
export function builtSeatAt(p:Spot,seconds=0):BuiltSeat|undefined{
 const fixed=seats.find(s=>{
  if(s.ride)return false
  // Anyone may walk over the lawn; sitting there is being exactly on the spot.
  if(s.lawn)return Math.hypot(p.x-s.x,p.z-s.z)<.04&&(p.y===undefined||Math.abs(p.y-s.y)<.1)
  const dx=p.x-s.x,dz=p.z-s.z,c=Math.cos(s.yaw),n=Math.sin(s.yaw)
  return Math.abs(dx*c-dz*n)<.3&&Math.abs(dx*n+dz*c)<(s.swing===undefined?.3:1.15)&&(p.y===undefined||Math.abs(p.y-s.y)<.8)
 })
 if(fixed)return fixed
 let best:BuiltSeat|undefined,near=1
 for(const s of seats)if(s.ride&&Math.hypot(p.x-s.ride.x,p.z-s.ride.z)<4.6){
  if(isMore(s.ride.id)&&moreRides[s.ride.id].apart){
   // The same spot seen from the ride, which knows what its own movement hides.
   const {x,z,yaw,i,id}=s.ride,c=Math.cos(yaw),n=Math.sin(yaw),dx=p.x-x,dz=p.z-z,d=moreRides[id].apart!({u:dx*c-dz*n,v:dx*n+dz*c,y:(p.y??s.y)-s.floor},ridePose(id,i,seconds))
   if(d<near){near=d;best=s}
   continue
  }
  const q=seatNow(s,seconds),still=s.ride.id==='seesaw'||s.ride.id==='bounce',flat=Math.hypot(p.x-q.x,p.z-q.z)
  // Up and down says little on these two; standing beside them is not riding.
  if(still&&(flat>.35||p.y!==undefined&&(p.y<s.floor+.02||p.y>s.floor+2)))continue
  const d=still?flat:Math.hypot(flat,(p.y??q.y)-q.y)
  if(d<near){near=d;best=s}
 }
 return best
}
