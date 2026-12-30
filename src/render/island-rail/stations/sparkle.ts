import * as T from 'three'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {brass,cream,darkOak,disc,hoop,iron,oak,panes,turned} from '../parts.ts'
import {bench,clock,platform,type Look} from './platform.ts'

// 반짝돌역: a miners' cabin built where a seam of crystal broke the surface.
// The seam still grows through one end of the house.
const look:Look={deck:0xbfa07c,edge:0xe5dccb,post:0x5a4a78,cap:0x46a59c,sign:['#f5efff','#7a5fb0','#4a3a6c']}
const gems=[0x8d6fd1,0x54b8c4,0xe884b4,0x6d8fe0,0xb394ea]
function crystal(k:Joiner,x:number,y:number,z:number,r:number,h:number,c:number,lean:{rx?:number,ry?:number,rz?:number}={}){
 // Six flat faces and an off-centre point, never a smooth cone.
 const ring=(q:number,yy:number,dx=0)=>Array.from({length:6},(_,i)=>{const a=i*Math.PI/3,w=i%2?.86:1.08;return [Math.cos(a)*q*w+dx,yy,Math.sin(a)*q*w] as const})
 const low=ring(r*.82,0),mid=ring(r,h*.68),tip=[r*.22,h,r*.12] as const,p:number[]=[]
 for(let i=0;i<6;i++){const j=(i+1)%6;for(const q of [low[i]!,mid[i]!,low[j]!,low[j]!,mid[i]!,mid[j]!,mid[i]!,tip,mid[j]!])p.push(...q)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 k.put(g,c,x,y,z,lean,.05,(v,n)=>.86+.34*Math.max(0,v.y/h)+.16*n.x);g.dispose()
}
function cluster(k:Joiner,x:number,z:number,size:number,n:number,from=0){
 for(let i=0;i<n;i++){const a=i*2.4+from,d=i?size*(.26+.055*i):0,h=size*(i?1.05-.075*i+.25*k.roll():1.75);crystal(k,x+Math.cos(a)*d,-.1,z+Math.sin(a)*d,size*(i?.17+.05*k.roll():.27),h,gems[(i+Math.floor(from))%5]!,{rz:-Math.cos(a)*(i?.36:.05),rx:Math.sin(a)*(i?.36:.05),ry:a})}
}
export const sparkleStation=()=>platform(229,'반짝돌역','주머니를 비우고 내리세요',11,look,3.75,({k,glow,root})=>{
 const shine=panes()
 k.within(-1.2,0,-3.3,{},()=>{
  // Round logs on a rubble footing, with sawn ends crossing at the corners.
  k.stones(0xb3a595,0,0,0,4.1,.42,2.6,2,.42);k.within(0,.4,0,{},()=>k.logs(0xa9774c,0xe2bd8a,0,5,.17,1.85,1.12))
  k.box(0x6d452f,0,1.25,0,3.6,1.7,2.1)
  const front=1.3
  k.within(-.75,.42,front,{},()=>{k.box(darkOak,0,.76,-.04,.98,1.6,.12);for(let i=0;i<4;i++)k.box(i%2?0x54a79e:0x4b9a92,(i-1.5)*.2,.74,.045,.185,1.46,.05,undefined,.05);for(const y of [.32,1.16])k.box(iron,0,y,.08,.76,.07,.02);k.ball(brass,.28,.72,.11,.045)})
  for(const x of [.72])k.within(x,1.38,front,{},()=>{k.box(cream,0,0,0,1.24,.92,.14);k.box(0x4a3a6c,0,0,.04,1.04,.74,.1);for(const s of [-1,1])k.box(cream,s*.0+0,s*.0,.1,.05,.72,.03);k.box(cream,0,0,.1,1.02,.05,.03);k.box(oak,0,-.52,.12,1.4,.08,.3);for(const s of [-1,1])k.within(s*.8,0,.07,{},()=>{k.box(0x54a79e,0,0,0,.32,.92,.05);for(const y of [-.25,0,.25])crystal(k,0,y-.07,.03,.06,.15,gems[(y*4+3)|0]!)})})
  glow.box(-1.2+.72,1.38,-3.3+front+.095,1.0,.7,.01)
  const line=slope(1.95,1.42,6,.25);k.gable({line,y:2.22,half:2.35,fill:0xc99a68,wall:1.95,trim:0x5a4a78,colors:[0x46a59c,0x5cbcae,0x3b8f92,0x7a78c0],tile:'square',step:.33,turn:true})
  // A small gabled porch carries the clock, ringed with cut stones.
  k.within(-.75,2.66,1.42,{},()=>{k.box(0xc99a68,0,.24,-.5,1.02,1.05,.92);for(const s of [-1,1]){k.box(0x5a4a78,s*.5,.24,-.02,.09,1.06,.09);k.within(0,.98,-.5,{rz:-s*.62},()=>{k.box(0x46a59c,s*.36,0,0,.86,.08,1.2);k.box(0x5a4a78,s*.36,-.01,.58,.88,.13,.07)})}
   disc(k,cream,0,.28,0,.46,.1);clock(k,0,.28,.06,.34,brass);for(let i=0;i<8;i++){const a=i*Math.PI/4;crystal(k,Math.cos(a)*.46,.28+Math.sin(a)*.46,.03,.05,.24,gems[i%5]!,{rz:a-Math.PI/2})}})
 })
 // The seam breaks out beside the cabin and lights up after dark.
 cluster(k,1.65,-3.75,1.05,9);cluster(k,-3.75,-4.2,.62,7,2);cluster(k,5.05,-4.25,.5,6,1)
 for(const [x,z,h] of [[1.32,-3.05,.34],[2.2,-3.2,.42],[1.78,-2.98,.26]] as const)shine.add(new T.ConeGeometry(.085,h,6),x,h/2,z)
 shine.light(root,0xc6a4ff,.35,1.3)
 // A retired ore tub, heaped with the day's finds, on its own bit of rail.
 k.within(3.45,0,-3.45,{ry:-.22},()=>{
  for(const s of [-1,1]){k.box(iron,0,.05,s*.3,1.7,.06,.06);for(const e of [-1,1]){turned(k,iron,e*.36,.22,s*.3,[[0,-.04],[.15,-.04],[.17,-.02],[.17,.02],[.13,.04],[0,.04]],18,{rx:Math.PI/2});k.pole(brass,e*.36,.22,s*.35,.04,.03,{rx:Math.PI/2})}}
  for(let i=0;i<3;i++)k.box(darkOak,(i-1)*.62,.015,0,.14,.05,.95)
  const tub=new T.Shape();tub.moveTo(-.52,0);tub.lineTo(-.72,.62);tub.lineTo(.72,.62);tub.lineTo(.52,0);tub.closePath();const g=new T.ExtrudeGeometry(tub,{depth:.78,bevelEnabled:false});k.put(g,0x7c6a5c,0,.34,-.39);g.dispose()
  for(const s of [-1,1]){k.box(iron,0,.94,s*.4,1.5,.07,.06);for(const x of [-.42,0,.42])k.box(iron,x,.64,s*.405,.06,.58,.03,{rz:-x*.3})};for(const s of [-1,1])k.box(iron,s*.72,.94,0,.07,.07,.84)
  for(let i=0;i<17;i++){const x=(k.roll()-.5)*1.15,z=(k.roll()-.5)*.55;crystal(k,x,.88+.12*(1-Math.abs(x)),z,.09+.05*k.roll(),.26+.2*k.roll(),gems[i%5]!,{rx:(k.roll()-.5)*1.7,rz:(k.roll()-.5)*1.7})}
 })
 // Pickaxe and lamp left against the wall.
 k.within(.98,0,-1.86,{rz:-.2,rx:-.1},()=>{k.pole(oak,0,.62,0,.032,1.2);k.tube(iron,.04,[[-.36,1.08,0],[-.16,1.2,0],[.16,1.2,0],[.36,1.08,0]],6)})
 hoop(k,0xe4cd9c,-3.32,1.35,-2.05,.17,.035);bench(k,-4.35,-2.5,1.4,.2)
})
