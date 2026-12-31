import {ringAt,ringTurns,isSoak,roundOf,soaks,type PlaceKind} from './places.ts'
import {nodeAt} from './ways.ts'
import {rings} from './ways-book.ts'
import type {PlaceId} from './cast.ts'
import {bottaHomes} from '../botta/botta-village.ts'
import {rockBaths,type RockBath} from '../../bathhouse/site.ts'
import type {Point} from '../life/resident-ground.ts'

// Where exactly somebody stands or sits, and how they get there from the way.
export type Spot=Point&{yaw:number,seat?:number}
/** One's own spot of a place; the furthest from its entrance is the first to be taken. */
export function spotAt(place:PlaceId,turn:number):Spot{
 if(isSoak(place)){const s=soaks[place].seats[turn]!;return {x:s.x,z:s.z,yaw:s.yaw,seat:s.y??0}}
 const [x,z,face]=rings[place]!,a=face+ringTurns[turn]!
 return {x:x+ringAt*Math.sin(a),z:z+ringAt*Math.cos(a),yaw:a+Math.PI}
}
// Round the stones of a rock bath instead of over them, as far as the door cannot be seen.
function around(bath:RockBath,out:Point,door:Point):Point[]{
 const w=bath.w+.8,d=bath.d+.8,turn=(p:Point)=>Math.atan2((p.x-bath.x)/w,(p.z-bath.z)/d),a=turn(out),left=Math.atan2(Math.sin(turn(door)-a),Math.cos(turn(door)-a)),n=Math.ceil(Math.abs(left)/.3)
 const ring=Array.from({length:n},(_,k)=>{const u=a+left*(k+1)/n;return {x:bath.x+w*Math.sin(u),z:bath.z+d*Math.cos(u)}})
 const seen=(p:Point)=>Array.from({length:12},(_,k)=>(k+1)/13).every(u=>((p.x+(door.x-p.x)*u-bath.x)/(bath.w+.45))**2+((p.z+(door.z-p.z)*u-bath.z)/(bath.d+.45))**2>1)
 const far=[out,...ring].findIndex(seen)
 return ring.slice(0,far<0?ring.length-1:far)
}
/** From the spot to the way, corner by corner. */
export function outOf(place:PlaceId,turn:number):Point[]{
 const spot=spotAt(place,turn)
 if(!isSoak(place))return [spot]
 const out=(soaks[place].seats[turn] as {out?:Point}).out!
 return [spot,out,...place==='feet'?[]:around(rockBaths[place==='bath'?0:1],out,soaks[place].door)]
}
export const kindOf=(place:PlaceId):PlaceKind|'soak'=>isSoak(place)?'soak':roundOf[place]!.kind
export const nameOf=(place:string)=>isSoak(place)?soaks[place].name:roundOf[place]?.name??'산책길'
/** A host leaves by the side of the own stall, never through the counter. */
export function stallWay(index:number):Point[]{
 const h=bottaHomes[index]!,side=index%2?-1:1,x=h.x+side*1.98
 return [{x:h.x,z:h.counter},{x,z:h.counter},{x,z:h.counter+3.35}]
}
export const doorOf=nodeAt
/** Over the rim of a bath: down onto the ledge while the feet clear the stones. */
export function dip(place:PlaceId,spot:Spot,at:Point,ground:number){
 if(spot.seat===undefined)return
 const out=outOf(place,turnOf(place,spot))[1]!,whole=Math.hypot(out.x-spot.x,out.z-spot.z),left=Math.hypot(at.x-spot.x,at.z-spot.z)
 if(left>=whole)return
 const u=1-left/whole
 return {y:ground+(spot.seat-ground)*u*u*(3-2*u)+.78*Math.sin(Math.PI*u)**.8*(1-u*.35),u}
}
const turnOf=(place:PlaceId,spot:Spot)=>isSoak(place)?soaks[place].seats.findIndex(s=>s.x===spot.x&&s.z===spot.z):0
