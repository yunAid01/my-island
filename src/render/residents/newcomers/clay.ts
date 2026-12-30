import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sculpture} from '../visual/neighbor-model.ts'

// Modelling clay for newcomers: the shared rings and beads, plus one smooth
// stroke that follows a curve. Stems, horns, tentacles and star points stay
// seamless however they bend, and all of it is pressed into a single mesh.
export type Point=readonly [number,number,number]
export function clay(material:T.MeshStandardMaterial){
 const base=sculpture(material),strokes:T.BufferGeometry[]=[]
 function sweep(c:number,points:readonly Point[],r:number,tip=r,sides=9){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=points.length*4
  const frames=curve.computeFrenetFrames(n),paint=new T.Color(c),position:number[]=[],color:number[]=[],uv:number[]=[],index:number[]=[],v=new T.Vector3()
  // A round cap at each end keeps the stroke closed and soft.
  const rows:[number,number,number][]=[[0,-.86,.5],[0,-.5,.86]]
  for(let i=0;i<=n;i++)rows.push([i,0,1])
  rows.push([n,.5,.86],[n,.86,.5])
  for(const [j,[i,out,size]] of rows.entries()){
   const p=curve.getPointAt(i/n),w=r+(tip-r)*i/n,t=frames.tangents[i]!
   for(let k=0;k<sides;k++){
    const a=k/sides*Math.PI*2
    v.copy(p).addScaledVector(t,out*w).addScaledVector(frames.normals[i]!,Math.cos(a)*w*size).addScaledVector(frames.binormals[i]!,Math.sin(a)*w*size)
    position.push(v.x,v.y,v.z);color.push(paint.r,paint.g,paint.b);uv.push(.5,.5)
    if(j){const l=(j-1)*sides+k,q=(j-1)*sides+(k+1)%sides;index.push(l,q,l+sides,q,q+sides,l+sides)}
   }
  }
  const end=(rows.length-1)*sides
  for(let k=1;k<sides-1;k++)index.push(0,k+1,k,end,end+k,end+k+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals();strokes.push(g)
 }
 function finish(parent:T.Group,name:string){
  const m=base.mesh(parent,name)
  if(strokes.length){
   const parts=m.geometry.index!.count?[m.geometry,...strokes]:strokes,whole=mergeGeometries(parts)
   for(const p of new Set([m.geometry,...strokes]))p.dispose()
   m.geometry=whole
  }else if(!m.geometry.index!.count){parent.remove(m);m.geometry.dispose()}
 }
 return {rings:base.rings,bead:base.bead,sweep,finish}
}
