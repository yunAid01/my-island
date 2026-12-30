import * as T from 'three'
import {heart,plate} from '../../furniture-sets/kit.ts'
import {lamps} from '../../grand-station/kit.ts'
import {slope,type Joiner} from '../../parts/house-kit.ts'
import {wallSign} from '../../shops/shop-room.ts'
import {litGlass} from '../../parts/window-glow.ts'
import {door,glass} from './houses.ts'

// A bright blue house with a heart for a window and two more above the ridge,
// like the ones that float round her in the drawing.
export function seoyeonHouse(k:Joiner,g:T.Group){
 const blue=0x3f72ff,deep=0x1f3f9e,white=0xfff8ec,pink=0xff8f7d,coral=0xffa08a,sky=0xa9f3fb
 k.stones(0xc3cbdc,0,0,0,4.5,.28,3,1,.6,0x6e7a94);k.clapboard(blue,.28,2.4,2.1,1.3,9,0x2c55cc)
 k.gable({line:slope(2.55,2.05,7,.3),y:2.66,half:2.2,fill:blue,wall:2.1,trim:white,colors:[0x2a2b30,0x34363d,0x222328],tile:'round',step:.3})
 plate(k,white,heart(.62),.12,0,3.72,2.1);const pane=new T.Mesh(new T.ShapeGeometry(heart(.48),12));pane.position.set(0,3.72,2.235);litGlass(pane,0xffd9e6,.2,1);g.add(pane)
 // Two coral hearts float over the ridge, as they do round her in the drawing.
 for(const [x,y,r,tilt] of [[-.75,5.15,.42,-.3],[.85,5.55,.5,.25]] as const){k.pole(white,x*.8,y-.75,.5,.03,1.2);k.within(x,y,.5,{rz:tilt},()=>plate(k,coral,heart(r),.2,0,0,0))}
 door(k,pink,0,1.35,white,1);glass(k,g,white,-1.38,1.48,1.34,.86,.92);glass(k,g,white,1.38,1.48,1.34,.86,.92)
 k.valance([white,sky],0,2.24,1.86,1.5,8,.18);k.box(deep,0,2.3,1.6,1.5,.07,.55,{rx:.3})
 for(const x of [-1.38,1.38]){k.box(deep,x,.86,1.5,1.05,.2,.28);for(let i=0;i<6;i++)k.ball([0xff8fab,0xffffff,0xffe07a][i%3]!,x-.42+i*.17,1.03+.04*(i%2),1.54,.09)}
 // Two giant coral running shoes dry on the front step.
 for(const s of [0,1])k.within(-1.95+s*.52,0,2.12+s*.1,{ry:.12-s*.3},()=>{k.box(white,0,.07,0,.36,.12,.86);k.ball(pink,0,.22,.12,.19,.17,.34);k.ball(pink,0,.34,-.2,.18,.24,.22);for(let i=0;i<3;i++)k.box(white,0,.385-.035*i,.05+i*.11,.2,.03,.04)})
 // A stretching rail with a towel, and a pot of hearts.
 for(const s of [-1,1])k.pole(0xdfe5ef,1.85+s*.5,.5,2.15,.04,1);k.pole(0xdfe5ef,1.85,1,2.15,.045,1.1,{rz:Math.PI/2});k.box(sky,1.95,.84,2.15,.42,.36,.12)
 k.pot(0xffffff,0x4d9450,0xff6f9f,2.5,1.3,1.2)
 lamps(g,0xffe6ae,[[-.78,2.05,1.55],[.78,2.05,1.55]],.09,.35,1.7)
 wallSign(g,'서연이네',1.5,.42,0,2.84,2.3,['#fffaf0','#f35b8e','#1f3f9e'])
}
