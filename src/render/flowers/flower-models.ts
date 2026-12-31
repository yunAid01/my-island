import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {bead,clipped,floret,garden,leafage,loop,rock,vec} from '../parts/soft-shapes.ts'
import type {FlowerKind} from '../../world/nature/flower-decor.ts'
import {bouquet,collar,daisy,rose,stem,tulip} from './heads.ts'
import {bear,wheels} from './flower-rides.ts'
export {tulip,rose,daisy,type Head} from './heads.ts'

// The florist's pieces. All blossoms come from the few heads in heads.ts,
// so a bed and an arch are one family.
const leaf=0x5fae55,soil=0x7a5238,wood=0xb0764a,honey=0xd9a56e,white=0xfff8ec,stone=0xe6dece
const {sin,cos,PI,sqrt,abs}=Math
function bedOf(k:Joiner,w:number,d:number){
 k.box(soil,0,.04,0,w,.1,d)
 for(const s of [-1,1]){
  k.box(honey,0,.07,s*d/2,w-.06,.15,.07);k.box(honey,s*w/2,.07,0,.07,.15,d-.06)
  for(const e of [-1,1]){k.box(wood,s*w/2,.08,e*d/2,.12,.24,.12);bead(k,honey,s*w/2,.22,e*d/2,.06,.04,.06,1)}
 }
}
// Two bent rails with rungs, the roses climbing them on either side.
function arch(k:Joiner){
 const line=(t:number)=>{const s=t*2-1,bend=abs(s)<.44?s/.44*PI/2:Math.sign(s)*PI/2;return [.8*sin(bend),abs(s)<.44?1.7+.75*cos(bend):1.7*(1-abs(s))/.56] as const}
 for(const z of [-.16,.16])for(const s of [-1,1])k.pole(white,s*.8,.83,z,.032,1.76)
 for(const z of [-.16,.16])k.tube(white,.032,Array.from({length:9},(_,i)=>{const a=i/8*PI;return [.8*cos(a),1.7+.75*sin(a),z] as const}),6)
 for(let i=1;i<16;i++){const t=i/16,[x,y]=line(t),up=abs(x)>.795;k.pole(white,x,y,0,.018,.32,{rx:PI/2});if(up&&i%2)for(const z of [-.16,.16])bead(k,white,x,y,z,.05,.03,.05,0)}
 for(const s of [-1,1]){k.tube(0x7c8a45,.022,[[s*.84,0,.1],[s*.78,.5,-.14],[s*.86,1,.13],[s*.79,1.5,-.12],[s*.7,2.1,.1],[s*.3,2.46,-.1]],5);bead(k,soil,s*.8,.015,0,.2,.05,.27,1)}
 const spots=[]
 for(let i=0;i<190;i++){
  const t=(i+.5)/190,[x,y]=line(t),a=i*2.4,over=y>1.7,cx=over?0:x*.999,cy=over?1.7:y,n=vec(x-cx,y-cy,0)
  if(n.lengthSq()<.0001)n.set(Math.sign(x),0,0)
  n.normalize();const out=n.clone().multiplyScalar(cos(a)*.9+.25).add(vec(0,0,sin(a))).normalize(),r=.13+.06*(.5+.5*sin(t*39))
  spots.push({o:vec(x,y,0).add(vec(n.x*cos(a)*r*.8,n.y*cos(a)*r*.8,sin(a)*(r+.09))),out,t:.35+.55*Math.max(0,out.y)+.2*cos(a)})
 }
 leafage(k,spots,.2,.85,garden)
 for(let i=0;i<38;i++){
  const t=(i+.5)/38,[x,y]=line(t),f=i%2?1:-1,n=vec(x,y>1.7?y-1.7:0,0).normalize(),size=.82+.35*((i*7%5)/4),o=.06+.04*sin(i*2.1)
  k.within(x+n.x*o,y+n.y*o,f*.22,{rx:f*(.75+.2*(i%3)),rz:-n.x*.6},()=>rose(k,[0xf0476a,0xff93ad,0xfff1ec,0xf76f8c][i%4]!,0,.03,0,size))
 }
}
const makers:Record<FlowerKind,(k:Joiner)=>void>={
 tulipbed(k){bedOf(k,1.7,1.3);const c=[0xf2585b,0xffc83d,0xff8fb8,0xfff4e2];for(let j=0;j<4;j++)for(let i=0;i<7;i++)tulip(k,c[j]!,-.69+i*.23+.05*sin(i*3+j),.41+.05*((i*2+j)%3),-.45+j*.3+.03*cos(i*5+j),1.2)},
 rosearch:arch,
 sunflowers(k){
  for(let i=0;i<5;i++){const x=-.72+i*.36;k.box(white,x,.32,.16,.15,.72,.045);k.cone(white,x,.72,.16,.092,.13)}
  for(const y of [.22,.52])k.box(0xf1e4cb,0,y,.12,1.7,.08,.04)
  for(let i=0;i<4;i++){
   const x=-.6+i*.4,y=1.05+.22*(i%2),lean=.1*sin(i*2.3);k.tube(stem,.024,[[x,0,-.05],[x+lean*.4,y*.5,-.07],[x,y,-.02]],6)
   for(const [s,h] of [[1,.45],[-1,.6],[1,.75]] as const)k.within(x,y*h,-.05,{ry:s*.5,rz:s*.35},()=>collar(k,0,0,0,.24,1+(h>.5?1:0),0x57a548))
   k.within(x,y,.02,{rx:-.12,ry:lean},()=>{
    for(const [n,r,z] of [[12,.27,0],[12,.23,.02]] as const)for(let j=0;j<n;j++){const a=(j+(z?.5:0))*2*PI/n;bead(k,z?0xffd04a:0xf7b02a,r*.72*cos(a),r*.72*sin(a),z,r*.42,.045,.014,0,{rz:a})}
    k.ball(0x6b4128,0,0,.03,.12,.12,.045);loop(k,0x8d5a33,0,0,.05,.09,.018,undefined,14)
   })
  }
  for(let i=0;i<7;i++)collar(k,-.75+i*.25,.02,.27-.06*(i%2),.15,5,i%2?leaf:0x6fb557)
 },
 lavender(k){
  for(let j=0;j<3;j++){
   const z=-.45+j*.45;rock(k,soil,0,.03,z,1.78,.17,.34,{power:5,rough:.02})
   for(let i=0;i<8;i++){
    const x=-.77+i*.22;collar(k,x,.12,z,.2,6,0x7fa86a)
    for(let q=0;q<6;q++){const a=q*1.05+i*.7+j,r=q?.075+.02*(q%2):0,h=.3+.07*(q%3)+(q?0:.12);k.within(x+r*cos(a),.1,z+r*sin(a),{rx:r*2.6*sin(a),rz:-r*2.6*cos(a)},()=>{k.pole(0x86ab6c,0,h/2,0,.008,h);for(let v=0;v<4;v++)bead(k,v%2?0xa98fe6:0x8b6cd3,0,h+v*.052,0,.036-.005*v,.04,.036-.005*v,0,{ry:v*.8})})}
   }
  }
 },
 hydrangea(k){
  k.put(new T.LatheGeometry([[0,-.04],[.21,-.04],[.23,0],[.33,.2],[.35,.4],[.29,.55],[.35,.62],[.36,.66],[.3,.66],[.26,.58],[0,.58]].map(([r,y])=>new T.Vector2(r,y)),18),0xf4f0e6)
  for(const y of [.27,.33])k.put(new T.LatheGeometry([[.341,y],[.355,y+.012],[.349,y+.025]].map(([r,h])=>new T.Vector2(r,h)),18),0x8fb4d8)
  for(let i=0;i<9;i++){const a=i*.7;collar(k,.2*cos(a),.66+.05*(i%2),.2*sin(a),.27,2,i%2?leaf:0x4c9148)}
  for(const [x,y,z,c,d] of [[-.24,.98,.1,0x7f9df0,0x9db5f7],[.24,1.02,.06,0xb596ec,0xcbb2f5],[0,1.18,-.14,0x9fd0f5,0xbfe2fb],[.04,.88,.3,0xf3a6cf,0xfac3df]] as const){
   bead(k,c,x,y,z,.185,.165,.185,1)
   for(let i=0;i<26;i++){const v=1-(i+.5)/26*1.75,a=i*2.4,r=sqrt(Math.max(0,1-v*v)),n=vec(r*cos(a),v,r*sin(a));floret(k,i%3?c:d,vec(x,y,z).addScaledVector(n,.18+.015*(i%2)),n,.092,0xfff3c4,4)}
  }
 },
 flowercart(k){
  const teal=0x6fb9b2
  k.box(0x5fa6a0,0,.56,0,1.35,.12,.74)
  for(const z of [-1,1]){
   for(let i=0;i<2;i++)k.box(i?teal:0x7cc4bc,0,.66+i*.13,z*.36,1.38,.118,.05);for(let i=0;i<2;i++)k.box(i?teal:0x7cc4bc,z*.68,.66+i*.13,0,.05,.118,.7)
   k.box(white,0,.865,z*.36,1.44,.035,.08);k.box(white,z*.68,.865,0,.08,.035,.72)
   loop(k,wood,-.2,.36,z*.45,.34,.045,undefined,20);loop(k,0x8b5a37,-.2,.36,z*.45,.29,.02,undefined,16);for(let i=0;i<4;i++)k.box(honey,-.2,.36,z*.45,.6,.035,.03,{rz:i*.785});k.pole(0xe8b650,-.2,.36,z*.48,.06,.06,{rx:PI/2})
   k.pole(wood,.95,.6,z*.26,.028,.7,{rz:1.45});for(const x of [-.62,.58])k.pole(white,x,1.33,z*.31,.024,1)
  }
  k.pole(wood,-.2,.36,0,.03,.9,{rx:PI/2});k.pole(wood,.5,.26,0,.03,.52);k.box(wood,1.28,.65,0,.05,.05,.6)
  for(const s of [-1,1])for(let i=0;i<6;i++)k.box(i%2?0xff9fb5:white,-.65+i*.25,1.87,s*.2,.25,.035,.46,{rx:s*.24})
  for(const s of [-1,1])k.within(0,0,0,{ry:s>0?0:PI},()=>k.valance([0xff9fb5,white],-.02*s,1.82,.42,1.5,6,.15))
  k.box(soil,0,.8,0,1.28,.05,.66);for(let i=0;i<10;i++)collar(k,-.54+(i%5)*.27,.84,i<5?-.15:.15,.2,5,i%2?leaf:0x4c9148)
  for(let i=0;i<18;i++){
   const x=-.56+(i%6)*.225,z=-.22+Math.floor(i/6)*.22,c=[0xffc83d,0xf0607f,white,0xa98be8,0xff9fb5][(i*3)%5]!,h=1.16-.1*Math.floor(i/6)+.05*(i%2)
   if(i%3===0)tulip(k,c,x,h+.02,z,1.35);else{k.pole(stem,x,h-.16,z,.012,.32);if(i%3===1)rose(k,c,x,h,z,1.15);else k.within(x,h,z,{rx:-.5},()=>daisy(k,c,0,0,0,1.05))}
  }
 },
 flowerheart(k){
  const at=(t:number,s:number)=>[s*.052*16*sin(t)**3,-s*.052*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))] as const
  const outline=new T.Shape(Array.from({length:30},(_,i)=>{const [x,z]=at(i/30*2*PI,1.1);return new T.Vector2(x,-z)})),earth=new T.ExtrudeGeometry(outline,{depth:.1,bevelEnabled:false});earth.rotateX(-PI/2);k.put(earth,soil,0,-.04,0)
  for(const [s,n,c,d] of [[1,30,0xf0476a,0xf7627f],[.76,21,0xff93ad,0xffabc0],[.5,13,white,0xffeadf],[.24,7,0xffd45c,0xffc63a]] as const)for(let i=0;i<n;i++){const [x,z]=at((i+.5)/n*2*PI,s);collar(k,x,.08,z,.15,4,i%2?leaf:0x4c9148);rose(k,i%3?c:d,x,.19+.02*(i%2),z,1.12)}
 },
 blossom(k){
  const bark=0x7c5143,blobs=[[0,1.95,0,.56],[.5,1.7,.12,.42],[-.5,1.75,-.08,.44],[.08,1.65,.4,.38],[-.05,1.7,-.42,.38]] as const
  k.tube(bark,.1,[[0,-.05,0],[.05,.5,0],[-.05,.95,.02],[.05,1.45,0]],8);k.tube(bark,.055,[[0,.9,0],[.35,1.25,.1],[.5,1.6,.12]]);k.tube(bark,.05,[[0,1,0],[-.35,1.3,-.05],[-.48,1.65,-.1]])
  for(let i=0;i<5;i++){const a=i*1.257;k.cone(bark,.09*cos(a),.05,.09*sin(a),.06,.22,{rx:-.7*sin(a),rz:.7*cos(a)})}
  for(const [i,[x,y,z,r]] of blobs.entries()){
   clipped(k,x,y,z,r,.15,{low:0xf6a6c0,mid:0xffc2d4,high:0xffe6ec},r*.82)
   for(let j=0;j<9;j++){const v=.92-j*.17,a=j*2.4+i,q=sqrt(1-v*v),n=vec(q*cos(a),v,q*sin(a)),o=vec(x+n.x*r*1.03,y+n.y*r*.86,z+n.z*r*1.03);if(!blobs.some(([a,b,c,s],m)=>m!==i&&Math.hypot(o.x-a,(o.y-b)/.82,o.z-c)<s))floret(k,j%2?0xfff1f4:0xffd3df,o,n,.085,0xf7a53c)}
  }
  for(let i=0;i<11;i++)bead(k,0xffcfde,.75*cos(i*2.2)*(.4+(i%3)*.3),.012,.75*sin(i*2.2)*(.4+(i%3)*.3),.045,.008,.03,0,{ry:i})
 },
 flowertower(k){
  for(const [n,[y,r,c]] of ([[.16,.72,[0xf2585b,0xff8f7a]],[.58,.52,[0xffc83d,0xffe07a]],[1,.34,[0xff93b8,0xffc6d8]],[1.38,.2,[0xa98be8,0xc9b6f5]]] as const).entries()){
   k.put(new T.LatheGeometry([[.05,-Math.min(.3,y+.02)],[r*.55,-Math.min(.2,y)],[r*.96,-.06],[r*1.04,.06],[r*1.04,.1],[r*.96,.1],[r*.9,.05],[0,.05]].map(([q,h])=>new T.Vector2(q,h)),20),n%2?0xf3ecde:stone,0,y)
   const many=Math.round(r*19);for(let i=0;i<many;i++){const a=i/many*2*PI,x=(r-.05)*cos(a),z=(r-.05)*sin(a);collar(k,x,y+.1,z,.15,4,i%2?leaf:0x4c9148);k.within(x,y+.17,z,{ry:-a},()=>k.within(0,0,0,{rz:-.4},()=>rose(k,c[i%2]!,0,.02,0,1.15)))}
  }
  k.pole(stone,0,.8,0,.09,1.5);bouquet(k,0,1.62,0,.17,.17,.17,11,[white,0xffd45c],.95)
 },
 flowerswing(k){
  for(const s of [-1,1]){for(const e of [-1,1])k.pole(white,s*.82,.95,e*.24,.038,1.98,{rx:e*-.24});k.pole(white,s*.82,.5,0,.024,.72,{rx:PI/2})}
  k.pole(white,0,1.88,0,.045,1.78,{rz:PI/2})
  for(let i=0;i<4;i++)k.box(i%2?0xbd8354:wood,0,.52,-.13+i*.1,1.05,.055,.092);for(let i=0;i<2;i++)k.box(i?0xbd8354:wood,0,.72+i*.15,-.17-i*.02,1.05,.12,.04,{rx:-.14});for(const s of [-1,1])k.box(0x8b5a37,s*.44,.72,-.2,.05,.42,.035,{rx:-.14})
  for(const s of [-1,1]){k.pole(0xd8c08e,s*.48,1.2,.02,.016,1.34);for(let i=0;i<5;i++){const y=.72+i*.25;collar(k,s*.48,y-.02,.03,.1,4);rose(k,[0xf0607f,0xffc83d,white][i%3]!,s*.48,y,.04,.72)}}
  for(let i=0;i<13;i++){const x=-.78+i*.13;for(const f of [-1,1])k.within(x,1.9,f*.07,{rx:f*.8},()=>collar(k,0,0,0,.19,5,(i+f)%2?leaf:0x4c9148));k.within(x,1.95+.03*(i%2),i%2?.08:-.06,{rx:i%2?.5:-.4},()=>rose(k,[0xf0607f,white,0xff9fb5][i%3]!,0,.02,0,1.12))}
 },
 daisywheel:wheels,
 flowerbear:bear
}
export function flowerModel(kind:FlowerKind){
 const k=joiner(300+kind.length*7),root=new T.Group();root.name='flower-'+kind
 makers[kind](k)
 const made=k.bake('flower-paint'),m=new T.InstancedMesh(made.geometry,made.material,1)
 m.setMatrixAt(0,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.name=kind;root.add(m)
 return root
}
