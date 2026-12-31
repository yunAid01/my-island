import type * as T from 'three'
import {type Mason,PI,cos,sides,sin,tau} from './mason.ts'
import {type Floor,shard,top} from './terrace.ts'
import {mason} from './mason.ts'
import {motes} from './motes.ts'

// The frost crown: a small castle of ice bricks under heavy snow. Its keep wears
// a crown of ice, the windows are lit, and a table waits by the open door.
const brick=[0xa9cfe8,0xbcdcf0,0x95bfe0,0xcbe6f5],shade=0x5f8fc2,roof=0x3b6fbe,deep=0x2f5aa3,gold=0xf4c65c,warm=0xffc466,glass=[0x8fd8fa,0xc4eeff,0x6cbcf0]
export const iceFloor:Floor={wall:[0x86a8c8,0x97b8d4,0x7699bd],kerb:[0xd3e6f3,0xe2f0f8,0xc2dbec],slab:[0xb3cee3,0xc1d9ea,0xa6c4dd],trim:gold,lamp:warm,crystal:glass}

// A round tower of laid bricks over a plain core.
function tower(k:Mason,x:number,y:number,z:number,r:number,h:number,n:number,rows:number){
 k.lathe(shade,x,y,z,[[r-.05,0],[r-.05,h]],n)
 const tall=h/rows,wide=tau*r/n
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=(i+(j%2)/2)*tau/n;k.tile(k.pick(brick),x+r*sin(a),y+(j+.5)*tall,z+r*cos(a),wide-.03,tall-.03,{ry:a,rx:PI/2},.06)}
 k.as({cap:1},()=>k.lathe(0xdceefa,x,y+h-.02,z,[[r,-.16],[r+.17,-.05],[r+.17,.1],[r,.13]],n))
}
// A steep roof with a flared eave under a coat of snow; icicles hang from it.
function cone(k:Mason,x:number,y:number,z:number,r:number,h:number,n=16){
 k.as({cap:.98},()=>k.lathe(p=>p.y>h*.86?gold:roof,x,y,z,[[r*.9,-.03],[r+.2,-.12],[r+.22,-.03],[r*.78,h*.2],[r*.42,h*.56],[r*.13,h*.9],[0,h]],n))
 k.lathe(0xf4fbff,x,y,z,[[r+.05,-.02],[r+.27,-.09],[r+.24,.04],[r*.93,.15],[r*.8,h*.21]],n)
 k.as({gloss:.8},()=>{for(let i=0;i<n/2;i++){const a=(i+.3)*tau/(n/2),l=.18+.3*k.roll();k.post(0xc8ecff,x+(r+.17)*sin(a),y-.08-l,z+(r+.17)*cos(a),.004,.05,l,5)}})
 k.as({gloss:.7},()=>k.orb(gold,x,y+h+.05,z,.1,8))
}
const arched=(w:number,h:number)=>[[-w,0],[w,0],[w,h*.62],[w*.72,h*.88],[0,h],[-w*.72,h*.88],[-w,h*.62]] as const
function windowAt(k:Mason,x:number,y:number,z:number,r:number,a:number,w=.17,h=.62){
 k.within(x+r*sin(a),y,z+r*cos(a),{ry:a},()=>{
  k.panel(0xeef8ff,0,-.07,0,.14,arched(w+.08,h+.15));k.as({glow:1},()=>k.panel(warm,0,0,.05,.1,arched(w,h),undefined,.015))
  k.block(deep,0,0,.115,.03,h*.9,.02,undefined,.005);k.as({cap:1},()=>k.block(0xf4fbff,0,-.13,.08,w*2+.24,.09,.18))
 })
}
function keep(k:Mason){
 const z=-1.1,h=4.7
 k.as({cap:.8},()=>k.lathe(0x9cc3e2,0,top,z,[[2.3,0],[2.3,.25],[2.02,.42],[1.9,.42]],20))
 tower(k,0,top+.3,z,1.78,h,16,8)
 for(const a of [-.62,.62,PI*.72,-PI*.72])windowAt(k,0,top+3.2,z,1.8,a,.2,.8)
 cone(k,0,top+h+.45,z,1.52,3.5,20)
 // Crown: tall points of ice between round gems, all standing on the parapet.
 for(let i=0;i<10;i++){
  const a=i*tau/10,x=1.86*sin(a),w=z+1.86*cos(a)
  k.as({gloss:.85,glow:.1},()=>shard(k,k.pick(glass),x,top+h+.22,w,.24,i%2?.95:1.45,{ry:a,rx:.16}))
  const b=a+tau/20;k.as({gloss:.8},()=>k.orb(gold,1.97*sin(b),top+h+.36,z+1.97*cos(b),.1,8))
 }
}
function gate(k:Mason){
 const z=1.05
 for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(!(i>0&&i<4&&j<3))k.block(k.pick(brick),(i-2)*.62+(j%2?.05:-.05),top+j*.5,z-.35,.6,.48,.9)
 k.as({cap:1},()=>{for(let i=0;i<4;i++)k.block(0xdceefa,(i-1.5)*.82,top+2.5,z-.35,.46,.36,1)})
 k.panel(0xeef8ff,0,top,z,.34,arched(.98,1.95));k.as({glow:.95},()=>k.panel(warm,0,top,z+.05,.34,arched(.76,1.66),undefined,.02))
 // The door stands open on both sides.
 for(const s of sides)k.within(s*.78,top,z+.24,{ry:-s*2.0},()=>{k.block(0x7a5038,-s*.36,0,0,.72,1.36,.09);for(const y of [.25,1])k.block(gold,-s*.36,y,.05,.74,.08,.03,undefined,.01)})
 k.as({gloss:.7},()=>{k.ring(gold,0,top+2.2,z+.16,.2,.05,{},12);k.gem(0x7fd4ff,0,top+2.2,z+.17,.13,.17,.07)})
}
// Two cups for whoever comes back late.
function table(k:Mason){
 k.within(-2.95,top,2.35,{},()=>{
  k.as({gloss:.6},()=>k.lathe(0xb9e2f7,0,0,0,[[.3,0],[.3,.07],[.1,.14],[.1,.5],[.48,.6],[.48,.68],[0,.68]],14))
  for(const s of sides){k.lathe(0xf6efe2,s*.2,.68,.05,[[.05,0],[.1,.05],[.12,.17],[.1,.17],[.08,.05]],9);k.as({glow:.4},()=>k.post(0xc98a4a,s*.2,.81,.05,.1,.1,.01,9))
   k.lathe(0x7a5038,s*.78,0,.05,[[.2,0],[.17,.34],[.22,.36],[.22,.42],[0,.42]],10);k.as({cap:1},()=>k.lathe(0xd9564f,s*.78,.42,.05,[[.2,0],[.2,.06],[0,.09]],10))}
 })
}
export function ice(k:Mason,group:T.Object3D){
 for(const s of sides){
  const wall=(x0:number,z0:number,x1:number,z1:number,h:number)=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),n=Math.round(l/.7);k.within(s*(x0+x1)/2,top,(z0+z1)/2,{ry:-s*Math.atan2(dz,dx)},()=>{for(let j=0;j<h;j++)for(let i=0;i<n;i++)k.block(k.pick(brick),(i+.5)*l/n-l/2,j*.52,0,l/n-.02,.5,.5);k.as({cap:1},()=>{for(let i=0;i<n;i++)k.block(0xdceefa,(i+.5)*l/n-l/2,h*.52,0,l/n*.6,.3,.56)})})}
  wall(1.5,.75,3,.75,3);wall(3.35,.3,3.35,-2,3)
  tower(k,s*3.35,top,.75,.82,3.2,10,6);cone(k,s*3.35,top+3.3,.75,.86,2.1);windowAt(k,s*3.35,top+1.9,.75,.83,0)
  tower(k,s*3.1,top,-2.35,.72,4.6,10,7);cone(k,s*3.1,top+4.7,-2.35,.76,2.3);windowAt(k,s*3.1,top+3.4,-2.35,.73,s*.5)
  k.as({gloss:.85,glow:.12},()=>{for(let i=0;i<4;i++)shard(k,k.pick(glass),s*(4.35-.26*i),top-.05,2.2+.3*sin(i*2.6),.2,.75+.75*k.roll(),{rz:-s*(.34-.2*i),rx:.12*cos(i*2)})})
 }
 keep(k);gate(k);table(k)
 // The snowflake over the crown turns with the wind on its pin.
 const y=top+8.65,vane=mason(5);k.post(gold,0,y-.1,-1.1,.05,.03,.75,6)
 vane.as({gloss:.8,glow:.35},()=>{for(let i=0;i<3;i++)vane.within(0,0,0,{rz:i*PI/3},()=>{vane.block(0xd8f4ff,0,-.72,0,.12,1.44,.1);for(const s of sides)for(const u of sides)vane.block(0xa9e2ff,s*.15,u*.46-.15,0,.09,.34,.08,{rz:-s*u*.8})})})
 const flake=vane.finish(group,'snowflake',{cap:0xffffff});flake.position.set(0,y+1.1,-1.1)
 const snow=motes(group,Array.from({length:26},(_,i)=>[5*sin(i*2.4)*((i%7+2)/8),9.5-(i%5)*.5,3.4*cos(i*2.4)*((i%5+2)/6),.045+.02*(i%3)] as const),[0xffffff,0xe2f4ff],{rise:-8.6,wide:.9,sway:.3,every:9,glow:.25,gloss:.1})
 return (t:number)=>{flake.rotation.y=.9*sin(t*.35)+.35*sin(t*.91);snow(t)}
}
