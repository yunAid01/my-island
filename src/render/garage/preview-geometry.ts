import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {shape,group} from '../pets/toys.ts'
import {bakePaint} from '../parts/bake-paint.ts'
export {T,group}
export const warm=0xfff3db,ink=0x343345,chrome=0x9ab1bc,glass=0x7299a6,wood=0xa96549,brass=0xf1c269
const rounded=new RoundedBoxGeometry(1,1,1,2,.15),ball=new T.SphereGeometry(1,20,12)
const tube=new T.CylinderGeometry(1,1,1,18),tire=new T.TorusGeometry(1,.18,8,28),rimRing=new T.TorusGeometry(1,.055,6,24)
const spoke=new T.BoxGeometry(1,1,1),cap=new T.SphereGeometry(1,12,8)
export const box=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(p,rounded,c,x,y,z,w,h,d)
export const oval=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h=w,d=w)=>shape(p,ball,c,x,y,z,w,h,d)
export function pole(p:T.Object3D,c:number,x:number,y:number,z:number,r:number=1,h=1){
 return shape(p,tube,c,x,y,z,r,h,r)
}
export function strut(p:T.Object3D,c:number,a:[number,number,number],b:[number,number,number],r:number){
 const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start),m=start.clone().addScaledVector(delta,.5)
 const mesh=pole(p,c,m.x,m.y,m.z,r,delta.length())
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 return mesh
}
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.67})
export function solid(parent:T.Group,name:string,build:(p:T.Group)=>void){
 const parts=new T.Group();build(parts);parts.updateMatrixWorld(true)
 const mesh=new T.Mesh(bakePaint(parts),paint)
 mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh
}
export type PreviewRig={root:T.Group,move:(t:number,distance:number,steer:number,active:boolean)=>void}
export function wheel(parent:T.Group,x:number,y:number,z:number,r:number,width:number){
 const rig=group(parent,x,y,z);rig.rotation.y=Math.PI/2;rig.name='rolling-wheel'
 solid(rig,'wheel-rim-tire',p=>{
  shape(p,tire,ink,0,0,0,r/1.18,r/1.18,width/.36)
  for(const s of [-1,1]){
   const hub=pole(p,chrome,0,0,s*width*.31,r*.33,width*.19);hub.rotation.x=Math.PI/2
   if(width<.17)shape(p,rimRing,chrome,0,0,s*width*.28,r*.73,r*.73,Math.max(.22,width*4))
   else{const rim=pole(p,0x819aa2,0,0,s*width*.24,r*.76,width*.17);rim.rotation.x=Math.PI/2}
   for(let i=0;i<6;i++){const a=i*Math.PI/3;const sp=shape(p,spoke,warm,Math.sin(a)*r*.39,Math.cos(a)*r*.39,s*width*.35,r*(width<.17?.026:.09),r*.67,.025);sp.rotation.z=-a}
   shape(p,cap,ink,0,0,s*width*.43,r*.12,r*.12,.022)
  }
 })
 return rig
}
export function finishRig(root:T.Group,move:PreviewRig['move']):PreviewRig{
 root.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true}})
 move(0,0,0,false);return {root,move}
}
