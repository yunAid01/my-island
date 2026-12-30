import * as T from 'three'
import {shape} from '../../pets/toys.ts'
import type {Shell} from './surface.ts'

type Line=readonly (readonly [number,number])[]
type Drawn=readonly Line[]
// The mark traced from the supplied product art, in thousandths of its width.
const outlines=[
 [[-499,206],[325,237],[280,142],[236,140],[62,-227],[27,-250],[-7,-244],[-36,-198],[136,131],[-413,117]],
 [[-345,69],[91,92],[50,14],[-293,2]],
 [[-230,-49],[39,-32],[-1,-107],[-184,-115]],
 [[303,163],[389,245],[501,248],[303,-227],[268,-250],[228,-238],[207,-204],[360,140],[308,137]]
] as const
// Slice the flat outline into narrow columns so that it bends with the chest.
export function sliced(shapes:readonly Drawn[]){
 const flat:number[]=[]
 for(const drawn of shapes){
  // The outline first, then its holes.
  const lines=drawn.map(line=>line.map(([x,y])=>new T.Vector2(x/1000,y/1000))),points=lines.flat()
  for(const face of T.ShapeUtils.triangulateShape(lines[0]!,lines.slice(1))){
   const [a,b,c]=face.map(i=>points[i]!) as [T.Vector2,T.Vector2,T.Vector2],turn=b.clone().sub(a).cross(c.clone().sub(a))
   flat.push(...(turn>0?[a,b,c]:[a,c,b]).flatMap(q=>[q.x,q.y]))
  }
 }
 let faces:number[][]=[]
 for(let i=0;i<flat.length;i+=6)faces.push(flat.slice(i,i+6))
 const long=(f:number[],i:number)=>Math.hypot(f[2*i]!-f[(2*i+2)%6]!,f[2*i+1]!-f[(2*i+3)%6]!)
 for(let again=true;again;){
  again=false
  faces=faces.flatMap(f=>{
   const i=[0,1,2].reduce((m,k)=>long(f,k)>long(f,m)?k:m,0)
   if(long(f,i)<.17)return [f]
   again=true
   const [a,b,c]=[i,(i+1)%3,(i+2)%3].map(k=>[f[2*k]!,f[2*k+1]!]) as [number[],number[],number[]],m=[(a[0]!+b[0]!)/2,(a[1]!+b[1]!)/2]
   return [[...a,...m,...c],[...m,...b,...c]]
  })
 }
 return faces
}
// Printed a hair above the cloth: a wearer's left chest, or a pet's front and back.
export const t1Mark=(p:T.Object3D,s:Pick<Shell,'at'>,color:number,x:number,y:number,width:number,lift=.007)=>print(p,s,sliced(outlines.map(line=>[line])),color,x,y,width,lift)
export function print(p:T.Object3D,s:Pick<Shell,'at'>,faces:number[][],color:number,x:number,y:number,width:number,lift=.007){
 const pos:number[]=[],spot=(u:number,v:number)=>{
  let a=x-width/2<0?-Math.PI/2:0,b=Math.PI/2
  for(let i=0;i<19;i++){const m=(a+b)/2;if(s.at(m,v).x<u)a=m;else b=m}
  return s.at(a,v,lift)
 }
 for(const f of faces)for(let i=0;i<3;i++)spot(x+f[2*i]!*width,y+f[2*i+1]!*width).toArray(pos,pos.length)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 return shape(p,g,color,0,0,0)
}
