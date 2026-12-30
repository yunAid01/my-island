import { type LandVariant } from '../../world/vehicles/local-transport.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { shape,group } from '../pets/toys.ts'
import { cut,type Outline } from '../vehicles/transport.ts'
import { sweep } from '../draw/sweep.ts'
type Kind='bike'|'motorbike'|'car'|'tank'
type Point=[number,number,number]
type Update=(time:number,travel:number,turn:number)=>void
const tyre=0x292735,steel=0xa6bfcc,cream=0xfff6d9,brass=0xffb42e,leather=0x8b4534
const berry=0xd44251,sea=0x127e9c,mint=0x44bfa1,sage=0x769b64,forest=0x3c6157
const pi=Math.PI,up=new T.Vector3(0,1,0),axle=new T.CylinderGeometry(1,1,1,24)
const rim=new T.TorusGeometry(1,.052,6,32),rubber=new T.TorusGeometry(1,.12,8,32)
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.61})
const parts=new Map<string,T.BufferGeometry>()
const corner=new RoundedBoxGeometry(1,1,1,1,.081),flat=new T.BoxGeometry()
const bead=new T.SphereGeometry(1,12,8)
function box(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,Math.min(w,h,d)<.06?flat:corner,c,x,y,z,w,h,d)
}
// A fender is a thin shell bent over the tyre, open underneath, instead of
// a squashed ball sitting on top of the wheel.
export const fenderForm=sweep(Array.from({length:9},(_,i)=>{
 const a=-1.15+1.55*i/8
 return new T.Vector3(0,.41*Math.cos(a),.41*Math.sin(a))
}),u=>.025*Math.min(1,u*9,(1-u)*9)+.002,24,12,3.4)
// Full at the front and narrowing behind, like a fuel tank or a saddle.
export const teardropForm=new T.LatheGeometry([
 [0,-1],[.4,-.93],[.62,-.75],[.8,-.4],[.95,0],[1,.25],[.93,.55],[.7,.82],[.36,.97],[0,1]
].map(([r,y])=>new T.Vector2(r!,y!)),18).rotateX(pi/2)
const saddleForm=teardropForm.clone().rotateY(pi)
function oval(p:T.Group,c:number,x:number,y:number,z:number,w:number,h=w,d=w){
 return shape(p,bead,c,x,y,z,w,h,d)
}

// Bake each rigid assembly once, in its own local space. Paint and geometry
// are shared between drivers, but wheels, pedals and steering turn separately.
function solid(parent:T.Group,key:string,build:(p:T.Group)=>void){
 let geo=parts.get(key)
 if(!geo){
  const rig=new T.Group()
  build(rig);rig.updateMatrixWorld()
  const position:number[]=[],normal:number[]=[],color:number[]=[],indices:number[]=[]
  const v=new T.Vector3(),matrix=new T.Matrix3()
  rig.traverse(m=>{
   if(!(m instanceof T.Mesh))return
   const g=m.geometry,p=g.getAttribute('position'),n=g.getAttribute('normal')
   const c=(m.material as T.MeshStandardMaterial).color,base=position.length/3
   matrix.getNormalMatrix(m.matrixWorld)
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).toArray(position,position.length)
    v.fromBufferAttribute(n,j).applyNormalMatrix(matrix).toArray(normal,normal.length)
    color.push(c.r,c.g,c.b)
   }
   for(let j=0;j<(g.index?.count??p.count);j++)indices.push(base+(g.index?g.index.getX(j):j))
  })
  geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setIndex(indices)
  parts.set(key,geo)
 }
 const mesh=new T.Mesh(geo,finish)
 mesh.name=key;mesh.receiveShadow=mesh.castShadow=true
 parent.add(mesh)
 return mesh
}
function strut(p:T.Group,c:number,from:Point,to:Point,r:number){
 const a=new T.Vector3(...from),d=new T.Vector3(...to).sub(a)
 const mid=a.addScaledVector(d,.5)
 const rod=shape(p,axle,c,mid.x,mid.y,mid.z,r,d.length(),r)
 rod.quaternion.setFromUnitVectors(up,d.normalize())
}
function disk(p:T.Group,c:number,x:number,y:number,z:number,r:number,w:number){
 shape(p,axle,c,x,y,z,r,w,r).rotation.z=pi/2
}
function lamp(p:T.Group,x:number,y:number,z:number,r:number){
 for(const [h,c,k] of [[0,tyre,1],[.036,steel,.896],[.065,0xffe077,.761]] as const)
  shape(p,axle,c,x,y,z+h,r*k,.07,r*k).rotation.x=pi/2
 oval(p,cream,x,y,z+.097,r*.62,r*.62,r*.19)
}
function profile(p:T.Group,c:number,points:Outline,width:number,x=0){
 cut(p,c,points,width,.018,x).rotation.y=-pi/2
}
function rolling(root:T.Group,kind:Kind,x:number,r:number,z:number,front:boolean,updates:Update[],variant?:LandVariant){
 const fork=group(root,x,r,z),hub=group(fork)
 hub.name=front?'front-wheel':'back-wheel'
 solid(hub,(variant??kind)+'-wheel',p=>{
  if(kind==='bike'){
   for(const [g,c,k] of [[rubber,tyre,1/1.12],[rim,cream,.802]] as const)
    shape(p,g,c,0,0,0,r*k,r*k,r*k*(variant==='mountain-bike'?1.5:variant==='road-bike'?.72:1)).rotation.y=pi/2
   for(let j=0;j<12;j++){
    const a=j*pi/6
    strut(p,steel,[.036*(j%2?1:-1),0,0],[0,r*.81*Math.cos(a),r*.81*Math.sin(a)],.009)
   }
   disk(p,brass,0,0,0,.063,.159)
   box(p,brass,0,.254,0,.048,.09,.039)
  }else{
   const track=kind==='tank',w=track?.329:kind==='car'?.236:.192
   disk(p,tyre,0,0,0,r,w)
   disk(p,track?sage:steel,0,0,0,r*.72,w+.012)
   disk(p,track?forest:tyre,0,0,0,r*.54,w+.022)
   for(let j=0;j<5;j++){
    const a=j*pi*.4
    box(p,track?sage:cream,0,.36*r*Math.cos(a),.36*r*Math.sin(a),w+.032,r*.44,.049).rotation.x=a
   }
   disk(p,brass,0,0,0,r*.234,w+.049)
  }
 })
 updates.push((_,distance,turn)=>{
  hub.rotation.x+=distance*(kind==='tank'?1-Math.sign(x)*.23*turn:1)/r
  if(front&&kind!=='tank')fork.rotation.y=.26*turn
 })
 return fork
}
export {tyre,steel,cream,brass,leather,berry,sea,mint,sage,forest,pi,axle,rim,rubber,box,saddleForm,oval,solid,strut,disk,lamp,profile,rolling}
export type {Kind,Point,Update}
