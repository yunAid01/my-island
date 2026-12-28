import * as T from 'three'
import {build,cream,glow,gold,ink,part,plate,ring,star,tone,turned,type Build} from './kit.ts'
import {moreIslands} from './islands-more.ts'

const steel=0xa9b4bf,navy=0x2f4f86
const desk=build((k,c)=>{
 k.box(c,0,.86,-.42,1.24,.08,.72);k.box(tone(c,.8),0,.7,-.44,1.1,.2,.56);k.box(cream,.12,.915,-.4,.42,.03,.3,{ry:.2});k.box(0xe8604f,-.3,.92,-.5,.26,.05,.34,{ry:-.15});k.tube(0xf2b632,.014,[[.42,.92,-.2],[.62,.92,-.42]])
 for(const s of [-1,1])for(const z of [-.7,-.14])k.tube(steel,.03,[[s*.52,.64,z],[s*.56,.02,z]])
 k.box(c,0,.5,.5,.72,.07,.6);k.box(c,0,.95,.78,.7,.34,.06,{rx:.12});for(const s of [-1,1]){k.tube(steel,.028,[[s*.3,.48,.74],[s*.3,.98,.8]]);for(const z of [.26,.74])k.tube(steel,.028,[[s*.3,.48,z],[s*.33,.02,z]])}
})
const locker=build((k,c,g)=>{
 k.box(tone(c,.85),0,1.02,-.05,1.7,1.92,.72);k.box(ink,0,.05,-.05,1.6,.1,.64);const doors:T.Group[]=[]
 for(let i=0;i<6;i++){const x=-.55+(i%3)*.55,y=i<3?.56:1.5,draw=(p:Parameters<Parameters<typeof part>[2]>[0],ox=0)=>{p.box(i===4?gold:c,ox,0,0,.51,.88,.05);for(let j=0;j<3;j++)p.box(tone(c,.7),ox,.26-j*.07,.03,.26,.02,.01);p.ball(steel,ox+.18,-.05,.04,.035,.06,.03);p.box(cream,ox,.36,.03,.16,.08,.01)}
  if(i===4){k.box(ink,x,y,.29,.46,.82,.02);k.box(0x7a5a45,x,y-.2,.24,.4,.05,.3);doors.push(part(g,[x-.255,y,.335],p=>draw(p,.255)))}else k.within(x,y,.335,{},()=>draw(k))}
 k.ball(0xd97a3a,-.5,2.14,-.05,.17);ring(k,ink,.17,.012,-.5,2.14,-.05);ring(k,ink,.17,.012,-.5,2.14,-.05,{ry:Math.PI/2});k.box(navy,.4,2.05,-.05,.5,.12,.36)
 return u=>{doors[0]!.rotation.y=-1.7*u}
})
const trophies=build((k,c,g)=>{
 k.box(c,0,.3,-.05,1.9,.56,.6);k.box(c,0,1.25,-.32,1.9,1.4,.07);for(const s of [-1,1])k.box(c,s*.92,1.25,-.05,.08,1.4,.6);k.box(c,0,1.98,-.05,1.98,.08,.66);k.box(tone(c,1.25),0,1.28,-.06,1.78,.05,.52);k.box(cream,0,.32,.26,1.1,.28,.02);plate(k,gold,star(.1),.02,0,.32,.27)
 const cup=(x:number,y:number,s:number,color:number)=>{turned(k,color,[[0,0],[.13,0],[.13,.05],[.04,.09],[.035,.2],[.15,.32],[.17,.5],[.15,.5],[.12,.34],[0,.26]].map(([a,b])=>[a!*s,b!*s] as const),x,y,-.02);for(const q of [-1,1])ring(k,color,.07*s,.015*s,x+q*.18*s,y+.4*s,-.02)}
 cup(0,1.31,1.15,gold);cup(-.58,1.31,.85,0xd7dde4);cup(.58,1.31,.75,0xc98350);for(let i=0;i<4;i++){const x=-.6+i*.4;k.tube(i%2?0x2f6fe0:0xe8604f,.025,[[x-.09,1.2,-.1],[x,.9,.02],[x+.09,1.2,-.1]]);k.pole(gold,x,.84,.04,.09,.025,{rx:Math.PI/2})}
 return glow(g,[0,1.9,.05],0xfff0b8,new T.BoxGeometry(1.5,.05,.12),1.2,3)
})
const bear=build((k,c)=>{
 k.box(0xb9b2a6,0,.16,0,1.5,.32,1.2);k.box(0xcfc8bb,0,.37,0,1.3,.12,1.02);k.box(gold,0,.19,.61,.7,.14,.02);const y=.43
 k.ball(c,0,y+.42,-.1,.42,.42,.4);k.ball(tone(c,1.2),0,y+.38,.14,.29,.32,.2);k.ball(c,0,y+1.02,.02,.36,.33,.33);k.ball(tone(c,1.25),0,y+.94,.29,.17,.13,.13);k.ball(ink,0,y+1,.41,.05,.035,.03)
 for(const s of [-1,1]){k.ball(c,s*.27,y+1.3,-.02,.13,.13,.08);k.ball(tone(c,1.25),s*.27,y+1.3,.05,.08,.08,.03);k.ball(ink,s*.13,y+1.09,.31,.035,.045,.025);k.ball(c,s*.32,y+.12,.26,.17,.14,.3);k.ball(tone(c,1.25),s*.32,y+.13,.54,.1,.1,.03);k.ball(c,s*.38,y+.5,.1,.13,.27,.14,{rz:s*.4})}
})
const bench=build((k,c)=>{
 k.box(0xe9edf0,0,.28,-.1,2.7,.3,.8);k.box(steel,0,.06,-.1,2.5,.12,.66);for(let i=0;i<4;i++){const x=-.99+i*.66;k.box(i===3?0xf59ab8:c,x,.49,-.02,.62,.14,.74);k.box(i===3?0xf59ab8:c,x,.92,-.42,.62,.66,.13,{rx:-.1})}
 k.box(0xe9edf0,0,.9,-.52,2.7,1.0,.09);for(const s of [-1,1]){k.tube(steel,.035,[[s*1.32,.3,.28],[s*1.32,2.2,.28],[s*1.32,2.3,.1],[s*1.32,2.3,-.46]]);k.box(0xe9edf0,s*1.32,.7,-.1,.07,.5,.76)}k.tube(steel,.03,[[-1.32,2.24,.1],[1.32,2.24,.1]]);for(let i=0;i<3;i++){const x=-.7+i*.7;k.box(0x7a5a45,x,2.1,.1,.05,.26,.02);ring(k,cream,.09,.018,x,1.89,.1)}
})
const signal=build((k,c,g)=>{
 turned(k,steel,[[0,0],[.34,0],[.34,.08],[.1,.16],[.06,.2],[.06,.8],[0,.8]]);k.box(c,0,1.42,0,.56,1.36,.36);k.box(ink,0,1.42,.17,.44,1.22,.06)
 const lit=([[1.8,0xff5a4a],[1.42,0xffc23a],[1.04,0x5fd38a]] as const).map(([y,color])=>{ring(k,ink,.17,.03,0,y,.21);return glow(g,[0,y,.19],color,new T.SphereGeometry(.15,18,12).scale(1,1,.45),1.3,y===1.42?4:.1)})
 return (u,t,dt)=>{const on=Math.floor(t/1.6)%3;lit.forEach((l,i)=>l(i===on?u:0,t,dt))}
})
const vending=build((k,c,g)=>{
 k.box(c,0,1.1,-.05,1.3,2.1,.86);k.box(ink,0,.03,-.05,1.2,.06,.8);k.box(0xf4f8fa,-.14,1.38,.36,.86,1.2,.06);k.box(tone(c,.75),.48,1.3,.37,.22,.9,.04);k.box(ink,-.14,.42,.38,.8,.26,.04);k.box(0xf2b632,.48,1.52,.4,.14,.1,.02);k.box(ink,.48,1.32,.4,.12,.03,.02)
 const cans=[0xe8604f,0xf2b632,0x5fae6b,0x4d9ca3,0xf59ab8,0x7a6fb5];for(let r=0;r<3;r++){k.box(steel,-.14,.93+r*.37,.42,.8,.025,.1);for(let i=0;i<5;i++){const x=-.46+i*.16;k.pole(cans[(i+r*2)%6]!,x,1.05+r*.37,.43,.05,.2);k.pole(steel,x,1.16+r*.37,.43,.042,.02)}}
 return glow(g,[0,2.04,.39],0xfff3c8,new T.BoxGeometry(1.1,.14,.05),1.2,4)
})
const night=build((k,c,g)=>{
 k.box(0x8a5a3a,0,1.2,-.05,2.5,2.1,.1);k.box(c,0,1.24,.02,2.26,1.86,.05);k.box(0x8a5a3a,0,.12,.1,2.6,.12,.5);for(const s of [-1,1])k.box(0x8a5a3a,s*1.2,.6,-.02,.1,1.2,.14);k.box(0x8a5a3a,0,1.24,.07,.07,1.86,.06);k.box(0x8a5a3a,0,1.24,.07,2.26,.07,.06)
 k.ball(0xfff0b8,.72,1.86,.05,.15,.15,.02);[[-.95,.7],[-.62,1.15],[-.3,.85],[.25,1.3],[.6,.75],[.95,1.0]].forEach(([x,h],i)=>k.box([0x4a5a92,0x3d4a7d,0x56689f][i%3]!,x!,.31+h!/2,.055,.3,h!,.02))
 k.pole(0x5fae6b,-.8,.3,.16,.1,.2);k.ball(0x67a85a,-.8,.5,.16,.17,.17,.14);const lit=[0xffd977,0xff9ab8,0x8fe0ff].map((color,j)=>{const cells=new T.InstancedMesh(new T.BoxGeometry(.05,.06,.012),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0}),14),m=new T.Matrix4();for(let i=0;i<14;i++)cells.setMatrixAt(i,m.makeTranslation([-.95,-.62,-.3,.25,.6,.95][(i*5+j)%6]!+(i%2?.07:-.07),.42+((i*7+j*3)%6)*.1,.07));g.add(cells);return cells.material})
 return (u,t)=>lit.forEach((m,i)=>{m.emissiveIntensity=u*(1+.25*Math.sin(t*1.4+i*2))})
})
export const islands:readonly Build[]=[desk,locker,trophies,bear,bench,signal,vending,night,...moreIslands]
