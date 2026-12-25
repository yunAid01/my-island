import * as T from 'three'

// Copy one part into shared arrays: placed, flat triangles, no index.
export function layPart(source:T.BufferGeometry,m:T.Matrix4,at:Float32Array,normal:Float32Array,start:number){
 const p=source.getAttribute('position'),n=source.getAttribute('normal'),index=source.index
 const count=index?index.count:p.count,e=m.elements,w=turn.getNormalMatrix(m).elements
 for(let i=0,o=start*3;i<count;i++,o+=3){
  const k=index?index.getX(i):i,x=p.getX(k),y=p.getY(k),z=p.getZ(k),a=n.getX(k),b=n.getY(k),c=n.getZ(k)
  at[o]=e[0]!*x+e[4]!*y+e[8]!*z+e[12]!
  at[o+1]=e[1]!*x+e[5]!*y+e[9]!*z+e[13]!
  at[o+2]=e[2]!*x+e[6]!*y+e[10]!*z+e[14]!
  const u=w[0]!*a+w[3]!*b+w[6]!*c,v=w[1]!*a+w[4]!*b+w[7]!*c,t=w[2]!*a+w[5]!*b+w[8]!*c
  const long=Math.sqrt(u*u+v*v+t*t)||1
  normal[o]=u/long;normal[o+1]=v/long;normal[o+2]=t/long
 }
 return count
}
const turn=new T.Matrix3()
export const corners=(g:T.BufferGeometry)=>g.index?g.index.count:g.getAttribute('position').count

// A model made of many small plain-coloured parts becomes one painted mesh.
export function bakePaint(root:T.Object3D){
 const parts:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[]
 let size=0
 root.traverse(m=>{if(m instanceof T.Mesh){parts.push(m);size+=corners(m.geometry)}})
 const at=new Float32Array(size*3),normal=new Float32Array(size*3),paint=new Float32Array(size*3)
 let start=0
 for(const {geometry,matrixWorld,material} of parts){
  const {r,g,b}=material.color,end=start+layPart(geometry,matrixWorld,at,normal,start)
  for(let i=start*3;i<end*3;i+=3){paint[i]=r;paint[i+1]=g;paint[i+2]=b}
  start=end
 }
 return new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(at,3))
  .setAttribute('normal',new T.BufferAttribute(normal,3)).setAttribute('color',new T.BufferAttribute(paint,3))
}

// House pieces carry contact shade, plus an optional local-space paint pattern.
export function paintPart(source:T.BufferGeometry,m:T.Matrix4,color:number,tone:number,shade?:(p:T.Vector3,normal:T.Vector3)=>number){
 const count=corners(source),at=new Float32Array(count*3),normal=new Float32Array(count*3),rgb=new Float32Array(count*3)
 const point=new T.Vector3(),face=new T.Vector3(),p=source.getAttribute('position'),n=source.getAttribute('normal')
 layPart(source,m,at,normal,0)
 const {r,g,b}=new T.Color(color)
 for(let i=0;i<count;i++){
  const from=source.index?source.index.getX(i):i
  const own=shade?shade(point.fromBufferAttribute(p,from),face.fromBufferAttribute(n,from)):1
  const k=tone*own*(.8+.2*T.MathUtils.smoothstep(at[i*3+1]!,-.1,.6))
  rgb[i*3]=r*k;rgb[i*3+1]=g*k;rgb[i*3+2]=b*k
 }
 return new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(at,3))
  .setAttribute('normal',new T.BufferAttribute(normal,3)).setAttribute('color',new T.BufferAttribute(rgb,3))
}
