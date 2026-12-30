import * as T from 'three'
import {shape} from '../../pets/toys.ts'

// One smooth cloth shell described by its silhouette. `a` runs round the body
// (0 front, a quarter turn towards the wearer's left), `y` is the height.
// Panels, trims and prints are all drafted on the same shell, so a colour seam
// is a real seam and nothing hovers over or sinks into the cloth.
export type Rows=readonly (readonly [y:number,r:number])[]
export type Spot=readonly [a:number,y:number]
export type Shell={at:(a:number,y:number,lift?:number)=>T.Vector3,low:number,high:number}
const bent=(v:number,p:number)=>Math.sign(v)*Math.abs(v)**p

export function clothShell(rows:Rows,depth:number,square=.88,wrinkle=(_a:number,_y:number)=>0):Shell{
 const low=rows[0]![0],high=rows.at(-1)![0]
 // Monotone cubic between rows: no kinks and no overshoot past a drafted row.
 const slope=rows.map((_,i)=>{
  if(!i||i===rows.length-1)return 0
  const [y0,r0]=rows[i-1]!,[y1,r1]=rows[i]!,[y2,r2]=rows[i+1]!,p=(r1-r0)/(y1-y0),q=(r2-r1)/(y2-y1)
  return p*q<=0?0:2*p*q/(p+q)
 })
 slope[0]=(rows[1]![1]-rows[0]![1])/(rows[1]![0]-low)
 slope[rows.length-1]=(rows.at(-1)![1]-rows.at(-2)![1])/(high-rows.at(-2)![0])
 const radius=(y:number)=>{
  let i=1
  while(i<rows.length-1&&y>rows[i]![0])i++
  const [a,p]=rows[i-1]!,[b,q]=rows[i]!,h=b-a,t=T.MathUtils.clamp((y-a)/h,0,1),u=1-t
  return p*(1+2*t)*u*u+q*(3-2*t)*t*t+h*(slope[i-1]!*t*u*u-slope[i]!*u*t*t)
 }
 const raw=(a:number,y:number)=>{
  const r=radius(y)*(1+wrinkle(a,y))
  return new T.Vector3(r*bent(Math.sin(a),square),y,r*depth*bent(Math.cos(a),square))
 }
 const at=(a:number,y:number,lift=0)=>{
  const p=raw(a,y)
  return lift?p.addScaledVector(normal(a,y),lift):p
 }
 const normal=(a:number,y:number)=>{
  const e=.012,y0=Math.max(low,y-e),y1=Math.min(high,y+e)
  return raw(a+e,y).sub(raw(a-e,y)).cross(raw(a,y1).sub(raw(a,y0))).normalize()
 }
 return {at,low,high}
}

// A panel between two edges. Edges may curve; the grid follows the shell.
export function panel(p:T.Object3D,s:Shell,color:number,left:(u:number)=>Spot,right:(u:number)=>Spot,nu:number,nv:number,lift=0){
 const pos:number[]=[],normals:number[]=[],index:number[]=[],e=.004
 for(let i=0;i<=nu;i++){
  const [a0,y0]=left(i/nu),[a1,y1]=right(i/nu)
  for(let j=0;j<=nv;j++){
   const a=a0+(a1-a0)*j/nv,y=y0+(y1-y0)*j/nv,o=s.at(a,y,lift);o.toArray(pos,pos.length)
   const side=s.at(a+e,y).sub(s.at(a-e,y)),up=s.at(a,Math.min(s.high,y+e)).sub(s.at(a,Math.max(s.low,y-e)))
   side.cross(up).normalize().toArray(normals,normals.length)
   if(i&&j){const k=i*(nv+1)+j,b=k-nv-1;index.push(b-1,b,k-1,k-1,b,k)}
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(index)
 return shape(p,g,color,0,0,0)
}
// The whole way round in vertical panels. Each seam is a height-to-angle line
// and the last panel closes on the first.
export function panels(p:T.Object3D,s:Shell,seams:readonly ((y:number)=>number)[],colors:readonly number[],nu:number,nv=5){
 seams.forEach((seam,i)=>{
  const next=seams[i+1]??((y:number)=>seams[0]!(y)+2*Math.PI),h=(u:number)=>s.low+(s.high-s.low)*u
  panel(p,s,colors[i]!,u=>[seam(h(u)),h(u)],u=>[next(h(u)),h(u)],nu,nv)
 })
}
export const plain=(p:T.Object3D,s:Shell,color:number,nu=14)=>panels(p,s,[0,1,2,3].map(i=>()=>i*Math.PI/2),[color,color,color,color],nu,9)

// Corded trim half sunk into the cloth, along straight runs between spots.
export function cord(p:T.Object3D,s:Shell,color:number,r:number,spots:readonly Spot[],steps=6,closed=false){
 const line:T.Vector3[]=[]
 spots.forEach(([a,y],i)=>{
  const next=spots[i+1]
  if(!next){line.push(s.at(a,y));return}
  for(let j=0;j<steps;j++)line.push(s.at(a+(next[0]-a)*j/steps,y+(next[1]-y)*j/steps))
 })
 return shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(line,closed),line.length*2,r,6,closed),color,0,0,0)
}
export const hoop=(p:T.Object3D,s:Shell,color:number,r:number,y:number,lift=0)=>
 shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:28},(_,i)=>s.at(i*Math.PI/14,y,lift)),true),42,r,7,true),color,0,0,0)

// A knitted rib tube: neck, cuff or hem.
export function rib(p:T.Object3D,color:number,rows:Rows,depth:number,ribs:number,relief=.022){
 return panels(p,clothShell(rows,depth,.94,a=>relief*Math.cos(ribs*a)),[0,1,2,3].map(i=>()=>i*Math.PI/2),[color,color,color,color],8,ribs)
}
// Close the hem so that nobody looks up into an empty coat.
export function lid(p:T.Object3D,s:Shell,color:number){
 const n=28,g=new T.BufferGeometry(),pos=[0,s.low,0],index:number[]=[]
 for(let i=0;i<n;i++){s.at(i*2*Math.PI/n,s.low).toArray(pos,pos.length);index.push(0,(i+1)%n+1,i+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals()
 shape(p,g,color,0,0,0)
}
