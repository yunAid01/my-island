import {railCrossings} from './route.ts'
import {ahead,along,railAt,railNear} from './line.ts'
import {deckDepth,deckHeight,nearStop,stops,stopSpace,type Stop} from './stops.ts'
import {inTunnel} from './grade.ts'
import {gateShut,trainAt,trainBack,trainFront} from './timetable.ts'
import {railLevel} from '../homes/home.ts'
import {platformScale,railScale} from './size.ts'
import {smooth} from '../smooth.ts'

const k=railScale,gates=railCrossings.map(along)
const levels=new Map<string,number>()
const level=(s:Stop)=>{if(!levels.has(s.id))levels.set(s.id,railLevel(s.s));return levels.get(s.id)!}
export const deckLevel=(s:Stop)=>level(s)+deckHeight
// Height of a platform, its end steps or the ballast under a walker's feet.
export function railFloor(x:number,z:number):number|undefined{
 const s=nearStop(x,z)
 if(s){
  const p=stopSpace(s,x,z),out=Math.abs(p.x)-s.half
  if(p.z<=.06&&p.z>=-deckDepth){
   if(out<=0)return deckLevel(s)
   if(out<1.25*platformScale&&p.z>-3*platformScale&&p.z<-.8*platformScale)return level(s)+deckHeight*(1-out/(1.25*platformScale))
  }
 }
 if(inTunnel(z))return undefined
 const near=railNear(x,z)
 if(!near||near.d>2.7*k)return undefined
 const boards=gates.some(g=>Math.abs(ahead(g,near.s))<1.75*k)
 // The land itself is shaped to meet the ballast.
 if(!boards&&near.d>1.9*k)return undefined
 return railLevel(near.s)+k*(boards?.33*smooth(2.7,1.9,near.d/k):.15*smooth(1.7,1.1,near.d/k))
}
// Walls and larger furniture on the platforms, in model sizes: x, z, half width,
// half depth.
type Box=readonly [number,number,number,number]
const solid:Record<Stop['id'],readonly Box[]>={
 sunset:[[1.35,-4.55,2.6,.3],[-1.95,-3.7,.38,.38]],
 breakfast:[[-1.1,-3.4,1.95,1.25],[2.75,-3.65,.55,.55],[-4.35,-3.4,.75,.4]],
 lantern:[[1.15,-3.2,2.35,1.4],[-1.95,-3.55,.95,.95],[3.95,-3.95,.75,.25]],
 sparkle:[[-1.2,-3.3,2.15,1.4],[3.45,-3.45,1.15,.8],[-4.35,-2.6,.75,.4]],
 gather:[[0,-3.85,3.05,1.3],[3.75,-2.95,.6,.6]]
}
export function stationBlocked(x:number,z:number){
 const s=nearStop(x,z,.5)
 if(!s)return false
 const q=stopSpace(s,x,z),p={x:q.x/platformScale,z:q.z/platformScale},out=Math.abs(p.x)-s.half/platformScale,depth=deckDepth/platformScale
 // The deck has an edge: you come up by the steps, never over the side.
 const rim=out<.3&&p.z<.34&&p.z>-depth-.3&&!(out<-.02&&p.z<.02&&p.z>-depth+.02)
 if(rim&&!(p.z>-2.85&&p.z<-.95&&out>-.3))return true
 if(out>=.3&&out<1.35&&(Math.abs(p.z+3)<.16||Math.abs(p.z+.8)<.16))return true
 return solid[s.id].some(([a,b,w,d])=>Math.abs(p.x-a)<w+.25&&Math.abs(p.z-b)<d+.25)
}
let clock:number|undefined
// Without the train on the island yet there is nothing to wait for.
export const setRailClock=(seconds:number)=>{clock=seconds}
export const railClock=()=>clock
// The moving train itself, and the arms of a closed crossing.
export function trainBlocks(x:number,z:number){
 if(clock===undefined||inTunnel(z))return false
 const near=railNear(x,z)
 if(!near||near.d>3.1*k)return false
 if(near.d<1.6*k){
  const d=ahead(trainAt(clock).distance,near.s)
  if(d<trainFront+.4&&d>trainBack-.3)return true
 }
 return near.d>2.15*k&&near.d<2.95*k&&gates.some((g,i)=>Math.abs(ahead(g,near.s))<2.3*k&&gateShut(i,clock!)>.55)
}
// Somebody being walked along looks before crossing: they wait while the train
// is there, about to be, or the gates are down, but never stop on the sleepers.
const onSleepers=(x:number,z:number)=>!inTunnel(z)&&(railNear(x,z)?.d??9)<1.6*k
const trainSoon=(s:number)=>[0,.8,1.6,2.4].some(later=>{
 const now=trainAt(clock!+later),d=ahead(now.distance,s)
 return d<trainFront+now.speed*.25+.6&&d>trainBack-.6
})
export function waitsForTrain(p:{x:number,z:number},q:{x:number,z:number}){
 if(clock===undefined||onSleepers(p.x,p.z))return false
 const parts=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.4))
 for(let i=1;i<=parts;i++){
  const x=p.x+(q.x-p.x)*i/parts,z=p.z+(q.z-p.z)*i/parts
  if(trainBlocks(x,z)||onSleepers(x,z)&&trainSoon(railNear(x,z)!.s))return true
 }
 return false
}
// Anyone still on the sleepers is set down beside them as it gets there:
// on the nearer side if there is room, else across the line or a little further
// along, but never inside a wall or in the water.
export function stepAside(x:number,z:number,free:(x:number,z:number)=>boolean){
 if(clock===undefined||inTunnel(z))return undefined
 const near=railNear(x,z)
 if(!near||near.d>1.5*k)return undefined
 const now=trainAt(clock),d=ahead(now.distance,near.s)
 if(!now.speed||d>trainFront+now.speed*.25||d<trainBack)return undefined
 const own=railSide(x,z,near.s)
 for(const along of [0,1.5,-1.5,3,-3,5,-5])for(const side of [own,-own]){
  const p=railAt(near.s+along),q={x:p.x+side*1.75*k*Math.cos(p.yaw),z:p.z-side*1.75*k*Math.sin(p.yaw)}
  if(free(q.x,q.z)&&!trainBlocks(q.x,q.z))return {...q,speed:now.speed}
 }
 return undefined
}
const railSide=(x:number,z:number,s:number)=>{const p=railAt(s);return (x-p.x)*Math.cos(p.yaw)-(z-p.z)*Math.sin(p.yaw)<0?-1:1}
// Which platform you are standing on, for the boarding button.
export function onPlatform(x:number,z:number){
 const i=stops.findIndex(s=>nearStop(x,z)===s)
 if(i<0)return undefined
 const p=stopSpace(stops[i]!,x,z)
 return Math.abs(p.x)<stops[i]!.half&&p.z<.1&&p.z>-deckDepth?i:undefined
}
