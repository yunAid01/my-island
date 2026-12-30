import * as T from 'three'
import {kit,signBoard,type Kit} from '../city/city-kit.ts'
import {panTop} from '../city/city-train.ts'
import {islandGround,islandHeight,mountainRange,ricePaddies,type Flat} from './journey-scenery.ts'

// The country end of every line that leaves 꾸익역: track, overhead wires, the
// platform and its station house, fields, a farm and the hills behind them.
const {sin,cos,PI}=Math
export const country=6,coastA=92,railTop=.42
export const wood=0x9a6a48,ink=0x2f4a5c,stone=0xc9c3b6
const field=0xb7a05f,soil=0x9c7a52,ballast=0x9a948a,sleeper=0x8f8a83,rail=0xb9c3ca,trim=0xeef3f1,leaf=0x4f9b62
export const rand=(i:number)=>((sin(i*12.9898+4.1)*43758.5453)%1+1)%1

export function track(k:Kit,x0:number,x1:number){
 const len=x1-x0,cx=(x0+x1)/2
 k.box(ballast,cx,.12,0,len,.24,3.2)
 for(const s of [-1,1])k.box(0x8c867c,cx,.06,s*1.9,len,.12,.7,0,s*.25)
 for(let x=x0+.3;x<x1;x+=.62)k.box(sleeper,x,.27,0,.24,.08,2.3)
 for(const s of [-.72,.72]){k.box(0x6d747a,cx,.32,s,len,.06,.14);k.box(rail,cx,.39,s,len,.06,.07)}
}
export function catenary(k:Kit,x0:number,x1:number){
 for(let x=x0;x<=x1;x+=14){
  k.box(stone,x,.3,-2.75,.5,.6,.5)
  k.box(0x8a98a4,x,2.4,-2.75,.16,4.4,.22)
  k.box(0x8a98a4,x,4.25,-1.4,.08,.08,2.8)
  k.box(0x8a98a4,x,3.75,-1.1,.05,.05,2.2,0,.2)
  k.cyl(0xe7e1d0,x,4.05,-.15,.06,.22,8)
 }
 for(let x=x0;x<x1;x+=14){
  // Messenger wire sags between masts; droppers hold the contact wire level.
  for(let i=0;i<7;i++){const u=(i+.5)/7,y=4.05-.32*sin(u*PI);k.box(0x4b5964,x+u*14,y,0,14/7+.02,.025,.025)}
  for(let i=1;i<7;i++){const u=i/7;k.box(0x4b5964,x+u*14,(4.05-.32*sin(u*PI)+panTop+railTop)/2,0,.015,4.05-.32*sin(u*PI)-panTop-railTop,.015)}
  k.box(0x3b4650,x+7,panTop+railTop,0,14,.03,.03)
 }
}
function fence(k:Kit,x0:number,x1:number,z:number){
 for(let x=x0;x<=x1;x+=2.2)k.box(wood,x,.45,z,.1,.9,.1)
 for(const y of [.35,.75])k.box(0xb68a62,(x0+x1)/2,y,z,x1-x0,.07,.05)
}
function tree(k:Kit,x:number,z:number,s:number,kind:number,y=0){
 k.cyl(0x8a6542,x,y+.85*s,z,.17*s,1.7*s,7,.75)
 if(kind%3===2){for(let i=0;i<3;i++)k.cyl(0x3f8a5e,x,y+(1.6+i*1.1)*s,z,(1.4-i*.38)*s,1.5*s,8,.05);return}
 const c=kind%3===1?[0xf4a6bd,0xf8c3d2]:[leaf,0x5fae6c]
 k.ball(c[0]!,x,y+2.6*s,z,1.3*s,1.1*s,1.3*s,9);k.ball(c[1]!,x+.6*s,y+2.3*s,z+.4*s,.85*s,.75*s,.85*s,8);k.ball(c[0]!,x-.2*s,y+3.3*s,z-.2*s,.75*s,.65*s,.75*s,8)
}
// Ground that must stay level: the line, crop fields, paddies, the crossing lane and the station yard.
const flats:readonly Flat[]=[{x0:-95,x1:coastA,z0:-6,z1:6},{x0:5,x1:87,z0:-37,z1:-7},{x0:6,x1:64,z0:9,z1:38},{x0:71,x1:77,z0:-24,z1:24},{x0:-6,x1:16,z0:-2,z1:11}]
const ground=(x:number,z:number)=>islandHeight(x,z,coastA,flats)

export function countryIsland(k:Kit,root:T.Object3D,to='미래도시'){
 // Island ground ends at a cliff and a pale beach before the sea viaduct.
 root.add(islandGround(-95,coastA-1,-110,110,coastA,flats))
 root.add(ricePaddies(10,13,5,3,7.6))
 k.box(0xe9d7a8,coastA-2,-.6,0,6,1.2,160)
 k.box(0xb59a7a,coastA+1.4,-2,0,2.4,3.2,160)
 // Fields north of the line: alternating crop strips with furrows.
 for(let i=0;i<9;i++){
  const x=10+i*8.6,c=i%3===0?field:i%3===1?0x8fbf5e:soil
  k.box(c,x,.03,-22,8,.06,26)
  for(let r=0;r<6;r++)k.box(i%3===1?0x6fa148:0x8a6a45,x,.07,-33+r*4.2,7.6,.04,.35)
 }
 for(let i=0;i<8;i++)k.cyl(0xe7c46a,14+i*9,.6,-11-rand(i)*4,.6,1.1,12,1,0,PI/2,0)
 // A farmhouse with a gabled roof, chimney, door and a picket fence.
 const fx=58,fz=-14
 k.box(0xfff1dc,fx,1.3,fz,5,2.6,4)
 for(const s of [-1,1])k.box(0xc8563f,fx,3,fz+s*1.12,5.5,.18,2.5,0,s*.62)
 k.box(0xfff1dc,fx,3,fz,5,.8,.8)
 k.box(0xa86a4a,fx+1.6,3.5,fz-.6,.5,1.2,.5)
 k.box(0x7a5238,fx,.9,fz+2.03,.9,1.8,.06)
 for(const s of [-1,1]){k.box(0x58809a,fx+s*1.5,1.5,fz+2.03,.9,.8,.05);k.box(0x5aa09a,fx+s*1.5,1.5,fz+2.06,.98,.06,.03)}
 fence(k,fx-4,fx+4,fz+4.4)
 // Level crossing: a lane over the line, crossbucks and lifted barriers.
 const lx=74
 k.box(0xd2c2a2,lx,.05,0,4,.08,40)
 for(const s of [-1,1]){
  const z=s*3.6
  k.cyl(ink,lx+s*2.6,1.4,z,.07,2.8,8)
  for(const r of [-.7,.7])k.box(trim,lx+s*2.6,2.55,z,.9,.14,.03,0,0,r)
  for(const q of [-1,1])k.ball(0xe8585a,lx+s*2.6+q*.22,2.1,z+s*.06,.09,.09,.05,6)
  k.box(0xffffff,lx+s*2.6,2.6,z+s*.4,.08,2.6,.08,0,0,s*.2)
 }
 fence(k,-30,lx-4,6.5);fence(k,lx+4,coastA-5,6.5)
 for(let i=0;i<46;i++){
  const x=-30+rand(i)*118,z=i%2?15+rand(i+9)*30:-38-rand(i+3)*34
  if(Math.abs(x-lx)<5||Math.abs(x-fx)<6&&Math.abs(z-fz)<6)continue
  if(x>5&&x<65&&z>8&&z<40)continue
  tree(k,x,z,.8+rand(i+5)*.6,i,ground(x,z)-.1)
 }
 for(let i=0;i<60;i++){const x=-30+rand(i+40)*34,z=8+rand(i+70)*16;k.ball([0xf27e8a,0xffd56a,0xfff4e2,0xb38ae8][i%4]!,x,ground(x,z)+.15,z,.18,.12,.18,6)}
 // Hills and snow-capped peaks give the island a horizon.
 root.add(mountainRange(-90,260,-118,56,30))
 // 꾸익역: low platform, canopy on posts, bench, flower tubs and the sign.
 const px=country
 k.box(stone,px,.45,2.9,16,.9,2.6)
 k.box(0xffd36a,px,.91,1.75,16,.02,.14)
 k.box(0x367f82,px,3.3,3.1,9,.18,2.6)
 for(const s of [-1,1])for(const q of [-3.6,3.6])k.cyl(0xffeed6,px+q,2.1,3.1+s*.9,.09,2.4,8)
 k.box(wood,px-2,1.35,3.6,1.8,.08,.45)
 for(const s of [-1,1])k.box(ink,px-2+s*.8,1.15,3.6,.06,.45,.4)
 for(const q of [2.6,7]){k.cyl(0xb86a48,px+q,1.2,3.75,.35,.6,10);k.ball(0xf27e8a,px+q,1.6,3.75,.38,.3,.38,8)}
 signBoard(root,'꾸익역',px,2.7,4.42,2.4,0)
 // Hanging name boards face along the platform; a timber station house sits behind it.
 for(const [q,ry] of [[-3.6,-PI/2],[3.6,PI/2]] as const){
  k.box(ink,px+q,3.05,3.1,.04,.4,.04)
  signBoard(root,'꾸익역 · '+to+'행',px+q+(ry<0?-.03:.03),2.7,3.1,1.8,ry)
 }
 k.box(0xfff0d0,px,3.42,3.1,9.2,.08,2.7)
 for(let i=0;i<4;i++){k.box(ink,px-3+i*2,3.18,3.1,.03,.18,.03);k.ball(0xfff1c2,px-3+i*2,3.02,3.1,.14,.14,.14,8)}
 for(let x=px-7.5;x<px+8;x+=.5)k.box(0xffd36a,x,.915,2.05,.36,.02,.36)
 const hx=px+3.5,hz=7.2
 k.box(0xfff1dc,hx,1.95,hz,5.4,2.2,3)
 k.box(stone,hx,.5,hz,5.6,1,3.2);for(const [i,x] of [hx-1.4,hx-1.4].entries())k.box(0xb5ae9f,x,.3-i*.2+.12,hz-1.8-i*.35,1.4,.6-i*.35,.5)
 for(const sd of [-1,1])k.box(0xc8563f,hx,3.45,hz+sd*.85,6,.16,2.1,0,sd*.6)
 k.box(0xfff1dc,hx,3.4,hz,5.4,.9,.6)
 k.box(0x7a5238,hx-1.4,1.9,hz-1.53,.9,1.8,.06)
 k.box(0x58809a,hx+.6,2.15,hz-1.53,1.4,.8,.05);k.box(0xfff4e2,hx+.6,1.7,hz-1.6,1.6,.08,.24)
 k.box(0x367f82,hx+.6,2.75,hz-1.56,1.6,.16,.05)
 for(const x of [px-7,px+7.2]){k.cyl(ink,x,2,4,.07,2.4,8);k.box(ink,x,3.25,3.75,.06,.06,.5);k.ball(0xfff1c2,x,3.15,3.5,.18,.18,.18,8)}
 const mill=new T.Group();mill.position.set(40,0,-24);root.add(mill)
 return mill
}

// Windmill: a tapered tower with a cap, and blades on their own hub.
export function windmill(mill:T.Object3D){
 const mk=kit()
 mk.cyl(0xfff1dc,0,3.2,0,1.6,6.4,12,.62);mk.cyl(0xc8563f,0,6.8,0,1.15,.9,12,.1);mk.box(0x7a5238,0,.9,1.45,.8,1.6,.08)
 mill.add(mk.mesh('journey-windmill'))
 const hub=new T.Group();hub.position.set(0,6.6,1.3);mill.add(hub)
 const bk=kit();for(let i=0;i<4;i++){const a=i*PI/2;bk.box(wood,cos(a)*2.4,sin(a)*2.4,0,.14,4.6,.08,0,0,a+PI/2);bk.box(0xfff8ea,cos(a)*2.7+cos(a+PI/2)*.38,sin(a)*2.7+sin(a+PI/2)*.38,.04,.7,3.6,.03,0,0,a+PI/2)}
 bk.ball(ink,0,0,0,.3);hub.add(bk.mesh('journey-blades'))
 return hub
}
