import * as T from 'three'
import {group} from '../../pets/toys.ts'
import {type Point,PI,sin,tau,scarlet,mango,lemon,cream,jade,teal,blue,oak,wood,biscuit,ink,assemble,plank,stud,strut,cord,cutout,star,ring,lathe,anchor,steps} from './joinery.ts'

function pony(p:T.Group,coat:number,silk:number){
 // Chest, curved neck, ears and muzzle share one carved silhouette.
 cutout(p,coat,[[-.73,.02],[-.69,.26],[-.46,.36],[-.13,.31],[.17,.33],[.41,.82],
  [.64,1.01],[.69,.86],[.83,.96],[.87,.79],[1.12,.55],[1.05,.4],[.78,.43],[.65,.53],
  [.58,.09],[.44,-.086],[.17,-.157],[-.26,-.142],[-.55,-.112]],.385)
 cutout(p,oak,[[-.58,.29],[-.84,.29],[-1.08,.101],[-1.17,-.18],[-1.31,-.3],[-1.05,-.29],
  [-1.11,-.425],[-.85,-.294],[-.72,-.09],[-.72,.037]],.167)
 cutout(p,oak,[[.54,.96],[.265,.822],[.085,.66],[.176,.65],[.025,.451],[.13,.48],[.046,.26],[.33,.352],[.607,.848]],.404)
 for(const s of [-1,1]){
  const z=s*.158
  // Stagger the near and far legs in a galloping pose.
  for(const d of [-1,1]){
   const top:Point=[d*.428,.032,z]
   const knee:Point=[d*.58+.17*s,d*s>0?-.123:-.321,z]
   const hoof:Point=[d*.59+.25*s,d*s>0?-.438:-.633,z]
   strut(p,coat,.168,top,knee,.122)
   strut(p,coat,.118,knee,hoof)
   plank(p,oak,hoof[0],hoof[1],z,.18,.115,.14).rotation.z=-.21*s
  }
  cutout(p,silk,[[-.455,.328],[-.37,.025],[-.092,-.062],[.185,.04],[.223,.334]],.044,.218*s)
  star(p,lemon,-.112,.148,.261*s,.106)
  stud(p,ink,.787,.717,.211*s,.048)
  stud(p,oak,1.036,.508,.21*s,.026)
  strut(p,silk,.047,[.964,.69,.22*s],[.844,.45,.22*s])
  cord(p,silk,.022,[[.925,.502,.232*s],[.77,.278,.28*s],[.205,.342,.222*s]])
  stud(p,lemon,.881,.509,.23*s,.045)
 }
 plank(p,oak,-.084,.354,0,.591,.084,.54)
}
export function carousel(root:T.Group){
 assemble(root,'carousel-dais',p=>{
  lathe(p,teal,[[.001,0],[3.79,0],[3.94,.106],[3.91,.235],[3.69,.32],[.001,.32]])
  ring(p,lemon,0,.211,0,3.9,.061).rotation.x=PI/2
  steps(p,4.01)
 })
 const floor=group(root)
 assemble(floor,'carousel-drum',p=>{
  lathe(p,biscuit,[[3.64,.319],[3.68,.39],[3.57,.463],[.001,.463]])
  lathe(p,scarlet,[[1.06,.44],[1.02,.644],[.86,.8],[.705,1.04],[.705,3.62],[.81,3.8],[1.18,4.07],[1.13,4.41]])
  for(const y of [.64,1.03,3.58,3.98]){
   ring(p,lemon,0,y,0,y<.8||y>3.8?.98:.71,.068).rotation.x=PI/2
  }
  for(let i=0;i<8;i++){
   const side=group(p)
   side.rotation.y=i*tau/8
   plank(side,mango,0,2.302,.708,.047,2.519,.067)
   star(side,lemon,.264,2.302,.683,.142)
  }
 },.41)
 assemble(floor,'striped-canopy',p=>{
  const canopy=group(p,0,.85)
  // A high peak, curved striped panels and a scalloped edge around the eaves.
  for(let i=0;i<18;i++){
   const a=i*tau/18,c=i%2?scarlet:cream
   lathe(canopy,c,[[3.93,3.36],[3.87,3.611],[2.88,3.943],[1.87,4.32],[.82,4.923],[.13,5.44]],4,a,tau/18+.0002)
   const fascia=group(canopy)
   fascia.rotation.y=a+PI/18
   cutout(fascia,c,[[-.68,3.414],[-.633,3.224],[-.404,3.052],[0,2.957],[.392,3.053],[.634,3.225],[.68,3.414]],.086,3.835)
   star(fascia,i%2?lemon:scarlet,0,3.216,3.903,.135)
   stud(fascia,lemon,.661,3.218,3.834,.081)
   strut(fascia,wood,.069,[0,3.247,.85],[0,3.428,3.841])
  }
  ring(canopy,mango,0,3.42,0,3.913,.066).rotation.x=PI/2
  lathe(canopy,jade,[[.545,5.214],[.43,5.457],[.205,5.571],[.001,5.595]],18)
  plank(canopy,mango,0,5.812,0,.083,1.036,.083)
  cutout(canopy,scarlet,[[.02,6.207],[.982,6.044],[.634,5.927],[.829,5.785],[.02,5.84]],.04)
  star(canopy,lemon,0,6.32,0,.215)
 },2.49)
 const mounts=[scarlet,blue,jade,0xee8588,0x7853ad,0x3972ba].map((silk,i)=>{
  const frame=group(floor)
  frame.rotation.y=i*tau/6
  const horse=group(frame,0,0,2.526)
  assemble(frame,'brass-pole-'+i,p=>{
   plank(p,mango,.25,2.609,2.52,.058,4.34,.059)
   for(const y of [.5,4.15])stud(p,lemon,.25,y,2.52,.12)
  },.742+i*.254)
  assemble(horse,'painted-pony-'+i,p=>pony(p,[cream,0xeea757,0xffcfc1][i%3]!,silk),.921+i*.254)
  return horse
 })
 const seats=[0,1,3,4].map(i=>anchor(mounts[i]!,-.096,.395,0))
 seats.forEach(s=>s.rotation.y=PI/2)
 const seat=seats[0]!
 function tick(t:number){
  floor.rotation.y=t*tau/12
  mounts.forEach((m,i)=>m.position.y=1.438+.195*sin(4*floor.rotation.y+i*PI))
 }
 return {seat,seats,tick}
}
