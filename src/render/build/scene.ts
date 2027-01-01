import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
import {kindOf,tints} from '../../world/build/kinds.ts'
import {brazierSlot} from '../../world/homes/hearth.ts'
import {yardProp,turnYardProp} from '../homes/yard-props.ts'
import {fireFx} from '../homes/hearth.ts'
import {group} from '../pets/toys.ts'
import {pieceModel} from './models.ts'
import {sceneryBatch} from '../draw/scenery-pass.ts'
import {farPieces} from './far-piece.ts'

export type Shown={code:number,tint:number,x:number,y:number,z:number,turn:number,on?:boolean}
export type Look={shade?:(i:number)=>number,material?:(m:T.Material)=>T.Material,lift?:number}
type Batch={code:number,parts:{src:T.Mesh,mesh:T.InstancedMesh,joint:boolean,foot:boolean}[],matrices:T.Matrix4[],grounded:T.Matrix4[]}
const nearer=.3,colours=tints.map(([,c])=>new T.Color(c)),temp=new T.Matrix4(),paint=new T.Color()
const moves=(code:number)=>{const p=kindOf(code)!.prop;return p==='mill'||p==='light'}
// One draw for each part of each kind on an island, however long the wall is.
// Transforms are written only when something changes.
export function pieceBatches(home:T.Object3D,name:string,look:Look={}){
 const root=group(home),batches=new Map<number,Batch>()
 root.scale.set(1/span,1/rise,1/span);root.name=name
 let hearth:T.Group|undefined
 function size(b:Batch,part:Batch['parts'][number],count:number){
  if(part.mesh.instanceMatrix.count>=count)return
  part.mesh.removeFromParent();part.mesh.dispose()
  part.mesh=instance(b.code,part.src,count)
 }
 function instance(code:number,src:T.Mesh,count:number){
  const room=Math.max(8,2**Math.ceil(Math.log2(count)))
  const material=src.material as T.Material,mesh=new T.InstancedMesh(src.geometry,look.material?.(material)??material,room)
  mesh.name=name+'-'+code;mesh.castShadow=src.castShadow&&!look.material;mesh.receiveShadow=src.receiveShadow;mesh.renderOrder=src.renderOrder
  root.add(mesh)
  // Only what the eye or the sun can see is drawn, and plainer where it is far.
  if(!look.material)sceneryBatch(mesh,farPieces(mesh,code,src.name==='footing'),nearer)
  return mesh
 }
 function batch(code:number){
  const b:Batch={code,parts:[],matrices:[],grounded:[]}
  // Swings and turning parts move elsewhere; only a ghost carries its own.
  pieceModel(code).traverse(node=>{if(node instanceof T.Mesh&&(!/^(moving|swing-board)$/.test(node.name)||look.material))b.parts.push({src:node,mesh:instance(code,node,1),joint:/rotor|pendant/.test(node.parent?.name??''),foot:node.name==='footing'})})
  return b
 }
 function write(b:Batch,only=false){
  for(const part of b.parts){
   if(only&&!part.joint)continue
   const list=part.foot?b.grounded:b.matrices
   if(!only)size(b,part,list.length)
   const {src,mesh}=part
   mesh.count=list.length;mesh.visible=mesh.count>0
   list.forEach((m,i)=>mesh.setMatrixAt(i,temp.multiplyMatrices(m,src.matrixWorld)))
   mesh.instanceMatrix.needsUpdate=true
   if(!only&&mesh.count)mesh.computeBoundingSphere()
  }
 }
 function show(list:readonly Shown[]){
  const shades=new Map<number,number[]>()
  for(const b of batches.values()){b.matrices.length=0;b.grounded.length=0}
  if(hearth)hearth.visible=false
  list.forEach((p,i)=>{
   const kind=kindOf(p.code)!
   // The pets' own room draws the real one.
   if(kind.pet&&!look.material)return
   const y=p.y+(kind.prop?.012:0)+(look.lift??0)
   if(kind.slot===brazierSlot&&!look.material){
    // Its flames need a whole model, and there is only ever one a home.
    if(!hearth){hearth=group(root);hearth.add(yardProp(kind.prop!))}
    hearth.visible=true;hearth.position.set(p.x,y,p.z);hearth.rotation.y=p.turn*Math.PI/180
    return
   }
   let b=batches.get(p.code)
   if(!b){b=batch(p.code);batches.set(p.code,b)}
   const at=new T.Matrix4().makeRotationY(p.turn*Math.PI/180).setPosition(p.x,y,p.z),shade=look.shade?.(i)??colours[p.tint]!.getHex()
   b.matrices.push(at);if(!p.on)b.grounded.push(at)
   for(const key of p.on?[p.code]:[p.code,-1-p.code]){const row=shades.get(key)??[];row.push(shade);shades.set(key,row)}
  })
  for(const b of batches.values()){
   write(b)
   for(const {mesh,foot} of b.parts){const row=shades.get(foot?-1-b.code:b.code)??[];row.forEach((c,i)=>mesh.setColorAt(i,paint.setHex(c)));if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  }
 }
 function tick(t:number,burning=false){
  if(hearth?.visible)fireFx(hearth.children[0] as T.Group,t,burning)
  for(const b of batches.values())if(b.matrices.length&&moves(b.code)){
   const model=pieceModel(b.code);turnYardProp(model.children[0] as T.Group,t);model.updateMatrixWorld(true);write(b,true)
  }
 }
 return {show,tick,root}
}
