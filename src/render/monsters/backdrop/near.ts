import type {Stone} from '../floor/crest.ts'
import {type Palette,sin,cos,PI,tau,sides,ivory,oak,umber,type Bay} from './stone.ts'

// The observatory's armillary has an inclined ecliptic, an orbital scale,
// a recessed and a projecting hemisphere, and a faceted crescent.
export function observatory(g:Stone,m:Bay,[stone,ink,,cloth,metal,,pale]:Palette){
 const {p,plank,post,arc,star}=m
 m.stair(stone,metal,0,1.96,.145,8,2.399,5)
 post(ink,0,3.14,0,1.86,1.072,1.678,12)
 post(metal,0,4.716,0,1.27,1.58,.257,12)
 const y=8.154
 arc(metal,0,y,0,3.437,.195,.25)
 arc(ink,0,y,.124,3.032,.365,.047)
 for(let i=0;i<36;i++){
  const a=i*tau/36
  plank(i%3?pale:metal,3.227*cos(a),y+3.227*sin(a),.258,i%3?.139:.311,.08,.098,a)
 }
 for(let k=0;k<32;k++){
  const f=k*tau/32,h=(k+1)*tau/32
  const moon=(a:number)=>p(1.95*cos(a),y+1.95*sin(a),.194)
  g.tri(cloth,p(0,y,.347),moon(f),moon(h))
  const orbit=(a:number,r:number)=>p(r*cos(a),y+.466*r*cos(a)+.289*r*sin(a),2.41*sin(a))
  g.quad(0xb9e0e6,orbit(f,3.901),orbit(h,3.901),orbit(h,4.147),orbit(f,4.147))
 }
 for(let i=0;i<30;i++){
  const from=-.616+1.232*i/30,to=from+1.232/30
  const bow=(s:number,k:number)=>p(-.31+1.49*cos((1+s)*PI)+k*1.11*cos(s*PI*.811),y+1.49*sin((1+s)*PI),.477)
  g.quad(pale,bow(from,0),bow(from,1),bow(to,1),bow(to,0))
 }
 star(metal,.432,y+.086,.634,.841,4)
 star(pale,1.197,y+.879,.472,.266,4)
 star(metal,0,12.262,0,.673,4)
 for(const side of sides){
  plank(ink,side*3.626,4.614,.38,.341,4.256,.48)
  star(metal,side*3.621,6.982,.74,.49,4)
 }
}
export function belfry(g:Stone,m:Bay,[stone,ink,,cloth,metal,,pale]:Palette){
 const {p,plank,post,arc,star}=m
 post(stone,0,1.37,0,2.54,1.451,7.361,12)
 post(cloth,0,8.73,0,1.921,.159,2.326,12)
 post(metal,0,11.04,0,.214,0,.681)
 for(const y of [2.72,6.28,8.735])post(metal,0,y,0,2.921-y*.116,2.891-y*.116,.243,12)
 for(const s of sides)plank(ink,.72*s,4.683,1.968,.492,1.043,.341)
 for(let i=0;i<4;i++){
  const a=i*PI/2+.577
  const wing=(r:number,d:number,z:number)=>p(r*cos(a)-d*sin(a),7.613+r*sin(a)+d*cos(a),z)
  plank(ink,2.648*cos(a),7.613+2.648*sin(a),2.05,5.363,.158,.174,a)
  for(let j=0;j<7;j++){
   const r=1.21+j*.533,w=.386+.189*(r-1)
   g.quad(j%3?ivory:0x80d1db,wing(r,.088,2.11),wing(r+.532,.088,2.105),wing(r+.532,w+.079,1.72),wing(r,w,1.72),1-j*.015)
   g.quad(metal,wing(r,.007,2.154),wing(r+.104,.007,2.154),wing(r+.104,w,1.74),wing(r,w,1.74))
  }
 }
 arc(metal,0,7.613,1.953,.77,.211,.236)
 star(pale,0,7.613,2.281,.936,4)
}
export function mine(g:Stone,m:Bay,[stone,ink,tile,,metal]:Palette){
 const {p,plank,post,arc}=m
 const fire=0xff8d31
 for(let j=0;j<11;j++){
  const x=(j-5)*.972,h=5.31+1.8*cos(j*.94)+2.17*sin(j*1.83)
  post(j%2?stone:ink,x,0,-.861,.937,.713,h,6,.44*sin(j))
  post(fire,x+.44*sin(j),h,-.861,.649,.243,.358,6)
 }
 for(const s of sides){
  plank(umber,2.643*s,5.58,1.16,.461,7.061,.512,-.123*s)
  plank(oak,s*1.565,7.051,1.316,3.93,.442,.551,.787*s)
  for(let i=0;i<3;i++)plank(ink,2.623*s,4.871+i*1.136,1.22,.56,.204,.617)
  for(let i=0;i<8;i++)arc(metal,s*1.168,8.181-i*.39,1.651,.194,.056,.136,0,tau,10)
 }
 plank(oak,0,8.388,1.476,7.12,.481,.649)
 plank(metal,0,8.738,1.467,7.39,.142,.73)
 const cauldron=0x412d3e
 post(cauldron,0,3.441,1.03,1.07,1.704,1.543,10)
 post(tile,0,4.848,1.03,1.775,1.843,.281,10)
 for(let i=0;i<9;i++){
  const x=(i-4)*.318,y=5.469+.516*cos(i*5.8)
  const h=1.14+.735*cos(2*i)
  g.tri(fire,p(x-.314,y-.39,1.19),p(x+.291,y-.39,1.19),p(x-.184*sin(i),y+h,1))
  g.tri(0xffde67,p(x-.174,y-.54,1.23),p(x+.112,y-.54,1.23),p(x+.11,y+.631*h,1.21))
 }
}
