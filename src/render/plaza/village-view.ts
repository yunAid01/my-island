import * as T from 'three'
import {ground,rise,span} from '../../world/travel/journey.ts'
import type {Decor,DecorKind,Placed} from '../../world/plaza/village-decor.ts'
import {toWorld} from '../../world/homestead/isle-frame.ts'
import type {Placement} from '../../world/homes/yard.ts'
import {turnYardProp,yardProp} from '../homes/yard-props.ts'
import {contactShade} from '../sky/daylight.ts'
import {group} from '../pets/toys.ts'
import {layLoose,type BuiltSeat} from '../../world/build/places.ts'
import {looseSeats} from '../../world/build/lay.ts'

export type Draft={i:number,at:Placement,valid:boolean}
// A single batch per shared Blender part, including the moving joints.
// Only rebuild static transforms when a layout changes, never per packet.
export function villageView(home:T.Scene){
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 const target=new T.Mesh(new T.PlaneGeometry(1.95,1.95),new T.MeshBasicMaterial({
  color:0x64ffad,transparent:true,opacity:.53,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3
 }))
 target.name='village-target'
 target.rotation.x=-Math.PI/2
 target.visible=false
 root.add(target)
 function batch(kind:DecorKind,room=120){
  const model=yardProp(kind),parts:{src:T.Mesh,mesh:T.InstancedMesh}[]=[]
  // Keep animated joints last in the yard model.
  const source=new T.Group()
  source.add(model)
  contactShade(source,1.98)()
  source.traverse((node:T.Object3D)=>{
   if(!(node instanceof T.Mesh))return
   const mesh=new T.InstancedMesh(node.geometry,node.material,room)
   mesh.name='village-'+(parts.length?node.parent!.name||'shade':kind)
   mesh.receiveShadow=node.receiveShadow
   mesh.castShadow=node.castShadow
   mesh.renderOrder=node.renderOrder
   root.add(mesh)
   parts.push({src:node,mesh})
  })
  return {model,source,parts,room,matrices:[] as T.Matrix4[]}
 }
 const batches=new Map<DecorKind,ReturnType<typeof batch>>()
 const temp=new T.Matrix4()
 let oldMine:Decor|undefined,oldPeer:Decor|undefined,oldDraft:Draft|undefined
 function draw(t:number,mine:Decor,peer:Decor,draft?:Draft){
  const dirty=mine!==oldMine||peer!==oldPeer||draft!==oldDraft
  if(dirty){
   oldMine=mine;oldPeer=peer;oldDraft=draft
   target.visible=false
   const seats:BuiltSeat[]=[]
   for(const b of batches.values())b.matrices.length=0
   const add=(kind:DecorKind,x:number,z:number,turn:number,editing=false)=>{
    let b=batches.get(kind)
    if(!b){b=batch(kind);batches.set(kind,b)}
    const y=ground('home',0,x,z)??0
    b.matrices.push(new T.Matrix4().makeRotationY(-turn*Math.PI/2).setPosition(x,y+(editing?.12:.012),z))
    if(!editing)seats.push(...looseSeats(kind,x,y+.012,z,-turn*90))
    if(editing){
     target.position.set(x,y+.065,z)
     target.material.color.setHex(draft!.valid?0x64ffad:0xff665b)
     target.visible=true
    }
   }
   const saved=([kind,u,v,turn]:Placed)=>{const {x,z}=toWorld(u,v);add(kind,x,z,turn)}
   mine.forEach((item,i)=>{
    if(i===draft?.i)add(item[0],...draft.at,true)
    else if(item.length===4)saved(item)
   })
   for(const item of peer)if(item.length===4)saved(item)
   layLoose('village',seats)
  }
  for(const [kind,full] of batches){
   let b=full
   // Five friends may own more of one sort than fits: a larger batch takes over.
   if(b.matrices.length>b.room){
    for(const {mesh} of b.parts){root.remove(mesh);mesh.dispose()}
    b=batch(kind,b.matrices.length+60);b.matrices.push(...full.matrices);batches.set(kind,b)
   }
   const animated=kind==='mill'||kind==='light'
   if(!dirty&&(!animated||!b.matrices.length))continue
   if(animated)turnYardProp(b.model,t)
   b.source.updateMatrixWorld(true)
   for(const {src,mesh} of b.parts){
    if(!dirty&&src.parent===b.model)continue
    mesh.count=b.matrices.length
    mesh.visible=mesh.count>0
    if(!mesh.visible)continue
    b.matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,temp.multiplyMatrices(matrix,src.matrixWorld)))
    mesh.instanceMatrix.needsUpdate=true
    mesh.boundingSphere=null
   }
  }
 }
 return {draw}
}
