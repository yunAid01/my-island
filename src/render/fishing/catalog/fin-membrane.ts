import * as T from 'three'
import { type Livery } from './fish-livery.ts'
const {sin,cos,PI}=Math
const tau=2*PI
const V=(x:number,y:number,z=0)=>new T.Vector3(x,y,z)
const ink=new T.Color(0x14213b),cream=new T.Color(0xfff4cd),white=new T.Color(0xfffdf1)
const cherry=new T.Color(0xe45a50)

// A sheet may be folded, scalloped or rolled into a tube. Baking the colours
// into the vertices lets each articulated subassembly draw as a single mesh.
class Parts {
 private pos:number[]=[]
 private colors:number[]=[]
 private faces:number[]=[]
 sheet(cols:number,rows:number,at:(u:number,v:number)=>T.Vector3,dye:(u:number,v:number)=>T.Color){
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows
   const p=at(u,v),c=dye(u,v)
   const b=this.pos.length/3,a=b-cols-1
   this.pos.push(p.x,p.y,p.z)
   this.colors.push(c.r,c.g,c.b)
   if(i&&j)this.faces.push(a-1,b-1,b,a-1,b,a)
  }
 }
 bead(c:T.Color,o:T.Vector3,x:number,y:number=x,z:number=x,segments=10){
  this.sheet(segments,6,(u,v)=>{
   const a=u*tau,b=PI*(v-.5)
   return V(cos(a)*x*cos(b),y*sin(b),sin(a)*z*cos(b)).add(o)
  },()=>c)
 }
 filament(c:T.Color,width:number,path:T.Vector3[],taper=.4){
  const curve=new T.CatmullRomCurve3(path)
  const segments=(path.length-1)*3
  const frames=curve.computeFrenetFrames(segments,false)
  this.sheet(5,segments,(u,v)=>{
   const i=Math.round(v*segments),r=width*(1+(taper-1)*v)
   return curve.getPoint(v).addScaledVector(frames.normals[i]!,cos(u*tau)*r)
    .addScaledVector(frames.binormals[i]!,sin(u*tau)*r)
  },()=>c)
 }
 build(){
  if(!this.faces.length)return null
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
  geo.setIndex(this.faces)
  geo.computeVertexNormals()
  return geo
 }
}

function membrane(parts:Parts,p:Livery,rays:number,at:(u:number,v:number,ridge:number)=>T.Vector3){
 const {base,fin,pearl}=p
 const tip=pearl.clone().lerp(white,.25),rib=fin.clone().lerp(ink,.32)
 const web=new T.Color()
 parts.sheet(rays*3,8,(u,v)=>at(u,v,cos(tau*rays*u)),(u,v)=>{
  web.copy(base).lerp(fin,.42+.58*v)
  if(v>=.99)return tip
  if(v===.75)web.lerp(pearl,.59)
  return cos(tau*rays*u)>.95?web.lerp(rib,.5):web
 })
}

export {tau,V,ink,cream,white,cherry,Parts,membrane}
