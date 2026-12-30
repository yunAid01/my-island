import type {Stone} from '../floor/crest.ts'
import {type Island,type Palette,sin,cos,PI,tau,sides,brass,ivory,oak,umber,type Bay} from './stone.ts'

export function edging(id:Island,g:Stone,m:Bay,colors:Palette){
 const [stone,ink,tile,cloth,metal,accent,pale]=colors
 const {post,plank,cap,star,arc}=m
 post(ink,0,-.921,0,1.69,1.951,1.647,8)
 post(metal,0,.724,0,1.944,1.983,.11,8)
 post(stone,0,.834,0,1.987,1.891,.376,8)
 if(id==='deep'){
  for(const s of sides){
   plank(oak,s*.709,1.965,.193,1.377,1.459,1.111)
   for(const h of [1.35,2.592])plank(umber,s*.71,h,.781,1.487,.174,.163)
   plank(brass,s*.719,1.981,.811,1.68,.145,.136,s*.777)
   for(let i=0;i<4;i++){
    const x=s*(1.261+i*.343)
    post(accent,x,1.056,-.683,.117,.071,1.571+.418*cos(i),6,s*.397)
   }
  }
  arc(brass,0,3.927,-.523,1.249,.251,.183)
  for(let i=0;i<4;i++)plank(oak,0,3.927,-.38,3.452,.157,.162,i*PI/4)
 }else if(id==='sky'){
  for(const s of sides){
   post(ivory,s*1.07,1.217,0,.383,.323,3.986,7)
   for(const h of [1.359,4.81])post(metal,s*1.07,h,0,.568,.568,.183,7)
  }
  arc(ink,0,5.072,-.331,1.077,.346,.594,0,PI)
  star(pale,0,4.51,.14,.685,4)
 }else if(id==='desert'){
  for(let i=0;i<4;i++)plank(i%2?stone:tile,0,1.441+i*.421,0,3.421-i*.49,.448,2.474-i*.298)
  post(accent,0,2.958,0,1.167,.81,1.426,4)
  post(metal,0,4.384,0,.873,0,1.552,4)
 }else if(id==='squirrel'){
  // Three shelf mushrooms on the exposed roots of the grandstand.
  for(let i=-1;i<=1;i++){
   const x=i*1.186,h=2.217+1.36*cos(i*1.879),r=i?.869:1.218
   post(ivory,x,1.21,0,.341,.194,h,8,x*.179)
   const head=x*1.179,y=1.21+h
   post(umber,head,y,0,.384,r,.247,9)
   post(i?accent:cloth,head,y+.247,0,r,.683*r,.631,9)
   post(metal,head,y+.878,0,.683*r,0,.268,9)
   for(let j=-1;j<=1;j++)star(pale,head+j*.351,y+.486,.89*r-.072*Math.abs(j),.132,5)
  }
 }else if(id==='lava'){
  for(const s of sides){
   plank(umber,s*1.064,3.021,.418,.229,3.612,.307,-.07*s)
   plank(oak,s*.529,4.062,.483,1.691,.195,.268,.762*s)
   for(let j=0;j<5;j++)arc(brass,s*.758,4.59-j*.361,.599,.173,.05,.137,0,tau,8)
  }
  plank(oak,0,4.936,.475,3.122,.326,.342)
  post(ink,0,1.21,0,.664,1.107,1.741,9)
  post(metal,0,2.925,0,1.104,1.108,.138,9)
  for(let i=-2;i<3;i++)post(i%2?0xff852d:pale,i*.272,3.041,0,.267,0,.973+.326*sin(i*3.01+1.4),4,i*.078)
 }else if(id==='amazon'){
  for(let i=-1;i<2;i++){
   const x=i*1.068,H=3.387+1.069*cos(i*3)
   post(umber,x,1.18,-.06,.365,.188,H,6,x*.524)
   cap(0x419e6f,x*1.524,1.17+H,-.097,1.26)
   cap(0x7cbd5c,x*1.524,1.782+H,-.147,.816)
   post(brass,x*.692,1.57,.837,.114,.136,.396,6)
   cap(0xeb7662,x*.692,2.084,.86,.371)
  }
 }else{
  for(let i=-2;i<3;i++){
   const x=i*.731,h=2.965+1.092*cos(i*2.88)
   post(i%2?cloth:tile,x,1.165,-.061,.528,.346,h,6,.272*x)
   post(i%2?accent:metal,x*1.272,1.165+h,-.061,.353,0,.991,6,x*.365)
  }
  if(id==='moon')star(pale,.064,4.68,.82,1.086,5)
 }
}
