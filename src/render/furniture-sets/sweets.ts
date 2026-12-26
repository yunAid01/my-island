import * as T from 'three'
import {bedding,books,build,cream,glow,gold,part,tone,turned,white,type Build} from './kit.ts'

const berry=0xe5484d,sprinkle=[0xffd04f,0x6fc7c0,white,0x9a7fd0,0xff8a5c]
const strawberry=(k:Parameters<Parameters<typeof build>[0]>[0],x:number,y:number,z:number,s:number)=>{turned(k,berry,[[0,0],[.07,.03],[.15,.14],[.14,.23],[.06,.27],[0,.27]].map(([r,h])=>[r!*s,h!*s] as const),x,y,z,{rx:Math.PI},14);for(let i=0;i<5;i++)k.ball(0x5fa552,x+.06*s*Math.sin(i*1.257),y+.005,z+.06*s*Math.cos(i*1.257),.05*s,.02*s,.05*s)}
const drips=(k:Parameters<Parameters<typeof build>[0]>[0],c:number,w:number,y:number,z:number,n:number)=>{for(let i=0;i<n;i++)k.ball(c,((i+.5)/n-.5)*w,y-.03*(i%3),z,w/n*.52,.1+.04*(i%3),.05)}
const macaron=build((k,c)=>{
 for(const [y,s] of [[.14,-1],[.5,1]] as const)turned(k,c,s<0?[[0,-.14],[.4,-.14],[.52,-.06],[.55,.06],[0,.08]]:[[0,-.08],[.55,-.06],[.54,.04],[.42,.14],[0,.17]],0,y,0,undefined,30)
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2;for(const y of [.21,.43])k.ball(tone(c,1.25),.53*Math.sin(a),y,.53*Math.cos(a),.065,.04,.065)}turned(k,white,[[0,.24],[.5,.24],[.52,.32],[.5,.4],[0,.4]])
})
const cakeBed=build((k,c)=>{
 k.box(0xf3d49b,0,.16,0,2.44,.28,3);k.box(white,0,.33,0,2.46,.08,3.02);k.box(berry,0,.38,0,2.42,.04,2.98);k.box(0xf3d49b,0,.47,0,2.44,.16,3);drips(k,white,2.4,.52,1.5,10);bedding(k,c,2.1,.52,-1.2,1.4)
 k.box(white,0,.95,-1.42,2.44,1.3,.24);drips(k,c,2.3,1.52,-1.3,8);for(let i=0;i<5;i++){turned(k,white,[[0,0],[.17,0],[.15,.08],[.08,.16],[0,.2]],-.96+i*.48,1.58,-1.42);strawberry(k,-.96+i*.48,1.98,-1.42,.9)}
 for(let i=0;i<14;i++)k.box(sprinkle[i%5]!,-.85+(i%5)*.42,.86,-.1+(i/5|0)*.45,.12,.03,.035,{ry:i})
})
const donut=build((k,c)=>{
 const shape=(r:number,thick:number,color:number,y:number,squash:number)=>{const g=new T.TorusGeometry(r,thick,14,34);g.scale(1,1,squash);k.put(g,color,0,y,-.2,{rx:-.12},.02);g.dispose()}
 shape(.78,.34,0xe0a35c,1.1,.72);shape(.78,.345,c,1.115,.74);k.box(0xe0a35c,0,.2,.12,2.2,.36,1.2);k.box(c,0,.42,.14,2.24,.2,1.22);drips(k,c,2.1,.37,.74,9)
 for(let i=0;i<24;i++){const a=i*.71,r=.78+.17*Math.sin(i*2.6);k.box(sprinkle[i%5]!,r*Math.sin(a),1.12+r*Math.cos(a),.09-.12*(r*Math.cos(a)),.15,.045,.045,{rz:i*1.3})}for(const s of [-1,1])k.ball(cream,s*.96,.6,.2,.2,.2,.5)
})
const cone=build((k,c,g)=>{
 turned(k,white,[[0,0],[.36,0],[.38,.04],[.12,.09],[.09,.2],[0,.2]]);turned(k,0xe0a35c,[[0,.16],[.07,.16],[.3,.86],[.33,.9],[.31,.94],[0,.94]]);for(let i=0;i<8;i++){const a=i*.785;for(const s of [-1,1])k.tube(0xb87a3c,.012,[[.09*Math.sin(a),.22,.09*Math.cos(a)],[.2*Math.sin(a+s*.35),.54,.2*Math.cos(a+s*.35)],[.31*Math.sin(a+s*.7),.86,.31*Math.cos(a+s*.7)]],4)}
 const a=glow(g,[0,0,0],c,new T.LatheGeometry([[0,.9],[.3,.9],[.4,1],[.38,1.16],[.3,1.24],[0,1.26]].map(([r,h])=>new T.Vector2(r!,h!)),22),.7),b=glow(g,[0,1.4,0],0xfff0c4,new T.SphereGeometry(.3,18,12),.8,2)
 k.ball(berry,0,1.76,0,.1);k.tube(0x5fa552,.012,[[0,1.84,0],[.05,1.95,0],[.13,2,0]],4);k.pole(0xb87a3c,.3,1.62,0,.045,.6,{rz:-.5});return (u,t,dt)=>{a(u,t,dt);b(u,t,dt)}
})
const chocolate=build((k,c)=>{
 k.box(tone(c,.8),0,.98,-.08,1.8,1.9,.6);for(let j=0;j<3;j++)for(const s of [-1,1]){const y=.42+j*.6;k.box(c,s*.44,y,.24,.82,.54,.08);k.box(tone(c,.55),s*.44,y+.01,.27,.66,.4,.05);if((j+(s>0?1:0))%2)books(k,s*.44,y-.18,.29,.56,.34,j+2);else{k.ball(sprinkle[j]!,s*.44-.14,y-.08,.34,.1);k.ball(sprinkle[j+1]!,s*.44+.12,y-.1,.34,.085)}}
 k.box(gold,0,1.96,-.06,1.84,.14,.64);drips(k,white,1.7,1.9,.27,8);k.box(0xd5dae2,-.62,2.06,-.06,.5,.07,.6,{rz:.12})
})
const gumball=build((k,c,g)=>{
 turned(k,c,[[0,0],[.48,0],[.5,.05],[.34,.14],[.28,.3],[.36,.66],[.42,.7],[0,.7]]);turned(k,c,[[.3,1.52],[.32,1.56],[.2,1.66],[.05,1.7],[.06,1.76],[0,1.78]]);k.ball(gold,0,1.8,0,.06)
 k.box(0xd5dae2,0,.42,.32,.3,.26,.08);k.box(tone(c,.6),0,.24,.33,.24,.14,.06);for(let i=0;i<46;i++){const a=i*2.4,y=.8+.0125*i,r=Math.sqrt(Math.max(0,.17-(y-1.1)**2))*.92*((i%3)?1:.55);k.ball(sprinkle[i%5]!,r*Math.sin(a),y,r*Math.cos(a),.075)}
 const glass=new T.Mesh(new T.SphereGeometry(.46,24,16),new T.MeshStandardMaterial({color:0xe6f7fb,transparent:true,opacity:.24,roughness:.1,depthWrite:false}));glass.position.y=1.12;g.add(glass)
 const knob=part(g,[0,.42,.38],p=>{p.pole(gold,0,0,0,.08,.04,{rx:Math.PI/2});p.box(gold,0,0,.03,.2,.05,.04)}),sweet=part(g,[0,.24,.38],p=>p.ball(sprinkle[1]!,0,0,0,.07))
 return u=>{knob.rotation.z=-u*Math.PI*2;sweet.visible=u>.6;sweet.position.z=.3+.12*u}
})
const pudding=build((k,c)=>{
 turned(k,white,[[0,0],[.5,0],[.7,.05],[.72,.09],[0,.07]],0,0,0,undefined,30);turned(k,c,[[0,.06],[.6,.06],[.61,.12],[.5,.56],[.46,.62],[0,.62]],0,0,0,undefined,30);turned(k,0x8a4a22,[[.53,.44],[.525,.5],[.49,.63],[.44,.67],[0,.67]],0,0,0,undefined,30)
 for(let i=0;i<9;i++){const a=i*.7;k.ball(0x8a4a22,.53*Math.sin(a),.44-.04*(i%3),.53*Math.cos(a),.08,.09+.03*(i%3),.05,{ry:a})}turned(k,white,[[0,0],[.18,0],[.16,.07],[.07,.14],[0,.17]],0,.66,0);strawberry(k,0,.98,0,.7)
})
export const sweets:readonly Build[]=[macaron,cakeBed,donut,cone,chocolate,gumball,pudding]
