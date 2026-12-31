import * as T from 'three'
import {build,cream,glow,gold,heart,ink,part,plate,ring,star,tone,turned,type Build} from './kit.ts'

type K=Parameters<Parameters<typeof part>[2]>[0]
const steel=0xa9b4bf,navy=0x1f4f8f,pink=0xf59ab8
// A fish lying along x, nose at +x.
const fish=(k:K,c:number,x:number,y:number,z:number,s:number,turn:{rx?:number,ry?:number,rz?:number}={})=>k.within(x,y,z,turn,()=>{
 k.ball(c,0,0,0,.3*s,.13*s,.07*s);k.ball(tone(c,1.4),.02*s,-.05*s,.012*s,.22*s,.07*s,.062*s);k.cone(tone(c,.75),-.36*s,0,0,.12*s,.2*s,{rz:-Math.PI/2});k.cone(tone(c,.75),0,.15*s,0,.05*s,.12*s);for(const q of [-1,1])k.ball(ink,.2*s,.03*s,q*.055*s,.02*s,.02*s,.012*s)
})
const rack=build((k,c)=>{
 for(const s of [-1,1]){k.box(c,s*.78,.72,0,.1,1.44,.5);k.box(tone(c,.8),s*.78,.05,0,.16,.1,.7)}
 k.box(tone(c,1.2),0,.42,.06,1.56,.1,.42);k.box(tone(c,1.2),0,1.32,-.04,1.56,.1,.22);k.box(tone(c,.8),0,.2,0,1.5,.08,.5)
 ;([[-.56,0xf2b632,0xe8604f],[-.28,navy,cream],[0,0x8a5a3a,gold],[.28,0x54c8c0,0xff5fa8],[.56,pink,0x9a6a55]] as const).forEach(([x,shaft,wrap])=>{
  k.pole(0xe8c48d,x,.62,.1,.042,.34);k.pole(shaft,x,1.42,.04,.02,1.4,{rx:-.045});for(const y of [.95,1.3,1.65])k.pole(wrap,x,y,.075-(y-.9)*.05,.027,.05);k.ball(steel,x+.06,.74,.13,.06,.06,.035);k.ball(wrap,x,2.12,.01,.026)
 })
 k.box(0x6fae7c,-.4,.32,.06,.42,.14,.3);k.box(gold,-.4,.4,.22,.08,.05,.02);k.ball(0xe8604f,.3,.3,.08,.07);k.ball(cream,.3,.35,.08,.05)
})
const tank=build((k,c,g)=>{
 k.box(0x8a5a3a,0,.28,0,2.1,.5,.9);k.box(0xa8744a,0,.55,0,2.2,.07,1);for(const s of [-1,1])for(const q of [-1,1])k.box(steel,s*1.02,1.12,q*.4,.05,1.06,.05)
 k.box(steel,0,1.66,0,2.1,.05,.86);k.box(0xd9c08a,0,.64,0,2,.12,.78);k.ball(0x8c8f86,-.6,.76,-.1,.24,.16,.2);k.ball(0x7a7d74,.7,.73,.1,.17,.11,.15)
 for(const [x,z,h] of [[-.2,-.22,.6],[.36,-.24,.74],[.82,-.2,.5],[-.86,.1,.55]] as const)for(const q of [-1,0,1])k.tube(0x4f9a5c,.018,[[x+q*.05,.68,z],[x+q*.09,.68+h*.5,z+.03],[x+q*.07,.68+h,z]])
 for(const [x,z,r] of [[-.45,.12,.17],[.15,-.08,.14],[.6,.16,.16]] as const){k.pole(0x67ab69,x,1.47,z,r,.02)}k.ball(pink,.15,1.51,-.08,.06,.05,.06)
 const water=new T.Mesh(new T.BoxGeometry(2,.8,.78),new T.MeshStandardMaterial({color:c,transparent:true,opacity:.3,roughness:.15,depthWrite:false}));water.position.y=1.08;water.renderOrder=2;g.add(water)
 const a=part(g,[-.3,1.1,.1],p=>fish(p,0xf2a03a,0,0,0,.75)),b=part(g,[.4,.95,-.05],p=>fish(p,pink,0,0,0,.6)),lamp=glow(g,[0,1.63,0],0xeafff2,new T.BoxGeometry(1.8,.03,.12),1,3)
 return (u,t,dt)=>{lamp(u,t,dt);for(const [m,o,s] of [[a,0,.62],[b,2.4,.5]] as const){const w=t*s+o;m.position.x=Math.sin(w)*.6;m.position.z=Math.cos(w)*.16;m.rotation.y=Math.atan2(Math.sin(w)*.16,Math.cos(w)*.6)}}
})
const print=build((k,c)=>{
 k.box(0x7a4a30,0,1.35,-.18,1.9,1.3,.08);k.box(c,0,1.35,-.13,1.7,1.1,.03);fish(k,0x3a4250,.02,1.42,-.11,2.05);k.box(tone(c,.93),0,.86,-.112,1.2,.1,.01);k.ball(0xc0392b,.68,.95,-.112,.07,.07,.01)
 for(let i=0;i<4;i++)k.box(ink,-.4+i*.24,.86,-.105,.12,.03,.008);for(let i=0;i<4;i++)k.tube(0xe6ddc8,.012,[[-.22+i*.13,1.6,-.045],[-.18+i*.13,1.42,-.03],[-.22+i*.13,1.24,-.045]])
 for(const s of [-1,1]){k.box(0x7a4a30,s*.7,.36,-.18,.09,.74,.08);k.box(0x7a4a30,s*.7,.04,0,.12,.08,.56)}k.box(0x7a4a30,0,.3,-.18,1.4,.07,.06)
})
const jacket=build((k,c)=>{
 turned(k,0x8a5a3a,[[0,0],[.42,0],[.42,.06],[.08,.1],[.045,.16],[.045,2.02],[0,2.04]]);k.tube(0x8a5a3a,.035,[[-.42,1.66,0],[-.2,1.8,0],[0,1.83,0],[.2,1.8,0],[.42,1.66,0]]);for(const s of [-1,1])k.tube(gold,.025,[[0,1.95,0],[s*.16,2.02,.06],[s*.24,2.12,.1]])
 k.loft(c,[[.86,0.41,0.2],[.9,0.44,0.22],[1.3,0.43,0.22],[1.6,0.4,0.19],[1.74,0.26,0.15]],3);k.loft(cream,[[.8,0.42,0.21],[.84,0.43,0.215],[.88,0.42,0.21]],3);k.loft(cream,[[1.7,0.21,0.15],[1.78,0.2,0.15],[1.8,0.17,0.13]],3)
 for(const s of [-1,1]){k.tube(cream,.11,[[s*.38,1.6,0],[s*.56,1.35,.03],[s*.58,1.02,.06]],10);k.pole(gold,s*.58,.98,.065,.1,.07)}
 k.box(cream,0,1.26,.225,.035,.74,.02);for(let i=0;i<4;i++)k.ball(gold,0,1.0+i*.17,.24,.026,.026,.014);plate(k,gold,star(.12),.03,-.2,1.42,.2);k.box(cream,.2,1.05,.22,.2,.03,.02)
})
const tree=build((k,c)=>{
 k.tube(0x7a4f3a,.16,[[0,0,-.42],[.05,.6,-.44],[-.06,1.2,-.4],[.02,1.7,-.36]],10);k.tube(0x7a4f3a,.08,[[-.04,1.15,-.4],[-.4,1.6,-.36],[-.62,1.9,-.3]],8);k.tube(0x7a4f3a,.08,[[0,1.3,-.4],[.42,1.7,-.4],[.66,1.95,-.36]],8)
 for(const [x,y,z,r,q] of [[0,2.2,-.36,.62,1],[-.62,2.05,-.3,.42,1.15],[.64,2.08,-.36,.44,.95],[-.3,2.5,-.42,.4,1.2],[.34,2.5,-.3,.38,1.1],[0,1.95,.02,.36,1.18]] as const)k.ball(tone(c,q),x,y,z,r,r*.78,r)
 k.box(0xb98252,0,.44,.3,2.3,.1,.56);for(const s of [-1,1]){k.box(0x8a5a3a,s*.95,.2,.3,.14,.4,.46)}k.pole(0x8fbf72,0,.03,-.4,.72,.06)
 for(let i=0;i<16;i++){const a=i*2.4,r=.3+((i*37)%60)/100;k.ball(tone(c,1.2),Math.sin(a)*r*1.35,.075,-.35+Math.cos(a)*r*.42,.045,.012,.03,{ry:a})}for(const [x,z] of [[-.6,.35],[.2,.2],[.75,.42]] as const)k.ball(tone(c,1.2),x,.5,z,.045,.012,.03,{ry:x*4})
})
const stop=build((k,c)=>{
 k.box(0xe2c48d,0,.44,.05,2.3,.1,.6);for(const s of [-1,1])k.box(steel,s*.9,.2,.05,.08,.42,.5);k.box(0x9fc9c2,0,1.34,-.42,2.4,1.4,.05);k.box(cream,0,1.16,-.39,1.1,.34,.02)
 for(const s of [-1,1])k.box(cream,s*1.24,1.28,-.42,.1,2.56,.1);k.box(c,0,2.58,-.16,2.7,.1,.9,{rx:-.06});k.box(0x33548f,0,2.65,-.16,1.8,.03,.6,{rx:-.06});for(let i=0;i<3;i++)k.box([0x5a9f66,0xd8503f,0xe2a52f][i]!,-.34+i*.34,1.16,-.375,.26,.2,.02)
 for(let i=0;i<4;i++)k.box(cream,-.4+i*.27,1.16,-.36,.1,.03,.01)
})
const bus=build((k,c)=>{
 k.box(c,0,.5,0,1.9,.62,2.8);k.box(cream,0,.22,0,1.94,.12,2.84);for(const s of [-1,1])for(const z of [-.85,.85]){k.pole(ink,s*.94,.24,z,.24,.14,{rz:Math.PI/2});k.pole(steel,s*1.015,.24,z,.11,.02,{rz:Math.PI/2})}
 k.box(cream,0,.86,.12,1.6,.2,2.3);k.box(0xf7ecd4,0,.98,-.72,1.2,.16,.46);k.box(0x9fd3b0,0,.96,.55,1.66,.12,1.5);k.box(gold,0,1.03,-.16,1.66,.03,.14)
 k.box(c,0,1.22,-1.32,1.9,.9,.16);k.box(0x9fc9dc,0,1.36,-1.23,1.5,.42,.02);k.box(ink,0,1.62,-1.22,1,.14,.03);k.box(gold,0,1.62,-1.2,.7,.05,.02)
 for(const s of [-1,1]){k.ball(0xfff3c8,s*.68,.56,1.41,.13,.13,.04);k.box(0xd8503f,s*.965,.62,0,.02,.12,2.6)}k.box(ink,0,.4,1.41,.9,.14,.03);k.tube(ink,.025,[[-.2,.68,1.42],[0,.62,1.43],[.2,.68,1.42]])
})
const claw=build((k,c,g)=>{
 k.box(c,0,.42,0,1.3,.84,1.16);k.box(cream,0,.9,0,1.34,.08,1.2);for(const s of [-1,1])for(const q of [-1,1])k.box(cream,s*.6,1.42,q*.52,.08,1,.08);k.box(c,0,2.02,0,1.36,.24,1.22);k.box(ink,-.26,.4,.585,.42,.36,.03);k.box(tone(c,.75),.32,.78,.66,.5,.08,.24,{rx:.2})
 k.pole(steel,.24,.86,.66,.018,.14);k.ball(0xe8604f,.24,.95,.67,.05);k.pole(gold,.42,.83,.68,.04,.03,{rx:.2});plate(k,cream,heart(.13),.03,.38,.45,.58)
 ;[0xf2b632,0x9fd3e0,0xc9a0dc,0x8a5a3a,0x9fd3b0,pink].forEach((f,i)=>{const x=-.38+(i%3)*.38,z=-.22+Math.floor(i/3)*.4;k.ball(f,x,1.06,z,.17,.15,.16);k.ball(f,x,1.27,z+.02,.12);for(const s of [-1,1]){k.ball(f,x+s*.09,1.37,z,.045);k.ball(ink,x+s*.045,1.28,z+.13,.014)}})
 const hand=part(g,[0,1.9,0],p=>{p.pole(steel,0,-.12,0,.016,.26);p.ball(steel,0,-.26,0,.06);for(let i=0;i<3;i++){const a=i*2.09;p.tube(steel,.014,[[0,-.28,0],[Math.sin(a)*.11,-.34,Math.cos(a)*.11],[Math.sin(a)*.06,-.44,Math.cos(a)*.06]])}}),lamp=glow(g,[0,2.03,.62],0xfff3c8,new T.BoxGeometry(1,.12,.03),1.2,3)
 return (u,t,dt)=>{lamp(u,t,dt);hand.position.x=u*.3*Math.sin(t*.9);hand.position.z=u*.2*Math.sin(t*.63);hand.position.y=1.9-u*.12*(1+Math.sin(t*1.7))}
})
const neon=build((k,c,g)=>{
 k.box(c,0,1.4,-.16,1.9,1.1,.09);for(const s of [-1,1]){k.box(steel,s*.8,.44,-.16,.07,.86,.07);k.box(steel,s*.8,.03,0,.12,.06,.5)}
 const line=(color:number,pts:[number,number][],loop=false)=>glow(g,[0,1.4,-.08],color,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0)),loop),60,.022,8,loop),1.6,2)
 const all=[line(0x54e6dc,[[.5,0],[.3,.2],[-.02,.24],[-.36,.06],[-.6,.22],[-.54,0],[-.6,-.22],[-.36,-.06],[-.02,-.24],[.3,-.2]],true),line(0xff5fa8,[[-.8,-.4],[-.5,-.34],[-.2,-.42],[.1,-.34],[.4,-.42],[.76,-.36]]),line(0xffe26a,[[.3,.06],[.33,.09],[.36,.06],[.33,.03]],true)]
 return (u,t,dt)=>all.forEach((m,i)=>m(u*(i===1?.75+.25*Math.sin(t*2.2):1),t,dt))
})
const tower=build((k,c,g)=>{
 k.box(0x8f9aa6,0,.06,0,1.3,.12,1.3);turned(k,c,[[0,.12],[.36,.12],[.24,.5],[.2,1.2],[.26,1.42],[.5,1.56],[.5,1.62],[0,1.62]]);turned(k,0x7fc4d6,[[.48,1.62],[.56,1.92],[0,1.92]]);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.box(c,Math.sin(a)*.53,1.77,Math.cos(a)*.53,.04,.32,.04,{ry:a})}
 turned(k,0xff8a3c,[[.6,1.92],[.6,1.98],[.3,2.1],[0,2.12]]);k.pole(steel,0,2.24,0,.02,.26);ring(k,0xff8a3c,.225,.03,0,.9,0,{rx:Math.PI/2});k.box(ink,0,.34,.33,.18,.4,.04);k.box(0x67a85a,.46,.15,.44,.26,.06,.26)
 const dish=part(g,[.24,2.1,0],p=>{p.pole(steel,0,.05,0,.02,.1);p.ball(cream,0,.17,.03,.14,.14,.04,{rx:-.4})}),lamp=glow(g,[0,2.4,0],0xff5a4a,new T.SphereGeometry(.05,12,8),1.6,3)
 return (u,t,dt)=>{dish.rotation.y=u*t*.8;lamp(u*(Math.sin(t*3)>0?1:.25),t,dt)}
})
export const moreIslands:readonly Build[]=[rack,tank,print,jacket,tree,stop,bus,claw,neon,tower]
