import {bank} from './basins.ts'
import {homeHeight} from '../homes/home.ts'
import type {IslandId} from './islands.ts'

export const ids=['home','lava','sky','ice','amazon','deep','desert','squirrel','moon'] as const satisfies readonly ('home'|IslandId)[]
export type Region=typeof ids[number]
export const names=['꾸익 섬','용암섬','하늘섬','얼음섬','아마존섬','심해섬','사막섬','다람쥐섬','달나라섬'] as const
const {sin,cos,abs,hypot,min,max,exp}=Math
export function ease(a:number,b:number,x:number){
 const t=max(0,min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
export function height(id:Region,x:number,z:number,seed:number){
 return bank(id,x,z,relief(id,x,z,seed))
}
function relief(id:Region,x:number,z:number,seed:number){
 const r=hypot(x,z),a=Math.atan2(z,x),p=seed*2.39996
 const n=.5*sin(1.41*x+p)*cos(1.25*z)+.24*sin(2.7*z+x)+.09*sin(5*x-4*z+p)
 const edge=11.3-r+sin(3*a+p)*.82+.71*cos(a*5)+n
 const shore=(h:number,margin=edge)=>max(-3,min(h,margin*1.45-.72))
 const mound=(cx:number,cz:number,w:number)=>exp(-((x-cx)**2+(z-cz)**2)/(w*w))
 switch(id){
  case 'moon':{
   let h=.29+.16*n+.98*mound(-6,-4,3.4)
   for(const [cx,cz,size] of [[0,-2,3.3],[-5,3.2,1.67],[5,-4,1.9],[4.8,3,1.38],[-4,-6.3,.99]] as const){
    const d=hypot(x-cx,z-cz)/size+.036*n
    h+=1.46*exp(-((d-1)**2)/.034)-.96*exp(-d*d*1.83)
   }
   return shore(h,edge+.31*cos(7*a))
  }
  case 'home': return homeHeight(x,z)
  case 'lava':{
   const radial=hypot(x,z+2)+n*.54
   const cone=6.9*exp(-((radial-1.95)**2)/10.6)
   return shore(.13+cone-.6*ease(1.6,.65,radial)+.33*n+.91*mound(6,4,2.7),edge+.86*sin(8*a))
  }
  case 'sky':{
   const shelf=(cx:number,cz:number,size:number,h:number)=>h-12*ease(size-.36,size+.6,hypot(x-cx,z-cz)+n*.43)
   return max(-6,shelf(-1,-1,5.7,2.9),shelf(7,-5,3.1,4.7),shelf(7,5,3,1.2),shelf(-8,4,2.9,1.6),shelf(-9,-6,2.3,3.8))+.14*n
  }
  case 'ice':{
   const fjord=abs(x-1.6*sin(z*.52))+.37*n
   const peak=5*mound(4,-4,3.1)+3.5*mound(-6,-2,3.9)
   return shore(.64+peak+.9*n, min(edge+.94*sin(11*a),max(fjord-1.65,-z-5)))
  }
  case 'amazon':{
   const river=abs(x-2.75*sin(z*.58))-.19*n
   const h=3.7*mound(-4,-5,4)+2.9*mound(6,1,3.7)+n*.46
   return shore(.24+h*.34+1.6*ease(1.1,1.6,h)+1.35*ease(2.7,3,h),min(edge,river-1.23))
  }
  case 'deep':{
   const ring=abs(r-7.4+.93*sin(4*a)+n*.65)
   return shore(.36+2.2*mound(-6,-3,2.6)+1.8*mound(4,-6,2.3)+.71*n,min(2.42-ring,abs(x+1)-.9+max(0,-z)))
  }
  case 'desert':{
   const dune=1.08+.91*sin(x*1.12+.63*sin(.62*z)+z*.41+p)
   return shore(.11+dune**1.6+.18*n,min(edge+.53*cos(2*a),hypot(x*.78,z-1)-2.18))
  }
  case 'squirrel':{
   const roots=cos(6*a+sin(r*.68)+p)
   return shore(.28+2.5*mound(0,-1,4.3)+.63*roots+.2*n,edge-1.4+2*roots)
  }
 }
}
