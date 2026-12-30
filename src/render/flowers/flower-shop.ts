import * as T from 'three'
import {flowerShop} from '../../world/shops/flower-shop.ts'
import {slope,type Joiner} from '../parts/house-kit.ts'
import {arch,archWindow,lamps} from '../grand-station/kit.ts'
import {placed} from '../market-square/index.ts'
import {wallSign} from '../shops/shop-room.ts'
import {litGlass} from '../parts/window-glow.ts'
import {daisy,rose,tulip} from './flower-models.ts'

const mint=0x8fcdbb,white=0xfff8ec,pink=0xf3a0b4,leaf=0x5fae55,heads=[0xf0607f,0xffc83d,white,0xa98be8,0xff9fb5]
const tuft=(k:Joiner,x:number,y:number,z:number,n:number,w:number,d:number)=>{k.ball(leaf,x,y,z,w,.13,d);for(let i=0;i<n;i++){const a=i*2.4,r=Math.sqrt((i+.5)/n);rose(k,heads[(i+n)%5]!,x+r*w*Math.cos(a),y+.1+.03*(i%2),z+r*d*Math.sin(a),.8)}}
// A mint cottage with a glass bay, flowers climbing over the door and buckets
// of the morning's blooms on the step.
function house(k:Joiner,g:T.Group){
 k.stones(0xd8c3a4,0,0,-.1,4.8,.24,3.3,1,.6,0x84776a)
 k.clapboard(mint,.24,2.5,2.15,1.4,11,0x5f9a8a)
 k.gable({line:slope(2.55,1.75,7,.35),y:2.72,half:2.35,fill:0xfbe9d6,wall:2.25,trim:white,colors:[0xe98da2,0xdd7b93,0xf5a9b8],tile:'round',step:.3})
 // The glass bay in front, full of pots.
 for(const s of [-1,1]){
  const pane=new T.Mesh(new T.BoxGeometry(1.35,1.35,.5));pane.position.set(s*1.4,1.5,1.62);litGlass(pane,0xcdf0ea,.12,1);g.add(pane)
  k.box(white,s*1.4,.72,1.62,1.5,.24,.62);k.box(white,s*1.4,2.22,1.62,1.52,.12,.62);for(let i=0;i<4;i++)k.box(white,s*1.4-.66+i*.44,1.5,1.88,.05,1.4,.05);k.box(white,s*1.4,1.5,1.885,1.36,.05,.04)
  k.valance([pink,white],s*1.4,2.34,2.02,1.6,8,.2);k.box(pink,s*1.4,2.4,1.85,1.6,.07,.42,{rx:.3})
  tuft(k,s*1.4,.92,1.98,11,.66,.1)
 }
 // A round-topped door under a rose arch.
 k.box(0x4f9a8a,0,1.2,1.48,.86,1.9,.08);archWindow(k,g,0,1.28,1.53,.5,.86,1,0xffe6ae,white);k.ball(0xeab54c,.32,1.1,1.56,.045)
 arch(k,white,0,2,1.66,.62,.1,11);for(const s of [-1,1])k.box(white,s*.62,1.14,1.66,.1,1.75,.14)
 for(let i=0;i<21;i++){const t=i/20,a=(t*1.7-.35)*Math.PI,side=a<0||a>Math.PI,x=side?(a<0?.62:-.62):.64*Math.cos(a),y=side?2-(a<0?-a:a-Math.PI)*1.1:2+.64*Math.sin(a);k.ball(leaf,x,y,1.74,.12,.1,.1);rose(k,heads[i%3===0?2:i%2?0:4]!,x+.05*Math.cos(i*2),y+.05*Math.sin(i*2),1.84,.85)}
 k.box(0xe6d3b2,0,.12,2.05,1.2,.16,.6)
 // Buckets of cut flowers on the step.
 for(const [x,z,c,kind] of [[-2.1,2.35,0x7fb7c9,0],[-1.62,2.5,0xf0d9a8,1],[-1.12,2.36,0x7fb7c9,2],[1.12,2.36,0xf0d9a8,2],[1.62,2.5,0x7fb7c9,0],[2.1,2.35,0xf0d9a8,1]] as const){
  k.cone(c,x,.02,z,.26,.7,{rx:Math.PI});k.pole(c,x,.2,z,.2,.4)
  for(let i=0;i<7;i++){const a=i*2.4,r=.07*Math.sqrt(i);[tulip,rose,daisy][kind]!(k,heads[(i+kind*2)%5]!,x+r*Math.cos(a),.68+.05*(i%3),z+r*Math.sin(a),1.2);k.ball(leaf,x+r*.8*Math.cos(a),.46,z+r*.8*Math.sin(a),.08)}
 }
 // One great pink flower on the gable, and window boxes at the sides.
 for(let i=0;i<8;i++){const a=i*.785;k.ball(i%2?0xff9fc6:0xffb8d3,.36*Math.cos(a),4.05+.36*Math.sin(a),2.36,.21,.21,.07)}k.ball(0xffd045,0,4.05,2.43,.19,.19,.09)
 for(const s of [-1,1])for(const z of [-.55,.6]){k.box(white,s*2.3,1.55,z,.08,.95,.7);k.box(0xbfe6ea,s*2.33,1.55,z,.05,.8,.56);k.box(0xb0764a,s*2.42,.96,z,.24,.2,.8);for(let i=0;i<5;i++)rose(k,heads[i]!,s*2.44,1.12,z-.3+i*.15,.75)}
 k.box(white,1.35,4.05,-.7,.5,1.1,.5);k.box(pink,1.35,4.62,-.7,.62,.12,.62)
 lamps(g,0xffe2a0,[[-.62,2.62,1.9],[.62,2.62,1.9]],.1,.35,1.7)
 wallSign(g,'송이송이 꽃집',2.1,.46,0,3.02,2.42,['#fff8ec','#e98da2','#4f7f6a'])
}
export const flowerCottage=(home:T.Object3D)=>placed(home,flowerShop,'flower-shop',271,house)
