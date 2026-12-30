import {type XY,sin,cos,PI,tau,sides,ivory,gold,lemon,blue,snow,cyan,type Model,type Update} from './stone.ts'

export function observatory(m:Model,moon:Model):Update{
 const {stone,ring,plate,disc,lathe}=m
 lathe(blue,0,.53,0,[[2.781,0],[2.717,.337],[2.461,.485],[2.444,2.325],[2.736,2.5],[2.736,2.87],[0,2.912]],24)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  stone(0x655eae,2.464*sin(a),1.913,2.464*cos(a),.91,1.628,.097,0,0,a)
  stone(0x9acfff,2.541*sin(a),1.966,2.541*cos(a),.675,1.326,.111,0,0,a)
  for(const k of [-1,0,1])stone(blue,2.618*sin(a),1.964+k*.398,2.618*cos(a),.721,.058,.071,0,0,a)
 }
 for(const y of [1.007,2.847,3.271])ring(ivory,0,y,0,y>3?2.781:2.543,PI/2,.087)
 for(let i=0;i<12;i++)lathe(i%2?0x7563ad:0xa4a4e6,0,3.341,0,
  [[2.544,0],[2.422,.739],[1.987,1.298],[1.216,1.769],[.354,1.947],[0,1.99]],3,i*PI/6,PI/6)
 for(const s of sides){
  stone(blue,s*3.631,1.497,0,.163,1.948,.169)
  stone(ivory,s*3.631,2.593,0,2.298,1.916,.164)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)stone(0x4e51ae,s*3.631+i*.44,2.594+j*.364,0,.398,.322,.228)
  m.star(lemon,3.259*s,4.747,0,.452,4)
 }
 ring(0xba98fe,0,8.437,0,3.93,0,.163)
 ring(0x977ad3,0,8.437,0,3.626)
 const crescent:XY[]=[]
 for(let j=0;j<=32;j++){
  const a=.929+j*(tau-1.858)/32
  crescent.push([3.251*cos(a),3.251*sin(a)])
 }
 for(let j=0;j<=26;j++){
  const a=-PI/2-PI*j/26
  crescent.push([1.959+2.591*cos(a),2.591*sin(a)])
 }
 plate(lemon,0,8.437,.113,.673,crescent,.288)
 for(let i=0;i<13;i++){
  const a=i*tau/13
  disc(i%2?snow:gold,-sin(a)*3.924,8.437+cos(a)*3.924,.179,.086,.088)
 }
 moon.orb(0xeb955f,3.924,0,0,.593)
 moon.ring(lemon,3.924,0,0,.857,1.161,.067)
 moon.star(snow,-1.71,0,.862,.63,4)
 moon.star(cyan,1.522,.259,.798,.342,4)
 return (mesh,t)=>{mesh.position.set(0,8.437,.657);mesh.rotation.z=t*.312}
}
