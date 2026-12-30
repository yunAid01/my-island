import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'
import {railJoiner,hoop,panes} from '../../island-rail/parts.ts'
import {towerShape} from '../../../world/build/works.ts'

const red=0xe8553a,white=0xfff4e6,steel=0x5b6670,stone=0xe2d8c6
type P=readonly [number,number,number]
const up=new T.Vector3(0,1,0),e=new T.Euler(),q=new T.Quaternion()
// A square bar from one point to another, so every brace meets its corner.
export function strut(k:Joiner,c:number,a:P,b:P,w:number){
 const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();e.setFromQuaternion(q.setFromUnitVectors(up,d.normalize()))
 k.box(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,l+w*.5,w,{rx:e.x,ry:e.y,rz:e.z},.03)
}
const {foot,lift,view,viewHalf}=towerShape
// Half width of the frame at a height: wide feet that sweep in, then a slim mast.
const half=(y:number)=>y<view?foot-(foot-1.12)*(1-(1-y/view)**1.75):1.12-.86*((y-view)/(14-view))**.82
const bands=[0,1.75,3.4,4.9,6.3,view-.35],upper=[11,11.75,12.45,13.3,14]
const colour=(i:number)=>i%2?white:red
export function towerModel(){
 const k=railJoiner(919),glow=panes(),root=new T.Group()
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]] as const
 for(const [x,z] of corners){
  k.box(stone,x*foot,-.18,z*foot,1.02,1.16,1.02);k.box(0xcfc3ae,x*foot,.42,z*foot,.8,.1,.8)
 }
 const tier=(a:number,b:number,c:number,w:number,brace:boolean)=>{
  const r=half(a),s=half(b)
  corners.forEach(([x,z],i)=>{
   const [u,v]=corners[(i+1)%4]!,p:P=[x*r,a,z*r],o:P=[x*s,b,z*s],p2:P=[u*r,a,v*r],o2:P=[u*s,b,v*s]
   strut(k,c,p,o,w);strut(k,c,o,o2,w*.72)
   if(brace){strut(k,c,p,o2,w*.42);strut(k,c,p2,o,w*.42)}
   else{ // The great arch between the feet.
    const m=(t:number):P=>{const g=r+(half(a+(b-a)*Math.sin(Math.PI*t))-r)*.96,f=1-2*t;return x===u?[x*g,a+(b-a)*Math.sin(Math.PI*t)**.72,z*g*f]:[x*g*f,a+(b-a)*Math.sin(Math.PI*t)**.72,z*g]}
    for(let j=0;j<10;j++)strut(k,c,m(j/10),m((j+1)/10),w*.5)
   }
  })
 }
 for(let i=0;i<bands.length-1;i++)tier(i?bands[i]!:.4,bands[i+1]!,colour(i),.3-.028*i,i>0)
 // The lift: a glazed shaft from the lawn to the floor of the look-out.
 const shaft=view-.1,r=lift-.06
 k.box(stone,0,.04,0,lift*2+.3,.12,lift*2+.3)
 for(const [x,z] of corners)k.box(white,x*r,shaft/2,z*r,.13,shaft,.13)
 for(let y=1.35;y<shaft;y+=1.3)for(const s of [-1,1]){k.box(white,0,y+1,s*r,r*2,.09,.09);k.box(white,s*r,y+1,0,.09,.09,r*2)}
 for(const s of [-1,1])k.box(0xa9d3dc,s*(r-.02),shaft/2,0,.03,shaft-.1,r*2-.1)
 k.box(0xa9d3dc,0,shaft/2,-(r-.02),r*2-.1,shaft-.1,.03);k.box(0xa9d3dc,0,(shaft+2.2)/2,r-.02,r*2-.1,shaft-2.2,.03)
 k.box(red,0,2.18,r+.01,1.2,.2,.16);for(const s of [-1,1])k.box(0xd7dde0,s*.24,1.1,r+.005,.46,2,.05);k.box(steel,0,1.1,r+.035,.02,2,.02)
 k.box(0xe8b14a,.5,1.15,r+.09,.09,.16,.03)
 // The look-out: floor, glass rail, roof on the four corners of the frame.
 const w=viewHalf*2+.2
 k.box(white,0,view-.14,0,w,.26,w);k.box(red,0,view-.33,0,w-.5,.14,w-.5);k.box(0xd8b98a,0,view-.005,0,w-.16,.03,w-.16)
 for(const [x,z] of corners){k.box(white,x*viewHalf,view+.5,z*viewHalf,.12,1.02,.12);k.box(red,x*1.32,view+1.42,z*1.32,.15,2.86,.15)}
 for(let i=0;i<4;i++)k.within(0,view,0,{ry:i*Math.PI/2},()=>{
  k.box(red,0,.98,viewHalf,w-.1,.09,.12);k.box(0xbfe0e4,0,.5,viewHalf,w-.3,.72,.03)
  for(const x of [-.6,.6])k.box(white,x,.5,viewHalf,.06,.9,.07)
  k.box(white,0,2.76,1.32,2.7,.13,.14)
 })
 k.box(white,0,view+2.91,0,3.5,.16,3.5);k.box(red,0,view+3.03,0,2.9,.12,2.9)
 k.box(white,0,view+1.42,0,lift*1.7,2.84,lift*1.7);k.box(red,0,view+.98,lift*.86,.72,1.86,.04)
 // Two coin telescopes at the rail.
 for(const s of [-1,1]){k.pole(steel,s*1.38,view+.42,1.42,.04,.84);k.box(steel,s*1.38,view+.95,1.42,.16,.15,.34,{rx:-.12})}
 for(let i=0;i<upper.length-1;i++)tier(upper[i]!,upper[i+1]!,colour(i+1),.15-.015*i,true)
 k.box(white,0,12.45,0,1.25,.14,1.25);k.box(red,0,12.72,0,1,.4,1);k.box(white,0,12.98,0,1.2,.12,1.2)
 k.box(white,0,14.02,0,.62,.1,.62);k.pole(red,0,14.45,0,.12,.8);k.pole(white,0,15.05,0,.08,.6);k.pole(red,0,15.5,0,.05,.5);hoop(k,white,0,14.9,0,.17,.025,{rx:Math.PI/2})
 // Night: bulbs up the edges, the look-out's ceiling, and a red beacon.
 for(let i=0;i<bands.length-1;i++)for(const y of [bands[i]!+.55,(bands[i]!+bands[i+1]!)/2+.4])if(y<view-.6)for(const [x,z] of corners){const h=half(y)+.16;glow.box(x*h,y,z*h,.09,.12,.09)}
 for(let i=0;i<4;i++)for(const x of [-.9,0,.9]){const a=i*Math.PI/2;glow.box(x*Math.cos(a)+1.5*Math.sin(a),view+2.8,1.5*Math.cos(a)-x*Math.sin(a),.34,.05,.16,a)}
 glow.box(0,15.82,0,.13,.15,.13)
 const m=k.bake('isle-work-tower',true);root.add(m);glow.light(root,0xffc977,.15,1.5)
 return root
}
