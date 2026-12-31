import * as T from 'three'
import {oval,shape} from '../pets/toys.ts'

// What makes each island's hammer its own: the middle of the head, its colours
// and the bits that fly. Every head keeps the toy's bellows on both ends.
export type Look={pole:number,band:number,knob:number,caps:readonly [number,number,number],air:number,puff:number,spike:readonly [number,number],
 middle:(head:T.Group)=>void,bit:(ring:T.Group,i:number)=>T.Object3D,
 /** Its bits circle the head from the first turn, not only once it has grown. */
 early?:true,grip?:(handle:T.Group)=>void}
export const cream=0xfff4ce,gold=0xffc633,white=0xffffff
/** Half the head's length, from its middle to either bellows cap. */
export const headHalf=.54

// Thick five-point stars remain legible at the island camera distance.
function starForm(){
 const outline=new T.Shape()
 for(let i=0;i<10;i++){
  const a=Math.PI/2+i*Math.PI/5,r=i%2?.072:.17
  if(i===0)outline.moveTo(Math.cos(a)*r,Math.sin(a)*r)
  else outline.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:.035,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,steps:1})
}
let made:{star:T.BufferGeometry,cone:T.BufferGeometry,ring:T.BufferGeometry,rock:T.BufferGeometry,prism:T.BufferGeometry,gem:T.BufferGeometry,drum:T.BufferGeometry}|undefined
export const forms=()=>made??={star:starForm(),cone:new T.ConeGeometry(.13,.62,6),ring:new T.TorusGeometry(1,.07,6,36),
 rock:new T.IcosahedronGeometry(1,1),prism:new T.CylinderGeometry(1,1,1,6),
 gem:new T.IcosahedronGeometry(1,0),drum:new T.CylinderGeometry(1,1,1,20)}

export const sides=[-1,1] as const
export const cone=(p:T.Object3D,c:number,x:number,y:number,z:number,r:number,h:number,rx=0,rz=0)=>{
 const m=shape(p,forms().cone,c,x,y,z,r/.13,h/.62,r/.13);m.rotation.set(rx,0,rz);return m
}
export const star=(p:T.Object3D,c:number,x:number,y:number,z:number,s=1)=>shape(p,forms().star,c,x,y,z,s,s,1)
// A band round the head or, turned, round the handle.
export const hoop=(p:T.Object3D,c:number,y:number,z:number,r:number,upright=false)=>{const m=shape(p,forms().ring,c,0,y,z,r,r,r);if(upright)m.rotation.x=Math.PI/2;return m}
/** Five petals round a yellow heart, facing along (x,y,z) as seen from the middle. */
export function flower(p:T.Object3D,c:number,x:number,y:number,z:number,s=1){
 const g=new T.Group();g.position.set(x,y,z);g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(x,y,z).normalize());p.add(g)
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(g,c,.062*s*Math.sin(a),.062*s*Math.cos(a),0,.052*s,.052*s,.022*s)}
 oval(g,0xffd257,0,0,.014*s,.03*s,.03*s,.024*s)
 return g
}
