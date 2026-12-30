import * as T from 'three'
import type {Region} from '../../world/land/terrain.ts'

export type Route=Exclude<Region,'home'>
export type XY=[number,number]
export type XYZ=[number,number,number]
export const {sin,cos,PI}=Math,tau=PI*2
export const signs=[-1,1] as const
export const honey=0xf6a03e,lemon=0xffe466,cream=0xfff0c5,wood=0x703932,umber=0x452836
export const red=0xe84636,coral=0xf66b59,teal=0x1d8384,jade=0x287657,lime=0x9eca48
export const night=0x343162,blue=0x356aac,sky=0x60cfee,mint=0x77e6cf,snow=0xf3fcff
export const boulder=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,12,8)
export const brick=new T.BoxGeometry(),gem=new T.OctahedronGeometry()
export const hoop=new T.TorusGeometry(1,.088,6,24)
export const axis=new T.Vector3(0,1,0)
export const reed=new T.CylinderGeometry(1,1,1,7)
export const taper=new T.CylinderGeometry(.4,1,1,8)

// One indexed mesh per rigid assembly. Moving pieces have a local pivot so
// bells swing from their brackets, wheels from their hubs, and lids from hinges.
export function assembly(){
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[]
 const tx=new T.Matrix4(),nm=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3()
 const q=new T.Quaternion(),e=new T.Euler(),tone=new T.Color()
 function add(g:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=1,d=1,r=0,pitch=0,yaw=0){
  tx.compose(p.set(x,y,z),q.setFromEuler(e.set(pitch,yaw,r,'YXZ')),n.set(w,h,d))
  nm.getNormalMatrix(tx)
  const vertex=g.getAttribute('position'),normal=g.getAttribute('normal'),base=positions.length/3
  tone.setHex(c)
  for(let i=0;i<vertex.count;i++){
   p.fromBufferAttribute(vertex,i).applyMatrix4(tx)
   n.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
   positions.push(p.x,p.y,p.z)
   normals.push(n.x,n.y,n.z)
   colors.push(tone.r,tone.g,tone.b)
  }
  for(let i=0;i<(g.index?.count??vertex.count);i++)indices.push(base+(g.index?g.index.getX(i):i))
 }
 function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,pitch=0,yaw=0){
  add(brick,c,x,y,z,w,h,d,r,pitch,yaw)
 }
 function orb(c:number,x:number,y:number,z:number,w:number,h=w,d=w){
  add(ball,c,x,y,z,w,h,d)
 }
 function rock(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  add(boulder,c,x,y,z,w,h,d,r)
 }
 function ring(c:number,x:number,y:number,z:number,r:number,pitch=0,yaw=0){
  add(hoop,c,x,y,z,r,r,r,0,pitch,yaw)
 }
 function lathe(c:number,x:number,y:number,z:number,rows:XY[],segments=16){
  add(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),segments),c,x,y,z)
 }
 function pipe(c:number,r:number,points:XYZ[]){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  add(new T.TubeGeometry(path,points.length*2,r,6),c,0,0,0)
 }
 function beam(c:number,r:number,a:XYZ,b:XYZ,cone=false){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start)
  const length=delta.length()
  const angles=new T.Euler().setFromQuaternion(q.setFromUnitVectors(axis,delta.normalize()),'YXZ')
  const mid=end.lerp(start,.5)
  add(cone?taper:reed,c,mid.x,mid.y,mid.z,r,length,r,angles.z,angles.x,angles.y)
 }
 function plate(c:number,x:number,y:number,z:number,d:number,points:XY[],r=0,pitch=0,yaw=0){
  const path=new T.Shape(points.map(p=>new T.Vector2(...p)))
  path.closePath()
  const g=new T.ExtrudeGeometry(path,{depth:d,bevelThickness:.035,bevelSize:.027,bevelSegments:1})
  add(g,c,x,y,z-d/2,1,1,1,r,pitch,yaw)
 }
 function star(c:number,x:number,y:number,z:number,r:number){
  plate(c,x,y,z,.17,Array.from({length:10},(_,i)=>{
   const a=i*PI/5,s=i%2?.47*r:r
   return [s*sin(a),s*cos(a)]
  }))
 }
 function finish(parent:T.Group,name:string,material:T.Material){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
 }
 return {add,box,orb,rock,ring,lathe,pipe,beam,plate,star,finish}
}
export type Part=ReturnType<typeof assembly>
export type Motion=(part:T.Mesh,t:number)=>void
export type Pivot=(name:string,x:number,y:number,z:number,motion:Motion)=>Part
// Extra effects that are not vertex-coloured solids: shader liquids and particles.
export type Effect=(o:T.Object3D,update?:(t:number)=>void)=>void
export type Builder=(p:Part,move:Pivot,fx:Effect)=>void
export type Stop=[name:string,build:Builder]

export function platform(p:Part,wall:number,cap:number,top:number){
 p.rock(wall,0,-1.8,0,5.8,2.35,3.4)
 for(const side of signs){
  p.rock(cap,side*3.41,-.85,.1,2.53,1.46,2.84,-.14*side)
  p.rock(wall,side*2.02,-1.24,2,1.65,1.36,1.21)
 }
 p.rock(top,0,-.41,0,5.87,1.05,3.28)
}
export function arch(p:Part,c:number,x:number,y:number,z:number,r:number,h:number,depth:number){
 p.plate(c,x,y,z,depth,[[-r,0],[-r,h*.69],[-r*.72,.86*h],[0,h],[r*.72,.86*h],[r,h*.69],[r,0]])
}
export function lantern(p:Part){
 p.lathe(wood,0,0,0,[[0,-.51],[.54,-.55],[.35,-.26],[.13,-.22],[.1,0],[0,0]],8)
 p.orb(lemon,0,-.86,0,.39,.53,.39)
 p.ring(honey,0,-1.18,0,.34,PI/2)
 p.add(gem,red,0,-1.53,0,.13,.38,.13)
}
export function wheel(p:Part,x:number,y:number,z:number,r:number,move:Pivot){
 p.beam(wood,.19,[x,y,z-1.52],[x,y,z+.31])
 const wheel=move('paddle wheel',x,y,z,(o,t)=>o.rotation.z=-.68*t)
 for(const s of signs)wheel.ring(wood,0,0,s*.35,r*.86)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  if(i<6)wheel.box(0xb46132,0,0,0,.14,r*1.73,.38,a)
  wheel.box(i%2?honey:0xe78234,-r*sin(a),r*cos(a),0,.3,.46,.97,a)
 }
 wheel.orb(honey,0,0,.44,.37)
}
export function palm(p:Part,x:number,z:number,h:number,s:number){
 const u=x+s*.72
 p.pipe(wood,.22,[[x,.13,z],[x-s*.12,h*.37,z],[u-.33*s,h*.78,z],[u,h,z]])
 for(let i=0;i<9;i++){
  const a=tau*i/9
  p.plate(i%2?jade:lime,u,h,z,.24,[[0,0],[.82,.84],[1.76,.77],[2.41,-.11],[1.62,.22],[1.73,-.06],[.77,.2]],0,i%2?.26:-.18,a)
 }
 for(let i=-1;i<=1;i++)p.orb(i?0xb7582b:honey,u+i*.32,h-.04,.32+z,.27,.37,.27)
}

// Liquid strips get a white colour attribute so every mesh in the route
// shares the same vertex layout as the solid assemblies.
export function liquid(g:T.BufferGeometry,m:T.ShaderMaterial,name:string){
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count*3).fill(1),3))
 m.vertexColors=true
 const mesh=new T.Mesh(g,m);mesh.name=name
 return mesh
}
export function merged(parts:T.BufferGeometry[]){
 const g=new T.BufferGeometry(),pos:number[]=[],uv:number[]=[],ix:number[]=[]
 for(const part of parts){
  const base=pos.length/3
  pos.push(...part.getAttribute('position').array);uv.push(...part.getAttribute('uv').array)
  for(const i of part.index!.array)ix.push(base+i)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
