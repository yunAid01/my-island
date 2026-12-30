import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {type XY,PI,sin,cos,tau,scarlet,mango,lemon,cream,jade,teal,blue,navy,sky,oak,biscuit,assemble,plank,stud,strut,cutout,star,ring,anchor,steps} from './joinery.ts'

function gondola(p:T.Group,c:number){
 const tub:XY[]=[[-.71,-1.18],[-.68,-1.67],[-.51,-1.8],[.51,-1.8],[.68,-1.67],[.71,-1.18]]
 plank(p,oak,0,-1.704,0,1.32,.134,1.17)
 for(const s of [-1,1]){
  cutout(p,c,tub,.078,s*.575)
  plank(p,cream,0,-1.214,s*.578,1.43,.074,.115)
  star(p,lemon,0,-1.469,s*.637,.158)
  for(const x of [-.49,.49])stud(p,cream,x,-1.476,s*.634,.051)
  plank(p,c,.642*s,-1.436,0,.075,.492,1.11)
  for(const z of [-.5,.5])strut(p,mango,.051,[.61*s,-1.2,z],[.54*s,-.184,z])
 }
 const roof:XY[]=[[-.78,-.21],[-.7,-.094],[-.39,-.024],[.4,-.024],[.7,-.094],[.78,-.21]]
 cutout(p,c,roof,1.32)
 plank(p,cream,0,-.211,0,1.56,.047,1.34)
 stud(p,mango,0,0,.655,.105)
}
export function wheel(root:T.Group){
 const y=5.73,r=3.55
 assemble(root,'wheel-station',p=>{
  plank(p,teal,0,.105,0,7.86,.21,3.47)
  for(let i=0;i<13;i++)plank(p,i%2?biscuit:0xf2bd7c,(i-6)*.59,.23,0,.573,.07,3.29)
  steps(p,1.82)
 })
 assemble(root,'wheel-braces',p=>{
  for(const s of [-1,1]){
   const z=1.08*s
   for(const side of [-1,1]){
    const x=2.94*side
    plank(p,navy,x,.38,z,.68,.25,.56)
    strut(p,teal,.246,[x,.37,z],[0,y,z])
    strut(p,jade,.086,[x,.53,z+.14],[0,y,z+.14])
    for(let i=0;i<6;i++)stud(p,cream,x*(1-i*.158),.52+i*.819,z+.206,.058)
   }
   ring(p,mango,0,y,z,.45,.092)
  }
  plank(p,navy,0,y,0,.34,.34,2.57)
  star(p,scarlet,0,y,1.285,.59)
  star(p,lemon,0,y,1.398,.32)
 },.435)
 const rotor=group(root,0,y)
 assemble(rotor,'wheel-lattice',p=>{
  for(const z of [-.79,.79]){
   ring(p,scarlet,0,0,z,r,.075)
   ring(p,lemon,0,0,z,r-.29,.045)
   ring(p,sky,0,0,z,1.16,.072)
   for(let i=0;i<8;i++){
    const a=i*tau/8,x=r*sin(a),h=-r*cos(a)
    for(const s of [-1,1]){
     const b=a+s*PI/8
     strut(p,jade,.067,[1.16*sin(b),-1.16*cos(b),z],[x,h,z])
     stud(p,cream,r*sin(b),-r*cos(b),z,.089)
    }
    strut(p,teal,.1,[0,0,z],[x,h,z])
    if(z>0)plank(p,mango,x,h,0,.117,.117,1.77)
    stud(p,mango,x,h,z,.148)
   }
  }
 },.898)
 const cabins=[scarlet,mango,jade,blue,0xd875ae,0x69a756,0x9368b9,0xe96f35].map((c,i)=>{
  const a=tau*i/8,cabin=group(rotor,r*sin(a),-r*cos(a))
  assemble(cabin,'gondola-'+i,p=>gondola(p,c),1.274+i*.179)
  return cabin
 })
 const seats=[0,2,4,6].map(i=>anchor(cabins[i]!,0,-1.636,0))
 const seat=seats[0]!
 function tick(t:number){
  rotor.rotation.z=t*tau/24
  for(const cabin of cabins)cabin.rotation.z=-rotor.rotation.z
 }
 return {seat,seats,tick}
}
