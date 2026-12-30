import {T,b,cyl,beam,ground,deck,table,stool,bench,lamp,planter,gable,slattedWindow,cream,wood,dark,blue,sage,stone,brick,gold} from './parts.ts'
import {coastalCafeDetails} from './coastal-details.ts'
export type HouseType='cafe'|'kitchen'|'library'
/** Shared practical floor plan with separate facade and roof cutaway group. */
export function cozyBuilding(g:T.Group,roof:T.Group,type:HouseType){
 ground(g,type==='library'?0xb2c69b:0xb4c994)
 const color=type==='cafe'?brick:type==='kitchen'?0xd9ab68:0x8fa9a5
 deck(g,0,.05,4.65,4.62,.39)
 // Rear and side walls leave the open front entry. Roof toggle reveals interior.
 b(g,cream,0,1.68,-2.03,4.2,2.42,.16)
 for(const s of [-1,1]){
  b(g,cream,s*2.02,1.68,-.10,.16,2.42,3.86)
  b(g,wood,s*2.04,1.65,1.88,.19,2.42,.19)
  b(g,stone,s*2.04,.63,-.1,.20,.27,3.86)
  b(g,wood,s*2.03,2.83,-.10,.20,.18,4.0)
 }
 for(const s of [-1,1]){
  b(roof,cream,s*1.43,1.71,1.88,1.18,2.37,.16)
  slattedWindow(roof,s*1.43,1.87,1.98,.90,.87)
 }
 b(roof,wood,0,2.72,1.95,4.15,.20,.23)
 gable(roof,0,2.94,-.09,4.40,4.18,1.15,color)
 for(const s of [-1,1])b(g,wood,s*.84,1.67,1.98,.11,2.4,.13)
 b(g,wood,0,2.85,2.02,1.83,.18,.20)
 b(g,color,0,2.70,2.12,1.35,.25,.08)
 if(type!=='cafe')b(g,cream,0,.48,2.40,1.66,.15,.51)
 planter(g,-1.75,2.5,.30);planter(g,1.75,2.5,.30)
 // Room objects are separated into recognizable jobs with usable aisle clearance.
 if(type==='cafe'){
  coastalCafeDetails(g,roof)
  for(let i=0;i<10;i++){
   const awning=b(roof,i%2?cream:brick,-.99+i*.22,2.48,2.12,.22,.08,.52)
   awning.rotation.x=.20
  }
  for(const x of [-1.0,1.0])beam(roof,wood,[x,2.70,1.90],[x,2.38,2.34],.06)
  b(roof,cream,0,2.66,2.13,.35,.20,.045)
  b(roof,cream,.22,2.67,2.12,.085,.13,.055)
  b(g,wood,-1.15,.88,-1.54,1.45,.90,.60)
  b(g,cream,-1.15,1.36,-1.54,1.58,.10,.70)
  b(g,blue,-1.43,1.64,-1.53,.50,.48,.38);b(g,dark,-1.43,1.60,-1.30,.37,.13,.07)
  for(let i=0;i<3;i++){cyl(g,cream,-.88+i*.16,1.43,-1.50,.059,.15)}
  for(const x of [-1.13,1.08]){table(g,x,.41,.49,.78,.66);stool(g,x-.54,.41,.49,blue);stool(g,x+.54,.41,.49,blue)}
  for(const s of [-1,1]){b(g,wood,s*1.26,2.1,-1.91,1.24,.09,.24);for(let i=0;i<4;i++)cyl(g,cream,s*1.26-.42+i*.25,2.22,-1.85,.075,.17)}
 }else if(type==='kitchen'){
  b(roof,brick,1.34,3.30,-1.32,.42,.87,.42)
  b(roof,dark,1.34,3.76,-1.32,.53,.12,.53)
  for(const x of [-.92,.92])b(roof,gold,x,2.52,2.02,.12,.34,.10)
  for(const x of [-1.42,-.46,.50,1.46]){
   b(g,sage,x,.90,-1.55,.86,.85,.71);b(g,cream,x,1.37,-1.55,.90,.10,.78)
   b(g,wood,x,1.03,-1.16,.57,.04,.035)
  }
  b(g,stone,-1.42,1.43,-1.55,.60,.04,.49);b(g,dark,-1.42,1.45,-1.55,.45,.035,.35)
  beam(g,blue,[-1.42,1.43,-1.83],[-1.42,1.74,-1.83],.07);beam(g,blue,[-1.42,1.74,-1.83],[-1.42,1.74,-1.60],.07)
  for(const x of [.26,.70])cyl(g,dark,x,1.44,-1.55,.15,.03)
  table(g,0,.35,.49,1.65,.90)
  for(let i=0;i<4;i++){cyl(g,cream,-.57+i*.38,1.21,.38,.11,.035);stool(g,-.57+i*.38,1.15,.49,gold)}
  for(const x of [-1.5,1.5]){b(g,wood,x,2.16,-1.91,.8,.08,.19);for(let i=0;i<3;i++)cyl(g,cream,x-.26+i*.26,2.29,-1.84,.08,.18)}
 }else{
  for(const s of [-1,1]){
   b(g,wood,s*1.68,1.54,-.6,.42,2.05,1.70)
   for(let y=.73;y<2.5;y+=.43){
    b(g,cream,s*1.43,y,-.60,.11,.07,1.6)
    for(let i=0;i<7;i++)b(g,[brick,blue,gold,sage][i%4]!,s*1.43,y+.16,-1.28+i*.22,.17,.27+(i%3)*.035,.16)
   }
  }
  b(roof,wood,0,2.62,2.13,.75,.27,.07)
  for(let i=0;i<5;i++)b(roof,[cream,gold,brick,blue,cream][i]!, -.26+i*.13,2.62,2.18,.095,.20,.05)
  table(g,0,.32,.49,1.28,.78)
  for(const x of [-.8,.8])stool(g,x,.32,.49,sage)
  b(g,cream,0,1.20,.32,.52,.045,.36)
  bench(g,0,-1.52,.49,blue)
 }
}
export function observatory(g:T.Group,roof:T.Group){
 ground(g,0x9ab49c);cyl(g,stone,0,.55,0,2.23,.54)
 const n=18
 for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n
  if(i===0||i===1||i===n-1)continue
  const x=1.86*Math.sin(a),z=1.86*Math.cos(a)
  b(g,cream,x,1.65,z,.71,1.75,.19).rotation.y=a
  if(i%3===0)b(g,blue,x*1.06,1.81,z*1.06,.40,.66,.10).rotation.y=a
 }
 cyl(roof,dark,0,2.56,0,2.05,.16)
 // Hemispheric dome with an open top slit and support ring.
 const dome=new T.SphereGeometry(2.02,24,12,.20,Math.PI*2-.4,0,Math.PI/2)
 const m=new T.Mesh(dome,new T.MeshStandardMaterial({color:0x768cba}));m.position.y=2.65;roof.add(m)
 b(roof,cream,0,3.6,-1.12,.16,.08,1.75).rotation.x=.62
 // Telescope and accessible steps under the removable dome.
 cyl(g,stone,0,1.25,0,.28,1.0);cyl(g,wood,0,1.82,0,.38,.16)
 const tube=cyl(g,blue,0,2.22,0,.25,1.82);tube.rotation.x=.90
 const end=cyl(g,dark,0,2.78,.72,.31,.16);end.rotation.x=.90
 for(let i=0;i<3;i++)b(g,stone,0,.30+i*.09,2.62-i*.20,1.20,.08+i*.18,.30)
 lamp(g,2.35,2.05);planter(g,-2.30,2.05)
}