import * as T from 'three'

// A block whose corners are rounded by light, not by triangles: each corner has
// one point for each of its three faces, and the bevel blends between them.
const corner=(i:number,axis:number)=>i*3+axis
const index:number[]=[]
{
 const at=(axis:number,a:number,b:number,c:number)=>{const s=[0,0,0];s[axis]=a;s[(axis+1)%3]=b;s[(axis+2)%3]=c;return s[0]!+2*s[1]!+4*s[2]!}
 for(let axis=0;axis<3;axis++)for(const a of [0,1]){
  const v=[at(axis,a,0,0),at(axis,a,1,0),at(axis,a,1,1),at(axis,a,0,1)].map(i=>corner(i,axis)) as [number,number,number,number]
  if(a)index.push(v[0],v[1],v[2],v[0],v[2],v[3]);else index.push(v[0],v[2],v[1],v[0],v[3],v[2])
  // The bevel along each edge between this face and the next one.
  const next=(axis+1)%3
  for(const b of [0,1]){
   const i=at(axis,a,b,0),j=at(axis,a,b,1),w=corner(i,axis),x=corner(j,axis),y=corner(i,next),z=corner(j,next)
   if(a===b)index.push(w,y,x,x,y,z);else index.push(w,x,y,x,z,y)
  }
 }
 for(let i=0;i<8;i++){const odd=(i&1)+(i>>1&1)+(i>>2&1);if(odd%2)index.push(i*3,i*3+1,i*3+2);else index.push(i*3,i*3+2,i*3+1)}
}
export function hewn(w:number,h:number,d:number,b:number){
 const half=[w/2,h/2,d/2],pos:number[]=[],dir:number[]=[]
 for(let i=0;i<8;i++)for(let axis=0;axis<3;axis++){
  const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1]
  for(let k=0;k<3;k++){pos.push(s[k]!*(half[k]!-(k===axis?0:b)));dir.push(k===axis?s[k]!:0)}
 }
 return build(pos,dir,index)
}
// The top of a stone with its rounded rim; `deep` is how far the rim goes down.
const lid=[0,2,1,0,3,2],rim:number[]=[]
for(let i=0;i<4;i++){const j=(i+1)%4;rim.push(i,j,4+i,4+i,j,4+j)}
const cap=[...lid,...rim]
export function tileTop(w:number,d:number,deep:number){
 const b=Math.min(.055,w*.12,d*.12),pos:number[]=[],dir:number[]=[]
 const ring=(x:number,y:number,z:number,out:number)=>{
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]] as const){pos.push(u*x,y,v*z);const l=Math.hypot(1,out*1.41);dir.push(u*out/l,1/l,v*out/l)}
 }
 ring(w/2-b,0,d/2-b,0);ring(w/2,-deep,d/2,1.3)
 return build(pos,dir,cap)
}
function build(pos:number[],dir:number[],ix:number[]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(dir,3));g.setIndex(ix)
 return g
}
// A crisp column, `n` sided: walls, a bevel round the top and a flat head.
// `tip` tilts the head to one side, as split crystal does.
export function prism(n:number,low:number,high:number,h:number,bevel=.06,tip=0){
 const pos:number[]=[],dir:number[]=[],ix:number[]=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const point=(i:number,r:number,y:number)=>{const t=(i+.5)*2*Math.PI/n;return [Math.sin(t)*r,y+tip*Math.sin(t)*r/(high||1),Math.cos(t)*r] as const}
 const face=(corners:readonly (readonly [number,number,number])[])=>{
  const first=pos.length/3;a.set(...corners[0]!);b.set(...corners[1]!).sub(a);c.set(...corners[2]!).sub(a);b.cross(c).normalize()
  for(const p of corners){pos.push(...p);dir.push(b.x,b.y,b.z)}
  for(let i=2;i<corners.length;i++)ix.push(first,first+i-1,first+i)
 }
 for(let i=0;i<n;i++){
  const foot=(k:number)=>{const [x,,z]=point(k,low,0);return [x,0,z] as const}
  face([foot(i),foot(i+1),point(i+1,high,h-bevel),point(i,high,h-bevel)])
  face([point(i,high,h-bevel),point(i+1,high,h-bevel),point(i+1,high-bevel,h),point(i,high-bevel,h)])
 }
 face(Array.from({length:n},(_,i)=>point(i,high-bevel,h)))
 return build(pos,dir,ix)
}
