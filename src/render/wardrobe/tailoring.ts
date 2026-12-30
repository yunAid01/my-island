import {finishMesh} from '../parts/finishes.ts'
import * as T from 'three'
import {byteView,decodeBase64} from '../atelier/binary-mesh.ts'
import {patterns} from '../parts/patterns.ts'; import {roundPosterior} from '../people/posterior-head.ts'

type Pattern=keyof typeof patterns
const library=new Map<Pattern,T.BufferGeometry>()
const fabrics=new Map<number,T.MeshStandardMaterial>()

export function shell(name:Pattern){
 const cached=library.get(name)
 if(cached)return cached
 const [n,encoded]=patterns[name]
 const data=byteView(decodeBase64(encoded))
 const points:number[]=[],uv:number[]=[],indices:number[]=[]
 const count=data.byteLength/6,top=count-n
 for(let i=0;i<count;i++){
  const x=data.getInt16(6*i,true)*.0001,y=data.getInt16(6*i+2,true)*.0001,z=data.getInt16(6*i+4,true)*.0001
  points.push(x,y,z)
  if(name==='shirt')uv.push(.5+x,.5+y)
  else uv.push(z<-.1?(x>0?1:0):.5+x/1.6,z<-.1?0:.5+y/1.6)
  const next=i%n===n-1?i+1-n:i+1
  if(i<top)indices.push(i,next,i+n,next,next+n,i+n)
  if(i>0&&i<n-1)indices.push(0,i+1,i,top,top+i,top+i+1)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(indices)
 if(name==='cheeks'||name==='part'||name==='bangs')roundPosterior(mesh);else mesh.computeVertexNormals()
 library.set(name,mesh)
 return mesh
}

export function tailored(parent:T.Object3D,name:Pattern,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 if(!fabrics.has(color))fabrics.set(color,new T.MeshStandardMaterial({color,roughness:.84}))
 const m=new T.Mesh(shell(name),fabrics.get(color)!)
 if(name==='shirt')finishMesh(m,'knit')
 else if(name==='part'||name==='bangs')finishMesh(m,'hair')
 else if(name==='shoe'||name==='pouch')finishMesh(m,'leather')
 else if(name==='sleeve'||name==='brim')finishMesh(m,'denim')
 m.name=name
 m.castShadow=m.receiveShadow=true
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
 return m
}
