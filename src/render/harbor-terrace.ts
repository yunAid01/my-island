import * as T from 'three'
import {box,group,oval} from './toys.ts'
import {terrace,terraceElevation} from '../world/harbor-terrace.ts'
import {clubGangway} from '../world/watercraft-site.ts'
const ivory=0xf8eed8,limestone=0xe8d8bd,shaded=0xcbb99d,blue=0x3678b6,blueDark=0x285b93
const tint=[0xf6ecd9,0xfff5e5,0xe9dfc9,0xf0e4cf]
const p=terrace
export function westHarborTerrace(port:T.Group){
 const g=group(port);g.name='west-terrace'
 // A robust pier foundation with limestone arch ribs; the water remains below.
 for(const z of [15.05,17.14,19.23])box(g,shaded,-8.42,-1.85,z,.57,3.65,.78)
 for(const z of [15.05,19.23])box(g,shaded,-5.75,-1.68,z,.71,3.32,.73)
 for(const z of [16.10,18.19]){
  for(let i=0;i<=8;i++){
   const a=Math.PI*i/8
   const block=box(g,i%2?ivory:limestone,-8.42,-1.45+.89*Math.sin(a),z+.89*Math.cos(a),.56,.30,.31)
   block.rotation.x=a-Math.PI/2
  }
 }
 box(g,limestone,-8.42,-.42,17.14,.62,1.05,4.88)
 box(g,ivory,-7.1,.28,17.14,3.39,.28,5.18)
 // Real inclined walking surface and flat overlook, no ornamental stairs that
 // don't match the route solver. Tile top centres are sampled from the floor.
 const xRows=14,zRows=10,dx=(p.right-p.left)/xRows,dz=(p.front-p.back)/zRows
 for(let i=0;i<xRows;i++)for(let j=0;j<zRows;j++){
  const x=p.left+dx*(i+.5),z=p.back+dz*(j+.5),h=terraceElevation(x)
  const grade=(terraceElevation(x+dx/2)-terraceElevation(x-dx/2))/dx
  box(g,tint[(i*7+j*3)%4]!,x,h-.085,z,Math.hypot(dx,grade*dx)+.014,.168,dz+.012).rotation.z=Math.atan(grade)
 }
 const rail=(ax:number,az:number,bx:number,bz:number)=>{
  const y0=terraceElevation(ax),y1=terraceElevation(bx),len=Math.hypot(bx-ax,bz-az),n=Math.ceil(len/.7)
  for(let i=0;i<=n;i++){
   const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,h=terraceElevation(x)
   box(g,ivory,x,h+.12,z,.23,.24,.23)
   box(g,blue,x,h+.49,z,.095,.62,.095)
   box(g,blueDark,x,h+.83,z,.17,.10,.17)
  }
  for(const h of [.28,.79]){
   const bar=box(g,blue,(ax+bx)/2,(y0+y1)/2+h,(az+bz)/2,Math.hypot(len,y1-y0),.11,.10)
   bar.rotation.y=-Math.atan2(bz-az,bx-ax);bar.rotation.z=Math.atan2(y1-y0,len)
  }
 }
 rail(-8.66,p.back+.15,-8.66,15.86)
 rail(-8.66,18.43,-8.66,p.front-.12)
 rail(-8.66,p.back+.15,-2.15,p.back+.15)
 rail(-8.66,p.front-.12,clubGangway.left,p.front-.12)
 rail(clubGangway.right,p.front-.12,-2.15,p.front-.12)
 // A low stone overlook marker, planters on the nonwalking railing strip.
 for(const z of [15.05,19.23]){
  const x=-8.63,h=terraceElevation(x)
  box(g,0xc98a66,x,h+.28,z,.40,.52,.40)
  box(g,0x9b644a,x,h+.55,z,.48,.095,.48)
  for(let j=0;j<5;j++){
   const a=j*2.4
   oval(g,0x6a9c67,x+.13*Math.cos(a),h+.66,z+.13*Math.sin(a),.09,.16,.09)
  }
 }
 // Blue-and-white shade pavilion, posts only in the existing edge strip.
 for(const z of [15.05,19.23]){
  box(g,ivory,-8.62,p.rise+1.42,z,.19,2.84,.19)
  box(g,blueDark,-7.53,p.rise+2.35,z,2.25,.11,.13).rotation.z=.34
  box(g,blueDark,-7.58,p.rise+2.67,z,2.18,.13,.14)
 }
 for(let i=0;i<7;i++)box(g,i%2?0x377cb4:0xfff3d7,-7.64,p.rise+2.77,15.35+i*.54,2.15,.16,.56).rotation.z=.06
 box(g,blueDark,-7.64,p.rise+2.67,15.05,2.16,.12,.12)
 box(g,blueDark,-7.64,p.rise+2.67,19.23,2.16,.12,.12)
 return g
}