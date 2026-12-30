import * as T from 'three'
import type {Region} from '../../../world/land/terrain.ts'

export type XY=[number,number]
export type Point=[number,number,number]
export type Island=Exclude<Region,'home'>
export const {sin,cos,PI,abs}=Math,tau=2*PI
export const sides=[-1,1] as const
export const ivory=0xfff0c3,gold=0xffb233,lemon=0xffeb78,reef=0x188f9c,blue=0x394778
export const snow=0xe7fcff,cyan=0x71def2,sea=0x264762,ink=0x322747,amber=0xe48435
export const oak=0x6c3328,ruby=0xe14336,jade=0x288b77,lime=0x96c751
export const palettes:Record<Island,[number,number,number]>={
 lava:[0x402939,0x713843,0xff7328],sky:[0x7fbec4,ivory,gold],ice:[0x4b73a6,0x9fddff,snow],
 amazon:[0x224e48,0x447963,lime],deep:[0x415084,0x8270a9,0xffad97],
 desert:[0x9d5134,0xe49847,lemon],squirrel:[oak,0xb85e2f,0xf3ab4b],moon:[0x352b61,0x635590,0xb8a8f8]
}
// Bake by motion, rather than by colour. Atlas disposes the assembled meshes on exit.
export function sculpture(){
 const positions:number[]=[],indices:number[]=[],colors:number[]=[],normals:number[]=[]
 const p=new T.Vector3(),n=new T.Vector3(),color=new T.Color()
 const transform=new T.Matrix4(),normal=new T.Matrix3()
 const rotation=new T.Quaternion(),angle=new T.Euler()
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=1,d=1,spin=0,lean=0,yaw=0){
  transform.compose(p.set(x,y,z),rotation.setFromEuler(angle.set(lean,yaw,spin,'YXZ')),n.set(w,h,d))
  normal.getNormalMatrix(transform)
  const count=positions.length/3,points=g.attributes.position!,dirs=g.attributes.normal!
  color.setHex(c)
  for(let i=0;i<points.count;i++){
   p.fromBufferAttribute(points,i).applyMatrix4(transform)
   n.fromBufferAttribute(dirs,i).applyNormalMatrix(normal)
   positions.push(p.x,p.y,p.z)
   normals.push(n.x,n.y,n.z)
   colors.push(color.r,color.g,color.b)
  }
  const idx=g.index
  for(let i=0;i<(idx?.count??points.count);i++)indices.push(count+(idx?idx.getX(i):i))
 }
 const rock=new T.DodecahedronGeometry(1,0)
 const block=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),sphere=new T.SphereGeometry(1,16,10)
 function stone(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,lean=0,yaw=0){
  add(block,c,x,y,z,w,h,d,r,lean,yaw)
 }
 function jewel(c:number,x:number,y:number,z:number,r:number,h=r,d=r,s=0){
  add(gem,c,x,y,z,r,h,d,s)
 }
 function disc(c:number,x:number,y:number,z:number,r:number,d:number){
  add(new T.CylinderGeometry(r,r,d,24),c,x,y,z,1,1,1,0,PI/2)
 }
 function lathe(c:number,x:number,y:number,z:number,rows:XY[],sides=16,start=0,arc=tau){
  add(new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),sides,start,arc),c,x,y,z)
 }
 function tower(c:number,x:number,y:number,z:number,lo:number,hi:number,h:number,sides=8){
  add(new T.CylinderGeometry(hi,lo,h,sides),c,x,y,z)
 }
 function plate(c:number,x:number,y:number,z:number,d:number,path:XY[],spin=0,lean=0,yaw=0){
  const outline=new T.Shape(path.map(([a,b])=>new T.Vector2(a,b)))
  outline.closePath()
  const b=Math.min(.042,.18*d)
  const g=new T.ExtrudeGeometry(outline,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:4})
  add(g,c,x,y,z-d*.5,1,1,1,spin,lean,yaw)
 }
 function cord(c:number,r:number,points:Point[]){
  const line=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  add(new T.TubeGeometry(line,points.length*2,r,5),c,0,0,0)
 }
 function star(c:number,x:number,y:number,z:number,r:number,arms=5,spin=0){
  plate(c,x,y,z,.095,Array.from({length:arms*2},(_,i)=>{
   const a=PI*i/arms,w=i%2?.44*r:r
   return [sin(a)*w,cos(a)*w]
  }),spin)
 }
 function arch(c:number,x:number,y:number,z:number,w:number,h:number,d=.09){
  plate(c,x,y,z,d,[[-w,0],[-w,h*.67],[-w*.79,h*.84],[0,h],[w*.79,h*.84],[w,h*.67],[w,0]])
 }
 function ring(c:number,x:number,y:number,z:number,r:number,lean=0,thickness=.057){
  add(new T.TorusGeometry(r,thickness,6,32),c,x,y,z,1,1,1,0,lean)
 }
 function finish(parent:T.Group,name:string,glow=0){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.66,emissive:glow}))
  mesh.name=name
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {stone,jewel,disc,lathe,tower,plate,star,arch,cord,ring,finish,
  cobble:(c:number,x:number,y:number,z:number,r:number,a:number)=>add(rock,c,x,y,z,r,r*.71,r*.89,a*.31,0,a),
  orb:(c:number,x:number,y:number,z:number,r:number)=>add(sphere,c,x,y,z,r,r,r)}
}
export type Model=ReturnType<typeof sculpture>
export type Update=(moving:T.Mesh,t:number)=>void
