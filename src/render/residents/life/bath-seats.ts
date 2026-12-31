import {soaks} from '../../../world/residents/roam/places.ts'
type Spot={x:number,z:number}
type Pose=Spot&{y?:number|undefined,sit?:boolean|undefined}
// One seat, one bather. The island's own people and whoever is playing tell
// each other here which seats of the bath garden are taken.
const seats=Object.values(soaks).flatMap(s=>s.seats)
const same=(a:Spot,b:Spot)=>Math.hypot(a.x-b.x,a.z-b.z)<.6
let guests:()=>readonly Spot[]=()=>[]
export const seatGuests=(who:typeof guests)=>{guests=who}
const residents=new Map<string,Spot>()
/** Told every frame about everybody who lives here. */
export function bathing(id:string,pose?:Pose){if(pose?.sit)residents.set(id,pose);else residents.delete(id)}
export const bathers=():readonly Spot[]=>[...residents.values()]
/** Whoever finds a player in the own seat stands by the rim meanwhile. */
export function makeRoom<P extends Pose>(pose:P):P{
 if(!pose.sit||!guests().some(g=>same(g,pose)))return pose
 const out=(seats.find(s=>same(s,pose)) as {out?:Spot}|undefined)?.out
 return out?{...pose,x:out.x,z:out.z,y:undefined,sit:false}:pose
}
