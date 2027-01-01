import * as T from 'three'
import {plainCastle} from './castle.ts'

// The same piece for the far side of the lawn. Corners within one cell move
// together, so rounded edges and studs close up, while every face that is left
// keeps its own colour and light. Only positions and the index are new.
export function farShape(full:T.BufferGeometry,cell:number){
 const p=full.getAttribute('position'),at=new Float32Array(p.count*3),grid=new Map<string,number>(),spot=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v/cell)).join()
  const first=grid.get(key)??i
  if(first===i)grid.set(key,i)
  spot[i]=first;at[i*3]=p.getX(first);at[i*3+1]=p.getY(first);at[i*3+2]=p.getZ(first)
 }
 const index=full.index,count=index?.count??p.count,out:number[]=[]
 for(let i=0;i<count;i+=3){
  const [a,b,c]=[0,1,2].map(k=>index?index.getX(i+k):i+k) as [number,number,number]
  if(spot[a]!==spot[b]&&spot[b]!==spot[c]&&spot[a]!==spot[c])out.push(a,b,c)
 }
 const far=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(full.attributes))far.setAttribute(name,attr)
 far.setAttribute('position',new T.BufferAttribute(at,3));far.setIndex(out)
 return far
}
// How coarse each kind may get before it shows. Looked at side by side: iron bars
// and lamps lose their thin parts, so they stay as they are, and so do ornaments.
const cells=new Map([[0,.045],[1,.07],[3,.07],[5,.045],[16,.045],[18,.03],[19,.03],[20,.045],[21,.045],[22,.07],[23,.045]])
const shapes=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
/** Drawn in place of the pieces that are far from the eye; goes when they go. */
export function farPieces(mesh:T.InstancedMesh,code:number,footing:boolean){
 const full=mesh.geometry
 let shape=shapes.get(full)
 if(!shape){
  const cell=cells.get(code)
  shape=plainCastle(code,footing)??(cell?farShape(full,cell):undefined)
  if(!shape)return
  shapes.set(full,shape)
 }
 const far=new T.InstancedMesh(shape,mesh.material,mesh.instanceMatrix.count)
 far.name='far-pieces';far.castShadow=mesh.castShadow;far.receiveShadow=mesh.receiveShadow;far.renderOrder=mesh.renderOrder
 // Each piece has passed the view and shadow test already.
 far.visible=far.frustumCulled=false
 far.setColorAt(0,new T.Color(0xffffff))
 mesh.add(far);mesh.addEventListener('dispose',()=>far.dispose())
 return far
}
