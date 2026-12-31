import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {blue,brass,lamps,stone,timber,turned,type Lamps} from '../harbor-town/masonry.ts'
import {group} from '../pets/toys.ts'
import {wallSign} from '../shops/shop-room.ts'
import {polaroid} from './prints.ts'

// The studio is an old camera set down on the lawn: you walk in through the
// lens. White, blue and brass like the rest of the harbour, brown for leather.
const cream=stone.white,ink=0x2f3d4c,leather=0x2f6da8,strap=0x9a5c36,half=3.95,back=-3.2,face=2.15,middle=(back+face)/2,deep=face-back
const slab=(k:Joiner,c:number,y:number,w:number,h:number,d:number,r:number,z=middle)=>{const g=new RoundedBoxGeometry(w,h,d,3,r);k.put(g,c,0,y,z,undefined,0);g.dispose()}
const ring=(k:Joiner,c:number,y:number,z:number,rows:readonly (readonly [number,number])[],n=44)=>k.within(0,y,z,{rx:Math.PI/2},()=>turned(k,c,0,0,0,rows,n))
function body(k:Joiner){
 k.stones(stone.warm,0,-.12,.05,8.5,.5,6.8,1,.7,stone.shade)
 slab(k,cream,.72,half*2+.12,.72,deep+.12,.16);slab(k,leather,2.25,half*2-.06,2.7,deep-.06,.22);slab(k,cream,3.95,half*2+.12,.95,deep+.12,.2)
 for(const y of [1.1,3.45])slab(k,brass,y,half*2+.16,.09,deep+.16,.04)
 // The grain of the leather, pressed in small lozenges on every side.
 const grain=(w:number,ry:number,out:number,keep:(x:number,y:number)=>boolean)=>k.within(0,0,middle,{ry},()=>{
  const n=Math.floor(w/.34);for(let j=0;j<6;j++)for(let i=0;i<n-j%2;i++){const x=(i+.5+(j%2)*.5-n/2)*.34,y=1.36+j*.34;if(keep(x,y))k.box(j%3?0x3a7bb8:0x3473ae,x,y,out,.2,.2,.03,{rz:Math.PI/4},.09)}
 })
 grain(half*2-.5,0,deep/2-.02,(x,y)=>Math.hypot(x,y-2)>1.95)
 grain(half*2-.5,Math.PI,deep/2-.02,(x,y)=>Math.abs(x)>1.75&&!(x>1.9&&y>2.5));for(const s of [-1,1])grain(deep-.5,s*Math.PI/2,half-.02,(x,y)=>Math.abs(x)>.95||y<1.4)
}
// Rings inside rings, ribs to turn, and an iris that is the front door.
function lens(k:Joiner,glow:Lamps){
 const y=2
 ring(k,cream,y,face-.1,[[0,0],[1.92,0],[1.92,.2],[1.8,.28],[1.74,.28],[1.74,0]]);ring(k,ink,y,face+.05,[[1.72,0],[1.72,.95],[1.62,1.05],[1.42,1.05],[1.36,.55],[1.36,0]])
 for(let i=0;i<40;i++){const a=i*Math.PI/20;if(Math.sin(a)<-.93)continue;k.box(0x47596b,1.73*Math.cos(a),y+1.73*Math.sin(a),face+.55,.1,.15,.42,{rz:a})}
 ring(k,brass,y,face+.86,[[1.735,0],[1.75,.03],[1.75,.09],[1.72,.12]]);ring(k,blue.light,y,face+1.03,[[1.45,0],[1.6,0],[1.6,.05],[1.45,.05]])
 // Red dot and the marks that a photographer lines up.
 k.ball(0xe8574f,0,y+1.6,face+1.1,.07,.07,.03);for(const a of [-.75,-.5,-.25,.25,.5,.75])k.box(cream,1.53*Math.sin(a),y+1.53*Math.cos(a),face+1.09,.03,.13,.02,{rz:-a})
 // Six blades close on a warm round window; the seam in the middle opens.
 ring(k,blue.deep,y,face+.2,[[0,0],[1.38,0],[1.38,.12],[0,.12]])
 for(let i=0;i<6;i++){
  const s=new T.Shape(),a=i*Math.PI/3,at=(r:number,t:number)=>new T.Vector2(r*Math.cos(t),r*Math.sin(t));s.setFromPoints([at(.56,a),...Array.from({length:7},(_,n)=>at(1.34,a+.1+n*.17)),at(.56,a+Math.PI/3)])
  const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false});k.put(g,[0x3a7fc4,0x4a8ccd,0x336fae][i%3]!,0,y,face+.32+i%2*.012,undefined,.02);g.dispose()
 }
 ring(k,brass,y,face+.36,[[.5,0],[.64,0],[.64,.07],[.5,.07]],30);const pane=new T.CircleGeometry(.52,28);glow.add(pane,0,y,face+.385);pane.dispose()
 k.box(ink,0,y,face+.34,.035,2.5,.09);for(const s of [-1,1])k.pole(brass,s*.17,y-.78,face+.43,.035,.42)
 for(let i=0;i<3;i++)k.box(cream,0,.42+.1*i-.16,face+1.42-.3*i,2.5-.25*i,.2,.46)
}
function top(k:Joiner,glow:Lamps){
 // The finder's hump carries the name board and a little window of its own.
 const s=new T.Shape([new T.Vector2(-1.75,0),new T.Vector2(-1.2,1.02),new T.Vector2(1.2,1.02),new T.Vector2(1.75,0)]),g=new T.ExtrudeGeometry(s,{depth:3.3,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2})
 k.put(g,cream,0,4.36,-1.45,undefined,0);g.dispose();k.box(brass,0,5.47,.2,2.2,.06,3.1);k.box(ink,0,5.55,.1,.9,.1,1);for(const e of [-1,1])k.box(0xc3ccd0,e*.4,5.62,.1,.08,.1,1)
 // Shutter, speed dial with its marks, and the winding wheel.
 turned(k,brass,2.75,4.42,-.1,[[.62,0],[.62,.1],[.5,.16],[.5,.3],[.42,.36],[0,.38]],30);turned(k,0xe8574f,2.75,4.78,-.1,[[.3,0],[.32,.12],[.24,.2],[0,.22]],24)
 turned(k,ink,2.7,4.42,-1.9,[[.68,0],[.68,.32],[.62,.38],[0,.38]],30);for(let i=0;i<20;i++){const a=i*Math.PI/10;k.box(0x47596b,2.7+.69*Math.cos(a),4.58,-1.9+.69*Math.sin(a),.05,.26,.09,{ry:-a})}
 for(let i=0;i<8;i++){const a=i*Math.PI/4;k.box(i?cream:0xe8574f,2.7+.46*Math.cos(a),4.81,-1.9+.46*Math.sin(a),.16,.02,.05,{ry:-a})}
 turned(k,cream,-2.75,4.42,-.6,[[.95,0],[.95,.1],[.85,.18],[0,.2]],34);turned(k,brass,-2.75,4.6,-.6,[[.6,0],[.6,.22],[.52,.28],[0,.28]],28);k.box(cream,-2.75,4.93,-.6,.86,.12,.16,{ry:.5});k.pole(brass,-2.75,4.93,-.6,.1,.2)
 // Flash window on one side, finder window on the other.
 for(const [x,w] of [[-2.72,1.25],[2.75,.85]] as const){k.box(brass,x,3.98,face+.09,w+.18,.66,.1);k.box(ink,x,3.98,face+.13,w+.04,.52,.06);glow.box(x,3.98,face+.17,w-.08,.4,.02)}
 for(let i=0;i<6;i++)k.box(cream,-3.22+i*.2,3.98,face+.19,.025,.42,.02)
}
function sides(k:Joiner,glow:Lamps){
 for(const s of [-1,1]){
  // A strap of stitched leather hangs from its two lugs, flat on the wall.
  const line=Array.from({length:19},(_,i)=>{const t=i/18;return [3.82-2.35*Math.sin(t*Math.PI)**.75,face-.55-(deep-1.1)*t] as const})
  for(const [y,z] of [line[0]!,line.at(-1)!]){k.pole(brass,s*(half+.1),y,z,.13,.16,{rz:Math.PI/2});k.ball(brass,s*(half+.2),y,z,.08)}
  line.slice(1).forEach(([y,z],i)=>{const [a,b]=line[i]!,l=Math.hypot(y-a,z-b);k.box(i%2?strap:0xa3643c,s*(half+.12),(y+a)/2,(z+b)/2,.07,.24,l+.05,{rx:Math.atan2(-(y-a),z-b)},.04)})
  k.within(s*half,0,middle,{ry:s*Math.PI/2},()=>{k.box(brass,0,2.42,.04,1.5,1.42,.12);k.box(ink,0,2.42,.08,1.36,1.28,.08);glow.box(0,2.42,.135,1.22,1.14,.02);k.box(brass,0,2.42,.16,.06,1.2,.04);k.box(brass,0,2.42,.16,1.28,.06,.04)})
 }
 // The back: a wide picture window for a screen, and four round buttons.
 k.within(0,0,back,{ry:Math.PI},()=>{k.box(brass,0,2.28,.04,3.3,2,.12);k.box(ink,0,2.28,.08,3.12,1.82,.08);glow.box(0,2.28,.135,2.92,1.64,.02);for(const x of [-.5,.5])k.box(brass,x,2.28,.16,.05,1.7,.04)
  for(const [x,y] of [[2.55,2.9],[2.95,2.55],[2.15,2.55],[2.55,2.2]] as const)k.pole(cream,x,y,.02,.16,.16,{rx:Math.PI/2})})
}
// Film cans for flower tubs, and an easel with today's instant photo.
function yard(k:Joiner){
 for(const [x,c] of [[3.45,0xf2b63f],[-2.45,0xe8574f]] as const)k.within(x,.38,2.86,{},()=>{
  turned(k,c,0,0,0,[[.4,0],[.4,.72],[.34,.72],[.34,.6],[0,.6]],20);for(const y of [0,.66])turned(k,ink,0,y,0,[[.44,0],[.44,.08],[.38,.1]],20);k.box(cream,0,.38,.4,.42,.26,.03);k.ball(0x5f9a55,0,.72,0,.36,.26,.34)
  for(let i=0;i<10;i++){const a=i*2.4,r=.08+.27*Math.sqrt(i/10);k.ball(i%3?i%2?0xfffdf4:blue.light:0xf7a3b5,r*Math.cos(a),.92-.5*r*r,r*Math.sin(a),.08)}
 })
 k.within(-3.5,.38,2.75,{ry:.18},()=>{for(const s of [-1,1])k.box(timber,s*.34,.78,.02,.07,1.62,.07,{rx:-.14,rz:-s*.12});k.box(timber,0,.72,-.3,.07,1.5,.07,{rx:.22});k.box(timber,0,.56,.13,.95,.07,.12);k.within(0,1.1,.12,{rx:-.14},()=>polaroid(k,1,0,0,0,.92))})
}
export function cameraHouse(site:T.Group){
 const g=group(site),k=joiner(1733),glow=lamps()
 body(k);lens(k,glow);top(k,glow);sides(k,glow);yard(k)
 g.add(k.bake('camera-house'));glow.light(g,0xffe2a0,.16)
 wallSign(g,'꾸익 사진관',2.3,.56,0,4.9,1.94,['#fffaf0','#e9b44a','#23508a']).name='studio-sign'
}
