import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {leaf} from '../plaza-gardens/plants.ts'
// Light pieces every plant here is put together from. A petal is twelve
// triangles where a ball is ninety, so a full greenhouse stays cheap to draw.
export type Spot=readonly [x:number,y:number,z:number]
const petalShape=(()=>{
 const rim=[[0,0,0],[-.36,.34,.05],[-.4,.68,.13],[-.17,.96,.2],[.17,.96,.2],[.4,.68,.13],[.36,.34,.05]],mid=[0,.52,-.03]
 const xyz=[...rim.flat(),...mid],n=rim.length,faces:number[]=[]
 for(let i=0;i<n;i++){const j=(i+1)%n;faces.push(n,j,i)}
 const back=faces.map(v=>v+n+1).reverse(),g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([...xyz,...xyz],3));g.setIndex([...faces,...back]);g.computeVertexNormals();return g
})()
/** Grows up from the point, `wide` across and `long` tall, before it is turned. */
export function petal(k:Joiner,c:number,[x,y,z]:Spot,wide:number,long:number,r:{rx?:number,ry?:number,rz?:number}={},tip?:number){
 const g=petalShape.clone();g.scale(wide,long,long)
 const from=new T.Color(c),to=new T.Color(tip??c),d=.299*from.r+.587*from.g+.114*from.b||1,b=.299*to.r+.587*to.g+.114*to.b
 k.put(g,c,x,y,z,r,.04,p=>tip===undefined?.9+.16*p.y/long:1+(b/d-1)*Math.max(0,p.y/long));g.dispose()
}
/** A ring of petals round `at`; tilt 0 stands them up, 1.57 lays them flat. */
export function ring(k:Joiner,c:number,at:Spot,n:number,wide:number,long:number,tilt:number,turn=0,tip?:number){
 for(let i=0;i<n;i++)k.within(at[0],at[1],at[2],{ry:turn+i*Math.PI*2/n},()=>petal(k,c,[0,0,0],wide,long,{rx:tilt},tip))
}
const small=new T.IcosahedronGeometry(1,1),tiny=new T.OctahedronGeometry(1,1)
export function bead(k:Joiner,c:number,[x,y,z]:Spot,r:number,flat=1,fine=false){const g=(fine?small:tiny).clone();g.scale(r,r*flat,r);k.put(g,c,x,y,z);g.dispose()}
export const shade=(c:number,by:number)=>new T.Color(c).multiplyScalar(by).getHex()
export function stem(k:Joiner,c:number,from:Spot,to:Spot,r=.02,bend=.06){
 const mid:Spot=[(from[0]+to[0])/2+bend*(to[2]-from[2]||.5),(from[1]+to[1])/2,(from[2]+to[2])/2-bend*(to[0]-from[0]||.5)]
 k.tube(c,r,[from,mid,to],4)
}
export function tuft(k:Joiner,colors:readonly number[],n:number,long:number,wide:number,lift=1,droop=.35,y=.05){
 for(let i=0;i<n;i++)k.within(0,y,0,{ry:i*2.4+.4},()=>leaf(k,colors[i%colors.length]!,long*(.85+.25*k.roll()),wide,lift,droop))
}
/** Stems at golden angles; `head` dresses the end of each. */
export function sprays(k:Joiner,c:number,n:number,high:number,wide:number,head:(at:Spot,i:number)=>void,r=.02){
 for(let i=0;i<n;i++){
  const a=i*2.4+.5,q=i?wide*(.62+.38*(i%3)/2):0,at:Spot=[q*Math.cos(a),high*(i?.7+.13*((i*2)%3):1),q*Math.sin(a)]
  stem(k,c,[at[0]*.15,.03,at[2]*.15],at,r);head(at,i)
 }
}
export function mound(k:Joiner,r:number,soil=0x7a5a43){
 const g=new T.SphereGeometry(1,14,5,0,Math.PI*2,0,Math.PI/2);g.scale(r,.09,r);k.put(g,soil,0,0,0,undefined,.05,p=>.88+.25*p.y/.09);g.dispose()
 for(let i=0;i<5;i++)bead(k,shade(soil,i%2?1.2:.85),[r*.75*Math.cos(i*2.4),.045,r*.75*Math.sin(i*2.4)],.04,.7)
}
/** A trunk with boughs; returns the place of every bough end. */
export function trunk(k:Joiner,c:number,high:number,n:number,wide:number,r=.075,lean=0):Spot[]{
 k.tube(c,r,[[0,0,0],[lean*.2,high*.45,.03],[lean*.6,high*.8,0]],7)
 for(let i=0;i<4;i++)k.tube(c,r*.5,[[0,.13,0],[.1*Math.cos(i*1.7),.06,.1*Math.sin(i*1.7)],[.2*Math.cos(i*1.7),.015,.2*Math.sin(i*1.7)]],4)
 return Array.from({length:n},(_,i)=>{
  const a=i*2.4,q=i?wide*(.7+.3*(i%2)):0,end:Spot=[lean+q*Math.cos(a),high*(i?.86+.1*(i%3):1.14),q*Math.sin(a)]
  k.tube(c,r*.5,[[lean*.5,high*.68,0],[(lean*.5+end[0])/2,(high*.7+end[1])/2+.02,end[2]*.55],end],5);return end
 })
}
