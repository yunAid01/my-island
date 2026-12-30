import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {archTrim,blue,brass,lampPost,lamps,stone as quay} from '../harbor-town/masonry.ts'
import {group} from '../pets/toys.ts'
import {rose,tulip} from '../flowers/flower-models.ts'
import {litGlass} from '../parts/window-glow.ts'
import {wallSign} from '../shops/shop-room.ts'
import {bugloss,cactus,crown,greens,lathe,monstera,orchid,palm} from './plants.ts'

// A white iron glasshouse on a stone plinth: a round palm house under a glass
// dome with a barrel-vaulted wing on each side. The plants show through.
// Stone, blue and brass are the harbour's own.
const iron=0xfdfaf2,stone=quay.warm,gold=brass,trim=blue.roof
const wall=1.75,vault=2,deep=2.75,inner=2.7,outer=6.6,drum=3.35,round=3.2,lift=1.02,floor=.5
const bow=(a:number)=>[floor+wall+vault*Math.sin(a),deep*Math.cos(a)] as const
const cap=(a:number,b:number)=>[round*Math.cos(b)*Math.sin(a),floor+drum+round*lift*Math.sin(b),round*Math.cos(b)*Math.cos(a)] as const
function frame(k:Joiner){
 k.stones(stone,0,0,-.2,13.5,floor,6,2,.62,quay.shade);k.box(quay.white,0,floor,-.2,13.7,.1,6.2)
 k.stones(stone,0,0,1.3,6.3,floor,4.6,2,.5,quay.shade);k.box(quay.white,0,floor,1.3,6.5,.1,4.8)
 for(let i=0;i<3;i++)k.box(quay.white,0,.08+.15*i,4.05-.2*i,2.7-.2*i,.16,.55)
 k.within(0,0,-.2,{},()=>{
  for(const s of [-1,1]){
   for(let i=0;i<=6;i++){
    const x=s*(inner+(outer-inner)*i/6),thick=i%6?.045:.08,path=Array.from({length:13},(_,j)=>{const [y,z]=bow(j/12*Math.PI);return [x,y,z] as const})
    k.tube(iron,thick,path,6);for(const e of [-1,1])k.box(iron,x,floor+wall/2,e*deep,thick*2,wall,thick*2)
   }
   for(const a of [0,.42,.85,1.28,Math.PI/2,1.86,2.29,2.72,Math.PI]){const [y,z]=bow(a);k.box(iron,s*(inner+outer)/2,y,z,outer-inner,a?.05:.13,a?.05:.13)}
   for(const e of [-1,1])for(const y of [.62,1.3])k.box(iron,s*(inner+outer)/2,floor+y,e*deep,outer-inner,.045,.045)
   // The end wall is a fan of glazing bars.
   for(let i=1;i<8;i++){const a=i/8*Math.PI,[y,z]=bow(a);k.tube(iron,.035,[[s*outer,floor+wall,0],[s*outer,(floor+wall+y)/2,z/2],[s*outer,y,z]],5)}
   for(let i=-3;i<=3;i++)k.box(iron,s*outer,floor+wall/2,i*.68,.06,wall,.06);k.box(iron,s*outer,floor+wall,0,.14,.14,deep*2)
   for(let i=0;i<9;i++)k.cone(gold,s*(inner+.45+i*.42),floor+wall+vault+.13,0,.055,.24)
  }
 })
 // Palm house: sixteen ribs, four rings, a lantern with a gilded leaf.
 for(let i=0;i<16;i++){const a=i*Math.PI/8,x=round*Math.sin(a),z=round*Math.cos(a)
  if(i)k.pole(iron,x,floor+drum/2,z,.07,drum)
  k.tube(iron,.05,Array.from({length:8},(_,j)=>cap(a,j/7*1.32)),6)
  for(const y of [1.2,2.3])if(i&&i<15)k.within(0,0,0,{ry:a+Math.PI/16},()=>k.box(iron,0,floor+y,round*.98,1.24,.05,.05))
 }
 lathe(k,iron,0,floor+drum-.14,0,[[round-.05,0],[round+.2,.05],[round+.24,.2],[round-.02,.26]],48);lathe(k,trim,0,floor+drum-.3,0,[[round-.02,0],[round+.09,.02],[round+.09,.15],[round-.02,.17]],48)
 for(const b of [.4,.8,1.12]){const r=round*Math.cos(b),y=cap(0,b)[1],g=new T.TorusGeometry(r,.04,6,44);k.put(g,iron,0,y,0,{rx:Math.PI/2});g.dispose()}
 const top=cap(0,1.32)[1];lathe(k,iron,0,top-.1,0,[[.86,0],[.92,.1],[.8,.16]],24);for(let i=0;i<8;i++)k.pole(iron,.66*Math.cos(i*.785),top+.36,.66*Math.sin(i*.785),.045,.7)
 lathe(k,trim,0,top+.68,0,[[0,.02],[.9,0],[.88,.09],[.5,.36],[.16,.62],[0,.72]],24);k.pole(gold,0,top+1.5,0,.03,.4);for(const s of [-1,1])k.ball(gold,s*.13,top+1.7,0,.17,.08,.04,{rz:s*.75});k.ball(gold,0,top+1.86,0,.07,.15,.05)
}
function porch(k:Joiner,g:T.Group){
 k.within(0,floor,3.05,{},()=>{
  k.box(iron,-1.12,1.3,.25,.22,2.6,1.1);k.box(iron,1.12,1.3,.25,.22,2.6,1.1)
  archTrim(k,iron,2.02,3.05,.72,.24,.3,gold)
  for(let i=0;i<15;i++){const a=i/14*Math.PI;k.box(i%2?trim:iron,-Math.cos(a)*1.2,2.05+1.2*Math.sin(a),.2,.32,.09,1.05,{rz:Math.PI/2-a})}
  for(const s of [-1,1]){k.box(blue.deep,s*.46,1.03,.05,.88,2.02,.1);k.box(trim,s*.46,.5,.11,.64,.72,.04);k.ball(gold,s*.1,1.02,.15,.06);for(const y of [1.14,1.72])k.box(iron,s*.46,y,.12,.7,.045,.04)}
  // Climbing roses all the way over the arch.
  for(let i=0;i<30;i++){const t=i/29,a=(t*1.72-.36)*Math.PI,side=a<0||a>Math.PI,x=side?(a<0?1.34:-1.34):1.36*Math.cos(a),y=side?2.05-(a<0?-a:a-Math.PI)*1.55:2.05+1.36*Math.sin(a)
   k.ball(greens[i%4]!,x,y,.72+.1*Math.sin(i*2),.17,.15,.17);rose(k,[0xf0607f,0xffb3c8,0xfff2e2,0xffc83d][i%4]!,x+.05,y+.04,.9+.06*Math.sin(i*2),1.25)}
 })
 for(const s of [-1,1]){const p=new T.Mesh(new T.BoxGeometry(.66,.98,.03));p.position.set(s*.46,floor+1.44,3.16);litGlass(p,0xd3f2e6,.1,.95);g.add(p)}
}
function inside(k:Joiner){
 k.within(0,floor,0,{},()=>{
  k.box(0x6b5138,0,.07,-.2,12.9,.08,5.2)
  palm(k,-.7,-.9,4.1,-.3,1.05);palm(k,.9,-.4,3.3,.35,.9);palm(k,.1,-1.7,4.9,.05,.95)
  monstera(k,-1.75,.9,1.15);monstera(k,1.8,.9,1.1);crown(k,[0xe8667e,0xf08d5a,0x57b35a],0,.2,1.5,9,.95,.16,.7,.2)
  // West wing: dry and gold. East wing: every colour of the tropics.
  cactus(k,-5.8,.2,2.1,0x4f9a62,0xff8fb3);cactus(k,-4.5,-.9,2.7,0x67a85a,0xffcf4a);cactus(k,-3.5,.7,1.5,0x3f8f72,0xf0607f,false)
  crown(k,[0x8fb87a,0x7da88a],-5.1,.1,1.4,11,.95,.09,.95,.1);crown(k,[0xd98a4a,0xc96a5a],-3.6,.1,1.75,9,.7,.1,.8,.1)
  for(let i=0;i<6;i++)orchid(k,3.3+i*.58,.3+.2*(i%2),1.2-.5*(i%3),[0xc58af0,0xff9fc6,0xffd45c,0xffffff,0xf07a9a,0x8fa8ff][i]!,[0xf0607f,0xa03f8f][i%2]!,1.35)
  crown(k,[0x3fa06a,0x6cbc54],4.2,.5,-1.1,12,1.6,.27,.75,.5,.2);crown(k,[0xe05f7a,0x9a4f8f,0x57b35a],5.7,.3,-.6,11,1.2,.2,.85,.35);crown(k,greens,3.3,.4,-1.4,9,1.4,.22,.9,.4)
  for(let i=0;i<7;i++)bugloss(k,[0x7f8df0,0xf08ab8,0xffc83d][i%3]!,3.2+i*.5,.05,2.05,.95+.15*(i%2))
 })
}
function beds(k:Joiner){
 for(const s of [-1,1]){
  k.stones(quay.warm,s*4.7,0,3.45,3.7,.3,1.3,1,.42,quay.shade);k.box(0x6b5138,s*4.7,.3,3.45,3.4,.05,1)
  for(let j=0;j<3;j++)for(let i=0;i<11;i++){const x=s*4.7-1.5+i*.3+.08*(j%2);tulip(k,[[0xff6f7d,0xffb13d,0xffe07a],[0x9a7af0,0xf58ac0,0xffffff]][s>0?1:0]![j]!,x,.72+.05*((i+j)%3),3.1+.34*j,1.35);if(i%2)k.within(x,.3,3.1+.34*j,{ry:i*2},()=>crown(k,greens,0,0,0,3,.34,.05,.8,.1))}
  // Clipped spirals in tall urns beside the steps.
  lathe(k,quay.white,s*2.1,0,4,[[.3,0],[.32,.08],[.16,.2],[.4,.5],[.44,.62],[.34,.62],[0,.56]],20)
  for(let i=0;i<5;i++)k.ball(greens[i%3]!,s*2.1+.06*Math.cos(i*2),.8+i*.3,4+.06*Math.sin(i*2),.4-.065*i,.22,.4-.065*i)
  k.ball(0xf0607f,s*2.1,2.24,4,.11)
 }
}
function glazing(g:T.Group){
 const parts:T.BufferGeometry[]=[],at=new T.Matrix4()
 const pane=(source:T.BufferGeometry,x:number,y:number,z:number,ry=0)=>parts.push((source.index?source.toNonIndexed():source.clone()).applyMatrix4(at.makeRotationY(ry).setPosition(x,y,z)))
 const long=outer-inner,mid=(outer+inner)/2,barrel=new T.CylinderGeometry(1,1,long,28,1,true,0,Math.PI);barrel.rotateZ(Math.PI/2);barrel.scale(1,vault,deep)
 for(const s of [-1,1]){
  pane(barrel,s*mid,floor+wall,-.2);for(const e of [-1,1])pane(new T.PlaneGeometry(long,wall),s*mid,floor+wall/2,-.2+e*deep)
  const end=new T.CircleGeometry(1,28,0,Math.PI);end.scale(deep,vault,1);pane(end,s*outer,floor+wall,-.2,Math.PI/2);pane(new T.PlaneGeometry(deep*2,wall),s*outer,floor+wall/2,-.2,Math.PI/2)
 }
 pane(new T.CylinderGeometry(round,round,drum,40,1,true),0,floor+drum/2,0)
 const dome=new T.SphereGeometry(round,40,14,0,Math.PI*2,0,Math.PI/2);dome.scale(1,lift,1);pane(dome,0,floor+drum,0)
 const m=litGlass(new T.Mesh(mergeGeometries(parts)),0xcdf1ea,.05,.42),paint=m.material as T.MeshStandardMaterial
 paint.transparent=true;paint.opacity=.24;paint.depthWrite=false;paint.side=T.DoubleSide;paint.roughness=.12
 m.renderOrder=3;m.name='glasshouse-panes';g.add(m)
}
export function glasshouse(site:T.Group){
 const g=group(site);g.scale.setScalar(1.08)
 const k=joiner(1301),glow=lamps();frame(k);porch(k,g);inside(k);beds(k)
 for(const s of [-1,1])lampPost(k,glow,s*6.75,4.05)
 g.add(k.bake('glasshouse'));glow.light(g);glazing(g)
 wallSign(g,'꾸익 식물원',2.3,.5,0,floor+2.62,4.0,['#fffaf0','#e9b44a','#23508a']).name='garden-sign'
}
