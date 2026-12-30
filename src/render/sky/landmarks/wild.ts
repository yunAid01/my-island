import {type XY,sin,cos,PI,abs,sides,gold,lemon,blue,snow,cyan,ink,amber,ruby,type Model,type Update} from './stone.ts'

export function phoenix(m:Model,light:Model):Update{
 const {jewel,stone,plate,ring,tower,cord}=m
 for(let i=-4;i<=4;i++){
  const h=3.61-.45*abs(i)+.24*cos(i*4),x=i*.978
  tower(i%2?0x543045:ink,x,h/2+.486,0,.81,.633,h,6)
  tower(ruby,x,h+.47,0,.652,.662,.138,6)
  tower(0x48263a,x,h+.635,0,.764,.736,.204,6)
  jewel(gold,x,h+.632,0,.31,.641,.253)
  jewel(0xfc6033,x,h*.74+.31,.691,.113,h*.282,.148)
 }
 for(let i=-2;i<=2;i++)stone(0x6e3542,0,.616+(i+2)*.116,2.377-i*.33,3.7-abs(i)*.254,.24,.378)
 ring(gold,0,7.93,-.63,2.87,0,.132)
 ring(0xdb4932,0,7.93,-.612,2.57)
 for(const s of sides){
  cord(amber,.144,[[0,4.027,0],[1.46*s,5.323,-.124],[3.353*s,7.34,-.12],[4.063*s,9.68,-.19]])
  for(let j=0;j<6;j++){
   const x=s*(.29+.536*j),y=5.42+.394*j
   const h=2.61+.316*j
   const feather:XY[]=[[0,0],[s*.49,.352],[s*1.295,h*.587],[s*1.625,h],[s*.916,h*.806],[s*.44,h*.774],[0,h*.293]]
   plate(j%2?0xff7430:ruby,x,y,.16-j*.079,.385,feather)
   plate(j%2?gold:amber,x,y,.44-j*.079,.137,[[0,0],[s*.417,.394],[s*1.19,h*.709],[s*.27,h*.465]])
   jewel(lemon,x+s*1.38,y+h*.88,.16-j*.079,.069,.27,.112,-s*.44)
  }
  plate(ruby,0,3.06,.26,.55,[[0,0],[1.793*s,2.07],[1.19*s,2.574],[1.06*s,4.53],[0,3.66]])
  cord(gold,.066,[[0,4,.86],[s*.89,5.437,.871],[s*.49,6.36,.826]])
 }
 plate(gold,0,3.326,.843,.654,[[0,0],[-.98,2.93],[-.47,4.23],[-.73,5.697],[-.14,5.25],[.58,6.26],[.47,5.384],[.992,5.56],[.739,4.849],[1.398,4.189],[.337,4.332],[.656,2.888]])
 jewel(ink,.425,8.068,1.233,.118,.139,.074)
 jewel(ruby,0,5.98,1.339,.465,.953,.181)
 for(let i=0;i<15;i++)light.jewel(i%3?lemon:0xff8338,4.32*sin(i*4.821),5.93+4.572*cos(i*5.288),1.457+sin(i),.056,.292,.084,i*.22)
 return (mesh,t)=>{mesh.position.y=.426+.42*sin(t*1.82);mesh.position.x=.213*sin(t*1.923)}
}
export function frost(m:Model,flake:Model):Update{
 const {jewel,tower,stone,arch}=m
 for(let i=-2;i<=2;i++){
  const x=i*1.801,y=8.025-abs(i)*1.477,z=i%2?-.525:.034
  const w=i?.947:1.366
  tower(i%2?0x608acc:0x91c8eb,x,y/2+.241,z,w*1.173,w,y-.416)
  tower(snow,x,y-.065,z,w*1.191,w*1.216,.194)
  for(let j=0;j<3;j++){
   const level=y-1.314-1.57*j
   if(level<1)continue
   arch(blue,x,level,z+w+.077,.237,.896)
   jewel(cyan,x,level+.462,z+w+.213,.126,.34,.171)
   tower(0x9ae5ff,x,level-.219,z,w*1.143,w*1.141,.122)
  }
  for(let j=0;j<2;j++){
   const r=w*(1.265-j*.441)
   tower(j?0xa8f1ff:0x5886c5,x,y+.688+j*1.129,z,r,r*.23,1.421+j*.51,6)
  }
  jewel(snow,x,y+2.896,z,.158,.524,.207)
 }
 for(const s of sides){
  for(let i=0;i<4;i++){
   const x=(1.563+.844*i)*s
   stone(0x74a8d9,x,1.514,1.339,.842,1.997,.94)
   stone(snow,x,2.525,1.339,.889,.176,1.01)
   jewel(cyan,x,2.613,1.325,.312,.794,.324)
   jewel(snow,x,1.618,1.852,.148,.368,.059)
  }
 }
 arch(snow,0,.528,1.743,1.52,3.701,1.284)
 arch(0x4b7dae,0,.528,2.475,1.116,3.11,.146)
 arch(blue,0,.528,2.623,.878,2.971)
 for(const s of sides)stone(cyan,s*.467,1.608,2.726,.089,2.144,.128)
 m.star(snow,0,2.563,2.756,.439,6)
 for(let i=0;i<6;i++){
  const a=i*PI/3
  flake.stone(snow,-sin(a)*.69,cos(a)*.69,0,.117,1.497,.108,a)
  flake.jewel(cyan,-sin(a)*1.341,cos(a)*1.341,0,.177,.392,.126,a)
  for(const s of sides)flake.stone(cyan,-sin(a)*.887+s*cos(a)*.189,cos(a)*.887+s*sin(a)*.189,0,.094,.558,.118,a-s*.76)
 }
 return (obj,t)=>{obj.position.set(0,12.389+.142*sin(t),0);obj.rotation.z=t*.248}
}
