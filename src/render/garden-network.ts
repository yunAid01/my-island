import * as T from 'three'
import { districtLanes } from '../world/harbor-district.ts'
import { gardenLane } from '../world/community.ts'
import { laneStop,marketLane } from '../world/high-street.ts'
import { fireSite } from '../world/homestead/campfire.ts'
import { plazaTree } from '../world/walk.ts'
import { plaza } from '../world/plaza.ts'
import { harbor,span } from '../world/harbor.ts'
import { pathField,soften,type Spot,type Walk } from './stone-path.ts'
import { farmWalks } from '../world/farming/district-layout.ts'
const tau=Math.PI*2
const {sin}=Math
const point=(x:number,z:number)=>new T.Vector2(x,z)

// Where the plazas sit in the network: the oval court round the fir and the stops.
const court=(x:number,z:number)=>(Math.hypot(x/plaza.rx,(z-plaza.z)/plaza.rz)-1)*11.8
const fire=(x:number,z:number)=>Math.hypot(x-fireSite.x,z-fireSite.z)-fireSite.ring
const stop=(x:number,z:number)=>Math.hypot(x-laneStop.x,z-laneStop.z)-laneStop.radius
// One spine from the fir to the pier. Every other lane leaves it at a rounded
// fork, at the same width and in the same stone.
export function homeGardenNetwork(){
 const taper=(lo:number,hi:number,a:number,b:number)=>(v:number)=>a+(b-a)*T.MathUtils.smoothstep(v,lo,hi)
 const spineWidth=taper(44,58,1.62,1.2),yardWidth=taper(9.8,12.3,1.08,.79)
 const [harbour,...rest]=districtLanes
 // Legs that continue one another are a single lane with rounded turns.
 const branches:Spot[][]=[]
 for(const line of rest){
  const last=branches[branches.length-1],end=last?.[last.length-1]
  if(end&&end[0]===line[0][0]&&end[1]===line[0][1])last.push(...line.slice(1))
  else branches.push([...line])
 }
 const south=Array.from({length:81},(_,i):Spot=>{
  const v=.33+8.24*i/80
  return [.55*span*sin(v/1.5),span*v]
 })
 const pier=harbor('home',0)
 const spine=[...south.slice(0,77),...soften([south[77]!,...harbour.slice(1,-1),[pier.x,pier.start+.2]],1.6)]
 const walks:Walk[]=[
  {line:spine,half:(_,z)=>spineWidth(z),most:1.62},
  {line:[[0,.3],[0,plazaTree.z]],half:1.49},
  ...[-1,1].map(side=>({line:soften(gardenLane(side),1.5),half:(_:number,z:number)=>yardWidth(-z),most:1.08})),
  ...branches.map(line=>({line:soften(line,1.3),half:1.15})),
  {line:[[marketLane.left+1.15,marketLane.z],[marketLane.right+1.4,marketLane.z]],half:1.2},
  ...farmWalks
 ]
 return {field:pathField(walks,[court,stop,fire]),spine}
}

export {tau,point,court}
