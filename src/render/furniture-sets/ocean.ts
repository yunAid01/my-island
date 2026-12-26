import * as T from 'three'
import {bedding,books,build,cream,glow,gold,ink,oak,part,plate,ring,star,tone,turned,walnut,white,type Build} from './kit.ts'

const shellBed=build((k,c)=>{
 // A scallop of nine ribs opens behind the pillow.
 for(let i=0;i<9;i++){const a=(i-4)*.31;k.ball(i%2?c:tone(c,1.35),.86*Math.sin(a),.62+.72*Math.cos(a),-1.32,.2,.66,.13,{rz:-a})}k.ball(tone(c,.85),0,.55,-1.3,.42,.25,.17)
 turned(k,tone(c,1.2),[[0,.04],[1.02,.04],[1.3,.2],[1.36,.42],[1.28,.46],[0,.44]],0,0,0,undefined,32);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;if(Math.cos(a)>-.72)k.ball(i%2?c:white,1.2*Math.sin(a),.3,1.2*Math.cos(a),.14,.2,.14)}
 k.box(tone(c,1.2),0,.24,.72,1.9,.36,1.5);bedding(k,0x8fd0d6,1.76,.42,-1.05,1.4);for(const [x,z] of [[-.5,.4],[.4,.8],[-.1,1]] as const)plate(k,0xffd98a,star(.14),.03,x,.74,z,{rx:-Math.PI/2});k.ball(white,-1.05,.55,-.72,.12);k.ball(white,1.02,.53,-.76,.09)
})
const whale=build((k,c)=>{
 k.ball(c,0,.62,-.3,1.34,.62,.48);k.ball(tone(c,1.15),0,.26,.08,1.3,.24,.66);k.box(tone(c,1.55),0,.42,.18,1.9,.2,.92);for(let i=0;i<7;i++)k.box(tone(c,1.3),-.78+i*.26,.527,.18,.03,.012,.84)
 for(const s of [-1,1])k.ball(c,s*1.16,.55,.1,.28,.34,.5);k.tube(c,.14,[[1.15,.7,-.34],[1.32,1,-.4],[1.28,1.32,-.42]],10);for(const s of [-1,1])k.ball(c,1.26+s*.1,1.42,-.42,.17,.09,.12,{rz:s*.5})
 k.ball(ink,-1.18,.72,.58,.045,.07,.03);k.ball(white,-1.17,.74,.605,.015);k.ball(0xf58ca6,-1.06,.56,.61,.06,.03,.02)
 k.tube(0xbfe6f2,.03,[[-.4,1.2,-.3],[-.42,1.42,-.3],[-.58,1.52,-.3]]);k.tube(0xbfe6f2,.03,[[-.4,1.2,-.3],[-.38,1.42,-.3],[-.2,1.54,-.3]]);k.ball(0xbfe6f2,-.62,1.5,-.3,.06);k.ball(0xbfe6f2,-.16,1.52,-.3,.06)
})
const jelly=build((k,c,g)=>{
 turned(k,cream,[[0,0],[.4,0],[.42,.04],[.1,.08],[.04,.12],[.035,.6],[0,.6]]);for(let i=0;i<3;i++)k.ball([0xff9f7d,0xffd04f,0x8fd0d6][i]!,.25*Math.sin(i*2.1),.08,.25*Math.cos(i*2.1),.07,.05,.07)
 const legs=[0,1,2,3,4,5,6].map(i=>part(g,[.25*Math.sin(i*.9),1.32,.25*Math.cos(i*.9)],p=>p.tube(i%2?tone(c,1.3):0xf6b8dc,.03,[[0,0,0],[.05,-.2,0],[-.04,-.4,0],[.03,-.62-.05*(i%3),0]])))
 const lit=glow(g,[0,0,0],c,new T.LatheGeometry([[0,1.3],[.4,1.26],[.46,1.32],[.43,1.52],[.3,1.7],[.12,1.78],[0,1.79]].map(([r,h])=>new T.Vector2(r!,h!)),26),.9);for(let i=0;i<7;i++)k.ball(white,.36*Math.sin(i*2.4),1.5+.03*(i%4),.36*Math.cos(i*2.4),.05,.05,.05)
 return (u,t,dt)=>{lit(u,t,dt);legs.forEach((l,i)=>{l.rotation.z=.12*u*Math.sin(t*2+i);l.rotation.x=.1*u*Math.cos(t*1.7+i)})}
})
const boat=build((k,c)=>{
 const side=new T.Shape();side.moveTo(-.72,0);side.quadraticCurveTo(-.86,1.2,0,2.2);side.quadraticCurveTo(.86,1.2,.72,0);side.closePath();plate(k,c,side,.7,0,.06,-.4)
 const inside=new T.Shape();inside.moveTo(-.6,0);inside.quadraticCurveTo(-.72,1.1,0,1.96);inside.quadraticCurveTo(.72,1.1,.6,0);inside.closePath();plate(k,cream,inside,.03,0,.14,.285)
 k.box(walnut,0,.05,-.05,1.5,.1,.76);for(const [y,w] of [[.16,1.24],[.64,1.3],[1.12,1.14],[1.55,.74]] as const){k.box(oak,0,y,.36,w,.06,.22);if(y<1.5)books(k,y>.6&&y<1?-.18:.12,y+.03,.35,w*.52,.32,Math.round(y*5))}
 ring(k,0xe5534a,.14,.045,-.38,.83,.42);ring(k,0xe5534a,.12,.04,.36,1.3,.42);turned(k,0xf6e7c2,[[0,0],[.06,0],[.09,.09],[.05,.17],[0,.17]],0,1.58,.38);k.tube(cream,.028,[[-.78,.7,.32],[-.72,1.2,.34],[-.4,1.75,.34]]);k.ball(gold,0,2.3,-.05,.07)
})
const float=build((k,c)=>{
 for(let i=0;i<12;i++)ring(k,i%2?white:c,.48,.21,0,.23,0,{rx:Math.PI/2,rz:i*Math.PI/6},Math.PI/6+.02);k.ball(0x7fd0dc,0,.2,0,.4,.17,.4)
 k.ball(c,-.1,.52,-.5,.56,.32,.16);k.tube(0xffd04f,.09,[[0,.36,-.52],[.02,.9,-.54],[.02,1.05,-.42]],9);k.ball(0xffd04f,.02,1.12,-.36,.19,.18,.2);k.ball(0xff9a4a,.02,1.08,-.14,.09,.04,.1);for(const s of [-1,1])k.ball(ink,.02+s*.11,1.17,-.2,.025,.035,.02)
})
const light=build((k,c,g)=>{
 k.stones(0x9aa0a6,0,0,0,1.1,.24,1.1,1,.3);for(let i=0;i<5;i++){const y=.24+i*.25,r=.4-.04*i;turned(k,i%2?white:c,[[0,0],[r,0],[r-.04,.25],[0,.25]],0,y,0)}turned(k,ink,[[0,1.49],[.32,1.49],[.32,1.54],[0,1.54]]);turned(k,c,[[.27,1.84],[.3,1.87],[.1,2.08],[.03,2.12],[0,2.2]]);for(let i=0;i<8;i++)k.pole(ink,.29*Math.sin(i*.785),1.6,.29*Math.cos(i*.785),.012,.14)
 k.box(walnut,0,.42,.38,.2,.36,.05);k.ball(cream,0,.95,.32,.07,.09,.03)
 const lamp=glow(g,[0,1.69,0],0xffe08a,new T.CylinderGeometry(.19,.19,.3,16),1.4,7),beam=part(g,[0,1.69,0],p=>{for(const s of [-1,1])p.box(white,0,0,s*.2,.12,.18,.03)})
 return (u,t,dt)=>{lamp(u,t,dt);beam.rotation.y+=u*dt*1.6}
})
export const ocean:readonly Build[]=[shellBed,whale,jelly,boat,float,light]
