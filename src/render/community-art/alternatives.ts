import {T,b,beam,ground,deck,table,stool,planter,gable,cream,wood,dark,blue,sage,brick,gold,slattedWindow} from './parts.ts'
export function boardgameHall(g:T.Group,roof:T.Group){
 ground(g,0xb2c49a);deck(g,0,0,4.75,4.5,.4)
 b(g,cream,0,1.65,-2.02,4.4,2.4,.16)
 for(const s of [-1,1]){
  b(g,cream,s*2.12,1.65,0,.15,2.4,4.05)
  b(g,cream,s*1.45,1.65,2.02,1.28,2.4,.16)
  slattedWindow(g,s*1.45,1.76,2.13,.98,.81)
  b(g,wood,s*.87,1.61,2.03,.10,2.35,.12)
 }
 b(g,wood,0,2.76,2.04,4.45,.16,.18)
 b(g,blue,0,2.57,2.16,1.44,.31,.10)
 for(const s of [-1,1]){
  const die=b(g,cream,s*.26,2.57,2.24,.23,.23,.08);die.rotation.z=s*.12
  b(g,blue,s*.26,2.57,2.289,.055,.055,.02)
 }
 gable(roof,0,2.86,0,4.57,4.25,.72,0x9f91b5)
 for(const x of [-1.05,1.05])for(const z of [-.6,.78]){
  table(g,x,z,.46,.82,.82)
  for(const s of [-1,1])stool(g,x+s*.56,z,.46,sage)
  b(g,cream,x,1.17,z,.62,.045,.62)
  for(let row=0;row<4;row++)for(let col=0;col<4;col++)if((row+col)%2===0)b(g,wood,x-.23+col*.15,1.20,z-.23+row*.15,.135,.015,.135)
  b(g,gold,x-.18,1.28,z,.10,.11,.10);b(g,brick,x+.18,1.28,z-.13,.10,.11,.10)
 }
 b(g,dark,0,1.52,-1.96,1.46,1.56,.27)
 for(let i=0;i<4;i++){b(g,cream,0,.79+i*.38,-1.79,1.33,.06,.34);for(let j=0;j<4;j++)b(g,[blue,gold,brick,sage][j]!, -.48+j*.32,.94+i*.38,-1.78,.26,.21,.28)}
 for(const s of [-1,1])planter(g,s*2.40,2.45)
}
export function cycleShelter(g:T.Group,roof:T.Group){
 ground(g,0xafc79a);deck(g,0,-.32,4.8,3.95,.40)
 for(const x of [-2.13,2.13])for(const z of [-1.98,1.30])b(g,wood,x,1.66,z,.13,2.4,.13)
 gable(roof,0,2.89,-.34,4.54,3.57,.67,blue)
 b(g,blue,0,2.66,1.37,1.55,.27,.12)
 b(g,wood,0,.90,-1.69,1.40,.84,.49);b(g,cream,0,1.35,-1.69,1.56,.09,.56)
 const tire=new T.TorusGeometry(.27,.052,7,18),rack=new T.TorusGeometry(.30,.026,6,18,Math.PI)
 for(let i=0;i<4;i++){
  const x=-1.50+i, z=.38,c=[blue,brick,sage,gold][i]!
  for(const q of [-.42,.42]){
   const wheel=new T.Mesh(tire,new T.MeshStandardMaterial({color:dark}));wheel.rotation.y=Math.PI/2;wheel.position.set(x,.78,z+q);g.add(wheel)
   beam(g,cream,[x,.52,z+q],[x,1.03,z+q],.025)
   beam(g,cream,[x,.78,z+q-.25],[x,.78,z+q+.25],.025)
  }
  beam(g,c,[x,.78,z-.42],[x,.90,z],.047)
  beam(g,c,[x,.9,z],[x,1.23,z-.2],.045);beam(g,c,[x,1.23,z-.2],[x,.78,z-.42],.045)
  beam(g,c,[x,.90,z],[x,1.20,z+.27],.045);beam(g,c,[x,1.23,z-.2],[x,1.20,z+.27],.045)
  beam(g,wood,[x,.78,z+.42],[x,1.32,z+.27],.038)
  b(g,dark,x,1.29,z-.2,.17,.06,.23);beam(g,dark,[x-.15,1.32,z+.27],[x+.15,1.32,z+.27],.035)
  const r=new T.Mesh(rack,new T.MeshStandardMaterial({color:wood}));r.rotation.y=Math.PI/2;r.position.set(x,.48,z+.42);g.add(r)
 }
 for(const x of [-2.40,2.40])planter(g,x,2.38)
 b(g,stoneColor(),0,.33,2.22,3.70,.08,.64)
}
const stoneColor=()=>0xbac1b7