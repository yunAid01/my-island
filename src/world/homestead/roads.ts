import {capeGap} from './capes.ts'
import {homeSites} from './sites.ts'
import {curve} from './curve.ts'
import type {Spot} from './wild-shore.ts'
import {railCrossings} from '../island-rail/route.ts'
import {homeHeight} from '../homes/home.ts'
import {bayOut,bayWidth} from '../island-bus/bay.ts'
import {rise,span} from '../harbor/harbor.ts'

// Where each road leaves the railway: just outside the level crossing.
const gates=railCrossings.slice(0,4)
// From the crossing over the water, round the front of the yard, then one path
// up the middle of the yard to the door and one down to the private beach.
export const homeRoads:readonly (readonly Spot[])[]=homeSites.map((h,i)=>{
 const side=Math.sign(h.x),k=-side,far=h.z<0,[gx,gz]=gates[i]!,z=h.z
 const land:Spot=[h.x+k*(far?26:28),far?z+3:z-8],reach=land[0]-gx,fall=land[1]-gz
 // One long easy bow over the water, steep near the railway and level ahead of the yard.
 const bow=[.3,.55,.8].map(t=>[gx+reach*t,gz+fall*Math.sin(t*Math.PI/2)] as const)
 return curve([[gx,gz],[gx+side*8,gz+fall*.08],...bow,land,[h.x+k*15.5,z+1],[h.x+k*13,z+9],[h.x+k*8,z+14.4],[h.x+k*.8,z+15],[h.x,z+22]])
})
export const doorPaths:readonly (readonly Spot[])[]=homeSites.map(h=>{const x=h.x-Math.sign(h.x)*.8;return [[x,h.z+15],[x,h.z+4.6]]})
export type Bridge={line:readonly Spot[],from:number,to:number,length:number}
// Planks wherever the road would get wet, with a dry step at both ends.
// The bend into a longer strait stretches the spline knots. Equal steps
// keep the deck and its rendered planks together through the turns.
function deckSamples(path:readonly Spot[]):Spot[]{
 const at=[0]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i]!,[u,v]=path[i-1]!
  at.push(at[i-1]!+Math.hypot(x-u,z-v))
 }
 const length=at.at(-1)!,steps=Math.max(1,Math.round(length)),out:Spot[]=[path[0]!]
 let i=1
 for(let k=1;k<steps;k++){
  const s=k*length/steps
  while(at[i]!<s)i++
  const [x,z]=path[i-1]!,[u,v]=path[i]!,t=(s-at[i-1]!)/(at[i]!-at[i-1]!)
  out.push([x+(u-x)*t,z+(v-z)*t])
 }
 out.push(path.at(-1)!)
 return out
}
let built:Bridge[]|undefined
export function roadBridges(){
 if(built)return built
 const dry=(p:Spot)=>homeHeight(p[0]/span,p[1]/span)*rise
 built=homeRoads.flatMap(road=>{
  const wet=road.map(p=>dry(p)<-.85),found:Bridge[]=[]
  for(let i=1;i<road.length-14;i++)if(wet[i]&&!wet[i-1]){
   let end=i
   for(let j=i;j<road.length-14&&j<end+7;j++)if(wet[j])end=j
   const a=Math.max(0,i-3),b=Math.min(road.length-1,end+3),line=deckSamples(road.slice(a,b+1))
   found.push({line,from:dry(road[a]!),to:dry(road[b]!),length:line.length-1});i=b
  }
  return found
 })
 return built
}
export const bridgeHalf=1.7
export const bridgeRise=(b:Bridge,u:number)=>b.from+(b.to-b.from)*u+Math.min(1.5,.35+b.length*.035)*Math.sin(Math.PI*u)+.06
// Height of the planks under a foot, or undefined beside the bridge. The
// lay-bys of the minibus are part of the deck.
export function roadDeck(x:number,z:number){
 if(Math.abs(x)<46||Math.abs(x)>250)return undefined
 for(const b of roadBridges()){
  const [first,last]=[b.line[0]!,b.line[b.line.length-1]!]
  if(x<Math.min(first[0],last[0])-5||x>Math.max(first[0],last[0])+5||z<Math.min(first[1],last[1])-9||z>Math.max(first[1],last[1])+9)continue
  let near=bridgeHalf-.12+bayOut,at=-1,right=0
  for(let i=1;i<b.line.length;i++){
   const [ax,az]=b.line[i-1]!,dx=b.line[i]![0]-ax,dz=b.line[i]![1]-az,t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)
   // Far out on a lay-by the planks fan apart at a bend.
   if(t<(i>1?-.25:-.02)||t>(i<b.line.length-1?1.25:1.02))continue
   const d=Math.hypot(x-ax-t*dx,z-az-t*dz)
   if(d<near){near=d;at=(i-1+Math.max(0,Math.min(1,t)))/b.length;right=(z-az)*dx-(x-ax)*dz}
  }
  if(at>=0&&near<bridgeHalf-.12+bayWidth(b.length,at*b.length,right))return bridgeRise(b,Math.max(0,Math.min(1,at)))
 }
 return undefined
}
const legs=(lines:readonly (readonly Spot[])[])=>lines.flatMap(l=>l.slice(1).map((p,i)=>[l[i]!,p] as const))
const all=[...legs(homeRoads),...legs(doorPaths)]
export function nearHomeRoad(x:number,z:number,width:number){
 if(Math.abs(x)<50-width)return false
 return all.some(([[a,b],[u,v]])=>{
  if(x<Math.min(a,u)-width||x>Math.max(a,u)+width||z<Math.min(b,v)-width||z>Math.max(b,v)+width)return false
  const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return (x-a-t*dx)**2+(z-b-t*dz)**2<width*width
 })
}
// Public approach segment for planning. The built road and deck remain intact.
export const presetRoadSurface=(x:number,z:number)=>capeGap(x,z)<2.4
export const presetHomeRoads=homeRoads.map(road=>{
 const end=road.findIndex(([x,z])=>!presetRoadSurface(x,z))
 return end<0?road:road.slice(0,end+1)
})
export function nearPresetHomeRoad(x:number,z:number,width:number){
 return presetRoadSurface(x,z)&&nearHomeRoad(x,z,width)
}
