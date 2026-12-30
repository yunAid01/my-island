import * as T from 'three'
import {group,box,shape,batch} from '../../pets/toys.ts'
import {panel} from '../transport.ts'
import {dark,steel,ivory,gold,pink,sides,pi,bar,flat,light} from './parts.ts'

export function rink(parent:T.Group){
 const p=group(parent)
 p.name='bumper-rink'
 shape(p,flat,0x213453,0,-.141,0,17,.26,12)
 for(let i=0;i<16;i++)for(let j=0;j<11;j++){
  shape(p,flat,(i+j)%2?0x4e91a1:0x549aa6,i-7.5,-.012,j-5,.995,.024,.995)
 }
 // A painted central medallion and lightning flashes in each starting lane.
 for(const [r,c,y] of [[2.18,ivory,.002],[2.078,0x367581,.004],[1.801,0x58adad,.006]] as const)
  shape(p,bar,c,0,y,0,r,.002,r)
 panel(p,gold,[[-.11,-1.541],[.297,-.421],[1.446,-.445],[.531,.226],[.911,1.257],[0,.654],[-.911,1.257],[-.531,.226],[-1.446,-.445],[-.297,-.421]],.003,.009)
 for(const s of sides){
  for(const t of sides){
   const stripe=group(p,4.573*s,.006,t*2.866)
   stripe.rotation.y=s*t*.427
   panel(stripe,0x89c9c2,[[-.893,-.779],[.451,-.777],[.044,-.112],[.913,-.112],[-.329,1.087],[-.028,.256],[-1,.257]],.003,0)
  }
  for(const [horizontal,n] of [[true,17],[false,12]] as const){
   const wall=group(p,horizontal?0:s*8.34,0,horizontal?s*5.84:0)
   wall.rotation.y=horizontal?(s===1?0:pi):s*pi/2
   const length=horizontal?17:11.36
   shape(wall,flat,dark,0,.261,0,length,.528,.294)
   for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*length
    box(wall,j%2?pink:ivory,x,.28,-.035,length/n-.013,.361,.25)
    box(wall,j%2?0xc53252:steel,x,.508,0,length/n-.014,.141,.307)
    light(wall,j%2?gold:ivory,x,.614,0,.084)
   }
   for(const dx of sides){
    shape(wall,flat,0xffd160,dx*length*.237,.007,-.444,length*.427,.006,.04)
   }
  }
 }
 batch(p)
}
