import * as T from 'three'
import {type Mason,type P3,PI,abs,cos,sides,sin} from './mason.ts'
import {type Floor,top} from './terrace.ts'
import {rosette} from './greenery.ts'
import {motes} from './motes.ts'

// The giant pearl clam, open on a hill of reef. The pearl lies on the ruffled
// mantle and lights the pink inside of the shell; corals have grown around it.
const rock=[0x5f86a0,0x6d97ac,0x527690,0x7ba5b2],coral=[0xff7d74,0xff9c82,0xf2648c],sand=[0xe9dcc0,0xdccdb0,0xf3e9d2]
export const deepFloor:Floor={wall:rock,kerb:sand,slab:[0xcfe0d2,0xbfd6cd,0xdde8d8],trim:0xffa9b8,lamp:0x9ff4e4,leaf:[0x3fae86,0x58c79a,0x2f9180]}
const hinge={y:top+2.55,z:-1.7}

// One shell half: folds run out from the hinge and curl at the rim. The outer
// skin is banded with growth lines, the inner one shines.
function valve(R:number,deep:number){
 const nu=54,nv=9,pos:number[]=[],rgb:number[]=[],ix:number[]=[],c=new T.Color(),d=new T.Color(),width=1.28,row=nu+1
 for(const inner of [false,true]){
  const first=pos.length/3
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const v=.03+.97*j/nv,a=(i/nu*2-1)*width,fold=cos(a*PI*6/width),r=R*v*(1+.045*fold*v)*(1-.1*abs(a/width)**3)
   const y=-deep*sin(PI*Math.min(1,v*.98))**.72*cos(a*.75)+.21*fold*v**1.4*(inner?.8:1)+.34*fold*v**7+(inner?.1:-.06)
   pos.push(sin(a)*r*1.06,y,cos(a)*r)
   if(inner)c.setHex(0xff5f94).lerp(d.setHex(0xffe0dc),Math.min(1,v*1.35));else c.setHex(0xe0668c).lerp(d.setHex(0xffc9b4),v).multiplyScalar(1-.13*(j%2))
   c.multiplyScalar(.93+.07*fold);rgb.push(c.r,c.g,c.b)
  }
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=first+j*row+i;if(inner)ix.push(p,p+row,p+1,p+1,p+row,p+row+1);else ix.push(p,p+1,p+row,p+1,p+row+1,p+row)}
 }
 // Close the lip between the two skins.
 const out=nv*row,into=out+(nv+1)*row
 for(let i=0;i<nu;i++)ix.push(out+i,out+i+1,into+i,into+i,out+i+1,into+i+1)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals()
 return g
}
function clam(k:Mason){
 k.within(0,hinge.y,hinge.z,{},()=>{
  k.as({gloss:.35,glow:.42},()=>{
   k.put(valve(3.9,1.15),'own',0,0,0,{rx:-.1})
   k.put(valve(4.2,1.05),'own',0,.12,-.05,{rx:-1.2,s:[1,-1,1]})
   for(let i=-3;i<=3;i++)k.orb(0xd890a4,i*.3,.03,-.02-.03*abs(i),[.2,.19,.2],8)
  })
  // The mantle: two soft frills that follow the folds of the lower shell.
  k.as({gloss:.6,glow:.16},()=>{
   for(const [r,y,w,c] of [[2.95,-.34,.34,0x6a4fc0],[2.3,-.58,.42,0x8a6ae0],[1.6,-.72,.5,0xb18af0]] as const){
    const line:P3[]=[];for(let i=0;i<=16;i++){const a=(i/16*2-1)*1.12;line.push([sin(a)*r,y+.13*cos(i*PI/1.33)+.3*(1-cos(a*.75)),cos(a)*r])}
    k.sweep(c,line,u=>w*(.35+.65*sin(PI*u)**.5),32,5,.62)
   }
   for(let i=0;i<11;i++){const a=(i/10*2-1)*1.0;k.as({glow:.9},()=>k.orb(0x7ff4e0,sin(a)*2.98,.0+.3*(1-cos(a*.75)),cos(a)*2.98,.075,6))}
  })
  k.as({gloss:.92,glow:.5},()=>k.orb((p)=>p.y>.35?0xffffff:p.x>.2?0xffe3f0:0xe6f1ff,0,.52,1.75,1.02,26))
 })
}
// Coral that forks like a tree; every twig starts inside its parent.
function branch(k:Mason,c:number,at:P3,dir:P3,long:number,r:number,left:number){
 const end:P3=[at[0]+dir[0]*long,at[1]+dir[1]*long,at[2]+dir[2]*long],mid:P3=[(at[0]+end[0])/2+.08*long*(k.roll()-.5),(at[1]+end[1])/2+.06*long,(at[2]+end[2])/2]
 k.sweep(c,[at,mid,end],u=>r*(1-.35*u),3,6);k.orb(left?c:0xffe6d6,...end,r*(left?.68:.8),6)
 if(!left)return
 for(const s of sides){const a=.5+.25*k.roll(),x=dir[0]*cos(a)+s*sin(a),y=dir[1]*cos(a)+.12,l=Math.hypot(x,y,dir[2]);branch(k,c,end,[x/l,y/l,dir[2]/l+.25*(k.roll()-.5)],long*.74,r*.66,left-1)}
}
export function deep(k:Mason,group:T.Object3D){
 // A hill of round reef stones, each one sunk into the next.
 for(let i=0;i<22;i++){
  const u=Math.sqrt((i+.4)/22),a=i*2.4,x=3.7*u*sin(a),z=-1.15+2.05*u*cos(a),h=2.35*(1-u*u*.62)
  k.as({cap:.55},()=>k.orb(k.pick(rock),x,top+h*.42,z,[1.08+.2*k.roll(),h*.62+.15,.95],8,{ry:a}))
 }
 clam(k)
 k.as({glow:.4},()=>{branch(k,coral[0]!,[-3.65,top+.2,-2.1],[-.05,1,0],2.7,.38,3)
 branch(k,coral[2]!,[3.7,top+.2,-2.0],[.05,1,0],2.95,.38,3)
 branch(k,coral[1]!,[-4.1,top,.6],[-.05,1,.1],.75,.13,2);branch(k,0xffc06a,[3.95,top,.9],[.05,1,.1],.8,.13,2)})
 // Tube sponges, an anemone and a starfish on the sand.
 for(const [x,z,h,r] of [[2.95,1.95,1,.23],[3.4,2.2,.72,.2],[3.1,2.45,.5,.17]] as const)k.lathe(p=>p.y>h*.93?0x9c5fc8:0xc58bea,x,top,z,[[r*.7,0],[r,h*.5],[r*1.15,h],[r*.8,h],[r*.62,h*.6],[0,h*.55]],10)
 k.within(-3.1,top,2.2,{},()=>{k.lathe(0xf0739a,0,0,0,[[.42,0],[.3,.2],[.36,.42],[0,.4]],14);for(let i=0;i<15;i++){const a=i*2.4,r=.33*Math.sqrt((i+1)/15);k.sweep((u:number)=>u<.7?0xff9fae:0xffeeb8,[[r*cos(a),.36,r*sin(a)],[r*1.5*cos(a),.62,r*1.5*sin(a)],[r*2*cos(a),.72,r*2*sin(a)]],u=>.045+.02*u,3,5,1,true)}})
 k.as({gloss:.2},()=>{for(let i=0;i<5;i++)k.sweep(0xffa23e,[[1.95,top+.07,2.75],[1.95+.16*sin(i*1.257),top+.07,2.75+.16*cos(i*1.257)],[1.95+.34*sin(i*1.257),top+.03,2.75+.34*cos(i*1.257)]],u=>.09*(1-.6*u),3,6)})
 for(const [x,z] of [[-2.2,2.6],[-4.4,1.5],[4.5,-.4]] as const)rosette(k,[0x3fae86,0x58c79a],x,top,z,{count:7,long:1.1,wide:.07,droop:.18,lift:1.05,steps:3})
 const air=motes(group,Array.from({length:22},(_,i)=>[(i%2?1:-1)*(1.2+(i%5)*.75),top+.6+(i%3)*.5,1.2+1.3*sin(i*2.4),.05+.035*(i%4)] as const),[0xd8fbff,0xffffff],{rise:7.5,wide:.7,sway:.16,every:7.5,glow:.25,gloss:.9},new T.SphereGeometry(1,8,6))
 return air
}
