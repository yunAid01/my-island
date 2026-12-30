import * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import {woodKinds,type IslandTree} from '../../world/land/island-trees.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {islandWood} from '../land/island-wood.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {treeFall} from '../homes/settlement-view.ts'

// The woods of one expedition island: a batch for each kind of tree, and the
// hinges that let any one of them come down.
export function plantIsland(parent:T.Group,id:IslandId,trees:readonly IslandTree[]){
 const root=new T.Group()
 root.name='island-forest'
 root.scale.set(1/span,1/rise,1/span)
 parent.add(root)
 const poses=trees.map(p=>{
  const g=new T.Group()
  g.position.set(p.x,p.y,p.z)
  g.scale.set(p.width,p.height,p.width)
  g.rotation.y=p.angle
  return g
 })
 const fall=treeFall(root,poses,true)
 root.traverse(o=>{
  if(o instanceof T.InstancedMesh){
   o.userData.ownGeometry=o.name!=='orchard-leaves'
   o.userData.ownMaterial=true
  }
 })
 const batches=woodKinds[id].map(kind=>{
  const models=poses.filter((_,i)=>trees[i]!.kind===kind)
  const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:false,roughness:.89,side:T.DoubleSide,shadowSide:T.BackSide})
  return (kind==='palm'?[false,true]:[false]).map(bare=>{
  const mesh=new T.InstancedMesh(islandWood(id,kind,bare),material,models.length)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.name='forest-'+kind+(bare?'-picked':'')
  mesh.userData.owned=mesh.userData.awayTree=true
  sceneryBatch(mesh)
  root.add(mesh)
  return {models,mesh,bare}
  })
 }).flat()
 const matrix=new T.Matrix4()
 return (cuts:number[],index:number,age:number,now:number,picked:(i:number)=>boolean)=>{
  fall(cuts,Number.isFinite(age)?'chop':'',index,age,now)
  for(const {models,mesh,bare} of batches){
   mesh.count=0
   for(const pose of models){
    if(!pose.visible||picked(poses.indexOf(pose))!==bare)continue
    matrix.identity()
    for(let p:T.Object3D|null=pose;p&&p!==root;p=p.parent){
     p.updateMatrix()
     matrix.premultiply(p.matrix)
    }
    mesh.setMatrixAt(mesh.count++,matrix)
   }
   mesh.visible=mesh.count>0
   mesh.boundingSphere=null
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
