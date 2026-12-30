import {sin,cos,PI,tau,sides,ivory,gold,lemon,reef,blue,amber,oak,ruby,lime,type Model,type Update} from './stone.ts'

export function clockTree(m:Model,minute:Model):Update{
 const {stone,tower,plate,disc,ring,lathe}=m
 lathe(0x9e5027,0,.52,0,[[2.732,0],[2.536,.374],[1.741,.957],[1.645,4.047],[2.021,4.878],[1.773,5.241],[0,5.331]])
 for(let i=0;i<16;i++){
  const a=i*PI/8
  stone(i%2?oak:0xc77938,sin(a)*1.688,2.967,cos(a)*1.688,.194,3.589,.151,0,0,a)
 }
 for(const s of sides){
  const x=2.927*s
  m.cord(oak,.384,[[1.941*s,.543,.269],[x,1.455,.436],[x,2.436,.161],[1.403*s,3.677,.117]])
  tower(amber,x,3.541,.1,1,.917,2.071)
  tower(oak,x,4.762,.1,1.322,1.034,.618)
  tower(0xa15e37,x,5.241,.1,1.123,.217,.382)
  stone(oak,x,5.625,.1,.275,.673,.246,-s*.195)
  archFrame(x,3.004,1.132,.469)
  plate(lime,x,5.57,.069,.163,[[0,0],[s*.663,.611],[s*1.564,.73],[s*1.086,.065],[s*.513,-.143]])
 }
 function archFrame(x:number,y:number,z:number,w:number){
  m.arch(oak,x,y,z,w,w*2.559)
  m.arch(lemon,x,y+.077,z+.117,w*.748,w*2.144)
  stone(oak,x,y+w,z+.199,.072,w*1.796,.109)
  stone(oak,x,y+w,z+.199,w*1.455,.094,.109)
 }
 archFrame(0,.534,1.976,.874)
 for(const y of [1.043,3.757,4.487])ring(gold,0,y,0,y<2?2.347:1.74,PI/2,.095)
 tower(oak,0,4.216,0,2.324,2.517,.239,20)
 for(let i=0;i<22;i++){
  const a=tau*i/22
  stone(amber,sin(a)*2.403,4.61,cos(a)*2.403,.11,.746,.12,0,0,a)
 }
 ring(0xf7c363,0,4.895,0,2.453,PI/2,.083)
 lathe(amber,0,4.221,0,[[.792,0],[1.661,.73],[2.097,1.719],[2.317,3.027],[2.327,4.289],[1.678,5.551],[0,5.875]],22)
 lathe(oak,0,8.39,0,[[1.88,0],[2.73,.073],[2.669,.604],[2.128,1.246],[1.293,1.692],[0,1.85]],22)
 for(let j=0;j<3;j++){
  const r=2.61-j*.477
  for(let i=0;i<17;i++){
   const a=(i+j*.524)*tau/17
   m.jewel(j%2?0x98512b:0xad6439,sin(a)*r,8.826+j*.442,cos(a)*r,.323,.391,.312)
  }
 }
 m.cord(oak,.275,[[0,9.816,0],[.129,10.628,0],[.581,11.161,0],[.565,11.581,.094]])
 plate(lime,.292,10.709,0,.223,[[0,0],[.983,.94],[2.429,1.036],[2.011,.361],[1.189,-.071]])
 m.cord(0x457e38,.047,[[.471,10.876,.156],[1.427,11.083,.143],[2.384,11.483,.142]])
 disc(oak,0,6.719,1.963,2.075,.8)
 disc(ivory,0,6.719,2.389,1.781,.151)
 ring(gold,0,6.719,2.489,1.834,0,.116)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  stone(i%3?oak:ruby,-sin(a)*1.493,6.719+cos(a)*1.493,2.498,.109,i%3?.242:.451,.107,a)
 }
 minute.stone(blue,0,.571,0,.117,1.52,.105)
 minute.jewel(reef,0,1.186,0,.15,.231,.076)
 minute.disc(gold,0,0,.118,.177,.119)
 return (mesh,t)=>{mesh.position.set(0,6.719,2.729);mesh.rotation.z=-t*.291}
}
