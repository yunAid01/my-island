import * as T from 'three'
import {bedding,books,build,cream,glow,gold,ink,part,plate,ring,star,tone,turned,walnut,white,type Build} from './kit.ts'

const night=0x2f3766
const rocket=build((k,c)=>{
 turned(k,white,[[0,.3],[.42,.3],[.55,.6],[.58,1.2],[.5,1.7],[0,1.7]],0,0,-.05,undefined,26);turned(k,c,[[.5,1.68],[.4,1.95],[.2,2.2],[.04,2.32],[0,2.33]],0,0,-.05,undefined,26);k.ball(gold,0,2.36,-.05,.06)
 for(const s of [-1,1])plate(k,c,new T.Shape([[0,.9],[s*.3,.35],[s*.3,0],[s*.12,.12],[0,.3]].map(([x,y])=>new T.Vector2(x,y))),.09,s*.46,.03,-.1);turned(k,ink,[[0,.12],[.26,.12],[.3,.3],[0,.3]],0,0,-.05)
 for(const [i,z] of [1,-1].entries())if(!i)for(const [x,h] of [[0,.05],[.12,.03],[-.12,.03]] as const)k.ball(0xffa53d,x,.09+h,z*.1,.09,.08+h,.09)
 for(const y of [.62,1.08]){k.box(night,0,y+.18,.42,.76,.38,.2);k.box(c,0,y-.02,.46,.86,.06,.24);books(k,y>1?.1:-.08,y+.01,.46,.5,.3,y>1?4:1)}ring(k,gold,.15,.035,0,1.62,.44,{rx:-.12});k.ball(0x9fd8f0,0,1.62,.42,.14,.14,.04)
})
const moon=build((k,c,g)=>{
 const body=part(g,[0,.02,0],p=>{const s=new T.Shape();s.absarc(0,.98,.94,-2.55,1.15,false);s.absarc(.13,1.17,.7,.95,-2.75,true);plate(p,c,s,.7,0,0,-.35);for(const [x,y,r] of [[.72,.7,.09],[.3,.2,.07],[-.5,.4,.08]] as const)p.ball(tone(c,.86),x,y,.35,r,r,.025);p.box(cream,-.02,.52,0,.86,.12,.62);p.ball(0x7a9fd6,-.42,.76,0,.13,.24,.26);p.tube(gold,.014,[[.36,1.86,0],[.36,1.55,0]],4);plate(p,white,star(.13),.05,.36,1.42,-.02)})
 return (u,t)=>{const a=u*.1*Math.sin(t*1.8);body.rotation.z=a;body.position.y=.02+.09*Math.abs(a)*0}
})
const saturn=build((k,c,g)=>{
 turned(k,night,[[0,0],[.36,0],[.38,.05],[.08,.1],[.04,.16],[.035,.7],[0,.7]]);for(let i=0;i<5;i++)plate(k,gold,star(.05),.02,.27*Math.sin(i*1.257),.055,.27*Math.cos(i*1.257),{rx:-Math.PI/2})
 const lit=glow(g,[0,1.08,0],c,new T.SphereGeometry(.38,24,16)),hoop=part(g,[0,1.08,0],p=>{ring(p,0xd9e2ff,.56,.028,0,0,0,{rx:Math.PI/2});ring(p,0xf6a3bd,.49,.022,0,0,0,{rx:Math.PI/2});p.ball(white,.56,.03,0,.055)});hoop.rotation.z=.34
 return (u,t,dt)=>{lit(u,t,dt);hoop.rotation.y+=u*dt*.7}
})
const telescope=build((k,c,g)=>{
 for(let i=0;i<3;i++){const a=i*2.094+.5;k.tube(walnut,.035,[[0,1,0],[.5*Math.sin(a),.03,.5*Math.cos(a)]]);k.ball(gold,.5*Math.sin(a),.035,.5*Math.cos(a),.05,.035,.05)}k.pole(gold,0,1.03,0,.1,.12);ring(k,gold,.2,.016,0,.52,0,{rx:Math.PI/2})
 const tube=part(g,[0,1.24,0],p=>{p.pole(c,0,0,.12,.14,.86,{rx:Math.PI/2});p.pole(gold,0,0,.56,.175,.12,{rx:Math.PI/2});p.pole(0x9fd8f0,0,0,.625,.14,.02,{rx:Math.PI/2});p.pole(gold,0,0,-.32,.155,.06,{rx:Math.PI/2});p.pole(ink,0,0,-.46,.07,.24,{rx:Math.PI/2});p.pole(ink,.05,.19,.02,.035,.36,{rx:Math.PI/2});for(const [i,z] of [-.12,.1,.32].entries())plate(p,0xffe08a,star(.055),.02,.14,.02*i,z,{ry:Math.PI/2})});tube.rotation.x=-.5
 return (u,t)=>{tube.rotation.x=-.5-.06*u*Math.sin(t*.8);tube.rotation.y=.35*u*Math.sin(t*.5)}
})
const saucer=build((k,c,g)=>{
 for(let i=0;i<3;i++){const a=i*2.094;k.tube(0xb9c2cc,.035,[[.3*Math.sin(a),.44,.3*Math.cos(a)],[.52*Math.sin(a),.05,.52*Math.cos(a)]]);k.ball(0xb9c2cc,.52*Math.sin(a),.045,.52*Math.cos(a),.1,.04,.1)}turned(k,0xb9c2cc,[[0,.36],[.36,.4],[.8,.56],[.84,.6],[.8,.65],[0,.68]],0,0,0,undefined,32);turned(k,c,[[0,.66],[.72,.66],[.7,.7],[0,.71]],0,0,0,undefined,32)
 k.ball(0x7cc96b,-.3,.92,-.2,.13,.16,.12);k.ball(0x7cc96b,-.3,.76,-.2,.09,.1,.08);for(const s of [-1,1]){k.ball(ink,-.3+s*.05,.93,-.09,.03,.045,.02);k.tube(0x7cc96b,.012,[[-.3+s*.05,1.06,-.2],[-.3+s*.1,1.16,-.2]],4);k.ball(gold,-.3+s*.1,1.18,-.2,.03)}turned(k,white,[[0,0],[.07,0],[.09,.13],[.07,.13],[0,.1]],.28,.7,.16)
 const lamps=[0,1,2,3,4,5,6,7].map(i=>glow(g,[.77*Math.sin(i*.785),.57,.77*Math.cos(i*.785)],[0xffd04f,0xff8fab,0x8fe0ff][i%3]!,new T.SphereGeometry(.05,10,8),1.4,i?0.1:3));return (u,t,dt)=>lamps.forEach((l,i)=>l(u*(.5+.5*Math.sin(t*4+i*.8)),t,dt))
})
const galaxy=build((k,c,g)=>{
 k.box(night,0,.24,0,2.4,.4,3.1);for(const s of [-1,1])for(const e of [-1,1])k.box(ink,s*1.05,.05,e*1.4,.2,.1,.2);bedding(k,c,2.1,.42,-1.3,1.45,0xcfd8ff);k.ball(night,0,1,-1.42,1.16,.86,.13)
 for(let i=0;i<16;i++)plate(k,i%3?0xffe08a:white,star(.05+.03*(i%3)),.02,-.85+(i%5)*.42,.745,-.05+(i/5|0)*.42,{rx:-Math.PI/2,ry:0,rz:i});for(let i=0;i<9;i++)k.ball(white,-.8+i*.2,1.12+.32*Math.sin(i*2.3),-1.285,.022)
 const lit=glow(g,[.42,1.35,-1.27],0xffe08a,(()=>{const s=new T.Shape();s.absarc(0,0,.2,-1.9,1.9,false);s.absarc(-.09,0,.17,1.7,-1.7,true);return new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false})})(),1.2,4);return lit
})
export const space:readonly Build[]=[rocket,moon,saturn,telescope,saucer,galaxy]
