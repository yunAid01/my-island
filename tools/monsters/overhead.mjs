// What is drawn over a place on a travel island: stairs, rocks and bridges that the walking height does not know of.
globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true}),style:{}})}
import * as T from 'three'
import {expeditionScale} from '../../src/world/land/scale.ts'
import {span,rise,walkingGround} from '../../src/world/travel/journey.ts'
const {landscape}=await import('../../src/render/land/land.ts'),{fishingPool}=await import('../../src/render/sea/pond.ts'),{landmarks}=await import('../../src/render/quests/landmarks.ts')
const highest=3,lowest=.45
/** Tells whether somebody of this girth would stand inside something, or right under it. */
export function overhead(id){
 const world=new T.Scene(),terrain=new T.Group();world.scale.set(span,rise,span);terrain.scale.set(expeditionScale,1,expeditionScale);world.add(terrain)
 landscape(terrain,id,0);landmarks(terrain,id,0);fishingPool(world,id,0);world.updateMatrixWorld(true)
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,highest-lowest),shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
 return (x,z,girth)=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{
  const u=x+a*girth,v=z+b*girth,y=walkingGround(id,0,u,v);if(y===null)return false
  ray.ray.origin.set(u,y+highest,v);return ray.intersectObject(world,true).some(h=>shown(h.object))
 })
}
