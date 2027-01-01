import * as T from 'three'
import {railJoiner,hoop,turned,panes} from '../../island-rail/parts.ts'
import {trainShape} from '../../../world/build/rides-more.ts'
import {moving} from './moving.ts'

const white=0xfff6e6,red=0xe0604c,steel=0x59636c,gold=0xf0b94a,oak=0x9a6640,tau=Math.PI*2
const paints=[0x4f9f8a,0xf2a94f,0x6b9fd0] as const,{r,cars,out,seat,rail}=trainShape
export function trainModel(){
 const k=railJoiner(1211),root=new T.Group(),glow=panes()
 turned(k,0xc9bca6,0,0,0,[[out,-.5],[out,.04],[out-.1,.1],[1.9,.1],[1.9,-.1]],44);turned(k,0x93bd63,0,0,0,[[1.92,.02],[1.86,.14],[1.2,.24],[0,.3]],32)
 for(let i=0;i<30;i++){const a=i/30*tau;k.box(oak,r*Math.sin(a),.12,r*Math.cos(a),.13,.07,.86,{ry:a},.09)}
 for(const s of [-1,1])hoop(k,steel,0,.175,0,r+s*.25,.032,{rx:Math.PI/2})
 for(let i=0;i<22;i++){const a=i/22*tau;k.ball(i%2?0xe7dcc6:0xd6c9b2,1.93*Math.sin(a),.12,1.93*Math.cos(a),.15,.11,.13,{ry:a})}
 // A tiny station in the middle: clock post, lamp, fir trees and flowers.
 k.box(0xe2b27c,0,.32,0,1.3,.12,.86);k.box(white,0,.9,-.12,1.02,1.06,.46);k.box(0xd9a56e,0,.52,.13,1.06,.3,.03);for(const s of [-1,1])k.box(oak,s*.5,.9,.12,.07,1.08,.07)
 for(const s of [-1,1])k.box(red,0,1.53,-.12+s*.25,1.34,.08,.62,{rx:s*.5});k.box(0xb94b3a,0,1.69,-.12,1.36,.08,.12)
 k.box(0x4f7f9a,-.26,.72,.13,.3,.66,.05);k.box(oak,.22,.98,.13,.4,.36,.05);glow.box(.22,.98,.16,.32,.28,.02)
 turned(k,white,0,1.36,.24,[[0,-.05],[.15,-.05],[.15,.05],[0,.05]],18,{rx:Math.PI/2});hoop(k,gold,0,1.36,.29,.15,.022);k.box(steel,0,1.4,.3,.02,.09,.01);k.box(steel,.03,1.36,.3,.07,.02,.01)
 for(const [x,z,h] of [[-1.05,-.5,1.15],[1.05,-.62,.95],[-.35,-1.15,.9]] as const){k.pole(oak,x,.34,z,.06,.3);for(let j=0;j<3;j++)k.put(new T.ConeGeometry(.36-j*.09,h*.5,9),[0x4f8d55,0x5b9c5f,0x6aab69][j]!,x,.42+h*(.24+j*.24),z,undefined,.04)}
 for(let i=0;i<14;i++){const a=i*2.4,d=1.25+.35*((i*.618)%1);if(Math.cos(a)*d<-.3&&Math.abs(Math.sin(a)*d)<1.2)continue;k.ball(0x6fa653,d*Math.sin(a),.24,d*Math.cos(a),.09,.08,.09);k.ball([0xff9fb0,0xffd36a,0xfff6e6][i%3]!,d*Math.sin(a),.34,d*Math.cos(a),.065,.05,.065)}
 // A signal at the crossing, outside the sweep of the cars.
 root.add(k.bake('isle-work-train',true));glow.light(root,0xffdf9c,.15,1.6)
 root.add(moving('coach',0,engine()));for(let i=1;i<cars;i++)root.add(moving('coach',i,wagon(i-1)))
 return root
}
type Kit=ReturnType<typeof railJoiner>
const wheels=(k:Kit,zs:readonly number[],size:number)=>{for(const z of zs){k.pole(steel,0,size,z,.03,.56,{rz:Math.PI/2});for(const s of [-1,1]){turned(k,steel,s*.25,size,z,[[0,-.03],[size,-.03],[size,.03],[0,.03]],14,{rz:Math.PI/2});turned(k,gold,s*.285,size,z,[[0,-.01],[size*.55,-.01],[0,.03]],10,{rz:-s*Math.PI/2})}}}
// Each car faces +z and carries its rider over the middle of its own length.
function engine(){
 const k=railJoiner(1213),h=seat
 wheels(k,[.34,-.1],.13);wheels(k,[-.44],.17);k.box(0xb94b3a,0,.27,0,.78,.14,1.34)
 turned(k,0x3f8f7c,0,.56,.36,[[0,-.34],[.27,-.34],[.27,.34],[0,.36]],18,{rx:Math.PI/2});for(const z of [.12,.5])hoop(k,gold,0,.56,z,.275,.02)
 turned(k,white,0,.56,.71,[[0,-.01],[.2,-.01],[.2,.03],[0,.05]],18,{rx:Math.PI/2});k.ball(0x3c3a42,-.08,.6,.755,.03);k.ball(0x3c3a42,.08,.6,.755,.03);k.tube(0xb0543f,.014,[[-.06,.53,.765],[0,.505,.775],[.06,.53,.765]],5)
 turned(k,steel,0,.78,.5,[[.07,0],[.07,.2],[.15,.34],[.15,.4],[.1,.4],[.1,.3]],12);k.ball(gold,0,.84,.2,.1,.11,.1)
 k.cone(red,0,.2,.78,.3,.24,{rx:Math.PI/2+.25});turned(k,gold,0,.84,.69,[[0,-.06],[.08,-.06],[.09,.05],[0,.06]],12,{rx:Math.PI/2})
 k.box(0xe7b07a,0,h-.05,-.22,.66,.1,.44);for(const s of [-1,1]){k.box(0x3f8f7c,s*.38,.5,-.28,.07,.44,.74);k.box(gold,s*.38,.74,-.28,.1,.06,.78)}k.box(0x3f8f7c,0,.56,-.64,.8,.62,.07);k.box(gold,0,.88,-.64,.86,.06,.11)
 k.box(steel,0,.24,-.74,.1,.07,.22)
 return k.bake('isle-train-engine',true)
}
const built:T.Mesh[]=[]
function wagon(i:number){
 if(built[i])return built[i]!.clone()
 const k=railJoiner(1217+i),c=paints[i]!
 wheels(k,[.34,-.36],.13);k.box(oak,0,.27,0,.74,.12,1.16);k.box(0xe7b07a,0,seat-.05,-.14,.64,.1,.5)
 for(const s of [-1,1]){k.box(c,s*.37,.5,0,.07,.42,1.1);k.box(gold,s*.37,.73,0,.1,.055,1.14);k.within(s*.41,.5,0,{ry:s*Math.PI/2},()=>{turned(k,white,0,0,0,[[0,-.02],[.13,-.02],[.13,.02],[0,.02]],14,{rx:Math.PI/2})})}
 k.box(c,0,.5,.55,.74,.4,.07);k.box(gold,0,.72,.55,.8,.055,.1);k.box(c,0,.58,-.55,.74,.56,.07);k.box(gold,0,.88,-.55,.8,.055,.1)
 k.box(steel,0,.24,.68,.08,.06,.26);if(i<2)k.box(steel,0,.24,-.68,.08,.06,.26);else k.ball(red,0,.5,-.61,.05)
 return built[i]=k.bake('isle-train-wagon-'+i,true)
}
