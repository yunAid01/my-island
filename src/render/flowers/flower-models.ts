import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import type {FlowerKind} from '../../world/nature/flower-decor.ts'

// The florist's pieces. All blossoms come from these few hand-shaped heads,
// so a bed and an arch are one family.
const stem=0x4c9a4e,leaf=0x5fae55,soil=0x7a5238,wood=0xb0764a,white=0xfff8ec
type Head=(k:Joiner,c:number,x:number,y:number,z:number,s:number)=>void
export const tulip:Head=(k,c,x,y,z,s)=>{k.pole(stem,x,y-.16*s,z,.014,.34*s);for(let i=0;i<3;i++){const a=i*2.1;k.ball(c,x+.035*s*Math.cos(a),y+.06*s,z+.035*s*Math.sin(a),.055*s,.1*s,.055*s,{rz:-.18*Math.cos(a),rx:.18*Math.sin(a)})}k.ball(leaf,x+.05*s,y-.17*s,z,.025*s,.15*s,.05*s,{rz:-.3})}
export const rose:Head=(k,c,x,y,z,s)=>{k.ball(c,x,y,z,.1*s,.08*s,.1*s);k.ball(new T.Color(c).multiplyScalar(1.18).getHex(),x,y+.045*s,z+.01,.062*s,.05*s,.062*s)}
export const daisy:Head=(k,c,x,y,z,s)=>{for(let i=0;i<7;i++){const a=i*.898;k.ball(c,x+.085*s*Math.cos(a),y+.085*s*Math.sin(a),z,.05*s,.05*s,.018*s)}k.ball(0xffc93c,x,y,z+.02*s,.05*s,.05*s,.03*s)}
function bush(k:Joiner,x:number,y:number,z:number,w:number,h:number,d:number,n:number,colors:readonly number[],s=1){
 k.ball(leaf,x,y,z,w,h,d)
 for(let i=0;i<n;i++){const v=1-(i+.5)/n*1.25,a=i*2.4,r=Math.sqrt(Math.max(0,1-v*v));rose(k,colors[i%colors.length]!,x+r*Math.cos(a)*w,y+v*h,z+r*Math.sin(a)*d,s)}
}
const ring=(r:number,t:number,arc=Math.PI*2)=>new T.TorusGeometry(r,t,7,26,arc)
const put=(k:Joiner,g:T.BufferGeometry,c:number,x:number,y:number,z:number,turn={})=>{k.put(g,c,x,y,z,turn);g.dispose()}
function bedOf(k:Joiner,w:number,d:number){k.box(soil,0,.05,0,w,.1,d);for(const s of [-1,1]){k.box(wood,0,.07,s*d/2,w+.08,.14,.06);k.box(wood,s*w/2,.07,0,.06,.14,d)}}
const makers:Record<FlowerKind,(k:Joiner)=>void>={
 tulipbed(k){bedOf(k,1.7,1.3);const c=[0xf2585b,0xffc83d,0xff8fb8,0xfff4e2];for(let j=0;j<4;j++)for(let i=0;i<7;i++)tulip(k,c[j]!,-.69+i*.23,.42+.05*((i+j)%3),-.45+j*.3,1)},
 rosearch(k){
  for(const z of [-.16,.16]){for(const s of [-1,1])k.pole(white,s*.8,.85,z,.035,1.7);put(k,ring(.8,.035,Math.PI),white,0,1.7,z)}
  for(let i=0;i<=12;i++){const a=i/12*Math.PI;k.box(white,.8*Math.cos(a),1.7+.8*Math.sin(a),0,.05,.05,.34,{rz:a})}
  for(let i=0;i<34;i++){const t=i/33,a=(t*1.9-.45)*Math.PI,side=a<0||a>Math.PI,x=side?(a<0?.8:-.8):.8*Math.cos(a),y=side?1.7-(a<0?-a:a-Math.PI)*1.12:1.7+.8*Math.sin(a);k.ball(leaf,x,y,.12*Math.sin(i*2),.15,.12,.2);rose(k,[0xf0476a,0xff93ad,0xfff1ec][i%3]!,x+.09*Math.cos(i*1.7),y+.06*Math.sin(i),.2*(i%2?1:-1),.95)}
 },
 sunflowers(k){
  for(let i=0;i<5;i++){k.box(white,-.72+i*.36,.36,.16,.14,.72,.05);k.cone(white,-.72+i*.36,.78,.16,.09,.14)}for(const y of [.24,.54])k.box(white,0,y,.13,1.7,.08,.04)
  for(let i=0;i<4;i++){const x=-.6+i*.4,y=1.05+.22*(i%2);k.pole(stem,x,y/2,-.05,.025,y);for(const s of [-1,1])k.ball(leaf,x+s*.13,y*.55,-.03,.13,.05,.08,{rz:s*.5});for(let j=0;j<11;j++){const a=j*.571;k.ball(0xffc42e,x+.19*Math.cos(a),y+.19*Math.sin(a),.03,.1,.045,.02,{rz:a})}k.ball(0x7a4a2b,x,y,.05,.135,.135,.05)}
 },
 lavender(k){for(let j=0;j<3;j++){k.box(soil,0,.05,-.45+j*.45,1.75,.1,.3);for(let i=0;i<8;i++){const x=-.77+i*.22,z=-.45+j*.45;k.ball(0x7fa86a,x,.17,z,.12,.13,.12);for(let q=0;q<3;q++){const a=q*2.1+i;for(let v=0;v<3;v++)k.ball(v%2?0xa387e0:0x8a6ad0,x+.07*Math.cos(a)*(1+v*.3),.32+v*.075,z+.07*Math.sin(a)*(1+v*.3),.035,.05,.035)}}}},
 hydrangea(k){k.pot(0xf2efe6,leaf,0x8aa8f0,0,0,2.05);for(const [x,y,z,c] of [[-.24,.98,.1,0x7f9df0],[.24,1.02,.06,0xb596ec],[0,1.16,-.14,0x9fd0f5],[.04,.9,.3,0xf3a6cf]] as const){for(let i=0;i<15;i++){const v=1-(i+.5)/15*1.7,a=i*2.4,r=Math.sqrt(1-v*v);k.ball(c,x+.2*r*Math.cos(a),y+.18*v,z+.2*r*Math.sin(a),.07,.06,.07)}}},
 flowercart(k){
  k.box(0x5fa6a0,0,.56,0,1.35,.12,.74);for(const z of [-1,1]){k.box(0x6fb9b2,0,.72,z*.36,1.38,.26,.05);k.box(0x6fb9b2,z*.68,.72,0,.05,.26,.72);const r=ring(.34,.045);k.put(r,wood,-.2,.36,z*.45);r.dispose();for(let i=0;i<4;i++)k.box(wood,-.2,.36,z*.45,.66,.035,.03,{rz:i*.785});k.pole(wood,.95,.6,z*.26,.028,.7,{rz:1.45});k.pole(white,-.6+(z+1)*.6,1.2,-.3,.03,1.2)}
  k.pole(wood,.5,.26,0,.03,.52);for(let i=0;i<6;i++)k.box(i%2?0xff9fb5:white,-.62+i*.25,1.83,0,.25,.04,.86,{rx:.12});k.valance([0xff9fb5,white],0,1.8,.43,1.5,6,.16)
  for(let i=0;i<15;i++)[tulip,rose,daisy][i%3]!(k,[0xffc83d,0xf0607f,white,0xa98be8][i%4]!,-.56+(i%5)*.28,.94+.06*(i%2)+(i%3?0:.12),-.22+Math.floor(i/5)*.22,1.25)
 },
 flowerheart(k){const at=(t:number,s:number)=>[s*.052*16*Math.sin(t)**3,-s*.052*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))] as const
  for(const [s,n,c] of [[1.02,26,0xf0476a],[.76,19,0xff93ad],[.5,12,white],[.24,6,0xffd45c]] as const)for(let i=0;i<n;i++){const [x,z]=at(i/n*Math.PI*2,s);k.ball(leaf,x,.09,z,.11,.09,.11);rose(k,c,x,.2,z,1.05)}},
 blossom(k){k.tube(0x7c5143,.1,[[0,0,0],[.05,.5,0],[-.05,.95,.02],[.05,1.35,0]],8);k.tube(0x7c5143,.06,[[0,.9,0],[.35,1.25,.1],[.5,1.55,.12]]);k.tube(0x7c5143,.055,[[0,1,0],[-.35,1.3,-.05],[-.48,1.6,-.1]]);for(const [x,y,z,r] of [[0,1.95,0,.58],[.5,1.7,.12,.42],[-.5,1.75,-.08,.44],[.08,1.65,.4,.36],[-.05,1.7,-.42,.36]] as const){k.ball(0xffc3d6,x,y,z,r,r*.8,r);for(let i=0;i<9;i++){const a=i*2.4,v=.8-i*.17,q=Math.sqrt(Math.max(0,1-v*v));k.ball(i%3?0xffdbe7:0xfb9fbf,x+q*r*Math.cos(a),y+v*r*.8,z+q*r*Math.sin(a),.11,.09,.11)}}for(let i=0;i<9;i++)k.ball(0xffcfde,.75*Math.cos(i*2.2)*(.4+(i%3)*.3),.012,.75*Math.sin(i*2.2)*(.4+(i%3)*.3),.05,.008,.035)},
 flowertower(k){for(const [y,r,c] of [[.16,.72,[0xf2585b,0xff8f7a]],[.58,.52,[0xffc83d,0xffe07a]],[1,.34,[0xff93b8,0xffc6d8]],[1.38,.2,[0xa98be8,0xc9b6f5]]] as const){k.pole(0xe8d8bd,0,y,0,r,.22);const n=Math.round(r*17);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;k.ball(leaf,(r-.04)*Math.cos(a),y+.12,(r-.04)*Math.sin(a),.1,.07,.1);rose(k,c[i%2]!,(r-.03)*Math.cos(a),y+.2,(r-.03)*Math.sin(a),1.05)}}k.pole(0xe8d8bd,0,.8,0,.09,1.5);bush(k,0,1.7,0,.17,.16,.17,9,[white,0xffd45c],.8)},
 flowerswing(k){for(const s of [-1,1])for(const e of [-1,1])k.pole(white,s*.82,.95,e*.24,.04,1.95,{rx:e*-.24});k.pole(white,0,1.88,0,.045,1.75,{rz:Math.PI/2});k.box(wood,0,.52,.02,1.05,.07,.4);k.box(wood,0,.78,-.18,1.05,.3,.05,{rx:-.14});for(const s of [-1,1]){k.pole(0xd8c08e,s*.48,1.2,.02,.016,1.34);for(let i=0;i<5;i++)rose(k,[0xf0607f,0xffc83d,white][i%3]!,s*.48,.7+i*.25,.05,.62)}for(let i=0;i<13;i++){k.ball(leaf,-.78+i*.13,1.92,.02*(i%2),.12,.09,.13);rose(k,[0xf0607f,white,0xff9fb5][i%3]!,-.78+i*.13,1.99+.03*(i%2),.08*(i%2?1:-1),.95)}},
 daisywheel(k){const c=0x58b0b8;for(const s of [-1,1]){k.put(ring(.34,.04),0x5b5560,s*.56,.38,0);for(let i=0;i<4;i++)k.box(0xe8e4da,s*.56,.38,0,.64,.018,.018,{rz:i*.785})}k.tube(c,.035,[[-.56,.38,0],[-.18,.42,0],[.4,.84,0]]);k.tube(c,.035,[[-.56,.38,0],[-.28,.86,0],[.4,.84,0]]);k.tube(c,.035,[[-.18,.42,0],[-.24,.7,0],[-.3,.98,0]]);k.tube(c,.035,[[.56,.38,0],[.44,.75,0],[.36,1.12,0]]);k.box(wood,-.32,1.0,0,.28,.06,.15);k.pole(0x5b5560,.36,1.14,0,.02,.5,{rx:Math.PI/2});k.box(wood,.68,.98,0,.36,.26,.42);k.box(wood,-.72,.8,0,.42,.2,.38);for(let i=0;i<9;i++)daisy(k,[white,0xff9fb5,0xffd45c][i%3]!,.56+(i%3)*.12,1.2+.05*(i%2),-.13+Math.floor(i/3)*.13,.95);for(let i=0;i<9;i++)rose(k,[0xf0607f,0xffc83d,0xa98be8][i%3]!,-.85+(i%3)*.13,.98+.04*(i%2),-.12+Math.floor(i/3)*.12,.95)},
 flowerbear(k){const g=0x63a552;k.pole(0xe8d8bd,0,.08,0,.5,.16);bush(k,0,.62,0,.44,.48,.38,14,[0xff9fb5,white],.8);k.ball(g,0,1.3,0,.36,.34,.34);for(const s of [-1,1]){k.ball(g,s*.28,1.6,0,.14,.14,.09);k.ball(0xffb6c8,s*.28,1.6,.07,.075,.075,.03);k.ball(g,s*.42,.82,.14,.13,.22,.14,{rz:s*.6});k.ball(g,s*.22,.24,.26,.17,.15,.2);k.ball(0x2f2a33,s*.12,1.36,.32,.035)}k.ball(0xcfe6a8,0,1.22,.3,.15,.11,.09);k.ball(0x2f2a33,0,1.26,.39,.045,.035,.03);for(const s of [-1,1])k.ball(0xf0476a,s*.1,1,.36,.09,.065,.04,{rz:s*.3});daisy(k,white,.2,1.58,.26,1)}
}
export function flowerModel(kind:FlowerKind){
 const k=joiner(300+kind.length*7),root=new T.Group();root.name='flower-'+kind
 makers[kind](k)
 const made=k.bake('flower-paint'),m=new T.InstancedMesh(made.geometry,made.material,1)
 m.setMatrixAt(0,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.name=kind;root.add(m)
 return root
}
