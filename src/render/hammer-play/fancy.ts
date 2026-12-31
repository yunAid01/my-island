import * as T from 'three'
import {box,oval,shape} from '../pets/toys.ts'
import {cone,cream,flower,forms,gold,hoop,sides,star,white,type Look} from './forms.ts'

// The dressed-up hammers. They belong to no island, so they may be as pretty as they like.
const petal=0xffa9c6,rose=0xf2608f,night=0x2f2c73,lilac=0xb79cf2,ruby=0xf04f93,sky=0x7fd3ee
export const fancyLooks:readonly Look[]=[
 // 벚꽃: a ball of blossom with a silk bow on the branch.
 {pole:0x8a5a44,band:rose,knob:petal,caps:[petal,white,rose],air:0xffdce8,puff:0xffe6ee,spike:[rose,white],early:true,
  middle(h){
   oval(h,0xffc9da,0,.03,0,.28,.3,.26)
   for(const s of sides)for(const [y,z,k] of [[.17,.1,1.15],[.13,-.12,1],[-.05,.02,1.25],[-.17,-.13,.9],[-.18,.14,.9]] as const)flower(h,(y+z)*10%2>.4?white:petal,s*Math.sqrt(.092-y*y*.8-z*z),y+.03,z,k)
   for(const [x,z,k] of [[0,0,1.35],[.13,.12,1],[-.13,-.11,1]] as const)flower(h,x?petal:white,x,.35-Math.abs(x)*.4,z,k)
   for(const s of sides)oval(h,0x8ccf6d,s*.16,.31,-s*.12,.09,.025,.045).rotation.z=-s*.5
  },grip(p){for(const s of sides){oval(p,rose,s*.1,.7,.05,.085,.055,.03).rotation.z=s*.35;oval(p,petal,s*.065,.585,.055,.03,.085,.02).rotation.z=s*.35}oval(p,white,0,.69,.07,.035)},
  bit:(g,i)=>{if(i%2)return flower(g,i%4===1?petal:white,0,0,.001,1.5);const m=oval(g,petal,0,0,0,.1,.13,.025);m.rotation.set(i,i*.8,i);return m}},
 // 은하수: a night-blue planet, its rings and three small moons.
 {pole:night,band:lilac,knob:0xffe27a,caps:[night,lilac,0xffe27a],air:0xc9b8ff,puff:0xd9ceff,spike:[0xffe27a,lilac],early:true,
  middle(h){
   oval(h,night,0,.02,0,.29,.3,.27)
   for(const [z,r,c] of [[-.07,.29,0x5a4fc0],[.08,.285,0x7d62d6]] as const)hoop(h,c,.02,z,r)
   // The rings are pinned to the planet, and the moons sit on the outer one.
   const orbit=new T.Group();orbit.position.y=.05;orbit.rotation.set(.12,.42,0);h.add(orbit)
   for(const [r,c] of [[.36,0xffe27a],[.42,lilac]] as const)hoop(orbit,c,0,0,r).scale.z=r*.5
   for(const [a,r,c] of [[.7,.06,0xff9ec4],[2.3,.075,0x7fe0d6],[1.5,.05,white]] as const)oval(orbit,c,.42*Math.cos(a),.42*Math.sin(a),0,r)
   for(let i=0;i<4;i++){const a=i*Math.PI/2+.35;box(orbit,gold,.34*Math.cos(a),.34*Math.sin(a),0,.18,.022,.022).rotation.z=a}
   for(const s of sides)for(const [y,z,k] of [[.14,.12,.34],[-.08,-.1,.42],[.03,.15,.26],[.2,-.06,.28]] as const)star(h,0xfff0a8,s*(.275-.5*(y*y+z*z)),y+.02,z,k).rotation.y=s*Math.PI/2
  },grip(p){for(let i=0;i<5;i++)star(p,i%2?lilac:0xffe27a,0,.34+i*.12,.055,.3)},
  bit:(g,i)=>star(g,i%2?0xffe27a:lilac,0,0,0,i%3?1:1.4)},
 // 딸기 케이크: two layers, dripping icing and strawberries.
 {pole:white,band:0xff8fae,knob:0xf0465a,caps:[0xff9fba,cream,0xf0465a],air:0xffe3ea,puff:0xfff3e4,spike:[0xf0465a,cream],early:true,
  middle(h){
   const {drum}=forms(),layer=(c:number,y:number,r:number,t:number)=>shape(h,drum,c,0,y,0,r,t,r)
   layer(0xf3cb86,-.14,.3,.15);layer(white,-.045,.31,.05);layer(0xf3cb86,.05,.3,.14);layer(0xff9fba,.155,.315,.09)
   for(let i=0;i<10;i++){const a=i*Math.PI/5;oval(h,0xff9fba,.3*Math.sin(a),.1-.03*(i%3),.3*Math.cos(a),.05,.075,.05);oval(h,white,.25*Math.sin(a+.3),.22,.25*Math.cos(a+.3),.055,.05,.055)}
   for(const [x,z] of [[0,.1],[.1,-.06],[-.1,-.06]] as const)berry(h,x,.275,z,1)
   for(const s of sides)berry(h,s*.31,-.045,0,.6)
   box(h,sky,0,.42,0,.035,.18,.035);oval(h,0xffc247,0,.55,0,.026,.05,.026)
  },bit:(g,i)=>i%2?berry(g,0,0,0,1.25):oval(g,i%4?white:0xff9fba,0,0,0,.12,.1,.12)},
 // 보석 왕관: one great cut gem wearing a gold crown.
 {pole:gold,band:ruby,knob:sky,caps:[gold,white,ruby],air:0xffe9ad,puff:0xfff2cf,spike:[gold,0xff9ccb],early:true,
  middle(h){
   const {gem}=forms(),stone=shape(h,gem,ruby,0,-.03,0,.33,.32,.29);stone.rotation.y=.35
   for(const s of sides)shape(h,gem,0xff9ccb,s*.24,.06,.05,.1,.11,.1).rotation.y=.3
   hoop(h,gold,.23,0,.235,true).scale.z=.5
   for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,x=.225*Math.sin(a),z=.225*Math.cos(a)
    cone(h,gold,x,.345,z,.066,.2);oval(h,white,x*1.02,.455,z*1.02,.032);shape(h,gem,i%2?sky:0x66d9a0,x*1.13,.25,z*1.13,.04,.04,.04)
   }
   oval(h,0xb4316b,0,.27,0,.2,.1,.2)
  },grip(p){for(const y of [.4,.62,.84]){hoop(p,white,y,0,.065,true);shape(p,forms().gem,y===.62?ruby:sky,0,y,.065,.04,.05,.03)}},
  bit:(g,i)=>{const m=shape(g,forms().gem,[ruby,sky,0xffd257,0x66d9a0][i%4]!,0,0,0,.12,.16,.12);m.rotation.set(i,i*.6,0);return m}},
 // 요정 나비: four broad wings folded up from a pearl body.
 {pole:0x9be0c8,band:white,knob:lilac,caps:[lilac,white,0x8fe3e0],air:0xdff7ff,puff:0xefe6ff,spike:[0x8fe3e0,0xffb8de],early:true,
  middle(h){
   oval(h,0xfff4fb,0,.02,0,.2,.29,.24)
   for(const s of sides){
    for(const [x,y,w,l,turn,c,z] of [[.3,.3,.17,.31,-.7,lilac,0],[.3,.3,.115,.24,-.7,0xd9c8ff,.022],[.32,-.02,.14,.22,-1.35,0x8fe3e0,.01],[.32,-.02,.09,.155,-1.35,0xc9f7f2,.03]] as const)oval(h,c,s*x,y,0,w,l,.024+z).rotation.z=s*turn
    for(const [x,y,r] of [[.42,.41,.042],[.33,.33,.032],[.41,-.01,.036]] as const)oval(h,0xff9ed2,s*x,y,0,r,r,.062)
    const feeler=box(h,0x7a62b8,s*.07,.38,0,.018,.2,.018);feeler.rotation.z=-s*.35;oval(h,gold,s*.107,.48,0,.035)
    for(const z of [-.09,.09])oval(h,0x4a3d78,s*.18,.1,z,.022,.045,.03)
   }
  },grip(p){for(let i=0;i<8;i++)oval(p,i%2?0xffb8de:white,.068*Math.sin(i*1.4),.32+i*.075,.068*Math.cos(i*1.4),.03)},
  bit:(g,i)=>{const m=oval(g,[lilac,0x8fe3e0,0xffb8de][i%3]!,-.075,0,0,.09,.13,.02);m.rotation.y=.5;const n=oval(g,[lilac,0x8fe3e0,0xffb8de][i%3]!,.075,0,0,.09,.13,.02);n.rotation.y=-.5;return m}},
 // 회전목마: a striped roof, gold poles and four ponies.
 {pole:gold,band:0xff8fa8,knob:0x7fcfe8,caps:[0x7fcfe8,cream,0xff8fa8],air:0xfff0c4,puff:0xfff0dc,spike:[0xff8fa8,0x7fcfe8],early:true,
  middle(h){
   const {drum}=forms()
   shape(h,drum,0xff8fa8,0,-.26,0,.31,.08,.31);shape(h,drum,cream,0,-.205,0,.29,.04,.29);shape(h,drum,cream,0,0,0,.09,.42,.09)
   for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.PI/4,x=.225*Math.sin(a),z=.225*Math.cos(a),y=i%2?.02:-.05,c=[white,0xffc1d3,0xbfeaf5,0xffe08a][i]!
    shape(h,drum,gold,x,0,z,.014,.42,.014)
    const px=Math.cos(a),pz=-Math.sin(a),turn=-Math.atan2(pz,px)
    oval(h,c,x,y,z,.085,.05,.045).rotation.y=turn
    oval(h,c,x+px*.075,y+.075,z+pz*.075,.034,.06,.032);oval(h,c,x+px*.11,y+.11,z+pz*.11,.045,.03,.028).rotation.y=turn
    for(const s of sides)oval(h,c,x+px*s*.055,y-.07,z+pz*s*.055,.018,.05,.018)
    oval(h,0xf2608f,x,y+.045,z,.04,.022,.05)
   }
   cone(h,cream,0,.36,0,.35,.28)
   for(let i=0;i<12;i++){const a=i*Math.PI/6;oval(h,i%2?0xff8fa8:0x7fcfe8,.32*Math.sin(a),.225,.32*Math.cos(a),.08,.055,.08);if(i%2)oval(h,0xff8fa8,.17*Math.sin(a),.37,.17*Math.cos(a),.035,.12,.035).rotation.set(-.85*Math.cos(a),0,.85*Math.sin(a))}
   oval(h,gold,0,.52,0,.05);star(h,gold,0,.62,0,.55).rotation.y=Math.PI/2
  },bit:(g,i)=>i%2?star(g,gold,0,0,0,1.1):oval(g,i%4?0xff8fa8:0x7fcfe8,0,0,0,.12)}
]
function berry(p:Parameters<typeof oval>[0],x:number,y:number,z:number,s:number){
 const m=oval(p,0xf0465a,x,y,z,.07*s,.085*s,.07*s)
 oval(p,0x6fbf55,x,y+.075*s,z,.05*s,.02*s,.05*s)
 return m
}
