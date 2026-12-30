import type {Stone} from './duel-ground.ts'
import type {Region} from '../../world/land/terrain.ts'

type Point=[number,number,number]
type Island=Exclude<Region,'home'>
type Palette=[number,number,number,number,number,number,number]
const {sin,cos,PI}=Math,tau=2*PI
const sides=[-1,1]
const brass=0xe6ad58,ivory=0xffedbb,oak=0x99533d,umber=0x553742

// Build in a local bay. +Z faces the floor, +X runs along the spectator row.
// Every ornament is baked directly into the same gallery draw call.
function bay(g:Stone,a:number,r:number){
 const u=sin(a),v=cos(a)
 const p=(x:number,y:number,z:number):Point=>[(r-z)*u-v*x,y,(r-z)*v+u*x]
 function plank(c:number,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0){
  const at=(i:number,j:number,k:number)=>p(
   x+(i*w*cos(tilt)-j*h*sin(tilt))*.5,
   y+(i*w*sin(tilt)+j*h*cos(tilt))*.5,z+k*d*.5)
  const A=at(-1,-1,1),B=at(1,-1,1),C=at(1,1,1),D=at(-1,1,1)
  const E=at(-1,-1,-1),F=at(1,-1,-1),G=at(1,1,-1),H=at(-1,1,-1)
  g.quad(c,A,B,C,D);g.quad(c,E,H,G,F,.82)
  g.quad(c,A,D,H,E,.88);g.quad(c,B,F,G,C,.76)
  g.quad(c,D,C,G,H,1.08);g.quad(c,A,E,F,B,.64)
 }
 function post(c:number,x:number,y:number,z:number,b:number,t:number,h:number,n=7,dx=0,dz=0){
  const pt=(i:number,top:number)=>{
   const f=(i+.5)*tau/n,rad=top?t:b
   return p(x+rad*sin(f)+top*dx,y+top*h,z+rad*cos(f)+top*dz)
  }
  for(let i=0;i<n;i++){
   const A=pt(i,0),B=pt(i+1,0),C=pt(i+1,1),D=pt(i,1)
   const gain=.94+.128*sin(1.27*i)
   g.tri(c,A,B,C,gain)
   if(t){
    g.tri(c,A,C,D,gain)
    g.tri(c,D,C,p(x+dx,y+h,z+dz),1.12)
   }
  }
 }
 function arc(c:number,x:number,y:number,z:number,r:number,w:number,d:number,from=0,to=tau,n=28){
  const at=(i:number,outer:number,front:number)=>{
   const b=from+(to-from)*i/n,R=r+w*outer
   return p(x+R*cos(b),y+R*sin(b),z+d*front)
  }
  for(let i=0;i<n;i++){
   const A=at(i,0,1),B=at(i,1,1),C=at(i+1,1,1),D=at(i+1,0,1)
   g.quad(c,A,B,C,D,.94+.095*sin(i*.597))
   g.quad(c,A,D,at(i+1,0,0),at(i,0,0),.73)
   g.quad(c,B,C,at(i+1,1,0),at(i,1,0),.88)
  }
 }
 function star(c:number,x:number,y:number,z:number,r:number,n=5){
  const at=(i:number)=>{
   const b=PI*i/n,R=i%2?r*.43:r
   return p(x+R*sin(b),y+R*cos(b),z)
  }
  for(let i=0;i<n*2;i++)g.tri(c,p(x,y,z+.19*r),at(i),at(i+1),i%2?.82:1.12)
 }
 function cap(c:number,x:number,y:number,z:number,r:number){
  post(c,x,y-r*.41,z,.63*r,r,r*.52,8)
  post(c,x,y+.11*r,z,r,.667*r,r*.536,8)
  post(c,x,y+.646*r,z,.667*r,0,r*.226,8)
 }
 function stair(c:number,metal:number,x:number,y:number,z:number,w:number,d:number,n:number){
  for(let j=0;j<n;j++){
   plank(c,x,y+.33*j,z-.31*j,w-.1*j,.36,d-.05*j)
   plank(metal,x,y+.33*j+.146,z-.31*j+d/2-.025*j,w-.09*j,.071,.108)
  }
 }
 return {p,plank,post,arc,star,cap,stair}
}
type Bay=ReturnType<typeof bay>

// The observatory's armillary has an inclined ecliptic, an orbital scale,
// a recessed and a projecting hemisphere, and a faceted crescent.
function observatory(g:Stone,m:Bay,[stone,ink,,cloth,metal,,pale]:Palette){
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
function belfry(g:Stone,m:Bay,[stone,ink,,cloth,metal,,pale]:Palette){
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
function mine(g:Stone,m:Bay,[stone,ink,tile,,metal]:Palette){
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
function glacier(g:Stone,m:Bay,[stone,ink,,cloth,metal,accent,pale]:Palette){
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
function ruin(g:Stone,m:Bay,[stone,ink,tile,cloth,metal,accent,pale]:Palette){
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
function wreck(g:Stone,m:Bay,[stone,ink,,cloth,metal,accent,pale]:Palette){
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
function hourglass(g:Stone,m:Bay,[stone,ink,tile,,metal,accent,pale]:Palette){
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
function treehouse(g:Stone,m:Bay,[stone,ink,tile,cloth,metal,accent]:Palette){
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
function edging(id:Island,g:Stone,m:Bay,colors:Palette){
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

export function skyline(g:Stone,id:Island,colors:Palette){
 const tower=bay(g,PI,27.08)
 const landmark={moon:observatory,sky:belfry,ice:glacier,desert:hourglass,lava:mine,amazon:ruin,squirrel:treehouse,deep:wreck}
 // Carry the themed pieces on actual stone ledges behind the gallery.
 for(let i=-7;i<=7;i++){
  const a=PI+i*.038
  g.band(colors[0],a-.019,a+.019,24.97,30.31,1.46)
  g.wall(colors[1],a-.019,a+.019,30.29,-3.22,1.46)
 }
 landmark[id](g,tower,colors)
 for(const side of sides){
  edging(id,g,bay(g,PI+side*1.583,23.199),colors)
  edging(id,g,bay(g,PI+side*.623,27.131),colors)
 }
 // Underslung corbels cast a shadow below the rim, never over the fighter.
 for(let i=-8;i<=8;i++){
  const a=i*.16,m=bay(g,a,21.465)
  m.plank(colors[1],0,-1.753,.49,1.519,2.886,.93)
  m.plank(colors[0],0,-.691,.025,1.651,1.035,1.18)
  m.plank(colors[4],0,-.141,-.017,1.731,.101,1.315)
  m.post(colors[5],0,-1.123,-.262,.556,0,-2.527+.779*cos(i),5)
 }
}
