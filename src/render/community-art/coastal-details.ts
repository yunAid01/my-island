import {T,group,b,cyl,beam,slattedWindow,cream,wood,dark,blue,sage,stone,brick,gold} from './parts.ts'
/** Roof ridge and eaves remain structural; thin raised tile courses touch the existing roof. */
export function coastalCafeDetails(g:T.Group,roof:T.Group){
 const a=Math.atan2(1.15,2.20)
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=.15+i*.288,y=2.94+1.15*(1-x/2.2)+.075
   b(roof,i%3===0?0xd99b77:0xc88b6c,s*x,y,-.09,.105,.065,4.34).rotation.z=-s*a
  }
  b(roof,dark,s*2.20,2.94,-.09,.11,.13,4.44)
  for(const z of [-1.71,-.86,0,.86,1.71]){
   beam(roof,wood,[s*1.96,2.81,z],[s*2.22,2.94,z],.085)
  }
  // Side clerestory and window sill are mounted flush on the exterior wall.
  const win=group(g,s*2.11,0,-.02);win.rotation.y=s*Math.PI/2
  slattedWindow(win,0,1.81,0,1.58,1.00)
  b(win,wood,0,1.25,.13,1.79,.11,.23)
  for(const q of [-1,1]){
   b(win,blue,q*.95,1.82,.10,.24,1.04,.10)
   for(let i=0;i<5;i++)b(win,cream,q*.95,1.42+i*.19,.16,.22,.025,.035)
  }
  // Lower timber cladding with flush boards and grounded stone foundation.
  for(let i=0;i<5;i++)b(g,0xe8c9a4,s*2.116,.78+i*.16,-.10,.045,.15,3.84)
  for(const z of [-1.97,1.78])b(g,wood,s*2.13,.57,z,.14,.31,.18)
  for(let i=0;i<8;i++)b(g,i%2?0xb7b2a0:stone,s*2.16,.58,-1.74+i*.47,.065,.19,.44)
 }
 // Back masonry and shallow trim visually tie the enclosed module to the foundation.
 for(let x=-1.79;x<=1.8;x+=.44)b(g,stone,x,.59,-2.135,.41,.24,.08)
 b(g,wood,0,2.83,-2.14,4.20,.15,.13)
 // Two solid steps sit on the terrain and each other, rather than hovering.
 b(g,stone,0,.348,2.62,1.95,.116,.48)
 b(g,cream,0,.435,2.42,1.72,.12,.42)
 for(const s of [-1,1]){
  const x=s*1.47
  b(roof,wood,x,2.24,2.103,.10,.25,.10)
  b(roof,gold,x,2.09,2.19,.13,.22,.15)
  b(roof,dark,x,2.235,2.19,.20,.052,.22)
 }
 // Decorative mugs, pastry plate, espresso machine handles, table place settings.
 for(const x of [-1.13,1.08]){
  cyl(g,cream,x-.22,1.197,.41,.135,.028)
  b(g,0xc79664,x-.22,1.23,.41,.16,.06,.13)
  cyl(g,0x85a7a1,x+.20,1.245,.37,.071,.13)
  const handle=new T.Mesh(new T.TorusGeometry(.046,.014,6,12),new T.MeshStandardMaterial({color:blue}))
  handle.position.set(x+.276,1.245,.37);g.add(handle)
 }
 b(g,dark,-1.43,1.42,-1.265,.42,.05,.15)
 for(const x of [-1.55,-1.32]){
  cyl(g,cream,x,1.50,-1.30,.063,.13)
  beam(g,dark,[x,1.67,-1.27],[x,1.67,-1.14],.027)
 }
 for(let i=0;i<3;i++)b(g,0xe5ccb1,-1.60+i*.28,1.05,-1.222,.24,.21,.035)
 b(g,wood,.92,1.44,-1.64,.96,.08,.35);for(let i=0;i<3;i++)b(g,[gold,sage,brick][i]!, .62+i*.30,1.55,-1.64,.20,.15,.19)
 // The coffee shelf gets two brackets below that visibly meet the wall.
 for(const x of [.56,1.29])beam(g,wood,[x,1.39,-1.97],[x,1.39,-1.49],.065)
 // Small fascia rails and eave seam keep the tile profile coherent.

}
/** Pier support, ramp, joined structural rails, fishing fixtures and sea break line. */
export function coastalPierDetails(g:T.Group,roof:T.Group){
 // Four lower cross beams and diagonal braces support the planks above.
 for(const z of [-1.22,.12,1.43,2.05]){
  beam(g,dark,[-2.13,.59,z],[2.13,.59,z],.13)
  for(const s of [-1,1])beam(g,wood,[s*1.84,.23,z],[s*1.28,.58,z],.09)
 }
 for(const s of [-1,1])for(const z of [-1.22,.12,1.43,2.05]){
  b(g,0xc4a17f,s*1.84,.28,z,.31,.09,.31)
 }
 // Shore ramp (ends at board top) has real supports on the shore slab and water bed.
 b(g,wood,0,.59,-1.96,1.60,.11,1.06).rotation.x=-.32
 for(const s of [-1,1]){
  b(g,dark,s*.58,.48,-2.25,.15,.20,.17);b(g,dark,s*.58,.55,-1.70,.15,.40,.17)
  beam(g,wood,[s*.80,.59,-2.46],[s*.80,.89,-1.48],.065)
 }
 // Reused small roof courses, fascia brackets, and lantern fixtures with grounded posts.
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const x=.14+i*.32
   b(roof,i%3?0x79a9aa:0x8bb4b2,s*x,2.39+.56*(1-x/1.92)+.076,-.55,.10,.06,1.83).rotation.z=-s*Math.atan2(.56,1.92)
  }
  for(const z of [-1.13,.08]){
   beam(g,wood,[s*1.78,2.06,z],[s*1.44,2.39,z],.075)
   beam(g,wood,[s*1.78,2.06,z],[s*1.78,2.39,z+.26],.075)
  }
  const x=s*1.96
  b(g,dark,x,1.14,1.83,.13,.66,.13);b(g,wood,x,.86,1.83,.22,.10,.22)
  cyl(g,gold,x,1.51,1.83,.10,.20);b(g,dark,x,1.64,1.83,.25,.07,.25)
  // Two cleats with bolts and low rod rests at the open front edge.
  b(g,dark,s*1.68,.825,1.89,.30,.045,.12)
  for(const q of [-1,1])b(g,stone,s*1.68+q*.105,.858,1.89,.053,.04,.08)
  beam(g,wood,[s*1.17,.81,1.91],[s*1.17,1.18,1.91],.075)
  beam(g,wood,[s*1.30,1.18,1.91],[s*1.04,1.18,1.91],.065)
  b(g,blue,s*.71,.94,.92,.31,.27,.31)
  b(g,cream,s*.71,1.09,.92,.37,.07,.37)
 }
 // Wave accents remain above the water plane but below the deck.
 for(const s of [-1,1])for(let i=0;i<5;i++){
  b(g,0xb1d3ce,s*2.49,.34,-1.08+i*.74,.24,.014,.05)
  b(g,0x92c5c4,s*2.72,.34,-.88+i*.74,.18,.012,.035)
 }
}