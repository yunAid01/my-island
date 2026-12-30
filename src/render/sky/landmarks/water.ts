import {sin,cos,PI,abs,sides,ivory,gold,lemon,reef,blue,snow,cyan,ink,amber,jade,lime,type Model,type Update} from './stone.ts'

export function falls(m:Model,drops:Model):Update{
 const {stone,jewel,plate,cord}=m
 for(let i=0;i<6;i++){
  const y=.513+i*.93,w=9.061-i*.681,d=5.79-i*.311
  stone(i%2?0x356756:0x4b7b61,0,y+.431,-.159,w,.982,d)
  stone(i%2?lime:0x6aaf4d,0,y+.932,-.159,w+.252,.14,d+.231)
  for(const s of sides){
   jewel(jade,s*(w/2-.714),y+.447,d/2-.152,.218,.344,.135)
   for(let j=0;j<3;j++)stone(0x245a52,s*(w/2-.419-j*.486),y+.45,d/2-.116,.056,.808,.074)
  }
 }
 for(const s of sides){
  const x=s*1.926
  stone(0x24514c,x,7.544,-.077,1.337,3.088,3.073)
  stone(jade,x,7.467,1.437,1.079,2.332,.385)
  jewel(gold,x,7.608,1.678,.323,.747,.151)
  for(const a of [6.346,8.763])stone(0x588359,x,a,0,1.447,.446,3.384)
  for(let i=0;i<4;i++){
   const h=1.458+i*.583
   cord(0x246345,.064,[[x,9.375,1.972],[x+.524*s,9.224,2.081],[s*(2.39+.133*i),8.58,1.999],[s*(2.72+.141*i),9.205-h,1.925]])
   plate(i%2?lime:jade,s*(2.72+.141*i),9.205-h,1.923,.114,[[0,.139],[-.213,-.22],[0,-.68],[.237,-.236]],s*.28)
  }
  for(let i=0;i<6;i++)plate(i%2?0x4ca44a:0x268460,3.017*s,4.012,-.911,.133,
   [[0,0],[-.266,1.272],[-.218,1.956],[0,2.794],[.203,1.906],[.324,1.116]],s*(i*.265-.723),.126*i)
 }
 stone(0x285950,0,9.078,0,6.068,.498,3.789)
 stone(lime,0,9.448,0,5.773,.233,3.699)
 for(let i=-3;i<=3;i++)jewel(0xf7c659,i*.815,9.071,1.944,.145,.235,.072)
 jewel(gold,0,10.201,0,1.047,1.247,.715)
 jewel(jade,0,10.265,.443,.694,.863,.386)
 // Place the whitewater on the same sloping face as the stream.
 stone(0x298e9a,0,.643,2.558,4.211,.226,1.577)
 for(let j=-4;j<=4;j++){
  const x=j*.282
  stone(j%2?0x4ad3c8:0x30b9c5,x,3.691,2.438,.291,5.972,.238,0,-.166)
  stone(j%2?0x69e4de:0x3bb4b6,x,6.604,1.523,.284,.216,.882)
  m.orb(j%2?snow:cyan,x,.838+.081*sin(j*3),2.895,.245)
  for(let k=0;k<2;k++){
   const y=2.015+2.89*k+.413*sin(3.17*j+k)
   drops.stone(0xdffefa,x,y,3.197-y*.167,.058,.536+.21*sin(j+k),.047,0,-.166)
  }
 }
 return (mesh,t)=>{const u=.976-1.952*((t*.77)%1);mesh.position.set(0,u,-.167*u)}
}
export function pearl(m:Model,light:Model):Update{
 const {plate,jewel,cord,lathe}=m
 lathe(0x804773,0,.457,0,[[2.244,.026],[2.921,.321],[3.042,.626],[2.696,1.17],[2.504,1.317],[0,1.363]])
 // Fluted shell ribs fan from the hinge. Side ribs curl around the pearl.
 for(let i=-6;i<=6;i++){
  const a=i*.155,h=8.984-i*i*.095,z=-1.187+i*i*.043
  plate(i%2?0xe574a3:0xf5a48c,0,2.136,z,.764,
   [[-.158,0],[-.883,h*.692],[-.869,h-.465],[-.481,h-.101],[0,h],[.477,h-.109],[.835,h-.459],[.853,h*.709],[.155,0]],a,.076)
  const x=-sin(a)*h,y=2.136+h*cos(a)
  cord(i%2?0xffbfd0:0xffdfb5,.075,[[0,2.27,z+.455],[x*.634,2.14+h*cos(a)*.663,z+.886],[x*.917,y-.558,z+1.045]])
  jewel(ivory,x*.949,y-.37,z+1.114,.114,.278,.11,a)
 }
 for(let i=-5;i<=5;i++){
  const x=i*.749,y=1.577+.196*abs(i),z=2.324-.055*i*i
  plate(i%2?0xdb4f80:0xb95293,x,y,z,.787,
   [[0,-.912],[-.63,-.097],[-.531,.471],[0,.972],[.524,.472],[.659,-.105]],-i*.12,-.296)
  m.orb(ivory,x,y+.944,z-.238,.138)
 }
 for(const s of sides){
  const x=s*3.65
  for(let i=-1;i<=1;i++){
   const h=1.385+.41*sin(i*4.071)
   cord(i?0xff7c73:0xffae77,.11,[[x,.591,-.681],[x,.975,-.637],[x+i*.321,1.596,-.498],[x+i*.56,1.794+h,-.421]])
   jewel(ivory,x+i*.56,1.792+h,-.411,.135,.171,.133)
  }
  m.star(gold,2.551*s,.847,2.662,.431,5,s*.24)
 }
 light.orb(0xffe2cf,0,0,0,1.89)
 light.orb(0xffffff,-.731,.861,1.488,.273)
 light.orb(0xfff9ee,-1.121,.694,1.373,.119)
 for(let i=0;i<7;i++)light.jewel(i%2?ivory:cyan,2.356*sin(i*2.114),2.177+.762*cos(i*4),.427,.089,.206,.093)
 return (obj,t)=>{obj.position.set(0,4.344+.283*sin(1.652*t),.911)}
}
export function sunGate(m:Model,sun:Model):Update{
 const {stone,plate,jewel}=m
 for(const s of sides){
  const x=3.427*s
  plate(0xe69946,x,.537,0,3.864,[[-1.455,0],[-.938,7.96],[.938,7.96],[1.455,0]])
  for(let j=0;j<4;j++){
   const y=.671+2.04*j
   stone(j%2?amber:0xaf5731,x,y,0,2.91-.233*j,.269,3.994)
   stone(reef,x,y+.232,0,2.816-.23*j,.132,4.021)
   for(let i=-1;i<=1;i++)jewel(lemon,x+i*.544,y+.242,2.039,.114,.139,.064)
  }
  plate(gold,x,8.377,0,2.016,[[-1.011,0],[0,1.342],[1.011,0]])
  for(let i=0;i<3;i++){
   const y=1.74+i*2.012
   m.disc(0xac4a2c,x,y,1.978,.432,.078)
   m.disc(lemon,x,y,2.035,.324,.062)
   jewel(reef,x,y,2.082,.118,.257,.095)
   stone(blue,x,y-.509,1.997,.769,.124,.106)
  }
  // Twin sandstone guardians with inlaid brows and turquoise collars.
  const u=1.84*s
  stone(0x86422a,u,.781,2.455,1.378,.478,1.676)
  plate(0x2d5562,u,1.016,2.48,.736,[[-.536,0],[-.266,1.311],[-.586,1.849],[-.516,2.716],[-.261,2.27],[.27,2.27],[.516,2.716],[.586,1.849],[.287,1.273],[.532,0]])
  stone(gold,u,2.411,2.892,.74,.126,.106)
  for(const j of sides)jewel(lemon,u+.24*j,2.955,2.903,.137,.077,.063,j*.21)
  jewel(ink,u,2.743,2.893,.118,.087,.063)
 }
 stone(0xa95131,0,7.609,0,7.233,1.426,3.629)
 stone(reef,0,8.169,0,8.414,.437,3.923)
 stone(lemon,0,8.493,0,8.622,.199,4.087)
 for(let i=-5;i<=5;i++)jewel(i%2?lemon:reef,.456*i,7.429,1.949,.156,.342,.134)
 sun.disc(amber,0,0,0,1.737,.496)
 sun.disc(gold,0,0,.212,1.544,.464)
 sun.ring(lemon,0,0,.498,1.389,0,.096)
 for(let i=0;i<16;i++){
  const a=i*PI/8
  sun.jewel(i%2?gold:amber,-sin(a)*1.983,cos(a)*1.983,0,.292,i%2?.613:1.01,.219,a)
  sun.jewel(lemon,-sin(a)*1.087,cos(a)*1.087,.475,.078,.142,.086,a)
 }
 sun.star(lemon,0,0,.453,.967,8)
 return (mesh,t)=>{mesh.position.set(0,10.611,0);mesh.rotation.z=t*.223}
}
