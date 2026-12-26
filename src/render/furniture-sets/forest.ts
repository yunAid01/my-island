import * as T from 'three'
import {bedding,books,build,cream,glow,gold,leaf,oak,part,ring,tone,turned,walnut,white,type Build} from './kit.ts'

const mushroom=build((k,c)=>{
 turned(k,cream,[[0,0],[.3,0],[.33,.06],[.24,.22],[.25,.42],[0,.42]])
 turned(k,c,[[.24,.36],[.5,.38],[.56,.46],[.5,.6],[.34,.7],[0,.74]]);for(let i=0;i<8;i++){const a=i*2.4,r=[.12,.3,.42][i%3]!;k.ball(white,r*Math.sin(a),.725-.42*r*r,r*Math.cos(a),.075,.03,.075)}
 for(const [x,z] of [[.38,.3],[-.4,.22]] as const){turned(k,cream,[[0,0],[.045,0],[.035,.12],[0,.12]],x,0,z);turned(k,0xf0b53c,[[.03,.1],[.1,.12],[.07,.18],[0,.2]],x,0,z)}
})
const stump=build((k,c)=>{
 turned(k,tone(c,.68),[[0,0],[.66,0],[.56,.14],[.52,.5],[.56,.56],[0,.56]],0,0,-.05);turned(k,tone(c,1.35),[[0,.56],[.55,.56],[.53,.6],[0,.6]],0,0,-.05)
 for(const r of [.14,.28,.42])ring(k,c,r,.012,0,.6,-.05,{rx:Math.PI/2})
 for(let i=0;i<5;i++){const a=i*1.257;k.ball(tone(c,.6),.62*Math.sin(a),.05,.52*Math.cos(a)-.05,.2,.07,.13,{ry:a})}
 turned(k,0x7fb6a8,[[0,0],[.12,0],[.17,.08],[.15,.18],[.06,.22],[.03,.27],[0,.28]],-.16,.6,-.08);k.tube(0x7fb6a8,.025,[[-.02,.7,-.08],[.08,.74,-.08],[.12,.8,-.08]])
 for(const s of [0,1]){turned(k,white,[[0,0],[.06,0],[.085,.1],[.07,.1],[.05,.03],[0,.03]],.24-s*.05,.6,.16-s*.38);turned(k,0xd8793f,[[0,0],[.07,0]],.24-s*.05,.68,.16-s*.38)}
 for(let i=0;i<4;i++)k.ball(leaf,-.62+.05*i,.14+.05*i,.38,.08,.05,.09)
})
const swing=build((k,c,g)=>{
 for(const s of [-1,1]){for(const e of [-1,1])k.tube(walnut,.05,[[s*1.13,.03,e*.62],[s*1.1,1.05,e*.32],[s*1.08,2.1,0]]);k.box(walnut,s*1.12,.55,0,.07,.07,.9)}
 k.pole(walnut,0,2.1,0,.06,2.34,{rz:Math.PI/2});for(let i=0;i<20;i++){k.ball(i%3?leaf:tone(c,1.2),-1.14+i*.12,2.12+.05*Math.sin(i*2),.05*Math.cos(i*3),.1,.07,.1);if(i%4===1)k.ball([0xffd04f,0xff8fab,white][i%3]!,-1.14+i*.12,2.18,.1,.05)}
 const seat=part(g,[0,2.08,0],p=>{for(const s of [-1,1])for(const e of [-.28,.22])p.tube(cream,.016,[[s*.82,0,0],[s*.84,-.8,e*.7],[s*.86,-1.52,e]],5);for(let i=0;i<4;i++)p.box(oak,0,-1.53,-.24+i*.15,1.9,.06,.13);for(let i=0;i<7;i++)p.box(oak,-.78+i*.26,-1.16,-.33,.1,.62,.05,{rx:-.12});p.box(oak,0,-.86,-.37,1.86,.09,.07);p.box(c,0,-1.45,-.03,1.7,.12,.5);for(const s of [-1,1])p.ball(s<0?0xffd98a:0xf58ca6,s*.56,-1.24,-.16,.24,.2,.11)})
 return (u,t)=>{seat.rotation.x=u*.13*Math.sin(t*1.9)}
})
const hammock=build((k,c,g)=>{
 for(const s of [-1,1]){k.tube(walnut,.055,[[s*.7,.06,0],[s*1.2,.42,0],[s*1.4,1.3,0]]);k.box(walnut,s*.8,.05,0,.12,.1,1.1)}k.box(walnut,0,.08,0,1.7,.1,.14)
 const cloth=part(g,[0,1.28,0],p=>{for(let i=0;i<13;i++){const u=(i+.5)/13*2-1;p.box(i%3===0?cream:i%3===1?c:0xf2b95c,u*.98,-.74+.52*u*u,0,.165,.05,.86-.24*u*u,{rz:Math.atan(1.06*u)})}for(const s of [-1,1])for(let i=-2;i<=2;i++)p.tube(cream,.01,[[s*.98,-.24,i*.14],[s*1.38,0,0]],4);p.ball(white,-.72,-.4,0,.17,.1,.27)})
 return (u,t)=>{cloth.rotation.x=u*.12*Math.sin(t*1.6)}
})
const acorn=build((k,c,g)=>{
 turned(k,walnut,[[0,0],[.34,0],[.36,.04],[.1,.09],[.05,.14],[.045,.5],[0,.5]]);k.ball(leaf,.2,.12,.16,.16,.04,.09,{ry:.6});k.ball(leaf,-.18,.12,.18,.15,.04,.08,{ry:-.7})
 turned(k,tone(c,.6),[[.42,.98],[.45,1.04],[.4,1.17],[.24,1.27],[.05,1.31],[.04,1.42],[0,1.42]]);for(let i=0;i<22;i++){const a=i*2.4,r=.42-.012*i;k.ball(tone(c,.72),r*Math.sin(a),1.06+.0095*i,r*Math.cos(a),.05,.035,.05)}
 return glow(g,[0,0,0],0xffc56b,new T.LatheGeometry([[0,.42],[.03,.44],[.22,.54],[.36,.72],[.41,.98],[0,1]].map(([r,h])=>new T.Vector2(r!,h!)),24))
})
const logBed=build((k,c)=>{
 for(const [z,h] of [[-1.44,1.35],[1.44,.72]] as const){for(const s of [-1,1]){k.pole(walnut,s*1.1,h/2,z,.11,h);k.pole(cream,s*1.1,h+.005,z,.085,.02)}for(let i=0;i<Math.round((h-.3)/.21);i++)k.pole(i%2?0x9a653f:walnut,0,.36+i*.21,z,.1,2.2,{rz:Math.PI/2})}
 for(const s of [-1,1])k.pole(walnut,s*1.08,.36,0,.11,2.9,{rx:Math.PI/2});bedding(k,c,2,.36,-1.3,1.3,0xf4f7dc)
 for(let i=0;i<9;i++)k.ball(tone(c,.72),-.75+(i%3)*.75,.7,-.05+(i/3|0)*.42,.13,.02,.07,{ry:i});for(let i=0;i<8;i++)k.ball(leaf,-.9+i*.26,1.36+.06*(i%2),-1.36,.12,.08,.08)
})
const treeShelf=build((k,c)=>{
 k.tube(c,.2,[[0,.05,-.12],[-.05,.8,-.14],[.04,1.7,-.12]],10);for(const s of [-1,1])k.ball(tone(c,.85),s*.3,.06,.02,.32,.09,.16,{ry:-s*.4})
 for(const [x,y,w] of [[-.42,.52,1],[.42,.94,1],[-.4,1.36,.95]] as const){k.box(oak,x,y,.03,w,.07,.42);k.tube(c,.05,[[0,y-.24,-.05],[x*.8,y-.08,0],[x*1.4,y-.05,0]]);books(k,x+(x<0?-.05:.05),y+.035,.02,w*.62,.3,x>0?3:0)}
 for(const [x,y,z,r] of [[0,2.05,-.05,.42],[-.52,1.92,-.05,.36],[.54,1.95,-.06,.38],[-.25,2.28,-.04,.32],[.3,2.28,-.06,.3]] as const)k.ball(r>.37?leaf:tone(leaf,1.2),x,y,z,r,r*.8,.36)
 k.box(0xd9583f,.72,1.1,.05,.26,.22,.22);k.cone(walnut,.72,1.27,.05,.2,.16);k.ball(walnut,.72,1.1,.165,.05,.05,.02);k.ball(gold,-.62,.62,.06,.08)
})
export const forest:readonly Build[]=[mushroom,stump,swing,hammock,acorn,logBed,treeShelf]
