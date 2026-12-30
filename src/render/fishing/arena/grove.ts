import * as T from 'three'
import {woodKinds} from '../../../world/land/island-trees.ts'
import type {Region} from '../../../world/land/terrain.ts'
import {islandWood} from '../../land/island-wood.ts'
import {vergePlant} from '../../land/verge-plants.ts'
import {woodlandGeometry} from '../../plants/woodland.ts'

// The island's own trees and wayside plants, planted in batches.
const bark=()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide})
export type Planting={x:number,y:number,z:number,s:number,turn:number}
export function planted(geometry:T.BufferGeometry,places:readonly Planting[],name:string,material=bark(),squash=1){
 const mesh=new T.InstancedMesh(geometry,material,places.length),at=new T.Object3D(),tint=new T.Color()
 mesh.name=name
 places.forEach(({x,y,z,s,turn},i)=>{
  at.position.set(x,y,z);at.rotation.set(.04*Math.sin(i*5),turn,.04*Math.cos(i*3));at.scale.set(s,s*squash*(.92+.16*Math.abs(Math.sin(i*2.7))),s);at.updateMatrix();mesh.setMatrixAt(i,at.matrix)
  mesh.setColorAt(i,tint.setHSL((.07+.05*Math.sin(i*1.9)+1)%1,.18,.86+.08*Math.sin(i*4.1)))
 })
 mesh.computeBoundingSphere()
 return mesh
}
const homeWoods=['birch','maple','pine'] as const
export function trees(region:Region,places:readonly Planting[]){
 const kinds=region==='home'?homeWoods:woodKinds[region],root=new T.Group();root.name='arena-trees'
 kinds.forEach((kind,k)=>{
  const mine=places.filter((_,i)=>i%kinds.length===k)
  if(mine.length)root.add(planted(region==='home'?woodlandGeometry(kind as typeof homeWoods[number]):islandWood(region,kind as Parameters<typeof islandWood>[1]),mine,'arena-'+kind))
 })
 return root
}
// Ferns, crystals, mushrooms or shells, whichever grows by this island's paths.
export function undergrowth(region:Region,places:readonly Planting[]){
 const root=new T.Group();root.name='arena-plants'
 for(let k=0;k<3;k++)root.add(planted(vergePlant(region==='home'?'amazon':region,k),places.filter((_,i)=>i%3===k),'arena-plant'+k))
 return root
}
