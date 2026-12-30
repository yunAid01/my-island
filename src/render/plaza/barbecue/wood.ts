import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {bakePaint} from '../../parts/bake-paint.ts'
import {shape} from '../../pets/toys.ts'

export type Point=[number,number,number]
export const oak=0x8b4b32,cider=0xc57339,honey=0xe9a656,gold=0xffbd3f,brass=0xd6a05a,cream=0xfff0cf
export const red=0xda373c,berry=0x9c2437,ink=0x27343b,iron=0x4a555e,steel=0xbac7ca,teal=0x128373
const soft=new RoundedBoxGeometry(1,1,1,1,.09),flat=new T.BoxGeometry()
export const bulb=new T.DodecahedronGeometry(1),bolt=new T.CylinderGeometry(1,1,1,10)
export const pi=Math.PI
export function block(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,Math.min(w,h,d)<.065?flat:soft,c,x,y,z,w,h,d)
}
export function curve(p:T.Group,c:number,r:number,points:Point[]){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 shape(p,new T.TubeGeometry(path,points.length*3,r,6),c,0,0,0)
}
// Pack each rigid assembly once. The animated parts use independent paints.
export function bake(p:T.Group,name:string,glow=false){
 p.updateMatrixWorld()
 const material=glow?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const mesh=new T.Mesh(bakePaint(p),material)
 mesh.name='barbecue-'+name
 mesh.castShadow=mesh.receiveShadow=!glow
 return mesh
}
export const pitX=-1.073,pitZ=.112
