import type {Joiner} from '../parts/house-kit.ts'
import {brass,cream,darkOak,iron,oak,turned,type Panes} from '../island-rail/parts.ts'

type Point=[number,number,number]
type Side=(u:number,s:number,y:number)=>Point
const trim=[0xa6442e,0x267476,0x9b5070,0x56619b]
// Align a hewn beam to its two real contacts, including the grade and bend.
function brace(k:Joiner,color:number,a:Point,b:Point,w:number,h:number){
 const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],run=Math.hypot(dx,dz)
 k.within((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,{ry:Math.atan2(dx,dz)},()=>{
  k.box(color,0,0,0,w,h,Math.hypot(run,dy)+.05,{rx:-Math.atan2(dy,run)},.06)
 })
}
export function trestle(k:Joiner,glow:Panes,side:Side,i:number,j:number,n:number){
 const u=j/n,tint=trim[i]!,lamp=j===0||j===n||j%5===0
 brace(k,darkOak,side(u,-1.13,-.39),side(u,1.13,-.39),.24,.22)
 for(const s of [-1,1]){
  const [x,y,z]=side(u,s,0)
  // Iron straps, collar and scarf joints bind the crosshead to its pile.
  turned(k,darkOak,x,y-.76,z,[[.17,0],[.18,.07],[.18,.36],[.25,.47],[.25,.55]],8)
  k.pole(iron,x,y-.65,z,.19,.105)
  k.pole(brass,x,y-.32,z,.252,.048)
  k.pole(tint,x,y+.15,z,.14,.25)
  for(const h of [.28,.48,.87])k.pole(h===.28?brass:0xd6b07a,x,y+h,z,.119,.077)
  if(lamp){
   k.pole(iron,x,y+1.07,z,.064,.3)
   k.box(tint,x,y+1.18,z,.38,.11,.38);k.box(cream,x,y+1.435,z,.275,.43,.275)
   glow.box(x,y+1.435,z,.282,.408,.282)
   for(const a of [-1,1])for(const b of [-1,1])k.box(iron,x+a*.147,y+1.43,z+b*.147,.031,.5,.031)
   k.box(iron,x,y+1.67,z,.44,.064,.44);k.cone(tint,x,y+1.78,z,.311,.2)
   k.ball(brass,x,y+1.91,z,.052)
  }else k.pole(brass,x,y+.985,z,.115,.07)
  if(j===n)continue
  const v=(j+1)/n,mid=(j+.5)/n
  brace(k,oak,side(u,s,-.22),side(v,s,-.22),.2,.235)
  brace(k,darkOak,side(u,s,.065),side(v,s,.065),.135,.125)
  for(const edge of [u,v]){
   const q=side(edge,s,-1.32),high=side(mid,s,-.27)
   brace(k,0x855434,q,high,.145,.16)
   k.pole(iron,q[0],q[1],q[2],.167,.13)
  }
  // Short rope ties between the two curved handrails.
  for(const t of [.25,.5,.75]){
   const [a,b,c]=side(u+t/n,s,0),drop=4*t*(1-t)
   k.pole(0xd5b374,a,b+.69-.115*drop,c,.018,.425-.03*drop)
  }
 }
}
