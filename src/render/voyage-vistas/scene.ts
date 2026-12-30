import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'
import {coatRouteMaterial,coatRouteEffect} from '../atlas/route-haze.ts'
import {group} from '../pets/toys.ts'
import {assembly,type Route,type Stop,type Part,type XYZ,type Motion,type Pivot} from './geometry.ts'
import {lavaStops} from './lava.ts'
import {skyStops} from './sky.ts'
import {iceStops} from './ice.ts'
import {amazonStops} from './amazon.ts'
import {deepStops} from './deep.ts'
import {desertStops} from './desert.ts'
import {squirrelStops} from './squirrel.ts'
import {moonStops} from './moon.ts'

const routes:Record<Route,[Stop,Stop,Stop]>={
 lava:lavaStops,
 sky:skyStops,
 ice:iceStops,
 amazon:amazonStops,
 deep:deepStops,
 desert:desertStops,
 squirrel:squirrelStops,
 moon:moonStops
}

// The parent mirrors all route scenery on the return crossing. Keep the
// dioramas on the distant side of both traffic lanes, with clear silhouettes.
export function voyageVistas(parent:T.Object3D,id:Region,haze?:number,tint=new T.Color(0xffffff)){
 const root=group(parent)
 root.name='voyage-vistas-'+id
 const motions:((t:number)=>void)[]=[]
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 if(haze!==undefined)coatRouteMaterial(material,id,haze,tint)
 if(id!=='home')routes[id].forEach(([name,build],i)=>{
  const x=[30,64,89][i]!
  const y=id==='deep'?-8.41:id==='sky'?3.4:id==='moon'?[14.15,10.71,7.72][i]!:0
  const set=group(root,x,y,-13.35)
  set.name=name
  set.rotation.y=i===1?-.14:i===2?.08:-.06
  if(id==='amazon')set.scale.setScalar(.85)
  const solid=assembly()
  const moving:{part:Part,name:string,at:XYZ,apply:Motion}[]=[]
  const hinge:Pivot=(name,x,y,z,apply)=>{
   const part=assembly()
   moving.push({part,name,at:[x,y,z],apply})
   return part
  }
  build(solid,hinge,(o,u)=>{set.add(o);if(haze!==undefined)o.traverse(n=>{if((n instanceof T.Mesh||n instanceof T.Points)&&n.material instanceof T.ShaderMaterial)coatRouteEffect(n.material,id,haze,tint)});if(u)motions.push(u)})
  solid.finish(set,name+' base',material)
  for(const {part,name,at,apply} of moving){
   const item=part.finish(set,name,material)
   item.position.set(...at)
   motions.push(t=>apply(item,t))
  }
 })
 function update(t:number){for(const motion of motions)motion(t)}
 update(0)
 return {root,update}
}
