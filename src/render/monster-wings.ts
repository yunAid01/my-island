import * as T from 'three'
import {type Sculpture,type Stroke} from './monster-sculpt.ts'
import {type Species,ivory,white,gold,dragon} from './monster-species.ts'

const {sin,cos,PI}=Math
const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const from=(v:T.Vector3,r:number):Stroke=>[v.x,v.y,v.z,r]

// Five folded webs share their edges with the swept digits. The dragon
// elbow sits ahead of the fingers, visible even in a three-quarter view.
function sail(p:Sculpture,s:number,[kind,c,a,d,light]:Species){
 const rainbow=kind==='storm',bat=kind==='bat'
 const size=bat?.85:1.08
 const wrist=V(s*.44,.51,.05)
 const tips=[V(s*1.13,.34,-.41),V(s*.97,0,-.68),V(s*.7,-.13,-.81),
  V(s*.38,-.19,-.76),V(s*.08,-.21,-.64),V(0,-.055,-.11)]
 const palette=rainbow?[0xffd983,0xebf7db,0x6ccfca,0x38a7be,0x575895]:
  [a,kind==='ember'?0xff6940:0xff893c,0xf04c3c,0xea3f55,d]
 function line(t:number,u:number){
  const j=Math.min(4,Math.floor(5*t)),w=t*5-j,fold=sin(w*PI)
  const b=tips[j]!.clone().lerp(tips[j+1]!,w)
  const v=wrist.clone().lerp(b,u*(1-.165*fold*u))
  v.z+=.079*sin(u*PI)*(1-fold*.91)
  v.y+=.084*sin(u*PI)
  return v.multiplyScalar(size)
 }
 p.surface(25,6,line,(u,v)=>v===1?light:v<.24?d:palette[Math.min(4,Math.floor(u*5))]!)
 for(let i=0;i<6;i++){
  const rib=[0,.45,.86,1].map(t=>from(line(i/5,t),(i===0?.048:.027)*(1-t*.72)))
  p.stroke(i?d:c,rib,i?d:a)
 }
 p.stroke(c,[[0,0,0,.09],[.18*s,.21,.075,.066],from(wrist.multiplyScalar(size),.053)],d)
 p.part('crystal',ivory,wrist.x,wrist.y+.043,wrist.z,.052,.102,.054,-.53*s)
}

function plume(p:Sculpture,s:number,[kind,c,a,d]:Species){
 const autumn=kind==='maple',owl=kind==='owl'
 const length=owl?1.13:autumn?.91:.89
 for(let i=0;i<6;i++){
  const angle=.17+i*.238,tip=length*(1-.076*i),w=i===0?.16:.131
  const color=autumn?[0xffca47,0xff9121,0xee4721][i%3]!:i%2?d:c
  const at=(t:number)=>V(s*(.06+tip*cos(angle)*t),.22*sin(t*2.4)+.17*t-i*.024,.16-tip*sin(angle)*t)
  const feather=(u:number,t:number)=>{
   const m=at(t),r=(u*2-1)*w*(.36+sin(PI*t)**.69-.28*t)
   m.x+=r*s*sin(angle)
   m.z+=r*cos(angle)
   m.y+=r*(autumn?.99:.37)-.024*(2*u-1)**2
   return m
  }
  p.surface(4,8,feather,(_,t)=>t>.8?owl?white:a:t>.62?color:t>.45?a:c)
  p.stroke(owl?ivory:d,[from(at(.12),.023),from(at(.6),.012),from(at(.95),.002)])
 }
 p.part('shield',c,.234*s,.134,.026,.21,.314,.152,-s*1.08)
}

function lace(p:Sculpture,s:number,[kind,c,a,d,light]:Species){
 const moth=kind==='moth',glass=kind==='glass'
 const curve=(i:number,u:number,t:number)=>{
  const height=moth?1.28:glass?.49:.81
  const tip=i?(glass?.92:moth?.82:.56):1
  const radius=(.34+.77*sin(PI*t)**.62)*(i?.21:.26)*2*sin(PI*t)**.28
  const r=(u-.5)*radius
  const w=tip*t*(moth?1.04:glass?1.09:.88)
  return V(s*(w-.156*r),height*(i?(moth?-.25:.075):.46)*t+.71*r+.051*sin(PI*t),
   (i?-.57:.27)*t+.81*r-.12*t*t)
 }
 for(let i=0;i<2;i++){
  const at=(u:number,t:number)=>curve(i,u,t)
  p.surface(12,16,at,(u,t)=>{
   if(u===0||u===1||t>=.94)return d
   const fleck=(u-.5)**2+((t-.64)*1.8)**2
   if(moth&&fleck<.088)return fleck<.039?ivory:a
   if(moth)return t<.29?d:t>.81?light:c
   return t>.77||u===.5?white:glass?i?0x7ec7ed:0x9ff4dc:i?0xb96945:0xfac066
  })
  for(const edge of [0,.5,1]){
   p.stroke(edge===.5?white:d,[0,.25,.57,.83,1].map(t=>from(at(edge,t),edge===.5?.007:.014)))
  }
  if(moth){
   const q=at(.5,.64)
   p.star(gold,q.x,q.y+.077,q.z+.05,.105)
  }
 }
}

export function wing(p:Sculpture,s:number,entry:Species){
 const [kind,c,a,d,light]=entry
 if(dragon(kind)||kind==='bat')return sail(p,s,entry)
 if(kind==='finch'||kind==='maple'||kind==='owl')return plume(p,s,entry)
 if(kind==='moth'||kind==='glass'||kind==='wasp')return lace(p,s,entry)
 if(kind==='ray'){
  const line=(u:number,t:number)=>V(s*t*1.18,.28*sin(t*2.8)+.056*sin(u*PI),
   (u-.5)*1.36*(1-t)**.84-.11*t-.145*sin(t*PI))
  p.surface(18,16,line,(u,t)=>u>.9||t>.86||Math.abs(u-.74+.21*Math.sin(t*6))<.04?a:t>.67?d:c)
  for(let i=1;i<=4;i++){
   const q=line(.7,.126*i)
   p.part('bead',i===3?light:ivory,q.x,q.y,q.z,.065-i*.006,.026,.075-i*.005)
  }
  return
 }
 // Transparent-looking ribbed sea fan for the coral seahorse.
 const edge=(t:number)=>V(s*(.24+.42*sin(PI*t)),.53-.73*t,-.17+.11*cos(PI*t))
 p.surface(20,7,(u,t)=>edge(u).multiplyScalar(t*(1-.082*Math.abs(sin(5*PI*u)))),
  (u,t)=>t>.85?ivory:u<.5?a:d)
 for(let i=0;i<=5;i++)p.stroke(light,[[0,0,0,.027],from(edge(i/5).multiplyScalar(.5),.016),from(edge(i/5),.007)])
}
