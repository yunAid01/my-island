import * as T from 'three'
import {fish} from '../../world/fishing/catalog/fishing.ts'
import {shoal} from './aquarium-fish.ts'

const schools=new WeakMap<T.Group,(t:number,near:boolean)=>void>()
// Each facade window holds a shallow, real 3D tank. All positions are building-local.
export const windowBounds={halfWidth:2.05,bottom:.72,top:3.27,back:4.03,front:4.99}
export function windowSwim(side:number,t:number){
 const a=t*(side<0?.54:.49)+side*.7
 return {x:side*7.45+1.30*Math.sin(a),y:1.84+.30*Math.sin(a*2+side),z:4.52+.15*Math.cos(a)}
}
export function aquariumWindowSchool(parent:T.Group){
 const root=new T.Group();root.name='aquarium-showcase-live';parent.add(root)
 let updates:((t:number)=>void)[]|undefined,last=-Infinity
 schools.set(parent,(t,near)=>{
  root.visible=near
  if(!near||t-last<1/24&&t>=last)return
  // Keep distant buildings cheap; only create detailed fish when a visitor approaches.
  updates??=[-1,1].map((side,i)=>shoal(root,fish[i===0?0:8]!,.32,t=>windowSwim(side,t),i+2,{count:6,jitter:[.10,.12,.045],name:'aquarium-window-fish'}))
  last=t;updates.forEach(update=>update(t))
 })
 root.visible=false
}
export function tickAquariumWindows(parent:T.Group,t:number,near:boolean){schools.get(parent)?.(t,near)}