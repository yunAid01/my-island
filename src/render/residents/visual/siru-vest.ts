import * as T from 'three'
import {siruBody} from './siru-form.ts'

// 시루's own flower quilt, stitched to the measure of the new round body.
const {sin,cos,PI}=Math,tau=2*PI
const milk=0xfff0d3,ink=0x352231
const plum=0x692454,berry=0xaa2853,thread=0xf3aa8a,gold=0xffc04b
const sides=[-1,1] as const
type Row=[number,number,number,number?,number?]
type Point=[number,number,number]
type Pt=(u:number,v:number)=>Point

// Assemble each joint once. The indoor and outdoor dogs share the sculpt and
// cloth, while their walk, head tilt, eyes and tail have independent transforms.
function sculpt(draw:(a:ReturnType<typeof builder>)=>void){
 const a=builder()
 draw(a)
 return a.finish()
}
function builder(){
 const vertices:number[]=[],colors:number[]=[],indices:number[]=[],dye=new T.Color()
 function vertex(p:Point,c:number){
  vertices.push(...p)
  dye.setHex(c);colors.push(dye.r,dye.g,dye.b)
  return vertices.length/3-1
 }
 function patch(nx:number,ny:number,point:Pt,shade:number|((u:number,v:number)=>number)){
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   const u=j/nx,v=i/ny
   const k=vertex(point(u,v),typeof shade==='number'?shade:shade(u,v))
   if(i&&j)indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
  }
 }
 function loft(c:number,rows:Row[],wave=0,n=26){
  patch(n,rows.length-1,(u,v)=>{
   const [y,w,d,z=0,x=0]=rows[Math.round(v*(rows.length-1))]!
   const a=u*tau,f=1+wave*(sin(7*a+11*y)+.58*cos(11*a-16*y))
   return [x+w*f*sin(a),y,z+d*f*cos(a)]
  },c)
 }
 function bead(c:number,x:number,y:number,z:number,w:number,h=w,d=w){
  patch(12,8,(u,v)=>[x+w*sin(tau*u)*sin(PI*v),y-h*cos(PI*v),z+d*cos(tau*u)*sin(PI*v)],c)
 }
 function pipe(c:number,r:number,path:Point[],closed=false){
  const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),closed)
  const tube=new T.TubeGeometry(line,Math.max(8,path.length*2),r,6,closed)
  const points=tube.attributes.position!,offset=vertices.length/3
  for(let i=0;i<points.count;i++)vertex([points.getX(i),points.getY(i),points.getZ(i)],c)
  for(const i of tube.index!.array)indices.push(i+offset)
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
 }
 return {patch,loft,bead,pipe,finish}
}

// How far the round body reaches at a height, looking along one bearing.
const seen=new Map<number,number>()
function waist(a:number,y:number){
 const key=Math.round((a+9)*400)*4096+Math.round(y*1200),old=seen.get(key);if(old!==undefined)return old
 const s=sin(a),c=cos(a);let near=.05,far=.62
 for(let i=0;i<12;i++){const r=(near+far)/2;if(siruBody(r*s,y,r*c)<0)near=r;else far=r}
 seen.set(key,near);return near
}
export function vest(){
 return sculpt(({patch,pipe,bead})=>{
  // The two diagonal rows of stitches pinch the batting at their crossings.
  const puff=(u:number,v:number)=>Math.abs(sin(PI*(8*u+3*v))*sin(PI*(8*u-3*v)))
  const at=(u:number,v:number,pad=0):Point=>{
   const a=u*tau,collar=.09*Math.exp(-a*a*2.63)*v**6,y=.24+.575*v-collar,out=.03+.016*puff(u,v)+pad
   const r=waist(a,y)+out
   return [r*sin(a),y,r*cos(a)]
  }
  patch(112,42,(u,v)=>at(u-.5,v),(u,v)=>{
   const f=puff(u,v)
   return f<.029?0x471a47:f<.174?0x58194c:plum
  })
  for(const v of [.016,.996]){
   pipe(berry,.031,Array.from({length:48},(_,j)=>at(j/48-.5,v,.006)),true)
   pipe(thread,.007,Array.from({length:48},(_,j)=>at(j/48-.5,v>.5?.951:.066,.015)),true)
  }
  // The print follows the curved panels on all four sides, even on the back.
  function leaf(u:number,v:number,r:number,a:number,c:number){
   patch(4,4,(s,t)=>{
    const x=sin(t*PI)*r*(s-.5)*.85,y=t*r
    return at(u+(x*cos(a)-y*sin(a))/2.45,v+(x*sin(a)+y*cos(a))/.683,.009+.013*sin(PI*s)*sin(PI*t))
   },c)
  }
  for(let i=0;i<10;i++)for(let row=0;row<2;row++){
   const u=(i+.5+(row?.081:-.043))/10-.5,v=.273+.393*row+.036*sin(i*3.7+row)
   const radius=.076+.014*cos(i*1.43+row)
   leaf(u,v,.113,2.213+i*1.94,0x70b968)
   leaf(u,v,.111,3.294+i*1.94,0xa6db77)
   for(let j=0;j<5;j++)leaf(u,v,radius,tau*j/5+i*.568,
    [0xff7477,0xffbfd3,0xf55d9e,0xffb653][(i+row+j%2)%4]!)
   const [x,y,z]=at(u,v,.023)
   bead(milk,x,y,z,.021)
  }
  for(const side of sides)pipe(berry,.019,Array.from({length:13},(_,i)=>at(side*.011,.041+i*.075,.012)))
  for(const v of [.158,.398,.636]){
   const [x,y,z]=at(0,v,.035)
   bead(gold,x,y,z,.037,.036,.018)
   for(const side of sides)bead(ink,x+.011*side,y,z+.017,.005)
  }
 })
}
