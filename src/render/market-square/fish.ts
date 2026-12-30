import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {wallSign} from '../shops/shop-room.ts'
import {bed,marketHall} from './hall.ts'

const blue=0x2a7fb0,white=0xf8f4e8,rope=0xd9c08c,ice=0xdff3f7
function fishShape(k:Joiner,c:number,x:number,y:number,z:number,s:number,turn={}){
 k.within(x,y,z,turn,()=>{
  const body=new T.SphereGeometry(1,12,7);body.scale(.5*s,.2*s,.13*s);k.put(body,c,0,0,0,undefined,.05,p=>p.y<-.04*s?1.4:1);body.dispose()
  for(const e of [-1,1])k.ball(c,-.55*s,e*.1*s,0,.17*s,.07*s,.04*s,{rz:-e*.7})
  k.ball(c,.02*s,.2*s,0,.2*s,.08*s,.03*s,{rz:-.2});k.ball(0xffffff,.3*s,.05*s,.1*s,.055*s);k.ball(0x20303c,.31*s,.05*s,.135*s,.03*s)
 })
}
export function fishHall(k:Joiner,g:T.Group){
 marketHall(k,g,{wall:0xe9f1ee,post:0x24607f,trim:0xf3e2bd,roof:[blue,white],glass:0xa9e2ea,floor:0xc3cdd0,lamp:0xfff0c2})
 for(const x of [-2.25,0,2.25])bed(k,x,1.15,1.95,0x3b93bd,white,ice)
 // Crushed ice, and the morning's catch in the outer beds; the middle shows
 // what the player has in the basket (fish-market.ts).
 for(const x of [-2.25,2.25]){
  for(let i=0;i<9;i++)k.ball(0xf4fcff,x-.8+i*.2,1.14+.03*(i%2),1.05+.32*Math.sin(i*2.1),.14,.06,.12)
  for(let i=0;i<5;i++)fishShape(k,[0xf0805a,0x6f9fc4,0xf2c14e,0x8fb7b0,0xe06b77][(i+(x>0?2:0))%5]!,x-.68+i*.34,1.24,1.2+.08*(i%2),.62,{rx:-1,ry:.1,rz:1.35})
 }
 // Live tanks along the back wall.
 for(const x of [-2.1,0,2.1]){
  k.box(0x24607f,x,.6,-1.2,1.8,.72,.9)
  const tank=new T.Mesh(new T.BoxGeometry(1.7,.95,.8));tank.position.set(x,1.45,-1.2);litGlass(tank,0x7fd3e6,.22,1.15);g.add(tank)
  for(const e of [-1,1])for(const u of [-1,1])k.box(white,x+e*.86,1.45,-1.2+u*.41,.07,1.05,.07)
  k.box(white,x,1.97,-1.2,1.82,.09,.92)
  for(let i=0;i<3;i++)fishShape(k,[0xff8a55,0xffd257,0xf07b9a][i]!,x-.5+i*.5,1.28+.2*(i%2),-.79,.42,{rz:.1*(i-1)})
  k.tube(0x4fae7a,.03,[[x+.62,1.02,-.79],[x+.56,1.25,-.79],[x+.66,1.45,-.79],[x+.58,1.68,-.79]])
 }
 // The house fish leaps over the roof between two waves.
 k.within(0,5.35,1.1,{rz:.12},()=>fishShape(k,0xf58a52,0,0,0,2.3))
 for(const s of [-1,1])for(let j=0;j<3;j++)k.ball(j%2?white:0x4fb3cf,s*(.55+j*.38),4.62-.1*j,1.15,.34-.05*j,.24,.2)
 // Nets, floats, foam boxes, a barrel and an anchor give the trade away.
 for(const s of [-1,1])k.within(s*3.48,1.9,.9,{ry:s*Math.PI/2},()=>{for(let j=-3;j<=3;j++){k.box(rope,j*.2,.35,0,.02,1,.02,{rz:.45});k.box(rope,j*.2,.35,.02,.02,1,.02,{rz:-.45})}for(let j=0;j<5;j++)k.ball(j%2?0xe35c48:0xffd257,-.66+j*.33,-.1,.05,.09)})
 for(const [x,y,z] of [[-3,.12,2.2],[-3,.5,2.2],[-2.55,.12,2.35]] as const){k.box(0xfbfdfd,x,y+.18,z,.46,.32,.4);k.box(0x8cc7dc,x,y+.2,z+.21,.3,.1,.01)}
 k.barrel(0xa9744a,0x5a666a,3.05,2.2,.6)
 k.within(3.62,1.1,-1,{ry:Math.PI/2},()=>{k.pole(0x44596a,0,.1,0,.05,1.1);k.box(0x44596a,0,.5,0,.5,.07,.07);const c=new T.TorusGeometry(.36,.055,7,18,Math.PI);k.put(c,0x44596a,0,-.12,0,{rz:Math.PI});c.dispose();const r=new T.TorusGeometry(.1,.03,6,14);k.put(r,0x44596a,0,.74);r.dispose()})
 wallSign(g,'수산시장',2.5,.6,0,3.72,2.12,['#1f5f86','#f3e2bd','#fffbe8'])
}
