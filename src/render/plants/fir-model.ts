import * as T from 'three'
import {railJoiner,turned} from '../island-rail/parts.ts'

type Point=readonly [number,number,number]
// Each tier reuses this local branch. Tapered lateral shoots droop beneath a
// separate snow ridge, with the youngest needles peeking past the snow line.
let bough:T.BufferGeometry|undefined
export function firBough(){
 if(bough)return bough
 const xyz:number[]=[],rgb:number[]=[],indices:number[]=[]
 function shoot(start:Point,end:Point,width:number,depth:number,c:number,snow=false){
  const [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z
  const tint=new T.Color(c),n=snow?6:5
  function point(t:number,u:number,v:number){
   const sag=t*(1-t)
   xyz.push(x+dx*t+width*u,y+dy*t+depth*v-sag*depth*1.38,z+dz*t-u*dx*.08)
   const f=snow?.82+.14*v+.08*t:.58+.47*t+.19*v
   rgb.push(tint.r*f,tint.g*f,tint.b*(f+.07*(1-v)))
  }
  const first=xyz.length/3
  point(0,0,0)
  const profile:Point2[]=snow?[[.22,.64],[.61,1],[.88,.83]]:[[.32,.95],[.69,.76]]
  for(const [t,w] of profile){
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n+Math.PI/2
    point(t,Math.cos(a)*w,Math.sin(a)*w)
   }
  }
  const last=xyz.length/3
  point(1,0,0)
  for(let i=0;i<n;i++){
   const a=first+1+i,b=first+1+(i+1)%n
   indices.push(first,b,a)
   for(let j=0;j<profile.length-1;j++){
    const l=a+j*n,r=b+j*n
    indices.push(l,r,l+n,r,r+n,l+n)
   }
   const end=(profile.length-1)*n
   indices.push(a+end,b+end,last)
  }
 }
 shoot([0,1.36,-.02],[0,.045,1.036],.54,.244,0x13644d)
 shoot([0,1.405,.01],[.04,.18,.98],.59,.187,0xfff9ed,true)
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const t=i/4,x=(.55+.45*Math.sin(t*2.31))*side,z=.54+.41*t+.014*side
   const y=.53-.54*t+.025*side,w=.36-.07*t
   const origin:Point=[side*.068,1.24-.77*t,.064+.56*t]
   shoot(origin,[x,y,z],w,.173-.042*t,i%2?0x257f56:0x1a7454)
   if(i===1||i===3)shoot([origin[0],origin[1]+.09,origin[2]],[x*.93,y+.112,z-.036],w*1.16,.112,0xeef8fc,true)
   if(i>=2){
    const start:Point=[x*.45,y+.16,z-.13]
    shoot(start,[x*1.02,y-.075,z+.055],.15,.056,0x257a5a)
   }
  }
  shoot([side*.065,.41,.69],[side*.44,-.033,1.002],.24,.109,0x328a5f)
 }
 bough=new T.BufferGeometry()
 bough.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 bough.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 bough.setIndex(indices)
 bough.computeVertexNormals()
 return bough
}
type Point2=[number,number]

export function treeGrate(material:T.MeshStandardMaterial){
 const k=railJoiner(207)
 turned(k,0x654735,0,0,0,[[.93,.024],[.91,.085],[.58,.085],[.58,.024]],32)
 turned(k,0x28594b,0,0,0,[[.66,.085],[.65,.128],[.62,.128],[.58,.085]],32)
 turned(k,0xd7a059,0,0,0,[[.93,.024],[.92,.123],[.89,.123],[.87,.085]],32)
 for(let i=0;i<24;i++)k.within(0,0,0,{ry:i*Math.PI/12},()=>{
  k.box(0x2f6356,0,.099,.764,.084,.037,.233)
 })
 const grate=k.bake('fir-footing')
 grate.material=material
 return grate
}

// A camera-facing falloff disc uses two rings and a centre, instead of
// bright, hard-edged solid spheres around every bulb.
export function softHalo(){
 const points=[0,0,0],tints=[1,1,1],faces:number[]=[]
 for(const r of [.45,1]){
  const shade=r===1?0:.43
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   points.push(r*Math.cos(a),r*Math.sin(a),0)
   tints.push(shade,shade,shade)
  }
 }
 for(let i=0;i<12;i++){
  const a=i+1,b=1+(i+1)%12
  faces.push(0,a,b,a,a+12,b,b,a+12,b+12)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.setIndex(faces)
 return g
}

export function bulbGlass(){
 const g=new T.SphereGeometry(1,9,6),p=g.attributes.position!,rgb:number[]=[]
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),sparkle=Math.max(0,p.getZ(i)*.74+y*.64-.68)*1.7
  const t=.76+.23*y+sparkle
  rgb.push(t,t,t)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
