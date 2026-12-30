import {tileGeometry} from '../draw/draw-savings.ts'
import type * as T from 'three'
import {joiner} from '../parts/house-kit.ts'
import type {Kit} from '../shops/shop-room.ts'
import {harborBoatShop} from '../../world/harbor-town/boat-shop.ts'
import {wallSign} from '../shops/shop-room.ts'
import {belvedere,domeHouses} from '../../world/harbor-town/quay.ts'
import {archTrim,blue,brass,dome,rope,stone,timber,turned,type Lamps} from './masonry.ts'

const leaf=0x5c9a4c,flower=[0xe9688a,0xf6a6b8,0xf3c04f]
function windowBay(k:Kit,glow:Lamps,ox:number,oy:number,oz:number,x:number,y:number,z:number,w:number,h:number){
 glow.arch(w,h,ox+x,oy+y,oz+z+.03)
 k.within(x,y,z,{},()=>{
  archTrim(k,blue.roof,w,h,.05,.1,.14)
  k.box(blue.deep,0,h*.46,.06,.05,h*.92,.05);k.box(blue.deep,0,h*.5,.06,w,.05,.05);k.box(stone.white,0,-.07,.12,w+.42,.13,.34)
  k.box(timber,0,.04,.22,w+.1,.15,.2);for(let i=0;i<7;i++){k.ball(leaf,(i/6-.5)*w,.17,.23,.09,.09,.09);if(i%2)k.ball(flower[i%3]!,(i/6-.5)*w,.25,.27,.055)}
 })
}
function doorway(k:Kit,x:number,z:number,c:number){
 k.within(x,0,z,{},()=>{
  archTrim(k,stone.warm,1.05,1.95,.04,.17,.24)
  for(let i=-2;i<=2;i++){const w=.205,tall=1.95-.53+Math.sqrt(Math.max(0,.525**2-(Math.abs(i)*w+.05)**2));k.box(c,i*w,tall/2,.0,w-.012,tall,.1)}
  for(const y of [.45,1.25])k.box(blue.deep,0,y,.065,.98,.07,.03)
  k.ball(brass,.33,.92,.1,.05);k.box(stone.white,0,.05,.35,1.5,.12,.6)
 })
}
// A squat white house with softened corners: a main hall under a dome and a
// lower wing beside it, so that a row of them steps along the quay.
function house(k:Kit,glow:Lamps,n:number){
 const s=domeHouses[n]!,side=n%2?1:-1,y=s.lift
 k.within(s.x,0,s.z,{},()=>{
  k.stones(stone.shade,0,-.05,0,s.w*2,y+.36,s.d*2,y?2:1,.75,0xa9a99f)
  k.within(0,y,0,{},()=>{
   const hall=-side*s.w*.3,wing=side*s.w*.6,hw=s.w*.68,ww=s.w*.42
   k.within(hall,0,0,{},()=>k.loft(stone.white,[[0,hw+.05,s.d*.93],[.4,hw,s.d*.9],[2.5,hw-.05,s.d*.87],[2.75,hw-.07,s.d*.86]],9))
   k.within(wing,0,.1,{},()=>k.loft(stone.warm,[[0,ww+.02,s.d*.82],[1.95,ww-.02,s.d*.79]],9))
   k.box(stone.white,hall,2.78,0,hw*2+.16,.18,s.d*1.86);k.box(blue.roof,hall,2.63,s.d*.87,hw*1.9,.12,.06)
   k.box(blue.roof,wing,2.02,.1,ww*2+.2,.15,s.d*1.74);k.box(stone.white,wing,2.14,.1,ww*2,.1,s.d*1.6)
   dome(k,hall,2.86,0,Math.min(hw,s.d*.86)*.86,.34,.36,.92)
   const f=s.d*.89
   doorway(k,hall-hw*.38,f,n%2?0x2f8f8a:blue.roof)
   windowBay(k,glow,s.x,y,s.z,hall+hw*.45,.85,f,.72,1.25);windowBay(k,glow,s.x,y,s.z,wing,.75,s.d*.81+.1,.66,1.0)
   // Striped shade over the door on two thin poles.
   for(let i=-3;i<=3;i++)k.box(i%2?stone.white:n%2?0xe9745f:blue.light,hall-hw*.38+i*.23,2.24-.02,f+.42,.232,.05,.95,{rx:.3})
   k.valance([stone.white,n%2?0xe9745f:blue.light],hall-hw*.38,2.09,f+.88,1.62,7,.16)
   k.box(stone.warm,wing+side*ww*.4,2.6,-s.d*.3,.4,.95,.4);k.box(blue.deep,wing+side*ww*.4,3.1,-s.d*.3,.52,.1,.52)
   if(y)for(let i=0;i<2;i++)k.box(stone.white,hall-hw*.38,-y+.14+i*.19-.05,f+.78-i*.27,1.6,.2,.3)
  })
  for(const [i,x] of [-s.w+.32,s.w-.3].entries())k.pot(i?0xc9764f:0x4b8fc7,leaf,flower[(n+i)%3]!,x,s.d+.16,1.35)
 })
}
export function domeRow(parent:T.Object3D,glow:Lamps){
 const k=joiner(911)
 domeHouses.forEach((_,n)=>house(k,glow,n))
 // Washing lines and bunting link the houses above the gaps.
 const gaps=[-16.9,-23.5,-30]
 for(const [i,x] of gaps.entries()){
  k.tube(rope,.02,[[x-1.1,2.75,92.4],[x,2.4,92.5],[x+1.1,2.75,92.4]],5)
  for(let j=-2;j<=2;j++)k.box([blue.light,stone.white,0xe9745f,0xf3c04f][(j+2+i)%4]!,x+j*.4,2.4+.05*j*j-.17,92.5,.24,.3,.025,{rz:.04*j})
 }
 const {x,z,r}=belvedere
 k.within(x,0,z,{},()=>{
  turned(k,stone.white,0,-.02,0,[[r+.2,0],[r+.2,.16],[r,.18],[r,.32],[0,.32]],32)
  for(let i=0;i<8;i++){
   const a=(i+.5)*Math.PI/4,px=(r-.32)*Math.cos(a),pz=(r-.32)*Math.sin(a)
   turned(k,stone.white,px,.32,pz,[[.2,0],[.2,.12],[.13,.2],[.115,2],[.19,2.12],[.19,2.24],[0,2.24]],14)
  }
  turned(k,stone.white,0,2.54,0,[[r-.5,0],[r+.05,0],[r+.1,.12],[r+.1,.3],[r-.1,.36],[r-.5,.36]],32)
  dome(k,0,2.86,0,r*.92,0,.38,.72)
  // A brass telescope on a tripod under the dome.
  for(let i=0;i<3;i++){const a=i*2.09+.5;k.pole(timber,.17*Math.cos(a),.75,.17*Math.sin(a),.028,.95,{rz:.36*Math.cos(a),rx:-.36*Math.sin(a)})}
  k.pole(brass,0,1.32,.1,.085,.85,{rx:Math.PI/2-.2});k.pole(blue.deep,0,1.42,.56,.1,.14,{rx:Math.PI/2-.2})
 })
 const homes=k.bake('dome-houses');tileGeometry(homes.geometry,6);parent.add(homes)
 // A slim shop sign reuses the first facade. No paving/building footprint changes.
 wallSign(parent,harborBoatShop.name,2.65,.35,harborBoatShop.x+.72,2.51,harborBoatShop.z+1.92,['#fff6df','#398b88','#24565e'])
}
