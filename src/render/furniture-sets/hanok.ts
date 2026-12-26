import * as T from 'three'
import {build,cream,glow,gold,outline,part,plate,tone,turned,walnut,white,type Build} from './kit.ts'

const folding=build((k,c)=>{
 const lines=[[0xf58ca6,0xffd04f],[0x7a9fd6,0xf58ca6],[0xffd04f,0x9a7fd0],[0xe2644a,0x7a9fd6]] as const
 for(let i=0;i<4;i++)k.within((i-1.5)*.7,0,0,{ry:(i%2?1:-1)*.34},()=>{
  k.box(0x9c3b3b,0,.98,0,.74,1.96,.06);k.box(c,0,1.1,.035,.6,1.56,.02);k.box(tone(0x2f6f6a,1),0,.2,.035,.6,.22,.02)
  k.tube(0x6a5138,.022,[[-.14,.36,.055],[-.05,.8,.055],[.1,1.2,.055],[.03,1.6,.055]],5);for(let j=0;j<7;j++){const x=.16*Math.sin(j*2.1+i),y=.6+j*.17;k.ball(j%2?0x6d9a5b:lines[i]![0],x,y,.058,.07,.05,.015);if(!(j%2))k.ball(gold,x,y,.07,.02)}
  for(const s of [-1,1])k.ball(lines[i]![1],s*.07+(i%2?.08:-.1),1.72,.058,.075,.055,.015,{rz:s*.5})
 })
})
const nacre=build((k,c)=>{
 const pearl=[0xd9f3ee,0xf6dcea,0xe3e2fb]
 for(const s of [-1,1])for(const z of [-.3,.3])k.box(tone(c,.8),s*.88,.09,z,.14,.18,.12);k.box(c,0,.98,0,1.96,1.6,.76);k.box(tone(c,1.12),0,1.83,0,2.08,.1,.86)
 for(const y of [.55,1.3])for(const s of [-1,1]){
  k.box(tone(c,1.1),s*.48,y,.39,.88,.66,.03);for(const e of [-1,1]){k.box(pearl[0]!,s*.48,y+e*.3,.41,.8,.02,.012);k.box(pearl[0]!,s*.48+e*.4,y,.41,.02,.6,.012)}
  for(let i=0;i<6;i++){const a=i*1.047;k.ball(pearl[i%3]!,s*.48+.13*Math.sin(a),y+.13*Math.cos(a),.412,.075,.075,.012)}k.ball(gold,s*.48,y,.42,.05,.05,.015);for(const e of [-1,1])k.ball(pearl[1]!,s*.48+e*.28,y-.18,.412,.07,.03,.012,{rz:e*.6})
  k.pole(gold,s*.09,y,.42,.05,.03,{rx:Math.PI/2})}
 turned(k,white,[[0,0],[.1,0],[.19,.12],[.17,.26],[.08,.31],[.1,.34],[0,.34]],-.5,1.88,0);for(let i=0;i<4;i++)k.ball(0x4f78b5,-.5+.1*Math.sin(i*1.4),2.02,.13+.03*Math.cos(i),.035,.05,.02);k.box(0xc94a63,.45,1.95,0,.5,.14,.36);k.box(gold,.45,2.03,0,.1,.02,.37)
})
const bolster=build((k,c)=>{
 k.box(tone(c,.82),0,.1,.08,1.86,.2,1.28);k.box(c,0,.22,.08,1.74,.12,1.18);for(const s of [-1,1]){k.box(gold,s*.8,.285,.08,.05,.015,1.12);k.box(gold,0,.285,.08+s*.52,1.6,.015,.05)}
 for(let i=0;i<5;i++){const a=i*1.257;k.ball(0xffd98a,.17*Math.sin(a),.285,.12+.17*Math.cos(a),.11,.015,.11)}k.ball(cream,0,.29,.12,.07,.018,.07)
 k.box(tone(c,1.12),0,.62,-.58,1.5,.7,.22,{rx:-.1});for(const s of [-1,1]){k.pole(0x3e6f9c,s*.72,.4,-.1,.14,.56,{rx:Math.PI/2});k.pole(gold,s*.72,.4,.19,.08,.02,{rx:Math.PI/2})}
})
const soban=build((k,c)=>{
 plate(k,c,outline(12,a=>[.68*Math.cos(a+.26),.5*Math.sin(a+.26)]),.08,0,.5,0,{rx:-Math.PI/2});plate(k,tone(c,1.2),outline(12,a=>[.62*Math.cos(a+.26),.45*Math.sin(a+.26)]),.03,0,.565,0,{rx:-Math.PI/2})
 for(const s of [-1,1])for(const e of [-1,1])k.tube(tone(c,.85),.04,[[s*.44,.5,e*.3],[s*.52,.28,e*.36],[s*.44,.03,e*.31]]);for(const e of [-1,1])k.box(tone(c,.85),0,.14,e*.32,.84,.04,.04)
 for(const [i,x] of [-.38,0,.38].entries()){turned(k,white,[[0,0],[.08,0],[.17,.05],[.16,.06],[0,.03]],x,.59,.05);for(let j=0;j<5;j++)k.ball([[0xf6a3bd,white],[0x8fbf6a,0xf6e27a],[0xc98a4a,0xe9c07a]][i]![j%2]!,x+.07*Math.sin(j*2.4)*(j?1:0),.66+(j?0:.07),.05+.07*Math.cos(j*2.4)*(j?1:0),.05,.04,.05)}
 turned(k,0x9fc3b4,[[0,0],[.09,0],[.12,.07],[.08,.14],[0,.16]],-.2,.59,-.24);turned(k,white,[[0,0],[.04,0],[.055,.06],[0,.05]],.16,.59,-.25)
})
const lantern=build((k,c,g)=>{
 k.box(walnut,0,.04,0,.7,.08,.24);k.box(walnut,0,.04,0,.24,.08,.7);k.pole(walnut,-.24,.98,0,.03,1.9);k.tube(walnut,.028,[[-.24,1.9,0],[-.1,2.02,0],[.1,1.96,0],[.14,1.86,0]])
 for(const y of [.98,1.72])k.pole(gold,.12,y,0,.17,.04);k.box(0xd8443f,.12,.82,0,.03,.26,.03);k.ball(0x3d6fb5,.12,.68,0,.05,.08,.05)
 const tube=(from:number,to:number)=>new T.LatheGeometry([[0,from],[.2,from],[.245,from+.06],[.245,to],[0,to]].map(([r,h])=>new T.Vector2(r!,h!)),20)
 const red=glow(g,[.12,0,0],c,tube(1.34,1.7),.8),blue=glow(g,[.12,0,0],0x3d6fb5,tube(1,1.34),.8,2);return (u,t,dt)=>{red(u,t,dt);blue(u,t,dt)}
})
const jars=build((k,c,g)=>{
 k.stones(0xb9b2a6,0,0,0,1.94,.2,1.34,1,.36)
 const jar=(x:number,z:number,s:number,lid=true)=>{turned(k,c,[[0,0],[.2,0],[.33,.2],[.36,.42],[.27,.66],[.22,.7],[.25,.74],[0,.74]].map(([r,h])=>[r!*s,h!*s] as const),x,.2,z);turned(k,tone(c,1.25),[[.33,.3],[.352,.31],[.352,.34],[.33,.35]].map(([r,h])=>[r!*s*1.01,h!*s] as const),x,.2,z);if(lid)turned(k,tone(c,.8),[[.3,0],[.29,.05],[.14,.1],[.05,.11],[.05,.16],[0,.17]].map(([r,h])=>[r!*s,h!*s] as const),x,.2+.74*s,z)}
 jar(-.52,-.24,1.15);jar(.2,-.28,1,false);jar(.7,-.2,.75);jar(-.6,.42,.6);jar(-.1,.4,.72);jar(.46,.42,.55)
 const lid=part(g,[.2,.94,-.28],p=>turned(p,tone(c,.8),[[0,0],[.3,0],[.29,.05],[.14,.1],[.05,.11],[.05,.16],[0,.17]]));turned(k,0xc8402f,[[0,0],[.2,0]],.2,.9,-.28)
 return u=>{lid.position.y=.94+.3*u;lid.rotation.z=-.5*u;lid.position.x=.2+.22*u}
})
export const hanok:readonly Build[]=[folding,nacre,bolster,soban,lantern,jars]
