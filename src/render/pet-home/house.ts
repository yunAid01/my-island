import * as T from 'three'
import {joiner,slope,type Joiner} from '../parts/house-kit.ts'
import {textured} from '../parts/material-grain.ts'
import {ball,limb,melt,sculpt} from '../parts/soft-form.ts'
import {mix} from '../parts/soft-parts.ts'
import {group} from '../pets/toys.ts'
import {hookAt,hooks,petHouse as size} from '../../world/pet-home/data.ts'
import {hungSatchel} from './bag.ts'

// A cottage with a puppy's face: tiles for hair, floppy ears over the eaves,
// and a round doorway to run in and out of.
const {PI,sin,cos,sqrt,max,min}=Math
const milk=0xfff1d6,honey=0xe0a560,oak=0xa9713f,dark=0x6d4630,berry=0xe5636b,mint=0x57b59a,sun=0xffc83d,brown=0xc98350,ink=0x43302b
const {half:w,deep:d,base,wall,door}=size,roofY=base+wall
const fur=textured(new T.MeshStandardMaterial({name:'Pet house plush',vertexColors:true,roughness:.92}),'fur')
const gap=(y:number)=>{const v=y-base-door.straight;return v<=0?door.half:sqrt(max(0,door.half**2-v*v))}
function gableWall(k:Joiner,line:readonly (readonly [number,number])[],doorway:boolean){
 const rows=13,top=roofY+line[0]![1]-.12,h=(top-base)/rows
 const reach=(y:number)=>{if(y<=roofY)return w;const v=y-roofY;for(let i=1;i<line.length;i++){const [r0,y0]=line[i-1]!,[r1,y1]=line[i]!;if(v<=y0&&v>=y1)return r0+(r1-r0)*(y0-v)/(y0-y1)-.08}return 0}
 for(let j=0;j<rows;j++){
  const y=base+(j+.5)*h,out=min(reach(y+h/2),reach(y-h/2)),hole=doorway&&y-h/2<base+door.straight+door.half?gap(y-h/2):0
  if(out<.08)continue
  for(const [z,c,t] of [[d-.035,milk,.07],[d-.1,0xe7c491,.07]] as const){
   if(hole<=.02)k.box(c,0,y,z,out*2,h-.012,t,undefined,.03)
   else for(const s of [-1,1])k.box(c,s*(out+hole)/2,y,z,out-hole,h-.012,t,undefined,.03)
  }
 }
 // One plain board behind closes the steps under the roof line.
 const cut=new T.Shape([...line].map(([r,y])=>new T.Vector2(max(0,r-.1),y-.06)).concat([...line].reverse().map(([r,y])=>new T.Vector2(-max(0,r-.1),y-.06)))),board=new T.ExtrudeGeometry(cut,{depth:.06,bevelEnabled:false})
 k.put(board,0xf6e3bf,0,roofY,d-.11,undefined,.01);board.dispose()
 if(!doorway)return
 // A frame of rounded blocks hides the saw cuts round the door.
 for(const s of [-1,1])for(let i=0;i<2;i++)k.box(i%2?0xf08a7f:berry,s*(door.half+.03),base+door.straight*(i+.5)/2,d-.03,.15,door.straight/2-.012,.24)
 for(let i=0;i<9;i++){const a=(i+.5)*PI/9;k.box(i%2?0xf08a7f:berry,(door.half+.03)*cos(a),base+door.straight+(door.half+.03)*sin(a),d-.03,.15,(door.half+.03)*PI/9+.015,.24,{rz:a})}
}
function shell(k:Joiner){
 k.stones(0xd9ccb8,0,0,0,w*2+.24,base-.03,d*2+.24,1,.42)
 k.box(oak,0,base-.02,0,w*2+.1,.05,d*2+.1)
 for(let i=0;i<9;i++)k.box(i%2?0xd9a062:0xcf9455,(i-4)*w*2/9,base+.02,0,w*2/9-.012,.03,d*2-.1,undefined,.05)
 // Hollow all the way through: thin walls, boards outside, paper inside.
 for(const s of [-1,1]){k.box(0xe9cf9f,s*(w-.1),base+wall/2,0,.05,wall,d*2-.1);for(let i=0;i<8;i++)k.box(milk,s*(w-.035),base+wall/2,(i-3.5)*d*2/8,.07,wall,d*2/8-.012,undefined,.045)}
 k.box(0xf4d9ac,0,base+wall/2,-d+.1,w*2-.1,wall,.05)
 for(const x of [-w,w])for(const z of [-d,d])k.box(honey,x*.985,base+wall/2,z*.985,.13,wall+.04,.13)
 // Three cushions, a rug and a night light within.
 for(const [x,z,c] of [[-.95,-.55,mint],[0,-.72,berry],[.95,-.55,sun]] as const){k.ball(c,x,base+.11,z,.42,.1,.36);k.ball(milk,x,base+.17,z,.3,.055,.25)}
 k.pole(0x8fcbd6,0,base+.045,.45,.5,.02)
}
function roof(k:Joiner){
 const line=slope(w+.36,1.32,6,.12)
 k.gable({line,y:roofY,half:d+.28,fill:0xe7c491,wall:.02,trim:honey,colors:[0xf2a65a,0xe99449,0xf7b76e],tile:'round',step:.3})
 return line
}
function yard(k:Joiner){
 // Doorstep, bowls with a rim, a bone and a ball.
 k.box(0xe3d6c0,0,.075,d+.42,1.35,.15,.56);k.box(0xcdbfa9,0,.035,d+.8,1.6,.07,.36)
 for(const [x,c] of [[1.15,berry],[1.63,0x4c9fd0]] as const){
  const g=new T.LatheGeometry([[0,.02],[.2,0],[.22,.03],[.17,.14],[.14,.14],[.12,.07],[0,.06]].map(([r,y])=>new T.Vector2(r!,y!)),18)
  k.put(g,c,x,0,d+.72);g.dispose();k.pole(c===berry?0x9a6238:0xa9e0f0,x,.095,d+.72,.13,.02)
 }
 k.within(-1.25,.06,d+.62,{ry:.5},()=>{k.pole(0xfff8ea,0,0,0,.045,.34,{rz:PI/2});for(const s of [-1,1])for(const e of [-1,1])k.ball(0xfff8ea,s*.18,0,e*.055,.07,.06,.065)})
 // A rail with a hook for every satchel, standing on two posts of its own.
 const rail=hookAt(0)
 for(const s of [-1,1]){k.pole(honey,rail.x,.55,s*1.12,.06,1.1);k.ball(berry,rail.x,1.12,s*1.12,.085);k.box(0xcdbfa9,rail.x,.03,s*1.12,.26,.08,.26)}
 k.box(honey,rail.x,rail.y+.16,0,.07,.13,2.2);k.box(milk,rail.x+.04,rail.y+.16,0,.02,.07,2.02)
 for(let i=0;i<hooks;i++){const h=hookAt(i);k.pole(dark,h.x+.075,h.y+.11,h.z,.017,.12,{rz:PI/2});k.ball(dark,h.x+.135,h.y+.115,h.z,.026)}
 k.pot(0xd97d58,0x6aa851,0xff9fb0,-w-.02,d+.42,1.15);k.pot(0x5aa6b5,0x7ab55c,0xffd55c,w+.12,d+.36,.95)
}
// Ears lie flat on the tiles, then flop over the eaves.
const ears=()=>[-1,1].map(s=>sculpt([{form:melt(.24,ball(-s*.78,.64,0,.3,.13,.22,-s*.6),ball(-s*.4,.38,0,.42,.14,.32,-s*.6),ball(-s*.04,.09,0,.27,.16,.38,-s*.85),ball(s*.1,-.25,0,.15,.44,.38)),
 paint:(_,y)=>mix(0xb8703f,brown,min(1,max(0,(.75-y)/.9))),cell:.05}]))
const face=()=>sculpt([
 {form:ball(0,0,0,.36,.21,.12),paint:0xfffaf0,cell:.04},
 {form:ball(0,.09,.1,.115,.075,.07),paint:ink,cell:.026},{form:ball(-.03,.118,.155,.03,.015,.012),paint:0xffffff,cell:.012},
 ...[-1,1].flatMap(s=>[{form:ball(s*.4,.17,.0,.075,.1,.05),paint:ink,cell:.024},{form:ball(s*.4-.025,.205,.044,.027,.03,.014),paint:0xffffff,cell:.012},{form:ball(s*.53,-.02,-.005,.1,.06,.035),paint:0xffb0a6,cell:.026},
  {form:limb([[0,0,.115],[s*.06,-.06,.115],[s*.15,-.05,.1]],[.016,.018,.012]),paint:0x7a4a3c,cell:.018}])
])
function sculpted(parent:T.Object3D,g:T.BufferGeometry,name:string){const m=new T.Mesh(g,fur);m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m}
let lettering:T.Material|undefined
function nameBoard(parent:T.Object3D){
 if(typeof document==='undefined')return
 if(!lettering){
  const c=document.createElement('canvas');c.width=384;c.height=184
  const p=c.getContext('2d')!;p.fillStyle='#fff4d6';p.fillRect(0,0,384,184);p.strokeStyle='#e5636b';p.lineWidth=10;p.strokeRect(9,9,366,166)
  p.fillStyle='#6d4630';p.font='900 104px Jua,system-ui,sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText('펫 집',192,98)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;lettering=new T.MeshStandardMaterial({map,roughness:.8})
 }
 const m=new T.Mesh(new T.PlaneGeometry(.82,.39),lettering);m.position.set(0,1.02,.037);m.userData.ownGeometry=true;parent.add(m)
}
export function petCottage(parent:T.Object3D,seed=0){
 const root=group(parent),k=joiner(2311+seed);root.name='pet-house'
 const line=roof(k);shell(k);gableWall(k,line,true);k.within(0,0,0,{ry:PI},()=>gableWall(k,line,false));yard(k)
 root.add(k.bake('pet-house-wood'))
 const pair=ears(),mask=sculpted(root,face(),'pet-house-face');mask.position.set(0,roofY+.36,d+.03)
 pair.forEach((g,i)=>{const m=sculpted(root,g,'pet-house-ear');m.position.set((i?1:-1)*(w+.28),roofY+.1,d-.1)})
 const post=group(root,-w-1.02,0,d+.45),p=joiner(2399)
 p.pole(honey,0,.42,0,.05,.84);p.box(honey,0,1.02,0,.9,.46,.07);p.ball(berry,0,1.27,0,.07);post.rotation.y=.25;post.add(p.bake('pet-house-sign'))
 for(const s of [-1,1]){const board=group(post);board.rotation.y=s>0?0:PI;nameBoard(board)}
 const bags=Array.from({length:hooks},(_,i)=>{const h=hookAt(i),b=hungSatchel();b.position.set(h.x+.1,h.y-.08,h.z);b.rotation.y=-PI/2;b.scale.setScalar(.8);root.add(b);return b})
 return {root,bags}
}
