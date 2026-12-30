import * as T from 'three'
import type {Outfit} from '../../world/wardrobe/player-clothes.ts'
import {bend,curveShirts,softTorso} from '../parts/soft-body.ts'

// Combine a cut into one vertex-coloured draw, reused by each player and the mirror.
export const cut=(build:(p:T.Group,o:Outfit)=>void,o:Outfit)=>sewn(p=>build(p,o))
/** A coat, bent to the body it is worn on. */
export const fitted=(build:(p:T.Group,o:Outfit)=>void,o:Outfit)=>bend(sewn(p=>{build(p,o);curveShirts(p)}),softTorso)
export function sewn(build:(p:T.Group)=>void){
 const rig=new T.Group(),pos:number[]=[],colors:number[]=[],normals:number[]=[],indices:number[]=[]
 build(rig)
 rig.updateMatrixWorld(true)
 const v=new T.Vector3(),n=new T.Matrix3()
 rig.traverse(m=>{
  if(!(m instanceof T.Mesh))return
  const g:T.BufferGeometry=m.geometry,c:T.Color=m.material.color
  const p=g.getAttribute('position'),normal=g.getAttribute('normal'),tint=g.getAttribute('color')
  const offset=pos.length/3
  // A piece mirrored by a negative scale is wound the other way round.
  const flip=m.matrixWorld.determinant()<0,count=g.index?.count??p.count
  n.getNormalMatrix(m.matrixWorld)
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).toArray(pos,pos.length)
   v.fromBufferAttribute(normal,j).applyNormalMatrix(n).toArray(normals,normals.length)
   if(tint)colors.push(c.r*tint.getX(j),c.g*tint.getY(j),c.b*tint.getZ(j))
   else colors.push(c.r,c.g,c.b)
  }
  for(let j=0;j<count;j++){const k=flip?j-j%3+2-j%3:j;indices.push(offset+(g.index?g.index.getX(k):k))}
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 return geo
}
