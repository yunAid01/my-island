import {T,b,cyl,orb,beam,ground,deck,fence,table,bench,lamp,planter,gable,cream,wood,blue,sage,stone,brick,gold} from './parts.ts'
/** Botanical pavilion, with visible steel mullions and planted raised beds. */
export function greenhouse(g:T.Group,roof:T.Group){
 ground(g,0xa9c989);deck(g,0,0,4.9,4.65,.40)
 for(const s of [-1,1]){
  b(g,stone,s*1.63,.53,-.12,1.06,.25,3.2);b(g,0x82684e,s*1.63,.68,-.12,.90,.08,3.02)
  for(let i=0;i<5;i++){const z=-1.33+i*.6
   cyl(g,sage,s*1.63,.86,z,.043,.35)
   for(const d of [-1,1])orb(g,0x729f6d,s*1.63+d*.13,1,z,.18,.09,.12)
   orb(g,[brick,gold,cream][i%3]!,s*1.63,1.1,z,.11,.11,.1)
  }
  for(const z of [-2,-1,0,1,2])b(g,cream,s*2.38,1.60,z,.085,2.2,.085)
  for(let i=0;i<4;i++)b(roof,0x99c8b9,s*2.38,1.64,-1.5+i,.045,1.84,.94)
  b(g,cream,s*2.38,2.70,0,.10,.11,4.10)
 }
 for(const s of [-1,1]){
  b(g,cream,s*2.38,1.6,-2,.10,2.20,.10);b(g,cream,s*.66,1.6,2,.10,2.20,.10)
  b(roof,0x9fc8bd,s*1.52,1.62,2,1.58,2.0,.05)
 }
 b(g,cream,0,2.7,2,4.84,.10,.11)
 b(g,cream,0,2.7,-2,4.84,.10,.11)
 const a=Math.atan2(1.05,2.4),len=Math.hypot(2.4,1.05)
 for(const s of [-1,1]){
  b(roof,0x99c8b9,s*1.2,3.23,0,len,.06,4.15).rotation.z=-s*a
  for(const z of [-2,-1,0,1,2])beam(roof,cream,[0,3.75,z],[s*2.4,2.70,z],.085)
 }
 beam(roof,cream,[0,3.75,-2.15],[0,3.75,2.15],.12)
 b(g,stone,0,.38,2.53,1.28,.15,.62);planter(g,2.43,2.50)
}
export function insectExhibit(g:T.Group,roof:T.Group){
 ground(g,0xb0c18b);deck(g,0,-.10,4.85,4.54,.4)
 for(const s of [-1,1]){
  b(g,wood,s*1.35,.78,-.65,1.55,.67,2.22);b(g,soilColor(),s*1.35,1.15,-.65,1.37,.10,2.02)
  for(const x of [-.56,.56])for(const z of [-.8,.8])b(g,cream,s*1.35+x,1.77,-.65+z,.08,1.16,.08)
  for(const z of [-.8,.8])beam(roof,wood,[s*1.35-.56,2.35,-.65+z],[s*1.35+.56,2.35,-.65+z],.07)
  b(roof,0x92beb1,s*1.35,2.37,-.65,1.2,.05,1.75)
  for(const z of [-1.45,.15])b(roof,0x92beb1,s*1.35,1.77,z,1.1,1.12,.05)
  for(let i=0;i<3;i++){const z=-1.24+i*.57
   cyl(g,sage,s*1.35,.88+(.50-i*.07),z,.045,.54)
   orb(g,gold,s*1.35,1.56-i*.07,z,.13,.10,.1)
   const stem=[s*1.35,1.64-i*.07,z] as [number,number,number]
   for(const d of [-1,1]){
    const wing=b(g,i%2?blue:brick,stem[0]+d*.11,stem[1],stem[2],.20,.035,.16);wing.rotation.z=-d*.35
   }
  }
 }
 b(g,wood,0,1.06,-2.1,1.2,1.15,.20);b(g,cream,0,1.29,-1.97,.99,.51,.05)
 for(const x of [-2.22,2.22])planter(g,x,2.19)
 bench(g,0,1.78,.46)
}
const soilColor=()=>0x977359
export function aquariumAnnex(g:T.Group,roof:T.Group){
 ground(g,0x9cb8ad);deck(g,0,0,4.9,4.6,.4)
 for(const s of [-1,1]){
  b(g,cream,s*2.22,1.49,0,.16,2.07,4.4)
  b(g,stone,s*1.38,.84,-.70,1.42,.72,2.20)
  b(g,blue,s*1.38,1.56,-.70,1.32,1.35,2.07)
  b(g,0x96cfc5,s*1.38,1.60,.353,1.20,1.15,.06)
  b(g,cream,s*1.38,2.27,-.70,1.45,.13,2.20)
  for(let j=0;j<3;j++){
   const x=s*1.38-.34+j*.34,z=.39,y=1.41+(j%2)*.2
   orb(g,[gold,brick,cream][j]!,x,y,z,.14,.077,.055)
   b(g,[gold,brick,cream][j]!,x-.15,y,z,.11,.09,.035).rotation.z=.65
  }
  b(g,cream,s*1.47,1.65,2.13,1.40,2.4,.16)
  b(g,blue,s*1.47,1.76,2.25,1.19,.78,.10)
 }
 b(g,cream,0,1.61,-2.15,4.48,2.32,.18)
 b(g,wood,0,2.66,2.15,1.70,.17,.18)
 b(g,cream,0,.40,2.53,1.50,.16,.59)
 gable(roof,0,2.82,0,4.64,4.55,.52,blue)
 b(roof,cream,0,2.55,2.35,1.20,.33,.10);orb(roof,blue,0,2.55,2.43,.28,.13,.05)
}
export function picnicPavilion(g:T.Group,roof:T.Group){
 ground(g,0xb0c68b);deck(g,0,0,4.55,4.30,.40)
 for(const x of [-2.0,2.0])for(const z of [-1.80,1.8]){
  b(g,wood,x,1.64,z,.18,2.4,.18)
  b(g,stone,x,.57,z,.29,.25,.29)
 }
 for(const z of [-1.8,1.8])beam(g,wood,[-2,2.83,z],[2,2.83,z],.13)
 gable(roof,0,2.9,0,4.42,4.17,.77,brick)
 for(const z of [-1.12,1.12]){
  table(g,0,z,.47,1.92,.72);bench(g,0,z+.66,.47);bench(g,0,z-.66,.47)
  for(const x of [-.68,.68])cyl(g,cream,x,1.19,z,.12,.05)
 }
 for(const s of [-1,1])fence(g,s*2.06,-1.62,s*2.06,1.62,.46)
 for(const x of [-2.46,2.46])lamp(g,x,2.39)
}