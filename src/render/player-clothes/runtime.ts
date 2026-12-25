import * as T from 'three'
import {clothes,validOutfit,type Outfit} from '../../world/player-clothes.ts'
import {syncOutfit} from '../outfit.ts'
import {yarn} from './geometry.ts'
import {cap,coat,boot} from './classic.ts'
import {seasonBoot,seasonCoat,seasonHat} from '../season-cuts.ts'
import type {SeasonOutfit} from '../../world/season-clothes.ts'

// Combine a cut into one vertex-coloured draw, reused by each player and the mirror.
function cut(build:(p:T.Group,o:Outfit)=>void,o:Outfit){
 const rig=new T.Group(),pos:number[]=[],colors:number[]=[],normals:number[]=[],indices:number[]=[]
 build(rig,o)
 rig.updateMatrixWorld(true)
 const v=new T.Vector3(),n=new T.Matrix3()
 rig.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g:T.BufferGeometry=m.geometry,c:T.Color=m.material.color
  const p=g.getAttribute('position'),normal=g.getAttribute('normal'),tint=g.getAttribute('color')
  const offset=pos.length/3
  n.getNormalMatrix(m.matrixWorld)
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).toArray(pos,pos.length)
   v.fromBufferAttribute(normal,j).applyNormalMatrix(n).toArray(normals,normals.length)
   if(tint)colors.push(c.r*tint.getX(j),c.g*tint.getY(j),c.b*tint.getZ(j))
   else colors.push(c.r,c.g,c.b)
  }
  for(let j=0;j<(g.index?.count??p.count);j++)indices.push(offset+(g.index?g.index.getX(j):j))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 return geo
}
const patterns=new Map<number,T.BufferGeometry[]>()
function prepare(root:T.Object3D){
 const head=root.getObjectByName('portrait-head')!,body=root.getObjectByName('portrait-body')!
 const original=root.getObjectByName('home-outfit')!
 const mounts=[head,body,...root.getObjectsByProperty('name','stride-boot')]
 const pieces=mounts.map((node,i)=>{
  const m=new T.Mesh(undefined,yarn)
  m.name=i===0?'boutique-hat':i===1?'boutique-coat':'boutique-boot'
  m.castShadow=m.receiveShadow=true
  node.add(m)
  return m
 })
 return {head,original,pieces,index:0,hat:0}
}
const actors=new WeakMap<T.Object3D,ReturnType<typeof prepare>>()

export function syncPlayerClothes(root:T.Object3D,travelling:boolean){
 const actor=actors.get(root)
 if(!actor)return undefined
 const show=actor.index>0&&!travelling
 for(const piece of actor.pieces)piece.visible=piece===actor.pieces[0]?actor.hat>0&&!travelling:show
 return show?clothes[actor.index]!.color:undefined
}

const tailorSet=(o:Outfit)=>{
 if(!Object.hasOwn(o,'season'))return [cut(cap,o),cut(coat,o),cut(boot,o)]
 const s=o as SeasonOutfit
 return [cut(p=>seasonHat(p,s),o),cut(p=>seasonCoat(p,s),o),cut(p=>seasonBoot(p,s),o)]
}
// Keep only a full rail of reusable cuts. Evict GPU buffers; a live mount
// retains its CPU geometry and Three may re-upload it on the next frame.
const spare=30
function pattern(index:number){
 let parts=patterns.get(index)
 if(!parts)parts=tailorSet(clothes[index]!)
 patterns.delete(index);patterns.set(index,parts)
 if(patterns.size>spare){
  const old=patterns.keys().next().value!
  for(const g of patterns.get(old)!)g.dispose()
  patterns.delete(old)
 }
 return parts
}
// A sample for one picture: the caller throws the cloth away again.
export function outfitSample(index:number){
 const parts=tailorSet(clothes[index]!)
 return {pieces:parts.slice(0,2).map((g,i)=>{const m=new T.Mesh(g,yarn);m.position.y=i?0:1.39;return m}),dispose:()=>{for(const g of parts)g.dispose()}}
}
// The very hat and coat you would wear, for a stand in the shop.
export function outfitOnStand(index:number){
 return pattern(index).slice(0,2).map((g,i)=>{
  const m=new T.Mesh(g,yarn);m.castShadow=m.receiveShadow=true;m.position.y=i?0:1.39
  return m
 })
}
export function dressPlayer(root:T.Object3D,wearing?:number,accessory?:number){
 const index=validOutfit(wearing)?wearing:0,hat=validOutfit(accessory)?accessory:index
 let actor=actors.get(root)
 if(!actor){
  if(!index&&!hat)return
  actor=prepare(root)
  actors.set(root,actor)
 }
 if(index===actor.index&&hat===actor.hat)return
 actor.index=index
 actor.hat=hat
 if(hat)actor.pieces[0]!.geometry=pattern(hat)[0]!
 if(index){
  const parts=pattern(index)
  for(let i=1;i<actor.pieces.length;i++)actor.pieces[i]!.geometry=parts[Math.min(i,2)]!
 }
 const travelling=syncOutfit(actor.head)
 syncPlayerClothes(root,travelling)
 actor.original.visible=!travelling&&!index
}
