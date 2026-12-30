import {T,b,cyl,orb,beam,ground,deck,table,stool,bench,lamp,planter,gable,cream,wood,dark,blue,sage,stone,brick,gold,slattedWindow} from './parts.ts'
type Room='photo'|'makers'|'club'|'gym'|'music'
export function communityRoom(g:T.Group,roof:T.Group,type:Room){
 const colors={photo:0x9e91b4,makers:0xc59060,club:0x72a08a,gym:0x7099ae,music:0xae7b85}
 const c=colors[type]
 ground(g,0xaec59a);deck(g,0,0,4.90,4.7,.40)
 b(g,cream,0,1.69,-2.10,4.48,2.42,.18)
 for(const s of [-1,1]){
  b(g,cream,s*2.20,1.69,0,.16,2.42,4.33)
  b(g,wood,s*2.22,1.69,2.12,.15,2.42,.15)
  b(g,stone,s*2.21,.62,0,.20,.27,4.33)
  b(g,cream,s*1.57,1.69,2.1,1.32,2.41,.16)
  slattedWindow(g,s*1.57,1.79,2.18,1.0,.87)
 }
 b(g,wood,0,2.87,2.13,4.49,.15,.16)
 b(g,c,0,2.59,2.24,1.60,.34,.10)
 b(g,cream,0,.43,2.54,1.62,.16,.50)
 for(const x of [-2.35,2.35])planter(g,x,2.48)
 // Distinct silhouettes by roof style and sign details.
 if(type==='gym'||type==='makers'){
  b(roof,c,0,3.01,0,4.62,.22,4.57)
  for(const s of [-1,1])b(roof,cream,s*2.25,3.16,0,.10,.15,4.57)
  if(type==='makers'){b(roof,brick,1.3,3.39,-1.24,.43,.66,.43);b(roof,dark,1.3,3.74,-1.24,.54,.10,.54)}
 }else gable(roof,0,2.95,0,4.62,4.55,type==='music'?.64:.97,c)
 if(type==='photo'){
  b(g,blue,-1.14,1.64,-1.95,1.47,2.17,.10);b(g,cream,-1.14,.48,-1.25,1.50,.04,1.29)
  for(const s of [-1,1])beam(g,dark,[s*.17,.48,.66],[0,1.41,.50],.05)
  beam(g,dark,[0,.48,.89],[0,1.41,.50],.05)
  b(g,dark,0,1.49,.50,.49,.34,.30);cyl(g,blue,0,1.49,.33,.14,.11).rotation.x=Math.PI/2
  for(let i=0;i<3;i++){const x=.12+i*.58;b(g,wood,x,1.72,-1.97,.43,.53,.08);b(g,[blue,brick,sage][i]!,x,1.72,-1.913,.34,.44,.04)}
  bench(g,1.02,1.36,.47,blue)
 }else if(type==='makers'){
  for(const x of [-1.38,.03,1.42]){
   b(g,wood,x,.94,-1.55,1.23,.90,.70);b(g,cream,x,1.42,-1.55,1.30,.10,.76)
   b(g,dark,x+.22,1.53,-1.55,.32,.13,.34)
  }
  b(g,stone,-1.44,1.70,-1.55,.33,.25,.36);b(g,wood,.05,1.55,-1.55,.37,.10,.30)
  table(g,0,.40,.47,1.50,.82);for(const s of [-1,1])stool(g,s*.95,.40,.47,blue)
  for(let i=0;i<4;i++)b(g,[brick,gold,blue,sage][i]!,1.72,.74+i*.36,-.62,.35,.31,.55)
 }else if(type==='club'){
  b(g,sage,0,.80,-1.55,2.50,.65,.73);b(g,sage,0,1.17,-1.84,2.50,.51,.20)
  for(const s of [-1,1])b(g,cream,s*1.0,1.13,-1.49,.37,.19,.38)
  table(g,0,-.32,.47,1.45,.72)
  b(g,wood,-1.68,1.74,-1.92,.87,.85,.12);b(g,cream,-1.68,1.74,-1.84,.78,.75,.04)
  for(let i=0;i<3;i++)b(g,[gold,blue,brick][i]!, -1.94+i*.25,1.85,-1.80,.13,.18,.035)
  bench(g,-1.4,1.21,.47,c);bench(g,1.4,1.21,.47,c)
 }else if(type==='gym'){
  for(const s of [-1,1]){
   b(g,blue,s*.92,.49,.25,1.36,.04,2.90)
   b(g,dark,s*1.42,.71,-1.6,.72,.48,.56)
   for(let i=0;i<3;i++){const x=s*1.42-.18+i*.18
    cyl(g,dark,x,.97,-1.6,.10,.22).rotation.z=Math.PI/2
   }
  }
  b(g,wood,0,1.81,-1.99,1.54,1.25,.13)
  b(g,stone,0,1.81,-1.91,1.33,1.04,.045)
  b(g,cream,0,1.68,-1.84,.47,.35,.045)
  cyl(g,brick,0,1.51,-1.68,.23,.045)
  b(g,wood,0,.51,1.12,1.7,.05,.77)
 }else{
  b(g,dark,-1.13,.94,-1.50,1.32,.92,.36)
  for(let i=0;i<13;i++)b(g,i%3?cream:dark,-1.70+i*.09,1.42,-1.24,.08,.045,.32)
  stool(g,-1.13,-.72,.47,blue)
  for(const x of [.98,1.47]){cyl(g,wood,x,.92,-1.29,.28,.87);cyl(g,cream,x,1.39,-1.29,.28,.07)}
  for(const x of [-.14,.52]){cyl(g,dark,x,1.00,-1.37,.035,1.10);cyl(g,gold,x,1.55,-1.37,.28,.05)}
  bench(g,0,1.24,.47,blue)
 }
}
export function marketSquare(g:T.Group,roof:T.Group){
 ground(g,0xb4c599);deck(g,0,0,5.0,4.75,.40)
 for(const s of [-1,1]){
  const x=s*1.33,c=s===1?blue:brick
  b(g,wood,x,.83,-.73,2.12,.70,1.42);b(g,cream,x,1.23,-.73,2.17,.12,1.48)
  for(const dx of [-.92,.92])for(const dz of [-.68,.68])b(g,wood,x+dx,1.69,-.73+dz,.10,2.4,.10)
  for(let i=0;i<8;i++){
   b(roof,i%2?cream:c,x-.94+i*.27,2.66,-.73,.27,.09,1.65).rotation.x=.08
   b(roof,i%2?cream:c,x-.94+i*.27,2.52,.09,.27,.24,.075)
  }
  for(let i=0;i<4;i++){let xx=x-.70+i*.46
   b(g,wood,xx,1.36,-.55,.41,.13,.46)
   for(const z of [-.66,-.43])orb(g,s===1?blue:gold,xx,1.49,z,.12,.11,.12)
  }
  for(const xx of [x-.69,x+.69])b(g,wood,xx,.68,1.25,.49,.44,.58)
 }
 for(const x of [-2.42,2.42])lamp(g,x,2.42)
}