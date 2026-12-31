import type {Joiner} from '../parts/house-kit.ts'
import {rose} from '../flowers/flower-models.ts'
import {greens,lathe} from './plants.ts'
const high=4.3,honey=0xf5b63c,wax=0xd98f26,cream=0xfff3d9
export function cell(k:Joiner,c:number,x:number,y:number,z:number,r:number,d:number){k.within(x,y,z,{rx:Math.PI/2},()=>lathe(k,c,0,0,0,[[0,0],[r,0],[r,d],[0,d]],6))}
// Walls of honeycomb on three sides: some cells sealed, some painted.
export function honeyShell(k:Joiner,wide:number,deep:number){
 const side=(half:number)=>{
  k.box(cream,0,high/2,-.12,half*2,high,.2,undefined,0);k.box(wax,0,.14,.04,half*2,.28,.12);k.box(wax,0,high-.08,.02,half*2,.22,.2)
  const r=.62,n=Math.floor(half*2/(r*1.76));for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const x=-half+.35+(i+(j%2)*.5)*r*1.76,y=.75+j*r*1.53;if(x>half-.3)continue
   const c=[0xffd978,0xffe9b0,0xffcf5c,0xfff4d6,0xbfe3c0,0xffc7b5][(i*5+j*7)%6]!;cell(k,honey,x,y,-.02,r,.07);cell(k,c,x,y,0,r*.84,.07)}
  k.tube(0x6fb352,.035,Array.from({length:17},(_,i)=>[-half+i*half/8,high-.35+.13*Math.sin(i*1.9),.12] as const),5);for(let i=0;i<Math.round(half*3);i++){const x=-half+.3+i*.66,y=high-.38+.12*Math.sin(i*1.6);k.ball(greens[i%4]!,x,y,.16,.17,.09,.06,{rz:i});if(i%2)rose(k,[0xffffff,0xffb3c8,0xffd45c][i%3]!,x+.12,y-.08,.2,1.05)}
 }
 k.within(0,0,-deep,{},()=>side(wide));for(const s of [-1,1])k.within(s*wide,0,0,{ry:-s*Math.PI/2},()=>side(deep))
}
