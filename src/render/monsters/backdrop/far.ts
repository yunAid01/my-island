import type {Stone} from '../floor/crest.ts'
import {type Palette,sin,cos,PI,tau,sides,ivory,oak,umber,type Bay} from './stone.ts'

export function glacier(g:Stone,m:Bay,[stone,ink,,cloth,metal,accent,pale]:Palette){
 const {p,plank,post,arc,star}=m
 for(let i=-5;i<=5;i++){
  const x=i*1.135,h=7.286+3.64*cos(i*1.761),lean=i*.191
  post(i%2?stone:cloth,x,.235,-.73,.98,.759,h,6,lean)
  post(i%2?accent:metal,x+lean,h+.235,-.73,.759,0,2.22,6,lean*.424)
  g.tri(i%2?accent:pale,p(x-.061,1.2,.212),p(x+.286,1.2,.212),p(x+lean,h+.1,.033))
 }
 arc(ink,0,6.782,.36,2.87,.536,.279)
 arc(pale,0,6.782,.623,2.873,.133,.092)
 for(let i=0;i<6;i++){
  const a=i*PI/3+PI/6,x=cos(a),y=sin(a)
  plank(metal,1.44*x,6.782+1.44*y,.781,2.946,.161,.147,a)
  for(const s of sides)plank(pale,1.931*x-.304*y*s,6.782+1.931*y+.304*x*s,.842,1.107,.184,.128,a+.594*s)
 }
 star(pale,0,6.782,.986,1.167,6)
}
export function ruin(g:Stone,m:Bay,[stone,ink,tile,cloth,metal,accent,pale]:Palette){
 const {plank,post,arc,star,cap}=m
 for(let i=0;i<6;i++){
  const w=12-1.218*i
  plank(i%2?stone:ink,0,1.62+i*1.146,-.152,w,1.18,3.998-i*.515)
  plank(i%2?cloth:tile,0,2.155+i*1.146,-.115,w+.385,.162,4.211-i*.514)
 }
 for(const s of sides){
  plank(metal,1.55*s,5.742,1.612,.22,5.677,.52)
  for(let i=0;i<5;i++){
   const x=s*(2.313+.639*i),y=6.896-i*.908
   cap(0x71ae4d,x,y,.25,.794)
   for(let k=0;k<2;k++)post(0x468152,x+.26*k,y,.796,.082,.064,-1.64-.55*k,5,s*.44)
  }
 }
 arc(metal,0,7.055,1.903,1.011,.281,.184)
 star(pale,0,7.055,1.986,.889,8)
 for(let i=0;i<14;i++){
  const x=(i-6.5)*.189
  const z=2.218+.181*sin(i*1.65)
  plank([0x4ba9aa,0x70d8cf,0x8abef0][i%3]!,x,3.922,z,.196,3.814+.319*sin(i),.261)
 }
 cap(accent,0,8.924,-.22,1.327)
 for(const s of sides)cap(0x45934d,s*1.711,8.281,-.332,1.438)
}
export function wreck(g:Stone,m:Bay,[stone,ink,,cloth,metal,accent,pale]:Palette){
 const {p,plank,post,arc,star}=m
 for(let j=0;j<7;j++){
  const x=j*.013,y=2.09+j*.401
  plank(j%2?0x91543c:0xb67044,x,y,.78,8.12+j*.682,.391,.743,.124)
  if(j%2===0)plank(umber,x,y-.18,1.181,8.12+j*.682,.065,.039,.124)
 }
 for(let i=-3;i<=3;i++){
  arc(metal,i*1.361,3.618+i*.162,1.187,.294,.103,.084,0,tau,12)
  star(ink,i*1.361,3.618+i*.162,1.199,.391,8)
 }
 const mast=(y:number)=>-.147*(y-3)
 post(umber,.076,2.483,-.21,.266,.124,10.22,8,-1.502)
 plank(oak,-1.15,10.982,0,8.313,.166,.222,.131)
 for(let j=0;j<8;j++){
  const x=j*.846-4.351
  const corner=(X:number,high:boolean)=>{
   const y=high?10.947+.131*X:5.613+.15*X+.633*cos(j*2.984)
   return p(X+mast(y)+.373,y,high?.13:.361)
  }
  const mid=(X:number)=>p(X-.343,8.395+.128*X,1.023)
  g.quad(j%3?0xffdda4:0xe9ab75,corner(x,true),corner(x+.842,true),mid(x+.842),mid(x))
  g.quad(j%3?ivory:0xd5a875,mid(x),mid(x+.842),corner(x+.842,false),corner(x,false))
 }
 star(accent,-1.314,8.063,1.076,1.407)
 star(pale,-1.314,8.063,1.226,.72)
 for(const s of sides){
  plank(ink,s*4.96,5.238+s*.63,.77,.204,2.101,.214)
  star(0xffbd61,s*4.96,6.351+s*.63,1,.414,4)
 }
}
export function hourglass(g:Stone,m:Bay,[stone,ink,tile,,metal,accent,pale]:Palette){
 const {p,plank,post,arc,star}=m
 m.stair(stone,metal,0,1.482,.211,10.63,3.1,6)
 for(const s of sides){
  const x=s*3.618
  for(let j=0;j<5;j++){
   post(j===4?accent:tile,x,2.1+j*1.438,0,1.14-.063*j,1.09-.063*j,1.429,4)
   post(stone,x,3.459+j*1.438,0,1.224-.063*j,1.215-.063*j,.191,4)
  }
  post(metal,x,9.462,0,.904,0,1.96,4)
  plank(ink,s*2.246,6.323,.431,.266,6.851,.261)
  for(const a of sides){
   plank(metal,0,6.655+3.056*a,.771,5.42,.437,.618)
   const X=s*1.87,Y=6.651+2.755*a
   g.tri(0x219b9a,p(0,6.655,.076),p(X,Y,.076),p(0,Y,.076))
   g.tri(pale,p(0,6.655,.481),p(X*.714,6.655+2.054*a,.481),p(0,6.655+2.054*a,.481))
   plank(0xaee4d7,X*.5,6.655+1.414*a,.72,3.362,.114,.113,a*s*.977)
  }
 }
 arc(ink,0,9.84,.211,.944,.25,.317,0,PI,10)
 star(accent,0,9.851,.743,1.049,8)
}
export function treehouse(g:Stone,m:Bay,[stone,ink,tile,cloth,metal,accent]:Palette){
 const {p,plank,post,arc,cap}=m
 post(umber,0,0,-.61,2.944,1.216,10.219,11)
 for(const s of sides){
  post(oak,0,4.069,-.63,.826,.445,3.759,7,s*3.461)
  for(let i=0;i<4;i++){
   const x=s*(2.131+i*1.072)
   cap(i%2?0xde8631:0x98a748,x,9.542-.47*i,-.189,2.027)
   g.tri(oak,p(s*1.818,4.6,.61),p(x,1.35,1.397),p(x+s*1.32,1.074,1.672))
  }
 }
 cap(0xb3af36,0,10.134,-.561,2.674)
 for(let i=-6;i<=6;i++){
  const x=i*.551
  plank(i%2?0xe7b265:0xce8750,x,6.676,.993,.542,3.172,1.751)
  plank(0x995344,x,8.992-.433*Math.abs(i),1.441,.778,2.023-1.211*Math.abs(i)/6,2.07)
 }
 for(const s of sides){
  plank(cloth,s*2.095,9.232,1.454,5.443,.425,2.73,-s*.671)
  plank(metal,s*2.095,9.232,2.844,5.443,.132,.102,-s*.671)
  plank(ink,s*2.54,6.538,1.942,.888,1.181,.131)
  for(const k of sides)plank(0xffdb72,s*2.54+.185*k,6.538,2.061,.278,1.033,.163)
 }
 arc(ink,0,6.652,1.914,.91,.229,.188)
 post(accent,0,5.867,2.211,.151,.589,.888,9)
 cap(umber,0,6.934,2.219,.823)
 plank(oak,.096,7.428,2.136,.139,.453,.168,-.366)
 plank(ink,0,5.001,1.061,8.688,.439,2.412)
}
