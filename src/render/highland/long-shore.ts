import type * as T from 'three'
import {boardwalkY,boardwalks,laneHalf,longBenches,longLanes} from '../../world/homestead/long-shore.ts'
import {bathLanes} from '../../world/bathhouse/site.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {terrainMesh} from '../land/garden-terrain-sample.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {laidRoad} from '../island-wide/laid-road.ts'
import {group} from '../pets/toys.ts'
import {seaBenchTerrace} from './sea-bench.ts'
import {shoreDressing} from './shore-dressing.ts'

const planks=[0xd8ab77,0xb78455,0xc79361,0xd6a16a],oak=0x9a6440,iron=0x4c5a66
type Sample=ReturnType<typeof terrainMesh>
function boards(k:Joiner,sample:Sample,b:(typeof boardwalks)[number]){
 const way=Math.sign(b.to-b.from),length=Math.abs(b.to-b.from),n=Math.round(length/.3)
 const y=(t:number)=>boardwalkY(b.from+(b.to-b.from)*Math.min(.999,t),b.z)!
 for(let i=0;i<n;i++){const t=(i+.5)/n;k.box(planks[i%4]!,b.from+way*length*t,y(t)-.065,b.z,length/n-.015,.13,b.half*2)}
 const posts=Math.round(length/2.2)
 for(const s of [-1,1]){
  const z=b.z+s*(b.half-.08)
  for(let i=0;i<=posts;i++){
   const t=(i+.04)/(posts+.08),x=b.from+way*length*t,foot=Math.min(sample(x,z)-.5,y(t)-.4)
   k.pole(oak,x,(y(t)+.86+foot)/2,z,.09,y(t)+.86-foot);k.ball(planks[0]!,x,y(t)+.9,z,.11)
   if(i<posts){const q=(i+1.04)/(posts+.08),x1=b.from+way*length*q;for(const h of [.42,.78])k.tube(oak,.05,[[x,y(t)+h,z],[x1,y(q)+h,z]],5)}
  }
  k.box(oak,b.from+way*length/2,y(.5)-.2,z,length,.16,.14)
 }
}
function bench(k:Joiner,sample:Sample,[x,z,ry]:(typeof longBenches)[number]){
 const y=Math.min(...[-.8,.8].flatMap(a=>[-.3,.3].map(b=>sample(x+a,z+b))))
 k.within(x,y,z,{ry},()=>{
  for(const s of [-1,1]){k.box(iron,.68*s,.2,0,.09,.5,.46);k.box(iron,.68*s,.66,-.24,.08,.52,.08,{rx:-.14})}
  for(const d of [-.15,0,.15])k.box(planks[1]!,0,.47,d,1.7,.06,.13)
  for(const h of [.66,.84])k.box(planks[2]!,0,h,-.25-(h-.6)*.14,1.7,.13,.05,{rx:-.14})
 })
}
export function longShoreWalks(home:T.Object3D){
 const root=group(home as T.Group),sample=terrainMesh(false);root.name='long-shore';root.scale.set(1/span,1/rise,1/span)
 // The two southern roads are laid with the home roads that they fork from.
 for(const [i,line] of longLanes.slice(2).entries()){
  const [u,v]=line.at(-1)!
  root.add(laidRoad([{line,half:laneHalf},...(i?[]:bathLanes).map(spur=>({line:spur,half:1.1}))],[(x,z)=>Math.hypot(x-u,z-v)-2.1],[],(x,z)=>boardwalkY(x,z)===undefined))
 }
 // One mesh for each end of the island, so the far one is culled whole.
 for(const south of [true,false]){
  const k=joiner(south?611:612),here=(z:number)=>z>0===south
  for(const b of longBenches)if(here(b[1]))bench(k,sample,b)
  if(!south)for(const b of boardwalks)boards(k,sample,b)
  root.add(k.bake('long-shore-'+(south?'south':'north')))
 }
 seaBenchTerrace(root)
 for(const mesh of shoreDressing())root.add(mesh)
}
