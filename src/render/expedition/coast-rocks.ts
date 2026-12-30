import * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import {coastRocks} from '../../world/expedition/coast-rocks.ts'
import {boulderGeometry} from '../land/island-boulder.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'

const tones:Partial<Record<IslandId,readonly number[]>>={
 lava:[0x4f3a48,0x634650,0x3f303f],ice:[0xd8f1ff,0xa9dcf7,0xf4fcff],amazon:[0x8f8568,0xa3977a,0x7b7a5c],
 desert:[0xd19a63,0xe3b27a,0xb97f50],squirrel:[0xb08258,0xc79a6c,0x97704f],moon:[0x9a91cc,0x7f78b2,0xb4ace0]
}
/** Weathered rocks along the outer coast: one draw for the whole island. */
export function coastRockBatch(parent:T.Object3D,id:IslandId,seed:number){
 const list=coastRocks(id,seed),color=tones[id]
 if(!list.length||!color)return
 const mesh=new T.InstancedMesh(boulderGeometry(),new T.MeshStandardMaterial({roughness:.92,flatShading:id==='ice'}),list.length)
 const obj=new T.Object3D(),tint=new T.Color()
 mesh.name='coast-rocks';mesh.userData.owned=true;mesh.castShadow=mesh.receiveShadow=true
 list.forEach((p,i)=>{
  obj.position.set(p.x,p.y,p.z);obj.rotation.set(.22*Math.sin(i*3.1),p.turn,.2*Math.cos(i*1.7))
  obj.scale.set(p.size,p.size*p.tall,p.size*.82);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)
  mesh.setColorAt(i,tint.setHex(color[i%3]!).multiplyScalar(.94+.1*Math.sin(i*2.3)))
 })
 sceneryBatch(mesh);parent.add(mesh)
}
