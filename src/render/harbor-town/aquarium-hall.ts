import * as T from 'three'
import {interior} from '../../world/shop-interiors.ts'
import {joiner,type Joiner} from '../house-kit.ts'
import {group} from '../toys.ts'
import {wallSign} from '../shop-room.ts'
import {glowing} from '../plaza-gardens/room-kit.ts'
import {lathe,rocks} from '../plaza-gardens/plants.ts'
import {bubbles,lightOn,surface} from './aquarium-water.ts'
import {blue,brass,stone} from './masonry.ts'
import {eel,jellyfish,penguin,seahorse,turtle,type Moving} from './sea-friends.ts'

const at=(id:string)=>interior('aquarium').stands.find(s=>s.id===id)!
const glass=new T.MeshPhysicalMaterial({color:0x8fe0ff,transparent:true,opacity:.14,roughness:.05,depthWrite:false,side:T.DoubleSide})
const tints=[0xff8fc0,0x6fd6ff,0xb28bff,0xffc85a]
function pillar(k:Joiner,x:number,z:number,c:number){
 lathe(k,stone.white,x,0,z,[[.95,0],[.98,.12],[.9,.2],[.88,.42],[.97,.5],[.97,.6],[0,.6]],32);lathe(k,brass,x,.3,z,[[.92,0],[.92,.05]],32);lathe(k,c,x,.6,z,[[.8,0],[0,.02]],28)
 lathe(k,stone.white,x,3.5,z,[[.82,0],[.92,.02],[.92,.13],[.82,.15],[.82,0]],32)
 for(let i=0;i<8;i++){const a=i*Math.PI/4;k.ball(i%2?blue.light:0xffffff,x+.93*Math.cos(a),.3,z+.93*Math.sin(a),.09)}
}
function kelp(k:Joiner){
 // The left of the tunnel is a kelp forest; the right stays a coral garden.
 for(let i=0;i<34;i++){const x=-11.4+k.roll()*8.6,z=-3.2+k.roll()*5.8,h=1.2+1.1*k.roll(),q=i*1.7;k.tube(0x3f8a5c,.035,Array.from({length:7},(_,j)=>[x+.16*Math.sin(j*1.2+q),.1+h*j/6,z+.12*Math.cos(j*1.1+q)] as const),5)
  for(let j=1;j<7;j++)for(const e of [-1,1])k.ball([0x5fb36a,0x7cc35a,0x3f9a6a][(i+j)%3]!,x+.16*Math.sin(j*1.2+q)+e*.14,.1+h*j/6,z+.12*Math.cos(j*1.1+q),.16,.05,.06,{rz:e*.5})}
 rocks(k,[[-10.4,-1.8,.55],[-7.6,1.6,.42],[-5.2,-2.2,.38],[-9.2,.6,.34]],0x6f8a86)
 for(let i=0;i<16;i++)k.ball([0xf08a6a,0xf7bd57,0xe8739a][i%3]!,-11+k.roll()*7.6,.14,-3+k.roll()*5.4,.1,.07,.1)
}
function wreck(k:Joiner){
 // A little sunken ship leaning on the sand, chest spilling gold.
 k.within(-6.2,.35,-11.4,{ry:.35,rz:.16},()=>{
  for(let j=0;j<6;j++)for(const e of [-1,1])k.tube(j%2?0x8a6242:0x75512f,.12,Array.from({length:7},(_,i)=>{const t=(i-3)/3;return [t*2.3,.15+j*.2+.28*t*t,e*(.35+.11*j)*(1-.55*t*t)] as const}),6)
  k.box(0x9a7048,0,1.0,0,3.4,.08,1.3);k.pole(0x8a6242,.2,2.0,0,.08,2.1,{rz:-.08});k.pole(0x8a6242,.24,2.55,0,.045,1.5,{rx:Math.PI/2});for(let i=0;i<3;i++)k.box(0xe9dcc0,.3,2.2-.06*i,-.42+i*.42,.04,.72-.12*(i%2),.38,{rz:-.08});k.box(0xe4573f,-1.5,1.35,0,.8,.65,1.0)
  for(const e of [-1,1])for(let i=0;i<3;i++)k.pole(brass,-.5+i*.6,.75,e*.93,.1,.05,{rx:Math.PI/2})})
 k.within(-3.4,.2,-9.4,{ry:-.4},()=>{k.box(0x8a5a36,0,.2,0,.8,.4,.5);k.box(0x9a6a40,0,.56,-.26,.8,.32,.2,{rx:-.7});for(const x of [-.3,.3])k.box(brass,x,.21,.01,.08,.42,.53);for(let i=0;i<13;i++)k.ball(i%4?0xffd23f:0x7fd6f0,-.3+.05*i,.43+.05*(i%3),.1*Math.sin(i*2),.075)})
}
function clam(k:Joiner,x:number,z:number,s:number,y=.6){
 k.within(x,y,z,{},()=>{for(const [e,c] of [[0,0xf6d3e0],[1,0xf2bcd2]] as const)k.within(0,e?.32*s:0,e?-.35*s:0,{rx:e?-.95:0},()=>{for(let i=0;i<7;i++){const a=(i-3)*.36;k.ball(c,.42*s*Math.sin(a),.08*s,.12*s+.3*s*Math.cos(a),.15*s,.12*s,.3*s,{ry:a})}});k.ball(0xfff3ec,0,.17*s,.18*s,.32*s,.1*s,.26*s);k.ball(0xfffdf8,0,.32*s,.2*s,.17*s)})
}
function iceCove(k:Joiner){
 const b=at('penguins');k.within(b.x,0,b.z,{},()=>{
  k.box(stone.white,0,.25,0,b.w*2,.5,b.d*2);k.box(blue.roof,0,.52,0,b.w*2+.06,.08,b.d*2+.06);k.box(0x4fc3e0,.0,.55,1.1,b.w*2-.5,.06,2.6)
  for(const [x,z,w,d,h] of [[-1.1,-1.2,1.3,1.1,.75],[.9,-1.6,1.4,.8,1.15],[-.2,-.7,2.0,.8,.35]] as const)k.within(x,.5,z,{},()=>k.loft(0xf4fbff,[[0,w,d],[h*.8,w*.92,d*.9],[h,w*.78,d*.75]],3,(a)=>1+.05*Math.sin(a*4)))
  // Slide down to the water, an igloo at the top, a flag.
  k.tube(0xbfe9f8,.3,[[1.1,1.55,-1.3],[1.35,1.2,-.5],[1.4,.75,.2],[1.3,.56,.8]],10);lathe(k,0xffffff,-1.2,1.22,-1.35,[[.72,0],[.68,.3],[.48,.56],[.2,.7],[0,.73]],16);k.ball(0x4f6f94,-1.05,1.42,-.7,.24,.3,.08);k.pole(brass,.3,2.0,-1.9,.025,1.2);k.box(0xe4573f,.55,2.45,-1.9,.5,.3,.03)
  for(const [x,z,r] of [[-1.5,1.0,.36],[-.3,1.9,.28],[1.6,1.8,.24]] as const)k.within(x,.6,z,{},()=>k.loft(0xf4fbff,[[0,r,r*.8],[.1,r*.95,r*.75],[.13,r*.8,r*.6]],3))
 })
}
function reefBox(k:Joiner){
 const b=at('horses');k.within(b.x,0,b.z,{},()=>{
  k.box(stone.white,0,.25,0,b.w*2,.5,b.d*2);k.box(blue.roof,0,.52,0,b.w*2+.06,.08,b.d*2+.06);k.box(0xf0dcb0,0,.6,0,b.w*2-.3,.12,b.d*2-.3)
  for(let i=0;i<9;i++){const x=-2+i*.5,z=-1.9+.25*(i%3);for(let j=0;j<5;j++){const a=j*1.26+i;k.tube([0xff8f7a,0xffc85a,0xe87fb8,0xa98bf0][i%4]!,.06,[[x,.62,z],[x+.14*Math.cos(a),1.1,z+.14*Math.sin(a)],[x+.34*Math.cos(a),1.45+.18*(j%3),z+.3*Math.sin(a)]],6);k.ball(0xfff3e0,x+.34*Math.cos(a),1.47+.18*(j%3),z+.3*Math.sin(a),.07)}}
  for(let i=0;i<14;i++){const x=(k.roll()-.5)*4.2,z=(k.roll()-.5)*4;k.ball([0xfff3e0,0xf2a0a8,0xf7bd57][i%3]!,x,.69,z,.09,.06,.08)}
  for(const x of [-.75,.75])k.tube(0x5fb36a,.03,[[x,.62,-.3],[x+.1,1.2,-.3],[x-.06,1.9,-.3]],5);rocks(k,[[-1.7,-.6,.35],[1.8,-.4,.3]],0x8f8aa0)
 })
}
export function hall(scene:T.Scene,root:T.Group){
 const pieces:[string,(k:Joiner)=>void][]=[['kelp-forest',kelp],['sunken-ship',k=>{wreck(k);clam(k,5.6,-10.2,1.9,.2);rocks(k,[[8.8,-11.4,.8],[2.2,-11.8,.6]],0x7d7f94)}],['ice-cove',iceCove],['reef-box',reefBox],['jelly-pillars',k=>tints.forEach((c,i)=>pillar(k,at('jelly'+i).x,at('jelly'+i).z,c))],
  ['side-tanks',k=>{for(const [id,c] of [['deep',0x12234a],['pearl',0xf0dcb0]] as const){const b=at(id);k.box(stone.white,b.x,.35,b.z,b.w*2,.7,b.d*2);k.box(c,b.x,.72,b.z,b.w*2-.1,.06,b.d*2-.1);k.box(blue.roof,b.x,2.65,b.z,b.w*2+.08,.18,b.d*2+.08);if(id==='deep')k.box(0x0c1a3c,b.x,1.7,b.z-b.d+.05,b.w*2-.1,1.9,.06)}clam(k,at('pearl').x,at('pearl').z,1.25,.76)}]]
 pieces.forEach(([name,make],i)=>{const k=joiner(960+i);make(k);root.add(k.bake(name))})
 // Hall carpet of light and the glass round every little sea.
 const cylinder=new T.CylinderGeometry(.82,.82,2.95,28,1,true);tints.forEach((c,i)=>{const b=at('jelly'+i),g=new T.Mesh(cylinder,glass);g.position.set(b.x,2.08,b.z);g.renderOrder=7;scene.add(g);const l=new T.Mesh(new T.CircleGeometry(1.9,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending}));l.position.set(b.x,.03,b.z);scene.add(l)})
 for(const [id,y,h] of [['penguins',1.0,.9],['horses',1.75,2.3],['deep',1.65,1.85],['pearl',1.65,1.85]] as const){const b=at(id),g=new T.Mesh(new T.BoxGeometry(b.w*2-.08,h,b.d*2-.08),glass);g.position.set(b.x,y+.1,b.z);g.renderOrder=7;scene.add(g)}
 surface(scene,at('penguins').x,.62,at('penguins').z+1.1,at('penguins').w*2-.5,2.6);surface(scene,at('horses').x,2.95,at('horses').z,at('horses').w*2-.2,at('horses').d*2-.2);lightOn(scene,at('horses').x,.7,at('horses').z,4.6,4.8,.3)
 for(const i of [0,1]){const l=new T.PointLight(tints[i]!,5,5.5,1.5);l.position.set(at('jelly'+i).x,2.2,at('jelly'+i).z);scene.add(l)}
 for(const [id,text] of [['penguins','펭귄 얼음마을'],['horses','해마와 정원장어'],['deep','깊은 바다'],['pearl','진주조개']] as const){const b=at(id),s=wallSign(root,text,Math.min(1.9,b.w*1.6),.4,b.x,.26,b.z+b.d+.05,['#fff8e6','#e9b44a','#23508a']);s.name='hall-sign'}
 const jellies=tints.map((c,i)=>{const b=at('jelly'+i),two=[0,1].map(j=>jellyfish(scene,c,j?.55:.85));return (t:number)=>two.forEach((m,j)=>{m.root.position.set(b.x+.3*Math.sin(t*.4+i+j*3),1.75+j*.85+.32*Math.sin(t*.5+i*1.3+j*2),b.z+.26*Math.cos(t*.37+i+j*3));m.move(t+i+j*1.7)})})
 const pen=at('penguins'),walkers=[0,1,2,3].map(i=>penguin(scene,i===3?.62:.85)),divers=[0,1].map(()=>penguin(scene,.75))
 const horse=at('horses'),riders=[0xffa94d,0xf27fb0,0xffd75e].map((c,i)=>seahorse(scene,c,i===2?.6:.95)),eels=Array.from({length:7},(_,i)=>eel(scene,i))
 const sea=[turtle(scene),turtle(scene,.6)],deep=at('deep'),lure=new T.Mesh(new T.SphereGeometry(.09,12,9),glowing(0xaef6ff,3)),angler=new T.Group();{const k=joiner(977);k.ball(0x5a4a7a,0,0,0,.4,.34,.3);k.ball(0x2a2040,.3,-.08,0,.14,.17,.22);for(let i=0;i<5;i++)k.cone(0xf4f0e0,.37,-.0,-.14+i*.07,.02,.11,{rx:Math.PI});for(const e of [-1,1]){k.ball(0xffffff,.2,.16,e*.18,.085);k.ball(0x1a1430,.255,.17,e*.2,.045);k.ball(0x7a68a0,-.05,-.1,e*.3,.16,.05,.12)}k.ball(0x7a68a0,-.46,.02,0,.13,.2,.05);k.tube(0x7a68a0,.02,[[.1,.3,0],[.25,.62,0],[.52,.6,0]],5);angler.add(k.bake('angler'))}angler.add(lure);lure.position.set(.54,.54,0);scene.add(angler)
 const squid=[0,1,2].map(i=>jellyfish(scene,[0x7fa8ff,0x9ff0ff,0xd0a8ff][i]!,.3)),glow=new T.PointLight(0x8fe6ff,3,3,1.6);glow.position.set(deep.x+.2,1.8,deep.z);scene.add(glow)
 const bubble=bubbles(scene,[[at('pearl').x+.5,at('pearl').z,2.5],[horse.x-1.9,horse.z+1.6,2.9],...tints.map((_,i)=>[at('jelly'+i).x+.5,at('jelly'+i).z,3.4] as const)])
 const face=(m:Moving,x:number,y:number,z:number,dx:number,dz:number)=>{m.root.position.set(x,y,z);m.root.rotation.y=Math.atan2(dx,dz)}
 return (t:number,z:number)=>{
  if(z>1){
   jellies.forEach(j=>j(t))
   walkers.forEach((m,i)=>{const a=t*.32-i*.55,x=1.3*Math.sin(a),q=.36*Math.cos(a*2);face(m,pen.x-.25+x,.86,pen.z-.62+q*.5,Math.cos(a),-Math.sin(2*a)*.4);m.move(t*1.4+i*.6)})
   divers.forEach((m,i)=>{const a=t*.75+i*3.1;face(m,pen.x+1.7*Math.sin(a),.5+.16*Math.sin(a*2),pen.z+1.2+.75*Math.cos(a),1.7*Math.cos(a),-.75*Math.sin(a));m.root.rotation.x=1.15;m.move(t*3+i)})
   riders.forEach((m,i)=>{m.root.position.set(horse.x+(i-1)*.95+.18*Math.sin(t*.5+i),1.75+.22*Math.sin(t*.9+i*1.8),horse.z+.55+.3*Math.sin(t*.4+i*2));m.root.rotation.y=.5*Math.sin(t*.35+i);m.move(t+i)})
   eels.forEach((m,i)=>{m.root.position.set(horse.x-1.7+i*.57,.55-.32*Math.max(0,Math.sin(t*.45+i*1.9)-.45),horse.z+1.55+.35*(i%2));m.move(t+i*.8)})
  }
  if(z<4){sea.forEach((m,i)=>{const a=t*(.11+.03*i)+i*2.6,rx=8.6-i*2,rz=1.3;face(m,rx*Math.sin(a),2.1+i*1.3+.3*Math.sin(a*3),-10.1+rz*Math.cos(a),rx*Math.cos(a),-rz*Math.sin(a));m.move(t+i)})
   angler.position.set(deep.x+.18*Math.sin(t*.4),1.45+.1*Math.sin(t*.8),deep.z+.1);angler.rotation.y=-.5+.35*Math.sin(t*.3);squid.forEach((m,i)=>{m.root.position.set(deep.x-.7+i*.65,2.1+.18*Math.sin(t*.7+i*2),deep.z-.4+.2*Math.sin(t*.5+i));m.move(t*1.3+i)})}
  bubble(t)
 }
}
