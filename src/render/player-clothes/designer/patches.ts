import * as T from 'three'
import {shape} from '../../pets/toys.ts'
import {type Shell,type Spot} from './surface.ts'

// Sewn-on shapes that follow the cloth: padded felt, short lines and hand stitching.
/** Lays a drawing on the front of a shell: x to the wearer's left, y up. */
export type Place=(x:number,y:number,lift?:number)=>T.Vector3
export const spotOn=(s:Shell,x:number,y:number):Spot=>{
 let a=0,b=Math.PI/2
 for(let i=0;i<18;i++){const m=(a+b)/2;if(s.at(m,y).x<Math.abs(x))a=m;else b=m}
 return [Math.sign(x)*a,y]
}
export const placeOn=(s:Shell):Place=>(x,y,lift=0)=>s.at(...spotOn(s,x,y),lift)

/** A cushion: outline by angle around a centre, flat on the cloth at its edge. */
export function puff(p:T.Object3D,place:Place,color:number,outline:(a:number)=>readonly [number,number],height:number,base=.002,n=28){
 const rings=[0,.45,.75,.92,1],pos:number[]=[],index:number[]=[]
 const middle=Array.from({length:n},(_,i)=>outline(i*2*Math.PI/n)).reduce(([x,y],[u,v])=>[x+u/n,y+v/n],[0,0] as readonly [number,number])
 rings.forEach((r,i)=>{for(let j=0;j<n;j++){
  const [x,y]=outline(j*2*Math.PI/n)
  place(middle[0]+(x-middle[0])*r,middle[1]+(y-middle[1])*r,base+height*Math.sqrt(1-r**4)).toArray(pos,pos.length)
  if(i){const k=i*n+j,l=i*n+(j+1)%n;index.push(k-n,k,l-n,k,l,l-n)}
 }})
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 return shape(p,g,color,0,0,0)
}
export const round=(x:number,y:number,r:number,tall=r)=>(a:number)=>[x+r*Math.cos(a),y+tall*Math.sin(a)] as const
/** Running stitch: short threads with gaps between them. */
export function stitches(p:T.Object3D,s:Shell,color:number,path:(u:number)=>Spot,count:number,r=.0055){
 for(let i=0;i<count;i++){
  const line=new T.CatmullRomCurve3([.2,.5,.8].map(u=>s.at(...path((i+u)/count))))
  shape(p,new T.TubeGeometry(line,2,r,5),color,0,0,0)
 }
}
/** A padded tube through points of a drawing, for brows. */
export function bar(p:T.Object3D,place:Place,color:number,r:number,from:readonly [number,number],to:readonly [number,number]){
 const ends=[from,[(from[0]+to[0])/2,(from[1]+to[1])/2],to].map(([x,y])=>place(x!,y!,r*.6))
 shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(ends),6,r,6),color,0,0,0)
 for(const end of [ends[0]!,ends[2]!])shape(p,new T.SphereGeometry(r,8,6),color,end.x,end.y,end.z)
}
/** The bright-eyed face: three lights in each eye and brows that lean inwards. */
export function brightEyes(p:T.Object3D,place:Place,x:number,y:number,r:number,apart:number){
 const ink=0x29272b,light=0xfffdf8
 for(const k of [-1,1]){
  const at=x+k*apart
  puff(p,place,ink,round(at,y,r,r*1.04),r*.17,r*.05,24)
  for(const [u,v,w] of [[.05,.48,.33],[-.42,-.34,.25],[.46,-.26,.2]] as const)puff(p,place,light,round(at+u*r,y+v*r,w*r),r*.1,r*.15,12)
  bar(p,place,ink,r*.095,[at+k*r*.42,y+r*1.72],[at-k*r*.42,y+r*1.18])
 }
}
