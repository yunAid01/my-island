import {Color,Group,InstancedMesh,Matrix4,Mesh,type Object3D} from 'three'
import {bed} from './crops.ts'

// A whole farm seen from a few steps away. Beds of one crop at one stage share
// their draws, however many there are; the ones close by stay with bed(), where
// leaves sway and fruit is picked.
export type Sown={x:number,y:number,z:number,crop:number,stage:number}
type Part={src:Mesh,at:Matrix4[],mesh?:InstancedMesh}
export function cropBatches(parent:Object3D){
 const root=new Group(),kinds=new Map<number,Part[]>(),spot=new Matrix4(),place=new Matrix4(),tint=new Color()
 root.name='private-far-crops';parent.add(root)
 // One grown example, as bed() leaves it once its growing has come to rest.
 function parts(stage:number,crop:number){
  const example=new Group(),list:Part[]=[]
  bed(example,0,0,0)(stage,crop,0)
  example.updateMatrixWorld(true)
  example.traverseVisible(node=>{
   if(!(node instanceof Mesh))return
   const at=node instanceof InstancedMesh?Array.from({length:node.count},(_,i)=>{const m=new Matrix4();node.getMatrixAt(i,m);return m.premultiply(node.matrixWorld)}):[node.matrixWorld.clone()]
   list.push({src:node,at})
  })
  return list
 }
 function grow(part:Part,count:number){
  if(part.mesh&&part.mesh.instanceMatrix.count>=count)return part.mesh
  part.mesh?.removeFromParent();part.mesh?.dispose()
  const {src}=part,mesh=new InstancedMesh(src.geometry,src.material,Math.max(part.at.length*4,2**Math.ceil(Math.log2(count))))
  mesh.castShadow=src.castShadow;mesh.receiveShadow=src.receiveShadow
  root.add(mesh);part.mesh=mesh
  return mesh
 }
 return (sown:readonly Sown[])=>{
  for(const list of kinds.values())for(const {mesh} of list)if(mesh)mesh.visible=false
  const groups=new Map<number,Sown[]>()
  for(const s of sown){const key=s.crop*4+s.stage,g=groups.get(key);if(g)g.push(s);else groups.set(key,[s])}
  for(const [key,beds] of groups){
   let list=kinds.get(key)
   if(!list){list=parts(key%4,Math.floor(key/4));kinds.set(key,list)}
   for(const part of list){
    const mesh=grow(part,beds.length*part.at.length),{src}=part
    let i=0
    for(const b of beds){
     spot.makeTranslation(b.x,b.y,b.z)
     for(const [j,at] of part.at.entries()){
      mesh.setMatrixAt(i,place.multiplyMatrices(spot,at))
      if(src instanceof InstancedMesh&&src.instanceColor){const c=tint.fromArray(src.instanceColor.array,j*3);mesh.setColorAt(i,c)}
      i++
     }
    }
    mesh.count=i;mesh.visible=true
    mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    mesh.computeBoundingSphere()
   }
  }
 }
}
