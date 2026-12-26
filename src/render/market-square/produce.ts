import * as T from 'three'
import type {Joiner} from '../house-kit.ts'
import {lathe} from '../grand-station/kit.ts'
import {wallSign} from '../shop-room.ts'
import {bed,marketHall} from './hall.ts'

const green=0x4f9b51,wood=0xb57f4b,leaf=0x5aa84f
// Each crop is a handful of shapes, small enough to heap by the dozen.
export const crop:Record<string,(k:Joiner,x:number,y:number,z:number,s:number)=>void>={
 tomato(k,x,y,z,s){k.ball(0xe4533f,x,y,z,.13*s,.11*s,.13*s);k.ball(green,x,y+.1*s,z,.06*s,.025*s,.06*s)},
 apple(k,x,y,z,s){k.ball(0xd8413c,x,y,z,.12*s);k.pole(0x6e4a30,x,y+.13*s,z,.012*s,.09*s);k.ball(leaf,x+.05*s,y+.14*s,z,.06*s,.02*s,.035*s,{rz:.4})},
 orange(k,x,y,z,s){k.ball(0xf59a35,x,y,z,.125*s);k.ball(leaf,x,y+.12*s,z,.04*s,.02*s,.04*s)},
 carrot(k,x,y,z,s){k.cone(0xf08a3a,x,y,z+.05*s,.08*s,.42*s,{rx:Math.PI/2});for(let i=-1;i<2;i++)k.ball(leaf,x+i*.04*s,y+.02*s,z-.22*s,.03*s,.03*s,.13*s)},
 corn(k,x,y,z,s){k.ball(0xffd24c,x,y,z+.03*s,.075*s,.075*s,.22*s);for(const e of [-1,1])k.ball(leaf,x+e*.06*s,y-.01*s,z-.1*s,.045*s,.05*s,.2*s,{ry:e*.25})},
 cabbage(k,x,y,z,s){k.ball(0xa9d47a,x,y,z,.17*s);for(let i=0;i<4;i++){const a=i*1.57;k.ball(0x7fbf5a,x+.1*s*Math.cos(a),y-.03*s,z+.1*s*Math.sin(a),.12*s,.13*s,.06*s,{ry:-a+1.57})}},
 eggplant(k,x,y,z,s){k.ball(0x6a4a94,x,y,z,.09*s,.09*s,.2*s);k.ball(green,x,y,z-.18*s,.07*s,.06*s,.05*s)},
 melon(k,x,y,z,s){const g=new T.SphereGeometry(.24*s,18,9);k.put(g,0x4f9b51,x,y,z,undefined,.02,p=>Math.floor(Math.atan2(p.z,p.x)/Math.PI*6+12)%2?1:.62);g.dispose()},
 pumpkin(k,x,y,z,s){const g=new T.SphereGeometry(.26*s,20,8);const p=g.getAttribute('position');for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=1-.09*Math.abs(Math.sin(a*4));p.setXYZ(i,p.getX(i)*r,p.getY(i)*.74,p.getZ(i)*r)}g.computeVertexNormals();k.put(g,0xee8a36,x,y,z);g.dispose();k.pole(0x6f8f45,x,y+.22*s,z,.035*s,.12*s,{rz:.2})}
}
function crateOf(k:Joiner,kind:string,x:number,y:number,z:number,rx=0){
 k.within(x,y,z,{rx},()=>{
  k.box(0x6b4630,0,.09,0,.74,.05,.56);for(const e of [-1,1]){k.box(wood,0,.15,e*.28,.78,.2,.05);k.box(wood,e*.38,.15,0,.05,.2,.6)}
  const wide=['cabbage','melon'].includes(kind),n=wide?2:4
  for(let i=0;i<n*(wide?2:3);i++)crop[kind]!(k,((i%n)-(n-1)/2)*(wide?.36:.18),.2+.02*(i%2),(Math.floor(i/n)-(wide?.5:1))*(wide?.27:.18),wide?.85:.95)
 })
}
export function produceHall(k:Joiner,g:T.Group){
 marketHall(k,g,{wall:0xf6ead0,post:0x7b4a33,trim:0xe9c98f,roof:[0x5c9f54,0xfff5dc],glass:0xffe6a8,floor:0xd6bd98,lamp:0xffe2a0})
 for(const x of [-2.25,0,2.25])bed(k,x,1.15,1.95,0x9a6a42,0xe9c98f,0x6f9a4d)
 ;['tomato','carrot','cabbage','corn','eggplant','orange'].forEach((kind,i)=>crateOf(k,kind,-2.7+i*1.08-(i%2?.12:-.12),1.08,1.22,.24))
 // A stepped stand of fruit at the back.
 for(let j=0;j<3;j++){k.box(wood,0,.45+j*.42,-.95-j*.32,5.9,.09,.42);for(let i=0;i<11;i++){const kind=['apple','melon','orange','pumpkin','tomato'][(i+j*2)%5]!;crop[kind]!(k,-2.75+i*.55,.66+j*.42,-.95-j*.32,kind==='melon'||kind==='pumpkin'?.72:1.15)}}
 // The largest pumpkin of the year rides on the roof.
 crop.pumpkin!(k,0,5.12,1.05,3.1)
 for(const s of [-1,1]){k.ball(leaf,s*.75,4.7,1.25,.5,.12,.26,{rz:-s*.3});crop.carrot!(k,s*1.5,4.52,1.35,1.8);crop.tomato!(k,s*1.05,4.68,1.5,1.6)}
 // Sacks of flour, a scale, garlands of garlic and a loaded hand cart.
 for(const [x,z,c] of [[-3.05,2.25,0xe8d3a4],[-2.62,2.42,0xd9bd87]] as const){lathe(k,c,x,.02,z,[[0,0],[.24,.02],[.27,.24],[.2,.46],[.12,.52],[.19,.64],[0,.6]],12);k.pole(0x9a6a42,x,.54,z,.13,.04)}
 k.within(3.02,.02,2.45,{ry:-.3},()=>{
  k.box(0x9a5a3a,0,.42,0,.9,.1,.58);for(const e of [-1,1]){k.box(0xb8724a,0,.56,e*.29,.92,.2,.05);const w=new T.TorusGeometry(.24,.05,7,18);k.put(w,0x6b4630,.1,.25,e*.36);w.dispose();for(let i=0;i<3;i++)k.box(0xe9c98f,.1,.25,e*.36,.44,.04,.03,{rz:i*1.05});k.pole(0x6b4630,-.68,.5,e*.24,.03,.5,{rz:1.35})}
  for(let i=0;i<5;i++)crop[['pumpkin','melon','cabbage','pumpkin','melon'][i]!]!(k,-.28+(i%3)*.28,.66+(i>2?.22:0),(i%2-.5)*.24,.74)
 })
 for(const s of [-1,1])for(let i=0;i<6;i++)k.ball(i%2?0xfff6e4:0xe4533f,s*3.2,2.78-i*.15,2.02,.08,.09,.08)
 wallSign(g,'농산물 시장',2.7,.6,0,3.72,2.12,['#fff5dc','#5c9f54','#6b4630'])
}
