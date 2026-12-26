import * as T from 'three'
import {build,glow,gold,heart,ink,oak,outline,part,plate,star,tone,walnut,white,type Build} from './kit.ts'

const tent=build((k,c,g)=>{
 const r=1.02,top=2.05;for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;k.tube(walnut,.03,[[r*Math.sin(a),.03,r*Math.cos(a)],[0,top,0],[-.14*Math.sin(a),top+.26,-.14*Math.cos(a)]],6)
  if(i===5)continue
  const b=a+Math.PI/3,p=[[r*Math.sin(a),.04,r*Math.cos(a)],[r*Math.sin(b),.04,r*Math.cos(b)],[0,top-.04,0]].flat(),cloth=new T.BufferGeometry();cloth.setAttribute('position',new T.Float32BufferAttribute([...p,...p.slice(0,3),...p.slice(6),...p.slice(3,6)],3));cloth.computeVertexNormals();k.put(cloth,i%2?c:tone(c,1.4),0,0,0,undefined,.01);cloth.dispose()}
 k.pole(0xf58ca6,0,.08,0,.84,.1);for(const [x,z,q] of [[-.4,-.25,0x7fb6d6],[.38,-.3,0xffd04f],[0,-.45,0xf58ca6]] as const)k.ball(q,x,.28,z,.26,.2,.14);for(const s of [-1,1])k.tube(c,.07,[[s*.5,.06,.88],[s*.4,.7,.62],[s*.08,1.7,.16]],7)
 const bulbs=[0,1,2,3,4].map(i=>glow(g,[-.42+i*.21,1.02-.1*Math.sin(i/4*Math.PI),.62-.12*Math.abs(i-2)*0],0xffdf8a,new T.SphereGeometry(.04,8,6),1.5,i===2?4:.1));return (u,t,dt)=>bulbs.forEach(b=>b(u,t,dt))
})
const arcade=build((k,c,g)=>{
 const side=[[-.6,0],[.6,0],[.6,.78],[.62,.92],[.22,1.06],[.1,1.66],[.34,1.78],[.34,2.08],[-.6,2.08]].map(([z,y])=>new T.Vector2(z,y));for(const s of [-1,1])plate(k,s<0?c:c,new T.Shape(side),.1,s*.55+(s<0?-.05:-.05)+.1,0,0,{ry:-Math.PI/2})
 k.box(tone(c,.7),0,1.02,-.2,1,2,.76);k.box(tone(c,.7),0,.44,.3,1,.84,.52);k.box(ink,0,.92,.4,1,.1,.42,{rx:.33});k.pole(white,-.26,1.02,.42,.02,.18);k.ball(0xe5484d,-.26,1.13,.42,.06);for(let i=0;i<4;i++)k.pole([0xffd04f,0x7cc96b,0x7fb6d6,0xff8fab][i]!,.06+(i%2)*.17+(i/2|0)*.1,.99-.02*(i/2|0),.38+(i/2|0)*.13,.05,.05,{rx:.33});k.box(gold,0,.5,.57,.3,.3,.02);for(const s of [-1,1])k.box(ink,s*.06,.5,.585,.03,.16,.02)
 plate(k,0xffd04f,star(.14),.03,-.6,.62,-.02,{ry:-Math.PI/2})
 const lit=glow(g,[0,1.42,.16],0x6fe0d8,new T.BoxGeometry(.84,.6,.03),.9,3),sign=glow(g,[0,1.93,.33],0xff8fab,new T.BoxGeometry(.96,.24,.04),.9,1);const hero=part(g,[0,1.3,.2],p=>{p.box(0xffd04f,0,0,0,.1,.1,.02);p.box(0xe5484d,0,.07,0,.12,.04,.02)}),foe=part(g,[.25,1.3,.2],p=>p.ball(0x8a4fc4,0,0,0,.06,.06,.015))
 return (u,t,dt)=>{lit(u,t,dt);sign(u*(.7+.3*Math.sin(t*5)),t,dt);hero.position.y=1.24+u*.2*Math.abs(Math.sin(t*3));hero.position.x=-.18;foe.position.x=.32-u*((t*.3)%.6)}
})
const slide=build((k,c)=>{
 for(const s of [-1,1]){k.box(0x4f9fc4,s*.52,.72,-1.05,.09,1.44,.09);k.box(0x4f9fc4,s*.52,.72,-.55,.09,1.44,.09);k.ball(0xe5484d,s*.52,1.95,-.8,.08);k.tube(0xe5484d,.035,[[s*.52,1.3,-1.1],[s*.52,1.9,-.82],[s*.52,1.45,-.4]]);k.tube(c,.055,[[s*.4,1.34,-.45],[s*.4,.72,.4],[s*.4,.25,1.02],[s*.4,.22,1.4]],8)}
 k.box(oak,0,1.12,-.8,1.06,.08,.6);for(let i=0;i<4;i++)k.box(oak,0,.24+i*.27,-1.14-.0*i,.98,.07,.2);const g=new T.PlaneGeometry(.82,1,1,14).rotateX(-Math.PI/2),p=g.getAttribute('position');for(let i=0;i<p.count;i++){const u=p.getZ(i)+.5;p.setZ(i,-.5+1.92*u);p.setY(i,.1+1.06*(1-u)**1.55+.02*Math.sin(u*3))}g.computeVertexNormals();k.put(g,tone(c,1.25));g.dispose();k.box(tone(c,.85),0,.06,1.2,.84,.12,.4)
 for(let i=0;i<3;i++)k.ball([0xe5484d,0x4f9fc4,0x7cc96b][i]!,.3-.3*i,.2,-.3+.14*(i%2),.14)
})
const beanbag=build((k,c)=>{k.loft(c,[[0,.5,.5],[.06,.66,.62],[.24,.71,.66],[.42,.62,.56],[.56,.4,.36]],3,a=>1+.02*Math.cos(a*6));k.ball(tone(c,1.12),0,.68,-.34,.52,.42,.26);k.ball(tone(c,.85),0,.53,.1,.42,.09,.38);k.ball(gold,0,1.08,-.38,.05);for(const s of [-1,1])k.ball(tone(c,.8),s*.3,1.02,-.36,.12,.14,.07);k.ball(ink,-.12,.8,-.085,.025,.035,.02);k.ball(ink,.12,.8,-.085,.025,.035,.02)})
const neon=build((k,c,g)=>{
 k.box(ink,0,.05,0,1.3,.1,.5);for(const s of [-1,1])k.pole(ink,s*.42,.6,-.06,.03,1.1);k.box(0x3a3348,0,1.28,-.08,1.62,1.12,.06)
 const pipe=(s:number)=>new T.TubeGeometry(new T.CatmullRomCurve3(heart(s).getPoints().slice(0,44).map(p=>new T.Vector3(p.x,p.y,0)),true),70,.028,7,true);const a=glow(g,[0,1.29,.02],c,pipe(.46),1.6),b=glow(g,[0,1.27,.02],0x8fe0ff,pipe(.27),1.6,2),stars=[-1,1].map(s=>glow(g,[s*.62,1.62,0],0xffe08a,new T.ExtrudeGeometry(star(.09),{depth:.03,bevelEnabled:false}),1.5,.1))
 return (u,t,dt)=>{a(u,t,dt);b(u*(.65+.35*Math.sin(t*3)),t,dt);stars.forEach((s,i)=>s(u*(.6+.4*Math.sin(t*4+i*3)),t,dt))}
})
const karaoke=build((k,c,g)=>{
 k.box(tone(c,.6),0,.4,-.12,1.8,.72,.7);k.box(gold,0,.77,-.12,1.84,.04,.74);for(const s of [-1,1]){k.box(ink,s*.62,.4,.24,.48,.58,.05);for(const [y,r] of [[.3,.17],[.55,.09]] as const){k.pole(0x4a4e5a,s*.62,y,.27,r,.03,{rx:Math.PI/2});k.pole(c,s*.62,y,.285,r*.4,.03,{rx:Math.PI/2})}}k.box(ink,0,1.28,-.3,1.5,.94,.1);k.box(walnut,0,.02,-.12,1.86,.05,.76)
 for(const s of [-1,1]){k.pole(ink,s*.12,.9,.14,.03,.26,{rz:s*.5,rx:-.4});k.ball(s<0?0xff8fab:gold,s*.18,1.03,.1,.07)}k.box(0x9aa3ad,0,.42,.25,.5,.2,.04);const lit=glow(g,[0,1.28,-.235],0xb48cff,new T.BoxGeometry(1.38,.8,.02),.8,4),bars=[0,1,2,3,4,5,6].map(i=>part(g,[-.48+i*.16,.94,-.21],p=>p.box([0xffd04f,0xff8fab,0x8fe0ff][i%3]!,0,.05,0,.11,.1,.02)))
 return (u,t,dt)=>{lit(u,t,dt);bars.forEach((b,i)=>{b.visible=u>.05;b.scale.y=.4+u*2.4*(1+Math.sin(t*6+i*1.7))})}
})
const round=(r:number)=>outline(48,a=>[r*Math.cos(a),r*Math.sin(a)])
// Rugs lie on the floor, two layers of felt each.
const lay={rx:-Math.PI/2},rug=(draw:(k:Parameters<Parameters<typeof build>[0]>[0],c:number)=>void)=>build((k,c)=>{draw(k,c)})
const sunflower=rug((k,c)=>{plate(k,c,outline(96,a=>{const r=1.08+.22*Math.abs(Math.cos(a*8));return [r*Math.cos(a),r*Math.sin(a)]}),.03,0,0,0,lay);plate(k,tone(c,1.35),outline(64,a=>{const r=.82+.1*Math.abs(Math.cos(a*8));return [r*Math.cos(a),r*Math.sin(a)]}),.03,0,.012,0,lay);plate(k,0x7a4a26,round(.55),.03,0,.018,0,lay);for(let i=0;i<26;i++){const r=.1*Math.sqrt(i);k.ball(0xb87a3c,r*Math.sin(i*2.4),.046,r*Math.cos(i*2.4),.045,.012,.045)}})
const hearts=rug((k,c)=>{plate(k,white,heart(1.32),.03,0,0,-.08,lay);plate(k,c,heart(1.18),.03,0,.012,-.08,lay);plate(k,tone(c,1.5),heart(.62),.03,0,.022,-.12,lay)})
const leafRug=rug((k,c)=>{const shape=(s:number)=>outline(60,a=>[1.5*s*Math.cos(a),.94*s*Math.sin(a)*Math.abs(Math.sin(a))**.35]);plate(k,tone(c,.8),shape(1),.03,0,0,0,lay);plate(k,c,shape(.92),.03,0,.012,0,lay);k.box(tone(c,1.5),0,.044,0,2.5,.012,.05);for(let i=0;i<5;i++)for(const s of [-1,1])k.box(tone(c,1.5),-.78+i*.4,.044,s*.27,.6-.05*Math.abs(i-2),.012,.035,{ry:-s*.9})})
const cloud=rug((k,c)=>{const puffs=[[0,0,.98],[-.72,.12,.72],[.76,.14,.72],[-.34,-.3,.7],[.4,-.28,.7]] as const;for(const [x,z,r] of puffs){plate(k,c,round(r),.028,x,0,z,lay);plate(k,white,round(r-.12),.03,x,.012,z,lay)};for(const s of [-1,1])k.ball(ink,s*.26,.046,.06,.05,.008,.07);k.tube(ink,.018,[[-.1,.044,.24],[0,.044,.3],[.1,.044,.24]],5);for(const s of [-1,1])k.ball(0xffb7c8,s*.48,.046,.22,.12,.008,.07)})
const rainbow=rug((k,c)=>{const shades=[c,0xf5963d,0xffd04f,0x7cc96b,0x5b9fd6,0x8a6fc4];for(const [i,q] of shades.entries())plate(k,q,(()=>{const s=new T.Shape(),r=1.5-i*.17;s.absarc(0,0,r,0,Math.PI,false);s.absarc(0,0,.44,Math.PI,0,true);return s})(),.028,0,.0018*i,.78,lay);for(const s of [-1,1])for(let i=0;i<3;i++)k.pole(white,s*(1.02+.0*i)+(i-1)*.28,.03,.7-.08*(i%2),.17,.03)})
const bear=rug((k,c)=>{for(const s of [-1,1]){plate(k,c,round(.42),.03,s*.82,0,-.82,lay);plate(k,tone(c,1.4),round(.24),.03,s*.82,.012,-.82,lay)}plate(k,c,round(1.2),.034,0,.002,.1,lay);plate(k,tone(c,1.55),round(.52),.03,0,.016,.46,lay);k.ball(ink,0,.05,.28,.16,.012,.11);for(const s of [-1,1]){k.ball(ink,s*.46,.045,-.04,.09,.01,.11);k.ball(0xf58ca6,s*.78,.042,.34,.17,.008,.11);k.tube(ink,.02,[[0,.05,.38],[s*.1,.05,.56],[s*.24,.05,.52]],5)}})
export const play:readonly Build[]=[tent,arcade,slide,beanbag,neon,karaoke,sunflower,hearts,leafRug,cloud,rainbow,bear]
