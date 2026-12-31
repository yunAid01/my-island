import * as T from 'three'
import {box,oval,shape} from '../pets/toys.ts'

// What makes each island's hammer its own: the middle of the head, its colours
// and the bits that fly. Every head keeps the toy's bellows on both ends.
export type Look={pole:number,band:number,knob:number,caps:readonly [number,number,number],air:number,puff:number,spike:readonly [number,number],
 middle:(head:T.Group)=>void,bit:(ring:T.Group,i:number)=>T.Mesh,grip?:(handle:T.Group)=>void}
const cream=0xfff4ce,berry=0xf14b57,gold=0xffc633,mint=0x23aa9b,white=0xffffff
/** Half the head's length, from its middle to either bellows cap. */
export const headHalf=.54

// Thick five-point stars remain legible at the island camera distance.
function starForm(){
 const outline=new T.Shape()
 for(let i=0;i<10;i++){
  const a=Math.PI/2+i*Math.PI/5,r=i%2?.072:.17
  if(i===0)outline.moveTo(Math.cos(a)*r,Math.sin(a)*r)
  else outline.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:.035,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1,steps:1})
}
let made:{star:T.BufferGeometry,cone:T.BufferGeometry,ring:T.BufferGeometry,rock:T.BufferGeometry,prism:T.BufferGeometry}|undefined
export const forms=()=>made??={star:starForm(),cone:new T.ConeGeometry(.13,.62,6),ring:new T.TorusGeometry(1,.07,6,36),
 rock:new T.IcosahedronGeometry(1,1),prism:new T.CylinderGeometry(1,1,1,6)}

const sides=[-1,1] as const
const cone=(p:T.Object3D,c:number,x:number,y:number,z:number,r:number,h:number,rx=0,rz=0)=>{
 const m=shape(p,forms().cone,c,x,y,z,r/.13,h/.62,r/.13);m.rotation.set(rx,0,rz);return m
}
const star=(p:T.Object3D,c:number,x:number,y:number,z:number,s=1)=>shape(p,forms().star,c,x,y,z,s,s,1)
// A band round the head or, turned, round the handle.
const hoop=(p:T.Object3D,c:number,y:number,z:number,r:number,upright=false)=>{const m=shape(p,forms().ring,c,0,y,z,r,r,r);if(upright)m.rotation.x=Math.PI/2;return m}

export const looks:readonly Look[]=[
 {pole:gold,band:mint,knob:berry,caps:[berry,cream,gold],air:cream,puff:cream,spike:[gold,cream],
  middle(h){
   box(h,berry,0,0,0,.39,.44,.54);box(h,cream,0,0,0,.405,.455,.13)
   for(const s of sides)star(h,gold,s*.2,-.01,0,1.05).rotation.y=s*Math.PI/2
  },bit:(g,i)=>star(g,i%2?berry:gold,0,0,0)},
 // 용암섬: a lump of black rock with a live crater on top.
 {pole:0x5b454b,band:0xff8a33,knob:0xffc247,caps:[0x4b383f,0xff7a2b,0xffd257],air:0xffb066,puff:0x8b7a80,spike:[0xff7a2b,0xffd257],
  middle(h){
   const {rock}=forms()
   shape(h,rock,0x4b383f,0,0,0,.3,.29,.32)
   for(const [x,y,z,rx,rz,l] of [[.27,.07,.04,.6,.1,.13],[.262,-.07,-.06,-.5,-.25,.12],[.262,-.04,.1,-.7,-.15,.08],[-.27,.07,-.04,-.6,-.1,.13],[-.262,-.07,.06,.5,.25,.12],[-.262,-.04,-.1,.7,.15,.08]] as const)oval(h,0xff8a33,x,y,z,.022,l,.026).rotation.set(rx,0,rz)
   cone(h,0x5d464d,0,.3,0,.2,.2);oval(h,0xff8a33,0,.375,0,.085,.03);oval(h,0xffd257,0,.4,0,.05,.025)
   for(const s of sides)oval(h,0xff8a33,s*.09,.3,.07*s,.032,.075,.032)
  },bit:(g,i)=>oval(g,i%2?0xff6a24:0xffc247,0,0,0,.11,.15,.11)},
 // 하늘섬: a cumulus with a rainbow belt; the grip has small wings.
 {pole:0x8fd0ff,band:white,knob:0xffe27a,caps:[0x8fd0ff,white,0xffe27a],air:0xd9f1ff,puff:white,spike:[0xffe27a,0xbfe6ff],
  middle(h){
   for(const [x,y,z,r] of [[0,.02,0,.27],[.13,.13,.12,.18],[-.13,.14,-.1,.19],[.02,.21,-.02,.17],[-.14,-.05,.13,.17],[.14,-.06,-.13,.17]] as const)oval(h,white,x,y,z,r,r*.92,r)
   for(const [i,c] of [0xff8fa8,0xffd76a,0x7fd6a8].entries())hoop(h,c,.03,(i-1)*.055,.315)
  },grip(p){for(const s of sides)for(let i=0;i<3;i++)oval(p,i?white:0xe6f6ff,s*(.1+i*.055),.62+i*.035,0,.075,.035+.01*i,.03).rotation.z=s*(.5+.2*i)},
  bit:(g,i)=>i%2?oval(g,white,0,0,0,.16,.1,.12):star(g,0xffe27a,0,0,0)},
 // 얼음섬: a cut block of lake ice, frosted on top and hung with icicles.
 {pole:0xe9f7ff,band:0x5fb4e6,knob:0x5fb4e6,caps:[0x5fb4e6,white,0xbfeaff],air:0xc9f0ff,puff:0xeaf9ff,spike:[0x8fd8f8,white],
  middle(h){
   const {prism}=forms()
   const block=shape(h,prism,0x9adcf6,0,0,0,.29,.46,.29);block.rotation.x=Math.PI/2
   oval(h,white,0,.23,0,.17,.055,.2)
   for(const [x,z,l,rz] of [[0,0,.34,0],[.09,.09,.24,-.4],[-.09,-.08,.26,.4],[-.05,.13,.18,.25]] as const)cone(h,0xc6f1ff,x*1.2,.25+l/2.4,z,.06,l,0,rz)
   for(const s of sides)for(const z of [-.12,.02,.14])cone(h,0xd9f6ff,s*.2,-.24,z,.035,.17+.05*Math.abs(z),Math.PI)
  },bit:(g,i)=>cone(g,i%2?white:0x8fd8f8,0,0,0,.085,.34,i,.8*i)},
 // 아마존섬: a cut log still in leaf, with a vine wound round the grip.
 {pole:0x9a6a3f,band:0x4f9a4c,knob:0xe5563f,caps:[0x7d5232,0xf0d29c,0xc18a52],air:0xcdeeb0,puff:0xdcecb4,spike:[0x6fbf55,0xf7e08a],
  middle(h){
   const log=shape(h,forms().prism,0x8a5a35,0,0,0,.27,.5,.27);log.rotation.x=Math.PI/2
   for(let i=0;i<6;i++){const a=i*Math.PI/3+.5;box(h,i%2?0x754a2b:0x9c6a40,.25*Math.cos(a),.25*Math.sin(a),0,.06,.06,.46)}
   for(const z of [-.13,.15])hoop(h,0x4f9a4c,0,z,.275)
   for(const [x,z,rz,c] of [[.12,.02,-.7,0x6fbf55],[-.13,-.04,.75,0x55a84a],[.03,-.13,-.15,0x86cf62]] as const){const l=oval(h,c,x,.36,z,.07,.17,.025);l.rotation.set(z*2,.4,rz)}
   for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(h,0xf2607a,.27,.02+.06*Math.cos(a),.06*Math.sin(a),.02,.05,.05)}
   oval(h,0xffd257,.285,.02,0,.025,.035,.035)
  },grip(p){for(let i=0;i<7;i++)oval(p,i%3?0x4f9a4c:0x86cf62,.07*Math.sin(i*1.5),.32+i*.09,.07*Math.cos(i*1.5),.045,.035,.045)},
  bit:(g,i)=>{const m=oval(g,i%2?0x55a84a:0x9bd86c,0,0,0,.085,.2,.025);m.rotation.set(i,i*.7,.6*i);return m}},
 // 심해섬: a small octopus that has wrapped itself round the pole.
 {pole:0x5fb7c9,band:0xf2a0c4,knob:0xffd9e8,caps:[0x8a5fc7,0xfff0f5,0xf2a0c4],air:0xa9e8f2,puff:0xd8f6fb,spike:[0x7fd3e6,white],
  middle(h){
   oval(h,0x8a5fc7,0,.08,0,.3,.33,.28)
   for(const s of sides){
    for(const z of sides){oval(h,white,s*.255,.1,z*.105,.05,.08,.07);oval(h,0x2b2447,s*.297,.09,z*.1,.018,.045,.038)}
    oval(h,0xf2a0c4,s*.285,-.015,0,.02,.026,.04)
   }
   for(let i=0;i<7;i++){const a=i*Math.PI*2/7;oval(h,0x7a50b8,.17*Math.sin(a),-.17,.17*Math.cos(a),.07,.12,.07);oval(h,0xf2a0c4,.23*Math.sin(a),-.25,.22*Math.cos(a),.055,.045,.055)}
   for(const [x,z] of [[.1,.08],[-.12,-.02],[.02,-.12]] as const)oval(h,0xa884dd,x,.37-Math.abs(x)*.5,z,.045,.03,.045)
  },bit:(g,i)=>oval(g,i%2?0x7fd3e6:0xe3fbff,0,0,0,.09+.03*(i%3))},
 // 사막섬: a barrel cactus in flower on a sandstone grip.
 {pole:0xe0b173,band:0xb5673a,knob:0x4c9a5f,caps:[0xd98a4a,0xfff0cf,0xe9bd7c],air:0xf6dda6,puff:0xf3d9a0,spike:[0xe9bd7c,0xfff0cf],
  middle(h){
   oval(h,0x4c9a5f,0,.03,0,.27,.34,.27)
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4+.2,x=Math.sin(a),z=Math.cos(a)
    oval(h,0x67b574,x*.21,.03,z*.21,.07,.3,.07)
    for(const y of [-.1,.05,.2])cone(h,cream,x*.285*(1-.3*Math.abs(y)),y+.02,z*.285*(1-.3*Math.abs(y)),.014,.09,Math.PI/2*z,-Math.PI/2*x)
   }
   for(let i=0;i<5;i++){const a=i*Math.PI*2/5;oval(h,0xff7fa5,.08*Math.sin(a),.385,.08*Math.cos(a),.07,.035,.07)}
   oval(h,0xffd257,0,.41,0,.045,.035)
  },bit:(g,i)=>oval(g,i%2?0xe9bd7c:0xcf9552,0,0,0,.1,.08,.1)},
 // 다람쥐섬: an acorn with its scaly cap and a twig.
 {pole:0xb67c48,band:0xe86a3c,knob:0x7a4a2c,caps:[0x7a4a2c,0xf5deac,0xe08a3c],air:0xffdca6,puff:0xf6e2bd,spike:[0xe08a3c,0xffd98a],
  middle(h){
   oval(h,0xd2934c,0,-.02,0,.28,.3,.27);oval(h,0x7a4a2c,0,.17,0,.31,.17,.3)
   for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=(i+j*.5)*Math.PI*2/9;oval(h,0x92603a,(.27-.09*j)*Math.sin(a),.2+.08*j,(.26-.09*j)*Math.cos(a),.06,.04,.06)}
   box(h,0x5f3a22,.01,.38,0,.05,.13,.05).rotation.z=-.3
   const leaf=oval(h,0xe86a3c,.12,.41,.02,.12,.03,.06);leaf.rotation.z=.4
  },bit:(g,i)=>{const m=oval(g,i%2?0xd2934c:0x7a4a2c,0,0,0,.09,.13,.09);m.rotation.z=i;return m}},
 // 달나라섬: the full moon, craters and all, on a night-blue pole.
 {pole:0x3f3a7d,band:0xffd76a,knob:0xffd76a,caps:[0x3f3a7d,0xf4efff,0xffd76a],air:0xe6deff,puff:0xe9e4fb,spike:[0xffd76a,0xf4efff],
  middle(h){
   oval(h,0xffe7a0,0,.03,0,.32,.32,.3)
   for(const s of sides)for(const [y,z,r] of [[.12,.08,.075],[-.06,-.09,.06],[-.1,.1,.042],[.13,-.11,.036]] as const)oval(h,0xe9c56c,s*.32*Math.sqrt(Math.max(0,1-((y-.03)/.32)**2-(z/.3)**2)),y,z,.022,r,r)
   star(h,0xffd76a,0,.42,0,.8).rotation.y=Math.PI/2
  },bit:(g,i)=>star(g,i%2?0xf4efff:0xffd76a,0,0,0,1.1)}
]
